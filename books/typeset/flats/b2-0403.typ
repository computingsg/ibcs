// Blk 5 #04-03: bubble sort and selection sort (syllabus B2.4.3).
// The rows of the worked example and the listings come from ../gen/b2-0403.json, which
// ../../code/make_b2_0403_data.py writes by running the printed code. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door, flat-pages, keyplan, kp) = kit("B2.4.3")
#let D = json("../gen/b2-0403.json")
#let c = F.colour
#let n2 = [n#super[2]]

// one slipper, seen from above: a sole and a strap
#let flop(tall, fill: white) = {
  let w = tall * 0.4
  box(width: w, height: tall, {
    place(top + left, rect(width: w, height: tall, radius: (top: w * 0.5, bottom: w * 0.42), fill: fill, stroke: 0.65pt + ink))
    place(top + left, curve(stroke: (paint: ink, thickness: 0.6pt, cap: "round", join: "round"),
      curve.move((w * 0.13, tall * 0.5)), curve.line((w * 0.5, tall * 0.2)), curve.line((w * 0.87, tall * 0.5))))
  })
}
#let pair(size, unit, fill: white) = box(baseline: 0pt, { flop(size * unit, fill: fill); h(unit * 2.4); flop(size * unit, fill: fill) })
// a row of pairs with their sizes below. done: the places that are settled. look: the places being compared.
// pick: the place of the smallest so far. index: the indexes of the list below the sizes.
#let slippers(sizes, w: 9.4mm, unit: 0.2mm, done: (), look: (), pick: none, index: false, num: 7.6pt) = {
  let tall = calc.max(..sizes) * unit
  let gap = num * 0.42
  box(width: sizes.len() * w, height: tall + gap + num * 0.9 + if index { 2.5mm } else { 0mm }, {
    for (i, s) in sizes.enumerate() {
      let settled = done.contains(i)
      if look.contains(i) { place(top + left, dx: i * w + 0.25mm, dy: -0.7mm, rect(width: w - 0.5mm, height: tall + gap + num * 0.9 + 1.2mm, radius: 1.6pt, fill: c.tint)) }
      place(top + left, dx: i * w, box(width: w, height: tall, align(center + bottom, pair(s, unit, fill: if pick == i { c.main } else if settled { wall-dark } else { white }))))
      place(top + left, dx: i * w, dy: tall + gap, box(width: w, align(center, text(font: "Fira Sans", stretch: 75%, weight: 700, size: num, fill: if settled { soft-ink } else { ink }, str(s)))))
      if index { place(top + left, dx: i * w, dy: tall + gap + num * 0.95, box(width: w, align(center, text(font: "Fira Mono", size: 5.6pt, fill: soft-ink, str(i))))) }
    }
  })
}
// one picture of a strip: a small row with a name above and a note below
#let fw = 6.5mm
#let frame(name, row, note, ..args) = box(width: 5 * fw, {
  set align(center)
  block(below: 1.5mm, cond(upper(name), weight: 700, size: 6.8pt, fill: c.deep, track: 0.07em))
  slippers(row, w: fw, unit: 0.14mm, num: 6.8pt, ..args)
  block(above: 1mm, { set par(leading: 0.4em); hand(size: 8.4pt, note) })
})
#let arrow = align(center + horizon, move(dy: 0.5mm, text(size: 11pt, fill: concrete, sym.arrow.r)))
#let strip(..frames, after: none) = {
  let fs = frames.pos()
  let n = fs.len() * 2 - 1
  block(width: 100%, above: 0.75em, below: 0.9em, breakable: false,
    grid(columns: range(n).map(i => if calc.even(i) { auto } else { 1fr }) + if after != none { (5mm, auto) } else { () }, align: top,
      ..range(n).map(i => if calc.even(i) { fs.at(int(i / 2)) } else { arrow }),
      ..if after != none { ([], after) } else { () }))
}
// the name of a way to sort, with its rule beside it
#let way(n, name, rule) = block(above: 0.9em, below: 0.6em, sticky: true, grid(columns: (auto, 1fr), column-gutter: 3.5mm, align: (left + top, left + top),
  [#box(fill: ink, radius: 50%, width: 4.6mm, height: 4.6mm, baseline: 26%, align(center + horizon, text(weight: 700, size: 8pt, fill: white, str(n))))#h(5pt)#text(weight: 700, size: 10.8pt, name)],
  pad(top: 0.5mm, text(size: 9.8pt, rule))))
