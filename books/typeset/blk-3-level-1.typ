// Blk 3, Level 1: Fundamentals (syllabus A3.1). The booklet of the level: the cover, the page of the block, the guide to a flat,
// the one flat, its key plan for the teacher and a page about the making. The level has nothing to mix, so its problem set, in
// blk-3-level-5.typ, is the review of the whole block.
// Every flat starts on a left-hand page, so that its pages face each other in pairs.
#import "blocks.typ": *
#import "cards.typ": card-table
#import "flats/a3-0101.typ" as f1
#show: pages-of.with(foot: [Blk 3, Level 1#sep;Fundamentals], title: "Blk 3, Level 1: Fundamentals", bound: true, edition: "blk-3-level-1")
#let c = blocks.A3
#let small = [Booklet for Blk 3, Level 1, #dated("blk-3-level-1"). #small-print]

// the flats of this booklet. The cover counts their pages
#let here = flat-list.filter(f => section-of(f) == "A3.1").map(f => f.code)
#let practice = here.map(k => flat-of(k).pages).sum()
#assert(here == ("A3.1.1",) and not flat-of("A3.1.1").hl, message: "this booklet has one flat, and it is for SL and HL")

// The corridor of this level has one door. Along its wall: a covered table on a Saturday, with the eight cards on a string
#level-cover("A3.1",
  tagline: [The same idea, asked in many different ways.],
  props: (card-table(),),
  gecko: (152mm, 12mm, 78deg),
  languages: none,
  notice-title: [Notice],
  notice-body: [*To the resident who reported card 034, the lift that skips floors:* it is a picture card. We came to look at the lift all the same. We took the stairs.],
  facts: (([#practice pages], [of practice, with room to write]), ([No code], [SQL begins on Level 2]), ([Checked], [by joining the tables again in SQLite])),
  small: small)

#pagebreak()
#block-page(3, ..swap-notice(1), here: here, gecko: (4, 5, 95deg), small: small)

#pagebreak()
// the words that this booklet uses and the estate's list does not have. A word and its meaning must fit on one line of its column
#guide-page("A3", code: false, like: cards-first, floor-words: (
  ("Ah Boy", [what a boy is often called]), ("auntie, uncle", [any older adult]), ("Blk", [short for Block (of flats)]), ("chapteh", [a feathered shuttle to kick]),
  ("five stones", [small bags to toss and catch]), ("ice ball", [shaved ice with syrup]), ("Kakak", [older sister (Malay)]), ("myna", [a bold dark grey bird]), ("Paati", [grandmother (Tamil)])))

#parts(f1,)

#pagebreak()
#about-page("A3",
  kicker: [HOW THIS BOOKLET WAS MADE],
  intro: [The whole of Level 1 in Blk 3: its one flat, and its key plan. The problems on Level 5 mix all four levels of the block.],
  checks: [The cards, the people and their copies stand in one small file. A program makes the one sheet and the three tables out of it, and counts the cells. The database SQLite then joins the three tables again, and gives back the sheet, row for row. A second program works out each answer that can be counted, and stops if a page gives it away.],
  facts: [The key plan names the sources of the facts on its pages, at its foot. What the cards show is real. The birthday of the estate, the cards themselves, the people and their copies are made up for this book, and so are the shops, the kiln and the prices of the questions.],
  made: [Typeset with Typst on #dated("blk-3-level-1").])
