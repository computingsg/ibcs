// Blk B3 #01-03: static and instance members. Its plan is blueprint/maps/b3-0103.json, and its listings, its
// pictures and the messages of the two languages come from code/make_b3_0103_data.py, which runs the printed code.
#import "../flat.typ": *
#import "../uml.typ": object-box
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B3.1.3", compact: true)
#let D = json("../gen/b3-0103.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let ha(x) = hand(size: 9.6pt, x)
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
// One line of a listing as it is after a change, in both languages, side by side on one strip.
#let two-lines(py, jv) = block(width: 100%, above: 0.6em, below: 0.35em, fill: pale, radius: 2pt, inset: (x: 7pt, y: 4pt), breakable: false,
  grid(columns: (1fr, 1fr), column-gutter: 4mm, align: left + horizon,
    [#cond([PYTHON, NOW], weight: 700, size: 6.8pt, fill: soft-ink, track: 0.08em) #h(1.6mm) #text(size: 7.6pt / 0.848, raw(py, lang: "python"))],
    [#cond([JAVA, NOW], weight: 700, size: 6.8pt, fill: soft-ink, track: 0.08em) #h(1.6mm) #text(size: 7.6pt / 0.848, raw(jv, lang: "java"))]))
// A few lines that were added to a class, and under them what the language said. No line numbers: they are not lines
// of a listing.
#let tried(title, rows, lang, when, message, size: 7.6pt) = block(width: 100%, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond(upper(title), weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  block(width: 100%, inset: (x: 7pt, top: 4.5pt, bottom: 5pt), above: 0pt, below: 0pt,
    grid(columns: (1fr,), rows: (3.6mm,) * rows.len(), align: left + horizon, ..rows.map(l => text(size: size / 0.848, raw(l, lang: lang)))))
  block(width: 100%, fill: ink, inset: (x: 7pt, top: 4pt, bottom: 4.6pt), above: 0pt, {
    set par(leading: 0.42em)
    cond(when, weight: 700, size: 6.4pt, fill: rgb("#cfcfcf"), track: 0.08em)
    linebreak()
    text(size: 6.8pt / 0.848, weight: 500, fill: white, raw(message))
  })
})
// A few lines of a class with gaps to fill in. A piece of a row is code, or the width of a gap.
#let gapped(title, rows, lang, size: 7.6pt) = block(width: 100%, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond(upper(title), weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  block(width: 100%, inset: (x: 7pt, top: 3.4pt, bottom: 5.6pt), above: 0pt,
    grid(columns: (1fr,), rows: rows.map(r => if r.any(x => type(x) == length) { 5.9mm } else { 3.6mm }), align: left + bottom,
      ..rows.map(r => r.map(x => if type(x) == length { box(width: x, height: 4.6mm, stroke: (bottom: 0.6pt + ink)) } else { text(size: size / 0.848, raw(x, lang: lang)) }).join(h(1.3mm)))))
})

