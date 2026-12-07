/*
 * Sandbox: Jeder Code läuft in einem eigenen <iframe sandbox="allow-scripts">.
 * Das iframe hat einen "null"-Origin: kein Zugriff auf diese Seite, kein localStorage,
 * keine Cookies. Eine CSP blockiert zusätzlich alle Netzwerk-Anfragen.
 * Kommunikation läuft ausschließlich über postMessage.
 */
(function () {
  'use strict';

  /* ---------- Läuft INNERHALB des iframes ---------- */
  function sandboxRuntime() {
    const send = (m) => parent.postMessage(m, '*');
    let muted = false;
    let calibrating = false, lineOffset = 0;
    let lastError = null;
    const logs = [];

    function fmt(v, seen, depth) {
      seen = seen || new WeakSet();
      depth = depth || 0;
      if (typeof v === 'string') return depth ? JSON.stringify(v) : v;
      if (v === null) return 'null';
      if (v === undefined) return 'undefined';
      if (typeof v === 'function') {
        return /^class\b/.test(Function.prototype.toString.call(v))
          ? '[class ' + (v.name || 'anonym') + ']'
          : '[Funktion ' + (v.name || 'anonym') + ']';
      }
      if (typeof v === 'symbol') return v.toString();
      if (typeof v === 'bigint') return v + 'n';
      if (typeof v !== 'object') return Object.is(v, -0) ? '-0' : String(v);
      if (v instanceof Error) return v.name + ': ' + v.message;
      if (seen.has(v)) return '[Zirkulär]';
      if (depth > 5) return Array.isArray(v) ? '[…]' : '{…}';
      seen.add(v);
      const sub = (x) => fmt(x, seen, depth + 1);
      let out;
      if (Array.isArray(v)) out = '[' + Array.from(v, sub).join(', ') + ']';
      else if (v instanceof Map) out = 'Map(' + v.size + ') {' + [...v].map(([k, x]) => sub(k) + ' => ' + sub(x)).join(', ') + '}';
      else if (v instanceof Set) out = 'Set(' + v.size + ') {' + [...v].map(sub).join(', ') + '}';
      else if (v instanceof Date) out = isNaN(v) ? 'Invalid Date' : v.toISOString();
      else if (v instanceof RegExp) out = String(v);
      else {
        const proto = Object.getPrototypeOf(v);
        const name = proto && proto !== Object.prototype && proto.constructor ? proto.constructor.name + ' ' : '';
        const keys = Object.keys(v);
        out = name + '{' + (keys.length ? ' ' + keys.map((k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + sub(v[k])).join(', ') + ' ' : '') + '}';
      }
      seen.delete(v);
      return out;
    }

    const errText = (e) => (e && typeof e === 'object' && 'message' in e
      ? (e.name || 'Error') + ': ' + String(e.message).replace(/^Failed to execute '\w+' on '\w+': /, '')
      : String(e).replace(/^Uncaught /, ''));

    // console umleiten
    ['log', 'info', 'warn', 'error', 'debug', 'table'].forEach((level) => {
      console[level] = (...args) => {
        const text = args.map((a) => fmt(a)).join(' ');
        logs.push(text);
        if (!muted) send({ type: 'console', level: level === 'table' || level === 'debug' ? 'log' : level, text });
      };
    });
    console.clear = () => { logs.length = 0; send({ type: 'clear' }); };
    const unsupported = (name) => () => { throw new Error(name + '() ist in der Sandbox nicht verfügbar'); };
    window.alert = (msg) => console.log('[alert] ' + (msg === undefined ? '' : msg));
    window.prompt = unsupported('prompt');
    window.confirm = unsupported('confirm');

    window.addEventListener('error', (ev) => {
      ev.preventDefault();
      lastError = ev.error || ev.message;
      if (calibrating) { lineOffset = ev.lineno - 1; return; }
      const internal = ev.error && ev.error.__guard;
      const line = !internal && ev.lineno && ev.lineno - lineOffset > 0 ? '  (Zeile ' + (ev.lineno - lineOffset) + ')' : '';
      send({ type: 'console', level: 'error', text: '❌ ' + errText(ev.error || ev.message) + line });
    });
    window.addEventListener('unhandledrejection', (ev) => {
      ev.preventDefault();
      send({ type: 'console', level: 'error', text: '❌ (Promise) ' + errText(ev.reason) });
    });

    // Schutz vor Endlosschleifen: wird in jede Schleife eingefügt
    let tickStart = 0, count = 0;
    window.__loopGuard = function () {
      if ((++count & 1023) !== 0) return;
      const now = Date.now();
      if (!tickStart) { tickStart = now; setTimeout(() => { tickStart = 0; }, 0); }
      else if (now - tickStart > 2000) {
        tickStart = 0;
        const err = new RangeError('Endlosschleife? Die Schleife wurde nach 2 Sekunden abgebrochen.');
        err.__guard = true;
        throw err;
      }
    };

    function exec(code) {
      const s = document.createElement('script');
      s.textContent = code;
      document.body.appendChild(s);
      s.remove();
    }

    // ----- Test-Helfer -----
    class AssertionError extends Error {}
    const show = (v) => fmt(v, null, 1);
    function deepEqual(a, b) {
      if (Object.is(a, b)) return true;
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, x]) => b.has(k) && deepEqual(x, b.get(k)));
      if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((x) => b.has(x));
      const ka = Object.keys(a), kb = Object.keys(b);
      return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
    }
    function expect(actual) {
      const fail = (msg) => { throw new AssertionError(msg); };
      return {
        toBe(exp) { if (!Object.is(actual, exp)) fail('Erwartet: ' + show(exp) + '\nErhalten: ' + show(actual)); },
        toEqual(exp) { if (!deepEqual(actual, exp)) fail('Erwartet: ' + show(exp) + '\nErhalten: ' + show(actual)); },
        toBeCloseTo(exp, eps) { eps = eps || 1e-6; if (typeof actual !== 'number' || Math.abs(actual - exp) > eps) fail('Erwartet ≈ ' + show(exp) + '\nErhalten: ' + show(actual)); },
        toBeTruthy() { if (!actual) fail('Erwartet einen wahren Wert, erhalten: ' + show(actual)); },
        toBeFalsy() { if (actual) fail('Erwartet einen falschen Wert, erhalten: ' + show(actual)); },
        toBeType(t) { const got = Array.isArray(actual) ? 'array' : typeof actual; if (got !== t) fail('Erwartet Typ ' + t + ', erhalten: ' + got); },
        toContain(x) {
          const ok = actual != null && typeof actual.includes === 'function' && actual.includes(x);
          if (!ok) fail('Erwartet, dass ' + show(actual) + ' den Wert ' + show(x) + ' enthält');
        },
        toThrow() {
          if (typeof actual !== 'function') fail('toThrow() braucht eine Funktion, z. B. expect(() => f()).toThrow()');
          try { actual(); } catch (e) { return; }
          fail('Erwartet, dass ein Fehler geworfen wird – es wurde aber keiner geworfen');
        },
      };
    }
    const helpers = {
      expect,
      logs: () => logs.slice(),
      clearLogs: () => { logs.length = 0; },
      forbid(obj, method, label) {
        const orig = obj[method];
        obj[method] = function () { throw new AssertionError('Bitte löse die Aufgabe ohne ' + label + ' 😉'); };
        return () => { obj[method] = orig; };
      },
    };

    window.addEventListener('message', async (ev) => {
      const m = ev.data;
      if (!m || typeof m !== 'object') return;
      const id = m.id;

      if (m.type === 'run') {
        logs.length = 0;
        lastError = null;
        exec(m.code);
        send({ type: 'done', id, ok: !lastError });
      } else if (m.type === 'eval') {
        lastError = null;
        if (/^\s*(let|const|var|class|function|async\s+function)[\s*]/.test(m.code)) {
          exec(m.code);
          send({ type: 'done', id, ok: !lastError, value: 'undefined' });
        } else {
          window.__replValue = undefined;
          let src = m.code;
          if (/^\s*\{/.test(src)) src = '(' + src + ')';
          exec('window.__replValue = eval(' + JSON.stringify(src) + ');');
          if (lastError && src !== m.code) { // doch kein Objekt-Literal
            lastError = null;
            exec('window.__replValue = eval(' + JSON.stringify(m.code) + ');');
          }
          let v = window.__replValue;
          if (!lastError && v && typeof v.then === 'function') {
            try { v = await v; } catch (e) { send({ type: 'console', level: 'error', text: '❌ ' + errText(e) }); lastError = e; }
          }
          send({ type: 'done', id, ok: !lastError, value: lastError ? null : (typeof v === 'string' ? JSON.stringify(v) : fmt(v)) });
        }
      } else if (m.type === 'test') {
        const results = [];
        for (const t of m.tests) {
          muted = true;
          let restore = [];
          try {
            const fn = new Function('expect', 'logs', 'clearLogs', 'forbid', t.code);
            const r = fn(helpers.expect, helpers.logs, helpers.clearLogs, (o, k, l) => { const u = helpers.forbid(o, k, l); restore.push(u); });
            if (r && typeof r.then === 'function') await r;
            results.push({ name: t.name, ok: true });
          } catch (e) {
            results.push({ name: t.name, ok: false, msg: e instanceof AssertionError ? e.message : errText(e) });
          } finally {
            restore.forEach((u) => u());
            muted = false;
          }
        }
        send({ type: 'done', id, results });
      }
    });

    // Zeilennummern kalibrieren: manche Browser zählen ab Dokumentanfang
    calibrating = true;
    exec('throw 0');
    calibrating = false;

    send({ type: 'ready' });
  }

  const SRC_DOC =
    '<!DOCTYPE html><html><head><meta charset="utf-8">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; style-src \'unsafe-inline\'">' +
    '</head><body><script>(' + sandboxRuntime.toString() + ')();<\/script></body></html>';

  /* ---------- Schleifenschutz: fügt __loopGuard() in Schleifenkörper ein ---------- */
  function skipString(code, i) {
    const q = code[i];
    let j = i + 1;
    while (j < code.length && code[j] !== q) {
      if (code[j] === '\\') j++;
      else if (q !== '`' && code[j] === '\n') break;
      j++;
    }
    return j + 1;
  }
  function matchParen(code, i) {
    let depth = 0;
    for (let j = i; j < code.length; j++) {
      const c = code[j];
      if (c === '"' || c === "'" || c === '`') { j = skipString(code, j) - 1; continue; }
      if (c === '(') depth++;
      else if (c === ')' && --depth === 0) return j;
    }
    return -1;
  }
  function splitTopLevel(code, sep) {
    const parts = [];
    let depth = 0, last = 0;
    for (let j = 0; j < code.length; j++) {
      const c = code[j];
      if (c === '"' || c === "'" || c === '`') { j = skipString(code, j) - 1; continue; }
      if ('([{'.includes(c)) depth++;
      else if (')]}'.includes(c)) depth--;
      else if (c === sep && depth === 0) { parts.push(code.slice(last, j)); last = j + 1; }
    }
    parts.push(code.slice(last));
    return parts;
  }
  const isId = (c) => c !== undefined && /[\w$]/.test(c);
  function protectLoops(code) {
    let out = '';
    let i = 0;
    const n = code.length;
    const skipWs = (k) => { while (k < n && /\s/.test(code[k])) k++; return k; };
    while (i < n) {
      const c = code[i], d = code[i + 1];
      if (c === '/' && d === '/') { const j = code.indexOf('\n', i); const e = j < 0 ? n : j; out += code.slice(i, e); i = e; continue; }
      if (c === '/' && d === '*') { const j = code.indexOf('*/', i + 2); const e = j < 0 ? n : j + 2; out += code.slice(i, e); i = e; continue; }
      if (c === '"' || c === "'" || c === '`') { const e = Math.min(skipString(code, i), n); out += code.slice(i, e); i = e; continue; }
      if (isId(c) && !isId(code[i - 1]) && code[i - 1] !== '.') {
        let j = i;
        while (j < n && isId(code[j])) j++;
        const word = code.slice(i, j);
        out += word;
        i = j;
        if (word !== 'for' && word !== 'while') continue;
        const k = skipWs(i);
        if (code[k] !== '(') continue;
        const end = matchParen(code, k);
        if (end < 0) continue;
        const inner = code.slice(k + 1, end);
        let guarded = null;
        if (word === 'while') {
          // while (x)  →  while (__loopGuard() || (x))   – klappt auch ohne {} und bei do…while
          guarded = '__loopGuard() || (' + protectLoops(inner) + ')';
        } else {
          const parts = splitTopLevel(inner, ';');
          if (parts.length === 3) {
            // for (a; b; c)  →  for (a; __loopGuard() || (b); c)
            const cond = parts[1].trim() ? '(' + parts[1] + ')' : 'true';
            guarded = parts[0] + '; __loopGuard() || ' + cond + ';' + parts[2];
          }
        }
        if (guarded !== null) {
          out += code.slice(i, k + 1) + guarded + ')';
          i = end + 1;
        } else {
          // for…of / for…in: Wächter an den Anfang des Schleifenkörpers
          const m = skipWs(end + 1);
          if (code[m] === '{') { out += code.slice(i, m + 1) + '__loopGuard();'; i = m + 1; }
        }
        continue;
      }
      out += c;
      i++;
    }
    return out;
  }

  /* ---------- Läuft auf der Hauptseite ---------- */
  class Sandbox {
    constructor(host, handlers) {
      this.host = host;
      this.h = handlers;
      this.seq = 0;
      this.pending = new Map();
      window.addEventListener('message', (e) => this.onMessage(e));
      this.reset();
    }
    reset() {
      if (this.frame) this.frame.remove();
      for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(Object.assign(new Error('reset'), { reset: true })); }
      this.pending.clear();
      const f = document.createElement('iframe');
      f.setAttribute('sandbox', 'allow-scripts');
      f.title = 'Code-Sandbox';
      this.ready = new Promise((r) => { this._ready = r; });
      f.srcdoc = SRC_DOC;
      this.host.appendChild(f);
      this.frame = f;
    }
    onMessage(e) {
      if (!this.frame || e.source !== this.frame.contentWindow) return;
      const m = e.data || {};
      if (m.type === 'ready') this._ready();
      else if (m.type === 'console') this.h.console(m.level, m.text);
      else if (m.type === 'clear') this.h.clear();
      else if (m.type === 'done') {
        const p = this.pending.get(m.id);
        if (p) { clearTimeout(p.timer); this.pending.delete(m.id); p.resolve(m); }
      }
    }
    async send(msg, timeout) {
      await this.ready;
      const id = ++this.seq;
      const frame = this.frame;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          this.pending.delete(id);
          this.reset();
          reject(Object.assign(new Error('timeout'), { timeout: true }));
        }, timeout || 5000);
        this.pending.set(id, { resolve, reject, timer });
        frame.contentWindow.postMessage(Object.assign({}, msg, { id }), '*');
      });
    }
  }

  window.Sandbox = Sandbox;
  window.protectLoops = protectLoops;
})();
