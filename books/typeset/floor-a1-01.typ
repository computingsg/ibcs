// Blk A1, floor 01: Hardware. The booklet of the floor: the cover, the block, the guide to a flat, the
// nine flats in order, the block party, the key plans for the teacher and a page about the making.
// Two of its flats are HL only: #01-03 and #01-06. No flat of this floor has code.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/a1-0101.typ" as f1
#import "flats/a1-0102.typ" as f2
#import "flats/a1-0103.typ" as f3
#import "flats/a1-0104.typ" as f4
#import "flats/a1-0105.typ" as f5
#import "flats/a1-0106.typ" as f6
#import "flats/a1-0107.typ" as f7
#import "flats/a1-0108.typ" as f8
#import "flats/a1-0109.typ" as f9
#import "parties/a1-01.typ" as party
#show: pages-of.with(foot: [Blk A1, floor 01#sep;Hardware], title: "Blk A1, floor 01: Hardware", bound: true, edition: "blk-a1-floor-01")
#let c = blocks.A1
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// The cover counts its pages of practice from these two lines.
#let here = range(1, 10).map(k => "A1.1." + str(k))
#let with-party = true
#let of-block = flat-list.filter(x => x.block == "A1")
#let practice = of-block.filter(x => x.code in here).map(x => x.pages).sum() + if with-party { 2 } else { 0 }
#assert(of-block.len() == 22 and estate.find(b => b.id == "A1").floors.len() == 4, message: "the block page says: four floors, 22 flats")
#assert(of-block.filter(x => x.code in here and x.hl).map(x => x.code) == ("A1.1.3", "A1.1.6"), message: "the page about the making says: two of the nine flats are HL only")
#assert(json("/blueprint/hours.json").blocks.A1 == (sl: 11, hl: 18), message: "the block page says: about 11 hours of class time at SL and 18 at HL")

// something from each flat, to stand in its doorway on the cover: at most 13.4 mm wide and 27 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))

