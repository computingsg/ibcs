// Blk A1 #02-01: binary and hexadecimal. Its plan is blueprint/maps/a1-0201.json. The flat has no code.
// Every row of hands and every sign on its pages comes from code/hands.py, by way of code/make_a1_0201_data.py.
// Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.2.1", compact: true)
#let D = json("../gen/a1-0201.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let comma(n) = { let s = str(n); if s.len() > 3 { s.slice(0, s.len() - 3) + "," + s.slice(s.len() - 3) } else { s } }
#let ha(x) = hand(size: 9.6pt, x)
// a row of bits, one space between two hands
#let bits(s, size: 9.6pt, weight: 600) = box(mono(s.clusters().join(" "), size: size, weight: weight))
#let sign(s, size: 9.6pt) = box(mono(s, size: size, weight: 700))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let beside(one, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, one, { v(0.6mm); parts }))
#let caption(body) = block(below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))

// ---------- helpers in a row, each with a hand up or down ----------
#let seg(x1, y1, x2, y2, paint: ink, thick: 0.8pt) = place(top + left, line(start: (x1, y1), end: (x2, y2), stroke: (paint: paint, thickness: thick, cap: "round")))
// one helper of 21 units in height. side: on which side of the picture the hand goes up. hand: "1", "0", or anything else for a helper without that arm
#let helper(x, u, hand, back: false, shirt: white) = {
  let m = u * 1mm
  let s = if back { -1 } else { 1 }
  for d in (-1.1, 1.1) { seg((x + d) * m, 14.6 * m, (x + d) * m, 21 * m, thick: 1.1pt * u) }
  seg((x - s * 2) * m, 7.8 * m, (x - s * 3.1) * m, 13.6 * m, thick: 1.5pt * u)
  if hand == "1" {
    seg((x + s * 1.9) * m, 8 * m, (x + s * 3.5) * m, 1.7 * m, thick: 1.5pt * u)
    place(top + left, dx: (x + s * 3.6 - 0.95) * m, dy: 0mm, circle(radius: 0.95 * m, fill: c.main, stroke: 0.7pt * u + ink))
  } else if hand == "0" { seg((x + s * 2) * m, 7.8 * m, (x + s * 3.1) * m, 13.6 * m, thick: 1.5pt * u) }
  place(top + left, dx: (x - 2.3) * m, dy: 7 * m, rect(width: 4.6 * m, height: 8 * m, radius: (top: 1.4 * m, bottom: 0.4 * m), fill: shirt, stroke: 0.8pt * u + ink))
  place(top + left, dx: (x - 1.95) * m, dy: 2.9 * m, circle(radius: 1.95 * m, fill: if back { ink } else { white }, stroke: 0.8pt * u + ink))
  if not back { for d in (-0.7, 0.7) { place(top + left, dx: (x + d - 0.24) * m, dy: 4.5 * m, circle(radius: 0.24 * m, fill: ink)) } }
}
// worths: what is painted on the ground under each helper. show-bits: the same row in 1s and 0s below
#let crew(row, pitch: 11, u: 1, back: false, worths: none, show-bits: false, shirt: c.tint, size: 8.6pt) = {
  let n = row.clusters().len()
  let w = pitch * n * u * 1mm
  let under = (if worths != none { 4.6mm } else { 0mm }) + (if show-bits { 5mm } else { 0mm })
  box(width: w, height: 21 * u * 1mm + 0.6mm + under, {
    for (i, b) in row.clusters().enumerate() { helper((i + 0.5) * pitch, u, b, back: back, shirt: shirt) }
    place(top + left, dy: 21 * u * 1mm, line(length: w, stroke: 0.9pt + ink))
    let cells(items, dy, h) = place(top + left, dy: dy, grid(columns: (pitch * u * 1mm,) * n, rows: h, align: center + horizon, ..items))
    if worths != none { cells(worths.map(x => cond(str(x), weight: 700, size: size, fill: c.deep)), 21 * u * 1mm + 0.9mm, 4mm) }
    if show-bits { cells(row.clusters().map(b => mono(b, size: size + 1.6pt, weight: 700)), 21 * u * 1mm + 0.9mm + if worths != none { 4.2mm } else { 0mm }, 5mm) }
  })
}
// the score board: signs in white on black
#let score-board(s, h: 6.4mm, size: 12pt) = box(height: h, inset: (x: 2.2mm), fill: ink, radius: 1mm, align(center + horizon, mono(s, size: size, weight: 700, fill: white)))

