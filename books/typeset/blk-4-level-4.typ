// Blk 4, Level 4: Ethics (syllabus A4.4). The booklet of the level: the cover, the page of the block, the guide to a flat, the
// two flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-4-level-5.typ. Both flats are for SL and HL. SL comes here from Level 1, so nothing on these pages leans on Levels 2 and 3.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a4-0401.typ" as f1
#import "flats/a4-0402.typ" as f2
#let level-words = level-name("A4.4")
#show: pages-of.with(foot: [Blk 4, Level 4#sep;#level-words], title: "Blk 4, Level 4: " + level-words, bound: true, edition: "blk-4-level-4")
#let c = blocks.A4
// some questions use the numbers of a real study, so the small print may not say that all data are invented
#let small = {
  show "People and data are invented.": [People and most data are invented.]
  [Booklet for Blk 4, Level 4, #dated("blk-4-level-4"). #small-print]
}

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A4.4").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 2 and here.all(k => not flat-of(k).hl), message: "this booklet has two flats, both of them for SL and HL")

// something from each flat, to stand beside its door on the cover: two doors leave 66 mm by 40 mm beside each of them
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let oval(x, y, w, h, fill: white, s: 0.8pt + ink) = at(x - w / 2, y - h / 2, ellipse(width: w * 1mm, height: h * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let bend(s, fill: none, a, ..steps) = place(top + left, curve(fill: fill, stroke: s, curve.move(pt(..a)), ..steps.pos().map(k => if k.len() == 2 { curve.line(pt(..k)) } else { curve.cubic(pt(k.at(0), k.at(1)), pt(k.at(2), k.at(3)), pt(k.at(4), k.at(5))) })))
#let wood = rgb("#c98d5f")
#let steel = rgb("#c9ccd1")

// 1. Kaypoh has found a typewriter. The letter has only its first words so far, and three of them lie on the floor
#let letter = box(width: 62mm, height: 39mm, {
  // the small box on the ceiling, with its two holes and its lamp, and its cable to the typewriter
  bend(1.3pt + ink, (9.4, 9.6), (9.4, 15, 16, 22.4, 24.4, 21.4))
  panel(8.2, 0, 2.4, 3, fill: concrete, s: 0.9pt + ink)
  panel(3, 2.8, 12.8, 7.4, fill: c.main, s: 1.1pt + ink, r: 0.9mm)
  for x in (6.1, 9.4) { ball(x, 6.5, 1.15, fill: ink, s: none) }
  ball(13, 6.5, 0.8, fill: lit, s: 0.7pt + ink)
  // the table
  for x in (20.4, 56.4) { panel(x, 26.6, 1.8, 12.2, fill: wood, s: 0.9pt + ink) }
  panel(18, 24.8, 42.6, 2.1, fill: wood, s: 1pt + ink, r: 0.4mm)
  // the sheet, the roller and the machine
  panel(29.4, 1, 17.6, 14, s: 1pt + ink)
  at(31.1, 3, text(font: "Fira Mono", size: 5.2pt, weight: 500)[Dear])
  at(31.1, 5.9, text(font: "Fira Mono", size: 5.2pt, weight: 500)[neighbour,])
  seg(31.2, 10.6, 35.4, 10.6, 1pt + soft-ink)
  panel(36, 9.6, 0.5, 1.9, fill: ink, s: none)
  panel(25, 12.6, 26.4, 3.2, fill: ink, s: none, r: 1.3mm)
  panel(23.6, 13.2, 2, 2, fill: concrete, s: 0.8pt + ink, r: 0.4mm); panel(50.8, 13.2, 2, 2, fill: concrete, s: 0.8pt + ink, r: 0.4mm)
  shape(c.deep, (27.4, 15.6), (49, 15.6), (52.4, 24.8), (24, 24.8), s: 1.1pt + ink)
  for row in range(3) { for k in range(8 + row) { ball(38.2 + (k - (7 + row) / 2) * 2.3, 18.1 + row * 2.2, 0.72, fill: white, s: 0.6pt + ink) } }
  // an envelope that waits
  at(53.4, 19.4, rotate(-8deg, box(width: 7.2mm, height: 4.8mm, fill: white, stroke: 0.9pt + ink, { seg(0, 0, 3.6, 2.6, 0.8pt + ink); seg(3.6, 2.6, 7.2, 0, 0.8pt + ink) })))
  // what it threw away
  for (x, y, r) in ((29.6, 36.6, 2), (34.6, 37, 1.6), (49, 36.4, 2.2)) {
    shape(white, (x - r, y + 0.2 * r), (x - 0.7 * r, y - 0.7 * r), (x + 0.1 * r, y - r), (x + 0.9 * r, y - 0.5 * r), (x + r, y + 0.4 * r), (x + 0.4 * r, y + r), (x - 0.6 * r, y + 0.9 * r), s: 0.9pt + ink)
    for (u1, v1, u2, v2) in ((-0.7, -0.7, -0.1, -0.1), (-0.1, -0.1, -1, 0.2), (-0.1, -0.1, 0.4, 0.3), (0.4, 0.3, 0.9, -0.5), (0.4, 0.3, 0.4, 1), (-0.1, -0.1, 0.1, -1)) { seg(x + u1 * r, y + v1 * r, x + u2 * r, y + v2 * r, 0.55pt + soft-ink) }
  }
})
// 2. a water meter that tells its numbers by radio, and beside it the torch and the pencil that nobody needs any more
#let meter = box(width: 62mm, height: 39mm, {
  // the pipe of the block on its brackets, and the branch to one flat
  let pipe(x, y, w, h) = panel(x, y, w, h, fill: steel, s: 1pt + ink)
  pipe(6, 0, 4.4, 38.9)
  for y in (5, 31) { panel(4.6, y, 7.2, 1.8, fill: concrete, s: 0.9pt + ink, r: 0.3mm) }
  panel(5.2, 16.6, 6, 7, fill: steel, s: 1pt + ink, r: 0.5mm)
  pipe(11.2, 18.4, 25, 3.4)
  // the meter: a round face with five windows for the numbers and a small wheel, and its lid is open
  for x in (14.8, 30.2) { panel(x, 17.2, 2.6, 5.8, fill: concrete, s: 1pt + ink, r: 0.3mm) }
  at(18.4, 5.2, rotate(0deg, ellipse(width: 10.8mm, height: 4mm, fill: c.main, stroke: 1pt + ink)))
  ball(23.8, 20.1, 7.4, fill: c.main, s: 1.2pt + ink)
  ball(23.8, 20.1, 5.9, fill: white, s: 0.9pt + ink)
  for k in range(5) { panel(18.9 + k * 2, 16.9, 1.8, 2.6, s: 0.6pt + ink); inside(18.9 + k * 2, 16.9, 1.8, 2.6, text(font: "Fira Mono", size: 5pt, weight: 700, ("0", "0", "7", "3", "1").at(k))) }
  ball(23.8, 22.9, 1.7, fill: white, s: 0.7pt + ink)
  for k in range(6) { let a = k * 60deg; seg(23.8, 22.9, 23.8 + 1.4 * calc.cos(a), 22.9 + 1.4 * calc.sin(a), 0.6pt + c.deep) }
  // the small sender on top
  seg(23.8, 12.9, 23.8, 9.2, 1.2pt + ink)
  panel(20.6, 9.4, 6.4, 3.8, fill: lit, s: 1pt + ink, r: 0.5mm)
  seg(25.8, 9.4, 25.8, 4.4, 1.3pt + ink); ball(25.8, 4, 0.8, fill: c.deep, s: 0.7pt + ink)
  for r in (2.4, 4.2, 6) { place(top + left, curve(stroke: (paint: c.deep, thickness: 1.1pt, cap: "round"), curve.move(pt(25.8 + r * 0.72, 4 - r * 0.55)), curve.quad(pt(25.8 + r * 1.28, 4), pt(25.8 + r * 0.72, 4 + r * 0.55)))) }
  // a nail, the torch on its strap, and the web between the two of them and the wall
  ball(50, 6, 0.7, fill: ink, s: none)
  bend(1pt + ink, (50, 6), (47.4, 10, 47.6, 11, 48.6, 13.4)); bend(1pt + ink, (50, 6), (52.6, 10, 52.4, 11, 51.4, 13.4))
  panel(47.9, 13.2, 4.2, 11.4, fill: c.deep, s: 1pt + ink, r: 0.5mm)
  shape(concrete, (47.5, 24.6), (52.5, 24.6), (54, 29.4), (46, 29.4), s: 1pt + ink)
  oval(50, 29.4, 8, 2, fill: white, s: 0.9pt + ink)
  panel(49, 16, 2, 2.6, fill: lit, s: 0.7pt + ink, r: 0.4mm)
  for (x, y) in ((61, 9), (60.4, 15.2), (57.6, 20.4)) { seg(51.4, 9.4, x, y, 0.5pt + soft-ink) }
  for k in (0.36, 0.62, 0.9) {
    let p(x, y) = (51.4 + (x - 51.4) * k, 9.4 + (y - 9.4) * k)
    let (a, b, d) = (p(61, 9), p(60.4, 15.2), p(57.6, 20.4))
    bend(0.5pt + soft-ink, a, (a.at(0) - 0.9 * k, a.at(1) + 2 * k, b.at(0) - 1.2 * k, b.at(1) - 2 * k, b.at(0), b.at(1)), (b.at(0) - 1.6 * k, b.at(1) + 1.2 * k, d.at(0) - 0.4 * k, d.at(1) - 2.2 * k, d.at(0), d.at(1)))
  }
  ball(57.2, 12.8, 0.75, fill: ink, s: none)
  for m in (-1, 1) { for d in (-0.9, 0, 0.9) { seg(57.2, 12.8, 57.2 + m * 1.5, 12.8 + d, 0.5pt + ink) } }
})
#let props = (letter, meter)

