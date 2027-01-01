// Blk A1, floor 03: Operating systems. The booklet of the floor: the cover, the block, the guide to a flat, the
// seven flats in order, the block party, the key plans for the teacher and a page about the making.
// Flats 01 to 04 are for SL and HL. Flats 05 to 07 are for HL only. No flat of this floor has code.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/a1-0301.typ" as f1
#import "flats/a1-0302.typ" as f2
#import "flats/a1-0303.typ" as f3
#import "flats/a1-0304.typ" as f4
#import "flats/a1-0305.typ" as f5
#import "flats/a1-0306.typ" as f6
#import "flats/a1-0307.typ" as f7
#import "parties/a1-03.typ" as party
#show: pages-of.with(foot: [Blk A1, floor 03#sep;Operating systems], title: "Blk A1, floor 03: Operating systems", bound: true, edition: "blk-a1-floor-03")
#let c = blocks.A1
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// The cover counts its pages of practice from these two lines.
#let here = range(1, 8).map(k => "A1.3." + str(k))
#let with-party = true
#let of-block = flat-list.filter(x => x.block == "A1")
#let practice = of-block.filter(x => x.code in here).map(x => x.pages).sum() + if with-party { 2 } else { 0 }
#assert(of-block.len() == 22 and estate.find(b => b.id == "A1").floors.len() == 4, message: "the block page says: four floors, 22 flats")
#assert(of-block.filter(x => x.code in here).len() == 7 and of-block.filter(x => x.code in here and x.hl).map(x => x.code) == ("A1.3.5", "A1.3.6", "A1.3.7"), message: "the booklet says: seven flats, and the last three are for HL only")
#assert(json("/blueprint/hours.json").blocks.A1 == (sl: 11, hl: 18), message: "the block page says: about 11 hours of class time at SL and 18 at HL")

// something from each flat, to stand in its doorway on the cover: at most 13.4 mm wide and 27 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let eyes(x, y) = for d in (-0.7, 0.7) { ball(x + d, y, 0.24, fill: ink, s: none) }

