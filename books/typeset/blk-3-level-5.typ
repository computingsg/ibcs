// Blk 3, Level 5: Problems. The booklet of the top level: the cover, the four problem sets of the block, their key plans for the
// teacher and a page about the making. Level 1 has one flat and nothing to mix, so its set is the review of the whole block: it
// stands first, because its door is the first, and is done last. The other three sets mix the flats of one level each, and the
// set of Level 4 is for HL only.
// The two pages of a set face each other. A new set needs its import, its code in `sets`, its prop, its place in `#parts`, and
// its words on the page about the making.
#import "blocks.typ": *
#import "parties/a3-01.typ" as s1
#import "parties/a3-02.typ" as s2
#import "parties/a3-03.typ" as s3
#import "parties/a3-04.typ" as s4
#show: pages-of.with(foot: [Blk 3, Level 5#sep;Problems], title: "Blk 3, Level 5: Problems", bound: true, edition: "blk-3-level-5")
#let c = blocks.A3
// the small print says that data are invented, so it has to name the lines that are not
#let small = [Booklet for Blk 3, Level 5, #dated("blk-3-level-5"). #small-print Only the six lines of sales in #number-of("A3.2") are real.]

// the sections whose sets are in this booklet, in the order of their doors, and what SL does of them
#let sets = ("A3.1", "A3.2", "A3.3", "A3.4")
#let plan-of(k) = json("/blueprint/parties/" + lower(k.split(".").first()) + "-" + two-digit(int(k.split(".").last())) + ".json")
#let sl-questions(k) = plan-of(k).questions.enumerate(start: 1).filter(((n, q)) => q.sl > 0).map(((n, q)) => n)
#let for-sl = sets.filter(k => sl-questions(k) != ())
#assert(sets == sets-of(3) and sets.filter(whole-set) == ("A3.1",), message: "the first set of Blk 3 is the review of the whole block, and each of the others mixes one level")
#assert(for-sl == ("A3.1", "A3.2", "A3.3") and for-sl.all(k => sl-questions(k) == (1, 2, 3, 4, 5)), message: "the cover says: SL does questions 1 to 5 of the first three sets")

