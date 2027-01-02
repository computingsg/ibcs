// Blk 2, Level 3: Transmission (syllabus A2.3). The booklet of the level: the cover, the page of the block, the guide to a
// flat, the four flats in order, their key plans for the teacher and a page about the making. The problem set of the level
// is in blk-2-level-5.typ. Flats 01 to 03 are for SL and HL, flat 04 for HL only. One letter in flat 01 asks for a line of
// Python or Java, and no flat asks for a program.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a2-0301.typ" as f1
#import "flats/a2-0302.typ" as f2
#import "flats/a2-0303.typ" as f3
#import "flats/a2-0304.typ" as f4
#show: pages-of.with(foot: [Blk 2, Level 3#sep;Transmission], title: "Blk 2, Level 3: Transmission", bound: true, edition: "blk-2-level-3")
#let c = blocks.A2
#let small = [Booklet for Blk 2, Level 3, #dated("blk-2-level-3"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A2.3").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 4 and here.filter(k => flat-of(k).hl) == ("A2.3.4",), message: "this booklet has four flats, and only the last one is for HL only")

// something from each flat, to stand beside its door on the cover: at most 20 mm wide and 33 mm high. Four doors leave 22.5 mm
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
// a curve from one point to another, pulled towards a third
#let bow(x1, y1, xm, ym, x2, y2, s) = place(top + left, curve(stroke: s, curve.move(pt(x1, y1)), curve.quad(pt(xm, ym), pt(x2, y2))))

// 1. the postbox of the club, with a letter half in the slot
#let postbox = box(width: 20mm, height: 33mm, {
  panel(8.5, 20, 3, 12.8, fill: concrete, s: 1pt + ink)
  panel(1, 7.6, 18, 13.4, fill: c.main, s: 1.1pt + ink, r: (top: 4.4mm, bottom: 0.6mm))
  // the letter stands in the slot: its lower half is inside
  panel(4.6, 2.2, 10.8, 8.9, s: 1pt + ink)
  panel(12, 3.3, 2.4, 2.9, fill: c.deep, s: none)
  for (k, w) in (4.6, 5.8, 3.6).enumerate() { seg(6, 4.6 + k * 1.7, 6 + w, 4.6 + k * 1.7, 0.9pt + soft-ink) }
  panel(3.2, 10.7, 13.6, 1.5, fill: ink, s: none, r: 0.7mm)
  panel(4.9, 13.9, 10.2, 5.4, s: 0.9pt + ink, r: 0.5mm)
  inside(4.9, 13.9, 10.2, 5.4, cond([203], weight: 700, size: 11.6pt, track: 0.03em))
})
// 2. a cable on its reel, with a plug at the end, and a small radio on the wall
#let reel = box(width: 20mm, height: 33mm, {
  // the radio and its waves
  panel(1.4, 8.6, 6.4, 2.8, fill: white, s: 1pt + ink, r: 0.8mm)
  ball(3.2, 10, 0.4, fill: lit, s: 0.5pt + ink)
  seg(4.6, 8.6, 4.6, 6.6, 1.2pt + ink)
  for r in (2, 3.7, 5.4) { place(top + left, curve(stroke: (paint: c.deep, thickness: 1.3pt, cap: "round"), curve.move(pt(4.6 - r * 0.72, 6.2 - r * 0.7)), curve.quad(pt(4.6, 6.2 - r * 1.36), pt(4.6 + r * 0.72, 6.2 - r * 0.7)))) }
  // the cable leaves the reel on the right and goes up to its plug
  let cable = (paint: ink, thickness: 3.2pt, cap: "round")
  let skin = (paint: c.main, thickness: 1.7pt, cap: "round")
  for s in (cable, skin) { place(top + left, curve(stroke: s, curve.move(pt(16.6, 24)), curve.cubic(pt(18.6, 17), pt(14, 16.4), pt(15.4, 9.6)))) }
  at(13.1, 2.6, rotate(8deg, box(width: 5mm, height: 7.4mm, {
    panel(0.5, 0.2, 4, 5.4, s: 1pt + ink, r: 0.3mm)
    for k in range(4) { seg(1.25 + k * 0.84, 0.5, 1.25 + k * 0.84, 2.5, 0.9pt + lit.darken(22%)) }
    panel(1.5, 5.6, 2, 1.7, fill: c.deep, s: 0.9pt + ink)
  })))
  // the reel, from the front
  ball(9.6, 23.9, 8.5, fill: wall-dark, s: 1.1pt + ink)
  ball(9.6, 23.9, 6.9, fill: c.main, s: 0.9pt + ink)
  for r in (5.9, 4.9, 3.9) { ball(9.6, 23.9, r, fill: none, s: 0.9pt + c.deep) }
  ball(9.6, 23.9, 2.9, fill: wall-dark, s: 1pt + ink)
  ball(9.6, 23.9, 1, fill: ink, s: none)
})
// 3. a runner with one card of a letter
#let runner = box(width: 20mm, height: 33mm, {
  let limb(w) = (paint: ink, thickness: w, cap: "round", join: "round")
  let path(w, ..points) = place(top + left, curve(stroke: limb(w), curve.move(pt(..points.pos().first())), ..points.pos().slice(1).map(p => curve.line(pt(..p)))))
  // the air behind
  for (x, y, w) in ((0.4, 14, 3.6), (0, 18.4, 4.4), (1, 22.8, 2.8)) { seg(x, y, x + w, y, (paint: c.deep, thickness: 1.3pt, cap: "round")) }
  // the legs, in the middle of a step
  path(1.9pt, (8.2, 23.2), (11.8, 26.6), (10.2, 32.3), (12.4, 32.4))
  path(1.9pt, (7.4, 23), (5.6, 27.8), (1.2, 28.4), (0.8, 26.8))
  // the arm behind, and the body
  path(1.9pt, (8.6, 16.6), (5.2, 17.8), (5.6, 20.8))
  at(5.9, 14.6, rotate(12deg, rect(width: 5mm, height: 9mm, radius: 1.8mm, fill: c.main, stroke: 1pt + ink)))
  // the head with its cap
  ball(11, 11.8, 2.5, s: 1pt + ink)
  for d in (0.5, 1.8) { ball(11 + d, 11.7, 0.32, fill: ink, s: none) }
  place(top + left, curve(fill: c.deep, stroke: 1pt + ink, curve.move(pt(8.6, 11)), curve.cubic(pt(8.8, 7.6), pt(13, 7.4), pt(13.5, 10.7)), curve.close(mode: "straight")))
  seg(12.4, 10.8, 15.2, 10.6, limb(1.8pt))
  // the arm in front holds the card up
  path(1.9pt, (10, 16.8), (14.6, 17.6), (17.4, 8.2))
  at(10.2, 1.2, rotate(7deg, box(width: 9.2mm, height: 5.8mm, radius: 0.5mm, fill: white, stroke: 1pt + ink, align(center + horizon, cond([3 of 7], weight: 700, size: 8.2pt, track: 0em)))))
})
// 4. a signpost to three of the tables, with the minutes on foot. The way to the Kite is the way to the Mural, as on the page
#let signpost = box(width: 20mm, height: 33mm, {
  panel(8.9, 1.6, 2.2, 31.2, fill: concrete, s: 1pt + ink)
  ball(10, 1.7, 1.5, fill: c.main, s: 1pt + ink)
  for (y, name, minutes, right) in ((4, "MURAL", 3, true), (10.6, "POND", 1, false), (17.2, "KITE", 7, true)) {
    let (l, r) = if right { (2, 19.6) } else { (0.4, 18) }
    if right { shape(white, (l, y), (r - 2.6, y), (r, y + 2.7), (r - 2.6, y + 5.4), (l, y + 5.4), s: 1pt + ink) } else { shape(white, (l + 2.6, y), (r, y), (r, y + 5.4), (l + 2.6, y + 5.4), (l, y + 2.7), s: 1pt + ink) }
    inside(if right { l + 0.6 } else { l + 2.2 }, y, r - l - 2.8, 5.4, [#cond([#name], weight: 700, size: 7.6pt, track: 0.02em)#h(2.4pt)#cond([#minutes min], weight: 500, size: 7pt, fill: c.deep, track: 0em)])
  }
})
#let props = (postbox, reel, runner, signpost)

