// Blk 3, Level 3: Programming (syllabus A3.3). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the six flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-3-level-5.typ. Flats 01 to 03 are for SL and HL, flats 04 to 06 for HL only, so the cover tells SL which three to take.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a3-0301.typ" as f1
#import "flats/a3-0302.typ" as f2
#import "flats/a3-0303.typ" as f3
#import "flats/a3-0304.typ" as f4
#import "flats/a3-0305.typ" as f5
#import "flats/a3-0306.typ" as f6
#show: pages-of.with(foot: [Blk 3, Level 3#sep;Programming], title: "Blk 3, Level 3: Programming", bound: true, edition: "blk-3-level-3")
#let c = blocks.A3
#let small = [Booklet for Blk 3, Level 3, #dated("blk-3-level-3"). #small-print]

// the flats of this booklet, and those that SL needs. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A3.3").map(f => f.code)
#let for-sl = here.filter(k => not flat-of(k).hl)
#let practice(list) = list.map(k => flat-of(k).pages).sum()
#assert(here.len() == 6 and for-sl == ("A3.3.1", "A3.3.2", "A3.3.3"), message: "this booklet has six flats, and flats 04 to 06 are for HL only")

// something from each flat, to stand in its doorway on the cover: at most 13.4 mm wide and 27 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
// a plastic stool, as under every second table here: its seat is at y
#let stool(x, y, h: 8.4, w: 9) = {
  shape(c.deep, (x + 1, y + 1.4), (x + w - 1, y + 1.4), (x + w, y + h), (x + w - 1.9, y + h), (x + w - 2.6, y + 3.6), (x + 2.6, y + 3.6), (x + 1.9, y + h), (x, y + h), s: 0.8pt + ink)
  panel(x + 0.3, y, w - 0.6, 1.9, fill: c.main, r: 0.6mm)
}

