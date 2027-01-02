// Blk 2, Level 5: Problems. The booklet of the top level: the cover, the problem set of each level of the block that is written,
// their key plans for the teacher and a page about the making. Each set mixes the flats of one level. No set has code.
// The two pages of a set face each other. A new set needs its import, its code in `sets`, its prop and its place in `#parts`.
#import "blocks.typ": *
#import "parties/a2-01.typ" as s1
#show: pages-of.with(foot: [Blk 2, Level 5#sep;Problems], title: "Blk 2, Level 5: Problems", bound: true, edition: "blk-2-level-5")
#let c = blocks.A2
#let small = [Booklet for Blk 2, Level 5, #dated("blk-2-level-5"). #small-print]

// the sections whose sets are in this booklet
#let sets = ("A2.1",)
#assert(sets == sets-of(2).slice(0, sets.len()) and not sets.any(whole-set), message: "the sets of Blk 2 stand in the order of the levels, and each mixes one level")

// something from each set, to stand beside its door on the cover: at most 22 mm wide and 38 mm high
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
// 1. the radio of a post, with its button on the side
#let radio = box(width: 15mm, height: 37mm, {
  at(3.2, 0, rect(width: 2.6mm, height: 14mm, radius: (top: 1.2mm), fill: ink))
  at(9.4, 10.4, rect(width: 3mm, height: 3.4mm, radius: (top: 0.6mm), fill: concrete, stroke: 0.9pt + ink))
  at(0.3, 18.6, rect(width: 1.6mm, height: 6.4mm, radius: (left: 0.8mm), fill: lit, stroke: 0.9pt + ink))
  at(1.6, 13, rect(width: 12.6mm, height: 23.6mm, radius: 1.6mm, fill: c.main, stroke: 1pt + ink))
  at(3.4, 15, box(width: 9mm, height: 5mm, radius: 0.5mm, fill: lit.lighten(40%), stroke: 0.8pt + ink, align(center + horizon, cond([CH 1], weight: 700, size: 7pt, track: 0em))))
  for k in range(5) { at(4, 23 + k * 1.9, line(length: 7.8mm, stroke: 1.1pt + ink)) }
})
// one set leaves most of the wall free, so the poster of its walk hangs there until the next set needs the place
#let poster = box(width: 98mm, height: 27mm, radius: 1mm, clip: true, fill: ink, stroke: 1.2pt + ink, {
  at(5, 3.6, cond([NIGHT WALK], weight: 700, size: 15pt, fill: lit, track: 0.1em))
  place(top + right, dx: -5mm, dy: 5.2mm, cond([SATURDAY, 8 KM ALONG THE CANAL], weight: 600, size: 7.6pt, fill: white, track: 0.1em))
  at(2.7, 14.4, scale(52%, origin: top + left, s1.walk()))
})
#let props = (box(width: 150mm, height: 40mm, { at(3, 3, radio); at(38, 2.4, poster) }),)

#problems-cover(2, sets: sets,
  tagline: [Mixed problems from the levels below. No question says which flat it is from.],
  props: props,
  gecko: (30.5mm, 9.4mm, 104deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the resident who shouts down the stairs at night:* the whole block hears you, and you mean one of us. Please say who. Then the rest can sleep.],
  facts: (([#(2 * sets.len()) pages], [of problems, with room to write]), ([No code], [you are the network]), ([Checked twice], [by two different methods])),
  small: small)

#parts(s1)

#pagebreak()
#about-page("A2",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The top level of Blk 2: a problem set that mixes the five flats of Level 1, with its key plan.],
  checks: [The calls on the channel, the scans that come late and the bytes of the packets come out of a small program. A second program takes each answer that can be calculated, and works it out by a different method. It stops if the two differ, or if a page gives the answer away.],
  facts: [The key plan names the sources of the facts at its foot. The night walk, its posts, radios and tags, and all its times and counts are invented.],
  words: (([gostan], [to reverse]), ([sabo], [to set someone up]), ([zhng], [to upgrade])),
  made: [Typeset with Typst on #dated("blk-2-level-5").])
