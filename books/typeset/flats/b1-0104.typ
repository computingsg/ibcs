// Blk B1 #01-04: tracing flowcharts. Its plan is blueprint/maps/b1-0104.json. The flat has no code.
// Every chart on its pages is data in code/make_b1_0104_data.py. code/flowchart_model.py walks that data for every
// trace, and ../flowchart.typ draws the same data, so a picture and its trace cannot disagree.
#import "../flat.typ": *
#import "../flowchart.typ": flowchart
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B1.1.4", compact: true)
#let D = json("../gen/b1-0104.json")
#let c = F.colour
#let C = D.charts
#let W1 = D.worked_one
#let W2 = D.worked_two

#let k(s) = box(raw(s))
#let fc(chart, ..more) = flowchart(chart, tint: c.tint, deep: c.deep, ..more)
#let ha(x) = hand(size: 9.6pt, str(x))
#let pile(list) = list.map(str).join(", ")
#let word(n) = ("No", "One", "Two", "Three", "Four", "Five", "Six").at(n)
#let tag(t) = cond(t, weight: 700, size: 7.4pt, fill: c.deep, track: 0.07em)
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// an empty trace table: its heads in the code font, and rows to fill
#let trace(heads, n, widths: none, row-h: 5.8mm) = ruled(if widths == none { (1fr,) * heads.len() } else { widths }, heads.map(x => if x == "OUTPUT" { [OUTPUT] } else { text(font: "Fira Mono", size: 7.6pt, weight: 500, tracking: 0pt, x) }), ([],) * (heads.len() * n), row-h: row-h, first: center)

// a Your turn box with a table to fill beside its words (the look of tint-note in ../flat.typ)
#let turn-beside(words, beside) = block(width: 100%, above: 0.9em, below: 0.7em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), breakable: false, {
  set text(size: 9.2pt)
  set par(leading: 0.5em)
  grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, left + top),
    [#cond(upper("Your turn"), weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(5pt) #words], beside)
})

// the six symbols, with their names
#let symbol(pic, name, does) = grid(columns: (15mm, 1fr), column-gutter: 2.2mm, align: (center + horizon, left + horizon),
  pic, [#set text(size: 8.9pt); #set par(leading: 0.46em); *#name* \ #does])
#let legend = {
  let s = 0.62pt + ink
  let w(t, fill: ink, weight: 400) = mono(size: 6.6pt, fill: fill, weight: weight, t)
  grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm, row-gutter: 2mm,
    symbol(box(width: 13mm, height: 4.4mm, radius: 2.2mm, fill: ink, align(center + horizon, w("START", fill: white, weight: 500))), [Terminator], [where a chart starts, and where it ends]),
    symbol(box(width: 13mm, height: 4.6mm, stroke: s, fill: white, align(center + horizon, w("n ← 0"))), [Process], [do what the box says]),
    symbol(box(width: 15mm, height: 6.6mm, {
      place(top + left, polygon(fill: c.tint, stroke: s, (7.5mm, 0mm), (15mm, 3.3mm), (7.5mm, 6.6mm), (0mm, 3.3mm)))
      align(center + horizon, w("n < 3 ?"))
    }), [Decision], [ask, then leave by yes or no]),
    symbol(box(width: 15mm, height: 4.6mm, {
      place(top + left, polygon(fill: white, stroke: s, (1.7mm, 0mm), (15mm, 0mm), (13.3mm, 4.6mm), (0mm, 4.6mm)))
      align(center + horizon, w("INPUT n"))
    }), [Input or output], [take a value in, or write one out]),
    symbol(box(width: 13mm, height: 2mm, {
      place(left + horizon, line(length: 11.4mm, stroke: s))
      place(right + horizon, polygon(fill: ink, (0mm, 0mm), (2mm, 0.85mm), (0mm, 1.7mm)))
    }), [Flowline], [the way to the next box]),
    symbol(box(width: 5mm, height: 5mm, radius: 50%, stroke: s, align(center + horizon, w("A", weight: 700))), [Connector], [go on at the circle with the same letter]))
}