#let after(k) = D.bubble.passes.at(k - 1)
#let counts(p) = [#p.looks look#if p.looks > 1 [s], #if p.swaps == 0 [no swap] else if p.swaps == 1 [1 swap] else [#p.swaps swaps]]
#let size = 7.5pt

// a stack of prata, top first: one bar for each, as wide as its size
#let prata(stack) = box(width: 36mm, {
  set align(center)
  for s in stack {
    block(above: 0pt, below: 0.7mm, rect(width: 8mm + s * 5mm, height: 4mm, radius: 2mm, fill: lit.lighten(45%), stroke: 0.7pt + ink, inset: 0pt,
      align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.6pt, str(s)))))
  }
  block(above: 0.5mm, below: 0pt, rect(width: 36mm, height: 1mm, radius: 0.5mm, fill: ink))
  block(above: 1.2mm, below: 0pt, text(size: 7.4pt, fill: soft-ink)[the stack, with its sizes])
})
// a row of sizes as plain numbers, for the tables
#let nums(row) = text(font: "Fira Sans", stretch: 75%, weight: 600, size: 9.6pt, tracking: 0.02em, row.map(str).join(h(2.6mm)))

// code inside a sentence that must not break at a space
#let nb(s) = box(raw(s))
#let triple = [#blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm)]

#let pages = flat-pages[
#opener(
  before: (("B2.2.2", [lists and arrays]), ("B2.3.3", [loops]), ("B2.4.1", [Big O])),
  story: [The sports day ranking and the sorting dance floor are on the site, in lesson B2.4.3.],
  agak: {
    [Five pairs of slippers stand in a mess outside \#04-03. You want them in a row, from the smallest to the biggest. The corridor is narrow, so you may only swap two pairs that stand side by side. In the worst mess of all, how many swaps would you need?]
    v(1.2mm)
    grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + horizon, left + horizon),
      slippers(D.door, unit: 0.19mm),
      block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 6pt), {
        cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
        v(-4pt)
        set text(size: 9.4pt)
        grid(columns: (auto, 1fr, auto, auto), row-gutter: 0.4mm, column-gutter: 2mm, align: (left + bottom, left + bottom, right + bottom, left + bottom),
          [(a)], [for 5 pairs], blank(w: 11mm), [swaps],
          [(b)], [for 10 pairs], blank(w: 11mm), [swaps])
        v(-1pt)
        text(size: 8.2pt, fill: soft-ink)[Come back after question 9.]
      }))
  })

#sec([Like this], [a worked example], note: [Cover the notes under the pictures and predict them.])
The sizes at the door are 40, 28, 43, 34 and 37. A computer cannot see the whole row at once. It can compare two pairs, which we call one *look*, and it can swap two pairs. Two ways to tidy the row use nothing else.
#way(1, [Bubble sort], [Walk along the row. When a pair is bigger than the pair on its right, swap the two. \ One walk is a *pass*. After each pass, one more pair is in its place at the end: it is shown in grey.])
#strip(
  ..D.bubble.steps.enumerate().map(((k, s)) => frame([pass 1, look #(k + 1)], s.row, if s.swap [#s.row.at(s.at) > #s.row.at(s.at + 1): swap] else [#s.row.at(s.at) < #s.row.at(s.at + 1): stay], look: (s.at, s.at + 1))),
  frame([after pass 1], after(1).row, counts(after(1)), done: (4,)))
#strip(
  frame([after pass 2], after(2).row, counts(after(2)), done: (3, 4)),
  frame([after pass 3], after(3).row, counts(after(3)), done: (2, 3, 4)),
  frame([after pass 4], after(4).row, counts(after(4)), done: range(5)),
  after: block(width: 66mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); The row was in order after pass 2, and the walk still went out twice more. *Bubble sort does not look back to check.*])