// ---------- the pictures ----------
// What the class keeps, once: a box of its own, beside the boxes of its objects. A value of none is a blank.
#let class-copy(cls, rows, width: auto, size: 7.6pt, blank-w: 13mm) = context {
  let row = size.pt() * 0.3528 * 1.72 * 1mm
  let title = mono(size: size, weight: 700, fill: white, cls)
  let pad-x = 2.2mm
  let high(r) = if r.at(1) == none { row + 1.5mm } else { row }
  let value(x) = if x == none { box(width: blank-w, height: 3.6mm, stroke: (bottom: 0.6pt + ink)) } else { mono(size: size, x) }
  let words(r) = grid(columns: 2, rows: (high(r),), align: (left + horizon, left + horizon), mono(size: size, r.at(0) + " = "), value(r.at(1)))
  let widest = calc.max(measure(title).width, ..rows.map(r => measure(words(r)).width))
  let w = if width != auto { width } else { widest + 2 * pad-x + 1.2mm }
  block(width: w, breakable: false, stroke: 0.8pt + ink, radius: 2.2pt, clip: true, {
    block(width: 100%, above: 0pt, below: 0pt, fill: c.deep, inset: (x: pad-x, y: 1.2mm), align(center, title))
    block(width: 100%, above: 0pt, below: 0pt, stroke: (top: 0.8pt + ink), inset: (x: pad-x, top: 0.9mm, bottom: 1.1mm),
      stack(dir: ttb, spacing: 0pt, ..rows.map(r => box(width: 100%, height: high(r), words(r)))))
  })
}
// the class and its objects, side by side, each kind under its label
#let boxes(cls, cls-rows, objects, size: 7.6pt, gap: 3mm) = {
  let label(body) = cond(body, weight: 700, size: 6.4pt, fill: c.deep, track: 0.08em)
  grid(columns: (auto,) * (objects.len() + 1), column-gutter: gap, row-gutter: 1.3mm, align: left + top,
    label[THE CLASS: ONE COPY], grid.cell(colspan: objects.len(), label[ITS OBJECTS: A COPY IN EACH]),
    class-copy(cls, cls-rows, size: size), ..objects.map(o => object-box(o.at(0), cls, o.at(1), size: size)))
}
// one massage chair, seen from the front: a display for the minutes left, and a slot for the coins
#let chair-icon(name) = box(width: 13.4mm, height: 20.4mm, {
  let s = 0.8pt + ink
  let thin = 0.55pt + ink
  let at(x, y, body) = place(top + left, dx: x, dy: y, body)
  // the back, with its head cushion and the seam of its two halves
  at(2.7mm, 0mm, rect(width: 8mm, height: 11mm, radius: (top: 3.2mm, bottom: 0.5mm), fill: c.tint, stroke: s))
  at(4.6mm, 1.5mm, rect(width: 4.2mm, height: 2.3mm, radius: 1.1mm, fill: white, stroke: thin))
  at(6.7mm, 4.6mm, line(length: 5.4mm, angle: 90deg, stroke: thin))
  // the seat and the leg rest
  at(2.7mm, 10.6mm, rect(width: 8mm, height: 3.6mm, radius: 0.5mm, fill: white, stroke: s))
  at(3.5mm, 14.2mm, rect(width: 6.4mm, height: 3mm, radius: (bottom: 1mm), fill: c.tint, stroke: s))
  // the arms: the right one carries the display and the coin slot
  at(0.2mm, 6.8mm, rect(width: 2.7mm, height: 7.8mm, radius: (top: 1.3mm, bottom: 0.4mm), fill: white, stroke: s))
  at(10.5mm, 6.8mm, rect(width: 2.7mm, height: 7.8mm, radius: (top: 1.3mm, bottom: 0.4mm), fill: white, stroke: s))
  at(9.5mm, 4.3mm, rect(width: 3.9mm, height: 2.8mm, radius: 0.5mm, fill: ink))
  at(9.5mm, 4.3mm, box(width: 3.9mm, height: 2.8mm, align(center + horizon, text(font: "Fira Mono", weight: 700, size: 5pt, fill: lit, "--"))))
  at(11.55mm, 9.6mm, rect(width: 0.6mm, height: 2.3mm, radius: 0.3mm, fill: ink))
  at(0mm, 17.9mm, box(width: 13.4mm, align(center, cond(name, weight: 600, size: 6.4pt, fill: soft-ink, track: 0.05em))))
})
// the row downstairs: one notice for all, and the two chairs of the worked example
#let the-row = box(width: 47mm, height: 30.6mm, {
  let at(x, y, body) = place(top + left, dx: x, dy: y, body)
  at(0mm, 0mm, rect(width: 47mm, height: 9.2mm, radius: 1mm, fill: white, stroke: 0.9pt + ink))
  at(1.5mm, 1.5mm, circle(radius: 0.45mm, fill: rule-grey, stroke: 0.3pt + concrete))
  at(44.6mm, 1.5mm, circle(radius: 0.45mm, fill: rule-grey, stroke: 0.3pt + concrete))
  at(0mm, 1.3mm, box(width: 47mm, align(center, cond([1 COIN = #D.after.cls.at(0).at(1) MINUTES], weight: 700, size: 9pt, track: 0.07em))))
  at(0mm, 5.4mm, box(width: 47mm, align(center, cond([\$1 COINS ONLY #h(2pt)·#h(2pt) NO SLEEPING HERE], weight: 500, size: 5.8pt, fill: soft-ink, track: 0.09em))))
  at(6.4mm, 10.6mm, chair-icon[CHAIR 1])
  at(27.2mm, 10.6mm, chair-icon[CHAIR 2])
})

#let pages = flat-pages[
#opener(
  before: (("B3.1.1", [why objects]), ("B3.1.2", [class diagrams]), ("B2.1.1", [scope])),
  story: [The site counts pets on a noticeboard, in lesson B3.1.3.],
  agak: [Two massage chairs stand in a row outside the mama shop. One notice gives the price for both of them, and the owner keeps one count of the day's sessions. Each chair shows its own minutes left and has its own coin box. A program keeps all of these numbers.

    #grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + horizon, left + horizon),
      the-row,
      block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
        set text(size: 9.4pt)
        cond([YOUR GUESSES: HOW MANY OF THESE NUMBERS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
        v(-2.2mm)
        grid(columns: (1fr, auto), row-gutter: 0.7mm, align: (left + bottom, right + bottom),
          [(a) are there, for this row?], blank(w: 10mm),
          [(b) must change for a new price?], blank(w: 10mm),
          [(c) exist before the first chair?], blank(w: 10mm))
      }))],
  agak-note: [No marks. Check them after the worked example.])

#sec([Like this], [one notice, many displays], note: [The line numbers are for the questions.])
A coin buys one session of #D.after.cls.at(0).at(1) minutes on any chair. The class `Chair` keeps what the whole row shares, as *static attributes*. Each chair keeps its own coins and its own minutes left, as *instance attributes*.
#v(-0.4mm)
#grid(columns: (87mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
  {
    listing(D.py_chair, lang: "python", title: "Python", size: 7.6pt, tags: D.tags_py)
    v(-1.4mm)
    cond([AFTER THE LAST LINE, THE PROGRAM KEEPS], weight: 700, size: 6.8pt, fill: soft-ink, track: 0.08em)
    v(-1.1mm)
    boxes("Chair", D.after.cls, (("chair1", D.after.chair1), ("chair2", D.after.chair2)), gap: 2.4mm)
  },
  {
    listing(D.jv_chair, lang: "java", title: "Java", size: 7.6pt, tags: D.tags_jv)
    v(-1.6mm)
    small-note[In Java, lines 23 to 29 stand in `main` of another class. Inside its own class, Java may write `minutes` for `Chair.minutes`.]
  })
#v(-0.6mm)
#text(size: 9.4pt)[Both programs print *#D.prints.at(0)* and then *#D.prints.at(1)*. The #D.prints.at(0) comes before any chair is made: #k(D.first_call) is called on the class, and uses `minutes` only. The #D.prints.at(1) counts the coins of the whole row, whichever chair took them.]

#page-end()
#sec([Your turn], [a shorter session], note: [Use the worked example.])
The owner changes the 5 on line 2 of both listings to 4, and the program runs again.
#v(-0.6mm)
#grid(columns: (auto, auto), column-gutter: 10mm, row-gutter: 0.6mm, align: left + bottom,
  [The first line that it prints is #blank(w: 12mm).], [The last line that it prints is #blank(w: 12mm).],
  [At the end, chair 1 has #blank(w: 12mm) minutes left.], [Chair 2 has #blank(w: 12mm) minutes left.])

#sec([Die die must know], [three facts], note: [The numbers are the ones beside the worked example.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [One copy, kept by the class.], [A static attribute is there before any object is made. Every object reads the same copy.]),
    (2, [A copy in every object.], [Each `Chair` has its own `coins` and `left`. A change to one chair's copy reaches no other chair.]),
    (3, [A static method needs no object.], [It is called on the class. It has no `self` and no `this`, so it can use static members only.]),
  ).map(((n, a, b)) => block(width: 100%, height: 19.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))

#v(-0.6mm)
#text(size: 9.4pt)[The site's test: does each object need its own copy? If one copy serves all, the member is static.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  A third chair arrives. Four more statements follow the worked example. Trace them: after each one, write the minutes left on each chair and the count of the class.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    let st(s, lang) = text(size: 7.6pt / 0.848, raw(s, lang: lang))
    table(columns: (35mm, 47mm, 1fr, 1fr, 1fr, 1fr), rows: (auto,) + (5.6mm,) * (D.q1.rows.len() + 1), align: (x, y) => (if x < 2 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([Python], [Java], [chair 1 `left`], [chair 2 `left`], [chair 3 `left`], [`sessions`]),
      table.cell(colspan: 2, text(size: 8.6pt, fill: soft-ink)[at the end of the worked example]), ha(D.q1.start.at(0)), ha(D.q1.start.at(1)), ha[no chair], ha(D.q1.start.at(2)),
      ..D.q1.rows.map(r => (st(r.py, "python"), st(r.jv, "java"), [], [], [], [])).flatten())
  })
  #part("a", m: 2)[Fill in the four rows.]
  #part("b", m: 1)[Chair 1 now holds #blank(w: 10mm) coins. Which attribute counts the row's coins? #blank(w: 28mm)]
]
#Q(2, parts: true)[
  Go back to the end of the worked example: chair 1 has #D.q2.start.at(0) minutes left, and chair 2 has #D.q2.start.at(1). In each part, one assignment follows (Java adds a semicolon), and then each chair takes a coin.
  #part("a", m: 1)[#box(width: 33mm, k(D.q2.a)) Now chair 1 has #blank(w: 11mm) minutes left, and chair 2 has #blank(w: 11mm).]
  #part("b", m: 1)[#box(width: 33mm, k(D.q2.b)) Now chair 1 has #blank(w: 11mm) minutes left, and chair 2 has #blank(w: 11mm).]
  #part("c", m: 1)[Which assignment changed what a coin buys? On which chairs, and why? #ln(1)]
]
#Q(3, parts: true)[
  To save memory, a helper moves `left` into the class: the whole row now shares one `left`. The statements run as before: two chairs are made, chair 1 takes two coins, and chair 2 takes one.
  #v(0.2mm)
  #grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    boxes("Chair", ((D.after.cls.at(0).at(0), D.after.cls.at(0).at(1)), (D.after.cls.at(1).at(0), none), ("left", none)), (("chair1", (("coins", none),)), ("chair2", (("coins", none),))), gap: 2.4mm),
    {
      part("a", m: 1)[Fill in the four blanks.]
      part("b", m: 1)[Then chair 2 takes one more coin. Now the display of chair 1 shows #blank(w: 10mm) minutes.]
    })
  #part("c", m: 1)[The helper did save memory. What did the row lose? #ln(1)]
]

#page-end()
#land(2)
#tint-note([Python's rule])[To *read* `chair1.x`, Python looks in the object first, and then in its class. To *set* #k("chair1.x = 3") or #k("self.x = 3"), it writes into that one object, and makes a new attribute there if it must.]
#Q(4, parts: true)[
  A helper finds `self` tidier, and changes the line that counts a session. The statements of the worked example run again: two chairs are made, chair 1 takes two coins, and chair 2 takes one. Then each program prints `chair1.sessions`, `chair2.sessions` and `Chair.sessions`.
  #two-lines(D.q4.py, D.q4.jv)
  #part("a", m: 2)[Use Python's rule for each of the three coins. The Python prints #blank(w: 11mm) #blank(w: 11mm) #blank(w: 11mm).]
  #part("b", m: 1)[The Java prints #k(D.q4.java). In the Python, where did the three sessions go, and which name in front of `sessions` makes the row's count right again? #ln(1)]
]
#Q(5, parts: true)[
  The technician wants a shorter session on chair 1 only. She makes two new chairs, and then writes #k(D.q5.line) (in Java, with a semicolon). The program prints `chair1.minutes` and `chair2.minutes`. Then chair 1 takes a coin, and the program prints `chair1.left`.
  #part("a", m: 2)[Use Python's rule. The Python prints #blank(w: 11mm), #blank(w: 11mm) and then #blank(w: 11mm).]
  #part("b", m: 1)[The Java prints #D.q5.java.slice(0, 2).join(", ") and then #D.q5.java.at(2). What did her line change in Java, and what in Python? #ln(2)]
]
#Q(6, parts: true)[
  A row may hold 30 chairs at most. A value that must never change is a *constant*. Python writes its name in capitals and trusts you. Java adds the word `final`, and then refuses to give it a new value. The owner also wants a method `close`, which sets the day's count back to 0.
  #v(0.2mm)
  #grid(columns: (43mm, 56mm, 1fr), column-gutter: (3mm, 5mm), align: left + top,
    gapped("New in the Python class", (("LIMIT = 30",), (24mm,), ("def close():",), ("   ", 24mm, "= 0")), "python"),
    gapped("New in the Java class", (("static", 13mm, "int LIMIT = 30;"), ("static void close() {",), ("    sessions = 0;",), ("}",)), "java"),
    {
      part("a", m: 2)[Fill in the three gaps.]
      part("b", m: 1)[Java refuses one. Circle it. \ #k("Chair.minutes = 4;") \ #k("Chair.LIMIT = 40;") \ Python runs both. Then its limit is #blank(w: 10mm).]
    })
]
#Q(7, parts: true)[
  A helper adds a static method for the minutes left, and calls it on the class.
  #v(0.2mm)
  #pad(right: -9mm, grid(columns: (61mm, 1fr), column-gutter: 3mm, align: left + top,
    tried("Added in Python", D.py_method.map(r => r.slice(4)), "python", [PYTHON, ONLY AT THE CALL:], D.python_says),
    tried("Added in Java", D.jv_method.map(r => r.slice(4)), "java", [JAVA, WHEN THE CLASS IS COMPILED:], D.java_says)))
  #part("a", m: 1)[Three chairs have 10, 5 and 0 minutes left. Why can the call give no answer? #ln(1)]
  #part("b", m: 1)[The other way round works: `insert_coin` uses a static attribute. Name one. #blank(w: 24mm)]
  #part("c", m: 1)[Make the method work. Its first line: #h(1fr) Python #blank(w: 38mm) #h(1.5mm) Java #blank(w: 33mm)]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  At a school's cross-country race, each runner collects a bib at a table. The class remembers the next number to give out. Each bib keeps the number that it was given.
  #v(0.2mm)
  #pad(right: -9mm, grid(columns: (84mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
    {
      listing(D.py_bib, lang: "python", size: 7.2pt)
      v(-1.6mm)
      small-note[Three bibs are made, in this order: #D.bibs.map(b => raw(b)).join([, ], last: [ and ]). The first one is made by #k(D.bibs.at(0) + " = Bib()") in Python, and by #k("Bib " + D.bibs.at(0) + " = new Bib();") in Java.]
    },
    listing(D.jv_bib, lang: "java", size: 7.2pt)))
  #part("a", m: 1)[#raw(D.bibs.at(0) + ".number") is #blank(w: 10mm), #raw(D.bibs.at(2) + ".number") is #blank(w: 10mm), and the next number of the class is #blank(w: 10mm).]
  #part("b", m: 1)[The two lines inside the constructor change places. Now the bibs show #blank(w: 9mm), #blank(w: 9mm) and #blank(w: 9mm).]
  #part("c", m: 1)[As printed again, but `number` is static too. Why do all three bibs show the same number? #ln(1)]
]
#Q(9, parts: true)[
  Work back from what you are told. The class is `Bib`, as printed.
  #part("a", m: 1)[Some bibs are made. A program prints `mine.number` and then the next number of the class: #box(fill: ink, radius: 1.5pt, inset: (x: 5pt, y: 2.2pt), baseline: 18%, text(size: 8.2pt / 0.848, weight: 500, fill: white, raw(D.screen))) #h(0.6mm) So #blank(w: 9mm) bibs were made before `mine`, and #blank(w: 9mm) after it.]
  #part("b", m: 1)[In a new run, #D.q9.made bibs are made. One runner goes home, and the program lets go of that bib. Now the next number is #blank(w: 9mm). So the class counts the bibs that were #blank(w: 20mm).]
  #part("c", m: 1)[After #D.q9.boys bibs for the boys, a helper writes #k(D.q9.reset_py) (in Java, #k(D.q9.reset_jv)). The first girl gets bib #blank(w: 9mm). Why does the last boy's bib still show #D.q9.last? #ln(1)]
]
#Q(10, parts: true)[
  A classmate writes a class `Gantry` for the ERP gantries, which charge cars for the use of busy roads. The charge differs from gantry to gantry and with the time of day. The classmate says: "At a gantry, every car pays the same. The same for all means static. So `charge` is static."
  #part("a", m: 1)[Suppose that `charge` is static. Two gantries on one road should charge \$1 and \$3. The program sets `Gantry.charge` to 1 for the first, and then to 3 for the second. Now both charge \$ #blank(w: 10mm).]
  #part("b", m: 2)[So, can or not? Use the site's test, and say what the objects of this class are. #ln(2)]
]
#sec([Jio a friend], [set your own question], note: [Work out the answer first. Then swap books and mark each other's answers.])
Write four statements for a friend to trace, as in question 1. One may set `Chair.minutes`.
#jio-box(q-lines: 2, a-lines: 1)

