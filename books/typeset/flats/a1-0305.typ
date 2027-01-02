// Blk 1 #03-05: multitasking, resource contention and deadlock. Its plan is blueprint/maps/a1-0305.json. The flat has no code.
// Every table, list and drawing comes from code/banner_table.py, which plays all orders of the turns, and
// code/make_a1_0305_data.py writes what the pages print. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.3.5", compact: true)
#let D = json("../gen/a1-0305.json")
#let c = F.colour
#let W = D.worked

#let ha(x) = hand(size: 9.6pt, x)
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let caption(body) = block(below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))

// the last part of a door: the mark of the door stands at the end of its line, and the answer lines come after it
#let last(l, body) = [#box(width: 6mm)[(#l)]#body]
#let after(n) = pad(left: 6mm, ln(n))

// ---------- drawing, in millimetres ----------
#let seg(x1, y1, x2, y2, paint: ink, thick: 0.8pt, dash: none) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: (paint: paint, thickness: thick, dash: dash, cap: if dash == none { "round" } else { "butt" })))
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let mid(x, y, w, h, body) = at(x - w / 2, y - h / 2, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let dot(x, y, r, fill: white, s: 0.8pt + ink) = at(x - r, y - r, circle(radius: r * 1mm, fill: fill, stroke: s))
#let shape(fill, s: 0.8pt + ink, ..points) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(((x, y)) => (x * 1mm, y * 1mm))))

// the three things of the table, each in a box of 6 by 6
#let tape = box(width: 6mm, height: 6mm, {
  shape(c.main, s: 0.6pt + ink, (2.9, 4.9), (6, 4.9), (6, 5.7), (2.9, 5.7))
  dot(2.9, 2.9, 2.75, fill: c.main)
  dot(2.9, 2.9, 1.3)
})
#let scissors = box(width: 6mm, height: 6mm, {
  seg(1.5, 3.9, 4.7, 0.2, thick: 1.5pt)
  seg(4.5, 3.9, 1.3, 0.2, thick: 1.5pt)
  dot(1.3, 4.8, 1.05, s: 1.2pt + ink)
  dot(4.7, 4.8, 1.05, s: 1.2pt + ink)
})
#let marker = box(width: 6mm, height: 6mm, at(0, 0, rotate(38deg, origin: center, box(width: 6mm, height: 6mm, {
  at(2, 1.5, rect(width: 2mm, height: 4.3mm, radius: 0.3mm, fill: white, stroke: 0.8pt + ink))
  at(2, 3.8, rect(width: 2mm, height: 2mm, fill: c.main, stroke: 0.8pt + ink))
  shape(ink, s: 0.5pt + ink, (2.4, 1.4), (3.6, 1.4), (3.2, 0.2), (2.8, 0.2))
}))))
#let pics = (tape: tape, scissors: scissors, marker: marker)

// ---------- the one picture of this flat: who has what, and who waits for what ----------
// A node is (x, y, half its width, half its height, what stands in it). Round nodes are teams and processes, the others are things.
// A full arrow goes from a thing to its holder, a dashed one from somebody who waits to the thing.
#let round-node(x, y, name, r: 4) = (x, y, r, none, cond(name, weight: 700, size: 9.6pt, track: 0em))
#let thing-node(x, y, body, w: 4.2, h: 3.9) = (x, y, w, h, body)
#let border(a, b, gap: 0.5) = {
  let (dx, dy) = (b.at(0) - a.at(0), b.at(1) - a.at(1))
  let l = calc.sqrt(dx * dx + dy * dy)
  let (ux, uy) = (dx / l, dy / l)
  let out = if a.at(3) == none { a.at(2) } else { calc.min(if ux == 0 { 1000 } else { a.at(2) / calc.abs(ux) }, if uy == 0 { 1000 } else { a.at(3) / calc.abs(uy) }) }
  (a.at(0) + ux * (out + gap), a.at(1) + uy * (out + gap))
}
#let arrow(a, b, dashed: false, thick: 1.1pt) = {
  let (p, q) = (border(a, b), border(b, a))
  let (dx, dy) = (q.at(0) - p.at(0), q.at(1) - p.at(1))
  let l = calc.sqrt(dx * dx + dy * dy)
  let (ux, uy) = (dx / l, dy / l)
  let (ex, ey) = (q.at(0) - ux * 2.3, q.at(1) - uy * 2.3)
  seg(p.at(0), p.at(1), ex, ey, thick: thick, dash: if dashed { (2.4pt, 1.9pt) } else { none })
  shape(ink, s: none, q, (ex - uy, ey + ux), (ex + uy, ey - ux))
}
#let net(w, h, nodes, has: (:), waits: (:)) = box(width: w * 1mm, height: h * 1mm, {
  for (who, things) in has { for t in things { arrow(nodes.at(t), nodes.at(who)) } }
  for (who, t) in waits { arrow(nodes.at(who), nodes.at(t), dashed: true) }
  for (name, n) in nodes {
    if n.at(3) == none { dot(n.at(0), n.at(1), n.at(2), fill: c.tint, s: 1pt + ink) } else { at(n.at(0) - n.at(2), n.at(1) - n.at(3), rect(width: 2mm * n.at(2), height: 2mm * n.at(3), radius: 0.6mm, fill: white, stroke: 1pt + ink)) }
    mid(n.at(0), n.at(1), 2 * n.at(2), 2 * if n.at(3) == none { n.at(2) } else { n.at(3) }, n.at(4))
  }
})
#let named(pic, name) = grid(columns: (auto, auto), column-gutter: 1mm, align: horizon, pic, text(size: 9pt, name))
#let words-in(name) = text(size: 8.6pt, name)

