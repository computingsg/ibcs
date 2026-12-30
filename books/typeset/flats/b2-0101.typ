// Flat #01-01 in Blk B2: variables, data types and scope (syllabus B2.1.1).
// The listings and the values that the pages show come from ../gen/b2-0101.json, which
// ../../code/make_b2_0101_data.py writes by running the printed code. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.1.1", compact: true)
#let D = json("../gen/b2-0101.json")
#let c = F.colour
// code inside a sentence, kept on one line
#let k(s) = box(raw(s))
// a name tag: the name, its value in pen, and the data type underneath. An old value is crossed out.
#let tag(name, value, kind, py, jv, old: none) = block(width: 100%, breakable: false, {
  block(width: 100%, stroke: 0.8pt + ink, radius: 2.4pt, clip: true, below: 2.4pt, {
    block(width: 100%, inset: (x: 5pt, top: 4pt, bottom: 2pt), below: 0pt, {
      grid(columns: (1fr, auto), align: (left + horizon, right + horizon),
        mono(name, size: 8.8pt, weight: 700), circle(radius: 0.9mm, stroke: 0.7pt + ink))
      v(-1.6mm)
      align(center, box(height: 6.4mm, align(horizon, {
        if old != none { strike(stroke: 0.8pt + pen, hand(old, size: 9.6pt)); h(4pt) }
        hand(value, size: 10.6pt)
      })))
    })
    block(width: 100%, fill: c.tint, inset: (x: 4pt, y: 2.6pt), above: 0pt, align(center, cond(upper(kind), weight: 700, size: 7.4pt, fill: c.deep, track: 0.08em)))
  })
  set par(leading: 0.42em)
  align(center, text(size: 7.2pt, fill: soft-ink)[#py \ #jv])
})
// a chip with a name on it, for the picture of the corridor and the flat
#let chip(name) = box(fill: white, stroke: 0.6pt + ink, radius: 1.4pt, inset: (x: 3.4pt, y: 2pt), mono(name, size: 7.8pt, weight: 700))
// the corridor is global, the flat is local: a tall picture that stands beside the two listings
#let corridor-and-flat = block(width: 100%, breakable: false, fill: pale, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 4.5pt, top: 4.5pt, bottom: 5pt), {
  set par(leading: 0.4em, spacing: 0.5em)
  cond([THE CORRIDOR], weight: 700, size: 7.2pt, track: 0.08em)
  linebreak()
  text(size: 7.6pt, fill: soft-ink)[global names]
  parbreak()
  [#chip("total") #chip("first") #chip("second")]
  block(width: 100%, above: 0.55em, fill: white, stroke: 1pt + c.deep, radius: 2pt, inset: (x: 4pt, top: 4pt, bottom: 5pt), {
    [#box(fill: c.deep, radius: 1.4pt, inset: (x: 3.4pt, y: 1.8pt), mono("add", size: 7.6pt, weight: 700, fill: white)) #h(1pt) #cond([THE FLAT], weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em)]
    linebreak()
    text(size: 7.6pt, fill: soft-ink)[local names]
    parbreak()
    [#chip("boxes") #chip("cost")]
  })
})

// a mooncake seen from above: a scalloped edge, a ring and a flower of four petals
#let mooncake(r: 4.4mm, fill: lit.lighten(40%)) = box(width: 2 * r + 2.4mm, height: 2 * r + 2.4mm, {
  let m = r + 1.2mm
  for i in range(12) {
    let a = i * 30deg
    place(top + left, dx: m + (r - 0.25mm) * calc.cos(a) - 1.2mm, dy: m + (r - 0.25mm) * calc.sin(a) - 1.2mm, circle(radius: 1.2mm, fill: fill, stroke: 0.6pt + ink))
  }
  place(top + left, dx: m - r, dy: m - r, circle(radius: r, fill: fill))
  place(top + left, dx: m - r * 0.72, dy: m - r * 0.72, circle(radius: r * 0.72, stroke: 0.5pt + ink))
  for i in range(4) {
    let a = 45deg + i * 90deg
    place(top + left, dx: m + r * 0.3 * calc.cos(a) - r * 0.2, dy: m + r * 0.3 * calc.sin(a) - r * 0.2, circle(radius: r * 0.2, stroke: 0.5pt + ink))
  }
  place(top + left, dx: m - 0.35mm, dy: m - 0.35mm, circle(radius: 0.35mm, fill: ink))
})
// one box: two baked mooncakes and two with snow skin
#let box-of-four = block(breakable: false, {
  block(below: 3pt, fill: c.tint, stroke: 0.8pt + ink, radius: 2.4pt, inset: 1.5mm,
    grid(columns: 2, gutter: 1.2mm, mooncake(), mooncake(fill: white), mooncake(fill: white), mooncake()))
  set par(leading: 0.42em)
  align(center, text(size: 7.4pt, fill: soft-ink)[one box of four: \$68.80])
})