#level-cover("A4.4",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (108mm, 9.4mm, 78deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*Letters to the management* go into the box on the ground floor. The small box on the third floor is not ours. It takes no letters. We hear that it wants to write some.],
  facts: (([#practice pages], [of practice, with room to write]), ([SL], [come here straight from Level 1]), ([No code], [you are the one who decides]), ([Checked], [by working out each number in two ways])),
  small: small)

#pagebreak()
#block-page(4, ..kaypoh-notice(4), here: here, gecko: (1, 5, 80deg), small: small)

#pagebreak()
// floor-words: the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("A4", code: false, like: knocks-first, moves: [move between words, pictures and numbers], floor-words: (
  ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("kaypoh", [nosy, or a nosy person (Hokkien)])))

#parts(f1, f2)

#pagebreak()
#about-page("A4",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 4 in Blk 4: two flats, both for SL and HL, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [A month of sounds with its letters, and a water meter with its hours, are two small programs, and the numbers on the pages come out of them. A second program works out each answer that can be calculated, and stops if the two differ or if a page gives an answer away.],
  facts: [Each key plan names the sources of the facts in its flat. Some cases are real, among them the tax office, the chat helper of an airline, the programs that look for machine-written text, and the new water meters. Blk 31 is not: its sounds, its letters and its litres are made up for this book and not measured.],
  made: [Typeset with Typst on #dated("blk-4-level-4").])
