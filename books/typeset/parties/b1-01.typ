// Blk B1, floor 01: the block party, the mixed review of the floor (syllabus B1.1.1 to B1.1.4). The party has no code.
// The chart, the evenings, the log and the parts come from ../gen/b1-01-party.json, which
// ../../code/make_b1_01_party_data.py writes. ../../code/flowchart_model.py walks the chart and ../flowchart.typ
// draws the same data, so the picture and a trace cannot disagree. Answers are not kept here.
// No question says which flat it comes from: the door numbers of this floor stand only beside the windows.
#import "../flat.typ": *
#import "../flowchart.typ": flowchart
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("B1.1")
#let D = json("../gen/b1-01-party.json")
#let c = P.colour
#let k(s) = box(raw(s))
#let pile(list) = list.join(", ")
#let soft(body) = text(size: 8.6pt, fill: soft-ink, body)
#let boxes = P.questions.fold(0, (n, x) => n + x.boxes.sl)
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let tag(t) = cond(t, weight: 700, size: 7.4pt, fill: c.deep, track: 0.07em)
#let code-head(x) = text(font: "Fira Mono", size: 7.6pt, weight: 500, tracking: 0pt, x)
// a table with a ruled head, and an empty trace table (the look of the tables in flat #01-04)
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let trace(heads, n, widths: none, row-h: 5.8mm) = ruled(if widths == none { (1fr,) * heads.len() } else { widths }, heads.map(x => if x == "OUTPUT" { [OUTPUT] } else if x == "" { [] } else { code-head(x) }), ([],) * (heads.len() * n), row-h: row-h, first: center)

// ---------- four lines of the problem specification of the evening, each with a letter ----------
#let letter(l) = box(width: 4.3mm, height: 4.3mm, radius: 1mm, fill: c.deep, baseline: 20%, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7.6pt, fill: white, l)))
#let card-lines = (
  [A look is *rain* if a sheet of paper held out for #D.paper_seconds seconds catches a drop. If not, the look is *dry*.],
  [At most #D.deck chairs fit at the void deck.],
  [Nobody who booked a chair is turned away.],
  [Nobody sits in the rain.],
)
#let card-box = block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, breakable: false, {
  block(width: 100%, fill: ink, inset: (x: 6pt, y: 3.2pt), below: 0pt, cond([THE CARD#sep;FOUR LINES OF THE PROBLEM SPECIFICATION], weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  block(width: 100%, inset: (x: 6pt, top: 4.5pt, bottom: 5pt), above: 0pt, {
    set text(size: 9.3pt)
    set par(leading: 0.5em)
    grid(columns: (5.8mm, 1fr), row-gutter: 2mm, align: (left + top, left + top),
      ..card-lines.enumerate().map(((i, l)) => (letter("ABCD".at(i)), l)).flatten())
  })
})
// a line to write on, to stand after a label
#let rule-line = block(width: 100%, height: 6.4mm, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))

#let pages = party-pages[
#title-block()
#grid(columns: (1fr, 54mm), column-gutter: 7mm, align: (left + top, left + horizon),
  [*On Saturday at #D.film, Blk B1 shows a film at the hard court, and each household books its chairs in the estate's app.* If it rains, the film moves to the void deck. If too many chairs are booked for the void deck, the film is put off to another Saturday. From #D.looks_at.first() a committee member looks at the sky every half hour, #in-words.at(D.looks_at.len()) looks in all, and at #D.looks_at.last() a flowchart decides. The questions mix the flats of this floor, in no order, and none says which flat it is from.],
  notice([From the minutes], turn: -1deg)[Last time the committee argued for #D.argued minutes about whether a drizzle is rain. This time it is in writing.])
#v(-0.6mm)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    tag[THE WET-WEATHER PLAN]
    v(-1.6mm)
    flowchart(D.chart, tint: c.tint, deep: c.deep)
  },
  [
    #card-box
    #Q(1)[
      #D.q1.booked chairs are booked. The looks, from #D.looks_at.first() to #D.looks_at.last(): #pile(D.q1.looks).
      #part("a", m: 3)[Trace the flowchart: one row for the start, then one row for every pass.]
      #block(above: 0.5em, below: 0.6em, width: 100%, trace(D.names + ("OUTPUT",), D.q1.looks.len() + 1, widths: (1fr, 1fr, 1fr, 17mm), row-h: 5mm))
      #part("b", m: 1)[At the end #k("dry") is #h(1mm) #count-box() \ Box #D.q2.to was asked #h(1mm) #count-box() #h(1mm) times.]
    ]
  ])

