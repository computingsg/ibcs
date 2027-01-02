// Blk 5 #04-02: linear and binary search (syllabus B2.4.2).
// The corridor, the worked example and the listings come from ../gen/b2-0402.json, which
// ../../code/make_sample_data.py writes by running the printed code. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door, flat-pages, keyplan, kp) = kit("B2.4.2")
#let D = json("../gen/b2-0402.json")
#let T = D.worked
#let c = F.colour
#let trace-blank(rows: 4, w: 112mm) = trace-table(([low], [high], [mid], [items[mid]], [what happens next]), (13mm, 13mm, 13mm, 20mm, 1fr), rows: rows, w: w)

#let pages = flat-pages[
#opener(
  before: (("B2.2.2", [lists and arrays]), ("B2.3.3", [loops]), ("B2.4.1", [Big O])),
  story: [The phone book and the nine-year bug are stories on the site, in lesson B2.4.2.],
  agak: {
    [Your friend has moved to a new block, and you are looking for flat 116. The corridor has 16 doors, and the door numbers go up from left to right. You can read a number only when you stand at that door. Some numbers are missing, so you cannot count your way there.]
    v(0.5mm)
    corridor(D.doors, hide: range(16), labels: false, index: false, w: 6.6mm)
    v(0.5mm)
    [(a) If you are clever, what is the most doors you must read? \ (b) And on a corridor of 5,000 doors? #h(1fr) #text(size: 8.8pt, fill: soft-ink)[Write your guesses in the box.]]
  },
  side: {
    v(3.5mm)
    block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 7pt), {
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      v(-4pt)
      set text(size: 9.4pt)
      grid(columns: (auto, 1fr, auto), row-gutter: 0.6mm, column-gutter: 2mm, align: (left + bottom, left + bottom, right + bottom),
        [(a)], [16 doors], blank(w: 13mm),
        [(b)], [5,000 doors], blank(w: 13mm))
      v(-1pt)
      text(size: 8.2pt, fill: soft-ink)[Come back after Landing 2.]
    })
  })

#sec([Like this], [a worked example], note: [Cover the right side of the table and predict each row.])
Reading every door from the left would find flat 116 after #D.linear_reads reads. The doors are in order, so there is a better way. Read the middle door, then throw away the half that cannot hold the flat. In the table, `low` and `high` are the two ends of the part still in play, and `mid` is its middle door.
#v(0.3mm)
#block(width: 100%, breakable: false, table(
  columns: (9mm, auto, 10mm, 10mm, 10mm, 17mm, 1fr), align: center + horizon, inset: (x: 3pt, y: 2.6pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead([read], [the corridor: one door for each item, with its index below], [low], [high], [mid], [items[mid]], [then]),
  ..T.rows.enumerate().map(((i, r)) => (
    cond(str(i + 1), weight: 700, size: 10pt),
    pad(y: 0.5mm, corridor(D.doors, low: r.low, high: r.high, mid: r.mid, w: 6.15mm, found: r.act == "found")),
    hand(str(r.low)), hand(str(r.high)), hand(str(r.mid)), hand(str(r.value)),
    align(left, hand(size: 9.2pt, if r.act == "right" [too small: go right] else if r.act == "left" [too big: go left] else [found: return #r.mid])),
  )).flatten()))
#v(-1.2mm)
Four reads, not #D.linear_reads. Doors 104, 113 and 114 are missing, and it made no difference: binary search needs the doors *in order*. It does not need every number. #text(size: 8.6pt, fill: soft-ink)[(Some buildings skip numbers that sound unlucky.)]

#sec([Your turn], [the same search, a new flat], note: [Use the first corridor in the table.])
Now you want flat #D.turn.target. Which doors do you read, in order? #blank(w: 11mm) #blank(w: 11mm) #blank(w: 11mm) #h(3mm) Reads: #blank(w: 10mm)

#pagebreak(weak: true)
#sec([Like this], [the same two searches in code])
#step(1, [The plain way: linear search])
#grid(columns: (74mm, 1fr), column-gutter: 4mm,
  listing(D.lin, lang: "python", title: "Python", size: 8pt),
  listing(D.jlin, lang: "java", title: "Java", size: 8pt))
#step(2, [The clever way: binary search])
#block(width: 100%, above: 0.5em, below: 0.6em, text(size: 9.4pt)[#goal(1) set the two ends #h(1fr) #goal(2) find the middle #h(1fr) #goal(3) compare, then throw half away #h(1fr) #goal(4) stop: found, or nothing left])
#v(0.3mm)
#grid(columns: (74mm, 1fr), column-gutter: 4mm,
  listing(D.py, lang: "python", title: "Python", size: 8pt, tags: ("2": 1, "5": 2, "6": 3, "7": 4, "12": 4)),
  listing(D.jv, lang: "java", title: "Java: line 5 has a weakness, see question 8", size: 8pt, tags: ("2": 1, "5": 2, "6": 3, "7": 4, "14": 4)))

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Linear search], [reads the items one by one from the start. It works on any list.]),
    ([Binary search], [reads the middle item and throws half away. It works only on a sorted list.]),
    ([Both], [return the index of the target, or −1 when the target is not there.]),
  ).map(((a, b)) => block(width: 100%, height: 15.2mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.6pt); #set par(leading: 0.55em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Fill in the table for the 16 doors of the worked example. Then circle every row in which the two searches differ.
  #with-marks(3, block(width: 100%, above: 0.7em, below: 0.6em, table(columns: (1fr, 32mm, 32mm), rows: (auto,) + (6.3mm,) * 5, align: (left + horizon, center + horizon, center + horizon),
    ..thead([], [linear search], [binary search]),
    [Does it work when the doors are jumbled?], [], [],
    [Reads needed to find 116], hand[#D.linear_reads], hand[#T.reads],
    [Reads needed to find 101], [], [],
    [Reads needed to learn that 104 is missing], [], [],
    [Value returned when the target is missing], [], [])))
  #with-marks(1)[In one row, linear search is the faster of the two. Which row, and why? #lines(1)]
]

