// Blk 6 #01-01: why objects? Weighing up OOP. Its plan is blueprint/maps/b3-0101.json, and its listings, the row
// after the worked coin, the afternoon of coins and the report come from code/make_b3_0101_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B3.1.1")
#let D = json("../gen/b3-0101.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
#let ha(x) = hand(size: 9.6pt, str(x))
#let tt(s, size: 6.8pt, weight: 400, fill: ink) = text(font: "Fira Mono", size: size, weight: weight, fill: fill, s)
#let gap(w) = box(width: w, height: 4.6mm, baseline: 18%, stroke: (bottom: 0.7pt + ink))
#let label(body) = cond(body, weight: 700, size: 7.2pt, fill: c.deep, track: 0.07em)
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a labelled line to write on
#let said(what) = block(above: 0.2em, below: 0.2em, grid(columns: (auto, 1fr), column-gutter: 2mm, align: (left + bottom, left + bottom),
  text(size: 9pt, fill: soft-ink, what), box(width: 100%, height: 6.4mm, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))))

// ---------- the pictures ----------
// Lists that are joined by the index, as a small table. `mark` tints one index. With `fill-in`, the cells are empty.
#let lists-pic(rows, n, mark: none, fill-in: false, col: 13mm, row-h: 4.6mm) = {
  table(columns: (13mm,) + (col,) * n, rows: row-h, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 2.6pt, y: 1.2pt),
    stroke: 0.5pt + rule-grey, fill: (x, y) => if mark != none and x == mark + 1 { c.tint } else if y == 0 or x == 0 { pale } else { none },
    cond([index], weight: 700, size: 7pt, track: 0.03em), ..range(n).map(i => tt(str(i), size: 7pt, weight: 700)),
    ..rows.map(((name, values)) => (tt(name), ..values.map(x => if fill-in { [] } else { tt(if type(x) == str { "\"" + x + "\"" } else { str(x) }, size: 6.4pt) }))).flatten())
}
// A card: what an object remembers, and what it can do. With `plan`, the card is the class: it has a broken edge,
// the two labels, and the names of the attributes on one line. A value of `none` is a gap to write in, and then the
// two labels stand in a column on the left.
#let card(title, rows, does, w: 23.5mm, plan: false, lab: none) = {
  let tag(body) = cond(body, weight: 700, size: 6.2pt, fill: c.deep, track: 0.06em)
  let value(b) = if b == none { box(width: 100%, height: 4.4mm, stroke: (bottom: 0.7pt + ink)) } else { tt(if type(b) == str { "\"" + b + "\"" } else { str(b) }) }
  let held = if plan { tt(rows.map(r => r.at(0)).join(", "), size: 6.6pt) } else {
    grid(columns: (auto, 1fr), column-gutter: 1.6mm, row-gutter: if lab == none { 1.3mm } else { 0.8mm }, align: (left + bottom, left + bottom),
      ..rows.map(r => (tt(r.at(0)), value(r.at(1)))).flatten())
  }
  block(width: w, breakable: false, radius: 2.4pt, clip: true, stroke: if plan { (paint: ink, thickness: 0.7pt, dash: (2.2pt, 1.6pt)) } else { 0.7pt + ink }, {
    block(width: 100%, fill: if plan { none } else { c.tint }, inset: (x: 3.6pt, y: 2.2pt), below: 0pt, stroke: (bottom: 0.5pt + ink), title)
    block(width: 100%, inset: (x: 3.6pt, top: 2.3pt, bottom: 2.4pt), above: 0pt, below: 0pt, stroke: (bottom: 0.5pt + rule-grey),
      if plan { tag([REMEMBERS: ATTRIBUTES]); v(1.3mm, weak: true); held } else if lab == none { held } else { grid(columns: (lab, 1fr), align: (left + top, left + top), tag([REMEMBERS]), held) })
    block(width: 100%, inset: (x: 3.6pt, top: 2.3pt, bottom: 2.4pt), above: 0pt,
      if plan { tag([CAN DO: METHODS]); v(1.3mm, weak: true); does } else if lab == none { does } else { grid(columns: (lab, 1fr), align: (left + bottom, left + bottom), tag([CAN DO]), does) })
  })
}
#let row = D.row
#let does-it = text(size: 7.8pt)[take a coin]
#let machine(i) = card(tt(row.names.at(i), size: 7.2pt, weight: 700), (("name", row.names.at(i)), ("box", row.boxes.at(i)), ("coins", row.coins.at(i))), does-it)
#let arrow(w: 5mm) = box(width: w, height: 2.2mm, {
  place(left + horizon, line(length: w - 1.5mm, stroke: 0.9pt + c.deep))
  place(right + horizon, polygon(fill: c.deep, stroke: none, (0mm, 0mm), (1.9mm, 1.1mm), (0mm, 2.2mm)))
})