// ---------- switches, readers and the jetty ----------
// a block of small switches, as it lies under the battery of a remote. row: "1" is up. Anything else leaves the slot empty
#let switches(row, w: 5.6mm, h: 12mm, numbers: true) = {
  let n = row.clusters().len()
  box(width: w * n + 2mm, height: h + if numbers { 3.6mm } else { 0mm }, {
    place(top + left, rect(width: w * n + 2mm, height: h, radius: 0.8mm, fill: c.main, stroke: 0.9pt + ink))
    for (i, b) in row.clusters().enumerate() {
      let x = 1mm + i * w + (w - 3.2mm) / 2
      place(top + left, dx: x, dy: 1.4mm, rect(width: 3.2mm, height: h - 2.8mm, fill: white, stroke: 0.6pt + ink))
      if b in ("0", "1") { place(top + left, dx: x + 0.3mm, dy: if b == "1" { 1.7mm } else { h - 1.7mm - 3.4mm }, rect(width: 2.6mm, height: 3.4mm, fill: ink)) }
      if numbers { place(top + left, dx: 1mm + i * w, dy: h + 0.7mm, box(width: w, align(center, text(size: 7pt, fill: soft-ink, str(i + 1))))) }
    }
  })
}
#let reader(where, in-signs, in-denary) = box(width: 70mm, fill: pale, stroke: 0.9pt + ink, radius: 1.6mm, inset: (x: 3mm, y: 2.2mm), grid(columns: (auto, 1fr), column-gutter: 3mm, row-gutter: 2mm, align: (left + horizon, left + horizon),
  cond(upper(where), weight: 700, size: 7.6pt, track: 0.05em), score-board(in-signs, h: 6.6mm, size: 11pt),
  text(size: 7.8pt, fill: soft-ink)[in denary], mono(in-denary, size: 9.4pt, weight: 600)))