// something from each set, to stand beside its door on the cover: at most 22 mm wide and 38 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let clay = rgb("#c98d5f")
// 1. a tree with its number: 12, the one that question 3 of its set names itself, so the plate answers nothing
#let tree = box(width: 22mm, height: 38mm, {
  // the trunk, and two of its branches
  shape(clay, (9.6, 17), (12.4, 17), (12.9, 32), (15, 37.2), (7, 37.2), (9.1, 32), s: 1pt + ink)
  for (x, y) in ((6.4, 15.4), (15.6, 15.4)) { seg(11, 21.4, x, y, 2.6pt + ink); seg(11, 21.4, x, y, 1.4pt + clay) }
  // the crown: one outline round all of its parts
  let crown = ((11, 7.4, 6.6), (4.9, 11, 4.5), (17.1, 11, 4.5), (11, 12.6, 5), (7.2, 5.8, 4.4), (14.9, 5.6, 4.3))
  for (x, y, r) in crown { ball(x, y, r, fill: c.main, s: 2.2pt + ink) }
  for (x, y, r) in crown { ball(x, y, r, fill: c.main, s: none) }
  for (x, y) in ((6, 9), (9.4, 4.6), (13.4, 8.6), (16.8, 6.4), (4.4, 12.4), (10.4, 13.2), (17.6, 12), (12.6, 3.2)) { place(top + left, curve(stroke: (paint: c.deep, thickness: 1.1pt, cap: "round"), curve.move(pt(x - 1, y)), curve.quad(pt(x, y + 1.2), pt(x + 1, y)))) }
  // the plate
  panel(7.5, 23.4, 7, 4.6, s: 1pt + ink, r: 0.5mm)
  inside(7.5, 23.4, 7, 4.6, cond([12], weight: 700, size: 11pt, track: 0em))
  for x in (3.4, 5, 17.2, 18.8) { seg(x, 37.2, x - 0.5, 35.4, 0.9pt + c.deep); seg(x, 37.2, x + 0.5, 35.6, 0.9pt + c.deep) }
})
// 2. a printer that prints every sale: its paper has reached the floor
#let printer = box(width: 22mm, height: 38mm, {
  // the table
  for x in (2.4, 18) { panel(x, 17.4, 1.6, 20, fill: clay, s: 0.9pt + ink) }
  panel(0.6, 15.8, 20.8, 1.9, fill: clay, s: 1pt + ink, r: 0.3mm)
  // the printer, with a stack of paper behind it
  panel(5.2, 2.2, 11.6, 5, s: 0.9pt + ink)
  for k in range(3) { seg(6.8, 3.4 + k * 1.2, 15.2, 3.4 + k * 1.2, 0.7pt + rule-grey) }
  panel(1.8, 6.4, 18.4, 9.4, fill: wall-dark, s: 1.1pt + ink, r: 1mm)
  panel(1.8, 6.4, 18.4, 3, fill: concrete, s: 1pt + ink, r: (top: 1mm))
  ball(17.9, 7.9, 0.6, fill: lit, s: 0.6pt + ink); ball(16.1, 7.9, 0.6, fill: white, s: 0.6pt + ink)
  panel(4.4, 11.2, 13.2, 1.1, fill: ink, s: none, r: 0.3mm)
  // the paper: a hole for the pins at both edges, and every second line in the colour of the block
  panel(5, 11.8, 12, 21.2, s: 0.9pt + ink)
  for k in range(7) { panel(6.6, 13 + k * 2.9, 8.8, 1.45, fill: c.tint, s: none) }
  for k in range(7) { seg(7.2, 13.7 + k * 2.9, 9.6, 13.7 + k * 2.9, 0.8pt + soft-ink); seg(10.6, 13.7 + k * 2.9, 11.9, 13.7 + k * 2.9, 0.8pt + soft-ink); seg(13, 13.7 + k * 2.9, 14.9, 13.7 + k * 2.9, 0.8pt + soft-ink) }
  for k in range(10) { for x in (5.8, 16.2) { ball(x, 12.9 + k * 2.1, 0.32, fill: wall-dark, s: 0.4pt + soft-ink) } }
  // it folds itself on the floor
  for (y, a, b) in ((33, 0, 3.4), (34.5, 3.4, 0), (36, 0, 3.4)) { shape(if a == 0 { white } else { c.tint }, (5 + a, y), (17 + a, y), (17 + b, y + 1.5), (5 + b, y + 1.5), s: 0.9pt + ink) }
})
// 3. a guitar that leans on the wall, and a hat with the first coins
#let guitar = box(width: 22mm, height: 38mm, {
  at(0, 0, rotate(4deg, origin: bottom + center, box(width: 13mm, height: 37mm, {
    // the body: one outline round its two halves
    for s in (true, false) {
      ball(6.5, 30.6, 5.6, fill: clay, s: if s { 2.2pt + ink } else { none })
      ball(6.5, 22.8, 4.3, fill: clay, s: if s { 2.2pt + ink } else { none })
    }
    ball(6.5, 25.2, 1.7, fill: ink, s: none)
    panel(3.9, 31.6, 5.2, 1.3, fill: ink, s: none, r: 0.3mm)
    // the neck with its frets, and the head with its pegs
    panel(5.4, 4.6, 2.2, 18.8, fill: rgb("#7a4a2b"), s: 0.9pt + ink)
    for k in range(6) { seg(5.4, 7 + k * 2.6, 7.6, 7 + k * 2.6, 0.5pt + wall-dark) }
    shape(c.main, (4.7, 0.6), (8.3, 0.6), (7.7, 5), (5.3, 5), s: 0.9pt + ink)
    for y in (1.7, 3.3) { for x in (4, 9) { ball(x, y, 0.55, fill: lit, s: 0.6pt + ink) } }
    for x in (5.95, 6.5, 7.05) { seg(x, 4.8, x, 32, 0.4pt + white) }
  })))
  // the hat lies on its crown, and the coins lie in it
  for (x, y, turn) in ((14.6, 30.4, -14deg), (18.6, 30.5, 12deg), (16.4, 29.6, 6deg), (17.4, 28.7, -8deg)) { at(x - 1.3, y - 0.7, rotate(turn, ellipse(width: 2.6mm, height: 1.4mm, fill: lit, stroke: 0.8pt + ink))) }
  place(top + left, curve(fill: c.deep, stroke: 1pt + ink, curve.move(pt(13.4, 31.6)), curve.line(pt(20.2, 31.6)), curve.cubic(pt(20, 36.4), pt(19.6, 37), pt(16.8, 37)), curve.cubic(pt(14, 37), pt(13.6, 36.4), pt(13.4, 31.6)), curve.close(mode: "straight")))
  shape(lit, (13.5, 32.2), (20.1, 32.2), (20, 33.6), (13.6, 33.6), s: 0.7pt + ink)
  panel(11.6, 31, 10.4, 1.3, fill: c.main, s: 1pt + ink, r: 0.6mm)
})
// 4. a flowerpot in its saucer, and a sign for a visitor who is not welcome
#let flowerpot = box(width: 22mm, height: 38mm, {
  // the sign on its stick
  seg(17, 11, 17, 36.6, 1.8pt + ink)
  ball(17, 6.4, 4.9, fill: white, s: 1.6pt + c.deep)
  at(11.9, 1.2, rotate(-20deg, box(width: 10.4mm, height: 10.4mm, {
    for (a, x) in ((-34deg, 4.6), (22deg, 5.2)) { at(x, 1.4, rotate(a, origin: bottom + center, ellipse(width: 1.5mm, height: 3.4mm, fill: c.tint, stroke: 0.7pt + ink))) }
    for (x, d) in ((4.4, -1.2), (5.4, 0.2), (6.4, 1.4)) { place(top + left, curve(stroke: 0.8pt + ink, curve.move(pt(x, 5.4)), curve.line(pt(x + d * 0.5, 6.9)), curve.line(pt(x + d, 8)))) }
    at(3.6, 4.5, ellipse(width: 4.2mm, height: 1.3mm, fill: ink))
    ball(2.9, 5, 0.75, fill: ink, s: none)
    seg(2.5, 5.2, 1.2, 6.8, 0.9pt + ink)
  })))
  seg(13.6, 3, 20.4, 9.8, 1.8pt + c.deep)
  // the plant: five leaves that come out of one place
  for (turn, w, h) in ((-54deg, 2.8, 10.4), (50deg, 2.8, 9.6), (-28deg, 3.2, 12), (24deg, 3.2, 11.4), (-3deg, 3.3, 13)) { at(8 - w / 2, 21.6 - h, rotate(turn, origin: bottom + center, ellipse(width: w * 1mm, height: h * 1mm, fill: c.main, stroke: 1pt + ink))) }
  // the pot
  shape(clay, (3, 23.4), (13, 23.4), (11.6, 33.6), (4.4, 33.6), s: 1.1pt + ink)
  panel(2, 20.6, 12, 3.2, fill: clay, s: 1.1pt + ink, r: 0.4mm)
  // the saucer, and what stands in it
  at(1.4, 32.2, ellipse(width: 13.2mm, height: 2.6mm, fill: rgb("#a9cfe6"), stroke: 1pt + ink))
  shape(clay, (4.55, 32.4), (11.45, 32.4), (11.35, 34), (4.65, 34), s: none)
  shape(clay, (0.6, 33.7), (15.4, 33.7), (13.4, 37), (2.6, 37), s: 1.1pt + ink)
})
#let props = (tree, printer, guitar, flowerpot)