// ---------- the table at eight minutes to noon ----------
#let person(x, g, bib, shirt: white, arm: none, arm2: none) = {
  for s in (-1.1, 1.1) { seg(x + s, g - 7, x + s, g, thick: 1.1pt) }
  for a in (arm, arm2) { if a != none { seg(x + a.at(0), g - 12.8, x + a.at(1), g + a.at(2), thick: 1.4pt) } }
  at(x - 2.5, g - 14.6, rect(width: 5mm, height: 8.2mm, radius: (top: 1.5mm, bottom: 0.4mm), fill: shirt, stroke: 0.8pt + ink))
  mid(x, g - 10.6, 5, 4, cond(bib, weight: 700, size: 7.4pt, track: 0em))
  dot(x, g - 16.8, 1.95)
}
#let says(x, y, w, tail, body) = {
  at(x, y, rect(width: w * 1mm, height: 5.4mm, radius: 1.6mm, fill: white, stroke: 0.8pt + ink, inset: 0pt, align(center + horizon, text(size: 9pt, body))))
  shape(white, (tail, y + 5.25), (tail + 2.4, y + 5.25), (tail + 1.2, y + 7.6))
  seg(tail + 0.25, y + 5.4, tail + 2.15, y + 5.4, paint: white, thick: 1.4pt)
}
#let scene = box(width: 84mm, height: 36mm, {
  let g = 35
  seg(0, g, 84, g, thick: 0.9pt)
  // the table and two banners that nobody can finish
  for x in (29.5, 54.5) { seg(x, 21.4, x, g, thick: 1.3pt) }
  for (x, t) in ((30.6, "GO A1"), (42.6, "GO B1")) {
    at(x, 21, rect(width: 10.8mm, height: 9mm, fill: white, stroke: (paint: ink, thickness: 0.8pt)))
    mid(x + 5.4, 25.8, 10.8, 6, cond(t, weight: 700, size: 9pt, fill: rule-grey.darken(8%), track: 0em))
  }
  at(27.4, 20, rect(width: 29.2mm, height: 1.5mm, fill: ink))
  person(9, g, "A1", shirt: c.tint)
  person(19.4, g, "A1", shirt: c.tint, arm: (1.8, 6, -16))
  at(23.2, 12.6, tape)
  person(64.6, g, "B1", arm: (-1.8, -6, -16))
  at(54.8, 12.2, scissors)
  person(75, g, "B1", arm: (1.6, 4.4, -18.6), arm2: (-1.6, -4.4, -18.6))
  says(2.4, 3.4, 19, 16.4, [Scissors?])
  says(63.4, 3.4, 13, 64.6, [Tape?])
  // the clock
  dot(42, 7.4, 5.4)
  for i in range(12) { let a = i * 30deg; seg(42 + 4.5 * calc.sin(a), 7.4 - 4.5 * calc.cos(a), 42 + 5 * calc.sin(a), 7.4 - 5 * calc.cos(a), thick: 0.6pt) }
  seg(42, 7.4, 42 - 2.8 * calc.sin(4deg), 7.4 - 2.8 * calc.cos(4deg), thick: 1.5pt)
  seg(42, 7.4, 42 + 4.1 * calc.sin(312deg), 7.4 - 4.1 * calc.cos(312deg), thick: 1pt)
  dot(42, 7.4, 0.5, fill: ink)
  mid(42, 15.4, 12, 4, text(size: 8.4pt, fill: soft-ink)[11.52])
})
#let big-ring = {
  let nodes = (A1: round-node(10, 18, "A1", r: 4.8), tape: thing-node(43, 5.4, named(tape, [tape]), w: 9, h: 4.2), scissors: thing-node(43, 30.6, named(scissors, [scissors]), w: 11.4, h: 4.2), B1: round-node(76, 18, "B1", r: 4.8))
  box(width: 86mm, height: 36mm, {
    net(86, 36, nodes, has: W.ring.has, waits: W.ring.waits)
    for (x, y, t) in ((16, 7.6, [has]), (16.4, 28.6, [waits for]), (69, 28.6, [has]), (69.4, 7.6, [waits for])) { mid(x, y, 16, 4, text(size: 8.4pt, style: "italic", fill: soft-ink, t)) }
  })
}
#let mini(o) = {
  let nodes = (A1: round-node(5, 10, "A1", r: 3.7), tape: thing-node(21, 4, tape, w: 3.8, h: 3.7), scissors: thing-node(21, 16, scissors, w: 3.8, h: 3.7), B1: round-node(37, 10, "B1", r: 3.7))
  align(center, { net(42, 20, nodes, has: o.has); v(-1.6mm); [#text(weight: 700, size: 9.2pt)[#o.order.at(0), #o.order.at(1)] #h(1.4mm) #text(size: 9.2pt)[#if o.banners == 2 [two banners] else [stuck]]] })
}
#assert(W.orders.len() == 4 and W.orders.map(o => o.banners) == (2, 0, 0, 2), message: "the worked example: two of the four orders end with two banners")
#assert(W.ring.waits == (A1: "scissors", B1: "tape") and W.turn.waits == (A1: "tape"), message: "the ring, and your turn")
#assert(D.q3.wants == (A2: ("tape", "scissors"), B2: ("scissors", "marker"), B4: ("marker", "tape")), message: "question 3: three teams in a circle")
#assert(D.q4.desk == 2 and D.q4.own == 6 and D.q4.teams.len() == 4 and D.q4.wide == 16, message: "question 4: four banners")
#assert(D.q7.len() == 6 and D.q9.tests == 1000 and D.door9 == 5, message: "questions 7 and 9, and door 9")

#let pages = flat-pages[
#opener(
  before: (("A1.3.1", [the desk, which is an operating system]), ("A1.3.3", [processes take turns])),
  story: [On the site, two classmates need the same two devices, in lesson A1.3.5.],
  side: {
    v(3.5mm)
    notice([Rules of the desk], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 Sign for it. \ 2 Bring it back. \ 3 The gecko does not have it. Ask a person.
    ]
  },
  agak: [In ten minutes, at noon, the banners go up. Teams A1 and B1 have one each to make. A team needs the tape *and* the scissors at the same time. The desk, which lends out everything at the telematch, has one of each.

    In one turn, a team takes one thing. A1 takes the tape first and then the scissors. B1 takes the scissors first and then the tape. If a thing is gone, a team waits for it and keeps what it has. A team with both makes its banner and brings them back.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) The first two turns can go to A1 and A1, to A1 and B1, to B1 and A1, or to B1 and B1. How many of these four orders end with two banners?], [#blank(w: 10mm) of 4],
        [(b) If the two teams get stuck, when are they free again?], blank(w: 24mm))
    })])