// 1. four slips on a spike, as an order is kept at a food stall. Each asks for something else: a table, a row, a key, a stamp
#let slips = box(width: 13.4mm, height: 27mm, {
  panel(1.6, 25.4, 10.2, 1.5, fill: ink, s: none, r: 0.7mm)
  seg(6.7, 1.6, 6.7, 25.4, 1.8pt + ink)
  shape(ink, (6.2, 2.4), (7.2, 2.4), (6.7, 0.2), s: none)
  let slip(y, turn, body) = at(1.3, y, rotate(turn, box(width: 10.8mm, height: 5.1mm, fill: white, stroke: 0.9pt + ink, body)))
  slip(3.3, -4deg, { panel(1.4, 1.1, 3, 2.8, s: 0.7pt + ink); seg(1.4, 2.1, 4.4, 2.1, 0.7pt + ink); seg(2.9, 1.1, 2.9, 3.9, 0.7pt + ink); seg(6.4, 1.9, 9.4, 1.9, 0.9pt + soft-ink); seg(6.4, 3.4, 8.6, 3.4, 0.9pt + soft-ink) })
  slip(8.7, 3deg, { panel(1.2, 1.7, 3.6, 1.7, fill: lit, s: 0.7pt + ink); seg(6.4, 1.9, 9.4, 1.9, 0.9pt + soft-ink); seg(6.4, 3.4, 9, 3.4, 0.9pt + soft-ink) })
  slip(14.1, -2deg, { ball(2, 2.5, 0.95, fill: c.main, s: 0.7pt + ink); seg(3, 2.5, 5, 2.5, 1pt + ink); seg(4.5, 2.5, 4.5, 3.4, 1pt + ink); seg(6.4, 1.9, 9.4, 1.9, 0.9pt + soft-ink); seg(6.4, 3.4, 8.2, 3.4, 0.9pt + soft-ink) })
  slip(19.4, 3deg, { ball(3, 2.5, 1.5, fill: white, s: 0.8pt + c.deep); seg(2.3, 2.5, 2.8, 3.1, 0.9pt + c.deep); seg(2.8, 3.1, 3.8, 1.8, 0.9pt + c.deep); seg(6.4, 1.9, 9.4, 1.9, 0.9pt + soft-ink); seg(6.4, 3.4, 9, 3.4, 0.9pt + soft-ink) })
})
// 2. two lists on their stands, and strings from the lines of the one to the lines of the other
#let strings = box(width: 13.4mm, height: 27mm, {
  for (x, y) in ((2.1, 17), (11.3, 19.4)) { seg(x, y, x, 26, 1.5pt + ink); panel(x - 1.9, 25.6, 3.8, 1.2, fill: ink, s: none, r: 0.5mm) }
  let list(x, y, rows) = {
    panel(x, y, 4, 3 + rows * 3, s: 0.9pt + ink)
    panel(x, y, 4, 2.4, fill: c.deep, s: 0.9pt + ink)
    for k in range(rows) { seg(x + 0.9, y + 4.2 + k * 3, x + 3.1, y + 4.2 + k * 3, 1pt + soft-ink) }
  }
  list(0.1, 1.4, 5); list(9.3, 5.2, 4)
  // from row to row. A pin at both ends
  for (a, b, paint) in ((0, 1, c.main), (1, 0, pen), (2, 3, c.main), (4, 1, pen)) {
    let (ya, yb) = (1.4 + 4.2 + a * 3, 5.2 + 4.2 + b * 3)
    place(top + left, curve(stroke: 1pt + paint, curve.move(pt(3.7, ya)), curve.cubic(pt(5.8, ya + 0.9), pt(7.4, yb + 0.9), pt(9.7, yb))))
    for (x, y) in ((3.7, ya), (9.7, yb)) { ball(x, y, 0.55, fill: lit, s: 0.6pt + ink) }
  }
})
// 3. a pencil that is longer than the door is wide, and a rubber that has been used
#let pencil = box(width: 13.4mm, height: 27mm, {
  at(0, 0, box(width: 13.4mm, height: 27mm, {
    at(6.3, 0.1, rotate(17deg, origin: top + left, box(width: 3.4mm, height: 26mm, {
      panel(0, 0, 3.4, 2.6, fill: rgb("#f0a7a0"), s: 0.9pt + ink, r: (top: 0.8mm))
      panel(0, 2.4, 3.4, 1.7, fill: concrete, s: 0.9pt + ink)
      panel(0, 4.1, 3.4, 17, fill: c.main, s: 0.9pt + ink)
      panel(1.1, 4.1, 1.2, 17, fill: c.tint, s: none)
      shape(rgb("#e3c08f"), (0, 21.1), (3.4, 21.1), (1.7, 25.8), s: 0.9pt + ink)
      shape(ink, (1.1, 24.1), (2.3, 24.1), (1.7, 25.8), s: none)
    })))
  }))
  // the rubber in its paper, with one corner gone, and what it has rubbed off
  shape(white, (6.4, 22.2), (7.4, 21.6), (13, 21.6), (13, 26.6), (6.4, 26.6), s: 0.9pt + ink)
  panel(8.6, 21.6, 4.4, 5, fill: c.deep, s: 0.9pt + ink)
  seg(9.6, 24.1, 12, 24.1, 1.1pt + white)
  for (x, y) in ((5.4, 26.2), (4.5, 25.4), (5.7, 25)) { ball(x, y, 0.28, fill: ink, s: none) }
})
// 4. an abacus on a stool. It shows fifty, the age of the estate
#let abacus = box(width: 13.4mm, height: 27mm, {
  stool(2.2, 18.6, h: 8.2)
  panel(0.2, 0.4, 13, 18, fill: rgb("#c98d5f"), s: 1pt + ink, r: 0.6mm)
  panel(1.2, 1.4, 11, 16, fill: white, s: 0.7pt + ink)
  let bead(x, y, on) = at(x - 1, y, ellipse(width: 2mm, height: 1.55mm, fill: if on { lit } else { c.main }, stroke: 0.7pt + ink))
  for k in range(5) {
    let x = 2.3 + k * 2.2
    seg(x, 1.4, x, 17.4, 0.8pt + ink)
    // two beads over the bar, five under it. The one that counts touches the bar
    bead(x, 1.6, false); bead(x, if k == 3 { 4.5 } else { 3.2 }, k == 3)
    for i in range(5) { bead(x, 17.2 - (i + 1) * 1.6, false) }
  }
  panel(0.9, 6.1, 11.6, 1.1, fill: rgb("#c98d5f"), s: 0.8pt + ink)
})
// 5. a window with its curtain half drawn: a list hangs behind it, and two of its columns can be read
#let window = box(width: 13.4mm, height: 27mm, {
  seg(0, 1.4, 13.4, 1.4, 1.6pt + ink)
  for x in (0.3, 13.1) { ball(x, 1.4, 0.7, fill: ink, s: none) }
  panel(1, 2.6, 11.4, 16.4, fill: white, s: 1.1pt + ink)
  // the list behind the glass
  panel(2.6, 5, 9, 2.4, fill: c.deep, s: none)
  for k in range(4) { seg(2.6, 9.8 + k * 2.3, 11.6, 9.8 + k * 2.3, 0.6pt + rule-grey) }
  for k in range(4) { seg(7.4, 8.8 + k * 2.3, 8.8, 8.8 + k * 2.3, 1.1pt + soft-ink); seg(9.8, 8.8 + k * 2.3, 11, 8.8 + k * 2.3, 1.1pt + soft-ink) }
  seg(9.3, 5, 9.3, 16.8, 0.6pt + rule-grey)
  // the curtain on its rings, with its folds
  for k in range(4) { ball(1.3 + k * 1.6, 1.7, 0.45, fill: white, s: 0.6pt + ink) }
  place(top + left, curve(fill: c.main, stroke: 0.9pt + ink, curve.move(pt(0.4, 2.2)), curve.line(pt(6.6, 2.2)), curve.cubic(pt(6, 9), pt(6.9, 14), pt(6.4, 20.4)), curve.quad(pt(5.6, 21.2), pt(4.8, 20.4)), curve.quad(pt(4, 21.2), pt(3.3, 20.4)), curve.quad(pt(2.5, 21.2), pt(1.8, 20.4)), curve.quad(pt(1, 21), pt(0.2, 20.4)), curve.close(mode: "straight")))
  for x in (1.9, 3.5, 5) { seg(x, 3, x - 0.1, 20, 0.7pt + c.deep) }
  panel(6.9, 19, 6.4, 1.3, fill: wall-dark, s: 0.8pt + ink)
  // the slippers of whoever lives there
  for x in (3.4, 7.2) { place(top + left, curve(fill: lit, stroke: 0.8pt + ink, curve.move(pt(x, 26.6)), curve.cubic(pt(x - 0.5, 24.2), pt(x + 3.2, 24.2), pt(x + 2.9, 26.6)), curve.close(mode: "straight"))) }
})
// 6. the laptop with the book, on a stool. Its battery is empty, and the plug lies on the floor
#let laptop = box(width: 13.4mm, height: 27mm, {
  stool(1.4, 15.6, h: 11)
  panel(0.9, 3.2, 10, 9.6, fill: ink, s: 1pt + ink, r: 0.7mm)
  panel(1.6, 3.9, 8.6, 8, fill: rgb("#33333d"), s: none)
  // the battery with its last bar
  panel(2.9, 6.1, 5.4, 3.3, fill: none, s: 1.1pt + white, r: 0.4mm)
  panel(8.3, 7, 0.8, 1.5, fill: white, s: none)
  panel(3.4, 6.6, 0.9, 2.3, fill: lit, s: none)
  shape(wall-dark, (0.8, 12.8), (11, 12.8), (11.9, 15.4), (0, 15.4), s: 0.9pt + ink)
  for k in range(3) { seg(1.7 - k * 0.25, 13.5 + k * 0.5, 10.1 + k * 0.25, 13.5 + k * 0.5, 0.6pt + soft-ink) }
  place(top + left, curve(stroke: (paint: ink, thickness: 1pt, cap: "round"), curve.move(pt(11.6, 15)), curve.cubic(pt(13.6, 17), pt(11, 20.4), pt(12, 23.2))))
  panel(11.2, 23.1, 1.6, 2.1, fill: ink, s: none, r: 0.3mm)
  for x in (11.6, 12.4) { seg(x, 25.1, x, 26.5, 0.8pt + ink) }
})
#let props = (slips, strings, pencil, abacus, window, laptop)