#way(2, [Selection sort], [Look along the row for the smallest pair, and swap it into the first place. \ Then do the same with the rest of the row: the second place, the third, and so on.])
#strip(
  ..D.selection.picks.enumerate().map(((k, p)) => frame([pass #(k + 1): #p.looks look#if p.looks > 1 [s]], p.row,
    if p.swaps == 1 [swap #p.row.at(p.small) and #p.row.at(p.fill)] else [#p.row.at(p.small) stays],
    done: range(k), look: (p.fill,), pick: p.small)),
  frame([the end], D.selection.end, [#D.selection.looks looks, #D.selection.swaps swaps], done: range(5)))
#v(-0.8mm)
Both sorts took 4 + 3 + 2 + 1 = #D.bubble.looks looks. Bubble sort made #D.bubble.swaps swaps, and selection sort only #D.selection.swaps.
#block(above: 0.75em, below: 0pt)[*Your turn.* Another door has three pairs: #D.turn.map(str).join(", "). Write the row after pass 1 of each sort. \ Bubble sort: #triple #h(12mm) Selection sort: #triple]

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Bubble sort], [compares neighbours and swaps a pair that is in the wrong order. After pass p, the p biggest items are in place at the end.]),
    ([Selection sort], [finds the smallest item that is not yet in place, and one swap puts it there. After pass p, the p smallest items are in place at the front.]),
    ([Both], [make n − 1 passes and #box[n(n − 1) ÷ 2] comparisons: O(#n2) in time. They only move items inside the list, which is sorting *in place*: O(1) in extra space.]),
  ).map(((a, b)) => block(width: 100%, height: 23.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.55em); *#a* #b]))

#page-end()
#sec([Like this], [the same two sorts in code], note: [Both sorts do the same four jobs. Look for where each one swaps.])
#block(width: 100%, above: 0.5em, below: 0.7em, text(size: 9.4pt)[#goal(1) one pass for each place #h(1fr) #goal(2) walk along the part not yet in order #h(1fr) #goal(3) compare two items #h(1fr) #goal(4) swap])
#grid(columns: (90mm, 1fr), column-gutter: 3mm,
  {
    listing(D.py_bubble, lang: "python", title: "Bubble sort in Python", size: size, tags: ("3": 1, "4": 2, "5": 3, "6": 4))
    v(-1.2mm)
    listing(D.jv_bubble, lang: "java", title: "Bubble sort in Java", size: size, tags: ("3": 1, "4": 2, "5": 3, "6": 4))
    tint-note([Spot the difference])[Bubble sort swaps *inside* the walk, as soon as two neighbours are in the wrong order. Selection sort only remembers a place during its walk, in `small`, and swaps once *after* the walk.]
  },
  {
    listing(D.py_selection, lang: "python", title: "Selection sort in Python", size: size, tags: ("3": 1, "5": 2, "6": 3, "9": 4))
    v(-1.2mm)
    listing(D.jv_selection, lang: "java", title: "Selection sort in Java", size: size, tags: ("3": 1, "5": 2, "6": 3, "11": 4))
  })

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + horizon, right + horizon),
    [The flat next door has six pairs. Do *pass 1 only* of each sort on this row, and fill in the table.],
    slippers(D.rack, index: true, unit: 0.16mm))
  #with-marks(3, block(width: 100%, above: 0.5em, below: 0.6em, table(columns: (27mm, 1fr, 22mm, 13mm, 36mm), rows: (auto, 7mm, 7mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon),
    ..thead([], [the row after pass 1], [comparisons], [swaps], [the pair it put in place]),
    [bubble sort], [], [], [], [],
    [selection sort], [], [], [], [])))
  #with-marks(1)[In its final place after this pass? #h(2mm) 25 under bubble sort: #blank(w: 11mm) #h(3mm) 44 under selection sort: #blank(w: 11mm)]
]
#Q(2, parts: true)[
  Finish the bubble sort of question 1: the row after each pass, and the swaps made in it.
  #with-marks(2, block(width: 100%, above: 0.6em, below: 0.6em, table(columns: (19mm, 1fr, 19mm), rows: (auto,) + (6.6mm,) * 4, align: (left + horizon, center + horizon, center + horizon),
    ..thead([after], [the row], [swaps]),
    [pass 2], [], [], [pass 3], [], [], [pass 4], [], [], [pass 5], [], [])))
  #with-marks(1)[The row was in order after pass #blank(w: 9mm). #h(3mm) The code made #blank(w: 9mm) passes.]
]