#let pages = flat-pages[
#opener(
  before: (("B1.1.2", [steps that need no asking]),),
  story: [The site finds its first flowchart in an old tuck shop, in lesson B1.1.4.],
  side: {
    v(3.5mm)
    notice([In every letterbox of Blk B1], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      *A new coat of paint* \ One form for each household. Tick one box. \
      #D.schemes.pairs().map(((l, n)) => [#tick-box #h(2pt) #l #h(2pt) #n]).join(linebreak()) \
      Unit \# #box(width: 7mm, stroke: (bottom: 0.6pt + ink)) -- #box(width: 7mm, stroke: (bottom: 0.6pt + ink))
    ]
  },
  agak: [Blk B1 is due for a new coat of paint. Seven years ago nobody asked the residents, and the block came out purple. This time every household gets a form with four colour schemes, and the forms are counted at the void deck on Sunday. The rule for the count is drawn as a flowchart, so that every counter treats every form in the same way.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 6.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) A box asks “a form is left?” before every form. How many times is it asked for #D.households forms?], blank(w: 13mm),
        [(b) #D.needed of the #D.households households say yes. Is that “at least 75%”?], blank(w: 13mm),
        [(c) A chart has a START and an END. Can it still go round for ever?], blank(w: 13mm))
    })])

#sec([Like this], [one form, then the whole pile], note: [To trace is to be the machine, one box at a time.])
#grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  fc(C.one),
  [
    *One form.* Every form that reaches the table walks this chart from START to END. “The list” is the list of units that have voted. It is empty when the counting starts.

    *To trace,* put a finger on START and follow the arrows. Do what each box says. At a diamond, answer the question and leave by the arrow that carries your answer. This chart has no loop, so its trace is a *path*: the numbers of the boxes, in order.
    #block(above: 0.8em, below: 0.7em, {
      set text(size: 9.2pt)
      ruled((10mm, 14.5mm, 10.5mm, 1fr, 19mm), ([form], [unit], [ticks], [path], [OUTPUT]), W1.enumerate().map(((i, w)) => ([#(i + 1)], k(w.unit), [#w.ticks], ha(w.path.join(" ")), ha(w.out))).flatten(), lefts: (3,), first: center)
    })
    Blk B1 has #D.floors floors, so box 3 says no to form 2. Form 3 has the unit of form 1, and box 6 wrote that unit on the list. A box can change what the next trace finds.
  ])
#tint-note([Your turn])[Form 4: the uncle at \#09-01 ticks all four schemes. Form 5: his flat tries again, with one tick. \ Path of form 4: #blank(w: 36mm) #h(2mm) OUTPUT: #blank(w: 21mm) #h(5mm) OUTPUT of form 5: #blank(w: 21mm) \ Which box did form 4 never reach, so that form 5 can pass? #h(1mm) Box #blank(w: 10mm)]

#page-end()
#grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  fc(C.count),
  [
    *The whole pile.* This chart counts the forms, and the votes for scheme A, #D.schemes.A. The arrows that leave boxes 7 and 8 lead back up to box 4. Boxes 4 to 8 are a *loop*: the flow goes round once for every form.

    A path through a loop gets long. Keep a *trace table* in its place: a column for each variable and one for the output. Write a row for the values set before the loop, and then a row at the end of every pass. The pile here is #pile(W2.pile).
    #block(above: 0.7em, below: 0.7em, width: 62mm, {
      set text(size: 9.2pt)
      ruled((1fr, 1fr, 1fr, 17mm), W2.heads.map(x => if x == "OUTPUT" { [OUTPUT] } else { text(font: "Fira Mono", size: 7.6pt, weight: 500, tracking: 0pt, x) }), W2.rows.map(r => r.map(ha)).flatten(), row-h: 5.2mm, first: center)
    })
  ])
Every row holds every value, also a value that the pass left alone. An output goes in the row where it happens: here it comes after the last pass, so it joins the last row. When no form is left, box 4 says no for the first time: it was asked #W2.asked times for #W2.pile.len() forms.
#turn-beside(
  [Now the pile is #pile(D.turn_two.pile). Trace it in the table. \ OUTPUT: #blank(w: 16mm) #h(5mm) Box 4 was asked #blank(w: 9mm) times. \ Box 8 ran #blank(w: 9mm) time(s).],
  box(width: 62mm, trace(D.worked_two.heads, D.turn_two.pile.len() + 1, widths: (1fr, 1fr, 1fr, 17mm), row-h: 4.9mm)))

