// Blk 1 #03-07: control systems in the real world. Its plan is blueprint/maps/a1-0307.json. The flat has no code.
// The count at the gate, the week of the alarm and the garden come from code/make_a1_0307_data.py, which checks them
// against the model in code/helper_machines.py. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.3.7")
#let D = json("../gen/a1-0307.json")
#let c = F.colour

#let ha(x) = hand(size: 9.3pt, x)
#let ruled(cols, heads, rows, row-h: 5.6mm, others: center, lefts: (), head-h: auto) = table(columns: cols, rows: (head-h,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x == 0 or x in lefts { left } else { others }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// ---------- small drawing tools: all lengths in mm ----------
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let seg(a, b, paint: ink, thick: 1.1pt, dash: none) = place(top + left, line(start: (a.at(0) * 1mm, a.at(1) * 1mm), end: (b.at(0) * 1mm, b.at(1) * 1mm), stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))
#let shape(fill: none, stroke: 0.8pt + ink, ..points) = place(top + left, polygon(fill: fill, stroke: stroke, ..points.pos().map(p => (p.at(0) * 1mm, p.at(1) * 1mm))))
#let bend(a, p, q, b, stroke: 1pt + ink, fill: none) = place(top + left, curve(stroke: stroke, fill: fill, curve.move((a.at(0) * 1mm, a.at(1) * 1mm)), curve.cubic((p.at(0) * 1mm, p.at(1) * 1mm), (q.at(0) * 1mm, q.at(1) * 1mm), (b.at(0) * 1mm, b.at(1) * 1mm))))
#let small-cap(s, fill: soft-ink, size: 6.8pt) = cond(upper(s), weight: 700, size: size, fill: fill, track: 0.07em)
// somebody who stands at x with the feet on the ground g: shirt, arms and legs as points beside the feet
#let man(x, g, s: 1, shirt: white, arms: (), legs: ((-1.2, 0), (1.2, 0)), face: white) = {
  for (dx, dy) in legs { seg((x + calc.clamp(dx, -1.2, 1.2) * s, g - 7 * s), (x + dx * s, g + dy * s), thick: 1.2pt) }
  at(x - 2.4 * s, g - 14.4 * s, rect(width: 4.8mm * s, height: 8.2mm * s, radius: (top: 1.6mm * s, bottom: 0.4mm * s), fill: shirt, stroke: 0.8pt + ink))
  for (dx, dy) in arms { seg((x + calc.clamp(dx, -1.8, 1.8) * s, g - 12.8 * s), (x + dx * s, g + dy * s), thick: 1.3pt) }
  at(x - 1.85 * s, g - 18.6 * s, circle(radius: 1.85mm * s, fill: face, stroke: 0.8pt + ink))
}

// ---------- the gate: a beam of light as high as a belt ----------
#let gate-pic = box(width: 50mm, height: 32mm, {
  let g = 31.2
  let b = g - 9.4
  seg((0, g), (50, g), thick: 0.9pt)
  // the beam ends at the father
  seg((3, b), (9.2, b), paint: rgb("#e0701a"), thick: 2pt)
  seg((15, b), (21, b), paint: concrete, thick: 0.9pt, dash: (0.6pt, 2.4pt))
  for x in (1.2, 21) { at(x, g - 19, rect(width: 1.8mm, height: 19mm, fill: c.deep, stroke: 0.8pt + ink)) }
  at(0.7, b - 1.4, rect(width: 2.8mm, height: 2.8mm, radius: 0.5mm, fill: lit, stroke: 0.8pt + ink))
  at(20.5, b - 1.4, rect(width: 2.8mm, height: 2.8mm, radius: 0.5mm, fill: white, stroke: 0.8pt + ink))
  // the counter on the right post
  at(18, g - 26, rect(width: 7.8mm, height: 6.4mm, radius: 0.7mm, fill: ink, align(center + horizon, mono([1], size: 10.5pt, weight: 700, fill: lit))))
  // the daughter sits behind her father's head
  for (dx, dy) in ((-4, -29.4), (4, -28.6)) { seg((12.1 + calc.clamp(dx, -1.2, 1.2), g - 23.6), (12.1 + dx, g + dy), thick: 1.2pt) }
  at(10.4, g - 25, rect(width: 3.4mm, height: 6.4mm, radius: (top: 1.2mm), fill: lit, stroke: 0.8pt + ink))
  at(10.6, g - 28.2, circle(radius: 1.5mm, fill: white, stroke: 0.8pt + ink))
  man(12.1, g, shirt: c.tint, arms: ((-3.4, -10.6), (3.4, -10.6)))
  for dx in (-1, 1) { seg((12.1 + dx * 1.7, g - 18), (12.1 + dx * 2, g - 11.6), paint: ink, thick: 1.4pt) }
  // two friends, arm in arm
  seg((30.4, g - 11), (34.2, g - 11), thick: 1.3pt)
  man(29.2, g, shirt: white, arms: ((-3, -8.4), (2.9, -10.4)))
  man(35.2, g, shirt: pale, arms: ((3, -8.4), (-2.9, -10.4)))
  // the boy in a hurry, and his cap
  man(43.4, g, s: 0.78, shirt: c.main, arms: ((-3.6, -10.6), (3.4, -8)), legs: ((-3.4, -0.6), (3, -1.6)))
  bend((47.6, g - 0.4), (47.6, g - 3), (50, g - 3), (50, g - 0.4), stroke: 0.8pt + ink, fill: lit)
  seg((46.4, g - 0.4), (50, g - 0.4), thick: 1.2pt)
})

