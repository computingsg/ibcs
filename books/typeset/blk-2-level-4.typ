// Blk 2, Level 4: Security (syllabus A2.4). The booklet of the level: the cover, the page of the block, the guide to a
// flat, the four flats in order, their key plans for the teacher and a page about the making. The problem set of the level
// is in blk-2-level-5.typ. Flats 01 and 04 are for SL and HL, flats 02 and 03 for HL only, so the cover tells SL which two to
// take. Two letters are about a line of code, and no flat asks for a program.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a2-0401.typ" as f1
#import "flats/a2-0402.typ" as f2
#import "flats/a2-0403.typ" as f3
#import "flats/a2-0404.typ" as f4
#show: pages-of.with(foot: [Blk 2, Level 4#sep;Security], title: "Blk 2, Level 4: Security", bound: true, edition: "blk-2-level-4")
#let c = blocks.A2
#let small = [Booklet for Blk 2, Level 4, #dated("blk-2-level-4"). #small-print]

// the flats of this booklet, and those that SL needs. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A2.4").map(f => f.code)
#let for-sl = here.filter(k => not flat-of(k).hl)
#let practice(list) = list.map(k => flat-of(k).pages).sum()
#assert(here.len() == 4 and for-sl == ("A2.4.1", "A2.4.4"), message: "this booklet has four flats, and flats 02 and 03 are for HL only")

// something from each flat, to stand beside its door on the cover: at most 20 mm wide and 38 mm high. Four doors leave 22.5 mm
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))

