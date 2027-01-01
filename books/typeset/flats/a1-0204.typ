// Blk A1 #02-04: truth tables and simplifying logic. Its plan is blueprint/maps/a1-0204.json. The flat has no code.
// Every table, circuit and map comes from code/logic_model.py, and code/make_a1_0204_data.py writes what the pages
// print. What the learner fills in is left empty there. Answers are not kept here.
#import "../gates.typ": *
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.2.4", compact: true)
#let D = json("../gen/a1-0204.json")
#let c = F.colour
#let W = D.worked

#let k(s) = box(raw(s))
#let ha(x) = hand(size: 10.4pt, str(x))
// an expression: it does not break over a line
#let ex(s) = box(text(number-width: "proportional", s))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let beside(picture, parts, gap: 6mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let caption(body) = block(below: 0.5em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
// the letter of an input, on a small plate: it stands for the same thing in the picture and in the text
#let tag(a) = box(width: 4.4mm, height: 4.4mm, baseline: 22%, radius: 0.9mm, fill: c.deep, align(center + horizon, cond(a, weight: 700, size: 9pt, fill: white, track: 0em)))

// the number of a group, as the map prints it
#let circle-no(n) = box(width: 3mm, height: 3mm, baseline: 12%, radius: 50%, fill: white, stroke: 0.7pt + ink, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 6.4pt, top-edge: "cap-height", bottom-edge: "baseline", str(n))))

// ---------- drawings ----------
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))
// a player: the middle of the feet, then the two arms and the legs, each from the body to a point beside it
#let player(x, ground, shirt: white, arms: (), legs: ((-1.2mm, 0mm), (1.2mm, 0mm))) = {
  for (dx, dy) in legs { seg((x + calc.clamp(dx / 1mm, -1.2, 1.2) * 1mm, ground - 7mm), (x + dx, ground + dy)) }
  for (dx, dy) in arms { seg((x + calc.clamp(dx / 1mm, -2, 2) * 1mm, ground - 13mm), (x + dx, ground + dy), thick: 1.3pt) }
  at(x - 2.4mm, ground - 14.4mm, rect(width: 4.8mm, height: 8.2mm, radius: (top: 1.6mm, bottom: 0.4mm), fill: shirt, stroke: 0.8pt + ink))
  at(x - 1.85mm, ground - 18.6mm, circle(radius: 1.85mm, fill: white, stroke: 0.8pt + ink))
}
#let ball(x, y, faint: false) = at(x - 1.9mm, y - 1.9mm, circle(radius: 1.9mm, fill: if faint { white } else { lit }, stroke: (paint: ink, thickness: 0.8pt, dash: if faint { (1.6pt, 1.2pt) } else { none })))
#let court = box(width: 76mm, height: 34mm, {
  let g = 32mm
  seg((0mm, g), (76mm, g), thick: 0.9pt)
  // two throws: a high one to the catcher, a low one that meets a foot
  place(top + left, curve(stroke: (paint: soft-ink, thickness: 0.9pt, dash: (2.4pt, 2pt)), curve.move((14mm, 13mm)), curve.cubic((27mm, -2mm), (43mm, -3mm), (55mm, 4.4mm))))
  place(top + left, curve(stroke: (paint: soft-ink, thickness: 0.9pt, dash: (0.8pt, 2pt)), curve.move((14mm, 15mm)), curve.cubic((20mm, 15mm), (26mm, 18mm), (28.4mm, 23mm))))
  player(8mm, g, shirt: c.tint, arms: ((-4.4mm, -8mm), (5.4mm, -17mm)))
  player(37mm, g, shirt: pale, arms: ((-5mm, -15.6mm), (5mm, -15.6mm)), legs: ((1.2mm, 0mm), (-6mm, -4.4mm)))
  ball(29mm, 25.2mm, faint: true)
  // the chair, with the catcher on it
  seg((60mm, 23mm), (69mm, 23mm), thick: 1.8pt)
  seg((60.6mm, 23mm), (60.6mm, g), thick: 1.3pt)
  seg((68.6mm, 12mm), (68.6mm, g), thick: 1.3pt)
  player(64.4mm, 22.6mm, shirt: c.tint, arms: ((-6.4mm, -16.4mm), (-5mm, -12.4mm)))
  ball(56.4mm, 6mm)
  at(49.6mm, 6.8mm, tag("C"))
  at(71mm, 20.8mm, tag("S"))
  at(21.4mm, 25.4mm, tag("F"))
})
#let lamp = box(width: 42mm, height: 30mm, {
  // the door, the lamp over it, and its cable
  at(12mm, 19.4mm, rect(width: 22mm, height: 10.6mm, fill: pale, stroke: (top: 1.1pt + ink, left: 1.1pt + ink, right: 1.1pt + ink)))
  at(12mm, 19.4mm, box(width: 22mm, height: 10.6mm, align(center + horizon, cond([WAY OUT], weight: 700, size: 7.6pt, track: 0.08em))))
  for s in (-1, 1) {
    for a in (-34, 0, 34) { seg((23mm + s * 11.6mm, 3.6mm + a * 0.06mm), (23mm + s * 15.6mm, 3.6mm + a * 0.12mm), thick: 0.8pt, paint: soft-ink) }
    at(23mm + s * 7.4mm - 3mm, 0.6mm, circle(radius: 3mm, fill: lit, stroke: 0.9pt + ink))
  }
  at(13mm, 5mm, rect(width: 20mm, height: 7.6mm, radius: 1mm, fill: white, stroke: 1pt + ink))
  at(15mm, 7.2mm, rect(width: 6mm, height: 3.2mm, fill: c.tint, stroke: 0.8pt + ink)); at(21mm, 8mm, rect(width: 0.9mm, height: 1.6mm, fill: ink))
  at(27.6mm, 7.1mm, circle(radius: 1.7mm, fill: c.main, stroke: 0.8pt + ink))
  seg((0mm, 8.8mm), (13mm, 8.8mm), thick: 1.3pt)
  at(3mm, 3.4mm, tag("M")); at(16mm, 13.6mm, tag("B")); at(27.1mm, 13.6mm, tag("T"))
})

