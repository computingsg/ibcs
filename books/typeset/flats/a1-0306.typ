// Blk 1 #03-06: control system components. Its plan is blueprint/maps/a1-0306.json. The flat has no code.
// The walks with a blindfold and the curve of the dry cabinet are played by code/blind_walk.py, and
// code/make_a1_0306_data.py writes what the pages print. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.3.6", compact: true)
#let D = json("../gen/a1-0306.json")
#let c = F.colour

#let ha(x) = hand(size: 9.4pt, str(x))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let beside(grid-of, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, grid-of, { v(0.5mm); parts }))
#let caption(body) = block(below: 0.35em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))

// ---------- small drawing tools ----------
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(a, b, paint: ink, thick: 1.1pt, dash: none) = place(top + left, line(start: a, end: b, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))
#let arrow(..points, paint: ink, thick: 1pt) = {
  let p = points.pos()
  for i in range(p.len() - 1) { seg(p.at(i), p.at(i + 1), paint: paint, thick: thick) }
  let (a, b) = (p.at(-2), p.at(-1))
  let (dx, dy) = ((b.at(0) - a.at(0)) / 1mm, (b.at(1) - a.at(1)) / 1mm)
  let l = calc.sqrt(dx * dx + dy * dy)
  let (ux, uy) = (dx / l, dy / l)
  place(top + left, polygon(fill: paint, (b.at(0) + ux * 0.5mm, b.at(1) + uy * 0.5mm), (b.at(0) - ux * 1.9mm - uy * 1.1mm, b.at(1) - uy * 1.9mm + ux * 1.1mm), (b.at(0) - ux * 1.9mm + uy * 1.1mm, b.at(1) - uy * 1.9mm - ux * 1.1mm)))
}
#let bell(x, y, s: 3.2mm) = at(x, y, box(width: s, height: s, {
  place(top + left, curve(fill: lit, stroke: 0.7pt + ink, curve.move((0.04 * s, 0.8 * s)), curve.cubic((0.24 * s, 0.6 * s), (0.1 * s, 0.1 * s), (0.5 * s, 0.1 * s)), curve.cubic((0.9 * s, 0.1 * s), (0.76 * s, 0.6 * s), (0.96 * s, 0.8 * s)), curve.close()))
  at(0.4 * s, 0.84 * s, circle(radius: 0.1 * s, fill: ink))
}))

// ---------- the one picture of this flat: the court from above, lane by lane and whistle by whistle ----------
// walks: each one a list of lanes, from the start on, with its look. under: rows of cells below the court, one cell for a whistle.
#let court(n, walks: (), under: (), from: 1, to: D.lanes, w: 5.6mm, h: 3mm, name-w: 13mm, row-h: 4.7mm, ends: true, words: true, tail: ()) = {
  let head = 3.5mm
  let high = (to - from + 1) * h
  let x(i) = name-w + (i + 0.5) * w
  let y(l) = head + (l - from + 0.5) * h
  let wide = name-w + (n + 1) * w
  box(width: wide + if tail.len() > 0 { 1.6mm + tail.len() * 9.6mm } else if ends { 4.2mm } else { 0mm }, height: head + high + if under.len() > 0 { 0.9mm + under.len() * row-h } else { 0mm }, {
    if words { at(0mm, 0mm, text(size: 7.2pt, fill: soft-ink)[whistle]) }
    for i in range(n + 1) { at(name-w + i * w, 0mm, box(width: w, align(center, text(size: 7.2pt, fill: soft-ink, str(i))))) }
    at(name-w, head, rect(width: (n + 1) * w, height: high, fill: white))
    at(name-w, y(D.bell) - h / 2, rect(width: (n + 1) * w, height: h, fill: c.tint))
    for i in range(1, n + 1) { seg((name-w + i * w, head), (name-w + i * w, head + high), paint: rule-grey, thick: 0.4pt) }
    for l in range(from, to) { seg((name-w, y(l) + h / 2), (wide, y(l) + h / 2), paint: rule-grey, thick: 0.4pt) }
    at(name-w, head, rect(width: (n + 1) * w, height: high, stroke: 0.8pt + ink))
    if words { at(0mm, y(D.bell) - 1.3mm, text(size: 7.2pt, fill: soft-ink)[lane]) }
    for l in range(from, to + 1) { at(name-w - 4.6mm, y(l) - 1.25mm, box(width: 3.8mm, align(right, text(size: 7pt, weight: if l == D.bell { 700 } else { 400 }, fill: if l == D.bell { ink } else { soft-ink }, str(l))))) }
    if ends { bell(wide + 0.8mm, y(D.bell) - 1.7mm) }
    for wk in walks {
      let (paint, thick, dash, dot) = (wk.at("paint", default: c.deep), wk.at("thick", default: 1.5pt), wk.at("dash", default: none), wk.at("dot", default: 0.95mm))
      let p = wk.lanes
      for i in range(p.len() - 1) { seg((x(i), y(p.at(i))), (x(i + 1), y(p.at(i + 1))), paint: paint, thick: thick, dash: dash) }
      for (i, l) in p.enumerate() { at(x(i) - dot, y(l) - dot, circle(radius: dot, fill: if i == 0 { white } else { paint }, stroke: 0.9pt + paint)) }
    }
    for (i, t) in tail.enumerate() { at(wide + 1.6mm + i * 9.6mm, head + high - 2.9mm, box(width: 9.6mm, align(center, cond(t, weight: 700, size: 7.4pt)))) }
    for (k, (name, values)) in under.enumerate() {
      let top-of = head + high + 0.9mm + k * row-h
      at(0mm, top-of, box(height: row-h, align(left + horizon, text(size: 8pt, name))))
      for i in range(1, n + 1) {
        let v = values.at(i - 1, default: none)
        at(name-w + i * w, top-of, rect(width: w, height: row-h, stroke: 0.5pt + rule-grey, inset: 0pt, align(center + horizon, if v == none { [] } else { v })))
      }
      for i in range(tail.len()) { at(wide + 1.6mm + i * 9.6mm, top-of, rect(width: 9.6mm, height: row-h, stroke: 0.7pt + ink)) }
    }
  })
}
#let faint(lanes) = (lanes: lanes, paint: concrete, thick: 1pt, dot: 0.7mm)
#let mark(list, n, says) = range(1, n + 1).map(i => if i in list { cond(says, weight: 700, size: 8.2pt) } else { none })
#let said(list) = list.map(s => cond(s, weight: 700, size: 8.2pt, fill: if s == "•" { soft-ink } else { c.deep }))

