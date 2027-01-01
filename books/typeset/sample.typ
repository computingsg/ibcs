// Sample pages: the page of Blk 5, the guide to a flat, the whole of flat #04-02 (syllabus B2.4.2),
// its key plan and a page about the making. The flat and its key plan are made by flat.typ from the flat's
// own file, flats/b2-0402.typ, and from its plan in ../blueprint/maps. Answers are not kept here.
// Compile with --root set to the books folder.
#import "blocks.typ": *
#import "flats/b2-0402.typ" as b2-0402

#show: pages-of.with(foot: [sample pages#sep;Python and Java], title: "sample pages, " + address-of("B2.4.2"), edition: "sample-pages")

// ------------------------------------------------------------------ page 1: the block
#block-page(5,
  lift: [Lift A stops at every level. Lift B goes to the middle level first. Residents who want to know which is faster may ask at #number-of("B2.4.2").],
  here: "B2.4.2", done: ("B2.1.1", "B2.1.2", "B2.1.3", "B2.2.1"), gecko: (5, 4, 58deg),
  small: [Sample pages, #dated("sample-pages"). #small-print])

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
  intro: [Twelve sample pages from the booklets for Blk 5: the block, the guide to a flat, one whole flat, and its key plan.],
  checks: [Every trace, count and output on these pages came from running the printed code, in Python 3.13 and in Java 21. The table of the worked example is drawn from the run itself. The Python and Java listings take the same steps in the same order, and they are run on the same lists.],
  facts: [The dates and the bug in question 8 and at door \#07 are from Joshua Bloch, "Extra, Extra - Read All About It: Nearly All Binary Searches and Mergesorts are Broken", Google Research blog, 2 June 2006. The corridor, the estate office, the wet market, the mala stall and the exam hall are invented, and so is every list.],
  made: [Typeset with Typst on #dated("sample-pages").])
