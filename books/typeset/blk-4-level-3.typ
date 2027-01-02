// Blk 4, Level 3: Machine learning approaches (syllabus A4.3). The booklet of the level: the cover, the page of the block, the
// guide to a flat, the ten flats in order, their key plans for the teacher and a page about the making. The problem set of the
// level is in blk-4-level-5.typ. Every flat of this level is HL only, so the cover sends SL on to Level 4.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a4-0301.typ" as f1
#import "flats/a4-0302.typ" as f2
#import "flats/a4-0303.typ" as f3
#import "flats/a4-0304.typ" as f4
#import "flats/a4-0305.typ" as f5
#import "flats/a4-0306.typ" as f6
#import "flats/a4-0307.typ" as f7
#import "flats/a4-0308.typ" as f8
#import "flats/a4-0309.typ" as f9
#import "flats/a4-0310.typ" as f10
#let level-words = level-name("A4.3")
#show: pages-of.with(foot: [Blk 4, Level 3#sep;#level-words], title: "Blk 4, Level 3: " + level-words, bound: true, edition: "blk-4-level-3")
#let c = blocks.A4
// some questions use the numbers of a real study, so the small print may not say that all data are invented
#let small = {
  show "People and data are invented.": [People and most data are invented.]
  [Booklet for Blk 4, Level 3, #dated("blk-4-level-3"). #small-print]
}

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A4.3").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 10 and here.all(k => flat-of(k).hl), message: "this booklet has ten flats, all of them for HL only")

// something from each flat, to stand in its doorway on the cover: at most 13.4 mm wide and 27 mm high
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
#let water = rgb("#a9cfe6")
#let wood = rgb("#c98d5f")
#let steel = rgb("#c9ccd1")
// a plastic stool, as under every second table here: its seat is at y
#let stool(x, y, h: 8.4, w: 9) = {
  shape(c.deep, (x + 1, y + 1.4), (x + w - 1, y + 1.4), (x + w, y + h), (x + w - 1.9, y + h), (x + w - 2.6, y + 3.6), (x + 2.6, y + 3.6), (x + 1.9, y + h), (x, y + h), s: 0.8pt + ink)
  panel(x + 0.3, y, w - 0.6, 1.9, fill: c.main, r: 0.6mm)
}

