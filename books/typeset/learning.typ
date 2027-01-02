// The drawings of Blk 4, machine learning: a field of dots, a tree of questions, a matrix, curves, and the cut through
// Blk 31 that opens every flat of the block. Import it BEFORE flat.typ:
//    #import "../learning.typ": *
//    #import "../flat.typ": *
//
//    dots-of(d)        1. a field of dots, with a line, errors, cuts, areas, rings and centres when they are asked for
//    questions-of(d)   2. a tree of questions: yes always goes to the right
//    matrix-of(d)      3. what the visit found against what the box said, four numbers and their sums
//    curves-of(d)      4. one or two curves over the same steps: one full, one dashed, the name at the end of each
//    cut-of(d)         5. the cut through Blk 31: who heard it, the pipe, the box, and who is still on the list
//    ml-item(it)          any of them from one item, (p: "dots", ...), as the site takes it: dots, questions, matrix, curves, cut
//    learning-size(it)    prints how wide and how high an item comes out, in millimetres, for whoever plans a page
//
// Every d is one dictionary of numbers, words and lists, the same for the page and for the site. Lengths are millimetres
// without a unit. A place that the learner fills in is none in the data, or is named in ask, and its answer stands nowhere
// in the data: NOTHING HERE KNOWS A RIGHT ANSWER, and the build stops when one stands beside its place.
//
// A sound from the pipe is a full square, a sound from a person is an empty circle, a sound that nobody knows is a question
// mark. So everything can be read on a grey copy. Small letters are 7 pt or larger. When something would touch, the build
// stops with a sentence that says what, and what to change. Names here begin with "ln-" when they are for this file only.
#import "theme.typ": *

// ---------- small things, all in millimetres ----------
#let ln-at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let ln-mid(x, y, body, w: 16, h: 5) = ln-at(x - w / 2, y - h / 2, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let ln-seg(p, q, stroke) = place(top + left, line(start: (p.at(0) * 1mm, p.at(1) * 1mm), end: (q.at(0) * 1mm, q.at(1) * 1mm), stroke: stroke))
#let ln-poly(points, fill: none, stroke: none) = place(top + left, polygon(fill: fill, stroke: stroke, ..points.map(p => (p.at(0) * 1mm, p.at(1) * 1mm))))
#let ln-dots = (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))
// small words: cut to the height of a capital, so that they stand in the middle of a box
#let ln-word(body, size: 7.6pt, weight: 500, fill: ink, track: 0em) = text(font: "Fira Sans", stretch: 75%, weight: weight, size: size, fill: fill, tracking: track, top-edge: "cap-height", bottom-edge: "baseline", body)
#let ln-num(v) = if type(v) in (int, float, decimal) { str(v).replace("-", "−") } else { v }
// a count as the pages write it, with a comma at the thousands: 1,200
#let ln-count(v) = if type(v) != int or calc.abs(v) < 1000 { ln-num(v) } else {
  let (d, k) = (str(calc.abs(v)), calc.rem(str(calc.abs(v)).len(), 3))
  (if v < 0 { "−" } else { "" }) + ((if k > 0 { (d.slice(0, k),) } else { () }) + range(k, d.len(), step: 3).map(i => d.slice(i, i + 3))).join(",")
}
#let ln-wide(body) = measure(body).width / 1mm
#let ln-high(body) = measure(body).height / 1mm
#let ln-mm(v) = if type(v) == length { v / 1mm } else { v }
#let ln-list(v) = if type(v) == array { v } else { (v,) }
#let ln-stop(ok, what, say) = assert(ok, message: what + ": " + say)
// a dictionary with keys that nobody knows is a slip of the pen
#let ln-keys(d, known, what) = for k in d.keys() { ln-stop(k in known, what, "there is no key \"" + k + "\". There are " + known.join(", ")) }
#let ln-fits(w, what, body) = layout(size => {
  ln-stop(w * 1mm <= size.width + 0.3mm, what, "the drawing is " + repr(calc.round(w, digits: 1)) + " mm wide, and its place " + repr(calc.round(size.width / 1mm, digits: 1)) + " mm")
  body
})
// does the piece of line p q cross the box r = (x0, y0, x1, y1)? does a circle?
#let ln-crosses(p, q, r) = {
  let (t0, t1) = (0.0, 1.0)
  let (dx, dy) = (q.at(0) - p.at(0), q.at(1) - p.at(1))
  let ok = true
  for (a, b) in ((-dx, p.at(0) - r.at(0)), (dx, r.at(2) - p.at(0)), (-dy, p.at(1) - r.at(1)), (dy, r.at(3) - p.at(1))) {
    if calc.abs(a) < 0.000001 { if b < 0 { ok = false } }
    else if a < 0 { t0 = calc.max(t0, b / a) } else { t1 = calc.min(t1, b / a) }
  }
  ok and t0 <= t1
}
#let ln-rings-it(m, q, r) = {
  let near = (calc.max(r.at(0) - m.at(0), 0, m.at(0) - r.at(2)), calc.max(r.at(1) - m.at(1), 0, m.at(1) - r.at(3)))
  let far = (calc.max(calc.abs(r.at(0) - m.at(0)), calc.abs(r.at(2) - m.at(0))), calc.max(calc.abs(r.at(1) - m.at(1)), calc.abs(r.at(3) - m.at(1))))
  calc.norm(..near) <= q + 0.2 and calc.norm(..far) >= q - 0.2
}
#let ln-meets(a, b) = a.at(0) < b.at(2) and b.at(0) < a.at(2) and a.at(1) < b.at(3) and b.at(1) < a.at(3)

// ---------- the signs: told apart by their shape ----------
#let ln-kinds = (pipe: "pipe", person: "person", "?": "not known yet", dot: "a sound", one: "group 1", two: "group 2", three: "group 3")
// one sign in a box of 3 mm
#let ln-sign(kind, c, s: 1) = box(width: 3mm * s, height: 3mm * s, {
  let u = 1mm * s
  if kind == "pipe" { place(center + horizon, rect(width: 2.4 * u, height: 2.4 * u, fill: ink)) }
  else if kind == "person" { place(center + horizon, circle(radius: 1.2 * u, fill: white, stroke: 1.1pt * s + ink)) }
  else if kind == "?" { place(center + horizon, text(font: "Fira Sans", size: 11.5pt * s, weight: 800, fill: c.deep, top-edge: "cap-height", bottom-edge: "baseline", stroke: none)[?]) }
  else if kind == "one" { place(top + left, polygon(fill: ink, (1.5 * u, 0.05 * u), (2.95 * u, 2.65 * u), (0.05 * u, 2.65 * u))) }
  else if kind == "two" { place(top + left, polygon(fill: white, stroke: 1pt * s + ink, (1.5 * u, 0.1 * u), (2.9 * u, 1.5 * u), (1.5 * u, 2.9 * u), (0.1 * u, 1.5 * u))) }
  else if kind == "three" { for (a, b) in (((0.4, 0.4), (2.6, 2.6)), ((2.6, 0.4), (0.4, 2.6))) { place(top + left, line(start: a.map(v => v * u), end: b.map(v => v * u), stroke: 1.5pt * s + ink)) } }
  else { place(center + horizon, circle(radius: 0.95 * u, fill: ink)) }
})
// the sign and its word, as in a key
#let ln-said(kind, word, c, size: 7.6pt, weight: 600) = box(baseline: 0.55mm, ln-sign(kind, c, s: 0.9)) + h(1mm) + ln-word(size: size, weight: weight, word)

