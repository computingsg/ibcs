// Blk 3, Level 2: Design (syllabus A3.2). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the seven flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-3-level-5.typ. All seven flats are for SL and HL.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a3-0201.typ" as f1
#import "flats/a3-0202.typ" as f2
#import "flats/a3-0203.typ" as f3
#import "flats/a3-0204.typ" as f4
#import "flats/a3-0205.typ" as f5
#import "flats/a3-0206.typ" as f6
#import "flats/a3-0207.typ" as f7
#show: pages-of.with(foot: [Blk 3, Level 2#sep;Design], title: "Blk 3, Level 2: Design", bound: true, edition: "blk-3-level-2")
#let c = blocks.A3
#let small = [Booklet for Blk 3, Level 2, #dated("blk-3-level-2"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A3.2").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 7 and here.all(k => not flat-of(k).hl), message: "this booklet has seven flats, all for SL and HL")

// something from each flat, to stand in its doorway on the cover: at most 13.4 mm wide and 27 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
#let round(paint, w) = (paint: paint, thickness: w, cap: "round", join: "round")

// 1. three pages about the same thing, one behind the other: a drawing, a table, and a disk. None of them is marked
#let sheets = box(width: 13.4mm, height: 27mm, {
  // the drawing
  panel(0.5, 0.6, 9.2, 13)
  for x in (1.5, 6) { panel(x, 2, 2.7, 2.2, fill: c.main, s: 0.7pt + ink) }
  seg(4.2, 3.1, 6, 3.1, 1pt + ink)
  seg(1.5, 5.9, 7.2, 5.9, 0.8pt + soft-ink)
  // the table
  panel(2.2, 7.1, 9.2, 13)
  panel(3.1, 8.3, 7.4, 1.6, fill: ink, s: 0.7pt + ink)
  panel(3.1, 9.9, 7.4, 3.4, s: 0.7pt + ink)
  seg(3.1, 11.6, 10.5, 11.6, 0.6pt + ink)
  for x in (5.5, 8) { seg(x, 9.9, x, 13.3, 0.6pt + ink) }
  // the disk
  panel(3.9, 13.6, 9.2, 13)
  panel(6.1, 15.9, 4.8, 4.4, fill: c.main, s: none)
  for x in (6.1, 10.9) { seg(x, 15.9, x, 20.3, 0.9pt + ink) }
  at(6.1, 19.5, ellipse(width: 4.8mm, height: 1.7mm, fill: c.main, stroke: 0.9pt + ink))
  panel(6.3, 18.9, 4.4, 1.5, fill: c.main, s: none)
  at(6.1, 15, ellipse(width: 4.8mm, height: 1.7mm, fill: c.tint, stroke: 0.9pt + ink))
  for (k, w) in (6.6, 5, 6).enumerate() { seg(5.2, 22.4 + k * 1.35, 5.2 + w, 22.4 + k * 1.35, 0.8pt + soft-ink) }
})
// 2. two boxes and a line with toes, and the bird that gave the sign its name. Neither box has a name
#let crow = box(width: 13.4mm, height: 27mm, {
  // the bird
  place(top + left, curve(fill: ink, stroke: 0.6pt + ink, curve.move(pt(1.5, 5.9)), curve.cubic(pt(2.9, 3.5), pt(5.2, 2.6), pt(7.4, 2.5)), curve.cubic(pt(7.7, 0.5), pt(10.5, 0.5), pt(10.8, 2.5)), curve.cubic(pt(11, 5.4), pt(8, 7), pt(5.4, 6.6)), curve.cubic(pt(3.8, 6.4), pt(2.7, 6.1), pt(1.5, 5.9)), curve.close()))
  shape(lit, (10.6, 1.9), (12.9, 2.7), (10.7, 3.1), s: 0.6pt + ink)
  ball(9.4, 2, 0.42, s: none)
  for x in (5.3, 7.3) {
    seg(x, 6.2, x, 8.6, round(ink, 1pt))
    for d in (-1, 1) { seg(x, 7.6, x + d, 8.7, round(ink, 0.9pt)) }
  }
  // the boxes
  for y in (8.9, 21) {
    panel(1.5, y, 10.4, 5.6, s: 1pt + ink)
    panel(1.5, y, 10.4, 2, fill: c.main, s: 1pt + ink)
    seg(2.7, y + 3.8, 9.4, y + 3.8, 0.9pt + soft-ink)
  }
  // the line and its toes
  seg(6.7, 14.5, 6.7, 21, round(ink, 1.2pt))
  for d in (-2.7, 2.7) { seg(6.7, 17.9, 6.7 + d, 20.9, round(ink, 1.2pt)) }
  seg(5.4, 15.8, 8, 15.8, round(ink, 1.2pt))
})
// 3. a cabinet whose drawers each take one kind of thing: whole numbers, letters, days
#let drawers = box(width: 13.4mm, height: 27mm, {
  panel(0.5, 0.8, 12.4, 25, fill: c.main, s: 1pt + ink, r: 0.5mm)
  for x in (1.4, 10) { panel(x, 25.4, 2, 1.2, fill: ink, s: none) }
  for k in range(3) {
    let y = 1.9 + k * 7.9
    panel(1.6, y, 10.2, 7, fill: c.tint, s: 0.9pt + ink, r: 0.3mm)
    ball(6.7, y + 5.7, 0.6, fill: ink, s: none)
  }
  for (k, word) in ([123], [ABC]).enumerate() {
    panel(3, 2.7 + k * 7.9, 7.4, 3.5, s: 0.8pt + ink)
    inside(3, 2.7 + k * 7.9, 7.4, 3.5, cond(word, weight: 700, size: 8.6pt, track: 0.04em))
  }
  // the label of the days is a leaf of a calendar
  panel(4.2, 18.4, 5, 4.1, s: 0.8pt + ink)
  panel(4.2, 18.4, 5, 1.1, fill: ink, s: 0.8pt + ink)
  inside(4.2, 19.5, 5, 3, cond([31], weight: 700, size: 8pt, track: 0em))
})
// 4. the key board of the estate office: each hook has a number, and one key is out
#let key-board = box(width: 13.4mm, height: 27mm, {
  panel(0.4, 0.8, 12.6, 25.4, fill: wall-dark, s: 1pt + ink, r: 0.6mm)
  for (k, n) in (1, 2, 3, 4).enumerate() {
    let (x, y) = (3.7 + calc.rem(k, 2) * 6, 1.8 + calc.quo(k, 2) * 12.2)
    panel(x - 2.1, y, 4.2, 3.3, s: 0.8pt + ink, r: 0.4mm)
    inside(x - 2.1, y, 4.2, 3.3, cond([#n], weight: 700, size: 8.4pt, track: 0em))
    if n != 3 {
      // the key: bow, shaft and teeth
      seg(x, y + 6.6, x, y + 11, round(ink, 2.6pt))
      for (d, w) in ((9, 1.5), (10.7, 1.9)) { seg(x, y + d, x + w, y + d, round(ink, 2.2pt)) }
      seg(x, y + 6.6, x, y + 11, round(lit, 1.2pt))
      for (d, w) in ((9, 1.5), (10.7, 1.9)) { seg(x, y + d, x + w, y + d, round(lit, 0.9pt)) }
      ball(x, y + 5.9, 1.5, fill: lit, s: 0.9pt + ink)
      ball(x, y + 5.7, 0.55, fill: wall-dark, s: 0.6pt + ink)
    }
    ball(x, y + 4.6, 0.45, fill: ink, s: none)
  }
})
// 5. a slip that is torn along a line: the two parts still fit
#let torn = box(width: 13.4mm, height: 27mm, {
  let teeth = (0, 0.9, 0.1, 1, 0.2, 1.1, 0.1, 0.9, 0)
  let step = 10.6 / (teeth.len() - 1)
  at(0.9, 1, rotate(-4deg, box(width: 10.6mm, height: 12mm, {
    shape(white, (0, 0), (10.6, 0), ..teeth.enumerate().rev().map(((i, t)) => (i * step, 10.4 + t)), s: 1pt + ink)
    panel(1.1, 1.2, 8.4, 1.9, fill: c.main, s: 0.7pt + ink)
    for (k, w) in (8.4, 6.2, 7.6).enumerate() { seg(1.1, 4.8 + k * 1.7, 1.1 + w, 4.8 + k * 1.7, 0.9pt + soft-ink) }
  })))
  at(1.9, 14.2, rotate(5deg, box(width: 10.6mm, height: 12mm, {
    shape(c.tint, ..teeth.enumerate().map(((i, t)) => (i * step, t)), (10.6, 11.2), (0, 11.2), s: 1pt + ink)
    for (k, w) in (7.6, 8.4, 5.4, 8).enumerate() { seg(1.1, 3.3 + k * 1.8, 1.1 + w, 3.3 + k * 1.8, 0.9pt + soft-ink) }
  })))
})
// 6. a pair of scissors in a table: how many parts it will give, nobody says
#let scissors = box(width: 13.4mm, height: 27mm, {
  // the table, cut from the top as far as the blades have come
  for (x, turn) in ((0.5, 3deg), (6.9, -3deg)) {
    at(x, 13.2, rotate(turn, origin: if x < 1 { bottom + right } else { bottom + left }, box(width: 6mm, height: 13mm, {
      panel(0, 0, 6, 13, s: 1pt + ink)
      panel(0, 0, 6, 2.6, fill: c.main, s: 1pt + ink)
      for k in range(1, 4) { seg(0, 2.6 + k * 2.6, 6, 2.6 + k * 2.6, 0.6pt + ink) }
      seg(3, 2.6, 3, 13, 0.6pt + ink)
    })))
  }
  // the blades, the pivot and the handles
  for d in (-1, 1) {
    shape(white, (6.7 + d * 0.8, 7.2), (6.7 - d * 0.5, 7.6), (6.7 - d * 2, 16.6), (6.7 - d * 1, 15.6), s: 0.9pt + ink)
    seg(6.7, 8.6, 6.7 + d * 2.6, 4.9, round(ink, 2.4pt))
    at(6.7 + d * 3.3 - 2, 0.9, rotate(d * 24deg, ellipse(width: 4mm, height: 5mm, stroke: 2.6pt + ink)))
    at(6.7 + d * 3.3 - 2, 0.9, rotate(d * 24deg, ellipse(width: 4mm, height: 5mm, stroke: 1.2pt + lit)))
  }
  ball(6.7, 8.6, 0.75, fill: lit, s: 0.8pt + ink)
})
// 7. a pot of glue with its brush, for whoever wants to put two tables together again
#let glue = box(width: 13.4mm, height: 27mm, {
  // the brush
  seg(6.2, 12, 10.9, 1.4, round(ink, 3.4pt))
  seg(6.2, 12, 10.9, 1.4, round(lit, 1.8pt))
  // the pot, its rim and a drop that ran over
  panel(1.5, 13, 10.4, 13.4, fill: c.tint, s: 1pt + ink, r: 1.6mm)
  panel(2.5, 10.9, 8.4, 2.5, fill: white, s: 1pt + ink, r: 0.5mm)
  place(top + left, curve(fill: white, stroke: 0.8pt + ink, curve.move(pt(3.4, 13.4)), curve.line(pt(3.4, 15.4)), curve.cubic(pt(3.4, 16.8), pt(5.2, 16.8), pt(5.2, 15.4)), curve.line(pt(5.2, 13.4))))
  panel(1.5, 17.6, 10.4, 5.2, fill: c.deep, s: 1pt + ink)
  inside(1.5, 17.6, 10.4, 5.2, cond([GLUE], weight: 700, size: 9.4pt, fill: white, track: 0.06em))
})
#let props = (sheets, crow, drawers, key-board, torn, scissors, glue)

