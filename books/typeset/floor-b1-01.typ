// Blk B1, floor 01: Approaches. The booklet of the floor: the cover, the block, the guide to a flat, the
// flats in order, the block party, the key plans for the teacher and a page about the making.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/b1-0101.typ" as f1
#import "flats/b1-0102.typ" as f2
#import "flats/b1-0103.typ" as f3
#import "flats/b1-0104.typ" as f4
#import "parties/b1-01.typ" as party
// No flat of this floor and no page of its party prints code, so the foot and the cover say so.
#show: pages-of.with(foot: [Blk B1, floor 01#sep;no code], title: "Blk B1, floor 01: Approaches", bound: true, edition: "blk-b1-floor-01")
#let c = blocks.B1
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// The cover counts its pages of practice from these two lines.
#let here = ("B1.1.1", "B1.1.2", "B1.1.3", "B1.1.4")
#let with-party = true
#let of-block = flat-list.filter(x => x.block == "B1")
#let practice = of-block.filter(x => x.code in here).map(x => x.pages).sum() + if with-party { 2 } else { 0 }
#assert(of-block.len() == 4 and of-block.all(x => not x.hl) and estate.find(b => b.id == "B1").floors.len() == 1, message: "the cover and the block page say: one floor, four flats, each for SL and HL")
#assert(json("/blueprint/hours.json").blocks.B1 == (sl: 5, hl: 5), message: "the block page says: about 5 hours of class time at SL and at HL")

// something from each flat, to stand beside its door on the cover
// the first week of trolleys at the void deck, counted at 07:00: the bars of the flat's first page
#let chart = box(width: 20.6mm, height: 14.6mm, {
  for (i, d) in f1.D.days.slice(0, 7).enumerate() {
    place(bottom + left, dx: 1mm + i * 2.7mm, rect(width: 2.1mm, height: d.count * 1.45mm, fill: c.main, stroke: 0.55pt + ink))
  }
  place(bottom + left, line(length: 20.6mm, stroke: 0.8pt + ink))
})
// one of the forty boxes, with its label of three lines
#let carton = box(width: 21.6mm, height: 15.4mm, {
  place(bottom + left, rect(width: 21.6mm, height: 13.6mm, fill: white, stroke: 0.8pt + ink))
  place(top + left, polygon(fill: c.tint, stroke: 0.8pt + ink, (0mm, 1.8mm), (2.4mm, 0mm), (19.2mm, 0mm), (21.6mm, 1.8mm)))
  place(top + left, dx: 10.8mm, line(angle: 90deg, length: 1.8mm, stroke: 0.6pt + ink))
  place(bottom + left, dx: 1.5mm, dy: -1.7mm, scale(60%, reflow: true, f2.label-pic("KITCHEN", "3 of 9", "FRAGILE")))
})
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
// a trolley of the shop, with the orange handle that one rule of flat #01-03 looks for
#let trolley = box(width: 21mm, height: 15.5mm, {
  let wire = 0.45pt + ink
  place(top + left, polygon(fill: white, stroke: 0.8pt + ink, (3.6mm, 3.4mm), (19.6mm, 3.4mm), (17.8mm, 10.6mm), (6mm, 10.6mm)))
  for t in (0.2, 0.4, 0.6, 0.8) { seg(3.6 + 16 * t, 3.4, 6 + 11.8 * t, 10.6, wire) }
  for y in (5.8, 8.2) { seg(3.6 + (y - 3.4) / 7.2 * 2.4, y, 19.6 - (y - 3.4) / 7.2 * 1.8, y, wire) }
  seg(6, 10.6, 5.6, 12.7, 0.8pt + ink)
  seg(17.8, 10.6, 17.6, 12.7, 0.8pt + ink)
  seg(5, 12.7, 18.4, 12.7, 0.8pt + ink)
  place(top + left, dx: 5.2mm, dy: 13mm, circle(radius: 1.2mm, fill: white, stroke: 0.8pt + ink))
  place(top + left, dx: 15.8mm, dy: 13mm, circle(radius: 1.2mm, fill: white, stroke: 0.8pt + ink))
  seg(0.5, 1.7, 3.8, 3.4, (paint: c.main, thickness: 2pt, cap: "round"))
})
// three symbols of a flowchart, one on another: flat #01-04 traces charts made of these
#let totem = box(width: 17.4mm, height: 17.2mm, {
  let edge = 0.8pt + ink
  let head(x, y, turn) = place(top + left, dx: x * 1mm, dy: y * 1mm, rotate(turn, origin: top + left, polygon(fill: ink, (0mm, 0mm), (-0.75mm, -1.3mm), (0.75mm, -1.3mm))))
  place(top + left, dx: 3mm, rect(width: 9mm, height: 3.2mm, radius: 1.6mm, fill: ink))
  seg(7.5, 3.2, 7.5, 5.1, edge)
  head(7.5, 5.3, 0deg)
  place(top + left, polygon(fill: c.tint, stroke: edge, (7.5mm, 5.3mm), (14mm, 8.4mm), (7.5mm, 11.5mm), (1mm, 8.4mm)))
  place(top + left, dx: 1mm, dy: 5.3mm, box(width: 13mm, height: 6.2mm, align(center + horizon, text(font: "Fira Mono", weight: 700, size: 7pt, [?]))))
  seg(7.5, 11.5, 7.5, 13.3, edge)
  head(7.5, 13.5, 0deg)
  place(top + left, polygon(fill: white, stroke: edge, (3.6mm, 13.5mm), (13.2mm, 13.5mm), (11.6mm, 16.8mm), (2mm, 16.8mm)))
  seg(14, 8.4, 16.6, 8.4, edge)
  seg(16.6, 8.4, 16.6, 15.1, edge)
  seg(16.6, 15.1, 12.7, 15.1, edge)
  head(12.5, 15.1, 90deg)
})
#let props = (
  chart,
  carton,
  trolley,
  totem,
)

