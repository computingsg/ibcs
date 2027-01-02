// Blk 4, Level 5: Problems. The booklet of the top level: the cover, the four problem sets of the block, their key plans for the
// teacher and a page about the making. Each set mixes the flats of one level. The sets of Level 1 and Level 4 are for SL and HL,
// those of Level 2 and Level 3 for HL only.
// The two pages of a set face each other. A new set needs its import, its code in `sets`, its prop, its place in `#parts`, and
// its words on the page about the making.
#import "blocks.typ": *
#import "parties/a4-01.typ" as s1
#import "parties/a4-02.typ" as s2
#import "parties/a4-03.typ" as s3
#import "parties/a4-04.typ" as s4
#show: pages-of.with(foot: [Blk 4, Level 5#sep;Problems], title: "Blk 4, Level 5: Problems", bound: true, edition: "blk-4-level-5")
#let c = blocks.A4
#let small = [Booklet for Blk 4, Level 5, #dated("blk-4-level-5"). #small-print]

// the sections whose sets are in this booklet, in the order of their doors, and what SL does of them
#let sets = ("A4.1", "A4.2", "A4.3", "A4.4")
#let plan-of(k) = json("/blueprint/parties/" + lower(k.split(".").first()) + "-" + two-digit(int(k.split(".").last())) + ".json")
#let sl-questions(k) = plan-of(k).questions.enumerate(start: 1).filter(((n, q)) => q.sl > 0).map(((n, q)) => n)
#let for-sl = sets.filter(k => sl-questions(k) != ())
#assert(sets == sets-of(4) and sets.filter(whole-set) == (), message: "each set of Blk 4 mixes the flats of one level")
#assert(for-sl == ("A4.1", "A4.4") and for-sl.all(k => sl-questions(k) == range(1, sl-questions(k).len() + 1)), message: "the cover says: SL takes the first set and the last, each from question 1 on")