#page-end()
#land(4)
#Q(11, parts: true)[
  At the estate's party, a bouncy castle holds #D.limit children at a time, and a turn lasts #D.turn minutes. For each child in the queue, the program makes one object of the class `Turn`.
  #v(0.3mm)
  #pad(right: -9mm, grid(columns: (79mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
    {
      listing(D.py_turn, lang: "python", title: "The castle in Python", size: 7.2pt)
      v(-1.6mm)
      small-note[The main program makes #D.children objects of `Turn`, one for each child in the queue. Then it calls `enter` once on each of them, in the order of the queue.]
    },
    listing(D.jv_turn, lang: "java", title: "The castle in Java", size: 7.2pt)))
  #part("a", m: 2)[Identify one static attribute and one instance attribute of `Turn`. State how many copies of each exist after the #D.children objects are made. #ln(2)]
  #part("b", m: 2)[State what #k("Turn.room()") returns after the #D.children calls of `enter`, and state how many of the objects still have a `left` of 0. #ln(1)]
  #part("c", m: 3)[Explain why `room` can be a static method, and why `enter` cannot be one. #ln(3)]
  #part("d", m: 2)[The father of the last child in the queue adds #k("Turn.LIMIT = 10") at the top of the main program (in Java, with a semicolon). Describe what happens in Java, and what happens in Python. #ln(2)]
]