#let job-table = {
  set text(size: 9.1pt)
  set par(leading: 0.46em)
  table(columns: (22mm, 44mm, 45mm, 27mm, 1fr), align: left + horizon, inset: (x: 3.4pt, y: 2.5pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([the job], [the sensor measures], [the rule], [the actuator], [you know it as]),
    [*1* the gate], [breaks in a beam of light], [fewer than #D.gate.room: open], [the gate’s motor], [an automatic door],
    [*2* the buckets], [the height of the water], [at the line: shut], [a valve], [a washing machine],
    [*3* the sandpit], [how wet the sand is], [below the limit: spray], [a pump], [a garden’s sprinkler],
    [*4* the road], [a press on a button], [pressed: red for the cars], [lamps], [crossing lights],
    [*5* the tents], [a change in warmth], [above the limit: ring], [a siren], [a home alarm])
}

// ---------- question 3: one week in front of the alarm ----------
#let week-pic = box(width: 160mm, height: 26.8mm, {
  let x(v) = 9 + v * 1.5
  let axis = 14
  for l in D.alarm.limits {
    seg((x(l), 1), (x(l), axis + 4.6), paint: c.main, thick: 1pt, dash: (2.4pt, 2.2pt))
    at(x(l) - 7, axis + 1, box(width: 6.2mm, align(right, text(size: 8.4pt, weight: 700, fill: c.deep, str(l)))))
  }
  seg((x(0), axis), (x(100), axis), thick: 1.2pt)
  for v in range(0, 101, step: 10) { seg((x(v), axis - 0.9), (x(v), axis + 0.9), thick: 0.9pt) }
  for v in (0, 100) { at(x(v) - 5, axis + 1.2, box(width: 10mm, align(center, text(size: 7.6pt, fill: soft-ink, str(v))))) }
  let item(r, paint) = at(x(r.reading) - 1.1, axis - 1.1, circle(radius: 1.1mm, fill: paint))
  let (crawl, walk, run) = D.alarm.persons
  let says(r, dx, y, w, a) = at(x(r.reading) + dx, y, box(width: w * 1mm, align(a, text(size: 8.8pt)[#r.what, *#r.reading*])))
  // somebody who crawls, walks, runs: the feet stand on the scale
  let g = axis - 1.2
  let k = x(crawl.reading)
  at(k - 4.2, g - 5, rect(width: 8mm, height: 3.2mm, radius: 1.4mm, fill: white, stroke: 0.8pt + ink))
  at(k + 3.6, g - 6.6, circle(radius: 1.4mm, fill: white, stroke: 0.8pt + ink))
  seg((k - 3.2, g - 1.9), (k - 3.7, g), thick: 1.2pt); seg((k - 1.8, g - 1.9), (k - 0.4, g), thick: 1.2pt); seg((k + 2.6, g - 2), (k + 3.1, g), thick: 1.2pt)
  man(x(walk.reading), g, s: 0.6, shirt: white, arms: ((-3, -8), (3, -8.6)), legs: ((-2, 0), (2, 0)))
  man(x(run.reading), g, s: 0.6, shirt: white, arms: ((-4, -11.6), (3.6, -12.4)), legs: ((-3.8, -1.4), (3.4, 0)))
  says(crawl, -10, 1.6, 20, center)
  says(walk, 4, 5.4, 26, left)
  says(run, 4.4, 5.4, 26, left)
  for r in D.alarm.persons { item(r, ink) }
  // a gecko, a loose sheet, a cat hang below it
  let (gecko, sheet, cat) = D.alarm.things
  for r in D.alarm.things { item(r, c.deep) }
  at(x(gecko.reading) - 2.6, axis + 3, cicak(h: 6.6mm, turn: 8deg))
  let s = x(sheet.reading)
  let b = axis + 3.6
  bend((s - 3.2, b), (s - 4.6, b + 1.8), (s - 1.4, b + 2.8), (s - 3.4, b + 5.4))
  bend((s + 3.2, b), (s + 1.8, b + 1.8), (s + 5, b + 2.8), (s + 3, b + 5.4))
  bend((s - 3.4, b + 5.4), (s - 1, b + 4), (s + 1, b + 6.4), (s + 3, b + 5.4))
  seg((s - 3.2, b), (s + 3.2, b), thick: 1pt)
  let t = x(cat.reading)
  let f = axis + 9.4
  bend((t - 2.6, f), (t - 2.8, f - 5), (t + 1.8, f - 5.4), (t + 2, f), fill: ink, stroke: none)
  at(t - 1.9, f - 6.4, circle(radius: 1.5mm, fill: ink))
  shape(fill: ink, stroke: none, (t - 1.8, f - 5.4), (t - 1.7, f - 7.3), (t - 0.6, f - 6.2))
  shape(fill: ink, stroke: none, (t + 1, f - 5.4), (t + 0.9, f - 7.3), (t - 0.2, f - 6.2))
  bend((t + 1.8, f - 0.4), (t + 5, f), (t + 4.6, f - 3), (t + 3.8, f - 4.4), stroke: 1.5pt + ink)
  for r in D.alarm.things { says(r, -15, axis + 10.8, 30, center) }
})

// ---------- question 4: two beds and one probe ----------
#let plant(x, g, s: 1) = {
  seg((x, g), (x, g - 4.6 * s), paint: rgb("#3b7a3b"), thick: 1.1pt)
  for (dx, dy) in ((-1.7, -3.6), (1.7, -4.4), (-1.3, -5.8), (1.1, -6.2)) { place(top + left, dx: (x + dx * 0.5 * s - 0.9 * s) * 1mm, dy: (g + dy * s - 0.5) * 1mm, rotate(if dx < 0 { 30deg } else { -30deg }, ellipse(width: 2mm * s, height: 1.1mm * s, fill: rgb("#6bab5d"), stroke: 0.5pt + ink))) }
}
#let bed(x, g, w, from: 0.14) = {
  at(x, g, rect(width: w * 1mm, height: 4.6mm, radius: 0.6mm, fill: rgb("#c9a27a"), stroke: 0.9pt + ink))
  for i in range(4) { plant(x + w * (from + 0.22 * i), g) }
}
#let probe(x, g, ghost: false) = {
  let p = if ghost { concrete } else { ink }
  seg((x, g - 5.4), (x, g + 3.6), paint: p, thick: if ghost { 1pt } else { 1.8pt }, dash: if ghost { (1.4pt, 1.6pt) } else { none })
  at(x - 1.7, g - 8.2, rect(width: 3.4mm, height: 2.9mm, radius: 0.6mm, fill: if ghost { none } else { lit }, stroke: (paint: p, thickness: 0.9pt, dash: if ghost { (1.4pt, 1.6pt) } else { none })))
}
#let garden-pic = box(width: 66mm, height: 26.4mm, {
  let g = 17.4
  // the sun and its light
  at(1, 0.6, circle(radius: 2.9mm, fill: lit, stroke: 0.9pt + ink))
  for (a, b) in (((7.6, 6), (10.6, 9)), ((8.6, 3.6), (13.6, 6)), ((5.4, 7.4), (7, 10.6))) { seg(a, b, paint: rgb("#e0a21a"), thick: 1.2pt) }
  // a tree over the shady bed
  at(36, 0.2, ellipse(width: 29mm, height: 8.4mm, fill: rgb("#9cc58d"), stroke: 0.9pt + ink))
  at(62.2, 8, rect(width: 2mm, height: 13.6mm, fill: rgb("#a8815a"), stroke: 0.8pt + ink))
  at(36, 8.6, rect(width: 26mm, height: 8.8mm, fill: rgb("#1d1d24").transparentize(91%), stroke: none))
  bed(1, g, 26, from: 0.1)
  bed(36, g, 26, from: 0.24)
  probe(25, g, ghost: true)
  probe(38.2, g)
  bend((27.4, g - 7.8), (29.4, g - 11.4), (32.8, g - 11.4), (35.2, g - 8.4), stroke: (paint: c.deep, thickness: 1.2pt))
  shape(fill: c.deep, stroke: none, (36.2, g - 7.1), (33.7, g - 7.9), (35.7, g - 9.6))
  at(28.6, g - 7.4, cicak(h: 6.4mm, turn: 24deg, fill: c.deep))
  at(1, g + 5.3, box(width: 26mm, align(center, small-cap([sunny bed]))))
  at(36, g + 5.3, box(width: 26mm, align(center, small-cap([shady bed]))))
})

