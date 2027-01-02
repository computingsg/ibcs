// Blk 2, Level 2: Architecture (syllabus A2.2). The booklet of the level: the cover, the page of the block, the guide to a
// flat, the four flats in order, their key plans for the teacher and a page about the making. The problem set of the level
// is in blk-2-level-5.typ. Flats 01, 03 and 04 are for SL and HL, flat 02 for HL only. No flat has code.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a2-0201.typ" as f1
#import "flats/a2-0202.typ" as f2
#import "flats/a2-0203.typ" as f3
#import "flats/a2-0204.typ" as f4
#show: pages-of.with(foot: [Blk 2, Level 2#sep;Architecture], title: "Blk 2, Level 2: Architecture", bound: true, edition: "blk-2-level-2")
#let c = blocks.A2
#let small = [Booklet for Blk 2, Level 2, #dated("blk-2-level-2"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A2.2").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 4 and here.filter(k => flat-of(k).hl) == ("A2.2.2",), message: "this booklet has four flats, and only the second one is for HL only")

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

// 1. a plan with pins and string: blocks around a table, and the ball of string on the floor
#let string = box(width: 20mm, height: 33mm, {
  let cord = (paint: c.deep, thickness: 1.5pt, cap: "round")
  let pins = ((4.2, 4.6, 12), (15.6, 4.4, 15), (15.8, 14.2, 18), (4.3, 14.4, 11))
  panel(0.5, 0.7, 19, 17.6, s: 1pt + ink)
  for (x, y, _) in pins { seg(x, y, 10, 9.4, cord) }
  // from the table the string runs down to its ball
  bow(10, 10.4, 11.4, 17, 9, 24, cord)
  panel(7.6, 8, 4.8, 2.7, fill: lit, s: 1pt + ink, r: 0.4mm)
  for (x, y, n) in pins {
    ball(x, y, 2.35, s: 1pt + ink)
    inside(x - 2.35, y - 2.35, 4.7, 4.7, cond([#n], weight: 700, size: 7.2pt, track: 0em))
  }
  // the loose end lies on the floor
  place(top + left, curve(stroke: cord, curve.move(pt(14.6, 30.6)), curve.cubic(pt(16.6, 33.4), pt(17.6, 30), pt(19.4, 32.4))))
  at(4, 20.6, box(width: 12mm, height: 12mm, radius: 50%, clip: true, fill: c.main, stroke: 1pt + ink, {
    let thread = 0.9pt + white
    for k in range(5) { bow(-0.5, 4.2 + k * 1.5, 6, -0.6 + k * 1.9, 12.5, 2.8 + k * 1.5, thread) }
    for (k, r) in (5.4, 3.9, 2.4).enumerate() { ball(2.6, 11.4, r, fill: if k == 0 { c.main } else { none }, s: thread) }
  }))
})
// 2. the notice board at the bus stop, with the things that helpers look after: a list, a photo, an envelope, a number tag
#let board = box(width: 20mm, height: 33mm, {
  for x in (2.2, 16.4) { panel(x, 3, 1.4, 30, fill: concrete, s: 0.9pt + ink) }
  panel(0.5, 2.6, 19, 20, fill: c.main, s: 1.1pt + ink, r: 0.6mm)
  panel(1.7, 3.8, 16.6, 17.6, fill: wall, s: 0.7pt + ink)
  shape(c.deep, (-0.2, 2.6), (1.6, 0.3), (18.4, 0.3), (20.2, 2.6), s: 1pt + ink)
  let pin(x, y) = ball(x, y, 0.5, fill: ink, s: none)
  // the list
  at(2.7, 5, rotate(-2deg, box(width: 6.6mm, height: 8.6mm, fill: white, stroke: 0.7pt + ink, {
    for k in range(4) { seg(0.9, 2.3 + k * 1.5, 3.4, 2.3 + k * 1.5, 0.9pt + soft-ink); seg(4.4, 2.3 + k * 1.5, 5.7, 2.3 + k * 1.5, 0.9pt + c.deep) }
  })))
  pin(6, 5.6)
  // the photo: a hill and the sun
  at(10.9, 4.9, rotate(3deg, box(width: 6.4mm, height: 6mm, fill: white, stroke: 0.7pt + ink, {
    at(0.6, 0.6, box(width: 5.2mm, height: 3.9mm, clip: true, fill: c.tint, { ball(3.9, 1.1, 0.7, fill: lit, s: none); shape(c.deep, (-0.4, 4.1), (1.9, 1.3), (3.6, 4.1), s: none); shape(ink, (2, 4.1), (3.8, 2.3), (5.8, 4.1), s: none) }))
  })))
  pin(14.1, 5.3)
  // the envelope
  at(3, 15.3, rotate(2deg, box(width: 7.2mm, height: 4.8mm, fill: white, stroke: 0.8pt + ink, { seg(0, 0, 3.6, 2.7, 0.7pt + ink); seg(7.2, 0, 3.6, 2.7, 0.7pt + ink) })))
  pin(6.6, 15.5)
  // the number tag, on its hook
  seg(14.4, 12.4, 13.2, 14.4, 0.8pt + ink)
  seg(14.4, 12.4, 15.6, 14.4, 0.8pt + ink)
  pin(14.4, 12.4)
  panel(11.8, 14.1, 5.2, 5.6, fill: lit, s: 0.9pt + ink, r: 0.9mm)
  inside(11.8, 14.1, 5.2, 5.6, cond([7], weight: 700, size: 11pt, track: 0em))
})
// 3. the sheet with the clues on the wall, and a copy of it that is half written
#let copying = box(width: 20mm, height: 33mm, {
  let widths = (9.2, 7.6, 8.8, 9.4, 6.4, 8.4)
  let sheet(x, y, turn, full) = at(x, y, rotate(turn, box(width: 12.4mm, height: 14.2mm, fill: white, stroke: 1pt + ink, {
    seg(1.5, 2.2, 7.4, 2.2, 1.9pt + c.deep)
    for (k, w) in widths.slice(0, full).enumerate() { seg(1.5, 4.5 + k * 1.6, 1.5 + w, 4.5 + k * 1.6, 1pt + soft-ink) }
  })))
  sheet(0.8, 0.9, -3deg, 6)
  ball(7, 2, 0.75, fill: ink, s: none)
  sheet(4.4, 17.4, 2deg, 2)
  // the pencil writes the third line
  seg(5.9, 25, 9.8, 25.1, 1pt + soft-ink)
  at(9.9, 25.2, rotate(-52deg, origin: top + left, box(width: 11mm, height: 2.2mm, {
    shape(lit, (2.2, -1.1), (9.4, -1.1), (9.4, 1.1), (2.2, 1.1), s: 0.9pt + ink)
    shape(white, (0, 0), (2.2, -1.1), (2.2, 1.1), s: 0.9pt + ink)
    shape(ink, (0, 0), (0.9, -0.45), (0.9, 0.45), s: none)
    shape(c.main, (9.4, -1.1), (11, -1.1), (11, 1.1), (9.4, 1.1), s: 0.9pt + ink)
  })))
})
// 4. the letterboxes of a block. Somebody has put slips in one part of them
#let letterboxes = box(width: 20mm, height: 33mm, {
  let (w, h, x0, y0) = (2.9, 3.7, 1.3, 1.5)
  // the plinth
  panel(2.2, 27.2, 15.6, 5.6, fill: concrete, s: 1pt + ink)
  panel(0.4, 0.6, 19.2, 26.6, fill: wall-dark, s: 1.1pt + ink, r: 0.5mm)
  for row in range(6) { for col in range(6) {
    let (x, y) = (x0 + col * w, y0 + row * h + 0.95)
    let slip = col == 2
    panel(x, y, w, h, fill: if slip { c.main } else { white }, s: 0.6pt + ink)
    seg(x + 0.6, y + 1.1, x + w - 0.6, y + 1.1, 1.2pt + ink)
    ball(x + w - 0.75, y + h - 0.8, 0.28, fill: ink, s: none)
  } }
  // the slips stick out of the slots, and a thick frame holds the boxes of this part together
  for row in range(6) { at(x0 + 2 * w + 0.55, y0 + row * h + 2.05, rotate(-4deg, rect(width: 1.8mm, height: 1.7mm, fill: white, stroke: 0.6pt + ink))) }
  panel(x0 + 2 * w, y0 + 0.95, w, 6 * h, fill: none, s: 1.9pt + ink)
})
#let props = (string, board, copying, letterboxes)

