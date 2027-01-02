// Blk 4, Level 1: Fundamentals (syllabus A4.1). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the two flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-4-level-5.typ. Both flats are for SL and HL.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a4-0101.typ" as f1
#import "flats/a4-0102.typ" as f2
#show: pages-of.with(foot: [Blk 4, Level 1#sep;Fundamentals], title: "Blk 4, Level 1: Fundamentals", bound: true, edition: "blk-4-level-1")
#let c = blocks.A4
#let small = [Booklet for Blk 4, Level 1, #dated("blk-4-level-1"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A4.1").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 2 and here.all(k => not flat-of(k).hl), message: "this booklet has two flats, both for SL and HL")

// something from each flat, to stand beside its door on the cover: at most 66 mm wide and 40 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let pt(x, y) = (x * 1mm, y * 1mm)
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: pt(x1, y1), end: pt(x2, y2), stroke: s))
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
#let round(paint, w) = (paint: paint, thickness: w, cap: "round", join: "round")
// a closed line of curves: each step is two handles and an end
#let curvy(fill, start, ..steps, s: 0.8pt + ink) = place(top + left, curve(fill: fill, stroke: s, curve.move(pt(..start)), ..steps.pos().map(p => if p.len() == 2 { curve.line(pt(..p)) } else { curve.cubic(..p.map(q => pt(..q))) }), curve.close(mode: "straight")))
#let (night, moon, face, hair, grey) = (c.deep.darken(42%), rgb("#fff1c2"), rgb("#f6d2ad"), rgb("#26222e"), rgb("#b9b6c4"))

// 1. two bedrooms, one above the other, at ten past twelve. Nobody sleeps, and the picture does not say who it was
#let bedrooms = box(width: 64mm, height: 40mm, {
  // the two rooms between three slabs
  for y in (1.4, 20.6) { panel(1.2, y, 61.6, 18.6, fill: night, s: none) }
  for y in (0.4, 19.6, 38.8) { panel(0, y, 64, 1.2, fill: ink, s: none) }
  for x in (0.2, 62.4) { panel(x, 1.2, 1.4, 38, fill: ink, s: none) }
  // a bed with somebody in it, whose eyes are open
  let bed(y, blanket, head) = {
    panel(29.5, y + 13.2, 27.5, 2.6, fill: white)
    for x in (30.4, 54.6) { panel(x, y + 15.8, 1.3, 2.4, fill: concrete) }
    panel(57, y + 8.2, 1.8, 10, fill: concrete, r: 0.5mm)
    panel(49.6, y + 11.1, 7, 2.3, fill: moon, r: 1mm)
    curvy(blanket, (29.5, y + 14.6), ((29.8, y + 11.4), (33, y + 11.2), (35, y + 11.4)), ((39, y + 9.4), (45, y + 9.6), (50, y + 11.2)), ((51.2, y + 11.8), (51.2, y + 14), (50.4, y + 14.6)))
    for (x1, x2) in ((33.6, 36.4), (40.8, 43.2)) { seg(x1, y + 12.3, x2, y + 14.2, 0.6pt + ink) }
    head
  }
  let eyes(x, y) = { for d in (-0.95, 0.95) { ball(x + d, y, 0.72, fill: white, s: 0.5pt + ink); ball(x + d, y - 0.25, 0.3, fill: ink, s: none) }; seg(x - 0.5, y + 1.55, x + 0.5, y + 1.55, round(ink, 0.7pt)) }
  // upstairs: the Auntie, with her hair in a bun, and the moon in the window
  bed(1.4, c.main, { ball(54.9, 7.3, 1.15, fill: hair); ball(52.8, 9.7, 2.7, fill: face); curvy(hair, (50.1, 9.4), ((50, 6.6), (51.4, 6.2), (52.8, 6.2)), ((54.4, 6.2), (55.6, 7), (55.5, 9.4)), ((54.6, 8.2), (51.4, 7.8), (50.1, 9.4)), s: none); eyes(52.7, 10) })
  panel(5, 5, 12.4, 9.4, fill: c.deep, s: 0.9pt + grey)
  ball(13.2, 8, 1.7, fill: moon, s: none); ball(12.3, 7.5, 1.5, fill: c.deep, s: none)
  for (x, y) in ((7, 7.2), (9, 10.6), (8.2, 12.6)) { ball(x, y, 0.22, fill: moon, s: none) }
  seg(11.2, 5, 11.2, 14.4, 0.9pt + grey)
  // downstairs: you, a clock, and the box on the ceiling
  bed(20.6, c.tint, { ball(52.8, 28.9, 2.7, fill: face); curvy(hair, (50.1, 28.7), ((49.6, 25.6), (51.6, 25.2), (53, 25.4)), ((55.2, 25.2), (56, 27), (55.5, 29)), ((54.8, 27.2), (53.6, 27.4), (53, 26.9)), ((52, 27.8), (51, 27.4), (50.1, 28.7)), s: none); eyes(52.7, 29.2) })
  ball(10.6, 28.4, 3.9, fill: white, s: 1pt + ink)
  for k in range(12) { let a = k * 30deg; seg(10.6 + 3.3 * calc.sin(a), 28.4 - 3.3 * calc.cos(a), 10.6 + 2.8 * calc.sin(a), 28.4 - 2.8 * calc.cos(a), 0.6pt + ink) }
  seg(10.6, 28.4, 10.6 + 1.5 * calc.sin(5deg), 28.4 - 1.5 * calc.cos(5deg), round(ink, 1.5pt)); seg(10.6, 28.4, 10.6 + 2.5 * calc.sin(60deg), 28.4 - 2.5 * calc.cos(60deg), round(ink, 1pt))
  panel(21, 20.8, 9.6, 3.5, fill: c.main, s: 0.8pt + white, r: 0.5mm)
  ball(23.2, 22.55, 0.95, fill: white, s: none); ball(23.2, 22.7, 0.45, fill: ink, s: none)
  inside(24.2, 20.9, 6.2, 3.3, cond([KAYPOH], weight: 700, size: 4.3pt, fill: white, track: 0.01em))
  // the sound: loud, less loud, gone
  for y in (1.4, 20.6) { for (x, d, size) in ((33.2, 1.5, 13pt), (41, 1.9, 9.6pt), (46.6, 2.3, 7pt)) { at(x, y + d, text(font: "Fira Sans", stretch: 75%, weight: 800, size: size, fill: lit, top-edge: "x-height", bottom-edge: "baseline", "tok")) } }
})

