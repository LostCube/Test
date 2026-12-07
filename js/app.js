(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Aufgaben ---------- */
  const TASKS = [];
  LESSONS.forEach((ch) => ch.items.forEach((t) => { t.chapter = ch.chapter; TASKS.push(t); }));
  const byId = Object.fromEntries(TASKS.map((t) => [t.id, t]));
  const graded = TASKS.filter((t) => t.tests && t.tests.length);

  /* ---------- Gespeicherter Zustand (localStorage) ---------- */
  const KEY = 'codelab.v1';
  let state = { code: {}, done: {}, current: (TASKS[1] || TASKS[0]).id };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* ignorieren */ }
  if (!byId[state.current]) state.current = TASKS[0].id;
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* voll / privat */ } };

  /* ---------- Elemente ---------- */
  const el = {
    app: $('#app'), nav: $('#taskList'), progressFill: $('#progressFill'), progressText: $('#progressText'),
    chapter: $('#taskChapter'), title: $('#taskTitle'), desc: $('#taskDesc'),
    hintBox: $('#hintBox'), hint: $('#taskHint'), solutionBox: $('#solutionBox'), solution: $('#taskSolution'),
    preview: $('#testPreview'), previewWrap: $('#testPreviewWrap'),
    run: $('#runBtn'), test: $('#testBtn'), reset: $('#resetBtn'), saved: $('#savedIndicator'),
    out: $('#consoleOut'), repl: $('#replInput'), testOut: $('#testOut'), badge: $('#testBadge'),
    sbState: $('#sandboxState'),
  };

  /* ---------- Konsole ---------- */
  let lastLine = null;
  function print(kind, text) {
    // gleiche aufeinanderfolgende Zeilen zusammenfassen
    if (lastLine && lastLine.kind === kind && lastLine.text === text && kind !== 'input') {
      lastLine.count++;
      lastLine.node.innerHTML = '<span class="count">' + lastLine.count + '</span>' + esc(text);
    } else {
      const div = document.createElement('div');
      div.className = 'line ' + kind;
      div.textContent = text;
      el.out.appendChild(div);
      lastLine = { kind, text, node: div, count: 1 };
      if (el.out.childElementCount > 2000) el.out.firstChild.remove();
    }
    el.out.scrollTop = el.out.scrollHeight;
  }
  function clearConsole() { el.out.innerHTML = ''; lastLine = null; }

  const sandbox = new Sandbox($('#sandboxHost'), {
    console: (level, text) => print(level === 'info' ? 'log' : level, text),
    clear: clearConsole,
  });

  /* ---------- Editor ---------- */
  let saveTimer = null;
  const editor = createEditor($('#code'), $('#highlight'), $('#gutterInner'), {
    onRun: run,
    onTest: test,
    onChange(v) {
      state.code[state.current] = v;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        persist();
        el.saved.classList.add('show');
        setTimeout(() => el.saved.classList.remove('show'), 900);
      }, 400);
    },
  });

  /* ---------- Navigation ---------- */
  function renderNav() {
    el.nav.innerHTML = '';
    LESSONS.forEach((ch) => {
      const h = document.createElement('div');
      h.className = 'chapter-title';
      h.textContent = ch.chapter;
      el.nav.appendChild(h);
      ch.items.forEach((t) => {
        const b = document.createElement('button');
        b.className = 'task-link' + (t.id === state.current ? ' active' : '') +
          (state.done[t.id] ? ' done' : '') + (!t.tests.length ? ' free' : '');
        b.innerHTML = '<span class="dot"></span><span>' + esc(t.title) + '</span>';
        b.onclick = () => openTask(t.id);
        el.nav.appendChild(b);
      });
    });
    const n = graded.filter((t) => state.done[t.id]).length;
    el.progressFill.style.width = (100 * n / graded.length) + '%';
    el.progressText.textContent = n + ' von ' + graded.length + ' Aufgaben gelöst';
  }

  function renderPreview(results) {
    const t = byId[state.current];
    el.previewWrap.hidden = !t.tests.length;
    el.preview.innerHTML = t.tests.map((x, i) => {
      const r = results && results[i];
      const cls = r ? (r.ok ? 'pass' : 'fail') : '';
      const ic = r ? (r.ok ? '✓' : '✗') : '○';
      return '<li class="' + cls + '"><span class="ic">' + ic + '</span><span>' + esc(x.name) + '</span></li>';
    }).join('');
  }

  function openTask(id) {
    const t = byId[id];
    if (!t) return;
    state.current = id;
    persist();

    el.chapter.textContent = t.chapter;
    el.title.textContent = t.title;
    el.desc.innerHTML = t.desc;
    el.hintBox.hidden = !t.hint;
    el.hintBox.open = false;
    el.hint.innerHTML = t.hint || '';
    el.solutionBox.hidden = !t.solution;
    el.solutionBox.open = false;
    el.solution.textContent = t.solution || '';
    editor.value = state.code[id] != null ? state.code[id] : t.starter;

    const idx = TASKS.indexOf(t);
    $('#prevTask').disabled = idx === 0;
    $('#nextTask').disabled = idx === TASKS.length - 1;
    el.test.disabled = !t.tests.length;

    renderPreview();
    el.badge.textContent = '';
    el.badge.className = 'badge';
    el.testOut.innerHTML = t.tests.length
      ? '<p class="muted">Klicke auf „✓ Tests prüfen“, um deine Lösung zu testen.</p>'
      : '<p class="muted">Die Spielwiese hat keine Tests – hier kannst du einfach frei experimentieren.</p>';

    // Jede Aufgabe bekommt ihre eigene, frische Sandbox
    sandbox.reset();
    clearConsole();
    print('sys', 'Neue Sandbox für „' + t.title + '“ gestartet.');
    showTab('console');
    renderNav();
    el.app.classList.remove('nav-open');
    document.querySelector('.task-pane').scrollTop = 0;
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  }

  function go(delta) {
    const i = TASKS.indexOf(byId[state.current]) + delta;
    if (TASKS[i]) openTask(TASKS[i].id);
  }

  /* ---------- Tabs ---------- */
  function showTab(name) {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    $('#consolePanel').classList.toggle('hidden', name !== 'console');
    $('#testsPanel').classList.toggle('hidden', name !== 'tests');
  }

  /* ---------- Ausführen & Testen ---------- */
  let busy = false;
  function setBusy(b, label) {
    busy = b;
    el.run.disabled = b;
    el.test.disabled = b || !byId[state.current].tests.length;
    el.sbState.textContent = b ? '● ' + label : '● Sandbox bereit';
    el.sbState.classList.toggle('busy', b);
  }

  async function execute() {
    sandbox.reset();
    clearConsole();
    print('sys', '▶ Programm läuft …');
    const t0 = performance.now();
    try {
      const r = await sandbox.send({ type: 'run', code: protectLoops(editor.value) }, 6000);
      const ms = Math.round(performance.now() - t0);
      print('sys', r.ok ? '✓ Fertig (' + ms + ' ms)' : '✗ Programm wurde mit einem Fehler beendet');
      return true;
    } catch (e) {
      if (e.timeout) print('error', '⏱ Zeitlimit überschritten – vermutlich eine Endlosschleife. Die Sandbox wurde neu gestartet.');
      return false;
    }
  }

  async function run() {
    if (busy) return;
    setBusy(true, 'läuft …');
    showTab('console');
    await execute();
    setBusy(false);
    el.repl.focus();
  }

  async function test() {
    const task = byId[state.current];
    if (busy || !task.tests.length) return;
    setBusy(true, 'teste …');
    const alive = await execute();
    let results;
    if (alive) {
      try {
        const r = await sandbox.send({ type: 'test', tests: task.tests }, 8000);
        results = r.results;
      } catch (e) {
        if (e.timeout) print('error', '⏱ Zeitlimit beim Testen überschritten – vermutlich eine Endlosschleife.');
      }
    }
    if (!results) results = task.tests.map((t) => ({ name: t.name, ok: false, msg: 'Nicht ausgeführt (Zeitlimit überschritten)' }));
    showResults(task, results);
    setBusy(false);
  }

  function showResults(task, results) {
    const passed = results.filter((r) => r.ok).length;
    const all = passed === results.length;
    renderPreview(results);
    el.badge.textContent = passed + '/' + results.length;
    el.badge.className = 'badge ' + (all ? 'ok' : 'bad');

    let html = '<div class="test-summary ' + (all ? 'ok' : 'bad') + '">' +
      (all ? '🎉 Alle ' + results.length + ' Tests bestanden!' : passed + ' von ' + results.length + ' Tests bestanden') + '</div>';
    html += results.map((r) =>
      '<div class="test-row ' + (r.ok ? 'pass' : 'fail') + '"><span class="ic">' + (r.ok ? '✓' : '✗') + '</span><div>' +
      esc(r.name) + (r.ok ? '' : '<div class="msg">' + esc(r.msg) + '</div>') + '</div></div>'
    ).join('');

    if (all) {
      const first = !state.done[task.id];
      state.done[task.id] = true;
      persist();
      renderNav();
      const next = TASKS[TASKS.indexOf(task) + 1];
      html += '<div class="success-box"><span>' + (first ? 'Super, Aufgabe gelöst! ✨' : 'Weiterhin alles grün 👍') + '</span>' +
        (next ? '<button class="btn success small" id="goNext">Nächste Aufgabe: ' + esc(next.title) + ' →</button>' : '<span>Du hast alle Aufgaben geschafft! 🏆</span>') +
        '</div>';
    }
    el.testOut.innerHTML = html;
    const nb = $('#goNext');
    if (nb) nb.onclick = () => go(1);
    showTab('tests');
  }

  /* ---------- REPL ---------- */
  const history_ = [];
  let histPos = 0;
  el.repl.addEventListener('keydown', async (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!history_.length) return;
      e.preventDefault();
      histPos = Math.max(0, Math.min(history_.length, histPos + (e.key === 'ArrowUp' ? -1 : 1)));
      el.repl.value = history_[histPos] || '';
      return;
    }
    if (e.key !== 'Enter') return;
    const code = el.repl.value;
    if (!code.trim() || busy) return;
    if (history_[history_.length - 1] !== code) history_.push(code);
    histPos = history_.length;
    el.repl.value = '';
    print('input', code);
    if (code.trim() === 'clear' || code.trim() === 'cls') { clearConsole(); return; }
    setBusy(true, 'läuft …');
    try {
      const r = await sandbox.send({ type: 'eval', code: protectLoops(code) }, 6000);
      if (r.ok) print('result', r.value);
    } catch (err) {
      if (err.timeout) print('error', '⏱ Zeitlimit überschritten – die Sandbox wurde neu gestartet (Variablen sind weg).');
    }
    setBusy(false);
  });

  /* ---------- Bestätigungsdialog (statt confirm) ---------- */
  function ask(message, okLabel) {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'modal';
      wrap.innerHTML = '<div class="modal-box" role="dialog" aria-modal="true"><p></p><div class="modal-actions">' +
        '<button class="btn ghost" data-r="0">Abbrechen</button><button class="btn primary" data-r="1"></button></div></div>';
      wrap.querySelector('p').textContent = message;
      wrap.querySelector('[data-r="1"]').textContent = okLabel || 'OK';
      const done = (r) => { wrap.remove(); document.removeEventListener('keydown', onKey, true); resolve(r); };
      const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } };
      wrap.addEventListener('click', (e) => {
        if (e.target === wrap) done(false);
        const b = e.target.closest('button');
        if (b) done(b.dataset.r === '1');
      });
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(wrap);
      wrap.querySelector('[data-r="1"]').focus();
    });
  }

  /* ---------- Buttons ---------- */
  el.run.onclick = run;
  el.test.onclick = test;
  el.reset.onclick = async () => {
    if (!(await ask('Code dieser Aufgabe auf den Ausgangszustand zurücksetzen?', 'Zurücksetzen'))) return;
    const t = byId[state.current];
    delete state.code[t.id];
    persist();
    editor.value = t.starter;
  };
  $('#useSolution').onclick = async () => {
    const t = byId[state.current];
    if (!(await ask('Deinen Code durch die Musterlösung ersetzen?', 'Ersetzen'))) return;
    editor.value = t.solution;
    state.code[t.id] = t.solution;
    persist();
  };
  $('#clearConsole').onclick = clearConsole;
  $('#prevTask').onclick = () => go(-1);
  $('#nextTask').onclick = () => go(1);
  $('#menuBtn').onclick = () => el.app.classList.toggle('nav-open');
  $('#resetProgress').onclick = async () => {
    if (!(await ask('Wirklich den gesamten Fortschritt und allen gespeicherten Code löschen?', 'Alles löschen'))) return;
    state = { code: {}, done: {}, current: state.current };
    persist();
    openTask(state.current);
  };
  document.querySelectorAll('.tab').forEach((b) => { b.onclick = () => showTab(b.dataset.tab); });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && document.activeElement !== $('#code')) {
      e.preventDefault();
      e.shiftKey ? test() : run();
    }
  });
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (byId[id] && id !== state.current) openTask(id);
  });

  /* ---------- Start ---------- */
  const fromHash = location.hash.slice(1);
  openTask(byId[fromHash] ? fromHash : state.current);
})();
