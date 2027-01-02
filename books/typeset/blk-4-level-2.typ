// Blk 4, Level 2: Preprocessing (syllabus A4.2). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the three flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-4-level-5.typ. All of its flats are for HL only.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a4-0201.typ" as f1
#import "flats/a4-0202.typ" as f2
#import "flats/a4-0203.typ" as f3
#show: pages-of.with(foot: [Blk 4, Level 2#sep;Preprocessing], title: "Blk 4, Level 2: Preprocessing", bound: true, edition: "blk-4-level-2")
#let c = blocks.A4
#let small = [Booklet for Blk 4, Level 2, #dated("blk-4-level-2"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A4.2").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 3 and here.all(k => flat-of(k).hl), message: "this booklet has three flats, all for HL only")

// something from each flat, to stand beside its door on the cover: at most 37 mm wide and 40 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let pt(x, y) = (x * 1mm, y * 1mm)
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: pt(x1, y1), end: pt(x2, y2), stroke: s))
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
#let round(paint, w) = (paint: paint, thickness: w, cap: "round", join: "round")
// a line of curves: each step is two handles and an end, or only an end. open: it is not closed and not filled
#let curvy(fill, start, ..steps, s: 0.8pt + ink, open: false) = place(top + left, curve(fill: fill, stroke: s, curve.move(pt(..start)), ..steps.pos().map(p => if p.len() == 2 and type(p.first()) != array { curve.line(pt(..p)) } else { curve.cubic(..p.map(q => pt(..q))) }), ..if not open { (curve.close(mode: "straight"),) }))
#let (bamboo, wood, steel) = (rgb("#e0c27a"), rgb("#c98d5f"), rgb("#c9ccd6"))

// 1. the log of the nights has been washed, and its pages hang on a bamboo pole. The last one came out very clean
#let washing = box(width: 37mm, height: 40mm, {
  // two stands and the pole
  for x in (2.4, 34.6) { seg(x, 4.6, x - 1.9, 39.6, round(ink, 2.2pt)); seg(x, 4.6, x + 1.9, 39.6, round(ink, 2.2pt)); seg(x - 1, 22, x + 1, 22, 1.2pt + ink) }
  panel(0.2, 2.9, 36.6, 1.9, fill: bamboo, r: 0.9mm)
  for x in (8.2, 16.9, 25.6, 31.4) { seg(x, 3, x, 4.7, 0.8pt + ink) }
  // a page with two pegs, drawn from its own corner
  let page(x, y, turn, body) = at(x, y, rotate(turn, origin: top + center, box(width: 8.6mm, height: 15.6mm, {
    panel(0, 0, 8.6, 15.6, s: 0.9pt + ink)
    body
    for k in (1.1, 6.4) { panel(k, -1.9, 1.1, 3, fill: c.main, s: 0.6pt + ink, r: 0.2mm) }
  })))
  let title = inside(0, 1.6, 8.6, 4, { set par(leading: 0.24em); xcond([HEARD A], size: 5.2pt); linebreak(); xcond([KNOCK?], size: 5.2pt) })
  let rows(..widths, paint: ink, w: 0.7pt) = for (i, k) in widths.pos().enumerate() { seg(1, 7 + i * 1.5, 1 + k, 7 + i * 1.5, round(paint, w)) }
  // the first one has soup on it
  page(4.3, 5.1, 1.6deg, { title; rows(6.3, 5, 6.5, 4.4, 5.9); at(3.1, 8, ellipse(width: 4.9mm, height: 4.1mm, fill: bamboo.transparentize(45%), stroke: 0.8pt + wood)); ball(2.2, 13.3, 0.6, fill: bamboo.transparentize(45%), s: 0.6pt + wood) })
  // on the second one the ink has run
  page(14.1, 5.1, -1.4deg, { title; rows(6.4, 5.2, 6.6, 4.6, paint: c.main.lighten(25%), w: 1.1pt); for (x, y, l) in ((2, 7.2, 2), (4.2, 8.7, 3.2), (6.2, 10.2, 2.4), (2.8, 11.6, 2.6)) { seg(x, y, x, y + l, round(c.main.lighten(45%), 1pt)) } })
  // on the third one nothing is left
  page(23.9, 5.1, 1.2deg, for (x, y, r) in ((6, 5, 1.3), (2.6, 10.6, 0.9)) { for k in range(4) { let a = k * 45deg; seg(x - r * calc.cos(a), y - r * calc.sin(a), x + r * calc.cos(a), y + r * calc.sin(a), round(c.main, 0.7pt)) } })
  // water drips, and the bucket stands ready
  for (x, y) in ((7.2, 22.6), (16.4, 23.4), (18.8, 26.6), (20.6, 22.8), (27.4, 23.6)) { curvy(c.tint, (x, y), ((x + 0.3, y + 0.7), (x + 0.75, y + 1), (x + 0.75, y + 1.5)), ((x + 0.75, y + 2.3), (x - 0.75, y + 2.3), (x - 0.75, y + 1.5)), ((x - 0.75, y + 1), (x - 0.3, y + 0.7), (x, y)), s: 0.6pt + c.deep) }
  curvy(none, (12.6, 31), ((12.8, 26.6), (24.2, 26.6), (24.4, 31)), s: 0.9pt + ink, open: true)
  shape(c.main, (12.2, 31), (24.8, 31), (23.3, 39.7), (13.7, 39.7), s: 1pt + ink)
  for (x, y, r) in ((14, 30.5, 1.1), (16, 29.9, 1.5), (18.5, 30.3, 1.2), (20.7, 29.8, 1.6), (23, 30.5, 1.1)) { ball(x, y, r, fill: white, s: 0.7pt + ink) }
  inside(12.6, 33, 11.8, 5, xcond([SOAP], size: 7.4pt, fill: white))
})