#sec([Die die must know], [six symbols and three facts])
#legend
#v(1.2mm)
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Use the values of now.], [At a diamond, answer with the values of that moment. Leave by the arrow that carries your answer, wherever it points.]),
    (2, [An arrow back makes a loop.], [The same boxes run again, until a diamond sends the flow out. A diamond that asks first is asked once more than its loop runs.]),
    (3, [The table is the memory.], [One row for the start and one for every pass, with every value in every row. Keep no value in your head.]),
  ).map(((n, a, b)) => block(width: 100%, height: 24mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The five forms of the worked example are counted again, in another order: #pile(D.q1.pile).
  #part("a", m: 1)[Before you trace: will the output be the same? Give your reason. #ln(1)]
  #part("b", m: 1)[Trace it. Write the #k("votes") column from top to bottom: #h(1mm) #range(D.q1.rows).map(i => blank(w: 7.5mm)).join(h(1.5mm))]
  #part("c", m: 1)[One variable has the same values in both tables, row for row. Which variable? #blank(w: 22mm)]
]

#page-end()
#Q(2, parts: true)[
  HDB upgrades the flats of a block only if at least 75% of its eligible households vote yes. Suppose all #D.households households of Blk B1 are eligible: #D.needed must vote yes. #k("support") is the number that did. Two residents draw the rule as charts X and Y. Chart Z is chart X with #k(">") in place of #k("≥").
  #grid(columns: (auto, auto, 1fr), column-gutter: 3mm, align: (left + top, left + top, left + top),
    [#tag[CHART X] \ #fc(C.x, numbers: false)], [#tag[CHART Y] \ #fc(C.y, numbers: false)],
    {
      part("a", m: 2)[Write P for pass or F for fail.]
      set text(size: 9.2pt)
      ruled((1fr, 1fr, 1fr, 1fr), ([], ..D.q2.tries.map(t => [#t])), ("X", "Y", "Z").map(n => ([*#n*], [], [], [])).flatten(), row-h: 6.2mm, first: center)
    })
  #part("b", m: 1)[Which chart breaks the rule, and for which number? #h(2mm) Chart #blank(w: 9mm) #h(1mm) for #k("support") = #blank(w: 11mm)]
  #part("c", m: 1)[In chart X the arrow that goes down leads to “pass”. In chart Y it leads to “fail”. What must you read before you follow an arrow out of a diamond? #blank(w: 52mm)]
]
#Q(3, parts: true)[
  #grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    [#tag[CHART P] \ #fc(C.stamp)],
    [
      A stamp prints a running number on each form. The counters try it out with chart P. Chart R is the same chart with boxes 4 and 5 in each other's place.
      #part("a", m: 1)[Write the outputs of chart P, in order. #h(1mm) #range(3).map(i => blank(w: 9mm)).join(h(1.6mm))]
      #part("b", m: 1)[Write the outputs of chart R, in order. #h(1mm) #range(3).map(i => blank(w: 9mm)).join(h(1.6mm))]
      #part("c", m: 1)[Both charts end with the same value of #k("n"). Which chart never writes this value, and why? #ln(1)]
    ])
]
#Q(4, parts: true)[
  Chart Q is chart P with box 4 taken out. The yes arrow of box 3 leads straight to box 5.
  #part("a", m: 1)[Write the first #D.q4.first outputs of chart Q. #h(1mm) #range(D.q4.first).map(i => blank(w: 9mm)).join(h(1.6mm))]
  #part("b", m: 1)[When does the flow of chart Q reach END? Explain. #ln(1)]
]
#Q(5, parts: true)[
  A household that has not voted gets a reminder slip. #k("left") is the number of households that have not voted yet. Chart S asks before it writes a slip. Chart T asks after.
  #grid(columns: (auto, auto, 1fr), column-gutter: 3mm, align: (left + top, left + top, left + top),
    [#tag[CHART S] \ #fc(C.s)], [#tag[CHART T] \ #fc(C.t)],
    {
      part("a", m: 2)[How many slips?]
      set text(size: 9.2pt)
      ruled((1fr, 1fr, 1fr), ([#text(font: "Fira Mono", size: 7.6pt, weight: 500, tracking: 0pt, "left")], [from S], [from T]), D.q5.tries.map(t => ([#t], [], [])).flatten(), row-h: 6.2mm, first: center)
      part("b", m: 1)[The secretary wants chart T for every block. Can or not? Why? #ln(2)]
    })
]

#page-end()
#land(2)
#Q(6, parts: true)[
  #grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    fc(C.count),
    [
      The chart of the count again, for questions 6 to 9.
      #part("a", m: 3)[The pile is #pile(D.q6.pile). Complete the trace table.]
      #block(above: 0.5em, below: 0.6em, width: 62mm, trace(D.worked_two.heads, D.q6.rows, widths: (1fr, 1fr, 1fr, 17mm), row-h: 6mm))
    ])
  #part("b", m: 1)[The pile is empty: no form at all. #h(2mm) OUTPUT: #blank(w: 14mm) #h(2mm) Box 4 is asked #blank(w: 9mm) time(s).]
  #part("c", m: 1)[Every household votes: #D.households forms. #h(2mm) Box 4 is asked #blank(w: 10mm) times. #h(2mm) Box 6 runs #blank(w: 10mm) times.]
]
#Q(7, parts: true)[
  Nobody kept these piles. Work back from the output of the chart.
  #part("a", m: 1)[#word(D.q7.forms) forms gave #k(D.q7.out). The first was a vote for #D.q7.first. Write the pile. #h(1mm) #range(D.q7.forms).map(i => blank(w: 8mm)).join(h(1.6mm))]
  #part("b", m: 1)[Someone reports the output #k(D.q7.cannot). Explain from the chart why no pile gives it. #ln(1)]
  #part("c", m: 1)[Two forms gave #k(D.q7.pair). Each form says A, B, C or D. How many piles could it have been? #blank(w: 10mm)]
]
#Q(8, parts: true)[
  A copy of the chart goes on the notice board. Every box is right, but the arrow that goes back up joins the flow at the wrong place. With the pile #pile(D.q8.pile) the copy gives #k("OUTPUT " + D.q8.says).
  #part("a", m: 1)[Above which box does the arrow join the flow in the copy? #h(1mm) Box #blank(w: 9mm)]
  #part("b", m: 1)[The counters tried the copy with the pile #pile(D.q8.hides) and saw nothing wrong. Why did this pile hide the fault? #ln(1)]
]
#Q(9, parts: true)[
  The committee wants more from the count: does scheme A have more than half of the forms? A new diamond goes in after the loop. Its yes arrow leads to the output “more than half”, and its no arrow to “not more than half”.
  #part("a", m: 1)[Write the question in the new diamond. #h(1mm) #blank(w: 54mm)]
  #part("b", m: 1)[Try your question with #k("votes") = #D.q9.votes and #k("forms") = #D.q9.forms. #h(1mm) OUTPUT: #blank(w: 42mm)]
]