// ---------- the walk, seen from the side ----------
#let player(x, ground, shirt: white, arms: (), legs: ((-1.2mm, 0mm), (1.2mm, 0mm)), blind: false) = {
  for (dx, dy) in legs { seg((x + calc.clamp(dx / 1mm, -1.2, 1.2) * 1mm, ground - 7mm), (x + dx, ground + dy), thick: 1.2pt) }
  at(x - 2.4mm, ground - 14.4mm, rect(width: 4.8mm, height: 8.2mm, radius: (top: 1.6mm, bottom: 0.4mm), fill: shirt, stroke: 0.8pt + ink))
  for (dx, dy) in arms { seg((x + calc.clamp(dx / 1mm, -1.6, 1.6) * 1mm, ground - 12.8mm), (x + dx, ground + dy), thick: 1.3pt) }
  at(x - 1.85mm, ground - 18.6mm, circle(radius: 1.85mm, fill: white, stroke: 0.8pt + ink))
  if blind {
    at(x - 1.95mm, ground - 17.7mm, rect(width: 3.9mm, height: 1.35mm, fill: c.deep))
    seg((x - 1.9mm, ground - 17mm), (x - 3.6mm, ground - 16mm), paint: c.deep, thick: 1.3pt)
    seg((x - 1.9mm, ground - 17mm), (x - 3.4mm, ground - 17.6mm), paint: c.deep, thick: 1.3pt)
  }
}
#let scene = box(width: 50mm, height: 25.6mm, {
  let g = 24.6mm
  seg((0mm, g), (50mm, g), thick: 0.9pt)
  // the caller on a chair, with a loudhailer
  seg((3.2mm, g - 6.4mm), (9mm, g - 6.4mm), thick: 1.8pt)
  seg((3.4mm, g - 14mm), (3.4mm, g), thick: 1.2pt)
  seg((8.6mm, g - 6.4mm), (8.6mm, g), thick: 1.2pt)
  seg((6mm, g - 7.4mm), (11mm, g - 7.4mm), thick: 1.4pt)
  seg((11mm, g - 7.4mm), (11.4mm, g), thick: 1.4pt)
  at(4.2mm, g - 15.4mm, rect(width: 4.4mm, height: 8.2mm, radius: (top: 1.5mm, bottom: 0.4mm), fill: c.tint, stroke: 0.8pt + ink))
  at(4.6mm, g - 19.6mm, circle(radius: 1.85mm, fill: white, stroke: 0.8pt + ink))
  seg((7.6mm, g - 13.6mm), (10.2mm, g - 16.4mm), thick: 1.3pt)
  place(top + left, polygon(fill: lit, stroke: 0.8pt + ink, (8.8mm, g - 18.2mm), (13mm, g - 20.2mm), (13mm, g - 14.8mm), (8.8mm, g - 16.8mm)))
  at(14.2mm, g - 23.6mm, cond([LEFT!], weight: 700, size: 9pt, fill: c.deep))
  // the player
  player(27mm, g, shirt: white, arms: ((6mm, -14.8mm), (6.2mm, -12.4mm)), legs: ((-2.8mm, 0mm), (2.6mm, 0mm)), blind: true)
  // the bell on its stand, and the gecko
  seg((47.4mm, g), (47.4mm, g - 22mm), thick: 1.8pt)
  seg((47.4mm, g - 22mm), (41.8mm, g - 22mm), thick: 1.8pt)
  seg((42mm, g - 22mm), (42mm, g - 20mm), thick: 0.9pt)
  bell(39mm, g - 20.4mm, s: 6mm)
  at(45.6mm, g - 10.4mm, cicak(h: 7.4mm, turn: 4deg))
})