#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(1)[Four things happen when the worked example runs. Number them 1 to 4, in the order in which they happen. What does the order show about a static attribute?][
  #v(-0.6mm)
  #grid(columns: (1fr, 1fr), column-gutter: 4mm, row-gutter: 1.4mm, align: left + horizon,
    ..(
      [chair 2 gets its `coins` and its `left`], [the class gets `minutes` and `sessions`],
      [#k(D.first_call) is worked out], [chair 1 gets its `coins` and its `left`],
    ).map(x => [#box(width: 4.6mm, height: 4.6mm, baseline: 22%, stroke: 0.7pt + ink, radius: 1pt) #h(2pt) #x]))
  #v(-1.6mm)
  #ln(1)]

#page-end()
#sec([Knock next door], [two more doors])
#K(5)[A second row opens at Blk 12, where a coin must buy 3 minutes. Every chair of both rows is an object of the one class `Chair`. Can or not, as the class is? With `minutes` as an instance attribute, how many assignments does a new price for a row of 9 chairs take, and what can go wrong?][#ln(2)]
#K(6)[The technician tests chair 3: she sets #k("Chair.minutes = 1"), puts in a coin, reads the display and goes home. Next morning, an auntie puts a coin into chair 1. How many minutes does the auntie get? Is that fair? Zhng the test with one line before the technician's line and one after it, so that nobody else pays.][#ln(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([Every chair keeps its own copy of `minutes`.], [A static attribute can never change.], [A static method can use `self.left`, because it is written inside the class.])

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.1.1")[A variable can now live in a class or in an object too. Plain #k("sessions = sessions + 1") in the Python method raises an `UnboundLocalError`: Python took `sessions` for a #blank(w: 15mm) variable.]
    M("B3.1.2")[A class diagram underlines every static member. Which three members of `Chair` get a line? #h(1fr) #blank(w: 22mm) #blank(w: 22mm) #blank(w: 22mm)]
    M("B2.2.1")[A static data structure keeps its size. Does a static attribute keep its value? Give an example.][#ln(1)]
    M("B2.3.4")[Every Java function of Blk B2 had the word `static`, and no object was made to call it. Which method of `Chair` is called like that? #blank(w: 16mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.door, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
    v(3mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      Own or shared? One player names a thing at school, and the other answers in three seconds. Try a name tag, the bell, a shoe bag, the timetable. Then argue about the last whiteboard marker that still writes.
    ]
  })

#sec([Lobang], [exam tips])
- Draw a box for the class, with its one copy, and a box for each object, with its own copies.
- In an answer, say whose a member is: the class's, or each object's. "It has a count" earns less.
- Two meanings of static: a member that belongs to its class, and a data structure that keeps its size.

#v(1fr)
#next-door-line[Next door: a class of your own, from its first line.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#01-01, \#01-02, \#01-04 and \#01-05. The floor shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the worked example, Your turn, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 14 minutes.
    ]
    kp([Play it out], [before question 1])[Three pupils are chairs, each with a small board for `coins` and `left`. The whiteboard is the class: `minutes` and `sessions`. For each coin, a chair reads the whiteboard, changes its own board, and adds 1 to the count on the whiteboard. Then wipe the 5 and write 4. Who must change a board? Nobody.]
    kp([Two speeds], [same flat])[*More time:* draw the boxes again after each statement of the worked example. \ *Flying:* after question 5, print #k("vars(chair1)") and #k("vars(chair2)") in Python. What does one hold that the other does not?]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