#let pages = flat-pages[
#opener(
  before: (("B1.1.4", [tracing, step by step]),),
  story: [The scope experiment is on the site, in lesson B2.1.1.],
  agak: [Blk B2 is buying mooncakes together, at \$68.80 a box. Neighbours type their orders into the block's chat, and a small program adds them up for the host in \#01-01.

    Two orders come in. One neighbour types 2, and another types 3. The program prints #D.agak.printed.

    (a) How many boxes do the two neighbours want? \ (b) What did the program do with the 2 and the 3? \ (c) The host does not notice, and pays for #D.agak.printed boxes. About how much is that?],
  side: {
    v(3.5mm)
    block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 7pt), {
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      v(-4pt)
      set text(size: 9.4pt)
      grid(columns: (auto, 1fr), row-gutter: 0.6mm, column-gutter: 2mm, align: (left + bottom, left + bottom),
        [(a)], [#blank(w: 13mm) boxes],
        [(b)], blank(w: 36mm),
        [(c)], [about \$ #blank(w: 18mm)])
      v(-1pt)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 1.]
    })
  })

#sec([Like this], [one order, six names], note: [A variable is a name for one value. Every value has a data type.])
A neighbour in \#04-02 orders 2 boxes of snow skin mooncakes, and then 2 more. Read the eight lines. The tags show every name after line 8.
#v(0.4mm)
#grid(columns: (1fr,) * 6, column-gutter: 2.4mm,
  tag("unit", "\"#04-02\"", "string", [`str` in Python], [`String` in Java]),
  tag("boxes", str(D.worked.boxes), "integer", [`int` in Python], [`int` in Java], old: "2"),
  tag("price", "68.80", "decimal", [`float` in Python], [`double` in Java]),
  tag("kind", "\"S\"", "char", [a `str` of length 1], [`char` in Java: `'S'`]),
  tag("paid", "True", "Boolean", [`bool` in Python], [`boolean` in Java], old: "False"),
  tag("cost", D.worked.cost, "decimal", [`float` in Python], [`double` in Java]))
#v(0.6mm)
#grid(columns: (52mm, 60mm, 1fr), column-gutter: 3mm, align: (left + top, left + top, left + top),
  listing(D.py_order, lang: "python", title: "Python", size: 7.6pt, tags: ("1": 1, "6": 2, "7": 3)),
  listing(D.jv_order, lang: "java", title: "Java", size: 7.6pt, tags: ("1": 1, "6": 2, "7": 3)),
  block(width: 100%, inset: (x: 1pt, top: 1pt), {
    set text(size: 9.2pt)
    set par(leading: 0.5em)
    grid(columns: (4.8mm, 1fr), row-gutter: 2.2mm, align: (left + top, left + top),
      goal(1), [A new name gets its first value. Quotes make text, and a point makes a decimal. Java says the type of each new name. Python works it out from the value.],
      goal(2), [The right side comes first: 2 + 2 is 4. Then `boxes` gets the 4, and the 2 is gone.],
      goal(3), [An integer times a decimal gives a decimal.])
  }))

