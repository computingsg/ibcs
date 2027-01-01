// Blk 6, Level 2: Many classes (syllabus B3.2). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the five flats in order, their key plans for the teacher and a page about the making. The problem set of the level is in
// blk-6-level-4.typ. Every flat of this level is HL only.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/b3-0201.typ" as f1
#import "flats/b3-0202.typ" as f2
#import "flats/b3-0203.typ" as f3
#import "flats/b3-0204.typ" as f4
#import "flats/b3-0205.typ" as f5
#show: pages-of.with(foot: [Blk 6, Level 2#sep;Python and Java], title: "Blk 6, Level 2: Many classes", bound: true, edition: "blk-6-level-2")
#let c = blocks.B3
#let small = [Booklet for Blk 6, Level 2, #dated("blk-6-level-2"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "B3.2").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here.len() == 5 and here.all(k => flat-of(k).hl), message: "this booklet has five flats, all of them for HL only")

// something from each flat, to stand beside its door on the cover: at most 13.8 mm wide
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// a line from one point of a drawing to another, in millimetres from its top left corner
#let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
// the coin phone of the void deck, on its post: a handset, a slot, twelve keys and a cup for the coin that comes back
#let coin-phone = box(width: 12.6mm, height: 26.4mm, {
  at(5.5, 15, rect(width: 2.2mm, height: 10.4mm, fill: white, stroke: 0.8pt + ink))
  at(2.4, 24.8, rect(width: 8.4mm, height: 1.6mm, radius: 0.5mm, fill: ink))
  at(0.4, 0.4, rect(width: 11.8mm, height: 15.4mm, radius: 1.3mm, fill: c.main, stroke: 0.9pt + ink))
  // the handset, and its cord
  place(top + left, curve(stroke: 0.7pt + ink, curve.move((2.9mm, 11.4mm)), curve.cubic((2.9mm, 15mm), (6.6mm, 16mm), (6.6mm, 12.9mm))))
  at(1.9, 2.4, rect(width: 2mm, height: 9.2mm, radius: 1mm, fill: ink))
  at(1.5, 2, rect(width: 3.1mm, height: 2.5mm, radius: 0.9mm, fill: ink))
  at(1.5, 9.4, rect(width: 3.1mm, height: 2.5mm, radius: 0.9mm, fill: ink))
  // the slot, the keys, the cup
  at(8.9, 1.7, rect(width: 0.7mm, height: 2mm, radius: 0.3mm, fill: ink))
  at(5.9, 4.6, rect(width: 5mm, height: 6.4mm, radius: 0.5mm, fill: white, stroke: 0.6pt + ink))
  for r in range(4) { for k in range(3) { at(6.5 + k * 1.4, 5.2 + r * 1.4, rect(width: 1mm, height: 0.95mm, radius: 0.2mm, fill: c.deep)) } }
  at(7.9, 12.3, rect(width: 3mm, height: 2.1mm, radius: 0.5mm, fill: c.tint, stroke: 0.6pt + ink))
})
// the torch of the technician, lit and pointing at the ceiling
#let torch = box(width: 11mm, height: 27mm, {
  place(top + left, polygon(fill: lit, (1.8mm, 9mm), (0mm, 0mm), (11mm, 0mm), (9.2mm, 9mm)))
  place(top + left, polygon(fill: white, stroke: 0.9pt + ink, (1.8mm, 9mm), (9.2mm, 9mm), (7.7mm, 14mm), (3.3mm, 14mm)))
  at(1.4, 8.3, rect(width: 8.2mm, height: 1.5mm, radius: 0.5mm, fill: ink))
  at(3.3, 14, rect(width: 4.4mm, height: 12.4mm, radius: (bottom: 0.8mm), fill: c.main, stroke: 0.9pt + ink))
  at(4.4, 16.2, rect(width: 2.2mm, height: 3.2mm, radius: 1mm, fill: white, stroke: 0.7pt + ink))
  for y in (21.4, 22.8, 24.2) { seg(3.3, y, 7.7, y, 0.6pt + ink) }
})
// the plastic pig, with a coin on its way in
#let pig = box(width: 13.6mm, height: 13.4mm, {
  at(5.1, 0.3, circle(radius: 1.9mm, fill: c.tint, stroke: 0.7pt + ink))
  for x in (3.3, 8.3) { at(x, 10.2, rect(width: 1.9mm, height: 2.9mm, radius: (bottom: 0.5mm), fill: c.main, stroke: 0.8pt + ink)) }
  at(1.6, 3.2, ellipse(width: 10.6mm, height: 8.6mm, fill: c.main, stroke: 0.9pt + ink))
  place(top + left, polygon(fill: c.main, stroke: 0.8pt + ink, (8.6mm, 4.3mm), (10.9mm, 2.6mm), (10.9mm, 5.5mm)))
  at(11, 6.3, rect(width: 2.2mm, height: 3.1mm, radius: 0.8mm, fill: white, stroke: 0.8pt + ink))
  at(11.5, 7.2, circle(radius: 0.28mm, fill: ink))
  at(11.5, 8.2, circle(radius: 0.28mm, fill: ink))
  at(9, 6, circle(radius: 0.45mm, fill: ink))
  seg(5, 3.5, 8.9, 3.5, 1.4pt + ink)
  place(top + left, curve(stroke: 0.8pt + ink, curve.move((1.7mm, 7.2mm)), curve.cubic((0.1mm, 7.6mm), (0mm, 5.4mm), (1mm, 5.5mm)), curve.cubic((1.7mm, 5.6mm), (1.3mm, 6.7mm), (0.5mm, 6.3mm))))
})
// the one remote of the family
#let remote = box(width: 7.6mm, height: 21mm, {
  at(0.3, 0.3, rect(width: 7mm, height: 20.4mm, radius: 1.6mm, fill: white, stroke: 0.9pt + ink))
  at(2.7, 1.9, circle(radius: 1.1mm, fill: c.deep))
  for r in range(4) { for k in range(3) { at(1.35 + k * 1.85, 5.6 + r * 1.9, rect(width: 1.2mm, height: 1.2mm, radius: 0.3mm, fill: c.main, stroke: 0.4pt + ink)) } }
  at(1.6, 14.1, circle(radius: 2.2mm, fill: c.tint, stroke: 0.7pt + ink))
  at(3.1, 15.6, circle(radius: 0.7mm, fill: ink))
})
#let props = (
  coin-phone,
  torch,
  pig,
  scale(70%, reflow: true, f4.chatterbox),
  remote,
)

