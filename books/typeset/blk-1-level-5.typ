// Blk 1, Level 5: Problems. The booklet of the top level: the cover, the four problem sets of the block, their key plans for
// the teacher and a page about the making. Each of the first three sets mixes the flats of one level. The last one mixes the
// whole block, because Level 4 has one flat only. No set has code.
// The two pages of a set face each other.
#import "blocks.typ": *
#import "parties/a1-01.typ" as s1
#import "parties/a1-02.typ" as s2
#import "parties/a1-03.typ" as s3
#import "parties/a1-04.typ" as s4
#show: pages-of.with(foot: [Blk 1, Level 5#sep;Problems], title: "Blk 1, Level 5: Problems", bound: true, edition: "blk-1-level-5")
#let c = blocks.A1
#let small = [Booklet for Blk 1, Level 5, #dated("blk-1-level-5"). #small-print]

// the sections whose sets are in this booklet
#let sets = ("A1.1", "A1.2", "A1.3", "A1.4")
#assert(sets == sets-of(1) and whole-set("A1.4"), message: "this booklet has every set of Blk 1, and the last one is the review of the whole block")

// something from each set, to stand beside its door on the cover: at most 22 mm wide and 38 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let shape(fill, ..points, s: 0.9pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(((x, y)) => (x * 1mm, y * 1mm))))
// 1. the one camera of the telematch, on its three legs
#let camera = box(width: 21mm, height: 33mm, {
  for x in (2.6, 9.4, 16.2) { seg(9.4, 13.6, x, 32.4, 1.5pt + ink) }
  seg(5.4, 25, 13.4, 25, 0.9pt + ink)
  at(8, 11.4, rect(width: 2.8mm, height: 3mm, fill: ink))
  at(2.2, 3.4, rect(width: 13.2mm, height: 8.6mm, radius: 1mm, fill: c.main, stroke: 1pt + ink))
  shape(white, (15.4, 6), (20.4, 3.6), (20.4, 11.8), (15.4, 9.4))
  at(4.4, 5.2, circle(radius: 2.5mm, fill: white, stroke: 0.9pt + ink))
  at(5.7, 6.5, circle(radius: 1.2mm, fill: c.deep))
  at(11.4, 5, circle(radius: 0.9mm, fill: lit, stroke: 0.7pt + ink))
  at(4.4, 0.4, rect(width: 7.6mm, height: 3mm, radius: 0.6mm, fill: white, stroke: 0.9pt + ink))
})
// 2. the board of the hard court on its post, with every bar on
#let board = box(width: 21.6mm, height: 33mm, {
  at(9.7, 16, rect(width: 2.2mm, height: 16mm, fill: wall-dark, stroke: 0.9pt + ink))
  at(4.8, 31.4, rect(width: 12mm, height: 1.6mm, radius: 0.5mm, fill: ink))
  at(0.3, 0.6, rect(width: 21mm, height: 16.6mm, radius: 1.3mm, fill: ink))
  at(2.7, 2.7, s2.digit(("a", "b", "c", "d", "e", "f", "g"), h: 12.4mm))
  at(11.3, 2.7, s2.digit(("a", "b", "c", "d", "e", "f", "g"), h: 12.4mm))
})
// 3. the cool box of the last hour, with the small computer on its lid
#let cool-box = box(width: 21.6mm, height: 27mm, {
  at(1.6, 11.6, rect(width: 18.4mm, height: 14.8mm, radius: (bottom: 1.2mm), fill: white, stroke: 1pt + ink))
  at(0.6, 9, rect(width: 20.4mm, height: 3.6mm, radius: 1mm, fill: c.main, stroke: 1pt + ink))
  for a in range(3) { at(6.2, 14.4, box(width: 9.2mm, height: 9.2mm, align(center + horizon, rotate(a * 60deg, line(length: 9mm, stroke: 1.5pt + c.deep))))) }
  at(5, 3.4, rect(width: 11.6mm, height: 5.6mm, radius: 0.6mm, fill: c.tint, stroke: 0.9pt + ink))
  at(9, 4.7, rect(width: 3.4mm, height: 3.2mm, fill: ink))
  for k in range(5) { at(6.2 + k * 1, 4, circle(radius: 0.28mm, fill: ink)) }
  place(top + left, curve(stroke: 1pt + ink, curve.move((16.6mm, 6.4mm)), curve.cubic((21mm, 6.4mm), (21.4mm, 8mm), (19.4mm, 12.6mm))))
})
// 4. the old handheld, on a low stool
#let game = box(width: 22mm, height: 22mm, {
  at(2.4, 11.4, rect(width: 17.2mm, height: 10.4mm, fill: wall-dark, stroke: 0.9pt + ink))
  at(4.6, 13.6, rect(width: 12.8mm, height: 8.2mm, fill: wall, stroke: 0.7pt + ink))
  at(1.2, 9.8, rect(width: 19.6mm, height: 1.9mm, radius: 0.6mm, fill: wall-dark, stroke: 0.9pt + ink))
  at(0.5, 1, scale(27%, origin: top + left, s4.handheld()))
})
#let props = (camera, board, cool-box, game)

#problems-cover(1, sets: sets,
  tagline: [One mixed set for each level. No question says which flat it is from.],
  props: props,
  gecko: (37mm, 9.4mm, 104deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*Nobody lives on Level 5.* The voices that you hear at night are only the problems from downstairs, getting to know one another. Please do not separate them.],
  facts: (([#(2 * sets.len()) pages], [of problems, with room to write]), ([No code], [you are the computer]), ([Checked twice], [by two different methods])),
  small: small)

#parts(s1, s2, s3, s4)

#pagebreak()
#about-page("A1",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The top level of Blk 1: four problem sets, and a key plan for each. Three sets mix the flats of one level, and the last one mixes the whole block.],
  checks: [The film that goes out live, the board of seven bars, the small computer of the last hour and the old handheld with three instructions of its cartridge are small programs. The numbers, bytes and tables on the pages come out of them, and the picture of the game is drawn dot by dot. A second program works out each answer that can be calculated by a different method. It stops if the two differ, or if a page gives the answer away.],
  facts: [Each key plan names the sources of the facts in its set, at its foot or in a note. The telematch and its film, the board, the small computer, the handheld, its game and its cartridge, the phone, and every time, count and price are invented. No number here is the number of a product that you can buy.],
  words: (([gostan], [to reverse]), ([hard court], [an open games court]), ([sabo], [to set someone up]), ([telematch], [a morning of team games]), ([uncle], [any older man])),
  made: [Typeset with Typst on #dated("blk-1-level-5").])