#pagebreak(weak: true)
#two({
  Q(2, parts: true)[
    Corridor A is in order. Corridor B has the same eight doors, jumbled. You want flat 108.
    #v(0.5mm)
    #grid(columns: (auto, auto), column-gutter: 4mm, row-gutter: 1.2mm, align: left + horizon,
      [*A*], corridor(D.l1.A, labels: false, w: 6.6mm),
      [*B*], corridor(D.l1.B, labels: false, w: 6.6mm))
    #part("a", m: 2)[Trace the binary search on corridor A. #trace-blank(rows: 3, w: 100%)]
    #part("b", m: 1)[Follow the same code on corridor B. What does it return? Where is 108 really? #lines(2)]
    #part("c", m: 1)[Complete the rule. Binary search may throw half the list away only if #lines(1)]
  ]
}, {
  v(5mm)
  notice([Why one change at a time?], turn: -0.7deg, fill: c.tint)[
    At the cai png stall you point at dishes and the price is a surprise. So what does the fish cost? Order the same plate twice, once with fish. Change two dishes and you learn nothing.
    #v(1pt)
    The stairs do the same to an idea.
  ]
  v(6mm)
  notice([Catch no ball?], turn: 0.5deg)[
    In question 2(b), do not look for 108 with your eyes. Do only what the code does: read `items[mid]`, compare, then move `low` or `high`.
  ]
})

#Q(3)[
  A classmate types `while low < high` in place of `while low <= high`. Sabo this version: find the shortest list that makes it give a wrong answer. Write the list, the target and what the function returns.
  #lines(2)
]

#land(2)
Questions 4 to 9 use the 16 doors of the worked example, unless they say otherwise.
#Q(4)[
  Count the reads for each target. You may draw on the corridor.
  #v(0.5mm)
  #corridor(D.doors, labels: false, w: 6.6mm)
  #block(width: 124mm, above: 0.7em, below: 0.7em, table(columns: (36mm, 1fr, 1fr, 1fr, 1fr), rows: (auto, 7.2mm, 7.2mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon),
    ..thead([target], [109], [103], [119], [114]),
    [number of reads], [], [], [], [],
    [value returned], [], [], [], []))
  Where must the target be for the search to take the most reads? #blank(w: 50mm)
]
#rough(note: [For questions 4 and 5. Nobody marks this.])

