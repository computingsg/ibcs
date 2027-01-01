// Blk 5, Level 6: Problems. The booklet of the top level: the cover, the five problem sets of the block, their key plans for the
// teacher and a page about the making. Each of the first four sets mixes the flats of one level. The last one mixes the whole
// block, because Level 5 has one flat only.
// The two pages of a set face each other.
#import "blocks.typ": *
#import "parties/b2-01.typ" as s1
#import "parties/b2-02.typ" as s2
#import "parties/b2-03.typ" as s3
#import "parties/b2-04.typ" as s4
#import "parties/b2-05.typ" as s5
#import "flats/b2-0403.typ": pair
#show: pages-of.with(foot: [Blk 5, Level 6#sep;Problems], title: "Blk 5, Level 6: Problems", bound: true, edition: "blk-5-level-6")
#let c = blocks.B2
#let small = [Booklet for Blk 5, Level 6, #dated("blk-5-level-6"). #small-print]

// the sections whose sets are in this booklet
#let sets = ("B2.1", "B2.2", "B2.3", "B2.4", "B2.5")
#assert(sets == sets-of(5) and whole-set("B2.5"), message: "this booklet has every set of Blk 5, and the last one is the review of the whole block")

// something from each set, to stand beside its door on the cover: at most 13.8 mm wide and 38 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
// 1. three balls of the bingo night
#let ball(n, x, y, fill) = at(x, y, circle(radius: 3.3mm, fill: fill, stroke: 0.9pt + ink, inset: 0pt, align(center + horizon, box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.6pt + ink, align(center + horizon, text(font: "Fira Sans", weight: 800, size: 6.4pt, str(n)))))))
#let balls = box(width: 13.8mm, height: 12.8mm, { ball(8, 3.6, 0.4, white); ball(36, 0.2, 6, c.main); ball(71, 7, 6, c.tint) })
// 2. the community fridge, which has no lock
#let fridge = box(width: 13.4mm, height: 31mm, {
  for x in (2, 9.4) { at(x, 29.4, rect(width: 2mm, height: 1.6mm, fill: ink)) }
  at(0.5, 0.5, rect(width: 12.4mm, height: 29mm, radius: 1.3mm, fill: white, stroke: 1.1pt + ink))
  seg(0.5, 10.6, 12.9, 10.6, 1pt + ink)
  for (y, h) in ((3.6, 4.4), (13, 8)) { at(2, y, rect(width: 1.1mm, height: h * 1mm, radius: 0.5mm, fill: ink)) }
  at(4.6, 13.4, rotate(-3deg, box(width: 7mm, height: 8.4mm, fill: c.tint, stroke: 0.6pt + ink, align(center + horizon, { set par(leading: 0.34em); text(font: "Fira Sans", stretch: 75%, weight: 700, size: 5.9pt)[TAKE \ ONE, \ LEAVE \ ONE] }))))
  at(7, 12.4, circle(radius: 0.8mm, fill: c.deep))
})
// 3. the parcel, with its bow
#let present = box(width: 13.8mm, height: 16.4mm, {
  for (a, b) in ((2.4, 1), (11.4, -1)) { place(top + left, curve(fill: c.main, stroke: 0.8pt + ink, curve.move((6.9mm, 3.8mm)), curve.cubic((a * 1mm, -1mm), ((a - b * 1.4) * 1mm, 4.4mm), (6.9mm, 3.8mm)))) }
  at(0.7, 3.8, s3.parcel(w: 12.4mm))
})
// 4. two pairs from the mess at the door
#let slippers = box(width: 13.8mm, height: 16mm, { at(4.8, 0.4, rotate(14deg, pair(38, 0.17mm, fill: c.main))); at(0.6, 7.4, rotate(-8deg, pair(42, 0.17mm))) })
// 5. the time capsule: a tube with a lid, and its tag on a string
#let capsule = box(width: 13.8mm, height: 31mm, {
  at(0.5, 1, rect(width: 9.6mm, height: 29.6mm, radius: (top: 4.8mm, bottom: 1.2mm), fill: c.tint, stroke: 1.1pt + ink))
  seg(0.5, 9.4, 10.1, 9.4, 1.1pt + ink)
  seg(0.5, 11, 10.1, 11, 0.7pt + c.deep)
  seg(10.1, 9.8, 11.2, 14.2, 0.6pt + ink)
  at(6.2, 14, rotate(5deg, box(fill: white, stroke: 0.7pt + ink, radius: 0.6mm, inset: (x: 0.8mm, y: 0.9mm), { set par(leading: 0.35em); set align(center); text(font: "Fira Sans", stretch: 75%, weight: 700, size: 6.2pt)[OPEN \ AT 50] })))
})
#let props = (balls, fridge, present, slippers, capsule)

#problems-cover(5, sets: sets,
  tagline: [One mixed set for each level. No question says which flat it is from.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg),
  notice-body: [*To the resident who rode straight to the top:* the lift did as you asked. The problems up here will ask about Levels 1 to 5. The stairs down are on your left.],
  facts: (([#(2 * sets.len()) pages], [of problems, with room to write]), ([Python and Java], [in every set]), ([Checked], [by running the printed code])),
  small: small)

#parts(s1, s2, s3, s4, s5)

#pagebreak()
#about-page("B2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The top level of Blk 5: five problem sets, and a key plan for each. Four sets mix the flats of one level, and the last one mixes the whole block.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A listing that a page prints in both languages was run in both, on the same data. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its set, at its foot or in a note. The bingo night, what the volunteer finds in the fridge, the game of pass the parcel, the slippers at the door, the time capsule and every list are invented.],
  words: (([auntie, uncle], [any older adult]), ([gostan], [to reverse]), ([sabo], [to set someone up]), ([void deck], [the open ground floor of a block]), ([zhng], [to upgrade])),
  made: [Typeset with Typst on #dated("blk-5-level-6").])