#page-end()
#land(3)
#Q(10, parts: true)[
  #grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    fc(C.best),
    [
      This chart takes the counts of schemes A to D in turn and names a winner. Scheme A is number 1.
      #part("a", m: 3)[The counts are #pile(D.q10.counts). Complete the trace table.]
      #block(above: 0.5em, below: 0.6em, width: 74mm, trace(D.q10.heads, D.q10.rows, widths: (10mm, 1fr, 1fr, 1fr, 17mm), row-h: 5.2mm))
      #part("b", m: 1)[Two schemes have the same count. Which box decides between them? #h(1mm) Box #blank(w: 9mm)]
      #part("c", m: 1)[Change one sign in that box so that the other scheme is named: #blank(w: 30mm)]
    ])
]
#Q(11, parts: true)[
  #grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    fc(C.chairs),
    [
      Musical chairs at the void deck. In every round the music stops, one player finds no chair, and that player is out. The game ends when one player is left.
      #part("a", m: 1)[Trace the chart for #D.q11.trace players. #h(1mm) OUTPUT: #blank(w: 10mm)]
      #part("b", m: 2)[Without a trace: the output for #D.q11.predict players is #blank(w: 10mm). In words, what does the chart work out? #ln(1)]
      #part("c", m: 1)[Someone types #D.q11.never for #k("players"). What happens? #ln(1) Mend it with one new sign in box 4: #blank(w: 26mm)]
    ])
]
#Q(12, parts: true)[
  “What's the time, Mr Wolf?” The wolf stands #D.q12.far steps away and calls an hour. The players take that many steps. On “dinner time”, a call of 0, they run. A player who gets to the wolf first tags it.
  #grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    fc(C.wolf),
    {
      part("a", m: 2)[Complete the table for two games.]
      block(above: 0.5em, below: 0.6em, { set text(size: 9.2pt); ruled((17mm, 16mm, 1fr, 17mm), ([calls], [OUTPUT], [#text(font: "Fira Mono", size: 7.6pt, weight: 500, tracking: 0pt, "steps") at the end], [calls read]), D.q12.calls.map(x => ([#pile(x)], [], [], [])).flatten(), row-h: 6.2mm, first: center) })
      part("b", m: 1)[After the calls #pile(D.q12.before), the next call ends the game with “tag”. What is the smallest hour that it can be? #blank(w: 9mm)]
      part("c", m: 1)[After the calls #pile(D.q12.close), the wolf wants the players as near as can be, with the game still on. Which hour does it call? #blank(w: 9mm)]
    })
]

#page-end()
#Q(13, parts: true)[
  Ice and water. The catcher's touch turns a player to ice, and the player must stand still. A friend's touch turns the player to water again. The chart follows one player, and the list says the same in words.
  #grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    fc(C.ice),
    [
      #part("a", m: 2)[Write steps 3 and 4 of the list.]
      #block(width: 100%, above: 0.5em, below: 0.7em, stroke: 0.7pt + rule-grey, radius: 3pt, inset: (x: 6pt, top: 5pt, bottom: 3pt), {
        set text(size: 9.3pt)
        set par(leading: 0.5em)
        grid(columns: (4.4mm, 1fr), row-gutter: 1.6mm, align: (left + top, left + top),
          ..range(1, 6).map(i => (mono(str(i), size: 8.8pt, weight: 700, fill: c.deep), if str(i) in D.q13.steps { D.q13.steps.at(str(i)) } else { block(above: 0pt, below: 0pt, lines(2, gap: 6.2mm)) })).flatten())
      })
      #part("b", m: 1)[The chart has no arrow that goes back up. Which shapes do that job? #ln(1)]
    ])
]
#land(4)
#Q(14, parts: true)[
  From 4 January 2027 a game of badminton is played to 15 points. A side must lead by two points to win, but at 20 all the next point wins. The flowchart scores one game between side A and side B. #k("a") and #k("b") are the points so far, and #k("rally") is the side that wins the next rally.
  #grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    fc(C.game, numbers: false),
    [
      #part("a", m: 4)[The score is #D.q14.score.at(0) to #D.q14.score.at(1), so #k("a") is #D.q14.score.at(0) and #k("b") is #D.q14.score.at(1). The next rallies go to #pile(D.q14.rallies). Construct a trace table. You may not need every row.]
      #block(above: 0.5em, below: 0.6em, width: 60mm, trace(D.q14.heads, D.q14.rows + 1, widths: (1fr, 1fr, 1fr, 17mm), row-h: 5mm))
      #part("b", m: 1)[State how many times the last diamond is asked in this trace. #blank(w: 9mm)]
      #part("c", m: 2)[At #D.q14.level.at(0) all, side A wins the rally. Explain how the flowchart ends the game with a lead of one point. #ln(2)]
    ])
  #part("d", m: 2)[Until 2026 a game was played to 21 points, and at 29 all the next point won. Outline the changes that turn the flowchart back to this rule. #ln(2)]
]

