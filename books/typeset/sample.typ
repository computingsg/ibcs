// Sample pages: the opener of Blk B2, the guide to a flat, the whole of flat #04-02 (syllabus B2.4.2),
// its key plan and a page about the making. The flat and its key plan are made by flat.typ from the flat's
// own file, flats/b2-0402.typ, and from its plan in ../blueprint/maps. Answers are not kept here.
// Compile with --root set to the books folder.
#import "front.typ": *
#import "flats/b2-0402.typ" as b2-0402

#show: pages-of.with(foot: [sample pages#sep;Python and Java], title: "sample pages, Blk B2 #04-02", edition: "sample-pages")

// ------------------------------------------------------------------ page 1: the block
#block-opener("B2",
  kicker: [THEME B #h(4pt)·#h(4pt) 5 FLOORS #h(4pt)·#h(4pt) 18 FLATS #h(4pt)·#h(4pt) ABOUT 40 HOURS OF CLASS TIME AT SL, 42 AT HL],
  question: [How do you write a program that works, and that somebody else can still read, test and change?],
  what-for: [Blk B2 is where you write programs. You store data, make decisions, repeat steps, and split a big job into small functions. You write in Python or in Java, and you learn to read both.],
  lift: [Lift A stops at every floor. Lift B goes to the middle floor first. Residents who want to know which is faster may ask at \#04-02.],
  here: "B2.4.2", done: ("B2.1.1", "B2.1.2", "B2.1.3", "B2.2.1"), gecko: (67mm, 10.6mm, 58deg),
  small: [Sample pages, #dated("sample-pages"). Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0. People and data are invented.])

#pagebreak()
// ------------------------------------------------------------------ page 2: how the estate works
#guide-page("B2")

#pagebreak()
// ------------------------------------------------------------------ the flat, then its key plan from the teacher's guide
#b2-0402.pages
#pagebreak()
#b2-0402.key

#pagebreak()
// ------------------------------------------------------------------ about these pages
#about-page("B2",
  intro: [Twelve sample pages from the booklet for Blk B2: the block, the guide to a flat, one whole flat, and its key plan.],
  checks: [Every trace, count and output on these pages came from running the printed code, in Python 3.13 and in Java 21. The table of the worked example is drawn from the run itself. The Python and Java listings take the same steps in the same order, and they are run on the same lists.],
  facts: [The dates and the bug in question 8 and at door \#07 are from Joshua Bloch, "Extra, Extra - Read All About It: Nearly All Binary Searches and Mergesorts are Broken", Google Research blog, 2 June 2006. The corridor, the estate office, the wet market, the mala stall and the exam hall are invented, and so is every list.],
  made: [Typeset with Typst on #dated("sample-pages").])