#page-end()
#two({
  Q(3)[
    Now trace selection sort on the same row, by its variables. Pass 1 is done.
    #block(width: 100%, above: 0.6em, below: 0.3em, table(columns: (11mm, 9mm, 13mm, 25mm, 1fr), rows: (auto,) + (6.6mm,) * 5, align: center + horizon,
      ..thead([pass], [`i`], [`small`], [swap], [the row after the pass]),
      [1], hand[0], hand[2], hand(size: 9.6pt)[36 and 25], hand(size: 9.6pt)[25 #h(1.4mm) 41 #h(1.4mm) 36 #h(1.4mm) 44 #h(1.4mm) 30 #h(1.4mm) 38],
      [2], [], [], [], [], [3], [], [], [], [], [4], [], [], [], [], [5], [], [], [], []))
  ]
  Q(4, parts: true)[
    Python swaps two items in one line. Java needs three lines and a spare variable. A classmate tries it with two lines:
    #block(above: 0.6em, below: 0.6em, inset: (left: 4mm))[#nb("a[i] = a[i + 1];") #h(7mm) #nb("a[i + 1] = a[i];")]
    #part("a", m: 1)[Before these lines, `a[i]` is 40 and #nb("a[i + 1]") is 28. After them, `a[i]` is #blank(w: 9mm) and #nb("a[i + 1]") is #blank(w: 9mm).]
    #part("b", m: 1)[A bubble sort with this swap is run on 40, 28, 43, 34, 37. Write the row that comes out. #h(1fr) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm)]
    #part("c", m: 1)[What is wrong with that row? What is `spare` for? #lines(2)]
  ]
}, {
  v(8mm)
  notice([Old name, new name], turn: 0.5deg)[
    The earliest write-up of bubble sort that has been found is from 1956. It called the method *sorting by exchange*. The catchier name seems to appear in print first in 1962.
    #v(1pt)
    #text(size: 7pt, fill: soft-ink)[Source: Owen Astrachan, Bubble Sort: An Archaeological Algorithmic Analysis, 2003.]
  ]
  v(12mm)
  notice([Lift joke], turn: -0.6deg, fill: c.tint)[
    Which sort is the most kiasu?
    #v(3pt)
    #rotate(180deg, block(width: 100%, text(size: 8.2pt, fill: soft-ink)[Bubble sort. It cannot pass a neighbour without comparing.]))
  ]
})

#land(2)
#Q(5, parts: true)[
  The same six sizes can start in many orders. First guess which row makes each sort swap the most. Then count.
  #with-marks(3, block(width: 100%, above: 0.6em, below: 0.6em, table(columns: (10mm, 43mm, 1fr, 24mm, 24mm), rows: (auto,) + (6.6mm,) * 4, align: (center + horizon, center + horizon, left + horizon, center + horizon, center + horizon),
    ..thead([row], [the start], [], [bubble sort: swaps], [selection sort: swaps]),
    [*A*], nums(D.orders.A), [in order], [], [],
    [*B*], nums(D.orders.B), [backwards], [], [],
    [*C*], nums(D.orders.C), [in order, but 25 is last], [], [],
    [*D*], nums(D.orders.D), [in order, but 44 is first], [], [])))
  #with-marks(1)[Whatever the start, each of the two sorts makes #blank(w: 11mm) comparisons on six pairs.]
]
#Q(6)[
  A classmate deletes #nb("- p") from line 4 of bubble sort. Every walk now goes to the end of the row. \
  Is the row still sorted correctly? #blank(w: 12mm) #h(1fr) For six pairs, comparisons go up from 15 to #blank(w: 11mm).
]
#Q(7)[
  Another classmate decides that the #nb("- 1") in line 4 is a typing slip, and deletes it. \
  Sabo this version with the row of question 1. It stops in pass #blank(w: 9mm), when `i` is #blank(w: 9mm). \
  The name of the error in your language: #blank(w: 70mm)
]

