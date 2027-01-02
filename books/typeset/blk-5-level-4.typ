// Blk 5, Level 4: Algorithms (syllabus B2.4). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the five flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-5-level-6.typ.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/b2-0401.typ" as f1
#import "flats/b2-0402.typ" as f2
#import "flats/b2-0403.typ" as f3
#import "flats/b2-0404.typ" as f4
#import "flats/b2-0405.typ" as f5
#show: pages-of.with(foot: [Blk 5, Level 4#sep;Python and Java], title: "Blk 5, Level 4: Algorithms", bound: true, edition: "blk-5-level-4")
#let c = blocks.B2
#let small = [Booklet for Blk 5, Level 4, #dated("blk-5-level-4"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "B2.4").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()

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

#level-cover("B2.4",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (106mm, 9mm, 68deg),
  notice-body: [*Lost at the potluck:* one pair of slippers, size 38. If you went home in them, please bring them back. We are asking door by door, so it may take a while.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: small)

#pagebreak()
#block-page(5,
  lift: [Lift A stops at every level. Lift B goes to the middle level first. Residents who want to know which is faster may ask at #number-of("B2.4.2").],
  here: here, gecko: (5, 4, 58deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("B2", floor-words: (
  ("cai png", [rice with dishes you pick]), ("catch no ball", [did not understand]), ("agar-agar", [a firm jelly (Malay)]), ("auntie, uncle", [any older adult]), ("mala", [numbing and spicy (Mandarin)]),
  ("prata", [a flat bread fried on a hot plate]), ("tingkat", [food tins in tiers (Malay)]), ("wet market", [a market for fresh food])))

#parts(f1, f2, f3, f4, f5)

#pagebreak()
#about-page("B2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 4 in Blk 5: five flats, and a key plan for each. The problems that mix them are on Level 6.],
  checks: [Every trace, count and output in this booklet came from running the printed code, in Python 3.13 and in Java 21. Where a page prints both languages, the two listings take the same steps in the same order, and they are run on the same data. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The corridor and its 16 doors, the potluck, the slippers, the tingkat, the cans and every list are invented.],
  made: [Typeset with Typst on #dated("blk-5-level-4").])