#level-cover("A3.3",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (92mm, 9.6mm, 104deg),
  languages: [SQL],
  notice-title: [Notice],
  notice-body: [*On Saturdays the tables open at seven.* They are made of stone, so at six they look just the same. At six they are closed. Please believe us.],
  facts: (([#practice(here) pages], [of practice, with room to write]), ([SL], [take #for-sl.map(number-of).join([, ], last: [ and ]): #practice(for-sl) pages]), ([SQL], [typed on the site, and marked by running it]), ([Checked], [by asking every query in two ways])),
  small: small)

#pagebreak()
#block-page(3, ..swap-notice(3), here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// floor-words: the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
// flat 01 keeps the four languages in a table, so the room "Die die must know" says so
#guide-page("A3", code: false, keep: [Three, or one table.], like: cards-first, moves: [move between words, tables and SQL], floor-words: (
  ("Ah Boy", [what a boy is often called]), ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("chapteh", [a feathered shuttle to kick]),
  ("five stones", [small bags to toss and catch]), ("ice ball", [shaved ice with syrup]), ("Kakak", [older sister (Malay)]), ("myna", [a bold dark grey bird]), ("Nenek, Paati", [grandmother (Malay, Tamil)])))

#parts(f1, f2, f3, f4, f5, f6)

#pagebreak()
#about-page("A3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 3 in Blk 3: six flats, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [Every query and every change on these pages was run in the database SQLite, and worked out once more in plain Python. The two must agree. What SQLite does not know, such as TRUNCATE or a change through a view, was tried in MySQL 8.0. For the power cuts of #number-of("A3.3.6") a real file was copied after each line, as it was at that moment, and opened again. A second program works out each answer that can be calculated, and stops if a page gives it away.],
  facts: [Each key plan names the sources of the facts in its flat. What the cards show is real. The cards themselves, the people at the tables and their copies are made up for this book, and so are the small databases of the questions, from a baking contest to a group that counts rare birds. A case that is real has its date on the page.],
  made: [Typeset with Typst on #dated("blk-3-level-3").])