// ---------- question 8: the post at the crossing ----------
#let crossing-pic = box(width: 41mm, height: 34.4mm, {
  let g = 33.6
  seg((0, g), (41, g), thick: 0.9pt)
  at(27.4, 11, rect(width: 2mm, height: 22.6mm, fill: concrete, stroke: 0.8pt + ink))
  // the lamps
  at(23.4, 0.4, rect(width: 10mm, height: 15.4mm, radius: 1mm, fill: ink))
  at(25.2, 1.6, circle(radius: 3.2mm, fill: rgb("#55332f"), stroke: 0.6pt + concrete))
  at(25.2, 8.6, circle(radius: 3.2mm, fill: rgb("#3fae5a"), stroke: 0.6pt + white))
  at(27.5, 9.2, circle(radius: 0.75mm, fill: white))
  seg((28.3, 11.2), (28.3, 12.8), paint: white, thick: 1.2pt); seg((28.3, 12.8), (27.2, 14.2), paint: white, thick: 1pt); seg((28.3, 12.8), (29.5, 14.1), paint: white, thick: 1pt); seg((26.9, 11.9), (29.7, 11.6), paint: white, thick: 0.9pt)
  // the reader for cards above the button
  at(24.6, 17.4, rect(width: 7.6mm, height: 10.4mm, radius: 0.8mm, fill: lit, stroke: 0.9pt + ink))
  at(25.7, 18.5, rect(width: 5.4mm, height: 3.8mm, radius: 0.5mm, fill: white, stroke: 0.7pt + ink))
  for (i, r) in (0.8, 1.5).enumerate() { bend((27.2 + i * 0.9, 19.3 - i * 0.3), (27.9 + i, 20), (27.9 + i, 20.8), (27.2 + i * 0.9, 21.5 + i * 0.3), stroke: 0.7pt + ink) }
  at(26.9, 23.5, circle(radius: 1.5mm, fill: c.main, stroke: 0.8pt + ink))
  // somebody with a stick and a card
  man(14, g, s: 1, shirt: c.tint, arms: ((-4, -8), (7.6, -14.4)), legs: ((-1.4, 0), (1.6, 0)))
  seg((9.8, g - 8.4), (9.2, g), thick: 1.3pt)
  at(21.2, g - 16.4, rotate(-14deg, rect(width: 3.4mm, height: 2.2mm, radius: 0.3mm, fill: white, stroke: 0.8pt + ink)))
})

