// Blk B2, floor 04: the block party, the mixed review of the floor (syllabus B2.4.1 to B2.4.5).
// The trails, the rows and the listings come from ../gen/b2-04-party.json, which
// ../../code/make_b2_04_party_data.py writes by running the code. Answers are not kept here.
// No question says which flat it comes from: the door numbers of this floor stand only beside the windows.
#import "../flat.typ": *
#import "../flats/b2-0403.typ": slippers
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("B2.4")
#let D = json("../gen/b2-04-party.json")
#let c = P.colour
#let n2 = [n#super[2]]
#let size = 7.6pt
#let nb(s) = box(raw(s))
#let row-of(list) = raw("[" + list.map(str).join(", ") + "]")

// ---------- question 1: one table, three jobs ----------
#let ask(body) = table.cell(fill: pale, align: left + horizon, inset: (x: 5pt, y: 3pt), { set par(leading: 0.4em); text(font: "Fira Sans", stretch: 75%, weight: 600, size: 8.8pt, body) })
#let given(body) = table.cell(align: left + horizon, text(font: "Fira Sans", stretch: 75%, size: 9.8pt, body))
#let ul(w) = box(width: w, height: 4.8mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let ans(thick: false) = table.cell(align: center + horizon, if thick { count-box(w: 15mm, h: 5.4mm) } else { ul(17mm) })
#let mk(m) = table.cell(stroke: none, inset: 0pt, align: right + bottom, move(dx: 9mm, dy: -1.2mm, box(width: 9mm, align(right, [#plan((t: "m", m: m))#marks(m)]))))
#let nomk = table.cell(stroke: none, inset: 0pt)[]

// ---------- question 2: footprints along the corridor ----------
#let dw = 7mm
#let foot(n) = box(width: 4.4mm, height: 5.3mm, {
  place(center + horizon, ellipse(width: 4.2mm, height: 5.3mm, fill: c.tint, stroke: 0.7pt + ink))
  place(center + horizon, text(font: "Fira Sans", weight: 700, size: 7.2pt, str(n)))
})
#let trail(t) = (
  align(left + horizon, box(width: 4.8mm, height: 4.8mm, fill: ink, radius: 1.2pt, align(center + horizon, text(weight: 700, size: 8pt, fill: white, t.name)))),
  box(width: D.doors.len() * dw, height: 6.2mm, {
    place(left + horizon, line(length: 100% - 0.7mm, stroke: (paint: rule-grey, thickness: 0.5pt, dash: (0.6pt, 2pt))))
    for (k, at) in t.places.enumerate() {
      place(left + horizon, dx: at * dw + (dw - 0.7mm - 4.4mm) / 2, foot(k + 1))
    }
  }),
  align(left + horizon, pad(left: 2mm, box(width: 100%, height: 5.8mm, stroke: (bottom: 0.7pt + ink)))),
)

// ---------- question 3: two rows and the new row ----------
#let new-row(n) = box(grid(columns: (7.6mm,) * n, column-gutter: 1mm, ..range(n).map(i => box(width: 7.6mm, height: 7mm, stroke: 0.7pt + ink, radius: 1pt))))
#let label(body) = cond(upper(body), weight: 700, size: 7pt, fill: c.deep, track: 0.07em)

#let pages = party-pages[
#title-block()
#block(above: 1.4em, below: 0.4em)[*Party tonight, at the end of the corridor. Slippers stay outside the door.* The questions come from all the flats of this floor, in no order, and none of them says which flat it is from. Working that out is part of the question.]