// ---------- 1. a field of dots ----------
#let ln-axis(a, unit, what) = {
  ln-stop(type(a) == dictionary and "to" in a, "dots-of", what + " needs a dictionary with at least to, as (name: \"knocks\", to: 13)")
  ln-keys(a, ("name", "from", "to", "step", "mm"), "dots-of, " + what)
  let o = (name: "", from: 0, step: 1, mm: unit) + a
  ln-stop(o.to > o.from and o.step > 0, "dots-of", what + " runs from " + ln-num(o.from) + " to " + ln-num(o.to) + " in steps of " + ln-num(o.step))
  o.insert("len", (o.to - o.from) * o.mm)
  o.insert("ticks", range(calc.floor((o.to - o.from) / o.step + 0.0001) + 1).map(i => o.from + i * o.step))
  o
}
// the piece of y = m x + c that lies in the field, or none
#let ln-clip(m, c, X, Y) = {
  let (a, b) = (X.from, X.to)
  let there = true
  if m == 0 { there = c >= Y.from and c <= Y.to } else {
    let (u, v) = ((Y.from - c) / m, (Y.to - c) / m)
    a = calc.max(a, calc.min(u, v))
    b = calc.min(b, calc.max(u, v))
  }
  if not there or a >= b { none } else { ((a, m * a + c), (b, m * b + c)) }
}
#let ln-dots-keys = ("p", "cap", "x", "y", "unit", "dots", "line", "lines", "errors", "cuts", "areas", "rings", "centres", "steps", "key", "ask", "words")
// where everything stands, in millimetres. It asks for the width of words, so it needs a context
#let ln-dots-plan(d) = {
  let what = "dots-of"
  ln-keys(d, ln-dots-keys, what)
  let stop(ok, say) = ln-stop(ok, what, say)
  let unit = ln-mm(d.at("unit", default: 5))
  let (X, Y) = (ln-axis(d.x, unit, "x"), ln-axis(d.y, unit, "y"))
  let asks = ln-list(d.at("ask", default: ()))
  for a in asks {
    stop(a in ("line", "errors", "cuts", "rings", "centres", "dots", "kinds"), "ask: there is no place \"" + a + "\". There are line, errors, cuts, rings, centres, dots, kinds")
    let holds = (line: ("line", "lines"), errors: ("errors",), cuts: ("cuts", "areas"), rings: ("rings",), centres: ("centres",)).at(a, default: ())
    for k in holds { stop(k not in d, "the learner draws the " + a + ", and " + k + " stands in the data") }
  }
  let small(t, size: 7.2pt, weight: 500, fill: ink) = ln-word(size: size, weight: weight, fill: fill, t)
  // the numbers on the axes: every second, or every fifth, where they would run into each other
  let thin(T, need) = { let pitch = T.step * T.mm; let n = (1, 2, 5, 10, 20).find(n => n * pitch >= need); if n == none { 50 } else { n } }
  let wide = calc.max(..Y.ticks.map(v => ln-wide(small(ln-num(v)))))
  let every-x = thin(X, calc.max(..X.ticks.map(v => ln-wide(small(ln-num(v))))) + 0.9)
  let every-y = thin(Y, 2.7)
  let left = wide + 1.5
  let top = if Y.name == none or Y.name != "" { 5.2 } else { 1.7 }
  let px(v) = left + (v - X.from) * X.mm
  let py(v) = top + (Y.to - v) * Y.mm
  let inside(at, slack: 0) = at.at(0) >= X.from - slack and at.at(0) <= X.to + slack and at.at(1) >= Y.from - slack and at.at(1) <= Y.to + slack
  // the dots
  let dots = d.at("dots", default: ()).enumerate().map(((i, p)) => {
    let p = if type(p) == array { (at: p) } else { p }
    ln-keys(p, ("no", "at", "is", "side", "write", "mark"), what + ", dot " + str(i + 1))
    let call = "dot " + if p.at("no", default: none) != none { ln-num(p.no) } else { str(i + 1) + " of the list" }
    stop(type(p.at) == array and p.at.len() == 2, call + " needs at: (x, y)")
    stop(inside(p.at), call + " at (" + ln-num(p.at.at(0)) + ", " + ln-num(p.at.at(1)) + ") is outside the field")
    let kind = p.at("is", default: "dot")
    stop(kind in ln-kinds, call + " is " + repr(kind) + ". A dot is one of " + ln-kinds.keys().join(", "))
    (no: p.at("no", default: none), at: p.at, kind: kind, side: p.at("side", default: none), write: p.at("write", default: asks.contains("kinds")), mark: p.at("mark", default: false), call: call, x: px(p.at.at(0)), y: py(p.at.at(1)))
  })
  for (i, a) in dots.enumerate() {
    if a.write { stop(a.kind in ("dot", "?"), a.call + " has a place to write its kind, and the kind stands in the data") }
    for b in dots.slice(i + 1) { stop(calc.norm(a.x - b.x, a.y - b.y) >= 2.9, a.call + " and " + b.call + " lie on each other") }
  }
  let known = dots.filter(p => p.kind != "?")
  // the lines
  let lines = (if "line" in d { (d.line,) } else { () }) + d.at("lines", default: ())
  let lines = lines.map(l => {
    let l = if type(l) == array { (m: l.at(0), c: l.at(1)) } else { l }
    ln-keys(l, ("m", "c", "name", "dash", "above", "below"), what + ", a line")
    let cut = ln-clip(l.m, l.c, X, Y)
    stop(cut != none, "the line y = " + ln-num(l.m) + "x + " + ln-num(l.c) + " does not meet the field")
    (m: l.m, c: l.c, name: l.at("name", default: none), dash: l.at("dash", default: false), above: l.at("above", default: none), below: l.at("below", default: none), p: (px(cut.at(0).at(0)), py(cut.at(0).at(1))), q: (px(cut.at(1).at(0)), py(cut.at(1).at(1))))
  })
  // the errors: an upright piece from each dot to the first line
  let wants = d.at("errors", default: false)
  if wants != false { stop(lines.len() > 0, "errors need a line") }
  let errors = if wants == false { () } else {
    let all = known.enumerate().map(((i, p)) => (p: p, y: py(lines.first().m * p.at.at(0) + lines.first().c), say: if type(wants) == array { wants.at(i, default: none) } else { none }))
    if type(wants) == array { stop(wants.len() == known.len(), "errors has " + str(wants.len()) + " names for " + str(known.len()) + " dots") }
    for e in all { stop(e.y >= top - 0.01 and e.y <= top + Y.len + 0.01, "the error of " + e.p.call + " runs out of the field") }
    all.filter(e => calc.abs(e.y - e.p.y) > 0.3).map(e => (x: e.p.x, y0: e.p.y, y1: e.y, say: e.say))
  }
  // the cuts, along x or along y
  let cuts = d.at("cuts", default: ()).map(k => {
    ln-keys(k, ("x", "y", "from", "to", "name", "dash"), what + ", a cut")
    stop(("x" in k) != ("y" in k), "a cut stands on x or on y: (x: 6.5) or (y: 5.5, from: 0, to: 6.5)")
    let up = "x" in k
    let (T, O) = if up { (X, Y) } else { (Y, X) }
    let (v, a, b) = (if up { k.x } else { k.y }, k.at("from", default: O.from), k.at("to", default: O.to))
    stop(v > T.from and v < T.to and a >= O.from and b <= O.to and a < b, "the cut at " + ln-num(v) + " is outside the field")
    let (p, q) = if up { ((px(v), py(a)), (px(v), py(b))) } else { ((px(a), py(v)), (px(b), py(v))) }
    for s in dots { stop(not ln-crosses(p, q, (s.x - 1, s.y - 1, s.x + 1, s.y + 1)), "the cut at " + ln-num(v) + " runs through " + s.call + ". Put it between two numbers, as " + ln-num(v - 0.5)) }
    (p: p, q: q, up: up, name: k.at("name", default: none), dash: k.at("dash", default: false))
  })
  let areas = d.at("areas", default: ()).map(a => {
    ln-keys(a, ("x", "y", "is", "name"), what + ", an area")
    let (x0, x1) = a.at("x", default: (X.from, X.to))
    let (y0, y1) = a.at("y", default: (Y.from, Y.to))
    (r: (px(x0), py(y1), px(x1), py(y0)), kind: a.at("is", default: none), name: a.at("name", default: a.at("is", default: none)))
  })
  // a ring round the nearest k: halfway between the last one inside and the first one outside. It finds its size itself
  let rings = d.at("rings", default: ()).map(r => {
    ln-keys(r, ("at", "k", "name"), what + ", a ring")
    let m = (px(r.at.at(0)), py(r.at.at(1)))
    let far = known.filter(p => p.at != r.at).map(p => calc.norm(p.x - m.at(0), p.y - m.at(1))).sorted()
    stop(r.k >= 1 and r.k <= far.len(), "a ring round " + str(r.k) + " dots, and there are " + str(far.len()))
    let last = far.at(r.k - 1)
    let next = far.at(r.k, default: last + 3)
    stop(next - last > 0.05, "a ring round " + str(r.k) + " is not possible: number " + str(r.k) + " and number " + str(r.k + 1) + " are equally far")
    (m: m, k: r.k, r: (last + next) / 2, name: r.at("name", default: none), tight: next - last < 1)
  })
  let centres = d.at("centres", default: ()).map(k => {
    ln-keys(k, ("at", "name", "path"), what + ", a centre")
    stop(inside(k.at), "the centre " + ln-num(k.at("name", default: "")) + " is outside the field")
    let m = (px(k.at.at(0)), py(k.at.at(1)))
    for s in dots { let far = calc.norm(s.x - m.at(0), s.y - m.at(1)); stop(far < 0.3 or far >= 3.6, "the centre " + ln-num(k.at("name", default: "")) + " touches " + s.call) }
    (m: m, name: ln-num(k.at("name", default: "")), path: k.at("path", default: ()).map(p => (px(p.at(0)), py(p.at(1)))))
  })
  let steps = d.at("steps", default: ()).map(s => {
    ln-keys(s, ("from", "to", "x", "y"), what + ", steps")
    (p: (px(s.from.at(0)), py(s.from.at(1))), q: (px(s.to.at(0)), py(s.to.at(1))), x: ln-num(s.at("x", default: none)), y: ln-num(s.at("y", default: none)))
  })
  // the words look for a place where nothing else is
  let strokes = lines.map(l => (l.p, l.q)) + cuts.map(k => (k.p, k.q)) + errors.map(e => ((e.x, e.y0), (e.x, e.y1))) + centres.map(k => { let w = k.path + (k.m,); range(w.len() - 1).map(i => (w.at(i), w.at(i + 1))) }).join(default: ()) + steps.map(s => ((s.p, (s.q.at(0), s.p.at(1))), ((s.q.at(0), s.p.at(1)), s.q))).join(default: ())
  let taken = dots.map(p => { let r = if p.mark { 2.3 } else { 1.45 }; (p.x - r, p.y - r, p.x + r, p.y + r) }) + centres.map(k => (k.m.at(0) - 2.2, k.m.at(1) - 2.2, k.m.at(0) + 2.2, k.m.at(1) + 2.2))
  let free(r, taken, own: none) = {
    r.at(0) >= left + 0.3 and r.at(1) >= top - 1.4 and r.at(2) <= left + X.len + 1.6 and r.at(3) <= top + Y.len - 0.3 and taken.enumerate().all(((i, t)) => i == own or not ln-meets(r, t)) and strokes.all(s => not ln-crosses(s.at(0), s.at(1), r)) and rings.all(g => not ln-rings-it(g.m, g.r, r))
  }
  let says = ()
  // (the list of what is taken goes in each time: a function here would keep the list as it was when it was written)
  let look(taken, tries, w, h, own: none, air: 0, first: r => true) = {
    let boxes = tries.map(t => (t.at(0) - w / 2, t.at(1) - h / 2, t.at(0) + w / 2, t.at(1) + h / 2)).filter(r => free((r.at(0) - air, r.at(1) - air, r.at(2) + air, r.at(3) + air), taken, own: own))
    let best = boxes.find(first)
    if best != none { best } else { boxes.at(0, default: none) }
  }
  let keep(r) = (r.at(0) - 0.5, r.at(1), r.at(2) + 0.5, r.at(3))
  for k in centres {
    if k.name == "" { continue }
    let r = look(taken, ((1, 1), (1, -1), (-1, 1), (-1, -1)).map(s => (k.m.at(0) + s.at(0) * 2.95, k.m.at(1) - s.at(1) * 2.95)), 2.9, 2.9, own: dots.len() + centres.position(o => o == k))
    stop(r != none, "the number " + k.name + " of a centre finds no free place")
    taken.push(keep(r))
    says.push((r: r, t: "centre", body: k.name))
  }
  for (i, p) in dots.enumerate() {
    if p.no == none and not p.write { continue }
    let word = if p.no == none { none } else { small(size: 7pt, ln-num(p.no)) }
    let w = (if word == none { 0 } else { ln-wide(word) + 0.5 }) + if p.write { 4.6 } else { 0 }
    let h = if p.write { 3.6 } else { 2.3 }
    let out = if p.mark { 1.1 } else { 0 }
    let (ex, ey) = (1.35 + out + w / 2, 1.0 + out + h / 2)
    let tries = if p.side != none { ((p.x + p.side.at(0) * ex, p.y - p.side.at(1) * ey),) } else {
      ((1, 1), (1, -1), (-1, 1), (-1, -1)).map(s => (p.x + s.at(0) * ex, p.y - s.at(1) * ey)) + ((p.x + 1.75 + out + w / 2, p.y), (p.x - 1.75 - out - w / 2, p.y), (p.x, p.y - 1.6 - out - h / 2), (p.x, p.y + 1.6 + out + h / 2))
    }
    // a number stands nearer to its own dot than to any other, as long as there is such a place
    let mine(r) = { let m = ((r.at(0) + r.at(2)) / 2, (r.at(1) + r.at(3)) / 2); let near = calc.norm(m.at(0) - p.x, m.at(1) - p.y); dots.enumerate().all(((j, o)) => j == i or calc.norm(m.at(0) - o.x, m.at(1) - o.y) * 0.8 >= near) }
    let r = look(taken, tries, w, h, own: i, first: mine)
    stop(r != none, "the number of " + p.call + " finds no free place" + if p.side == none { ". Give the field more room (unit), or leave something out" } else { " at the side that you gave it. Leave side out, and it looks for one itself" })
    taken.push(keep(r))
    says.push((r: r, t: "no", body: p.no, write: p.write))
  }
  for (i, e) in errors.enumerate() {
    if e.say == none { continue }
    let w = ln-wide(small(weight: 700, ln-num(e.say))) + 0.7
    let y = (e.y0 + e.y1) / 2
    let beyond = if e.y0 > e.y1 { 2.9 } else { -2.9 }
    let r = look(taken, (0.7, 1.7, 2.6).map(s => (y, e.y1, e.y0).map(v => ((e.x + s + w / 2, v), (e.x - s - w / 2, v))).join()).join() + ((e.x, e.y0 + beyond),), w, 2.3)
    stop(r != none, "the name \"" + ln-num(e.say) + "\" of an error finds no free place")
    taken.push(keep(r))
    says.push((r: r, t: "error", body: e.say))
  }
  for s in steps {
    for (say, at) in ((s.x, ((s.p.at(0) + s.q.at(0)) / 2, s.p.at(1))), (s.y, (s.q.at(0), (s.p.at(1) + s.q.at(1)) / 2))) {
      if say == none { continue }
      let w = ln-wide(small(weight: 700, say)) + 0.7
      let r = look(taken, ((at.at(0), at.at(1) - 1.9), (at.at(0), at.at(1) + 1.9), (at.at(0) + 1 + w / 2, at.at(1)), (at.at(0) - 1 - w / 2, at.at(1))), w, 2.3)
      stop(r != none, "the number \"" + say + "\" of a step finds no free place")
      taken.push(keep(r))
      says.push((r: r, t: "step", body: say))
    }
  }
  for l in lines {
    if l.name == none { continue }
    let w = ln-wide(small(weight: 700, l.name)) + 0.8
    let (ux, uy) = (l.q.at(0) - l.p.at(0), l.q.at(1) - l.p.at(1))
    let n = calc.norm(ux, uy)
    let (ux, uy) = (ux / n, uy / n)
    let off = calc.abs(uy) * w / 2 + calc.abs(ux) * 1.2 + 0.8
    let tries = (0.86, 0.94, 0.75, 0.6, 0.45, 0.3, 0.15).map(t => (1, -1).map(s => (l.p.at(0) + t * n * ux + s * uy * off, l.p.at(1) + t * n * uy - s * ux * off))).join()
    let r = look(taken, tries, w, 2.4)
    stop(r != none, "the name \"" + l.name + "\" of a line finds no free place")
    taken.push(keep(r))
    says.push((r: r, t: "line", body: l.name))
  }
  for l in lines {
    let n = calc.norm(l.q.at(0) - l.p.at(0), l.q.at(1) - l.p.at(1))
    let (ux, uy) = ((l.q.at(0) - l.p.at(0)) / n, (l.q.at(1) - l.p.at(1)) / n)
    for (word, s) in ((l.above, 1), (l.below, -1)) {
      if word == none { continue }
      let w = ln-wide(small(size: 7.4pt, weight: 700, word)) + 2.6
      let off = calc.abs(uy) * w / 2 + calc.abs(ux) * 1.7
      let tries = (2, 4.5, 8, 12, 17).map(far => (0.9, 0.78, 0.66, 0.5, 0.35, 0.2, 0.1).map(t => (l.p.at(0) + t * n * ux + s * uy * (off + far), l.p.at(1) + t * n * uy - s * ux * (off + far)))).join()
      let r = look(taken, tries, w, 3.4, air: 0.4)
      stop(r != none, "the word \"" + word + "\" beside a line finds no free place")
      taken.push(keep(r))
      says.push((r: r, t: "area", body: word))
    }
  }
  for g in rings {
    if g.name == none { continue }
    let w = ln-wide(small(weight: 700, g.name)) + 1
    // on the ring itself, so the ring does not count here
    let r = (90deg, 60deg, 120deg, 45deg, 135deg, 270deg, 300deg, 240deg, 30deg, 150deg, 0deg, 180deg).map(a => (g.m.at(0) + g.r * calc.cos(a), g.m.at(1) - g.r * calc.sin(a))).map(t => (t.at(0) - w / 2, t.at(1) - 1.2, t.at(0) + w / 2, t.at(1) + 1.2)).find(r => r.at(0) >= left + 0.3 and r.at(2) <= left + X.len and r.at(1) >= top and r.at(3) <= top + Y.len - 0.3 and taken.all(t => not ln-meets(r, t)) and strokes.all(s => not ln-crosses(s.at(0), s.at(1), r)) and rings.all(o => o == g or not ln-rings-it(o.m, o.r, r)))
    stop(r != none, "the name \"" + g.name + "\" of a ring finds no free place")
    taken.push(keep(r))
    says.push((r: r, t: "ring", body: g.name))
  }
  for k in cuts {
    if k.name == none { continue }
    let w = ln-wide(small(weight: 700, ln-num(k.name))) + 1
    let (x0, y0, x1, y1) = (k.p.at(0), calc.max(k.p.at(1), k.q.at(1)), k.q.at(0), calc.min(k.p.at(1), k.q.at(1)))
    let tries = if k.up { (0.06, 0.15, 0.3, 0.5, 0.7, 0.9).map(t => (1, -1).map(s => (x0 + s * (0.7 + w / 2), y1 + t * (y0 - y1)))).join() } else { (0.94, 0.06, 0.8, 0.2, 0.5).map(t => (1, -1).map(s => (calc.min(calc.max(x0 + t * (x1 - x0), x0 + w / 2 + 0.3), x1 - w / 2 - 0.3), k.p.at(1) - s * 1.9))).join() }
    let r = look(taken, tries, w, 2.4)
    stop(r != none, "the name \"" + ln-num(k.name) + "\" of a cut finds no free place")
    taken.push(keep(r))
    says.push((r: r, t: "cut", body: ln-num(k.name)))
  }
  for a in areas {
    if a.name == none { continue }
    let w = ln-wide(small(size: 7.4pt, weight: 700, a.name)) + 2.6
    let (x0, y0, x1, y1) = a.r
    let tries = ((x1 - w / 2 - 0.6, y0 + 2.2), (x0 + w / 2 + 0.6, y0 + 2.2), (x1 - w / 2 - 0.6, y1 - 2.2), (x0 + w / 2 + 0.6, y1 - 2.2), ((x0 + x1) / 2, y0 + 2.2), ((x0 + x1) / 2, y1 - 2.2), ((x0 + x1) / 2, (y0 + y1) / 2), (x0 + w / 2 + 0.6, (y0 + y1) / 2), (x1 - w / 2 - 0.6, (y0 + y1) / 2))
    let r = look(taken, tries, w, 3.4, air: 0.4)
    stop(r != none, "the name \"" + a.name + "\" of an area finds no free place")
    taken.push(keep(r))
    says.push((r: r, t: "area", body: a.name))
  }
  // the key under the field: one sign and one word for every kind that is there
  let named = d.at("key", default: auto)
  let words = ln-kinds + d.at("words", default: (:))
  let there = ln-kinds.keys().filter(k => dots.any(p => p.kind == k) and (k != "dot" or k in d.at("words", default: (:))))
  let key = if named == false { () } else { there }
  let bottom = 3.5 + if X.name == none or X.name != "" { 3.8 } else { 0 }
  (X: X, Y: Y, px: px, py: py, left: left, top: top, every: (every-x, every-y), dots: dots, lines: lines, errors: errors, cuts: cuts, areas: areas, rings: rings, centres: centres, steps: steps,
    says: says, key: key.map(k => (k, words.at(k))), w: left + X.len + 2, h: top + Y.len + bottom + if key.len() > 0 { 4.6 } else { 0 }, asks: asks)
}
#let dots-of(d) = context {
  let c = blocks.at(blk.get())
  let P = ln-dots-plan(d)
  let (X, Y, px, py) = (P.X, P.Y, P.px, P.py)
  let small(t, size: 7.2pt, weight: 500, fill: ink) = ln-word(size: size, weight: weight, fill: fill, t)
  let (x0, x1, y0, y1) = (P.left, P.left + X.len, P.top + Y.len, P.top)
  ln-fits(P.w, "dots-of", box(width: P.w * 1mm, height: P.h * 1mm, {
    for a in P.areas { ln-at(a.r.at(0), a.r.at(1), rect(width: (a.r.at(2) - a.r.at(0)) * 1mm, height: (a.r.at(3) - a.r.at(1)) * 1mm, fill: c.tint)) }
    for (i, v) in X.ticks.enumerate() {
      ln-seg((px(v), y0), (px(v), y1), 0.35pt + rule-grey)
      if calc.rem(i, P.every.at(0)) == 0 { ln-seg((px(v), y0), (px(v), y0 + 0.8), 0.6pt + ink); ln-mid(px(v), y0 + 2.3, small(ln-num(v)), w: 10, h: 2.6) }
    }
    for (i, v) in Y.ticks.enumerate() {
      ln-seg((x0, py(v)), (x1, py(v)), 0.35pt + rule-grey)
      if calc.rem(i, P.every.at(1)) == 0 { ln-seg((x0 - 0.8, py(v)), (x0, py(v)), 0.6pt + ink); ln-at(x0 - 1.4 - 10, py(v) - 1.3, box(width: 10mm, height: 2.6mm, align(right + horizon, small(ln-num(v))))) }
    }
    ln-seg((x0, y0 + 0.17), (x0, y1), 1pt + ink)
    ln-seg((x0, y0), (x1, y0), 1pt + ink)
    if X.name == none { ln-seg((x1 - 26, y0 + 7), (x1, y0 + 7), ln-dots) } else if X.name != "" { ln-at(x1 - 60, y0 + 4.3, box(width: 60mm, height: 2.8mm, align(right + horizon, small(size: 7.8pt, weight: 700, X.name)))) }
    if Y.name == none { ln-seg((0, 3.2), (26, 3.2), ln-dots) } else if Y.name != "" { ln-at(0, 0.3, box(height: 2.8mm, align(left + horizon, small(size: 7.8pt, weight: 700, Y.name)))) }
    for k in P.cuts { ln-seg(k.p, k.q, (paint: c.deep, thickness: 1.5pt, dash: if k.dash { "dashed" } else { none })) }
    place(top + left, dx: x0 * 1mm, dy: y1 * 1mm, box(width: X.len * 1mm, height: Y.len * 1mm, clip: true, for g in P.rings { ln-at(g.m.at(0) - x0 - g.r, g.m.at(1) - y1 - g.r, circle(radius: g.r * 1mm, stroke: (paint: c.deep, thickness: 1pt, dash: (2.6pt, 1.8pt)))) }))
    for s in P.steps { ln-seg(s.p, (s.q.at(0), s.p.at(1)), (paint: c.deep, thickness: 0.9pt, dash: (1.6pt, 1.4pt))); ln-seg((s.q.at(0), s.p.at(1)), s.q, (paint: c.deep, thickness: 0.9pt, dash: (1.6pt, 1.4pt))) }
    for l in P.lines { ln-seg(l.p, l.q, (paint: ink, thickness: 1.2pt, dash: if l.dash { "dashed" } else { none }, cap: "round")) }
    for e in P.errors { ln-seg((e.x, e.y0), (e.x, e.y1), 1.5pt + c.deep); ln-seg((e.x - 0.8, e.y1), (e.x + 0.8, e.y1), 1pt + c.deep) }
    for k in P.centres {
      let w = k.path + (k.m,)
      for i in range(w.len() - 1) { ln-seg(w.at(i), w.at(i + 1), (paint: c.deep, thickness: 0.9pt, dash: (1.6pt, 1.4pt))) }
      for p in k.path { ln-at(p.at(0) - 0.9, p.at(1) - 0.9, circle(radius: 0.9mm, fill: white, stroke: 0.8pt + c.deep)) }
    }
    for k in P.centres {
      let (x, y) = k.m
      for (a, b) in ((1, 0), (-1, 0), (0, 1), (0, -1)) { ln-seg((x + a * 2, y + b * 2), (x + a * 3, y + b * 3), 1.3pt + c.deep) }
      ln-at(x - 2.1, y - 2.1, circle(radius: 2.1mm, fill: white, stroke: 1.3pt + c.deep))
      ln-seg((x - 0.7, y), (x + 0.7, y), 0.9pt + c.deep)
      ln-seg((x, y - 0.7), (x, y + 0.7), 0.9pt + c.deep)
    }
    for s in P.says {
      let (a, b, e, f) = s.r
      if s.t == "centre" { ln-at(a, b, circle(radius: (e - a) * 0.5mm, fill: c.deep)); ln-mid((a + e) / 2, (b + f) / 2, small(weight: 700, fill: white, s.body), w: 4, h: 3); continue }
      ln-at(a, b, rect(width: (e - a) * 1mm, height: (f - b) * 1mm, fill: white, radius: if s.t == "area" { 0.6mm } else { 0mm }, stroke: if s.t == "area" { 0.6pt + c.deep } else { none }))
      let body = if s.t == "no" { (if s.body != none { small(size: 7pt, ln-num(s.body)) }) + if s.write { h(0.6mm) + box(width: 4mm, height: 3.4mm, baseline: 25%, radius: 0.4mm, fill: white, stroke: 0.6pt + concrete) } } else if s.t == "area" { small(size: 7.4pt, weight: 700, fill: c.deep, s.body) } else { small(weight: 700, fill: if s.t == "line" { ink } else { c.deep }, ln-num(s.body)) }
      ln-at(a, b, box(width: (e - a) * 1mm, height: (f - b) * 1mm, align(center + horizon, body)))
    }
    for p in P.dots { if p.mark { ln-at(p.x - 2.25, p.y - 2.25, rect(width: 4.5mm, height: 4.5mm, radius: 0.8mm, stroke: 1.3pt + c.deep)) }; ln-at(p.x - 1.5, p.y - 1.5, ln-sign(p.kind, c)) }
    if P.key.len() > 0 { ln-at(x0, P.h - 3.3, box(height: 3mm, P.key.map(((k, w)) => ln-said(k, w, c)).join(h(4.5mm)))) }
  }))
}

