// Blk B2, floor 03: Constructs. The booklet of the floor: the cover, the block, the guide to a flat, the four
// flats in order, the block party, the key plans for the teacher and a page about the making.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/b2-0301.typ" as f1
#import "flats/b2-0302.typ" as f2
#import "flats/b2-0303.typ" as f3
#import "flats/b2-0304.typ" as f4
#import "parties/b2-03.typ" as party
#show: pages-of.with(foot: [Blk B2, floor 03#sep;Python and Java], title: "Blk B2, floor 03: Constructs", bound: true, edition: "blk-b2-floor-03")
#let c = blocks.B2
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// something from each flat, to stand beside its door on the cover
// four oranges and the cup that they fill, from the machine of the first flat
#let juice = grid(columns: 2, column-gutter: 1.8mm, align: bottom, f1.four-oranges, f1.cup-pic())
// the first gate of the chain at the fitness test, pinned up: its test, and the grade behind it
#let a-gate = rotate(-2deg, box(width: 19mm, {
  let g = f2.D.chain.at(0)
  f2.gate("situps " + g.op + " " + g.n, g.grade, state: "true", size: 6.4pt)
  place(top + center, dy: -1mm, circle(radius: 0.8mm, fill: ink))
}))
// the bowl of batter before the first love letter and after the last one
#let bowls = grid(columns: 2, column-gutter: 1.6mm, align: bottom, f3.bowl-pic(f3.D.film.first().batter, w: 9.4mm, ht: 10.6mm), f3.bowl-pic(f3.D.film.last().batter, w: 9.4mm, ht: 10.6mm))
// the notice of the fourth flat, with the letter that an uncle circled
#let slip = rotate(2deg, box(fill: white, stroke: 0.8pt + ink, inset: (x: 2mm, top: 2.7mm, bottom: 1.9mm), {
  set text(font: "Fira Sans", weight: 600, size: 8.4pt)
  [1 lift]
  h(1mm)
  box({ [s]; place(center + horizon, dy: 0.45mm, circle(radius: 1.7mm, stroke: 0.9pt + c.deep)) })
  h(1.5mm)
  [closed]
  place(top + left, dx: -0.6mm, dy: -3.4mm, circle(radius: 0.8mm, fill: ink))
}))
#let props = (
  juice,
  move(dy: -20mm, a-gate),
  bowls,
  move(dy: -21mm, slip),
)

#floor-cover("B2.3",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (88mm, 9.6mm, 300deg),
  notice-body: [*To the resident who presses the button again and again:* one press calls the lift. The other nine are a loop with nothing in its body. The lift comes when its own test says so.],
  facts: (([28 pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: [Booklet for Blk B2, floor 03, #dated("blk-b2-floor-03"). #small-print])

#pagebreak()
#block-opener("B2",
  kicker: [THEME B #h(4pt)·#h(4pt) 5 FLOORS #h(4pt)·#h(4pt) 18 FLATS #h(4pt)·#h(4pt) ABOUT 40 HOURS OF CLASS TIME AT SL, 42 AT HL],
  question: [How do you write a program that works, and that somebody else can still read, test and change?],
  what-for: [Blk B2 is where you write programs. You store data, make decisions, repeat steps, and split a big job into small functions. You write in Python or in Java, and you learn to read both.],
  lift: [This lift goes down floor by floor, in order. It does not choose a floor for you, and it does not go round again. For a choice, ask at \#03-02. For another round, ask at \#03-03.],
  here: ("B2.3.1", "B2.3.2", "B2.3.3", "B2.3.4"), gecko: (29.5mm, 36.5mm, 25deg),
  small: [Booklet for Blk B2, floor 03, #dated("blk-b2-floor-03"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
#guide-page("B2", floor-words: (
  ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("love letters", [thin New Year wafers]),
  ("void deck", [the open ground floor of a block]), ("yusheng", [a raw fish salad, tossed together])))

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
  intro: [The whole of floor 03 in Blk B2: four flats, the block party that mixes them, and a key plan for each.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A listing that a page prints in both languages was run in both, on the same data. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The program inside the juice machine, the pupils and their counts at the fitness test, the bowls of batter, the notices of the estate office, the game of pass the parcel and every list are invented.],
  made: [Typeset with Typst on #dated("blk-b2-floor-03").])
