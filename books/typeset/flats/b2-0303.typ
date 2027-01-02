// Blk 5 #03-03: loops. Its plan is blueprint/maps/b2-0303.json, and its listings, the worked bowl and the
// lists of its questions come from code/make_b2_0303_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door, flat-pages, keyplan, kp) = kit("B2.3.3")
#let D = json("../gen/b2-0303.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ha(x) = hand(size: 9.6pt, str(x))

// ---------- the pictures ----------
// A bowl with its batter: the level is drawn to scale, and a full bowl holds 100 ml.
#let bowl-pic(ml, w: 11mm, ht: 11.5mm) = box(width: w, height: ht, {
  place(left + bottom, rect(width: w, height: ht * ml / 100, fill: c.tint, stroke: (top: 0.9pt + c.deep)))
  place(left + top, rect(width: w, height: ht, radius: (bottom-left: 2.4mm, bottom-right: 2.4mm), stroke: (left: 1pt + ink, right: 1pt + ink, bottom: 1pt + ink)))
  place(center + bottom, dy: if ml < 40 { -ht * ml / 100 - 0.9mm } else { -1.1mm }, text(font: "Fira Mono", size: 7.4pt, weight: 600, str(ml)))
})
#let wafer-dot = box(baseline: -8%, circle(radius: 1.15mm, fill: white, stroke: 0.7pt + c.deep))
// The worked bowl as a film: one frame for every time the test is asked. The last frame is the test that is false.
#let film-strip = block(width: 100%, above: 0.55em, below: 0.5em, breakable: false,
  grid(columns: (1fr,) * D.film.len(), column-gutter: 2.4mm,
    ..D.film.enumerate().map(((i, s)) => block(width: 100%, height: 31.5mm, radius: 2.4pt, inset: (x: 2pt, top: 3.2pt, bottom: 3pt),
      stroke: if s.at("true") { 0.7pt + ink } else { 1.5pt + c.deep },
      align(center, {
        set par(leading: 0.42em)
        block(below: 1.5mm, cond([TEST #(i + 1)], weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
        block(above: 0pt, below: 1.6mm, bowl-pic(s.batter))
        block(above: 0pt, below: 1.5mm, text(font: "Fira Mono", size: 7.8pt, str(s.batter) + " >= " + str(D.ladle)))
        if s.at("true") {
          block(above: 0pt, below: 1.3mm, text(size: 8.6pt)[*true:* pour])
          block(above: 0pt, below: 0pt, text(size: 8pt, fill: soft-ink)[made #s.made #h(1pt) #range(s.made).map(x => wafer-dot).join(h(0.5pt))])
        } else {
          block(above: 0pt, below: 1.3mm, text(size: 8.6pt)[*false:* stop])
          block(above: 0pt, below: 0pt, text(size: 8pt, fill: soft-ink)[prints #k(D.shown)])
        }
      })))))
// Three tins: one dot for every pass of the inner loop, one tin for every pass of the outer loop.
#let tins-pic = grid(columns: (auto,) * D.tins, column-gutter: 4.5mm,
  ..range(D.tins).map(t => align(center, {
    block(below: 1.3mm, inset: 1.4mm, radius: 1.8pt, stroke: 0.8pt + ink,
      grid(columns: (1.3mm,) * 15, column-gutter: 0.5mm, row-gutter: 0.5mm,
        ..range(D.tin_holds).map(x => circle(radius: 0.65mm, fill: c.tint, stroke: 0.5pt + c.deep))))
    text(size: 8pt, fill: soft-ink)[tin #(t + 1) prints #k(D.tins_lines.at(t))]
  })))
// A range as a strip of numbers: the values that the loop uses are filled, and the stop has a broken edge.
#let range-strip(a, b, upto: 6) = box(grid(columns: (6.4mm,) * (upto + 1), column-gutter: 0.9mm,
  ..range(upto + 1).map(i => {
    let used = i >= a and i < b
    block(width: 6.4mm, height: 5.4mm, radius: 1.4pt, fill: if used { c.tint } else { none },
      stroke: if i == b { (paint: c.deep, thickness: 0.9pt, dash: "densely-dashed") } else if used { 0.8pt + c.deep } else { 0.5pt + rule-grey },
      align(center + horizon, text(font: "Fira Mono", size: 8.2pt, weight: if used { 700 } else { 400 }, fill: if used or i == b { ink } else { soft-ink }, str(i))))
  })))
// the steps of a loop as a machine runs them
#let steps(..rows) = block(above: 0.55em, below: 0.35em, {
  set par(leading: 0.5em)
  grid(columns: (auto, auto), column-gutter: 3mm, row-gutter: 1.5mm, align: (right + horizon, left + horizon),
    ..rows.pos().enumerate().map(((i, r)) => (text(size: 8.2pt, weight: 700, fill: c.deep, str(i + 1)), text(font: "Fira Mono", size: 8.2pt, r))).flatten())
})

#let pages = flat-pages[
#opener(
  before: (("B2.1.1", [variables]), ("B2.3.2", [selection])),
  story: [The site counts guesses and builds a times-table grid, in lesson B2.3.3.],
  agak: [Two weeks before Chinese New Year, the corridor smells of coconut. Grandma is making love letters: thin wafers, cooked in a mould over charcoal and rolled while they are hot. One ladle of batter makes one wafer. She does not count the ladles first. She goes on while there is batter in the bowl. A program does the same with a loop.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 11.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) A loop starts with #k("for wafer in range(1, 10):") How many wafers does it make?], blank(w: 14mm),
        [(b) The gecko moves one line into the loop. The bowl makes 4 wafers. How many does the program count?], blank(w: 14mm),
        [(c) Every day, half of the love letters in a tin of 60 are eaten. After how many days is one left?], blank(w: 14mm))
    })])

