// Blk B1, floor 01: Approaches. The booklet of the floor: the cover, the block, the guide to a flat, the
// flats in order, the block party, the key plans for the teacher and a page about the making.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
//
// NOT WHOLE YET. It holds flats #01-01 and #01-02. Flats #01-03 and #01-04 and the block party go in at the
// lines marked LATER: take the two slashes and the word away, and go through the lines marked WHEN WHOLE.
// The flats stand in order and the key plans come after them, so nothing that is added moves a page of
// flats #01-01 and #01-02. Until then the cover's directory prints "?" for the pages that are not here.
#import "front.typ": *
#import "flats/b1-0101.typ" as f1
#import "flats/b1-0102.typ" as f2
#import "flats/b1-0103.typ" as f3
#import "flats/b1-0104.typ" as f4
// LATER #import "parties/b1-01.typ" as party
// WHEN WHOLE: the foot says "no code" only if flat #01-04 and the party print none either.
#show: pages-of.with(foot: [Blk B1, floor 01#sep;no code], title: "Blk B1, floor 01: Approaches", bound: true)
#let c = blocks.B1
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// WHEN WHOLE: all four flats, and with-party: true. The cover counts its pages of practice from these two lines.
#let here = ("B1.1.1", "B1.1.2", "B1.1.3", "B1.1.4")
#let with-party = false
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
#let props = (
  chart,
  carton,
  // LATER something from flat #01-03,
  // LATER something from flat #01-04,
)

#floor-cover("B1.1",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg),
  notice-body: [*To the resident who wrote “LIFT TOO SLOW” on the wall:* slow by how many seconds, on which floor, at what time of day? Bring us a number, and we will bring a technician.],
  facts: (([#practice pages], [of practice, with room to write]), ([SL and HL], [every flat is for both]), ([Checked], [each number is worked out by a program])),
  small: [Booklet for Blk B1, floor 01, 31 December 2026. #small-print])

#pagebreak()
#block-opener("B1",
  kicker: [THEME B #h(4pt)·#h(4pt) 1 FLOOR #h(4pt)·#h(4pt) 4 FLATS #h(4pt)·#h(4pt) ABOUT 5 HOURS OF CLASS TIME AT SL AND AT HL],
  question: [How do you get from a grumble to steps that anyone, or any machine, can follow?],
  what-for: [Blk B1 is where you think before you write code. You state a problem so that it can be checked, cut it into parts, leave out what does not matter, and write steps that need no asking. The programs come in Blk B2.],
  lift: [This lift takes #f1.D.lift.persons persons or #f1.D.lift.limit kg. It does not take “a few friends” or “not too heavy”. To say a thing so that it can be checked, ask at \#01-01.],
  here: here, gecko: (72mm, 1.9mm, 95deg),
  small: [Booklet for Blk B1, floor 01, 31 December 2026. #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
// The page holds 21 words on 7 rows: the estate's 15 and six of the floor. One more row runs on to a second page, and
// then every flat starts on a right-hand page. A word and its meaning must fit on one line of its column.
// LATER the words of flats #01-03 and #01-04. They take the place of words that their own pages explain where they
// are used: "++" (question 9 of #01-01), "gotong royong" (question 11 of #01-02) and "ong lai" (door 8 of #01-02).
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
// LATER #pagebreak()
// LATER #party.pages
#pagebreak()
#f1.key
#pagebreak()
#f2.key
#pagebreak()
#f3.key
#pagebreak()
#f4.key
// LATER #pagebreak()
// LATER #party.key

#pagebreak()
// WHEN WHOLE: the intro becomes "The whole of floor 01 in Blk B1: four flats, the block party that mixes them, and a
// key plan for each." The checks and the facts then name what flats #01-03 and #01-04 and the party add.
#about-page("B1",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The first two flats of floor 01 in Blk B1, and a key plan for each.],
  checks: [These flats print no code. Every count, total, time and table on their pages was worked out by a program from the scenario that the page gives: the trolleys at the void deck, the reports, the bill, the parts of the move, the trips of the trolley and the lift. The programs are in the folder `code` of the book's repository. A second run works out every answer that can be counted.],
  facts: [Each key plan names the sources of the facts in its flat, under Sources. The counts of trolleys, the reports, the six ideas, the bill, the meeting day, the household and its boxes, the plans, the lists and the gotong royong are invented.],
  made: [Typeset with Typst on 31 December 2026.])
