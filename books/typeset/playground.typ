// The playground: computational thinking, topic B1. Its booklet: the cover, the page that opens the playground, the guide to
// a unit, the four units in order, the problem set, the key plans for the teacher and a page about the making.
// Every unit starts on a left-hand page, so that its pages face each other in pairs.
#import "playground-kit.typ": *
#import "flats/b1-0101.typ" as f1
#import "flats/b1-0102.typ" as f2
#import "flats/b1-0103.typ" as f3
#import "flats/b1-0104.typ" as f4
#import "parties/b1-01.typ" as party
// No unit of the playground and no page of its problem set prints code, so the foot and the cover say so.
#show: pages-of.with(foot: [The playground#sep;no code], title: "The playground: Computational thinking", bound: true, edition: "playground")
#let c = yellow
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]
#let small = [Booklet for the playground, #dated("playground"). #small-print]

// The cover counts its pages of practice from the units and the problem set.
#let practice = play-units.map(x => x.pages).sum() + 2
#assert(play-units.all(x => not x.hl), message: "the cover says: every unit is for SL and HL")
#assert(json("/blueprint/hours.json").blocks.B1 == (sl: 5, hl: 5), message: "the opening page says: about 5 hours of class time at SL and at HL")

// something of each unit, to stand beside its piece on the cover
// the first week of trolleys at the void deck, counted at 07:00: the bars of the unit's first page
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
// a trolley of the shop, with the orange handle that one rule of unit B1.1.3 looks for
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
// three symbols of a flowchart, one on another: unit B1.1.4 traces charts made of these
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
  board(chart),
  carton,
  rotate(-14.3deg, reflow: true, scale(76%, reflow: true, trolley)),
  totem,
)

#playground-cover(
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (133.8mm, 35.3mm, 76deg),
  notice-body: [*To the resident who wrote “SLIDE TOO HOT” on the ladder:* how hot, and at what time of day? Bring us a number, and we will bring some shade.],
  facts: (([#practice pages], [of practice, with room to write]), ([SL and HL], [every unit is for both]), ([Checked], [each number is worked out by a program])),
  small: small)

#pagebreak()
#playground-opener(
  question: [How do you get from a grumble to steps that anyone, or any machine, can follow?],
  what-for: [The playground is where you think before you write code. You state a problem so that it can be checked, cut it into parts, leave out what does not matter, and write steps that need no asking. The programs come in Blk 5.],
  sign: [The slide is for children from 5 to 12 years old. It is not for “small kids” or “the young at heart”. To say a thing so that it can be checked, start at Playground 1.],
  gecko: (67.4mm, 28.4mm, 140deg),
  small: small)

#pagebreak()
// The words that the playground uses and the estate's list does not have. The page holds 21 words on 7 rows: the 15 of
// the estate and six of its own. One more row runs on to a second page, and then every unit starts on a right-hand page.
// A word and its meaning must fit on one line of its column. Units 3 and 4 and the problem set use no word that the
// estate's list or their own pages do not explain.
#guide-page("B1", floor-words: (
  ("++", [on a menu: charges to add]), ("auntie, uncle", [any older adult]), ("gotong royong", [a job done together]),
  ("ong lai", [pineapple (Hokkien)]), ("pax", [persons, on a booking form]), ("void deck", [the open ground floor of a block])), code: false)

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
  intro: [The playground: four units, a problem set that mixes them, and a key plan for each.],
  checks: [These pages print no code. Every count, total, time, table and trace on them was worked out by a program from the scenario that the page gives, and a program walks every flowchart box by box for each input on the page. The programs are in the folder `code` of the book's repository. A second run works out every answer that can be counted or traced, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts on its pages. The estate, its trolleys and reports, the bill, the household and its boxes, the report page, the poll on the paint, the movie night and its log are invented.],
  made: [Typeset with Typst on #dated("playground").])