// 1. the desk, which every request goes through, with a helper behind it and the list in a hand
#let desk = box(width: 13.4mm, height: 25mm, {
  let x = 5.6
  seg(x + 2, 9.4, x + 5, 11.2, 1.3pt + ink)
  seg(x - 2, 9.4, x - 3.4, 15, 1.3pt + ink)
  at(x - 2.4, 7.9, rect(width: 4.8mm, height: 8mm, radius: (top: 1.6mm), fill: c.tint, stroke: 0.8pt + ink))
  ball(x, 5.8, 1.95)
  eyes(x, 5.6)
  at(9, 6.4, rect(width: 4.2mm, height: 5.4mm, radius: 0.3mm, fill: white, stroke: 0.7pt + ink))
  for (k, w) in (2.8, 2.8, 1.6).enumerate() { seg(9.7, 7.7 + k * 1.3, 9.7 + w, 7.7 + k * 1.3, 0.6pt + soft-ink) }
  at(0.6, 15.6, rect(width: 12.2mm, height: 9mm, fill: c.deep, stroke: 0.8pt + ink))
  inside(0.6, 15.8, 12.2, 8.8, cond([THE DESK], weight: 700, size: 7.2pt, fill: white, track: 0.06em))
  at(0.1, 14.6, rect(width: 13.2mm, height: 1.5mm, fill: white, stroke: 0.8pt + ink))
})
// 2. the page of the log: times that the flat's page really has, and a line for each
#let log = box(width: 13.4mm, height: 25mm, {
  at(0.5, 2.2, rect(width: 12.4mm, height: 22.4mm, radius: 0.9mm, fill: wall-dark, stroke: 0.9pt + ink))
  at(1.4, 4.4, rect(width: 10.6mm, height: 19.3mm, fill: white, stroke: 0.5pt + ink))
  at(3.9, 0.9, rect(width: 5.6mm, height: 2.9mm, radius: 0.6mm, fill: ink))
  ball(6.7, 1.6, 0.6, s: none)
  for (k, (t, w)) in (("8.05", 3.6), ("8.20", 2.6), ("8.40", 3.9), ("9.00", 1.9), ("9.10", 3.3)).enumerate() {
    at(2.2, 5.6 + k * 3.5, text(font: "Fira Mono", weight: 700, size: 5.8pt, t))
    seg(7.4, 6.9 + k * 3.5, 7.4 + w, 6.9 + k * 3.5, 0.9pt + if k == 2 { c.main } else { concrete })
  }
})
// 3. a stopwatch on which one turn is marked, and the first turns of a plan
#let turns = box(width: 13.4mm, height: 24mm, {
  let (x, y, r) = (6.7, 8.9, 5.9)
  at(x - 1.5, 0.2, rect(width: 3mm, height: 1.5mm, radius: 0.5mm, fill: ink))
  at(x - 0.6, 1.5, rect(width: 1.2mm, height: 1.6mm, fill: ink))
  ball(x, y, r, s: 1.3pt + ink)
  place(top + left, curve(fill: c.main, curve.move(pt(x, y)), curve.line(pt(x, y - 4.9)), curve.cubic(pt(x + 1.75, y - 4.9), pt(x + 3.37, y - 3.97), pt(x + 4.24, y - 2.45)), curve.close()))
  for k in range(12) { let a = k * 30deg; seg(x + 4.4 * calc.cos(a), y + 4.4 * calc.sin(a), x + 5.1 * calc.cos(a), y + 5.1 * calc.sin(a), 0.7pt + ink) }
  seg(x, y, x, y - 4.1, 1pt + ink)
  ball(x, y, 0.6, fill: ink, s: none)
  for (k, (s, fill, paint)) in (("C", c.deep, white), ("S", ink, white), ("T", c.tint, ink)).enumerate() {
    at(0.55 + k * 4.1, 17.6, rect(width: 4.1mm, height: 5.6mm, fill: fill, stroke: 0.8pt + ink))
    inside(0.55 + k * 4.1, 17.6, 4.1, 5.6, cond(s, weight: 700, size: 9pt, fill: paint, track: 0em))
  }
})
// 4. the doorbell that does not work, and the note under it
#let doorbell = box(width: 13.4mm, height: 24mm, {
  at(3.1, 0.6, rect(width: 7.2mm, height: 11mm, radius: 1.3mm, fill: white, stroke: 1pt + ink))
  ball(6.7, 6.1, 2.5, fill: c.tint, s: 0.8pt + ink)
  ball(6.7, 6.1, 1.5, fill: c.main, s: 0.7pt + ink)
  at(0.9, 14.2, rotate(-3deg, box(width: 11.6mm, height: 8.6mm, fill: white, stroke: 0.7pt + ink, align(center + horizon, { set par(leading: 0.38em); hand(size: 8.4pt)[Spoilt. \ Knock!] }))))
  at(5.1, 13, rotate(4deg, rect(width: 3.4mm, height: 1.5mm, fill: lit, stroke: 0.4pt + concrete)))
})
// 5. two teams and two things in a ring, in which nobody can move on
#let ring = box(width: 13.4mm, height: 27mm, {
  let way(x1, y1, x2, y2, dash: none) = {
    let (dx, dy) = (x2 - x1, y2 - y1)
    let l = calc.sqrt(dx * dx + dy * dy)
    let (ux, uy) = (dx / l, dy / l)
    seg(x1, y1, x2 - ux * 1.2, y2 - uy * 1.2, (paint: ink, thickness: 0.9pt, dash: dash))
    shape(ink, s: none, (x2, y2), (x2 - ux * 1.9 - uy * 0.95, y2 - uy * 1.9 + ux * 0.95), (x2 - ux * 1.9 + uy * 0.95, y2 - uy * 1.9 - ux * 0.95))
  }
  at(3.8, 0.4, f5.tape)
  at(3.7, 20.4, f5.scissors)
  way(4.5, 6.4, 3.1, 10.6)
  way(3.1, 16, 4.7, 20, dash: (1.6pt, 1.6pt))
  way(8.7, 20, 10.3, 16)
  way(10.3, 10.6, 8.9, 6.4, dash: (1.6pt, 1.6pt))
  for (x, name) in ((2.9, "A1"), (10.5, "B1")) {
    ball(x, 13.3, 2.6, fill: c.tint, s: 1pt + ink)
    inside(x - 2.6, 10.7, 5.2, 5.2, cond(name, weight: 700, size: 8pt, track: 0em))
  }
})
// 6. the player with the blindfold, and the bell that the player cannot see
#let blindfold = box(width: 13.4mm, height: 27mm, {
  let (x, g) = (4.6, 26.6)
  seg(x - 0.9, g - 7, x - 2.6, g, 1.2pt + ink)
  seg(x + 0.9, g - 7, x + 2.5, g, 1.2pt + ink)
  seg(x + 1.6, g - 12.9, x + 7.4, g - 14.6, 1.3pt + ink)
  seg(x + 1.6, g - 12.2, x + 7.6, g - 12, 1.3pt + ink)
  at(x - 2.4, g - 14.4, rect(width: 4.8mm, height: 8.2mm, radius: (top: 1.6mm, bottom: 0.4mm), fill: c.tint, stroke: 0.8pt + ink))
  ball(x, g - 16.7, 1.9)
  at(x - 2, g - 17.8, rect(width: 4mm, height: 1.4mm, fill: c.deep))
  for dy in (0.9, -0.5) { seg(x - 1.9, g - 17.1, x - 3.9, g - 17.1 + dy, 1.3pt + c.deep) }
  seg(10.3, 0, 10.3, 1.6, 0.9pt + ink)
  place(top + left, curve(fill: lit, stroke: 0.8pt + ink, curve.move(pt(7.7, 6.2)), curve.cubic(pt(8.9, 5), pt(7.9, 1.5), pt(10.3, 1.5)), curve.cubic(pt(12.7, 1.5), pt(11.7, 5), pt(12.9, 6.2)), curve.close()))
  ball(10.3, 6.9, 0.65, fill: ink, s: none)
})
// 7. a father with his daughter on his shoulders: two people, and the beam of light is crossed once
#let beam = box(width: 13.4mm, height: 27mm, {
  let (x, g) = (6.7, 26.6)
  let b = g - 9.6
  // the gate: a post on each side, and the beam from one to the other
  for d in (0.9, 12.5) { seg(d, b, d, g, 1.5pt + soft-ink) }
  seg(1.4, b, 12, b, (paint: c.main, thickness: 1pt, dash: (1.8pt, 1.5pt)))
  for d in (-1.1, 1.1) { seg(x + d, g - 6, x + d, g, 1.2pt + ink) }
  at(x - 2.5, g - 13.2, rect(width: 5mm, height: 7.4mm, radius: (top: 1.6mm, bottom: 0.4mm), fill: white, stroke: 0.8pt + ink))
  at(x - 1.7, g - 21.4, rect(width: 3.4mm, height: 5mm, radius: (top: 1.3mm, bottom: 0.3mm), fill: c.main, stroke: 0.8pt + ink))
  ball(x, g - 15.2, 2)
  eyes(x, g - 15.4)
  ball(x, g - 23, 1.65)
  eyes(x, g - 23.2)
  for d in (-1, 1) {
    seg(x + d * 1.5, g - 16.9, x + d * 2.5, g - 11.6, 1.5pt + c.deep)
    seg(x + d * 1.6, g - 20.4, x + d * 4.2, g - 24, 1.2pt + ink)
  }
  for d in (0.9, 12.5) { at(d - 0.8, b - 1, rect(width: 1.6mm, height: 2mm, radius: 0.3mm, fill: ink)) }
})
#let props = (desk, log, turns, doorbell, ring, blindfold, beam)