#let pages = flat-pages[
#opener(
  before: (("B2.2.2", [lists]), ("B2.3.4", [functions])),
  story: [The site makes fifty pets from one blueprint and holds a debate, in lesson B3.1.1.],
  agak: [Outside the mama shop, the small provision shop at the foot of a block of flats, stand three coin machines: a rocket ride, a claw machine and a massage chair. The owner's program keeps them in three lists. A helper says that one class would do the job better. Weigh the two.
  #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
    set text(size: 9.4pt)
    cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em); h(3mm); text(size: 8.2pt, fill: soft-ink)[Come back after question 5.]
    v(-1.6mm)
    grid(columns: (1fr, auto), row-gutter: 0.7mm, align: (left + bottom, right + bottom),
      [(a) Is the program with a class the shorter one?], blank(w: 18mm),
      [(b) One list is sorted. Is the report still right?], blank(w: 18mm),
      [(c) Something new joins. Which design changes less?], blank(w: 18mm))
  })])

#sec([Like this], [one coin, two programs], note: [#k("boxes"): the coins that each coin box can hold. #k("coins"): the coins in it now.])
#grid(columns: (72mm, 1fr), column-gutter: 4mm, row-gutter: 1.8mm, align: (left + top, left + top),
  listing(D.py_a, lang: "python", title: "Program A, Python: three lists", size: 7.2pt, tags: ("1": 3)),
  listing(D.jv_a, lang: "java", title: "Program A, Java. Line " + str(D.jv_a.len()) + " stands inside main", size: 7.2pt, tags: ("1": 3)),
  listing(D.py_b, lang: "python", title: "Program B, Python. Its class: " + str(D.class_lines.py) + " more lines", size: 7.2pt, tags: ("1": 2, "4": 1)),
  listing(D.jv_b, lang: "java", title: "Program B, Java, inside main. Its class: " + str(D.class_lines.jv) + " more lines", size: 7.2pt, tags: ("1": 2, "4": 1)))
#block(above: 0.5em, below: 0.55em, small-note[The last line of each program gives the rocket one coin. Program A tells a function the index. Program B tells the object itself.])
#block(width: 100%, stroke: 0.7pt + rule-grey, radius: 3pt, inset: (x: 6pt, top: 4.5pt, bottom: 4.5pt), above: 0pt, below: 0.5em, breakable: false,
  grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    {
      label([PROGRAM A, AFTER THE COIN])
      v(1.5mm, weak: true)
      lists-pic((("names", row.names), ("boxes", row.boxes), ("coins", row.coins)), 3, mark: 0)
      v(1.5mm, weak: true)
      text(size: 8.2pt, fill: soft-ink)[The rocket is index 0, three times.]
    },
    {
      label([PROGRAM B, AFTER THE COIN]); h(3mm); text(size: 8.2pt, fill: soft-ink)[Its class is not printed: \#01-04 teaches how to write one.]
      v(1.5mm, weak: true)
      grid(columns: (30mm, auto, 1fr, 1fr, 1fr), column-gutter: (1.4mm, 1.4mm, 1.8mm, 1.8mm), align: (left + top, center + horizon, left + top, left + top, left + top),
        card(tt("CoinMachine", size: 7.2pt, weight: 700), (("name",), ("box",), ("coins",)), does-it, w: 30mm, plan: true), arrow(), machine(0), machine(1), machine(2))
    }))
#tint-note([Your turn])[The rocket's coins: #k("coins[0]") in A, #k("rocket.coins") in B. #h(1.5mm) The claw's box: #gap(19mm) in A, #gap(19mm) in B.]

