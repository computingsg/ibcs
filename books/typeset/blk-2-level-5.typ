// Blk 2, Level 5: Problems. The booklet of the top level: the cover, the problem set of each level of the block that is written,
// their key plans for the teacher and a page about the making. Each set mixes the flats of one level. No set has code.
// The two pages of a set face each other. A new set needs its import, its code in `sets`, its prop, its place in `#parts`, and
// its words on the page about the making.
#import "blocks.typ": *
#import "parties/a2-01.typ" as s1
#import "parties/a2-02.typ" as s2
#import "parties/a2-03.typ" as s3
#import "parties/a2-04.typ" as s4
#show: pages-of.with(foot: [Blk 2, Level 5#sep;Problems], title: "Blk 2, Level 5: Problems", bound: true, edition: "blk-2-level-5")
#let c = blocks.A2
#let small = [Booklet for Blk 2, Level 5, #dated("blk-2-level-5"). #small-print]

// the sections whose sets are in this booklet
#let sets = ("A2.1", "A2.2", "A2.3", "A2.4")
#assert(sets == sets-of(2).slice(0, sets.len()) and not sets.any(whole-set), message: "the sets of Blk 2 stand in the order of the levels, and each mixes one level")

// something from each set, to stand beside its door on the cover: at most 22 mm wide and 38 mm high, so that a fourth door has room
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
// 1. the radio of a post, with its button on the side
#let radio = box(width: 15mm, height: 37mm, {
  at(3.2, 0, rect(width: 2.6mm, height: 14mm, radius: (top: 1.2mm), fill: ink))
  at(9.4, 10.4, rect(width: 3mm, height: 3.4mm, radius: (top: 0.6mm), fill: concrete, stroke: 0.9pt + ink))
  at(0.3, 18.6, rect(width: 1.6mm, height: 6.4mm, radius: (left: 0.8mm), fill: lit, stroke: 0.9pt + ink))
  at(1.6, 13, rect(width: 12.6mm, height: 23.6mm, radius: 1.6mm, fill: c.main, stroke: 1pt + ink))
  at(3.4, 15, box(width: 9mm, height: 5mm, radius: 0.5mm, fill: lit.lighten(40%), stroke: 0.8pt + ink, align(center + horizon, cond([CH 1], weight: 700, size: 7pt, track: 0em))))
  for k in range(5) { at(4, 23 + k * 1.9, line(length: 7.8mm, stroke: 1.1pt + ink)) }
})
// 2. a crane of the yard at night: two lamps, a camera on its leg, a container on the ropes, and nobody in it
#let crane = box(width: 22mm, height: 38mm, {
  // the light of the lamps
  for x in (6.6, 15.4) { shape(lit.transparentize(55%), (x - 0.8, 8.4), (x + 0.8, 8.4), (x + 3.4, 35.6), (x - 3.4, 35.6), s: none) }
  // the legs, the beam across them, and the wheels
  for x in (1.6, 18.4) {
    panel(x, 7, 2, 28, fill: c.main, s: 1pt + ink)
    for d in (-0.2, 2.2) { ball(x + d, 35.9, 1.5, fill: ink, s: none); ball(x + d, 35.9, 0.5, fill: white, s: none) }
  }
  panel(0.4, 4, 21.2, 3.4, fill: c.main, s: 1pt + ink)
  for k in range(6) { seg(2.4 + k * 3.1, 6.6, 3.9 + k * 3.1, 4.8, 0.8pt + white) }
  for x in (6.6, 15.4) { panel(x - 1, 7.4, 2, 1, fill: lit, s: 0.7pt + ink) }
  // the trolley, its ropes and the container
  panel(7.8, 1.2, 6.4, 2.8, fill: concrete, s: 1pt + ink, r: 0.4mm)
  for x in (8.9, 13.1) { seg(x, 7.6, x, 15.4, 1pt + ink) }
  panel(5.6, 15.4, 10.8, 1.4, fill: ink, s: none)
  panel(5, 16.8, 12, 7.2, fill: c.deep, s: 1pt + ink)
  for k in range(7) { seg(6.5 + k * 1.5, 18, 6.5 + k * 1.5, 22.8, 0.8pt + c.tint) }
  // a second one waits below
  panel(5, 30, 12, 7.2, fill: white, s: 1pt + ink)
  for k in range(7) { seg(6.5 + k * 1.5, 31.2, 6.5 + k * 1.5, 36, 0.8pt + concrete) }
  // the camera looks at the load
  panel(15.6, 12.2, 2.6, 1.8, fill: ink, s: none, r: 0.3mm)
  ball(15.5, 13.1, 0.7, s: 0.7pt + ink)
})
// 3. three ships on three shelves. Each carries a page of the letter for a sail, and the last one is a steamer
#let ships = box(width: 21mm, height: 38mm, {
  for (k, x) in (1.4, 4.4, 0.8).enumerate() {
    let y = k * 11.7
    // the shelf
    panel(0.4, y + 10.3, 20.2, 1.1, fill: concrete, s: 0.8pt + ink)
    // the mast with its flag, the page, and the hull
    seg(x + 7.4, y + 0.3, x + 7.4, y + 7.4, 1.2pt + ink)
    shape(c.main, (x + 7.4, y + 0.1), (x + 10.2, y + 0.8), (x + 7.4, y + 1.5), s: 0.6pt + ink)
    at(x + 3.6, y + 1.7, box(width: 7.6mm, height: 5.1mm, fill: white, stroke: 0.9pt + ink, { for (i, w) in (5.4, 4.6, 5.4).enumerate() { seg(1, 1.25 + i * 1.25, 1 + w, 1.25 + i * 1.25, 0.8pt + soft-ink) } }))
    if k == 2 {
      for (dx, dy, r) in ((13.4, 2.9, 0.6), (14.9, 1.9, 0.85), (16.9, 1.3, 1.05)) { ball(x + dx, y + dy, r, fill: wall-dark, s: 0.6pt + concrete) }
      panel(x + 11.9, y + 3.7, 1.9, 3.6, fill: c.main, s: 0.9pt + ink)
    }
    shape(c.deep, (x, y + 7.3), (x + 15, y + 7.3), (x + 12.6, y + 10.1), (x + 2.2, y + 10.1), s: 0.9pt + ink)
    for d in (4.4, 7.4, 10.4) { ball(x + d, y + 8.6, 0.5, s: none) }
  }
})
// 4. a phone. The messages of the bank stand one below the other, and all of them look alike
#let phone = box(width: 18mm, height: 38mm, {
  panel(0.6, 2.4, 16.8, 34.6, fill: ink, s: 1pt + ink, r: 2.4mm)
  panel(1.9, 5.4, 14.2, 28, fill: white, s: none, r: 0.6mm)
  panel(1.9, 5.4, 14.2, 5.4, fill: c.main, s: none, r: (top: 0.6mm))
  at(1.9, 5.4, box(width: 14.2mm, height: 5.4mm, align(center + horizon, cond([THE BANK], weight: 700, size: 7.6pt, fill: white, track: 0.06em))))
  for (k, w) in (5.6, 7, 4.8).enumerate() {
    panel(3, 12.4 + k * 6.8, 11.4, 5.6, fill: c.tint, s: 0.7pt + ink, r: 1mm)
    seg(4.3, 14.2 + k * 6.8, 13, 14.2 + k * 6.8, 0.9pt + soft-ink)
    seg(4.3, 16.1 + k * 6.8, 4.3 + w, 16.1 + k * 6.8, 0.9pt + soft-ink)
  }
  seg(7, 35.2, 11, 35.2, (paint: white, thickness: 1.2pt, cap: "round"))
})
#let props = (radio, crane, ships, phone)

