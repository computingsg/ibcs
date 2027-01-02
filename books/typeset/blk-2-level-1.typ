// Blk 2, Level 1: Fundamentals (syllabus A2.1). The booklet of the level: the cover, the page of the block, the guide to a
// flat, the five flats in order, their key plans for the teacher and a page about the making. The problem set of the level
// is in blk-2-level-5.typ. Flats 01 to 04 are for SL and HL, flat 05 for HL only. No flat has code.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a2-0101.typ" as f1
#import "flats/a2-0102.typ" as f2
#import "flats/a2-0103.typ" as f3
#import "flats/a2-0104.typ" as f4
#import "flats/a2-0105.typ" as f5
#show: pages-of.with(foot: [Blk 2, Level 1#sep;Fundamentals], title: "Blk 2, Level 1: Fundamentals", bound: true, edition: "blk-2-level-1")
#let c = blocks.A2
#let small = [Booklet for Blk 2, Level 1, #dated("blk-2-level-1"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A2.1").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 5 and here.filter(k => flat-of(k).hl) == ("A2.1.5",), message: "this booklet has five flats, and only the last one is for HL only")

// something from each flat, to stand beside its door on the cover: at most 13.4 mm wide and 27 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
#let pt(x, y) = (x * 1mm, y * 1mm)
#let shape(fill, ..points, s: 0.8pt + ink) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
#let inside(x, y, w, h, body) = at(x, y, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let ball(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let panel(x, y, w, h, fill: white, s: 0.8pt + ink, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))

