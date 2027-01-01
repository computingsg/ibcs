// Blk 5, Level 3: Constructs (syllabus B2.3). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the four flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-5-level-6.typ.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/b2-0301.typ" as f1
#import "flats/b2-0302.typ" as f2
#import "flats/b2-0303.typ" as f3
#import "flats/b2-0304.typ" as f4
#show: pages-of.with(foot: [Blk 5, Level 3#sep;Python and Java], title: "Blk 5, Level 3: Constructs", bound: true, edition: "blk-5-level-3")
#let c = blocks.B2
#let small = [Booklet for Blk 5, Level 3, #dated("blk-5-level-3"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "B2.3").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()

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

#level-cover("B2.3",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (88mm, 9.6mm, 300deg),
  notice-body: [*To the resident who presses the button again and again:* one press calls the lift. The other nine are a loop with nothing in its body. The lift comes when its own test says so.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: small)

#pagebreak()
#block-page(5,
  lift: [This lift goes down level by level, in order. It does not choose a level for you, and it does not go round again. For a choice, ask at #number-of("B2.3.2"). For another round, ask at #number-of("B2.3.3").],
  here: here, gecko: (5, 3, 25deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("B2", floor-words: (
  ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("love letters", [thin New Year wafers]),
  ("void deck", [the open ground floor of a block]), ("yusheng", [a raw fish salad, tossed together])))

#parts(f1, f2, f3, f4)

#pagebreak()
#about-page("B2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 3 in Blk 5: four flats, and a key plan for each. The problems that mix them are on Level 6.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A listing that a page prints in both languages was run in both, on the same data. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The program inside the juice machine, the pupils and their counts at the fitness test, the bowls of batter, the notices of the estate office and every list are invented.],
  made: [Typeset with Typst on #dated("blk-5-level-3").])
