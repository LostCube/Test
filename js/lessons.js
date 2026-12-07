/*
 * Aufgaben-Katalog.
 * Jede Aufgabe:  id, title, desc (HTML), starter (Code), hint (HTML), solution (Code), tests [{name, code}]
 * Test-Code läuft nach deinem Code in derselben Sandbox und hat Zugriff auf:
 *   expect(x).toBe / toEqual / toBeCloseTo / toBeTruthy / toBeFalsy / toBeType / toContain / toThrow
 *   logs()        – alle bisherigen console.log-Ausgaben als Array von Strings
 *   clearLogs()   – Ausgaben leeren
 *   forbid(obj, 'methode', 'Beschreibung') – verbietet eine Methode während dieses Tests
 * Eigene Aufgaben einfach unten anhängen!
 */
window.LESSONS = [
  {
    chapter: 'Spielwiese',
    items: [
      {
        id: 'spielwiese',
        title: 'Freie Sandbox',
        desc: `<p>Hier gibt es keine Aufgabe und keine Tests – probiere einfach alles aus, was dir einfällt.</p>
<p>Dein Code läuft in einer <b>isolierten Sandbox</b>: Er kann diese Seite nicht verändern und nicht aufs Internet zugreifen.</p>
<p>Unten in der <b>Konsole</b> kannst du nach dem Ausführen direkt weiter JavaScript eingeben – z.&nbsp;B. Variablen aus deinem Programm abfragen oder Funktionen aufrufen.</p>
<ul><li><code>Strg + Enter</code> – Ausführen</li><li><code>Strg + Shift + Enter</code> – Tests prüfen</li><li><code>Tab</code> / <code>Shift + Tab</code> – Ein-/Ausrücken</li></ul>`,
        starter: `// Probier dich aus!
const sprachen = ["JavaScript", "Python", "Rust"];

for (const s of sprachen) {
  console.log("Ich lerne", s);
}

// Tipp: Führe den Code aus und tippe danach unten in die Konsole: sprachen.length
`,
        tests: [],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    chapter: '1 · Grundlagen',
    items: [
      {
        id: 'hallo-welt',
        title: 'Hallo Welt',
        desc: `<p>Willkommen! Dein erstes Programm soll den Text <code>Hallo Welt</code> in der Konsole ausgeben.</p>
<p>Dafür gibt es <code>console.log(...)</code>. Text steht immer in Anführungszeichen:</p>
<pre>console.log("Irgendein Text");</pre>
<p>Klicke auf <b>▶ Ausführen</b>, um deinen Code zu starten, und dann auf <b>✓ Tests prüfen</b>.</p>`,
        starter: `// Gib "Hallo Welt" in der Konsole aus\n`,
        hint: `<p>Schreib <code>console.log("Hallo Welt");</code> – achte auf die genaue Schreibweise.</p>`,
        solution: `console.log("Hallo Welt");\n`,
        tests: [
          { name: 'Gibt genau „Hallo Welt“ aus', code: `expect(logs()).toContain("Hallo Welt");` },
        ],
      },
      {
        id: 'variablen',
        title: 'Variablen',
        desc: `<p>In <b>Variablen</b> speicherst du Werte. Mit <code>const</code> legst du eine Variable an, die sich nicht mehr ändert, mit <code>let</code> eine, die du später neu belegen kannst.</p>
<pre>const stadt = "Berlin";   // Text (String)
let punkte = 10;          // Zahl (Number)
punkte = punkte + 5;      // jetzt 15</pre>
<p><b>Aufgabe:</b></p>
<ul>
<li>Lege <code>vorname</code> mit dem Wert <code>"Ada"</code> an.</li>
<li>Lege <code>alter</code> mit der Zahl <code>36</code> an.</li>
<li>Lege <code>naechstesJahr</code> an und berechne es aus <code>alter</code>.</li>
</ul>`,
        starter: `// Deine Variablen:\n\n`,
        hint: `<p><code>const naechstesJahr = alter + 1;</code></p>`,
        solution: `const vorname = "Ada";
const alter = 36;
const naechstesJahr = alter + 1;
`,
        tests: [
          { name: 'vorname ist "Ada"', code: `expect(vorname).toBe("Ada");` },
          { name: 'alter ist die Zahl 36', code: `expect(alter).toBe(36);` },
          { name: 'naechstesJahr ist 37', code: `expect(naechstesJahr).toBe(37);` },
        ],
      },
      {
        id: 'funktionen',
        title: 'Deine erste Funktion',
        desc: `<p>Eine <b>Funktion</b> ist ein wiederverwendbares Stück Code. Sie bekommt <b>Parameter</b> und liefert mit <code>return</code> ein Ergebnis zurück:</p>
<pre>function verdoppeln(zahl) {
  return zahl * 2;
}
verdoppeln(4); // 8</pre>
<p><b>Aufgabe:</b> Schreibe eine Funktion <code>flaeche(breite, hoehe)</code>, die die Fläche eines Rechtecks zurückgibt.</p>`,
        starter: `function flaeche(breite, hoehe) {
  // dein Code
}

console.log(flaeche(3, 4)); // sollte 12 sein
`,
        hint: `<p>Die Fläche ist <code>breite * hoehe</code>. Vergiss das <code>return</code> nicht – sonst kommt <code>undefined</code> heraus.</p>`,
        solution: `function flaeche(breite, hoehe) {
  return breite * hoehe;
}
`,
        tests: [
          { name: 'flaeche ist eine Funktion', code: `expect(flaeche).toBeType("function");` },
          { name: 'flaeche(3, 4) → 12', code: `expect(flaeche(3, 4)).toBe(12);` },
          { name: 'flaeche(10, 0) → 0', code: `expect(flaeche(10, 0)).toBe(0);` },
          { name: 'flaeche(2.5, 2) → 5', code: `expect(flaeche(2.5, 2)).toBe(5);` },
        ],
      },
      {
        id: 'strings',
        title: 'Texte zusammensetzen',
        desc: `<p>Mit <b>Template-Strings</b> (Backticks <code>\`</code>) kannst du Variablen direkt in Text einbauen:</p>
<pre>const tier = "Katze";
console.log(\`Ich mag \${tier}n\`); // Ich mag Katzen</pre>
<p><b>Aufgabe:</b> Schreibe <code>begruessung(name)</code>, die z.&nbsp;B. für <code>"Lena"</code> den Text <code>"Hallo, Lena!"</code> zurückgibt.</p>`,
        starter: `function begruessung(name) {

}
`,
        hint: `<p><code>return \`Hallo, \${name}!\`;</code> – oder klassisch mit <code>"Hallo, " + name + "!"</code>.</p>`,
        solution: `function begruessung(name) {
  return \`Hallo, \${name}!\`;
}
`,
        tests: [
          { name: 'begruessung("Lena") → "Hallo, Lena!"', code: `expect(begruessung("Lena")).toBe("Hallo, Lena!");` },
          { name: 'begruessung("Welt") → "Hallo, Welt!"', code: `expect(begruessung("Welt")).toBe("Hallo, Welt!");` },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    chapter: '2 · Bedingungen',
    items: [
      {
        id: 'gerade',
        title: 'Gerade oder ungerade?',
        desc: `<p>Mit <code>if</code> trifft dein Programm Entscheidungen. Der <b>Modulo-Operator</b> <code>%</code> liefert den Rest einer Division:</p>
<pre>7 % 2   // 1
10 % 3  // 1
8 % 2   // 0</pre>
<p><b>Aufgabe:</b> Schreibe <code>istGerade(n)</code>, die <code>true</code> zurückgibt, wenn <code>n</code> gerade ist, sonst <code>false</code>.</p>`,
        starter: `function istGerade(n) {

}
`,
        hint: `<p>Eine Zahl ist gerade, wenn <code>n % 2 === 0</code>. Du kannst diesen Vergleich direkt zurückgeben!</p>`,
        solution: `function istGerade(n) {
  return n % 2 === 0;
}
`,
        tests: [
          { name: 'istGerade(4) → true', code: `expect(istGerade(4)).toBe(true);` },
          { name: 'istGerade(7) → false', code: `expect(istGerade(7)).toBe(false);` },
          { name: 'istGerade(0) → true', code: `expect(istGerade(0)).toBe(true);` },
          { name: 'istGerade(-3) → false', code: `expect(istGerade(-3)).toBe(false);` },
        ],
      },
      {
        id: 'noten',
        title: 'Notenrechner',
        desc: `<p>Mit <code>if … else if … else</code> prüfst du mehrere Fälle nacheinander.</p>
<p><b>Aufgabe:</b> Schreibe <code>bewertung(punkte)</code>:</p>
<table><tr><th>Punkte</th><th>Rückgabe</th></tr>
<tr><td>90 oder mehr</td><td><code>"sehr gut"</code></td></tr>
<tr><td>75 – 89</td><td><code>"gut"</code></td></tr>
<tr><td>50 – 74</td><td><code>"bestanden"</code></td></tr>
<tr><td>unter 50</td><td><code>"nicht bestanden"</code></td></tr></table>`,
        starter: `function bewertung(punkte) {

}
`,
        hint: `<p>Prüfe von oben nach unten: zuerst <code>if (punkte >= 90)</code>, dann <code>else if (punkte >= 75)</code> usw.</p>`,
        solution: `function bewertung(punkte) {
  if (punkte >= 90) return "sehr gut";
  if (punkte >= 75) return "gut";
  if (punkte >= 50) return "bestanden";
  return "nicht bestanden";
}
`,
        tests: [
          { name: '95 → "sehr gut"', code: `expect(bewertung(95)).toBe("sehr gut");` },
          { name: '90 → "sehr gut" (Grenze)', code: `expect(bewertung(90)).toBe("sehr gut");` },
          { name: '80 → "gut"', code: `expect(bewertung(80)).toBe("gut");` },
          { name: '50 → "bestanden" (Grenze)', code: `expect(bewertung(50)).toBe("bestanden");` },
          { name: '12 → "nicht bestanden"', code: `expect(bewertung(12)).toBe("nicht bestanden");` },
        ],
      },
      {
        id: 'fizzbuzz',
        title: 'FizzBuzz',
        desc: `<p>Ein Klassiker aus Bewerbungsgesprächen! Schreibe <code>fizzbuzz(n)</code>:</p>
<ul>
<li>durch 3 <b>und</b> 5 teilbar → <code>"FizzBuzz"</code></li>
<li>nur durch 3 teilbar → <code>"Fizz"</code></li>
<li>nur durch 5 teilbar → <code>"Buzz"</code></li>
<li>sonst → die Zahl als Text, z.&nbsp;B. <code>"7"</code></li>
</ul>`,
        starter: `function fizzbuzz(n) {

}

// Zum Ausprobieren:
for (let i = 1; i <= 15; i++) {
  console.log(fizzbuzz(i));
}
`,
        hint: `<p>Die Reihenfolge ist wichtig: Prüfe <b>zuerst</b> auf 15 (also 3 und 5). Eine Zahl wird mit <code>String(n)</code> zu Text.</p>`,
        solution: `function fizzbuzz(n) {
  if (n % 15 === 0) return "FizzBuzz";
  if (n % 3 === 0) return "Fizz";
  if (n % 5 === 0) return "Buzz";
  return String(n);
}
`,
        tests: [
          { name: 'fizzbuzz(3) → "Fizz"', code: `expect(fizzbuzz(3)).toBe("Fizz");` },
          { name: 'fizzbuzz(10) → "Buzz"', code: `expect(fizzbuzz(10)).toBe("Buzz");` },
          { name: 'fizzbuzz(30) → "FizzBuzz"', code: `expect(fizzbuzz(30)).toBe("FizzBuzz");` },
          { name: 'fizzbuzz(7) → "7" (als Text!)', code: `expect(fizzbuzz(7)).toBe("7");` },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    chapter: '3 · Schleifen',
    items: [
      {
        id: 'summe-bis',
        title: 'Zählen mit for',
        desc: `<p>Eine <code>for</code>-Schleife wiederholt Code:</p>
<pre>for (let i = 1; i <= 3; i++) {
  console.log(i); // 1, 2, 3
}</pre>
<p><b>Aufgabe:</b> Schreibe <code>summeBis(n)</code>, die alle Zahlen von 1 bis <code>n</code> addiert. <code>summeBis(4)</code> ist <code>1+2+3+4 = 10</code>.</p>`,
        starter: `function summeBis(n) {
  let summe = 0;
  // deine Schleife
  return summe;
}
`,
        hint: `<p>Laufe mit <code>for (let i = 1; i <= n; i++)</code> und rechne in jedem Durchlauf <code>summe += i</code>.</p>`,
        solution: `function summeBis(n) {
  let summe = 0;
  for (let i = 1; i <= n; i++) {
    summe += i;
  }
  return summe;
}
`,
        tests: [
          { name: 'summeBis(4) → 10', code: `expect(summeBis(4)).toBe(10);` },
          { name: 'summeBis(100) → 5050', code: `expect(summeBis(100)).toBe(5050);` },
          { name: 'summeBis(0) → 0', code: `expect(summeBis(0)).toBe(0);` },
        ],
      },
      {
        id: 'countdown',
        title: 'Countdown',
        desc: `<p>Schleifen können auch rückwärts zählen (<code>i--</code>).</p>
<p><b>Aufgabe:</b> Schreibe <code>countdown(n)</code>, die von <code>n</code> bis 1 jede Zahl mit <code>console.log</code> ausgibt und am Ende <code>"Start!"</code>.</p>
<pre>countdown(3);
// 3
// 2
// 1
// Start!</pre>`,
        starter: `function countdown(n) {

}

countdown(3);
`,
        hint: `<p><code>for (let i = n; i >= 1; i--)</code> – und nach der Schleife <code>console.log("Start!")</code>.</p>`,
        solution: `function countdown(n) {
  for (let i = n; i >= 1; i--) {
    console.log(i);
  }
  console.log("Start!");
}
`,
        tests: [
          { name: 'countdown(3) gibt 3, 2, 1, Start! aus', code: `clearLogs(); countdown(3); expect(logs()).toEqual(["3", "2", "1", "Start!"]);` },
          { name: 'countdown(1) gibt 1, Start! aus', code: `clearLogs(); countdown(1); expect(logs()).toEqual(["1", "Start!"]);` },
          { name: 'countdown(0) gibt nur Start! aus', code: `clearLogs(); countdown(0); expect(logs()).toEqual(["Start!"]);` },
        ],
      },
      {
        id: 'fakultaet',
        title: 'Fakultät',
        desc: `<p>Die Fakultät <code>n!</code> ist das Produkt aller Zahlen von 1 bis n:</p>
<pre>5! = 5 · 4 · 3 · 2 · 1 = 120
0! = 1   (per Definition)</pre>
<p><b>Aufgabe:</b> Schreibe <code>fakultaet(n)</code> – diesmal gern mit einer <code>while</code>-Schleife.</p>`,
        starter: `function fakultaet(n) {

}
`,
        hint: `<p>Starte mit <code>let ergebnis = 1;</code> und multipliziere, solange <code>n > 1</code> ist: <code>ergebnis *= n; n--;</code></p>`,
        solution: `function fakultaet(n) {
  let ergebnis = 1;
  while (n > 1) {
    ergebnis *= n;
    n--;
  }
  return ergebnis;
}
`,
        tests: [
          { name: 'fakultaet(5) → 120', code: `expect(fakultaet(5)).toBe(120);` },
          { name: 'fakultaet(0) → 1', code: `expect(fakultaet(0)).toBe(1);` },
          { name: 'fakultaet(1) → 1', code: `expect(fakultaet(1)).toBe(1);` },
          { name: 'fakultaet(10) → 3628800', code: `expect(fakultaet(10)).toBe(3628800);` },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    chapter: '4 · Arrays',
    items: [
      {
        id: 'array-summe',
        title: 'Summe einer Liste',
        desc: `<p>Ein <b>Array</b> ist eine Liste von Werten. Mit <code>for … of</code> gehst du alle Elemente durch:</p>
<pre>const zahlen = [4, 8, 15];
zahlen.length;   // 3
zahlen[0];       // 4
for (const z of zahlen) console.log(z);</pre>
<p><b>Aufgabe:</b> Schreibe <code>summe(zahlen)</code>, die alle Zahlen im Array addiert. Ein leeres Array ergibt <code>0</code>.</p>`,
        starter: `function summe(zahlen) {

}
`,
        hint: `<p>Wie bei <code>summeBis</code>: eine Variable mit 0 starten und in der Schleife jedes Element addieren.</p>`,
        solution: `function summe(zahlen) {
  let s = 0;
  for (const z of zahlen) s += z;
  return s;
}
`,
        tests: [
          { name: 'summe([1, 2, 3]) → 6', code: `expect(summe([1, 2, 3])).toBe(6);` },
          { name: 'summe([10, -4]) → 6', code: `expect(summe([10, -4])).toBe(6);` },
          { name: 'summe([]) → 0', code: `expect(summe([])).toBe(0);` },
        ],
      },
      {
        id: 'maximum',
        title: 'Größter Wert',
        desc: `<p><b>Aufgabe:</b> Schreibe <code>maximum(zahlen)</code>, die die größte Zahl im Array zurückgibt.</p>
<p>Ist das Array leer, soll <code>undefined</code> zurückkommen. Löse es mit einer Schleife – <code>Math.max</code> ist diesmal verboten 😉</p>`,
        starter: `function maximum(zahlen) {

}
`,
        hint: `<p>Merke dir das erste Element als bisheriges Maximum und vergleiche dann jedes weitere damit. Vorsicht: Bei negativen Zahlen darfst du nicht mit 0 starten!</p>`,
        solution: `function maximum(zahlen) {
  if (zahlen.length === 0) return undefined;
  let max = zahlen[0];
  for (const z of zahlen) {
    if (z > max) max = z;
  }
  return max;
}
`,
        tests: [
          { name: 'maximum([3, 9, 2]) → 9', code: `forbid(Math, "max", "Math.max"); expect(maximum([3, 9, 2])).toBe(9);` },
          { name: 'maximum([-5, -2, -9]) → -2', code: `forbid(Math, "max", "Math.max"); expect(maximum([-5, -2, -9])).toBe(-2);` },
          { name: 'maximum([7]) → 7', code: `forbid(Math, "max", "Math.max"); expect(maximum([7])).toBe(7);` },
          { name: 'maximum([]) → undefined', code: `expect(maximum([])).toBe(undefined);` },
        ],
      },
      {
        id: 'filter-gerade',
        title: 'Filtern',
        desc: `<p>Arrays haben praktische Methoden. <code>filter</code> behält nur die Elemente, für die eine Funktion <code>true</code> liefert:</p>
<pre>[1, 5, 12, 3].filter(x => x > 4); // [5, 12]</pre>
<p><b>Aufgabe:</b> Schreibe <code>nurGerade(zahlen)</code>, die ein <b>neues</b> Array mit allen geraden Zahlen zurückgibt.</p>`,
        starter: `function nurGerade(zahlen) {

}
`,
        hint: `<p><code>return zahlen.filter(z => z % 2 === 0);</code></p>`,
        solution: `function nurGerade(zahlen) {
  return zahlen.filter((z) => z % 2 === 0);
}
`,
        tests: [
          { name: 'nurGerade([1, 2, 3, 4]) → [2, 4]', code: `expect(nurGerade([1, 2, 3, 4])).toEqual([2, 4]);` },
          { name: 'nurGerade([1, 3]) → []', code: `expect(nurGerade([1, 3])).toEqual([]);` },
          { name: 'Original bleibt unverändert', code: `const a = [1, 2, 3]; nurGerade(a); expect(a).toEqual([1, 2, 3]);` },
        ],
      },
      {
        id: 'map-quadrate',
        title: 'Umwandeln mit map',
        desc: `<p><code>map</code> wendet eine Funktion auf jedes Element an und liefert ein neues Array:</p>
<pre>["a", "b"].map(s => s.toUpperCase()); // ["A", "B"]</pre>
<p><b>Aufgabe:</b> Schreibe <code>quadrate(zahlen)</code>, die jede Zahl quadriert.</p>`,
        starter: `function quadrate(zahlen) {

}
`,
        hint: `<p><code>zahlen.map(z => z * z)</code></p>`,
        solution: `function quadrate(zahlen) {
  return zahlen.map((z) => z * z);
}
`,
        tests: [
          { name: 'quadrate([1, 2, 3]) → [1, 4, 9]', code: `expect(quadrate([1, 2, 3])).toEqual([1, 4, 9]);` },
          { name: 'quadrate([-4]) → [16]', code: `expect(quadrate([-4])).toEqual([16]);` },
          { name: 'quadrate([]) → []', code: `expect(quadrate([])).toEqual([]);` },
        ],
      },
      {
        id: 'umkehren',
        title: 'Liste umdrehen',
        desc: `<p><b>Aufgabe:</b> Schreibe <code>umkehren(liste)</code>, die ein <b>neues</b> Array in umgekehrter Reihenfolge zurückgibt – <b>ohne</b> <code>.reverse()</code> zu benutzen.</p>
<p>Mit <code>liste.push(x)</code> fügst du ein Element hinten an ein Array an.</p>`,
        starter: `function umkehren(liste) {
  const ergebnis = [];

  return ergebnis;
}
`,
        hint: `<p>Laufe rückwärts: <code>for (let i = liste.length - 1; i >= 0; i--)</code> und <code>push</code>e <code>liste[i]</code>.</p>`,
        solution: `function umkehren(liste) {
  const ergebnis = [];
  for (let i = liste.length - 1; i >= 0; i--) {
    ergebnis.push(liste[i]);
  }
  return ergebnis;
}
`,
        tests: [
          { name: 'umkehren([1, 2, 3]) → [3, 2, 1]', code: `forbid(Array.prototype, "reverse", ".reverse()"); expect(umkehren([1, 2, 3])).toEqual([3, 2, 1]);` },
          { name: 'Funktioniert mit Texten', code: `forbid(Array.prototype, "reverse", ".reverse()"); expect(umkehren(["a", "b"])).toEqual(["b", "a"]);` },
          { name: 'Original bleibt unverändert', code: `const a = [1, 2, 3]; umkehren(a); expect(a).toEqual([1, 2, 3]);` },
        ],
      },
      {
        id: 'duplikate',
        title: 'Duplikate entfernen',
        desc: `<p>Ein <code>Set</code> speichert jeden Wert nur einmal:</p>
<pre>new Set([1, 1, 2]);      // Set {1, 2}
[...new Set([1, 1, 2])]; // [1, 2]</pre>
<p><b>Aufgabe:</b> Schreibe <code>ohneDuplikate(liste)</code>, die jedes Element nur einmal enthält – in der Reihenfolge des ersten Auftretens.</p>`,
        starter: `function ohneDuplikate(liste) {

}
`,
        hint: `<p>Entweder mit <code>[...new Set(liste)]</code> oder mit einer Schleife und <code>ergebnis.includes(x)</code>.</p>`,
        solution: `function ohneDuplikate(liste) {
  return [...new Set(liste)];
}
`,
        tests: [
          { name: '[1, 2, 2, 3, 1] → [1, 2, 3]', code: `expect(ohneDuplikate([1, 2, 2, 3, 1])).toEqual([1, 2, 3]);` },
          { name: '["b", "a", "b"] → ["b", "a"]', code: `expect(ohneDuplikate(["b", "a", "b"])).toEqual(["b", "a"]);` },
          { name: '[] → []', code: `expect(ohneDuplikate([])).toEqual([]);` },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    chapter: '5 · Strings',
    items: [
      {
        id: 'vokale',
        title: 'Vokale zählen',
        desc: `<p>Strings verhalten sich ähnlich wie Arrays: <code>text.length</code>, <code>text[0]</code> und <code>for (const zeichen of text)</code> funktionieren.</p>
<p><b>Aufgabe:</b> Schreibe <code>zaehleVokale(text)</code>, die zählt, wie viele <code>a e i o u</code> im Text vorkommen – egal ob groß oder klein.</p>`,
        starter: `function zaehleVokale(text) {

}
`,
        hint: `<p>Wandle den Text mit <code>text.toLowerCase()</code> um und prüfe jedes Zeichen mit <code>"aeiou".includes(zeichen)</code>.</p>`,
        solution: `function zaehleVokale(text) {
  let anzahl = 0;
  for (const z of text.toLowerCase()) {
    if ("aeiou".includes(z)) anzahl++;
  }
  return anzahl;
}
`,
        tests: [
          { name: '"Hallo" → 2', code: `expect(zaehleVokale("Hallo")).toBe(2);` },
          { name: '"OTTO" → 2 (Großbuchstaben)', code: `expect(zaehleVokale("OTTO")).toBe(2);` },
          { name: '"xyz" → 0', code: `expect(zaehleVokale("xyz")).toBe(0);` },
          { name: '"" → 0', code: `expect(zaehleVokale("")).toBe(0);` },
        ],
      },
      {
        id: 'palindrom',
        title: 'Palindrom',
        desc: `<p>Ein Palindrom liest sich vorwärts und rückwärts gleich, z.&nbsp;B. <i>Anna</i> oder <i>Lagerregal</i>.</p>
<p><b>Aufgabe:</b> Schreibe <code>istPalindrom(text)</code>. Groß-/Kleinschreibung und Leerzeichen sollen <b>ignoriert</b> werden.</p>
<pre>"abc".split("")         // ["a", "b", "c"]
["a","b"].join("")      // "ab"
"a b c".replaceAll(" ", "") // "abc"</pre>`,
        starter: `function istPalindrom(text) {

}
`,
        hint: `<p>Säubere den Text zuerst (klein schreiben, Leerzeichen entfernen) und vergleiche ihn dann mit seiner umgedrehten Version: <code>s.split("").reverse().join("")</code>.</p>`,
        solution: `function istPalindrom(text) {
  const s = text.toLowerCase().replaceAll(" ", "");
  return s === s.split("").reverse().join("");
}
`,
        tests: [
          { name: '"Anna" → true', code: `expect(istPalindrom("Anna")).toBe(true);` },
          { name: '"Lagerregal" → true', code: `expect(istPalindrom("Lagerregal")).toBe(true);` },
          { name: '"Never odd or even" → true', code: `expect(istPalindrom("Never odd or even")).toBe(true);` },
          { name: '"Hallo" → false', code: `expect(istPalindrom("Hallo")).toBe(false);` },
        ],
      },
      {
        id: 'woerter-zaehlen',
        title: 'Wörter zählen',
        desc: `<p><b>Objekte</b> speichern Schlüssel-Wert-Paare:</p>
<pre>const zaehler = {};
zaehler["hund"] = 1;
zaehler["hund"]++;   // { hund: 2 }</pre>
<p><b>Aufgabe:</b> Schreibe <code>woerterZaehlen(text)</code>, die zählt, wie oft jedes Wort vorkommt (alles klein geschrieben).</p>
<pre>woerterZaehlen("Der Hund und der Ball")
// { der: 2, hund: 1, und: 1, ball: 1 }</pre>`,
        starter: `function woerterZaehlen(text) {
  const zaehler = {};

  return zaehler;
}
`,
        hint: `<p><code>text.toLowerCase().split(" ")</code> liefert die Wörter. Achtung bei leerem Text: <code>"".split(" ")</code> ergibt <code>[""]</code> – leere Wörter musst du überspringen. Zum Hochzählen: <code>zaehler[w] = (zaehler[w] || 0) + 1</code>.</p>`,
        solution: `function woerterZaehlen(text) {
  const zaehler = {};
  for (const w of text.toLowerCase().split(/\\s+/)) {
    if (w === "") continue;
    zaehler[w] = (zaehler[w] || 0) + 1;
  }
  return zaehler;
}
`,
        tests: [
          { name: 'Zählt Wörter richtig', code: `expect(woerterZaehlen("Der Hund und der Ball")).toEqual({ der: 2, hund: 1, und: 1, ball: 1 });` },
          { name: 'Ein Wort', code: `expect(woerterZaehlen("hallo")).toEqual({ hallo: 1 });` },
          { name: 'Leerer Text → {}', code: `expect(woerterZaehlen("")).toEqual({});` },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    chapter: '6 · Objekte & Klassen',
    items: [
      {
        id: 'volljaehrig',
        title: 'Listen von Objekten',
        desc: `<p>Oft hast du Arrays voller Objekte. Mit <code>filter</code> und <code>map</code> kannst du sie elegant verarbeiten:</p>
<pre>const personen = [
  { name: "Mia", alter: 17 },
  { name: "Tom", alter: 42 },
];</pre>
<p><b>Aufgabe:</b> Schreibe <code>volljaehrige(personen)</code>, die die <b>Namen</b> aller Personen ab 18 als Array zurückgibt.</p>`,
        starter: `function volljaehrige(personen) {

}

console.log(volljaehrige([
  { name: "Mia", alter: 17 },
  { name: "Tom", alter: 42 },
]));
`,
        hint: `<p>Zuerst filtern, dann umwandeln: <code>personen.filter(p => p.alter >= 18).map(p => p.name)</code></p>`,
        solution: `function volljaehrige(personen) {
  return personen.filter((p) => p.alter >= 18).map((p) => p.name);
}
`,
        tests: [
          { name: 'Filtert Minderjährige heraus', code: `expect(volljaehrige([{ name: "Mia", alter: 17 }, { name: "Tom", alter: 42 }])).toEqual(["Tom"]);` },
          { name: 'Genau 18 zählt als volljährig', code: `expect(volljaehrige([{ name: "Ben", alter: 18 }])).toEqual(["Ben"]);` },
          { name: 'Leere Liste → []', code: `expect(volljaehrige([])).toEqual([]);` },
        ],
      },
      {
        id: 'reduce',
        title: 'Warenkorb mit reduce',
        desc: `<p><code>reduce</code> fasst ein Array zu einem einzigen Wert zusammen:</p>
<pre>[1, 2, 3].reduce((summe, x) => summe + x, 0); // 6</pre>
<p><b>Aufgabe:</b> Schreibe <code>gesamtpreis(warenkorb)</code>. Jeder Eintrag hat <code>preis</code> und <code>menge</code>.</p>
<pre>gesamtpreis([
  { name: "Apfel", preis: 0.5, menge: 4 },
  { name: "Brot",  preis: 2.2, menge: 1 },
]); // 4.2</pre>`,
        starter: `function gesamtpreis(warenkorb) {

}
`,
        hint: `<p><code>warenkorb.reduce((summe, artikel) => summe + artikel.preis * artikel.menge, 0)</code></p>`,
        solution: `function gesamtpreis(warenkorb) {
  return warenkorb.reduce((summe, a) => summe + a.preis * a.menge, 0);
}
`,
        tests: [
          { name: 'Beispiel-Warenkorb → 4.2', code: `expect(gesamtpreis([{ name: "Apfel", preis: 0.5, menge: 4 }, { name: "Brot", preis: 2.2, menge: 1 }])).toBeCloseTo(4.2);` },
          { name: 'Leerer Warenkorb → 0', code: `expect(gesamtpreis([])).toBe(0);` },
          { name: 'Menge wird beachtet', code: `expect(gesamtpreis([{ name: "Stift", preis: 1, menge: 10 }])).toBe(10);` },
        ],
      },
      {
        id: 'konto',
        title: 'Klasse: Bankkonto',
        desc: `<p>Mit <code>class</code> baust du Baupläne für Objekte mit Daten und Methoden:</p>
<pre>class Hund {
  constructor(name) {
    this.name = name;
  }
  bellen() {
    return this.name + " sagt Wuff";
  }
}
const h = new Hund("Bello");</pre>
<p><b>Aufgabe:</b> Schreibe eine Klasse <code>Konto</code>:</p>
<ul>
<li><code>new Konto("Ada")</code> setzt <code>inhaber</code> und <code>kontostand = 0</code></li>
<li><code>einzahlen(betrag)</code> erhöht den Kontostand. Ist der Betrag ≤ 0 → Fehler werfen</li>
<li><code>abheben(betrag)</code> verringert ihn. Reicht das Geld nicht → Fehler werfen</li>
</ul>
<p>Einen Fehler wirfst du mit <code>throw new Error("Nachricht")</code>.</p>`,
        starter: `class Konto {
  constructor(inhaber) {

  }

  einzahlen(betrag) {

  }

  abheben(betrag) {

  }
}
`,
        hint: `<p>In <code>abheben</code>: <code>if (betrag > this.kontostand) throw new Error("Nicht genug Geld");</code> – danach <code>this.kontostand -= betrag;</code></p>`,
        solution: `class Konto {
  constructor(inhaber) {
    this.inhaber = inhaber;
    this.kontostand = 0;
  }

  einzahlen(betrag) {
    if (betrag <= 0) throw new Error("Betrag muss positiv sein");
    this.kontostand += betrag;
  }

  abheben(betrag) {
    if (betrag > this.kontostand) throw new Error("Nicht genug Geld");
    this.kontostand -= betrag;
  }
}
`,
        tests: [
          { name: 'Neues Konto hat Inhaber und Kontostand 0', code: `const k = new Konto("Ada"); expect(k.inhaber).toBe("Ada"); expect(k.kontostand).toBe(0);` },
          { name: 'Einzahlen und Abheben', code: `const k = new Konto("Ada"); k.einzahlen(100); k.abheben(30); expect(k.kontostand).toBe(70);` },
          { name: 'Zu viel abheben wirft einen Fehler', code: `const k = new Konto("Ada"); k.einzahlen(10); expect(() => k.abheben(50)).toThrow(); expect(k.kontostand).toBe(10);` },
          { name: 'Negativ einzahlen wirft einen Fehler', code: `const k = new Konto("Ada"); expect(() => k.einzahlen(-5)).toThrow(); expect(k.kontostand).toBe(0);` },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    chapter: '7 · Algorithmen',
    items: [
      {
        id: 'fibonacci',
        title: 'Fibonacci (Rekursion)',
        desc: `<p>Eine Funktion, die sich selbst aufruft, heißt <b>rekursiv</b>. Die Fibonacci-Folge ist dafür das Paradebeispiel:</p>
<pre>fib(0) = 0
fib(1) = 1
fib(n) = fib(n - 1) + fib(n - 2)
→ 0, 1, 1, 2, 3, 5, 8, 13, 21, …</pre>
<p><b>Aufgabe:</b> Schreibe <code>fib(n)</code>.</p>`,
        starter: `function fib(n) {

}
`,
        hint: `<p>Zuerst der <b>Abbruchfall</b>: <code>if (n < 2) return n;</code> – danach der rekursive Aufruf.</p>`,
        solution: `function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}
`,
        tests: [
          { name: 'fib(0) → 0', code: `expect(fib(0)).toBe(0);` },
          { name: 'fib(1) → 1', code: `expect(fib(1)).toBe(1);` },
          { name: 'fib(10) → 55', code: `expect(fib(10)).toBe(55);` },
          { name: 'fib(20) → 6765', code: `expect(fib(20)).toBe(6765);` },
        ],
      },
      {
        id: 'binaere-suche',
        title: 'Binäre Suche',
        desc: `<p>In einer <b>sortierten</b> Liste findest du ein Element blitzschnell, indem du immer in der Mitte nachschaust und die Hälfte verwirfst.</p>
<p><b>Aufgabe:</b> Schreibe <code>binaereSuche(liste, ziel)</code>, die den <b>Index</b> von <code>ziel</code> zurückgibt – oder <code>-1</code>, wenn es nicht vorkommt. <code>indexOf</code> und <code>includes</code> sind verboten.</p>`,
        starter: `function binaereSuche(liste, ziel) {
  let links = 0;
  let rechts = liste.length - 1;

  while (links <= rechts) {
    const mitte = Math.floor((links + rechts) / 2);
    // ...
  }
  return -1;
}
`,
        hint: `<p>Ist <code>liste[mitte] === ziel</code> → gefunden. Ist <code>liste[mitte] &lt; ziel</code> → <code>links = mitte + 1</code>, sonst <code>rechts = mitte - 1</code>.</p>`,
        solution: `function binaereSuche(liste, ziel) {
  let links = 0;
  let rechts = liste.length - 1;

  while (links <= rechts) {
    const mitte = Math.floor((links + rechts) / 2);
    if (liste[mitte] === ziel) return mitte;
    if (liste[mitte] < ziel) links = mitte + 1;
    else rechts = mitte - 1;
  }
  return -1;
}
`,
        tests: [
          { name: 'Findet 7 in [1, 3, 5, 7, 9] → 3', code: `forbid(Array.prototype, "indexOf", "indexOf"); forbid(Array.prototype, "includes", "includes"); expect(binaereSuche([1, 3, 5, 7, 9], 7)).toBe(3);` },
          { name: 'Erstes Element → 0', code: `forbid(Array.prototype, "indexOf", "indexOf"); expect(binaereSuche([2, 4, 6], 2)).toBe(0);` },
          { name: 'Nicht vorhanden → -1', code: `expect(binaereSuche([1, 3, 5], 4)).toBe(-1);` },
          { name: 'Leere Liste → -1', code: `expect(binaereSuche([], 1)).toBe(-1);` },
          { name: 'Große Liste (10.000 Elemente)', code: `const l = Array.from({ length: 10000 }, (_, i) => i * 2); forbid(Array.prototype, "indexOf", "indexOf"); expect(binaereSuche(l, 13370)).toBe(6685);` },
        ],
      },
      {
        id: 'sortieren',
        title: 'Selbst sortieren',
        desc: `<p>Zeit für deinen eigenen Sortieralgorithmus! Ein einfacher ist <b>Bubble Sort</b>: Gehe immer wieder durch die Liste und vertausche benachbarte Elemente, die in der falschen Reihenfolge sind.</p>
<pre>// zwei Werte tauschen:
[a[i], a[i + 1]] = [a[i + 1], a[i]];</pre>
<p><b>Aufgabe:</b> Schreibe <code>sortiere(liste)</code>, die ein <b>neues</b>, aufsteigend sortiertes Array zurückgibt – ohne <code>.sort()</code>.</p>`,
        starter: `function sortiere(liste) {
  const a = [...liste]; // Kopie, damit das Original unverändert bleibt

  return a;
}
`,
        hint: `<p>Zwei verschachtelte Schleifen: außen <code>for (let runde = 0; runde &lt; a.length; runde++)</code>, innen <code>for (let i = 0; i &lt; a.length - 1; i++)</code> – und tauschen, wenn <code>a[i] &gt; a[i + 1]</code>.</p>`,
        solution: `function sortiere(liste) {
  const a = [...liste];
  for (let runde = 0; runde < a.length; runde++) {
    for (let i = 0; i < a.length - 1 - runde; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
      }
    }
  }
  return a;
}
`,
        tests: [
          { name: '[5, 2, 9, 1] → [1, 2, 5, 9]', code: `forbid(Array.prototype, "sort", ".sort()"); expect(sortiere([5, 2, 9, 1])).toEqual([1, 2, 5, 9]);` },
          { name: 'Mit negativen Zahlen und Duplikaten', code: `forbid(Array.prototype, "sort", ".sort()"); expect(sortiere([3, -1, 3, 0])).toEqual([-1, 0, 3, 3]);` },
          { name: 'Original bleibt unverändert', code: `const l = [3, 1, 2]; forbid(Array.prototype, "sort", ".sort()"); sortiere(l); expect(l).toEqual([3, 1, 2]);` },
          { name: 'Leere Liste → []', code: `expect(sortiere([])).toEqual([]);` },
          { name: 'Zufällige Liste (200 Zahlen)', code: `const l = Array.from({ length: 200 }, () => Math.floor(Math.random() * 1000)); const erwartet = [...l].sort((a, b) => a - b); forbid(Array.prototype, "sort", ".sort()"); expect(sortiere(l)).toEqual(erwartet);` },
        ],
      },
    ],
  },
];