#problems-cover(3, sets: sets,
  tagline: [Mixed problems from the whole block. No question says which flat it is from.],
  props: props,
  gecko: (30.5mm, 9.4mm, 104deg),
  languages: [SQL],
  notice-title: [Notice],
  notice-body: [*To whoever tidied up Level 5:* the problems here were mixed on purpose. It took us a week, and you one evening. Please leave them as they are now.],
  facts: (([#(2 * sets.len()) pages], [of problems, with room to write]), ([#number-of(sets.first())], [stands first and is done last]), ([SL], [questions 1 to 5 of the first three sets]), ([Checked twice], [by two different methods])),
  small: small)

#parts(s1, s2, s3, s4)

#pagebreak()
#about-page("A3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The top level of Blk 3: four problem sets, and a key plan for each. The first set mixes the whole block, and each of the others the flats of one level.],
  checks: [The trees with their visits, the evening of the buskers and the map with its cases are small programs, and the lines of sales are read from their file. Every query on these pages was run in the database SQLite, and worked out once more in plain Python. Another program for each set takes each answer that can be calculated, and works it out by a different method. It stops if the two differ, or if a page gives the answer away.],
  facts: [The sources of the facts stand at the foot of each key plan. The six lines of sales are real, and the page names their file and its licence. What happens to them in the questions is not. The names of the trees are real, and so are the 14 days and the 150 metres of a cluster. The estate with its trees, the buskers with their places, and the towns with their cases are invented.],
  words: (([gostan], [to reverse]), ([sabo], [to set someone up]), ([zhng], [to upgrade])),
  made: [Typeset with Typst on #dated("blk-3-level-5").])