#sec([Like this], [one bowl, by hand], note: [The bowl holds #D.bowl ml. One ladle is #D.ladle ml.])
Before every wafer the program asks one question: is there batter for one more? That is the test in line 3. Each time the answer is true, the body of the loop runs once: lines 4 and 5.
#v(-0.4mm)
#grid(columns: (62mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py_letters, lang: "python", title: "Python", size: 7.6pt, tags: ("3": 1)),
  listing(D.jv_letters, lang: "java", title: "Java", size: 7.6pt, tags: ("3": 1)))
#v(-1.6mm)
#small-note[Lines 1 to #D.same_letters are the same lines in both. The film has one frame for every time the test is asked.]
#film-strip
#v(0.5mm)
The test is asked #D.film.len() times, and the body runs #(D.film.len() - 1) times. After the fourth pass only #D.film.last().batter ml is left. The fifth test is false, so the loop ends and both programs print #k(D.shown).
#tint-note([Your turn])[A bowl of #D.turn_bowl ml. #h(3mm) Tests asked: #blank(w: 9mm) #h(3mm) Passes: #blank(w: 9mm) #h(3mm) The program prints #blank(w: 9mm) #blank(w: 9mm).]

#page-end()
#sec([Like this], [the same stove, with a count], note: [Grandma promised four more wafers.])
When the number of passes is known before the loop starts, a `for` loop counts them. Here `wafer` takes the values 1, 2, 3 and 4. The 5 is where the count stops, and it is never used.
#v(-0.4mm)
#grid(columns: (62mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py_count, lang: "python", title: "Python", size: 7.6pt, tags: ("2": 2)),
  listing(D.jv_count, lang: "java", title: "Java", size: 7.6pt, tags: ("2": 2)))
#v(-1.6mm)
#small-note[Both print #D.count_lines.len() lines: #D.count_lines.slice(0, -1).map(x => k(x)).join(", ") and #k(D.count_lines.last()). Java's header has three parts: where the count starts, the test that lets it go on, and the step. Nothing in this loop looks at the bowl.]

#sec([Like this], [three tins, a loop inside a loop], note: [A tin holds #D.tin_holds.])
For each tin, the inner loop packs #D.tin_holds wafers. Line 4 is inside both loops, so it runs #D.tins × #D.tin_holds times. The print line is inside the outer loop only, so it runs #D.tins times.
#v(-0.4mm)
#grid(columns: (66mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py_tins, lang: "python", title: "Python", size: 7.6pt, tags: ("4": 3)),
  listing(D.jv_tins, lang: "java", title: "Java", size: 7.6pt, tags: ("4": 3)))