#Q(1)[
  It is a big party. Sixty-four pairs of slippers lie in a mess at the door.
  #v(0.2mm)
  #table(columns: (39mm, 1fr, 1fr, 1fr, 0pt), inset: (x: 5pt, y: 2.2pt),
    ask[At most, how many #sym.dots.h], ask[looks to find one pair, going pair by pair], ask[comparisons to put them in order of size, by selection sort], ask[looks to find one pair after that, by halving], nomk,
    given[64 pairs], ans(), ans(), ans(thick: true), mk(2),
    given[128 pairs], ans(), ans(), ans(thick: true), mk(1),
    given[it grows as #h(1fr) #text(fill: soft-ink)[n, #n2 or log n]], ans(), ans(), ans(), mk(1),
    ask[12 pairs already in order: \ comparisons made by #sym.dots.h], ask[selection sort], ask[bubble sort], ask[bubble sort that stops after a pass with no swap], nomk,
    given[12 pairs], ans(), ans(), ans(thick: true), mk(2))
]

#Q(2)[
  The corridor with the 16 doors was washed an hour ago. Four neighbours each looked for a flat. Each left a footprint at every door they read: 1 at the first door they read, 2 at the next, and so on.
  #part("a", m: 2)[Beside each trail, write _linear search_, _binary search_ or _neither_.]
  #v(-0.8mm)
  #block(breakable: false, above: 0pt, below: 0.3em, pad(left: 6mm, grid(columns: (7mm, D.doors.len() * dw, 1fr), row-gutter: 0.7mm, column-gutter: 0mm, align: (left + horizon, left + horizon, left + horizon),
    [], corridor(D.doors, labels: false, w: dw), align(left + top, pad(left: 2mm, label[the search])),
    ..D.trails.map(trail).flatten())))
  #part("b", m: 1)[Trail D starts like a search. Cross out the footprint that no search could leave. Why not? #lines(1, gap: 6.4mm)]
  #part("c", m: 1)[Trail B stops at its fourth door. How many different flat numbers fit this trail? #h(2mm) #count-box()]
]

#Q(3)[
  At another door, two rows of four pairs are each in order of size. To make one row of eight in order, the host *joins* them: look at the front pair of each row, and move the smaller one to the end of the new row. When one row is empty, move the rest across without looking.
  #block(breakable: false, above: 0.7em, below: 0.5em, grid(columns: (auto, auto, auto, 1fr), column-gutter: (6mm, 5mm, 0mm), align: (left + bottom, left + bottom, center + bottom, right + bottom),
    ..(([row 1, front at the left], 0), ([row 2], 1)).map(((name, k)) => box(width: 4 * 8.6mm, height: 15.6mm, {
      place(top + left, label(name))
      place(bottom + left, slippers(D.rows.at(k), w: 8.6mm, unit: 0.16mm))
    })),
    pad(bottom: 2.4mm, text(size: 12pt, fill: concrete, sym.arrow.r)),
    stack(spacing: 1.2mm, align(right, label[the new row]), new-row(8))))
  #part("a", m: 1)[Join the two rows. How many times does the host look? #h(2mm) #count-box()]
  #part("b", m: 2)[The same eight pairs can stand in two rows of four in other ways, each row in order. Then the number of looks can change. #h(1fr) #box[the most: #ul(11mm) #h(4mm) the fewest: #ul(11mm)]]
  #part("c", m: 1)[Selection sort makes #D.selection_eight comparisons on eight pairs in a mess. Why does joining need so few? #lines(1, gap: 6.4mm)]
]

#page-end()
#Q(4)[
  A guest comes late, with size #D.late. The function `add` puts the late pair in its place in the row.
  #v(0.5mm)
  #grid(columns: (71mm, 82mm), column-gutter: 1fr,
    listing(D.py_add, lang: "python", title: "add in Python", size: size),
    listing(D.jv_add, lang: "java", title: "add in Java", size: size))
  #v(-1.4mm)
  #text(size: 8.6pt, fill: soft-ink)[The row is the list #text(fill: ink, row-of(D.eight)). The call is #nb("add(a, " + str(D.late) + ")") in Python and #nb("add(a, 8, " + str(D.late) + ")") in Java, where the array has room for nine pairs and `n` says that eight are on it.]
  #part("a", m: 2)[Trace the call. State how many pairs move #ul(10mm) and the index where #D.late is put #ul(10mm).]
  #part("b", m: 1)[State a size that makes every pair move #ul(10mm) and a size that makes no pair move #ul(10mm).]
  #part("c", m: 2)[After the party the nine pairs go back onto an empty rack, one at a time, each with `add`. #linebreak() Calculate the most moves in all #h(1mm) #count-box() #h(1mm) and deduce the Big O for n pairs: #h(1mm) O(#ul(11mm)).]
  #part("d", m: 1)["If I find the place by binary search first, `add` is O(log n)," says the host. Evaluate this claim. #lines(1, gap: 6.4mm)]
]