// 1. a player of the CPU crew, behind the board of a register
#let player = box(width: 12.4mm, height: 26mm, {
  for x in (4.4, 6.6) { at(x, 18.4, rect(width: 1.5mm, height: 6.4mm, fill: ink)) }
  for x in (3.4, 6.6) { at(x, 24.2, rect(width: 2.6mm, height: 1.5mm, radius: (top: 0.7mm), fill: ink)) }
  at(3.7, 2.2, circle(radius: 2.5mm, fill: white, stroke: 0.8pt + ink))
  shape(c.main, (3.3, 4.1), (3.7, 2), (5.2, 0.8), (7.2, 0.8), (8.7, 2), (9.1, 4.1))
  for x in (5.1, 6.7) { at(x, 4.9, circle(radius: 0.28mm, fill: ink)) }
  at(0.3, 7.9, rect(width: 11.8mm, height: 11mm, radius: 0.7mm, fill: white, stroke: 1pt + ink))
  at(0.3, 7.9, rect(width: 11.8mm, height: 4.3mm, radius: (top: 0.7mm), fill: ink))
  inside(0.3, 7.9, 11.8, 4.3, text(font: "Fira Sans", weight: 800, size: 7.6pt, fill: white)[PC])
  inside(0.3, 12.2, 11.8, 6.7, text(font: "Fira Mono", weight: 700, size: 12pt)[4])
  for x in (-0.3, 10.7) { at(x, 14, circle(radius: 1mm, fill: white, stroke: 0.7pt + ink)) }
})
// 2. a crowd of children, one flag each
#let crowd = box(width: 13mm, height: 26mm, for r in range(5) { for k in range(3) {
  let (x, y) = (0.5 + k * 4.1 + calc.rem(r, 2) * 0.4, 2.6 + r * 4.7)
  at(x + 0.1, y + 1.4, rect(width: 1.9mm, height: 2.5mm, radius: (top: 0.8mm), fill: ink))
  at(x + 0.15, y - 0.5, circle(radius: 0.9mm, fill: white, stroke: 0.6pt + ink))
  seg(x + 2.4, y - 2.2, x + 2.4, y + 2.6, 0.6pt + ink)
  shape(if calc.rem(r + k, 2) == 0 { c.main } else { white }, (x + 2.4, y - 2.2), (x + 4.1, y - 1.5), (x + 2.4, y - 0.7), s: 0.5pt + ink)
} })
// 3. the rubber stamp, and the wristband that it has just marked
#let five-star(x, y, r, fill) = place(top + left, polygon(fill: fill, stroke: 0.5pt + ink, ..range(10).map(i => {
  let a = -90deg + i * 36deg
  let q = if calc.even(i) { r } else { r * 0.42 }
  pt(x + q * calc.cos(a), y + q * calc.sin(a))
})))
#let stamp = box(width: 13mm, height: 23.5mm, {
  at(4, 0.3, ellipse(width: 5mm, height: 5.4mm, fill: c.main, stroke: 0.9pt + ink))
  shape(c.main, (5.5, 5.2), (7.5, 5.2), (8.3, 11.2), (4.7, 11.2), s: 0.9pt + ink)
  at(1.2, 11.2, rect(width: 10.6mm, height: 3.4mm, radius: (top: 0.8mm), fill: c.main, stroke: 0.9pt + ink))
  at(1.9, 14.6, rect(width: 9.2mm, height: 1.3mm, fill: ink))
  at(0.3, 18.4, rect(width: 12.4mm, height: 4.8mm, radius: 1.2mm, fill: white, stroke: 0.9pt + ink))
  for k in range(3) { five-star(3 + k * 3.5, 20.9, 1.5, c.deep) }
})
// 4. the waist pouch with its three pockets: what the player used last sticks out of it
#let pouch = box(width: 13.4mm, height: 24.6mm, {
  at(5.9, 0.2, circle(radius: 0.8mm, fill: ink))
  place(top + left, curve(stroke: 1.5pt + ink, curve.move(pt(0.8, 14.6)), curve.cubic(pt(-0.6, 7), pt(5.6, 5.4), pt(6.7, 1.4)), curve.cubic(pt(7.8, 5.4), pt(14, 7), pt(12.6, 14.6))))
  // a ball, a spoon and the end of a rope
  at(1.3, 11.1, circle(radius: 2mm, fill: white, stroke: 0.8pt + ink))
  seg(6.7, 9.4, 6.7, 15, 1.4pt + ink)
  at(5.3, 6.2, ellipse(width: 2.8mm, height: 4mm, fill: white, stroke: 0.8pt + ink))
  place(top + left, curve(stroke: 1.3pt + c.deep, curve.move(pt(9.4, 15)), curve.cubic(pt(8.4, 10), pt(12, 9.4), pt(11.4, 13.4))))
  at(0.4, 14.2, rect(width: 12.6mm, height: 9.8mm, radius: (top: 1mm, bottom: 2.4mm), fill: c.main, stroke: 0.9pt + ink))
  for x in (4.6, 8.8) { seg(x, 15.6, x, 24, 0.8pt + ink) }
  seg(0.4, 16.2, 13, 16.2, 1pt + ink)
})
// 5. five cards on a post, in the order in which they are carried out
#let card-post = box(width: 13mm, height: 26.4mm, {
  at(5.9, 1, rect(width: 1.2mm, height: 25mm, fill: ink))
  for (k, (word, turn)) in (("LOAD 8", -2deg), ("SUB 9", 1.5deg), ("ADD 10", -1deg), ("STORE 11", 2deg), ("HALT", -1.5deg)).enumerate() {
    at(0.5, 0.6 + k * 4.9, rotate(turn, rect(width: 12mm, height: 4.2mm, radius: 0.5mm, inset: 0pt, fill: if k == 1 { c.tint } else { white }, stroke: 0.8pt + ink, align(center + horizon, text(font: "Fira Mono", weight: 700, size: 5.6pt, word)))))
  }
})
// 6. the tap of the water relay, and the bucket under it
#let tap = box(width: 13mm, height: 26.4mm, {
  at(0.9, 3.4, rect(width: 2mm, height: 22.6mm, fill: white, stroke: 0.9pt + ink))
  at(0.9, 3.4, rect(width: 8.6mm, height: 2.2mm, radius: (right: 0.9mm), fill: white, stroke: 0.9pt + ink))
  at(7.3, 5.4, rect(width: 2.2mm, height: 2.4mm, fill: white, stroke: 0.9pt + ink))
  seg(4.9, 1.2, 4.9, 3.4, 1.3pt + ink)
  seg(2.9, 1.1, 6.9, 1.1, 1.7pt + c.deep)
  for (y, s) in ((8.5, 1), (11.5, 0.75)) { place(top + left, curve(fill: c.deep, curve.move(pt(8.4, y)), curve.cubic(pt(8.4 + 1.3 * s, y + 1.7 * s), pt(8.4 + 0.7 * s, y + 2.5 * s), pt(8.4, y + 2.5 * s)), curve.cubic(pt(8.4 - 0.7 * s, y + 2.5 * s), pt(8.4 - 1.3 * s, y + 1.7 * s), pt(8.4, y)))) }
  place(top + left, curve(stroke: 0.8pt + ink, curve.move(pt(4.6, 17)), curve.cubic(pt(5.4, 12.6), pt(11.4, 12.6), pt(12.2, 17))))
  shape(c.main, (4.2, 17), (12.6, 17), (11.6, 26), (5.2, 26), s: 0.9pt + ink)
  at(4.2, 16.2, ellipse(width: 8.4mm, height: 1.7mm, fill: c.tint, stroke: 0.9pt + ink))
})
// 7. the films of the telematch: a cassette from 1998, a disc, and a drive without a moving part
#let films = box(width: 13.4mm, height: 24mm, {
  at(0.9, 4.7, circle(radius: 5.1mm, fill: white, stroke: 0.9pt + ink))
  at(4.1, 7.9, circle(radius: 1.9mm, fill: c.tint, stroke: 0.7pt + ink))
  at(5.3, 9.1, circle(radius: 0.7mm, fill: ink))
  at(8.4, 6.4, rotate(9deg, rect(width: 4.2mm, height: 8.4mm, radius: 0.5mm, fill: c.main, stroke: 0.9pt + ink, inset: 0pt, align(center + horizon, rotate(-90deg, reflow: true, text(font: "Fira Sans", weight: 800, size: 5.4pt, fill: white)[SSD])))))
  at(0.3, 15, rect(width: 12.8mm, height: 8.6mm, radius: 0.6mm, fill: ink))
  at(1.3, 15.8, rect(width: 10.8mm, height: 2.5mm, fill: white))
  inside(1.3, 15.8, 10.8, 2.5, text(font: "Fira Sans", weight: 700, size: 5.6pt)[1998])
  for x in (1.9, 7.9) { at(x, 19.1, circle(radius: 1.8mm, fill: white)); at(x + 1.1, 20.2, circle(radius: 0.7mm, fill: ink)) }
})
// 8. the suitcase: everything went in, nearly
#let suitcase = box(width: 13.4mm, height: 18.6mm, {
  at(4.3, 0.5, rect(width: 4.8mm, height: 3.2mm, radius: (top: 1.1mm), stroke: 1.4pt + ink))
  place(top + left, curve(fill: c.main, stroke: 1pt + ink, curve.move(pt(0.6, 4.6)), curve.cubic(pt(3, 2.6), pt(10.4, 2.6), pt(12.8, 4.6)), curve.cubic(pt(13.9, 8), pt(13.9, 13.6), pt(12.8, 17.2)), curve.line(pt(0.6, 17.2)), curve.cubic(pt(-0.5, 13.6), pt(-0.5, 8), pt(0.6, 4.6))))
  for x in (2.9, 8.9) { at(x, 3.2, rect(width: 1.6mm, height: 14mm, fill: white, stroke: 0.7pt + ink)); at(x - 0.3, 9.4, rect(width: 2.2mm, height: 2mm, radius: 0.3mm, fill: ink)) }
  // a sock that did not fit
  place(top + left, curve(fill: white, stroke: 0.8pt + ink, curve.move(pt(5.2, 15.4)), curve.line(pt(8, 15.4)), curve.line(pt(8, 17)), curve.cubic(pt(8.2, 18.5), pt(4.6, 18.9), pt(3.6, 18.3)), curve.cubic(pt(2.8, 17.6), pt(4.2, 17), pt(5.2, 16.8)), curve.close()))
})
// 9. a cloud on a string, to let
#let cloud = box(width: 13.4mm, height: 26.4mm, {
  place(top + left, curve(fill: white, stroke: 0.9pt + ink, curve.move(pt(2.6, 8.8)), curve.cubic(pt(-0.7, 8.6), pt(-0.2, 4.6), pt(2.4, 4.8)), curve.cubic(pt(2.4, 1.2), pt(6.6, -0.2), pt(8.2, 2.8)), curve.cubic(pt(10.6, 1.6), pt(12.2, 3.8), pt(11.2, 5.2)), curve.cubic(pt(13.9, 5.2), pt(13.8, 8.8), pt(11, 8.8)), curve.close()))
  place(top + left, curve(stroke: 0.7pt + ink, curve.move(pt(6.7, 8.8)), curve.cubic(pt(8.4, 12), pt(5, 14.4), pt(6.7, 17.8))))
  at(0.7, 17.8, rotate(-3deg, rect(width: 12mm, height: 7mm, radius: 0.6mm, inset: 0pt, fill: c.main, stroke: 0.9pt + ink, align(center + horizon, { set par(leading: 0.25em); text(font: "Fira Sans", stretch: 85%, weight: 800, size: 6.6pt, fill: white)[FOR \ RENT] }))))
})
#let props = (player, crowd, stamp, pouch, card-post, tap, films, scale(93%, reflow: true, suitcase), cloud)

