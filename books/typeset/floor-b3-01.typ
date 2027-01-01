// Blk B3, floor 01: One class. The booklet of the floor: the cover, the block, the guide to a flat, the
// five flats in order, the block party, the key plans for the teacher and a page about the making.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/b3-0101.typ" as f1
#import "flats/b3-0102.typ" as f2
#import "flats/b3-0103.typ" as f3
#import "flats/b3-0104.typ" as f4
#import "flats/b3-0105.typ" as f5
#import "parties/b3-01.typ" as party
#show: pages-of.with(foot: [Blk B3, floor 01#sep;Python and Java], title: "Blk B3, floor 01: One class", bound: true, edition: "blk-b3-floor-01")
#let c = blocks.B3
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// The cover counts its pages of practice from these two lines.
#let here = ("B3.1.1", "B3.1.2", "B3.1.3", "B3.1.4", "B3.1.5")
#let with-party = true
#let of-block = flat-list.filter(x => x.block == "B3")
#let practice = of-block.filter(x => x.code in here).map(x => x.pages).sum() + if with-party { 2 } else { 0 }
#assert(of-block.len() == 10 and estate.find(b => b.id == "B3").floors.len() == 2, message: "the block page says: two floors, ten flats")
#assert(of-block.filter(x => x.code in here).all(x => not x.hl) and of-block.filter(x => x.code not in here).all(x => x.hl), message: "the block page says: floor 01 is for SL and HL, and floor 02 for HL only")
#assert(json("/blueprint/hours.json").blocks.B3 == (sl: 7, hl: 23), message: "the block page says: about 7 hours of class time at SL and 23 at HL")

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

#floor-cover("B3.1",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg),
  notice-body: [*To the resident who says that “the lift” is always full:* this block has two lifts, made from one drawing. Each counts its own passengers. Lift B was empty all morning. The drawing carries nobody.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: [Booklet for Blk B3, floor 01, #dated("blk-b3-floor-01"). #small-print])

#pagebreak()
#block-opener("B3",
  kicker: [THEME B #h(4pt)·#h(4pt) 2 FLOORS #h(4pt)·#h(4pt) 10 FLATS #h(4pt)·#h(4pt) ABOUT 7 HOURS OF CLASS TIME AT SL, 23 AT HL],
  question: [How do you build a program from parts that each look after their own data?],
  what-for: [Blk B3 is where a program becomes a set of objects. Each keeps its own data and does its own jobs. You draw a class, write it, and decide what it hides. Floor 02, for HL, builds one class on another.],
  lift: [This lift has a motor, a brake and four cables. You get the buttons. Please leave the motor to us. What a class shows and what it hides: ask at \#01-05.],
  here: here, gecko: (72mm, 1.9mm, 95deg), title-size: 26pt,
  small: [Booklet for Blk B3, floor 01, #dated("blk-b3-floor-01"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
// The page holds 21 words on 7 rows: the estate's 15 and six of the floor. A word and its meaning must fit on one line of its column.
#guide-page("B3", floor-words: (
  ("auntie, uncle", [any older adult]), ("bumboat", [a wooden river boat]), ("gasing", [a spinning top (Malay)]),
  ("longkang", [a drain (Malay)]), ("mama shop", [a small shop under a block]), ("void deck", [the open ground floor of a block])))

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
#about-page("B3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 01 in Blk B3: five flats, the block party that mixes them, and a key plan for each.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A class that a page prints in both languages was run in both, with the same statements. A program reads every class box off the printed code, and the two languages must give the same box. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The mama shop and its row of coin machines, the owner's programs, the technician's tests, the carts of the block party and every list and number are invented.],
  made: [Typeset with Typst on #dated("blk-b3-floor-01").])