// ---------- small tables ----------
// the rows of the worked example, each 1 with the line that it gives
#let with-lines(t, lines-of, h: 5.4mm) = context {
  let drawn = logic-table(t, h: h, in-w: 6.6mm, out-w: 11.5mm, words: (P: "C AND S"))
  let size = measure(drawn)
  let top-h = size.height - h * t.rows.len()
  let ones = range(t.rows.len()).filter(r => t.rows.at(r).last() == 1)
  box(width: size.width + 48mm, height: size.height, {
    at(0mm, 0mm, drawn)
    for (i, r) in ones.enumerate() {
      let y = top-h + (r + 0.5) * h
      seg((size.width + 0.6mm, y), (size.width + 4mm, y), thick: 0.8pt, paint: c.deep)
      at(size.width + 5mm, y - h / 2, box(height: h, align(left + horizon, text(size: 8.8pt)[#if i > 0 [OR ]#box(lines-of.at(i))])))
    }
  })
}
#let by-case(rows) = table(columns: (13mm,) + (1fr,) * rows.len(), rows: (5.8mm, 5.8mm), align: center + horizon, inset: 2pt, stroke: 0.6pt + rule-grey,
  table.cell(fill: pale, cond([C S F], weight: 700, size: 8.4pt, track: 0em)), ..rows.map(r => text(size: 10pt)[#r.at(0) #r.at(1) #r.at(2)]),
  table.cell(fill: pale, cond([Q], weight: 700, size: 8.4pt, track: 0em)), ..rows.map(r => ha(r.at(3))))
// the steps of the algebra, each with a line for its law
#let law-steps = (grid.cell(colspan: 2, D.q6.start),) + D.q6.steps.map(s => ([#sym.eq #s], blank(w: 22mm))).flatten()
// the map on a student's paper, with the labels in the order of counting
#let paper-map = (side: D.door10.side, top: D.door10.top, rows: ("0", "1"), cols: D.door10.labels, cells: D.door10.values.map(r => r.map(v => (0, v))),
  groups: ((parts: ((0, 1, 2, 3, ()),)), (parts: ((1, 1, 1, 2, ()),))))

#assert(W.table.rows.len() == 8 and W.long.len() == 5 and W.gates == (19, 2), message: "the worked example: eight rows, five lines, 19 gates and then 2")
#assert(D.q2.len() == 8 and D.q5.len() == 4 and D.door3.len() == 4, message: "eight cases, four helpers, four slips")
#assert(D.door5.bonus == 100 and D.door5.fits == (NOT: 6, AND: 4, OR: 4) and D.door5.long == (NOT: 5, AND: 10, OR: 4), message: "door 5: the bonus, the gates on a chip, and the gates of the long rule")

#let pages = flat-pages[
#opener(
  before: (("A1.2.3", [AND, OR and NOT as gates]), ("A1.2.1", [counting up in binary])),
  story: [The site waters a greenhouse with the same tools, in lesson A1.2.4.],
  side: {
    v(3.5mm)
    notice([On the referee’s back], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      It is a point, or it is not. \ “Almost” is not on the card.
    ]
  },
  agak: [In captain’s ball, a catcher stands on a chair, and the team throws the ball over the defenders. The telematch has a house rule for a point:

    #block(width: 100%, above: 0.7em, below: 0.7em, stroke: (left: 2.4pt + c.deep), inset: (left: 7pt, y: 2pt))[*It is a point if the catch is clean and the catcher is still on the chair. It is also a point if a defender touched the ball with a foot.*]

    #block(width: 100%, above: 0.5em, below: 0.4em, breakable: false, grid(columns: (1fr, 76mm), column-gutter: 3mm, align: (left + horizon, right + horizon),
      { set text(size: 9.5pt); set par(leading: 0.62em)
        grid(columns: (4.4mm, 1fr), column-gutter: 1.8mm, row-gutter: 1.5mm, align: (center + horizon, left + horizon),
          tag("C"), [the catch is clean], tag("S"), [still on the chair], tag("F"), [touched by a foot], cond([Q], weight: 700, size: 10pt, track: 0em), [it is a point])
        v(0.4mm)
        [Each is 1 for yes, 0 for no.] }, court))

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 2mm, align: (left + bottom, right + bottom),
        [(a) How many different cases can the referee meet?], blank(w: 13mm),
        [(b) In how many of them is it a point?], blank(w: 13mm),
        [(c) A foot touched the ball, but the catch was not clean. A point?], blank(w: 13mm))
    })])

