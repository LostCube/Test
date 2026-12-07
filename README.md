# CodeLab – JavaScript lernen

Eine kleine Lern-Website zum Programmieren mit JavaScript – komplett im Browser, ohne Installation und ohne Server.

**Starten:** `index.html` im Browser öffnen (Doppelklick genügt). Alternativ über GitHub Pages hosten.

## Funktionen

- **25 Aufgaben in 7 Kapiteln** – von „Hallo Welt“ über Schleifen, Arrays und Klassen bis zu Binärsuche und eigenem Sortieralgorithmus, plus eine freie **Spielwiese**.
- **Automatische Tests** pro Aufgabe mit verständlichen Fehlermeldungen (`Erwartet: … / Erhalten: …`).
- **Eigene Sandbox pro Aufgabe:** Jeder Lauf startet in einem frischen, isolierten `<iframe sandbox>` ohne Zugriff auf die Seite, Cookies, localStorage oder das Netzwerk.
- **Interaktive Konsole (REPL):** Nach dem Ausführen kannst du unten direkt weiter JavaScript eingeben – im Kontext deines Programms (Variablen abfragen, Funktionen aufrufen, ↑/↓ für den Verlauf).
- **Schutz vor Endlosschleifen:** Schleifen werden nach 2 Sekunden abgebrochen, die Seite friert nicht ein.
- **Editor** mit Syntax-Hervorhebung, Zeilennummern, Auto-Einrückung und Tastenkürzeln.
- **Fortschritt & Code werden automatisch gespeichert** (localStorage im Browser).
- Hinweise und Musterlösungen zu jeder Aufgabe.

## Tastenkürzel

| Kürzel | Aktion |
| --- | --- |
| `Strg + Enter` | Ausführen |
| `Strg + Shift + Enter` / `Strg + S` | Tests prüfen |
| `Tab` / `Shift + Tab` | Ein-/Ausrücken |

## Eigene Aufgaben hinzufügen

Alle Aufgaben stehen in [`js/lessons.js`](js/lessons.js). Eine neue Aufgabe ist einfach ein weiteres Objekt:

```js
{
  id: 'verdoppeln',
  title: 'Verdoppeln',
  desc: `<p>Schreibe <code>verdoppeln(n)</code>.</p>`,
  starter: `function verdoppeln(n) {\n  \n}\n`,
  hint: `<p>return n * 2</p>`,
  solution: `function verdoppeln(n) {\n  return n * 2;\n}\n`,
  tests: [
    { name: 'verdoppeln(4) → 8', code: `expect(verdoppeln(4)).toBe(8);` },
  ],
}
```

In Tests verfügbar: `expect(x).toBe / toEqual / toBeCloseTo / toBeTruthy / toBeFalsy / toBeType / toContain / toThrow`,
`logs()` (alle `console.log`-Ausgaben), `clearLogs()` und `forbid(obj, 'methode', 'Beschreibung')`, um z. B. `.sort()` zu verbieten.

## Aufbau

```
index.html        Seitenlayout
css/style.css     Design
js/lessons.js     Aufgaben + Tests
js/sandbox.js     isolierte Ausführung, Test-Runner, Schleifenschutz
js/editor.js      Code-Editor
js/app.js         Oberfläche, Konsole, Fortschritt
```
