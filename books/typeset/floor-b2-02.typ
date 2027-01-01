// Blk B2, floor 02: Data structures. The booklet of the floor: the cover, the block, the guide to a flat, the four
// flats in order, the block party, the key plans for the teacher and a page about the making.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/b2-0201.typ" as f1
#import "flats/b2-0202.typ" as f2
#import "flats/b2-0203.typ" as f3
#import "flats/b2-0204.typ" as f4
#import "parties/b2-02.typ" as party
#show: pages-of.with(foot: [Blk B2, floor 02#sep;Python and Java], title: "Blk B2, floor 02: Data structures", bound: true, edition: "blk-b2-floor-02")
#let c = blocks.B2
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// something from each flat, to stand beside its door on the cover
// two poles of the bird-singing corner: a cage on one, and an empty place on the other
#let cages = box(width: 21.5mm, height: 17.5mm, {
  place(top + left, line(length: 21.5mm, stroke: 1.1pt + ink))
  for (x, drop, kind) in ((0.8mm, 2.4mm, "a bird"), (11.3mm, 4.2mm, none)) {
    place(top + left, dx: x + 4.7mm, line(length: drop, angle: 90deg, stroke: 0.6pt + ink))
    place(top + left, dx: x, dy: drop, f1.cage(kind, w: 9.4mm, ht: 10mm))
  }
})
// the stairs up and the chute down, from the board of the second flat
#let ways = grid(columns: 2, column-gutter: 3mm, align: bottom, f2.stairwell(23mm), f2.chute-pipe(17mm))
// the pile of borrowed stools, as the worked example leaves it
#let stools = f3.pile(f3.D.film.at(3).pile, w: 14.4mm, ht: 10.6mm, d: 3.9mm, size: 5.8pt)
// two bibs on the rail of the court: the front of the line and the team behind it
#let bibs = box(width: 21.5mm, height: 12.5mm, {
  place(top + left, line(length: 21.5mm, stroke: 1.1pt + ink))
  place(top + left, dx: 0.4mm, dy: 0.9mm, f4.bib(f4.D.film.at(3).queue.at(0), w: 10mm, ht: 10.4mm, fill: c.tint))
  place(top + left, dx: 11mm, dy: 0.9mm, f4.bib(f4.D.film.at(3).queue.at(1), w: 10mm, ht: 10.4mm))
})
#let props = (
  move(dy: -20mm, cages),
  ways,
  stools,
  move(dy: -18mm, bibs),
)

#floor-cover("B2.2",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (62mm, 9.2mm, 250deg),
  notice-body: [*To the resident who joined the queue for the lift in the middle:* that was not joining a queue. It was an insert, and everyone behind you moved back one place. They noticed.],
  facts: (([26 pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: [Booklet for Blk B2, floor 02, #dated("blk-b2-floor-02"). #small-print])

#pagebreak()
#block-opener("B2",
  kicker: [THEME B #h(4pt)·#h(4pt) 5 FLOORS #h(4pt)·#h(4pt) 18 FLATS #h(4pt)·#h(4pt) ABOUT 40 HOURS OF CLASS TIME AT SL, 42 AT HL],
  question: [How do you write a program that works, and that somebody else can still read, test and change?],
  what-for: [Blk B2 is where you write programs. You store data, make decisions, repeat steps, and split a big job into small functions. You write in Python or in Java, and you learn to read both.],
  lift: [This lift takes 8 persons. The number was fixed when the lift was made, and it will not grow for your sofa. For something that grows, ask at \#02-01.],
  here: ("B2.2.1", "B2.2.2", "B2.2.3", "B2.2.4"), gecko: (4.5mm, 44mm, 345deg),
  small: [Booklet for Blk B2, floor 02, #dated("blk-b2-floor-02"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
#guide-page("B2", floor-words: (
  ("haw flakes", [discs of sweet hawthorn]), ("kueh bahulu", [sponge cakes (Malay)]), ("void deck", [the open ground floor of a block])))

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
  intro: [The whole of floor 02 in Blk B2: four flats, the block party that mixes them, and a key plan for each.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A listing that a page prints in both languages was run in both, on the same data. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The birds on the poles, the board of stairs and chutes, the borrowed stools, the teams at the court, the fridge and every list are invented.],
  made: [Typeset with Typst on #dated("blk-b2-floor-02").])
