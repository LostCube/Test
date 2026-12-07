/*
 * Python-Aufgaben. Tests sind Python-Code und laufen nach deinem Code im selben Namensraum.
 * Helfer: expect_eq(a, b) · expect_close(a, b) · expect_true(x, "Meldung") · expect_raises(Fehler, f, *args)
 *         logs() · clear_logs() · forbid("sorted", ".sort(")  (verbietet Wörter in deinem Code)
 */
window.PY_LESSONS = [
  {
    chapter: 'Spielwiese',
    items: [
      {
        id: 'py-spielwiese',
        title: 'Freie Python-Sandbox',
        desc: `<p>Echtes Python 3 – direkt im Browser (über <b>Pyodide</b>). Beim ersten Mal werden ca. 10&nbsp;MB geladen, danach geht es schnell.</p>
<p>Die Konsole unten ist eine <b>Python-REPL</b>: Nach dem Ausführen kannst du dort Variablen abfragen oder Funktionen aufrufen.</p>
<p>Sogar Pakete wie <code>numpy</code> funktionieren – sie werden beim ersten <code>import</code> automatisch nachgeladen.</p>`,
        starter: `# Probier dich aus!
sprachen = ["Python", "JavaScript", "Bash"]

for i, s in enumerate(sprachen, start=1):
    print(f"{i}. Ich lerne {s}")

# Tipp: Führe den Code aus und tippe unten in die Konsole: len(sprachen)
`,
        tests: [],
      },
    ],
  },
  {
    chapter: '1 · Grundlagen',
    items: [
      {
        id: 'py-hallo',
        title: 'Hallo Python',
        desc: `<p>In Python gibst du Text mit <code>print()</code> aus:</p>
<pre>print("Irgendein Text")</pre>
<p><b>Aufgabe:</b> Gib <code>Hallo Python</code> aus.</p>
<p>Übrigens: In Python gibt es kein Semikolon am Zeilenende, und Kommentare beginnen mit <code>#</code>.</p>`,
        starter: `# Gib "Hallo Python" aus\n`,
        hint: `<p><code>print("Hallo Python")</code></p>`,
        solution: `print("Hallo Python")\n`,
        tests: [{ name: 'Gibt „Hallo Python“ aus', code: `expect_true("Hallo Python" in logs(), "Keine Zeile 'Hallo Python' gefunden. Ausgegeben wurde: %r" % logs())` }],
      },
      {
        id: 'py-variablen',
        title: 'Variablen & Typen',
        desc: `<p>Variablen brauchen in Python kein <code>let</code> oder <code>const</code> – einfach zuweisen:</p>
<pre>stadt = "Berlin"   # str
punkte = 10        # int
preis = 2.5        # float
aktiv = True       # bool</pre>
<p><b>Aufgabe:</b> Lege <code>vorname = "Ada"</code>, <code>alter = 36</code> und <code>naechstes_jahr</code> (aus <code>alter</code> berechnet) an.</p>
<p>In Python schreibt man Namen mit Unterstrichen: <code>naechstes_jahr</code> (snake_case).</p>`,
        starter: `# Deine Variablen:\n\n`,
        hint: `<p><code>naechstes_jahr = alter + 1</code></p>`,
        solution: `vorname = "Ada"
alter = 36
naechstes_jahr = alter + 1
`,
        tests: [
          { name: 'vorname ist "Ada"', code: `expect_eq(vorname, "Ada")` },
          { name: 'alter ist 36 (int)', code: `expect_eq(alter, 36)\nexpect_true(type(alter) is int, "alter soll eine ganze Zahl (int) sein")` },
          { name: 'naechstes_jahr ist 37', code: `expect_eq(naechstes_jahr, 37)` },
        ],
      },
      {
        id: 'py-funktionen',
        title: 'Funktionen mit def',
        desc: `<p>Funktionen definierst du mit <code>def</code>. Der Funktionskörper wird <b>eingerückt</b> (4 Leerzeichen) – in Python ist die Einrückung Teil der Syntax!</p>
<pre>def verdoppeln(zahl):
    return zahl * 2</pre>
<p><b>Aufgabe:</b> Schreibe <code>flaeche(breite, hoehe)</code>, die die Fläche eines Rechtecks zurückgibt.</p>`,
        starter: `def flaeche(breite, hoehe):
    pass  # ersetze das durch deinen Code


print(flaeche(3, 4))  # sollte 12 sein
`,
        hint: `<p><code>return breite * hoehe</code> – <code>pass</code> bedeutet „tu nichts“ und kann dann weg.</p>`,
        solution: `def flaeche(breite, hoehe):
    return breite * hoehe
`,
        tests: [
          { name: 'flaeche(3, 4) → 12', code: `expect_eq(flaeche(3, 4), 12)` },
          { name: 'flaeche(10, 0) → 0', code: `expect_eq(flaeche(10, 0), 0)` },
          { name: 'flaeche(2.5, 2) → 5.0', code: `expect_close(flaeche(2.5, 2), 5.0)` },
        ],
      },
      {
        id: 'py-fstrings',
        title: 'f-Strings',
        desc: `<p>Mit einem <code>f</code> vor dem String baust du Variablen direkt in Text ein:</p>
<pre>tier = "Katze"
print(f"Ich mag {tier}n")   # Ich mag Katzen
print(f"{3 * 4 = }")        # 3 * 4 = 12</pre>
<p><b>Aufgabe:</b> Schreibe <code>begruessung(name)</code>, die <code>"Hallo, Lena!"</code> für <code>"Lena"</code> zurückgibt.</p>`,
        starter: `def begruessung(name):
    pass
`,
        hint: `<p><code>return f"Hallo, {name}!"</code></p>`,
        solution: `def begruessung(name):
    return f"Hallo, {name}!"
`,
        tests: [
          { name: 'begruessung("Lena") → "Hallo, Lena!"', code: `expect_eq(begruessung("Lena"), "Hallo, Lena!")` },
          { name: 'begruessung("Welt") → "Hallo, Welt!"', code: `expect_eq(begruessung("Welt"), "Hallo, Welt!")` },
        ],
      },
    ],
  },
  {
    chapter: '2 · Bedingungen',
    items: [
      {
        id: 'py-gerade',
        title: 'Gerade oder ungerade?',
        desc: `<p>Bedingungen schreibst du mit <code>if</code>, <code>elif</code> und <code>else</code> – mit Doppelpunkt und Einrückung:</p>
<pre>if zahl > 0:
    print("positiv")
elif zahl == 0:
    print("null")
else:
    print("negativ")</pre>
<p><b>Aufgabe:</b> Schreibe <code>ist_gerade(n)</code>, die <code>True</code> oder <code>False</code> zurückgibt. Der Rest einer Division ist <code>n % 2</code>.</p>`,
        starter: `def ist_gerade(n):
    pass
`,
        hint: `<p><code>return n % 2 == 0</code> – in Python heißen die Wahrheitswerte <code>True</code>/<code>False</code> (groß geschrieben).</p>`,
        solution: `def ist_gerade(n):
    return n % 2 == 0
`,
        tests: [
          { name: 'ist_gerade(4) → True', code: `expect_eq(ist_gerade(4), True)` },
          { name: 'ist_gerade(7) → False', code: `expect_eq(ist_gerade(7), False)` },
          { name: 'ist_gerade(0) → True', code: `expect_eq(ist_gerade(0), True)` },
          { name: 'ist_gerade(-3) → False', code: `expect_eq(ist_gerade(-3), False)` },
        ],
      },
      {
        id: 'py-noten',
        title: 'Notenrechner',
        desc: `<p><b>Aufgabe:</b> Schreibe <code>bewertung(punkte)</code>:</p>
<table><tr><th>Punkte</th><th>Rückgabe</th></tr>
<tr><td>90 oder mehr</td><td><code>"sehr gut"</code></td></tr>
<tr><td>75 – 89</td><td><code>"gut"</code></td></tr>
<tr><td>50 – 74</td><td><code>"bestanden"</code></td></tr>
<tr><td>unter 50</td><td><code>"nicht bestanden"</code></td></tr></table>
<p>Python erlaubt übrigens Vergleichsketten: <code>75 &lt;= punkte &lt; 90</code></p>`,
        starter: `def bewertung(punkte):
    pass
`,
        hint: `<p><code>if punkte &gt;= 90: return "sehr gut"</code>, dann <code>elif punkte &gt;= 75: …</code></p>`,
        solution: `def bewertung(punkte):
    if punkte >= 90:
        return "sehr gut"
    elif punkte >= 75:
        return "gut"
    elif punkte >= 50:
        return "bestanden"
    else:
        return "nicht bestanden"
`,
        tests: [
          { name: '95 → "sehr gut"', code: `expect_eq(bewertung(95), "sehr gut")` },
          { name: '90 → "sehr gut" (Grenze)', code: `expect_eq(bewertung(90), "sehr gut")` },
          { name: '80 → "gut"', code: `expect_eq(bewertung(80), "gut")` },
          { name: '50 → "bestanden" (Grenze)', code: `expect_eq(bewertung(50), "bestanden")` },
          { name: '12 → "nicht bestanden"', code: `expect_eq(bewertung(12), "nicht bestanden")` },
        ],
      },
      {
        id: 'py-fizzbuzz',
        title: 'FizzBuzz',
        desc: `<p>Schreibe <code>fizzbuzz(n)</code>:</p>
<ul><li>durch 3 und 5 teilbar → <code>"FizzBuzz"</code></li><li>nur durch 3 → <code>"Fizz"</code></li>
<li>nur durch 5 → <code>"Buzz"</code></li><li>sonst die Zahl als Text, z.&nbsp;B. <code>"7"</code></li></ul>`,
        starter: `def fizzbuzz(n):
    pass


for i in range(1, 16):
    print(fizzbuzz(i))
`,
        hint: `<p>Zuerst auf <code>n % 15 == 0</code> prüfen. Eine Zahl wird mit <code>str(n)</code> zu Text.</p>`,
        solution: `def fizzbuzz(n):
    if n % 15 == 0:
        return "FizzBuzz"
    if n % 3 == 0:
        return "Fizz"
    if n % 5 == 0:
        return "Buzz"
    return str(n)
`,
        tests: [
          { name: 'fizzbuzz(3) → "Fizz"', code: `expect_eq(fizzbuzz(3), "Fizz")` },
          { name: 'fizzbuzz(10) → "Buzz"', code: `expect_eq(fizzbuzz(10), "Buzz")` },
          { name: 'fizzbuzz(30) → "FizzBuzz"', code: `expect_eq(fizzbuzz(30), "FizzBuzz")` },
          { name: 'fizzbuzz(7) → "7" (als Text!)', code: `expect_eq(fizzbuzz(7), "7")` },
        ],
      },
    ],
  },
  {
    chapter: '3 · Schleifen',
    items: [
      {
        id: 'py-summe-bis',
        title: 'for & range',
        desc: `<p><code>range(a, b)</code> liefert die Zahlen von <code>a</code> bis <b>ausschließlich</b> <code>b</code>:</p>
<pre>for i in range(1, 4):
    print(i)   # 1, 2, 3</pre>
<p><b>Aufgabe:</b> Schreibe <code>summe_bis(n)</code>, die 1 + 2 + … + n berechnet – mit einer Schleife.</p>`,
        starter: `def summe_bis(n):
    summe = 0
    # deine Schleife
    return summe
`,
        hint: `<p><code>for i in range(1, n + 1):</code> und darin <code>summe += i</code>.</p>`,
        solution: `def summe_bis(n):
    summe = 0
    for i in range(1, n + 1):
        summe += i
    return summe
`,
        tests: [
          { name: 'summe_bis(4) → 10', code: `expect_eq(summe_bis(4), 10)` },
          { name: 'summe_bis(100) → 5050', code: `expect_eq(summe_bis(100), 5050)` },
          { name: 'summe_bis(0) → 0', code: `expect_eq(summe_bis(0), 0)` },
        ],
      },
      {
        id: 'py-countdown',
        title: 'Countdown',
        desc: `<p><code>range</code> kann auch rückwärts zählen: <code>range(5, 0, -1)</code> → 5, 4, 3, 2, 1.</p>
<p><b>Aufgabe:</b> Schreibe <code>countdown(n)</code>, die von <code>n</code> bis 1 jede Zahl ausgibt und dann <code>Start!</code>.</p>`,
        starter: `def countdown(n):
    pass


countdown(3)
`,
        hint: `<p><code>for i in range(n, 0, -1): print(i)</code> – danach <code>print("Start!")</code>.</p>`,
        solution: `def countdown(n):
    for i in range(n, 0, -1):
        print(i)
    print("Start!")
`,
        tests: [
          { name: 'countdown(3) → 3, 2, 1, Start!', code: `clear_logs()\ncountdown(3)\nexpect_eq(logs(), ["3", "2", "1", "Start!"])` },
          { name: 'countdown(0) → nur Start!', code: `clear_logs()\ncountdown(0)\nexpect_eq(logs(), ["Start!"])` },
        ],
      },
      {
        id: 'py-fakultaet',
        title: 'Fakultät mit while',
        desc: `<p>Eine <code>while</code>-Schleife läuft, solange die Bedingung wahr ist.</p>
<pre>5! = 5 · 4 · 3 · 2 · 1 = 120      0! = 1</pre>
<p><b>Aufgabe:</b> Schreibe <code>fakultaet(n)</code> mit einer <code>while</code>-Schleife.</p>`,
        starter: `def fakultaet(n):
    pass
`,
        hint: `<p><code>ergebnis = 1</code>, dann <code>while n &gt; 1: ergebnis *= n; n -= 1</code> (jeweils auf eigener Zeile). Python kennt kein <code>n--</code>!</p>`,
        solution: `def fakultaet(n):
    ergebnis = 1
    while n > 1:
        ergebnis *= n
        n -= 1
    return ergebnis
`,
        tests: [
          { name: 'fakultaet(5) → 120', code: `expect_eq(fakultaet(5), 120)` },
          { name: 'fakultaet(0) → 1', code: `expect_eq(fakultaet(0), 1)` },
          { name: 'fakultaet(25) – Python rechnet mit beliebig großen Zahlen', code: `expect_eq(fakultaet(25), 15511210043330985984000000)` },
        ],
      },
    ],
  },
  {
    chapter: '4 · Listen',
    items: [
      {
        id: 'py-maximum',
        title: 'Größter Wert',
        desc: `<p>Listen schreibst du mit eckigen Klammern: <code>zahlen = [4, 8, 15]</code>. Mit <code>for z in zahlen:</code> gehst du sie durch, <code>len(zahlen)</code> ist die Länge.</p>
<p><b>Aufgabe:</b> Schreibe <code>maximum(zahlen)</code> – <b>ohne</b> <code>max()</code>. Für eine leere Liste gib <code>None</code> zurück.</p>`,
        starter: `def maximum(zahlen):
    pass
`,
        hint: `<p><code>if not zahlen: return None</code>, dann mit <code>groesste = zahlen[0]</code> starten und vergleichen.</p>`,
        solution: `def maximum(zahlen):
    if not zahlen:
        return None
    groesste = zahlen[0]
    for z in zahlen:
        if z > groesste:
            groesste = z
    return groesste
`,
        tests: [
          { name: 'maximum([3, 9, 2]) → 9', code: `forbid("max(")\nexpect_eq(maximum([3, 9, 2]), 9)` },
          { name: 'maximum([-5, -2, -9]) → -2', code: `expect_eq(maximum([-5, -2, -9]), -2)` },
          { name: 'maximum([]) → None', code: `expect_eq(maximum([]), None)` },
        ],
      },
      {
        id: 'py-comprehension',
        title: 'List Comprehensions',
        desc: `<p>Eine der schönsten Python-Funktionen: Listen in einer Zeile erzeugen.</p>
<pre>[x * 10 for x in [1, 2, 3]]          # [10, 20, 30]
[x for x in [1, 2, 3, 4] if x > 2]   # [3, 4]</pre>
<p><b>Aufgabe:</b> Schreibe</p>
<ul><li><code>quadrate(zahlen)</code> → jede Zahl quadriert</li><li><code>nur_gerade(zahlen)</code> → nur die geraden Zahlen</li></ul>`,
        starter: `def quadrate(zahlen):
    pass


def nur_gerade(zahlen):
    pass
`,
        hint: `<p><code>return [z * z for z in zahlen]</code> bzw. <code>return [z for z in zahlen if z % 2 == 0]</code></p>`,
        solution: `def quadrate(zahlen):
    return [z * z for z in zahlen]


def nur_gerade(zahlen):
    return [z for z in zahlen if z % 2 == 0]
`,
        tests: [
          { name: 'quadrate([1, 2, 3]) → [1, 4, 9]', code: `expect_eq(quadrate([1, 2, 3]), [1, 4, 9])` },
          { name: 'quadrate([]) → []', code: `expect_eq(quadrate([]), [])` },
          { name: 'nur_gerade([1, 2, 3, 4]) → [2, 4]', code: `expect_eq(nur_gerade([1, 2, 3, 4]), [2, 4])` },
          { name: 'Original bleibt unverändert', code: `a = [1, 2, 3]\nnur_gerade(a)\nexpect_eq(a, [1, 2, 3])` },
        ],
      },
      {
        id: 'py-slicing',
        title: 'Slicing',
        desc: `<p>Mit <b>Slicing</b> schneidest du Teile aus Listen und Strings: <code>liste[start:ende:schritt]</code></p>
<pre>z = [10, 20, 30, 40, 50]
z[1:3]    # [20, 30]
z[:2]     # [10, 20]
z[-2:]    # [40, 50]
z[::-1]   # [50, 40, 30, 20, 10]</pre>
<p><b>Aufgabe:</b> Schreibe <code>erste_und_letzte(liste)</code>, die eine neue Liste aus den ersten zwei und den letzten zwei Elementen zurückgibt, und <code>umkehren(liste)</code> mit Slicing.</p>`,
        starter: `def erste_und_letzte(liste):
    pass


def umkehren(liste):
    pass
`,
        hint: `<p><code>liste[:2] + liste[-2:]</code> und <code>liste[::-1]</code></p>`,
        solution: `def erste_und_letzte(liste):
    return liste[:2] + liste[-2:]


def umkehren(liste):
    return liste[::-1]
`,
        tests: [
          { name: 'erste_und_letzte([1,2,3,4,5,6]) → [1, 2, 5, 6]', code: `expect_eq(erste_und_letzte([1, 2, 3, 4, 5, 6]), [1, 2, 5, 6])` },
          { name: 'umkehren([1, 2, 3]) → [3, 2, 1]', code: `forbid(".reverse(", "reversed(")\nexpect_eq(umkehren([1, 2, 3]), [3, 2, 1])` },
          { name: 'umkehren funktioniert auch mit Strings', code: `expect_eq(umkehren("abc"), "cba")` },
        ],
      },
    ],
  },
  {
    chapter: '5 · Strings & Dictionaries',
    items: [
      {
        id: 'py-vokale',
        title: 'Vokale zählen',
        desc: `<p>Strings kannst du wie Listen durchlaufen. <code>in</code> prüft, ob etwas enthalten ist: <code>"a" in "Haus"</code> → <code>True</code>.</p>
<p><b>Aufgabe:</b> Schreibe <code>zaehle_vokale(text)</code> – zähle <code>a e i o u</code>, egal ob groß oder klein.</p>`,
        starter: `def zaehle_vokale(text):
    pass
`,
        hint: `<p>Kurz und pythonisch: <code>sum(1 for z in text.lower() if z in "aeiou")</code></p>`,
        solution: `def zaehle_vokale(text):
    return sum(1 for z in text.lower() if z in "aeiou")
`,
        tests: [
          { name: '"Hallo" → 2', code: `expect_eq(zaehle_vokale("Hallo"), 2)` },
          { name: '"OTTO" → 2', code: `expect_eq(zaehle_vokale("OTTO"), 2)` },
          { name: '"" → 0', code: `expect_eq(zaehle_vokale(""), 0)` },
        ],
      },
      {
        id: 'py-palindrom',
        title: 'Palindrom',
        desc: `<p><b>Aufgabe:</b> Schreibe <code>ist_palindrom(text)</code>. Groß-/Kleinschreibung und Leerzeichen werden ignoriert.</p>
<pre>"Lagerregal"         → True
"Never odd or even"  → True
"Hallo"              → False</pre>
<p>Nützlich: <code>.lower()</code>, <code>.replace(" ", "")</code> und Slicing <code>[::-1]</code>.</p>`,
        starter: `def ist_palindrom(text):
    pass
`,
        hint: `<p><code>s = text.lower().replace(" ", "")</code> und dann <code>return s == s[::-1]</code></p>`,
        solution: `def ist_palindrom(text):
    s = text.lower().replace(" ", "")
    return s == s[::-1]
`,
        tests: [
          { name: '"Anna" → True', code: `expect_eq(ist_palindrom("Anna"), True)` },
          { name: '"Never odd or even" → True', code: `expect_eq(ist_palindrom("Never odd or even"), True)` },
          { name: '"Hallo" → False', code: `expect_eq(ist_palindrom("Hallo"), False)` },
        ],
      },
      {
        id: 'py-woerter',
        title: 'Wörter zählen (dict)',
        desc: `<p>Ein <b>Dictionary</b> speichert Schlüssel-Wert-Paare:</p>
<pre>alter = {"Tom": 42, "Mia": 17}
alter["Ben"] = 30
alter.get("Lea", 0)   # 0, falls nicht vorhanden</pre>
<p><b>Aufgabe:</b> Schreibe <code>woerter_zaehlen(text)</code>, die zählt, wie oft jedes Wort vorkommt (klein geschrieben).</p>
<pre>woerter_zaehlen("Der Hund und der Ball")
# {"der": 2, "hund": 1, "und": 1, "ball": 1}</pre>`,
        starter: `def woerter_zaehlen(text):
    zaehler = {}

    return zaehler
`,
        hint: `<p><code>for w in text.lower().split():</code> – <code>split()</code> ohne Argument ignoriert mehrfache Leerzeichen. Zum Hochzählen: <code>zaehler[w] = zaehler.get(w, 0) + 1</code></p>`,
        solution: `def woerter_zaehlen(text):
    zaehler = {}
    for w in text.lower().split():
        zaehler[w] = zaehler.get(w, 0) + 1
    return zaehler
`,
        tests: [
          { name: 'Zählt Wörter richtig', code: `expect_eq(woerter_zaehlen("Der Hund und der Ball"), {"der": 2, "hund": 1, "und": 1, "ball": 1})` },
          { name: 'Leerer Text → {}', code: `expect_eq(woerter_zaehlen(""), {})` },
        ],
      },
    ],
  },
  {
    chapter: '6 · Klassen & Fehler',
    items: [
      {
        id: 'py-konto',
        title: 'Klasse: Bankkonto',
        desc: `<p>Klassen in Python:</p>
<pre>class Hund:
    def __init__(self, name):
        self.name = name

    def bellen(self):
        return f"{self.name} sagt Wuff"

h = Hund("Bello")</pre>
<p><b>Aufgabe:</b> Klasse <code>Konto</code> mit <code>inhaber</code>, <code>kontostand</code> (startet bei 0), <code>einzahlen(betrag)</code> und <code>abheben(betrag)</code>.</p>
<p>Bei Betrag ≤ 0 oder zu wenig Geld: <code>raise ValueError("Nachricht")</code>.</p>`,
        starter: `class Konto:
    def __init__(self, inhaber):
        pass

    def einzahlen(self, betrag):
        pass

    def abheben(self, betrag):
        pass
`,
        hint: `<p>In <code>abheben</code>: <code>if betrag &gt; self.kontostand: raise ValueError("Nicht genug Geld")</code></p>`,
        solution: `class Konto:
    def __init__(self, inhaber):
        self.inhaber = inhaber
        self.kontostand = 0

    def einzahlen(self, betrag):
        if betrag <= 0:
            raise ValueError("Betrag muss positiv sein")
        self.kontostand += betrag

    def abheben(self, betrag):
        if betrag <= 0:
            raise ValueError("Betrag muss positiv sein")
        if betrag > self.kontostand:
            raise ValueError("Nicht genug Geld")
        self.kontostand -= betrag
`,
        tests: [
          { name: 'Neues Konto: Inhaber und Kontostand 0', code: `k = Konto("Ada")\nexpect_eq(k.inhaber, "Ada")\nexpect_eq(k.kontostand, 0)` },
          { name: 'Einzahlen und Abheben', code: `k = Konto("Ada")\nk.einzahlen(100)\nk.abheben(30)\nexpect_eq(k.kontostand, 70)` },
          { name: 'Zu viel abheben → ValueError', code: `k = Konto("Ada")\nk.einzahlen(10)\nexpect_raises(ValueError, k.abheben, 50)\nexpect_eq(k.kontostand, 10)` },
          { name: 'Negativ einzahlen → ValueError', code: `k = Konto("Ada")\nexpect_raises(ValueError, k.einzahlen, -5)` },
        ],
      },
      {
        id: 'py-try',
        title: 'Fehler abfangen',
        desc: `<p>Mit <code>try</code> / <code>except</code> fängst du Fehler ab, statt dass das Programm abstürzt:</p>
<pre>try:
    zahl = int("abc")
except ValueError:
    zahl = 0</pre>
<p><b>Aufgabe:</b> Schreibe <code>sicher_teilen(a, b)</code>: gibt <code>a / b</code> zurück, bei Division durch 0 aber <code>None</code> (fange <code>ZeroDivisionError</code> ab).</p>
<p>Und <code>als_zahl(text)</code>: wandelt Text mit <code>int()</code> in eine Zahl um, gibt bei ungültigem Text <code>None</code> zurück.</p>`,
        starter: `def sicher_teilen(a, b):
    pass


def als_zahl(text):
    pass
`,
        hint: `<p><code>try: return a / b</code> … <code>except ZeroDivisionError: return None</code></p>`,
        solution: `def sicher_teilen(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None


def als_zahl(text):
    try:
        return int(text)
    except ValueError:
        return None
`,
        tests: [
          { name: 'sicher_teilen(10, 4) → 2.5', code: `expect_close(sicher_teilen(10, 4), 2.5)` },
          { name: 'sicher_teilen(1, 0) → None', code: `expect_eq(sicher_teilen(1, 0), None)` },
          { name: 'als_zahl("42") → 42', code: `expect_eq(als_zahl("42"), 42)` },
          { name: 'als_zahl("abc") → None', code: `expect_eq(als_zahl("abc"), None)` },
        ],
      },
    ],
  },
  {
    chapter: '7 · Algorithmen',
    items: [
      {
        id: 'py-fib',
        title: 'Fibonacci (Rekursion)',
        desc: `<pre>fib(0) = 0,  fib(1) = 1,  fib(n) = fib(n-1) + fib(n-2)</pre>
<p><b>Aufgabe:</b> Schreibe <code>fib(n)</code> rekursiv.</p>
<p><b>Bonus:</b> Mit dem Dekorator <code>@functools.cache</code> wird sie blitzschnell – probier <code>fib(200)</code> in der Konsole!</p>`,
        starter: `def fib(n):
    pass
`,
        hint: `<p><code>if n &lt; 2: return n</code>, sonst <code>return fib(n - 1) + fib(n - 2)</code></p>`,
        solution: `from functools import cache


@cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
`,
        tests: [
          { name: 'fib(0) → 0, fib(1) → 1', code: `expect_eq(fib(0), 0)\nexpect_eq(fib(1), 1)` },
          { name: 'fib(10) → 55', code: `expect_eq(fib(10), 55)` },
          { name: 'fib(20) → 6765', code: `expect_eq(fib(20), 6765)` },
        ],
      },
      {
        id: 'py-binsuche',
        title: 'Binäre Suche',
        desc: `<p><b>Aufgabe:</b> Schreibe <code>binaere_suche(liste, ziel)</code> für eine <b>sortierte</b> Liste. Gib den Index zurück oder <code>-1</code>. <code>.index()</code> und <code>in</code> sind tabu.</p>
<p>Ganzzahlige Division in Python: <code>(links + rechts) // 2</code></p>`,
        starter: `def binaere_suche(liste, ziel):
    links, rechts = 0, len(liste) - 1
    while links <= rechts:
        mitte = (links + rechts) // 2
        # ...
    return -1
`,
        hint: `<p>Gefunden → <code>return mitte</code>. Ist <code>liste[mitte] &lt; ziel</code> → <code>links = mitte + 1</code>, sonst <code>rechts = mitte - 1</code>.</p>`,
        solution: `def binaere_suche(liste, ziel):
    links, rechts = 0, len(liste) - 1
    while links <= rechts:
        mitte = (links + rechts) // 2
        if liste[mitte] == ziel:
            return mitte
        if liste[mitte] < ziel:
            links = mitte + 1
        else:
            rechts = mitte - 1
    return -1
`,
        tests: [
          { name: 'Findet 7 in [1, 3, 5, 7, 9] → 3', code: `forbid(".index(")\nexpect_eq(binaere_suche([1, 3, 5, 7, 9], 7), 3)` },
          { name: 'Nicht vorhanden → -1', code: `expect_eq(binaere_suche([1, 3, 5], 4), -1)` },
          { name: 'Leere Liste → -1', code: `expect_eq(binaere_suche([], 1), -1)` },
          { name: 'Große Liste (100.000 Elemente)', code: `l = list(range(0, 200000, 2))\nexpect_eq(binaere_suche(l, 13370), 6685)` },
        ],
      },
      {
        id: 'py-sortieren',
        title: 'Selbst sortieren',
        desc: `<p><b>Aufgabe:</b> Schreibe <code>sortiere(liste)</code>, die eine <b>neue</b>, aufsteigend sortierte Liste zurückgibt – ohne <code>sorted()</code> und <code>.sort()</code>.</p>
<p>Zwei Werte tauschst du in Python elegant mit <code>a[i], a[i + 1] = a[i + 1], a[i]</code>.</p>`,
        starter: `def sortiere(liste):
    a = list(liste)  # Kopie

    return a
`,
        hint: `<p>Bubble Sort: zwei verschachtelte Schleifen, tauschen wenn <code>a[i] &gt; a[i + 1]</code>.</p>`,
        solution: `def sortiere(liste):
    a = list(liste)
    for runde in range(len(a)):
        for i in range(len(a) - 1 - runde):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
    return a
`,
        tests: [
          { name: '[5, 2, 9, 1] → [1, 2, 5, 9]', code: `forbid("sorted(", ".sort(")\nexpect_eq(sortiere([5, 2, 9, 1]), [1, 2, 5, 9])` },
          { name: 'Original bleibt unverändert', code: `l = [3, 1, 2]\nsortiere(l)\nexpect_eq(l, [3, 1, 2])` },
          { name: 'Zufällige Liste (200 Zahlen)', code: `import random\nl = [random.randint(0, 999) for _ in range(200)]\nexpect_eq(sortiere(l), sorted(l))` },
        ],
      },
    ],
  },
];