#let jetty = box(width: 50mm, height: 28.5mm, {
  let sea = rgb("#d9e8f5")
  // the sea begins at the near post, so that no wave runs through the numbers of the scale
  place(top + left, dx: 12mm, dy: 14mm, rect(width: 38mm, height: 14.5mm, fill: sea))
  for y in (14mm, 19mm, 24mm) { place(top + left, dx: 12mm, dy: y, curve(stroke: 0.7pt + rgb("#7fb0d8"), curve.move((0mm, 0mm)), ..range(4).map(i => curve.quad((i * 9.5mm + 4.75mm, -2.2mm), (i * 9.5mm + 9.5mm, 0mm))))) }
  // the deck on two posts, and the gauge on the deck
  for x in (11mm, 45mm) { place(top + left, dx: x, dy: 6mm, rect(width: 2.6mm, height: 22.5mm, fill: white, stroke: 0.9pt + ink)) }
  place(top + left, dx: 9mm, dy: 5mm, rect(width: 41mm, height: 2.6mm, fill: white, stroke: 0.9pt + ink))
  place(top + left, dx: 35.5mm, dy: 0mm, rect(width: 7mm, height: 5mm, radius: 0.6mm, fill: c.main, stroke: 0.9pt + ink))
  place(top + left, dx: 39mm, dy: 7.6mm, line(length: 6mm, angle: 90deg, stroke: (paint: ink, thickness: 0.9pt, dash: (1.4pt, 1.4pt))))
  // the scale on the near post
  for (i, m) in (0, 1, 2, 3, 4).enumerate() {
    let y = 27.6mm - i * 4.5mm
    place(top + left, dx: 9.2mm, dy: y, line(length: 1.8mm, stroke: 0.8pt + ink))
    place(top + left, dx: 0mm, dy: y - 1.3mm, box(width: 8.4mm, align(right, text(size: 7pt, weight: 600, str(m * 100)))))
  }
  let top-tide = 27.6mm - 3.9 * 4.5mm
  place(top + left, dx: 13.6mm, dy: top-tide, line(length: 4mm, stroke: 1.3pt + c.deep))
  place(top + left, dx: 18.4mm, dy: top-tide - 1.4mm, cond([#D.q11.year: #D.q11.most cm], weight: 700, size: 7.6pt, fill: c.deep))
})

#let W = D.worked
#assert(W.n == 214 and W.signs == "D6" and W.values == (13, 6), message: "the worked example: 214 points, D6 on the board")
#assert(D.guess.row == "011" and D.turn.row == "01011010", message: "the guess is team 3, and your turn is another row of eight")
#assert(D.q1.seen == "011" and D.q1.guard == "110" and D.q1.rows.len() == 3, message: "question 1: the first line is filled in")
#assert(D.q3.points == (6, 7, 8, 9, 10, 11) and D.q3.full == 15, message: "question 3: from 6 to 11, and all hands up at 15")
#assert(D.q4.helpers == (3, 4, 5, 7, 8) and D.q4.first == (8, 7), message: "question 4: the first column is filled in")
#assert(D.q5.row == "1011011" and D.q5.cut == ("1011", "011") and D.q5.board == "B3", message: "question 5: seven hands, cut from the left")
#assert(D.q6.second == "C" and D.q6.between == (50, 100) and D.q6.up == 3, message: "question 6: the sign that is left")
#assert(D.q9.next_door == ("F", "6") and D.q9.other == 32, message: "question 9: the fans next door, and another maker")
#assert(D.door3.weeks == 1024 and D.door7 == (katis: 2, tahils: 11, kati: 16) and D.pixels == 1000, message: "the doors and the letters")

#let pages = flat-pages[
#opener(
  before: (("A1.1.1", [registers hold numbers, and a bus is wires side by side]),),
  story: [The site switches bits on and off in a bit lab, in lesson A1.2.1.],
  side: {
    v(3.5mm)
    notice([Rules of the row], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 A hand is up, or it is down. \ 2 No waving to your mother. \ It counts.
    ]
  },
  agak: [
    #grid(columns: (1fr, 41mm), column-gutter: 4mm, align: (left + top, center + bottom),
      [The hard court is too loud to shout the number of a team. So three helpers stand in a row before the teams, and each keeps one hand up or down. A hand that is *up* counts: 4 on the left, 2 in the middle, 1 on the right. A hand that is *down* counts nothing. Add, and that team plays next.],
      crew(D.guess.row, pitch: 13, worths: (4, 2, 1)))
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) Which team do these three call?], blank(w: 13mm),
        [(b) How many helpers can show any score from 0 to 255?], blank(w: 13mm),
        [(c) A scorer writes eight hands on the board, as short as possible. How many signs?], blank(w: 13mm))
    })])

