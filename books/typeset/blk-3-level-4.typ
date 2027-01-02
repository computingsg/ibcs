// Blk 3, Level 4: Other databases (syllabus A3.4). The booklet of the level: the cover, the page of the block, the guide to a
// flat, the four flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-3-level-5.typ. Every flat of this level is HL only, so the cover sends SL up to Level 5.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a3-0401.typ" as f1
#import "flats/a3-0402.typ" as f2
#import "flats/a3-0403.typ" as f3
#import "flats/a3-0404.typ" as f4
#show: pages-of.with(foot: [Blk 3, Level 4#sep;Other databases], title: "Blk 3, Level 4: Other databases", bound: true, edition: "blk-3-level-4")
#let c = blocks.A3
#let small = [Booklet for Blk 3, Level 4, #dated("blk-3-level-4"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A3.4").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 4 and here.all(k => flat-of(k).hl), message: "this booklet has four flats, all of them for HL only")

// something from each flat, to stand beside its door on the cover: at most 20 mm wide and 38 mm high. Four doors leave 22.5 mm
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
#let card-brown = rgb("#d9ad78")

// 1. a box of things that have nothing in common: a feathered chapteh, the buttons of a lift, a bird, an umbrella
#let odd-box = box(width: 20mm, height: 35mm, {
  // the umbrella, closed, with its handle up
  place(top + left, curve(stroke: (paint: ink, thickness: 1.8pt, cap: "round"), curve.move(pt(13, 3.6)), curve.cubic(pt(13, 0.4), pt(16.6, 0.4), pt(16.6, 3.4)), curve.line(pt(16.6, 10))))
  shape(c.deep, (16.6, 7.8), (18.6, 21), (14.2, 21), s: 0.9pt + ink)
  seg(16.6, 9, 16.5, 21, 0.7pt + c.tint)
  // the buttons of a lift on their plate
  at(5.8, 5.4, rotate(5deg, box(width: 5.6mm, height: 15mm, {
    panel(0, 0, 5.6, 15, fill: concrete, s: 1pt + ink, r: 0.5mm)
    for k in range(3) { ball(2.8, 2.2 + k * 3.4, 1.25, fill: if k == 1 { lit } else { white }, s: 0.8pt + ink) }
  })))
  // the chapteh: four feathers in a rubber disc
  for (a, p) in ((-38deg, c.main), (30deg, c.main), (-14deg, white), (10deg, c.tint)) { at(3, 8.2, rotate(a, origin: bottom + center, ellipse(width: 2.3mm, height: 9mm, fill: p, stroke: 0.9pt + ink))) }
  panel(2.3, 16.4, 3.8, 1.7, fill: ink, s: none, r: 0.8mm)
  // the bird looks out: a dark head with a yellow beak and a yellow patch round its eye
  place(top + left, curve(fill: ink, stroke: 0.9pt + ink, curve.move(pt(8.6, 21)), curve.cubic(pt(8.2, 14.4), pt(13.4, 13.2), pt(13.8, 16.8)), curve.line(pt(13.9, 21)), curve.close(mode: "straight")))
  shape(lit, (13.5, 15.8), (16.8, 17.2), (13.6, 18), s: 0.8pt + ink)
  ball(11.9, 16.5, 0.9, fill: lit, s: none); ball(12, 16.5, 0.42, fill: ink, s: none)
  // the box with its flaps
  shape(card-brown, (1.6, 19.6), (-0.3, 22.8), (2.6, 24.2), (4, 21.4), s: 0.9pt + ink)
  shape(card-brown, (18.4, 19.6), (20.3, 22.8), (17.4, 24.2), (16, 21.4), s: 0.9pt + ink)
  panel(1.6, 19.6, 16.8, 15, fill: card-brown, s: 1.1pt + ink)
  seg(1.6, 22.2, 18.4, 22.2, 0.6pt + ink)
  panel(4.4, 24.2, 11.2, 5.2, s: 0.8pt + ink)
  inside(4.4, 24.2, 11.2, 5.2, cond([THINGS], weight: 700, size: 7.8pt, track: 0.04em))
  for x in (8, 12) { shape(ink, (x - 1, 32.4), (x + 1, 32.4), (x, 31), s: none); seg(x, 32.2, x, 33.6, 1pt + ink) }
})
// 2. the shelves of a store room: what came from three places stands in boxes of one size
#let shelves = box(width: 20mm, height: 37mm, {
  for x in (0.8, 18.2) { panel(x, 0.6, 1.1, 36, fill: concrete, s: 0.8pt + ink) }
  for (row, y) in (10.4, 21.2, 32).enumerate() {
    panel(0.4, y, 19.3, 1.2, fill: wall-dark, s: 0.8pt + ink)
    for (k, letter) in ("A", "B", "C").enumerate() {
      if row == 0 and k == 2 { continue }
      let x = 2.3 + k * 5.25
      panel(x, y - 7, 4.9, 7, fill: (c.main, c.tint, white).at(k), s: 0.9pt + ink)
      panel(x - 0.25, y - 7.6, 5.4, 1.7, fill: (c.main, c.tint, white).at(k), s: 0.9pt + ink)
      panel(x + 1, y - 4.9, 2.9, 3.4, s: 0.6pt + ink)
      inside(x + 1, y - 4.9, 2.9, 3.4, cond(letter, weight: 700, size: 8pt, track: 0em))
    }
  }
})
// 3. a cube of small cubes, on a stool
#let cubes = box(width: 20mm, height: 36mm, {
  let u = 3.05
  let (dx, dy) = (u * 0.866, u * 0.5)
  // the corner of the cube that is nearest to us
  let (x0, y0) = (10, 11.2)
  for a in range(3) { for b in range(3) {
    // the top, the left side and the right side
    shape(c.tint, (x0 + (a - b) * dx, y0 - (a + b) * dy), (x0 + (a + 1 - b) * dx, y0 - (a + 1 + b) * dy), (x0 + (a - b) * dx, y0 - (a + b + 2) * dy), (x0 + (a - b - 1) * dx, y0 - (a + b + 1) * dy), s: 0.8pt + ink)
    shape(c.main, (x0 - a * dx, y0 - a * dy + b * u), (x0 - (a + 1) * dx, y0 - (a + 1) * dy + b * u), (x0 - (a + 1) * dx, y0 - (a + 1) * dy + (b + 1) * u), (x0 - a * dx, y0 - a * dy + (b + 1) * u), s: 0.8pt + ink)
    shape(c.deep, (x0 + a * dx, y0 - a * dy + b * u), (x0 + (a + 1) * dx, y0 - (a + 1) * dy + b * u), (x0 + (a + 1) * dx, y0 - (a + 1) * dy + (b + 1) * u), (x0 + a * dx, y0 - a * dy + (b + 1) * u), s: 0.8pt + ink)
  } }
  // a plastic stool
  shape(c.deep, (4.6, 22.4), (15.4, 22.4), (17, 35.6), (14.4, 35.6), (13.4, 25.4), (6.6, 25.4), (5.6, 35.6), (3, 35.6), s: 0.9pt + ink)
  panel(3, 20.4, 14, 2.4, fill: c.main, s: 1pt + ink, r: 0.8mm)
})
// 4. three post boxes, one for each city. Every city builds its own shape
#let post-boxes = box(width: 20mm, height: 37mm, {
  let slot(x, y, w) = panel(x, y, w, 0.9, fill: ink, s: none, r: 0.2mm)
  let plate-of(x, y, body) = { panel(x, y, 5, 3.2, s: 0.7pt + ink); inside(x, y, 5, 3.2, cond(body, weight: 700, size: 7pt, track: 0em)) }
  // a box on a post
  panel(2.5, 20, 1.6, 16, fill: concrete, s: 0.8pt + ink)
  panel(0.3, 7.6, 6, 13, fill: white, s: 1.1pt + ink, r: (top: 2.6mm))
  slot(1.5, 11, 3.6); plate-of(0.8, 14, [SIN])
  // a pillar with a round cap
  place(top + left, curve(fill: c.deep, stroke: 1pt + ink, curve.move(pt(6.9, 12.6)), curve.cubic(pt(6.9, 9), pt(13.1, 9), pt(13.1, 12.6)), curve.close(mode: "straight")))
  panel(7.2, 13.6, 5.6, 22.4, fill: c.main, s: 1.1pt + ink)
  panel(6.7, 12.4, 6.6, 1.5, fill: c.deep, s: 1pt + ink, r: 0.3mm)
  panel(6.7, 34.8, 6.6, 1.6, fill: c.deep, s: 1pt + ink, r: 0.3mm)
  slot(8.2, 16.4, 3.6); plate-of(7.5, 19.4, [PEN])
  // a box with a roof, on a post
  panel(16, 16, 1.6, 20, fill: concrete, s: 0.8pt + ink)
  shape(ink, (13.2, 6.4), (16.8, 2.6), (20.2, 6.4), s: 0.8pt + ink)
  panel(13.8, 6.4, 5.9, 10.8, fill: lit, s: 1.1pt + ink)
  slot(15, 8, 3.6); plate-of(14.25, 11.6, [SUB])
})
#let props = (odd-box, shelves, cubes, post-boxes)

