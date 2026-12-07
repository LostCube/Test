/*
 * Python im Browser: Pyodide (CPython als WebAssembly) läuft in einem eigenen Web Worker.
 * - kein Zugriff auf die Seite (Worker haben kein DOM)
 * - jede Aufgabe / jeder Lauf bekommt einen frischen Namensraum
 * - Endlosschleife? Der Worker wird beendet und neu gestartet – die Seite bleibt bedienbar
 */
(function () {
  'use strict';

  const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

  // Python-Helfer, die im Worker einmalig geladen werden
  const HELPERS = String.raw`
import sys, builtins, traceback, re as _re
import _codelab

def _cl_input(prompt=""):
    raise RuntimeError("input() geht in dieser Sandbox nicht – setze den Wert direkt im Code, z. B. name = 'Ada'")
builtins.input = _cl_input

def _cl_flush():
    try:
        sys.stdout.flush(); sys.stderr.flush()
    except Exception:
        pass

def _cl_fmt_exc(e, fname):
    line = None
    if isinstance(e, SyntaxError) and e.filename == fname:
        line = e.lineno
    else:
        for f in traceback.extract_tb(e.__traceback__):
            if f.filename == fname:
                line = f.lineno
    if isinstance(e, SyntaxError):
        msg = type(e).__name__ + ": " + (e.msg or "ungültige Syntax")
    else:
        msg = type(e).__name__ + (": " + str(e) if str(e) else "")
    return msg + ("  (Zeile %d)" % line if line else "")

def _cl_new_ns():
    return {"__name__": "__main__", "__builtins__": builtins}

def _cl_run(code, ns):
    ns["__source__"] = code
    try:
        exec(compile(code, "<dein Code>", "exec"), ns)
        return None
    except BaseException as e:
        return _cl_fmt_exc(e, "<dein Code>")
    finally:
        _cl_flush()

def _cl_eval(code, ns):
    import ast
    try:
        tree = ast.parse(code, "<konsole>", "exec")
        last = None
        if tree.body and isinstance(tree.body[-1], ast.Expr):
            last = ast.Expression(tree.body.pop().value)
        exec(compile(tree, "<konsole>", "exec"), ns)
        if last is None:
            return [True, None]
        v = eval(compile(last, "<konsole>", "eval"), ns)
        return [True, None if v is None else repr(v)]
    except BaseException as e:
        return [False, _cl_fmt_exc(e, "<konsole>")]
    finally:
        _cl_flush()

# ---- Test-Helfer ----
class TestFehler(AssertionError):
    pass

def expect_eq(actual, expected):
    same = actual == expected and isinstance(actual, bool) == isinstance(expected, bool)
    if not same:
        raise TestFehler("Erwartet: %r\nErhalten: %r" % (expected, actual))

def expect_close(actual, expected, eps=1e-6):
    if not isinstance(actual, (int, float)) or abs(actual - expected) > eps:
        raise TestFehler("Erwartet ≈ %r\nErhalten: %r" % (expected, actual))

def expect_true(value, message="Erwartet einen wahren Wert"):
    if not value:
        raise TestFehler(message)

def expect_raises(exc_type, fn, *args, **kwargs):
    try:
        fn(*args, **kwargs)
    except exc_type:
        return
    except BaseException as e:
        raise TestFehler("Erwartet %s, aber es kam %s: %s" % (exc_type.__name__, type(e).__name__, e))
    raise TestFehler("Erwartet, dass %s ausgelöst wird – es kam aber kein Fehler" % exc_type.__name__)

def logs():
    _cl_flush()
    return [str(x) for x in _codelab.logs().to_py()]

def clear_logs():
    _cl_flush()
    _codelab.clear_logs()

def _cl_code_without_comments(src):
    return "\n".join(_re.sub(r"#.*$", "", l) for l in src.split("\n"))

_CL_TEST_HELPERS = dict(expect_eq=expect_eq, expect_close=expect_close, expect_true=expect_true,
                        expect_raises=expect_raises, logs=logs, clear_logs=clear_logs)

def _cl_test(code, ns):
    src = _cl_code_without_comments(ns.get("__source__", ""))
    def forbid(*words):
        for w in words:
            if w in src:
                raise TestFehler("Bitte löse die Aufgabe ohne %s 😉" % w)
    tns = dict(ns)
    tns.update(_CL_TEST_HELPERS)
    tns["forbid"] = forbid
    try:
        exec(compile(code, "<test>", "exec"), tns)
        return None
    except TestFehler as e:
        return str(e)
    except AssertionError as e:
        return str(e) or "Assertion fehlgeschlagen"
    except BaseException as e:
        return type(e).__name__ + ": " + str(e)
    finally:
        _cl_flush()
`;

  function workerSource() {
    return `
importScripts(${JSON.stringify(PYODIDE_URL + 'pyodide.js')});
let py = null, ns = null, fns = null, muted = false;
const logs = [];
const post = (m) => postMessage(m);

async function init() {
  try {
    py = await loadPyodide({ indexURL: ${JSON.stringify(PYODIDE_URL)} });
    py.setStdout({ batched: (s) => { logs.push(s); if (!muted) post({ type: 'console', level: 'log', text: s }); } });
    py.setStderr({ batched: (s) => { if (!muted) post({ type: 'console', level: 'error', text: s }); } });
    py.registerJsModule('_codelab', { logs: () => logs.slice(), clear_logs: () => { logs.length = 0; } });
    py.runPython(${JSON.stringify(HELPERS)});
    fns = { run: py.globals.get('_cl_run'), eval: py.globals.get('_cl_eval'), test: py.globals.get('_cl_test'), newNs: py.globals.get('_cl_new_ns') };
    ns = fns.newNs();
    post({ type: 'ready', version: py.runPython('import sys; sys.version.split()[0]') });
  } catch (e) {
    post({ type: 'fatal', text: String(e && e.message || e) });
  }
}
function freshNs() { if (ns) ns.destroy(); ns = fns.newNs(); }
async function loadImports(code) {
  try { await py.loadPackagesFromImports(code, { messageCallback: (m) => post({ type: 'status', text: m }) }); } catch (e) { /* Paket unbekannt → Fehler kommt beim Ausführen */ }
}

self.onmessage = async (ev) => {
  const m = ev.data, id = m.id;
  if (m.type === 'imports') { await loadImports(m.code); post({ type: 'done', id }); }
  else if (m.type === 'reset') { freshNs(); logs.length = 0; post({ type: 'done', id }); }
  else if (m.type === 'run') {
    freshNs(); logs.length = 0;
    const err = fns.run(m.code, ns);
    if (err) post({ type: 'console', level: 'error', text: '❌ ' + err });
    post({ type: 'done', id, ok: !err });
  } else if (m.type === 'eval') {
    const r = fns.eval(m.code, ns);
    const [ok, value] = r.toJs(); r.destroy();
    if (!ok) post({ type: 'console', level: 'error', text: '❌ ' + value });
    post({ type: 'done', id, ok, value: value == null ? null : value });
  } else if (m.type === 'test') {
    const results = [];
    muted = true;
    for (const t of m.tests) {
      const err = fns.test(t.code, ns);
      results.push(err == null ? { name: t.name, ok: true } : { name: t.name, ok: false, msg: err });
    }
    muted = false;
    post({ type: 'done', id, results });
  }
};
init();
`;
  }

  class PythonRunner {
    constructor(handlers) {
      this.h = handlers;
      this.seq = 0;
      this.pending = new Map();
      this.url = URL.createObjectURL(new Blob([workerSource()], { type: 'text/javascript' }));
      this.start();
    }
    start() {
      this.loaded = false;
      this.h.status && this.h.status('loading');
      const w = new Worker(this.url);
      this.worker = w;
      this.ready = new Promise((resolve, reject) => { this._ready = resolve; this._fail = reject; });
      this.ready.catch(() => {});
      w.onmessage = (e) => {
        if (w !== this.worker) return;
        const m = e.data;
        if (m.type === 'ready') { this.loaded = true; this.version = m.version; this.h.status && this.h.status('ready'); this._ready(); }
        else if (m.type === 'fatal') { this.h.status && this.h.status('error', m.text); this._fail(new Error(m.text)); }
        else if (m.type === 'status') this.h.console('sys', m.text);
        else if (m.type === 'console') this.h.console(m.level, m.text);
        else if (m.type === 'done') {
          const p = this.pending.get(m.id);
          if (p) { clearTimeout(p.timer); this.pending.delete(m.id); p.resolve(m); }
        }
      };
      w.onerror = (e) => {
        if (w !== this.worker) return;
        e.preventDefault();
        const msg = 'Python konnte nicht geladen werden (keine Internetverbindung?)';
        this.h.status && this.h.status('error', msg);
        this._fail(new Error(msg));
      };
    }
    restart() {
      this.worker.terminate();
      for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(Object.assign(new Error('reset'), { reset: true })); }
      this.pending.clear();
      this.start();
    }
    /** Neuer, leerer Namensraum (frische Sandbox für eine Aufgabe) */
    reset() {
      if (this.loaded) this.send({ type: 'reset' }, 5000).catch(() => {});
    }
    async send(msg, timeout) {
      await this.ready;
      const id = ++this.seq;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          this.pending.delete(id);
          this.restart();
          reject(Object.assign(new Error('timeout'), { timeout: true }));
        }, timeout || 8000);
        this.pending.set(id, { resolve, reject, timer });
        this.worker.postMessage(Object.assign({}, msg, { id }));
      });
    }
  }

  window.PythonRunner = PythonRunner;
})();
