// Blk 1 #03-03: scheduling. Its plan is blueprint/maps/a1-0303.json. The flat has no code.
// The rows of minutes are played by code/briefings.py, and code/make_a1_0303_data.py writes what the pages print.
// Cells that the learner fills in are left empty here. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.3.3", compact: true)
#let D = json("../gen/a1-0303.json")
#let c = F.colour
#let W = D.worked

#let ha(x) = hand(size: 9.8pt, str(x))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let caption(body) = block(below: 0.4em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))

// ---------- the one drawing of this flat: a row with a cell for each minute of the game master ----------
// Each team has its own shade. The shades of teams that often stand side by side differ on a grey copy as well.
#let shades = (C: c.deep, S: ink, T: c.tint, W: color.mix((c.tint, 50%), (c.main, 50%)), E: white)
#let shade(l) = shades.at(l, default: white)
#let on(l) = if l in ("C", "S") { white } else { ink }
#let letter-of(l, size: 9pt) = cond(l, weight: 700, size: size, fill: on(l), track: 0em)
#let chip(l) = box(width: 4.6mm, height: 4.4mm, baseline: 18%, radius: 0.8mm, fill: shade(l), stroke: 0.6pt + ink, align(center + horizon, letter-of(l, size: 8.4pt)))
// row: the letters that are printed. n: how many cells. unit: what one cell stands for
#let strip(row, n: none, w: 7mm, h: 6.2mm, unit: 1, every: 1, ruler: true) = {
  let n = if n == none { row.len() } else { n }
  let cells = row.clusters()
  let edge = 1.6mm
  let up = if ruler { 3.3mm } else { 0.2mm }
  box(width: n * w + 2 * edge, height: h + up + 0.2mm, {
    if ruler { for i in range(0, n + 1, step: every) { place(top + left, dx: edge + i * w - 5mm, box(width: 10mm, align(center, text(size: 6.9pt, fill: soft-ink, str(i * unit))))) } }
    for i in range(n) {
      let l = cells.at(i, default: none)
      place(top + left, dx: edge + i * w, dy: up, box(width: w, height: h, fill: if l == none { white } else { shade(l) }, align(center + horizon, if l == none { [] } else if l == "." { text(size: 12pt, weight: 700, sym.dot.c) } else { letter-of(l) })))
    }
    for i in range(1, n) {
      let same = i < cells.len() and cells.at(i) == cells.at(i - 1)
      let paint = if same and cells.at(i) in ("C", "S") { white } else if i < cells.len() and not same { ink } else { rule-grey }
      place(top + left, dx: edge + i * w, dy: up, line(length: h, angle: 90deg, stroke: (paint: paint, thickness: if paint == ink { 0.9pt } else { 0.5pt })))
    }
    place(top + left, dx: edge, dy: up, rect(width: n * w, height: h, stroke: 0.9pt + ink))
  })
}
// the time of one team under a row: a dotted line while it waits, a bar while it has the game master
#let track(pieces, l, w: 7mm) = {
  let edge = 1.6mm
  box(width: pieces.last().at(2) * w + 26mm, height: 4.6mm, {
    for (kind, a, b) in pieces {
      let (x, len) = (edge + a * w, (b - a) * w)
      if kind == "turn" { place(top + left, dx: x, dy: 0.8mm, rect(width: len, height: 2.6mm, fill: shade(l), stroke: 0.7pt + ink)) } else {
        place(top + left, dx: x, dy: 2.1mm, line(length: len, stroke: (paint: soft-ink, thickness: 0.9pt, dash: (1.6pt, 1.6pt))))
        place(top + left, dx: x, dy: 0.3mm, box(width: len, height: 3.8mm, align(center + horizon, box(fill: white, inset: (x: 2pt), text(size: 7.8pt)[#if a == 0 [*#l* ]waits #(b - a)]))))
      }
    }
    place(top + left, dx: edge + pieces.last().at(2) * w + 1.4mm, dy: 0.3mm, box(height: 3.8mm, align(horizon, text(size: 7.8pt)[done at minute #pieces.last().at(2)])))
  })
}

// ---------- the court at 8 a.m.: the desk, the game master, five teams ----------
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))
#let player(x, ground, shirt: white, arms: (), legs: true) = {
  if legs { for s in (-1.1mm, 1.1mm) { seg((x + s, ground - 7mm), (x + s, ground)) } }
  for (dx, dy) in arms { seg((x + calc.clamp(dx / 1mm, -1.7, 1.7) * 1mm, ground - 13mm), (x + dx, ground + dy), thick: 1.3pt) }
  at(x - 2.3mm, ground - 14.4mm, rect(width: 4.6mm, height: 8mm, radius: (top: 1.5mm, bottom: 0.4mm), fill: shirt, stroke: 0.8pt + ink))
  at(x - 1.8mm, ground - 18.4mm, circle(radius: 1.8mm, fill: white, stroke: 0.8pt + ink))
}
#let scene = box(width: 119mm, height: 29.6mm, {
  let g = 18.6mm
  seg((0mm, g), (119mm, g), thick: 0.9pt)
  // the desk, with the list of those who wait
  player(6mm, g, shirt: pale, arms: ((4.4mm, -8.4mm),), legs: false)
  at(1mm, g - 7.4mm, rect(width: 15mm, height: 7.4mm, fill: white, stroke: 0.9pt + ink, align(center + horizon, cond([NEXT?], weight: 700, size: 7.6pt, track: 0.06em))))
  // the game master with the loudhailer
  player(26mm, g, shirt: lit, arms: ((6mm, -14.6mm), (4.6mm, -11.4mm)))
  at(31.6mm, g - 17mm, polygon(fill: white, stroke: 0.9pt + ink, (0mm, 1.6mm), (4.4mm, 0mm), (4.4mm, 5mm), (0mm, 3.4mm)))
  for (i, r) in (1.4mm, 2.8mm).enumerate() { seg((37.2mm + i * 1.3mm, g - 14.5mm - r), (37.2mm + i * 1.3mm, g - 14.5mm + r), thick: 0.8pt, paint: soft-ink) }
  let px(i) = 50mm + i * 15.6mm
  // C: a ball in both hands
  player(px(0), g, shirt: shades.C, arms: ((4mm, -12.4mm), (4mm, -9.4mm)))
  at(px(0) + 3.2mm, g - 13.1mm, circle(radius: 2.2mm, fill: lit, stroke: 0.8pt + ink))
  // S: in a sack
  player(px(1), g, shirt: shades.S, arms: ((-3.2mm, -8mm), (3.2mm, -8mm)), legs: false)
  at(px(1) - 3.4mm, g - 8.6mm, polygon(fill: wall, stroke: 0.9pt + ink, (0mm, 0mm), (6.8mm, 0mm), (6mm, 8.6mm), (0.8mm, 8.6mm)))
  // T: a rope
  player(px(2), g, shirt: shades.T, arms: ((-5.4mm, -10.4mm), (-3.6mm, -9.6mm)))
  place(top + left, curve(stroke: 2pt + concrete, curve.move((px(2) - 7.4mm, g - 11.6mm)), curve.line((px(2) + 1mm, g - 9mm)), curve.cubic((px(2) + 5mm, g - 8mm), (px(2) + 4mm, g - 2mm), (px(2) + 6.6mm, g - 0.8mm))))
  // W: a bucket
  player(px(3), g, shirt: shades.W, arms: ((4.6mm, -7.4mm), (-2.6mm, -7.4mm)))
  place(top + left, curve(stroke: 0.7pt + ink, curve.move((px(3) + 2.6mm, g - 4.6mm)), curve.cubic((px(3) + 3.2mm, g - 8.4mm), (px(3) + 6.2mm, g - 8.4mm), (px(3) + 6.8mm, g - 4.6mm))))
  at(px(3) + 2.2mm, g - 4.6mm, polygon(fill: rgb("#d9e8f5"), stroke: 0.8pt + ink, (0mm, 0mm), (5mm, 0mm), (4.2mm, 4.4mm), (0.8mm, 4.4mm)))
  // E: an egg on a spoon
  player(px(4), g, shirt: shades.E, arms: ((4mm, -12mm), (-2.6mm, -7.4mm)))
  seg((px(4) + 3.6mm, g - 11.6mm), (px(4) + 8.4mm, g - 13mm), thick: 1.4pt)
  at(px(4) + 7mm, g - 16mm, ellipse(width: 2.6mm, height: 3.4mm, fill: pale, stroke: 0.8pt + ink))
  for (i, t) in D.games.enumerate() {
    at(px(i) - 7.8mm, g + 1.2mm, box(width: 15.6mm, align(center, { set par(leading: 0.38em, spacing: 0.4em); text(size: 7.9pt)[#chip(t.team) #h(0.5mm) *#t.needs min* \ #t.game] })))
  }
  at(0mm, g + 1.6mm, box(width: 17mm, align(center, { set par(leading: 0.38em); text(size: 7.9pt)[the desk] })))
  at(17.6mm, g + 1.6mm, box(width: 20mm, align(center, { set par(leading: 0.38em); text(size: 7.9pt)[the game \ master] })))
})

// ---------- two devices ----------
#let drone = box(width: 34mm, height: 15mm, {
  let m = 17mm
  for d in (-1, 1) {
    seg((m + d * 4mm, 6.6mm), (m + d * 12mm, 4.6mm), thick: 1.6pt)
    seg((m + d * 12mm, 4.8mm), (m + d * 12mm, 2mm), thick: 1.4pt)
    at(m + d * 12mm - 4.6mm, 0.8mm, ellipse(width: 9.2mm, height: 1.7mm, fill: white, stroke: 0.8pt + ink))
    seg((m + d * 3mm, 9.4mm), (m + d * 5.4mm, 13.6mm), thick: 1.1pt)
    seg((m + d * 3.8mm, 13.6mm), (m + d * 7mm, 13.6mm), thick: 1.1pt)
  }
  at(m - 5mm, 4.6mm, rect(width: 10mm, height: 5mm, radius: 1.8mm, fill: shades.W, stroke: 0.9pt + ink))
  at(m - 1.6mm, 9.4mm, circle(radius: 1.6mm, fill: white, stroke: 0.9pt + ink))
  at(m - 0.6mm, 10.4mm, circle(radius: 0.6mm, fill: ink))
  at(m + 2.6mm, 6.3mm, circle(radius: 0.8mm, fill: lit, stroke: 0.7pt + ink))
})
#let reader = box(width: 27mm, height: 37mm, {
  at(0mm, 0mm, rect(width: 27mm, height: 37mm, radius: 2.2mm, fill: wall-dark, stroke: 0.9pt + ink))
  at(2.6mm, 2.8mm, rect(width: 21.8mm, height: 28mm, fill: white, stroke: 0.7pt + ink))
  at(5mm, 5.4mm, cond([CHAPTER 3], weight: 700, size: 7pt, track: 0.06em))
  for i in range(7) { seg((5mm, 10.4mm + i * 2.4mm), (if i in (3, 6) { 14.6mm } else { 22mm }, 10.4mm + i * 2.4mm), thick: 0.9pt, paint: concrete) }
  at(18.4mm, 27.2mm, text(size: 6.6pt, fill: soft-ink)[41])
  at(11.5mm, 32.4mm, rect(width: 4mm, height: 2.4mm, radius: 1.2mm, fill: white, stroke: 0.7pt + ink))
})

// a complaint signed in a circle: the names stand like the spokes of a wheel
#let circle-letter = box(width: 21mm, height: 21mm, {
  let m = 10.5mm
  at(0mm, 0mm, circle(radius: 10.5mm, fill: white, stroke: 0.7pt + ink))
  at(m - 4mm, m - 4mm, circle(radius: 4mm, fill: none, stroke: 0.6pt + soft-ink))
  for i in range(3) { seg((m - 2.4mm, m - 1.3mm + i * 1.3mm), (m + if i == 2 { 1mm } else { 2.4mm }, m - 1.3mm + i * 1.3mm), thick: 0.6pt, paint: soft-ink) }
  for i in range(12) {
    let a = i * 30deg
    let l = (4.4mm, 3.6mm, 4.9mm, 4mm, 4.6mm).at(calc.rem(i, 5))
    place(top + left, dx: m, dy: m, rotate(a, origin: top + left, reflow: false, box(width: 0pt, height: 0pt, place(top + left, dx: 4.9mm, dy: -0.5mm,
      curve(stroke: (paint: pen, thickness: 0.8pt, cap: "round"), curve.move((0mm, 0.6mm)), curve.cubic((l * 0.15, -0.7mm), (l * 0.25, 1.6mm), (l * 0.42, 0.4mm)), curve.cubic((l * 0.55, -0.8mm), (l * 0.65, 1.5mm), (l, 0.3mm)))))))
  }
})

// the two small tables of the worked example
#let numbers-of(r) = ruled((22mm,) + (7.4mm,) * 5 + (13mm,), ([], ..D.games.map(t => [#t.team]), [average]), (
  [first turn at], ..r.first.map(x => [#x]), [*#r.first_mean*],
  [waiting time], ..r.waits.map(x => [#x]), [*#r.mean*]), row-h: 4.6mm, size: 8.2pt)

#assert(D.games.map(t => (t.team, t.needs)) == (("C", 6), ("S", 1), ("T", 3), ("W", 4), ("E", 2)) and D.all == 16, message: "the worked example: five teams, 16 minutes")
#assert(W.turn == 2 and W.team == "T" and W.turns.done.at(2) == 12 and W.turns.waits.at(2) == 9 and W.turns.first.at(2) == 3, message: "the worked example: team T is done at minute 12")
#assert(W.line.mean == 7.4 and W.turns.mean == 7.6 and W.line.first_mean == 7.4 and W.turns.first_mean == 3.4, message: "the averages of the worked example")
#assert(D.yours.teams == (("T", 3, 0), ("W", 4, 0), ("S", 1, 2)) and D.yours.n == 8, message: "your turn: S comes at minute 2")
#assert(D.q4.numbers == (C: 3, S: 4, T: 2, W: 5, E: 1) and D.q4.late == 4, message: "question 4: the numbers")
#assert(D.q5.semi == 4 and D.q5.age == 5 and D.q5.after == 20 and D.q5.number == 4, message: "question 5: semi-final teams of four minutes")
#assert(D.q6.teams == (("T", 3), ("W", 4), ("C", 6), ("S", 1)), message: "question 6: the four teams")
#assert(D.q7.teams == (("C", 6), ("W", 4), ("T", 3)) and D.q7.one_line == 13, message: "question 7: three teams and three questions")
#assert(D.q9.others == 20 and D.q9.switch == 0.004 and D.q9.slices == (40, 4, 0.4, 0.004) and D.q9.key == 100, message: "question 9: the laptop")
#assert(D.q10.jobs == (("level", 1, 4), ("film", 3, 20), ("lamp", 1, 1000)) and D.q10.long == 30, message: "question 10: the drone")
#assert(D.q11.slice == 100 and D.q11.cell == 50 and D.q11.jobs.map(j => (j.at(0), j.at(2), j.at(3))) == (("I", 0, 350), ("D", 50, 150), ("P", 200, 100)), message: "question 11: the e-reader")
#assert(D.door5.line == "HCHCHC" and D.door5.mixed == 27 and D.door5.first_car == 7 and D.door5.key == 2 and D.door5.wheel == 3, message: "door 5: the key cutter")

#let pages = flat-pages[
#opener(
  before: (("A1.3.1", [the operating system]), ("A1.1.5", [the registers of a core])),
  story: [The site schedules music, a game, a chat and a backup, in lesson A1.3.3.],
  side: {
    v(3.5mm)
    notice([Rules of the desk], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 Time up? Back to the end of the line. \
      2 Done early? The next team starts at once. \
      3 A team that comes just as a turn ends stands *in front of* the team whose turn is over. \
      4 The gecko gets no number.
      #v(0.6mm)
      #text(size: 8pt, fill: soft-ink)[Some books turn rule 3 round. In an exam, say which one you use.]
    ]
  },
  agak: [At 8 a.m. five teams wait for the rules of their games. One game master explains them all. The *desk* decides who is next.
    #block(above: 0.8em, below: 0.6em, scene)
    *Plan A:* one team after the other, in the order of the picture. \ *Plan B:* two minutes each, in turn, again and again.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.7em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.3mm, align: (left + bottom, right + bottom),
        [(a) Plan A: at which minute does team E hear its first word?], blank(w: 13mm),
        [(b) And in plan B?], blank(w: 13mm),
        [(c) In which plan do the teams wait less, on average?], blank(w: 13mm))
      v(0.8mm)
    })])

#sec([Like this], [one game master, two plans], note: [Each cell is one minute of the game master.])
#grid(columns: (102.4mm, 1fr), column-gutter: 3mm, row-gutter: 2mm, align: (left + top, right + top),
  [#caption[A #h(1mm) first come, first served] #strip(W.line.row, w: 6.2mm)], [#v(1.6mm) #numbers-of(W.line)],
  [#caption[B #h(1mm) turns of #W.turn minutes: round robin] #strip(W.turns.row, w: 6.2mm) #v(-2.8mm) #track(W.pieces, W.team, w: 6.2mm)], [#v(1.6mm) #numbers-of(W.turns)])
#block(width: 100%, above: 0.6em, below: 0.7em)[Both plans take #D.all minutes. In plan B, four teams hear a first word sooner, but the average waiting time hardly moves. *What changes is who waits:* team C was done first, and now it is done last.]
#grid(columns: (84mm, 1fr), column-gutter: 4mm, align: top,
  ruled((34mm, 1fr), ([in the computer], [on the court]), (
    [*process*, *core*], [team, game master],
    [*operating system*], [the desk],
    [*scheduler*], [the one at the desk who decides],
    [*ready queue*], [those who wait in line],
    [*time slice* (quantum)], [a turn of #W.turn minutes],
    [*context switch*], [the change of team]), row-h: 4.5mm, size: 8.7pt, others: left),
  ruled((26mm, 1fr, 18mm), ([a time], [what it counts], [T in plan B]), (
    [*turnaround time*], [from coming until done], [12],
    [*waiting time*], [the turnaround time minus the minutes that the team needs], [12 − 3 = 9],
    [*response time*], [from coming until the first turn], [3]), row-h: 9mm, size: 8.7pt, others: left))
#tint-note([Your turn])[#grid(columns: (1fr, auto), column-gutter: 4mm, align: (left + horizon, right + horizon),
  [Turns of 2. T (3 minutes) and W (4) are there at minute 0. S (1) comes at minute 2, just as a turn ends. \ S waits #blank(w: 9mm) minutes. Its turnaround time is #blank(w: 9mm) minutes.],
  strip("", n: D.yours.n, w: 7mm))]

#page-end()
#sec([Die die must know], [three facts and four words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [One core runs one process at a time.], [The others wait. The core changes from one to the next so often that they all seem to run at once.]),
    (2, [Every change costs time.], [The state of one process is saved, and the state of the next is loaded. The state is the program counter and the other registers.]),
    (3, [No rule is best for all.], [If one process starts sooner, another one waits longer. So ask what the device must do in time.]),
  ).map(((n, a, b)) => block(width: 100%, height: 25mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.7em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *Convoy effect:* short processes wait behind a long one. #h(1mm) *Starvation:* a process is ready, and its turn never comes. #h(1mm) *Ageing:* the longer a process waits, the higher its priority. #h(1mm) *Pre-emptive:* a process can be stopped before it is done.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  On the second court the same teams come to the desk in the order S, T, W, E, C. The plan is again first come, first served.
  #beside(strip("", n: D.q1.n, w: 6.2mm), gap: 3mm, {
    v(1mm)
    ruled((15mm,) + (1fr,) * 5 + (12.5mm,), ([team], ..D.q1.order.map(t => [#t]), [average]), ([waits], [], [], [], [], [], []), row-h: 5.8mm, size: 8.6pt)
  })
  #part("a", m: 2)[Fill in the row, the waiting times and their average.]
  #part("b", m: 1)[Team C waits #blank(w: 10mm) minutes more than on the first court, and each other team #blank(w: 10mm) less.]
]
#Q(2, parts: true)[
  Back to the first court: C, S, T, W, E. Everybody has turns, and only the length of a turn is new. A change of team costs nothing yet.
  #block(width: 100%, above: 0.6em, below: 0.3em, grid(columns: (auto, auto), column-gutter: 1fr,
    [#caption[turns of 1 minute] #strip("", n: D.q2.n, w: 4.75mm)], [#caption[turns of 4 minutes] #strip("", n: D.q2.n, w: 4.75mm)]))
  #part("a", m: 2)[Fill in both rows.]
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((1fr,) + (15mm,) * 4, ([length of a turn, in minutes], ..D.q2.lengths.map(n => [#n])), (
    [the last team hears its first word at minute], [], ha(D.q2.shown.last_word), [], [],
    [changes to another team], [], ha(D.q2.shown.changes), [], []), row-h: 5.6mm))
  #part("b", m: 2)[Fill in the table.]
  #part("c", m: 1)[The row for turns of 6 minutes also belongs to another plan. Which one, and why? #ln(1)]
]
#Q(3, parts: true)[
  Now every change costs a minute. The game master writes “where were we?” on a note for one team, walks over, and reads the note of the next team.
  #block(above: 0.6em, below: 0.3em, [#caption[turns of 2 minutes, with changes] #strip(D.q3.given, n: D.q3.n + 2, w: 6mm)])
  #part("a", m: 2)[Fill in the row, with a dot for each change. All five teams are done at minute #blank(w: 11mm).]
  #part("b", m: 1)[With changes, first come, first served ends at minute #blank(w: 9mm), and turns of 1 at minute #blank(w: 9mm).]
  #part("c", m: 2)[“The shorter the time slice, the better,” says a programmer. What gets better for the processes of a computer, and what gets worse? #lines(2, gap: 6.8mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  #grid(columns: (1fr, 62mm), column-gutter: 5mm, align: (left + top, right + top),
    [Today the desk gives out numbers. The smallest number is next: that is *priority scheduling*. A briefing goes on until it is done. Team E plays first and gets number 1. It comes to the desk at minute #D.q4.late.],
    ruled((21mm,) + (1fr,) * 5, ([team], ..D.games.map(t => [#t.team])), ([minutes], ..D.games.map(t => [#t.needs]), [number], ..D.games.map(t => [#D.q4.numbers.at(t.team)]), [comes at], ..D.games.map(t => if t.team == "E" { [#D.q4.late] } else { [0] })), row-h: 4.8mm, size: 8.8pt))
  #beside(strip("", n: D.q4.n, w: 6.6mm), gap: 4mm, { v(1.6mm); part("a", m: 2)[Can it start at once? Fill in the row.] })
  #part("b", m: 1)[What can a better number change: the start of a briefing, its length, or both? #blank(w: 24mm)]
  #part("c", m: 2)[Next time the desk may cut a briefing short if a more urgent team comes. Then team E waits #blank(w: 9mm) minutes, not #blank(w: 9mm), and team C is done at minute #blank(w: 9mm), not #blank(w: 9mm).]
]
#Q(5, parts: true)[
  Team S needs one minute and has number #D.q5.number. A semi-final team needs #D.q5.semi minutes and has number 1. Both are at the desk at minute 0. Every #D.q5.semi minutes another semi-final team comes, also with number 1. Nobody is cut short.
  #part("a", m: 1)[After #D.q5.after minutes, the semi-final teams have had #blank(w: 10mm) minutes, and team S has had #blank(w: 10mm).]
  #part("b", m: 2)[The desk tries *ageing*: for every #D.q5.age full minutes that a team has waited, its number goes down by 1, to 1 at best. If two numbers are the same, the team that came first is next.]
  #block(above: 0.5em, below: 0.3em, inset: (left: 6mm), grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + horizon),
    ruled((34mm,) + (11mm,) * 4, ([at minute], ..D.q5.looks.map(m => [#m])), ([number of team S], [], [], [], []), row-h: 6mm), [Team S starts at minute #blank(w: 10mm).]))
  #part("c", m: 1)[Round robin needs no ageing. Why not? #ln(1)]
]
#Q(6, parts: true)[
  Somebody has wiped the plans off the board, and the rows are left. T (3 minutes), W (4), C (6) and S (1) were all at the desk at minute 0, in this order. Changes cost nothing.
  #block(above: 0.6em, below: 0.3em, grid(columns: (auto, auto, 1fr), column-gutter: 3mm, row-gutter: 1.6mm, align: (left + bottom, left + bottom, left + bottom),
    ..D.q6.rows.enumerate().map(((i, r)) => ([*#("i", "ii", "iii").at(i)*], strip(r, w: 6.2mm, h: 5.4mm, ruler: i == 0), [#blank(w: 48mm)])).flatten()))
  #part("a", m: 3)[Write the plan beside each row. If the teams had turns, say how long a turn was.]
  #part("b", m: 1)[Row i also fits the numbers 1 to 4, used as in question 4. #h(2mm) T #blank(w: 8mm) W #blank(w: 8mm) C #blank(w: 8mm) S #blank(w: 8mm)]
]
#Q(7, parts: true)[
  At minute 0 these stand in line: C (6 minutes), W (4), T (3), and then 1, 2 and 3 with a one-minute question each, such as “Where is the toilet?” Question 1 would wait #D.q7.one_line minutes. So the desk makes *two lines*. Line 1: turns of one minute. Line 2: first come, first served, but only while line 1 is empty.
  #beside(strip("", n: D.q7.n, w: 6.2mm), gap: 3mm, {
    v(1mm)
    part("a", m: 2)[1, 2 and 3 go to line 1, and C and W to line 2. You place T: line #blank(w: 8mm). Fill in your row.]
  })
  #part("b", m: 1)[In your row, team T waits #blank(w: 9mm) minutes. In the other line it would wait #blank(w: 9mm).]
  #part("c", m: 1)[In a computer this is a *multilevel queue*. Tick what belongs in line 1. \ #tick-box show a typed letter #h(3mm) #tick-box copy files at night #h(3mm) #tick-box move the pointer #h(3mm) #tick-box look for viruses]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  A core among its processes is like the game master among the teams, but not in everything. Where is each sentence true? Tick one box or both.
  #let boxes = [#h(1fr) #tick-box #h(1pt) on the court #h(4mm) #tick-box #h(1pt) in a computer]
  #part("a", m: 1)[Somebody or something notes where the work stopped. #boxes]
  #part("b", m: 1)[Those who wait can listen, and learn from the others. #boxes]
  #part("c", m: 1)[Hundreds of changes fit into one second. #boxes]
  #part("d", m: 2)[Put this into the words of the computer: “The game master writes down where team T stopped, walks over to team W, and reads the note of team W.” #lines(2, gap: 6.6mm)]
]
#Q(9, parts: true)[
  One core of a laptop serves a text editor and #D.q9.others other processes. All of them are ready all the time, and they get time slices in turn. A context switch takes #D.q9.switch ms.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((1fr,) + (19mm,) * 4, ([length of a time slice], ..D.q9.slices.map(x => [#x ms])), (
    [the editor waits for its next slice, switches left out (ms)], ha(D.q9.shown.wait), [], [], [],
    [share of the time that goes to switches, about (%)], ha(D.q9.shown.lost), [], [], []), row-h: 6.2mm))
  #part("a", m: 2)[Fill in the table.]
  #part("b", m: 2)[After a key is pressed, the editor must get the core within #D.q9.key ms. The longest of these slices that is short enough: #blank(w: 13mm) ms. Why not simply take the shortest one? #ln(1)]
  #part("c", m: 1)[“Our laptop runs 21 programs on this core at the same moment.” Mend the sentence. #ln(1)]
]
#Q(10, parts: true)[
  #grid(columns: (1fr, 34mm), column-gutter: 5mm, align: (left + top, right + top),
    [A small drone has one core. It can keep itself level. Now its maker lets it film and blink a lamp as well, and gives the three processes numbers. The smallest number is next.], drone)
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((18mm, 1fr, 29mm, 28mm, 16mm), ([process], [what it does], [needs the core for], [how often], [number]), (
    [*level*], [reads the sensors, corrects the motors], [1 ms], [every 4 ms], [1],
    [*film*], [stores the next pictures], [3 ms], [every 20 ms], [2],
    [*lamp*], [switches the lamp on or off], [1 ms], [every 1,000 ms], [3]), row-h: 5.2mm, others: left))
  #part("a", m: 2)[In each second, level needs #blank(w: 10mm) ms, film #blank(w: 10mm) ms and lamp #blank(w: 10mm) ms. So the core is free for #blank(w: 10mm) ms.]
  #part("b", m: 1)[At the end of a long clip, film needs the core for #D.q10.long ms, and nobody is cut short. Level is due 4~ms after film starts, and then every 4~ms. While film has the core, level is due #blank(w: 10mm) times.]
  #part("c", m: 1)[Level has number 1 and is still late. What must the scheduler be allowed to do? #ln(1)]
  #part("d", m: 1)[The lamp has the worst number. Can it starve here? Use your numbers from (a). #ln(1)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 27mm), column-gutter: 5mm, align: (left + top, right + top), {
    [The operating system of an e-reader schedules three processes on one core.]
    block(width: 100%, above: 0.7em, below: 0.6em, ruled((16mm, 1fr, 19mm, 27mm), ([process], [what it does], [arrives at], [needs the core for]),
      D.q11.jobs.map(j => ([*#j.at(0)*], [#j.at(1)], [#j.at(2) ms], [#j.at(3) ms])).flatten(), row-h: 5.2mm, others: left))
    [The scheduler uses round robin with a time slice of #D.q11.slice ms. Context switches take no time. If a process arrives at the moment at which a time slice ends, it joins the queue before the process whose slice has ended.]
  }, reader)
  #part("a", m: 2)[Outline the role of the scheduler in this operating system. #lines(2, gap: 6.6mm)]
  #part("b", m: 2)[Construct the schedule. Each cell stands for #D.q11.cell ms. #block(above: 0.5em, below: 0pt, strip(D.q11.given, n: D.q11.n, w: 9mm, unit: D.q11.cell))]
  #part("c", m: 3)[Calculate the five times for round robin.
    #block(above: 0.5em, below: 0pt, ruled((44mm,) + (16mm,) * 3 + (19mm, 1fr), ([all times in ms], [I waits], [D waits], [P waits], [average wait], [turnaround time of P]), (
      [first come, first served], ..D.q11.line.waits.map(x => [#x]), [#D.q11.line.mean], [#D.q11.line.turnaround], [round robin], [], [], [], [], []), row-h: 6mm))]
  #part("d", m: 4)[The user wants the next page soon after a touch. A download may take longer, but it has to be finished in the end. Evaluate priority scheduling for this e-reader. #lines(5, gap: 6.3mm)]
]

#sec([Jio a friend], [set your own question])
Invent five teams and the minutes that they need. A friend looks for the order with the smallest average waiting time, first come, first served. Work out the best order yourself first. Is there a rule that always finds it?
#jio-box(q-lines: 2, a-lines: 2)

#sec([Knock next door], [other points of view], note: [Whose turn is it? Each flat has its own answer. Knock on at least two doors.])
#K(5)[Six keys to cut, in the order of the line: house, car, house, car, house, car. A key takes #D.door5.key minutes, and to change the machine from one kind to the other takes #D.door5.wheel. The last key is ready at minute #D.door5.mixed. \ All house keys first, then the car keys: the last one is ready at minute #blank(w: 10mm). \ Which key is ready later than before, and by how many minutes? #blank(w: 44mm)]

#page-end()
#K(8)[One bathroom, five people, one school morning. Which approach is each note on the door? \ “Whoever has to leave first goes in first.” #blank(w: 62mm) \ “Five minutes, then out. Not done? Join the line again.” #blank(w: 42mm) \ Why does the second note cost time, in this family and in a core? #blank(w: 50mm)]
#K(10)[“Compare round robin and priority scheduling.” A student writes: “*1* In round robin, each process gets a slice of the same length in turn. *2* Round robin is fair. *3* In priority scheduling, the important process runs faster.” \ Sentence #blank(w: 8mm) is exact enough to earn a mark. Mend sentence 3: #lines(1, gap: 7.6mm) One more sentence, about *both*, that earns a mark: #lines(1, gap: 7.6mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([Round robin makes every process wait less.], [A process that waits goes on with its work slowly.], [First come, first served is fair, so nobody waits long.], line-gap: 7.4mm, gap: 0.8em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Draw the row first, with one cell for each unit of time. Then count the waits. Do not guess them.],
      [Say which rule you use when a process arrives just as a slice ends.],
      [Judge a rule by its user: who waits, and what for?])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      #grid(columns: (1fr, 21mm), column-gutter: 4mm, align: (left + top, right + horizon),
        [Long ago, sailors signed a complaint in a circle, so that the captain could not see whose name came first. They called it a *round robin*.], circle-letter)
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.2.4")[A slice ends. Two operations of a queue do the rest: \ #blank(w: 25mm) the process that had the core, \ and #blank(w: 25mm) to get the next one.]
    v(0.6mm)
    M("A1.1.5")[A process stops at PC = 62 with AC = 28. The note leaves out AC. What goes wrong when it runs again? \ #blank(w: 72mm)]
    v(0.6mm)
    M("A1.3.4")[A loop never ends, and its program never gives the core back. An interrupt must take it back. What sends it, and when? \ #blank(w: 72mm)]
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
#next-door-line[Keep looking, or wait for the bell?]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the morning, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 15 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[One student is the game master. Five hold up the letter and the minutes of their team. Clap for each minute, and the class chalks a letter for each clap. Play plan A, then plan B, then plan B with a clap for each change.]
    kp([Two speeds], [same flat])[*More time:* cross out one minute of a team for each cell that you fill in. \ *Flying:* in question 7, let a new question come at every minute. What must the desk change, so that line 2 moves?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
