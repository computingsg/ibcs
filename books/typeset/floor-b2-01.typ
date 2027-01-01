// Blk B2, floor 01: Fundamentals. The booklet of the floor: the cover, the block, the guide to a flat, the four
// flats in order, the block party, the key plans for the teacher and a page about the making.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/b2-0101.typ" as f1
#import "flats/b2-0102.typ" as f2
#import "flats/b2-0103.typ" as f3
#import "flats/b2-0104.typ" as f4
#import "parties/b2-01.typ" as party
#show: pages-of.with(foot: [Blk B2, floor 01#sep;Python and Java], title: "Blk B2, floor 01: Fundamentals", bound: true, edition: "blk-b2-floor-01")
#let c = blocks.B2
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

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

#floor-cover("B2.1",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg),
  notice-body: [*To the resident who pressed 6:* this block has floors 01 to 05. The lift did not crash. It checked the number, stayed where it was and said sorry. Thank you for testing the edge.],
  facts: (([26 pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: [Booklet for Blk B2, floor 01, #dated("blk-b2-floor-01"). #small-print])

#pagebreak()
#block-opener("B2",
  kicker: [THEME B #h(4pt)·#h(4pt) 5 FLOORS #h(4pt)·#h(4pt) 18 FLATS #h(4pt)·#h(4pt) ABOUT 40 HOURS OF CLASS TIME AT SL, 42 AT HL],
  question: [How do you write a program that works, and that somebody else can still read, test and change?],
  what-for: [Blk B2 is where you write programs. You store data, make decisions, repeat steps, and split a big job into small functions. You write in Python or in Java, and you learn to read both.],
  lift: [A notice put up inside Lift B can be read only inside Lift B. To tell the whole block, use the board at the void deck, or ask at \#01-01.],
  here: ("B2.1.1", "B2.1.2", "B2.1.3", "B2.1.4"), gecko: (79mm, 77.5mm, 80deg),
  small: [Booklet for Blk B2, floor 01, #dated("blk-b2-floor-01"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
#guide-page("B2", floor-words: (
  ("auntie, uncle", [any older adult]), ("malam", [night (Malay)]), ("mooncake", [a Mid-Autumn pastry]),
  ("pax", [persons, on a booking form]), ("void deck", [the open ground floor of a block]), ("zero point", [a jumping game with a rope])))

#pagebreak()
#f1.pages
#pagebreak()
#f2.pages
#pagebreak()
#f3.pages
#pagebreak()
#f4.pages
#pagebreak()
#party.pages
#pagebreak()
#f1.key
#pagebreak()
#f2.key
#pagebreak()
#f3.key
#pagebreak()
#f4.key
#pagebreak()
#party.key

#pagebreak()
#about-page("B2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 01 in Blk B2: four flats, the block party that mixes them, and a key plan for each.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A listing that a page prints in both languages was run in both, on the same data. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The group buy and its prices, the block's chat, the file of packets, the logs of the jumps, the bingo night and every list are invented.],
  made: [Typeset with Typst on #dated("blk-b2-floor-01").])