// ---------- the loop as a ring ----------
#let node(x, y, w, h, says, word, fill: white) = at(x, y, rect(width: w, height: h, radius: 1.4mm, fill: fill, stroke: 0.9pt + ink, inset: (x: 1.2mm, y: 0.6mm), align(center + horizon, { set par(leading: 0.42em); set text(size: 8.8pt); says; linebreak(); text(weight: 700, fill: c.deep, word) })))
#let lab(x, y, w, body, a: center) = at(x, y, box(width: w, align(a, { set par(leading: 0.4em); text(size: 8.2pt, body) })))
#let ring = box(width: 178mm, height: 30mm, {
  let (t, h) = (4.2mm, 10.2mm)
  let (m, u) = (t + h / 2, 19.6mm)
  node(0mm, t, 32mm, h, [the lane of the bell], [set point], fill: c.tint)
  arrow((32mm, m), (43.4mm, m))
  node(44mm, t, 46mm, h, [the caller’s head, with a rule], [controller, control algorithm])
  arrow((90mm, m), (105.4mm, m))
  lab(90mm, m - 4.3mm, 15mm)[a call]
  lab(90mm, m + 1.1mm, 15mm)[*output*]
  node(106mm, t, 28mm, h, [the player’s legs], [actuator])
  arrow((134mm, m), (147.4mm, m))
  lab(134mm, m - 4.3mm, 12.6mm)[a step]
  node(148mm, t, 30mm, h, [the player’s lane], [what we control], fill: c.tint)
  arrow((163mm, 0.2mm), (163mm, t - 0.6mm), paint: soft-ink)
  lab(119mm, 0mm, 42.6mm, a: right)[drift, wind and the gecko]
  arrow((163mm, t + h), (163mm, u + h / 2), (136.6mm, u + h / 2))
  lab(137mm, u + h / 2 - 4.3mm, 25mm)[*feedback*]
  node(106mm, u, 30mm, h, [the caller’s eyes], [sensor])
  arrow((106mm, u + h / 2), (67mm, u + h / 2), (67mm, t + h + 0.6mm))
  lab(69mm, u + h / 2 - 4.3mm, 36mm)[the lane that they read]
  lab(69mm, u + h / 2 + 1.1mm, 36mm)[*input*]
})

