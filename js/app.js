(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Kurse & Aufgaben ---------- */
  const COURSES = [
    { id: 'js', name: 'JavaScript', chapters: window.LESSONS },
    { id: 'py', name: 'Python', chapters: window.PY_LESSONS },
    { id: 'sh', name: 'Linux', chapters: window.SH_LESSONS },
  ];
  const courseById = Object.fromEntries(COURSES.map((c) => [c.id, c]));
  const TASKS = [];
  COURSES.forEach((c) => {
    c.tasks = [];
    c.chapters.forEach((ch) => ch.items.forEach((t) => {
      t.chapter = ch.chapter;
      t.course = c.id;
      t.tests = t.tests || [];
      c.tasks.push(t);
      TASKS.push(t);
    }));
    c.graded = c.tasks.filter((t) => t.tests.length);
  });
  const byId = Object.fromEntries(TASKS.map((t) => [t.id, t]));

  /* ---------- Gespeicherter Zustand (localStorage) ---------- */
  const KEY = 'codelab.v1';
  let state = { code: {}, done: {}, current: {}, course: 'js', fc: { progress: {}, custom: [], deck: 'all' } };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (typeof saved.current === 'string') saved.current = { js: saved.current }; // altes Format
    state = Object.assign(state, saved);
    state.fc = Object.assign({ progress: {}, custom: [], deck: 'all' }, saved.fc);
  } catch (e) { /* ignorieren */ }
  COURSES.forEach((c) => { if (!byId[state.current[c.id]] || byId[state.current[c.id]].course !== c.id) state.current[c.id] = (c.tasks[1] || c.tasks[0]).id; });
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* voll / privat */ } };

  let course = state.course === 'cards' || courseById[state.course] ? state.course : 'js';
  const task = () => byId[state.current[course]];

  /* ---------- Elemente ---------- */
  const el = {
    app: $('#app'), nav: $('#taskList'), progressBox: $('#progressBox'), progressFill: $('#progressFill'), progressText: $('#progressText'),
    chapter: $('#taskChapter'), title: $('#taskTitle'), desc: $('#taskDesc'), success: $('#taskSuccess'),
    hintBox: $('#hintBox'), hint: $('#taskHint'), solutionBox: $('#solutionBox'), solution: $('#taskSolution'), useSolution: $('#useSolution'),
    preview: $('#testPreview'), previewWrap: $('#testPreviewWrap'),
    work: $('#workPane'), run: $('#runBtn'), test: $('#testBtn'), reset: $('#resetBtn'), saved: $('#savedIndicator'), langTag: $('#langTag'),
    out: $('#consoleOut'), repl: $('#replInput'), replPrompt: $('#replPrompt'), testOut: $('#testOut'), badge: $('#testBadge'),
    sbState: $('#sandboxState'), taskView: $('#taskView'), cardsView: $('#cardsView'),
  };

  /* ---------- Konsole ---------- */
  let lastLine = null;
  function print(kind, text) {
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
  const consoleHandler = (level, text) => print(level === 'info' ? 'log' : level, text);

  /* ---------- Laufzeitumgebungen ---------- */
  const sandbox = new Sandbox($('#sandboxHost'), { console: consoleHandler, clear: clearConsole });
  let python = null;
  function getPython() {
    if (!python) {
      python = new PythonRunner({
        console: consoleHandler,
        status(s, msg) {
          if (s === 'loading') setStatus('⏳ Python lädt …', true);
          else if (s === 'ready') { setStatus(); if (course === 'py') print('sys', '🐍 Python ' + (python.version || '') + ' ist bereit.'); }
          else if (s === 'error') { setStatus('✗ Python nicht verfügbar', true); print('error', '❌ ' + msg); }
        },
      });
    }
    return python;
  }
  const terminal = createTerminal($('#terminal'), { onCommand: () => checkShell(true) });

  /* ---------- Editor ---------- */
  let saveTimer = null;
  const editor = createEditor($('#code'), $('#highlight'), $('#gutterInner'), {
    onRun: run,
    onTest: test,
    onChange(v) {
      state.code[task().id] = v;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        persist();
        el.saved.classList.add('show');
        setTimeout(() => el.saved.classList.remove('show'), 900);
      }, 400);
    },
  });

  /* ---------- Karteikarten ---------- */
  const cards = createFlashcards($('#cardsRoot'), { get: () => state.fc, save: () => { persist(); renderSwitch(); } });

  /* ---------- Sidebar ---------- */
  function renderSwitch() {
    document.querySelectorAll('#courseSwitch button').forEach((b) => {
      const id = b.dataset.course;
      b.classList.toggle('active', id === course);
      const small = b.querySelector('small');
      if (id === 'cards') { const n = cards.dueCount(); small.textContent = n ? n + ' fällig' : ''; small.className = n ? 'due' : ''; }
      else { const c = courseById[id]; small.textContent = c.graded.filter((t) => state.done[t.id]).length + '/' + c.graded.length; small.className = ''; }
    });
  }
  function renderNav() {
    renderSwitch();
    const isCards = course === 'cards';
    el.progressBox.hidden = isCards;
    el.nav.innerHTML = '';
    if (isCards) {
      el.nav.innerHTML = '<p class="nav-note">Wiederhole jeden Tag die fälligen Karten – so landet das Wissen im Langzeitgedächtnis.<br><br>' +
        'Tasten: <kbd>Leertaste</kbd> umdrehen · <kbd>1</kbd> Nochmal · <kbd>2</kbd> Schwer · <kbd>3</kbd> Gewusst</p>';
      return;
    }
    const c = courseById[course];
    c.chapters.forEach((ch) => {
      const h = document.createElement('div');
      h.className = 'chapter-title';
      h.textContent = ch.chapter;
      el.nav.appendChild(h);
      ch.items.forEach((t) => {
        const b = document.createElement('button');
        b.className = 'task-link' + (t.id === state.current[course] ? ' active' : '') +
          (state.done[t.id] ? ' done' : '') + (!t.tests.length ? ' free' : '');
        b.innerHTML = '<span class="dot"></span><span>' + esc(t.title) + '</span>';
        b.onclick = () => openTask(t.id);
        el.nav.appendChild(b);
      });
    });
    const n = c.graded.filter((t) => state.done[t.id]).length;
    el.progressFill.style.width = (100 * n / c.graded.length) + '%';
    el.progressText.textContent = n + ' von ' + c.graded.length + ' Aufgaben gelöst';
  }

  function renderPreview(results) {
    const t = task();
    el.previewWrap.hidden = !t.tests.length;
    el.preview.innerHTML = t.tests.map((x, i) => {
      const r = results && results[i];
      const cls = r ? (r.ok ? 'pass' : 'fail') : '';
      const ic = r ? (r.ok ? '✓' : '✗') : '○';
      return '<li class="' + cls + '"><span class="ic">' + ic + '</span><span>' + esc(x.name) + '</span></li>';
    }).join('');
  }

  /* ---------- Ansicht wechseln ---------- */
  function showCourse(id) {
    course = id;
    state.course = id;
    persist();
    const isCards = id === 'cards';
    el.taskView.hidden = isCards;
    el.cardsView.hidden = !isCards;
    el.app.classList.remove('nav-open');
    if (isCards) {
      renderNav();
      cards.show();
      if (location.hash !== '#karten') history.replaceState(null, '', '#karten');
    } else openTask(state.current[id]);
  }

  function openTask(id) {
    const t = byId[id];
    if (!t) return;
    if (t.course !== course || !el.cardsView.hidden) {
      course = t.course; state.course = course;
      el.taskView.hidden = false; el.cardsView.hidden = true;
    }
    state.current[course] = id;
    persist();
    const shell = course === 'sh';

    el.chapter.textContent = courseById[course].name + ' · ' + t.chapter;
    el.title.textContent = t.title;
    el.desc.innerHTML = t.desc;
    el.success.innerHTML = '';
    el.hintBox.hidden = !t.hint;
    el.hintBox.open = false;
    el.hint.innerHTML = t.hint || '';
    el.solutionBox.hidden = !t.solution;
    el.solutionBox.open = false;
    el.solution.textContent = t.solution || '';
    el.useSolution.textContent = shell ? 'Befehle im Terminal ausführen' : 'In den Editor übernehmen';

    // Arbeitsbereich: Editor + Konsole oder Terminal
    el.work.classList.toggle('shell', shell);
    el.run.hidden = shell;
    el.test.textContent = shell ? '✓ Prüfen' : '✓ Tests prüfen';
    el.reset.textContent = shell ? '↺ Neu starten' : '↺ Zurücksetzen';
    el.reset.title = shell ? 'Dateisystem und Terminal auf den Anfang zurücksetzen' : 'Code auf den Ausgangszustand zurücksetzen';
    el.langTag.textContent = { js: 'JavaScript', py: 'Python 3', sh: 'bash · simuliert' }[course];
    el.replPrompt.textContent = course === 'py' ? '>>>' : '›';
    el.repl.placeholder = course === 'py' ? 'Python direkt eingeben und Enter drücken (↑/↓ = Verlauf)' : 'JavaScript direkt eingeben und Enter drücken (↑/↓ = Verlauf)';

    const idx = courseById[course].tasks.indexOf(t);
    $('#prevTask').disabled = idx === 0;
    $('#nextTask').disabled = idx === courseById[course].tasks.length - 1;
    el.test.disabled = !t.tests.length;

    renderPreview();
    el.badge.textContent = '';
    el.badge.className = 'badge';
    el.testOut.innerHTML = t.tests.length
      ? '<p class="muted">Klicke auf „✓ Tests prüfen“, um deine Lösung zu testen.</p>'
      : '<p class="muted">Die Spielwiese hat keine Tests – hier kannst du einfach frei experimentieren.</p>';

    if (shell) {
      setStatus();
      const sh = terminal.start({ fs: t.fs, cwd: t.cwd }, 'Neue Sandbox für „' + t.title + '“ – tippe  help  für alle Befehle.');
      shellSolved = false;
      if (t.tests.length) checkShell(false, sh);
      setTimeout(() => terminal.focus(), 0);
    } else {
      editor.setLanguage(course);
      editor.value = state.code[id] != null ? state.code[id] : t.starter;
      clearConsole();
      if (course === 'js') {
        sandbox.reset();
        setStatus();
        print('sys', 'Neue Sandbox für „' + t.title + '“ gestartet.');
      } else {
        const py = getPython();
        py.reset();
        if (py.loaded) setStatus();
        print('sys', py.loaded ? 'Neuer Python-Namensraum für „' + t.title + '“.' : '⏳ Python (Pyodide) wird geladen – beim ersten Mal ca. 10 MB …');
      }
      showTab('console');
    }
    renderNav();
    el.app.classList.remove('nav-open');
    document.querySelector('.task-pane').scrollTop = 0;
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  }

  function go(delta) {
    const list = courseById[course].tasks;
    const i = list.indexOf(task()) + delta;
    if (list[i]) openTask(list[i].id);
  }

  /* ---------- Tabs & Status ---------- */
  function showTab(name) {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    $('#consolePanel').classList.toggle('hidden', name !== 'console');
    $('#testsPanel').classList.toggle('hidden', name !== 'tests');
  }
  let busy = false;
  function setStatus(label, warn) {
    el.sbState.textContent = label || '● Sandbox bereit';
    el.sbState.classList.toggle('busy', !!warn);
  }
  function setBusy(b, label) {
    busy = b;
    el.run.disabled = b;
    el.test.disabled = b || !task().tests.length;
    setStatus(b ? '● ' + label : '', b);
  }

  /* ---------- Ausführen & Testen (JS / Python) ---------- */
  async function execute() {
    clearConsole();
    print('sys', '▶ Programm läuft …');
    const t0 = performance.now();
    try {
      let r;
      if (course === 'js') {
        sandbox.reset();
        r = await sandbox.send({ type: 'run', code: protectLoops(editor.value) }, 6000);
      } else {
        const py = getPython();
        if (!py.loaded) print('sys', '⏳ Warte, bis Python geladen ist …');
        await py.ready;
        await py.send({ type: 'imports', code: editor.value }, 120000); // Pakete wie numpy nachladen
        r = await py.send({ type: 'run', code: editor.value }, 7000);
      }
      const ms = Math.round(performance.now() - t0);
      print('sys', r.ok ? '✓ Fertig (' + ms + ' ms)' : '✗ Programm wurde mit einem Fehler beendet');
      return true;
    } catch (e) {
      if (e.timeout) print('error', '⏱ Zeitlimit überschritten – vermutlich eine Endlosschleife. ' + (course === 'py' ? 'Python wird neu gestartet.' : 'Die Sandbox wurde neu gestartet.'));
      else if (!e.reset) print('error', '❌ ' + e.message);
      return false;
    }
  }

  async function run() {
    if (busy || course === 'sh' || course === 'cards') return;
    setBusy(true, 'läuft …');
    showTab('console');
    await execute();
    setBusy(false);
    el.repl.focus();
  }

  async function test() {
    if (course === 'sh') { checkShell(false, null, true); return; }
    const t = task();
    if (busy || !t.tests.length || course === 'cards') return;
    setBusy(true, 'teste …');
    const alive = await execute();
    let results;
    if (alive) {
      try {
        const r = await (course === 'js' ? sandbox : getPython()).send({ type: 'test', tests: t.tests }, 8000);
        results = r.results;
      } catch (e) {
        if (e.timeout) print('error', '⏱ Zeitlimit beim Testen überschritten – vermutlich eine Endlosschleife.');
      }
    }
    if (!results) results = t.tests.map((x) => ({ name: x.name, ok: false, msg: 'Nicht ausgeführt – das Programm ist nicht durchgelaufen' }));
    showResults(t, results);
    setBusy(false);
  }

  function markDone(t) {
    const first = !state.done[t.id];
    state.done[t.id] = true;
    persist();
    renderNav();
    return first;
  }
  function successHtml(t, first) {
    const list = courseById[t.course].tasks;
    const next = list[list.indexOf(t) + 1];
    return '<div class="success-box"><span>' + (first ? 'Super, Aufgabe gelöst! ✨' : 'Weiterhin alles grün 👍') + '</span>' +
      (next ? '<button class="btn success small go-next">Nächste Aufgabe: ' + esc(next.title) + ' →</button>' : '<span>Du hast alle Aufgaben in diesem Kurs geschafft! 🏆</span>') + '</div>';
  }
  function bindNext(root) { root.querySelectorAll('.go-next').forEach((b) => { b.onclick = () => go(1); }); }

  function showResults(t, results) {
    const passed = results.filter((r) => r.ok).length;
    const all = passed === results.length;
    renderPreview(results);
    el.badge.textContent = passed + '/' + results.length;
    el.badge.className = 'badge ' + (all ? 'ok' : 'bad');
    let html = '<div class="test-summary ' + (all ? 'ok' : 'bad') + '">' +
      (all ? '🎉 Alle ' + results.length + ' Tests bestanden!' : passed + ' von ' + results.length + ' Tests bestanden') + '</div>';
    html += results.map((r) =>
      '<div class="test-row ' + (r.ok ? 'pass' : 'fail') + '"><span class="ic">' + (r.ok ? '✓' : '✗') + '</span><div>' +
      esc(r.name) + (r.ok ? '' : '<div class="msg">' + esc(r.msg) + '</div>') + '</div></div>').join('');
    if (all) html += successHtml(t, markDone(t));
    el.testOut.innerHTML = html;
    bindNext(el.testOut);
    showTab('tests');
  }

  /* ---------- Linux: nach jedem Befehl automatisch prüfen ---------- */
  let shellSolved = false;
  function checkShell(afterCommand, sh, manual) {
    const t = task();
    sh = sh || terminal.shell;
    if (!t || t.course !== 'sh' || !t.tests.length || !sh) return;
    const results = t.tests.map((x) => { let ok = false; try { ok = !!x.check(sh); } catch (e) { /* zählt als nicht bestanden */ } return { name: x.name, ok }; });
    renderPreview(results);
    const all = results.every((r) => r.ok);
    if (all && (afterCommand || manual) && !shellSolved) {
      shellSolved = true;
      el.success.innerHTML = successHtml(t, markDone(t));
      bindNext(el.success);
      terminal.print('✓ Aufgabe gelöst! Alle Prüfungen bestanden.', 't-ok');
    } else if (manual && !all) {
      const open = results.filter((r) => !r.ok).map((r) => '  ✗ ' + r.name).join('\n');
      terminal.print('Noch nicht ganz:\n' + open, 't-sys');
    }
  }

  /* ---------- REPL ---------- */
  const replHistory = [];
  let histPos = 0;
  el.repl.addEventListener('keydown', async (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!replHistory.length) return;
      e.preventDefault();
      histPos = Math.max(0, Math.min(replHistory.length, histPos + (e.key === 'ArrowUp' ? -1 : 1)));
      el.repl.value = replHistory[histPos] || '';
      return;
    }
    if (e.key !== 'Enter') return;
    const code = el.repl.value;
    if (!code.trim() || busy) return;
    if (replHistory[replHistory.length - 1] !== code) replHistory.push(code);
    histPos = replHistory.length;
    el.repl.value = '';
    print('input', code);
    if (code.trim() === 'clear' || code.trim() === 'cls') { clearConsole(); return; }
    setBusy(true, 'läuft …');
    try {
      const r = course === 'py'
        ? await getPython().send({ type: 'imports', code }, 120000).then(() => getPython().send({ type: 'eval', code }, 7000))
        : await sandbox.send({ type: 'eval', code: protectLoops(code) }, 6000);
      if (r.ok && r.value != null) print('result', r.value);
    } catch (err) {
      if (err.timeout) print('error', '⏱ Zeitlimit überschritten – die Sandbox wurde neu gestartet (Variablen sind weg).');
      else if (!err.reset) print('error', '❌ ' + err.message);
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
    const t = task();
    if (course === 'sh') {
      if (!(await ask('Terminal und Dateisystem dieser Aufgabe auf den Anfang zurücksetzen?', 'Neu starten'))) return;
      openTask(t.id);
      return;
    }
    if (!(await ask('Code dieser Aufgabe auf den Ausgangszustand zurücksetzen?', 'Zurücksetzen'))) return;
    delete state.code[t.id];
    persist();
    editor.value = t.starter;
  };
  el.useSolution.onclick = async () => {
    const t = task();
    if (course === 'sh') {
      for (const line of t.solution.split('\n')) terminal.run(line);
      terminal.focus();
      return;
    }
    if (!(await ask('Deinen Code durch die Musterlösung ersetzen?', 'Ersetzen'))) return;
    editor.value = t.solution;
    state.code[t.id] = t.solution;
    persist();
  };
  $('#clearConsole').onclick = clearConsole;
  $('#prevTask').onclick = () => go(-1);
  $('#nextTask').onclick = () => go(1);
  document.querySelectorAll('.menu-btn').forEach((b) => { b.onclick = () => el.app.classList.toggle('nav-open'); });
  document.querySelectorAll('#courseSwitch button').forEach((b) => { b.onclick = () => showCourse(b.dataset.course); });
  $('#resetProgress').onclick = async () => {
    if (!(await ask('Wirklich den gesamten Fortschritt (alle Kurse) und allen gespeicherten Code löschen? Karteikarten bleiben erhalten.', 'Alles löschen'))) return;
    state.code = {};
    state.done = {};
    persist();
    showCourse(course);
  };
  document.querySelectorAll('.tab').forEach((b) => { b.onclick = () => showTab(b.dataset.tab); });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && document.activeElement !== $('#code') && (course === 'js' || course === 'py')) {
      e.preventDefault();
      e.shiftKey ? test() : run();
    }
  });
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (id === 'karten' && course !== 'cards') showCourse('cards');
    else if (byId[id] && id !== state.current[course]) openTask(id);
  });

  /* ---------- Start ---------- */
  const fromHash = location.hash.slice(1);
  if (fromHash === 'karten') showCourse('cards');
  else if (byId[fromHash]) openTask(fromHash);
  else showCourse(course);
})();