// ---------- 2. a tree of questions ----------
// A question is a box with round ends, an end is a box with corners. Yes always goes to the right.
#let ln-tree-keys = ("p", "cap", "ask", "yes", "no", "leaf", "counts", "mark", "qw", "kinds", "way", "lw")
#let ln-tree-node(n, o, path, root: false) = {
  let what = "questions-of"
  let call = if path == () { "the first question" } else { "the box after " + path.join(", ") }
  let stop(ok, say) = ln-stop(ok, what, say)
  ln-keys(n, if root { ln-tree-keys } else { ("ask", "yes", "no", "leaf", "counts", "mark", "write") }, what + ", " + call)
  stop(("ask" in n) != ("leaf" in n), call + " is a question (ask, yes, no) or an end (leaf)")
  let on = o.way == none or path == o.way.slice(0, calc.min(path.len(), o.way.len()))
  let small(t, size: 7.8pt, weight: 600, fill: ink) = ln-word(size: size, weight: weight, fill: fill, t)
  let mark = n.at("mark", default: none)
  // how many of each kind came down to here: 5 and a square, 0 and a circle
  let counts = n.at("counts", default: none)
  let counted = "counts" in n
  if counted and counts != none { stop(type(counts) == array and counts.len() == o.kinds.len(), call + ": counts has one number for each of " + o.kinds.join(", ")) }
  if "leaf" in n {
    let word = n.leaf
    let w = calc.max(if word == none { o.lw } else { ln-wide(small(word)) + 4 + if word in ln-kinds { 3.6 } else { 0 } }, if counted { o.kinds.len() * 7.6 + 1.5 } else { 0 }, 15)
    let h = if counted { 9.6 } else { 5.8 }
    return (t: "leaf", word: word, counts: counts, counted: counted, mark: mark, w: w, h: h, bw: w, bh: h, mid: w / 2, on: path, kids: ())
  }
  for k in ("yes", "no") { stop(k in n, call + " has no box for " + k) }
  let word = n.ask
  let inner = o.qw - 4.6
  let (tw, th) = if word == none { (inner, 3) } else { let m = measure(block(width: (inner + 0.4) * 1mm, { set par(leading: 1.15mm, justify: false); small(word) })); let one = ln-wide(small(word)); (calc.min(one, inner), m.height / 1mm) }
  let (bw, bh) = (tw + 4.6, calc.max(6, th + 3.4) + if counted { 3.6 } else { 0 })
  let (a, b) = (ln-tree-node(n.no, o, path + ("no",)), ln-tree-node(n.yes, o, path + ("yes",)))
  let gap = 3
  let drop = 7
  // the two ways stand under the question, as near to each other as their boxes allow
  let apart = calc.max(a.w - a.mid + gap + b.mid, 15)
  let first = calc.max(a.mid, bw / 2 - apart / 2)
  let mid = first + apart / 2
  let w = calc.max(first + apart + b.w - b.mid, mid + bw / 2)
  (t: "ask", word: word, counts: counts, counted: counted, mark: mark, bw: bw, bh: bh, tw: tw, mid: mid, w: w, h: bh + drop + calc.max(a.h, b.h), drop: drop, on: path,
    kids: ((way: "no", x: first - a.mid, at: first, n: a), (way: "yes", x: first + apart - b.mid, at: first + apart, n: b)))
}
#let ln-tree-plan(d) = {
  let o = (qw: 36, lw: 22, kinds: ("pipe", "person"), way: none) + d
  ln-stop(o.qw >= 20, "questions-of", "qw, the width of a question, is at least 20")
  (root: ln-tree-node(d, o, (), root: true), way: o.way, kinds: o.kinds)
}
#let questions-of(d) = context {
  let c = blocks.at(blk.get())
  let P = ln-tree-plan(d)
  let small(t, size: 7.8pt, weight: 600, fill: ink) = ln-word(size: size, weight: weight, fill: fill, t)
  let counts(n) = P.kinds.enumerate().map(((i, k)) => (if n.counts == none or n.counts.at(i) == none { box(width: 4mm, height: 2.4mm, baseline: 0.5mm, stroke: (bottom: ln-dots)) } else { small(size: 7.4pt, str(n.counts.at(i))) }) + h(0.7mm) + if k in ln-kinds { box(baseline: 0.45mm, ln-sign(k, c, s: 0.8)) } else { small(size: 7pt, weight: 500, k) }).join(h(2.2mm))
  // is this box on the way that is drawn bold?
  let bold(path) = P.way != none and path == P.way.slice(0, calc.min(path.len(), P.way.len())) and path.len() <= P.way.len()
  let draw(n, x, y) = {
    let bx = x + n.mid - n.bw / 2
    for k in n.kids {
      let hot = bold(k.n.on)
      let s = (paint: if hot { c.deep } else { ink }, thickness: if hot { 2.2pt } else { 0.9pt }, cap: "round", join: "round")
      let (x0, y0, x1) = (x + n.mid, y + n.bh, x + k.at)
      place(top + left, curve(stroke: s, curve.move((x0 * 1mm, y0 * 1mm)), curve.line((x0 * 1mm, (y0 + 1.8) * 1mm)), curve.line((x1 * 1mm, (y0 + 1.8) * 1mm)), curve.line((x1 * 1mm, (y0 + n.drop) * 1mm))))
    }
    for k in n.kids {
      let hot = bold(k.n.on)
      ln-mid(x + k.at, y + n.bh + 4.3, box(fill: white, inset: (x: 0.7mm, y: 0.6mm), small(weight: if hot { 800 } else { 600 }, fill: if hot { c.deep } else { ink }, k.way)), w: 10)
      draw(k.n, x + k.x, y + n.bh + n.drop)
    }
    let hot = bold(n.on)
    let s = if hot { 1.8pt + c.deep } else { 1pt + ink }
    let words = if n.word == none { box(width: (n.bw - 5) * 1mm, height: 3mm, stroke: (bottom: ln-dots)) } else { (if n.t == "leaf" and n.word in ln-kinds { box(baseline: 0.5mm, ln-sign(n.word, c, s: 0.9)) + h(0.8mm) }) + small(weight: if n.t == "leaf" { 700 } else { 600 }, n.word) }
    ln-at(bx, y, box(width: n.bw * 1mm, height: n.bh * 1mm, radius: if n.t == "ask" { 2.8mm } else { 0.6mm }, fill: if n.t == "ask" { white } else { c.tint }, stroke: s, align(center + horizon, {
      set par(leading: 1.15mm, justify: false)
      if n.t == "ask" { block(width: (n.bw - 4.2) * 1mm, spacing: 0mm, align(center, words)) } else { words }
      if n.counted { v(1.3mm, weak: true); counts(n) }
    })))
    if n.mark != none { ln-at(bx - 1.6, y - 1.6, box(width: 3.7mm, height: 3.7mm, radius: 50%, fill: white, stroke: 0.8pt + c.deep, align(center + horizon, small(size: 7pt, weight: 700, fill: c.deep, n.mark)))) }
  }
  let m = if P.root.mark != none { 1.6 } else { 0.3 }
  ln-fits(P.root.w + 1, "questions-of", box(width: (P.root.w + 1) * 1mm, height: (P.root.h + m + 0.5) * 1mm, draw(P.root, 0.5, m)))
}