// ---------- the curve of the cabinet ----------
#let curve-of-cabinet = {
  let q = D.q9
  let (left-w, sx, top-y, sy, lo, hi) = (11mm, 0.405mm, 3mm, 1.2mm, 38, 62)
  let px(m) = left-w + m * sx
  let py(h) = top-y + (hi - h) * sy
  box(width: left-w + q.minutes * sx + 3mm, height: 39.5mm, {
    for h in range(lo, hi + 1, step: 2) { seg((px(0), py(h)), (px(q.minutes), py(h)), paint: rule-grey, thick: if calc.rem(h, 10) == 0 { 0.9pt } else { 0.4pt }) }
    for m in range(0, q.minutes + 1, step: 30) { seg((px(m), py(hi)), (px(m), py(lo)), paint: rule-grey, thick: 0.4pt) }
    for h in (40, 50, 60) { at(0mm, py(h) - 1.3mm, box(width: left-w - 1.4mm, align(right, text(size: 7.6pt)[#h %]))) }
    at(px(0), py(hi), rect(width: q.minutes * sx, height: (hi - lo) * sy, stroke: 0.8pt + ink))
    for i in range(q.corners.len() - 1) { seg((px(q.corners.at(i).at(0)), py(q.corners.at(i).at(1))), (px(q.corners.at(i + 1).at(0)), py(q.corners.at(i + 1).at(1))), paint: c.deep, thick: 1.7pt) }
    let b = py(lo) + 1.2mm
    at(px(0), b, rect(width: q.minutes * sx, height: 3mm, stroke: 0.6pt + ink))
    for (s, e) in q.runs { at(px(s), b, rect(width: (e - s) * sx, height: 3mm, fill: c.deep)) }
    at(0mm, b + 0.2mm, box(width: left-w - 1.4mm, align(right, text(size: 7.6pt)[plate])))
    for m in range(0, q.minutes + 1, step: 30) { at(px(m) - 7mm, b + 3.8mm, box(width: 14mm, align(center, text(size: 7.6pt, if m == 0 { [minute 0] } else { str(m) })))) }
    at(px(0), 0mm - 0.6mm, text(size: 7.6pt, fill: soft-ink)[humidity (a grey line for every 2 %), and when the plate is on])
  })
}

// ---------- the machine of question 11 ----------
#let cpap = box(width: 62mm, height: 32mm, {
  let g = 30mm
  // the machine: a fan, a chip, a chamber with water on a plate
  at(0mm, g - 15mm, rect(width: 27mm, height: 15mm, radius: 1.6mm, fill: white, stroke: 1pt + ink))
  at(2mm, g - 12.6mm, circle(radius: 3.6mm, fill: c.tint, stroke: 0.8pt + ink))
  for a in (0deg, 90deg, 180deg, 270deg) { place(top + left, dx: 5.6mm, dy: g - 9mm, rotate(a, origin: top + left, polygon(fill: c.deep, (0mm, 0mm), (2.6mm, -1.3mm), (3mm, 0.3mm)))) }
  at(2mm, g - 4.4mm, box(width: 7.2mm, align(center, cond([FAN], weight: 700, size: 6.6pt))))
  at(13mm, g - 10.4mm, rect(width: 12mm, height: 7.4mm, radius: 0.8mm, fill: rgb("#d9e8f5"), stroke: 0.8pt + ink))
  at(13mm, g - 9mm, box(width: 12mm, align(center, cond([WATER], weight: 700, size: 6.6pt))))
  seg((13mm, g - 2.2mm), (25mm, g - 2.2mm), paint: c.deep, thick: 2.2pt)
  // the hose
  place(top + left, curve(stroke: (paint: ink, thickness: 3.4pt), curve.move((27mm, g - 11mm)), curve.cubic((36mm, g - 24mm), (40mm, g - 30mm), (49mm, g - 14.6mm))))
  place(top + left, curve(stroke: (paint: white, thickness: 2pt), curve.move((26.6mm, g - 10.4mm)), curve.cubic((36mm, g - 24mm), (40mm, g - 30mm), (49mm, g - 14.6mm))))
  // the sleeper
  at(44mm, g - 5mm, rect(width: 16mm, height: 5mm, radius: 1.6mm, fill: pale, stroke: 0.8pt + ink))
  at(48.4mm, g - 13mm, circle(radius: 4.2mm, fill: white, stroke: 0.9pt + ink))
  place(top + left, polygon(fill: lit, stroke: 0.8pt + ink, (47.6mm, g - 13.4mm), (51.6mm, g - 14.6mm), (51mm, g - 10.4mm), (48.2mm, g - 9.6mm)))
  place(top + left, curve(stroke: 0.8pt + ink, curve.move((54mm, g - 11.4mm)), curve.quad((55mm, g - 10.4mm), (56mm, g - 11.4mm))))
  at(57.4mm, g - 20.4mm, cond([z], weight: 700, size: 9pt))
  at(60mm, g - 24.4mm, cond([z], weight: 700, size: 11pt))
  seg((0mm, g), (62mm, g), thick: 0.9pt)
})

// ---------- the cistern of door 7 ----------
#let cistern = box(width: 40mm, height: 26mm, {
  let water = rgb("#d9e8f5")
  at(1mm, 11.4mm, rect(width: 32mm, height: 13mm, fill: water))
  seg((1mm, 11.4mm), (33mm, 11.4mm), paint: rgb("#7fb0d8"), thick: 1pt)
  seg((1mm, 3mm), (1mm, 24.4mm), thick: 1.6pt)
  seg((1mm, 24.4mm), (33mm, 24.4mm), thick: 1.6pt)
  seg((33mm, 24.4mm), (33mm, 3mm), thick: 1.6pt)
  // the pipe, the valve and its spout
  seg((39.4mm, 6.4mm), (27mm, 6.4mm), thick: 4pt)
  seg((39.4mm, 6.4mm), (27.4mm, 6.4mm), paint: water, thick: 2.2pt)
  at(24.4mm, 4.2mm, rect(width: 4.4mm, height: 4.4mm, radius: 0.5mm, fill: c.tint, stroke: 0.9pt + ink))
  seg((26.6mm, 8.6mm), (26.6mm, 10.4mm), thick: 2pt)
  // the arm and the ball
  seg((24.4mm, 6.6mm), (10mm, 10.4mm), thick: 1.5pt)
  at(6mm, 7.6mm, circle(radius: 3.4mm, fill: lit, stroke: 0.9pt + ink))
  lab(4mm, 15mm, 11mm)[ball]
  lab(12mm, 3.6mm, 9mm)[arm]
  lab(21.6mm, 0.4mm, 10mm)[valve]
})