#grid(columns: (1fr, 27mm), column-gutter: 9mm, align: (left + top, center + top),
  {
    sec([Your turn], [two lines changed])
    [Line 2 becomes #k("boxes = 1") and line 6 becomes #k("boxes = boxes * 5"). Work out the tags after line 8.]
    v(0.8mm)
    grid(columns: (auto, auto, auto), column-gutter: 9mm, align: left + bottom,
      [`boxes` is #blank(w: 12mm)], [`cost` is #blank(w: 16mm)], [the data type of `cost` is #blank(w: 24mm)])
  },
  { v(3mm); box-of-four })
#v(1fr)
#tint-note([Lift joke])[The plate in the lift says: 13 persons. It is an integer. Nobody has seen 12.5 persons step out.]

#page-end()
#sec([Like this], [the host's tally], note: [The line numbers are for the questions.])
The host counts every box. Each order goes through the function `add`, which also works out its cost.
#v(0.3mm)
#grid(columns: (56mm, 88mm, 1fr), column-gutter: 3mm, align: (left + top, left + top, left + top),
  listing(D.py_tally, lang: "python", title: "The tally in Python", size: 7.6pt, tags: ("1": 1, "4": 2, "5": 3)),
  listing(D.jv_tally, lang: "java", title: "The tally in Java", size: 7.6pt, tags: ("1": 1, "4": 3)),
  {
    corridor-and-flat
    v(-0.4mm)
    set par(leading: 0.45em)
    text(size: 8.8pt)[Both print \ #k(D.tally_prints)]
  })
#v(-0.4mm)
#block(width: 100%, {
  set text(size: 9.4pt)
  set par(leading: 0.55em)
  [#goal(1) `total` is made outside every function, so it is *global*. It lives until the program ends. \
   #goal(2) `add` changes a global, so in Python it must say so first. Java needs no such line. \
   #goal(3) `boxes` and `cost` are *local*. They are made when `add` is called, and they are gone when it returns. \
   In the picture, `add` is a flat. From the flat you can see the corridor. From the corridor you cannot see into the flat.]
})

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([One name, one value.], [`=` works out its right side, then gives that value to the name on its left. The old value is gone.]),
    ([The type decides.], [#k("2 + 3") is 5, and #k("\"2\" + \"3\"") is `"23"`. What a user types is text, until `int( )` makes it a number.]),
    ([Local or global.], [A function can read a global. To change one, Python needs `global` first. A local is seen only inside its function.]),
  ).map(((a, b)) => block(width: 100%, height: 19.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  Predict what each line prints.
  #v(-1.6mm)
  #grid(columns: (auto, 15mm, auto, 15mm, auto, 15mm), column-gutter: 2mm, row-gutter: 1mm, align: left + bottom,
    k("print(2 + 3)"), blank(w: 13mm), k("print(\"2\" + \"3\")"), blank(w: 13mm), [], [],
    k("print(2 * 3)"), blank(w: 13mm), k("print(\"2\" * 3)"), blank(w: 13mm), [], [],
    k("print(23 / 4)"), blank(w: 13mm), k("print(23 // 4)"), blank(w: 13mm), k("print(23 % 4)"), blank(w: 13mm))
  #v(0.5mm)
  The last row packs 23 mooncakes in fours: `//` gives the full boxes and `%` gives the rest. \
  Now check your guesses. One function would have saved the host: #blank(w: 22mm)
]

#Q(2, parts: true)[
  Write the best data type for each: Boolean, char, decimal, integer or string.
  #let half(..rows) = table(columns: (1fr, 17mm, 21mm), rows: (auto,) + (6mm,) * 3, align: (left + horizon, center + horizon, center + horizon), inset: (x: 3.4pt, y: 2.4pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([what the host keeps], [such as], [data type]), ..rows.pos())
  #block(width: 100%, above: 0.6em, below: 0.4em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 4mm,
      half([number of boxes], [2], hand(size: 9.6pt)[integer], [price of one box (\$)], [68.80], [], [block of the neighbour], [123A], []),
      half([kind of mooncake], [B or S], [], [yolks in each mooncake], [0, 1 or 2], [], [paid already?], [not yet], []))
  })
  #part("a", m: 1)[Fill in the five empty boxes. B is for baked and S is for snow skin.]
  #part("b", m: 1)[Next year there is a third kind, low sugar, with the code LS. A classmate says that `kind` can stay a char. Can or not? Give your reason. #ln(1)]
]