#sec([Die die must know], [three facts], note: [The numbers are the ones beside the listings.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [An object remembers, and an object can do.], [That is its state and its behaviour.]),
    (2, [One class, many objects.], [The class is written once. Each object keeps its own values.]),
    (3, [Three lists, one index.], [The rocket is index 0 in each list. Nothing else joins them.]),
  ).map(((n, a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #part("a", m: 1)[A new helper reads #k("insert_coin(2)") in Program A, or #k("insertCoin(2);") in Java. To know which machine that is, the helper must look in the list #gap(18mm).]
  #part("b", m: 1)[Line 4 of Program B names no index. How does the method know whose coins to change? #ln(1)]
  #part("c", m: 2)[Count the lines in your language, without the blank ones. #h(1mm) Program A: #gap(9mm) \ Program B with its class: #gap(9mm) #h(3mm) So the class makes the whole program #gap(22mm).]
]
#Q(2, parts: true)[
  The afternoon brings three more coins. Each row is one coin for both programs, then the coins in each box. The last row is done. #h(2mm) #text(size: 8.6pt, fill: soft-ink)[Java writes #k("insertCoin") and ends the line with #k(";").]
  #part("a", m: 3)[Fill in the two gaps under the programs, and the two rows of numbers.
  #block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
    set text(size: 9.4pt)
    let code(s) = if s == none { [] } else { text(size: 7.6pt / 0.848, raw(s, lang: "python")) }
    let shown = D.afternoon.printed
    table(columns: (10mm, 1fr, 1fr, 17mm, 17mm, 17mm), rows: (auto,) + (5.8mm,) * (shown.len() + 1), align: (x, y) => (if x == 1 or x == 2 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x == 3 { 0.6pt + rule-grey } else { none }),
      ..thead([coin], [Program A], [Program B], [rocket], [claw], [chair]),
      [], text(size: 8.6pt, fill: soft-ink)[before the afternoon], [], ..row.coins.map(x => text(size: 8.8pt, fill: soft-ink, str(x))),
      ..shown.enumerate().map(((i, r)) => (str(i + 1), code(r.at("a", default: none)), code(r.at("b", default: none)),
        ..if i == shown.len() - 1 { D.afternoon.after_last.map(ha) } else { ([], [], []) })).flatten())
  })]
  #part("b", m: 1)[Whose box is full now? #gap(24mm)]
]

#land(2)
#Q(3, parts: true)[
  At closing time Program A prints a report: for each index, the name, the coins and the box. The owner wants the names in alphabetical order, and adds one line before the report: #k("names.sort()") in Python, #k("Arrays.sort(names);") in Java, with its import. After the three coins, the report reads:
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false,
    grid(columns: (44mm, 1fr), column-gutter: 8mm, align: (left + horizon, left + horizon),
      block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
        block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond([THE REPORT], weight: 700, size: 7.6pt, fill: white, track: 0.09em))
        block(width: 100%, inset: (x: 7pt, top: 4.5pt, bottom: 5pt), above: 0pt, { set par(leading: 0.62em); D.report.lines.map(x => tt(x, size: 7.6pt)).join(linebreak()) })
      }),
      lists-pic((("names", row.names), ("boxes", row.boxes), ("coins", row.coins)), 3, fill-in: true, col: 22mm, row-h: 5.2mm)))
  #part("a", m: 2)[Fill in the three lists as they are after the new line.]
  #part("b", m: 1)[Whose box is full? #gap(22mm) #h(3mm) Whose box does the report call full? #gap(22mm)]
  #part("c", m: 1)[One line of the report is still true. Which one, and why is that only luck? #ln(1)]
]
#Q(4, parts: true)[
  A weighing machine, the weigher, joins the row. Its box holds 30 coins, and it is empty.
  #part("a", m: 2)[Lines of Program A that must change: #gap(9mm) #h(2mm) Program B needs one new line. Write it. #ln(1)]
  #part("b", m: 2)[Then the owner leaves out the weigher's coins, in each program. Sooner or later each gives an error message. Which program's message points at the line with the mistake? #gap(9mm) \ The other message points at another line. What is that line doing? #gap(44mm)]
]

#page-end()
#Q(5, parts: true)[
  Go back to the three machines. Each must now also remember the day its box was last emptied, such as #k("\"Mon\""). For this, the class of Program B changes in #D.emptied.class_py lines (#D.emptied.class_jv in Java).
  #part("a", m: 1)[Predict before you count: which whole program changes in fewer lines this time? #gap(9mm)]
  #part("b", m: 1)[Now count the new or changed lines. #h(1mm) Program A: #gap(9mm) #h(2mm) Program B with its class: #gap(9mm)]
  #part("c", m: 2)[Lines are not everything. What does the class give? Questions 3 and 4(b) each hold an answer. #ln(2)]
]

