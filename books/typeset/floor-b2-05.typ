// Blk B2, floor 05: Files. The booklet of the floor: the cover, the block, the guide to a flat, the one flat,
// the block party, the key plans for the teacher and a page about the making. The floor has one flat, so its
// party is the mixed review of the whole block.
// The flat starts on a left-hand page, so that its pages face each other in pairs.
#import "front.typ": *
#import "flats/b2-0501.typ" as f1
#import "parties/b2-05.typ" as party
#show: pages-of.with(foot: [Blk B2, floor 05#sep;Python and Java], title: "Blk B2, floor 05: Files", bound: true, edition: "blk-b2-floor-05")
#let c = blocks.B2
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]

// The corridor of this floor has one door. Along its wall: the file of the flat, pinned up as a strip of
// characters, what the bot says each morning, and the time capsule of the party with its tag.
#let pin = circle(radius: 0.8mm, fill: ink)
#let file-strip = rotate(-2deg, box({
  f1.strip(f1.D.count.after, mark: 0, w: 6.2mm, tall: 6.4mm, size: 10.4pt)
  place(top + center, dy: -1.6mm, pin)
}))
#let bubble = rotate(1.5deg, box(fill: white, stroke: 0.8pt + ink, radius: 2.2mm, inset: (x: 2.2mm, y: 1.5mm), {
  set par(leading: 0.4em)
  text(font: "Fira Sans", stretch: 75%, weight: 500, size: 7.4pt, fill: soft-ink)[06:00 #h(1pt) the bot]
  linebreak()
  text(font: "Fira Sans", weight: 600, size: 9.6pt, f1.D.count.says)
}))
// the capsule: a tube with a lid, standing on the floor, with a tag on a string
#let capsule = box(width: 30mm, height: 31mm, {
  place(bottom + left, dx: 2mm, rect(width: 13mm, height: 28mm, radius: (top: 6.5mm, bottom: 1.4mm), fill: c.tint, stroke: 1.1pt + ink))
  place(bottom + left, dx: 2mm, dy: -19.6mm, line(length: 13mm, stroke: 1.1pt + ink))
  place(bottom + left, dx: 2mm, dy: -17.9mm, line(length: 13mm, stroke: 0.7pt + c.deep))
  // the string, from the lid to the tag
  place(top + left, dx: 15mm, dy: 11.4mm, line(start: (0mm, 0mm), end: (4.6mm, 3.4mm), stroke: 0.6pt + ink))
  place(top + left, dx: 18.4mm, dy: 14mm, rotate(6deg, box(fill: white, stroke: 0.7pt + ink, radius: 0.7mm, inset: (x: 1.2mm, y: 1mm), {
    set par(leading: 0.35em)
    set align(center)
    text(font: "Fira Sans", stretch: 75%, weight: 700, size: 6.6pt)[OPEN \ AT 50]
  })))
})
#let wall = box(width: 150mm, height: 38mm, {
  place(bottom + left, dx: 6mm, dy: -20mm, file-strip)
  place(bottom + left, dx: 54mm, dy: -13mm, bubble)
  place(bottom + left, dx: 114mm, capsule)
})

#floor-cover("B2.5",
  tagline: [The same idea, asked in many different ways.],
  props: (wall,),
  gecko: (150mm, 14mm, 300deg),
  notice-body: [*To the resident who props the lift door open with a trolley:* what is opened must be closed. Everyone upstairs is waiting. A file waits too: your last lines reach it when you close it.],
  facts: (([8 pages], [of practice, with room to write]), ([Python and Java], [in the flat and at the party]), ([Checked], [by running the printed code])),
  small: [Booklet for Blk B2, floor 05, #dated("blk-b2-floor-05"). #small-print])

#pagebreak()
#block-opener("B2",
  kicker: [THEME B #h(4pt)·#h(4pt) 5 FLOORS #h(4pt)·#h(4pt) 18 FLATS #h(4pt)·#h(4pt) ABOUT 40 HOURS OF CLASS TIME AT SL, 42 AT HL],
  question: [How do you write a program that works, and that somebody else can still read, test and change?],
  what-for: [Blk B2 is where you write programs. You store data, make decisions, repeat steps, and split a big job into small functions. You write in Python or in Java, and you learn to read both.],
  lift: [This lift forgets every trip when the power goes off. To remember anything until tomorrow, write it down at \#05-01.],
  here: ("B2.5.1",), gecko: (71mm, 9.6mm, 75deg),
  small: [Booklet for Blk B2, floor 05, #dated("blk-b2-floor-05"). #small-print])

#pagebreak()
// the words that this floor uses and the estate's list does not have
#guide-page("B2", floor-words: (
  ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("void deck", [the open ground floor of a block])))

#pagebreak()
#f1.pages
#pagebreak()
#party.pages
#pagebreak()
#f1.key
#pagebreak()
#party.key

#pagebreak()
#about-page("B2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of floor 05 in Blk B2: its one flat, the block party that mixes all five floors of the block, and a key plan for each.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. Each program ran in an empty folder of its own, with the files that the page gives it. A listing that a page prints in both languages was run in both, on the same files. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [Each key plan names the sources of the facts on its pages, at its foot. The bot of the block's chat and its count of good mornings, the chat that was saved, the packets, the list of pupils who came late, the time capsule and every other file are invented.],
  made: [Typeset with Typst on #dated("blk-b2-floor-05").])