#floor-cover("A1.1",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (146mm, 9.6mm, 104deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the residents of floor 01:* everything here is hardware. In doubt? Kick it: hardware is what hurts your toe. Please do not test the lift.],
  facts: (([#practice pages], [of practice, with room to write]), ([No code], [you are the computer]), ([Checked], [by running each game as a program])),
  small: [Booklet for Blk A1, floor 01, #dated("blk-a1-floor-01"). #small-print])

#pagebreak()
#block-opener("A1",
  kicker: [THEME A #h(4pt)·#h(4pt) 4 FLOORS #h(4pt)·#h(4pt) 22 FLATS #h(4pt)·#h(4pt) ABOUT 11 HOURS OF CLASS TIME AT SL, 18 AT HL],
  question: [What happens inside a computer when it runs a program?],
  what-for: [Blk A1 is the machine itself: its parts, how 0s and 1s hold everything, how many programs share it, and how code becomes something that a CPU can run.],
  lift: [This lift is fast and takes eight. The stairs are slow and take everyone. Why a computer also needs both: ask at \#01-04.],
  here: here, gecko: (72mm, 1.9mm, 95deg), floor-columns: (1.6fr, 1.14fr, 1.1fr, 0.76fr), small-gap: 2mm,
  small: [Booklet for Blk A1, floor 01, #dated("blk-a1-floor-01"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
// The page holds 21 words on 7 rows: the estate's 15 and six of the floor. A word and its meaning must fit on one line of its column.
#guide-page("A1", code: false, floor-words: (
  ("Blk", [short for Block (of flats)]), ("hard court", [an open games court]), ("loudhailer", [a megaphone]), ("telematch", [a morning of team games])))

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
#f6.pages
#pagebreak()
#f7.pages
#pagebreak()
#f8.pages
#pagebreak()
#f9.pages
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
#f6.key
#pagebreak()
#f7.key
#pagebreak()
#f8.key
#pagebreak()
#f9.key
#pagebreak()
#party.key

#pagebreak()
#about-page("A1",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 01 in Blk A1: nine flats, the block party that mixes them, and a key plan for each.],
  checks: [Each game of this floor was written as a small program: the crew with its boards and pails, the forty children, the pouch, the relay, the row of caps, the week of a busy page. The numbers, tables and worked examples on the pages come out of those programs. A second program works out the answers from the numbers that the pages print.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The telematch and its teams, the committee and its film, the sign-up page and every price, time and number in the games are invented. A game keeps the idea of the part that it stands for, and its key plan says where the two differ.],
  made: [Typeset with Typst on #dated("blk-a1-floor-01").])
