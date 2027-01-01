// Blk 6, Level 4: Problems. The booklet of the top level: the cover, the problem sets of Level 1 and Level 2, their key plans for
// the teacher and a page about the making. The second set is for HL only, as every flat of Level 2 is.
// The two pages of a set face each other.
#import "blocks.typ": *
#import "parties/b3-01.typ" as s1
#import "parties/b3-02.typ" as s2
#show: pages-of.with(foot: [Blk 6, Level 4#sep;Problems], title: "Blk 6, Level 4: Problems", bound: true, edition: "blk-6-level-4")
#let c = blocks.B3
#let small = [Booklet for Blk 6, Level 4, #dated("blk-6-level-4"). #small-print]

// the sections whose sets are in this booklet
#let sets = ("B3.1", "B3.2")
#assert(sets == sets-of(6).slice(0, 2), message: "this booklet has the first two sets of Blk 6")

// something from each set, to stand beside its door on the cover: at most 66 mm wide and 38 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
// 1. the two carts of the candy floss, and the cup of sticks between them
#let cart(floss) = box(width: 24mm, height: 33mm, {
  // the candy floss on its stick, in the tub
  seg(12, 9, 12, 16, 1.4pt + ink)
  place(top + left, curve(fill: floss, stroke: 0.9pt + ink, curve.move((8mm, 11mm)), curve.cubic((3.6mm, 10.4mm), (4mm, 5.4mm), (7.6mm, 5.4mm)), curve.cubic((7.4mm, 1mm), (13.4mm, -0.4mm), (14.8mm, 3mm)), curve.cubic((19.4mm, 2.4mm), (20.6mm, 7.4mm), (17.2mm, 8.8mm)), curve.cubic((17.4mm, 11.8mm), (13.4mm, 12.4mm), (12mm, 11.2mm)), curve.cubic((11mm, 12.2mm), (9mm, 12mm), (8mm, 11mm))))
  at(4, 14.4, ellipse(width: 16mm, height: 4mm, fill: white, stroke: 0.9pt + ink))
  at(1.4, 16.8, rect(width: 21.2mm, height: 10.6mm, radius: 0.8mm, fill: floss, stroke: 1pt + ink))
  at(3.4, 19, rect(width: 17.2mm, height: 6mm, radius: 0.5mm, fill: white, stroke: 0.7pt + ink))
  at(3.4, 19, box(width: 17.2mm, height: 6mm, align(center + horizon, cond([CANDY FLOSS], weight: 700, size: 6pt, track: 0.02em))))
  for x in (2.6, 14.4) { at(x, 26, circle(radius: 3.4mm, fill: white, stroke: 1.2pt + ink)); at(x + 2.6, 28.6, circle(radius: 0.8mm, fill: ink)) }
})
#let sticks = box(width: 8mm, height: 15mm, {
  for (x1, x2) in ((1.6, 3), (3.6, 3.6), (5.9, 4.6)) { seg(x1, 0.4, x2, 8, 1pt + ink) }
  place(top + left, polygon(fill: lit, stroke: 0.9pt + ink, (0.6mm, 6.4mm), (7.4mm, 6.4mm), (6.4mm, 14.4mm), (1.6mm, 14.4mm)))
})
#let carts = box(width: 62mm, height: 33mm, { at(0, 0, cart(rgb("#f6b7d2"))); at(26, 18.2, sticks); at(37, 0, cart(rgb("#b5d6f5"))) })
// 2. the mama shop on the last night of the year: the shutter is half down, and the list hangs on it
#let shop = box(width: 60mm, height: 38mm, {
  at(0.6, 6.4, rect(width: 58mm, height: 31.2mm, fill: white, stroke: 1.1pt + ink))
  // what stands on the shelves, below the shutter
  for (k, y) in (28.2, 36.4).enumerate() {
    seg(2.6, y, 56.6, y, 0.9pt + ink)
    for i in range(9) { let w = (4.2, 3, 5, 3.4).at(calc.rem(i + k, 4)); let h = (4.6, 5.6, 3.6, 5).at(calc.rem(i * 3 + k, 4)); at(4 + i * 5.8, y - h, rect(width: w * 1mm, height: h * 1mm, radius: 0.4mm, fill: (c.main, c.tint, white, wall-dark).at(calc.rem(i + 2 * k, 4)), stroke: 0.7pt + ink)) }
  }
  at(0.6, 6.4, rect(width: 58mm, height: 14.6mm, fill: wall-dark, stroke: 1pt + ink))
  for k in range(1, 6) { seg(0.6, 6.4 + k * 2.4, 58.6, 6.4 + k * 2.4, 0.5pt + concrete) }
  at(0, 20.4, rect(width: 59.2mm, height: 1.6mm, radius: 0.6mm, fill: ink))
  // the awning
  for k in range(10) { at(0.2 + k * 5.88, 0.4, rect(width: 5.88mm, height: 6mm, radius: (bottom: 1.8mm), fill: if calc.even(k) { c.main } else { white }, stroke: 0.9pt + ink)) }
  at(21, 9.4, rotate(-2deg, box(width: 19mm, height: 8.6mm, fill: lit, stroke: 0.8pt + ink, align(center + horizon, { set par(leading: 0.36em); hand(size: 8.6pt)[Closed for \ stocktake] }))))
})
#let props = (carts, shop)

#problems-cover(6, sets: sets,
  tagline: [Mixed problems for Level 1 and Level 2. No question says which flat it is from.],
  props: props,
  gecko: (67mm, 9.6mm, 104deg),
  notice-title: [Stocktake of Level 4],
  notice-body: [*Problems:* two sets. *Solutions:* none found. If you find one, please write it down in the space provided.],
  facts: (([#(2 * sets.len()) pages], [of problems, with room to write]), ([Python and Java], [in every set]), ([Checked], [by running the printed code])),
  small: small)

#parts(s1, s2)

#pagebreak()
#about-page("B3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The top level of Blk 6: a problem set for Level 1, a problem set for Level 2, and a key plan for each.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A class that a page prints in both languages was run in both, with the same statements. Where a page draws the classes of its code, a program reads them off that code, and the two languages must agree. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its set, at its foot or in a note. The carts of the candy floss, the mama shop and its machines, the technician and her programs, the scrap dealer and every list and number are invented.],
  words: (([mama shop], [a small shop under a block]), ([sabo], [to set someone up]), ([uncle], [any older man])),
  made: [Typeset with Typst on #dated("blk-6-level-4").])
