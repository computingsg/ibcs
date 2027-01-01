// Blk A1, floor 04: Translation. The booklet of the floor: the cover, the block, the guide to a flat, the one flat,
// the block party, the key plans for the teacher and a page about the making. The floor has one flat, for HL only, so
// its party is the mixed review of the whole block: questions 1 to 5 for SL and HL, and question 6 for HL.
// The flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/a1-0401.typ" as f1
#import "parties/a1-04.typ" as party
#show: pages-of.with(foot: [Blk A1, floor 04#sep;Translation], title: "Blk A1, floor 04: Translation", bound: true, edition: "blk-a1-floor-04")
#let c = blocks.A1
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// The cover counts its pages of practice from these two lines.
#let here = ("A1.4.1",)
#let with-party = true
#let of-block = flat-list.filter(x => x.block == "A1")
#let practice = of-block.filter(x => x.code in here).map(x => x.pages).sum() + if with-party { 2 } else { 0 }
#assert(of-block.len() == 22 and estate.find(b => b.id == "A1").floors.len() == 4, message: "the block page says: four floors, 22 flats")
#assert(of-block.filter(x => x.floor == 4).map(x => (x.code, x.hl)) == (("A1.4.1", true),), message: "the booklet says: one flat, and it is for HL only")
#assert(json("/blueprint/hours.json").blocks.A1 == (sl: 11, hl: 18), message: "the block page says: about 11 hours of class time at SL and 18 at HL")

// The corridor of this floor has one door. Along its wall: the page that nobody on the court can read, with a note on
// it, and the bench with the two machines of the party, the same room of the same game on both screens.
#let pin = circle(radius: 0.8mm, fill: ink)
#let page-on-wall = rotate(-1.4deg, box(width: 53mm, height: 27.6mm, fill: pale, stroke: 0.8pt + ink, {
  place(top + center, dy: 2.2mm, cond([KARTOFFELLAUF], weight: 700, size: 9.4pt, track: 0.1em))
  for (i, line) in json("gen/a1-0401.json").page.enumerate() {
    place(top + left, dx: 3mm, dy: 7.4mm + i * 3.7mm, text(size: 7pt)[#text(weight: 700, str(i + 1)) #h(2pt) #line.de])
  }
  for x in (1.2mm, 50.2mm) { place(top + left, dx: x, dy: 1mm, pin) }
}))
#let note-on-it = rotate(4deg, box(width: 20mm, height: 12.4mm, fill: lit, stroke: 0.6pt + ink, align(center + horizon, { set par(leading: 0.4em); hand(size: 9.4pt)[Who can \ read this?] })))
#let bench = box(width: 90mm, height: 27mm, {
  for x in (6mm, 82mm) { place(bottom + left, dx: x, rect(width: 2.4mm, height: 8mm, fill: wall-dark, stroke: 0.8pt + ink)) }
  place(bottom + left, dy: -7.6mm, rect(width: 90mm, height: 2mm, radius: 0.6mm, fill: wall-dark, stroke: 0.9pt + ink))
  place(bottom + left, dx: 2mm, dy: -9.8mm, scale(52%, origin: bottom + left, party.handheld()))
  place(bottom + left, dx: 45.6mm, dy: -9.8mm, scale(52%, origin: bottom + left, party.phone()))
})
#let wall = box(width: 150mm, height: 38mm, {
  place(bottom + left, dx: 1.5mm, dy: -8.6mm, page-on-wall)
  place(bottom + left, dx: 39mm, dy: -2.2mm, note-on-it)
  place(bottom + right, bench)
})

#floor-cover("A1.4",
  tagline: [The same idea, asked in many different ways.],
  props: (wall,),
  gecko: (116mm, 11mm, 78deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the residents of floor 04:* this notice was translated for you while you were reading it. If you come past every day, we will keep the translation. If you come once a year, we will not.],
  facts: (([#practice pages], [of practice, with room to write]), ([Mixed review], [of all four floors, at the party]), ([Checked twice], [by two different methods])),
  small: [Booklet for Blk A1, floor 04, #dated("blk-a1-floor-04"). #small-print])

#pagebreak()
#block-opener("A1",
  kicker: [THEME A #h(4pt)·#h(4pt) 4 FLOORS #h(4pt)·#h(4pt) 22 FLATS #h(4pt)·#h(4pt) ABOUT 11 HOURS OF CLASS TIME AT SL, 18 AT HL],
  question: [What happens inside a computer when it runs a program?],
  what-for: [Blk A1 is the machine itself: its parts, how 0s and 1s hold everything, how many programs share it, and how code becomes something that a CPU can run.],
  lift: [Lift A calls out each floor as it gets there. Lift B gives you a list at the start. Which one is the interpreter? Ask at \#04-01.],
  here: here, gecko: (72mm, 1.9mm, 95deg), floor-columns: (1.6fr, 1.14fr, 1.1fr, 0.76fr), small-gap: 2mm,
  small: [Booklet for Blk A1, floor 04, #dated("blk-a1-floor-04"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have. A word and its meaning must fit on one line of its column.
#guide-page("A1", code: false, floor-words: (
  ("Blk", [short for Block (of flats)]), ("telematch", [a morning of team games])))

#pagebreak()
#f1.pages
#pagebreak()
#party.pages
#pagebreak()
#f1.key
#pagebreak()
#party.key

#pagebreak()
#about-page("A1",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 04 in Blk A1: its one flat, the block party that mixes all four floors of the block, and a key plan for each.],
  checks: [The four ways to play from the rule book are a small program, and so are the old handheld, three instructions of its cartridge and the app. The strips, tables and numbers on the pages come out of them, and the picture of the game is drawn dot by dot. A second program takes each answer that can be calculated, and works it out by two different methods. It stops if the two differ, or if a page gives the answer away.],
  facts: [Each key plan names the sources of the facts on its pages, at its foot or in a note. The rule book and its games, the handheld, its game and its cartridge, the phone, and every time, count and price are invented. No number here is the number of a product that you can buy.],
  made: [Typeset with Typst on #dated("blk-a1-floor-04").])
