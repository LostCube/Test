# CodeLab – Programmieren lernen

Eine Lern-Website für **JavaScript**, **Python** und **Linux-Befehle**, dazu **Karteikarten**. Alles läuft im Browser, ohne Installation und ohne Server.

**Starten:** `index.html` im Browser öffnen (Doppelklick genügt). Für Python braucht der Browser beim ersten Mal Internet (Pyodide wird von cdn.jsdelivr.net geladen, ca. 10 MB).

## Kurse

| Kurs | Aufgaben | Wie es läuft |
| --- | --- | --- |
| **JavaScript** | 25 + Spielwiese | Jede Ausführung in einem frischen, isolierten `<iframe sandbox>` ohne Zugriff auf Seite, Speicher oder Netzwerk |
| **Python** | 21 + Spielwiese | Echtes CPython 3.12 (Pyodide/WebAssembly) in einem eigenen Web Worker, frischer Namensraum pro Aufgabe und Lauf |
| **Linux** | 12 + freies Terminal | Simuliertes Bash-Terminal mit virtuellem Dateisystem, für jede Aufgabe neu aufgesetzt |
| **Karteikarten** | 71 Karten in 4 Stapeln + eigene | Leitner-System mit 5 Fächern |

## Funktionen

- **Automatische Tests** mit verständlichen Meldungen (`Erwartet: … / Erhalten: …`). Linux-Aufgaben werden nach jedem Befehl automatisch geprüft.
- **Interaktive Konsole:** Nach dem Ausführen kannst du im Kontext deines Programms weitertippen (JavaScript-REPL bzw. Python-REPL `>>>`).
- **Schutz vor Endlosschleifen:** JavaScript bricht Schleifen nach 2 s ab. Python wird nach 7 s beendet und neu gestartet. Die Seite friert nie ein.
- **Linux-Terminal:** `ls`, `cd`, `pwd`, `mkdir`, `touch`, `cat`, `echo`, `rm`, `cp`, `mv`, `head`, `tail`, `wc`, `grep`, `find`, `sort`, `uniq`, `chmod`, `tree`, `history`, `man`, `help`. Dazu Pipes `|`, `>` / `>>`, `&&`, `;`, Platzhalter `*.txt`, Variablen wie `$HOME`, ausführbare Skripte (`./skript.sh`), Tab-Vervollständigung und Befehlsverlauf.
- **Karteikarten:** umdrehen mit Leertaste, bewerten mit `1` Nochmal · `2` Schwer · `3` Gewusst. Eigene Karten lassen sich anlegen, bearbeiten und löschen, mit `code` und **fett**. Export/Import per Text überträgt alles auf ein anderes Gerät.
- **Editor** mit Syntax-Hervorhebung (JS & Python), Zeilennummern und Auto-Einrückung (nach `:` in Python).
- **Fortschritt, Code und Lernstand** werden automatisch im Browser gespeichert (localStorage).

## Tastenkürzel

| Kürzel | Aktion |
| --- | --- |
| `Strg + Enter` | Ausführen |
| `Strg + Shift + Enter` / `Strg + S` | Tests prüfen |
| `Tab` / `Shift + Tab` | Ein-/Ausrücken (Terminal: vervollständigen) |
| `Leertaste`, `1`/`2`/`3` | Karteikarte umdrehen / bewerten |

## Eigene Inhalte hinzufügen

**JavaScript-Aufgabe** in [`js/lessons.js`](js/lessons.js):

```js
{
  id: 'verdoppeln', title: 'Verdoppeln',
  desc: `<p>Schreibe <code>verdoppeln(n)</code>.</p>`,
  starter: `function verdoppeln(n) {\n  \n}\n`,
  solution: `function verdoppeln(n) {\n  return n * 2;\n}\n`,
  tests: [{ name: 'verdoppeln(4) → 8', code: `expect(verdoppeln(4)).toBe(8);` }],
}
```
Helfer: `expect(x).toBe / toEqual / toBeCloseTo / toBeTruthy / toBeFalsy / toBeType / toContain / toThrow`, `logs()`, `clearLogs()`, `forbid(obj, 'methode', 'Beschreibung')`.

**Python-Aufgabe** in [`js/lessons-python.js`](js/lessons-python.js). Die Tests sind Python-Code:
`expect_eq(a, b)`, `expect_close(a, b)`, `expect_true(x, "Meldung")`, `expect_raises(ValueError, f, arg)`, `logs()`, `clear_logs()`, `forbid("sorted(")`.

**Linux-Aufgabe** in [`js/lessons-linux.js`](js/lessons-linux.js): Startdateien in `fs` (relativ zu `/home/lerner`, `"ordner/"` = Verzeichnis), Tests als `check: (sh) => sh.fs.isFile('datei.txt')`.

**Karteikarten** in [`js/flashcards-data.js`](js/flashcards-data.js) als `['Frage', 'Antwort']`, oder direkt in der App.

## Aufbau

```
index.html              Seitenlayout
css/style.css           Design
js/app.js               Oberfläche, Kurse, Konsole, Fortschritt
js/editor.js            Code-Editor
js/sandbox.js           JavaScript-Sandbox, Test-Runner, Schleifenschutz
js/python.js            Python über Pyodide im Web Worker
js/shell.js             Linux-Terminal mit virtuellem Dateisystem
js/flashcards.js        Karteikarten (Leitner-System)
js/lessons*.js          Aufgaben für JavaScript, Python, Linux
js/flashcards-data.js   Karteikarten-Inhalte
```