#level-cover("A3.4",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (143mm, 9.4mm, 78deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*Found at the foot of the stairs:* a parcel for Penang. It has come down two floors so far. Penang is further than that. Please use the post.],
  facts: (([#practice pages], [of practice, with room to write]), ([SL], [leave this level out and go up to Level 5]), ([A little SQL], [in #number-of("A3.4.3") and #number-of("A3.4.4"), to ask and to join]), ([Checked], [by working out each number in two ways])),
  small: small)

#pagebreak()
#block-page(3, ..swap-notice(4), here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// floor-words: the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("A3", code: false, like: cards-first, moves: [move between words, pictures and SQL], floor-words: (
  ("Ah Boy", [what a boy is often called]), ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("chapteh", [a feathered shuttle to kick]),
  ("ice ball", [shaved ice with syrup]), ("Kakak", [older sister (Malay)]), ("myna", [a bold dark grey bird]), ("Nenek, Paati", [grandmother (Malay, Tamil)])))

#parts(f1, f2, f3, f4)

#pagebreak()
#about-page("A3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 4 in Blk 3: four flats, all of them for HL only, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [Each flat of this level has a program of its own: the backs of the cards, the lists of three estates, the cube of swaps, one book on three machines. The tables, documents and numbers on the pages come out of these programs. What is counted there is counted in two ways, and a program stops if the two differ. A second program works out each answer that can be calculated, and stops if a page gives it away.],
  facts: [Each key plan names the sources of the facts in its flat. The cards, the lists of the estates and the swaps by post are made up for this book, and so are the firms of the questions with their rows and prices. A case that is real has its year on the page. The story of the trains of 2016 is one of them, but the points in its drawing are ours. Our tables are small, so that you can count in them.],
  made: [Typeset with Typst on #dated("blk-3-level-4").])