#level-cover("A2.2",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (108mm, 9.6mm, 76deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To all who ask the office when the corridor is washed:* on the first Tuesday, as last month and the month before. Please write it down this time. The queue behind you thanks you.],
  facts: (([#practice pages], [of practice, with room to write]), ([No code], [you are the network]), ([Checked], [by running each game as a program])),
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
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column.
// "what" ends a joke of flat 02. With its dots it stands first in the order of the alphabet, and no column gets too wide
#guide-page("A2", code: false, floor-words: (
  ("Angel and Mortal", [a game of secret gifts]), ("Blk", [short for Block (of flats)]), ("void deck", [the open ground floor of a block]), ("..., what", [at the end: as you know])))

#parts(f1, f2, f3, f4)

#pagebreak()
#about-page("A2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 2 in Blk 2: four flats, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [Each game of this level was written as a small program: the three plans and their paths, the slips of the helper, the sheet that is handed on, the letterboxes and their first bits. The numbers, tables and worked examples on the pages come out of those programs. A second program works out the answers from what the pages print. It stops if a page gives an answer away.],
  facts: [Each key plan names the sources of the facts in its flat. The club, its players and its notes, the helpers, and the sheet with its clues are invented. Where a price is made up, the page says so. A game keeps the idea of the thing that it stands for, and in every flat one question asks where the two differ.],
  made: [Typeset with Typst on #dated("blk-2-level-2").])