#v(-1mm)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  tins-pic,
  small-note[One dot is one pass of line 4. One tin is one pass of the outer loop, and its last line prints. Both programs print the same three lines.])

#sec([Like this], [toast, then look], note: [Golden is a colour of #D.golden or more.])
A wafer goes over the fire first, and then Grandma looks at it. So the test stands at the bottom of the loop, and the body runs once before any test. Each pass adds #D.toast_step to the colour.
#v(-0.4mm)
#grid(columns: (62mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py_toast, lang: "python", title: "Python", size: 7.6pt),
  listing(D.jv_toast, lang: "java", title: "Java", size: 7.6pt))
#v(-1.6mm)
#small-note[Both print #k(D.toast_shown), after #D.toast_steps.len() passes: #D.toast_steps.map(str).join(", "). Python has no loop with its test at the bottom. It loops for ever with #k("while True:") and leaves with #k("break"). Python's test says when to stop. Java's test says when to go on.]

#sec([Die die must know], [three facts and five words], note: [The numbers are the ones beside the listings.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [A `while` asks first.], [Its test is asked before every pass, and once more at the end.]),
    (2, [A `for` counts.], [#k("range(1, 5)") gives 1, 2, 3, 4. The stop is left out.]),
    (3, [Inside means times.], [A loop of #D.tin_holds inside a loop of #D.tins makes #D.tins × #D.tin_holds passes.]),
  ).map(((n, a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))
#block(width: 100%, above: 0.8em, below: 0.4em, {
  set text(size: 9.4pt)
  table(columns: (48mm, 1fr, 1fr), align: left + horizon, inset: (x: 4pt, y: 3.1pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([to say], [Python], [Java]),
    [count from a to b − 1], k("for i in range(a, b):"), k("for (int i = a; i < b; i++) {"),
    [go on while a test is true], k("while test:"), k("while (test) {"),
    [test at the bottom], [#k("while True:") … #k("if done: break")], [#k("do {") … #k("} while (!done);")],
    [every item of a list], k("for item in items:"), k("for (String item : items) {"),
    [leave the loop, or skip a pass], [#k("break") #h(2mm) #k("continue")], [the same, with #k(";")])
})

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Three more bowls. For each one, follow the program of the first worked example from its first test.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((40mm, 1fr, 1fr, 1fr), ([batter at the start], [tests asked], [passes], [it prints]),
      ([#D.bowl ml], ha(D.film.len()), ha(D.film.len() - 1), hand(size: 9.6pt, D.shown),
       ..D.bowls.map(b => ([#b ml], [], [], [])).flatten()), row-h: 6.8mm, first: center)
  })
  #part("a", m: 2)[Fill in the three empty rows.]
  #part("b", m: 1)[For which bowl does the body never run? #blank(w: 14mm) ml. #h(2mm) How many tests are asked for it? #blank(w: 9mm)]
]
#Q(2, parts: true)[
  In line 3 a cousin writes #k("while batter > " + str(D.ladle) + ":") instead. Like that also can?
  #part("a", m: 2)[Bowl of #D.bowls.at(0) ml: the cousin's program prints #blank(w: 9mm) #blank(w: 9mm). #h(3mm) Bowl of #D.bowls.at(1) ml: it prints #blank(w: 9mm) #blank(w: 9mm).]
  #part("b", m: 1)[The two tests differ only when exactly #blank(w: 10mm) ml is left in the bowl. \ Then the cousin's program stops with one #blank(w: 20mm) of batter still in the bowl.]
]
#Q(3, parts: true)[
  The counting program, with its `for` loop, gets a bowl of only #D.count_bowl ml: line 1 is now #k("batter = " + str(D.count_bowl)).
  #part("a", m: 1)[The last line that it prints is #blank(w: 9mm) #blank(w: 12mm).]
  #part("b", m: 1)[Here the `while` program prints #blank(w: 9mm) #blank(w: 9mm). Which loop looked at the bowl? #blank(w: 18mm)]
  #part("c", m: 1)[Tick the loop to choose. \ The number of passes is known before the loop starts: #h(1mm) #tick-box `for` #h(2mm) #tick-box `while` \ The number of passes depends on what happens inside the loop: #h(1mm) #tick-box `for` #h(2mm) #tick-box `while`]
]
#land(2)
#Q(4)[
  Only the header changes, and the body prints the loop variable. The last two headers are Java.
  #block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + horizon, left + horizon),
    range-strip(1, 5),
    small-note[The first header as a strip. `wafer` takes the filled values, one in each pass. The count stops before 5.]))
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((78mm, 1fr, 1fr, 1fr), ([the header], [first value], [last value], [passes]),
      D.headers.map(x => (align(left, k(x.text)),
        ..if "passes" in x { (ha(x.first), ha(x.last), ha(x.passes)) } else { ([], [], []) })).flatten(), row-h: 6.6mm)
  })
]

#page-end()
#Q(5, parts: true)[
  The gecko has two tries at the first worked example, in Python. The bowl holds #D.bowl ml. \
  *Try 1.* It moves line 2, #k("made = 0"), into the loop, as the first line of the body.
  #part("a", m: 1)[Now the program prints #blank(w: 9mm) #blank(w: 9mm).]
  #part("b", m: 1)[At the start of every pass, `made` is set to #blank(w: 9mm). So a start value belongs #blank(w: 20mm) the loop.]
  #v(0.6mm)
  *Try 2.* It puts line 2 back and changes one sign: line 4 is now #k("batter = batter + " + str(D.ladle)).
  #part("c", m: 2)[After three passes, `batter` is #blank(w: 12mm). Explain why this loop never ends. #ln(1)]
  #small-note[Java differs twice. Try 1 does not compile: a name declared inside the braces of a loop is unknown after them. Try 2 does end, after about 107 million passes: an #k("int") that passes its largest value turns negative.]
]
#Q(6, parts: true)[
  Grandma also wants to stop when a tin of #D.tin_holds is full. Zhng the test of line 3.
  #part("a", m: 1)[#k("while batter >= " + str(D.ladle)) #blank(w: 12mm) #k("made") #blank(w: 9mm) #k(str(D.tin_holds) + ":")]
  #part("b", m: 1)[With a bowl of 2000 ml, the new program prints #blank(w: 9mm) #blank(w: 12mm).]
  #part("c", m: 1)[After the loop, which test tells the program that the tin is full? #blank(w: 34mm)]
]
#Q(7, parts: true)[
  Can the body of each loop run no times at all? The last loop is Java.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, grid(columns: (98mm, 1fr), column-gutter: 6mm, align: (left + top, left + horizon),
    {
      set text(size: 9.4pt)
      ruled((1fr, 14mm, 15mm), ([the loop], [can], [cannot]),
        ("while batter >= 20:", "for wafer in range(1, 5):", "for wafer in range(n):", "for name in orders:", "do { ... } while (colour < 100);").map(x => (k(x), tick-box, tick-box)).flatten(), row-h: 5.5mm)
    },
    [#part("a", m: 2)[Tick one box in each row.]
     #part("b", m: 1)[Write a value of `orders` for which its loop runs no times. If there is no such value, write a cross. \ #k("orders =") #blank(w: 22mm)]]))
]
#Q(8, parts: true)[
  Some wafers come back for a second toasting, so `colour` can start above 0. A cousin puts the test at the top: #k("while colour < " + str(D.golden) + ":") with the body #k("colour = colour + " + str(D.toast_step)).
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (34mm, 1fr, 1fr, 1fr, 1fr), rows: (auto, 5.9mm, 5.9mm, 5.9mm), align: center + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..([colour at the start], [bottom: passes], [bottom: it prints], [top: passes], [top: it prints]).map(x => text(size: 8.4pt, weight: 600, x)),
      [0], ha(D.toast_steps.len()), ha(D.toast_shown), ha(D.toast_steps.len()), ha(D.toast_shown),
      [60], [], [], [], [],
      [#D.golden], [], [], [], [])
  })
  #part("a", m: 2)[Fill in the two empty rows.]
  #part("b", m: 1)[The two loops differ only when the test at the top is already #blank(w: 16mm) before the first pass.]
]
#Q(9, parts: true)[
  #grid(columns: (66mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_moulds, lang: "python", title: "Python", size: 7.6pt),
    [Grandma now fills a row of #D.moulds moulds in every round. Lines 1 to #D.same_moulds are the same lines in Java.
     #part("a", m: 2)[This program prints #blank(w: 9mm) #blank(w: 12mm). \ With a bowl of #D.bowl ml, it prints #blank(w: 9mm) #blank(w: 12mm).]
     #part("b", m: 1)[For #D.moulds_bowl ml, the test of line 3 is asked #blank(w: 9mm) times.]])
  #part("c", m: 1)[Two new lines at the top of the inner body mend it: #k("if batter < " + str(D.ladle) + ":") and then #k("break"). \ `break` leaves the #blank(w: 20mm) loop only. Now the bowl of #D.moulds_bowl ml prints #blank(w: 9mm) #blank(w: 9mm).]
]

