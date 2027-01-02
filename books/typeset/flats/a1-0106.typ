// Blk 1 #01-06: pipelining in multi-core processors. Its plan is blueprint/maps/a1-0106.json. The flat has no code.
// The rounds of the relay and the instructions in a core are played by code/relay.py, and code/make_a1_0106_data.py
// writes what the pages print. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.1.6", compact: true)
#let D = json("../gen/a1-0106.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let ha(x) = hand(size: 9.6pt, str(x))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)

// ---------- the one grid of this flat: a row for each bucket, a column for each whistle ----------
// The four stations have four shades, from white to dark, so that they differ on a grey copy as well.
#let shades = (white, c.tint, color.mix((c.tint, 50%), (c.main, 50%)), c.deep)
#let court = ("F", "R", "P", "C")
#let core = ("F", "D", "E", "W")
#let stage(i, says, size: 8.6pt) = cond(says.at(i), weight: 700, size: size, fill: if i == 3 { white } else { ink })
#let chip(i, says) = box(width: 4.6mm, height: 4.2mm, baseline: 0%, fill: shades.at(i), stroke: 0.5pt + ink, align(center + horizon, stage(i, says, size: 7.8pt)))
// names: the rows. rows: what is printed, as relay.py returns it. from: the first station of a lane that has fewer.
// label: what stands in front of a row
#let pipe(names, wide, rows: (), says: court, w: 7mm, hgt: 4.9mm, name-w: 15mm, head: [whistle], from: 0, mark: none, label: n => if type(n) == int { [bucket #n] } else { n }) = {
  let cell-of(name, i) = {
    let r = rows.find(r => r.name == name)
    let v = if r == none { none } else { r.cells.at(str(i), default: none) }
    if v == none { [] } else if v == "." { text(size: 11pt, weight: 700, sym.dot.c) } else if v == "x" { text(size: 10pt, sym.times) } else { table.cell(fill: shades.at(v + from), stage(v + from, says)) }
  }
  box(width: name-w + wide * w, {
    table(columns: (name-w,) + (w,) * wide, rows: (4.6mm,) + (hgt,) * names.len(), inset: 0pt, align: (x, y) => (if x == 0 { left } else { center }) + horizon,
      stroke: (x, y) => if x == 0 { (bottom: 0.5pt + rule-grey) } else { 0.5pt + rule-grey },
      table.header(text(size: 7.8pt, fill: soft-ink, head), ..range(1, wide + 1).map(i => text(size: 7.8pt, weight: if i == mark { 700 } else { 400 }, fill: if i == mark { ink } else { soft-ink }, str(i)))),
      ..names.map(n => (text(size: 8.8pt, label(n)), ..range(1, wide + 1).map(i => cell-of(n, i)))).flatten())
    if mark != none { place(top + left, dx: name-w + (mark - 1) * w, rect(width: w, height: 4.6mm + hgt * names.len(), stroke: 1.5pt + ink)) }
  })
}
#let beside(grid-of, parts) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: 5mm, align: left + top, grid-of, { v(1mm); parts }))
#let caption(body) = block(below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))

