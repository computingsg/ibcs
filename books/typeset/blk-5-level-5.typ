// Blk 5, Level 5: Files (syllabus B2.5). The booklet of the level: the cover, the page of the block, the guide to a flat, the one
// flat, its key plan for the teacher and a page about the making. The level has nothing to mix, so its problem set, in
// blk-5-level-6.typ, is the review of the whole block.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "flats/b2-0501.typ" as f1
#show: pages-of.with(foot: [Blk 5, Level 5#sep;Python and Java], title: "Blk 5, Level 5: Files", bound: true, edition: "blk-5-level-5")
#let c = blocks.B2
#let small = [Booklet for Blk 5, Level 5, #dated("blk-5-level-5"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "B2.5").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()

// The corridor of this level has one door. Along its wall: the file of the flat, pinned up as a strip of characters, what
// the bot says each morning, and a cabinet with one drawer open.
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
// the cabinet: three drawers, and the middle one is open with its folders
#let cabinet = box(width: 30mm, height: 31mm, {
  place(bottom + left, dx: 2mm, rect(width: 19mm, height: 30mm, radius: (top: 0.8mm), fill: c.main, stroke: 1.1pt + ink))
  for y in (20.6, 1.2) { place(bottom + left, dx: 3.2mm, dy: -y * 1mm, rect(width: 16.6mm, height: 8mm, radius: 0.5mm, fill: c.tint, stroke: 0.8pt + ink)); place(bottom + left, dx: 9mm, dy: -(y + 3) * 1mm, rect(width: 5mm, height: 1.4mm, radius: 0.6mm, fill: ink)) }
  place(bottom + left, dx: 3.2mm, dy: -10.6mm, rect(width: 16.6mm, height: 9mm, fill: ink))
  for (k, t) in (0, 1, 2).enumerate() { place(bottom + left, dx: (5.4 + k * 3.4) * 1mm, dy: -14.2mm, rect(width: 9.4mm, height: 7.4mm, radius: (top: 0.8mm), fill: white, stroke: 0.7pt + ink)) }
  place(bottom + left, dx: 6.4mm, dy: -9.2mm, rect(width: 20.6mm, height: 8.4mm, radius: 0.5mm, fill: c.tint, stroke: 1pt + ink))
  place(bottom + left, dx: 14mm, dy: -12.2mm, rect(width: 5.4mm, height: 1.5mm, radius: 0.6mm, fill: ink))
})
#let wall = box(width: 150mm, height: 38mm, {
  place(bottom + left, dx: 6mm, dy: -20mm, file-strip)
  place(bottom + left, dx: 54mm, dy: -13mm, bubble)
  place(bottom + left, dx: 114mm, cabinet)
})
#let props = (wall,)

#level-cover("B2.5",
  tagline: [The same idea, asked in many different ways.],
  props: props,
  gecko: (150mm, 14mm, 300deg),
  notice-body: [*To the resident who props the lift door open with a trolley:* what is opened must be closed. Everyone upstairs is waiting. A file waits too: your last lines reach it when you close it.],
  facts: (([#practice pages], [of practice, with room to write]), ([Python and Java], [side by side]), ([Checked], [by running the printed code])),
  small: small)

#pagebreak()
#block-page(5,
  lift: [This lift forgets every trip when the power goes off. To remember anything until tomorrow, write it down at #number-of("B2.5.1").],
  here: here, gecko: (4, 8, 75deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("B2", floor-words: (
  ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("void deck", [the open ground floor of a block])))

#parts(f1,)

#pagebreak()
#about-page("B2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 5 in Blk 5: its one flat, and its key plan. The problems on Level 6 mix all five levels of the block.],
  checks: [Every output, error message and trace in this booklet came from running the printed code, in Python 3.13 and in Java 21. Each program ran in an empty folder of its own, with the files that the page gives it. A listing that a page prints in both languages was run in both, on the same files. A second run works out every answer that can be counted or traced from the printed code, and checks that the pages do not give it away.],
  facts: [The key plan names the sources of the facts on its pages, at its foot. The bot of the block's chat and its count of good mornings, the chat that was saved, the packets, the list of pupils who came late and every other file are invented.],
  made: [Typeset with Typst on #dated("blk-5-level-5").])
