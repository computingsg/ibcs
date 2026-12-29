// Flat #04-01 in Blk B2: Big O (syllabus B2.4.1).
// The potluck list, the counts and the listings come from ../gen/b2-0401.json, which
// ../../code/make_b2_0401_data.py writes by running the printed code. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.4.1", compact: true)
#let D = json("../gen/b2-0401.json")
#let T = D.table
#let c = F.colour
#let n2 = [n#super[2]]
#let two-n = [2#super[n]]
// a whole number with commas between the thousands
#let num(n) = {
  let out = ""
  for (i, ch) in str(n).clusters().rev().enumerate() {
    if i > 0 and calc.rem(i, 3) == 0 { out = "," + out }
    out = ch + out
  }
  out
}
// squares for steps: one square for each step, filled where on(i, j) is true
#let squares(rows, cols, on, u: 2.3mm, dark: (i, j) => false) = box(width: cols * u, height: rows * u, {
  for i in range(rows) { for j in range(cols) {
    place(top + left, dx: j * u, dy: i * u, rect(width: u, height: u, stroke: 0.35pt + rule-grey))
  } }
  for i in range(rows) { for j in range(cols) {
    if on(i, j) { place(top + left, dx: j * u, dy: i * u, rect(width: u, height: u, fill: if dark(i, j) { c.deep } else { c.main }, stroke: 0.5pt + c.deep)) }
  } }
})
// an empty grid to shade: row i, column j
#let shade-grid(n, title, u: 5.2mm) = block(breakable: false, {
  block(below: 0.45em, text(size: 8.4pt, weight: 600, title))
  grid(columns: (4.2mm,) + (u,) * n, rows: (4.2mm,) + (u,) * n, align: center + horizon,
    text(size: 6.4pt, fill: soft-ink)[i#h(1pt)\\#h(1pt)j], ..range(n).map(j => mono(str(j), size: 7pt, fill: soft-ink)),
    ..range(n).map(i => (mono(str(i), size: 7pt, fill: soft-ink), ..range(n).map(j => rect(width: u, height: u, stroke: 0.6pt + ink)))).flatten())
})
// a small graph of steps against n; f maps 0..1 to 0..1
#let plot(label, f, w: 27mm, h: 17mm) = box(width: w + 5mm, height: h + 9mm, {
  place(top + left, dx: 4.5mm, dy: 1mm, line(start: (0mm, 0mm), end: (0mm, h), stroke: 0.7pt + ink))
  place(top + left, dx: 4.5mm, dy: 1mm + h, line(length: w, stroke: 0.7pt + ink))
  let pts = range(0, 41).map(k => (4.5mm + k / 40 * w, 1mm + h - f(k / 40) * h))
  place(top + left, curve(stroke: 1.4pt + c.deep, curve.move(pts.first()), ..pts.slice(1).map(p => curve.line(p))))
  place(top + left, dx: 0mm, dy: 1mm + h / 2 - 5mm, rotate(-90deg, reflow: true, text(size: 6.6pt, fill: soft-ink)[steps]))
  place(top + left, dx: 4.5mm + w - 2mm, dy: h + 2mm, text(size: 6.6pt, fill: soft-ink)[n])
  place(bottom + left, dx: 4.5mm, cond(label, weight: 700, size: 7.6pt, track: 0.06em))
})
// the list on the notice board
#let sheet = notice([Potluck, Saturday 6 pm], turn: -0.8deg, {
  text(size: 8.2pt, fill: soft-ink)[One dish for each household.]
  v(-0.6mm)
  grid(columns: (4.6mm, 1fr), row-gutter: 1.35mm, align: (left + bottom, left + bottom),
    ..D.sheet.enumerate().map(((i, d)) => (mono(str(i), size: 7.2pt, fill: soft-ink), hand(d, size: 9.4pt))).flatten())
})

