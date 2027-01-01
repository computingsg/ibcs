// Blk 5, Level 2: Data structures (syllabus B2.2). The booklet of the level: the cover, the page of the block, the guide to a
// flat, the four flats in order, their key plans for the teacher and a page about the making. The problem set of the level
// is in blk-5-level-6.typ.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/b2-0201.typ" as f1
#import "flats/b2-0202.typ" as f2
#import "flats/b2-0203.typ" as f3
#import "flats/b2-0204.typ" as f4
#show: pages-of.with(foot: [Blk 5, Level 2#sep;Python and Java], title: "Blk 5, Level 2: Data structures", bound: true, edition: "blk-5-level-2")
#let c = blocks.B2
#let small = [Booklet for Blk 5, Level 2, #dated("blk-5-level-2"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "B2.2").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()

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

#level-cover("B2.2",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (62mm, 9.2mm, 250deg),
  notice-body: [*To the resident who joined the queue for the lift in the middle:* that was not joining a queue. It was an insert, and everyone behind you moved back one place. They noticed.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: small)

#pagebreak()
#block-page(5,
  lift: [This lift takes 8 persons. The number was fixed when the lift was made, and it will not grow for your sofa. For something that grows, ask at #number-of("B2.2.1").],
  here: here, gecko: (4, 7, 250deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("B2", floor-words: (
  ("haw flakes", [discs of sweet hawthorn]), ("kueh bahulu", [sponge cakes (Malay)]), ("void deck", [the open ground floor of a block])))

#parts(f1, f2, f3, f4)

#pagebreak()
#about-page("B2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 2 in Blk 5: four flats, and a key plan for each. The problems that mix them are on Level 6.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A listing that a page prints in both languages was run in both, on the same data. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The birds on the poles, the board of stairs and chutes, the borrowed stools, the teams at the court and every list are invented.],
  made: [Typeset with Typst on #dated("blk-5-level-2").])