#sec([Like this], [from four arrows to a ring], note: [A1 had the first turn, and B1 the second.])
#block(width: 100%, above: 0.7em, below: 0.6em, breakable: false, grid(columns: (84mm, 1fr), column-gutter: 4mm, align: (left + top, right + top), scene, big-ring))
An arrow goes from a thing to the team that *has* it, and a dashed arrow from a team to the thing that it *waits for*. Follow the arrows from A1: the scissors, B1, the tape, A1. This is a *ring*. Each team waits for the other one, so no turn can change the picture. At noon the table still looks like this, and a week later as well.
#block(width: 100%, above: 0.9em, below: 0.7em, breakable: false, { caption[all four orders of the first two turns]; v(0.6mm); grid(columns: (1fr,) * 4, align: center + top, ..W.orders.map(mini)) })
#block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, {
  set text(size: 9.3pt)
  ruled((62mm, 1fr), ([at the table], [in the computer]), (
    [many teams share one set of things], [*multitasking*: many *processes* are under way and share the same *resources*],
    [a team waits until the tape comes back], [*resource contention*: a process waits for what another one is using],
    [a ring, in which nobody can move], [*deadlock*: processes wait for each other, and none of them can go on]), row-h: 5mm, others: left)
})
#tint-note([Your turn])[B1 has both things, and A1 waits for the tape. Follow the arrows from A1: the tape, team #blank(w: 9mm), and there they stop. So the wait of A1 #blank(w: 22mm).]

