/*
 * Linux-Aufgaben: Jede Aufgabe startet mit einem eigenen, frischen Dateisystem (fs).
 * Pfade in fs sind relativ zu /home/lerner, ein "/" am Ende bedeutet Verzeichnis.
 * Tests sind Funktionen check(sh) → true/false und werden nach jedem Befehl automatisch geprüft.
 * sh.fs.isDir / isFile / read / exists / list / isExecutable · sh.cwd · sh.used('befehl') · sh.lastOutput
 */
(function () {
  const H = '/home/lerner';
  const NAMEN = 'Tom\nAnna\nBen\nTom\nLea\nAnna\nMax\nTom\nZoe\nBen\nEmil\nLea\n';
  const LOG = [
    '2024-05-01 08:00:01 INFO  Server gestartet',
    '2024-05-01 08:00:05 INFO  Verbindung zur Datenbank hergestellt',
    '2024-05-01 08:12:44 WARN  Langsame Anfrage: /api/produkte (1.8 s)',
    '2024-05-01 09:03:10 ERROR Datenbank-Timeout',
    '2024-05-01 09:03:11 INFO  Neuer Verbindungsversuch',
    '2024-05-01 10:22:57 ERROR Datei nicht gefunden: logo.png',
    '2024-05-01 11:45:00 INFO  Backup erstellt',
    '2024-05-01 12:01:33 WARN  Speicher zu 85 % belegt',
    '2024-05-01 13:37:00 ERROR Ungültiges Token für Benutzer 42',
    '2024-05-01 14:00:00 INFO  Server läuft stabil',
  ].join('\n') + '\n';

  window.SH_LESSONS = [
    {
      chapter: 'Spielwiese',
      items: [
        {
          id: 'sh-spielwiese',
          title: 'Freies Terminal',
          desc: `<p>Ein simuliertes Linux-Terminal mit eigenem Dateisystem. Hier kannst du nichts kaputt machen – mit <b>↺ Neu starten</b> ist alles wieder wie am Anfang.</p>
<p>Tippe <code>help</code> für eine Übersicht aller Befehle oder <code>man ls</code> für Hilfe zu einem Befehl.</p>
<ul><li><code>Tab</code> vervollständigt Befehle und Dateinamen</li><li><code>↑</code> / <code>↓</code> blättert durch deine letzten Befehle</li><li><code>Strg + L</code> leert das Terminal</li></ul>`,
          fs: {
            'dokumente/lebenslauf.txt': 'Name: Ada Lovelace\nBeruf: Programmiererin\n',
            'dokumente/notizen.md': '# Ideen\n- Linux lernen\n- Python lernen\n',
            'bilder/urlaub.jpg': '(Bilddaten)',
            'musik/': null,
            'hallo.sh': '#!/bin/bash\n#x\necho "Hallo aus einem Shell-Skript!"\nwhoami\ndate\n',
            '.versteckt': 'Dateien mit Punkt am Anfang sind versteckt. Finde mich mit ls -a!\n',
          },
          tests: [],
        },
      ],
    },
    {
      chapter: '1 · Orientierung',
      items: [
        {
          id: 'sh-pwd-ls',
          title: 'Wo bin ich?',
          desc: `<p>Im Terminal befindest du dich immer in einem <b>Verzeichnis</b> (Ordner).</p>
<ul><li><code>pwd</code> – zeigt, wo du gerade bist (<i>print working directory</i>)</li>
<li><code>ls</code> – listet auf, was hier liegt (<i>list</i>)</li>
<li><code>ls -l</code> – ausführliche Liste mit Größe, Datum und Rechten</li></ul>
<p>Das <code>~</code> im Prompt steht für dein <b>Home-Verzeichnis</b> <code>/home/lerner</code>.</p>
<p><b>Aufgabe:</b> Führe <code>pwd</code>, <code>ls</code> und <code>ls -l</code> aus.</p>`,
          fs: { 'dokumente/brief.txt': 'Liebe Oma,\n...\n', 'bilder/': null, 'todo.txt': 'Linux lernen\n' },
          hint: `<p>Einfach nacheinander eintippen und jeweils Enter drücken.</p>`,
          solution: `pwd\nls\nls -l`,
          tests: [
            { name: 'pwd ausgeführt', check: (sh) => sh.used('pwd') },
            { name: 'ls ausgeführt', check: (sh) => sh.used('ls') },
            { name: 'ls -l ausgeführt', check: (sh) => sh.history.some((c) => /\bls\b.*-\w*l/.test(c)) },
          ],
        },
        {
          id: 'sh-cd',
          title: 'Navigieren mit cd',
          desc: `<p>Mit <code>cd</code> (<i>change directory</i>) wechselst du das Verzeichnis:</p>
<pre>cd projekte        # in den Ordner "projekte"
cd projekte/blog   # mehrere Ebenen auf einmal
cd ..              # eine Ebene nach oben
cd ~               # zurück nach Hause (oder nur: cd)</pre>
<p><b>Aufgabe:</b> Finde heraus, wo die Datei <code>geheim.txt</code> liegt, und wechsle in genau dieses Verzeichnis. Tipp: Schau dich mit <code>ls</code> um.</p>`,
          fs: {
            'projekte/blog/artikel.md': '# Mein erster Artikel\n',
            'projekte/shop/backend/server.js': 'console.log("shop")\n',
            'projekte/shop/frontend/geheim.txt': 'Du hast mich gefunden! 🎉\n',
            'projekte/shop/frontend/index.html': '<h1>Shop</h1>\n',
            'urlaub/': null,
          },
          hint: `<p>Arbeite dich Schritt für Schritt vor: <code>cd projekte</code>, <code>ls</code>, <code>cd shop</code>, <code>ls</code> … Oder nutze <code>tree</code>, um alles auf einmal zu sehen.</p>`,
          solution: `cd projekte/shop/frontend\ncat geheim.txt`,
          tests: [
            { name: 'Du bist im Verzeichnis mit geheim.txt', check: (sh) => sh.cwd === H + '/projekte/shop/frontend' },
          ],
        },
        {
          id: 'sh-mkdir',
          title: 'Ordner anlegen',
          desc: `<p><code>mkdir name</code> legt ein Verzeichnis an. Mit <code>-p</code> werden fehlende Zwischenordner gleich mit erstellt:</p>
<pre>mkdir fotos
mkdir -p a/b/c</pre>
<p><b>Aufgabe:</b> Lege diese Struktur in deinem Home-Verzeichnis an:</p>
<pre>schule/
├── mathe/
│   └── hausaufgaben/
└── deutsch/</pre>`,
          fs: {},
          hint: `<p><code>mkdir -p schule/mathe/hausaufgaben schule/deutsch</code> – mkdir nimmt auch mehrere Namen auf einmal.</p>`,
          solution: `mkdir -p schule/mathe/hausaufgaben schule/deutsch\ntree`,
          tests: [
            { name: 'schule/mathe/hausaufgaben existiert', check: (sh) => sh.fs.isDir('schule/mathe/hausaufgaben') },
            { name: 'schule/deutsch existiert', check: (sh) => sh.fs.isDir('schule/deutsch') },
          ],
        },
      ],
    },
    {
      chapter: '2 · Dateien',
      items: [
        {
          id: 'sh-echo-cat',
          title: 'Dateien schreiben & lesen',
          desc: `<p><code>echo</code> gibt Text aus. Mit <b>Umleitung</b> landet die Ausgabe in einer Datei:</p>
<pre>echo "Hallo" > datei.txt    # überschreiben (oder neu anlegen)
echo "Welt" >> datei.txt    # hinten anhängen
cat datei.txt               # Inhalt anzeigen</pre>
<p><b>Aufgabe:</b> Erstelle <code>einkauf.txt</code> mit genau diesen drei Zeilen:</p>
<pre>Milch
Brot
Äpfel</pre>`,
          fs: {},
          hint: `<p>Erste Zeile mit <code>&gt;</code>, die weiteren mit <code>&gt;&gt;</code>. Vertippt? Einfach nochmal mit <code>&gt;</code> neu anfangen.</p>`,
          solution: `echo "Milch" > einkauf.txt\necho "Brot" >> einkauf.txt\necho "Äpfel" >> einkauf.txt\ncat einkauf.txt`,
          tests: [
            { name: 'einkauf.txt existiert', check: (sh) => sh.fs.isFile('einkauf.txt') },
            { name: 'Inhalt ist Milch, Brot, Äpfel', check: (sh) => (sh.fs.read('einkauf.txt') || '').trim() === 'Milch\nBrot\nÄpfel' },
          ],
        },
        {
          id: 'sh-cp-mv',
          title: 'Kopieren & Verschieben',
          desc: `<pre>cp quelle ziel        # kopieren
cp -r ordner ziel     # Ordner kopieren
mv quelle ziel        # verschieben ODER umbenennen
mv *.jpg bilder/      # alle .jpg-Dateien verschieben</pre>
<p>Das <code>*</code> ist ein <b>Platzhalter</b> (Wildcard) für beliebige Zeichen.</p>
<p><b>Aufgabe:</b></p>
<ul><li>Kopiere <code>bericht.txt</code> nach <code>backup/</code> (das Original bleibt!)</li>
<li>Verschiebe alle <code>.jpg</code>-Dateien nach <code>bilder/</code></li>
<li>Benenne <code>notizn.txt</code> in <code>notizen.txt</code> um (Tippfehler korrigieren)</li></ul>`,
          fs: {
            'bericht.txt': 'Quartalsbericht Q2\nUmsatz: 42.000 €\n',
            'notizn.txt': 'Wichtig: Linux üben\n',
            'urlaub1.jpg': '(Bild)', 'urlaub2.jpg': '(Bild)', 'katze.jpg': '(Bild)',
            'backup/': null, 'bilder/': null,
          },
          hint: `<p><code>cp bericht.txt backup/</code> · <code>mv *.jpg bilder/</code> · <code>mv notizn.txt notizen.txt</code></p>`,
          solution: `cp bericht.txt backup/\nmv *.jpg bilder/\nmv notizn.txt notizen.txt\nls bilder backup`,
          tests: [
            { name: 'backup/bericht.txt existiert', check: (sh) => sh.fs.isFile('backup/bericht.txt') },
            { name: 'Original bericht.txt ist noch da', check: (sh) => sh.fs.isFile('bericht.txt') },
            { name: 'Alle 3 Bilder liegen in bilder/', check: (sh) => ['urlaub1.jpg', 'urlaub2.jpg', 'katze.jpg'].every((f) => sh.fs.isFile('bilder/' + f)) },
            { name: 'Keine .jpg mehr im Home-Verzeichnis', check: (sh) => !sh.fs.list('.').some((f) => f.endsWith('.jpg')) },
            { name: 'notizn.txt heißt jetzt notizen.txt', check: (sh) => sh.fs.isFile('notizen.txt') && !sh.fs.exists('notizn.txt') },
          ],
        },
        {
          id: 'sh-rm',
          title: 'Aufräumen mit rm',
          desc: `<p><code>rm</code> löscht – und zwar <b>endgültig</b>, ohne Papierkorb! (Hier in der Sandbox ist das ungefährlich.)</p>
<pre>rm datei.txt       # Datei löschen
rm *.log           # alle .log-Dateien
rm -r ordner       # Ordner mit Inhalt löschen
rmdir ordner       # nur leere Ordner</pre>
<p><b>Aufgabe:</b> Im Ordner <code>temp</code> herrscht Chaos. Lösche alle <code>.log</code>-Dateien und den Ordner <code>temp/alt</code> samt Inhalt. <b>Die Datei <code>temp/wichtig.txt</code> muss bleiben!</b></p>`,
          fs: {
            'temp/a.log': 'x\n', 'temp/b.log': 'x\n', 'temp/debug.log': 'x\n',
            'temp/wichtig.txt': 'NICHT LÖSCHEN!\n',
            'temp/alt/v1/code.py': 'print(1)\n', 'temp/alt/v2/code.py': 'print(2)\n', 'temp/alt/readme.txt': 'alt\n',
          },
          hint: `<p><code>cd temp</code>, dann <code>rm *.log</code> und <code>rm -r alt</code>. Prüfe vorher mit <code>ls *.log</code>, was der Platzhalter trifft!</p>`,
          solution: `cd temp\nls *.log\nrm *.log\nrm -r alt\nls`,
          tests: [
            { name: 'Keine .log-Dateien mehr in temp/', check: (sh) => !sh.fs.list('temp').some((f) => f.endsWith('.log')) },
            { name: 'temp/alt ist weg', check: (sh) => !sh.fs.exists('temp/alt') },
            { name: 'temp/wichtig.txt existiert noch', check: (sh) => sh.fs.isFile('temp/wichtig.txt') },
          ],
        },
        {
          id: 'sh-head-wc',
          title: 'Dateien untersuchen',
          desc: `<p>Große Dateien musst du nicht komplett ansehen:</p>
<pre>head datei        # die ersten 10 Zeilen
head -n 3 datei   # die ersten 3 Zeilen
tail -n 2 datei   # die letzten 2 Zeilen
wc -l datei       # Zeilen zählen (word count)</pre>
<p><b>Aufgabe:</b></p>
<ul><li>Speichere die <b>ersten 3 Zeilen</b> von <code>namen.txt</code> in <code>top3.txt</code></li>
<li>Speichere die <b>Anzahl der Zeilen</b> von <code>namen.txt</code> in <code>anzahl.txt</code></li></ul>`,
          fs: { 'namen.txt': NAMEN },
          hint: `<p>Kombiniere mit Umleitung: <code>head -n 3 namen.txt &gt; top3.txt</code> und <code>wc -l namen.txt &gt; anzahl.txt</code></p>`,
          solution: `head -n 3 namen.txt > top3.txt\nwc -l namen.txt > anzahl.txt\ncat top3.txt anzahl.txt`,
          tests: [
            { name: 'top3.txt enthält Tom, Anna, Ben', check: (sh) => (sh.fs.read('top3.txt') || '').trim() === 'Tom\nAnna\nBen' },
            { name: 'anzahl.txt enthält die Zahl 12', check: (sh) => /\b12\b/.test(sh.fs.read('anzahl.txt') || '') },
          ],
        },
      ],
    },
    {
      chapter: '3 · Suchen & Filtern',
      items: [
        {
          id: 'sh-grep',
          title: 'Text suchen mit grep',
          desc: `<p><code>grep</code> findet Zeilen, die ein Muster enthalten – das wichtigste Werkzeug, um Logdateien zu durchsuchen:</p>
<pre>grep ERROR server.log      # alle Zeilen mit "ERROR"
grep -i error server.log   # Groß-/Kleinschreibung egal
grep -n ERROR server.log   # mit Zeilennummer
grep -c ERROR server.log   # nur zählen
grep -v INFO server.log    # alle Zeilen OHNE "INFO"</pre>
<p><b>Aufgabe:</b> Speichere alle Zeilen mit <code>ERROR</code> aus <code>server.log</code> in <code>fehler.txt</code>.</p>`,
          fs: { 'server.log': LOG },
          hint: `<p><code>grep ERROR server.log &gt; fehler.txt</code></p>`,
          solution: `grep ERROR server.log > fehler.txt\ncat fehler.txt`,
          tests: [
            { name: 'fehler.txt existiert', check: (sh) => sh.fs.isFile('fehler.txt') },
            { name: 'Enthält genau die 3 ERROR-Zeilen', check: (sh) => { const t = (sh.fs.read('fehler.txt') || '').trim().split('\n'); return t.length === 3 && t.every((l) => l.includes('ERROR')); } },
          ],
        },
        {
          id: 'sh-pipes',
          title: 'Pipes |',
          desc: `<p>Die <b>Pipe</b> <code>|</code> leitet die Ausgabe eines Befehls als Eingabe in den nächsten. So baust du aus kleinen Werkzeugen große:</p>
<pre>cat namen.txt | sort           # sortiert ausgeben
grep WARN server.log | wc -l   # Warnungen zählen
ls | head -n 3                 # nur die ersten 3 Dateien</pre>
<p><b>Aufgabe:</b></p>
<ul><li>Schreibe die <b>Anzahl</b> der <code>WARN</code>-Zeilen in <code>server.log</code> in <code>warnungen.txt</code></li>
<li>Schreibe jeden Namen aus <code>namen.txt</code> <b>nur einmal und alphabetisch sortiert</b> in <code>eindeutig.txt</code> (Tipp: <code>sort</code> und <code>uniq</code>)</li></ul>`,
          fs: { 'server.log': LOG, 'namen.txt': NAMEN },
          hint: `<p><code>grep WARN server.log | wc -l &gt; warnungen.txt</code> und <code>sort namen.txt | uniq &gt; eindeutig.txt</code>. <code>uniq</code> entfernt nur <i>aufeinanderfolgende</i> Duplikate – deshalb erst sortieren!</p>`,
          solution: `grep WARN server.log | wc -l > warnungen.txt\nsort namen.txt | uniq > eindeutig.txt\ncat warnungen.txt eindeutig.txt`,
          tests: [
            { name: 'warnungen.txt enthält 2', check: (sh) => (sh.fs.read('warnungen.txt') || '').trim() === '2' },
            { name: 'eindeutig.txt: alle Namen einmal, sortiert', check: (sh) => (sh.fs.read('eindeutig.txt') || '').trim() === 'Anna\nBen\nEmil\nLea\nMax\nTom\nZoe' },
          ],
        },
        {
          id: 'sh-find',
          title: 'Dateien finden',
          desc: `<p><code>find</code> durchsucht Verzeichnisse rekursiv nach Dateien:</p>
<pre>find . -name "*.txt"         # alle .txt ab hier
find projekte -type d        # nur Verzeichnisse
find . -name "test*" -type f # nur Dateien, die mit test beginnen</pre>
<p><b>Aufgabe:</b> Irgendwo in <code>code/</code> sind Python-Dateien verstreut. Speichere die Liste aller <code>.py</code>-Dateien in <code>python_dateien.txt</code>. Wie viele sind es? Schreibe die Anzahl in <code>anzahl_py.txt</code>.</p>`,
          fs: {
            'code/main.py': 'print("main")\n',
            'code/utils/helfer.py': 'def hilfe(): pass\n',
            'code/utils/README.md': '# Utils\n',
            'code/web/app.js': 'console.log(1)\n',
            'code/web/server/api.py': 'print("api")\n',
            'code/tests/test_main.py': 'assert True\n',
            'code/tests/daten.csv': 'a,b\n1,2\n',
          },
          hint: `<p><code>find code -name "*.py" &gt; python_dateien.txt</code>, danach zählen mit <code>find code -name "*.py" | wc -l &gt; anzahl_py.txt</code></p>`,
          solution: `find code -name "*.py" > python_dateien.txt\nfind code -name "*.py" | wc -l > anzahl_py.txt\ncat python_dateien.txt`,
          tests: [
            { name: 'python_dateien.txt listet alle 4 .py-Dateien', check: (sh) => { const t = sh.fs.read('python_dateien.txt') || ''; return ['main.py', 'helfer.py', 'api.py', 'test_main.py'].every((f) => t.includes(f)) && !t.includes('.js') && !t.includes('.md'); } },
            { name: 'anzahl_py.txt enthält 4', check: (sh) => (sh.fs.read('anzahl_py.txt') || '').trim() === '4' },
          ],
        },
      ],
    },
    {
      chapter: '4 · Rechte & Skripte',
      items: [
        {
          id: 'sh-chmod',
          title: 'Rechte & Skripte',
          desc: `<p>Jede Datei hat <b>Rechte</b>: lesen (<code>r</code>), schreiben (<code>w</code>), ausführen (<code>x</code>) – jeweils für Besitzer, Gruppe und Andere. <code>ls -l</code> zeigt sie an:</p>
<pre>-rw-r--r--  backup.sh   # nicht ausführbar
-rwxr-xr-x  backup.sh   # ausführbar</pre>
<p>Ein <b>Shell-Skript</b> ist eine Textdatei mit Befehlen. Damit du es mit <code>./backup.sh</code> starten kannst, muss es ausführbar sein:</p>
<pre>chmod +x backup.sh</pre>
<p><b>Aufgabe:</b> Schau dir <code>backup.sh</code> an, mache es ausführbar und führe es aus.</p>`,
          fs: {
            'backup.sh': '#!/bin/bash\n# Sichert alle Textdateien\necho "Starte Backup..."\nmkdir -p sicherung\ncp *.txt sicherung/\necho "Fertig! Gesichert:"\nls sicherung\n',
            'tagebuch.txt': 'Heute habe ich Linux gelernt.\n',
            'ideen.txt': 'Eine eigene Webseite bauen\n',
          },
          hint: `<p><code>cat backup.sh</code> → <code>chmod +x backup.sh</code> → <code>./backup.sh</code>. Ohne <code>chmod</code> bekommst du „Keine Berechtigung“.</p>`,
          solution: `cat backup.sh\nchmod +x backup.sh\n./backup.sh`,
          tests: [
            { name: 'backup.sh ist ausführbar', check: (sh) => sh.fs.isExecutable('backup.sh') },
            { name: 'Skript wurde ausgeführt (Ordner sicherung mit 2 Dateien)', check: (sh) => sh.fs.isFile('sicherung/tagebuch.txt') && sh.fs.isFile('sicherung/ideen.txt') },
          ],
        },
        {
          id: 'sh-skript',
          title: 'Eigenes Skript schreiben',
          desc: `<p>Jetzt schreibst du selbst ein Skript! Da es hier keinen Editor gibt, baust du es Zeile für Zeile mit <code>echo</code>:</p>
<pre>echo '#!/bin/bash' > gruss.sh
echo 'echo "Moin!"' >> gruss.sh</pre>
<p>Einfache Anführungszeichen <code>'…'</code> sorgen dafür, dass der Inhalt genau so in der Datei landet.</p>
<p><b>Aufgabe:</b> Erstelle <code>aufraeumen.sh</code>, das einen Ordner <code>archiv</code> anlegt und alle <code>.txt</code>-Dateien dorthin verschiebt. Mach es ausführbar und führe es aus.</p>`,
          fs: { 'a.txt': 'A\n', 'b.txt': 'B\n', 'c.txt': 'C\n', 'bild.png': '(Bild)' },
          hint: `<pre>echo '#!/bin/bash' > aufraeumen.sh
echo 'mkdir -p archiv' >> aufraeumen.sh
echo 'mv *.txt archiv/' >> aufraeumen.sh
chmod +x aufraeumen.sh
./aufraeumen.sh</pre>`,
          solution: `echo '#!/bin/bash' > aufraeumen.sh\necho 'mkdir -p archiv' >> aufraeumen.sh\necho 'mv *.txt archiv/' >> aufraeumen.sh\nchmod +x aufraeumen.sh\n./aufraeumen.sh\nls archiv`,
          tests: [
            { name: 'aufraeumen.sh existiert und ist ausführbar', check: (sh) => sh.fs.isFile('aufraeumen.sh') && sh.fs.isExecutable('aufraeumen.sh') },
            { name: 'Skript wurde mit ./aufraeumen.sh ausgeführt', check: (sh) => sh.used('./aufraeumen.sh') },
            { name: 'a.txt, b.txt, c.txt liegen in archiv/', check: (sh) => ['a', 'b', 'c'].every((x) => sh.fs.isFile('archiv/' + x + '.txt')) },
            { name: 'bild.png ist nicht verschoben', check: (sh) => sh.fs.isFile('bild.png') },
          ],
        },
      ],
    },
  ];
})();
