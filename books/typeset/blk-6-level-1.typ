// Blk 6, Level 1: One class (syllabus B3.1). The booklet of the level: the cover, the page of the block, the guide to a flat, the
// five flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-6-level-4.typ. Every flat of this level is for SL and HL.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/b3-0101.typ" as f1
#import "flats/b3-0102.typ" as f2
#import "flats/b3-0103.typ" as f3
#import "flats/b3-0104.typ" as f4
#import "flats/b3-0105.typ" as f5
#show: pages-of.with(foot: [Blk 6, Level 1#sep;Python and Java], title: "Blk 6, Level 1: One class", bound: true, edition: "blk-6-level-1")
#let c = blocks.B3
#let small = [Booklet for Blk 6, Level 1, #dated("blk-6-level-1"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "B3.1").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 5 and here.all(k => not flat-of(k).hl), message: "this booklet has five flats, all of them for SL and HL")

// something from each flat, to stand beside its door on the cover
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
// the one-dollar coin that every machine downstairs takes
#let coin = box(width: 11.4mm, height: 11.4mm, {
  place(center + horizon, circle(radius: 5.3mm, fill: c.tint, stroke: 0.9pt + ink))
  place(center + horizon, circle(radius: 4.3mm, stroke: 0.5pt + c.deep))
  place(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 800, size: 10.5pt, [\$1]))
})
// a class box: the name, what an object remembers, what it can do
#let class-card = box(width: 12.8mm, height: 16.6mm, {
  place(top + left, rect(width: 12.8mm, height: 16.6mm, radius: 0.8mm, fill: white, stroke: 0.8pt + ink))
  place(top + left, rect(width: 12.8mm, height: 3.7mm, radius: (top: 0.8mm), fill: c.deep, stroke: 0.8pt + ink))
  place(top + left, dy: 1mm, box(width: 12.8mm, align(center, text(font: "Fira Mono", weight: 700, size: 5pt, fill: white, "Weigher"))))
  for (y, w) in ((5.5, 7.4), (7.2, 8.8), (8.9, 6)) { seg(1.4, y, 1.4 + w, y, 0.6pt + ink) }
  seg(0, 10.4, 12.8, 10.4, 0.7pt + ink)
  for (y, w) in ((12, 9.8), (13.7, 7), (15.2, 8.6)) { seg(1.4, y, 1.4 + w, y, 0.6pt + ink) }
})
// the rocket ride on its stand, with the coin slot
#let rocket = box(width: 11mm, height: 23.8mm, {
  place(top + left, polygon(fill: c.main, stroke: 0.8pt + ink, (5.5mm, 0mm), (8.3mm, 5mm), (2.7mm, 5mm)))
  place(top + left, dx: 2.7mm, dy: 5mm, rect(width: 5.6mm, height: 9.4mm, fill: white, stroke: 0.8pt + ink))
  place(top + left, dx: 4.1mm, dy: 6.5mm, circle(radius: 1.4mm, fill: c.tint, stroke: 0.6pt + ink))
  place(top + left, polygon(fill: c.tint, stroke: 0.8pt + ink, (2.7mm, 10.2mm), (0.3mm, 14.9mm), (2.7mm, 14.4mm)))
  place(top + left, polygon(fill: c.tint, stroke: 0.8pt + ink, (8.3mm, 10.2mm), (10.7mm, 14.9mm), (8.3mm, 14.4mm)))
  place(top + left, dx: 4.9mm, dy: 14.4mm, rect(width: 1.2mm, height: 4.4mm, fill: ink))
  place(top + left, dx: 1mm, dy: 18.8mm, rect(width: 9mm, height: 5mm, radius: 0.6mm, fill: white, stroke: 0.8pt + ink))
  place(top + left, dx: 7.5mm, dy: 20.2mm, rect(width: 0.6mm, height: 2.2mm, radius: 0.3mm, fill: ink))
})
#let props = (
  move(dy: -2mm, coin),
  class-card,
  f3.chair-icon[],
  rocket,
  scale(43%, reflow: true, f5.machine),
)

#level-cover("B3.1",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg),
  notice-body: [*To the resident who says that “the lift” is always full:* this block has two lifts, made from one drawing. Each counts its own passengers. Lift B was empty all morning. The drawing carries nobody.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: small)

#pagebreak()
#block-page(6,
  lift: [This lift has a motor, a brake and four cables. You get the buttons. Please leave the motor to us. What a class shows and what it hides: ask at #number-of("B3.1.5").],
  here: here, gecko: (3, 8, 95deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("B3", floor-words: (
  ("auntie, uncle", [any older adult]), ("bumboat", [a wooden river boat]), ("gasing", [a spinning top (Malay)]),
  ("longkang", [a drain (Malay)]), ("mama shop", [a small shop under a block]), ("void deck", [the open ground floor of a block])))

#parts(f1, f2, f3, f4, f5)

#pagebreak()
#about-page("B3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 1 in Blk 6: five flats, and a key plan for each. The problems that mix them are on Level 4.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A class that a page prints in both languages was run in both, with the same statements. A program reads every class box off the printed code, and the two languages must give the same box. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The mama shop and its row of coin machines, the owner's programs, the technician's tests and every list and number are invented.],
  made: [Typeset with Typst on #dated("blk-6-level-1").])
