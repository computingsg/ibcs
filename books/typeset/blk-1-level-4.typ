// Blk 1, Level 4: Translation (syllabus A1.4). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the one flat, its key plan for the teacher and a page about the making. The flat is for HL only. The level has nothing to
// mix, so its problem set, in blk-1-level-5.typ, is the review of the whole block, for SL and HL.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/a1-0401.typ" as f1
#show: pages-of.with(foot: [Blk 1, Level 4#sep;Translation], title: "Blk 1, Level 4: Translation", bound: true, edition: "blk-1-level-4")
#let c = blocks.A1
#let small = [Booklet for Blk 1, Level 4, #dated("blk-1-level-4"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A1.4").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here == ("A1.4.1",) and flat-of("A1.4.1").hl, message: "this booklet has one flat, and it is for HL only")

// The corridor of this level has one door. Along its wall: the page that nobody on the court can read, with a note on it, and
// what the game on that page needs: a basket of potatoes and a spoon.
#let pin = circle(radius: 0.8mm, fill: ink)
#let page-on-wall = rotate(-1.4deg, box(width: 53mm, height: 27.6mm, fill: pale, stroke: 0.8pt + ink, {
  place(top + center, dy: 2.2mm, cond([KARTOFFELLAUF], weight: 700, size: 9.4pt, track: 0.1em))
  for (i, line) in json("gen/a1-0401.json").page.enumerate() {
    place(top + left, dx: 3mm, dy: 7.4mm + i * 3.7mm, text(size: 7pt)[#text(weight: 700, str(i + 1)) #h(2pt) #line.de])
  }
  for x in (1.2mm, 50.2mm) { place(top + left, dx: x, dy: 1mm, pin) }
}))
#let note-on-it = rotate(4deg, box(width: 20mm, height: 12.4mm, fill: lit, stroke: 0.6pt + ink, align(center + horizon, { set par(leading: 0.4em); hand(size: 9.4pt)[Who can \ read this?] })))
#let tuber(w, turn) = rotate(turn, ellipse(width: w, height: w * 0.68, fill: rgb("#d9b777"), stroke: 0.9pt + ink))
#let basket = box(width: 30mm, height: 24mm, {
  for (x, y, w, turn) in ((6, 3.2, 8.4, -14deg), (14.6, 2.4, 9, 10deg), (10.2, 0, 8, 4deg), (3.4, 6.2, 7.6, 20deg), (20, 5.8, 7.8, -18deg)) { place(top + left, dx: x * 1mm, dy: y * 1mm, tuber(w * 1mm, turn)) }
  place(top + left, polygon(fill: c.main, stroke: 1.1pt + ink, (1.6mm, 10mm), (28.4mm, 10mm), (25.4mm, 24mm), (4.6mm, 24mm)))
  for (k, y) in (13.4, 17, 20.6).enumerate() { place(top + left, line(start: ((2.3 + k * 0.78) * 1mm, y * 1mm), end: ((27.7 - k * 0.78) * 1mm, y * 1mm), stroke: 0.8pt + ink)) }
  for k in range(1, 6) { place(top + left, line(start: ((1.6 + k * 4.47) * 1mm, 10mm), end: ((4.6 + k * 3.47) * 1mm, 24mm), stroke: 0.6pt + ink)) }
  place(top + left, dx: 0.6mm, dy: 8.8mm, rect(width: 28.8mm, height: 2.2mm, radius: 1mm, fill: c.tint, stroke: 1pt + ink))
})
// the spoon leans on a low stool, with one potato that did not fall off
#let spoon = box(width: 30mm, height: 24mm, {
  place(bottom + left, dx: 3mm, rect(width: 24mm, height: 9mm, fill: wall-dark, stroke: 0.9pt + ink))
  place(bottom + left, dx: 5.4mm, rect(width: 19.2mm, height: 6.4mm, fill: wall, stroke: 0.7pt + ink))
  place(bottom + left, dx: 1.6mm, dy: -9mm, rect(width: 26.8mm, height: 1.8mm, radius: 0.6mm, fill: wall-dark, stroke: 0.9pt + ink))
  place(bottom + left, dx: 2.2mm, dy: -11.8mm, line(length: 15mm, stroke: 2.4pt + ink))
  place(bottom + left, dx: 15.6mm, dy: -10.9mm, ellipse(width: 11mm, height: 3.4mm, fill: white, stroke: 1pt + ink))
  place(bottom + left, dx: 16.8mm, dy: -12.9mm, tuber(8.6mm, -6deg))
})
#let wall = box(width: 150mm, height: 38mm, {
  place(bottom + left, dx: 3mm, dy: -8.6mm, page-on-wall)
  place(bottom + left, dx: 42mm, dy: -2.2mm, note-on-it)
  place(bottom + left, dx: 76mm, basket)
  place(bottom + left, dx: 114mm, spoon)
})
#let props = (wall,)

#level-cover("A1.4",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (112mm, 11mm, 78deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the residents of Level 4:* this notice was translated for you while you were reading it. If you come past every day, we will keep the translation. If you come once a year, we will not.],
  facts: (([#practice pages], [of practice, with room to write]), ([No code], [you are the computer]), ([Checked twice], [by two different methods])),
  small: small)

#pagebreak()
#block-page(1,
  lift: [Lift A calls out each level as it gets there. Lift B gives you a list at the start. Which one is the interpreter? Ask at #number-of("A1.4.1").],
  here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("A1", code: false, floor-words: (
  ("Blk", [short for Block (of flats)]), ("telematch", [a morning of team games])))

#parts(f1,)

#pagebreak()
#about-page("A1",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 4 in Blk 1: its one flat, and its key plan. The problems on Level 5 mix all four levels of the block.],
  checks: [The four ways to play from the rule book are a small program. The strips, tables and numbers on the pages come out of it. A second program takes each answer that can be calculated, and works it out by two different methods. It stops if the two differ, or if a page gives the answer away.],
  facts: [The key plan names the sources of the facts on its pages, at its foot or in a note. The rule book and its games, and every time, count and price are invented. No number here is the number of a product that you can buy.],
  made: [Typeset with Typst on #dated("blk-1-level-4").])