// ---------- the relay, seen from the side at the whistle that the worked example frames ----------
#let seg(x1, y1, x2, y2, paint: ink, thick: 0.8pt) = place(top + left, line(start: (x1, y1), end: (x2, y2), stroke: (paint: paint, thickness: thick, cap: "round")))
#let person(x, ground, shirt: white, arm: none, arm2: none) = {
  for s in (-1.1mm, 1.1mm) { seg(x + s, ground - 7mm, x + s, ground, thick: 1.1pt) }
  place(top + left, dx: x - 2.3mm, dy: ground - 14.6mm, rect(width: 4.6mm, height: 8.2mm, radius: (top: 1.5mm, bottom: 0.4mm), fill: shirt, stroke: 0.8pt + ink))
  place(top + left, dx: x - 1.85mm, dy: ground - 18.8mm, circle(radius: 1.85mm, fill: white, stroke: 0.8pt + ink))
  for a in (arm, arm2) { if a != none { seg(x + a.at(0), ground - 13.2mm, x + a.at(1), ground + a.at(2), thick: 1.3pt) } }
}
#let bucket(x, y, n, turn: 0deg, wet: true) = place(top + left, dx: x - 3mm, dy: y - 5.6mm, rotate(turn, origin: center, box(width: 6mm, height: 5.6mm, {
  place(top + left, dx: 0.5mm, dy: -2.2mm, curve(stroke: 0.7pt + ink, curve.move((0mm, 2.2mm)), curve.cubic((0.6mm, -0.5mm), (4.4mm, -0.5mm), (5mm, 2.2mm))))
  place(top + left, polygon(fill: if wet { rgb("#d9e8f5") } else { white }, stroke: 0.8pt + ink, (0mm, 0mm), (6mm, 0mm), (5mm, 5.6mm), (1mm, 5.6mm)))
  place(center + horizon, dy: 0.2mm, text(size: 8pt, weight: 700, str(n)))
})))
#let W = D.worked
#let tv-pic = box(width: 68mm, height: 24mm, {
  for i in range(4) {
    let x = i * 17.4mm
    place(top + left, dx: x, rect(width: 15.8mm, height: 12.4mm, radius: 1.2mm, fill: white, stroke: 0.8pt + ink))
    place(top + left, dx: x + 1.5mm, dy: 1.5mm, cond([CORE #(i + 1)], weight: 700, size: 7.2pt, track: 0.05em))
    for j in range(4) { place(top + left, dx: x + 1.1mm + j * 3.4mm, dy: 5.8mm, box(width: 3.4mm, height: 4.8mm, fill: shades.at(j), stroke: 0.5pt + ink, align(center + horizon, stage(j, core, size: 7.2pt)))) }
    seg(x + 7.9mm, 12.4mm, x + 7.9mm, 16.4mm, thick: 1.6pt)
  }
  place(top + left, dy: 16.4mm, rect(width: 68mm, height: 6.4mm, radius: 1.2mm, fill: pale, stroke: 0.8pt + ink, align(center + horizon, cond([RAM], weight: 700, size: 8pt, track: 0.05em))))
})
#let scene = box(width: 76mm, height: 36.4mm, {
  let g = 26.6mm
  let at(i) = i * 19mm
  let water = rgb("#7fb0d8")
  place(top + left, dy: g, line(length: 76mm, stroke: 0.9pt + ink))
  // the tap, and bucket 4 under it
  seg(2mm, g, 2mm, g - 15mm, thick: 2.2pt)
  seg(2mm, g - 15mm, 6.6mm, g - 15mm, thick: 2.2pt)
  seg(6.6mm, g - 15mm, 6.6mm, g - 13mm, thick: 2.2pt)
  seg(3.2mm, g - 16.8mm, 5.4mm, g - 16.8mm, thick: 1.4pt)
  seg(4.3mm, g - 16.8mm, 4.3mm, g - 15mm, thick: 1pt)
  seg(6.6mm, g - 12mm, 6.6mm, g - 6.4mm, paint: water, thick: 2pt)
  bucket(6.6mm, g, 4)
  person(13.6mm, g, shirt: shades.at(0), arm: (-1.6mm, -7.6mm, -16mm))
  // the card of bucket 3
  person(at(1) + 5.4mm, g, shirt: shades.at(1), arm: (1.6mm, 4.6mm, -15mm))
  place(top + left, dx: at(1) + 9.4mm, dy: g - 20mm, rect(width: 5mm, height: 6mm, radius: 0.5mm, fill: white, stroke: 0.8pt + ink, inset: 1mm, { for i in range(3) { place(top + left, dy: 0.5mm + i * 1.3mm, line(length: if i == 2 { 1.7mm } else { 3mm }, stroke: 0.6pt + soft-ink)) } }))
  bucket(at(1) + 12mm, g, 3)
  // bucket 2 goes into the tub
  person(at(2) + 4.4mm, g, shirt: shades.at(2), arm: (1.6mm, 5mm, -11.6mm), arm2: (1.4mm, 5mm, -10mm))
  bucket(at(2) + 9mm, g - 9mm, 2, turn: 62deg)
  seg(at(2) + 12.4mm, g - 9.4mm, at(2) + 12.9mm, g - 4.6mm, paint: water, thick: 2pt)
  place(top + left, dx: at(2) + 8.4mm, dy: g - 4.8mm, polygon(fill: white, stroke: 0.9pt + ink, (0mm, 0mm), (9mm, 0mm), (8mm, 4.8mm), (1mm, 4.8mm)))
  // the mark of bucket 1
  person(at(3) + 4.4mm, g, shirt: shades.at(3), arm: (1.6mm, 6.4mm, -14.6mm))
  seg(at(3) + 9mm, g, at(3) + 10.4mm, g - 8mm, thick: 1pt)
  seg(at(3) + 17mm, g, at(3) + 15.6mm, g - 8mm, thick: 1pt)
  place(top + left, dx: at(3) + 7.4mm, dy: g - 20mm, rect(width: 11.2mm, height: 12mm, radius: 0.6mm, fill: ink, stroke: 0.8pt + ink))
  place(top + left, dx: at(3) + 9mm, dy: g - 18.6mm, { set par(leading: 0.45em); text(size: 7pt, weight: 600, fill: white)[tub A \ mark 1] })
  bucket(at(3) + 13mm, g, 1, wet: false)
  // the stations, and the stages of the machine
  for (i, n) in D.game.enumerate() {
    place(top + left, dx: at(i) + 0.4mm, dy: g + 1.5mm, { set par(leading: 0.5em); [#chip(i, court) #cond(upper(n), weight: 700, size: 8.6pt, track: 0.04em) \ #cond([#sym.eq #D.chip.at(i)], weight: 600, size: 8.6pt, fill: c.deep)] })
  }
})
// the other team: one bucket at a time
#let strip = {
  let w = (178mm - 15mm) / W.one
  table(columns: (15mm,) + (w,) * W.one, rows: (4.2mm, 4.8mm), inset: 0pt, align: (x, y) => (if x == 0 { left } else { center }) + horizon,
    stroke: (x, y) => if x == 0 { none } else { 0.5pt + rule-grey },
    table.cell(rowspan: 2, text(size: 8.8pt)[*team A*]), ..range(1, W.n + 1).map(b => table.cell(colspan: 4, text(size: 7.8pt, fill: soft-ink)[bucket #b])),
    ..range(W.one).map(i => table.cell(fill: shades.at(calc.rem(i, 4)), stage(calc.rem(i, 4), court, size: 7.8pt))))
}

#assert(W.n == 6 and W.end == 9 and W.one == 24 and W.picture == 4, message: "the worked example: six buckets, done at whistle 9 and at whistle 24, drawn at whistle 4")
#assert(D.turn.n == 8 and D.turn.look == 6, message: "your turn: eight buckets, looked at in whistle 6")
#assert(D.q1.stations == (4, 3) and D.q1.n == 4, message: "question 1: four buckets, four stations or three")
#assert(D.q2.n == (1, 3, 9, 117) and D.q2.shown.n == 3, message: "question 2: four rounds, and the second is filled in")
#assert(D.q5.card == "red 2" and D.q5.red.len() == 4 and D.q5.blue.len() == 2, message: "question 5: the card hangs on red 2")
#assert(D.q6.as_it_stands == 13 and D.q6.best == 9, message: "question 6: whistle 13 as the line stands, whistle 9 at best")
#assert(D.q7.n == 12 and D.q7.one_lane == 15 and D.q7.shares == ((6, 6), (9, 3)), message: "question 7: twelve buckets")
#assert(D.q10.ghz == 2 and D.q10.stages == 4 and D.q10.cores == 4, message: "question 10: 2 GHz, four stages, four cores")
#assert(D.door1 == (300, 200, 250, 100) and D.door3 == 41 and D.door5.map(s => s.at(1)) == (2, 3, 6, 4), message: "the doors")

#let pages = flat-pages[
#opener(
  before: (("A1.1.5", [fetch, decode and execute]), ("A1.1.1", [instructions, registers and cores])),
  story: [The site overlaps the steps of a canteen queue, in lesson A1.1.6.],
  side: {
    v(3.5mm)
    notice([Rules of the relay], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 Nobody moves before the whistle. \ 2 Nobody waters the caller. \ 3 See rule 2.
    ]
  },
  agak: [In the water relay of the telematch, a bucket goes through four stations, with one player at each. *Fill* it at the tap. *Read* its card. *Pour* it into the tub that the card names. *Chalk* the tub's new mark on the board. Each station takes one whistle.

    Two teams have six buckets each. Team A fills a bucket when the one before it is done. Team B fills a bucket at every whistle.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) At which whistle are the six buckets of team A done?], blank(w: 13mm),
        [(b) And the six buckets of team B?], blank(w: 13mm),
        [(c) How many whistles does *one* bucket of team B need?], blank(w: 13mm))
    })])