// 1. the cap of the guard on its hook, and the list on a clipboard. The marks at the ends say nothing about which rule counts
#let clipboard = box(width: 20mm, height: 33mm, {
  // the hook and the cap
  ball(10, 0.9, 0.8, fill: ink, s: none)
  place(top + left, curve(fill: c.deep, stroke: 1pt + ink, curve.move(pt(4.6, 6.2)), curve.cubic(pt(4.4, 0.4), pt(15.6, 0.4), pt(15.4, 6.2)), curve.close(mode: "straight")))
  panel(4.3, 5.2, 11.4, 1.6, fill: c.main, s: 1pt + ink)
  place(top + left, curve(fill: ink, stroke: 1pt + ink, curve.move(pt(5.6, 7)), curve.quad(pt(10, 9.6), pt(14.4, 7)), curve.close(mode: "straight")))
  ball(10, 3.9, 0.95, fill: lit, s: 0.7pt + ink)
  // the board, its paper and its clip
  panel(1.8, 11, 16.4, 21.8, fill: c.main, s: 1.1pt + ink, r: 1mm)
  panel(3.4, 13.4, 13.2, 17.8, s: 0.8pt + ink)
  panel(6.2, 10.1, 7.6, 2.9, fill: concrete, s: 1pt + ink, r: 0.7mm)
  for (k, w, in-or-back) in ((0, 4.4, false), (1, 3.4, true), (2, 4.8, true), (3, 2.8, false)) {
    let y = 16.2 + k * 3.9
    inside(3.8, y - 1.5, 2.4, 3, cond([#(k + 1)], weight: 700, size: 8pt, track: 0em))
    seg(6.9, y, 6.9 + w, y, 1pt + soft-ink)
    // in: an arrow to the right. Back: an arrow to the left
    let (from, to) = if in-or-back { (12.8, 15.6) } else { (15.6, 12.8) }
    let d = if in-or-back { -1.1 } else { 1.1 }
    for s in ((from, y, to, y), (to + d, y - 0.9, to, y), (to + d, y + 0.9, to, y)) { seg(..s, (paint: c.deep, thickness: 1.2pt, cap: "round")) }
  }
})
// 2. the lock of the gift cupboard with its three wheels, and a few of the empty cards on the floor
#let wheels = box(width: 20mm, height: 33mm, {
  // the plate that the lock hangs on, and the shackle
  panel(4.4, 0.3, 11.2, 3.4, fill: concrete, s: 1pt + ink, r: 0.5mm)
  for x in (6, 14) { ball(x, 2, 0.42, fill: ink, s: none) }
  for s in ((paint: ink, thickness: 8.4pt), (paint: wall-dark, thickness: 6pt)) { place(top + left, curve(stroke: s, curve.move(pt(5.3, 12.4)), curve.line(pt(5.3, 7.4)), curve.cubic(pt(5.3, 1.2), pt(14.7, 1.2), pt(14.7, 7.4)), curve.line(pt(14.7, 12.4)))) }
  // the body and the wheels: each shows a digit, with half of the one above and half of the one below
  panel(1.4, 10.6, 17.2, 13.6, fill: c.main, s: 1.1pt + ink, r: 1.6mm)
  for (k, (a, b, d)) in ((3, 4, 5), (8, 9, 0), (1, 2, 3)).enumerate() {
    at(3.2 + k * 4.7, 12.3, box(width: 4.2mm, height: 10.2mm, fill: white, stroke: 0.9pt + ink, radius: 0.5mm, clip: true, {
      place(center + horizon, dy: -4.6mm, cond([#a], weight: 600, size: 9pt, fill: concrete, track: 0em))
      place(center + horizon, cond([#b], weight: 700, size: 12pt, track: 0em))
      place(center + horizon, dy: 4.6mm, cond([#d], weight: 600, size: 9pt, fill: concrete, track: 0em))
    }))
  }
  // the cards: nobody has written on them
  for (x, y, turn) in ((1.6, 28.4, -5deg), (10.6, 28, 6deg), (6.2, 27.2, -12deg)) { at(x, y, rotate(turn, box(width: 7.8mm, height: 4.6mm, radius: 0.4mm, fill: white, stroke: 0.9pt + ink))) }
})
// 3. the gate in front of the door, as flats here have it: it stands open against the wall, so this home has two things in a row
// that a visitor must pass. Two flyers are stuck in its bars, a plain one and a striped one, as on the page
#let gate = box(width: 20mm, height: 38mm, {
  let bar(x, y, w, h) = panel(x, y, w, h, fill: c.main, s: 0.7pt + ink)
  // the hinges on the frame of the door
  for y in (4.4, 31) { panel(-2.3, y, 3.2, 1.5, fill: ink, s: none, r: 0.3mm) }
  // the bars, and the pattern between them
  for k in range(5) { bar(3.15 + k * 2.95, 2, 0.8, 34.4) }
  for (a, b, e, f) in ((2, 18.2, 9.7, 12), (9.7, 12, 17.4, 18.2), (17.4, 18.2, 9.7, 24.4), (9.7, 24.4, 2, 18.2)) { seg(a, b, e, f, (paint: ink, thickness: 2.9pt, cap: "round")); seg(a, b, e, f, (paint: c.main, thickness: 1.6pt, cap: "round")) }
  // the frame, and the lock on the side that opens
  for (x, y, w, h) in ((0.7, 1, 1.5, 36), (17.2, 1, 1.5, 36), (0.7, 1, 18, 1.5), (0.7, 35.5, 18, 1.5), (2.2, 10.9, 15, 1.1), (2.2, 24.4, 15, 1.1)) { bar(x, y, w, h) }
  panel(15.2, 15.6, 3.5, 5.2, fill: concrete, s: 1pt + ink, r: 0.4mm)
  ball(16.9, 17.5, 0.7, fill: ink, s: none)
  seg(16.9, 17.6, 16.9, 19.3, 1.1pt + ink)
  // the flyers
  at(3.2, 5.2, rotate(-8deg, box(width: 7.6mm, height: 5.4mm, fill: white, stroke: 0.9pt + ink, { for (k, w) in (5, 3.6, 4.6).enumerate() { seg(1.1, 1.3 + k * 1.4, 1.1 + w, 1.3 + k * 1.4, 0.8pt + soft-ink) } })))
  at(8.8, 27.4, rotate(7deg, box(width: 7.6mm, height: 5.4mm, fill: white, stroke: 0.9pt + ink, clip: true, { for k in range(8) { seg(k * 1.55 - 3, 5.4, k * 1.55 + 0.4, 0, 1.4pt + c.deep) } })))
})
// 4. two keys whose teeth fit into each other. Neither has a number on it: the page asks for the numbers
#let keys = box(width: 20mm, height: 33mm, {
  // how far each tooth of the upper key reaches. The other key has what is left of the room between the two shafts
  let teeth = (1.1, 4.3, 1.7, 3.7, 0.9)
  let (first, step, room, gap) = (12.4, 2.5, 5.6, 0.55)
  let (a, b) = (5.6, 11.2)                       // the inner side of each shaft
  let end = first + teeth.len() * step
  let edge(k, x) = ((x, first + k * step), (x, first + (k + 1) * step))
  let upper = ((a - 2, 8), (a, 8), (a, first)) + teeth.enumerate().map(((k, t)) => edge(k, a + t)).join() + ((a, end), (a - 1, end + 1.6), (a - 2, end))
  let lower = ((b + 2, 29), (b, 29), (b, end)) + teeth.enumerate().rev().map(((k, t)) => edge(k, a + t + gap).rev()).join() + ((b, first), (b + 1, first - 1.6), (b + 2, first))
  shape(c.main, ..upper, s: 1pt + ink)
  ball(4.6, 5.4, 4.5, fill: c.main, s: 1.1pt + ink)
  ball(4.6, 3.8, 1.5, fill: th.wall, s: 1pt + ink)
  // the nail that the upper key hangs on
  ball(4.6, 2.9, 0.65, fill: ink, s: none)
  shape(lit, ..lower, s: 1pt + ink)
  panel(7.9, 24.9, 8.6, 7.9, fill: lit, s: 1.1pt + ink, r: 1.8mm)
  ball(12.2, 29.6, 1.5, fill: th.wall, s: 1pt + ink)
})
#let props = (clipboard, wheels, gate, keys)

#level-cover("A2.4",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (143mm, 9.4mm, 78deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*Found on the stairs:* one key, with a tag that says which door it opens. Will the owner please come soon. We have told nobody, except on this board.],
  facts: (([#practice(here) pages], [of practice, with room to write]), ([SL], [take #for-sl.map(number-of).join([ and then ]): #practice(for-sl) pages]), ([No programs], [you write the rules]), ([Checked], [by running each game as a program])),
  small: small)

#pagebreak()
// the third notice of the page is from the club that plays through the whole block: the rules of its game, and the week it is in.
// The weeks that are over are struck out, as on a calendar on the wall
#let weeks(now) = grid(columns: 4, column-gutter: 1.1mm, ..range(1, 5).map(k => box(width: 14.6mm, height: 4.2mm, radius: 1pt, clip: true, fill: if k == now { lit } else { white }, stroke: (if k == now { 1.4pt } else { 0.7pt }) + ink, {
  place(center + horizon, cond([WEEK #k], weight: if k == now { 700 } else { 500 }, size: 7.2pt, track: 0.04em))
  if k < now { place(top + left, line(start: (0.9mm, 3.5mm), end: (13.7mm, 0.7mm), stroke: 0.9pt + pen)) }
})))
#block-page(2,
  lift-title: [Notice from the youth club], lift-by: [The organizer], lift-wide: true,
  lift: {
    set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)))
    grid(columns: (64mm, 1fr, 1fr), column-gutter: 6mm, align: left + top,
      [This month we play *Angel and Mortal*. You are the secret angel of another player, your mortal, and send notes and small gifts under a pen name.
        #v(-0.4mm)
        #weeks(4)],
      enum([Only the club plays, and the organizer knows every pair.], [Nothing private on a note.]),
      enum(start: 3, [Gifts go over the table at Blk~14, and nobody meets alone.], [The gecko is nobody’s mortal.]))
  },
  here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// flat 03 keeps its eight measures in a toolbox, so the room "Die die must know" says so.
// floor-words: the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("A2", code: false, keep: [Three, or one toolbox.], floor-words: (
  ("Angel and Mortal", [a game of secret gifts]), ("Blk", [short for Block (of flats)]), ("void deck", [the open ground floor of a block])))

#parts(f1, f2, f3, f4)

#pagebreak()
#about-page("A2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 4 in Blk 2: four flats, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [Each game of this level was written as a small program: the guard and the list, the table full of cards and the lock, the two checks in a row, the keys and their remainders. The numbers, tables and worked examples on the pages come out of those programs. A second program works out the answers from what the pages print. It stops if a page gives an answer away.],
  facts: [Each key plan names the sources of the facts in its flat. The club, its players and their notes are invented, and so are the shops, firms and logs of the questions. An attack is told by what people see and what they lose. No page gives a tool or a command for one.],
  made: [Typeset with Typst on #dated("blk-2-level-4").])