#level-cover("B3.2",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg),
  notice-body: [*To the residents of Level 2:* this level extends Level 1, so it has inherited everything there, including the bicycles in the corridor. What a child inherits cannot be sent back. Please squeeze past.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: small)

#pagebreak()
#block-page(6,
  lift: [This lift has a motor, a brake and four cables. You get the buttons. Please leave the motor to us. What a class shows and what it hides: ask at #number-of("B3.1.5").],
  here: here, gecko: (3, 8, 95deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("B3", floor-words: (
  ("bumboat", [a wooden river boat]), ("hantam bola", [a ball game (Malay)]),
  ("kueh tutu", [a small steamed rice cake]), ("mama shop", [a shop under a block]), ("prawning", [fishing for prawns in a pond]),
  ("tabung", [a money box (Malay)]), ("ting xie", [a Chinese spelling test]), ("void deck", [the open ground floor of a block])))

#parts(f1, f2, f3, f4, f5)

#pagebreak()
#about-page("B3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 2 in Blk 6: five flats, and a key plan for each. The problems that mix them are on Level 4.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A class that a page prints in both languages was run in both, with the same statements. Where a page draws the classes of its code, a program reads them off that code, and the two languages must agree. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The mama shop and its row of coin machines, the technician and her programs, the workshop and every list and number are invented.],
  made: [Typeset with Typst on #dated("blk-6-level-2").])