#floor-cover("A1.3",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (121mm, 9.6mm, 104deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the two residents who held the lifts all morning:* each of you held one door open and waited for the other lift. This is a deadlock. One of you has to let go, and it is not the lift.],
  facts: (([#practice pages], [of practice, with room to write]), ([No code], [you are the computer]), ([Checked twice], [by two different methods])),
  small: [Booklet for Blk A1, floor 03, #dated("blk-a1-floor-03"). #small-print])

#pagebreak()
#block-opener("A1",
  kicker: [THEME A #h(4pt)·#h(4pt) 4 FLOORS #h(4pt)·#h(4pt) 22 FLATS #h(4pt)·#h(4pt) ABOUT 11 HOURS OF CLASS TIME AT SL, 18 AT HL],
  question: [What happens inside a computer when it runs a program?],
  what-for: [Blk A1 is the machine itself: its parts, how 0s and 1s hold everything, how many programs share it, and how code becomes something that a CPU can run.],
  lift: [Two lifts, four floors, and everybody is in a hurry. Somebody has to decide who rides next. How a computer decides: ask at \#03-03.],
  here: here, gecko: (72mm, 1.9mm, 95deg), floor-columns: (1.6fr, 1.14fr, 1.1fr, 0.76fr), small-gap: 2mm,
  small: [Booklet for Blk A1, floor 03, #dated("blk-a1-floor-03"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
// The page holds 21 words on 7 rows: the estate's 15 and six of the floor. A word and its meaning must fit on one line of its column.
#guide-page("A1", code: false, floor-words: (
  ("Blk", [short for Block (of flats)]), ("karung guni", [a collector of old things]), ("loudhailer", [a megaphone]),
  ("reach already?", [are we there yet?]), ("telematch", [a morning of team games]), ("void deck", [the open ground floor of a block])))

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
#party.key

#pagebreak()
#about-page("A1",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 03 in Blk A1: seven flats, the block party that mixes them, and a key plan for each.],
  checks: [The games of this floor are small programs: the desk and its lists, the five teams that wait for the game master, the tape and the scissors, the walk to the bell, the gate with its beam of light, and the small computer of the last hour. The rows, times and tables on the pages come out of them. A second program takes each answer that can be calculated, and works it out by two different methods. It stops if the two differ, or if a page gives the answer away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The telematch and its teams, the desk and its log, the doorbells, the small computer, and every time, number and reading in the games are invented.],
  made: [Typeset with Typst on #dated("blk-a1-floor-03").])