#assert(D.gate.passes.at(D.gate.guess - 1).counter == 5 and D.gate.passes.at(D.gate.guess - 1).inside == 5 and D.gate.passes.last().counter == 6 and D.gate.passes.last().inside == 4, message: "the sentences under the table of the gate")
#assert(D.garden.start == 50 and D.garden.loses.sunny == 10 and D.garden.loses.shady == 5 and D.garden.below == 30 and D.garden.water == 20, message: "question 4")

#let pages = flat-pages[
#opener(
  before: (("A1.3.6", [the parts of a loop]),),
  story: [Lesson A1.3.7 on the site is a field trip round Singapore.],
  side: {
    v(1mm)
    notice([Wanted: five helpers], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      #set text(size: 9pt)
      *1* Count people at the gate. \ *2* Fill buckets to the line. \ *3* Wet the sandpit when dry. \ *4* Stop the cars for children. \ *5* Watch the tents at night.
      #v(0.4mm)
      #hand(size: 9.4pt)[Machines may apply.]
    ]
  },
  agak: [Five helpers are ill today. “Machines can do their jobs,” says a parent who builds machines. The first one counts at the gate, because no more than #D.gate.room people may be inside.

    A beam of light runs across the gate, as high as a belt. Every time something breaks it, the counter adds one. It starts at 0. In comes a father with his daughter on his shoulders, and then two friends, arm in arm. A boy runs in, runs out for his cap, and runs in again.

    #block(width: 100%, above: 0.8em, below: 0pt, grid(columns: (50mm, 1fr), column-gutter: 4mm, align: (left + bottom, left + bottom),
      gate-pic,
      block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), {
        set text(size: 9.4pt)
        cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
        linebreak()
        text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
        v(0.4mm)
        grid(columns: (1fr, auto), row-gutter: 2mm, align: (left + bottom, right + bottom),
          [(a) The counter now says], blank(w: 12mm),
          [(b) People inside now], blank(w: 12mm))
      })))])