#page-end()
#land(3)
#Q(10)[
  Write each Python header in Java. `plate` is a list of strings.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (66mm, 1fr), rows: (auto,) + (6.1mm,) * 4, align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([Python], [Java]),
      k(D.headers.at(0).text), hand(size: 9.6pt)[for (int wafer = 1; wafer < 5; wafer++) {],
      k("for tin in range(3):"), [],
      k(D.headers.at(3).text), [],
      k("for item in plate:"), [])
  })
]
#Q(11, parts: true)[
  #grid(columns: (60mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_half, lang: "python", title: "Python", size: 7.6pt),
    [After the New Year, one tin of #D.half_start is left. Every day the family eats half of what is in the tin. When the number is odd, the bigger half is eaten. \
     #small-note[In Java, line 4 is #k("left = left / 2;"). Between two whole numbers that are not negative, Java's #k("/") drops the remainder, as Python's #k("//") does.]])
  #part("a", m: 1)[In the tin after each day: 30, #blank(w: 9mm), #blank(w: 9mm), #blank(w: 9mm), #blank(w: 9mm). #h(2mm) The program prints #blank(w: 9mm) #blank(w: 9mm).]
  #part("b", m: 2)[Gostan. Another tin lasted exactly 3 days: its program printed #k("3 1"). At the start it held at least #blank(w: 9mm) and at most #blank(w: 9mm) love letters.]
]
#Q(12, parts: true)[
  A flower seller strings five jasmine flowers, with a knot between one flower and the next. In the output, #k("o") is a flower and #k("-") is a knot.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, grid(columns: (56mm, 56mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + horizon),
    listing(D.py_garland_a, lang: "python", title: "Program 1", size: 7.6pt),
    listing(D.py_garland_b, lang: "python", title: "Program 2", size: 7.6pt),
    small-note[Tied end to end, a string of flowers becomes a garland: a ring.]))
  #part("a", m: 1)[Program 1 prints #blank(w: 34mm) and program 2 prints #blank(w: 34mm).]
  #part("b", m: 1)[Five flowers in a row have #blank(w: 9mm) knots between them. Tied into a garland, the ring has #blank(w: 9mm).]
  #part("c", m: 1)[The right program for the string: #blank(w: 9mm) #h(3mm) The right program for the garland: #blank(w: 9mm)]
]
#Q(13, parts: true)[
  #grid(columns: (60mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_yusheng.slice(1), lang: "python", title: "Python, without its first line", size: 7.6pt),
    [At a New Year dinner, each ingredient of the yusheng goes on the plate with a good wish. One guest does not eat fish, so the fish stays off the plate. The first line of the program is the list `plate`: #D.plate.slice(0, -1).join(", ") and #D.plate.last(), in this order.
     #part("a", m: 1)[The program prints #blank(w: 9mm).]])
  #part("b", m: 1)[The gecko changes `continue` to `break`. Now it prints #blank(w: 9mm). Which ingredients are lost with the fish? #ln(1)]
  #part("c", m: 1)[`continue` skips the rest of this #blank(w: 16mm). #h(2mm) `break` skips the rest of the #blank(w: 16mm).]
]