#let W = D.worked
#assert(D.bell == 5 and D.lanes == 9 and W.drift == (2, 5, 8, 11) and W.alone.last() == 9 and W.led.last() == 5 and W.calls.filter(s => s == "L").len() == 4, message: "the worked example")
#assert(D.turn.start == 7, message: "your turn starts in lane 7")
#assert(D.q1.feet == (4, 8) and D.q1.steps == (5, 9), message: "question 1: the feet at 4 and 8, the steps at 5 and 9")
#assert(D.q2.gust == (3,) and D.q2.by == 3 and D.q2.whistles == 7, message: "question 2: three lanes at whistle 3")
#assert(D.q3.whistles == 4 and D.q3.start == 5, message: "question 3: four whistles from lane 5")
#assert(D.q4.start == 7 and D.q4.whistles == 10, message: "question 4: ten whistles from lane 7")
#assert(D.q5.drift == (1, 3, 5, 7, 9, 11) and D.q5.band == 2, message: "question 5: a drift at every second whistle, a band of two lanes")
#assert(D.q6.start == 8 and D.q7.start == 7 and D.q7.walks.len() == 4, message: "questions 6 and 7")
#assert(D.q10.hertz == (100, 1000, 5000), message: "question 10: a hum, a beep and a squeak")

#let pages = flat-pages[
#opener(
  before: (("A1.3.4", [polling, interrupts]), ("A1.1.1", [a CPU at work])),
  story: [The site steadies an air-con, in lesson A1.3.6.],
  side: {
    v(0.6mm)
    scene
    v(0.6mm)
    notice([Rules of the walk], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.48em)
      1 No peeping. \ 2 The bell does not move. \ 3 If it moved, see rule 1.
    ]
  },
  agak: [In “Left, left, stop!” a player with a blindfold walks to a bell. At every whistle, twelve in all, the player goes one mat forward. The court has nine lanes: lane 1 is on the player’s left, and lane 9 on the right. The player starts in lane 5. The bell hangs at the far end of lane 5.

    The feet drift to the right now and then, and the player does not know it.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(1mm)
      grid(columns: (1fr, auto), row-gutter: 2.6mm, align: (left + bottom, right + bottom),
        [(a) Nobody helps. In which lane does the player end?], blank(w: 13mm),
        [(b) Before each step, a caller may call “left” or “right”. \ #h(4.6mm) How many calls does this walk need?], blank(w: 13mm),
        [(c) In which lane does the walk with the caller end?], blank(w: 13mm))
    })
    In a real test, people with a blindfold were told to walk straight on. Many walked in circles, and some circles were less than 20 metres wide.])