#sec([Like this], [from three hands to a byte], note: [Team #D.guess.n, and then a score of #W.n points.])
#block(width: 100%, above: 0.7em, below: 0.6em, breakable: false, grid(columns: (98mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  {
    crew(W.row, pitch: 12.25, worths: W.worths, show-bits: true)
    v(-2.6mm)
    grid(columns: (49mm, 49mm), align: center + top, ..range(2).map(i => {
      box(width: 44mm, height: 1.8mm, stroke: (bottom: 0.9pt + ink, left: 0.9pt + ink, right: 0.9pt + ink))
      v(-2.2mm)
      box(height: 7mm, align(horizon, [#W.values.at(i) #h(1.5mm) #sym.arrow.r #h(1.5mm) #score-board(W.signs.at(i))]))
    }))
  },
  {
    set text(size: 9.5pt)
    set par(leading: 0.55em)
    let item(n, body) = block(above: 0.7em, below: 0pt, grid(columns: (5.4mm, 1fr), goal(n), body))
    [Three hands: #D.guess.parts.map(str).join(" + ") = #D.guess.n. Team #D.guess.n plays. \ Eight hands reach from 0 to 255.]
    item(1, [*Read a row.* Add what the raised hands are worth: #W.up.map(str).join(" + ") = #W.n.])
    item(2, [*Make a row.* Take away the biggest worth that fits, again and again: #W.steps.map(s => box[#s.at(0) − #s.at(1) = #s.at(2)]).join(", "). These hands go up.])
    item(3, [*Write it short.* Cut the row in fours *from the right*. A four is a number from 0 to 15, and gets one sign: 0 to 9, then A for 10, up to F for 15. Two signs are enough: #sign(W.signs).])
    item(4, [*Go back.* The left sign counts sixteens: #box[#W.values.at(0) × 16 + #W.values.at(1) = #W.n.]])
  }))
#block(width: 100%, above: 0.5em, below: 0.5em, breakable: false, {
  set text(size: 9.3pt)
  ruled((58mm, 1fr), ([on the court], [in the computer]), (
    [a hand that is up or down], [a *bit*: 1 or 0, such as a high or a low level on a wire],
    [a row of eight helpers, and half of it], [a *byte* is 8 bits. A *nibble* is 4 bits],
    [the row 1 1 0 1 0 1 1 0], [*binary*, base 2: the way in which a computer keeps every number],
    [#W.n points], [*denary*, base 10. The exam may call it decimal],
    [#W.signs on the board], [*hexadecimal*, or hex, base 16: what people write when they work with bits]), row-h: 5mm, others: left)
})
#tint-note([Your turn])[The row #bits(D.turn.row) is a score of #blank(w: 13mm) points. The board says #blank(w: 11mm).]

#page-end()
#sec([Die die must know], [three facts and sixteen signs])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Each place is worth twice the place on its right.], [The last place is worth 1. So from right to left: 1, 2, 4, 8, 16, 32, 64, 128.]),
    (2, [n bits make 2#super[n] different rows.], [0 has a row too. So the biggest number is one less: 2#super[n] − 1.]),
    (3, [One hexadecimal sign is four bits.], [Cut from the right. If the group on the left is short, put 0s in front of it.]),
  ).map(((n, a, b)) => block(width: 100%, height: 23mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.8em, below: 0.7em, table(columns: (26mm,) + (1fr,) * 16, rows: (4.8mm, 5.4mm), inset: 0pt, align: (x, y) => (if x == 0 { left } else { center }) + horizon,
  stroke: (x, y) => if x == 0 { none } else { 0.5pt + rule-grey }, fill: (x, y) => if x > 10 and y == 1 { c.tint } else { none },
  text(size: 8.6pt, fill: soft-ink)[denary], ..D.signs.map(s => text(size: 8.6pt, str(s.at(0)))),
  text(size: 8.6pt, fill: soft-ink)[hexadecimal], ..D.signs.map(s => sign(s.at(1)))))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  A guard stands behind the helpers, and sees the same hands from the other side.
  #beside(grid(columns: (auto, auto), column-gutter: 6mm,
    [#caption[the teams see] #crew(D.q1.seen, pitch: 11.5, u: 0.86)],
    [#caption[the guard sees] #crew(D.q1.guard, pitch: 11.5, u: 0.86, back: true)]), {
    set text(size: 9.3pt)
    v(-0.6mm)
    ruled((1fr, 14mm, 1fr, 16mm), ([the teams see], [team], [the guard sees], [adds up to]), (
      bits(D.q1.seen), ha(str(D.q1.n)), ha(D.q1.guard.clusters().join(" ")), ha(str(D.q1.guard_n)),
      ..D.q1.rows.map(r => (bits(r), [], [], [])).flatten()), row-h: 5.5mm, first: center)
  })
  #part("a", m: 2)[Fill in the table.]
  #part("b", m: 1)[Four of the eight teams are called right from both sides. They are #range(4).map(i => blank(w: 9mm)).join(h(2mm)).]
  #part("c", m: 1)[What must the guard know, to read every row right? #ln(1)]
]
#Q(2, parts: true)[
  A fourth helper joins the row and keeps the hand *down*. Predict first: does the number change?
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    ruled((1fr, 18mm, 1.3fr, 18mm, 1.3fr, 18mm), ([three helpers], [number], [one more on the left], [number], [one more on the right], [number]),
      D.q2.rows.map(((r, n)) => (bits(r), str(n), bits("0" + r), [], bits(r + "0"), [])).flatten(), row-h: 5.5mm, first: center)
  })
  #part("a", m: 2)[Fill in the numbers.]
  #part("b", m: 1)[At one end, the new helper changes every number in the same way. Which end, how, and why? #ln(1)]
  #part("c", m: 1)[The new helper on the right now puts the hand *up*. A row worth n becomes #blank(w: 18mm).]
]
#Q(3, parts: true)[
  Four helpers count the points of a long rally, from #D.q3.points.first() to #D.q3.points.last().
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    ruled((36mm,) + (1fr,) * 6, ([points], ..D.q3.points.map(p => [#p])), (
      [the row of hands], ha(D.q3.first.at(0).clusters().join(" ")), ..([],) * 5,
      [the sign on the board], ha(D.q3.first.at(1)), ..([],) * 5), row-h: 5.5mm)
  })
  #part("a", m: 2)[Fill in the table.]
  #part("b", m: 1)[Once, all four helpers must move a hand at the same time: from #blank(w: 9mm) points to #blank(w: 9mm).]
  #part("c", m: 1)[At #D.q3.full, all hands are up. One more point, one more helper. Row: #blank(w: 20mm) Board: #blank(w: 11mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  Next year more teams will come, and each needs a row of its own. So let more helpers join.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    ruled((38mm,) + (1fr,) * 5, ([helpers], ..D.q4.helpers.map(n => [#n])), (
      [different rows], ha(str(D.q4.first.at(0))), ..([],) * 4,
      [the biggest number], ha(str(D.q4.first.at(1))), ..([],) * 4), row-h: 5.5mm)
  })
  #part("a", m: 2)[Fill in the table.]
  #part("b", m: 1)[Helpers needed for #D.q4.teams teams: #blank(w: 10mm) #h(3mm) For a parade of #D.q4.children children: #blank(w: 10mm)]
  #part("c", m: 1)[One helper more makes twice as many rows. Why twice, and not just one more? #ln(1)]
]
#Q(5, parts: true)[
  One helper has gone for a drink, so seven stand in the row. The new scorer cuts the row in fours from the *left*.
  #block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, grid(columns: (auto, 1fr), column-gutter: 9mm, align: (left + top, left + horizon),
    box({
      crew(D.q5.row, pitch: 11.5, u: 0.86, show-bits: true)
      place(top + left, dx: 4 * 11.5 * 0.86mm, dy: 1mm, line(length: 23.4mm, angle: 90deg, stroke: (paint: c.deep, thickness: 1.5pt, dash: "dashed")))
    }),
    { v(6mm); [The board says #h(2mm) #score-board(D.q5.board)] }))
  #part("a", m: 2)[Draw the correct cut. The board should say #blank(w: 12mm), and that is #blank(w: 13mm) points.]
  #part("b", m: 1)[How many points too many does #sign(D.q5.board) show? #blank(w: 13mm)]
  #part("c", m: 1)[With eight helpers this scorer never made a mistake. Why not? #ln(1)]
]
#Q(6, parts: true)[
  Now the board comes first, and you look for the hands.
  #beside(crew("--------", pitch: 11.6, u: 0.92, worths: W.worths), {
    part("a", m: 2)[The board says #score-board(D.q6.board, h: 5.4mm, size: 10.5pt). Give each helper the arm that is missing, up or down.]
  })
  #part("b", m: 2)[The rain has washed a sign off this board: #score-board("  " + D.q6.second, h: 5.4mm, size: 10.5pt). Exactly #("zero", "one", "two", "three").at(D.q6.up) hands were up, and the score was between #D.q6.between.at(0) and #D.q6.between.at(1). The missing sign: #blank(w: 10mm) The score: #blank(w: 13mm)]
]
#Q(7, parts: true)[
  Each line is one number, written in three ways.
  #beside({
    set text(size: 9.3pt)
    let show-it(x) = if x == none { [] } else { mono(x, size: 9.6pt, weight: 600) }
    ruled((26mm, 36mm, 30mm), ([denary], [binary, 8 bits], [hexadecimal]), D.q7.lines.map(l => (show-it(l.denary), show-it(l.binary), show-it(l.signs))).flatten(), row-h: 7.6mm, first: center)
  }, {
    part("a", m: 4)[Fill in the eight gaps.]
    part("b", m: 1)[Three boards say #sign("10"). One is in binary, one in denary and one in hexadecimal. In denary, the scores are #range(3).map(i => blank(w: 10mm)).join(h(2mm)).]
  })
]

#page-end()
#land(3)
#Q(8, parts: true)[
  In a computer, a bit is a high or a low level on a wire, or a tiny cell that is charged or not.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    let row(s) = (s, tick-box, tick-box, tick-box, tick-box)
    ruled((1fr, 16mm, 20mm, 11mm, 14mm), ([], [the court], [a computer], [both], [neither]), (
      row([Something half-way between 0 and 1 leaves everybody in doubt.]),
      row([One more place makes twice as many rows.]),
      row([It shows millions of new rows in a second.]),
      row([It adds with the signs A to F.])).flatten(), row-h: 5.6mm)
  })
  #part("a", m: 2)[Where is each sentence true? Tick one box in each line.]
  #part("b", m: 2)[A student says: “Store everything in hexadecimal, and the memory holds four times as much.” \ Can or not? Decide, and defend. #ln(2)]
]
#Q(9, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    [Under the battery of a ceiling fan's remote control are four tiny switches. The fan has four as well. It obeys only if both sets stand the same way. Read a switch that is up as 1, and switch 1 as the biggest worth.],
    switches(D.q9.row))
  #part("a", m: 1)[The code of this remote, as one sign: #blank(w: 11mm)]
  #part("b", m: 1)[Another maker promises #D.q9.other codes. Switches in that remote: #blank(w: 11mm)]
  #part("c", m: 2)[The fan next door has the code #sign(D.q9.next_door.at(0)), and the fan upstairs has #sign(D.q9.next_door.at(1)). A switch can slip, so find two codes that differ from *both* in at least two switches. Draw switches 2 to 4, and write the signs.
    #block(above: 0.7em, below: 0pt, grid(columns: 4, column-gutter: 5mm, align: bottom, ..("1---", "0---").map(s => (switches(s, h: 10mm, numbers: false), blank(w: 13mm))).flatten()))]
  #part("d", m: 1)[Remotes leave the factory with all switches up. Why should you not leave them like that? #ln(1)]
]
#Q(10, parts: true)[
  An access card holds a number of four bytes. Two readers of different makes show the number of the *same* card.
  #block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, grid(columns: (auto, auto), column-gutter: 1fr, reader([at the gate], ..D.q10.gate), reader([at the gym], ..D.q10.gym)))
  #part("a", m: 1)[What does the reader at the gym do differently? #ln(1)]
  #part("b", m: 2)[In denary, nobody can see that this is one card. Why do the hexadecimal signs show it? #ln(2)]
  #part("c", m: 1)[In binary, the number would have #blank(w: 11mm) signs. Why does the office not type it like that? #ln(1)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 50mm), column-gutter: 6mm, align: (left + top, right + top),
    [A tide gauge on a jetty measures the height of the sea once a minute, in whole centimetres. It sends every height as a binary number, always with the same number of bits. In #D.q11.year, the tide in Singapore stood at #D.q11.most cm. The gauge must be able to send that height as well.],
    jetty)
  #part("a", m: 2)[Determine the smallest number of bits that the gauge needs. Show your working. #lines(2, gap: 6.6mm)]
  #part("b", m: 2)[Convert the height #D.q11.height cm to binary, with the number of bits that you found in (a). #lines(2, gap: 6.6mm)]
  #part("c", m: 2)[The log of the gauge shows a height as #sign(D.q11.log), in hexadecimal. Convert it to denary. #lines(2, gap: 6.6mm)]
  #part("d", m: 2)[Explain why the log shows the heights to engineers in hexadecimal, and not in binary. #lines(2, gap: 6.6mm)]
  #part("e", m: 2)[To save data, the first bit of each height is left out. Explain the effect on #D.q11.height cm and on #D.q11.most cm. #lines(2, gap: 6.6mm)]
]