#sec([Like this], [the gate, break by break])
#grid(columns: (99mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    set text(size: 9.3pt)
    ruled((1fr, 19mm, 21mm), ([who breaks the beam], [the counter], [people inside]),
      D.gate.passes.map(p => ([#p.who], ha(str(p.counter)), ha(str(p.inside)))).flatten(), row-h: 4.9mm)
  },
  [#set text(size: 9.8pt); #set par(leading: 0.56em); After five breaks the counter says 5, and 5 people are inside. That was luck: the beam missed two people, and it counted the boy three times. When he goes home, it says 6, and 4 are inside.

    The sensor sees light, or no light. Its reading only *stands in for* people, and sometimes the two differ.])
#block(above: 0.7em, below: 0.45em)[A machine for each of the five jobs has the same parts:]
#job-table
#tint-note([Your turn])[A thermostat hangs beside a sunny window. It measures how warm it is #blank(w: 30mm), and that stands in for how warm it is #blank(w: 34mm). So the air-con makes the room too #blank(w: 18mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A reading stands in for something.], [A break in a beam stands in for a person, and a change in warmth for a burglar. Ask when the two differ.]),
    ([Two kinds of mistake.], [A *false alarm*: the machine acts when it should not. A *miss*: it does not act when it should. A new limit often swaps one kind for the other.]),
    ([Plan for the fault.], [Parts break, and power fails. A *fail-safe* machine then does what harms least. A cat’s bowl with a lid stays open when its batteries are flat.]),
  ).map(((a, b)) => block(width: 100%, height: 22mm, breakable: false, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The same sensor hangs in two places. It notices a change in warmth. In a toilet it switches the light on for ten minutes. In a home, while the family is away, it sets off a siren.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((68mm, 1fr, 1fr), ([the mistake], [what it costs in the toilet], [what it costs in the home]), (
      [*False alarm:* a gecko runs over the sensor.], ha[A little electricity.], [],
      [*Miss:* somebody is there, but hardly moves.], [], ha[Nobody sees the burglar.]), row-h: 6.5mm, others: left)
  })
  #part("b", m: 1)[Which of the two may react to the smallest movement without much harm? Why? #ln(1)]
]
#Q(2, parts: true)[
  The gate gets a second beam: A is outside, B is inside. First A, then B: the counter *adds one*. First B, then A: it *takes one away*. It starts at 0, and the same people come again.
  #table-part("a", m: 1, {
    set text(size: 9.3pt)
    ruled((29mm,) + (1fr,) * 5, ([], [father, daughter], [the two friends], [the boy runs in], [out for his cap], [and in again]), ([the counter says], [], [], [], [], []), row-h: 6.2mm)
  })
  #part("b", m: 1)[Five people are inside. Which mistake of the single beam is mended, and which is left? #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  Job 5, the tents. A sensor gives a number to whatever moves, and *above* the limit a siren sounds. Here is one week. The three people were not allowed to be there.
  #block(above: 0.4em, below: 0em, week-pic)
  #part("a", m: 2)[Each dashed line is a limit. Count its false alarms (F) and its misses (M).
    #v(-0.6mm)
    #grid(columns: (1fr, 1fr, 1fr), ..D.alarm.limits.map(l => [*limit #l:* #h(1.5mm) F #blank(w: 11mm) #h(1mm) M #blank(w: 11mm)]))]
  #part("b", m: 1)[No limit is free of mistakes. Which two numbers show it? #blank(w: 12mm) and #blank(w: 12mm)]
]
#Q(4, parts: true)[
  #grid(columns: (1fr, 66mm), column-gutter: 5mm, align: (left + top, right + top),
    [Job 3, now in the estate’s garden. Every morning at 7 a probe reads how wet the soil is. *Below #D.garden.below*, the pump adds #D.garden.water to both beds. In a day the sunny bed loses #D.garden.loses.sunny, and the shady bed #D.garden.loses.shady. The probe belongs in the sunny bed. The gecko has moved it.],
    garden-pic)
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    let n = D.garden.mornings
    let cells(bed) = range(n).map(i => if i < D.garden.shown.at(bed).len() { ha(str(D.garden.shown.at(bed).at(i))) } else { [] })
    grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + horizon),
      ruled((32mm,) + (12.5mm,) * n, ([at 7, on morning], ..range(1, n + 1).map(i => [#i])), ([the sunny bed], ..cells("sunny"), [the shady bed], ..cells("shady")), row-h: 5.8mm),
      [Before any water. The \ pump first runs on \ morning #blank(w: 10mm).])
  })
  #part("b", m: 1)[No part is broken, and the program has no bug. What is wrong with the reading? #ln(1)]
]

#page-end()
#Q(5)[
  Job 4, the road. At the car park a helper stops the cars for children. At a crossing a button and a timer do it. What do the lights do? Add *F* for a false alarm or *M* for a miss.
  #block(above: 0.6em, below: 0.2em, {
    set text(size: 9.3pt)
    ruled((69mm, 46mm, 1fr, 13mm), ([what happens], [the helper], [the lights], [F or M]), (
      [A child can’t reach the button.], ha[stops the cars], [], [],
      [Somebody presses it and walks away.], ha[waves the cars on], [], [],
      [A ball rolls into the road, nobody behind it.], ha[stops: a child may follow], [], []), row-h: 6mm, others: left)
  })
]