#page-end()
#Q(3, parts: true)[
  Before Friday a box costs \$68.80. After Friday it costs \$4 more, and the host wants to remember the early price.
  #v(0.4mm)
  #grid(columns: (50mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_early, lang: "python", size: 7.6pt),
    table(columns: (22mm, 1fr, 1fr, 1fr), rows: (auto,) + (5.7mm,) * 5, align: center + horizon, inset: (x: 4pt, y: 2.6pt),
      ..thead([after line], [`price`], [`early`], [`boxes`]),
      [1], hand(size: 9.6pt)[68.8], hand(size: 9.6pt)[no value yet], hand(size: 9.6pt)[no value yet],
      [2], [], [], [], [3], [], [], [], [4], [], [], [], [5], [], [], []))
  #part("a", m: 2)[Fill in the table. Python shows 68.80 as 68.8.]
  #part("b", m: 1)[A classmate says: "Line 2 makes `early` and `price` equal, so after line 3 they are both 72.8." What does line 2 really do? #ln(1)]
]

#land(2)
Questions 4, 5 and 6 use the tally of the worked example, with the same two orders.
#Q(4, parts: true)[
  Take line 4 out of the Python. The other lines keep their numbers. Before Python runs `add`, it looks through the whole function, and it sees that line 6 gives `total` a value.
  #part("a", m: 1)[So inside `add`, the name `total` is now #h(2mm) #tick-box local #h(4mm) #tick-box global. #h(3mm) Tick one.]
  #part("b", m: 1)[During `add(2)` the program stops with an `UnboundLocalError`. It stops at line #blank(w: 10mm).]
  #part("c", m: 1)[Why can that line not do its job? #ln(1)]
]
#Q(5, parts: true)[
  A helper wants the error gone, and writes #k("total = 0") as line 4, with the same indent. Nothing else changes. Now the program runs to the end, and no message appears.
  #part("a", m: 1)[It prints #blank(w: 24mm).]
  #part("b", m: 1)[While `add(4)` runs, the program has #blank(w: 9mm) variables called `total`. \ Line 6 changes the #blank(w: 18mm) one. The other one stays at #blank(w: 9mm).]
  #part("c", m: 1)[The host sends the total to the bakery. Which is worse for the host: the error of question 4, or this program? Why? #ln(1)]
]
#Q(6, parts: true)[
  Read the Java of the tally again.
  #part("a", m: 1)[Line 4 of the Python has no partner in the Java. A classmate adds #k("int total = 0;") as the first line inside the Java `add`. Now the Java prints #blank(w: 24mm).]
  #part("b", m: 1)[Java: #k("int half = 7 / 2;") makes `half` #blank(w: 10mm). #h(1fr) Python: #k("7 / 2") is #blank(w: 10mm) and #k("7 // 2") is #blank(w: 10mm).]
  #part("c", m: 1)[Java refuses #k("int boxes = 2.5;") with the message "#D.java_refuses". Python accepts #k("boxes = 2.5") and says nothing. Which rule is better for the group buy? Why? #ln(1)]
]