#sec([Like this], [the same walk, alone and with a caller], note: [The court from above. The player walks from left to right.])
#block(width: 100%, above: 0.6em, below: 0.6em, breakable: false, grid(columns: (auto, auto), column-gutter: 1fr, align: left + top,
  [#caption[alone] #court(D.whistles, walks: ((lanes: W.alone),), under: (([the feet], mark(W.drift, D.whistles, "R")),), w: 5.3mm, h: 2.4mm, row-h: 4.2mm)],
  [#caption[with a caller] #court(D.whistles, walks: ((lanes: W.led),), under: (([the feet], mark(W.drift, D.whistles, "R")), ([the caller], said(W.calls))), w: 5.3mm, h: 2.4mm, row-h: 4.2mm, name-w: 15mm)]))
At whistles 2, 5, 8 and 11 the feet land one lane to the right (R). *Alone*, nobody notices, and the player ends in lane 9. *The caller* reads the lane before every step and keeps to one rule. *More than 5: call left (L). Less than 5: call right (R). At 5: be silent (a dot).* Four calls bring the player to the bell.
#block(width: 100%, above: 0.8em, below: 0.6em, ring)
At the next whistle the caller sees what the last call has done. That is *feedback*, and it makes the loop *closed*. Without the caller nothing comes back: the loop is *open*.
#tint-note([Your turn])[Start in lane #D.turn.start, with no drift. The first three calls: #blank(w: 8mm) #blank(w: 8mm) #blank(w: 8mm) #h(2mm) Lane 5 is reached at whistle #blank(w: 9mm).]

#page-end()
#sec([Die die must know], [three facts and four words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Measure, compare, act, and again.], [A sensor measures. The controller compares the reading with the set point, and an actuator acts.]),
    (2, [Closed or open?], [Ask: does a sensor measure what the actuator changes? If it does, the loop is closed. If it doesn’t, the loop is open.]),
    (3, [A transducer changes energy.], [It turns one form of energy into another, such as warmth into a voltage. Sensors and actuators are kinds of transducer.]),
  ).map(((n, a, b)) => block(width: 100%, height: 24.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.6em, below: 0.5em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *Set point:* the value that we want. #h(1mm) *Input:* the reading that goes into the controller. #h(1mm) *Output:* the signal that the controller sends to the actuator. #h(1mm) *Feedback:* the result of an action, measured and sent back to the controller.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The player learns a route by heart, to walk alone. In practice the feet drift to the *right* at whistles 4 and 8, so the route has a step to the left at whistles 5 and 9: the grey line. On the day the player wears other shoes, and the feet drift to the *left* at whistles 4 and 8.
  #beside(court(D.whistles, walks: (faint(D.q1.practice),), under: (([the feet], mark(D.q1.feet, D.whistles, "L")), ([the route], mark(D.q1.steps, D.whistles, "L"))), from: 1, to: 7, w: 5.1mm, h: 2.9mm, name-w: 14mm, row-h: 4.4mm), {
    part("a", m: 2)[Draw the walk of the day, by heart. \ It ends in lane #blank(w: 9mm). \ With the caller: lane #blank(w: 9mm).]
    part("b", m: 1)[Which of the two walks is an open loop? \ The walk #blank(w: 30mm)]
  }, gap: 4mm)
  #part("c", m: 1)[The practice walk was perfect. Why did it not help on the day? #ln(1)]
]
#Q(2, parts: true)[
  The player walks with the caller, and the feet do not drift. At whistle 3, just after the step, a gust of wind pushes the player *three* lanes to the right.
  #beside({
    let s = D.q2.shown
    let cells(key) = range(D.q2.whistles).map(i => if i < s.len() { ha(s.at(i).at(key)) } else { [] })
    ruled((28mm,) + (7mm,) * D.q2.whistles, ([whistle], ..range(1, D.q2.whistles + 1).map(i => [#i])), (
      [the caller reads], ..cells("reads"),
      [the caller calls], ..cells("call"),
      [the new lane], ..cells("lane")), row-h: 5.5mm)
  }, {
    part("a", m: 2)[Fill in the table.]
    part("b", m: 1)[The input of the controller is what the caller #blank(w: 15mm). The output is what the caller #blank(w: 15mm).]
  }, gap: 4mm)
  #part("c", m: 1)[The gust came at whistle 3. At which whistle does the caller act on it, and why not sooner? #ln(1)]
]
#Q(3, parts: true)[
  The gecko has turned the caller’s chair a little. Now every lane looks *one lane too low*: lane 5 looks like lane 4. The caller does not know. The start is in lane 5, and nothing pushes.
  #part("a", m: 1)[After four whistles the player stands in lane #blank(w: 9mm), and the caller reads lane #blank(w: 9mm).]
  #part("b", m: 1)[“There is feedback, so the walk ends at the bell.” Is that right? Give a reason. #ln(1)]
  #part("c", m: 2)[The heater of a pool for babies is set to 32 °C. Its sensor reads 2 °C too low. When the display says 32 °C, the water is at #blank(w: 11mm) °C. How could somebody find the fault? #ln(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  The loudhailer is broken. A runner takes each call to the player, *one whistle late*, so the first step goes straight on. Nothing pushes. The grey line is the same walk without the runner.
  #beside({
    let s = D.q4.shown
    court(D.q4.whistles, walks: (faint(D.q4.in_time),), under: (([caller reads], s.map(r => ha(r.reads))), ([caller calls], s.map(r => ha(r.call))), ([player hears], s.map(r => ha(r.hears)))), from: 3, to: 7, w: 5.5mm, h: 2.9mm, name-w: 19mm, row-h: 4.3mm)
  }, {
    part("a", m: 2)[Fill in the rows, and draw the late walk.]
    part("b", m: 1)[The player reaches lane 5, and still steps to the left. Why? #ln(1)]
    part("c", m: 1)[The walk never comes to rest. It swings between lanes #blank(w: 8mm) and #blank(w: 8mm).]
  }, gap: 4mm)
  #part("d", m: 1)[A shower reacts to the tap after five seconds. What do you do after each turn, and why? #ln(1)]
]
#Q(5, parts: true)[
  The feet drift to the right at every odd whistle. The grey line is caller A with the usual rule. Caller B has a sore throat: silent until the player is *two* lanes off, and then calling until the reading is 5.
  #beside(court(D.whistles, walks: (faint(D.q5.plain),), under: (([A calls], said(D.q5.calls)), ([B calls], ())), from: 4, to: 7, w: 5.2mm, h: 3.1mm, name-w: 14mm, row-h: 4.6mm, tail: ([CALLS], [STARTS])), {
    part("a", m: 3)[Draw the walk with B, and fill in B’s row. Then count for both callers. \ A *start* is a call after a whistle without one.]
  }, gap: 4mm)
  #part("b", m: 2)[An air compressor goes on at 6 bar and off at 8. Why not both at 7? Name a gain and a cost. #ln(1)]
]
#Q(6, parts: true)[
  From now on a call may say how many lanes: one, two or three. The feet do not drift.
  #part("a", m: 1)[Caller C always calls *two* lanes. From lane #D.q6.start, the next four lanes are #range(4).map(i => blank(w: 7.5mm)).join(h(1.5mm))]
  #beside({
    set text(size: 9.3pt)
    ruled((27mm, 9mm, 9mm, 9mm, 9mm), ([lanes off], [1], [2], [3], [4]), ([lanes in the call], [], [], [], []), row-h: 6mm)
  }, part("b", m: 2)[Write a better *control algorithm*: from every lane, the player is in lane 5 within two whistles, and stays.])
  #part("c", m: 1)[The usual rule asks only on which side the player is. What more must the eyes tell your rule? #ln(1)]
]
#Q(7, parts: true)[
  Four more walks start in lane #D.q7.start, and nothing pushes them. In each walk *one* part is broken.
  #part("a", m: 2)[Write the number of the broken part beside each letter. (Walk D runs off the court.)]
  #block(width: 100%, above: 0.3em, below: 0.3em, breakable: false, grid(columns: (auto, auto, auto, auto, 1fr), column-gutter: 3mm, align: left + top,
    ..D.q7.walks.enumerate().map(((i, p)) => box(width: 29.5mm, { cond(("A", "B", "C", "D").at(i), weight: 700, size: 9.6pt, fill: c.deep); h(1.5mm); blank(w: 9mm); v(-1.2mm); court(D.q7.whistles, walks: ((lanes: p, dot: 0.8mm),), w: 3.5mm, h: 2.2mm, name-w: 5mm, ends: false, words: false) })),
    { set text(size: 9.2pt); set par(leading: 0.48em); v(3.4mm)
      grid(columns: (3.6mm, 1fr), row-gutter: 1.7mm, [*1*], [The legs only walk straight on.], [*2*], [The rule mixes up left and right.], [*3*], [The eyes always see lane 7.], [*4*], [The eyes add one to every lane.]) }))
  #part("b", m: 3)[A water heater is set to 60 °C. All morning it has shown 20 °C, with its heating element “on”. \ The fault is in the #blank(w: 29mm) or in the #blank(w: 29mm). What would you measure? #ln(1)]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  In the game the controller is a person. In a machine it is a chip with one sensor. Who can do this?
  #beside({
    set text(size: 9.3pt)
    ruled((75mm, 15mm, 13mm), ([], [caller], [chip]), (
      [compare a reading with the value that we want], tick-box, tick-box,
      [get tired, and look away], tick-box, tick-box,
      [notice that the bell hangs in another lane today], tick-box, tick-box,
      [read, compare and call 1,000 times a second], tick-box, tick-box), row-h: 5.4mm)
  }, {
    part("a", m: 2)[Tick the boxes.]
    part("b", m: 1)[Mend it: “The controller of the pool wants the babies to be warm.” #lines(2, gap: 6.4mm)]
  })
]
#Q(9, parts: true)[
  Mould can grow on a lens when the air stays damp for days, so a photo club keeps its cameras in a dry cabinet. A sensor measures the humidity. A chip switches a cold plate on and off. Water from the air collects on the plate and runs out at the back. All the time, a little damp air leaks in.
  #beside(curve-of-cabinet, {
    part("a", m: 2)[Translate from the court.]
    set text(size: 9.3pt)
    ruled((28mm, 1fr), ([on the court], [in the cabinet]), ([the caller’s eyes], [], [the caller’s head], [], [the player’s legs], [], [the drift], []), row-h: 6.2mm)
  })
  #part("b", m: 2)[The plate goes on when the humidity is #blank(w: 11mm) %, and off when it is #blank(w: 11mm) %.]
  #part("c", m: 1)[Somebody opened the door at about minute #blank(w: 12mm).]
  #part("d", m: 1)[After that, did the plate work *harder* than before, or *longer*? How does the curve show it? #ln(1)]
]
#Q(10, parts: true)[
  Headphones that cancel noise play the noise again, upside down, and the two waves add up to almost nothing. A microphone picks up the noise, a chip turns the wave over, and a small loudspeaker plays it. If the chip is late by half a wave, nothing is cancelled: the noise gets louder.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    ruled((36mm, 1fr, 1fr, 1fr), ([], [sensor or actuator?], [energy that goes in], [energy that comes out]), ([the microphone], [], [], [], [the loudspeaker], [], [], []), row-h: 6.2mm)
  })
  #part("a", m: 2)[Both parts are transducers. Fill in the table.]
  #part("b", m: 1)[Half a wave of a hum (100 Hz) lasts 5 ms, and half a wave of a beep (1,000 Hz) lasts 0.5 ms. \ Half a wave of a squeak (5,000 Hz) lasts #blank(w: 13mm) ms.]
  #part("c", m: 1)[Why do these headphones cancel a hum better than a squeak? #ln(1)]
  #part("d", m: 2)[One model has its microphone *outside* the ear cup. Another has it *inside*, beside your ear. In which of them is the loop closed? Explain. #lines(2, gap: 6.4mm)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 60mm), column-gutter: 5mm, align: (left + top, right + top),
    [Some people stop breathing again and again while they sleep, because their airway closes. A CPAP machine keeps it open: all night it blows air through a hose into a mask. A doctor sets the pressure. A sensor measures it, and a microcontroller changes the speed of the fan.

      On its way the air passes over water on a warm plate, so that it is not too dry. The user sets the plate to a level from 1 to 5. In this model, nothing measures how damp the air is.],
    cpap)
  #part("a", m: 3)[Identify the sensor, the actuator and the set point of the loop that controls the pressure. #lines(2, gap: 7mm)]
  #part("b", m: 3)[At night the mask slips and lets out some air. Explain how feedback brings the pressure back. #lines(3, gap: 7mm)]
  #part("c", m: 2)[State, with a reason, whether the warm plate is part of an open loop or a closed loop. #lines(2, gap: 7mm)]
  #part("d", m: 2)[Suggest how the dampness of the air could be controlled by a closed loop. #lines(2, gap: 7mm)]
]