// 2. a board with five instruments, one for each column of the table, and a word from the management
#let board = box(width: 37mm, height: 40mm, {
  panel(0.6, 0.6, 35.8, 24.6, fill: wood, s: 1pt + ink, r: 0.6mm)
  for y in (3, 23.2) { for k in range(12) { ball(2.6 + k * 2.9, y, 0.22, fill: ink, s: none) } }
  let hook(x, y) = { seg(x, y - 1.3, x, y + 0.7, round(ink, 1.3pt)); ball(x, y - 1.4, 0.45, fill: steel, s: 0.5pt + ink) }
  // a counter to press: knocks
  hook(6.6, 4.9); ball(6.6, 6.7, 1.1, fill: none, s: 0.9pt + steel)
  panel(3.3, 7.6, 6.6, 4.8, fill: steel, r: 1.3mm); panel(4.2, 8.9, 4.8, 2.3, fill: white, s: 0.6pt + ink); inside(4.2, 8.9, 4.8, 2.3, text(font: "Fira Mono", size: 4.9pt, weight: 500)[007]); panel(9.4, 6.5, 1.5, 1.9, fill: c.main, s: 0.7pt + ink, r: 0.4mm)
  // a stopwatch: the gap
  hook(18.5, 4.6); panel(17.8, 5.5, 1.4, 1.5, fill: steel, s: 0.7pt + ink); ball(18.5, 9.9, 3.1, fill: white, s: 1pt + ink)
  for k in range(12) { let a = k * 30deg; seg(18.5 + 2.6 * calc.sin(a), 9.9 - 2.6 * calc.cos(a), 18.5 + 2.15 * calc.sin(a), 9.9 - 2.15 * calc.cos(a), 0.5pt + ink) }
  seg(18.5, 9.9, 19.9, 8.4, round(c.main, 1.1pt)); ball(18.5, 9.9, 0.4, fill: ink, s: none)
  // a meter with a soft head: how loud it is
  hook(30.4, 4.6); ball(30.4, 6.9, 1.8, fill: ink, s: none); panel(28.2, 8.4, 4.4, 9.6, fill: lit, s: 0.8pt + ink, r: 0.8mm); panel(29, 9.6, 2.8, 2.6, fill: white, s: 0.6pt + ink); inside(29, 9.6, 2.8, 2.6, xcond([dB], size: 5.2pt)); for k in range(3) { seg(29.4, 13.6 + k * 1.3, 31.4, 13.6 + k * 1.3, 0.6pt + ink) }
  // a clock with a moon: the hour
  hook(9.2, 14.9); ball(9.2, 18.9, 3.2, fill: c.deep, s: 1pt + ink); ball(10.1, 17.9, 1.2, fill: rgb("#fff1c2"), s: none); ball(9.5, 17.5, 1.05, fill: c.deep, s: none); seg(9.2, 18.9, 7.8, 17.8, round(white, 1pt)); seg(9.2, 18.9, 9.2, 21.2, round(white, 0.8pt))
  // the number of a floor
  hook(21, 15.3); seg(21, 15.9, 18.3, 17.3, 0.7pt + ink); seg(21, 15.9, 23.7, 17.3, 0.7pt + ink); panel(17, 17.3, 8, 4.3, fill: white, s: 0.9pt + ink, r: 0.5mm); inside(17, 17.3, 8, 4.3, xcond([12], size: 9pt))
  // the word from the management
  at(3.4, 28.2, rotate(-1.5deg, box(width: 30.2mm, height: 9.4mm, { panel(0, 0, 30.2, 9.4, fill: lit, s: 0.9pt + ink, r: 0.4mm); inside(0, 0, 30.2, 9.4, { set par(leading: 0.3em); xcond([TAKE ONLY], size: 9.6pt); linebreak(); xcond([WHAT YOU NEED], size: 9.6pt) }) })))
  for x in (6.5, 30.2) { seg(x, 25.2, x, 28.4, 0.8pt + ink) }
})