#pagebreak(weak: true)
#Q(5)[
  The worst case for 16 doors is 5 reads. Fill in the rest.
  #block(width: 136mm, above: 0.7em, below: 0.7em, table(columns: (36mm, 1fr, 1fr, 1fr, 1fr, 1fr), rows: (auto, 7.2mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon, center + horizon),
    ..thead([number of doors], [16], [32], [64], [1,000], [1,000,000]),
    [most reads], hand[5], [], [], [], []))
  When the corridor doubles, the worst case grows by #blank(w: 10mm) read. #h(2mm) Now check your guesses.
]
#Q(6, parts: true)[
  In the next block the same 16 door numbers go *down* from left to right: 119, 118, 117 and so on.
  #part("a", m: 1)[Unchanged, the code looks for 118. It reads door #blank(w: 10mm) first, goes #blank(w: 12mm) and returns #blank(w: 10mm).]
  #part("b", m: 1)[Zhng it with one character: line #blank(w: 9mm) change #blank(w: 9mm) to #blank(w: 9mm) #h(3mm) Same line in Java? #blank(w: 10mm)]
]
#Q(7)[
  `items = [101, 103, 103, 103, 107, 109, 111]` and the target is 103.
  #v(1.5mm)
  Binary search returns index #blank(w: 12mm) #h(7mm) Linear search returns index #blank(w: 12mm)
  #v(1mm)
  Both answers are right. Which search would you use to find the *first* 103, and why? #lines(1)
]
#Q(8, parts: true)[
  Line 5 looks almost the same in both languages, but a Java `int` cannot go above 2,147,483,647.
  #part("a", m: 2)[With `low = 1500000000` and `high = 2000000000`, Java gives `mid = -397483648`. Explain why. #lines(2)]
  #part("b", m: 1)[Python gives 1,750,000,000 for the same line. Why is Python safe here? #lines(1)]
  #part("c", m: 1)[Rewrite the Java line so that it cannot go wrong. #v(0.6mm) #code-paper(rows: 1)]
]
#Q(9, parts: true)[
  Gostan means reverse. A binary search on 15 sorted items read index 7, then 11, then 9.
  #part("a", m: 1)[It stopped there. At which index is the target? #blank(w: 12mm)]
  #part("b", m: 1)[Bigger or smaller? The target is #blank(w: 17mm) than `items[7]` and #blank(w: 17mm) than `items[11]`.]
  #part("c", m: 1)[Only two indexes can ever be read second in this list. Which two? #blank(w: 12mm) and #blank(w: 12mm)]
]

#sec([Relak one corner], [a game for two], note: [Five minutes. Fewest bells wins.])
#grid(columns: (1fr, 58mm), column-gutter: 7mm, align: (left + top, left + top),
  [*Ding dong.* A writes 8 door numbers in order on a slip of paper, hides it, and names a flat that may or may not be there. B rings one bell at a time ("Ding dong, door 5") and A reads out that door's number. B must name the right door, from 0 to 7, or say "no such flat". Count the bells, then swap. \
   Halving needs at most #blank(w: 10mm) bells. Can luck beat that? #blank(w: 11mm)],
  table(columns: (1fr, 10mm, 10mm, 10mm), rows: (auto, 6.4mm, 6.4mm), align: (left + horizon, center + horizon, center + horizon, center + horizon),
    ..thead([bells used in round], [1], [2], [3]),
    [me], [], [], [],
    [my friend], [], [], []))

#pagebreak(weak: true)
#land(3)
#Q(10, parts: true)[
  A folder lists the photos of a class outing in order of name.
  #v(0.8mm)
  `photos = ["pic1.jpg", "pic10.jpg", "pic11.jpg", "pic2.jpg", "pic3.jpg", "pic9.jpg"]`
  #part("a", m: 1)[Why does `"pic10.jpg"` come before `"pic2.jpg"`? #lines(1)]
  #part("b", m: 1)[Binary search for `"pic3.jpg"` on this list returns 4. Why does it still work? #lines(1)]
  #part("c", m: 1)[In Java, `items[mid] < target` does not compile for text. What do you write in its place? #v(0.6mm) #code-paper(rows: 1)]
]
#Q(11)[
  At one wet market the stalls run from 1 to 200 along one aisle: odd numbers on the left, even numbers on the right. Many have closed, so the numbers have gaps, and 60 stalls are still open on each side. You are sent to stall 58 for fish. How does the layout help before any search starts? With binary search, what is the most stall numbers you must read?
  #lines(2)
]
#Q(12)[
  Along one road the blocks were numbered as they were built. Now they stand in no order: 118, 105, 123, 101, 110. Which search can a visitor use to find Blk 110 from the road? The estate's directory board lists the blocks in order, each with its place on a map. What does the board do for the visitor?
  #lines(2)
]
#Q(13)[
  One ambitious mala stall sells its soup at spice levels 1 to 64. You can eat level 1 and you cannot eat level 64. One bowl tests one level. What is the most bowls you need to find your highest level? What must be true about the levels for this to work?
  #lines(2)
]

#sec([Jio a friend], [set your own question])
Turn one dial of the worked example and write a new question. Work out the answer first. Then jio a friend: swap books and mark each other's answers.
#jio-box()

#pagebreak(weak: true)
#land(4)
#Q(14, parts: true)[
  The seats in an exam hall are listed in order of candidate number. Absent candidates are left out.
  #v(0.8mm)
  `hall = [2804, 2811, 2850, 2907, 2996, 3001, 3015, 3120]`
  #part("a", m: 4)[Construct a function `seat_of(numbers, target)` that uses binary search. It returns the position of `target` in the list, or −1. #v(0.6mm) #code-paper(rows: 14)]
  #part("b", m: 2)[Trace your function for the target 2996 on the list above. #trace-blank(rows: 4, w: 118mm)]
  #part("c", m: 2)[The invigilator wants to know how many candidates have numbers below 3000. Outline one change to your function so that it returns this count, although 3000 is not in the list. #lines(2)]
  #part("d", m: 2)[Tomorrow's list has 240 numbers and arrives unsorted. One late candidate must be found, once. Evaluate whether the list should be sorted first. #lines(3)]
]