// something from each set, to stand beside its door on the cover: at most 22 mm wide and 38 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let oval(x, y, w, h, fill: white, s: 0.8pt + ink) = at(x - w / 2, y - h / 2, ellipse(width: w * 1mm, height: h * 1mm, fill: fill, stroke: s))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let bend(s, fill: none, a, ..steps) = place(top + left, curve(fill: fill, stroke: s, curve.move(pt(..a)), ..steps.pos().map(k => if k.len() == 2 { curve.line(pt(..k)) } else { curve.cubic(pt(k.at(0), k.at(1)), pt(k.at(2), k.at(3)), pt(k.at(4), k.at(5))) })))
#let wood = rgb("#c98d5f")
#let tin-grey = rgb("#c9ccd1")
#let chilli = rgb("#c8402f")
// 1. a Chinese chess board on a small table after dinner, and an old phone that plays on the other side. The signs of the pieces
// are outlines, so no font is needed for them
#let signs = json("art/chess-pieces.json").pieces
#let sign(name, size, fill) = image(bytes("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path fill='" + fill.to-hex() + "' d='" + signs.at(name).d + "'/></svg>"), width: size * 1mm)
#let chess = box(width: 22mm, height: 38mm, {
  // the phone leans on a cup. Its glass is cracked, and it shows the same lines
  panel(14, 4.4, 5.4, 7.2, fill: white, s: 0.9pt + ink, r: (bottom: 1.2mm)); bend(1.1pt + ink, (19.4, 6), (22, 5.6, 22, 9.8, 19.2, 9.4))
  seg(14, 6.2, 19.4, 6.2, 1.2pt + c.main)
  at(6, 0.4, rotate(5deg, box(width: 8.6mm, height: 15mm, {
    panel(0, 0, 8.6, 15, fill: ink, s: 1pt + ink, r: 1mm)
    panel(0.8, 1.6, 7, 11.2, fill: c.tint, s: none)
    for k in range(1, 5) { seg(0.8 + k * 1.4, 1.6, 0.8 + k * 1.4, 12.8, 0.45pt + c.deep) }
    for k in range(1, 8) { seg(0.8, 1.6 + k * 1.4, 7.8, 1.6 + k * 1.4, 0.45pt + c.deep) }
    for (x, y, f) in ((2.2, 3, ink), (5, 4.4, ink), (6.4, 8.6, chilli), (3.6, 10, chilli)) { ball(x, y, 0.85, fill: f, s: 0.5pt + white) }
    bend(0.8pt + white, (7.8, 2), (6.2, 4.2), (6.9, 5.4), (5.4, 7.4))
  })))
  // the table with the board on it, seen a little from above
  for x in (2.6, 17.4) { panel(x, 23.4, 2, 14, fill: wood, s: 0.9pt + ink) }
  panel(4.4, 29.6, 13.2, 1.2, fill: wood, s: 0.8pt + ink)
  shape(wood, (3.4, 10.4), (18.6, 10.4), (21.7, 23.2), (0.3, 23.2), s: 1.1pt + ink)
  panel(0.3, 23.2, 21.4, 1.5, fill: wood, s: 1pt + ink)
  shape(rgb("#f1dcc0"), (4.5, 11.4), (17.5, 11.4), (20, 22.2), (2, 22.2), s: 0.8pt + ink)
  for k in range(1, 8) { let t = k / 8; seg(4.5 + 13 * t, 11.4, 3.5 + 15 * t, 15.7, 0.45pt + ink); seg(3.18 + 15.64 * t, 17.1, 2 + 18 * t, 22.2, 0.45pt + ink) }
  for (y, half) in ((12.8, 6.82), (14.2, 7.15), (15.7, 7.5), (17.1, 7.82), (18.8, 8.21), (20.5, 8.6)) { seg(11 - half, y, 11 + half, y, 0.45pt + ink) }
  // four pieces, flat and round
  let piece(x, y, name, ink-of, w: 5) = {
    oval(x, y + 0.9, w, w * 0.66, fill: rgb("#e3c08f"), s: 0.9pt + ink); oval(x, y, w, w * 0.66, fill: white, s: 0.9pt + ink)
    at(x - w * 0.36, y - w * 0.36 * 0.7, scale(x: 100%, y: 70%, origin: top + left, sign(name, w * 0.72, ink-of)))
  }
  // the file has the signs of the red side. A horse looks the same on both sides in many sets, a soldier and a cannon do not
  piece(7.2, 13.4, "horse", ink, w: 4); piece(15, 14.2, "horse", ink, w: 4)
  piece(5.8, 19.8, "cannon", chilli); piece(14.4, 19.4, "soldier", chilli)
})
// 2. a tailor's tin on a stool, full of buttons, and the tape with its inches on one side and its millimetres on the other
#let button-tin = box(width: 22mm, height: 38mm, {
  shape(c.deep, (4.4, 25), (17.6, 25), (19.2, 37.4), (16.2, 37.4), (15.2, 28.6), (6.8, 28.6), (5.8, 37.4), (2.8, 37.4), s: 0.9pt + ink)
  panel(2.8, 23.2, 16.4, 2.4, fill: c.main, s: 1pt + ink, r: 0.8mm)
  // the lid leans on the tin
  at(0.2, 9.4, rotate(-14deg, ellipse(width: 3.6mm, height: 14mm, fill: tin-grey, stroke: 1pt + ink)))
  // the buttons in the tin
  let button(x, y, r, f, holes: 4) = {
    ball(x, y, r, fill: f, s: 0.8pt + ink)
    let d = r * 0.3
    for (u, v) in (if holes == 2 { ((-1, 0), (1, 0)) } else { ((-1, -1), (1, -1), (-1, 1), (1, 1)) }) { ball(x + u * d, y + v * d, 0.24, fill: ink, s: none) }
  }
  for (x, y, r, f, h) in ((7.4, 8.4, 2, lit, 2), (11.6, 6.6, 2.3, white, 4), (15.6, 8.2, 2, c.main, 4), (9.4, 10.2, 1.9, c.tint, 2), (13.5, 10.3, 2, wood, 2), (6, 11, 1.3, white, 2), (17, 11, 1.3, lit, 4)) { button(x, y, r, f, holes: h) }
  // the tin
  panel(4.2, 11.4, 14, 11.8, fill: tin-grey, s: 1.1pt + ink, r: (bottom: 0.8mm))
  panel(3.8, 10.8, 14.8, 1.5, fill: tin-grey, s: 1pt + ink, r: 0.3mm)
  panel(6.6, 14.6, 9.2, 5.8, s: 0.8pt + ink)
  inside(6.6, 14.6, 9.2, 5.8, cond([BUTTONS], weight: 700, size: 5.8pt, track: 0em))
  // the tape over the edge of the stool
  panel(14, 23.6, 2.8, 12, fill: lit, s: 0.9pt + ink)
  for k in range(9) { seg(14, 24.9 + k * 1.2, 14.8, 24.9 + k * 1.2, 0.5pt + ink) }
  for k in range(4) { seg(16.8, 25.6 + k * 2.8, 15.7, 25.6 + k * 2.8, 0.7pt + ink) }
  button(4, 36, 1.3, white, holes: 2)
})
// 3. a shelf of jars. Each came from another kitchen, and none of them says how hot it is
#let jar-shelf = box(width: 22mm, height: 38mm, {
  for x in (0.4, 20.4) { panel(x, 1, 1.2, 36.4, fill: wood, s: 0.9pt + ink) }
  let lids = (c.main, white, lit, c.deep)
  for row in range(4) {
    let y = 9.6 + row * 9
    panel(0.4, y, 21.2, 1.2, fill: wood, s: 0.9pt + ink)
    for k in range(4) {
      let x = 2.2 + k * 4.55
      let low = calc.rem(row * 3 + k * 2, 4) * 0.55          // not every jar is full
      panel(x, y - 5.9, 4, 5.9, fill: white, s: none, r: 0.7mm)
      panel(x, y - 4.9 + low, 4, 4.9 - low, fill: chilli.lighten(calc.rem(row + k * 3, 4) * 9%), s: none, r: (bottom: 0.7mm))
      panel(x, y - 5.9, 4, 5.9, fill: none, s: 0.8pt + ink, r: 0.7mm)
      panel(x + 0.2, y - 7.1, 3.6, 1.4, fill: lids.at(calc.rem(row + k, 4)), s: 0.8pt + ink, r: 0.3mm)
      panel(x + 0.85, y - 3.5, 2.3, 1.9, s: 0.5pt + ink)
      seg(x + 1.3, y - 2.55, x + 2.7, y - 2.55, 0.6pt + soft-ink)
    }
  }
})
// 4. a pair of glasses on the newspaper of this morning. Somebody has just said something, and the glass has written it down
#let glasses = box(width: 22mm, height: 38mm, {
  // the small table
  for (a, b) in ((6, 3.4), (16, 18.6)) { seg(a, 26, b, 37.2, 3pt + ink); seg(a, 26, b, 37, 1.6pt + wood) }
  seg(5, 31.6, 17, 31.6, 1.6pt + ink)
  panel(0.8, 24, 20.4, 2.2, fill: wood, s: 1pt + ink, r: 0.4mm)
  // the newspaper, folded twice
  for (k, y) in (21.2, 22.6).enumerate() { panel(2 + k * 0.5, y, 18 - k * 0.3, 1.5, fill: if k == 0 { white } else { wall-dark }, s: 0.8pt + ink, r: (left: 0.7mm)) }
  for x in (4, 7.6, 11.2, 14.8) { seg(x, 21.95, x + 2.4, 21.95, 0.7pt + soft-ink) }
  // the arms of the glasses, and their two lenses
  bend(1.7pt + ink, (1.2, 12.6), (0.6, 10.4, 1.8, 8.2, 4, 7.6)); bend(1.7pt + ink, (20.8, 12.6), (21.4, 10.4, 20.2, 8.2, 18, 7.6))
  for x in (5.9, 16.1) {
    panel(x - 4.8, 11.6, 9.6, 9, fill: c.tint, s: 2pt + ink, r: 3.2mm)
    bend((paint: white, thickness: 1.2pt, cap: "round"), (x - 2.8, 14.6), (x - 1.4, 13))
  }
  bend(1.8pt + ink, (10.5, 15), (10.7, 13.8, 11.3, 13.8, 11.5, 15))
  for x in (1.2, 20.8) { panel(x - 0.9, 12.2, 1.8, 2, fill: c.deep, s: 0.8pt + ink, r: 0.4mm) }
  // the line of words
  panel(12.6, 16.2, 7, 3, fill: ink, s: none, r: 0.3mm)
  inside(12.6, 16.2, 7, 3, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 6.6pt, fill: white)[CAN])
})
#let props = (chess, button-tin, jar-shelf, glasses)