#land(3)
#Q(6)[
  A cobbler's program keeps each pair of shoes in three lists, joined by the index. Another way is one object for each pair. Fill in the card of the pair at index 1, with one thing that it could do.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false,
    grid(columns: (auto, 1fr, auto), column-gutter: 5mm, align: (left + horizon, center + horizon, left + horizon),
      lists-pic((("tags", (17, 18)), ("repairs", ("new heel", "glue sole")), ("prices", (8, 12))), 2, col: 21mm, row-h: 5mm),
      arrow(w: 9mm),
      card(text(size: 8pt)[the pair of shoes at index 1], (("tag", none), ("repair", none), ("price", none)), box(width: 100%, height: 4.4mm, stroke: (bottom: 0.7pt + ink)), w: 64mm, lab: 16mm)))
]
#Q(7)[
  At a party, each child gets a goodie bag. For each job of the cobbler and of the party, tick objects or a plain procedure (functions and a list, no class), and say why.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (1fr, 14mm, 18mm, 52mm), rows: (auto,) + (6.2mm,) * 4, align: (x, y) => (if x == 0 or x == 3 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([the job], [objects], [procedure], [because]),
      [Cobbler: keep each pair up to date, ready or not], tick-box, tick-box, [],
      [Cobbler: add up today's prices], tick-box, tick-box, [],
      [Party: share 240 sweets among 24 bags], tick-box, tick-box, [],
      [Party: keep what each child's bag holds so far], tick-box, tick-box, [])
  })
]

#land(4)
#Q(8, parts: true)[
  A school gives points to its four houses all year. A prefect's program keeps two lists, #k("houses") and #k("points"), joined by the index. Now each house is to have a captain as well, and points are to be given and taken away in several ways. A teacher asks for a class, #k("House").
  #part("a", m: 2)[State two attributes and one method that #k("House") could have. #ln(1)]
  #part("b", m: 2)[Outline one advantage of the class over the two lists, for this program. #ln(2)]
  #part("c", m: 2)[Outline one cost of writing the program again with a class. #ln(1)]
  #part("d", m: 2)[A script of six lines adds up one day's points, once. Discuss whether it should get a class too. #ln(2)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same choice looks different from each flat. Knock on at least one door.])
#K(5)[The owner has three machines, and Program A works. Work backwards from the choice of Program B: what would have to be true of the row, or of the program, before the class is worth its extra lines? Give two things.][#said([one]) #said([two])]
#K(7)[In 1972 Alan Kay's team at a research centre in California began the language Smalltalk. Kay called its design object-oriented. He pictured a program as many little computers that send each other messages. Line 4 of Program B is such a message. \ Who receives it? #blank(w: 24mm) #h(3mm) What does it ask for? #blank(w: 50mm)]
#v(1.4mm)
#K(9)[A poster says: "Programs with classes are always easier to change." One question of this flat supports the poster: question #blank(w: 9mm). One is a case against it: question #blank(w: 9mm).][#said([one case against is enough, because]) #said([a poster that is true])]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([A program with a class is shorter than one without.], [Three lists hold a machine together as well as an object does.], [With objects, every change to a program is easier.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.4")[A function keeps a job in one place, and Program A has one. A class keeps something more in that same place. What? #blank(w: 30mm)]
    M("A3.2.4")[One row of a table holds all the values of one machine, as an object does. What does the object have that the row does not? #blank(w: 28mm)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 62mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- Evaluate means two sides and a verdict: what the class gives, what it costs, and which counts for more here.
     - Take every point from the scenario, and name its things. "OOP is organized" fits any program, so it earns little.
     - More gains come later: encapsulation in \#01-05 and, for HL, inheritance and polymorphism on Level 2.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[A riddle from the row: "I remember, but I have no brain. I can do, but I have no hands. Give me a dollar and I count it." Not the owner. The owner counts faster.]
  })

#v(1fr)
#next-door-line[The weighing machine, drawn as a class box.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#01-02 to \#01-05. The level shows all ten.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landings 1 and 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [act it out, with question 3])[Three pupils are the objects: each holds one card with a name, a box and a number of coins. Three more are the lists: one holds the three names in order, one the boxes, one the coins. Call out the coins of question 2, and see who must write. Then ask the pupil with the names to put them in alphabetical order, and read the report from both groups.]
    kp([Two speeds], [same flat])[*More time:* say aloud what each card of the worked example remembers, before question 1. \ *Flying:* a list of three small lists, one for each machine, also keeps a machine's values together. What does it still lack? In Python, try a dictionary for each machine too.]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