#page-end()
#sec([Die die must know], [three facts and four conditions])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Multitasking means sharing.], [Many processes are under way at once. They share the processor, the memory, the files and the devices.]),
    (2, [Contention ends. Deadlock does not.], [In contention, the other process gives the resource back. In a deadlock, each waits for the next one in the ring.]),
    (3, [All four, or no deadlock.], [A deadlock needs all four conditions at the same time. Break one of them, and there is no deadlock.]),
  ).map(((n, a, b)) => block(width: 100%, height: 25mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.8em, below: 0.6em, breakable: false, {
  set text(size: 9.3pt)
  ruled((32mm, 80mm, 1fr), ([condition], [what it says], [at the table]), (
    [*mutual exclusion*], [Only one process at a time can use the resource.], [Only one team can cut with the scissors.],
    [*hold and wait*], [A process keeps what it has and waits for more.], [A1 keeps the tape and waits for more.],
    [*no pre-emption*], [Nobody takes a resource away from a process.], [Nobody takes the tape out of A1’s hands.],
    [*circular wait*], [The waits form a ring.], [A1 waits for B1, and B1 waits for A1.]), row-h: 5mm, others: left)
})
#block(width: 100%, above: 0.6em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *Starvation:* a process waits on and on, because others always go first. #h(1mm) *Lock:* a program locks a file so that no other program can use it, and unlocks it when it is done.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  In round 2, *both* teams take the tape first and then the scissors. All the rest is as before.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    let s = D.q1.shown
    ruled((32mm, 1fr, 1fr, 40mm, 22mm), ([the first two turns], [then A1 has], [then B1 has], [who waits, and for what], [banners at noon]),
      D.q1.orders.enumerate().map(((i, o)) => ([#o.at(0), #o.at(1)],) + if i == 0 { (ha(s.has.A1.join(", ")), ha[nothing], ha[nobody], ha(str(D.q1.banners))) } else { ([],) * 4 }).flatten(), row-h: 5.8mm)
  })
  #part("a", m: 3)[Fill in the other three rows.]
  #part("b", m: 1)[In round 2, a team that has the scissors never waits. Why not? #ln(1)]
]
// the three days: what there is, without the arrows
#let day-nodes = (
  (P: round-node(4.3, 8.5, "P", r: 3.7), mic: thing-node(23.5, 3.2, words-in[microphone], w: 9.8, h: 2.8), loud: thing-node(23.5, 13.8, words-in[loudspeakers], w: 10.8, h: 2.8), Q: round-node(42.7, 8.5, "Q", r: 3.7)),
  (P: round-node(4.3, 8.5, "P", r: 3.7), loud: thing-node(22, 8.5, words-in[loudspeakers], w: 10.8, h: 2.8), ..("R", "S", "T").enumerate().map(((i, n)) => ((n): (43.6, 2.9 + 5.6 * i, 2.6, none, cond(n, weight: 700, size: 7.6pt, track: 0em)))).join()),
)
#Q(2, parts: true)[
  A school has a computer for announcements, with one microphone and one set of loudspeakers. Only one program at a time can use each of them. On three days, program P has to wait.
  #block(width: 100%, above: 0.7em, below: 0.4em, breakable: false, grid(columns: (1fr,) * 3, column-gutter: 3.6mm,
    ..(
      ([Monday], [Q has the microphone and records a speech. P waits for the microphone.], 0),
      ([Tuesday], [P has the microphone and waits for the loudspeakers. Q has the loudspeakers and waits for the microphone.], 0),
      ([Wednesday], [P waits for the loudspeakers. Each time they are free, R, S or T takes them, because these three have a higher priority.], 1),
    ).map(((day, t, n)) => block(width: 100%, height: 49mm, stroke: 0.7pt + rule-grey, radius: 2pt, inset: (x: 5pt, top: 5pt, bottom: 4pt), {
      set text(size: 9pt)
      set par(leading: 0.5em)
      caption(day)
      t
      place(bottom + center, dy: -7.4mm, net(47, 17, day-nodes.at(n)))
      place(bottom + left, [kind of wait: #box(width: 1fr, height: 5mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))])
    }))))
  #part("a", m: 2)[Draw the arrows, and name the kind of wait on each day: _contention_, _starvation_ or _deadlock_.]
  #part("b", m: 2)[Compare Tuesday with Wednesday: what happens to the *other* programs? #ln(2)]
]