// 1. a pouch with a lock on it, and an address label
#let pouch = box(width: 13.4mm, height: 25mm, {
  // the top, gathered above the strap
  shape(c.main, (2.9, 1.2), (4.6, 2.2), (6.7, 0.8), (8.8, 2.2), (10.5, 1.2), (9.5, 6), (3.9, 6), s: 1pt + ink)
  place(top + left, curve(fill: c.main, stroke: 1pt + ink, curve.move(pt(3.9, 6.6)), curve.cubic(pt(0.4, 8.6), pt(0.2, 14), pt(0.5, 21)), curve.cubic(pt(0.6, 23.6), pt(1.2, 24.6), pt(3, 24.6)),
    curve.line(pt(10.4, 24.6)), curve.cubic(pt(12.2, 24.6), pt(12.8, 23.6), pt(12.9, 21)), curve.cubic(pt(13.2, 14), pt(13, 8.6), pt(9.5, 6.6)), curve.close()))
  panel(3.3, 5.2, 6.8, 1.9, fill: ink, r: 0.5mm)
  // the lock hangs from the strap
  place(top + left, curve(stroke: (paint: ink, thickness: 1.7pt, cap: "round"), curve.move(pt(5.1, 11)), curve.line(pt(5.1, 8.9)), curve.cubic(pt(5.1, 6.8), pt(8.3, 6.8), pt(8.3, 8.9)), curve.line(pt(8.3, 11))))
  panel(3.9, 10.5, 5.6, 4.9, fill: lit, s: 1pt + ink, r: 0.6mm)
  ball(6.7, 12.4, 0.75, fill: ink, s: none)
  seg(6.7, 12.6, 6.7, 14.1, 1.2pt + ink)
  // the label: an address and a stamp
  at(1.8, 17.2, rotate(-3deg, box(width: 9.8mm, height: 5.4mm, fill: white, stroke: 0.7pt + ink, {
    for (k, w) in (3.9, 4.6, 3.1).enumerate() { seg(0.9, 1.3 + k * 1.35, 0.9 + w, 1.3 + k * 1.35, 0.8pt + soft-ink) }
    panel(6.9, 0.8, 2.1, 2.5, fill: c.deep, s: none)
  })))
})
// 2. the cupboard of the gifts: a camera on top, and one door open
#let cupboard = box(width: 13.4mm, height: 26mm, {
  panel(3.7, 0.4, 6, 3.9, fill: ink, r: 0.7mm)
  ball(6.7, 2.35, 1.35, s: none)
  ball(6.7, 2.35, 0.65, fill: ink, s: none)
  ball(8.9, 1.2, 0.35, fill: lit, s: none)
  panel(5.9, 4.3, 1.6, 1.5, fill: ink, s: none)
  panel(0.5, 5.8, 12.4, 19.8, s: 1pt + ink, r: 0.4mm)
  for row in range(3) { for col in range(2) {
    let (x, y) = (1.25 + col * 5.75, 6.6 + row * 6.2)
    if (row, col) == (1, 1) {
      panel(x, y, 5.2, 5.6, fill: ink, s: 0.7pt + ink)
      panel(x + 0.8, y + 2.7, 3.6, 2.6, fill: c.main, s: none)
      seg(x + 2.6, y + 2.7, x + 2.6, y + 5.3, 1.3pt + white)
      for d in (-1, 1) { at(x + 2.6 + calc.min(d, 0) * 1.5, y + 1.4, ellipse(width: 1.5mm, height: 1.2mm, stroke: 0.8pt + white)) }
    } else {
      panel(x, y, 5.2, 5.6, fill: c.tint, s: 0.7pt + ink)
      ball(x + 4.1, y + 2.8, 0.45, fill: ink, s: none)
    }
  } }
})
// 3. somebody of the club with a badge, and a note that is on its way
#let helper = box(width: 13.4mm, height: 27mm, {
  let (x, g) = (4.9, 26.6)
  for d in (-1.1, 1.1) { seg(x + d, g - 6, x + d, g, 1.2pt + ink) }
  seg(x - 2.3, g - 13, x - 3.9, g - 7.2, 1.5pt + ink)
  seg(x + 2.2, g - 13, x + 5.2, g - 17.4, 1.5pt + ink)
  panel(x - 2.7, g - 14.2, 5.4, 8.6, fill: c.main, r: 1.4mm)
  ball(x, g - 16.5, 2.1)
  for d in (-0.75, 0.75) { ball(x + d, g - 16.4, 0.27, fill: ink, s: none) }
  // the cap
  place(top + left, curve(fill: c.deep, stroke: 0.8pt + ink, curve.move(pt(x - 2.15, g - 17.2)), curve.cubic(pt(x - 2, g - 20), pt(x + 2, g - 20), pt(x + 2.15, g - 17.2)), curve.close(mode: "straight")))
  seg(x + 1.2, g - 17.2, x + 3.5, g - 17.2, 1.5pt + ink)
  // the badge on its ribbon
  for d in (-1, 1) { seg(x + d * 1.5, g - 14.1, x, g - 11.6, 0.9pt + white) }
  panel(x - 3.1, g - 11.7, 6.2, 4.3, s: 0.9pt + ink, r: 0.5mm)
  inside(x - 3.1, g - 11.7, 6.2, 4.3, cond([V2], weight: 700, size: 8.6pt, track: 0.02em))
  // the note
  at(7.1, 4.1, rotate(7deg, box(width: 6mm, height: 4.3mm, fill: white, stroke: 0.9pt + ink, { seg(0, 0, 3, 2.4, 0.8pt + ink); seg(6, 0, 3, 2.4, 0.8pt + ink) })))
})
// 4. a card with its number, and the tick that came back for it
#let card = box(width: 13.4mm, height: 26mm, {
  let tape(x, y, turn) = at(x, y, rotate(turn, rect(width: 3.6mm, height: 1.5mm, fill: lit, stroke: 0.4pt + concrete)))
  at(0.6, 1.2, rotate(-3deg, box(width: 12.2mm, height: 9.6mm, radius: 0.8mm, fill: white, stroke: 1pt + ink, {
    ball(2.8, 2.8, 2, fill: c.deep, s: none)
    inside(0.8, 0.8, 4, 4, cond([3], weight: 700, size: 9pt, fill: white, track: 0em))
    seg(5.8, 2.1, 10.6, 2.1, 1pt + concrete)
    seg(5.8, 3.8, 9.6, 3.8, 1pt + concrete)
    seg(1.5, 6, 10.6, 6, 1pt + concrete)
    seg(1.5, 7.7, 7.4, 7.7, 1pt + concrete)
  })))
  tape(4.9, 0.3, 4deg)
  at(0.6, 13, rotate(3deg, box(width: 12.2mm, height: 8mm, radius: 0.8mm, fill: c.tint, stroke: (paint: c.deep, thickness: 1.1pt, dash: (2.4pt, 1.6pt)),
    place(top + left, curve(stroke: (paint: c.deep, thickness: 2.6pt, cap: "round", join: "round"), curve.move(pt(3.6, 4.1)), curve.line(pt(5.5, 6.2)), curve.line(pt(9, 1.9)))))))
  tape(4.9, 12.1, -3deg)
})
// 5. a clue in an envelope, in an envelope, in a pouch
#let wrappers = box(width: 13.4mm, height: 27mm, {
  panel(4.5, 0.6, 4.4, 9)
  inside(4.5, 0.6, 4.4, 5, hand(size: 11pt)[?])
  // the front of an envelope, with its two folds
  let front(x, y, w, h, fill) = { panel(x, y, w, h, fill: fill, s: 0.9pt + ink); seg(x, y, x + w / 2, y + h * 0.56, 0.8pt + ink); seg(x + w, y, x + w / 2, y + h * 0.56, 0.8pt + ink) }
  front(3, 5.6, 7.4, 9, white)
  front(1.7, 10.7, 10, 9, c.tint)
  // the pouch, open at the top
  panel(0.5, 16.6, 12.4, 10, fill: c.main, s: 1pt + ink, r: (bottom: 1.8mm))
  panel(0.5, 16.6, 12.4, 1.7, fill: c.deep, s: 1pt + ink)
  panel(5.4, 18.3, 2.6, 2.2, fill: lit, s: 0.8pt + ink, r: (bottom: 0.6mm))
})
#let props = (pouch, cupboard, helper, card, wrappers)

#level-cover("A2.1",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (52mm, 9.6mm, 76deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the residents of Level 1:* please tick here #tick-box when you have read this. No tick by Friday, and the notice goes up again. This is the fourth time.],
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
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("A2", code: false, floor-words: (
  ("Angel and Mortal", [a game of secret gifts]), ("Blk", [short for Block (of flats)]), ("void deck", [the open ground floor of a block])))

#parts(f1, f2, f3, f4, f5)

#pagebreak()
#about-page("A2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 1 in Blk 2: five flats, and a key plan for each. The problems that mix them are on Level 5.],
  checks: [Each game of this level was written as a small program: the four ways of a note, the bot in its three places, the helpers and their labels, the cards and their ticks, the envelopes and their pouches. The numbers, tables and worked examples on the pages come out of those programs. A second program works out the answers from what the pages print. It stops if a page gives an answer away.],
  facts: [Each key plan names the sources of the facts in its flat. The club, its players and its notes, the helpers, and the bot with its times are invented. Where a price is made up, the page says so. A game keeps the idea of the thing that it stands for, and in every flat one question asks where the two differ.],
  made: [Typeset with Typst on #dated("blk-2-level-1").])