#page-end()
#Q(8, parts: true)[
  A third classmate adds a flag to bubble sort: after a walk with no swap, the function stops.
  #v(0.5mm)
  #grid(columns: (90mm, 1fr), column-gutter: 5mm,
    {
      listing(D.py_stop, lang: "python", title: "Python: bubble sort with a flag", size: size, mark: (4, 8, 9, 10))
      v(-1.5mm)
      text(size: 8.6pt, fill: soft-ink)[In Java the flag is a `boolean`, and lines 9 and 10 become #nb("if (!swapped) { return; }").]
    },
    {
      part("a", m: 2)[How many passes does this version make for each row of question 5?
        #block(above: 0.6em, below: 0.2em, table(columns: (1fr, 1fr, 1fr, 1fr), rows: (auto, 6.6mm), align: center + horizon,
          ..thead([A \ in order], [B \ backwards], [C \ 25 last], [D \ 44 first]), [], [], [], []))]
      part("b", m: 1)[For n pairs that are already in order it makes #blank(w: 13mm) comparisons, so its best case is O(#blank(w: 9mm)).]
    })
  #part("c", m: 1)[Rows C and D each have one pair out of place. Why does only one of them stop early? #lines(2)]
]
#Q(9, parts: true)[
  #part("a", m: 1)[In question 5, row B made bubble sort swap after every look. So the most swaps for n pairs is #blank(w: 26mm), and for 10 pairs it is #blank(w: 11mm). Now check your guesses.]
  #part("b", m: 1)[Selection sort needed only 3 swaps for row B. What did each of its swaps do that a swap of bubble sort cannot do? #lines(1)]
  #part("c", m: 1)[Why can selection sort never need more than n − 1 swaps? #lines(1)]
]
#Q(10, parts: true)[
  Gostan means reverse. Two classmates sorted the same six sizes, one with each sort. Each wrote down the row after *two* passes, and then they mixed up the papers.
  #v(0.6mm)
  #grid(columns: (auto, auto, 12mm, auto, auto), column-gutter: 3mm, align: left + horizon,
    [*X*], slippers(D.after_two.bubble, w: 8mm, unit: 0.15mm, num: 7pt), [], [*Y*], slippers(D.after_two.selection, w: 8mm, unit: 0.15mm, num: 7pt))
  #part("a", m: 2)[Which sort made which row? #h(2mm) X: #blank(w: 24mm) #h(2mm) Y: #blank(w: 24mm) #h(3mm) How can you tell without the starting row? #lines(1)]
  #part("b", m: 1)[Write a row of four sizes that selection sort puts in order with 1 swap, and bubble sort with 3 swaps. #h(1fr) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm)]
]

#sec([Jio a friend], [set your own question], note: [Jio means invite. Swap books, then mark each other's answers.])
Write a row of six sizes that looks easy and is not. Work out each sort's swaps on it first.
#jio-box(q-lines: 2, a-lines: 2)

#page-end()
#land(3)
#Q(11, parts: true)[
  From the corridor, a phone finds five Wi-Fi networks.
  #v(0.8mm)
  `names = ["Pay First", "ask grandma", "Get Your Own", "no homework no wifi", "blk 16"]`
  #part("a", m: 1)[A bubble sort is run on `names`. Text is compared letter by letter, and every capital letter comes before every small letter. Write the list that comes out. #lines(1)]
  #part("b", m: 1)[Zhng line 5 so that capital letters do not matter. Python has #nb(".lower()"), and Java has #nb(".compareToIgnoreCase()"). #v(0.6mm) #code-paper(rows: 1)]
  #part("c", m: 1)[No other line had to change. Which part of a sort decides what "in order" means? #lines(1)]
]
#Q(12, parts: true)[
  A classmate does not swap at all. Their function starts a new, empty list. Then it repeats three steps until the old list is empty: find the smallest item of the old list (`min` in Python, #nb("Collections.min") in Java), remove it from the old list, and add it to the end of the new list.
  #part("a", m: 1)[Can or not: does the new list come out in order? #blank(w: 12mm) \ After the call, what has happened to the old list? #blank(w: 62mm)]
  #part("b", m: 1)[Finding the smallest of k items takes k − 1 comparisons, even when it is one line of code. For 1,000 items this sort makes #blank(w: 22mm) comparisons. #h(2mm) Its Big O in time: #blank(w: 14mm)]
  #part("c", m: 1)[Bubble sort and selection sort need O(1) extra space. This sort needs O(#blank(w: 9mm)), because #lines(1)]
]
#Q(13, parts: true)[
  An arcade machine keeps the score of every game of the day, in no order. At closing time it shows only the three best scores. Today there were 1,000 games.
  #part("a", m: 1)[Selection sort can do this: find the *biggest* item each time, and stop after three passes. Which two lines of the printed selection sort change? #h(2mm) Lines #blank(w: 9mm) and #blank(w: 9mm)]
  #part("b", m: 2)[Guess first, then work it out. How many comparisons does each way make? \ The three passes: #blank(w: 22mm) #h(10mm) The full sort: #blank(w: 22mm)]
]