#pagebreak(weak: true)
#sec([Knock next door], [other points of view], note: [The same search looks different from each flat. Knock on at least two doors.])
#K(1)[
  Each read throws away at least half of the doors that are left. From 16 doors the search goes 16, 8, 4, 2, 1, and that last door must still be read: 5 reads.
][A corridor of 1,000,000 doors can be halved #blank(w: 12mm) times, so the most reads is #blank(w: 12mm).]
#K(3, gap: none)[
  A tester does not check that code works. A tester hunts for the input that makes it fail. Sabo your own `seat_of`: write five tests, each for a different reason.
][#block(width: 100%, above: 0.6em, below: 0.2em, table(columns: (1fr, 16mm, 18mm, 1fr), rows: (auto,) + (6mm,) * 5, align: center + horizon,
  ..thead([list], [target], [expected], [why this test])))]
#K(5)[
  The estate office keeps its repair requests in a log, in order of flat number. A clerk reads one line a second, and the boss promises every caller an answer within 20 seconds.
][For each search, give the exact length in lines of the longest log that keeps the promise. #lines(2)]
#K(6)[
  A sorted list makes the search fast for the computer. People still read a list from the top and stop early. In a class register sorted by name, the same pupils are always called first.
][Suggest a way to keep the fast search and still give everyone a turn at the top. #lines(2)]
#K(7, after: {
  v(-1mm)
  text(size: 7pt, fill: soft-ink)[Source: Joshua Bloch, Google Research blog, 2 June 2006.]
})[
  The first binary search was published in 1946. The first that was right for every size of list came in 1962. In 2006 the bug of question 8 was found in Java's own library. It had been there for about nine years.
][Why did nobody meet the bug for nine years? #lines(1)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([Binary search is always the faster choice.], [Binary search needs numbers with no gaps.], [When the target is missing, binary search returns the nearest item.])

#pagebreak(weak: true)
#sec([Letterbox], [mail from other flats], note: [The same idea turns up all over the estate.])
#M("B2.4.1")[Linear search is O(n) and binary search is O(log n). Use your table from question 5 to say what each of these means when n doubles.][#lines(2)]
#M("B2.4.3")[Binary search needs a sorted log, and sorting has a price. Bubble sort can need 1,000 × 999 ÷ 2 comparisons for 1,000 requests. How many is that? At one comparison a second, how many hours would the clerk of door \#05 need?][#lines(2)]
#M("A3")[A database can keep an index for a column: a sorted list of the values, each with the place of its row. Why does an index make a search on that column fast?][#lines(1)]
#M("B4")[
  A binary search tree keeps the halving in its shape: smaller values to the left, bigger to the right. You will build one in Blk 6, on Level 3.
]

#sec([Double confirm], [check before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm,
  {
    set list(marker: tick-box, body-indent: 6pt, spacing: 0.75em)
    [- I marked the stairs with the answers on the site, code #text(font: "Fira Mono", size: 8.6pt, weight: 700, F.code).
     - I ran my `seat_of` on the five tests from door \#03.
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
    [- *Construct* means code that would run. Check the loop condition and both returns before you move on.
     - In a *trace*, give every read its own row. Write `low`, `high` and `mid` even when they have not changed.
     - If the question says the list is unsorted, do not use binary search, however short the list is.]
  },
  {
    v(9mm)
    notice([Lift joke], turn: 0.8deg, fill: c.tint)[
      Why did the linear search get home late?
      #v(3pt)
      #rotate(180deg, block(width: 100%, text(size: 8.2pt, fill: soft-ink)[It stopped at every floor.]))
    ]
  })

#v(1fr)
#next-door[How does a list get into order in the first place? Before you go, take five things from your pencil case and put them in order of length. Count how many times you compare two of them.]
]

#let key = keyplan(
  doors-note: [The other five open in \#04-01, \#04-03, \#04-04 and \#04-05, so this level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, Like this, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 12 minutes.
    ]
    kp([Play it out], [before question 2])[Sixteen pupils stand in a row, in order, each holding a door number face down. A visitor may turn over one card at a time. Count the cards turned for flat 116: first walking from the left, then halving. Now jumble the row and halve again.]
    kp([Two speeds], [same flat])[*More time:* stay on Landing 1 with eight doors. The site draws a fresh corridor each time. \ *Flying:* the kiasu round, then change the code so that binary search returns the first 103 of question 7.]
  })
