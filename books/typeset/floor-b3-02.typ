// Blk B3, floor 02: Many classes. The booklet of the floor: the cover, the block, the guide to a flat, the
// five flats in order, the block party, the key plans for the teacher and a page about the making.
// Every flat of this floor is HL only, and so is its party.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/b3-0201.typ" as f1
#import "flats/b3-0202.typ" as f2
#import "flats/b3-0203.typ" as f3
#import "flats/b3-0204.typ" as f4
#import "flats/b3-0205.typ" as f5
#import "parties/b3-02.typ" as party
#show: pages-of.with(foot: [Blk B3, floor 02#sep;Python and Java], title: "Blk B3, floor 02: Many classes", bound: true, edition: "blk-b3-floor-02")
#let c = blocks.B3
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// The cover counts its pages of practice from these two lines.
#let here = ("B3.2.1", "B3.2.2", "B3.2.3", "B3.2.4", "B3.2.5")
#let with-party = true
#let of-block = flat-list.filter(x => x.block == "B3")
#let practice = of-block.filter(x => x.code in here).map(x => x.pages).sum() + if with-party { 2 } else { 0 }
#assert(of-block.len() == 10 and estate.find(b => b.id == "B3").floors.len() == 2, message: "the block page says: two floors, ten flats")
#assert(of-block.filter(x => x.code in here).all(x => x.hl) and of-block.filter(x => x.code not in here).all(x => not x.hl), message: "the block page says: floor 01 is for SL and HL, and floor 02 for HL only")
#assert(json("/blueprint/hours.json").blocks.B3 == (sl: 7, hl: 23), message: "the block page says: about 7 hours of class time at SL and 23 at HL")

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

#floor-cover("B3.2",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (139mm, 9.4mm, 104deg),
  notice-body: [*To the residents of floor 02:* this floor extends floor 01, so it has inherited everything there, including the bicycles in the corridor. What a child inherits cannot be sent back. Please squeeze past.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [in every flat]), ([Checked], [by running the printed code])),
  small: [Booklet for Blk B3, floor 02, #dated("blk-b3-floor-02"). #small-print])

#pagebreak()
#block-opener("B3",
  kicker: [THEME B #h(4pt)·#h(4pt) 2 FLOORS #h(4pt)·#h(4pt) 10 FLATS #h(4pt)·#h(4pt) ABOUT 7 HOURS OF CLASS TIME AT SL, 23 AT HL],
  question: [How do you build a program from parts that each look after their own data?],
  what-for: [Blk B3 is where a program becomes a set of objects. Each keeps its own data and does its own jobs. You draw a class, write it, and decide what it hides. Floor 02, for HL, builds one class on another.],
  lift: [This lift has a motor, a brake and four cables. You get the buttons. Please leave the motor to us. What a class shows and what it hides: ask at \#01-05.],
  here: here, gecko: (72mm, 1.9mm, 95deg), title-size: 26pt,
  small: [Booklet for Blk B3, floor 02, #dated("blk-b3-floor-02"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
// The page holds 24 words on 8 rows: the estate's 15 and nine of the floor. A word and its meaning must fit on one line of its column.
#guide-page("B3", floor-words: (
  ("auntie, uncle", [any older adult]), ("bumboat", [a wooden river boat]), ("hantam bola", [a ball game (Malay)]),
  ("kueh tutu", [a small steamed rice cake]), ("mama shop", [a shop under a block]), ("prawning", [fishing for prawns in a pond]),
  ("tabung", [a money box (Malay)]), ("ting xie", [a Chinese spelling test]), ("void deck", [the open ground floor of a block])))

#pagebreak()
#f1.pages
#pagebreak()
#f2.pages
#pagebreak()
#f3.pages
#pagebreak()
#f4.pages
#pagebreak()
#f5.pages
#pagebreak()
#party.pages
#pagebreak()
#f1.key
#pagebreak()
#f2.key
#pagebreak()
#f3.key
#pagebreak()
#f4.key
#pagebreak()
#f5.key
#pagebreak()
#party.key

#pagebreak()
#about-page("B3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 02 in Blk B3: five flats, the block party that mixes them, and a key plan for each.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. A class that a page prints in both languages was run in both, with the same statements. Where a page draws the classes of its code, a program reads them off that code, and the two languages must agree. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts in its flat, at its foot or in a note. The mama shop and its row of coin machines, the technician and her programs, the workshop, the scrap dealer of the block party and every list and number are invented.],
  made: [Typeset with Typst on #dated("blk-b3-floor-02").])