#land(3)
#Q(6)[
  These machines are not broken. What has each one measured, and what is its rule?
  #block(above: 0.6em, below: 0.2em, {
    set text(size: 9.3pt)
    ruled((76mm, 1fr, 1fr), ([what you see], [what it has measured], [its rule]), (
      [A lift is full of balloons, up to the ceiling, and still stops for people who wait.], [], [],
      [A washing machine should spin now. It takes in water again and turns gently, left and right.], [], [],
      [A bowl reads one cat’s chip and opens for her alone. A second cat eats with her.], [], []), row-h: 9.2mm, others: left)
  })
]
#Q(7, parts: true)[
  A real case. One night in March 2018, in the USA, a car on test drove itself. A woman was pushing her bicycle across the road. The car hit her, and she died. The investigators found:
  #block(above: 0.5em, below: 0.4em, inset: (left: 2mm))[#set text(size: 9.5pt); #set par(leading: 0.5em)
    - The sensors noticed something 5.6 seconds before. The program never recognized a person on foot.
    - In an emergency the program waited one second before it braked. Its makers feared false alarms.
    - Somebody sat behind the wheel, to take over if needed, and was looking at a phone.]
  #part("a", m: 2)[That second was meant to prevent #blank(w: 40mm). It made #blank(w: 40mm) worse, because #box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))]
  #part("b", m: 2)[A court sentenced the person behind the wheel. Name two others who built the car, ran the test or allowed it, and say what each could have done. #lines(2, gap: 6.6mm)]
]

