/* Kleiner Code-Editor: Textarea + Syntax-Highlighting-Overlay + Zeilennummern */
(function () {
  'use strict';

  const KEYWORDS = new Set(('const let var function return if else for while do break continue new class extends ' +
    'this typeof instanceof in of switch case default try catch finally throw async await yield delete void ' +
    'static get set super import export from').split(' '));
  const BUILTINS = new Set('true false null undefined NaN Infinity console Math JSON Array Object String Number Boolean Map Set Promise Date Error'.split(' '));

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?)|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_$][\w$]*)/g;

  const PY_KEYWORDS = new Set(('def return if elif else for while in not and or is class import from as try except finally ' +
    'raise with lambda pass break continue global nonlocal yield async await del assert match case').split(' '));
  const PY_BUILTINS = new Set(('None True False print len range int str float list dict set tuple enumerate zip sorted sum ' +
    'min max abs round input open type isinstance self super map filter any all reversed').split(' '));
  const PY_TOKEN = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[rbfRBF]{0,2}"(?:\\.|[^"\\\n])*"?|[rbfRBF]{0,2}'(?:\\.|[^'\\\n])*'?)|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)/g;

  function highlight(src, lang) {
    const py = lang === 'py';
    const RE = py ? PY_TOKEN : TOKEN, KW = py ? PY_KEYWORDS : KEYWORDS, BI = py ? PY_BUILTINS : BUILTINS;
    let out = '', last = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(src))) {
      out += esc(src.slice(last, m.index));
      const t = esc(m[0]);
      if (m[1]) out += '<span class="tk-c">' + t + '</span>';
      else if (m[2]) out += '<span class="tk-s">' + t + '</span>';
      else if (m[3]) out += '<span class="tk-n">' + t + '</span>';
      else if (KW.has(m[4])) out += '<span class="tk-k">' + t + '</span>';
      else if (BI.has(m[4])) out += '<span class="tk-b">' + t + '</span>';
      else if (/^\s*\(/.test(src.slice(RE.lastIndex, RE.lastIndex + 3))) out += '<span class="tk-f">' + t + '</span>';
      else out += t;
      last = RE.lastIndex;
    }
    return out + esc(src.slice(last)) + '\n\n\n';
  }

  function createEditor(textarea, highlightEl, gutterEl, opts) {
    const pre = highlightEl.parentElement;
    let lineCount = 0;
    let lang = 'js';
    const unit = () => (lang === 'py' ? '    ' : '  ');

    function insert(text) {
      textarea.focus();
      // execCommand erhält die Rückgängig-Funktion (Strg+Z)
      if (!document.execCommand || !document.execCommand('insertText', false, text)) {
        textarea.setRangeText(text, textarea.selectionStart, textarea.selectionEnd, 'end');
        textarea.dispatchEvent(new Event('input'));
      }
    }

    function refresh() {
      const v = textarea.value;
      highlightEl.innerHTML = highlight(v, lang);
      const lines = v.split('\n').length;
      if (lines !== lineCount) {
        lineCount = lines;
        let html = '';
        for (let i = 1; i <= lines; i++) html += '<div>' + i + '</div>';
        gutterEl.innerHTML = html;
      }
      markCurrentLine();
      syncScroll();
    }
    function markCurrentLine() {
      const line = textarea.value.slice(0, textarea.selectionStart).split('\n').length;
      const prev = gutterEl.querySelector('.cur');
      if (prev) prev.classList.remove('cur');
      const el = gutterEl.children[line - 1];
      if (el) el.classList.add('cur');
    }
    function syncScroll() {
      pre.scrollTop = textarea.scrollTop;
      pre.scrollLeft = textarea.scrollLeft;
      gutterEl.style.transform = 'translateY(' + -textarea.scrollTop + 'px)';
    }

    textarea.addEventListener('input', () => { refresh(); opts.onChange && opts.onChange(textarea.value); });
    textarea.addEventListener('scroll', syncScroll);
    textarea.addEventListener('keyup', markCurrentLine);
    textarea.addEventListener('click', markCurrentLine);

    textarea.addEventListener('keydown', (e) => {
      const { selectionStart: s, selectionEnd: en, value: v } = textarea;
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key === 'Enter') { e.preventDefault(); e.shiftKey ? opts.onTest() : opts.onRun(); return; }
      if (mod && e.key === 's') { e.preventDefault(); opts.onTest(); return; }

      if (e.key === 'Tab') {
        e.preventDefault();
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        if (s === en && !e.shiftKey) { insert(unit()); return; }
        // Mehrere Zeilen ein-/ausrücken
        const lineEnd = en > s && v[en - 1] === '\n' ? en - 1 : en;
        const block = v.slice(lineStart, lineEnd);
        const changed = e.shiftKey
          ? block.replace(lang === 'py' ? /^ {1,4}/gm : /^ {1,2}/gm, '')
          : block.replace(/^/gm, unit());
        textarea.setSelectionRange(lineStart, lineEnd);
        insert(changed);
        textarea.setSelectionRange(lineStart, lineStart + changed.length);
        return;
      }

      if (e.key === 'Enter' && !mod) {
        e.preventDefault();
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        const indent = /^[ \t]*/.exec(v.slice(lineStart, s))[0];
        const before = v.slice(0, s).trimEnd().slice(-1);
        const after = v.slice(en).match(/^[ \t]*(.)?/)[1];
        if ('{[('.includes(before) && before) {
          if ('}])'.includes(after) && after) {
            insert('\n' + indent + unit() + '\n' + indent);
            const pos = s + 1 + indent.length + unit().length;
            textarea.setSelectionRange(pos, pos);
          } else insert('\n' + indent + unit());
        } else if (lang === 'py' && before === ':') insert('\n' + indent + unit());
        else if (lang === 'py' && indent.length >= 4 && /^\s*(return|pass|break|continue|raise)\b/.test(v.slice(lineStart, s))) insert('\n' + indent.slice(4));
        else insert('\n' + indent);
        return;
      }

      if (e.key === '}' || e.key === ']' || e.key === ')') {
        // Schließende Klammer: Einrückung automatisch verringern
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        const lineBefore = v.slice(lineStart, s);
        if (lang !== 'py' && s === en && /^ {2,}$/.test(lineBefore)) {
          e.preventDefault();
          textarea.setSelectionRange(s - 2, s);
          insert(e.key);
          return;
        }
      }

      const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
      if (pairs[e.key] && s !== en) {
        // Auswahl in Klammern/Anführungszeichen einschließen
        e.preventDefault();
        insert(e.key + v.slice(s, en) + pairs[e.key]);
      }
    });

    return {
      get value() { return textarea.value; },
      set value(v) { textarea.value = v; textarea.scrollTop = 0; textarea.scrollLeft = 0; refresh(); },
      focus() { textarea.focus(); },
      setLanguage(l) { lang = l; textarea.style.tabSize = l === 'py' ? 4 : 2; refresh(); },
      refresh,
    };
  }

  window.createEditor = createEditor;
})();