#sec([Jio a friend], [set your own question])
Choose a number from 0 to 255, and give a friend three clues: one on its bits, one on its signs and one on its denary digits. Only one number may fit all three. Test your clues before you hand them over.
#jio-box(q-lines: 2, a-lines: 2)

#sec([Knock next door], [other points of view], note: [The same codes look different from each flat. Knock on at least two doors.])
#K(3)[In its oldest signal, GPS sends the number of the week in #D.door3.bits bits. In the week that ended on 6 April 2019, it was 1,023. The next number was #blank(w: 13mm), and some receivers showed a date that was #comma(D.door3.weeks) weeks, or about #blank(w: 10mm) years, too early. Describe a test that finds this fault years earlier. #ln(1)]

#page-end()
#K(4)[An uncle reads the setup code of his new lamp to a helper on the telephone. The code is in hexadecimal. He reads: #box(D.door4.map(p => mono(p, size: 9.8pt, weight: 700)).join(h(2.2mm))) \ Two signs cannot be right. He reads #blank(w: 9mm) for #blank(w: 9mm), and #blank(w: 9mm) for #blank(w: 9mm). \ Two signs that *do* belong to hexadecimal, and that still look or sound alike: #blank(w: 9mm) and #blank(w: 9mm)]
#v(1.6mm)
#K(7)[Before the kilogram came, markets in Singapore weighed in katis, and #D.door7.kati tahils made one kati. Dried prawns weigh #D.door7.katis katis and #D.door7.tahils tahils: that is #blank(w: 12mm) tahils. With one sign for each count from 0 to 15, you would write it as #blank(w: 11mm). \ With a balance that has two pans, 1 kati can be halved #blank(w: 9mm) times until 1 tahil is left. What would go wrong if 10 tahils made a kati? #ln(1)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([The longer row of bits is always the bigger number.], [F stands for 16.], [A row of eight 1s is 256.], line-gap: 7.4mm, gap: 1em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Write what each place is worth above the bits before you add: 128, 64, 32 and so on.],
      [“As an 8-bit number” asks for the zeros in front too.],
      [Show the working. Say which base your answer is in.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      At 10.15 the three helpers sat down for a drink. Team 0 has now played four times.
    ]
  })
#v(3mm)
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A2.3.1")[An IPv4 address, such as 10.0.0.7, has four parts of 8 bits each. Why can no part be 300? \ #blank(w: 68mm)]
    v(1.8mm)
    M("B2.1.1")[In Python and in Java, #k("0x") marks a whole number in hexadecimal. A program works out #k("0x1F + 1") and prints it. It shows: #blank(w: 16mm)]
    v(1.8mm)
    M("A1.1.8")[A run is a count and a colour, and the count is one byte. Runs for #comma(D.pixels) white pixels: #blank(w: 12mm)]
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
#next-door-line[The same hands, now a letter.]
]

#let key = keyplan(
  doors-note: [The other seven open along this floor. The floor shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the row, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door.
      + Next lesson, 15 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [play it, before question 1])[Three students show a number from 0 to 7 with their hands, and the class calls it out. What does a student behind them call? Then eight students show a score, and a team writes it on the board in two signs.]
    kp([Two speeds], [same flat])[*More time:* keep eight paper cups with the worths 128 to 1 on the desk. A cup that stands is 1, a cup that lies is 0. \ *Flying:* a ticket code uses the ten digits and 24 letters, without I and O. How many codes of two signs are there, and how many bits does one need?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