#let pages = flat-pages[
#opener(
  before: (("B2.2.2", [lists and arrays]), ("B2.3.3", [loops])),
  story: [The growth race is a game on the site, in lesson B2.4.1.],
  agak: grid(columns: (1fr, 45mm), column-gutter: 5mm, align: (left + top, left + top),
    [Eight households have signed up for the potluck. The list hangs on the notice board at the lift lobby, and it shows a lot of fried bee hoon.

     To be sure that no two households bring the same dish, you compare the dishes two at a time: dish 0 with dish 1, dish 0 with dish 2, and so on.

     (a) How many pairs can 8 dishes make? \ (b) Next year 80 households sign up. That is 10 times as many dishes. About how many times as many pairs?],
    { v(1.5mm); sheet }),
  side: {
    v(3.5mm)
    block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 7pt), {
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      v(-4pt)
      set text(size: 9.4pt)
      grid(columns: (auto, 1fr, auto), row-gutter: 0.6mm, column-gutter: 2mm, align: (left + bottom, left + bottom, right + bottom),
        [(a)], [pairs], blank(w: 13mm),
        [(b)], [times as many], blank(w: 13mm))
      v(-1pt)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 4.]
    })
  })

#sec([Like this], [three jobs for one list], note: [n is the number of dishes. On the notice board, n = 8.])
Count the *steps* of each job. For job A, a step is one read. For jobs B and C, a step is one comparison. Then let the list grow.
#v(0.3mm)
#block(width: 100%, breakable: false, table(
  columns: (8mm, 1fr, 23mm, 11mm, 11mm, 11mm, 30mm, 14mm), align: (center + horizon, left + horizon, center + horizon, center + horizon, center + horizon, center + horizon, left + horizon, center + horizon), inset: (x: 4pt, y: 3.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead([job], [what it does], [steps for 8 dishes], [n = 8], [16], [32], [when n doubles, the steps], [Big O]),
  [*A*], [Read the dish at the top of the list: `dishes[0]`.], squares(1, 8, (i, j) => j == 0),
    hand(str(T.at(0).first)), hand(str(T.at(1).first)), hand(str(T.at(2).first)), hand(size: 9.4pt)[stay the same], [*O(1)*],
  [*B*], [Count the fried bee hoon: `count_dish` compares each dish with one name.], squares(1, 8, (i, j) => true),
    hand(str(T.at(0).count)), hand(str(T.at(1).count)), hand(str(T.at(2).count)), hand(size: 9.4pt)[double], [*O(n)*],
  [*C*], [Is any dish there twice? `has_repeat` compares dish `i` with every dish `j` after it.], pad(y: 0.6mm, squares(8, 8, (i, j) => j > i)),
    hand(str(T.at(0).repeat)), hand(str(T.at(1).repeat)), hand(str(T.at(2).repeat)), hand(size: 9.4pt)[grow about 4 times], [*O(#n2)*]))
#v(-0.6mm)
#grid(columns: (1fr, auto), column-gutter: 7mm, align: (left + top, left + top),
  [Job C is counted for its *worst case*: no dish is repeated, so every pair is compared before the answer can be `False`. For 8 dishes that is 7 + 6 + 5 + 4 + 3 + 2 + 1 = #T.at(0).repeat comparisons, and for n dishes it is n(n − 1) ÷ 2. On the real list, job C is lucky. It stops after #D.worked.repeat_sheet comparisons, at the second fried bee hoon.

   *Why about 4 times?* The picture shows job C for 16 dishes: #T.at(1).repeat squares. The dark corner is the #T.at(0).repeat squares for 8 dishes. A picture twice as wide and twice as tall has about 4 times the squares.],
  {
    v(0.8mm)
    squares(16, 16, (i, j) => j > i, u: 1.72mm, dark: (i, j) => j < 8)
    v(-2.2mm)
    text(size: 7.6pt, fill: soft-ink)[job C for 16 dishes]
  })

#sec([Your turn], [the same three jobs, a longer list])
Now 64 households sign up. Count the steps. #h(1fr) Job A: #blank(w: 11mm) #h(1fr) Job B: #blank(w: 11mm) #h(1fr) Job C, worst case: #blank(w: 15mm) \
From 32 dishes to 64, job C grows about #blank(w: 10mm) times.

#page-end()
#sec([Like this], [jobs B and C in code], note: [The line numbers are for the questions.])
#grid(columns: (76.4mm, 1fr), column-gutter: 3mm, row-gutter: 2.6mm, align: (left + top, left + top),
  listing(D.py_count, lang: "python", title: "Job B in Python", size: 7.6pt, tags: ("3": 1, "4": 3)),
  grid.cell(rowspan: 3, {
    listing(D.jv_count, lang: "java", title: "Job B in Java", size: 7.6pt, tags: ("3": 1, "4": 3))
    v(2.6mm, weak: true)
    listing(D.jv_repeat, lang: "java", title: "Job C in Java", size: 7.6pt, tags: ("3": 1, "4": 2, "5": 3))
  }),
  listing(D.py_repeat, lang: "python", title: "Job C in Python", size: 7.6pt, tags: ("3": 1, "4": 2, "5": 3)),
  block(width: 100%, inset: (x: 2pt, top: 3pt), {
    set text(size: 9.4pt)
    set par(leading: 0.6em)
    [#goal(1) a loop over the whole list \ #goal(2) a loop inside that loop \ #goal(3) the comparison that we count]
  }))

#sec([Die die must know], [three facts and one test])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Count the worst case.], [Big O describes the most steps that n items can ever need.]),
    ([Keep what grows fastest.], [½#n2 − ½n is O(#n2), and 7n + 12 is O(n). Drop the rest.]),
    ([Growth, not seconds.], [Big O says how the work grows with n, not how long one run takes.]),
  ).map(((a, b)) => block(width: 100%, height: 15.2mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.6pt); #set par(leading: 0.55em); *#a* #b]))
#v(0.6mm)
#{
  set text(size: 9pt)
  set par(leading: 0.48em)
  table(columns: (31mm, 1fr, 1fr, 1fr, 1fr, 1fr, 1fr), align: (left + horizon,) + (center + horizon,) * 6, inset: (x: 3pt, y: 2.8pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    table.cell(fill: pale, cond([THE DOUBLING TEST], weight: 700, size: 7.6pt, track: 0.05em)),
    ..([O(1)], [O(log n)], [O(n)], [O(n log n)], [O(#n2)], [O(#two-n)]).map(x => table.cell(fill: pale, text(weight: 700, size: 9.4pt, x))),
    [its name], [constant], [logarithmic], [linear], [log-linear], [quadratic], [exponential],
    [when n doubles, the steps], [stay the same], [go up by a fixed amount], [double], [a little more than double], [grow 4 times], [are squared],
    [seen in], [job A], [question 1, loop 2], [job B], [question 9], [job C], [question 10])
}

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  Two loops, one symbol apart. Count how many times each loop turns.
  #v(0.4mm)
  #grid(columns: (37mm, 37mm, 1fr), column-gutter: 3.5mm, align: (left + top, left + top, left + top),
    listing(("i = 1", "while i < n:", "    i = i + 1"), lang: "python", title: "Loop 1", size: 7.6pt),
    listing(("i = 1", "while i < n:", "    i = i * 2"), lang: "python", title: "Loop 2", size: 7.6pt),
    table(columns: (1fr, 11.5mm, 11.5mm, 11.5mm, 17mm), rows: (auto, 6.5mm, 6.5mm), align: (left + horizon,) + (center + horizon,) * 4, inset: (x: 4pt, y: 3pt),
      ..thead([turns when n is], ..D.loops.map(x => num(x.n))),
      text(size: 9.4pt)[loop 1], hand(str(D.loops.at(0).add)), [], [], [],
      text(size: 9.4pt)[loop 2], hand(str(D.loops.at(0).double)), [], [], []))
  #v(0.6mm)
  Loop 1 is O(#blank(w: 15mm)) and loop 2 is O(#blank(w: 15mm)). #h(1fr) #text(size: 8.6pt, fill: soft-ink)[Java differs in the same place: `i = i + 1;` and `i = i * 2;`]
]

#Q(2)[
  A classmate says: "`has_repeat` always makes n(n − 1) ÷ 2 comparisons." Sabo the claim. Write a list of 6 dishes for which it makes only 1 comparison. Then say what a list of 6 dishes must be like to need all 15.
  #ln(2)
]

#page-end()
#Q(3, parts: true)[
  An earlier `has_repeat` began its inner loop at 0 (`range(n)` in Python, `int j = 0` in Java). When `i` and `j` were the same dish, that turn did nothing. The one on the last page begins at `i + 1`. Take 5 dishes with no repeat. For each version, shade one square for every turn of the inner loop, in row `i` and column `j`. Shade the turns that do nothing too.
  #v(0.5mm)
  #grid(columns: (auto, auto, 1fr), column-gutter: 6mm, align: (left + top, left + top, left + top),
    shade-grid(5, [before: from 0]),
    shade-grid(5, [now: from `i + 1`]),
    {
      v(2.5mm)
      part("a", m: 1)[Turns for 5 dishes: #blank(w: 11mm) before, #blank(w: 11mm) now.]
      part("b", m: 1)[For 100 dishes the turns are #num(D.grid.at("100").at(0)) and #num(D.grid.at("100").at(1)). \ For 200 dishes: #blank(w: 17mm) and #blank(w: 17mm).]
      part("c", m: 1)[The loop now does about half the work. Is its Big O better? Give your reason. #ln(1)]
    })
]

#land(2)
Questions 4 to 8 count the worst case.
#Q(4)[
  You check a potluck list by hand, the way `has_repeat` does, at one pair of dishes a second. Guess the empty boxes first. Then work them out with n(n − 1) ÷ 2.
  #block(width: 138mm, above: 0.7em, below: 0.7em, table(columns: (38mm, 1fr, 1fr, 1fr), rows: (auto, 6.6mm, 6.6mm), align: (left + horizon,) + (center + horizon,) * 3,
    ..thead([dishes on the list], [10], [100], [1,000]),
    [comparisons], hand(str(D.growth.at(0))), [], [],
    [time by hand], hand(size: 9.6pt)[#D.growth.at(0) seconds], [#h(1fr) minutes #h(2mm)], [#h(1fr) days #h(2mm)]))
  Each time the list grows 10 times, the work grows about #blank(w: 14mm) times. #h(2mm) Now check your guesses.
]
#grid(columns: (1fr, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  Q(5)[
    To count two dishes, a classmate runs `count_dish` twice, one loop after the other: first for fried bee hoon, then for chicken curry. "Two loops, so it is O(#n2)."
    #v(0.8mm)
    Comparisons for n dishes: #blank(w: 13mm) \ Its Big O: O(#blank(w: 11mm))
    #v(0.2mm)
    Can or not? Give your reason. #ln(1)
  ],
  Q(6)[
    A volunteer knocks on every door of a block with n floors. Every floor has 12 flats. "A loop inside a loop, so it is O(#n2)."
    #v(-0.4mm)
    #listing(("for floor in range(n):", "    for flat in range(12):", "        knock(floor, flat)"), lang: "python", size: 7.6pt)
    #v(0.2mm)
    For n floors: #blank(w: 12mm) knocks. #h(1fr) O(#blank(w: 11mm))
    #v(0.2mm)
    Can or not? Give your reason. #ln(1)
  ])
#Q(7)[
  Gostan means reverse. Four programs ran on lists of three sizes, and their steps were counted. Work back to each Big O. Program W is done for you.
  #block(width: 150mm, above: 0.7em, below: 0.3em, breakable: false, table(columns: (19mm, 19mm, 19mm, 19mm, 1fr, 24mm), rows: (auto,) + (6.4mm,) * 4, align: (center + horizon,) * 4 + (left + horizon, center + horizon),
    ..thead([program], ..D.mystery.map(x => [n = #x.n]), [when n doubles, the steps], [Big O]),
    ..(("W", "w"), ("X", "x"), ("Y", "y"), ("Z", "z")).map(((name, k)) => (
      [*#name*], ..D.mystery.map(x => num(x.at(k))),
      if k == "w" { hand(size: 9.6pt)[stay the same] } else { [] }, if k == "w" { hand(size: 9.6pt)[O(1)] } else { [] })).flatten()))
]
#tint-note([Lift joke])[The lift up n floors is O(n). So are the stairs. Big O cannot tell you which one makes you sweat.]

#page-end()
#Q(8)[
  Each graph shows steps against n. Translate: under each graph, write its Big O and one job from this flat that grows like it. Graph 1 is done for you.
  #v(0.6mm)
  #grid(columns: (1fr, 1fr, 1fr, 1fr), row-gutter: 1.2mm, align: center,
    plot([GRAPH 1], x => 0.92 * x),
    plot([GRAPH 2], x => 0.8 * calc.ln(1 + 40 * x) / calc.ln(41)),
    plot([GRAPH 3], x => 0.92 * x * x),
    plot([GRAPH 4], x => 0.34),
    [O(#fill-in(12mm)[n])], [O(#blank(w: 12mm))], [O(#blank(w: 12mm))], [O(#blank(w: 12mm))],
    fill-in(34mm)[job B], blank(w: 34mm), blank(w: 34mm), blank(w: 34mm))
]

#land(3)
#Q(9, parts: true)[
  Here is another way to find a repeat. Sort the dishes by name first. Two dishes that are the same now stand side by side, so one walk along the list finds them. The built-in sorts of Python and Java need about n × log#sub[2] n comparisons, and log#sub[2] 1,024 = 10.
  #part("a", m: 1)[1,024 dishes: about #blank(w: 14mm) comparisons to sort, #blank(w: 12mm) more for the walk, #blank(w: 14mm) in all.]
  #part("b", m: 1)[`has_repeat` in the worst case: #blank(w: 18mm) comparisons. That is about #blank(w: 10mm) times as many.]
  #part("c", m: 1)[For the 8 dishes on the notice board the two counts are 31 and 28. Like that also can: which way would you use for the notice board, and which for a town? Why? #ln(2)]
]
#Q(10, parts: true)[
  A chain message says: "Forward this to 2 people for good luck." Suppose everyone obeys and nobody gets it twice. Round 1 reaches 2 new people, round 2 reaches 4, round 3 reaches 8.
  #part("a", m: 1)[Round 10 reaches #blank(w: 16mm) new people. Round 20 reaches #blank(w: 22mm).]
  #part("b", m: 1)[Singapore had about 6.21 million people in June 2026. Round #blank(w: 10mm) is the first that needs more new people than that. Why does this growth beat #n2 in the end? #ln(1)]
]
#sec([Jio a friend], [set your own question], note: [Work out the answer first. Then swap books and mark each other's answers.])
Turn one dial of question 6: change the 12, or let the number of flats on a floor depend on n.
#jio-box()

#page-end()
#land(4)
#Q(11, parts: true)[
  In a census, every household must be counted once. Each form that comes back carries the number of its household, and the numbers go into a list, `forms`, in the order they arrive. Was any household counted twice? *Method A* is `has_repeat` from this flat, run on `forms`. *Method B* is below. It makes a second list, `seen`, with one place for every household number.
  #v(0.3mm)
  #pad(right: -9mm, grid(columns: (65mm, 1fr), column-gutter: 4mm,
    listing(D.py_counted, lang: "python", title: "Method B in Python", size: 7.6pt),
    listing(D.jv_counted, lang: "java", title: "Method B in Java", size: 7.6pt)))
  #part("a", m: 2)[State the Big O of method A for n forms, and justify it from the code. #ln(2)]
  #part("b", m: 1)[From 300 forms to 3,000, the worst case of method A grows about #blank(w: 14mm) times.]
  #part("c", m: 2)[State the Big O of method B for time. State what method B needs that method A does not. #ln(2)]
  #part("d", m: 4)[Evaluate the two methods for a block of 120 households, and for the 1.5 million households of Singapore. #ln(5)]
]

#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(2)[Make `has_repeat` count its own comparisons and print the count. Which lines would you add to the Python or the Java, and before which line numbers?][#ln(2)]
#K(4)[The potluck list goes online. It was tested with the 8 households of one floor, and `has_repeat` answered at once. Now a town of 80,000 households uses it. Suppose a phone makes 10 million comparisons a second. How long does one check take in the worst case, and what does the user see?][#ln(2)]
#K(9)[A classmate times `has_repeat` once, on 1,000 dishes: 0.04 seconds. "So fast. It must be O(1)." Why can one timing never show a Big O? What would you measure instead?][#ln(2)]
#K(10)[Asked to *justify* the Big O of `has_repeat`, a candidate writes: "It is O(#n2) because there are two loops." That earns 1 mark of 2. Zhng the answer so that it earns both.][#ln(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([A loop inside a loop is always O(#n2).], [An O(n) program always runs faster than an O(#n2) program.], [Big O is the number of seconds that a program takes.], gap: 0.6em, after: 0.3em, line-gap: 7mm)

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.2.2")[Job A reads `dishes[0]` in one step. Reading `dishes[5000]` is also one step, however long the list is. Why does the computer not have to walk past the first 5,000 dishes?][#ln(1)]
    M("B2.3.3")[Start with `n = 64`. The loop `while n > 1:` halves n each turn. It turns #blank(w: 9mm) times. From `n = 128` it turns #blank(w: 9mm) times. Its Big O: O(#blank(w: 13mm))]
    M("A1")[The town buys a computer that is twice as fast. In the time that the old one took to check 10,000 dishes with `has_repeat`, can the new one check 20,000? About how many can it check?][#ln(1)]
    M("B4")[A hash table can say "seen it before" in about one step, however long the list is. Method B of question 11 is its simplest form. You will build one in Blk B4.]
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
    v(5mm)
    notice([Relak one corner], turn: 0.8deg, fill: c.tint)[
      A yong tau foo stall has 20 items. Each one is in your bowl or not, so there are #two-n bowls with n = 20: 1,048,576 of them. At one bowl a day, trying them all takes more than 2,800 years.
    ]
  })

#sec([Lobang], [exam tips])
- *State* the Big O, then *justify* it from the code: name the loops, say how many times each one runs, and say whether one is inside the other.
- Say which case you are counting. If the question does not say, count the worst case.
- To *evaluate* two algorithms, give numbers for a small n and for a large n. Then decide.

#v(1fr)
#next-door-line[Bring the doubling test with you.]
]

#let key = keyplan(
  doors-note: [Five more open in \#04-02 and door \#08 in \#04-03. The floor shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, Like this, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 14 minutes.
    ]
    kp([Play it out], [before question 2])[Eight pupils stand in a row, each with a dish card held face down. A checker turns over two cards at a time, in the order that `has_repeat` uses, and the class counts the pairs aloud. Play it once with a repeat near the front and once with none. Then ask for a guess: sixteen pupils, how many pairs?]
    kp([Two speeds], [same flat])[*More time:* stay on Landing 1 with five dishes and the grids of question 3. \ *Flying:* start loop 2 of question 1 at `i = 0` and say what happens. Then find the smallest list for which sorting first beats `has_repeat`: try 8, 16 and 32 dishes.]
    kp([Sources], [for the two figures])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