#problems-cover(4, sets: sets,
  tagline: [Mixed problems from the whole block. No question says which flat it is from.],
  props: props,
  gecko: (30.5mm, 9.4mm, 104deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*Sixteen jars of sambal* stand on the shelf beside the third door. They are not all the same. The management has tried every one of them and will be back on Thursday.],
  facts: (([#(2 * sets.len()) pages], [of problems, with room to write]), ([SL], [the first set and the last]), ([No code], [a pencil will do]), ([Checked twice], [by two different methods])),
  small: small)

#parts(s1, s2, s3, s4)

#pagebreak()
#about-page("A4",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The top level of Blk 4: four problem sets, and a key plan for each. Each set mixes the flats of one level.],
  checks: [Each set has a program of its own, and the numbers on its pages come out of that program. Another program for each set takes each answer that can be calculated, and works it out by a different method. It stops if the two differ, or if a page gives the answer away.],
  facts: [The sources of the facts stand at the foot of each key plan. The chess program of 2017 is real, and so are the unit in which buttons are sold, glasses that write down what people say, and the rule of the schools in Australia. The games on the phone, the ten buttons, the sixteen jars and the three guests are made up for this book and not measured, and so are all their numbers.],
  words: (([Ah Gong], [grandfather]), ([gostan], [to reverse]), ([kaypoh], [nosy]), ([sabo], [to set someone up]), ([zhng], [to upgrade])),
  made: [Typeset with Typst on #dated("blk-4-level-5").])