#page-end()
#Q(7, parts: true)[
  Three boxes at \$68.80 cost \$206.40. But with #k("price = 68.80"), the line #k("print(3 * price)") prints #raw(D.three_boxes). A computer keeps a decimal in binary, and most decimals do not fit exactly.
  #part("a", m: 1)[So the host keeps the price in cents: #k("price = 6880"). \ Its data type is now #blank(w: 22mm), and #k("3 * price") is exactly #blank(w: 18mm).]
  #part("b", m: 1)[To show the money, `cost // 100` gives #blank(w: 13mm) dollars and `cost % 100` gives #blank(w: 11mm) cents.]
  #part("c", m: 1)[A bank keeps money as a whole number of cents. Why like that? #ln(1)]
]

#land(3)
#Q(8, parts: true)[
  On a door frame, a pencil line marks a child's height on every birthday. A program keeps the height with three lines:
  #v(0.2mm)
  #grid(columns: (auto, auto, auto), column-gutter: 9mm, k("height = 121.5"), k("height = 127.0"), k("height = 131.5"))
  #part("a", m: 1)[After the three lines, the program can still print these heights: #blank(w: 46mm)]
  #part("b", m: 1)[The door frame still shows all three. What would the program need, to keep all three? #ln(1)]
]
#Q(9, parts: true)[
  A game uses 1 percent of a phone's battery for every 5 minutes of play.
  #v(0.3mm)
  #grid(columns: (59mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.py_battery, lang: "python", size: 7.6pt),
    {
      part("a", m: 1)[During `play(32)`, `drain` is #blank(w: 10mm) and `left` is #blank(w: 10mm).]
      part("b", m: 1)[The program prints #blank(w: 24mm).]
      part("c", m: 1)[`play` has no line with `global`. Why does line 5 work all the same? #ln(1)]
    })
  #part("d", m: 1)[A classmate adds #k("print(drain)") as line 10. What happens, and why? #ln(1)]
]
#Q(10)[
  Gostan means reverse. Each line was run, and its output is shown. Fill in the missing piece.
  #block(width: 160mm, above: 0.7em, below: 0.3em, breakable: false, table(columns: (1fr, 22mm, 1fr, 22mm), rows: (auto, 6.4mm, 6.4mm, 6.4mm), align: (left + horizon, center + horizon, left + horizon, center + horizon), inset: (x: 4pt, y: 2.6pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([the line], [it printed], [the line], [it printed]),
    [`print(`#blank(w: 13mm)` + "3")`], [`23`], [`print(16 `#blank(w: 10mm)` 2)`], [`8.0`],
    [`print(`#blank(w: 13mm)` * 2)`], [`haha`], [`print(16 `#blank(w: 10mm)` 2)`], [`8`],
    [`print(`#blank(w: 13mm)`("2") + 3)`], [`5`], [], []))
]
#sec([Jio a friend], [set your own question], note: [Work out the answer first. Then swap books and mark each other's answers.])
Turn the dial of question 10: write a line with one piece missing, and what the whole line printed. Make sure that only one piece fits.
#jio-box(q-lines: 2, a-lines: 1)

#page-end()
#land(4)
#Q(11, parts: true)[
  The bakery keeps 40 boxes for Blk B2. The host's program now keeps money in cents. It is shown in Python and in Java, and the two print the same lines.
  #v(0.3mm)
  #pad(right: -9mm, grid(columns: (81mm, 1fr), column-gutter: 3mm,
    listing(D.py_orders, lang: "python", title: "The orders in Python", size: 7.2pt),
    listing(D.jv_orders, lang: "java", title: "The orders in Java", size: 7.2pt)))
  #part("a", m: 2)[State the data type of `PRICE` #blank(w: 24mm) and the data type of `money` #blank(w: 24mm)]
  #part("b", m: 2)[Identify one global variable and one local variable of the Python. For each, state the lines that can use it. \ global #blank(w: 22mm) lines #blank(w: 30mm) #h(1fr) local #blank(w: 22mm) lines #blank(w: 30mm)]
  #part("c", m: 3)[State the three lines that the program prints. \ #blank(w: 40mm) #h(1fr) #blank(w: 40mm) #h(1fr) #blank(w: 20mm) #h(1fr)]
  #part("d", m: 2)[The neighbour in \#02-06 orders 5 boxes, and the program prints #raw(D.five_boxes). Explain what went wrong, and outline a change that puts it right. #ln(3)]
]

