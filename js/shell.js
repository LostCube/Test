/*
 * Simuliertes Linux-Terminal mit virtuellem Dateisystem.
 * Läuft komplett im Browser – nichts davon berührt deinen echten Rechner.
 */
(function () {
  'use strict';

  const USER = 'lerner', HOST = 'codelab', HOME = '/home/' + USER;
  const MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  // Markierungen für Farben im Terminal (werden beim Umleiten/Pipen entfernt)
  const DIR = '\u0001', EXE = '\u0003', HIT = '\u0004', END = '\u0002';
  const stripMarks = (s) => s.replace(/[\u0001-\u0004]/g, '');

  /* ---------------- Dateisystem ---------------- */
  const dirNode = () => ({ type: 'dir', children: Object.create(null), mode: 0o755, mtime: Date.now() });
  const fileNode = (content) => ({ type: 'file', content: content || '', mode: 0o644, mtime: Date.now() });
  const parentOf = (p) => p.slice(0, p.lastIndexOf('/')) || '/';
  const baseName = (p) => p.slice(p.lastIndexOf('/') + 1);
  function clone(n) {
    if (n.type === 'file') return Object.assign({}, n, { mtime: Date.now() });
    const c = Object.assign({}, n, { children: Object.create(null), mtime: Date.now() });
    for (const k in n.children) c.children[k] = clone(n.children[k]);
    return c;
  }

  class VFS {
    constructor(spec) {
      this.root = dirNode();
      ['/bin', '/etc', '/tmp', '/usr/bin', '/var/log', HOME].forEach((d) => this.mkdirp(d));
      this.write('/etc/hostname', HOST + '\n');
      this.write('/etc/os-release', 'NAME="CodeLab Linux"\nVERSION="1.0"\n');
      for (const [p, c] of Object.entries(spec || {})) {
        const abs = HOME + '/' + p;
        if (p.endsWith('/')) this.mkdirp(abs.slice(0, -1));
        else {
          this.mkdirp(parentOf(abs));
          this.write(abs, c);
          if (/\.sh$/.test(p) && /^#!/.test(c) && c.includes('#x')) this.get(abs).mode = 0o755;
        }
      }
    }
    norm(path, cwd) {
      if (path === '~' || path.startsWith('~/')) path = HOME + path.slice(1);
      if (!path.startsWith('/')) path = cwd + '/' + path;
      const parts = [];
      for (const s of path.split('/')) {
        if (!s || s === '.') continue;
        if (s === '..') parts.pop(); else parts.push(s);
      }
      return '/' + parts.join('/');
    }
    get(abs) {
      let n = this.root;
      for (const s of abs.split('/').filter(Boolean)) {
        if (!n || n.type !== 'dir') return null;
        n = n.children[s];
      }
      return n || null;
    }
    mkdirp(abs) {
      let n = this.root;
      for (const s of abs.split('/').filter(Boolean)) {
        if (!n.children[s]) n.children[s] = dirNode();
        n = n.children[s];
        if (n.type !== 'dir') return null;
      }
      return n;
    }
    write(abs, content, append) {
      const dir = this.get(parentOf(abs));
      if (!dir || dir.type !== 'dir') return false;
      const name = baseName(abs);
      const ex = dir.children[name];
      if (ex && ex.type === 'dir') return false;
      if (ex) { ex.content = append ? ex.content + content : content; ex.mtime = Date.now(); }
      else dir.children[name] = fileNode(content);
      return true;
    }
    remove(abs) {
      const dir = this.get(parentOf(abs));
      if (dir) delete dir.children[baseName(abs)];
    }
    // Hilfen für Tests (Pfade relativ zum Home-Verzeichnis)
    abs(rel) { return this.norm(rel, HOME); }
    exists(rel) { return !!this.get(this.abs(rel)); }
    isDir(rel) { const n = this.get(this.abs(rel)); return !!n && n.type === 'dir'; }
    isFile(rel) { const n = this.get(this.abs(rel)); return !!n && n.type === 'file'; }
    read(rel) { const n = this.get(this.abs(rel)); return n && n.type === 'file' ? n.content : null; }
    list(rel) { const n = this.get(this.abs(rel)); return n && n.type === 'dir' ? Object.keys(n.children).sort() : []; }
    isExecutable(rel) { const n = this.get(this.abs(rel)); return !!n && (n.mode & 0o100) !== 0; }
  }

  /* ---------------- Hilfsfunktionen ---------------- */
  function globToRegex(g, flags) {
    return new RegExp('^' + g.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.').replace(/\[!/g, '[^') + '$', flags || '');
  }
  function parseFlags(args, valued) {
    const f = new Set(), vals = {}, rest = [];
    let only = false;
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (only || a === '-' || !a.startsWith('-') || /^-\d+$/.test(a) && !valued) { rest.push(a); continue; }
      if (a === '--') { only = true; continue; }
      if (a.startsWith('--')) { f.add(a.slice(2)); continue; }
      for (let j = 1; j < a.length; j++) {
        const c = a[j];
        if (valued && valued.includes(c)) {
          vals[c] = a.slice(j + 1) || args[++i];
          break;
        }
        f.add(c);
      }
    }
    return { f, vals, rest };
  }
  const perm = (mode) => [6, 3, 0].map((s) => ((mode >> s) & 4 ? 'r' : '-') + ((mode >> s) & 2 ? 'w' : '-') + ((mode >> s) & 1 ? 'x' : '-')).join('');
  const fmtDate = (t) => { const d = new Date(t); return MONTHS[d.getMonth()] + ' ' + String(d.getDate()).padStart(2) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const sizeOf = (n) => (n.type === 'dir' ? 4096 : new TextEncoder().encode(n.content).length);
  const lines = (s) => { const l = s.split('\n'); if (l[l.length - 1] === '') l.pop(); return l; };
  const NF = 'Datei oder Verzeichnis nicht gefunden';

  /* ---------------- Hilfetexte ---------------- */
  const HELP = {
    pwd: 'zeigt das aktuelle Verzeichnis (print working directory)',
    ls: 'listet Dateien auf  ·  -l ausführlich  ·  -a auch versteckte',
    cd: 'wechselt das Verzeichnis  ·  cd ..  eine Ebene hoch  ·  cd ~  nach Hause',
    mkdir: 'legt Verzeichnisse an  ·  -p mit allen Zwischenordnern',
    touch: 'legt eine leere Datei an (oder aktualisiert die Zeit)',
    cat: 'gibt den Inhalt von Dateien aus',
    echo: 'gibt Text aus  ·  echo "Hi" > datei  schreibt in eine Datei',
    rm: 'löscht Dateien  ·  -r auch Verzeichnisse  ·  -f ohne Nachfrage/Fehler',
    rmdir: 'löscht ein leeres Verzeichnis',
    cp: 'kopiert  ·  cp quelle ziel  ·  -r für Verzeichnisse',
    mv: 'verschiebt oder benennt um  ·  mv alt neu',
    head: 'erste Zeilen einer Datei  ·  -n 5',
    tail: 'letzte Zeilen einer Datei  ·  -n 5',
    wc: 'zählt  ·  -l Zeilen  ·  -w Wörter  ·  -c Bytes',
    grep: 'sucht Text  ·  -i Groß/klein egal  ·  -n Zeilennummern  ·  -c zählen  ·  -v umkehren  ·  -r rekursiv',
    find: 'sucht Dateien  ·  find . -name "*.txt"  ·  -type f / -type d',
    sort: 'sortiert Zeilen  ·  -r rückwärts  ·  -n numerisch  ·  -u eindeutig',
    uniq: 'entfernt aufeinanderfolgende Duplikate  ·  -c zählen',
    chmod: 'ändert Rechte  ·  chmod +x datei  ·  chmod 644 datei',
    tree: 'zeigt die Verzeichnisstruktur als Baum',
    history: 'zeigt deine bisherigen Befehle',
    clear: 'leert das Terminal (auch Strg+L)',
    whoami: 'zeigt deinen Benutzernamen',
    date: 'zeigt Datum und Uhrzeit',
    man: 'kurze Hilfe zu einem Befehl  ·  man ls',
    help: 'zeigt diese Übersicht',
  };

  /* ---------------- Befehle ---------------- */
  const CMDS = {
    pwd(a, io, sh) { io.out(sh.cwd + '\n'); },

    cd(a, io, sh) {
      let t = a[0];
      if (!t || t === '~') t = HOME;
      if (t === '-') { t = sh.oldpwd || sh.cwd; io.out(t + '\n'); }
      const p = sh.fs.norm(t, sh.cwd), n = sh.fs.get(p);
      if (!n) return io.fail('cd: ' + a[0] + ': ' + NF);
      if (n.type !== 'dir') return io.fail('cd: ' + a[0] + ': Ist kein Verzeichnis');
      sh.oldpwd = sh.cwd;
      sh.cwd = p;
    },

    ls(a, io, sh) {
      const { f, rest } = parseFlags(a);
      const targets = rest.length ? rest : ['.'];
      const long = f.has('l'), all = f.has('a');
      let code = 0;
      const name = (nm, n) => !io.tty ? nm : n.type === 'dir' ? DIR + nm + END : n.mode & 0o100 ? EXE + nm + END : nm;
      const longLine = (nm, n) => (n.type === 'dir' ? 'd' : '-') + perm(n.mode) + ' 1 ' + USER + ' ' + USER + ' ' +
        String(sizeOf(n)).padStart(5) + ' ' + fmtDate(n.mtime) + ' ' + name(nm, n);
      const files = [], dirs = [];
      for (const t of targets) {
        const p = sh.fs.norm(t, sh.cwd), n = sh.fs.get(p);
        if (!n) { io.err("ls: Zugriff auf '" + t + "' nicht möglich: " + NF + '\n'); code = 2; }
        else if (n.type === 'file') files.push([t, n]);
        else dirs.push([t, n, p]);
      }
      if (files.length) io.out((long ? files.map(([t, n]) => longLine(t, n)).join('\n') : files.map(([t, n]) => name(t, n)).join('  ')) + '\n');
      dirs.forEach(([t, n, p], i) => {
        if (targets.length > 1) io.out((i || files.length ? '\n' : '') + t + ':\n');
        let names = Object.keys(n.children).sort((x, y) => x.localeCompare(y, 'de'));
        if (!all) names = names.filter((x) => !x.startsWith('.'));
        const entries = names.map((nm) => [nm, n.children[nm]]);
        if (all) entries.unshift(['.', n], ['..', sh.fs.get(parentOf(p))]);
        if (long) {
          io.out('insgesamt ' + entries.length * 4 + '\n');
          entries.forEach(([nm, c]) => io.out(longLine(nm, c) + '\n'));
        } else if (entries.length) {
          io.out(io.tty ? entries.map(([nm, c]) => name(nm, c)).join('  ') + '\n' : entries.map(([nm]) => nm).join('\n') + '\n');
        }
      });
      return code;
    },

    mkdir(a, io, sh) {
      const { f, rest } = parseFlags(a);
      if (!rest.length) return io.fail('mkdir: Operand fehlt');
      let code = 0;
      for (const t of rest) {
        const p = sh.fs.norm(t, sh.cwd);
        const ex = sh.fs.get(p);
        if (ex) { if (!f.has('p')) { io.err('mkdir: das Verzeichnis „' + t + '“ kann nicht angelegt werden: Die Datei existiert bereits\n'); code = 1; } continue; }
        const parent = sh.fs.get(parentOf(p));
        if (!f.has('p') && (!parent || parent.type !== 'dir')) { io.err('mkdir: das Verzeichnis „' + t + '“ kann nicht angelegt werden: ' + NF + '\n'); code = 1; continue; }
        if (!sh.fs.mkdirp(p)) { io.err('mkdir: „' + t + '“: Ist kein Verzeichnis\n'); code = 1; }
      }
      return code;
    },

    touch(a, io, sh) {
      if (!a.length) return io.fail('touch: Dateioperand fehlt');
      let code = 0;
      for (const t of a) {
        const p = sh.fs.norm(t, sh.cwd), n = sh.fs.get(p);
        if (n) n.mtime = Date.now();
        else if (!sh.fs.write(p, '')) { io.err("touch: '" + t + "' kann nicht berührt werden: " + NF + '\n'); code = 1; }
      }
      return code;
    },

    cat(a, io, sh) {
      const { f, rest } = parseFlags(a);
      if (!rest.length) { io.out(io.stdin); return; }
      let code = 0, nr = 0;
      for (const t of rest) {
        const n = sh.fs.get(sh.fs.norm(t, sh.cwd));
        if (!n) { io.err('cat: ' + t + ': ' + NF + '\n'); code = 1; }
        else if (n.type === 'dir') { io.err('cat: ' + t + ': Ist ein Verzeichnis\n'); code = 1; }
        else if (f.has('n')) io.out(lines(n.content).map((l) => String(++nr).padStart(6) + '\t' + l).join('\n') + '\n');
        else io.out(n.content);
      }
      return code;
    },

    echo(a, io) {
      let nl = true;
      if (a[0] === '-n') { nl = false; a = a.slice(1); }
      if (a[0] === '-e') a = a.slice(1).map((x) => x.replace(/\\n/g, '\n').replace(/\\t/g, '\t'));
      io.out(a.join(' ') + (nl ? '\n' : ''));
    },

    rm(a, io, sh) {
      const { f, rest } = parseFlags(a);
      const rec = f.has('r') || f.has('R') || f.has('recursive'), force = f.has('f');
      if (!rest.length) return force ? 0 : io.fail('rm: Operand fehlt');
      let code = 0;
      for (const t of rest) {
        const p = sh.fs.norm(t, sh.cwd), n = sh.fs.get(p);
        if (p === '/' || p === HOME || HOME.startsWith(p + '/')) { io.err("rm: '" + t + "' wird nicht entfernt – das wäre fatal 😅\n"); code = 1; continue; }
        if (!n) { if (!force) { io.err("rm: das Entfernen von '" + t + "' ist nicht möglich: " + NF + '\n'); code = 1; } continue; }
        if (n.type === 'dir' && !rec) { io.err("rm: das Entfernen von '" + t + "' ist nicht möglich: Ist ein Verzeichnis\n"); code = 1; continue; }
        if ((sh.cwd + '/').startsWith(p + '/')) sh.cwd = parentOf(p);
        sh.fs.remove(p);
      }
      return code;
    },

    rmdir(a, io, sh) {
      if (!a.length) return io.fail('rmdir: Operand fehlt');
      let code = 0;
      for (const t of a) {
        const p = sh.fs.norm(t, sh.cwd), n = sh.fs.get(p);
        if (!n) { io.err("rmdir: '" + t + "' konnte nicht entfernt werden: " + NF + '\n'); code = 1; }
        else if (n.type !== 'dir') { io.err("rmdir: '" + t + "' konnte nicht entfernt werden: Ist kein Verzeichnis\n"); code = 1; }
        else if (Object.keys(n.children).length) { io.err("rmdir: '" + t + "' konnte nicht entfernt werden: Das Verzeichnis ist nicht leer\n"); code = 1; }
        else sh.fs.remove(p);
      }
      return code;
    },

    cp(a, io, sh) { return copyMove('cp', a, io, sh, false); },
    mv(a, io, sh) { return copyMove('mv', a, io, sh, true); },

    head(a, io, sh) { return headTail('head', a, io, sh); },
    tail(a, io, sh) { return headTail('tail', a, io, sh); },

    wc(a, io, sh) {
      const { f, rest } = parseFlags(a);
      const pick = f.size ? ['l', 'w', 'c'].filter((x) => f.has(x)) : ['l', 'w', 'c'];
      const count = (s) => ({ l: (s.match(/\n/g) || []).length, w: s.split(/\s+/).filter(Boolean).length, c: new TextEncoder().encode(s).length });
      const fmt = (c, nm) => pick.map((k) => (pick.length > 1 ? String(c[k]).padStart(3) : c[k])).join(' ') + (nm ? ' ' + nm : '');
      if (!rest.length) { io.out(fmt(count(io.stdin)) + '\n'); return; }
      let code = 0;
      for (const t of rest) {
        const n = sh.fs.get(sh.fs.norm(t, sh.cwd));
        if (!n) { io.err('wc: ' + t + ': ' + NF + '\n'); code = 1; }
        else if (n.type === 'dir') { io.err('wc: ' + t + ': Ist ein Verzeichnis\n'); io.out(fmt({ l: 0, w: 0, c: 0 }, t) + '\n'); }
        else io.out(fmt(count(n.content), t) + '\n');
      }
      return code;
    },

    grep(a, io, sh) {
      const { f, vals, rest } = parseFlags(a, ['e']);
      const pattern = vals.e !== undefined ? vals.e : rest.shift();
      if (pattern === undefined) return io.fail('Aufruf: grep [OPTION]… MUSTER [DATEI]…', 2);
      let re;
      try { re = new RegExp(pattern, f.has('i') ? 'gi' : 'g'); }
      catch (e) { re = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), f.has('i') ? 'gi' : 'g'); }
      const sources = [];
      const walk = (p, label) => {
        const n = sh.fs.get(p);
        if (!n) { io.err('grep: ' + label + ': ' + NF + '\n'); return; }
        if (n.type === 'dir') {
          if (!f.has('r') && !f.has('R')) { io.err('grep: ' + label + ': Ist ein Verzeichnis\n'); return; }
          Object.keys(n.children).sort().forEach((c) => walk(p + '/' + c, label.replace(/\/$/, '') + '/' + c));
        } else sources.push([label, n.content]);
      };
      if (!rest.length) { if (f.has('r')) walk(sh.cwd, '.'); else sources.push(['(Standardeingabe)', io.stdin]); }
      rest.forEach((t) => walk(sh.fs.norm(t, sh.cwd), t));
      const prefix = sources.length > 1 || f.has('r');
      let found = 0;
      for (const [label, text] of sources) {
        let c = 0;
        lines(text).forEach((l, i) => {
          re.lastIndex = 0;
          const hit = re.test(l);
          if (hit === f.has('v')) return;
          c++;
          if (f.has('c') || f.has('l')) return;
          re.lastIndex = 0;
          const shown = io.tty && !f.has('v') ? l.replace(re, (m) => HIT + m + END) : l;
          io.out((prefix ? label + ':' : '') + (f.has('n') ? (i + 1) + ':' : '') + shown + '\n');
        });
        if (f.has('c')) io.out((prefix ? label + ':' : '') + c + '\n');
        if (f.has('l') && c) io.out(label + '\n');
        found += c;
      }
      return found ? 0 : 1;
    },

    find(a, io, sh) {
      let start = '.', i = 0;
      if (a[0] && !a[0].startsWith('-')) { start = a[0]; i = 1; }
      let nameRe = null, type = null, maxdepth = Infinity;
      for (; i < a.length; i++) {
        if (a[i] === '-name' || a[i] === '-iname') nameRe = globToRegex(a[++i] || '', a[i - 1] === '-iname' ? 'i' : '');
        else if (a[i] === '-type') type = a[++i];
        else if (a[i] === '-maxdepth') maxdepth = +a[++i];
        else return io.fail("find: Unbekannte Option '" + a[i] + "'");
      }
      const root = sh.fs.get(sh.fs.norm(start, sh.cwd));
      if (!root) return io.fail("find: '" + start + "': " + NF);
      const visit = (n, label, depth) => {
        const okType = !type || (type === 'd' ? n.type === 'dir' : n.type === 'file');
        if (okType && (!nameRe || nameRe.test(depth === 0 ? baseName(sh.fs.norm(start, sh.cwd)) : baseName(label)))) io.out(label + '\n');
        if (n.type === 'dir' && depth < maxdepth) Object.keys(n.children).sort().forEach((c) => visit(n.children[c], label.replace(/\/$/, '') + '/' + c, depth + 1));
      };
      visit(root, start, 0);
    },

    sort(a, io, sh) {
      const { f, rest } = parseFlags(a);
      let text = io.stdin;
      if (rest.length) {
        text = '';
        for (const t of rest) {
          const n = sh.fs.get(sh.fs.norm(t, sh.cwd));
          if (!n || n.type !== 'file') return io.fail('sort: ' + t + ': ' + NF, 2);
          text += n.content.endsWith('\n') || !n.content ? n.content : n.content + '\n';
        }
      }
      let l = lines(text);
      l.sort(f.has('n') ? (x, y) => parseFloat(x) - parseFloat(y) || x.localeCompare(y, 'de') : (x, y) => x.localeCompare(y, 'de'));
      if (f.has('r')) l.reverse();
      if (f.has('u')) l = l.filter((x, i) => i === 0 || x !== l[i - 1]);
      if (l.length) io.out(l.join('\n') + '\n');
    },

    uniq(a, io, sh) {
      const { f, rest } = parseFlags(a);
      let text = io.stdin;
      if (rest.length) {
        const n = sh.fs.get(sh.fs.norm(rest[0], sh.cwd));
        if (!n || n.type !== 'file') return io.fail('uniq: ' + rest[0] + ': ' + NF);
        text = n.content;
      }
      const out = [];
      for (const l of lines(text)) {
        if (out.length && out[out.length - 1][0] === l) out[out.length - 1][1]++;
        else out.push([l, 1]);
      }
      if (out.length) io.out(out.map(([l, c]) => (f.has('c') ? String(c).padStart(7) + ' ' : '') + l).join('\n') + '\n');
    },

    chmod(a, io, sh) {
      if (a.length < 2) return io.fail('chmod: Operand fehlt');
      const [mode, ...targets] = a;
      let code = 0;
      for (const t of targets) {
        const n = sh.fs.get(sh.fs.norm(t, sh.cwd));
        if (!n) { io.err("chmod: Zugriff auf '" + t + "' nicht möglich: " + NF + '\n'); code = 1; continue; }
        if (/^[0-7]{3}$/.test(mode)) { n.mode = parseInt(mode, 8); continue; }
        const m = /^([ugoa]*)([+\-=])([rwx]+)$/.exec(mode);
        if (!m) return io.fail("chmod: ungültiger Modus: „" + mode + "“");
        const who = m[1] && !m[1].includes('a') ? m[1] : 'ugo';
        let bits = 0;
        for (const w of who) for (const p of m[3]) bits |= { r: 4, w: 2, x: 1 }[p] << { u: 6, g: 3, o: 0 }[w];
        if (m[2] === '+') n.mode |= bits;
        else if (m[2] === '-') n.mode &= ~bits;
        else { let mask = 0; for (const w of who) mask |= 7 << { u: 6, g: 3, o: 0 }[w]; n.mode = (n.mode & ~mask) | bits; }
      }
      return code;
    },

    tree(a, io, sh) {
      const start = a[0] || '.';
      const root = sh.fs.get(sh.fs.norm(start, sh.cwd));
      if (!root || root.type !== 'dir') return io.fail(start + ' [Fehler beim Öffnen des Verzeichnisses]');
      let dirs = 0, files = 0;
      io.out((io.tty ? DIR + start + END : start) + '\n');
      const walk = (n, pre) => {
        const names = Object.keys(n.children).filter((x) => !x.startsWith('.')).sort((x, y) => x.localeCompare(y, 'de'));
        names.forEach((nm, i) => {
          const c = n.children[nm], last = i === names.length - 1;
          io.out(pre + (last ? '└── ' : '├── ') + (io.tty && c.type === 'dir' ? DIR + nm + END : nm) + '\n');
          if (c.type === 'dir') { dirs++; walk(c, pre + (last ? '    ' : '│   ')); } else files++;
        });
      };
      walk(root, '');
      io.out('\n' + dirs + ' Verzeichnisse, ' + files + ' Dateien\n');
    },

    whoami(a, io) { io.out(USER + '\n'); },
    hostname(a, io) { io.out(HOST + '\n'); },
    uname(a, io) { io.out(a.includes('-a') ? 'Linux codelab 6.1.0-codelab #1 SMP x86_64 GNU/Linux\n' : 'Linux\n'); },
    date(a, io) { io.out(new Date().toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + '\n'); },
    history(a, io, sh) { io.out(sh.history.map((c, i) => String(i + 1).padStart(5) + '  ' + c).join('\n') + '\n'); },
    clear(a, io, sh) { sh.clearScreen = true; },
    true() {},
    false() { return 1; },
    help(a, io) {
      io.out('Verfügbare Befehle:\n\n' + Object.entries(HELP).map(([k, v]) => '  ' + k.padEnd(9) + v).join('\n') +
        '\n\nAußerdem:  befehl1 | befehl2  (Pipe)  ·  > datei  (überschreiben)  ·  >> datei  (anhängen)  ·  &&  ·  ;  ·  *.txt\n' +
        'Tasten: ↑/↓ Verlauf  ·  Tab vervollständigen  ·  Strg+L leeren  ·  Strg+C abbrechen\n');
    },
    man(a, io) {
      if (!a[0]) return io.fail('Welche Handbuchseite wollen Sie?  z. B.  man ls');
      if (!HELP[a[0]]) return io.fail('Kein Handbucheintrag für ' + a[0] + ' vorhanden', 16);
      io.out(a[0].toUpperCase() + '(1)\n\n  ' + a[0] + ' – ' + HELP[a[0]] + '\n');
    },
    sudo(a, io) { return io.fail(USER + ' ist nicht in der sudoers-Datei. Dieser Vorfall wird gemeldet. 😉'); },
    nano(a, io) { return io.fail('In dieser Sandbox gibt es keinen Texteditor – nutze  echo "Text" > datei  oder  echo "mehr" >> datei'); },
  };
  CMDS.vim = CMDS.vi = CMDS.nano;
  CMDS.dir = CMDS.ls;

  function headTail(name, a, io, sh) {
    const { f, vals, rest } = parseFlags(a.map((x) => (/^-\d+$/.test(x) ? '-n' + x.slice(1) : x)), ['n']);
    const n = vals.n !== undefined ? parseInt(vals.n, 10) : 10;
    if (isNaN(n)) return io.fail(name + ': ungültige Anzahl von Zeilen: „' + vals.n + '“');
    const take = (text) => { const l = lines(text); const s = name === 'head' ? l.slice(0, n) : l.slice(Math.max(0, l.length - n)); return s.length ? s.join('\n') + '\n' : ''; };
    if (!rest.length) { io.out(take(io.stdin)); return; }
    let code = 0;
    rest.forEach((t, i) => {
      const node = sh.fs.get(sh.fs.norm(t, sh.cwd));
      if (!node) { io.err(name + ": '" + t + "' kann nicht zum Lesen geöffnet werden: " + NF + '\n'); code = 1; return; }
      if (node.type === 'dir') { io.err(name + ": Fehler beim Lesen von '" + t + "': Ist ein Verzeichnis\n"); code = 1; return; }
      if (rest.length > 1) io.out((i ? '\n' : '') + '==> ' + t + ' <==\n');
      io.out(take(node.content));
    });
    return code;
  }

  function copyMove(name, a, io, sh, move) {
    const { f, rest } = parseFlags(a);
    if (rest.length < 2) return io.fail(name + ': ' + (rest.length ? "Fehlender Zieldatei-Operand nach '" + rest[0] + "'" : 'Dateioperand fehlt'));
    const dest = rest.pop();
    const destAbs = sh.fs.norm(dest, sh.cwd);
    const destNode = sh.fs.get(destAbs);
    const intoDir = destNode && destNode.type === 'dir';
    if (rest.length > 1 && !intoDir) return io.fail(name + ": Ziel '" + dest + "' ist kein Verzeichnis");
    let code = 0;
    for (const s of rest) {
      const sAbs = sh.fs.norm(s, sh.cwd), src = sh.fs.get(sAbs);
      if (!src) { io.err(name + ": der Aufruf von stat für '" + s + "' ist nicht möglich: " + NF + '\n'); code = 1; continue; }
      if (src.type === 'dir' && !move && !f.has('r') && !f.has('R') && !f.has('a')) { io.err(name + ": -r nicht angegeben; Verzeichnis '" + s + "' wird ausgelassen\n"); code = 1; continue; }
      const target = intoDir ? destAbs + '/' + baseName(sAbs) : destAbs;
      if (target === sAbs) { io.err(name + ": '" + s + "' und '" + dest + "' sind dieselbe Datei\n"); code = 1; continue; }
      if ((target + '/').startsWith(sAbs + '/')) { io.err(name + ": '" + s + "' kann nicht in sich selbst kopiert werden\n"); code = 1; continue; }
      const parent = sh.fs.get(parentOf(target));
      if (!parent || parent.type !== 'dir') { io.err(name + ": '" + dest + "' kann nicht angelegt werden: " + NF + '\n'); code = 1; continue; }
      const existing = parent.children[baseName(target)];
      if (existing && existing.type === 'dir' && src.type === 'file') { io.err(name + ": Verzeichnis '" + dest + "' kann nicht mit Nicht-Verzeichnis überschrieben werden\n"); code = 1; continue; }
      parent.children[baseName(target)] = move ? src : clone(src);
      if (move) {
        sh.fs.remove(sAbs);
        if ((sh.cwd + '/').startsWith(sAbs + '/')) sh.cwd = target + sh.cwd.slice(sAbs.length);
      }
    }
    return code;
  }

  /* ---------------- Parser ---------------- */
  function tokenize(line, sh) {
    const toks = [];
    let i = 0;
    const n = line.length;
    const vars = { HOME, USER, PWD: sh.cwd, SHELL: '/bin/bash', HOSTNAME: HOST };
    while (i < n) {
      const c = line[i];
      if (c === ' ' || c === '\t') { i++; continue; }
      if (c === '#') break;
      if (line.startsWith('&&', i)) { toks.push({ op: '&&' }); i += 2; continue; }
      if (line.startsWith('||', i)) { toks.push({ op: '||' }); i += 2; continue; }
      if (line.startsWith('2>>', i)) { toks.push({ op: '2>>' }); i += 3; continue; }
      if (line.startsWith('2>', i)) { toks.push({ op: '2>' }); i += 2; continue; }
      if (line.startsWith('>>', i)) { toks.push({ op: '>>' }); i += 2; continue; }
      if ('|;><'.includes(c)) { toks.push({ op: c }); i++; continue; }
      let word = '', glob = false, quotedAny = false;
      while (i < n && !' \t|;><'.includes(line[i]) && !line.startsWith('&&', i)) {
        const ch = line[i];
        if (ch === "'") {
          const j = line.indexOf("'", i + 1);
          if (j < 0) throw new Error('Syntaxfehler: fehlendes schließendes \'');
          word += line.slice(i + 1, j); i = j + 1; quotedAny = true;
        } else if (ch === '"') {
          let j = i + 1;
          while (j < n && line[j] !== '"') {
            if (line[j] === '\\' && j + 1 < n) { word += line[j + 1]; j += 2; continue; }
            if (line[j] === '$') { const m = /^\$\{?(\w+)\}?/.exec(line.slice(j)); if (m) { word += vars[m[1]] || ''; j += m[0].length; continue; } }
            word += line[j++];
          }
          if (j >= n) throw new Error('Syntaxfehler: fehlendes schließendes "');
          i = j + 1; quotedAny = true;
        } else if (ch === '\\' && i + 1 < n) { word += line[i + 1]; i += 2; }
        else if (ch === '$') {
          const m = /^\$\{?(\w+)\}?/.exec(line.slice(i));
          if (m) { word += vars[m[1]] || ''; i += m[0].length; } else { word += ch; i++; }
        } else {
          if (ch === '~' && word === '' && (i + 1 >= n || line[i + 1] === '/' || ' \t'.includes(line[i + 1]))) { word += HOME; i++; continue; }
          if (ch === '*' || ch === '?') glob = true;
          word += ch; i++;
        }
      }
      toks.push({ word, glob, quoted: quotedAny });
    }
    return toks;
  }

  function expandGlob(tok, sh) {
    if (!tok.glob) return [tok.word];
    const w = tok.word;
    const slash = w.lastIndexOf('/');
    const dirPart = slash >= 0 ? w.slice(0, slash + 1) : '';
    const pat = w.slice(slash + 1);
    if (/[*?]/.test(dirPart)) return [w];
    const dir = sh.fs.get(sh.fs.norm(dirPart || '.', sh.cwd));
    if (!dir || dir.type !== 'dir') return [w];
    const re = globToRegex(pat);
    const hits = Object.keys(dir.children).filter((nm) => re.test(nm) && (pat.startsWith('.') || !nm.startsWith('.'))).sort();
    return hits.length ? hits.map((h) => dirPart + h) : [w];
  }

  /* ---------------- Shell ---------------- */
  class Shell {
    constructor(spec) {
      this.fs = new VFS(spec && spec.fs);
      this.cwd = spec && spec.cwd ? this.fs.norm(spec.cwd, HOME) : HOME;
      this.oldpwd = null;
      this.history = [];
      this.ran = [];          // alle ausgeführten Befehle (Namen) – für Tests
      this.lastOutput = '';
      this.clearScreen = false;
      this.depth = 0;
    }
    used(name) { return this.ran.includes(name); }
    prompt() {
      const p = this.cwd === HOME ? '~' : this.cwd.startsWith(HOME + '/') ? '~' + this.cwd.slice(HOME.length) : this.cwd;
      return { user: USER + '@' + HOST, path: p };
    }

    /** Führt eine Befehlszeile aus und liefert die Terminal-Ausgabe (mit Farbmarkierungen) */
    exec(line) {
      let term = '';
      let toks;
      try { toks = tokenize(line, this); } catch (e) { return { output: 'bash: ' + e.message + '\n', code: 2 }; }
      // in Ketten (; && ||) aufteilen
      const chain = [];
      let cur = [];
      for (const t of toks) {
        if (t.op === ';' || t.op === '&&' || t.op === '||') { chain.push({ toks: cur, next: t.op }); cur = []; }
        else cur.push(t);
      }
      chain.push({ toks: cur, next: null });
      let code = 0, prevOp = null;
      for (const part of chain) {
        if (prevOp === '&&' && code !== 0) { prevOp = part.next; continue; }
        if (prevOp === '||' && code === 0) { prevOp = part.next; continue; }
        prevOp = part.next;
        if (!part.toks.length) {
          if (part.next && part.next !== ';') { term += "bash: Syntaxfehler beim unerwarteten Symbol „" + part.next + "“\n"; return { output: term, code: 2 }; }
          continue;
        }
        const r = this.runPipeline(part.toks);
        term += r.output;
        code = r.code;
      }
      return { output: term, code };
    }

    runPipeline(toks) {
      const cmds = [[]];
      for (const t of toks) { if (t.op === '|') cmds.push([]); else cmds[cmds.length - 1].push(t); }
      if (cmds.some((c) => !c.length)) return { output: "bash: Syntaxfehler beim unerwarteten Symbol „|“\n", code: 2 };
      let stdin = '', term = '', code = 0;
      for (let ci = 0; ci < cmds.length; ci++) {
        const ctoks = cmds[ci];
        const args = [];
        let outFile = null, append = false, errFile = null, errAppend = false, inFile = null;
        for (let i = 0; i < ctoks.length; i++) {
          const t = ctoks[i];
          if (t.op) {
            const target = ctoks[i + 1];
            if (!target || target.op) return { output: term + 'bash: Syntaxfehler beim unerwarteten Symbol „newline“\n', code: 2 };
            i++;
            const w = expandGlob(target, this)[0];
            if (t.op === '>' || t.op === '>>') { outFile = w; append = t.op === '>>'; }
            else if (t.op === '2>' || t.op === '2>>') { errFile = w; errAppend = t.op === '2>>'; }
            else if (t.op === '<') inFile = w;
          } else args.push(...expandGlob(t, this));
        }
        if (inFile) {
          const n = this.fs.get(this.fs.norm(inFile, this.cwd));
          if (!n || n.type !== 'file') { term += 'bash: ' + inFile + ': ' + NF + '\n'; code = 1; stdin = ''; continue; }
          stdin = n.content;
        }
        const name = args.shift();
        if (name === undefined) { code = 0; continue; }
        const isLast = ci === cmds.length - 1;
        const out = [], err = [];
        const io = {
          stdin,
          tty: isLast && !outFile,
          out: (s) => out.push(s),
          err: (s) => err.push(s),
          fail: (msg, c) => { err.push(msg + '\n'); return c || 1; },
        };
        code = this.runCommand(name, args, io);
        let stdout = out.join(''), stderr = err.join('');
        if (errFile) {
          if (errFile !== '/dev/null') this.fs.write(this.fs.norm(errFile, this.cwd), stripMarks(stderr), errAppend);
          stderr = '';
        }
        term += stderr;
        if (outFile) {
          if (outFile !== '/dev/null') {
            const abs = this.fs.norm(outFile, this.cwd);
            const ex = this.fs.get(abs);
            if (ex && ex.type === 'dir') { term += 'bash: ' + outFile + ': Ist ein Verzeichnis\n'; code = 1; }
            else if (!this.fs.write(abs, stripMarks(stdout), append)) { term += 'bash: ' + outFile + ': ' + NF + '\n'; code = 1; }
          }
          stdin = '';
        } else if (isLast) term += stdout;
        else stdin = stripMarks(stdout);
      }
      return { output: term, code };
    }

    runCommand(name, args, io) {
      // Skript ausführen: ./skript.sh oder bash skript.sh
      if (name.includes('/') || name === 'bash' || name === 'sh') {
        const scriptPath = name === 'bash' || name === 'sh' ? args[0] : name;
        if (!scriptPath) return io.fail('bash: interaktive Shells sind hier nicht nötig – du bist schon drin 🙂');
        const n = this.fs.get(this.fs.norm(scriptPath, this.cwd));
        if (!n) return io.fail('bash: ' + scriptPath + ': ' + NF, 127);
        if (n.type === 'dir') return io.fail('bash: ' + scriptPath + ': Ist ein Verzeichnis', 126);
        if (name.includes('/') && !(n.mode & 0o100)) return io.fail('bash: ' + scriptPath + ': Keine Berechtigung', 126);
        if (this.depth > 5) return io.fail('bash: zu tiefe Verschachtelung');
        this.ran.push('./' + baseName(scriptPath));
        this.depth++;
        let code = 0;
        for (const l of n.content.split('\n')) {
          if (!l.trim() || l.trim().startsWith('#')) continue;
          const r = this.exec(l);
          io.out(r.output);
          code = r.code;
        }
        this.depth--;
        return code;
      }
      const fn = Object.prototype.hasOwnProperty.call(CMDS, name) ? CMDS[name] : null;
      if (!fn) return io.fail(name + ': Befehl nicht gefunden  (tippe  help  für eine Übersicht)', 127);
      this.ran.push(name);
      const code = fn(args, io, this);
      return code || 0;
    }

    /** Tab-Vervollständigung: liefert den ergänzten Text */
    complete(text) {
      const m = /(\S*)$/.exec(text);
      const word = m[1];
      const before = text.slice(0, text.length - word.length);
      const first = !before.trim() || /[|;&]\s*$/.test(before);
      let options;
      if (first && !word.includes('/')) options = Object.keys(CMDS).filter((c) => c.startsWith(word)).map((c) => c + ' ');
      else {
        const slash = word.lastIndexOf('/');
        const dirPart = slash >= 0 ? word.slice(0, slash + 1) : '';
        const prefix = word.slice(slash + 1);
        const dir = this.fs.get(this.fs.norm(dirPart.replace(/^~/, HOME) || '.', this.cwd));
        if (!dir || dir.type !== 'dir') return { text, options: [] };
        options = Object.keys(dir.children).filter((c) => c.startsWith(prefix) && (prefix.startsWith('.') || !c.startsWith('.')))
          .sort().map((c) => dirPart + c + (dir.children[c].type === 'dir' ? '/' : ' '));
      }
      if (options.length === 1) return { text: before + options[0], options: [] };
      if (!options.length) return { text, options: [] };
      // gemeinsamer Präfix
      let common = options[0];
      for (const o of options) while (!o.startsWith(common)) common = common.slice(0, -1);
      return { text: before + common, options: options.map((o) => o.trim().replace(/^.*\/(?=.)/, '')) };
    }
  }

  /* ---------------- Terminal-Oberfläche ---------------- */
  function createTerminal(container, opts) {
    container.innerHTML = '<div class="term-out"></div><form class="term-line" autocomplete="off"><span class="term-prompt"></span>' +
      '<input class="term-input" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Terminal-Eingabe"></form>';
    const outEl = container.querySelector('.term-out');
    const form = container.querySelector('.term-line');
    const input = container.querySelector('.term-input');
    const promptEl = container.querySelector('.term-prompt');
    let sh = null, histPos = 0;

    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const colorize = (s) => esc(s)
      .replace(/\u0001([^\u0002]*)\u0002/g, '<span class="t-dir">$1</span>')
      .replace(/\u0003([^\u0002]*)\u0002/g, '<span class="t-exe">$1</span>')
      .replace(/\u0004([^\u0002]*)\u0002/g, '<span class="t-hit">$1</span>');
    const promptHtml = () => { const p = sh.prompt(); return '<span class="t-user">' + p.user + '</span>:<span class="t-path">' + esc(p.path) + '</span>$ '; };

    function print(html, cls) {
      const d = document.createElement('div');
      if (cls) d.className = cls;
      d.innerHTML = html;
      outEl.appendChild(d);
      container.scrollTop = container.scrollHeight;
    }
    function refreshPrompt() { promptEl.innerHTML = promptHtml(); }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const line = input.value;
      input.value = '';
      print(promptHtml() + esc(line));
      if (line.trim()) {
        if (sh.history[sh.history.length - 1] !== line) sh.history.push(line);
        const r = sh.exec(line);
        sh.lastOutput = stripMarks(r.output);
        if (sh.clearScreen) { outEl.innerHTML = ''; sh.clearScreen = false; }
        if (r.output) print(colorize(r.output.replace(/\n$/, '')), r.code ? 't-err-block' : '');
        opts.onCommand && opts.onCommand(line, r);
      }
      histPos = sh.history.length;
      refreshPrompt();
      container.scrollTop = container.scrollHeight;
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        histPos = Math.max(0, Math.min(sh.history.length, histPos + (e.key === 'ArrowUp' ? -1 : 1)));
        input.value = sh.history[histPos] || '';
        setTimeout(() => input.setSelectionRange(input.value.length, input.value.length));
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const r = sh.complete(input.value);
        input.value = r.text;
        if (r.options.length > 1) { print(promptHtml() + esc(input.value)); print(esc(r.options.join('  '))); }
      } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
        e.preventDefault(); outEl.innerHTML = '';
      } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && input.selectionStart === input.selectionEnd) {
        e.preventDefault(); print(promptHtml() + esc(input.value) + '^C'); input.value = '';
      }
    });
    container.addEventListener('mouseup', () => { if (!String(window.getSelection())) input.focus(); });

    return {
      start(spec, welcome) {
        sh = new Shell(spec);
        histPos = 0;
        outEl.innerHTML = '';
        if (welcome) print(esc(welcome), 't-sys');
        refreshPrompt();
        return sh;
      },
      get shell() { return sh; },
      focus() { input.focus({ preventScroll: true }); },
      run(line) { input.value = line; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); },
      print(text, cls) { print(esc(text), cls); },
    };
  }

  window.LinuxShell = Shell;
  window.createTerminal = createTerminal;
})();
