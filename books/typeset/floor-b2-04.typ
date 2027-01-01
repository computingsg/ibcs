// Blk B2, floor 04: Algorithms. The booklet of the floor: the cover, the block, the guide to a flat, the five
// flats in order, the block party, the key plans for the teacher and a page about the making.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/b2-0401.typ" as f1
#import "flats/b2-0402.typ" as f2
#import "flats/b2-0403.typ" as f3
#import "flats/b2-0404.typ" as f4
#import "flats/b2-0405.typ" as f5
#import "parties/b2-04.typ" as party
#show: pages-of.with(foot: [Blk B2, floor 04#sep;Python and Java], title: "Blk B2, floor 04: Algorithms", bound: true, edition: "blk-b2-floor-04")
#let c = blocks.B2
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// something from each flat, to stand beside its door on the cover
#let sheet = rotate(-3deg, box(width: 12mm, height: 15mm, fill: white, stroke: 0.5pt + concrete, {
  place(top + center, dy: -0.8mm, circle(radius: 0.8mm, fill: ink))
  place(top + center, dy: 2mm, cond([POTLUCK], weight: 700, size: 5.2pt, track: 0.08em))
  for k in range(5) { place(top + left, dx: 1.6mm, dy: 5.4mm + k * 1.75mm, line(length: (8.6mm, 6.2mm, 7.8mm, 5.2mm, 7mm).at(k), stroke: 0.5pt + concrete)) }
}))
#let sign = box(fill: white, stroke: 0.8pt + ink, radius: 1pt, inset: (x: 1mm, y: 1.2mm), {
  set par(leading: 0.4em)
  set align(center)
  set text(font: "Fira Sans", stretch: 75%, weight: 700, size: 5.7pt)
  [#sym.arrow.l 101 to 109 \ 110 to 119 #sym.arrow.r]
})
#let props = (
  move(dy: -15mm, sheet),
  move(dy: -21mm, sign),
  box({ f3.pair(41, 0.14mm); h(1.1mm); f3.pair(25, 0.14mm) }),
  f4.tingkat(3, total: 3, w: 8mm, th: 3.9mm, num: 5.6pt),
  box({ f5.can(w: 3.5mm, tall: 6.2mm); h(0.5mm); f5.can(w: 3.5mm, tall: 6.2mm); h(0.5mm); f5.can(w: 3.5mm, tall: 6.2mm, fill: c.main) }),
)

#floor-cover("B2.4",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (106mm, 9mm, 68deg),
  notice-body: [*Lost at the party:* one pair of slippers, size 38. If you went home in them, please bring them back. We are asking door by door, so it may take a while.],
  facts: (([36 pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: [Booklet for Blk B2, floor 04, #dated("blk-b2-floor-04"). #small-print])

#pagebreak()
#block-opener("B2",
  kicker: [THEME B #h(4pt)·#h(4pt) 5 FLOORS #h(4pt)·#h(4pt) 18 FLATS #h(4pt)·#h(4pt) ABOUT 40 HOURS OF CLASS TIME AT SL, 42 AT HL],
  question: [How do you write a program that works, and that somebody else can still read, test and change?],
  what-for: [Blk B2 is where you write programs. You store data, make decisions, repeat steps, and split a big job into small functions. You write in Python or in Java, and you learn to read both.],
  lift: [Lift A stops at every floor. Lift B goes to the middle floor first. Residents who want to know which is faster may ask at \#04-02.],
  here: ("B2.4.1", "B2.4.2", "B2.4.3", "B2.4.4", "B2.4.5"), gecko: (67mm, 10.6mm, 58deg),
  small: [Booklet for Blk B2, floor 04, #dated("blk-b2-floor-04"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
#guide-page("B2", floor-words: (
  ("agar-agar", [a firm jelly (Malay)]), ("auntie, uncle", [any older adult]), ("mala", [numbing and spicy (Mandarin)]),
  ("prata", [a flat bread fried on a hot plate]), ("tingkat", [food tins in tiers (Malay)]), ("wet market", [a market for fresh food])))

#pagebreak()
#f1.pages
#pagebreak()
#f2.pages
#pagebreak()
#f3.pages
#pagebreak()
#f4.pages
#pagebreak()
#f5.pages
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
#f5.key
#pagebreak()
#party.key

#pagebreak()
#about-page("B2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 04 in Blk B2: five flats, the block party that mixes them, and a key plan for each.],
  checks: [Every trace, count and output in this booklet came from running the printed code, in Python 3.13 and in Java 21. Where a page prints both languages, the two listings take the same steps in the same order, and they are run on the same data. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The corridor and its 16 doors, the potluck, the slippers, the tingkat, the cans and every list are invented.],
  made: [Typeset with Typst on #dated("blk-b2-floor-04").])