// 2. three machines of three sizes, and the largest is for rent. Who does what is the question of the flat
#let machines = box(width: 64mm, height: 40mm, {
  let stool(x) = { panel(x + 1.7, 32.6, 6.6, 7.2, fill: wall-dark); panel(x, 30.8, 10, 2.2, fill: concrete, r: 0.9mm) }
  // the chip, out of its box
  stool(0.6)
  for k in range(4) { let d = 2.7 + k * 1.6; for (x1, x2) in ((1.6, 2.6), (8.9, 9.9)) { seg(x1, 22.4 + d - 1.4, x2, 22.4 + d - 1.4, 1pt + ink) } }
  panel(2.5, 22.6, 6.5, 6.5, fill: ink, r: 0.4mm); panel(3.9, 24, 3.7, 3.7, fill: c.main, s: none, r: 0.2mm)
  seg(2, 30.4, 9.4, 30.4, 0.9pt + ink)
  // the laptop on its table, with a few dots to try out
  for x in (16.6, 34.4) { panel(x, 30, 1.7, 9.8, fill: concrete) }
  panel(14, 28.3, 24.6, 1.8, fill: rgb("#c98d5f"), r: 0.5mm)
  shape(wall-dark, (16.6, 28.2), (18.6, 27), (34, 27), (36, 28.2))
  panel(19.2, 15.4, 14.2, 11.4, fill: ink, r: 0.6mm); panel(20, 16.2, 12.6, 9.8, fill: white, s: none)
  seg(21.4, 24.8, 31.6, 24.8, 0.7pt + ink); seg(21.4, 17.2, 21.4, 24.8, 0.7pt + ink)
  for (x, y) in ((27.6, 23.2), (29.8, 22.2), (30.4, 23.8), (28.6, 21)) { panel(x - 0.55, y - 0.55, 1.1, 1.1, fill: ink, s: none) }
  for (x, y) in ((22.9, 18.6), (24.8, 18), (23.4, 20.6), (26, 19.4)) { ball(x, y, 0.6, fill: white, s: 0.7pt + c.deep) }
  // the large one on its wheels: fans, lamps and a sign
  for x in (44.6, 58.4) { ball(x + 1, 38.7, 1.1, fill: ink, s: none) }
  panel(42.6, 7.6, 20.4, 30, fill: c.deep, s: 1pt + ink, r: 0.8mm)
  for (i, y) in (12.9, 20.5).enumerate() { for x in (47.8, 57.8) {
    ball(x, y, 3.3, fill: c.tint, s: 0.8pt + ink)
    for k in range(3) { let a = k * 120deg + 20deg + i * 40deg; curvy(c.main, (x, y), ((x + 1.6 * calc.cos(a), y + 1.6 * calc.sin(a)), (x + 2.8 * calc.cos(a + 10deg), y + 2.8 * calc.sin(a + 10deg)), (x + 2.6 * calc.cos(a + 60deg), y + 2.6 * calc.sin(a + 60deg))), s: 0.5pt + ink) }
    ball(x, y, 0.75, fill: ink, s: none)
  } }
  for k in range(5) { ball(45.6 + k * 1.7, 35.4, 0.4, fill: if calc.rem(k, 2) == 0 { lit } else { c.tint }, s: none) }
  for k in range(3) { seg(55.4, 34.5 + k * 0.9, 61, 34.5 + k * 0.9, 0.7pt + c.tint) }
  at(43.9, 25.4, rotate(-2deg, { rect(width: 17.8mm, height: 7.4mm, fill: lit, stroke: 0.9pt + ink, radius: 0.4mm); place(top + left, box(width: 17.8mm, height: 7.4mm, align(center + horizon, { set par(leading: 0.28em); cond([FOR RENT], weight: 800, size: 9pt, track: 0.03em); linebreak(); cond([BY THE HOUR], weight: 700, size: 6.2pt, track: 0.04em) }))) }))
  // it is warm up there, and somebody has found out
  let fur = rgb("#e8a04c")
  curvy(fur, (46.2, 7.4), ((45.6, 3.4), (49.4, 2.2), (53, 2.6)), ((58, 2.8), (60, 5), (59.6, 7.4)))
  curvy(fur, (45.6, 7.4), ((44.4, 5.4), (45.6, 3.6), (47.6, 3.8)), ((50, 3.8), (51, 5.8), (50, 7.4)))
  shape(fur, (45.6, 4.6), (45.5, 2.6), (47.1, 3.8)); shape(fur, (48.4, 3.9), (49.9, 2.8), (49.9, 4.9))
  for x in (46.7, 48.7) { place(top + left, curve(stroke: round(ink, 0.7pt), curve.move(pt(x - 0.5, 5.5)), curve.quad(pt(x, 6), pt(x + 0.5, 5.5)))) }
  place(top + left, curve(stroke: round(ink, 2.9pt), curve.move(pt(59.2, 6.8)), curve.cubic(pt(62.4, 7), pt(62.4, 9.4), pt(61.4, 10.6)))); place(top + left, curve(stroke: round(fur, 1.5pt), curve.move(pt(59.2, 6.8)), curve.cubic(pt(62.4, 7), pt(62.4, 9.4), pt(61.4, 10.6))))
})