#floor-cover("B1.1",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg), languages: none,
  notice-body: [*To the resident who wrote “LIFT TOO SLOW” on the wall:* slow by how many seconds, on which floor, at what time of day? Bring us a number, and we will bring a technician.],
  facts: (([#practice pages], [of practice, with room to write]), ([SL and HL], [every flat is for both]), ([Checked], [each number is worked out by a program])),
  small: [Booklet for Blk B1, floor 01, #dated("blk-b1-floor-01"). #small-print])

#pagebreak()
#block-opener("B1",
  kicker: [THEME B #h(4pt)·#h(4pt) 1 FLOOR #h(4pt)·#h(4pt) 4 FLATS #h(4pt)·#h(4pt) ABOUT 5 HOURS OF CLASS TIME AT SL AND AT HL],
  question: [How do you get from a grumble to steps that anyone, or any machine, can follow?],
  what-for: [Blk B1 is where you think before you write code. You state a problem so that it can be checked, cut it into parts, leave out what does not matter, and write steps that need no asking. The programs come in Blk B2.],
  lift: [This lift takes #f1.D.lift.persons persons or #f1.D.lift.limit kg. It does not take “a few friends” or “not too heavy”. To say a thing so that it can be checked, ask at \#01-01.],
  here: here, gecko: (72mm, 1.9mm, 95deg),
  small: [Booklet for Blk B1, floor 01, #dated("blk-b1-floor-01"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
// The page holds 21 words on 7 rows: the estate's 15 and six of the floor. One more row runs on to a second page, and
// then every flat starts on a right-hand page. A word and its meaning must fit on one line of its column.
// Flats #01-03 and #01-04 and the party use no word that the estate's list or their own pages do not explain.
#guide-page("B1", floor-words: (
  ("++", [on a menu: charges to add]), ("auntie, uncle", [any older adult]), ("gotong royong", [a job done together]),
  ("ong lai", [pineapple (Hokkien)]), ("pax", [persons, on a booking form]), ("void deck", [the open ground floor of a block])))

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
#about-page("B1",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 01 in Blk B1: four flats, the block party that mixes them, and a key plan for each.],
  checks: [These pages print no code. Every count, total, time, table and trace on them was worked out by a program from the scenario that the page gives, and a program walks every flowchart box by box for each input on the page. The programs are in the folder `code` of the book's repository. A second run works out every answer that can be counted or traced, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts on its pages. The estate, its trolleys and reports, the bill, the household and its boxes, the report page, the poll on the paint, the movie night and its log are invented.],
  made: [Typeset with Typst on #dated("blk-b1-floor-01").])