#Q(2)[
  The gecko made a copy of the flowchart and lost box #D.q2.lost. In the copy, the arrow marked “no” that leaves box #D.q2.at("from") leads straight back to the line above box #D.q2.to. \ On one Saturday #D.q2.booked chairs are booked, and the looks are #pile(D.q2.looks).
  #part("a", m: 2)[The flowchart ends with #k("dry") = #blank(w: 10mm) and OUTPUT #blank(w: 24mm). The copy ends with #box[#k("dry") = #h(1mm) #count-box()] #h(1mm) and OUTPUT #blank(w: 24mm), which breaks line #blank(w: 9mm) of the card.]
  #part("b", m: 1)[The copy had passed two tests with #D.q2.booked chairs. #D.q2.tests.enumerate().map(((i, x)) => [Test #(i + 1): #pile(x).]).join([ ]) Explain why these two tests did not show the fault. #lines(2, gap: 6.4mm)]
  #part("c", m: 1)[State what #k("dry") counts.
    #block(above: 0.3em, below: 0.2em, width: 100%, grid(columns: (auto, 1fr), column-gutter: 2mm, row-gutter: 0mm, align: (left + bottom, left + bottom),
      [In the flowchart:], rule-line, [In the copy:], rule-line))]
]

#page-end()
#Q(3)[
  A committee member says: “We never need the wet-weather plan. The log has #D.q3.kept movie nights from the last #in-words.at(D.q3.years) years, and every one was dry at #D.q3.last_look.” The committee planned #D.q3.planned movie nights in those years. A night is written in the log only when the film was shown at the court.
  #part("a", m: 2)[Planned nights not in the log: #h(1mm) #count-box() #h(3mm) Explain why every night in the log was dry at #D.q3.last_look. #lines(2, gap: 6.4mm)]
  #part("b", m: 1)[Two members see the same drizzle. Only one calls it rain. Line #blank(w: 9mm) of the card settles it. \ Which of the six parts of a problem specification is that line? #blank(w: 46mm)]
]

#Q(4)[
  #grid(columns: (86mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    { set text(size: 9.2pt); ruled((9mm, 1fr, 13mm, 15mm), ([part], [the job], [minutes], [waits for]), D.q4.parts.map(p => ([*#p.part*], [#p.job], [#p.minutes], if p.after.len() == 0 [none] else [#p.after.join(", ")])).flatten(), row-h: 5.2mm, first: center, lefts: (1,)) },
    [At #D.q4.start helpers start to set up the court. With enough hands, a part starts as soon as every part that it waits for is done. Another line of the card: the court is ready by #D.q4.by. \
      Guess first: ready in time? #h(1mm) #box[#tick-box yes] #h(1.5mm) #box[#tick-box no]])
  #part("a", m: 1)[One person alone needs #h(1mm) #count-box() #h(1mm) minutes. With enough hands it takes #h(1mm) #count-box() #h(1mm) minutes.]
  #part("b", m: 1)[A helper can halve the minutes of one part. A member says: “Halve #D.q4.member. It is the longest part.” \ With #D.q4.member halved the court is ready after #blank(w: 11mm) minutes.]
  #part("c", m: 2)[For the earliest finish the part to halve is #blank(w: 9mm). The court is then ready after #blank(w: 11mm) minutes, so that line of the card is #h(1mm) #box[#tick-box kept] #h(1.5mm) #box[#tick-box broken]. Explain why halving #D.q4.member saved no time. #lines(1, gap: 6.4mm)]
]

#Q(5)[
  #part("a", m: 2)[Explain how abstraction is used in the flowchart. #lines(2, gap: 6.4mm)]
  #v(1mm)
  #grid(columns: (76mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    ruled((1fr, 1fr, 1fr, 1fr), ([#v(3.4mm)], [], [], []), ([],) * (4 * (D.q5.looks.len() + 1)), row-h: 5mm),
    part("b", m: 3)[On another Saturday #D.q5.booked chairs are booked, and the looks are #pile(D.q5.looks). Construct a trace table for the flowchart, and state the output. \ At the end #k("dry") is #h(1mm) #count-box() \ OUTPUT #blank(w: 26mm)])
]

#sec([Double confirm], [check yourself], note: [Do this before you look at the answers.])
#grid(columns: (1fr, 85mm, 19mm), column-gutter: 5mm, align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. The #in-words.at(boxes) boxes make *#P.box_totals.sl*. A different total means a bug in a box. Find it before the gecko does.],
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
#next-floor[One block along, steps like these become programs.]
]

#let key = key(
  intro: [The party is the mixed review of the floor. Its questions come in no order, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of the floor, with the flat pages closed. Choosing the idea is part of each question.
      + Learners add up their boxes with a thick edge before any marking. The total checks them without showing an answer.
    ],
    kp([For real], [rain in the afternoon])[For the second half of October 2025, the Meteorological Service Singapore expected thundery showers over parts of the island in the afternoon on most days. Ask how the school or the estate decides when an outdoor event moves indoors, who decides, and at what time.],
    kp([New here], [Q2 and Q3])[In question 2 a variable keeps its name while a change to the chart gives it another meaning. Before a trace, ask learners to say in words what each variable counts. In question 3, ask what else the committee would have to write down before its log could answer the member.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Source for the fact in “For real”.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
