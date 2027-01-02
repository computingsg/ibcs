// Playground 2: the four big ideas of computational thinking. Its plan is blueprint/maps/b1-0102.json. The unit has no code.
// Every number on its pages comes from code/make_b1_0102_data.py, which works it out from code/moving_model.py.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B1.1.2", compact: true)
#let D = json("../gen/b1-0102.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ha(x) = hand(size: 9.6pt, str(x))
#let dd(n) = if n < 10 { "0" + str(n) } else { str(n) }
#let bubble(body, w: 100%) = block(width: w, fill: white, stroke: 0.8pt + ink, radius: (top-left: 2.4mm, top-right: 2.4mm, bottom-right: 2.4mm, bottom-left: 0mm), inset: (x: 2.8mm, y: 2mm), above: 0.7em, below: 0.7em, {
  set par(leading: 0.55em)
  body
})

// ---------- the pictures ----------
// A straight stroke and an arrow, both by the millimetres of the box that holds them.
#let seg(x1, y1, x2, y2, paint: ink, thick: 0.6pt, dash: none) = place(top + left, line(start: (x1, y1), end: (x2, y2), stroke: (paint: paint, thickness: thick, dash: dash)))
#let arrow(x1, y1, x2, y2) = {
  seg(x1, y1, x2, y2)
  let a = calc.atan2((x2 - x1) / 1mm, (y2 - y1) / 1mm)
  let bx = x2 - 2mm * calc.cos(a)
  let by = y2 - 2mm * calc.sin(a)
  place(top + left, polygon(fill: ink, (x2, y2), (bx - 0.8mm * calc.sin(a), by + 0.8mm * calc.cos(a)), (bx + 0.8mm * calc.sin(a), by - 0.8mm * calc.cos(a))))
}
// Idea 1: the job as a tree. One part is cut again.
#let tree-pic = box(width: 78mm, height: 19.6mm, {
  let nd(x, y, w, body, dark: false) = place(top + left, dx: x - w / 2, dy: y, box(width: w, height: 4.6mm, fill: if dark { ink } else { white }, stroke: 0.6pt + ink, radius: 1.4pt, align(center + horizon, text(size: 7.4pt, weight: if dark { 700 } else { 400 }, fill: if dark { white } else { ink }, body))))
  nd(39mm, 0mm, 20mm, [move in], dark: true)
  seg(39mm, 4.6mm, 39mm, 6.1mm)
  seg(12mm, 6.1mm, 66mm, 6.1mm)
  for (x, name) in ((12mm, [pack]), (39mm, [carry]), (66mm, [unpack])) {
    seg(x, 6.1mm, x, 7.6mm)
    nd(x, 7.6mm, 18mm, name)
  }
  seg(39mm, 12.2mm, 39mm, 13.5mm)
  seg(15mm, 13.5mm, 63mm, 13.5mm)
  for (x, name) in ((15mm, [to the lift]), (39mm, [ride up]), (63mm, [to the door])) {
    seg(x, 13.5mm, x, 15mm)
    nd(x, 15mm, 21mm, name)
  }
})
// Idea 2: one trip, which every trip repeats.
#let cycle-pic = {
  let st(body) = box(fill: white, stroke: 0.6pt + ink, radius: 1.4pt, inset: (x: 4.4pt, y: 3pt), text(size: 7.6pt, body))
  let to = box(inset: (x: 2pt), text(size: 8pt, fill: c.deep, sym.arrow.r))
  [#st[load]#to#st[ride up]#to#st[unload]#to#st[ride down]#to#text(size: 7.6pt, fill: c.deep, weight: 600)[again]]
}
// Idea 3: a label keeps three things about a box.
#let label-pic(room, count, care, w: 31mm, hgt: 14.4mm) = box(width: w, height: hgt, stroke: 0.8pt + ink, radius: 1.6pt, fill: white, {
  place(left + horizon, dx: 1.8mm, circle(radius: 0.9mm, stroke: 0.6pt + ink))
  place(left + top, dx: 5.6mm, dy: 1.9mm, stack(dir: ttb, spacing: 1.5mm, mono(room, size: 8.4pt, weight: 700), mono(count, size: 7.4pt), mono(care, size: 7.4pt)))
})
// Door 2: the same label with room for one more field.
#let label-4 = box(width: 37mm, height: 19.4mm, stroke: 0.8pt + ink, radius: 1.6pt, fill: white, {
  place(left + horizon, dx: 1.8mm, circle(radius: 0.9mm, stroke: 0.6pt + ink))
  place(left + top, dx: 5.6mm, dy: 1.9mm, stack(dir: ttb, spacing: 1.5mm, mono("KITCHEN", size: 8.4pt, weight: 700), mono("3 of 9", size: 7.4pt), mono("FRAGILE", size: 7.4pt)))
  place(left + top, dx: 5.6mm, dy: 16.6mm, line(length: 27mm, stroke: 0.6pt + ink))
})
// Idea 4, and question 5: steps with numbers.
#let steps(..items, size: 8.8pt, gap: 1.5mm) = {
  set text(size: size)
  set par(leading: 0.5em)
  grid(columns: (4.4mm, 1fr), row-gutter: gap, align: (left + top, left + top),
    ..items.pos().enumerate().map(((i, s)) => (mono(str(i + 1), size: size - 0.4pt, weight: 700, fill: c.deep), s)).flatten())
}
// One of the four ideas in the worked example.
#let idea(n, name, says, pic) = block(width: 100%, height: 100%, stroke: 0.7pt + rule-grey, radius: 3pt, inset: (x: 7pt, top: 5pt, bottom: 4pt), {
  set text(size: 9.2pt)
  set par(leading: 0.5em)
  [#box(width: 4.6mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))#text(weight: 700, size: 10pt, fill: c.deep, name) #h(1pt) #says]
  v(1fr)
  align(center, pic)
  v(1fr)
})
// Question 4: six parts, and an arrow from each part to the part that waits for it.
#let P = D.q4
#assert(P.map(p => p.letter) == ("A", "B", "C", "D", "E", "F") and P.at(3).waits == ("C",) and P.at(4).waits == ("A", "B") and P.at(5).waits == ("D", "E"), message: "the arrows of question 4 are drawn for these waits")
#let plan-pic = box(width: 158mm, height: 27mm, {
  let nd(x, y, w, p) = place(top + left, dx: x, dy: y, box(width: w, height: 6.4mm, fill: white, stroke: 0.6pt + ink, radius: 1.6pt, inset: (x: 2.2mm), align(left + horizon, text(size: 8.4pt)[#text(weight: 700, fill: c.deep, p.letter) #h(1.5pt) #p.part #h(1fr) #text(weight: 700)[#p.minutes]])))
  nd(0mm, 0mm, 46mm, P.at(0))
  nd(0mm, 10.3mm, 46mm, P.at(1))
  nd(0mm, 20.6mm, 46mm, P.at(2))
  nd(58mm, 5.15mm, 50mm, P.at(4))
  nd(58mm, 20.6mm, 50mm, P.at(3))
  nd(120mm, 12.9mm, 38mm, P.at(5))
  arrow(46mm, 3.2mm, 58mm, 7.3mm)
  arrow(46mm, 13.5mm, 58mm, 9.4mm)
  arrow(46mm, 23.8mm, 58mm, 23.8mm)
  arrow(108mm, 8.35mm, 120mm, 15mm)
  arrow(108mm, 23.8mm, 120mm, 17.2mm)
})
// Question 5: the steps that the cousins follow.
#let trolley-steps = block(width: 100%, stroke: 0.8pt + ink, radius: 2pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 6pt, y: 3.4pt), below: 0pt, cond([LOADING THE TROLLEY #h(3pt)·#h(3pt) PLATE: MAX #D.q5.plate KG], weight: 700, size: 7.2pt, fill: white, track: 0.06em))
  block(width: 100%, inset: (x: 6pt, y: 5pt), steps(
    [Start a trip with a load of 0 kg.],
    [Take the next box in the row.],
    [If the load and the box together are at most #D.q5.plate kg, put the box on and go to step~5.],
    [Otherwise send the trip up. Start a new trip with this box.],
    [If boxes are left in the row, go to step~2. Otherwise send the trip up.]))
})
// Question 7: the lift from inside, with the longest line that fits in it.
#let lift-pic = box(width: 43mm, height: 41mm, {
  let s = 12.4mm
  let (w, d, hi) = (float(D.q7.wide) * s, float(D.q7.deep) * s, float(D.q7.high) * s)
  let (ox, oy) = (10.5mm, 36mm)
  let (kx, ky) = (d * 0.52, d * 0.36)
  seg(ox + kx, oy - ky, ox + kx + w, oy - ky, paint: rule-grey)
  seg(ox + kx, oy - ky, ox + kx, oy - ky - hi, paint: rule-grey)
  seg(ox, oy, ox + kx, oy - ky, paint: rule-grey)
  place(top + left, dx: ox, dy: oy - hi, rect(width: w, height: hi, stroke: 0.8pt + ink))
  seg(ox, oy - hi, ox + kx, oy - hi - ky, thick: 0.8pt)
  seg(ox + w, oy - hi, ox + w + kx, oy - hi - ky, thick: 0.8pt)
  seg(ox + kx, oy - hi - ky, ox + w + kx, oy - hi - ky, thick: 0.8pt)
  seg(ox + w, oy, ox + w + kx, oy - ky, thick: 0.8pt)
  seg(ox + w + kx, oy - ky, ox + w + kx, oy - hi - ky, thick: 0.8pt)
  seg(ox, oy, ox + w + kx, oy - hi - ky, paint: c.deep, thick: 1.1pt, dash: "dashed")
  let tag(x, y, body, paint: ink) = place(top + left, dx: x, dy: y, box(fill: white, inset: (x: 1pt, y: 0.6pt), text(size: 7.2pt, weight: 600, fill: paint, body)))
  tag(ox + w / 2 - 4.4mm, oy + 0.9mm, [#D.q7.wide m])
  tag(0mm, oy - hi / 2 - 1.6mm, [#D.q7.high m])
  tag(ox + w + kx / 2 + 0.6mm, oy - ky / 2 - 0.4mm, [#D.q7.deep m])
  tag(ox + w / 2 - 1.6mm, oy - hi / 2 - 5.2mm, [#D.q7.line m], paint: c.deep)
})
// Question 8: one face of the block. The top floor and the first flat of each floor have their numbers.
#let block-pic = {
  let (cw, ch, gap) = (9.3mm, 3.15mm, 0.5mm)
  box(width: D.units * cw + (D.units - 1) * gap, height: D.floors * ch + (D.floors - 1) * gap, {
    for f in range(1, D.floors + 1) {
      for u in range(1, D.units + 1) {
        let home = f == D.home_floor and u == D.home_unit
        let named = f == D.floors or u == 1 or home
        place(top + left, dx: (u - 1) * (cw + gap), dy: (D.floors - f) * (ch + gap), box(width: cw, height: ch, fill: if home { c.deep } else { white }, stroke: 0.5pt + ink, radius: 0.6pt,
          align(center + horizon, if named { text(font: "Fira Mono", size: 5pt, weight: if home { 700 } else { 400 }, fill: if home { white } else { ink }, "#" + dd(f) + "-" + dd(u)) })))
      }
    }
  })
}
// Question 9: a plan with its title torn off.
#let torn-plan(cols: none, ..groups) = block(width: 100%, stroke: 0.7pt + rule-grey, fill: white, radius: 1.5pt, above: 0.6em, below: 0.4em, breakable: false, {
  layout(size => {
    let n = 30
    let pts = ((0mm, 0mm), (size.width, 0mm))
    for i in range(n, -1, step: -1) { pts.push((size.width * i / n, if calc.odd(i) { 3.3mm } else { 1.5mm })) }
    box(width: size.width, height: 3.6mm, place(top + left, polygon(fill: pale, ..pts)))
  })
  block(width: 100%, inset: (x: 7pt, top: 2pt, bottom: 6pt), {
    set text(size: 9.2pt)
    set par(leading: 0.5em)
    grid(columns: if cols == none { (1fr,) * groups.pos().len() } else { cols }, column-gutter: 5mm, align: left + top,
      ..groups.pos().map(((head, items)) => [#cond(head, weight: 700, size: 7.6pt, fill: c.deep, track: 0.07em) #v(-1.2mm) #list(..items)]))
  })
})

#let W = D.worked
#assert(W.boxes == 40 and W.a_trip == 8 and W.minutes == 5 and W.trips == 5 and W.time == 25, message: "the worked example: 40 boxes, 8 to a trip, 5 minutes a trip")
#assert(D.turn.boxes == 52 and D.turn.a_trip == 6 and D.q1.people == 4, message: "your turn: 52 boxes on a trolley for 6; four cousins")
#assert(D.q1.row.map(p => p.minutes) == (50, 30, 40, 20) and D.q1.side.map(p => p.minutes) == (50, 30, 40, 20) and D.q1.people == 4, message: "question 1: the same four times")
#assert(D.q2.jobs.len() == 9 and D.q2.lists.len() == 3, message: "question 2: nine jobs on three lists")
#assert(D.q3.len() == 6, message: "question 3: six remarks")
#assert(D.q5.plate == 120 and D.q5.row.len() == 8 and D.q5.fridge == 150 and D.q5.shown.len() == 2, message: "question 5: the plate, eight boxes and a fridge")
#assert(D.q7.high == "2.2" and D.q7.length == "2.4" and D.q7.line == "3.04", message: "question 7: the lift and the two long things")
#assert(D.home == "#10-07" and D.floors == 12 and D.units == 8 and D.flats == 96, message: "question 8: the block and the new household")
#assert(D.q10.cups == 2 and D.q10.washes == 3 and D.q10.minutes == 12, message: "question 10: the numbers that Grandma gives")
#assert(D.q11.sign_ups == 120 and D.q11.team == 6 and D.q11.void_decks == 4 and D.q11.years == 3, message: "question 11: the gotong royong")

#let pages = flat-pages[
#opener(
  before: (("B1.1.1", [a problem, as a card of six parts]),),
  story: [The site opens the same four ideas on a canteen's lunch queue, in lesson B1.1.2.],
  side: {
    v(3.5mm)
    notice([At the lift lobby], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      #W.boxes boxes \ 1 fridge \ 1 sofa, #D.q7.length m long \ 1 curtain rod, #D.q7.length m long \ #D.q1.people cousins who came to help
    ]
  },
  agak: [A household is moving into \#10-07 of Blk 15. Everything it owns stands at the lift lobby, nine floors below its new door. Four cousins have come to help, and each has a different idea of where to start.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Yes or no. Come back after question 7.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) Can one more helper make a job no faster at all?], blank(w: 13mm),
        [(b) Eight boxes fit on the trolley. Are eight boxes always one trip?], blank(w: 13mm),
        [(c) Can a rod of #D.q7.length m ride in a lift that is #D.q7.high m high?], blank(w: 13mm))
    })])

#sec([Like this], [from a heap to a method], note: [Four ideas, one job: #W.boxes boxes to the tenth floor.])
Nobody can think about #W.boxes boxes at once. Each of the four ideas of computational thinking makes the job smaller in its own way, and none of them needs a computer. Here the boxes are all alike. The trolley takes #W.a_trip of them, and a trip up and down takes #W.minutes minutes.
#block(width: 100%, above: 0.7em, below: 0.6em, breakable: false, grid(columns: (1fr, 1fr), rows: (35mm, 33mm), column-gutter: 3.5mm, row-gutter: 3mm,
  idea(1, [Decomposition], [Cut the job into parts with one job each. A part that is still too big is cut again.], tree-pic),
  idea(2, [Pattern recognition], [Find what repeats. Every trip is the same four moves, so one trip is planned and the plan is used again.], cycle-pic),
  idea(3, [Abstraction], [Keep only what changes the answer. To count trips, a box is 1 box. To the movers, a box is its label. What is inside is left out.], label-pic("KITCHEN", "3 of 9", "FRAGILE")),
  idea(4, [Algorithmic design], [Write steps that anyone can follow without asking.], block(width: 100%, steps(
    [Put #W.a_trip boxes on the trolley, or all that are left.],
    [Ride up, unload, ride down.],
    [If boxes are left at the lobby, go to step~1.], gap: 1.3mm)))))
#block(above: 0.5em, below: 0pt)[*The method gives the answer:* #W.boxes ÷ #W.a_trip = #W.trips trips, and #W.trips trips of #W.minutes minutes take #W.time minutes.]
#tint-note([Your turn])[The household finds #(D.turn.boxes - W.boxes) more boxes: #D.turn.boxes in all. The trolley is changed for a smaller one that takes #D.turn.a_trip. \ Trips: #blank(w: 10mm) #h(2mm) Minutes: #blank(w: 10mm) #h(2mm) A cousin says one trip fewer. What did the cousin forget? #blank(w: 40mm) \ Which idea lets a box of books and a box of pillows count as the same? #blank(w: 36mm)]

#page-end()
#sec([Die die must know], [three facts and four words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [The cut decides how many can help.], [Parts that do not wait for each other can go on side by side. A chain of parts that wait cannot be hurried by more hands.]),
    (2, [A model is made for one question.], [Leave out what does not change the answer, and no more than that. A new question may need a new model.]),
    (3, [Steps must need no asking.], [An algorithm says what to do in every case, in words that need no judgement: “over 15 kg”, and not “heavy”.]),
  ).map(((n, a, b)) => block(width: 100%, height: 24mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.7em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *The four ideas.* #h(1mm) *Decomposition:* breaking a problem into smaller parts. #h(1mm) *Pattern recognition:* finding what is alike, in the data or between problems. #h(1mm) *Abstraction:* leaving out the detail that does not matter to the question. #h(1mm) *Algorithmic design:* writing steps that solve the problem.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Two jobs of moving day each have four parts, with the same minutes. In the first job, each part waits for the part before it. In the second, no part waits. Each part is the work of one person.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.2pt)
    ruled((20mm, 1fr, 1fr, 1fr, 1fr, 19mm, 19mm), ([the job], [part 1], [part 2], [part 3], [part 4], [one person], [#D.q1.people people]),
      ([The lorry], ..D.q1.row.map(p => [#p.part #h(1pt) *#p.minutes*]), [], [],
       [Unpacking], ..D.q1.side.map(p => [#p.part #h(1pt) *#p.minutes*]), [], []), row-h: 5.8mm)
  })
  #part("a", m: 2)[Guess which job four people finish sooner: #blank(w: 26mm) #h(1mm) Then fill in the table.]
  #part("b", m: 1)[Finish the sentence. More hands save time only when the parts #blank(w: 50mm)]
  #part("c", m: 1)[A fifth person comes to unpack. Which part should two of them share? #blank(w: 26mm)]
]
#Q(2, parts: true)[
  The household cut the move into nine jobs and shared them out on three lists. Then the gecko got at the lists. Now one job is on two lists, and one job is on no list.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, grid(columns: (47mm, 1fr), column-gutter: 4mm, align: left + top,
    block(width: 100%, fill: pale, radius: 2pt, inset: (x: 6pt, y: 5pt), {
      set text(size: 8.8pt)
      set par(leading: 0.42em)
      cond([THE NINE JOBS], weight: 700, size: 7.4pt, track: 0.07em)
      v(-1.4mm)
      grid(columns: (4mm, 1fr), row-gutter: 0.95mm, ..D.q2.jobs.enumerate().map(((i, j)) => (text(weight: 700, fill: c.deep, str(i + 1)), j)).flatten())
    }),
    {
      pad(top: 1.5mm, grid(columns: (1fr, 1fr, 1fr), column-gutter: 3mm, align: left + top,
        ..D.q2.lists.enumerate().map(((i, l)) => notice(l.who, turn: (0.8deg, -0.6deg, 0.7deg).at(i), fill: c.tint)[
          #set text(size: 8.8pt)
          #set par(leading: 0.45em)
          #l.jobs.join(linebreak())
        ])))
      v(1.2mm)
      part("a", m: 2)[On two lists: job #blank(w: 10mm) #h(3mm) On no list: job #blank(w: 10mm)]
      part("b", m: 1)[What goes wrong on the day with each of the two? #ln(1)]
    }))
]
#Q(3, parts: true)[
  Six remarks at the lift lobby about the same #W.boxes boxes. Each speaker uses one of the four ideas.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    ruled((7mm, 1fr, 46mm), ([], [the remark], [the idea at work]),
      D.q3.enumerate().map(((i, r)) => ([#(i + 1)], [#r], [])).flatten(), row-h: 4.9mm, first: center, lefts: (1,))
  })
  #part("a", m: 2)[Write the idea beside each remark.]
  #part("b", m: 1)[The speaker of remark 4 needs the model of remark 3. Why? #blank(w: 54mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  The whole move has six parts, with their minutes. An arrow leads from a part to a part that waits for it. With enough hands, a part starts as soon as every part that it waits for is done.
  #block(width: 100%, above: 0.7em, below: 0.4em, breakable: false, align(center, plan-pic))
  #part("a", m: 2)[One person alone: #blank(w: 12mm) minutes. With enough hands, the minute at which each part ends: \ A #blank(w: 11mm) #h(2.5mm) B #blank(w: 11mm) #h(2.5mm) C #blank(w: 11mm) #h(2.5mm) D #blank(w: 11mm) #h(2.5mm) E #blank(w: 11mm) #h(2.5mm) F #blank(w: 11mm)]
  #part("b", m: 1)[A helper can halve one part. Halve A: the move ends at minute #blank(w: 12mm) #h(2mm) Halve B: #blank(w: 12mm)]
  #part("c", m: 1)[Halving B saves 45 minutes of packing. How many minutes does the move save? Explain. #ln(1)]
]
#Q(5, parts: true)[
  The boxes are not alike after all. The cousins follow the steps below exactly. The row of boxes at the lobby, in kg: #D.q5.row.map(str).join(", ").
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (66mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    trolley-steps,
    {
      set text(size: 9.2pt)
      ruled((1fr, 1.2fr, 1fr, 1.2fr, 1.2fr), ([box], [load before], [fits?], [trips sent], [load after]),
        (..D.q5.shown.map(r => ([#r.box], ha(r.before), ha(r.fits), ha(r.sent), ha(r.after))).flatten(),
         ..D.q5.row.slice(D.q5.shown.len()).map(b => ([#b], [], [], [], [])).flatten()), row-h: 4.9mm, first: center)
    }))
  #part("a", m: 3)[Fill in the table, one row for each box. Trips in all, with the last one: #blank(w: 10mm)]
  #part("b", m: 1)[By the rule of the worked example, the number of trips for eight boxes is #blank(w: 9mm) \ What did its model of a box leave out? #blank(w: 34mm)]
  #part("c", m: 1)[A fridge of #D.q5.fridge kg joins the row. Which step puts it on a trolley made for #D.q5.plate kg? Step #blank(w: 9mm) \ Write the step that the cousins lack. #ln(1)]
]
#Q(6, parts: true)[
  The steps of question 5 take the boxes as they come. Nothing says that the boxes must go up in that order.
  #part("a", m: 2)[Take the same eight boxes up in three trips. Write the weights of the boxes on each trip. \ Trip 1: #blank(w: 36mm) #h(2mm) Trip 2: #blank(w: 36mm) #h(2mm) Trip 3: #blank(w: 36mm)]
  #part("b", m: 1)[Can two trips ever be enough? Give a reason with numbers. #ln(1)]
]

#page-end()
#Q(7, parts: true)[
  #grid(columns: (1fr, 43mm), column-gutter: 5mm, align: (left + top, right + top),
    [Inside, the lift of Blk 15 is #D.q7.wide~m wide, #D.q7.deep~m deep and #D.q7.high~m high. The longest straight line that fits in it runs from a bottom corner to the far top corner: #D.q7.line~m. The curtain rod and the sofa are both #D.q7.length~m long. *Model 1* keeps one number of the lift: its height. *Model 2* keeps the longest line, and takes a thing to be as thin as a line.
      #block(width: 100%, above: 0.7em, below: 0.2em, breakable: false, {
        set text(size: 9.3pt)
        ruled((24mm, 1fr, 1fr, 32mm), ([], [model 1 says], [model 2 says], [on the day]),
          ([curtain rod], [], [], [it rides],
           [sofa], [], [], [it does not go in]), row-h: 6mm)
      })],
    lift-pic)
  #part("a", m: 1)[Fill in the table with “can” or “cannot”.]
  #part("b", m: 2)[Circle the two answers that the day proved wrong. What did each model leave out? \ Model 1: #blank(w: 58mm) #h(2mm) Model 2: #blank(w: 58mm)]
  #part("c", m: 1)[One model gives the right answer for the sofa. Is its reason right? Explain. #ln(1)]
]
#land(3)
#Q(8, parts: true)[
  #grid(columns: (79mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    { v(0.8mm); block-pic },
    [Blk 15 has #D.floors floors, with #D.units flats in a row on each. Before it drills on Saturday, the household at #D.home writes a note to every flat that shares a wall, a floor or a ceiling with it.
      #part("a", m: 1)[The four notes go to: \ #blank(w: 15.5mm) #h(1mm) #blank(w: 15.5mm) #h(1mm) #blank(w: 15.5mm) #h(1mm) #blank(w: 15.5mm)]
      #part("b", m: 1)[A rule for flat _u_ on floor _f_. \ Above it: floor #blank(w: 11mm) flat #blank(w: 11mm) \ Beside it: flats #blank(w: 11mm) and #blank(w: 11mm)]])
  #part("c", m: 1)[At the edges of the block, some of these flats do not exist. \ Notes that \#12-08 writes: #blank(w: 9mm) #h(3mm) Flats in the block that write only two notes: #blank(w: 9mm)]
  #part("d", m: 1)[Name another grid in which the same rule finds a neighbour. #blank(w: 54mm)]
]
#Q(9, parts: true)[
  A plan is pinned to the notice board of Blk 15. Somebody has torn its title off.
  #torn-plan(cols: (1.15fr, 1.3fr, 0.8fr),
    ([BEFORE THE DAY], ([book the pit at the park], [buy charcoal, food and drinks], [marinate the chicken overnight])),
    ([ON THE DAY], ([carry everything from the car park], [light the charcoal 30 minutes early], [cook and eat])),
    ([AFTER], ([#box(width: 100%, height: 4.4mm, stroke: (bottom: 0.6pt + ink))],)))
  #part("a", m: 1)[Work backwards from the parts. What is the job? #blank(w: 50mm)]
  #part("b", m: 1)[One part is missing under AFTER. Write it on the plan.]
  #part("c", m: 1)[Two parts of BEFORE THE DAY cannot go on side by side. Which two, and why? #ln(1)]
]

#page-end()
#Q(10, parts: true)[
  Grandma tells a cousin how to cook rice. The cousin knows what she means. A stranger does not.
  #bubble(w: 118mm)[“Wash the rice a few times. Add water, agak-agak, up to the first joint of your finger. Cook until done.”]
  #part("a", m: 1)[Underline three places where a stranger must ask or guess.]
  #part("b", m: 2)[Grandma's numbers: #D.q10.washes washes, #D.q10.water_for_a_cup cups of water to a cup of rice, #D.q10.minutes minutes on low heat after the water boils. Write steps for a stranger who cooks #D.q10.cups cups, with a number or a test in each. #lines(3, gap: 6.6mm)]
  #part("c", m: 1)[A simple rice cooker has no clock. It stops when the pot gets hotter than boiling water: the water is gone. Which of Grandma's words does this test replace? #blank(w: 30mm)]
]
#land(4)
#Q(11, parts: true)[
  An estate holds a gotong royong each year: a morning on which neighbours do a job together. This year about #D.q11.sign_ups residents sign up on paper to repaint the benches of #D.q11.void_decks void decks. The organizers make the teams by hand. The town council wants a program that makes them from the sign-ups.
  #part("a", m: 2)[Describe how decomposition could be used to plan this program. #lines(2, gap: 6.6mm)]
  #part("b", m: 2)[A sign-up keeps a resident's name, block and age group. State one detail of a resident that it leaves out, and explain why this is an abstraction and not a mistake. #lines(2, gap: 6.6mm)]
  #part("c", m: 2)[The sign-ups of the last #D.q11.years years are kept. Describe how pattern recognition could help. #lines(2, gap: 6.6mm)]
  #part("d", m: 3)[Each team has #D.q11.team people, with at least one adult. Outline an algorithm that makes the teams. #lines(3, gap: 6.6mm)]
]

#sec([Jio a friend], [set your own question])
Your question: a job of at least five parts, at home or at school. A friend cuts it into parts and marks those that can go on side by side. Cover your own cut, then compare. Both can be right.
#jio-box(q-lines: 2, a-lines: 2)

#page-end()
#sec([Knock next door], [other points of view], note: [The same boxes look different from each flat. Knock on at least two doors.])
#K(2)[The label of the worked example keeps three things about a box. The cousins at the lift want its weight as well, and Grandma wants to know which boxes to open tonight. There is room for one more field.][#grid(columns: (37mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  label-4,
  [Write your choice on the label. \ What can the one who goes without do instead? #ln(1)])]
#K(8)[Three households moved into Blk 15. Before the first box came in, one rolled a pineapple across the floor: in Hokkien it is _ong lai_, “prosperity comes”. One boiled milk until it spilled over. One gave thanks in prayer, then shared a meal with family and friends. What is the same in all three? #ln(1) Which two of the four ideas did you just use? #blank(w: 38mm) and #blank(w: 38mm)][]
#K(9)[A cousin says of another row of boxes: “I tried 20 ways to load them, and none took fewer than five trips. So five is the fewest.” Is the cousin's finding a pattern or a proof? #blank(w: 24mm) \ What would prove that five is the fewest?][#ln(1)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([Decomposition means doing the parts one after another.], [The best model keeps every detail.], [An algorithm must be written in a programming language.], line-gap: 6.6mm, gap: 0.7em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Name the idea, then tie it to the scenario: which parts, which pattern, which detail, which steps.],
      [For abstraction, say what is kept, what is left out, and for which question.],
      [For an algorithm, number the steps. Say when it repeats and when it stops.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      On the notice board: “FOR SALE: sofa, #D.q7.length m, like new. Never been past the lift lobby.”
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from the flats])
    M("B2.3.3")[In a loop, a step is written once and runs many times. Which idea finds the step that repeats? #blank(w: 28mm)]
    v(0.6mm)
    M("B2.3.4")[There, you call `plural` without reading its body. Which idea is at work? #blank(w: 28mm)]
    v(0.6mm)
    M("A2.3.3")[A long message is cut into packets with numbers, as a box says “3 of 9”. Name the idea, and one thing that the numbers tell the receiver. \ #blank(w: 27mm) #h(2mm) #blank(w: 36mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[There, the four ideas go out to work.]
]

#let key = keyplan(
  doors-note: [Doors \#04, \#05 and \#07 opened at Playground 1. The other four open at Playground 3 and 4.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the four ideas and Landing 1.
      + Homework: Landings 2 and 3, marked on the site.
      + Next lesson, 20 minutes: Landing 4 against the clock, then two doors.
    ]
    kp([Play it out], [before the method])[Each group moves a class set of 30 books to the next room with one tray that takes 8. It writes its steps first, and then follows them to the letter. Count the trips, and compare them with the rule.]
    kp([Two speeds], [same unit])[*More time:* cut paper strips to the minutes of question 4, and lay the strips that do not wait side by side. \ *Flying:* write a row of ten boxes for another pair. Find the fewest trips, and give the reason why no loading takes fewer.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