// ---------- 3. four numbers: what the visit found, and what the box said ----------
#let ln-four-keys = ("p", "cap", "yes", "no", "tp", "fp", "fn", "tn", "sums", "left", "top", "letters", "names", "plain", "cw", "ask")
#let ln-four-plan(d) = {
  let what = "matrix-of"
  ln-keys(d, ln-four-keys, what)
  let stop(ok, say) = ln-stop(ok, what, say)
  let o = (yes: "person", no: "pipe", tp: none, fp: none, fn: none, tn: none, sums: false, left: "the visit found", top: "the box said", letters: none, names: false, plain: false, cw: 17, ask: ()) + d
  let cells = ("tp", "fn", "fp", "tn")
  for a in ln-list(o.ask) { stop(a in cells, "ask: there is no cell \"" + a + "\". There are tp, fn, fp, tn"); stop(o.at(a) == none, "the cell " + a + " is left for the learner, and its number stands in the data") }
  if o.letters != none { stop(o.letters.len() == 4, "letters has one letter for each of tp, fn, fp, tn, in this order") }
  // the sums are worked out here, and a sum with a blank in it stays blank
  let add(..v) = if v.pos().any(x => x == none) { none } else { v.pos().sum() }
  let sums = if o.sums == true { (rows: (add(o.tp, o.fn), add(o.fp, o.tn)), cols: (add(o.tp, o.fp), add(o.fn, o.tn)), all: add(o.tp, o.fn, o.fp, o.tn)) } else if o.sums == false { none } else if o.sums == none { (rows: (none, none), cols: (none, none), all: none) } else {
    ln-keys(o.sums, ("rows", "cols", "all"), what + ", sums")
    (rows: (none, none), cols: (none, none), all: none) + o.sums
  }
  if sums != none {
    for (who, have, want) in (("row 1", sums.rows.at(0), add(o.tp, o.fn)), ("row 2", sums.rows.at(1), add(o.fp, o.tn)), ("column 1", sums.cols.at(0), add(o.tp, o.fp)), ("column 2", sums.cols.at(1), add(o.fn, o.tn)), ("the whole", sums.all, add(o.tp, o.fn, o.fp, o.tn))) {
      stop(have == none or want == none or have == want, "the sum of " + who + " is " + repr(want) + " and not " + repr(have))
    }
  }
  let small(t, size: 7.8pt, weight: 700) = ln-word(size: size, weight: weight, t)
  let head = calc.max(ln-wide(small(ln-num(o.yes))) + 3.9, ln-wide(small(ln-num(o.no))) + 3.9, ln-wide(small(size: 7.6pt, o.left)) + 1, 17) + 2
  (..o, sum: sums, head: head, sw: if sums == none { 0 } else { 12 }, hh: 5.4, rh: if o.names { 12 } else { 9.6 }, sh: if sums == none { 0 } else { 6.2 }, w: head + 2 * o.cw + if sums == none { 0 } else { 12 }, h: 4.6 + 5.4 + 2 * (if o.names { 12 } else { 9.6 }) + if sums == none { 0 } else { 6.2 })
}
#let matrix-of(d) = context {
  let c = blocks.at(blk.get())
  let P = ln-four-plan(d)
  let small(t, size: 7.8pt, weight: 700, fill: ink) = ln-word(size: size, weight: weight, fill: fill, t)
  let blank(w) = box(width: w * 1mm, height: 4.2mm, stroke: (bottom: ln-dots))
  let named(k) = (if k in ln-kinds { box(baseline: 0.5mm, ln-sign(k, c, s: 0.9)) + h(0.8mm) }) + small(k)
  let top = 4.6
  let (xs, ys) = ((P.head, P.head + P.cw, P.head + 2 * P.cw), (top + P.hh, top + P.hh + P.rh, top + P.hh + 2 * P.rh))
  ln-fits(P.w, "matrix-of", box(width: (P.w + 0.3) * 1mm, height: (P.h + 0.3) * 1mm, {
    ln-at(xs.at(0), 0, box(width: 2mm * P.cw, height: 3.4mm, align(center + horizon, small(size: 7.6pt, fill: c.deep, P.top))))
    ln-at(0, top, box(width: (P.head - 1) * 1mm, height: P.hh * 1mm, align(left + horizon, small(size: 7.6pt, fill: c.deep, P.left))))
    for (i, k) in (P.yes, P.no).enumerate() {
      ln-at(xs.at(i), top, box(width: P.cw * 1mm, height: P.hh * 1mm, align(center + horizon, named(k))))
      ln-at(0, ys.at(i), box(width: (P.head - 1.2) * 1mm, height: P.rh * 1mm, align(right + horizon, named(k))))
    }
    for (i, k) in ("tp", "fn", "fp", "tn").enumerate() {
      let (r, q) = (calc.quo(i, 2), calc.rem(i, 2))
      let have = P.at(k)
      ln-at(xs.at(q), ys.at(r), box(width: P.cw * 1mm, height: P.rh * 1mm, fill: if r == q and not P.plain { c.tint } else { white }, stroke: 1pt + ink, align(center + horizon, {
        if have == none { blank(9) } else { text(font: "Fira Sans", size: 13pt, weight: 700, top-edge: "cap-height", bottom-edge: "baseline", ln-count(have)) }
        if P.names { v(1.5mm, weak: true); small(size: 7pt, weight: 500, (tp: "true positive", fn: "false negative", fp: "false positive", tn: "true negative").at(k)) }
      })))
      if P.letters != none { ln-at(xs.at(q) + 0.9, ys.at(r) + 0.9, box(width: 3.4mm, height: 3.4mm, radius: 50%, fill: white, stroke: 0.8pt + c.deep, align(center + horizon, small(size: 7pt, fill: c.deep, P.letters.at(i))))) }
    }
    if P.sum != none {
      let say(v) = if v == none { blank(7) } else { small(size: 9pt, weight: 600, ln-count(v)) }
      let (x, y) = (xs.at(2), ys.at(2))
      ln-at(x, top, box(width: P.sw * 1mm, height: P.hh * 1mm, align(center + horizon, small(weight: 500, "in all"))))
      ln-at(0, y, box(width: (P.head - 1.2) * 1mm, height: P.sh * 1mm, align(right + horizon, small(weight: 500, "in all"))))
      for i in range(2) {
        ln-at(x, ys.at(i), box(width: P.sw * 1mm, height: P.rh * 1mm, stroke: 0.5pt + concrete, align(center + horizon, say(P.sum.rows.at(i)))))
        ln-at(xs.at(i), y, box(width: P.cw * 1mm, height: P.sh * 1mm, stroke: 0.5pt + concrete, align(center + horizon, say(P.sum.cols.at(i)))))
      }
      ln-at(x, y, box(width: P.sw * 1mm, height: P.sh * 1mm, stroke: 0.5pt + concrete, align(center + horizon, say(P.sum.all))))
    }
  }))
}