#level-cover("A2.3",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (20mm, 9.6mm, 104deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the visitor who asked the way to Blk~14:* four residents each sent you to the next corner. You were not lost. That is how it works here.],
  facts: (([#practice pages], [of practice, with room to write]), ([No programs], [you are the network]), ([Checked], [by running each game as a program])),
  small: small)

#pagebreak()
// the third notice of the page is from the club that plays through the whole block: the rules of its game
#block-page(2,
  lift-title: [Notice from the youth club], lift-by: [The organizer], lift-wide: true,
  lift: {
    set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)))
    grid(columns: (64mm, 1fr, 1fr), column-gutter: 6mm, align: left + top,
      [This month we play *Angel and Mortal*. You are the secret angel of another player, your mortal, and send notes and small gifts under a pen name.],
      enum([Only the club plays, and the organizer knows every pair.], [Nothing private on a note.]),
      enum(start: 3, [Gifts go over the table at Blk~14, and nobody meets alone.], [The gecko is nobody’s mortal.]))
  },
  here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("A2", code: false, floor-words: (
  ("Angel and Mortal", [a game of secret gifts]), ("Blk", [short for Block (of flats)]), ("void deck", [the open ground floor of a block])))

#parts(f1, f2, f3, f4)

#pagebreak()
#about-page("A2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 3 in Blk 2: four flats, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [Each game of this level was written as a small program: the postbox and its notebook, the three offers for a line, the cards and their runners, the six tables and their lists. The numbers, tables and worked examples on the pages come out of those programs. A second program works out the answers from what the pages print. It stops if a page gives an answer away.],
  facts: [Each key plan names the sources of the facts in its flat. The clubs, their players and notes, the runners, the six tables and all prices are invented. A game keeps the idea of the thing that it stands for, and in every flat one question asks where the two differ.],
  made: [Typeset with Typst on #dated("blk-2-level-3").])