#problems-cover(2, sets: sets,
  tagline: [Mixed problems from the levels below. No question says which flat it is from.],
  props: props,
  gecko: (30.5mm, 9.4mm, 104deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the resident who shouts down the stairs at night:* the whole block hears you, and you mean one of us. Please say who. Then the rest can sleep.],
  facts: (([#(2 * sets.len()) pages], [of problems, with room to write]), ([No code], [you are the network]), ([Checked twice], [by two different methods])),
  small: small)

#parts(s1, s2, s3, s4)

#pagebreak()
#about-page("A2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The top level of Blk 2: four problem sets, and a key plan for each. A set mixes the flats of one level.],
  checks: [The calls and the late scans of a night walk, the cables and the addresses of a port, the days on which three ships arrive, and the messages and the log of one evening come out of small programs. Another program for each set takes each answer that can be calculated, and works it out by a different method. It stops if the two differ, or if a page gives the answer away.],
  facts: [The sources of the facts stand at the foot of each key plan. The night walk, the port, the two houses with their letter and their ships, and the bank with its customers are invented, and so are all their times, counts and prices.],
  words: (([gostan], [to reverse]), ([sabo], [to set someone up]), ([zhng], [to upgrade])),
  made: [Typeset with Typst on #dated("blk-2-level-5").])