#sec([Relak one corner], [a puzzle], note: [Five minutes. Cut five paper circles, or use coins of five sizes.])
#grid(columns: (1fr, 36mm), column-gutter: 6mm, align: (left + top, center + horizon),
  [*Prata flip.* The prata uncle has a stack of five prata, all of different sizes, in a mess. His only tool is a flipper. He slides it under any prata and turns over that prata and all those above it. He wants the smallest on top and the biggest at the bottom. \
   The plain way copies selection sort: bring the biggest to the top, then flip it down to its place, and so on. For this stack that takes #D.prata.plain flips. It can be done in #D.prata.best. \
   My flips: the top #blank(w: 8mm), then the top #blank(w: 8mm), #blank(w: 8mm) and #blank(w: 8mm).
   #v(0.3mm)
   #text(size: 8.4pt, fill: soft-ink)[In 1979 Bill Gates, who founded Microsoft, was one of the two authors of a research paper on this puzzle. For a tall stack, nobody yet knows the fewest flips that are always enough.]],
  prata(D.prata.stack))

#page-end()
#land(4)
#Q(14, parts: true)[
  Blk 16 holds a paper drive. The old newspapers of each floor are weighed, and the floors are then listed with the heaviest pile first. The two lists belong together: floor 2 collected 31 kg, floor 3 collected 18 kg, and so on.
  #v(0.8mm)
  `floors = [2, 3, 4, 5, 6]` #h(8mm) `kilos = [31, 18, 44, 18, 27]`
  #part("a", m: 4)[Construct a function #nb("rank(floors, kilos)") that sorts both lists, so that the floor with the most kilograms comes first. Use bubble sort or selection sort. #v(0.6mm) #code-paper(rows: 16)]
  #part("b", m: 2)[State both lists after the first pass of your function. \ `floors` #blank(w: 8mm) #blank(w: 8mm) #blank(w: 8mm) #blank(w: 8mm) #blank(w: 8mm) #h(8mm) `kilos` #blank(w: 8mm) #blank(w: 8mm) #blank(w: 8mm) #blank(w: 8mm) #blank(w: 8mm)]
  #part("c", m: 2)[Floors 3 and 5 both collected 18 kg. The committee wants the lower floor listed first when two floors tie. Explain whether your function does this. #lines(2)]
  #part("d", m: 2)[Next year every household in the town takes part, so 60,000 totals are ranked. The ranking is made again every month, and most households move only a place or two. Evaluate bubble sort with a flag against selection sort for this monthly job. #lines(4)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same sorts look different from each flat. Knock on at least two doors.])