#sec([Like this], [from one at a time to overlapped], note: [Team B at whistle #W.picture, on the court and in the grid.])
#block(width: 100%, above: 0.7em, below: 0.6em, breakable: false, grid(columns: (76mm, 1fr), column-gutter: 4mm, align: (left + top, right + top),
  scene,
  pipe(range(1, W.n + 1), W.end, rows: W.rows, w: 9mm, hgt: 5.3mm, mark: W.picture)))
#block(width: 100%, above: 0.5em, below: 0.6em, strip)
Team A has one bucket on its way at a time: #W.n × 4 = #W.one whistles. In team B the first bucket needs 4 whistles, and then one more is done at every whistle: 4 + #(W.n - 1) = #W.end. Read along a row: *each bucket of team B still takes 4 whistles.* None went faster. More of them were on their way at once.
#block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, {
  set text(size: 9.3pt)
  ruled((58mm, 1fr), ([on the court], [in the computer]), (
    [a bucket, and one whistle], [an instruction, and one *clock cycle*],
    [a bucket sent off at every whistle], [*pipelining*: the stages of different instructions overlap],
    [the buckets done in a certain time], [*throughput*: the instructions finished in a certain time],
    [a lane with four players of its own], [a *core* with a pipeline of its own]), row-h: 5mm, others: left)
})
#tint-note([Your turn])[Eight buckets. One at a time they are done at whistle #blank(w: 11mm), overlapped at whistle #blank(w: 11mm). At whistle #D.turn.look of the overlapped round, the card of bucket #blank(w: 9mm) is read.]

