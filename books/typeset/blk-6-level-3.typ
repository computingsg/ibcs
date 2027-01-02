// Blk 6, Level 3: Abstract data types (syllabus B4.1). The booklet of the level: the cover, the page of the block, the guide to
// a flat, the six flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-6-level-4.typ. Every flat of this level is HL only.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/b4-0101.typ" as f1
#import "flats/b4-0102.typ" as f2
#import "flats/b4-0103.typ" as f3
#import "flats/b4-0104.typ" as f4
#import "flats/b4-0105.typ" as f5
#import "flats/b4-0106.typ" as f6
#show: pages-of.with(foot: [Blk 6, Level 3#sep;Python and Java], title: "Blk 6, Level 3: Abstract data types", bound: true, edition: "blk-6-level-3")
#let c = blocks.B4
#let small = [Booklet for Blk 6, Level 3, #dated("blk-6-level-3"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "B4.1").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 6 and here.all(k => flat-of(k).hl), message: "this booklet has six flats, all of them for HL only")

// something from each flat, to stand in its doorway on the cover: at most 13.4 mm wide and 27 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
#let wood = rgb("#e3c08f")

// 1. the 555 book on its string, and the pencil of the shop
#let notebook = box(width: 13.4mm, height: 26mm, {
  ball(6.7, 1.2, 0.8, fill: ink, s: none)
  place(top + left, curve(stroke: 0.8pt + ink, curve.move(pt(6.7, 1.4)), curve.cubic(pt(3.4, 3.4), pt(2.6, 4.6), pt(2.4, 6.4))))
  place(top + left, curve(stroke: 0.8pt + ink, curve.move(pt(6.7, 1.4)), curve.cubic(pt(11, 4), pt(12.4, 7), pt(12.2, 11))))
  at(0.6, 5.4, rotate(-4deg, box(width: 9.6mm, height: 15.4mm, {
    panel(0.5, 0.7, 9.1, 14.7, fill: wall-dark)
    panel(0, 0, 9.1, 14.7, fill: c.main, s: 1pt + ink, r: 0.4mm)
    panel(0, 0, 1.5, 14.7, fill: ink, s: none)
    at(1.5, 2.4, box(width: 7.6mm, height: 5mm, fill: white, stroke: (y: 0.7pt + ink), align(center + horizon, cond([555], weight: 700, size: 12.4pt, fill: c.deep, track: 0em))))
    for k in range(3) { seg(2.8, 9.6 + k * 1.5, 7.8, 9.6 + k * 1.5, 0.7pt + white) }
  })))
  // the pencil hangs from the other end of the string
  panel(11.3, 11, 1.8, 9.6, fill: lit, s: 0.7pt + ink)
  panel(11.3, 11, 1.8, 1.4, fill: c.deep, s: 0.7pt + ink)
  shape(white, (11.3, 20.6), (13.1, 20.6), (12.2, 23.8), s: 0.7pt + ink)
  shape(ink, (11.85, 22.5), (12.55, 22.5), (12.2, 23.8), s: none)
})
// 2. two of the barber's numbered chairs
#let chair(no) = box(width: 6.6mm, height: 18.6mm, {
  for x in (0.9, 5.7) { seg(x, 2, x, 18, 1.2pt + ink) }
  panel(0.4, 0.4, 5.8, 6.4, fill: c.main, s: 0.9pt + ink, r: 0.9mm)
  at(0.4, 0.4, box(width: 5.8mm, height: 6.4mm, align(center + horizon, cond(str(no), weight: 700, size: 13pt, fill: white, track: 0em))))
  panel(0.2, 10, 6.2, 2, fill: c.tint, s: 0.9pt + ink, r: 0.7mm)
  for x in (1.9, 4.7) { seg(x, 12, x, 16.2, 0.9pt + soft-ink) }
})
#let chairs = box(width: 13.4mm, height: 24mm, { at(0, 1, chair(1)); at(6.8, 5.2, chair(2)) })
// 3. the map of a ring line on its post: the newest station closes the ring
#let ring = box(width: 13.4mm, height: 27mm, {
  seg(6.7, 13, 6.7, 26.2, 2pt + ink)
  panel(3.5, 25.4, 6.4, 1.4, fill: ink, s: none, r: 0.5mm)
  panel(0.3, 0.4, 12.8, 13.6, fill: white, s: 1pt + ink, r: 1mm)
  ball(6.7, 7.2, 4.5, fill: none, s: 2.2pt + c.main)
  for k in range(6) { let a = k * 60deg - 90deg; ball(6.7 + 4.5 * calc.cos(a), 7.2 + 4.5 * calc.sin(a), 1.15, fill: if k == 2 { lit } else { white }, s: 0.9pt + ink) }
})
// 4. the strips of wood in their rack, by length
#let strips = box(width: 13.4mm, height: 26.4mm, {
  for (k, h) in (23.6, 19.4, 16, 12.2, 9).enumerate() {
    let x = 0.9 + k * 2.4
    panel(x, 24.6 - h, 2, h, fill: wood, s: 0.8pt + ink)
    seg(x + 0.7, 26 - h, x + 0.7, 17.6, 0.5pt + ink.lighten(45%))
  }
  panel(0.3, 18.4, 12.8, 7.2, fill: c.main, s: 1pt + ink, r: 0.5mm)
  for y in (20.8, 23.2) { seg(0.3, y, 13.1, y, 0.6pt + ink) }
})
// 5. a phone that is full of photos
#let phone = box(width: 12.4mm, height: 24mm, {
  panel(0.4, 0.4, 11.6, 23, fill: ink, r: 1.8mm)
  panel(1.4, 2.6, 9.6, 18.2, fill: white, s: none)
  for r in range(4) { for k in range(2) {
    let (x, y) = (1.8 + k * 4.5, 3 + r * 4.4)
    let (sky, land) = ((c.tint, c.main), (lit.lighten(50%), c.deep), (white, c.main), (c.tint, c.deep)).at(calc.rem(r * 3 + k * 2, 4))
    at(x, y, box(width: 4.1mm, height: 4mm, fill: sky, stroke: 0.6pt + ink, clip: true, {
      place(top + left, polygon(fill: land, pt(0, 4), pt(1.5, 1.7), pt(2.5, 2.9), pt(3.2, 2.1), pt(4.1, 3.4), pt(4.1, 4)))
      place(top + left, dx: 2.6mm, dy: 0.5mm, circle(radius: 0.45mm, fill: ink))
    }))
  } }
  panel(4.2, 21.5, 4, 0.7, fill: white, s: none, r: 0.3mm)
  ball(6.2, 1.5, 0.35, fill: white, s: none)
})
// 6. the bench for the plants, with one free place
#let bench = box(width: 13.4mm, height: 25mm, {
  let pot(x) = { shape(wood, (x - 1.7, 11.4), (x + 1.7, 11.4), (x + 1.2, 15), (x - 1.2, 15), s: 0.8pt + ink); panel(x - 2, 10.6, 4, 1.3, fill: wood, r: 0.2mm) }
  // a cactus in the first place, a plant with leaves in the last
  panel(1.3, 4.4, 2.2, 6.4, fill: c.main, r: 1.1mm)
  place(top + left, curve(stroke: (paint: ink, thickness: 2.6pt, cap: "round"), curve.move(pt(2.6, 8.6)), curve.line(pt(4.5, 8.6)), curve.line(pt(4.5, 6.4))))
  place(top + left, curve(stroke: (paint: c.main, thickness: 1.3pt, cap: "round"), curve.move(pt(3, 8.6)), curve.line(pt(4.5, 8.6)), curve.line(pt(4.5, 6.4))))
  seg(11, 4, 11, 10.8, 1.1pt + ink)
  for (dx, dy, a) in ((-2.9, 2.2, 32deg), (0.1, 1, -32deg), (-2.9, 5.4, 32deg), (0.1, 4.6, -32deg)) { at(11 + dx, dy, rotate(a, ellipse(width: 2.7mm, height: 1.6mm, fill: c.main, stroke: 0.7pt + ink))) }
  pot(2.4); pot(11)
  panel(0.2, 15, 13, 3.4, fill: white, s: 1pt + ink, r: 0.3mm)
  for (k, x) in (2.4, 6.7, 11).enumerate() { at(x - 2, 15, box(width: 4mm, height: 3.4mm, align(center + horizon, cond(str(k), weight: 700, size: 7.6pt, track: 0em)))) }
  for x in (1.2, 12.2) { seg(x, 18.4, x, 24.6, 1.5pt + ink) }
  seg(1.2, 21.6, 12.2, 21.6, 0.8pt + ink)
})
#let props = (notebook, chairs, ring, strips, phone, bench)