#K(3)[
  A tester checks two things after a sort, not one. Look at the row that the two-line swap made in question 4(b). It passes the test "no item is bigger than the item after it".
][(a) What second check does a tester need? \ (b) A bubble sort with one pass too few still gets most rows right. Write a row of five sizes that it gets wrong. #lines(2)]
#K(5)[
  With slippers, a swap costs almost nothing. A bus depot parks 40 buses in one row, and the manager wants them in order of service number. Reading a number is free. One swap takes two drivers ten minutes.
][(a) In the worst case, how many hours of swapping does each sort need? \ (b) Count swaps and not comparisons. What is the Big O of each sort now? #lines(2)]
#K(8)[
  A new classmate has never seen code, so you use a picture. "Selection sort is the auntie at the fruit stall. She looks through the whole pile for the best mango and puts it in her basket. Then she looks through the rest for the next best."
][(a) Every picture breaks somewhere. Name one thing the code does that the auntie does not. \ (b) Give your own picture for bubble sort. #lines(2)]
#K(9)[
  The code never checks that the biggest pair is at the end after pass 1. It trusts that this is so, and makes the next walk one look shorter.
][(a) Explain why the biggest pair must be at the end after pass 1, for every row there could be. \ (b) What is certain after pass p? Which part of line 4 depends on it? #lines(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([After one pass of bubble sort, the smallest item is at the front.], [Selection sort makes fewer comparisons than bubble sort.], [Both sorts stop as soon as the list is in order.])

#page-end()
#sec([Letterbox], [mail from other flats], note: [The same idea turns up all over the estate.])
#M("B2.4.2")[You asked what a sorted log costs. Sorting 1,000 requests can take as many comparisons as the full sort of question 13. After that, a search needs at most 10 reads, and not 1,000. Count a read and a comparison as one step each. After about how many searches has the sort paid for itself?][#lines(1)]
#M("B2.4.1")[Use your doubling test. A selection sort of 5,000 numbers takes 2 seconds on one laptop. About how long does it take for 10,000 numbers? And for 40,000?][#lines(1)]
#M("B3")[In Blk 6 each pupil is an object with a `name` and a `score`. A bubble sort must put a list of pupils in order of score. Which one line changes, and what does it compare now?][#lines(1)]
#M("B4")[
  Put the six sizes into a binary search tree, one by one. Then read the tree from left to right. They come out in order, without a single swap. You will build this in Blk 6, on Level 3.
]

#sec([Double confirm], [check before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm,
  {
    set list(marker: tick-box, body-indent: 6pt, spacing: 0.75em)
    [- I marked the stairs with the answers on the site, code #text(font: "Fira Mono", size: 8.6pt, weight: 700, F.code).
     - I ran both sorts on a row of my own, and my counts of swaps were right.
     - My two guesses were off by #blank(w: 9mm) and #blank(w: 9mm).]
  },
  can-table())
#v(-0.5mm)
When all four ticks are in the last column, the flat is yours.
#v(0.5mm)
#grid(columns: (auto, auto, 1fr), column-gutter: 7mm, align: (left + horizon, left + horizon, left + horizon),
  window(F.no),
  chop(F.code),
  [*Colour your window*, here and on the block at the front.
   #v(0.4mm)
   *Then get the chop.* Yours, a friend's or your teacher's will do. A chop is a rubber stamp, and "confirm plus chop" means that it is certain.
   #v(0.6mm)
   Date #blank(w: 30mm)])

#grid(columns: (1fr, 60mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- "State the list after each pass" means the whole list, once for every pass, also when nothing moved.
     - A pass is one whole walk. In a trace, do not stop a pass at its first swap.
     - To compare the two sorts, give numbers: both make #box[n(n − 1) ÷ 2] comparisons, and selection sort makes at most n − 1 swaps.
     - A whole pass of bubble sort with no swap proves that the list is in order, so it can stop. A pass of selection sort with no swap proves nothing: try 1, 3, 2.]
  },
  {
    v(9mm)
    notice([Lift notice], turn: 0.8deg, fill: c.tint)[
      Bogosort: throw all the slippers into the air. If they land in order, stop. If not, throw again. Five pairs can land in 120 orders. Please do not sort like this at the door.
    ]
  })

#v(1fr)
#next-door[HL goes next door, where a function calls itself. SL goes up the lift to \#06-04. For everyone: two rows of four pairs are each in order. What is the most looks you need to join them into one row of eight in order?]
]

#let key = keyplan(
  doors-note: [With \#04-01 and \#04-02, all ten are open.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, Like this, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3, two doors, Landing 4 in 15 minutes.
    ]
    kp([Play it out], [before question 1])[Six pupils each lend a shoe for a row at the front. A walker compares two shoes side by side, and swaps them if the longer one is on the left. The class counts looks and swaps aloud. A second walker then plays selection sort, with a paper arrow on the smallest so far.]
    kp([Two speeds], [same flat])[*More time:* rows of four on the site, one tap for each look. \ *Flying:* the kiasu round, then find a row of five on which bubble sort swaps the most and selection sort the least.]
    kp([Sources], [for the facts on the pages])[#F.map.facts.map(x => x.source).join([. \ ]).]
  })
