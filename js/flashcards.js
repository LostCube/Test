/*
 * Karteikarten mit Leitner-System (5 Fächer).
 * Gewusst → ein Fach weiter (längere Pause) · Schwer → bleibt · Nochmal → zurück in Fach 1
 */
(function () {
  'use strict';

  const DAY = 864e5;
  const INTERVAL = { 1: 0, 2: 1 * DAY, 3: 3 * DAY, 4: 7 * DAY, 5: 16 * DAY };
  const OWN = { id: 'own', name: 'Eigene Karten' };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function md(text) {
    const parts = String(text).split(/```\n?([\s\S]*?)\n?```/);
    return parts.map((p, i) => {
      if (i % 2) return '<pre>' + esc(p) + '</pre>';
      return esc(p).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
    }).join('');
  }
  function inWords(ms) {
    if (ms < 60e3) return 'gleich';
    if (ms < 3600e3) return 'in ' + Math.round(ms / 60e3) + ' Min.';
    if (ms < DAY) return 'in ' + Math.round(ms / 3600e3) + ' Std.';
    const d = Math.round(ms / DAY);
    return d === 1 ? 'morgen' : 'in ' + d + ' Tagen';
  }
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function createFlashcards(root, store) {
    // store.get() → { progress: {id: {box, due}}, custom: [{id, deck, front, back}], deck }
    const data = () => store.get();
    let queue = [], current = null, flipped = false, sessionDone = 0, cramming = false;

    function decks() {
      const ds = window.FLASHCARD_DECKS.map((d) => ({ id: d.id, name: d.name }));
      ds.push(OWN);
      return ds;
    }
    function allCards() {
      const list = [];
      for (const d of window.FLASHCARD_DECKS) for (const [front, back] of d.cards) list.push({ id: d.id + '-' + hash(front), deck: d.id, front, back, builtin: true });
      for (const c of data().custom) list.push(Object.assign({ builtin: false }, c));
      return list;
    }
    const prog = (c) => data().progress[c.id] || { box: 0, due: 0 };
    const isDue = (c, now) => prog(c).due <= now;
    function cardsOf(deckId) { return allCards().filter((c) => deckId === 'all' || c.deck === deckId); }
    function stats(deckId) {
      const now = Date.now(), cs = cardsOf(deckId);
      const boxes = [0, 0, 0, 0, 0, 0];
      cs.forEach((c) => boxes[prog(c).box]++);
      return { total: cs.length, due: cs.filter((c) => isDue(c, now)).length, boxes, cards: cs };
    }

    root.innerHTML = `
      <div class="fc">
        <header class="fc-head">
          <div>
            <h1>Karteikarten</h1>
            <p class="muted">Leitner-System: Gewusste Karten wandern ein Fach weiter und kommen später wieder – schwierige siehst du öfter.</p>
          </div>
          <div class="fc-due" id="fcDue"></div>
        </header>
        <div class="fc-chips" id="fcChips"></div>
        <div class="fc-boxes" id="fcBoxes"></div>
        <section class="fc-study" id="fcStudy"></section>
        <details class="fc-panel" id="fcAddPanel">
          <summary>＋ Eigene Karte erstellen</summary>
          <form id="fcForm" class="fc-form">
            <input type="hidden" id="fcEditId">
            <label>Stapel <select id="fcDeck"></select></label>
            <label>Vorderseite (Frage) <textarea id="fcFront" rows="2" required placeholder="z. B. Was macht git commit?"></textarea></label>
            <label>Rückseite (Antwort) <textarea id="fcBack" rows="3" required placeholder="Antwort – \`code\` und **fett** sind möglich"></textarea></label>
            <div class="fc-form-actions"><button type="button" class="btn ghost small" id="fcCancelEdit" hidden>Abbrechen</button><button class="btn primary" id="fcSave">Karte speichern</button></div>
          </form>
        </details>
        <details class="fc-panel" id="fcListPanel">
          <summary>☰ Alle Karten verwalten</summary>
          <input type="search" id="fcSearch" class="fc-search" placeholder="Karten durchsuchen …">
          <div id="fcList" class="fc-list"></div>
        </details>
        <details class="fc-panel">
          <summary>⇅ Sichern & Übertragen</summary>
          <p class="muted">Kopiere diesen Text, um deine eigenen Karten und deinen Lernstand auf einem anderen Gerät einzufügen.</p>
          <textarea id="fcIO" rows="4" class="fc-io" spellcheck="false"></textarea>
          <div class="fc-form-actions">
            <button class="btn ghost small" id="fcExport">Aktuellen Stand anzeigen & kopieren</button>
            <button class="btn ghost small" id="fcImport">Eingefügten Stand übernehmen</button>
            <button class="btn ghost small danger" id="fcResetAll">Lernstand zurücksetzen</button>
          </div>
          <p class="muted" id="fcIOMsg"></p>
        </details>
      </div>`;
    const $ = (s) => root.querySelector(s);

    /* ---------- Rendering ---------- */
    function renderChips() {
      const sel = data().deck || 'all';
      const items = [{ id: 'all', name: 'Alle Stapel' }].concat(decks());
      $('#fcChips').innerHTML = items.map((d) => {
        const s = stats(d.id);
        if (d.id === 'own' && !s.total) return '';
        return '<button class="chip' + (d.id === sel ? ' active' : '') + '" data-deck="' + d.id + '">' + esc(d.name) +
          ' <span class="chip-n' + (s.due ? ' due' : '') + '">' + (s.due ? s.due + ' fällig' : s.total) + '</span></button>';
      }).join('');
      $('#fcDeck').innerHTML = decks().map((d) => '<option value="' + d.id + '"' + (d.id === (sel === 'all' ? 'own' : sel) ? ' selected' : '') + '>' + esc(d.name) + '</option>').join('');
    }
    function renderBoxes() {
      const s = stats(data().deck || 'all');
      const labels = ['Neu', 'Fach 1', 'Fach 2', 'Fach 3', 'Fach 4', 'Fach 5'];
      const max = Math.max(1, ...s.boxes);
      $('#fcBoxes').innerHTML = s.boxes.map((n, i) =>
        '<div class="box b' + i + '"><div class="box-bar"><span style="height:' + (n / max * 100) + '%"></span></div><b>' + n + '</b><small>' + labels[i] + '</small></div>').join('');
      $('#fcDue').innerHTML = '<b>' + s.due + '</b><span>heute fällig</span>';
    }
    function buildQueue() {
      const now = Date.now();
      const cs = cardsOf(data().deck || 'all');
      // fällige zuerst nach Fach (niedrig = schwierig), neue Karten dazwischen gemischt
      const due = shuffle(cramming ? cs.slice() : cs.filter((c) => isDue(c, now)));
      due.sort((a, b) => (prog(a).box || 1) - (prog(b).box || 1));
      queue = due;
      sessionDone = 0;
      next();
    }
    function next() {
      current = queue.shift() || null;
      flipped = false;
      renderStudy();
    }
    function renderStudy() {
      const el = $('#fcStudy');
      if (!current) {
        const s = stats(data().deck || 'all');
        const now = Date.now();
        const upcoming = s.cards.map((c) => prog(c).due).filter((d) => d > now).sort((a, b) => a - b)[0];
        el.innerHTML = '<div class="fc-empty"><div class="fc-empty-icon">' + (sessionDone ? '🎉' : '✓') + '</div>' +
          '<h2>' + (sessionDone ? 'Geschafft! ' + sessionDone + ' Karten wiederholt.' : 'Alles erledigt für heute') + '</h2>' +
          '<p class="muted">' + (upcoming ? 'Die nächste Karte ist ' + inWords(upcoming - now) + ' wieder fällig.' : 'Keine Karten in diesem Stapel.') + '</p>' +
          (s.total ? '<button class="btn ghost" id="fcCram">Trotzdem alle ' + s.total + ' Karten üben</button>' : '') + '</div>';
        const b = $('#fcCram');
        if (b) b.onclick = () => { cramming = true; buildQueue(); };
        return;
      }
      const p = prog(current);
      const deckName = (decks().find((d) => d.id === current.deck) || OWN).name;
      el.innerHTML =
        '<div class="fc-meta"><span>' + esc(deckName) + ' · ' + (p.box ? 'Fach ' + p.box : 'neue Karte') + '</span><span>noch ' + (queue.length + 1) + (cramming ? ' (Übungsmodus)' : '') + '</span></div>' +
        '<button class="fc-card' + (flipped ? ' flipped' : '') + '" id="fcCard" aria-label="Karte umdrehen">' +
        '<div class="fc-face fc-front"><small>Frage</small><div class="fc-text">' + md(current.front) + '</div><span class="fc-tap">Klicken oder Leertaste zum Umdrehen</span></div>' +
        '<div class="fc-face fc-back"><small>Antwort</small><div class="fc-text">' + md(current.back) + '</div></div>' +
        '</button>' +
        '<div class="fc-rate' + (flipped ? '' : ' hidden') + '">' +
        '<button class="btn rate-again" data-r="again">Nochmal <kbd>1</kbd></button>' +
        '<button class="btn rate-hard" data-r="hard">Schwer <kbd>2</kbd></button>' +
        '<button class="btn rate-good" data-r="good">Gewusst <kbd>3</kbd></button></div>';
      $('#fcCard').onclick = flip;
      el.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => rate(b.dataset.r); });
    }
    function flip() {
      if (!current) return;
      flipped = !flipped;
      $('#fcCard').classList.toggle('flipped', flipped);
      $('.fc-rate').classList.toggle('hidden', !flipped);
    }
    function rate(r) {
      if (!current || !flipped) return;
      const d = data(), now = Date.now();
      const p = d.progress[current.id] || { box: 0, due: 0 };
      let box = Math.max(1, p.box);
      if (r === 'again') { box = 1; queue.push(current); }
      else if (r === 'good') box = p.box === 0 ? 2 : Math.min(5, box + 1);
      const due = r === 'again' ? now : r === 'hard' ? now + Math.max(10 * 60e3, INTERVAL[box] / 2) : now + INTERVAL[box];
      d.progress[current.id] = { box, due };
      if (r !== 'again') sessionDone++;
      store.save();
      renderChips();
      renderBoxes();
      next();
    }

    function renderList() {
      const q = $('#fcSearch').value.trim().toLowerCase();
      const cs = cardsOf(data().deck || 'all').filter((c) => !q || (c.front + ' ' + c.back).toLowerCase().includes(q));
      $('#fcList').innerHTML = cs.length ? cs.map((c) => {
        const p = prog(c);
        return '<div class="fc-row" data-id="' + esc(c.id) + '"><div class="fc-row-text"><div>' + md(c.front) + '</div><small class="muted">' +
          (p.box ? 'Fach ' + p.box : 'neu') + (c.builtin ? '' : ' · eigene Karte') + '</small></div><div class="fc-row-actions">' +
          (p.box ? '<button class="btn ghost small" data-act="reset" title="Lernstand dieser Karte zurücksetzen">↺</button>' : '') +
          (c.builtin ? '' : '<button class="btn ghost small" data-act="edit">Bearbeiten</button><button class="btn ghost small danger" data-act="del">Löschen</button>') +
          '</div></div>';
      }).join('') : '<p class="muted">Keine Karten gefunden.</p>';
    }

    function refresh() { renderChips(); renderBoxes(); renderList(); }

    /* ---------- Ereignisse ---------- */
    $('#fcChips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-deck]');
      if (!b) return;
      data().deck = b.dataset.deck;
      store.save();
      cramming = false;
      refresh();
      buildQueue();
    });
    $('#fcForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const front = $('#fcFront').value.trim(), back = $('#fcBack').value.trim();
      if (!front || !back) return;
      const d = data(), editId = $('#fcEditId').value;
      if (editId) {
        const c = d.custom.find((x) => x.id === editId);
        if (c) Object.assign(c, { front, back, deck: $('#fcDeck').value });
      } else {
        d.custom.push({ id: 'own-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), deck: $('#fcDeck').value, front, back });
      }
      store.save();
      $('#fcFront').value = $('#fcBack').value = $('#fcEditId').value = '';
      $('#fcSave').textContent = 'Karte gespeichert ✓';
      $('#fcCancelEdit').hidden = true;
      setTimeout(() => { $('#fcSave').textContent = 'Karte speichern'; }, 1200);
      refresh();
      if (!current) buildQueue();
    });
    $('#fcCancelEdit').onclick = () => {
      $('#fcFront').value = $('#fcBack').value = $('#fcEditId').value = '';
      $('#fcCancelEdit').hidden = true;
    };
    $('#fcSearch').addEventListener('input', renderList);
    $('#fcList').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const id = b.closest('[data-id]').dataset.id, d = data();
      if (b.dataset.act === 'reset') { delete d.progress[id]; }
      else if (b.dataset.act === 'del') {
        if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Wirklich?'; return; }
        d.custom = d.custom.filter((c) => c.id !== id);
        delete d.progress[id];
        queue = queue.filter((c) => c.id !== id);
        if (current && current.id === id) next();
      } else if (b.dataset.act === 'edit') {
        const c = d.custom.find((x) => x.id === id);
        $('#fcEditId').value = id;
        $('#fcFront').value = c.front;
        $('#fcBack').value = c.back;
        $('#fcDeck').value = c.deck;
        $('#fcCancelEdit').hidden = false;
        $('#fcAddPanel').open = true;
        $('#fcFront').focus();
        return;
      }
      store.save();
      refresh();
    });
    $('#fcExport').onclick = async () => {
      const d = data();
      $('#fcIO').value = JSON.stringify({ codelabKarten: 1, custom: d.custom, progress: d.progress });
      $('#fcIO').select();
      try { await navigator.clipboard.writeText($('#fcIO').value); $('#fcIOMsg').textContent = 'In die Zwischenablage kopiert.'; }
      catch (err) { $('#fcIOMsg').textContent = 'Text markiert – mit Strg+C kopieren.'; }
    };
    $('#fcImport').onclick = () => {
      try {
        const obj = JSON.parse($('#fcIO').value);
        if (!obj || obj.codelabKarten !== 1) throw new Error();
        const d = data();
        const ids = new Set(d.custom.map((c) => c.id));
        (obj.custom || []).forEach((c) => { if (c && c.id && c.front && c.back && !ids.has(c.id)) d.custom.push({ id: String(c.id), deck: String(c.deck || 'own'), front: String(c.front), back: String(c.back) }); });
        Object.entries(obj.progress || {}).forEach(([k, v]) => { if (v && v.box >= 1 && v.box <= 5) d.progress[k] = { box: +v.box, due: +v.due || 0 }; });
        store.save();
        $('#fcIOMsg').textContent = 'Übernommen ✓';
        refresh();
        buildQueue();
      } catch (err) { $('#fcIOMsg').textContent = 'Das sieht nicht nach einem gültigen CodeLab-Export aus.'; }
    };
    $('#fcResetAll').onclick = (e) => {
      const b = e.currentTarget;
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Sicher? Nochmal klicken'; return; }
      data().progress = {};
      store.save();
      b.dataset.confirm = ''; b.textContent = 'Lernstand zurücksetzen';
      $('#fcIOMsg').textContent = 'Lernstand zurückgesetzt (eigene Karten bleiben erhalten).';
      refresh();
      buildQueue();
    };
    document.addEventListener('keydown', (e) => {
      if (root.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
      const a = document.activeElement;
      if (e.key === ' ' || e.key === 'Enter') {
        if (!current || (a && a.id === 'fcCard')) return;            // die Karte selbst reagiert schon
        if (e.key === 'Enter' && a && a.closest('button, summary, a')) return;
        e.preventDefault();
        flip();
      } else if (flipped && e.key === '1') rate('again');
      else if (flipped && e.key === '2') rate('hard');
      else if (flipped && e.key === '3') rate('good');
    });

    return {
      show() { cramming = false; refresh(); buildQueue(); },
      dueCount() { return stats('all').due; },
    };
  }

  window.createFlashcards = createFlashcards;
})();