#level-cover("B4.1",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (92mm, 9.6mm, 104deg),
  notice-body: [*To the visitor who is looking for #number-of("B4.1.6"):* the residents of this level know only the next door. Ring at #number-of("B4.1.1"), ask, and walk on. Please allow some time.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: small)

#pagebreak()
#block-page(6,
  lift: [This lift goes up, comes down and goes up again, all day. Two residents have been riding since breakfast. How a program knows that it has been round once: ask at #number-of("B4.1.3").],
  here: here, gecko: (2, 8, 95deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("B4", floor-words: (
  ("555 book", [a small pocket notebook]), ("expressway", [a motorway]), ("provision shop", [a small shop for daily needs])))

#parts(f1, f2, f3, f4, f5, f6)

#pagebreak()
#about-page("B4",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 3 in Blk 6: six flats, and a key plan for each. The problems that mix them are on Level 4.],
  checks: [Every output and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A listing that a page prints in both languages was run in both, on the same lists, trees, sets and tables. Each hash table, and each search tree that grows key by key, was built three times: by the printed Python, by the printed Java and by a small model. The three must agree. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, such as the stations and the days on which they opened, the blood groups, and what the lists, trees, sets and tables of the two languages do. The credit book, the barber’s queue, the strips of wood, the photos, the plants and all their numbers are invented.],
  made: [Typeset with Typst on #dated("blk-6-level-3").])
