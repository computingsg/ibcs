// Blk A1, floor 02: Data and logic. The booklet of the floor: the cover, the block, the guide to a flat, the
// five flats in order, the block party, the key plans for the teacher and a page about the making.
// Every flat of this floor is for SL and HL. No flat of this floor has code.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "gates.typ": flag-player
#import "front.typ": *                         // after gates.typ
#import "flats/a1-0201.typ" as f1
#import "flats/a1-0202.typ" as f2
#import "flats/a1-0203.typ" as f3
#import "flats/a1-0204.typ" as f4
#import "flats/a1-0205.typ" as f5
#import "parties/a1-02.typ" as party
#show: pages-of.with(foot: [Blk A1, floor 02#sep;Data and logic], title: "Blk A1, floor 02: Data and logic", bound: true, edition: "blk-a1-floor-02")
#let c = blocks.A1
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// The cover counts its pages of practice from these two lines.
#let here = range(1, 6).map(k => "A1.2." + str(k))
#let with-party = true
#let of-block = flat-list.filter(x => x.block == "A1")
#let practice = of-block.filter(x => x.code in here).map(x => x.pages).sum() + if with-party { 2 } else { 0 }
#assert(of-block.len() == 22 and estate.find(b => b.id == "A1").floors.len() == 4, message: "the block page says: four floors, 22 flats")
#assert(of-block.filter(x => x.code in here).len() == 5 and of-block.filter(x => x.code in here and x.hl).len() == 0, message: "the booklet says: five flats, all of them for SL and HL")
#assert(json("/blueprint/hours.json").blocks.A1 == (sl: 11, hl: 18), message: "the block page says: about 11 hours of class time at SL and 18 at HL")

// something from each flat, to stand beside its door on the cover: at most 13.4 mm wide and 27 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))

// 1. two helpers of the jetty: a hand up is a 1, a hand down is a 0, and each wears its bit
#let hands = box(width: 13.4mm, height: 21.4mm, {
  for (x, up) in ((3.4, true), (9.9, false)) {
    for d in (-1.1, 1.1) { seg(x + d, 14.6, x + d, 21, 1.1pt + ink) }
    seg(x - 2, 7.8, x - 2.9, 13.4, 1.5pt + ink)
    if up {
      seg(x + 1.9, 8, x + 3.1, 1.7, 1.5pt + ink)
      at(x + 2.25, 0, circle(radius: 0.95mm, fill: c.main, stroke: 0.7pt + ink))
    } else { seg(x + 2, 7.8, x + 2.9, 13.4, 1.5pt + ink) }
    at(x - 2.3, 7, rect(width: 4.6mm, height: 8mm, radius: (top: 1.4mm, bottom: 0.4mm), fill: if up { c.main } else { white }, stroke: 0.8pt + ink))
    inside(x - 2.3, 7.2, 4.6, 7.6, text(font: "Fira Mono", weight: 700, size: 11pt, fill: if up { white } else { ink }, if up { "1" } else { "0" }))
    at(x - 1.95, 2.9, circle(radius: 1.95mm, fill: white, stroke: 0.8pt + ink))
    for d in (-0.7, 0.7) { at(x + d - 0.24, 4.5, circle(radius: 0.24mm, fill: ink)) }
  }
})
// 2. a portrait of the gecko, in pixels: r is a pixel in the colour of the block, k a black one
#let portrait = box(width: 13.4mm, height: 27mm, {
  let rows = ("....r....", "...krk...", "...rrr...", "r..rrr..r", ".r.rrr.r.", "..rrrrr..", "...rrr...", "..rrrrr..", ".r.rrr.r.", "r..rrr..r", "....r....", "....r....", "...r.....", "...r.....", "....rr...")
  let w = 1.22
  let (x0, y0) = ((13.4 - 9 * w) / 2, 3.6)
  seg(6.7, 0.9, 2.8, y0, 0.7pt + ink)
  seg(6.7, 0.9, 10.6, y0, 0.7pt + ink)
  at(6, 0.2, circle(radius: 0.7mm, fill: ink))
  at(x0, y0, box(stroke: 1.3pt + ink, fill: white, table(columns: (w * 1mm,) * 9, rows: (w * 1mm,) * rows.len(), inset: 0pt, stroke: 0.25pt + rule-grey,
    ..rows.map(r => r.clusters().map(p => table.cell(fill: if p == "r" { c.main } else if p == "k" { ink } else { white })[])).flatten())))
})
// 3. a player with a bib, and the flag that the bib lifted: it flies over the head, so that it stays clear of the next door
#let gate-player = box(width: 13.4mm, height: 26mm, {
  let (x, g) = (6.9, 25.6)
  for d in (-1.1, 1.1) { seg(x + d, g - 5.6, x + d, g, 1.1pt + ink) }
  seg(x + 2.4, g - 12.2, x + 4, g - 7.6, 1.3pt + ink)
  seg(x - 2.4, g - 12.2, x - 4.1, g - 16.4, 1.3pt + ink)
  seg(x - 3.9, g - 15.2, x - 4.7, g - 25.2, 1pt + ink)
  shape(c.deep, (x - 4.7, g - 25.2), (x + 1.9, g - 24.4), (x + 1.2, g - 20.1), (x - 4.35, g - 20.8))
  at(x - 2.7, g - 13.2, rect(width: 5.4mm, height: 8mm, radius: (top: 1.6mm, bottom: 0.4mm), fill: c.tint, stroke: 0.8pt + ink))
  at(x - 1.9, g - 17.2, circle(radius: 1.9mm, fill: white, stroke: 0.8pt + ink))
  for d in (-0.7, 0.7) { at(x + d - 0.24, g - 15.6, circle(radius: 0.24mm, fill: ink)) }
  at(x - 4.2, g - 11.5, rect(width: 8.4mm, height: 4.6mm, radius: 0.5mm, fill: white, stroke: 0.9pt + ink))
  inside(x - 4.2, g - 11.5, 8.4, 4.6, cond([XOR], weight: 700, size: 6.6pt, track: 0em))
})
// 4. the referee's board: every case is on it, and the last column is still to do
#let referee = box(width: 13.4mm, height: 22mm, {
  at(0.4, 1.9, rect(width: 12.6mm, height: 19.6mm, radius: 0.8mm, fill: c.main, stroke: 1pt + ink))
  at(1.5, 3.9, box(fill: white, table(columns: (2.9mm, 2.9mm, 4.6mm), rows: 3.28mm, inset: 0pt, align: center + horizon, stroke: 0.5pt + ink,
    ..("A", "B", "Q").map(s => table.cell(fill: ink, text(font: "Fira Sans", weight: 800, size: 6.2pt, fill: white, s))),
    ..("00", "01", "10", "11").map(r => (..r.clusters().map(b => text(font: "Fira Mono", weight: 700, size: 6.8pt, b)), [])).flatten())))
  at(3.9, 0.5, rect(width: 5.6mm, height: 2.6mm, radius: 0.6mm, fill: ink))
  at(6, 0.9, circle(radius: 0.65mm, fill: white))
})
// 5. the last player of a chain, asleep on duty: the flag stays down
#let sleeper = box(width: 13.4mm, height: 26mm, {
  flag-player(4.9mm, 25.6mm, flag: 0, card: "AND", shirt: c.tint)
  // two closed eyes and a mouth
  for x in (3.6, 5.1) { place(top + left, curve(stroke: 0.7pt + ink, curve.move(pt(x, 10)), curve.cubic(pt(x + 0.25, 10.55), pt(x + 0.85, 10.55), pt(x + 1.1, 10)))) }
  at(4.55, 11.1, circle(radius: 0.35mm, fill: ink))
  for (x, y, s) in ((7, 5.4, 7pt), (8.8, 2.6, 9.4pt), (10.6, -0.6, 12pt)) { at(x, y, text(font: "Fira Sans", weight: 800, size: s, fill: c.deep)[z]) }
})
#let props = (hands, portrait, gate-player, referee, sleeper)