#page-end()
#land(2)
#Q(3, parts: true)[
  Three teams are at the table, with one of each thing. A2 takes the tape and then the scissors. B2 takes the scissors and then the marker. B4 takes the marker and then the tape. The gecko wants all three teams stuck, and it chooses who gets the first three turns.
  #grid(columns: (62mm, 1fr), column-gutter: 5mm, align: left + top,
    { v(1.5mm); net(62, 42, (A2: round-node(9, 10, "A2"), scissors: thing-node(31, 5, scissors), B2: round-node(53, 10, "B2"), marker: thing-node(53, 30, marker), B4: round-node(31, 37, "B4"), tape: thing-node(9, 30, tape))) },
    {
      part("a", m: 1)[It gives the turns to #blank(w: 9mm), #blank(w: 9mm) and #blank(w: 9mm).]
      part("b", m: 1)[Draw the arrows, and write who waits for whom. \ A2 waits for #blank(w: 10mm), B2 for #blank(w: 10mm), B4 for #blank(w: 10mm).]
      part("c", m: 2)[One team may turn its order round. Choose it. \ Team #blank(w: 10mm) takes the #blank(w: 19mm) first. \ Why can there be no ring now? #ln(1)]
    })
]
#let plan-b(rows) = {
  let w = 7mm
  let cell(ch) = if ch == "T" { table.cell(fill: c.deep, cond("T", weight: 700, size: 8.6pt, fill: white)) } else if ch == "P" { table.cell(fill: c.tint, cond("P", weight: 700, size: 8.6pt)) } else if ch == "." { text(size: 11pt, weight: 700, sym.dot.c) } else { [] }
  table(columns: (10mm,) + (w,) * D.q4.wide, rows: (4.6mm,) + (5.8mm,) * rows.len(), inset: 0pt, align: (x, y) => (if x == 0 { left } else { center }) + horizon,
    stroke: (x, y) => if x == 0 { (bottom: 0.5pt + rule-grey) } else { 0.5pt + rule-grey },
    table.header(text(size: 7.8pt, fill: soft-ink)[minute], ..range(1, D.q4.wide + 1).map(i => text(size: 7.8pt, fill: soft-ink, str(i)))),
    ..rows.map(((name, r)) => (text(size: 9.2pt, weight: 700, name), ..range(D.q4.wide).map(i => cell(r.at(i, default: ""))))).flatten())
}
#Q(4, parts: true)[
  Four other teams make a banner each. A team needs tape and scissors together for #D.q4.desk minutes, and then it paints for #D.q4.own minutes with its own brushes. In *plan A*, a team begins when the one before it has finished its painting. In *plan B*, it begins as soon as tape and scissors are free.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: 4mm, align: left + top,
    plan-b(D.q4.teams.enumerate().map(((i, t)) => (t, if i == 0 { D.q4.shown } else { "" }))),
    [#set text(size: 9.2pt); #set par(leading: 0.5em); #caption[plan B] *T* tape and scissors \ *P* paint \ #box(width: 1.9mm, align(center, text(size: 14pt, weight: 700, baseline: 0.5pt, sym.dot.c))) waits]))
  #part("a", m: 2)[Fill in plan B. Put a dot for each minute in which a team waits.]
  #part("b", m: 1)[All four banners are ready after #blank(w: 11mm) minutes in plan B, and after #blank(w: 11mm) minutes in plan A.]
  #part("c", m: 1)[In a computer, painting stands for a wait for the storage or the network. What does the processor do in that time in plan A, and what does it do in plan B? #ln(1)]
]
#let card(n, body) = block(width: 100%, height: 34.5mm, fill: white, stroke: 0.9pt + ink, radius: 2pt, inset: (x: 5.5pt, top: 5pt, bottom: 4.5pt), {
  set text(size: 9.1pt)
  set par(leading: 0.48em)
  place(top + right, dy: -0.8mm, cond(str(n), weight: 700, size: 15pt, fill: c.deep, track: 0em))
  cond([CARD], weight: 700, size: 7.4pt, fill: soft-ink, track: 0.08em)
  v(0.2mm)
  body
  // the name of a condition needs the whole width of the card, so the label stands above the line
  place(bottom + left, dy: -6mm, text(size: 8.2pt, fill: soft-ink)[it breaks])
  place(bottom + left, line(length: 100%, stroke: 0.7pt + ink))
})
#Q(5, parts: true)[
  The desk tries four new rules. Each card breaks a *different* one of the four conditions.
  #block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, grid(columns: (1fr,) * 4, column-gutter: 3mm,
    card(1)[Ask for everything at once. You get all of it, or nothing.],
    card(2)[If you wait for longer than a minute, the desk takes your things back.],
    card(3)[The scissors stay here. The storekeeper cuts for one team after another.],
    card(4)[Tape is 1, scissors are 2, the marker is 3. Take the lower number first.]))
  #part("a", m: 2)[Write the condition on each card.]
  #part("b", m: 2)[Four computers follow the same rules. Write the number of the card.
    #block(above: 0.5em, below: 0.2em, { set text(size: 9.5pt); grid(columns: (5mm, 1fr, 12mm), row-gutter: 1.2mm, align: (left + bottom, left + bottom, right + bottom),
      ..(
        ([P], [Programs put their pages in a queue, and only one program ever uses the printer.]),
        ([Q], [A program opens two files in one step. If one of them is in use, it opens neither.]),
        ([R], [The programs of a bank always lock the account with the lower number first.]),
        ([S], [On a phone, the app in front gets the camera, and the app behind loses it.]),
      ).map(((l, t)) => ([*#l*], t, blank(w: 9mm))).flatten()) })]
]

#page-end()
#Q(6, parts: true)[
  One more card: “If the second thing is gone, put the first one back, count to ten, and begin again.” A1 takes the tape and B1 the scissors, both at the same moment. They count at the same speed.
  #part("a", m: 1)[There is no deadlock any more, and still no banner is ever made. Why not? #ln(1)]
  #part("b", m: 1)[Two computers on one cable send at the same moment, and both messages are spoilt. Each waits for a *random* time and sends again. Use this idea to mend the card. #ln(1)]
]
#Q(7, parts: true)[
  The operating system of a phone keeps this list of processes and the files they have locked.
  #grid(columns: (66mm, 1fr), column-gutter: 5mm, align: left + top,
    { v(1mm); set text(size: 9.3pt); ruled((24mm, 22mm, 20mm), ([process], [has locked], [waits for]), D.q7.map(r => ([*#r.name*], if r.has.len() == 0 { [nothing] } else { r.has.join(", ") }, if r.waits == none { [nothing] } else { r.waits })).flatten(), others: left, row-h: 5.5mm) },
    {
      part("a", m: 2)[Three processes are in a ring. \ #blank(w: 18mm) waits for #blank(w: 18mm), this one waits \ for #blank(w: 18mm), and this one for the first one.]
      part("b", m: 1)[Not in the ring, but stuck for ever: #blank(w: 19mm)]
      part("c", m: 1)[It waits, and its wait will end: #blank(w: 19mm)]
    })
  #part("d", m: 1)[The operating system can end one process to break the ring. Why not the one of part (b)? #ln(1)]
]
#land(3)
#Q(8, parts: true)[
  At a table, somebody laughs and lets go. In a computer, the operating system must find the ring.
  #part("a", m: 1)[Two processes are in a deadlock. Why does neither of them notice it? #ln(1)]
  #part("b", m: 2)[The operating system can look at every wait, or once a minute. Give one advantage of each. \ at every wait #box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink)) \ once a minute #box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))]
  #part("c", m: 1)[It breaks the ring and ends one of the processes. What may be lost? #ln(1)]
]
#Q(9, parts: true)[
  An app for bird watchers keeps two files: the recordings, and a list of their names. Two processes use both files, *add* and *delete*. Each of them unlocks both at its end.
  #block(above: 0.6em, below: 0.4em, { set text(size: 9.3pt); grid(columns: (1fr, 1fr), column-gutter: 5mm, row-gutter: 2mm, [*P* #h(1mm) add locks the recordings], [*R* #h(1mm) delete locks the names], [*Q* #h(1mm) add asks for the names], [*S* #h(1mm) delete asks for the recordings]) })
  #part("a", m: 1)[An order of these four steps that ends in a deadlock: #range(4).map(i => blank(w: 9mm)).join(h(2mm))]
  #part("b", m: 2)[The app passed 1,000 test runs. Why does this not show that it is safe? #ln(2)]
  #part("c", m: 1)[Mend the app. Change only *one* of the two processes. #ln(1)]
]

#page-end()
// ---------- four cars and a yellow box, seen from above. Traffic keeps left ----------
#let car(x, y, n, dir) = {
  // dir: 0 up, 1 right, 2 down, 3 left
  let (w, l) = (5, 8.6)
  at(x - 5, y - 5, rotate(dir * 90deg, origin: center, box(width: 10mm, height: 10mm, {
    at(5 - w / 2, 5 - l / 2, rect(width: w * 1mm, height: l * 1mm, radius: 1.2mm, fill: white, stroke: 0.9pt + ink))
    at(5 - w / 2 + 0.7, 5 - l / 2 + 1.7, rect(width: (w - 1.4) * 1mm, height: 1.5mm, radius: 0.4mm, fill: ink))
    at(5 - w / 2 + 0.8, 5 + l / 2 - 1.7, rect(width: (w - 1.6) * 1mm, height: 0.9mm, radius: 0.3mm, fill: ink))
  })))
  mid(x, y + (if dir == 0 { 1.1 } else if dir == 2 { -1.1 } else { 0 }), 5, 5, move(dx: (if dir == 1 { -1.1mm } else if dir == 3 { 1.1mm } else { 0mm }), cond(str(n), weight: 700, size: 9pt, track: 0em)))
}
#let junction = box(width: 50mm, height: 50mm, {
  let (a, b, m0, z) = (14.5, 35.5, 25, 50)        // the box of the junction, its middle, the edge of the picture
  let road = rgb("#e9e6de")
  let yellow = rgb("#d9a400")
  at(a, 0, rect(width: 21mm, height: 50mm, fill: road))
  at(0, a, rect(width: 50mm, height: 21mm, fill: road))
  at(a, a, box(width: 21mm, height: 21mm, clip: true, fill: road, {
    for i in range(-5, 6) { seg(i * 4.2, 0, i * 4.2 + 21, 21, paint: yellow, thick: 1pt); seg(i * 4.2 + 21, 0, i * 4.2, 21, paint: yellow, thick: 1pt) }
  }))
  at(a, a, rect(width: 21mm, height: 21mm, stroke: 1.5pt + yellow))
  for (x1, y1, x2, y2) in ((a, 0, a, a), (b, 0, b, a), (a, b, a, z), (b, b, b, z), (0, a, a, a), (b, a, z, a), (0, b, a, b), (b, b, z, b)) { seg(x1, y1, x2, y2, thick: 0.9pt) }
  for (x1, y1, x2, y2) in ((m0, 0, m0, a - 1), (m0, b + 1, m0, z), (0, m0, a - 1, m0), (b + 1, m0, z, m0)) { seg(x1, y1, x2, y2, paint: white, thick: 1.2pt, dash: (4pt, 3pt)) }
  // the ring of the cars: each one stands on a quarter of the box and needs the quarter in front of it
  let (near, far) = (a + 5.3, b - 5.3)
  car(near, far, 1, 0)
  car(near, near, 2, 1)
  car(far, near, 3, 2)
  car(far, far, 4, 3)
})
#Q(10, parts: true)[
  #grid(columns: (50mm, 1fr), column-gutter: 6mm, align: left + top, { v(1mm); junction }, {
    [Four cars have driven into a junction. All of them want to go straight on, and each one needs the place in front of it.]
    part("a", m: 1)[Car 1 waits for car #blank(w: 7mm), 2 for #blank(w: 7mm), 3 for #blank(w: 7mm), and 4 for #blank(w: 7mm).]
    part("b", m: 1)[Say _hold and wait_ for a car: it keeps #blank(w: 27mm) \ and waits for #blank(w: 50mm)]
    part("c", m: 1)[In Singapore it is an offence to drive into a yellow box and block it, even when the light is green. If every driver keeps to this, why can no ring form? #ln(1)]
  })
]
#land(4)
#Q(11, parts: true)[
  A library has an all-in-one printer, with one scanner and one printing unit. Its small operating system runs several processes at once. To copy a book, a process takes the scanner first and then the printing unit, and keeps both until the last page is done. To check the colours, another process takes the printing unit first, prints a test page, and then takes the scanner to look at it.
  #part("a", m: 2)[Outline what is meant by multitasking in this device. #lines(2, gap: 6.6mm)]
  #part("b", m: 3)[Explain how these two processes can end in a deadlock. #lines(3, gap: 6.6mm)]
  #part("c", m: 4)[*Solution 1:* every process takes the printing unit first. *Solution 2:* the operating system ends a process that has waited for five minutes, and starts it again. Evaluate the two solutions. #lines(5, gap: 6.6mm)]
]

#sec([Jio a friend], [set your own question])
Draw four programs and four files, and hide a ring of three among the arrows. A friend finds the ring, and then names a program that waits without being in it. Follow your own arrows first.
#jio-box(q-lines: 3, a-lines: 3)

#page-end()
#sec([Knock next door], [other points of view], note: [The same ring looks different from each flat. Knock on at least two doors.])
#K(1)[In 1997 the computer of a probe on Mars restarted again and again. An urgent task waited for a lock that a small weather task had. Long tasks of middle priority kept this small task off the processor, so the urgent one came late, and the computer restarted. It is called *priority inversion*.
  #part("a")[Follow the arrows: the urgent task, the #blank(w: 17mm) task, the #blank(w: 17mm) tasks. A deadlock? #blank(w: 10mm)]
  #last("b")[The repair: with the lock, the small task gets the high priority too. Why does this help?]][#after(1)]
#K(6)[At one in the morning, the car on the only charger is full. Its driver sleeps until six. At two, a nurse comes home. Some chargers in Singapore take a fee for every minute after a car is full.
  #part("a")[The nurse's wait is called #blank(w: 24mm), because #box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))]
  #last("b")[Whom does such a fee treat badly? Write a rule for the night that is fairer to both.]][#after(2)]
#K(9)[Five friends sit at a round table, and one single chopstick lies between each two plates. To eat, a friend takes the one on the left, then the one on the right, and puts both back after a few bites.
  #part("a")[The moment when nobody can ever eat again: each friend has #box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))]
  #last("b")[Now only four of the five may sit down at a time. Show that one of them can always eat.]][#after(2)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([If nobody moves for a minute, it is a deadlock.], [A faster processor prevents deadlocks.], line-gap: 6.6mm, gap: 0.7em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Say what each process *has* and what it *waits for*.],
      [Name the condition that a solution breaks.],
      [“Evaluate” also asks what a solution costs.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      On the door of the store: “No tape left. To order more, please tape this form to the door.”
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A3.3.6")[Two bookings in a database wait for each other. One is ended. What happens to its changes? #blank(w: 50mm)]
    v(0.6mm)
    M("B1.1.4")[A ring of arrows in a flowchart is a loop, and it goes on. What does an arrow say there? #blank(w: 50mm)]
    v(0.6mm)
    M("A1.3.3")[The longer a process waits, the higher its priority. Which kind of wait does this cure? #blank(w: 30mm)]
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
#next-door-line[Next door, a ring of arrows is a good thing.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the table, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 15 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [play it, before question 1])[Two pairs sit at one desk with one roll of tape and one pair of scissors. Each pair has a card with its order of taking. Clap for the turns, in the four orders of the worked example. Then hand out two equal cards.]
    kp([Two speeds], [same flat])[*More time:* lay each drawing with coins, paper and string. \ *Flying:* every team needs two rolls of tape, and the desk has four. How many teams does it take to get stuck?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