// 1. a shower that somebody takes after midnight, and the duck that is there every time
#let shower = box(width: 13.4mm, height: 27mm, {
  // the pipe on the wall, its tap and the head
  bend((paint: ink, thickness: 2.6pt, cap: "round"), (12.1, 21.4), (12.1, 5), (12.1, 0.8, 7.2, 0.4, 6.4, 3))
  bend((paint: steel, thickness: 1.2pt, cap: "round"), (12.1, 21.4), (12.1, 5), (12.1, 0.8, 7.2, 0.4, 6.4, 3))
  ball(12, 15.6, 1.3, fill: c.main, s: 0.9pt + ink)
  shape(c.main, (4.5, 3), (8.3, 3), (10, 6), (2.8, 6), s: 1pt + ink)
  // the water falls in straight lines
  for (x1, x2) in ((3.5, 1.4), (5, 3.9), (6.4, 6.4), (7.8, 8.7)) { seg(x1, 7.2, x2, 23.8, (paint: rgb("#3c82b8"), thickness: 1.3pt, dash: (4pt, 2.4pt), cap: "round")) }
  // the puddle and the duck
  oval(6, 25.2, 11.6, 3.2, fill: water, s: 0.9pt + ink)
  bend(0.9pt + ink, fill: lit, (2.9, 23.3), (3.2, 26, 8.2, 26.2, 8.5, 22.6), (7.4, 23.4, 6.6, 23.4, 5.8, 23.1), (4.8, 22.9, 3.6, 23, 2.9, 23.3))
  ball(4.4, 21.9, 1.6, fill: lit, s: 0.9pt + ink)
  shape(rgb("#e38b0b"), (3, 21.6), (1.5, 22.3), (3, 22.9), s: 0.7pt + ink)
  ball(4, 21.5, 0.3, fill: ink, s: none)
})
// 2. the windows of a block at night: in one nobody knows, so ask the neighbours
#let neighbours = box(width: 13.4mm, height: 27mm, {
  panel(0.4, 1.9, 12.6, 25, fill: c.main, s: 1.1pt + ink)
  panel(0, 0.6, 13.4, 1.6, fill: concrete, s: 0.9pt + ink)
  let who = (("a", none, "b"), (none, "b", "a"), ("b", "?", "a"), ("a", none, none), (none, "b", "a"))
  for (row, line) in who.enumerate() { for (k, w) in line.enumerate() {
    let (x, y) = (1.3 + k * 3.75, 3.4 + row * 4.75)
    panel(x, y, 3.3, 3.6, fill: if w == "?" { white } else if w == none { rgb("#5b5470") } else { lit }, s: (if w == "?" { 1.3pt } else { 0.7pt }) + ink)
    if w == "?" { inside(x, y, 3.3, 3.6, cond([?], weight: 800, size: 9pt, track: 0em)) }
    if w in ("a", "b") {
      place(top + left, dx: x * 1mm, dy: y * 1mm, box(width: 3.3mm, height: 3.6mm, clip: true, {
        oval(1.65, 3.7, 2.6, 2, fill: if w == "a" { c.deep } else { white }, s: 0.6pt + ink)
        ball(1.65, 1.75, 0.8, fill: if w == "a" { ink } else { white }, s: 0.6pt + ink)
      }))
    }
  } }
})
// 3. a flap for the cat, and the cat with something in its mouth
#let cat-flap = box(width: 13.4mm, height: 27mm, {
  panel(0.4, 0.6, 12.6, 26.2, fill: c.tint, s: 1.1pt + ink)
  panel(2, 2.2, 9.4, 7.6, fill: none, s: 0.7pt + c.deep)
  // the frame, the night behind it, and the flap that the cat has pushed up
  panel(1.7, 12.6, 10, 12.6, fill: ink, s: 1.1pt + ink, r: 0.8mm)
  shape(c.main, (2.3, 12.9), (11.1, 12.9), (12, 16.2), (1.4, 16.2), s: 0.9pt + ink)
  // ears, head, paws
  let fur = rgb("#e7a25a")
  for m in (-1, 1) { shape(fur, (6.7 + m * 3.5, 15), (6.7 + m * 3.4, 18.6), (6.7 + m * 0.9, 17), s: 0.9pt + ink) }
  oval(6.7, 19.6, 7.6, 6, fill: fur, s: 1pt + ink)
  for m in (-1, 1) {
    oval(6.7 + m * 1.7, 18.9, 1.5, 1.7, fill: lit, s: 0.7pt + ink); oval(6.7 + m * 1.7, 18.9, 0.55, 1.5, fill: ink, s: none)
    for d in (-0.3, 0.5) { seg(6.7 + m * 2.5, 20.6 + d * 0.4, 6.7 + m * 5.2, 20.5 + d * 1.5, 0.6pt + ink) }
    oval(6.7 + m * 2.7, 25, 2.6, 2.2, fill: fur, s: 0.9pt + ink)
  }
  shape(rgb("#d9667b"), (6.1, 20.1), (7.3, 20.1), (6.7, 20.8), s: none)
  // what hangs out of its mouth is a tail, and it is not the cat's
  bend((paint: rgb("#8f897a"), thickness: 1.5pt, cap: "round"), (6.7, 21.9), (6.5, 23.4, 8.1, 23.6, 7.4, 26))
  oval(6.7, 21.9, 2.2, 0.9, fill: rgb("#8f897a"), s: 0.7pt + ink)
})
// 4. two lamps, and the moths of the night: each has flown to the lamp that is nearer
#let lamps = box(width: 13.4mm, height: 27mm, {
  let lamp(x, y, r) = {
    ball(x, y + 0.9, r, fill: lit, s: none)
    seg(x, y, x, 26.4, 2pt + ink)
    panel(x - 1.5, 25.6, 3, 1.2, fill: ink, s: none, r: 0.4mm)
    shape(c.deep, (x - 1.1, y - 1.1), (x + 1.1, y - 1.1), (x + 2, y + 0.5), (x - 2, y + 0.5), s: 0.9pt + ink)
    oval(x, y + 1, 2.3, 1.5, fill: white, s: 0.8pt + ink)
  }
  lamp(3.9, 5.4, 3.8); lamp(9.9, 15.4, 3.4)
  let moth(x, y, turn) = at(x - 1.1, y - 0.7, rotate(turn, box(width: 2.2mm, height: 1.4mm, {
    for m in (-1, 1) { at(1.1 + m * 0.55 - 0.55, 0.15, rotate(m * -28deg, ellipse(width: 1.1mm, height: 0.8mm, fill: white, stroke: 0.55pt + ink))) }
    oval(1.1, 0.75, 0.42, 1.1, fill: ink, s: none)
  })))
  for (x, y, t) in ((1.5, 2.9, -20deg), (6.2, 3.1, 25deg), (7.2, 6.6, -12deg), (1, 8.1, 14deg), (5.9, 9.2, 30deg)) { moth(x, y, t) }
  for (x, y, t) in ((7.4, 13.4, 12deg), (12.3, 13.6, -24deg), (12.2, 18.2, 20deg), (7.2, 18, -16deg)) { moth(x, y, t) }
})
// 5. a raincoat on its hook and an umbrella that dries in the corridor: the two that always come home together
#let rain-things = box(width: 13.4mm, height: 27mm, {
  // the hook and the raincoat, with three drops that fall from its sleeve
  ball(5, 1.1, 0.8, fill: ink, s: none)
  bend(1.1pt + ink, fill: lit, (3.5, 2.4), (4.2, 1.6, 5.8, 1.6, 6.5, 2.4), (8.6, 3.6), (9.9, 9.6), (7.9, 10.2), (7.5, 8.2), (8.1, 14.6), (1.9, 14.6), (2.5, 8.2), (2.1, 10.2), (0.1, 9.6), (1.4, 3.6), (3.5, 2.4))
  seg(5, 3.8, 5, 14.6, 0.8pt + ink)
  bend(0.9pt + ink, (3.5, 2.4), (4, 4.4, 6, 4.4, 6.5, 2.4))
  for y in (6, 8.6, 11.2) { ball(5.9, y, 0.38, fill: ink, s: none) }
  for (x, y) in ((1.4, 12.6), (0.9, 15.4), (1.3, 21)) { bend(0.6pt + ink, fill: rgb("#3c82b8"), (x, y - 0.9), (x + 0.9, y + 0.3, x + 0.5, y + 0.9, x, y + 0.9), (x - 0.5, y + 0.9, x - 0.9, y + 0.3, x, y - 0.9)) }
  // the puddle, and the umbrella on its side
  oval(6, 26, 11.6, 1.8, fill: water, s: 0.8pt + ink)
  at(1.1, 14.6, rotate(24deg, origin: center + horizon, box(width: 12mm, height: 12mm, {
    bend((paint: ink, thickness: 1.6pt, cap: "round"), (6, 1.4), (6, 10), (6, 12, 8.6, 12, 8.6, 10))
    bend(1.1pt + ink, fill: c.main, (0, 6.6), (0, -0.6, 12, -0.6, 12, 6.6), (11, 5.6, 9.2, 5.6, 8.2, 6.6), (7.2, 5.6, 4.8, 5.6, 3.8, 6.6), (2.8, 5.6, 1, 5.6, 0, 6.6))
    bend(0.9pt + ink, fill: white, (3.8, 6.6), (3.8, 3.4, 4.8, 1.6, 6, 1.2), (7.2, 1.6, 8.2, 3.4, 8.2, 6.6), (7.2, 5.6, 4.8, 5.6, 3.8, 6.6))
    seg(6, 1.2, 6, 0, 1.3pt + ink)
  })))
})
// 6. the marble game on a stool: a tray with holes, two knobs, and a marble that has just set out
#let marble-game = box(width: 13.4mm, height: 27mm, {
  stool(2.2, 17, h: 9.8)
  // the surface, seen from the front and a little from above
  shape(wood, (2.3, 4.4), (11.1, 4.4), (13.1, 13), (0.3, 13), s: 1pt + ink)
  shape(rgb("#f1dcc0"), (3, 5.2), (10.4, 5.2), (12, 12.2), (1.4, 12.2), s: 0.8pt + ink)
  // the way that somebody has drawn, the walls and the holes
  bend((paint: c.main, thickness: 1.5pt, cap: "round", join: "round"), (3.3, 11.2), (3.9, 8.6), (6.6, 8.6), (6.6, 10.9), (9.8, 10.9), (9.2, 6.4))
  for (x, y, w, h) in ((5.1, 10.7, 1.9, 1.1), (8.2, 8.3, 1.7, 1), (5.3, 6.7, 1.6, 0.9), (10.6, 8.7, 1.5, 0.9)) { oval(x, y, w, h, fill: ink, s: none) }
  seg(7.2, 5.3, 7.1, 7.2, 1.2pt + ink)
  ball(3.3, 11, 1, fill: steel, s: 0.9pt + ink); ball(3, 10.7, 0.28, fill: white, s: none)
  // the front of the box with its knob, and the knob at the side
  panel(0.3, 13, 12.8, 3.6, fill: wood, s: 1pt + ink)
  ball(6.7, 14.8, 1.35, fill: c.main, s: 0.9pt + ink); seg(6.7, 14.8, 7.3, 14, 0.8pt + ink)
  shape(c.main, (11.9, 7.4), (13.2, 7.2), (13.4, 9.4), (12.4, 9.5), s: 0.8pt + ink)
})
// 7. a tank with two fish, and two young ones, each with something of both
#let fish-tank = box(width: 13.4mm, height: 27mm, {
  // the stand
  for x in (1.3, 10.9) { panel(x, 17.4, 1.3, 9.3, fill: wood, s: 0.8pt + ink) }
  panel(0.2, 16.4, 13, 1.6, fill: wood, s: 0.9pt + ink)
  seg(2.4, 23, 11, 23, 1.2pt + ink)
  // the lamp of the lid, the water, the sand
  panel(0.5, 3.6, 12.4, 2, fill: c.deep, s: 1pt + ink, r: (top: 0.8mm))
  panel(0.9, 5.6, 11.6, 10.8, fill: water.lighten(45%), s: 1.1pt + ink)
  panel(1.3, 15, 10.8, 1.2, fill: rgb("#e3c08f"), s: none)
  bend((paint: rgb("#1c7a4c"), thickness: 1.5pt, cap: "round"), (11.2, 15.2), (10.6, 13.6, 11.8, 12.6, 11.1, 11))
  let fish(x, y, k, body, tail, way: 1) = {
    shape(tail, (x - way * 1.5 * k, y), (x - way * 3 * k, y - 1.2 * k), (x - way * 3 * k, y + 1.2 * k), s: 0.7pt + ink)
    oval(x, y, 3.6 * k, 2 * k, fill: body, s: 0.8pt + ink)
    ball(x + way * 1 * k, y - 0.25 * k, 0.25, fill: ink, s: none)
  }
  fish(5, 8, 1, c.main, lit); fish(7.9, 10.9, 1, white, ink, way: -1)
  fish(4, 13.3, 0.62, c.main, ink); fish(8.6, 13.7, 0.62, white, lit)
  for (x, y, r) in ((9.9, 7.3, 0.35), (10.5, 8.5, 0.25)) { ball(x, y, r, fill: white, s: 0.5pt + soft-ink) }
})
// 8. a glove that feels each finger: five wires run into one box, and the box has one lamp
#let glove = box(width: 13.4mm, height: 27mm, {
  // the wires, from the cuff to the box
  for (x, f) in ((3.9, c.deep), (5.3, pen), (6.7, c.deep), (8.1, pen), (9.5, c.deep)) { bend(1.1pt + f, (x, 15.4), (x, 18.6, 6.7 + (x - 6.7) * 0.34, 17.6, 6.7 + (x - 6.7) * 0.34, 20.8)) }
  // the hand: thumb, four fingers, palm and cuff
  for (f, t) in ((ink, 2.95mm), (c.main, 2.3mm)) { seg(4.6, 12, 1.7, 8, (paint: f, thickness: t, cap: "round")) }
  for (x, y, h) in ((3.2, 2.6, 8), (5.3, 1, 9.6), (7.4, 1.5, 9), (9.5, 3.8, 6.8)) { panel(x, y, 2.1, h, fill: c.main, s: 0.9pt + ink, r: 1mm) }
  panel(3.2, 8.2, 8.4, 6, fill: c.main, s: none, r: (bottom: 1.6mm))
  bend(0.9pt + ink, (3.2, 9), (3.2, 12.4), (3.3, 13.8, 4, 14.2, 4.8, 14.2), (10, 14.2), (11, 14.2, 11.6, 13.6, 11.6, 12.4), (11.6, 9))
  panel(3.1, 13.8, 7.6, 1.9, fill: c.deep, s: 0.9pt + ink, r: 0.5mm)
  for (x, y) in ((4.25, 4), (6.35, 2.4), (8.45, 2.9), (10.55, 5.2), (1.7, 8)) { ball(x, y, 0.55, fill: lit, s: 0.6pt + ink) }
  // the box and its lamp
  panel(2.2, 20.6, 9, 6, fill: white, s: 1.1pt + ink, r: 0.7mm)
  for k in range(5) { ball(6.7 + (k - 2) * 0.48, 20.9, 0.2, fill: ink, s: none) }
  ball(6.7, 23.9, 1.6, fill: lit, s: 1pt + ink)
})
// 9. sheet music on its stand, and a small frame that looks at one piece of it at a time
#let music = box(width: 13.4mm, height: 27mm, {
  // the stand: a post and three feet
  seg(6.7, 13, 6.7, 23.6, 1.8pt + ink)
  seg(6.7, 21, 2, 26.6, 1.6pt + ink); seg(6.7, 21, 11.4, 26.6, 1.6pt + ink); seg(6.7, 21, 6.7, 26.8, 1.6pt + ink)
  ball(6.7, 17.4, 0.8, fill: c.main, s: 0.8pt + ink)
  // the desk and the sheet
  shape(ink, (0.2, 13.2), (13.2, 13.2), (12.8, 14.6), (0.6, 14.6), s: 0.8pt + ink)
  panel(0.9, 1.4, 11.6, 11.8, s: 1pt + ink)
  for y0 in (3.1, 8.4) { for k in range(5) { seg(1.7, y0 + k * 0.62, 11.7, y0 + k * 0.62, 0.45pt + soft-ink) } }
  let note(x, y) = { oval(x, y, 1.3, 1, fill: ink, s: none); seg(x + 0.52, y, x + 0.52, y - 2.7, 0.9pt + ink) }
  for (x, y) in ((3, 5.3), (5.2, 4.6), (7.4, 5.3), (10.3, 4.2), (2.9, 10.3), (9.4, 9.6), (11, 10.2)) { note(x, y) }
  // the frame
  panel(4, 6.9, 4.3, 4.3, fill: lit.transparentize(45%), s: 1.5pt + c.deep)
  note(5.9, 10.2)
  for k in (1, 2) { seg(4 + k * 4.3 / 3, 6.9, 4 + k * 4.3 / 3, 11.2, 0.5pt + c.deep); seg(4, 6.9 + k * 4.3 / 3, 8.3, 6.9 + k * 4.3 / 3, 0.5pt + c.deep) }
})
// 10. a cup for the best, and nobody has written a name on it yet
#let cup = box(width: 13.4mm, height: 27mm, {
  // its foot and the block it stands on
  panel(1.6, 18.4, 10.2, 8.3, fill: c.main, s: 1pt + ink)
  panel(0.9, 17, 11.6, 1.8, fill: c.deep, s: 1pt + ink, r: 0.3mm)
  panel(3.2, 20.2, 7, 4.6, s: 0.9pt + ink)
  inside(3.2, 20.2, 7, 4.6, cond([?], weight: 800, size: 11pt, track: 0em))
  panel(3.9, 15, 5.6, 2, fill: ink, s: none, r: 0.3mm)
  panel(5.9, 11.2, 1.6, 4, fill: lit, s: 0.9pt + ink)
  // two handles and the bowl
  for m in (-1, 1) { bend(2.6pt + ink, (6.7 + m * 3.9, 4.2), (6.7 + m * 7.4, 3.6, 6.7 + m * 6.6, 9, 6.7 + m * 2.9, 9.4)); bend(1.1pt + lit, (6.7 + m * 3.9, 4.2), (6.7 + m * 7.4, 3.6, 6.7 + m * 6.6, 9, 6.7 + m * 2.9, 9.4)) }
  bend(1pt + ink, fill: lit, (2.6, 2.4), (10.8, 2.4), (10.8, 9, 8.6, 11.8, 6.7, 11.8), (4.8, 11.8, 2.6, 9, 2.6, 2.4))
  oval(6.7, 2.4, 8.2, 1.9, fill: lit.lighten(50%), s: 1pt + ink)
  bend((paint: white, thickness: 1.2pt, cap: "round"), (4.3, 5), (4.5, 7.2, 5, 8.6, 5.7, 9.4))
})
#let props = (shower, neighbours, cat-flap, lamps, rain-things, marble-game, fish-tank, glove, music, cup)