// ---------- 4. curves over the same steps ----------
#let ln-curve-keys = ("p", "cap", "x", "y", "lines", "w", "h", "values", "marks", "ask")
#let ln-curve-plan(d) = {
  let what = "curves-of"
  ln-keys(d, ln-curve-keys, what)
  let stop(ok, say) = ln-stop(ok, what, say)
  ln-keys(d.x, ("name", "at", "scale"), what + ", x")
  let xs = d.x.at
  let n = xs.len()
  let asks = ln-list(d.at("ask", default: ()))
  for a in asks { stop(a in ("best", "lines"), "ask: there is no place \"" + a + "\". There are best, lines"); if a == "best" { stop("marks" not in d, "the learner marks the best, and marks stands in the data") } }
  let lines = d.at("lines", default: ()).enumerate().map(((i, l)) => {
    ln-keys(l, ("name", "at", "of", "dash"), what + ", line " + str(i + 1))
    stop(l.at.len() == n, "line " + str(i + 1) + " has " + str(l.at.len()) + " values for " + str(n) + " steps of x")
    (name: l.at("name", default: none), at: if "of" in l { l.at.map(v => if v == none { none } else { v / l.of * 100 }) } else { l.at }, dash: l.at("dash", default: i > 0), i: i)
  })
  stop(lines.len() <= 3, "three curves at most. Draw two pictures")
  let have = lines.map(l => l.at.filter(v => v != none)).join(default: ())
  let Y = (name: "", from: 0, to: if have == none or have.len() == 0 { 100 } else { calc.max(..have) }, step: 20) + d.at("y", default: (:))
  ln-keys(Y, ("name", "from", "to", "step"), what + ", y")
  for l in lines { for v in l.at { if v != none { stop(v >= Y.from - 0.001 and v <= Y.to + 0.001, "the value " + ln-num(calc.round(float(v), digits: 1)) + " lies outside y, which runs from " + ln-num(Y.from) + " to " + ln-num(Y.to)) } } }
  let small(t, size: 7.2pt, weight: 500) = ln-word(size: size, weight: weight, t)
  let ticks = range(calc.floor((Y.to - Y.from) / Y.step + 0.0001) + 1).map(i => Y.from + i * Y.step)
  let left = calc.max(..ticks.map(v => ln-wide(small(ln-num(v))))) + 1.5
  let top = if Y.name == "" { 1.8 } else { 5.4 }
  // the names stand at the ends, and push each other apart
  let wide = calc.max(0, ..lines.map(l => if l.name == none { 0 } else { calc.min(30, ln-wide(small(size: 7.6pt, weight: 700, l.name))) }))
  let (w, h) = (d.at("w", default: 84), d.at("h", default: 34))
  let field = w - left - 3 - if wide > 0 { wide + 2 } else { 0 }
  stop(field >= 7 * (n - 1), "the field is " + repr(calc.round(field, digits: 1)) + " mm wide for " + str(n) + " steps. Give the drawing a larger w, or shorter names")
  let scale = d.x.at("scale", default: false)
  let px(i) = left + 2 + if scale { (xs.at(i) - xs.first()) / (xs.last() - xs.first()) * (field - 2) } else { i * (field - 2) / calc.max(1, n - 1) }
  let py(v) = top + (Y.to - v) / (Y.to - Y.from) * h
  let curves = lines.map(l => (..l, points: l.at.enumerate().filter(((i, v)) => v != none).map(((i, v)) => (px(i), py(v), i, v))))
  let high(l) = { let m = measure(block(width: wide * 1mm, { set par(leading: 1mm, justify: false); small(size: 7.6pt, weight: 700, l.name) })); m.height / 1mm + 1 }
  let named = curves.filter(l => l.name != none and l.points.len() > 0).map(l => (i: l.i, y: l.points.last().at(1), h: high(l))).sorted(key: k => k.y)
  let spots = ()
  for (j, k) in named.enumerate() {
    let y = if j == 0 { k.y } else { calc.max(k.y, spots.last().y + spots.last().h / 2 + k.h / 2 + 0.6) }
    spots.push((i: k.i, y: y, h: k.h))
  }
  // what ran out at the bottom moves back up
  let j = spots.len() - 1
  let floor = top + h + 1
  while j >= 0 { let k = spots.at(j); if k.y + k.h / 2 > floor { spots.at(j).y = floor - k.h / 2 }; floor = spots.at(j).y - k.h / 2 - 0.6; j -= 1 }
  if spots.len() > 0 { stop(spots.first().y - spots.first().h / 2 > -0.5, "the names at the ends need more height (h)") }
  for k in spots { stop(calc.abs(k.y - curves.at(k.i).points.last().at(1)) < 9, "the name of line " + str(k.i + 1) + " stands too far from its end. Give the drawing more height (h)") }
  let marks = d.at("marks", default: ()).map(m => { ln-keys(m, ("x", "name", "line"), what + ", a mark"); let i = xs.position(v => v == m.x); stop(i != none, "marks: there is no step " + ln-num(m.x)); (i: i, name: m.at("name", default: none), line: m.at("line", default: none)) })
  let says = ()
  if d.at("values", default: false) {
    let boxes = curves.map(l => l.points.map(p => (p.at(0) - 1.3, p.at(1) - 1.3, p.at(0) + 1.3, p.at(1) + 1.3))).join(default: ())
    let pieces = curves.map(l => range(l.points.len() - 1).map(k => (l.points.at(k), l.points.at(k + 1)))).join(default: ())
    for l in curves { for p in l.points {
      let w = ln-wide(small(weight: 700, ln-num(calc.round(float(p.at(3)), digits: 1)))) + 0.6
      let ways = if l.i == 0 { (-1, 1) } else { (1, -1) }
      let tries = ways.map(s => ((0, s * 2.7), (1 + w / 2, s * 2.5), (-1 - w / 2, s * 2.5), (1.7 + w / 2, s * 1.2), (-1.7 - w / 2, s * 1.2))).join()
      let r = tries.map(t => (p.at(0) + t.at(0) - w / 2, p.at(1) + t.at(1) - 1.15, p.at(0) + t.at(0) + w / 2, p.at(1) + t.at(1) + 1.15)).find(r => r.at(0) >= left + 0.2 and r.at(1) >= top - 2.2 and r.at(3) <= top + h - 0.2 and boxes.all(b => not ln-meets(r, b)) and pieces.all(k => not ln-crosses((k.at(0).at(0), k.at(0).at(1)), (k.at(1).at(0), k.at(1).at(1)), r)))
      stop(r != none, "the number " + ln-num(calc.round(float(p.at(3)), digits: 1)) + " finds no free place. Give the drawing more height (h), or leave values out")
      boxes.push(r)
      says.push((r: r, i: l.i, v: p.at(3)))
    } }
  }
  let called = ()
  for m in marks {
    if m.name == none { continue }
    let boxes = curves.map(l => l.points.map(p => (p.at(0) - 1.3, p.at(1) - 1.3, p.at(0) + 1.3, p.at(1) + 1.3))).join(default: ()) + says.map(k => k.r) + called.map(k => k.r) + ((0, 0, if Y.name == "" { 0 } else { ln-wide(small(size: 7.8pt, weight: 700, Y.name)) + 1 }, 3.4),)
    let pieces = curves.map(l => range(l.points.len() - 1).map(k => (l.points.at(k), l.points.at(k + 1)))).join(default: ())
    let w = ln-wide(small(weight: 700, m.name)) + 0.8
    let x = px(m.i)
    let tries = ((x, top - 2.4),) + (0.08, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92).map(t => ((x + 0.8 + w / 2, top + t * h), (x - 0.8 - w / 2, top + t * h))).join()
    let r = tries.map(t => (t.at(0) - w / 2, t.at(1) - 1.2, t.at(0) + w / 2, t.at(1) + 1.2)).find(r => r.at(0) >= left + 0.2 and r.at(2) <= left + field + 1.5 and boxes.all(b => not ln-meets(r, b)) and pieces.all(k => not ln-crosses((k.at(0).at(0), k.at(0).at(1)), (k.at(1).at(0), k.at(1).at(1)), r)))
    stop(r != none, "the name \"" + m.name + "\" of a mark finds no free place. Give the drawing more height (h)")
    called.push((r: r, name: m.name))
  }
  (X: d.x, Y: Y, n: n, ticks: ticks, says: says, named: called, left: left, top: top, field: field, px: px, py: py, lines: curves, spots: spots, wide: wide, marks: marks, w: w, fh: h, h: top + h + 3.6 + if d.x.at("name", default: "") != "" { 3.8 } else { 0 }, asks: asks)
}
#let curves-of(d) = context {
  let c = blocks.at(blk.get())
  let P = ln-curve-plan(d)
  let small(t, size: 7.2pt, weight: 500, fill: ink) = ln-word(size: size, weight: weight, fill: fill, t)
  let (x0, x1, y0, y1) = (P.left, P.left + P.field + 1.5, P.top + P.fh, P.top)
  ln-fits(P.w, "curves-of", box(width: P.w * 1mm, height: P.h * 1mm, {
    for v in P.ticks {
      ln-seg((x0, (P.py)(v)), (x1, (P.py)(v)), 0.35pt + rule-grey)
      ln-at(x0 - 1.4 - 12, (P.py)(v) - 1.3, box(width: 12mm, height: 2.6mm, align(right + horizon, small(ln-num(v)))))
    }
    for i in range(P.n) {
      ln-seg(((P.px)(i), y0), ((P.px)(i), y0 + 0.9), 0.7pt + ink)
      ln-mid((P.px)(i), y0 + 2.5, small(weight: 600, ln-num(P.X.at.at(i))), w: 12, h: 2.6)
    }
    for m in P.marks { ln-seg(((P.px)(m.i), y0), ((P.px)(m.i), y1 - 0.8), (paint: c.deep, thickness: 1.1pt, dash: (1pt, 1.6pt))) }
    for m in P.named { ln-at(m.r.at(0), m.r.at(1), box(width: (m.r.at(2) - m.r.at(0)) * 1mm, height: 2.4mm, fill: white, align(center + horizon, small(weight: 700, fill: c.deep, m.name)))) }
    ln-seg((x0, y0 + 0.17), (x0, y1), 1pt + ink)
    ln-seg((x0, y0), (x1, y0), 1pt + ink)
    if P.Y.name != "" { ln-at(0, 0.3, box(height: 2.8mm, align(left + horizon, small(size: 7.8pt, weight: 700, P.Y.name)))) }
    if P.X.at("name", default: "") != "" { ln-at(x1 - 90, y0 + 4.5, box(width: 90mm, height: 2.8mm, align(right + horizon, small(size: 7.8pt, weight: 700, P.X.name)))) }
    for l in P.lines {
      let s = (paint: if l.i == 1 { c.deep } else { ink }, thickness: 1.5pt, cap: "round", dash: if not l.dash { none } else if l.i == 2 { (0.3pt, 2.6pt) } else { (3.4pt, 2.6pt) })
      for k in range(l.points.len() - 1) { let (a, b) = (l.points.at(k), l.points.at(k + 1)); if b.at(2) == a.at(2) + 1 { ln-seg((a.at(0), a.at(1)), (b.at(0), b.at(1)), s) } }
      for p in l.points {
        if l.i == 2 { ln-at(p.at(0) - 1.05, p.at(1) - 1.05, rect(width: 2.1mm, height: 2.1mm, fill: white, stroke: 1.1pt + ink)) }
        else { ln-at(p.at(0) - 1.15, p.at(1) - 1.15, circle(radius: 1.15mm, fill: if l.dash { white } else { ink }, stroke: 1.1pt + if l.i == 1 { c.deep } else { ink })) }
      }
    }
    for k in P.says { ln-at(k.r.at(0), k.r.at(1), box(width: (k.r.at(2) - k.r.at(0)) * 1mm, height: 2.3mm, fill: white, align(center + horizon, small(weight: 700, fill: if k.i == 1 { c.deep } else { ink }, ln-num(calc.round(float(k.v), digits: 1)))))) }
    for k in P.spots {
      let l = P.lines.at(k.i)
      let end = l.points.last()
      if calc.abs(k.y - end.at(1)) > 0.8 or end.at(2) < P.n - 1 { ln-seg((end.at(0) + 1.5, end.at(1)), (x1 + 1.3, k.y), 0.5pt + concrete) }
      ln-at(x1 + 1.8, k.y - k.h / 2, box(width: P.wide * 1mm + 0.5mm, height: k.h * 1mm, align(left + horizon, { set par(leading: 1mm, justify: false); small(size: 7.6pt, weight: 700, fill: if l.i == 1 { c.deep } else { ink }, l.name) })))
    }
  }))
}

