// Blk 5, Level 1: Fundamentals (syllabus B2.1). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the four flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-5-level-6.typ.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/b2-0101.typ" as f1
#import "flats/b2-0102.typ" as f2
#import "flats/b2-0103.typ" as f3
#import "flats/b2-0104.typ" as f4
#show: pages-of.with(foot: [Blk 5, Level 1#sep;Python and Java], title: "Blk 5, Level 1: Fundamentals", bound: true, edition: "blk-5-level-1")
#let c = blocks.B2
#let small = [Booklet for Blk 5, Level 1, #dated("blk-5-level-1"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "B2.1").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()

// something from each flat, to stand beside its door on the cover
// a box of four mooncakes, left at the door
#let cake-box = box(fill: c.tint, stroke: 0.8pt + ink, radius: 2pt, inset: 1.1mm,
  grid(columns: 2, gutter: 0.6mm, f1.mooncake(r: 3mm), f1.mooncake(r: 3mm, fill: white), f1.mooncake(r: 3mm, fill: white), f1.mooncake(r: 3mm)))
// the first line of the block's chat
#let chat = scale(66%, reflow: true, box(width: 34mm, align(center, f2.bubble("Slippers gone!"))))
// the file of packets, pinned up as it was typed
#let file = rotate(2.5deg, box({
  f3.sheet(("10", "8", "$20", "", "ten", "6"), w: 19mm, row-h: 3mm, size: 6.6pt)
  place(top + right, dx: -1.3mm, dy: -0.9mm, circle(radius: 0.8mm, fill: ink))
}))
// the rope of zero point, a chain of rubber bands, hung up between two nails
#let rope = box(width: 21mm, height: 7.5mm, {
  let band = ellipse(width: 3mm, height: 1.3mm, stroke: 0.7pt + ink, fill: white)
  let (n, span, sag) = (9, 18.6mm, 4.6mm)
  for j in range(n) {
    let t = (j + 0.5) / n
    let slope = calc.atan2(span / 1mm, sag * 4 * (1 - 2 * t) / 1mm)
    place(top + left, dx: 1.2mm + t * span - 1.5mm, dy: 1mm + sag * 4 * t * (1 - t) - 0.65mm, rotate(slope, band))
  }
  place(top + left, dx: 0.5mm, dy: 0.1mm, circle(radius: 0.7mm, fill: ink))
  place(top + left, dx: 1.2mm + span - 0.7mm, dy: 0.1mm, circle(radius: 0.7mm, fill: ink))
})
#let props = (
  cake-box,
  move(dy: -23mm, chat),
  move(dy: -9mm, file),
  move(dy: -19mm, rope),
)

#level-cover("B2.1",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg),
  notice-body: [*To the resident who pressed 7:* this block has Levels 1 to 6. The lift did not crash. It checked the number, stayed where it was and said sorry. Thank you for testing the edge.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: small)

#pagebreak()
#block-page(5,
  lift: [A notice put up inside Lift B can be read only inside Lift B. To tell the whole block, use the board at the void deck, or ask at #number-of("B2.1.1").],
  here: here, gecko: (5, 6, 80deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("B2", floor-words: (
  ("auntie, uncle", [any older adult]), ("malam", [night (Malay)]), ("mooncake", [a Mid-Autumn pastry]),
  ("pax", [persons, on a booking form]), ("void deck", [the open ground floor of a block]), ("zero point", [a jumping game with a rope])))

#parts(f1, f2, f3, f4)

#pagebreak()
#about-page("B2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 1 in Blk 5: four flats, and a key plan for each. The problems that mix them are on Level 6.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A listing that a page prints in both languages was run in both, on the same data. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The group buy and its prices, the block's chat, the file of packets, the logs of the jumps and every list are invented.],
  made: [Typeset with Typst on #dated("blk-5-level-1").])