#page-end()
#land(4)
#Q(14, parts: true)[
  Grandma writes down how many good love letters came off the stove each evening. On the second evening it rained, and the charcoal would not light. A tin holds #D.tin_holds.
  #v(0.4mm)
  #grid(columns: (66mm, 1fr), column-gutter: 5mm, align: (left + top, left + bottom),
    listing(D.py_evenings, lang: "python", size: 7.6pt),
    part("a", m: 1)[State the output of this program. #blank(w: 14mm)])
  #part("b", m: 4)[After this program, `total` still holds that number. Construct code that uses a loop to output the number of full tins, and the number of love letters left over. Do not use division. #v(0.6mm) #code-paper(rows: 7)]
  #part("c", m: 2)[A helper's loop for part (b) starts with #k("while total > 0:"), and the rest of the code is right. State its output, and explain the fault. #ln(2)]
  #part("d", m: 2)[Outline how the first program could also count the evenings on which nothing was made. #ln(2)]
  #part("e", m: 1)[Explain why a `for` loop suits the first program, and a `while` loop suits part (b). #ln(2)]
]

#sec([Jio a friend], [set your own question])
Think of something you do again and again on the way to school: steps to climb, stops to pass, floors to go down. Write a loop for it with a start value, a test and a step. Your friend says how many passes it makes, and what it prints.
#jio-box(q-lines: 3, a-lines: 2)

