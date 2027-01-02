// Blk 6, Level 4: Problems. The booklet of the top level: the cover, the problem set of each level of the block, their key plans for
// the teacher and a page about the making. The second and the third set are for HL only, as every flat of Levels 2 and 3 is.
// The two pages of a set face each other.
#import "blocks.typ": *
#import "parties/b3-01.typ" as s1
#import "parties/b3-02.typ" as s2
#import "parties/b4-01.typ" as s3
#show: pages-of.with(foot: [Blk 6, Level 4#sep;Problems], title: "Blk 6, Level 4: Problems", bound: true, edition: "blk-6-level-4")
#let c = blocks.B3
#let small = [Booklet for Blk 6, Level 4, #dated("blk-6-level-4"). #small-print]

// the sections whose sets are in this booklet
#let sets = ("B3.1", "B3.2", "B4.1")
#assert(sets == sets-of(6), message: "this booklet has every set of Blk 6")

// something from each set, to stand beside its door on the cover: at most 37 mm wide and 38 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
// 1. the two carts of the candy floss, and the cup of sticks between them. They are drawn larger and then made smaller, so the
// label of a cart is set at 7.5 pt and stands at 6
#let cart(floss) = box(width: 24mm, height: 33mm, {
  // the candy floss on its stick, in the tub
  seg(12, 9, 12, 16, 1.4pt + ink)
  place(top + left, curve(fill: floss, stroke: 0.9pt + ink, curve.move((8mm, 11mm)), curve.cubic((3.6mm, 10.4mm), (4mm, 5.4mm), (7.6mm, 5.4mm)), curve.cubic((7.4mm, 1mm), (13.4mm, -0.4mm), (14.8mm, 3mm)), curve.cubic((19.4mm, 2.4mm), (20.6mm, 7.4mm), (17.2mm, 8.8mm)), curve.cubic((17.4mm, 11.8mm), (13.4mm, 12.4mm), (12mm, 11.2mm)), curve.cubic((11mm, 12.2mm), (9mm, 12mm), (8mm, 11mm))))
  at(4, 14.4, ellipse(width: 16mm, height: 4mm, fill: white, stroke: 0.9pt + ink))
  at(1.4, 16.8, rect(width: 21.2mm, height: 10.6mm, radius: 0.8mm, fill: floss, stroke: 1pt + ink))
  at(3.4, 19, rect(width: 17.2mm, height: 6mm, radius: 0.5mm, fill: white, stroke: 0.7pt + ink))
  at(3.4, 19, box(width: 17.2mm, height: 6mm, align(center + horizon, cond([CANDY FLOSS], weight: 700, size: 7.5pt, track: 0.02em))))
  for x in (2.6, 14.4) { at(x, 26, circle(radius: 3.4mm, fill: white, stroke: 1.2pt + ink)); at(x + 2.6, 28.6, circle(radius: 0.8mm, fill: ink)) }
})
#let sticks = box(width: 8mm, height: 15mm, {
  for (x1, x2) in ((1.6, 3), (3.6, 3.6), (5.9, 4.6)) { seg(x1, 0.4, x2, 8, 1pt + ink) }
  place(top + left, polygon(fill: lit, stroke: 0.9pt + ink, (0.6mm, 6.4mm), (7.4mm, 6.4mm), (6.4mm, 14.4mm), (1.6mm, 14.4mm)))
})
#let carts = box(width: 37mm, height: 26.4mm, { let small(body) = scale(80%, origin: top + left, body); at(0, 0, small(cart(rgb("#f6b7d2")))); at(17.8, 0, small(cart(rgb("#b5d6f5")))); at(15.2, 14.6, small(sticks)) })
// 2. the mama shop on the last night of the year: the shutter is half down, and the list hangs on it
#let shop = box(width: 36mm, height: 38mm, {
  at(0.6, 6.4, rect(width: 34.6mm, height: 31.2mm, fill: white, stroke: 1.1pt + ink))
  // what stands on the shelves, below the shutter
  for (k, y) in (28.2, 36.4).enumerate() {
    seg(2.4, y, 33.4, y, 0.9pt + ink)
    for i in range(5) { let w = (4.2, 3, 5, 3.4).at(calc.rem(i + k, 4)); let h = (4.6, 5.6, 3.6, 5).at(calc.rem(i * 3 + k, 4)); at(4 + i * 5.9, y - h, rect(width: w * 1mm, height: h * 1mm, radius: 0.4mm, fill: (c.main, c.tint, white, wall-dark).at(calc.rem(i + 2 * k, 4)), stroke: 0.7pt + ink)) }
  }
  at(0.6, 6.4, rect(width: 34.6mm, height: 14.6mm, fill: wall-dark, stroke: 1pt + ink))
  for k in range(1, 6) { seg(0.6, 6.4 + k * 2.4, 35.2, 6.4 + k * 2.4, 0.5pt + concrete) }
  at(0, 20.4, rect(width: 35.8mm, height: 1.6mm, radius: 0.6mm, fill: ink))
  // the awning
  for k in range(6) { at(0.2 + k * 5.9, 0.4, rect(width: 5.9mm, height: 6mm, radius: (bottom: 1.8mm), fill: if calc.even(k) { c.main } else { white }, stroke: 0.9pt + ink)) }
  at(8.4, 9.4, rotate(-2deg, box(width: 19mm, height: 8.6mm, fill: lit, stroke: 0.8pt + ink, align(center + horizon, { set par(leading: 0.36em); hand(size: 8.6pt)[Closed for \ stocktake] }))))
})
// 3. the rail of the dry cleaner, a ring on two legs, with three pieces on hooks that are free in the picture of the set
#let hook(x, n, piece) = {
  // the hanger: its hook over the rail, and its two shoulders
  at(x - 0.9, 5.6, place(top + left, curve(stroke: 1.1pt + ink, curve.move((0mm, 1.6mm)), curve.cubic((0mm, -0.4mm), (2mm, -0.4mm), (1.8mm, 1.6mm)), curve.cubic((1.7mm, 2.7mm), (0.9mm, 2.5mm), (0.9mm, 4mm)))))
  seg(x, 9.4, x - 4.2, 11.6, 1.1pt + ink)
  seg(x, 9.4, x + 4.2, 11.6, 1.1pt + ink)
  at(x - 5.25, 10.4, piece)
  // the number of the hook, on the rail
  at(x - 2.2, 1.6, circle(radius: 2.2mm, fill: lit, stroke: 0.9pt + ink, inset: 0pt, align(center + horizon, cond(str(n), weight: 700, size: 8pt, track: 0em))))
}
#let shirt = box(width: 10.5mm, height: 20mm, {
  place(top + left, polygon(fill: c.tint, stroke: 0.9pt + ink, (3.6mm, 0mm), (6.9mm, 0mm), (10.5mm, 2.4mm), (10.3mm, 8mm), (8.5mm, 8mm), (8.5mm, 17mm), (2mm, 17mm), (2mm, 8mm), (0.2mm, 8mm), (0mm, 2.4mm)))
  place(top + left, polygon(fill: white, stroke: 0.8pt + ink, (3.4mm, 0mm), (5.25mm, 2.6mm), (7.1mm, 0mm), (6.9mm, 3.4mm), (5.25mm, 2.6mm), (3.6mm, 3.4mm)))
  seg(5.25, 2.6, 5.25, 17, 0.7pt + ink)
  for y in (5.4, 8.6, 11.8) { at(5.7, y, circle(radius: 0.35mm, fill: ink)) }
})
#let dress = box(width: 10.5mm, height: 25mm, {
  place(top + left, polygon(fill: c.main, stroke: 0.9pt + ink, (2.6mm, 0mm), (3.8mm, 0mm), (5.25mm, 2.8mm), (6.7mm, 0mm), (7.9mm, 0mm), (8.3mm, 4.6mm), (7.3mm, 9mm), (10.5mm, 23mm), (0mm, 23mm), (3.2mm, 9mm), (2.2mm, 4.6mm)))
  seg(3.2, 9, 7.3, 9, 1.2pt + ink)
  seg(4.2, 12, 3, 21, 0.6pt + ink)
  seg(6.3, 12, 7.5, 21, 0.6pt + ink)
})
#let trousers = box(width: 10.5mm, height: 25mm, {
  place(top + left, polygon(fill: concrete, stroke: 0.9pt + ink, (2mm, 1.2mm), (8.5mm, 1.2mm), (9.4mm, 22mm), (6.1mm, 22mm), (5.25mm, 8mm), (4.4mm, 22mm), (1.1mm, 22mm)))
  seg(2, 3, 8.5, 3, 0.8pt + ink)
})
#let rail = box(width: 36mm, height: 38mm, {
  // the ring stands on two legs
  for x in (0.6, 35.4) { seg(x, 4.2, x, 37.4, 1.6pt + ink); seg(x - 2, 37.4, x + 2, 37.4, 1.8pt + ink) }
  at(0.6, 1.4, ellipse(width: 34.8mm, height: 5.6mm, stroke: 2pt + ink))
  hook(6.8, 7, shirt)
  hook(18, 8, dress)
  hook(29.2, 9, trousers)
})
#let props = (carts, shop, rail)

#problems-cover(6, sets: sets,
  tagline: [One mixed set for each level. No question says which flat it is from.],
  props: props,
  gecko: (67mm, 9.6mm, 104deg),
  notice-title: [Stocktake of Level 4],
  notice-body: [*Problems:* three sets. *Solutions:* none found. If you find one, please write it down in the space provided.],
  facts: (([#(2 * sets.len()) pages], [of problems, with room to write]), ([Python and Java], [in every set]), ([Checked], [by running the printed code])),
  small: small)

#parts(s1, s2, s3)

#pagebreak()
#about-page("B3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The top level of Blk 6: a problem set for each level below it, and a key plan for each set.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. What a page prints in both languages was run in both, with the same statements. Where a page draws its classes, a program reads them off the code, and the two languages must agree. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its set, at its foot or in a note. The carts of the candy floss, the mama shop and its machines, the technician and her programs, the scrap dealer, the dry cleaner and every list and number are invented.],
  words: (([Deepavali], [the festival of lights (Diwali)]), ([gostan], [to reverse]), ([mama shop], [a small shop under a block]), ([sabo], [to set someone up]), ([uncle], [any older man]), ([zhng], [to upgrade])),
  made: [Typeset with Typst on #dated("blk-6-level-4").])