#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(6)[A free box goes to every neighbour aged 80 and above. The form keeps the year of birth as two digits. In 2026 the program puts 20 in front of 00 to 26, and 19 in front of the rest. What age does it give the oldest neighbour, born in 1925? What should the form keep?][#ln(2)]
#K(8)[A new classmate learnt in mathematics that `=` means "is equal to", so #k("boxes = boxes + 2") looks impossible. Explain the line in two sentences. Then say what a variable is like in daily life, and where your comparison breaks down.][#ln(3)]

#page-end()
#sec([Knock next door], [one more door])
#K(10)[Asked to *identify* a local variable of the tally and to *state* its scope, a candidate writes: "`cost`. It is the price." That earns 1 mark of 2. Zhng the answer so that it earns both.][#ln(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([After #k("early = price"), the two names stay equal, whatever happens later.], [Python can see that `"2"` and `"3"` are numbers, so #k("\"2\" + \"3\"") is 5.], [A function can change any global variable by giving it a new value.])

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.2.1")[In binary, the places after the point are halves, quarters, eighths and so on. Circle the prices that fit exactly: #h(1fr) \$0.50 #h(1fr) \$0.25 #h(1fr) \$0.10 #h(1fr) \$0.75 #h(1fr) \$0.80 #h(1fr)]
    M("A3.2.3")[A database has a type that is made for money: `DECIMAL(8, 2)` keeps exactly two digits after the point. Why is that a better home for a price than a floating-point type?][#ln(1)]
    M("B2.3.4")[A parameter is a local variable that gets its first value from the call. In `add(4)`, the name #blank(w: 16mm) gets the 4. It is gone when #blank(w: 34mm)]
    M("B3.1.3")[In the Java, `static` means that `total` belongs to the class, so every method of the class shares it. In Blk B3 you will meet variables that belong to one object.]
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
    notice([Relak one corner], turn: 0.8deg, fill: c.tint)[
      In Python, #k("True + True") is 2. A Boolean is an integer in disguise: `True` counts as 1 and `False` as 0. So #k("paid_a + paid_b + paid_c") counts how many of three neighbours have paid. Java refuses to add Booleans.
    ]
  })

#sec([Lobang], [exam tips])
- To *trace*, draw a table with one column for each variable. Start a new row each time a value changes.
- Name the types as the syllabus does: Boolean, char, decimal, integer and string. In Python a decimal is a `float`, and a char is a `str` of length 1.
- For the scope of a variable, say two things: where it is made, and which lines can use it.

#v(1fr)
#next-door-line[Next door, every character gets a number.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#01-02, \#01-03 and \#01-04. The floor shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the two worked examples, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 14 minutes.
    ]
    kp([Play it out], [before question 4])[One pupil is the function `add` and stands behind a desk, which is the flat. A card on the board, which is the corridor, says `total 0`. Call `add(2)`: the pupil writes `boxes` and `cost` on two slips, and may change the card on the board only after saying "global total" aloud. At the return the pupil hands over the cost and tears up the slips. Play it again without the two words, and let the class say where it goes wrong.]
    kp([Two speeds], [same flat])[*More time:* stay on Landing 1, and trace six lines that the pupil has written, as in question 3. \ *Flying:* in Java, #k("int floor = 010;") gives `floor` the value 8, and #k("int floor = 08;") does not compile. Find out why. Then try #k("floor = 08") in Python.]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