#level-cover("A4.3",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (97mm, 9.6mm, 104deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*After ten at night* please walk softly, and lift your chairs instead of pushing them. The water pipes have had the same letter.],
  facts: (([#practice pages], [of practice, with room to write]), ([SL], [skip this level and go up to Level 4]), ([A little code], [in #number-of("A4.3.2"), to read and to finish]), ([Checked], [by working out each number in two ways])),
  small: small)

#pagebreak()
#block-page(4, ..kaypoh-notice(3), here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// floor-words: the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
// flat 08 keeps four facts, so the room "Die die must know" says so
#guide-page("A4", code: false, keep: [Four at most.], like: knocks-first, moves: [move between words, pictures and numbers], floor-words: (
  ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("kaypoh", [nosy, or a nosy person (Hokkien)]), ("sambal", [ground chilli (Malay)])))

#parts(f1, f2, f3, f4, f5, f6, f7, f8, f9, f10)

#pagebreak()
#about-page("A4",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 3 in Blk 4: ten flats, all of them for HL only, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [Each machine on this level is a short program in plain Python: the line, the neighbours and the tree, the groups, the rules, the robot with its points, the plans that are bred, the neuron and the window. No library for machine learning is used, so every step can be read. The sounds and the nights of Blk 31 stand in one file, which these programs share. A second program works out each answer that can be calculated, and stops if the two differ or if a page gives the answer away.],
  facts: [Each key plan names the sources of the facts in its flat. Some cases are real, among them the patients with a fever in Singapore and Vietnam, the rule for ankles from Canada, the plate in Berlin and the perceptron of 1958. The sounds, the nights and the homes of Blk 31 are made up for this book and not measured. So are the small tables of the other questions, unless the key plan names a source.],
  made: [Typeset with Typst on #dated("blk-4-level-3").])