#land(4)
#Q(8, parts: true)[
  #grid(columns: (1fr, 36mm), column-gutter: 6mm, align: (left + top, right + top),
    [At many crossings in Singapore, people of 60 and above tap a card on a reader above the button. The green light then stays on for 3 to 13 seconds longer, depending on the width of the road.
      #part("a", m: 2)[Identify one input and one output of this system. #lines(1, gap: 7mm)]],
    scale(87%, reflow: true, crossing-pic))
  #part("b", m: 2)[Now a camera sees who is still on the road. Explain how this feedback could control the lights. #lines(2, gap: 6.6mm)]
  #part("c", m: 2)[Suggest, with a reason, what the lights should do when the camera fails. #lines(2, gap: 6.6mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same machine looks different from each flat. Knock on at least one door.])
#K(3)[The barrier of a car park has a beam of light under it. As long as something breaks the beam, the barrier stays up. “I have driven my car through ten times,” says the builder. “It works.” \ Write two tests that are more likely to find a fault.][
  #block(above: 0.5em, below: 0em, { set text(size: 9.3pt); ruled((1fr, 1fr), ([my test], [what should happen]), ([], [], [], []), row-h: 6.6mm) })]
#v(1.6mm)
#K(10)[An exam asks: “Explain one risk of a car that brakes by itself. [2]” \ *A*: “The sensor could fail, and then people could get hurt.” \ *B*: “It could mistake a low bridge for an obstacle and brake hard. The car behind could run into it.” \ Which answer earns both marks, and what does the other one lack? #ln(1) Write a risk of an automatic door that would earn both marks.][#ln(1)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([The sensor knows that somebody is there.], [With the right limit there are no mistakes.], [“Off” is always the safest state.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A4.3.3")[A model looks at a picture and says: a person, 0.72. The bus brakes from 0.50 up. \ Which number did people choose? #blank(w: 13mm) \ A higher one means more #blank(w: 25mm)]
    M("B2.3.2")[*If* the reading is below 30, start the pump. Today the probe’s wire is loose, and the reading is 0. What happens? Mend the rule. #ln(2)]
    M("A1.2.3")[Two sensors watch a door. Should the siren ring when both say yes, or when at least one does? Name the logic gate for \ fewer false alarms: #blank(w: 20mm) \ fewer misses: #blank(w: 20mm)]
    v(2mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#v(1fr)
#grid(columns: (1fr, 66mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- Four questions fit every machine: what it measures, by which rule, what moves, and what a mistake costs.
     - “Suggest, with a reason” wants one idea and its reason.
     - “Who is responsible?” A role, and what it could have done.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[The gecko wants a card for the crossing. It needs more time on the ceiling. The form asks for a thumbprint. It has sent all twenty toes.]
  })

#v(1fr)
#next-door-line[One small computer runs the last hour of the telematch.]
]

// ---------- the key plan: one page for the teacher, without answers ----------
#let key = keyplan(
  doors-note: [The other eight open in the other flats of this level. The level shows all ten.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 50 minutes: the gate, then questions 1 to 4.
      + Homework: questions 5 to 7 and one door.
      + Next lesson, 10 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [play it, before question 2])[One student sits beside the door of the room with an open book at each side of the face, sees only a strip of the doorway, and counts what passes. The others go in and out as they like: in pairs, arm in arm, with a bag held out. Compare the count with the people inside.]
    kp([A true number], [for question 1])[In a British survey of 2018, three in ten false alarms at home came from an insect, and one in ten from a pet.]
    kp([Two speeds], [same flat])[*More time:* lay a coin for every person in question 2, and a button for every count. \ *Flying:* in question 4, can one probe and one pump keep both beds between 20 and 60 for a month? Look at the difference between the beds.]
  },
  foot: {
    kp([Eight machines], [where each is met])[An automatic door at the gate and in door 10, a thermostat in Your turn, home security in questions 1 and 3, irrigation in 4, traffic lights in 5 and 8, a lift and a washing machine in 6, a vehicle in 7 and door 10.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