#page-end()
#sec([Die die must know], [three facts and four words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [k + (n − 1) cycles, not k × n.], [With k stages, the first of n instructions needs k cycles. Each of the others adds one more.]),
    (2, [More are finished. None is faster.], [Each instruction still goes through every stage. What rises is the throughput: at best, one instruction in every cycle.]),
    (3, [Each core has its own pipeline.], [Cores work at the same time, on different threads or processes. Each keeps the stages of its own pipeline busy.]),
  ).map(((n, a, b)) => block(width: 100%, height: 25mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.7em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *Stall:* a stage waits for something that is not ready. #h(1mm) *Branch:* an instruction, such as an #k("if"), that can send the program to another place. #h(1mm) *Thread:* a part of a program that can run beside other parts. #h(1mm) *Process:* a running program.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The youngest team has a lane of its own. Its buckets are filled before the game, so three stations are left: read, pour and chalk. In both lanes, each station takes one whistle.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, auto), column-gutter: 1fr, align: left + top,
    [#caption[your lane] #pipe(range(1, 5), D.q1.wide.at(0), rows: D.q1.shown.at(0), w: 8mm)],
    [#caption[the lane of the youngest team] #pipe(range(1, 5), D.q1.wide.at(1), rows: D.q1.shown.at(1), w: 8mm, from: 1)]))
  #part("a", m: 2)[Fill in both grids. Bucket 4 is done at whistle #blank(w: 11mm) in your lane, and #blank(w: 11mm) in theirs.]
  #part("b", m: 1)[Each of your four buckets takes one whistle more. Why does your round not take four more? #ln(1)]
]
#Q(2, parts: true)[
  Four stations again. Each takes one whistle, and no bucket waits.
  #beside({
    set text(size: 9.3pt)
    let sh = D.q2.shown
    ruled((38mm, 11.5mm, 11.5mm, 11.5mm, 11.5mm), ([buckets in the round], ..D.q2.n.map(n => [#n])), (
      [whistles, one at a time], [], ha(sh.one), [], [],
      [whistles, overlapped], [], ha(sh.over), [], [],
      [how many times as fast], [], ha(sh.times), [], []), row-h: 5.5mm)
  }, {
    part("a", m: 2)[Fill in the table.]
    part("b", m: 1)[Buckets done in #D.q2.whistles whistles: \ one at a time #blank(w: 10mm), overlapped #blank(w: 10mm)]
  })
  #part("c", m: 1)[Can a round be so long that the overlap is *exactly* four times as fast? Explain. #ln(1)]
]
#Q(3, parts: true)[
  In round 2, card 2 says “up to twice the mark of bucket 1”. It can be read only if that mark went on the board at an earlier whistle. A bucket that waits stays where it is and blocks that station.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, auto), column-gutter: 1fr, align: left + top,
    [#caption[round 1: no card needs a mark] #pipe(range(1, 4), D.q3.end, rows: D.q3.free, w: 8mm)],
    [#caption[round 2: card 2 needs the mark of bucket 1] #pipe(range(1, 4), D.q3.wide, rows: D.q3.shown, w: 8mm)]))
  #part("a", m: 2)[Fill in round 2. Put a dot for each whistle in which a bucket waits.]
  #part("b", m: 1)[Card 3 needs no mark. Why is bucket 3 later in round 2 than in round 1? #ln(1)]
  #part("c", m: 1)[In round 3 that card hangs on bucket 3. Whistles that it waits: #blank(w: 10mm) Done at whistle: #blank(w: 10mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  Now the tub stands behind a low wall. Pouring takes *two* whistles, and the other stations take one. A bucket moves on when the next station is free. Until then it waits where it is.
  #beside(pipe(range(1, 5), D.q4.wide, rows: D.q4.shown, w: 6.4mm), {
    part("a", m: 3)[Fill in the grid. Put a dot for each whistle in which a bucket waits.]
    part("b", m: 1)[The pace is now one bucket every #blank(w: 9mm) whistles. The station that sets it: #blank(w: 18mm)]
  })
  #part("c", m: 1)[One more player may join, at the tap or at the wall, so that two buckets fit there. Your choice: \ #blank(w: 26mm) #h(2mm) The four buckets are then done at whistle #blank(w: 11mm).]
]
#Q(5, parts: true)[
  The players always take the next red bucket, so that no whistle is lost. The gecko hangs a card on red 2: “If this tub is full, go to the blue line.” Nobody knows before red 2 is poured. *It is full.* The red buckets behind red 2 are poured out on the grass, and at the next whistle blue 1 is filled.
  #beside(pipe((..D.q5.red, ..D.q5.blue), D.q5.wide, rows: D.q5.shown), {
    part("a", m: 2)[Fill in the other four rows. A bucket that is poured out gets a cross after its last letter.]
    part("b", m: 1)[Four buckets are done at whistle #blank(w: 9mm). \ Without the card: whistle #blank(w: 9mm).]
    part("c", m: 1)[Next time the tub is *not* full. What does the card cost then, and why? #ln(1)]
  })
]
#Q(6, parts: true)[
  Six buckets stand in a line. Card 2 needs the mark of bucket 1, and card 5 needs the mark of bucket 4. In the order 1, 2, 3, 4, 5, 6 the round ends at whistle #D.q6.as_it_stands. You may change the order, as long as 1 stays ahead of 2, and 4 ahead of 5.
  #part("a", m: 1)[An order that ends at whistle #D.q6.best: #range(6).map(i => blank(w: 9mm)).join(h(2mm))]
  #part("b", m: 1)[No bucket waits if at least #blank(w: 10mm) others stand between it and the one whose mark it needs.]
  #part("c", m: 1)[Only buckets 1, 2 and 3 are left. Their best order: #range(3).map(i => blank(w: 9mm)).join(h(2mm)) #h(1mm) It ends at whistle #blank(w: 10mm).]
]
#Q(7, parts: true)[
  “Two lanes, so half the time,” says the caller. In one lane, twelve buckets are done at whistle #D.q7.one_lane. The second lane has four players of its own. A tap fills one bucket a whistle. If the lanes share a tap, they take turns.
  #beside({
    set text(size: 9.3pt)
    let (e, u) = D.q7.shares
    ruled((8mm, 21mm, 21mm, 24mm, 30mm), ([], [lane 1], [lane 2], [taps], [all done at whistle]), (
      [*A*], [#e.at(0) buckets], [#e.at(1) buckets], [one each], [],
      [*B*], [#u.at(0) buckets], [#u.at(1) buckets], [one each], [],
      [*C*], [#e.at(0) buckets], [#e.at(1) buckets], [one for both], []), row-h: 5.5mm)
  }, {
    part("a", m: 3)[Fill in the last column.]
    part("b", m: 1)[Does A, B or C halve the time? #blank(w: 12mm)]
  })
  #part("c", m: 1)[One of the three gains nothing from its second lane. Which one, and what holds it back? #ln(1)]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  Three students describe a *core*, but they think of the court. Mend each sentence.
  #part("a", m: 1)[“An instruction that is thrown away after a branch is lost, like water on the grass.” #ln(1)]
  #part("b", m: 1)[“A stage that has nothing to do in a cycle helps the stage beside it.” #ln(1)]
  #part("c", m: 1)[“A processor with four cores is one lane with four players.” #ln(1)]
]
#Q(9, parts: true)[
  Four instructions run in one core. #k("R1") to #k("R8") are registers. An instruction can be decoded only after every result it uses has been written back, in an earlier cycle. Until then it stays in the fetch stage.
  #block(width: 100%, above: 0.7em, below: 0.3em, breakable: false, pipe(D.q9.code.map(i => i.n), D.q9.wide, rows: D.q9.shown, says: core, w: 9.6mm, name-w: 42mm, head: [clock cycle],
    label: n => [#text(weight: 700, fill: c.deep, str(n)) #h(3mm) #mono(D.q9.code.at(n - 1).says, size: 8.8pt)]))
  #part("a", m: 1)[Instruction #blank(w: 9mm) uses a result of instruction #blank(w: 9mm), and #blank(w: 9mm) uses a result of #blank(w: 9mm).]
  #part("b", m: 2)[Fill in the grid, with a dot for each stall. All four are finished in cycle #blank(w: 11mm).]
  #beside(pipe(range(1, 5), D.q9.wide - 3, says: core, w: 8.4mm, name-w: 25mm, head: [new order], label: n => []), {
    part("c", m: 2)[A compiler may change the order if every result stays the same. Swap two instructions, and fill in the new grid. All four finish in cycle #blank(w: 10mm).]
  })
]

#Q(10, parts: true)[
  The clock of a core runs at #D.q10.ghz GHz. That is #D.q10.ghz billion cycles a second, so one cycle takes 0.5 ns. Each instruction goes through four stages of one cycle each, and nothing stalls.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    ruled((1fr, 46mm, 52mm), ([], [one instruction takes], [finished in a second, at best]), (
      [one core without a pipeline#blank(w: 0mm)], [#blank(w: 14mm) ns], [#blank(w: 14mm) billion],
      [one core with a pipeline#blank(w: 0mm)], [#blank(w: 14mm) ns], [#blank(w: 14mm) billion],
      [four cores, each with a pipeline#blank(w: 0mm)], [#blank(w: 14mm) ns], [#blank(w: 14mm) billion]), row-h: 6.4mm)
  })
  #part("a", m: 3)[Fill in the table.]
  #part("b", m: 1)[An advertisement says: “Our pipeline makes every instruction four times as fast.” Write it again, so that it is true. #ln(1)]
  #part("c", m: 1)[A program has a single thread. At best, the four cores finish #blank(w: 11mm) billion of its instructions a second. Why not more? #ln(1)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 68mm), column-gutter: 6mm, align: (left + top, right + top),
    [A smart television has a processor with four cores. Each core has a pipeline with the stages fetch, decode, execute and write-back. While a film plays, the processor prepares the pictures, plays the sound, draws the subtitles and keeps the menu ready for the remote control.],
    tv-pic)
  #part("a", m: 2)[Outline what is meant by pipelining in a core. #lines(2, gap: 6.6mm)]
  #part("b", m: 2)[Construct a table that shows three instructions in one pipeline, with the stage of each instruction in every clock cycle. Nothing stalls. #block(width: 100%, height: 25mm, above: 0.6em, below: 0pt, stroke: 0.5pt + rule-grey, radius: 2pt)]
  #part("c", m: 2)[Explain how a branch can reduce the gain from the pipeline. #lines(2, gap: 6.6mm)]
  #part("d", m: 3)[Describe how the four cores, each with its own pipeline, work together while the film plays. #lines(3, gap: 6.6mm)]
]

#sec([Jio a friend], [set your own question])
Put six buckets in a line, and let two cards need a mark from further up the line. A friend looks for the order that ends soonest. Find your own best order first, and keep the grid that proves it.
#jio-box(q-lines: 2, a-lines: 2)

#sec([Knock next door], [other points of view], note: [The same overlap looks different from each flat. Knock on at least two doors.])
#K(1)[The four stages of a new core need #D.door1.map(str).join(", ", last: " and ") ps of work (1,000 ps = 1 ns). One clock drives all four, and each stage must finish within one cycle. \ Shortest cycle: #blank(w: 12mm) ps #h(3mm) One instruction then takes: #blank(w: 13mm) ps \ What could the designers change to make the cycle shorter? #blank(w: 50mm)]

#page-end()
#K(3)[A bird park has two gates, and a core for each gate. For every visitor, the core reads the count in RAM, adds 1 and writes the count back. The count is #D.door3. One visitor comes in at each gate, and now the count is #(D.door3 + 1). Put the steps in an order that does this: A reads, A writes, B reads, B writes. \ #range(4).map(i => blank(w: 21mm)).join(h(3mm)) \ A rule that would stop it: #blank(w: 70mm)]
#K(5)[A health screening has one helper at each of four stations: #D.door5.map(s => [#s.at(0) #s.at(1)]).join(", ") minutes. People follow one another as the buckets do. \ At best, #blank(w: 11mm) people leave in an hour. \ One more helper comes, for this station: #blank(w: 30mm) Now #blank(w: 11mm) people leave in an hour.]
#K(7)[In 2004 a well-known desktop chip cut each instruction into 31 stages. Each stage had little to do, so the clock could run at up to 3.8 GHz. The chips that replaced it in 2006 had 14 stages, two cores and a slower clock. Give two reasons why they could still get more done.][#lines(2, gap: 6.6mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([A pipeline puts several instructions into one stage.], [During a stall, the clock stops.], [The more stages, the faster the processor.], line-gap: 6.6mm, gap: 0.7em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [In a table of a pipeline, the clock cycles go along the top. Each instruction has a row.],
      [Name the stages when you describe the overlap: what happens to three instructions in one cycle?],
      [“Faster” is not enough. Say what rises, and what stays the same.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      Chalked on the board: “Bucket 7 is waiting for bucket 6. Bucket 6 is waiting for lunch.”
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.2")[Two loops each have an #k("if"). One is nearly always true. The other is true at random. Which loop is kinder to a pipeline, and why? \ #blank(w: 68mm)]
    v(0.6mm)
    M("B1.1.2")[Parts of a job wait in a row, or go on side by side. \ The stages of one instruction: #blank(w: 27mm) \ The threads on four cores: #blank(w: 27mm)]
    v(0.6mm)
    M("A1.1.1")[#k("LOAD 12"), #k("SUB 13") and #k("STORE 12") all use the accumulator. In a pipeline, what must #k("SUB 13") wait for? \ #blank(w: 68mm)]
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
#next-door-line[Next door, the power goes and the data stays.]
]

#let key = keyplan(
  doors-note: [The other six open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the relay, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 15 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [play it, before question 1])[Four students stand in a row with six paper cups, each with a card. One drops a counter in, one reads the card aloud, one tips the counter into the bowl on the card, one chalks the new mark. Clap for the whistle. Run the cups one at a time, then one at every clap. The class keeps the grid on the board.]
    kp([Two speeds], [same flat])[*More time:* move real cups for every grid before you write. \ *Flying:* many cores pass a result straight on, before it is written back. Then a card can be read one whistle sooner. Play questions 3 and 9 again with this rule.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