// ---------- 5. the cut through Blk 31 ----------
// The people and the things on the list, each in a field of 10 by 10 small units. Every one is a plain drawing in ink
#let ln-who = (
  auntie: "the Auntie", child: "a child", ghost: "a ghost", pipe: "the pipe", pump: "the pump", lift: "the lift", chair: "a chair", mortar: "a mortar",
  washer: "a washing machine", robot: "a robot", slippers: "slippers", marble: "a marble")
#let ln-face(who, c, s: 4.4) = box(width: s * 1mm, height: s * 1mm, {
  let u = s * 0.1mm
  let L(a, b, w: 0.8pt, paint: ink, cap: "round") = place(top + left, line(start: a.map(v => v * u), end: b.map(v => v * u), stroke: (paint: paint, thickness: w, cap: cap)))
  let P(..pts, fill: ink, stroke: none) = place(top + left, polygon(fill: fill, stroke: stroke, ..pts.pos().map(p => p.map(v => v * u))))
  let O(x, y, r, fill: white, stroke: 0.7pt + ink) = place(top + left, dx: (x - r) * u, dy: (y - r) * u, circle(radius: r * u, fill: fill, stroke: stroke))
  let R(x, y, w, h, fill: white, stroke: 0.7pt + ink, r: 0) = place(top + left, dx: x * u, dy: y * u, rect(width: w * u, height: h * u, fill: fill, stroke: stroke, radius: r * u))
  let C(start, ..parts, fill: none, stroke: 0.8pt + ink, close: false) = place(top + left, curve(fill: fill, stroke: stroke, curve.move(start.map(v => v * u)), ..parts.pos().map(p => if p.len() == 1 { curve.line(p.at(0).map(v => v * u)) } else if p.len() == 2 { curve.quad(p.at(0).map(v => v * u), p.at(1).map(v => v * u)) } else { curve.cubic(..p.map(q => q.map(v => v * u))) }), ..if close { (curve.close(),) }))
  if who == "auntie" {
    O(5, 1.1, 1.0, fill: ink, stroke: none)
    C((1.0, 9.6), ((1.2, 6.2), (5, 6.2)), ((8.8, 6.2), (9.0, 9.6)), fill: c.tint, stroke: 0.7pt + ink, close: true)
    O(5, 3.9, 2.25)
    C((2.75, 3.9), ((2.7, 1.5), (5, 1.5)), ((7.3, 1.5), (7.25, 3.9)), ((6.2, 2.7), (5, 2.75)), ((3.8, 2.7), (2.75, 3.9)), fill: ink, stroke: none, close: true)
    for (x, y) in ((3.2, 8.5), (5, 7.9), (6.8, 8.5)) { O(x, y, 0.38, fill: ink, stroke: none) }
  } else if who == "child" {
    O(5, 2.5, 1.75)
    C((3.4, 2.0), ((3.5, 0.6), (5, 0.6)), ((6.5, 0.6), (6.6, 2.0)), ((5.4, 1.2), (3.4, 2.0)), fill: ink, stroke: none, close: true)
    L((5, 4.4), (5, 7.0), w: 1.5pt)
    L((5, 5.2), (2.2, 3.6)); L((5, 5.2), (7.8, 3.6))
    L((5, 7.0), (3.0, 9.6)); L((5, 7.0), (7.2, 9.4))
  } else if who == "ghost" {
    C((1.8, 9.5), ((1.8, 5.0),), ((1.8, 0.7), (5, 0.7)), ((8.2, 0.7), (8.2, 5.0)), ((8.2, 9.5),), ((7.1, 7.7), (6.1, 9.4)), ((5, 7.7), (3.9, 9.4)), ((2.9, 7.7), (1.8, 9.5)), fill: white, stroke: 0.8pt + ink, close: true)
    O(3.8, 4.3, 0.62, fill: ink, stroke: none); O(6.2, 4.3, 0.62, fill: ink, stroke: none)
  } else if who == "pipe" {
    R(3.7, 0.2, 2.9, 9.6)
    R(6.6, 5.4, 2.9, 1.9)
    R(2.8, 1.6, 4.7, 1.3, fill: ink, stroke: none); R(2.8, 7.9, 4.7, 1.3, fill: ink, stroke: none)
  } else if who == "pump" {
    R(6.0, 1.0, 1.9, 4, r: 0)
    R(0.9, 8.5, 8.2, 1.1, fill: ink, stroke: none)
    O(4.8, 5.4, 3.0)
    P((3.5, 3.6), (3.5, 7.2), (7.0, 5.4))
  } else if who == "lift" {
    R(1.5, 0.4, 7, 9.2)
    L((5, 0.4), (5, 9.6), w: 0.7pt)
    P((3.25, 3.6), (4.2, 5.4), (2.3, 5.4)); P((6.75, 5.4), (7.7, 3.6), (5.8, 3.6))
  } else if who == "chair" {
    L((2.6, 0.7), (2.6, 9.5), w: 1.3pt); L((2.6, 5.6), (7.9, 5.6), w: 1.5pt); L((7.9, 5.6), (7.9, 9.5), w: 1.3pt)
    L((2.6, 2.1), (4.0, 2.1), w: 0.9pt); L((4.0, 1.0), (4.0, 5.4), w: 0.9pt)
  } else if who == "mortar" {
    L((5.2, 5.2), (8.6, 1.2), w: 2.3pt)
    C((1.1, 4.6), ((8.9, 4.6),), ((8.6, 8.0), (6.7, 8.6)), ((7.3, 9.6),), ((2.7, 9.6),), ((3.3, 8.6),), ((1.4, 8.0), (1.1, 4.6)), fill: ink, stroke: none, close: true)
  } else if who == "washer" {
    R(1.2, 0.5, 7.6, 9.1, r: 0.5)
    L((1.2, 2.6), (8.8, 2.6), w: 0.6pt)
    O(5, 6.1, 2.4); O(5, 6.1, 1.3, fill: ink, stroke: none)
    O(7.4, 1.55, 0.5, fill: ink, stroke: none)
  } else if who == "robot" {
    L((5, 2.2), (5, 0.9), w: 0.7pt); O(5, 0.8, 0.6, fill: ink, stroke: none)
    R(1.9, 2.3, 6.2, 4.3, r: 0.8)
    O(3.7, 4.3, 0.65, fill: ink, stroke: none); O(6.3, 4.3, 0.65, fill: ink, stroke: none)
    R(2.9, 7.4, 4.2, 2.2, fill: ink, stroke: none, r: 0.4)
    L((1.2, 7.9), (2.4, 7.9)); L((7.6, 7.9), (8.8, 7.9))
  } else if who == "slippers" {
    for x in (0.7, 5.3) {
      R(x, 1.2, 4, 8, r: 2); C((x + 0.1, 5.4), ((x + 0.6, 3.4), (x + 2, 3.0)), ((x + 3.4, 3.4), (x + 3.9, 5.4)), stroke: 1.3pt + ink)
    }
  } else if who == "marble" {
    O(6.9, 6.9, 2.3); C((5.9, 7.9), ((6.6, 5.9), (8.0, 6.3)), stroke: 0.8pt + ink)
    C((0.8, 8.8), ((2.2, 1.0), (4.0, 6.0)), stroke: (paint: ink, thickness: 0.7pt, dash: (1.2pt, 1.2pt)))
  }
})
#let ln-cut-keys = ("p", "cap", "floors", "heard", "quiet", "box", "you", "auntie", "lit", "pipe", "marble", "lift", "suspects", "out", "new", "head", "name", "say", "h", "w", "ask")
#let ln-cut-plan(d) = {
  let what = "cut-of"
  ln-keys(d, ln-cut-keys, what)
  let stop(ok, say) = ln-stop(ok, what, say)
  let o = (floors: 12, heard: (), quiet: (), box: 3, you: 3, auntie: 4, lit: (), pipe: true, marble: none, lift: calc.min(9, d.at("floors", default: 12)), suspects: (), out: (), new: (), head: "On the list", name: "Kaypoh", say: "tok", h: 46, w: 50, ask: ()) + d
  for k in ("heard", "quiet", "lit", "suspects", "out", "new", "ask") { o.insert(k, if o.at(k) == none { () } else { ln-list(o.at(k)) }) }
  stop(o.floors >= 4 and o.floors <= 16, "a block of " + str(o.floors) + " floors. There are 4 to 16")
  for a in o.ask {
    stop(a in ("heard", "out", "box"), "ask: there is no place \"" + a + "\". There are heard, out, box")
    if a == "heard" { stop(o.heard.len() == 0 and o.quiet.len() == 0, "the learner marks the floors that heard it, and heard or quiet stands in the data") }
    if a == "out" { stop(o.out.len() == 0 and o.new.len() == 0, "the learner strikes names from the list, and out or new stands in the data") }
    if a == "box" { stop("box" not in d, "the learner hangs up the box, and box stands in the data") }
  }
  if "box" in o.ask { o.box = none }
  for k in ("heard", "quiet", "lit") { for f in o.at(k) { stop(f >= 2 and f <= o.floors, k + ": nobody lives on floor " + str(f) + ". Homes are on floors 2 to " + str(o.floors)) } }
  for k in ("box", "you", "auntie", "marble") { let f = o.at(k); if f != none { stop(f >= 2 and f <= o.floors, k + ": nobody lives on floor " + str(f) + ". Homes are on floors 2 to " + str(o.floors)) } }
  stop(o.lift >= 1 and o.lift <= o.floors, "the lift stands on floor " + repr(o.lift) + " of " + str(o.floors))
  stop(o.you == none or o.you != o.auntie, "the student and the Auntie live on two floors")
  stop(o.marble == none or o.marble not in o.quiet, "a marble bounces on floor " + repr(o.marble) + ", and the floor is quiet")
  for f in o.heard { stop(f not in o.quiet, "floor " + str(f) + " heard it and did not hear it") }
  for w in o.suspects { stop(w in ln-who, "nobody knows \"" + w + "\". There are " + ln-who.keys().join(", ")) }
  stop(o.suspects.dedup().len() == o.suspects.len(), "somebody stands on the list twice")
  for k in ("out", "new") { for w in o.at(k) { stop(w in o.suspects, k + ": \"" + w + "\" is not on the list") } }
  let (roof, ground) = (7.4, 0.8)
  let fh = (o.h - roof - ground) / (o.floors + 0.2)
  stop(fh >= 2.7, "floors of " + repr(calc.round(fh, digits: 1)) + " mm are too low for their numbers: h of at least " + str(calc.ceil(roof + ground + 2.7 * (o.floors + 0.2))) + ", or fewer floors")
  let n = o.suspects.len()
  let foot = if o.box != none { 4.8 } else { 0 }
  let row = if n > 0 { calc.min(5.6, (o.h - 4.4 - foot) / n) } else { 0 }
  stop(n == 0 or row >= 4.1, str(n) + " names on the list need a drawing of " + str(calc.ceil(4.4 + foot + n * 4.1)) + " mm. Give it that h, or leave one out")
  // the block: the lift with the numbers, a home, the pipe, a home, and the poles with the washing
  let B = (tower: 6.9, home: 8.1, shaft: 2.5, poles: 3.2)
  let wide = B.tower + 2 * B.home + B.shaft
  let w = if n > 0 or o.box != none { o.w } else { wide + B.poles }
  stop(n == 0 or o.w - wide - B.poles - 0.8 >= 18, "the list needs 18 mm beside the block: w of at least " + str(calc.ceil(wide + B.poles + 18.8)))
  let y(f) = roof + (o.floors - f) * fh                          // the top of a floor: floor 1 is a little higher than the rest
  let over = o.marble != none and o.marble in (o.you, o.auntie)        // the marble bounces in the home at the left of the pipe
  (..o, over: over, fh: fh, roof: roof, ground: ground, row: row, B: B, wide: wide, w: w, y: y, n: n, list: wide + B.poles + 0.8, foot: foot, face: if n > 0 { calc.min(4.4, row - 0.75) } else { 4 })
}
#let cut-of(d) = context {
  let c = blocks.at(blk.get())
  let P = ln-cut-plan(d)
  let (B, fh, y, n) = (P.B, P.fh, P.y, P.floors)
  let (x1, x2, x3, x4) = (B.tower, B.tower + B.home, B.tower + B.home + B.shaft, P.wide)     // the lift | home | pipe | home
  let base = P.h - P.ground
  let small(t, size: 7pt, weight: 500, fill: ink) = ln-word(size: size, weight: weight, fill: fill, t)
  let R(x, y, w, h, fill: white, stroke: none, r: 0) = ln-at(x, y, rect(width: w * 1mm, height: h * 1mm, fill: fill, stroke: stroke, radius: r * 1mm))
  ln-fits(P.w, "cut-of", box(width: P.w * 1mm, height: P.h * 1mm, {
    // the roof: the tank on its legs, the pump, the house of the lift
    let top = P.roof
    R(0, 1.9, B.tower, top - 1.9, fill: wall-dark, stroke: 0.7pt + ink)
    for x in (1.1, 3.1, 5.1) { R(x, 3.2, 0.9, 1.5, fill: white, stroke: 0.4pt + ink) }
    R(x2 - 4.6, 1.0, 9.6, 3.6, fill: white, stroke: 0.8pt + ink, r: 0.3)
    for k in range(1, 4) { ln-seg((x2 - 4.6 + k * 2.4, 1.0), (x2 - 4.6 + k * 2.4, 4.6), 0.4pt + concrete) }
    for x in (x2 - 3.9, x2 + 3.5) { R(x, 4.6, 0.8, top - 5.1, fill: ink) }
    ln-at(x3 + 4.1, 3.7, ln-face("pump", c, s: 3.1))
    // the homes, and the void deck under them
    for f in range(2, n + 1) {
      let on = f in P.heard
      let t = y(f)
      for (x, side) in ((x1, 0), (x3, 1)) {
        R(x, t, B.home, fh, fill: if on { lit } else { white })
        if not on {
          // the windows at the back: curtains, a cross in the frame, or a lamp that is on
          for k in range(2) {
            let wx = x + 1.15 + k * 3.35
            let seed = calc.rem(f * 7 + side * 5 + k * 3, 4)
            let busy = ((f == P.you or f == P.auntie) and side == 1) or (f == P.marble and side == if P.over { 0 } else { 1 })
            if not busy {
              R(wx, t + 0.75, 2.45, fh - 1.55, fill: if f in P.lit and side == 1 { lit } else { wall }, stroke: 0.45pt + concrete)
              if seed < 2 { ln-seg((wx + 1.22, t + 0.75), (wx + 1.22, t + fh - 0.8), 0.45pt + concrete) } else { R(wx, t + 0.75, 2.45, (fh - 1.55) * 0.45, fill: wall-dark, stroke: 0.45pt + concrete) }
            }
          }
        }
      }
    }
    let low = y(1)
    R(x1, low, x4 - x1, base - low, fill: deck-fill)
    for x in (x1 + 0.1, x1 + 5.2, x2 + 0.1, x3 - 1.0, x3 + 4.4, x4 - 1.0) { R(x, low, 0.9, base - low, fill: ink) }
    for k in range(3) { for j in range(2) { R(x1 + 1.7 + k * 1.0, low + 1.0 + j * 1.0, 0.85, 0.85, fill: white, stroke: 0.3pt + ink) } }
    R(x3 + 1.0, base - 1.4, 2.6, 0.45, fill: ink); R(x3 + 1.9, base - 1.1, 0.8, 1.1, fill: ink)
    // the lift and the numbers of the floors, as they are painted beside its doors
    R(0, top, B.tower, base - top, fill: wall, stroke: 0.7pt + ink)
    ln-seg((2.7, top), (2.7, base), 0.6pt + ink)
    ln-seg((1.35, top), (1.35, y(P.lift) + 0.5), 0.5pt + ink)
    R(0.45, y(P.lift) + 0.5, 1.8, fh - 0.8, fill: ink, r: 0.2)
    for f in range(1, n + 1) {
      let t = y(f)
      let hh = if f == 1 { base - t } else { fh }
      let on = f in P.heard
      if on { R(2.7, t, B.tower - 2.7, hh, fill: ink) }
      ln-mid((2.7 + B.tower) / 2, t + hh / 2, small(size: if on { 8pt } else { 7pt }, weight: if on { 800 } else { 500 }, fill: if on { white } else { ink }, str(f)), w: 5, h: 3)
    }
    // the slabs: black, as in every cut of an architect
    for f in range(1, n + 1) { ln-seg((if f == n { 0 } else { x1 }, y(f)), (x4, y(f)), if f == n { 1.5pt } else { 1pt } + ink) }
    ln-seg((x1, top - 0.9), (x1, base), 1.2pt + ink)
    ln-seg((x4, top - 1.3), (x4, low), 1.2pt + ink)
    for x in (x2, x3) { ln-seg((x, top), (x, low), 0.8pt + ink) }
    // who heard it: the word beside the pipe, and the sound that comes out of it
    for f in P.heard {
      let t = y(f) + fh / 2
      for (x, way) in ((x2, -1), (x3, 1)) {
        for k in (0.75, 1.45) { ln-at(0, 0, curve(stroke: 0.8pt + ink, curve.move(((x + way * k) * 1mm, (t - 0.45 - k * 0.3) * 1mm)), curve.quad(((x + way * (k + 0.55)) * 1mm, t * 1mm), ((x + way * k) * 1mm, (t + 0.45 + k * 0.3) * 1mm)))) }
      }
      if P.say != none and not (P.over and f == P.marble) { ln-mid(x1 + 3.2, t, small(size: 7.4pt, weight: 700, P.say), w: 7, h: 3) }
      if P.say != none and f not in (P.you, P.auntie, P.marble) { ln-mid(x4 - 3.2, t, small(size: 7.4pt, weight: 700, P.say), w: 7, h: 3) }
    }
    for f in P.quiet { let t = y(f); R(x1 + 0.4, t + 0.3, B.home - 0.8, fh - 0.5, fill: white); ln-mid(x1 + 3.2, t + fh / 2, small(size: 7.4pt, "quiet"), w: 7, h: 3) }
    // the pipe, with a band at every floor, and a branch into every home
    if P.pipe {
      let m = (x2 + x3) / 2
      R(m - 0.55, 4.6, 1.1, base - 4.6, fill: white, stroke: 0.7pt + ink)
      for f in range(1, n + 1) { R(m - 0.95, y(f) + 0.35, 1.9, 0.55, fill: ink) }
    }
    // a student in bed on one floor, the Auntie on her feet on the next, the box on the ceiling
    if P.you != none {
      let (t, b) = (y(P.you), y(P.you) + (if P.you == 1 { base - y(1) } else { fh }) - 0.25)
      R(x3 + 2.3, b - 0.75, 5.0, 0.55, fill: ink); R(x3 + 2.3, b - 0.3, 0.35, 0.35, fill: ink); R(x3 + 6.95, b - 1.35, 0.35, 1.4, fill: ink)
      ln-at(0, 0, curve(fill: c.deep, curve.move(((x3 + 2.5) * 1mm, (b - 0.75) * 1mm)), curve.quad(((x3 + 2.7) * 1mm, (b - 1.5) * 1mm), ((x3 + 5.2) * 1mm, (b - 1.25) * 1mm)), curve.line(((x3 + 5.3) * 1mm, (b - 0.75) * 1mm)), curve.close()))
      ln-at(x3 + 5.5, b - 1.72, circle(radius: 0.5mm, fill: ink))
    }
    if P.auntie != none {
      let b = y(P.auntie) + fh - 0.2
      let x = x3 + 4.9
      ln-poly(((x - 0.75, b), (x - 0.35, b - 1.35), (x + 0.35, b - 1.35), (x + 0.75, b)), fill: c.deep)
      ln-at(x - 0.48, b - 2.2, circle(radius: 0.48mm, fill: ink)); ln-at(x - 0.22, b - 2.5, circle(radius: 0.22mm, fill: ink))
    }
    if P.box != none { R(x3 + 4.0, y(P.box) + 0.25, 1.9, 0.7, fill: c.deep); ln-at(x3 + 4.8, y(P.box) + 0.42, circle(radius: 0.18mm, fill: white)) }
    if P.marble != none {
      let b = y(P.marble) + fh - 0.45
      // from the far wall towards the pipe
      let to(v) = if P.over { x1 + 0.7 + v } else { x4 - 0.7 - v }
      ln-at(to(5.2) - 0.5, b - 1.05, circle(radius: 0.5mm, fill: ink))
      ln-at(0, 0, curve(stroke: (paint: ink, thickness: 0.7pt, dash: (1.1pt, 1pt)), curve.move((to(0) * 1mm, (b - 1.9) * 1mm)), curve.quad((to(1.0) * 1mm, (b - 2.2) * 1mm), (to(1.5) * 1mm, b * 1mm)), curve.quad((to(2.4) * 1mm, (b - 3.4) * 1mm), (to(3.3) * 1mm, b * 1mm)), curve.quad((to(3.9) * 1mm, (b - 2.0) * 1mm), (to(4.5) * 1mm, (b - 0.2) * 1mm))))
    }
    // poles with the washing, as at every block
    for (f, wear) in ((n - 1, (0, 1)), (n - 4, (1, 0)), (n - 6, (0, 0))) {
      if f < 5 { continue }
      let t = y(f) + 0.95
      ln-seg((x4, t), (x4 + B.poles, t - 0.35), 0.6pt + ink)
      for (k, w) in wear.enumerate() {
        let x = x4 + 0.55 + k * 1.3
        if w == 0 { ln-poly(((x, t), (x + 1.1, t - 0.1), (x + 1.1, t + 0.45), (x + 0.85, t + 0.45), (x + 0.85, t + 1.3), (x + 0.25, t + 1.3), (x + 0.25, t + 0.45), (x, t + 0.45)), fill: if k == 0 { c.deep } else { concrete }) }
        else { ln-poly(((x + 0.1, t), (x + 1.0, t - 0.1), (x + 1.0, t + 1.5), (x + 0.65, t + 1.5), (x + 0.55, t + 0.5), (x + 0.45, t + 1.5), (x + 0.1, t + 1.5)), fill: if k == 0 { ink } else { c.main }) }
      }
    }
    // the ground
    ln-seg((-0.6, base), (x4 + B.poles, base), 1.3pt + ink)
    // the list
    let lx = P.list
    if P.n > 0 {
      ln-at(lx, 0.2, box(height: 2.6mm, align(left + horizon, small(size: 7.4pt, weight: 700, fill: c.deep, P.head))))
      ln-seg((lx, 3.5), (P.w, 3.5), 0.8pt + c.deep)
      let s = P.face
      for (i, w) in P.suspects.enumerate() {
        let (t, gone, fresh) = (4.5 + i * P.row, w in P.out, w in P.new)
        let wide = P.w - lx - s - 1.2 - if fresh { 6 } else { 0 }
        ln-at(lx, t, ln-face(w, c, s: s))
        let said = ln-word(size: 7.6pt, weight: if gone { 400 } else { 600 }, fill: if gone { soft-ink } else { ink }, ln-who.at(w))
        ln-at(lx + s + 1.2, t - 0.4, box(width: wide * 1mm, height: (s + 0.8) * 1mm, align(left + horizon, { set par(leading: 0.85mm, justify: false); if gone { strike(stroke: 0.8pt + ink, extent: 0.4mm, said) } else { said } })))
        if gone { for (w, paint) in ((2.2pt, white), (1.2pt, c.deep)) { ln-seg((lx - 0.1, t + s), (lx + s + 0.1, t), w + paint) } }
        if fresh { ln-at(P.w - 5.4, t + s / 2 - 1.45, box(width: 5.4mm, height: 2.9mm, radius: 0.5mm, fill: c.deep, align(center + horizon, small(weight: 700, fill: white, "new")))) }
        if "out" in P.ask { ln-at(P.w - 3.2, t + s / 2 - 1.5, box(width: 3mm, height: 3mm, radius: 0.3mm, fill: white, stroke: 0.7pt + ink)) }
      }
    }
    if P.box != none {
      let t = P.h - 3.4
      R(lx + 0.2, t + 0.9, 3.4, 1.3, fill: c.deep); ln-at(lx + 1.6, t + 1.25, circle(radius: 0.3mm, fill: white))
      ln-at(lx + P.face + 1.2, t, box(height: 3.1mm, align(left + horizon, small(size: 7.6pt, weight: 600, fill: c.deep, P.name))))
    }
  }))
}

// ---------- one door for all five ----------
#let ml-item(it) = (dots: dots-of, questions: questions-of, matrix: matrix-of, curves: curves-of, cut: cut-of).at(it.p)(it)
// how wide and how high an item comes out: for whoever plans a page, and for the site to hold its own drawing against
#let ln-measures(it) = {
  let plan = (dots: ln-dots-plan, questions: ln-tree-plan, matrix: ln-four-plan, curves: ln-curve-plan, cut: ln-cut-plan).at(it.p)(it)
  if it.p == "questions" { (plan.root.w + 1, plan.root.h + 0.8 + if plan.root.mark != none { 1.3 } else { 0 }) } else { (plan.w, plan.h) }
}
#let learning-size(it) = context { let (w, h) = ln-measures(it); [#calc.round(float(w), digits: 1) × #calc.round(float(h), digits: 1) mm] }