#level-cover("A3.2",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (128mm, 10mm, 76deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*New bicycle rack:* it has reached the stage of the plan. Until it is built, residents may leave their bicycles on the drawing beside the lift.],
  facts: (([#practice pages], [of practice, with room to write]), ([A little SQL], [to make a table]), ([Checked], [in SQLite, and the data types in MySQL])),
  small: small)

#pagebreak()
#block-page(3, ..swap-notice(2), here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
// three of its flats keep a list: four words, four signs, the types of a column. So the room "Die die must know" says so
#guide-page("A3", code: false, keep: [Three, or one list.], like: cards-first, moves: [move between words, tables and SQL], floor-words: (
  ("Ah Boy", [what a boy is often called]), ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("chapteh", [a feathered shuttle to kick]),
  ("ice ball", [shaved ice with syrup]), ("Kakak", [older sister (Malay)]), ("myna", [a bold dark grey bird]), ("Paati", [grandmother (Tamil)]), ("sepak takraw", [volleyball with the feet])))

#parts(f1, f2, f3, f4, f5, f6, f7)

#pagebreak()
#about-page("A3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 2 in Blk 3: seven flats, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [The cards, the people and their copies stand in one small file, and programs work on it. They change one page of the plan and compare, send rows to a table in SQLite and see which get in, try every set of columns for a key, cut the log of the first Saturday into tables and join them again. What a data type does with a value was tried in MySQL 8.0. A second program works out each answer that can be counted, and stops if a page gives it away.],
  facts: [Each key plan names the sources of the facts in its flat, and of the cases that really happened. The birthday of the estate, the cards, the people, their copies and their swaps are made up for this book. So are the firms, clinics and clubs of the other questions, with their rows.],
  made: [Typeset with Typst on #dated("blk-3-level-2").])