// 3. a chair, a torch and the shadow of the chair: what is flat has lost something
#let shadow = box(width: 37mm, height: 40mm, {
  // the sheet on which the shadow falls
  panel(18.4, 1.2, 18, 1.4, fill: bamboo, r: 0.6mm)
  shape(white, (19.4, 2.6), (35.4, 2.6), (35.4, 36.6), (19.4, 36.6), s: 0.9pt + ink)
  // the light
  shape(lit.transparentize(45%), (6.3, 24.4), (35.4, 4.6), (35.4, 36.6), (6.3, 28.2), s: none)
  // the shadow: two legs, where the chair has four
  let dark = c.deep.darken(20%)
  shape(dark, (23, 7), (25, 7), (25, 21), (32.6, 21), (32.6, 35), (30.6, 35), (30.6, 23.4), (25, 23.4), (25, 35), (23, 35), s: none)
  // the chair itself, with its depth
  let side = c.main.darken(12%)
  for (x, y) in ((13.9, 28.3), (19, 28.3)) { shape(side, (x, y), (x + 1, y), (x + 1, y + 8), (x, y + 8), s: 0.7pt + ink) }
  shape(c.main, (11.6, 30.2), (13.9, 27.6), (20.5, 27.6), (18.2, 30.2), s: 0.8pt + ink)
  shape(c.main, (11.2, 17.6), (13.4, 15.4), (13.4, 28), (11.2, 30.2), s: 0.8pt + ink)
  shape(side, (11.6, 30.2), (18.2, 30.2), (18.2, 31.5), (11.6, 31.5), s: 0.8pt + ink)
  for x in (11.6, 17) { shape(c.main, (x, 31.5), (x + 1.2, 31.5), (x + 1.2, 39.6), (x, 39.6), s: 0.8pt + ink) }
  // the torch on a pile of books
  shape(steel, (0.6, 24.9), (4.3, 24.9), (6.5, 23.4), (6.5, 29.2), (4.3, 27.7), (0.6, 27.7), s: 0.9pt + ink)
  seg(2, 24.9, 2, 27.7, 0.6pt + ink); ball(3.2, 24.7, 0.45, fill: c.main, s: 0.5pt + ink)
  for (i, (x, w, col)) in ((0.9, 6.4, c.tint), (0.3, 7.2, lit), (0.8, 6.2, c.main), (0.4, 7.4, white)).enumerate() { panel(x, 28.6 + i * 2.75, w, 2.75, fill: col, s: 0.8pt + ink, r: 0.3mm) }
})

#level-cover("A4.2",
  tagline: [The same idea, asked in many different ways.],
  props: (washing, board, shadow),
  gecko: (122mm, 9.5mm, 78deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*Found in the wash:* a notebook with a log of noises at night. It is clean now, and empty.],
  facts: (([#practice pages], [of practice, with room to write]), ([No code], [a pencil is enough]), ([Checked], [by programs that count each table again])),
  small: small)

#pagebreak()
#block-page(4, ..kaypoh-notice(2), here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("A4", code: false, like: knocks-first, moves: [move between words, pictures and numbers], floor-words: (
  ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("kaypoh", [nosy (Hokkien)])))

#parts(f1, f2, f3)

#pagebreak()
#about-page("A4",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 2 in Blk 4: three flats, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [The sounds and the log stand in one small file, and programs work on them. They clean the log in each order of the steps, bring columns to one scale, try every cut through every column, build a model for every set of columns, and count the squares that stay empty. A second program works out each answer that can be counted, and stops if a page gives it away.],
  facts: [Each key plan names the sources of the facts in its flat. The satellite of 1983, the T-scores and the rule for car insurance in the European Union are real. The nights of Blk 31, the people, the log and the sounds are made up for this book, not measured. So are the clubs, firms and babysitters of the other questions, with their numbers.],
  made: [Typeset with Typst on #dated("blk-4-level-2").])