#Q(5)[
  The same search can call itself. Here `a` is the row of eight again, before the late pair.
  #part("a", m: 2)[Complete the table for #nb("find(a, " + str(D.late) + ", " + str(D.first_call.at(0)) + ", " + str(D.first_call.at(1)) + ")"). You may not need every row.]
  #v(-0.4mm)
  #grid(columns: (79mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    {
      listing(D.py_find, lang: "python", title: "find in Python", size: size)
      v(-1.4mm)
      box(text(size: 8.4pt, fill: soft-ink)[Java, line 1: #text(size: 6.6pt, raw(D.jv_find_head))])
    },
    {
      {
        set text(size: 9pt)
        table(columns: (10mm, 1fr, 1fr, 1fr, 1.25fr, 1.6fr), rows: (auto,) + (6.2mm,) * 5, align: center + horizon, inset: (x: 3pt, y: 2.6pt),
          ..thead([call], [low], [high], [mid], [a\[mid\]], [it returns]),
          [1], hand(str(D.first_call.at(0))), hand(str(D.first_call.at(1))), [], [], [],
          ..range(2, 6).map(k => ([#k], [], [], [], [], [])).flatten())
      }
      v(-1.8mm)
      text(size: 8.4pt, fill: soft-ink)[In Java, line 4 has one slash.]
      v(-1.2mm)
      part("b", m: 1)[Calls in all #h(0.5mm) #count-box(w: 11mm) #h(1fr) Call 1 returns #h(0.5mm) #ul(10mm)]
    })
  #part("c", m: 1)[In the last call, `low` is the index where size #D.late belongs. Change one line so that `find` returns that index when `x` is not in the row. #h(1fr) #box[line #ul(8mm) becomes #ul(40mm)]]
  #part("d", m: 2)[Now `a` has #D.million numbers in order, and `x` is not there. How tall can the pile get? #h(1mm) #count-box() #linebreak() A search that calls itself once for every place would pile up 1,000,001 calls. Which of the two can Python and Java run? Give the reason. #lines(1, gap: 6.4mm)]
]

#sec([Double confirm], [check yourself], note: [Do this before you look at the answers.])
#grid(columns: (1fr, 85mm, 19mm), column-gutter: 5mm, align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. *SL:* six boxes make *#P.box_totals.sl*. *HL:* eight boxes make *#P.box_totals.all*. A different total means a bug in a box. Find it before the gecko does.],
  {
    windows(w: 9.6mm, h: 8.4mm, gap: 2mm)
    v(-1.2mm)
    set par(leading: 0.5em)
    text(size: 8.6pt, fill: soft-ink)[Then mark the rest on the site. It says which flat each question came from. Colour a window when the questions from that flat are right.]
  },
  {
    qr(width: 15mm)
    v(-2mm)
    set par(leading: 0.45em)
    site-page(P.code, text(size: 8pt)[door code \ #text(font: "Fira Mono", weight: 700, size: 8.4pt, P.door)])
  })
#v(1fr)
#next-floor[One floor up, the data is kept in a file.]
]

#let key = key(
  intro: [The party is the mixed review of the floor. Its questions come in no order, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of the floor, with the flat pages closed. Choosing the method is part of each question.
      + Learners add up their boxes with a thick edge before any marking. The total checks them without showing an answer.
    ],
    kp([Why mixed], [one study])[In a study of 140 pupils in eight Grade 7 mathematics classes, each pupil practised some kinds of problem mixed with other kinds, and the rest in one block. On a test two weeks later, which was not announced, the mean score was 72 per cent for the kinds practised mixed and 38 per cent for the rest. The study was in mathematics, not in computing.],
    kp([New here], [Q3 and Q4])[Question 3 is the joining step of merge sort. Question 4 builds insertion sort from one call. Neither is taught on this floor, so give the names after the party. The questions check that a learner can count the steps of a method never met before. A story for afterwards: John von Neumann wrote a program for this joining in 1945, for a computer that was not yet built.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts on the pages.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