#level-cover("A4.1",
  tagline: [The same idea, asked in many different ways.],
  props: (bedrooms, machines),
  gecko: (84mm, 9.5mm, 78deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*Noise after midnight:* every floor has reported that it comes from the floor above. So has the top floor.],
  facts: (([#practice pages], [of practice, with room to write]), ([No code], [a pencil is enough]), ([Checked], [by programs that do the same sums]), ([After this], [SL goes on with Level 4, HL with Level 2])),
  small: small)

#pagebreak()
#block-page(4, ..kaypoh-notice(1), here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("A4", code: false, like: knocks-first, moves: [move between words, pictures and numbers], floor-words: (
  ("Ah Gong", [grandfather (Hokkien)]), ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("kaypoh", [nosy (Hokkien)])))

#parts(f1, f2)

#pagebreak()
#about-page("A4",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 1 in Blk 4: two flats, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [The sounds stand in one small file, and programs work on them. One does the three jobs of Kaypoh: it gives a sound the maker of the one that is most like it, makes the two heaps, and adds up the points for each ear. Another one works out how many bytes come in, how long each machine takes and what it uses. A second program works out each answer that can be counted, and stops if a page gives it away.],
  facts: [Each key plan names the sources of the facts in its flat. The study of noises in homes in Korea, the ten kinds of wood and the chip that listens for a few words are real. The nights of Blk 31, the people and the sounds are made up for this book, not measured. So are the speeds and prices of the machines, and the firms, offices and archives of the other questions.],
  made: [Typeset with Typst on #dated("blk-4-level-1").])