#floor-cover("A1.2",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the residents of floor 02:* everything on this floor is made of bits. Thank you for your 64 bits of feedback. The committee has read them with care and kept one. It is a 0.],
  facts: (([#practice pages], [of practice, with room to write]), ([No code], [you are the computer]), ([Checked twice], [by two different methods])),
  small: [Booklet for Blk A1, floor 02, #dated("blk-a1-floor-02"). #small-print])

#pagebreak()
#block-opener("A1",
  kicker: [THEME A #h(4pt)·#h(4pt) 4 FLOORS #h(4pt)·#h(4pt) 22 FLATS #h(4pt)·#h(4pt) ABOUT 11 HOURS OF CLASS TIME AT SL, 18 AT HL],
  question: [What happens inside a computer when it runs a program?],
  what-for: [Blk A1 is the machine itself: its parts, how 0s and 1s hold everything, how many programs share it, and how code becomes something that a CPU can run.],
  lift: [This lift has two buttons, 0 and 1. For the second floor, press 1, then 0. To count like the lift, ask at \#02-01.],
  here: here, gecko: (72mm, 1.9mm, 95deg), floor-columns: (1.6fr, 1.14fr, 1.1fr, 0.76fr), small-gap: 2mm,
  small: [Booklet for Blk A1, floor 02, #dated("blk-a1-floor-02"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
// The page holds 21 words on 7 rows: the estate's 15 and six of the floor. A word and its meaning must fit on one line of its column.
#guide-page("A1", code: false, floor-words: (
  ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("hard court", [an open games court]),
  ("kopi, teh", [coffee, tea (Malay)]), ("loudhailer", [a megaphone]), ("telematch", [a morning of team games])))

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
#about-page("A1",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 02 in Blk A1: five flats, the block party that mixes them, and a key plan for each.],
  checks: [The games of this floor are small programs: the row of hands, the mats, the players with bibs, the board of seven bars. The rows of bits, sizes, truth tables and circuits on the pages come out of them. A second program takes each answer that can be calculated, and works it out by two different methods. It stops if the two differ, or if a page gives the answer away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The telematch and its teams, the committee, the board of seven bars, and every score, message and size in the games are invented.],
  made: [Typeset with Typst on #dated("blk-a1-floor-02").])