#sec([Like this], [from every case to one short line])
#block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, grid(columns: (auto, 1fr), column-gutter: 5mm, align: left + top,
  [#caption[1 every case, counted up in binary, and a line for each 1]
   #with-lines(W.table, W.long)],
  [#caption[2 the same eight answers on a map]
   #grid(columns: (auto, 1fr), column-gutter: 3mm, align: left + top,
     logic-map(W.map, cw: 9.4mm, ch: 9.4mm),
     { set text(size: 8.8pt); set par(leading: 0.5em); v(6.6mm)
       [#circle-no(1) C and S change in this group. F stays 1: *F*
        #v(0.6mm)
        #circle-no(2) F changes. C and S stay 1: *C AND S*] })
   #text(size: 10.4pt)[*Q = (C AND S) OR F*]
   #v(-0.4mm)
   #{ set text(size: 8.8pt); set par(leading: 0.5em)
      [The labels run 00, 01, *11, 10*. So neighbours differ in one input, and the left edge joins the right edge.] }]))
#block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, {
  set text(size: 9.3pt)
  ruled((62mm, 1fr), ([on the court], [in the computer]), (
    [the list of every case], [a *truth table*: n inputs give 2#super[n] rows, here 2 × 2 × 2 = 8],
    [the long rule, one line for each 1], [a *Boolean expression* of #W.gates.at(0) gates],
    [the short rule], [an *equivalent* expression of #W.gates.at(1) gates: the same output in every row]), row-h: 5.5mm)
})
#tint-note([Your turn])[On the map, the cell 100 touches three cells: #blank(w: 12mm), #blank(w: 12mm) and, at the other end of its row, #blank(w: 12mm).]

#page-end()
#sec([Die die must know], [three rules and three words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [n inputs, 2#super[n] rows.], [Count the rows up in binary. Then no case is missing, and none stands there twice.]),
    (2, [Groups of 1, 2, 4 or 8.], [Make each group of 1s as large as you can. Groups may overlap, and may go over the edges of the map.]),
    (3, [What changes drops out.], [A group keeps the inputs that stay the same in all its cells, with NOT for a 0. OR joins the groups.]),
  ).map(((n, a, b)) => block(width: 100%, height: 23.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.7em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *Equivalent:* with the same output in every row. #h(1mm) *Simplify:* find an equivalent expression with fewer gates. #h(1mm) *Precedence:* where there are no brackets, NOT goes first, then AND, then OR.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The loudhailer says: “a clean catch and still on the chair or a foot”. Nobody can hear a bracket, so the two teams hear two rules.
  #beside(logic-table(D.q1, blank: ("reading 2",), h: 4.7mm, in-w: 7mm, out-w: 17mm), {
    [*Reading 1:* (C AND S) OR F \ *Reading 2:* C AND (S OR F)]
    part("a", m: 2)[Fill in the last column.]
    part("b", m: 1)[The readings differ in #blank(w: 8mm) rows. What happened there? #ln(1)]
    part("c", m: 1)[In an exam, C AND S OR F without brackets means reading #blank(w: 9mm), because #blank(w: 48mm)]
  })
]
#Q(2, parts: true)[
  A volunteer writes down the cases of the house rule as they come to mind.
  #block(width: 100%, above: 0.6em, below: 0.3em, by-case(D.q2))
  #part("a", m: 1)[One case stands there twice, with two answers: #blank(w: 13mm) #h(2mm) Its right answer is #blank(w: 9mm).]
  #part("b", m: 1)[One case is missing: #blank(w: 13mm) #h(2mm) Its answer is #blank(w: 9mm).]
  #part("c", m: 1)[How does counting up in binary prevent both mistakes? #ln(1)]
  #part("d", m: 1)[A rule with four inputs needs #blank(w: 9mm) rows. The first is 0000, and the last is #blank(w: 15mm).]
]
#Q(3, parts: true)[
  A foul by the thrower, as a circuit. *H*: the ball was held for over five seconds. *W*: the thrower walked with it. *P*: a defender pushed the thrower. *Q*: it is a foul.
  #beside(logic-table(D.q3.table, blank: ("X", "Y", "Q"), h: 4.7mm, in-w: 7mm, out-w: 9mm), {
    logic-circuit(D.q3.circuit)
    part("a", m: 3)[Fill in the table.]
    part("b", m: 1)[As an expression: Q = #blank(w: 58mm)]
    part("c", m: 1)[Say what the row 101 tells the referee. #ln(1)]
  })
]

#page-end()
#land(2)
#Q(4, parts: true)[
  In a tug of war, the team that wins two pulls out of three wins the match. *A*, *B* and *C* are 1 if your team wins the first, the second and the third pull. *Q* is 1 if your team wins the match.
  #beside(logic-map(D.q4.map, blank: true, cw: 10.6mm, ch: 10mm), {
    part("a", m: 2)[Fill in the map, and draw the largest groups.]
    part("b", m: 1)[Q = #blank(w: 84mm)]
    part("c", m: 2)[Your team has won the first two pulls, so nobody pulls a third time. C has no value. Why does that not matter? Use one of your groups. #ln(2)]
  })
]
#Q(5, parts: true)[
  May a fresh player come on? *H*: a player is hurt. *R*: the referee agrees. *B*: the ball is in play. Four helpers have grouped the same five 1s.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto,) * 4, column-gutter: 1fr, align: left + top,
    ..D.q5.enumerate().map(((i, m)) => [#caption[helper #(i + 1)] #logic-map(m, cw: 6.9mm, ch: 8mm, tags: false, size: 10pt)])))
  #part("a", m: 1)[The helper with a group that is not allowed: #blank(w: 9mm) #h(2mm) Why not? #blank(w: 46mm)]
  #part("b", m: 2)[One helper has the simplest rule: helper #blank(w: 9mm) #h(2mm) Q = #blank(w: 66mm)]
  #part("c", m: 2)[The other two rules are right, but longer than they need to be. What did each helper miss? #ln(2)]
]
#Q(6, parts: true)[
  A map is not the only way. Laws shorten an expression step by step, for any number of inputs. On a wet day the chair is slippery, so the card says: #ex[(C AND S) OR (C AND NOT S)].
  #beside(
    block(width: 88mm, fill: c.tint, radius: 3pt, inset: (x: 6pt, top: 5pt, bottom: 5pt), {
      set text(size: 8.6pt)
      caption[the laws]
      table(columns: (auto, 1fr, 1fr), inset: (x: 2.2pt, y: 2.7pt), stroke: (x, y) => (bottom: 0.5pt + rule-grey), align: left + horizon,
        [*identity*], [X AND 1 = X], [X OR 0 = X],
        [*null*], [X AND 0 = 0], [X OR 1 = 1],
        [*inverse*], [X AND NOT X = 0], [X OR NOT X = 1],
        [*idempotent*], [X AND X = X], [X OR X = X],
        [*absorption*], [X AND (X OR Y) = X], [X OR (X AND Y) = X],
        [*distributive*], table.cell(colspan: 2)[X AND (Y OR Z) = (X AND Y) OR (X AND Z)])
      v(-1.4mm)
      text(size: 8.2pt, fill: soft-ink)[Other names: domination for null, complement for inverse.]
    }), gap: 5mm, {
    part("a", m: 3)[Name the law in each step.
      #v(0.6mm)
      #grid(columns: (auto, 1fr), column-gutter: 2mm, row-gutter: 2.2mm, align: left + bottom, ..law-steps)]
    part("b", m: 1)[Say the last line to the players, in six words or fewer. #ln(1)]
  })
  #part("c", m: 1)[A helper shortens F OR (F AND S) to S. A row that proves the helper wrong: F = #blank(w: 8mm), S = #blank(w: 8mm). \ The right answer is #blank(w: 13mm), by the law of #blank(w: 30mm).]
]

#page-end()
#Q(7, parts: true)[
  One more house rule: if the whistle blew before the throw, nothing counts. *W* is 1 if it did.
  #beside(logic-map(D.q7.map, blank: true, cw: 9mm, ch: 6.8mm), {
    part("a", m: 1)[The new rule: Q = #blank(w: 68mm)]
    part("b", m: 2)[Fill in the map, and draw the largest groups.]
    part("c", m: 1)[The groups say: Q = #blank(w: 66mm)]
    part("d", m: 1)[The new input stands in every term. Why must it? #ln(1)]
  })
]
#land(3)
#Q(8, parts: true)[
  A circuit takes over the referee’s work. Sensors give it C, S and F.
  #part("a", m: 2)[Who would say it, the referee or the circuit?
    #v(0.8mm)
    #{ set text(size: 9.6pt)
       table(columns: (1fr, 17mm, 17mm), inset: (x: 3pt, y: 2.6pt), align: (left + horizon, center + horizon, center + horizon), stroke: (x, y) => (bottom: 0.5pt + rule-grey),
         ..thead([], [referee], [circuit]),
         [“I did not see that. Play on.”], tick-box, tick-box,
         [“I have an answer for every case, even for one that never happens.”], tick-box, tick-box,
         [“The foot came off the ball, so my answer has changed already.”], tick-box, tick-box,
         [“Once I see a foot, I stop looking at the chair.”], tick-box, tick-box) }]
  #part("b", m: 1)[Nobody could see the catch. What must the committee decide for the circuit? #ln(1)]
]
#Q(9, parts: true)[
  A real rule, on 1 January 2027: a child rides free on basic buses and trains if the child is shorter than 0.9 m (*S*) and with somebody who pays a fare (*F*), or if the child has a Child Concession Card (*K*). *Q* is 1 for a free ride.
  #part("a", m: 1)[Q = #blank(w: 80mm)]
  #part("b", m: 2)[“My son is six, so he rides free,” says a father, and pays for himself. The boy is 1.1 m tall and has no card. \ S F K = #blank(w: 14mm) #h(2mm) Q = #blank(w: 9mm) #h(2mm) The family should #blank(w: 62mm)]
  #part("c", m: 1)[A small child with a paying adult needs no card. Why does the table keep the row 111? #ln(1)]
  #part("d", m: 1)[Which other rule in this flat has the same table? #blank(w: 56mm)]
]
#Q(10, parts: true)[
  In reverse gear (*R* = 1) a car’s screen shows the camera at the back, otherwise a list of songs. A circuit works out each dot (*Q*) from the camera’s dot (*C*) and the list’s dot (*L*).
  #beside(logic-map(D.q10.map, cw: 12mm, ch: 8.4mm), {
    part("a", m: 2)[Work back from each group to its term. \ 1: #blank(w: 29mm) #h(1mm) 2: #blank(w: 29mm) #h(1mm) 3: #blank(w: 29mm)]
    part("b", m: 1)[One group is not needed. Which one, and how does the map show it? #ln(1)]
    part("c", m: 1)[Q = #blank(w: 92mm)]
  })
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 42mm), column-gutter: 6mm, align: (left + top, right + top),
    [An emergency lamp hangs over the way out of a school hall. When the mains power fails, the lamp is on. While there is mains power, the lamp is on only as long as somebody presses its test button. Without charge in its battery, the lamp is never on. \ *B* = 1: the battery has charge. *M* = 1: there is mains power. *T* = 1: the button is pressed. *Q* = 1: the lamp is on.],
    lamp)
  #grid(columns: (1fr, 74mm), column-gutter: 11mm, align: (left + top, left + top),
    part("a", m: 3)[Construct a truth table for Q. #block(width: 100%, height: 52mm, above: 0.6em, below: 0pt, stroke: 0.5pt + rule-grey, radius: 2pt)],
    part("b", m: 3)[Complete the Karnaugh map: the labels, the values and the groups.
      #v(1.5mm)
      #logic-map(D.q11.map, blank: true, labels: false, cw: 12mm, ch: 11mm)])
  #part("c", m: 2)[Determine the simplest expression for Q. #lines(1, gap: 6.6mm)]
  #part("d", m: 2)[Explain how a truth table can show that your expression is equivalent to another one. #lines(2, gap: 6.6mm)]
]

#sec([Jio a friend], [set your own question])
Write a rule with three inputs for a game that you know, and use AND, OR and NOT at least once. A friend makes the table, the map and the shortest rule. Work out your own answer first.
#jio-box(q-lines: 3, a-lines: 3)

#sec([Knock next door], [other points of view], note: [The same table looks different from each flat. Knock on at least two doors.])
#K(3)[In 1994 a processor left the factory with five wrong cells in a table of 1,066. Random sums would find them about once in nine billion divisions. A tester who knows the likely slips needs only a few rows. Here are four slips in the rule (C AND S) OR F: \ #D.door3.map(s => ex(s)).join(h(5mm)) \ Three rows can show all four slips: #blank(w: 13mm) #blank(w: 13mm) #blank(w: 13mm) \ To be sure that there is no other slip, you test #blank(w: 9mm) rows.]

#page-end()
#K(5)[In 1975 a maker of arcade games offered its designer #D.door5.bonus US dollars for every chip fewer than 50. A chip held gates of one kind only: six NOT, four AND or four OR. The long rule of the worked example has #D.door5.long.NOT NOT gates, #D.door5.long.AND AND gates and #D.door5.long.OR OR gates. \ Chips for the long rule: #blank(w: 11mm) #h(3mm) Chips for the short rule: #blank(w: 11mm) \ Today a gate costs next to nothing. One reason why designers still look for the short rule: #ln(1)]
#K(10)[A student simplifies the table on the left. Be the examiner: each part earns 1 mark or 0.
  #block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, grid(columns: (auto, auto, 1fr), column-gutter: 7mm, align: left + top,
    logic-table(D.door10.table, h: 4.5mm, in-w: 6mm, out-w: 7mm, size: 9pt),
    [#logic-map(paper-map, pen: true, cw: 9mm, ch: 7.6mm) \ #hand(size: 10.4pt)[Q = B OR A]],
    { set text(size: 9.4pt)
      grid(columns: (1fr, auto), row-gutter: 2.4mm, align: (left + horizon, right + horizon),
        [the labels], count-box(w: 9mm, h: 5mm), [each value under its label], count-box(w: 9mm, h: 5mm), [group 1 and its term], count-box(w: 9mm, h: 5mm), [group 2 and its term], count-box(w: 9mm, h: 5mm)) }))
  The student’s rule gives one wrong output, in the row #blank(w: 13mm).]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([A group may hold any number of 1s.], [A case that cannot happen needs no row.], [Two rules that agree in one row are equivalent.], line-gap: 6.6mm, gap: 0.7em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Count the rows before you start: 2 for one input, and twice as many for each input more.],
      [Write the labels of a map first. Every group depends on them.],
      [“Simplify” asks for the way as well. Draw the groups, or name the laws.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      The committee’s weather report: “On Saturday it will rain, or it will not rain.” It has been right every week.
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.2")[#k("if (wet and late) or (wet and not late):") \ A shorter line that does the same: #k("if") #blank(w: 18mm)]
    v(0.6mm)
    M("A1.2.3")[(A AND B) OR (NOT A AND NOT B) has two 1s, and they are not neighbours. No group helps. A single gate does the whole job: #blank(w: 20mm)]
    v(0.6mm)
    M("A3.3.2")[#k("WHERE block = 'A1' AND paid = 0 OR guest = 1") \ A guest from Blk B2 has paid. In the result? #blank(w: 8mm)]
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
#next-door-line[Next door, the rule becomes a drawing of gates and wires.]
]

#let key = keyplan(
  doors-note: [The other seven open along this floor.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the game, the worked example, Landing 1.
      + Lesson 2: Landing 2, with the laws in question 6.
      + Homework: Landing 3 and one door.
      + Next lesson, 15 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [play it, before question 1])[Use a mat in place of the chair. The class calls out the eight cases in binary order, two students act out each one, and the rest say “point” or “no point”. Keep the table on the board for the map.]
    kp([Two speeds], [same flat])[*More time:* write the number of its row in each cell of a map, before the values. \ *Flying:* a case that can never happen may count as 0 or as 1, whichever makes the groups larger. The table behind door #sym.hash\03 was mended in this way, and needed about a third fewer terms.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