#page-end()
#sec([Jio a friend], [set your own question])
Pick a chart of this flat. Change one box or one arrow in secret. Give a friend an input and the two outputs, before and after. The friend must find what you changed.
#jio-box(q-lines: 2, a-lines: 2)

#sec([Knock next door], [other points of view], note: [The same charts look different from each flat. Knock on at least two doors.])
#K(3)[The chart for one form is on the first page of this flat. A tester wants a set of forms that sends the flow along every arrow at least once. What is the smallest number of forms that can do it? #blank(w: 9mm) \ Two of these forms come from the same flat. Which of the two must be handed in first, and why?][#ln(1)]
#K(7)[In 1921 Frank and Lillian Gilbreth showed engineers a “process chart” of the steps of a job. In 1947 Herman Goldstine and John von Neumann drew “flow diagrams” to plan programs. Suppose a program waits a day for the only computer. Why is an hour of tracing by hand well spent? #ln(1) A run costs nothing today. Give one reason to trace by hand all the same.][#ln(1)]
#K(8)[A recorded voice answers the estate's hotline: “For English, press 1. For Mandarin, press 2. For Malay, press 3. For Tamil, press 4.” Any other key plays the menu again. How many diamonds does a flowchart of the menu need, if each has a yes and a no? #blank(w: 9mm) \ Where is the loop, and what lets a caller out of it?][#ln(1)]
#K(9)[A chart starts with a whole number #k("n") and has this loop: #k("n ≠ 10 ?") and, for yes, #k("n ← n + 3"). Circle each start for which the loop ends: #h(2mm) #range(1, 11).map(i => [#i]).join(h(3.6mm)) \ The count of question 6 ended for every pile that you traced, and a trace shows this for one pile at a time. Why must the count end for every pile, however big?][#ln(1)]
#K(10)[A table at the coffee shop wobbles. An uncle folds a flyer in half, again and again, and puts it under the short leg. #k("n") is the number of layers.][#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  fc(C.fold, numbers: false),
  [#tag[MARK SCHEME FOR THE TRACE TABLE] #h(1.5mm) #text(size: 9.2pt)[1 mark for the row before the loop, 1 mark if every pass has its row, 1 mark for the output.] \ A candidate wrote this table:
  #block(above: 0.5em, below: 0.6em, width: 80mm, { set text(size: 9.2pt); ruled((15mm,) + (1fr,) * D.door10.candidate.len(), ([#text(font: "Fira Mono", size: 7.6pt, weight: 500, tracking: 0pt, "n")], ..D.door10.candidate.map(ha)), ([OUTPUT], ..D.door10.candidate.slice(1).map(x => []), ha(D.door10.candidate.last())), row-h: 5.2mm, first: center) })
  Mark it: #blank(w: 9mm) out of 3. #h(3mm) What is missing? #blank(w: 1fr)])]

#page-end()
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([The yes arrow of a diamond always points down.], [In a trace table, a value that did not change is left out of the row.], [A chart that has an END always reaches it.], [The diamond of a loop is asked once for each pass, and no more.], [A chart that is right for one input is right for every input.], line-gap: 6.6mm, gap: 0.7em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Rule the table before you trace: a column for each variable and one for the output.],
      [Find the loop first. Look for the arrow that goes back up, and for the diamond that lets the flow out.],
      [After the last pass, ask the diamond once more. The last row is the easy one to forget.],
      [Write an output as its box gives it: the values in order, and words as words.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      On the notice board: “Result of the poll. #D.schemes.A #D.q10.counts.at(0), #D.schemes.B #D.q10.counts.at(1), #D.schemes.C #D.q10.counts.at(2), #D.schemes.D #D.q10.counts.at(3). A tie: the block votes again next Sunday. The #D.q10.counts.at(3) households of #D.schemes.D are thanked for their loyalty.”
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.1.4")[A program runs to its end and gives a wrong answer, with no message. Which kind of error is that? #blank(w: 24mm) \ How does a trace table find the line at fault? #ln(1)]
    v(0.6mm)
    M("B2.3.3")[Chart T of question 5 asks its question at the bottom. Which loop of Java does the same: #k("while") or #k("do … while")? #blank(w: 26mm)]
    v(0.6mm)
    M("A1.1.5")[When you trace, a finger keeps your place on the chart. Which register keeps the processor's place in a program? #blank(w: 36mm)]
    v(0.6mm)
    M("A1.2.3")[The chart for one form counts a form only if box 3 says yes, box 4 says no and box 5 says yes. Write this as one condition, with AND and NOT. #ln(1)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.door, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
  })

#v(1fr)
#next-door-line[Bring your trace tables. The party mixes all four flats.]
]

#let key = keyplan(
  doors-note: [Door \#10 opens here for the first time on this floor. With it, the floor has shown all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: Agak-agak, the two worked examples and Landing 1.
      + Homework: Landings 2 and 3, marked on the site.
      + Lesson 2: a game of Landing 3 played out, Landing 4 against the clock, then two doors.
    ]
    kp([Play it out], [before the table])[The class is the chart of the count. One learner stands for each box and holds its words on a card. A token goes from hand to hand, and two more learners keep #k("forms") and #k("votes") on the board. Try six forms, then none.]
    kp([Two speeds], [same flat])[*More time:* trace with a coin on the chart, and write a row each time the coin comes back to box 4. \ *Flying:* draw the chart of the count for all four schemes at once, and trace it with the pile of question 6.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