#sec([Jio a friend], [set your own question])
Break one part of the loop in secret: the eyes, the rule or the legs. Choose a lane to start in, and write down the lanes of the next eight whistles. A friend finds the part. Nobody needs a blindfold.
#jio-box(q-lines: 2, a-lines: 2)

#sec([Knock next door], [other points of view], note: [The same loop looks different from each flat. Knock on at least two doors.])
#K(2)[Three friends fill a glass up to a line. One watches the glass, and may only say a number. One looks at the wall, and may only say “pour” or “stop”. One pours, with closed eyes. \ What should the number tell? #blank(w: 98mm) \ The rule of the second friend: #blank(w: 95mm) \ Why should “stop” come a little before the water is at the line? #blank(w: 46mm)]

#page-end()
#K(4)[Your shirt is made of polyester: one dot, so 110 °C at most. The bus comes in ten minutes. You turn the iron to three dots, 200 °C, “so that it gets hot sooner”. The coil in this iron is either on or off. \ The iron is at 110 °C: #h(2mm) #tick-box sooner #h(3mm) #tick-box later #h(3mm) #tick-box at the same time as on one dot \ What happens after that? #blank(w: 88mm) \ So the dial does not set how fast the iron heats. It sets #blank(w: 62mm)]
#K(7)[#place(top + right, cistern)#box(width: 117mm)[An old cistern needs no chip and no plug. A hollow ball floats on the water. As the water rises, the ball lifts an arm. When the water is high enough, the arm has shut the valve.] \ The sensor: #blank(w: 28mm) The actuator: #blank(w: 28mm) \ Somebody bends the arm, and now the water stops lower. \ What has changed in the loop? #blank(w: 50mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([A sensor decides what to do.], [An actuator is always a motor.], [A timer gives a machine feedback.], line-gap: 6.6mm, gap: 0.7em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [“Explain how feedback ...” wants the whole round: what is measured, compared, done, and measured again.],
      [Name the part and its job in *this* machine. “A sensor” alone says too little.],
      [Words such as *level* or *timer* in a question are worth a second look. Who measures the result?])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      Grandmother cooks by agak-agak. She tastes, adds a little salt and tastes again: a closed loop. The recipe on the packet is an open loop. It has never tasted her soup.
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A4.3.6")[A program learns a game by playing it. After every move it gets a point or loses one. In a control system, what do we call this? \ #blank(w: 68mm)]
    v(0.6mm)
    M("B1.1.4")[A flowchart asks: 6 bar or less? Then switch the motor on. If not: 8 bar or more? Then switch it off. Now it reads 7 bar, and the motor is running. What happens to the motor? #blank(w: 34mm)]
    v(0.6mm)
    M("A1.3.4")[Once a minute, the chip of the dry cabinet asks its sensor for a reading, whether anything has changed or not. \ This is called #blank(w: 40mm)]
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
#next-door-line[Next door, the loop goes out into the street.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the walk, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 15 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [play it, before question 1])[Rows of floor tiles are the lanes. One student wears a scarf over the eyes, one calls, one claps for the whistle, and one moves the walker a lane to the side at the claps on a card. Two walk along, so that nobody meets a wall. The class draws the walk.]
    kp([Two speeds], [same flat])[*More time:* move a counter on the drawing for every whistle, and say the call aloud. \ *Flying:* in question 4, let two runners make every call two whistles late. Is the swing wider, or only slower?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