#page-end()
#sec([Knock next door], [other points of view], note: [The same loop looks different from each flat. Knock on at least two doors.])
#K(1)[
  A processor has no `while`. It has a compare and a jump. This is the loop of the first worked example, as the machine runs it. Step 4 has lost its number.
  #steps("if batter < 20, jump to step 5", "batter = batter - 20", "made = made + 1", "jump to step ?", "print made and batter")
][Step 4 jumps to step #blank(w: 9mm). For #D.bowl ml, step 1 runs #blank(w: 9mm) times and step 4 runs #blank(w: 9mm) times.]
#K(2)[
  Every counting loop is built from three parts: a start, a test and a step. Java's `for` holds all three in its header: #k("for (int wafer = 1; wafer < 5; wafer++)"). A `while` needs a line for each.
][Build the same count as a `while` in Python. \ start: #blank(w: 30mm) #h(3mm) test: #k("while") #blank(w: 26mm)#k(":") \ step, as the last line of the body: #blank(w: 44mm)]
#K(5)[
  A wafer needs 2 minutes over the fire. With one mould, a tin of #D.tin_holds takes 120 minutes. A row of four moulds cooks four wafers in the same 2 minutes.
][With four moulds, a tin takes #blank(w: 12mm) minutes. \ A program has one mould only: its passes come one after another. Three tins, #D.tin_holds wafers in a tin, 2 folds for each wafer: the line inside all three loops runs #blank(w: 14mm) times.]
#K(7)[
  In 1843 Ada Lovelace wrote about a machine that was never finished. She called a group of operations that is repeated a “cycle”, and a cycle inside a cycle a “cycle of cycles”. A hundred years later, the Harvard Mark I read its program from a punched paper tape. To repeat a part, the end of the tape was joined to its beginning: a real loop.
][Which of the four worked examples is a cycle of cycles? #blank(w: 40mm) \ A ring of tape goes round for ever. Which part of a `while` loop does it lack? #blank(w: 30mm)]
#K(10)[
  #grid(columns: (1fr, 58mm), column-gutter: 5mm, align: (left + top, left + top),
    [A question asks for the total of `evenings`, for four marks. *A* The total starts at 0 before the loop. *B* The loop visits every item. *C* Each item is added to the total inside the loop. *D* The total is output after the loop. One candidate writes the code on the right.],
    listing(D.py_candidate, lang: "python", size: 7.6pt))
][The answer earns the marks #blank(w: 26mm), and it outputs #blank(w: 12mm).]

#v(1fr)
#sec([Relak one corner], [the loop on a poster])
#grid(columns: (78mm, 1fr), column-gutter: 8mm, align: (left + horizon, left + horizon),
  notice([Corridor notice], turn: -1deg)[Charcoal stove in use outside \#03-03 this Saturday, from 9 a.m. While batter lasts. Broken ones are free for helpers.],
  {
    set text(size: 9.3pt)
    set par(leading: 0.56em)
    [“While stocks last” is the loop on many shop posters. The test comes first, and nobody knows the number of passes. \ What is the test of that loop, and what is its body?]
  })

#page-end()
#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([A `while` loop stops at the moment its test becomes false.], [#k("range(1, 10)") counts from 1 to 10.], [The body of a loop always runs at least once.], [A loop of 4 inside a loop of 3 runs its body 7 times.])

#sec([Letterbox], [mail from other flats], note: [The same idea turns up all over the estate.])
#M("A1.3.4")[The doorbell of that flat asks its button ten times a second, for ever. In one minute its loop makes #blank(w: 14mm) passes. Is a loop that never ends always a bug? #blank(w: 14mm)]
#M("B2.1.2")[A loop can visit the letters of a string. #k("for ch in \"wafer\":") makes #blank(w: 9mm) passes, and in the last pass `ch` is #blank(w: 12mm).]
#M("B2.2.4")[A loop starts with #k("while len(queue) > 0:") and each pass serves one team from the front. With 6 teams in the queue, the body runs #blank(w: 9mm) times and the test is asked #blank(w: 9mm) times.]
#M("B2.3.2")[The chain of five tests in \#03-02 gives one boy his grade. A loop runs the chain for each of 30 boys. At most #blank(w: 12mm) tests are asked in all.]

#sec([Double confirm], [check before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    set list(marker: tick-box, body-indent: 6pt, spacing: 0.75em)
    [- I marked the stairs with the answers on the site, code #text(font: "Fira Mono", size: 8.6pt, weight: 700, F.code).
     - I played one loop with a friend: one of us was the test.
     - My three guesses were off by #blank(w: 8mm), #blank(w: 8mm) and #blank(w: 8mm).]
    v(1.6mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 18mm, h: 15mm), chop(F.code, r: 11.6mm),
      text(size: 9pt)[*Colour your window*, here and on the block at the front. Then get the chop. \ Date #blank(w: 24mm)])
  },
  {
    can-table()
    v(-1mm)
    text(size: 9pt)[When all four ticks are in the last column, the flat is yours.]
  })

#sec([Lobang], [exam tips])
- In a trace table, give the test a column of its own. Write the last test too, the one that is false.
- For “how many times”, write the first value and the last value of the loop variable, and then count.
- To construct a total or a counter: start it before the loop, change it inside, output it after.

#v(1fr)
#next-door[The estate office comes next: one notice, written once, for every block. Before you go, find a line of this flat that was printed more than once.]
]

#let key = keyplan(
  doors-note: [Doors 3 and 8 open at \#03-01, and 4, 6 and 9 at \#03-02: all ten on this level.],
  side: {
    kp([Time], [three lessons and one homework])[
      + Lesson: Agak-agak, the four worked pairs, Landing 1.
      + Lesson: Landing 2 in pairs. Homework: Landing 3.
      + Lesson: two doors, then Landing 4 in 20 minutes.
    ]
    kp([Play it out], [before the listings])[One pupil is the test and holds a card: “20 ml or more?” A bowl holds nine paper slips of 10 ml. A second pupil asks the test, then takes two slips and lays down a paper wafer. The class counts the questions and the wafers.]
    kp([Two speeds], [same flat])[*More time:* play the bowl with five slips, then with one. \ *Flying:* the lines #D.puzzle.py.map(x => k(x.trim())).join([ #h(1mm) ]) print #k(D.puzzle.python_prints) in Python. Written line for line in Java, they print #k(D.puzzle.java_prints). Find out why.]
    kp([Sources], [for the facts])[#text(size: 8.6pt, F.map.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ]))]
  })
