// The drawings of machine learning that hold neurons, filters and agents:
//   layers-of(d)   one neuron with its two halves, or a network with its layers, the weights on their lines
//   window-of(d)   a sheet of numbers or dots with its window, the filter, the map, the pooled map
//   tray-of(d)     a tray with holes and walls, with ways, values and arrows
// Import it BEFORE flat.typ:   #import "../neurons.typ": *   and then   #import "../flat.typ": *
//
// Everything that can be worked out is worked out here (sums, outputs, maps, the squares of a way), so a picture cannot be wrong,
// and nothing that is asked for stands in the data: what is in `ask` is printed as a place to write, and its value is none. The
// build stops with a sentence when a count does not fit, when two things touch, when something is printed and asked for, when an
// answer stands beside its box, or when a key is not known. Measures are in mm, as plain numbers. Letters are 7 pt or larger, and
// nothing is told by colour alone. The names that begin with nn- belong to this file.
//   nn-item((p: "layers", ...))   any of the three, as the site takes them: p is layers, window or tray. The site's own keys cap and loose are passed over
//   nn-side(a, b, gap: 7)         pictures side by side, each as wide as it is. A picture alone is a block and is checked against its place
//   nn-size((p: "tray", ...))     prints how wide and how high a picture is, for planning a page
//
// 1. layers-of((layers: (("litres", "days"), ("empty it?",)), w: ((2, -1),), b: (-3,), f: "step", at: (4, 2), print: ("sum", "out")))
//    layers-of((layers: (3, 4, 4, 2), heads: ("inputs", "hidden layer", "hidden layer", "outputs")))
//    layers   the inputs by name, or how many; then for each layer how many neurons, or the names of what they give out
//    w        one entry for each layer of neurons, in it one row for each neuron, in it one weight for each place before it. A layer with one
//             neuron may leave its row bare. A word ("w1") is printed as it is. No w: lines without numbers, the sketch
//    b        the bias, in the same way: a number for a layer with one neuron, a list for more        f   step, relu, sigmoid, tanh, line; or one for each layer
//    inside   true: a neuron is a capsule, the sum at the left and the function at the right; false: a circle. Usual: true for one neuron alone
//    at       the values of the inputs, and the drawing works out every sum and output       print   which of them are printed: "sum", "out", "s2.1", "o2.1"
//    told     a sum or an output by hand, ("sum": 6), for a question that goes backwards. It is checked where it can be; check: false leaves that out
//    heads    words over the layers       mark   letters in rings, (A: "w1")       drop, add   lines that are missing, ("w2.1.3",), or wrong, (("2.1", "2.2"),)
//    gap, dy, t   by hand: the length of the lines, the distance from neuron to neuron, and where on its line a weight stands (0 to 1)
//    Places of one neuron: w1, b, sum, out, f (an empty half for the curve), i1 (an input), h1 (its name). Of a network, layers counted from 1, the
//    inputs: w2.1.3 (into neuron 1 of layer 2 from place 3), b2.1, s2.1, o2.1, f2.1, n3.1 (a name at the right), i2, h2, head2. All of a kind: w, b, f, sum, out, i, h
//    Size: one neuron 60 x 18, with values and a name 90 x 21, with places to write 90 x 26; two inputs, two neurons, one neuron 134 x 40; 3-4-4-2 87 x 50
//
// 2. window-of((rows: (..), filter: (..), window: (row: 3, col: 1)))      the sheets: p picture, f filter, s products, m map, r after relu, q pooled, d one column
//    rows, filter   numbers, row by row       step   how far the window moves (1)       look   how the picture looks: numbers, dots (black where it is not 0), both
//    window   row and column of its upper left cell, from 1: a thick frame, and one round the cell that it fills. A second window has dashes. of: "q": on the
//             sheet that is pooled. Without a filter: size (3)       products   true: window times filter, and the sum under it
//    relu     true: 0 in place of every number below 0       pool   (size: 2, step: 2, by: "largest" or "average")       dense   names of the last neurons: the whole
//             network in one picture       map   the map by hand, when the picture or the filter is asked for; check: false when a fault in it is the question
//    given    sheets that are printed although what they are made from is asked for       hide   sheets that are not drawn       ring   cells with a ring
//    names, sizes, titles   other names over the sheets, no "5 by 5", no names at all       x, y   words at arrows: time, pitch       index   numbers of rows and columns
//    u, write, gap   a cell (5.4), a cell in a sheet with places to write (7.4), the room between two sheets (9)
//    Places: m.r1c2 a cell, m.r1 a row, m.c2 a column, m the whole sheet, sum the number under the products
//    Size: columns times u + 9 for each gap; rows times u + 8 for the names. Picture 5 by 5, filter and map: 79 x 36
//
// 3. tray-of((rows: ("S.#G", ".o#.", "...."), ways: ("SSEEENN", (way: "EJ", line: "dashes"))))
//    rows     S the start, G the goal, o a hole, # a wall, . a free square
//    way, ways   a letter for each tilt, N E S W, and J, a hop over one wall. Or (way: .., from: "r3c1", line: "solid", "dashes" or "dots", open: true): it may end away from the goal
//    values   a number for each square, none for nothing; in the lower right corner where there are ways       arrows   ("EEES", "S..S", "EEE."): the best tilt of each
//    mark     letters in rings, (A: "r1c2")       index   numbers of rows and columns       u   the side of a square (9, with numbers 10 or 11, to write 11.4)
//    Places: r2c3 a value, a2c3 an arrow, values and arrows all free squares
//    Size: columns times u + 3.2 by rows times u + 3.2, and 4 more each way with index
#import "theme.typ": *

// ---------- small parts ----------
#let nn-at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let nn-mid(x, y, w, h, body) = nn-at(x - w / 2, y - h / 2, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let nn-line(a, b, stroke) = place(top + left, line(start: (a.at(0) * 1mm, a.at(1) * 1mm), end: (b.at(0) * 1mm, b.at(1) * 1mm), stroke: stroke))
#let nn-head(x, y, dx, dy, paint: ink, long: 2.1) = {
  let (bx, by) = (x - dx * long, y - dy * long)
  place(top + left, polygon(fill: paint, stroke: none, (x * 1mm, y * 1mm), ((bx - dy * long * 0.46) * 1mm, (by + dx * long * 0.46) * 1mm), ((bx + dy * long * 0.46) * 1mm, (by - dx * long * 0.46) * 1mm)))
}
// a line with a head at its end
#let nn-arrow(a, b, paint: ink, thick: 0.9pt, dash: none, long: 2.1) = {
  let (dx, dy) = (b.at(0) - a.at(0), b.at(1) - a.at(1))
  let l = calc.max(calc.sqrt(dx * dx + dy * dy), 0.001)
  let (ux, uy) = (dx / l, dy / l)
  nn-line(a, (b.at(0) - ux * long * 0.8, b.at(1) - uy * long * 0.8), (paint: paint, thickness: thick, dash: dash))
  nn-head(b.at(0), b.at(1), ux, uy, paint: paint, long: long)
}
#let nn-list(x) = if x == none { () } else if type(x) == array { x } else { (x,) }
#let nn-is-number(v) = type(v) in (int, float)
#let nn-round(v, digits: 4) = { let r = calc.round(float(v), digits: digits); if r == calc.round(r) { int(r) } else { r } }
// a number as it is printed: a true minus sign, and no more places than it needs
#let nn-num(v) = if nn-is-number(v) { let r = nn-round(v); if r < 0 { "\u{2212}" + str(calc.abs(r)) } else { str(r) } } else if v == none { "" } else { v }
#let nn-chars(v) = if type(v) == content { 3 } else { nn-num(v).clusters().len() }
#let nn-mono(v, size: 8pt, weight: 600, fill: ink) = text(font: "Fira Mono", size: size, weight: weight, fill: fill, top-edge: "cap-height", bottom-edge: "baseline", nn-num(v))
#let nn-word(body, size: 7.6pt, weight: 600, fill: ink) = text(font: "Fira Sans", stretch: 75%, size: size, weight: weight, fill: fill, tracking: 0.02em, top-edge: "cap-height", bottom-edge: "baseline", body)
// the width of letters of Fira Mono: 0.6 of their size, so nothing has to be measured
#let nn-mono-wide(v, size: 8) = nn-chars(v) * 0.6 * size * 0.352778
#let nn-wide(body) = measure(body).width / 1mm
#let nn-fits(w, what, body, help: "") = layout(size => {
  assert(w * 1mm <= size.width + 0.3mm, message: what + " is " + repr(calc.round(w, digits: 1)) + " mm wide, and its place " + repr(calc.round(size.width / 1mm, digits: 1)) + " mm: " + help)
  body
})
// a box to write in
#let nn-write(x, y, w, h, radius: 0.6) = nn-at(x - w / 2, y - h / 2, rect(width: w * 1mm, height: h * 1mm, radius: radius * 1mm, fill: white, stroke: 0.7pt + ink))
// a letter in a ring
#let nn-letter(x, y, l, c) = nn-at(x - 2, y - 2, circle(radius: 2mm, fill: white, stroke: 0.8pt + c.deep, inset: 0pt, align(center + horizon, nn-word(size: 7.4pt, weight: 700, l))))
#let nn-hatch(x, y, w, h, c) = nn-at(x, y, rect(width: w * 1mm, height: h * 1mm, stroke: none, fill: tiling(size: (1.5mm, 1.5mm), { place(line(start: (0%, 100%), end: (100%, 0%), stroke: 0.5pt + c)) })))
#let nn-keys(d, known, what) = for k in d.keys() { assert(k in known, message: what + " has no key " + repr(k) + ": it knows " + known.join(", ")) }
// do two boxes (x0, y0, x1, y1) touch, or come nearer than `gap`?
#let nn-touch(a, b, gap: 0) = a.at(0) < b.at(2) + gap and b.at(0) < a.at(2) + gap and a.at(1) < b.at(3) + gap and b.at(1) < a.at(3) + gap
// does the line from a to b run through the box?
#let nn-through(a, b, r) = {
  let (t0, t1) = (0.0, 1.0)
  let (dx, dy) = (b.at(0) - a.at(0), b.at(1) - a.at(1))
  for (p, q) in ((-dx, a.at(0) - r.at(0)), (dx, r.at(2) - a.at(0)), (-dy, a.at(1) - r.at(1)), (dy, r.at(3) - a.at(1))) {
    if p == 0 { if q < 0 { return false } } else { let t = q / p; if p < 0 { t0 = calc.max(t0, t) } else { t1 = calc.min(t1, t) } }
  }
  t0 < t1
}

// ---------- 1. a neuron, a network ----------
#let nn-bends = ("step", "relu", "sigmoid", "tanh", "line")
#let nn-fire(f, s) = if f == "step" { if s > 0 { 1 } else { 0 } } else if f == "relu" { calc.max(0, s) } else if f == "sigmoid" { nn-round(1 / (1 + calc.exp(-float(s))), digits: 2) } else if f == "tanh" { nn-round(calc.tanh(float(s)), digits: 2) } else { s }
// the curve of a function in a box of w by h round (x, y)
#let nn-curve(f, x, y, w, h) = {
  let (x0, y0, x1, y1) = (x - w / 2, y - h / 2, x + w / 2, y + h / 2)
  let low = if f == "tanh" or f == "line" { y } else { y1 - 0.5 }
  nn-line((x0, low), (x1, low), 0.5pt + concrete)
  nn-line((x, y0), (x, y1), 0.5pt + concrete)
  let s = (paint: ink, thickness: 1.3pt, cap: "round", join: "round")
  let p(a, b) = (a * 1mm, b * 1mm)
  place(top + left, if f == "step" { curve(stroke: s, curve.move(p(x0 + 0.4, low)), curve.line(p(x, low)), curve.line(p(x, y0 + 0.9)), curve.line(p(x1 - 0.4, y0 + 0.9))) }
    else if f == "relu" { curve(stroke: s, curve.move(p(x0 + 0.4, low)), curve.line(p(x, low)), curve.line(p(x1 - 0.6, y0 + 0.7))) }
    else if f == "line" { curve(stroke: s, curve.move(p(x0 + 0.6, y1 - 0.6)), curve.line(p(x1 - 0.6, y0 + 0.6))) }
    else { let bottom = if f == "tanh" { y1 - 0.5 } else { low - 0.3 }; curve(stroke: s, curve.move(p(x0 + 0.3, bottom)), curve.cubic(p(x - 0.2, bottom), p(x + 0.2, y0 + 0.7), p(x1 - 0.3, y0 + 0.7))) })
}
// a place as it may be written -> the full names: "w1" of a single neuron is "w2.1.1", "sum" is "s2.1"
#let nn-layer-ids(s, n) = {
  let one = n.len() == 2 and n.at(1) == 1
  let every(k) = range(1, n.len()).map(l => range(n.at(l)).map(j => k + str(l + 1) + "." + str(j + 1))).flatten()
  let weights = range(1, n.len()).map(l => range(n.at(l)).map(j => range(n.at(l - 1)).map(i => "w" + str(l + 1) + "." + str(j + 1) + "." + str(i + 1)))).flatten()
  let inputs(k) = range(n.at(0)).map(i => k + str(i + 1))
  let all = weights + every("b") + every("s") + every("o") + every("f") + every("n") + inputs("i") + inputs("h") + range(n.len()).map(l => "head" + str(l + 1))
  let out = if s == "w" { weights } else if s in ("b", "f") { every(s) } else if s in ("sum", "sums") { every("s") } else if s in ("out", "outs") { every("o") } else if s in ("i", "h") { inputs(s) }
    else if one and s.match(regex("^w\d+$")) != none { ("w2.1." + s.slice(1),) } else { (s,) }
  for x in out { assert(x in all, message: "there is no place " + repr(s) + " in this network of " + n.map(str).join(" - ") + ": the places are " + if one { "w1, b, sum, out, f, i1, h1, head1" } else { "w2.1.3 (into neuron 1 of layer 2, from place 3), b2.1, s2.1, o2.1, f2.1, n3.1, i2, h2, head1" }) }
  out
}
#let nn-layers-plan(d) = {
  nn-keys(d, ("layers", "w", "b", "f", "inside", "at", "print", "told", "check", "ask", "heads", "mark", "drop", "add", "gap", "dy", "t", "cap", "loose"), "a network")
  let get(k, usual) = d.at(k, default: usual)
  let L = d.layers.map(x => if type(x) == int { range(x).map(_ => none) } else { nn-list(x) })
  assert(L.len() >= 2 and L.all(x => x.len() > 0), message: "a network has inputs and at least one layer of neurons: layers: ((\"knocks\", \"gap\"), 1)")
  let n = L.map(x => x.len())
  let last = n.len() - 1
  let one = last == 1 and n.at(1) == 1
  let inside = get("inside", one)
  let ids(k) = nn-list(get(k, none)).map(s => nn-layer-ids(s, n)).flatten()
  let (asks, shows) = (ids("ask"), ids("print"))
  for s in shows { assert(s not in asks, message: "the network prints " + repr(s) + " and asks for it too") }
  let asked(s) = s in asks
  // the weights: one entry for each layer of neurons, in it one row for each neuron. A layer with one neuron may leave its row bare
  let bare(x) = x.all(v => type(v) != array)
  let W = get("w", none)
  let w = if W == none { none } else {
    let W = if last == 1 and n.at(1) == 1 and bare(W) { (W,) } else { W }
    assert(W.len() == last, message: "there are " + str(last) + " layers of neurons, and w has weights for " + str(W.len()))
    W.enumerate().map(((l, rows)) => {
      let rows = if rows == none { range(n.at(l + 1)).map(_ => range(n.at(l)).map(_ => none)) } else if n.at(l + 1) == 1 and bare(rows) { (rows,) } else { rows }
      assert(rows.len() == n.at(l + 1), message: "layer " + str(l + 2) + " has " + str(n.at(l + 1)) + " neurons, and w has " + str(rows.len()) + " rows for it")
      for (j, r) in rows.enumerate() { assert(type(r) == array and r.len() == n.at(l), message: "neuron " + str(j + 1) + " of layer " + str(l + 2) + " needs " + str(n.at(l)) + " weights, one for each place of the layer before it") }
      rows
    })
  }
  let B = get("b", none)
  let b = if B == none { range(last).map(l => range(n.at(l + 1)).map(_ => none)) } else {
    let B = if one and type(B) != array { (B,) } else { B }
    assert(B.len() == last, message: "there are " + str(last) + " layers of neurons, and b has an entry for " + str(B.len()))
    B.enumerate().map(((l, x)) => {
      let x = if type(x) == array { x } else if x == none { range(n.at(l + 1)).map(_ => none) } else { (x,) }
      assert(x.len() == n.at(l + 1), message: "layer " + str(l + 2) + " has " + str(n.at(l + 1)) + " neurons, and b has " + str(x.len()) + " numbers for it")
      x
    })
  }
  let F = get("f", none)
  let f = range(last).map(l => if type(F) == array { F.at(l) } else { F })
  for x in f { assert(x == none or x in nn-bends, message: "there is no function " + repr(x) + ": step, relu, sigmoid, tanh or line") }
  let values = get("at", none)
  assert(values == none or nn-list(values).len() == n.at(0), message: "there are " + str(n.at(0)) + " inputs, and at has " + str(nn-list(values).len()) + " values")
  // nothing that is asked for stands in the data
  let clean(s, v) = assert(not asked(s) or v == none, message: "the network asks for " + repr(s) + ", and " + repr(v) + " stands there in the data: leave it out, as none")
  for (i, v) in L.at(0).enumerate() { clean("h" + str(i + 1), v) }
  if values != none { for (i, v) in nn-list(values).enumerate() { clean("i" + str(i + 1), v) } }
  if w != none { for (l, rows) in w.enumerate() { for (j, r) in rows.enumerate() { for (i, v) in r.enumerate() { clean("w" + str(l + 2) + "." + str(j + 1) + "." + str(i + 1), v) } } } }
  for (l, x) in b.enumerate() { for (j, v) in x.enumerate() { clean("b" + str(l + 2) + "." + str(j + 1), v) } }
  // what every neuron adds up and gives out, where that can be told
  let (sums, outs) = ((), (if values == none { L.at(0).map(_ => none) } else { nn-list(values) },))
  for l in range(last) {
    let s = range(n.at(l + 1)).map(j => {
      let ws = if w == none { (none,) } else { w.at(l).at(j) }
      let xs = outs.at(l)
      let bias = if asked("b" + str(l + 2) + "." + str(j + 1)) { none } else if b.at(l).at(j) == none { 0 } else { b.at(l).at(j) }
      if (ws + xs + (bias,)).all(nn-is-number) { nn-round(ws.zip(xs).map(((a, x)) => a * x).sum() + bias) } else { none }
    })
    sums.push(s)
    outs.push(s.map(v => if v == none or f.at(l) == none { none } else { nn-fire(f.at(l), v) }))
  }
  let told = get("told", (:)).pairs().map(((s, v)) => { let id = nn-layer-ids(s, n); assert(id.len() == 1 and id.first().first() in ("s", "o"), message: "told gives one sum or one output, such as \"sum\" or \"o2.1\", not " + repr(s)); (id.first(), v) }).to-dict()
  for (s, v) in told { assert(not asked(s), message: "the network tells " + repr(s) + " and asks for it too"); let (l, j) = s.slice(1).split(".").map(int); let own = (if s.first() == "s" { sums.at(l - 2) } else { outs.at(l - 1) }).at(j - 1); assert(own == none or own == v or not get("check", true), message: "told says that " + repr(s) + " is " + nn-num(v) + ", and the drawing works out " + nn-num(own)) }
  // a sum that is asked for does not stand in the output beside it
  for l in range(1, last + 1) { for j in range(n.at(l)) { let id(k) = k + str(l + 1) + "." + str(j + 1); if asked(id("s")) and f.at(l - 1) in ("relu", "line") and (id("o") in shows or id("o") in told) { assert(sums.at(l - 1).at(j) != none and f.at(l - 1) == "relu" and sums.at(l - 1).at(j) <= 0, message: "the network asks for the sum " + repr(id("s")) + ", and the output beside it is the same number: ask for the output too") } } }
  for s in shows { if s.first() in ("s", "o") { let (l, j) = s.slice(1).split(".").map(int); assert((if s.first() == "s" { sums.at(l - 2) } else { outs.at(l - 1) }).at(j - 1) != none, message: "the network cannot print " + repr(s) + ": an input, a weight, a bias or the function that it needs is not in the data") } }

  // ----- the places, in mm; the inputs stand at x = 0, the middle of every layer at y = 0
  let any(k, l) = (asks + shows + told.keys()).any(s => s.starts-with(k + str(l + 1) + "."))
  let any-ask(k, l) = asks.any(s => s.starts-with(k + str(l + 1) + "."))
  let has-values = values != none or asks.any(s => s.starts-with("i"))
  let in-asked = asks.any(s => s.starts-with("i"))
  // the sum or the output that is printed at a neuron, or none
  let printed(k, l, j) = { let s = k + str(l + 1) + "." + str(j + 1); if s in told { told.at(s) } else if s in shows { if k == "s" { sums.at(l - 1).at(j) } else { outs.at(l).at(j) } } else { none } }
  let widest(vs) = calc.max(0, ..vs.map(v => if v == none { 0 } else { nn-mono-wide(v, size: 8.6) }))
  let box-of(l) = if l == 0 { if in-asked { (w: 12, h: 7.4) } else if has-values { (w: calc.max(9, widest(nn-list(values)) + 2), h: 6.4) } else { (w: 5.6, h: 5.6) } }
    else if inside { let a = calc.max(if any-ask("s", l) or (l < last and any-ask("o", l)) { 14 } else { 10.6 }, widest(range(n.at(l)).map(j => printed("s", l, j))) + 3.4); (w: a + 11.2, h: if any-ask("s", l) { 12.6 } else { 11.4 }, a: a) }
    else { let r = calc.max(if any-ask("o", l) { 5.2 } else { 4 }, widest(range(n.at(l)).map(j => printed("o", l, j))) / 2 + 0.9); (w: 2 * r, h: 2 * r) }
  let boxes = range(last + 1).map(box-of)
  let has-bias(l, j) = l > 0 and (b.at(l - 1).at(j) != none or asked("b" + str(l + 1) + "." + str(j + 1)))
  let bias-ask(l) = any-ask("b", l)
  // what hangs under a neuron: its bias at the left, its output at the right (in a hidden layer)
  let under(l) = if l == 0 { 0 } else { calc.max(if range(n.at(l)).any(j => has-bias(l, j)) { if bias-ask(l) { 10.4 } else { 6.4 } } else { 0 }, if inside and l < last and any("o", l) { if any-ask("o", l) { 10.4 } else { 6.4 } } else { 0 }) }
  let stage(l) = if w == none and not any-ask("w", l) { false } else { true }
  let wide-heads = asks.any(s => s.starts-with("head"))
  let gaps = { let g = get("gap", none); range(1, last + 1).map(l => if g == none and wide-heads { calc.max(if any-ask("w", l) { 26 } else if stage(l) { 20 } else { 16 }, 25 - (boxes.at(l - 1).w + boxes.at(l).w) / 2) } else if type(g) == array { g.at(l - 1) } else if g != none { g } else if any-ask("w", l) { 26 } else if stage(l) { 20 } else { 16 }) }
  let xs = (0,)
  for l in range(1, last + 1) { xs.push(xs.last() + boxes.at(l - 1).w / 2 + gaps.at(l - 1) + boxes.at(l).w / 2) }
  let hand-dy = get("dy", none)
  let base-dy(l) = if type(hand-dy) == array { hand-dy.at(l) } else if hand-dy != none { hand-dy } else { boxes.at(l).h + under(l) + 4 }
  let drop = ids("drop")
  for s in drop { assert(s.starts-with("w"), message: "drop leaves out lines, such as \"w2.1.3\", and " + repr(s) + " is none"); assert(s not in asks, message: "the line " + repr(s) + " is left out and asked for") }
  let middle-t = (0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65)
  let try(k, list-t) = {
    let ys = range(last + 1).map(l => range(n.at(l)).map(j => (j - (n.at(l) - 1) / 2) * base-dy(l) * k))
    let round-in(l) = boxes.at(l).h / 2
    let lines = range(1, last + 1).map(l => range(n.at(l)).map(j => range(n.at(l - 1)).map(i => {
      let (sx, sy) = (xs.at(l - 1), ys.at(l - 1).at(i))
      let (tx, ty) = (xs.at(l) - boxes.at(l).w / 2 + round-in(l), ys.at(l).at(j))
      let r0 = if l == 1 { 0 } else { boxes.at(l - 1).h / 2 }
      let (ax, ay) = (sx + boxes.at(l - 1).w / 2 - r0, sy)
      let (dx, dy) = (tx - ax, ty - ay)
      let len = calc.sqrt(dx * dx + dy * dy)
      (l: l, j: j, i: i, a: (ax + dx / len * r0, ay + dy / len * r0), b: (tx - dx / len * (round-in(l) + 0.2), ty - dy / len * (round-in(l) + 0.2)))
    })).flatten().filter(q => "w" + str(l + 1) + "." + str(q.j + 1) + "." + str(q.i + 1) not in drop))
    let labels = ()
    let (ok, strict) = (true, true)
    for l in range(1, last + 1) {
      let here = lines.at(l - 1)
      let want = here.map(q => { let id = "w" + str(l + 1) + "." + str(q.j + 1) + "." + str(q.i + 1); let v = if w == none { none } else { w.at(l - 1).at(q.j).at(q.i) }; (id: id, v: v, ask: asked(id), q: q, w: if asked(id) { 10.4 } else { nn-mono-wide(v) + 1.3 }, h: if asked(id) { 6.8 } else { 3.8 }) }).filter(x => x.ask or x.v != none)
      if want.len() == 0 { continue }
      let put(t) = want.map(x => { let (a, b) = (x.q.a, x.q.b); let (px, py) = (a.at(0) + (b.at(0) - a.at(0)) * t, a.at(1) + (b.at(1) - a.at(1)) * t); x + (x: px, y: py, box: (px - x.w / 2, py - x.h / 2, px + x.w / 2, py + x.h / 2)) })
      let apart(ps) = range(ps.len()).all(a => range(a).all(b => not nn-touch(ps.at(a).box, ps.at(b).box, gap: 0.7)))
      let clear(ps) = ps.all(p => here.all(q => (q.i == p.q.i and q.j == p.q.j) or not nn-through(q.a, q.b, (p.box.at(0) - 0.3, p.box.at(1) - 0.3, p.box.at(2) + 0.3, p.box.at(3) + 0.3))))
      let hand = get("t", none)
      let ts = if hand != none { (hand,) } else { list-t }
      let best = ts.map(put).find(ps => apart(ps) and clear(ps))
      if best == none { best = ts.map(put).find(apart); strict = false }
      if best == none { ok = false } else { labels += best }
    }
    // what hangs under a neuron stands free of the lines
    let hung = range(1, last + 1).map(l => range(n.at(l)).map(j => {
      let (x0, y1) = (xs.at(l) - boxes.at(l).w / 2, ys.at(l).at(j) + boxes.at(l).h / 2)
      if not has-bias(l, j) { return none }
      let bx = if inside { x0 + boxes.at(l).a / 2 + 0.5 } else { xs.at(l) }
      let r = if asked("b" + str(l + 1) + "." + str(j + 1)) { 5.2 } else { (7.4 + nn-mono-wide(b.at(l - 1).at(j))) / 2 }
      (box: (bx - r, y1 + 2.6, bx + r, y1 + if bias-ask(l) { 10 } else { 6.4 }))
    })).flatten().filter(x => x != none)
    if hung.any(h => lines.flatten().any(q => nn-through(q.a, q.b, h.box))) { strict = false }
    (ys: ys, lines: lines.flatten(), labels: labels, ok: ok, strict: strict)
  }
  // first with no line through a weight or a bias, and only if that cannot be had, with weights that at least do not touch
  let found = none
  let spread = if hand-dy == none { (1, 1.15, 1.3, 1.5, 1.7) } else { (1,) }
  for (ts, strict) in ((middle-t, true), (middle-t + (0.3, 0.7, 0.25, 0.75), true), (middle-t + (0.3, 0.7, 0.25, 0.75), false)) { for k in spread { if found == none { let t = try(k, ts); if t.ok and (t.strict or not strict) { found = t } } } }
  assert(found != none, message: "the weights of this network touch each other: make `gap` (the length of the lines) or `dy` (from neuron to neuron) larger")
  // lines that do not belong in the network: for a sketch with a fault
  let added = get("add", ()).map(e => {
    let (p, q) = e.map(s => { let m = s.match(regex("^(\d+)\.(\d+)$")); assert(m != none and int(m.captures.at(0)) in range(1, last + 2) and int(m.captures.at(1)) in range(1, n.at(int(m.captures.at(0)) - 1) + 1), message: "there is no place " + repr(s) + " to draw a line from or to: \"2.1\" is place 1 of layer 2"); (int(m.captures.at(0)) - 1, int(m.captures.at(1)) - 1) })
    let (a, z) = ((xs.at(p.at(0)), found.ys.at(p.at(0)).at(p.at(1))), (xs.at(q.at(0)), found.ys.at(q.at(0)).at(q.at(1))))
    if p.at(0) == q.at(0) { let (h, down) = (boxes.at(p.at(0)).h / 2, if z.at(1) > a.at(1) { 1 } else { -1 }); ((a.at(0), a.at(1) + down * h), (z.at(0), z.at(1) - down * (h + 0.2))) }
    else { let (dx, dy) = (z.at(0) - a.at(0), z.at(1) - a.at(1)); let l = calc.sqrt(dx * dx + dy * dy); let (ra, rz) = (boxes.at(p.at(0)).w / 2, boxes.at(q.at(0)).w / 2 + 0.2); ((a.at(0) + dx / l * ra, a.at(1) + dy / l * ra), (z.at(0) - dx / l * rz, z.at(1) - dy / l * rz)) }
  })
  (d: d, n: n, L: L, added: added, one: one, last: last, inside: inside, asks: asks, shows: shows, w: w, b: b, f: f, values: values, sums: sums, outs: outs, told: told,
    boxes: boxes, out-w: calc.max(8, widest(range(n.at(last)).map(j => printed("o", last, j))) + 1.6), xs: xs, ys: found.ys, lines: found.lines, labels: found.labels, under: range(last + 1).map(under), has-values: has-values, has-bias: has-bias)
}
#let layers-of(d) = context {
  let c = blocks.at(blk.get())
  let P = nn-layers-plan(d)
  let get(k, usual) = d.at(k, default: usual)
  let asked(s) = s in P.asks
  let shown(s) = s in P.shows or s in P.told
  let sum-of(l, j) = { let s = "s" + str(l + 1) + "." + str(j + 1); if s in P.told { P.told.at(s) } else { P.sums.at(l - 1).at(j) } }
  let out-of(l, j) = { let s = "o" + str(l + 1) + "." + str(j + 1); if s in P.told { P.told.at(s) } else { P.outs.at(l).at(j) } }
  let heads = get("heads", none)
  let heads-asked = P.asks.any(s => s.starts-with("head"))
  let y-lo = calc.min(..range(P.last + 1).map(l => P.ys.at(l).first() - P.boxes.at(l).h / 2)) - if "mark" in d { 4.4 } else { 0 }
  let y-hi = calc.max(..range(P.last + 1).map(l => P.ys.at(l).last() + P.boxes.at(l).h / 2 + P.under.at(l)))
  let head-h = if heads != none or heads-asked { if heads-asked { 9 } else { 5.4 } } else { 0 }
  // the names of the inputs at the left, the value and the name of an output at the right
  let names-w = calc.max(0, ..P.L.at(0).enumerate().map(((i, v)) => if asked("h" + str(i + 1)) { 20 } else if v == none { 0 } else { nn-wide(nn-word(size: 8.4pt, v)) }))
  let x-lo = P.boxes.at(0).w / 2 + if names-w > 0 { names-w + 1.6 } else { 0 }
  let out-l = P.last
  let out-box = P.inside and P.asks.any(s => s.starts-with("o" + str(P.last + 1) + ".")) 
  let out-val = P.inside and (P.shows + P.told.keys()).any(s => s.starts-with("o" + str(P.last + 1) + "."))
  let out-names = calc.max(0, ..P.L.at(P.last).enumerate().map(((j, v)) => if asked("n" + str(P.last + 1) + "." + str(j + 1)) { 20 } else if v == none { 0 } else { nn-wide(nn-word(size: 8.4pt, v)) }))
  let xr = P.xs.last() + P.boxes.last().w / 2
  let x-hi = xr + 8 + if out-box { 12.4 } else if out-val { P.out-w + 1.4 } else { 0 } + if out-names > 0 { out-names + 1.4 } else { 0 }
  if heads != none { assert(heads.len() == P.last + 1, message: "there are " + str(P.last + 1) + " layers, and heads has " + str(heads.len()) + " words")
    for (l, h) in heads.enumerate() { if h != none { let w = nn-wide(nn-word(size: 8pt, weight: 700, h)) / 2; x-lo = calc.max(x-lo, w - P.xs.at(l)); x-hi = calc.max(x-hi, P.xs.at(l) + w) } }
    for l in range(1, heads.len()) { let w = heads.slice(l - 1, l + 1).map(h => if h == none { 0 } else { nn-wide(nn-word(size: 8pt, weight: 700, h)) / 2 }).sum(); assert(P.xs.at(l) - P.xs.at(l - 1) >= w + 1.5, message: "the words over layers " + str(l) + " and " + str(l + 1) + " touch: make `gap` at least " + str(calc.ceil(w + 1.5 - (P.boxes.at(l - 1).w + P.boxes.at(l).w) / 2))) } }
  for l in range(P.last + 1) { if asked("head" + str(l + 1)) { x-lo = calc.max(x-lo, 11 - P.xs.at(l)); x-hi = calc.max(x-hi, P.xs.at(l) + 11) } }
  let (ox, oy) = (x-lo + 0.3, head-h - y-lo + 0.4)
  let p(q) = (q.at(0) + ox, q.at(1) + oy)
  nn-fits(x-hi + ox + 0.3, "the network of " + P.n.map(str).join(" - "), help: "make `gap`, the length of the lines, smaller", box(width: (x-hi + ox + 0.3) * 1mm, height: (y-hi + oy + 0.4) * 1mm, {
    let busy = calc.max(..P.n.slice(0, P.last)) > 3
    for q in P.lines { if busy { nn-line(p(q.a), p(q.b), 0.7pt + ink) } else { nn-arrow(p(q.a), p(q.b), thick: 0.75pt, long: 1.8) } }
    for (a, b) in P.added { if busy { nn-line(p(a), p(b), 0.7pt + ink) } else { nn-arrow(p(a), p(b), thick: 0.75pt, long: 1.8) } }
    for x in P.labels {
      if x.ask { nn-write(x.x + ox, x.y + oy, x.w, x.h) }
      else { nn-at(x.x - x.w / 2 + ox, x.y - x.h / 2 + oy, rect(width: x.w * 1mm, height: x.h * 1mm, fill: white, stroke: none, radius: 0.5mm)); nn-mid(x.x + ox, x.y + oy, x.w, x.h, nn-mono(x.v)) }
    }
    if heads != none or heads-asked { for l in range(P.last + 1) {
      let h = if heads == none { none } else { heads.at(l) }
      if asked("head" + str(l + 1)) { nn-line((P.xs.at(l) + ox - 11, head-h - 2.2), (P.xs.at(l) + ox + 11, head-h - 2.2), (paint: concrete, thickness: 0.6pt, dash: (0.6pt, 2.2pt))) }
      else if h != none { nn-mid(P.xs.at(l) + ox, 2, 60, 4, nn-word(size: 8pt, weight: 700, h)) }
    } }
    for l in range(P.last + 1) {
      let B = P.boxes.at(l)
      let x = P.xs.at(l) + ox
      for j in range(P.n.at(l)) {
        let y = P.ys.at(l).at(j) + oy
        if l == 0 {
          let (iid, hid) = ("i" + str(j + 1), "h" + str(j + 1))
          nn-at(x - B.w / 2, y - B.h / 2, rect(width: B.w * 1mm, height: B.h * 1mm, radius: 0.6mm, fill: if asked(iid) { white } else { c.tint }, stroke: 0.9pt + ink))
          if P.values != none and not asked(iid) { nn-mid(x, y, B.w, B.h, nn-mono(nn-list(P.values).at(j), size: 8.6pt)) }
          let edge = x - B.w / 2 - 1.6
          if asked(hid) { nn-line((edge - 20, y + 1.6), (edge, y + 1.6), (paint: concrete, thickness: 0.6pt, dash: (0.6pt, 2.2pt))) }
          else if P.L.at(0).at(j) != none { nn-at(edge - 60, y - 2, box(width: 60mm, height: 4mm, align(right + horizon, nn-word(size: 8.4pt, P.L.at(0).at(j))))) }
          continue
        }
        let id(k) = k + str(l + 1) + "." + str(j + 1)
        let (x0, x1, y0, y1) = (x - B.w / 2, x + B.w / 2, y - B.h / 2, y + B.h / 2)
        let func = P.f.at(l - 1)
        if P.inside {
          let split = x0 + B.a
          nn-at(x0, y0, rect(width: B.w * 1mm, height: B.h * 1mm, radius: (B.h / 2) * 1mm, fill: white, stroke: 1.1pt + ink))
          nn-at(x0, y0, box(width: B.a * 1mm, height: B.h * 1mm, clip: true, rect(width: B.w * 1mm, height: B.h * 1mm, radius: (B.h / 2) * 1mm, fill: c.tint, stroke: 1.1pt + ink)))
          nn-line((split, y0), (split, y1), 0.9pt + ink)
          let sx = x0 + B.a / 2 + 0.5
          if asked(id("s")) { nn-mid(sx, y0 + 2.5, B.a, 3, nn-word(size: 7.2pt, "sum")); nn-write(sx, y0 + 7.8, B.a - 4.4, 6.6) }
          else if shown(id("s")) { nn-mid(sx, y0 + 3, B.a, 3, nn-word(size: 7.2pt, "sum")); nn-mid(sx, y0 + 7.3, B.a, 4, nn-mono(sum-of(l, j), size: 8.6pt)) }
          else { nn-mid(sx, y, B.a, 4, nn-word(size: 8.4pt, "sum")) }
          let fx = (split + x1) / 2 - 0.5
          if func != none and not asked(id("f")) { nn-mid(fx, y0 + 2.6, 12, 3, nn-word(size: 7pt, func)); nn-curve(func, fx, y0 + 4.6 + (B.h - 6) / 2, 6.6, B.h - 6) }
        } else {
          nn-at(x0, y0, circle(radius: (B.w / 2) * 1mm, fill: white, stroke: 1.1pt + ink))
          if shown(id("o")) { nn-mid(x, y, B.w, B.h, nn-mono(out-of(l, j), size: 8.6pt)) }
        }
        // the bias comes in from below
        if (P.has-bias)(l, j) {
          let bx = if P.inside { x0 + B.a / 2 + 0.5 } else { x }
          nn-arrow((bx, y1 + 3), (bx, y1 + 0.2), thick: 0.75pt, long: 1.6)
          let v = P.b.at(l - 1).at(j)
          if asked(id("b")) { nn-write(bx, y1 + 6.4, 10.4, 6.6); nn-at(bx + 1, y1 + 0.5, box(width: 8mm, height: 2.6mm, align(left + horizon, nn-word(size: 7.2pt, "bias")))) }
          else { nn-mid(bx, y1 + 4.8, 30, 3.4, { nn-word(size: 7.2pt, "bias"); h(1mm); nn-mono(v) }) }
        }
        // what goes out
        if l == P.last {
          nn-arrow((x1 + 0.2, y), (x1 + 7.2, y), thick: 1pt, long: 2)
          let edge = x1 + 8
          if P.inside and asked(id("o")) { nn-write(edge + 5.5, y, 11, 6.8); edge += 12.4 }
          else if P.inside and shown(id("o")) { nn-at(edge, y - 3.2, rect(width: P.out-w * 1mm, height: 6.4mm, radius: 0.6mm, fill: c.tint, stroke: 0.9pt + ink)); nn-mid(edge + P.out-w / 2, y, P.out-w, 6, nn-mono(out-of(l, j), size: 8.6pt)); edge += P.out-w + 1.4 }
          if asked(id("n")) { nn-line((edge, y + 1.6), (edge + 20, y + 1.6), (paint: concrete, thickness: 0.6pt, dash: (0.6pt, 2.2pt))) }
          else if P.L.at(l).at(j) != none { nn-at(edge, y - 2, box(width: 60mm, height: 4mm, align(left + horizon, nn-word(size: 8.4pt, P.L.at(l).at(j))))) }
        } else if P.inside and (asked(id("o")) or shown(id("o"))) {
          let gx = x0 + B.a + 6.2
          nn-arrow((gx, y1 + 0.2), (gx, y1 + 3), thick: 0.75pt, long: 1.6)
          if asked(id("o")) { nn-write(gx, y1 + 6.4, 10.4, 6.6) } else { nn-mid(gx, y1 + 4.8, 12, 3.4, nn-mono(out-of(l, j))) }
        }
      }
    }
    // letters in rings at the parts to be named
    for (l, s) in get("mark", (:)).pairs() { for id in nn-layer-ids(s, P.n).slice(0, 1) {
      let k = id.first()
      let here = if k == "w" { let q = P.lines.find(q => "w" + str(q.l + 1) + "." + str(q.j + 1) + "." + str(q.i + 1) == id); let lb = P.labels.find(x => x.id == id); if lb != none { (lb.x, lb.y - lb.h / 2 - 2.4) } else { ((q.a.at(0) + q.b.at(0)) / 2, (q.a.at(1) + q.b.at(1)) / 2) } }
        else if k in ("i", "h") and not id.starts-with("head") { let i = int(id.slice(1)) - 1; if k == "i" { (0, P.ys.at(0).at(i) - P.boxes.at(0).h / 2 - 2.4) } else { (-P.boxes.at(0).w / 2 - 4, P.ys.at(0).at(i) - 4.2) } }
        else { let (a, j) = id.slice(1).split(".").map(int); let B = P.boxes.at(a - 1); let (x, y) = (P.xs.at(a - 1), P.ys.at(a - 1).at(j - 1)); let x0 = x - B.w / 2
          if k == "s" { (if P.inside { x0 + B.a / 2 + 0.5 } else { x }, y - B.h / 2 - 2.4) } else if k == "f" { (if P.inside { x0 + B.a + (B.w - B.a) / 2 - 0.5 } else { x }, y - B.h / 2 - 2.4) }
          else if k == "b" { (x0 + (if P.inside { B.a / 2 + 0.5 } else { B.w / 2 }) + 8.6, y + B.h / 2 + 4.8) } else { (x + B.w / 2 + 3.4, y - 3) } }
      nn-letter(here.at(0) + ox, here.at(1) + oy, l, c)
    } }
  }))
}

// ---------- 2. a sheet with a window ----------
// the map of a filter: at every stop of the window, number by number, multiplied and added up
#let nn-filtered(p, f, step) = {
  let (kr, kc) = (f.len(), f.first().len())
  range(0, p.len() - kr + 1, step: step).map(r => range(0, p.first().len() - kc + 1, step: step).map(c => {
    let s = 0
    for i in range(kr) { for j in range(kc) { let (a, b) = (p.at(r + i).at(c + j), f.at(i).at(j)); s = if s == none or a == none or b == none { none } else { s + a * b } } }
    if s == none { none } else { nn-round(s) }
  }))
}
#let nn-pooled(m, size, step, by) = range(0, m.len() - size + 1, step: step).map(r => range(0, m.first().len() - size + 1, step: step).map(c => {
  let v = range(size).map(i => range(size).map(j => m.at(r + i).at(c + j))).flatten()
  if v.any(x => x == none) { none } else if by == "average" { nn-round(v.sum() / v.len(), digits: 2) } else { calc.max(..v) }
}))
#let nn-sheets = ("p", "f", "s", "m", "r", "q", "d")
#let nn-sheet-words = (p: "the picture", f: "the filter", s: "the sheet of products", m: "the map", r: "the map after relu", q: "the pooled map", d: "the column")
// "m.r1c2" -> (sheet: "m", r: 1, c: 2); "m" is the whole sheet, "m.r1" a row, "m.c2" a column, "sum" the nine products added up
#let nn-sheet-place(s) = {
  if s in nn-sheets or s == "sum" { return (sheet: s, r: 0, c: 0) }
  let m = s.match(regex("^([pfsmrqd])\.(?:r(\d+))?(?:c(\d+))?$"))
  assert(m != none and (m.captures.at(1) != none or m.captures.at(2) != none), message: "there is no place " + repr(s) + " beside a window: write p, f, s, m, r, q or d (picture, filter, products, map, after relu, pooled, column) for a whole sheet and \"m.r1c2\" for one cell")
  (sheet: m.captures.at(0), r: if m.captures.at(1) == none { 0 } else { int(m.captures.at(1)) }, c: if m.captures.at(2) == none { 0 } else { int(m.captures.at(2)) })
}
#let nn-window-plan(d) = {
  nn-keys(d, ("rows", "look", "filter", "step", "window", "products", "relu", "pool", "dense", "ask", "map", "check", "given", "hide", "ring", "names", "sizes", "titles", "x", "y", "index", "u", "write", "gap", "cap", "loose"), "a sheet with a window")
  let get(k, usual) = d.at(k, default: usual)
  let whole(rows, name) = { assert(rows.len() > 0 and rows.all(r => r.len() == rows.first().len()), message: name + " has rows of different lengths: " + rows.map(r => str(r.len())).join(", ")); rows }
  let p = whole(d.rows, "the picture")
  let filter = get("filter", none)
  let step = get("step", 1)
  let pool = get("pool", none)
  let (relu, products) = (get("relu", false), get("products", false))
  let asks = nn-list(get("ask", none)).map(nn-sheet-place)
  let given = nn-list(get("given", none))
  let rings = nn-list(get("ring", none)).map(nn-sheet-place)
  let sheets = (p: (rows: p))
  if filter != none {
    let f = whole(filter, "the filter")
    assert(f.len() <= p.len() and f.first().len() <= p.first().len(), message: "the filter is larger than the picture")
    sheets.insert("f", (rows: f))
    let m = if "map" in d { whole(d.map, "the map") } else { nn-filtered(p, f, step) }
    let (hr, hc) = (calc.quo(p.len() - f.len(), step) + 1, calc.quo(p.first().len() - f.first().len(), step) + 1)
    assert(m.len() == hr and m.first().len() == hc, message: "a window of " + str(f.len()) + " by " + str(f.first().len()) + " with step " + str(step) + " makes a map of " + str(hr) + " by " + str(hc) + ", and `map` has " + str(m.len()) + " by " + str(m.first().len()))
    if "map" in d and get("check", true) {
      for (i, r) in nn-filtered(p, f, step).enumerate() { for (j, v) in r.enumerate() { let h = m.at(i).at(j); assert(h == none or v == none or h == v, message: "`map` has " + nn-num(h) + " in row " + str(i + 1) + ", column " + str(j + 1) + ", and the filter gives " + nn-num(v) + ": say check: false if the question is about a fault in the map") } }
    }
    sheets.insert("m", (rows: m))
    if relu { sheets.insert("r", (rows: m.map(r => r.map(v => if v == none { none } else { calc.max(0, v) })))) }
  }
  if pool != none {
    let from = if relu { "r" } else if filter != none { "m" } else { "p" }
    let (size, by) = (pool.at("size", default: 2), pool.at("by", default: "largest"))
    assert(by in ("largest", "average"), message: "pooling takes the largest or the average, not " + repr(by))
    let rows = sheets.at(from).rows
    assert(rows.len() >= size and rows.first().len() >= size, message: "the pooling window of " + str(size) + " by " + str(size) + " is larger than the sheet")
    sheets.insert("q", (rows: nn-pooled(rows, size, pool.at("step", default: size), by), from: from))
  }
  // the whole network in one picture: the cells of the last sheet in one column, and every one of them goes to every neuron
  let dense = get("dense", none)
  if dense != none {
    let from = ("q", "r", "m", "p").find(k => k in sheets)
    let cells = sheets.at(from).rows.flatten()
    assert(cells.len() <= 12, message: nn-sheet-words.at(from) + " has " + str(cells.len()) + " cells, and a column has room for 12: pool first")
    sheets.insert("d", (rows: cells.map(v => (v,)), from: from))
  }
  let hide = nn-list(get("hide", none))
  // the windows: on the picture, or on the sheet that is pooled (of: "q")
  let wins = { let w = get("window", none); if w == none { () } else if type(w) == array { w } else { (w,) } }
  let wins = wins.map(w => {
    let of = w.at("of", default: if filter == none and pool != none { "q" } else { "m" })
    let on = if of == "q" { assert(pool != none, message: "a window of: \"q\" needs `pool`"); sheets.q.from } else { "p" }
    let (h, l) = if of == "q" { (pool.at("size", default: 2),) * 2 } else if filter != none { (filter.len(), filter.first().len()) } else { let s = w.at("size", default: 3); if type(s) == array { s } else { (s, s) } }
    let go = if of == "q" { pool.at("step", default: pool.at("size", default: 2)) } else { step }
    let rows = sheets.at(on).rows
    let (r, c) = (w.row, w.col)
    assert(r >= 1 and c >= 1 and r + h - 1 <= rows.len() and c + l - 1 <= rows.first().len(), message: "the window at row " + str(r) + ", column " + str(c) + " does not fit on " + nn-sheet-words.at(on) + ", which has " + str(rows.len()) + " by " + str(rows.first().len()) + " cells")
    let to = if of in sheets { assert(calc.rem(r - 1, go) == 0 and calc.rem(c - 1, go) == 0, message: "with step " + str(go) + " the window never stops at row " + str(r) + ", column " + str(c)); (of, calc.quo(r - 1, go) + 1, calc.quo(c - 1, go) + 1) } else { none }
    (on: on, r: r, c: c, h: h, l: l, to: to)
  })
  if products {
    assert(filter != none and wins.len() > 0 and wins.first().on == "p", message: "the sheet of products needs a filter and a window on the picture")
    let w = wins.first()
    let rows = range(w.h).map(i => range(w.l).map(j => { let (a, b) = (p.at(w.r - 1 + i).at(w.c - 1 + j), filter.at(i).at(j)); if a == none or b == none { none } else { nn-round(a * b) } }))
    sheets.insert("s", (rows: rows, sum: { let v = rows.flatten(); if v.any(x => x == none) { none } else { nn-round(v.sum()) } }))
  }
  let order = nn-sheets.filter(k => k in sheets and k not in hide)
  for a in asks + rings {
    if a.sheet == "sum" { assert(products, message: "the place \"sum\" belongs to products: true"); continue }
    assert(a.sheet in order, message: "there is no " + repr(a.sheet) + " in this picture: it has " + order.join(", "))
    let rows = sheets.at(a.sheet).rows
    assert(a.r <= rows.len() and a.c <= rows.first().len(), message: nn-sheet-words.at(a.sheet) + " has " + str(rows.len()) + " rows and " + str(rows.first().len()) + " columns: there is no r" + str(a.r) + "c" + str(a.c))
  }
  let open(k, r, c) = asks.any(a => a.sheet == k and (a.r == 0 or a.r == r) and (a.c == 0 or a.c == c))
  // what is asked for does not stand in the data, and a sheet that is made from it is not printed, unless `given` says so
  for (k, name) in (("p", "rows"), ("f", "filter")) { if k in sheets { for (i, r) in sheets.at(k).rows.enumerate() { for (j, v) in r.enumerate() { assert(not open(k, i + 1, j + 1) or v == none, message: nn-sheet-words.at(k) + " asks for row " + str(i + 1) + ", column " + str(j + 1) + ", and " + repr(v) + " stands there in `" + name + "`: leave it out, as none") } } } }
  if "map" in d { for (i, r) in d.map.enumerate() { for (j, v) in r.enumerate() { assert(not open("m", i + 1, j + 1) or v == none, message: "the map asks for row " + str(i + 1) + ", column " + str(j + 1) + ", and " + repr(v) + " stands there in `map`: leave it out, as none") } } }
  let has-asks(k) = asks.any(a => a.sheet == k)
  for (k, from) in (("r", "m"), ("q", if "q" in sheets { sheets.q.from } else { "m" }), ("d", if "d" in sheets { sheets.d.from } else { "m" })) {
    if k in order and has-asks(from) and not has-asks(k) { assert(k in given, message: nn-sheet-words.at(k) + " is made from " + nn-sheet-words.at(from) + ", where something is asked for, so it gives part of the answer away: ask for it too, hide it, or say given: (" + repr(k) + ",) if the question goes backwards") }
  }
  if products and wins.first().to != none and "m" in order and "s" in order {
    let (r, c) = wins.first().to.slice(1)
    let (sum-open, cell-open) = (asks.any(a => a.sheet == "sum"), open("m", r, c))
    assert(sum-open == cell-open, message: "the sum under the products and row " + str(r) + ", column " + str(c) + " of the map are the same number, and only one of them is asked for: ask for both, or hide the map")
  }
  let look = get("look", "numbers")
  assert(look in ("numbers", "dots", "both"), message: "a picture looks like numbers, dots or both, not " + repr(look))
  for k in order { if k != "s" { for (i, r) in sheets.at(k).rows.enumerate() { for (j, v) in r.enumerate() {
    assert(v != none or open(k, i + 1, j + 1), message: nn-sheet-words.at(k) + " has nothing at row " + str(i + 1) + ", column " + str(j + 1) + ": give the number, or ask for it")
  } } } }
  // the sizes, in mm
  let u = get("u", 5.4)
  let names = (p: "picture", f: "filter", s: "window × filter", m: "map", r: "after relu", q: "pooled map", d: "one column") + get("names", (:))
  let P = order.map(k => {
    let rows = sheets.at(k).rows
    let cell = if k == "d" { calc.min(if has-asks(k) { 7.4 } else { u }, 44 / rows.len()) } else if has-asks(k) { calc.max(get("write", 7.4), u) } else { u }
    let longest = if k == "p" and look == "dots" { 0 } else { calc.max(..rows.flatten().map(v => if v == none { 0 } else { nn-chars(v) })) }
    let size = if longest * 0.6 * 8 * 0.352778 + 0.7 <= cell { 8 } else if longest * 0.6 * 7 * 0.352778 + 0.5 <= cell { 7 } else { 0 }
    assert(size > 0, message: nn-sheet-words.at(k) + " has a number of " + str(longest) + " signs, which needs cells of " + str(calc.round(longest * 0.6 * 7 * 0.352778 + 0.5, digits: 1)) + " mm: give `u`")
    (k: k, rows: rows, u: cell, size: size, w: rows.first().len() * cell, h: rows.len() * cell, name: names.at(k), sum: sheets.at(k).at("sum", default: none))
  })
  (sheets: P, wins: wins, open: open, look: look, rings: rings, asks: asks, step: step, dense: nn-list(dense))
}
#let window-of(d) = context {
  let c = blocks.at(blk.get())
  let P = nn-window-plan(d)
  let get(k, usual) = d.at(k, default: usual)
  let (titles, sizes) = (get("titles", P.sheets.len() > 1 or "names" in d), get("sizes", true))
  let index = get("index", false)
  let (ax, ay) = (get("x", none), get("y", none))
  let gap = get("gap", 9)
  let say(s) = s.name
  let wide(s) = if not titles or s.name == none { 0 } else { nn-wide(nn-word(size: 8pt, weight: 700, s.name)) }
  let head = if titles { if sizes { 8 } else { 4.6 } } else { 0 } + if index { 3.4 } else { 0 }
  let tall = calc.max(..P.sheets.map(s => s.h))
  let lead = if ay != none { 5 } else { 0 } + if index { 3.4 } else { 0 }
  let foot = calc.max(if ax != none { (tall + P.sheets.first().h) / 2 + 5.4 - tall } else { 0 }, ..P.sheets.map(s => if s.k == "s" { (tall + s.h) / 2 + 9 - tall } else { 0 }))
  // from left to right: a slot as wide as its sheet or its name
  let (x, places) = (0, ())
  for (i, s) in P.sheets.enumerate() {
    let w = calc.max(s.w + if i == 0 { lead } else if index { 3.4 } else { 0 }, wide(s))
    places.push((x: x + if i == 0 { calc.max(lead, (w - s.w) / 2) } else { (w - s.w + if index { 3.4 } else { 0 }) / 2 }, y: head + (tall - s.h) / 2, x0: x, x1: x + w))
    x += w + gap
  }
  let fan = if P.dense.len() > 0 { 24 + calc.max(..P.dense.map(v => if v == none { 20 } else { nn-wide(nn-word(size: 8.4pt, v)) })) } else { 0 }
  tall = calc.max(tall, P.dense.len() * 11 - 3)
  let total = x - gap + fan
  nn-fits(total + 1.2, "the picture with " + P.sheets.map(s => nn-sheet-words.at(s.k)).join(", "), help: "make `u` (a cell) or `gap` smaller, or hide a sheet", box(width: (total + 1.2) * 1mm, height: (head + tall + foot + 1.2) * 1mm, inset: 0.6mm, {
    for (i, s) in P.sheets.enumerate() {
      let q = places.at(i)
      let pic = s.k == "p" and P.look != "numbers"
      if titles and s.name != none {
        nn-mid(q.x + s.w / 2, q.y - if index { 3.4 } else { 0 } - if sizes { 6 } else { 2.6 }, 60, 3.6, nn-word(size: 8pt, weight: 700, s.name))
        if sizes { nn-mid(q.x + s.w / 2, q.y - if index { 3.4 } else { 0 } - 2.4, 60, 3, nn-word(size: 7.2pt, weight: 500, fill: soft-ink, [#s.rows.len() by #s.rows.first().len()])) }
      }
      for (a, r) in s.rows.enumerate() { for (b, v) in r.enumerate() {
        let (cx, cy) = (q.x + b * s.u, q.y + a * s.u)
        let blank = (P.open)(s.k, a + 1, b + 1)
        let here = P.wins.any(w => (w.on == s.k and a + 1 >= w.r and a + 1 < w.r + w.h and b + 1 >= w.c and b + 1 < w.c + w.l) or (w.to != none and w.to == (s.k, a + 1, b + 1)))
        let dark = pic and v != none and v != 0 and not blank
        nn-at(cx, cy, rect(width: s.u * 1mm, height: s.u * 1mm, stroke: 0.5pt + concrete, fill: if blank { white } else if dark { ink } else if here { c.tint } else { white }))
        if not blank and v != none and (not pic or P.look == "both") { nn-mid(cx + s.u / 2, cy + s.u / 2, s.u, s.u, nn-mono(v, size: s.size * 1pt, weight: if here { 700 } else { 500 }, fill: if dark { white } else { ink })) }
      } }
      nn-at(q.x, q.y, rect(width: s.w * 1mm, height: s.h * 1mm, stroke: 0.9pt + ink))
      if index {
        for b in range(s.rows.first().len()) { nn-mid(q.x + (b + 0.5) * s.u, q.y - 1.7, s.u, 3, nn-word(size: 7pt, weight: 500, fill: soft-ink, str(b + 1))) }
        for a in range(s.rows.len()) { nn-mid(q.x - 1.9, q.y + (a + 0.5) * s.u, 3.4, 3, nn-word(size: 7pt, weight: 500, fill: soft-ink, str(a + 1))) }
      }
      // the frame of the window, and of the cell that it fills
      for (n, w) in P.wins.enumerate() {
        let pen = (paint: c.deep, thickness: 2pt, dash: if n == 0 { none } else { (3pt, 1.6pt) }, join: "miter")
        if w.on == s.k { nn-at(q.x + (w.c - 1) * s.u, q.y + (w.r - 1) * s.u, rect(width: w.l * s.u * 1mm, height: w.h * s.u * 1mm, stroke: pen)) }
        if w.to != none and w.to.at(0) == s.k { nn-at(q.x + (w.to.at(2) - 1) * s.u, q.y + (w.to.at(1) - 1) * s.u, rect(width: s.u * 1mm, height: s.u * 1mm, stroke: pen)) }
      }
      for g in P.rings { if g.sheet == s.k { nn-at(q.x + (g.c - 0.5) * s.u - s.u * 0.62, q.y + (g.r - 0.5) * s.u - s.u * 0.62, circle(radius: s.u * 0.62 * 1mm, stroke: 1.3pt + ink)) } }
      if s.k == "s" {
        nn-mid(q.x + s.w / 2 - 4, q.y + s.h + 4.4, 20, 4, nn-word(size: 7.2pt, "added up"))
        if P.asks.any(a => a.sheet == "sum") { nn-write(q.x + s.w / 2 + 8.4, q.y + s.h + 4.6, 10.4, 6.8) } else if s.sum != none { nn-mid(q.x + s.w / 2 + 6.4, q.y + s.h + 4.4, 10, 4, nn-mono(s.sum, size: 8.6pt, weight: 700)) }
      }
      if i + 1 < P.sheets.len() { let m = head + tall / 2; let (a, b) = (q.x + s.w, places.at(i + 1).x - if index { 3.4 } else { 0 }); nn-arrow(((a + b) / 2 - 3, m), ((a + b) / 2 + 3, m), thick: 1pt) }
    }
    if P.dense.len() > 0 {
      let (q, s, m) = (places.last(), P.sheets.last(), head + tall / 2)
      let (x0, x1) = (q.x + s.w, q.x + s.w + 17)
      for (j, v) in P.dense.enumerate() {
        let y = m + (j - (P.dense.len() - 1) / 2) * 11
        for a in range(s.rows.len()) { nn-line((x0, q.y + (a + 0.5) * s.u), (x1, y), 0.6pt + ink) }
        nn-at(x1 - 3.4, y - 3.4, circle(radius: 3.4mm, fill: white, stroke: 1.1pt + ink))
        if v == none { nn-line((x1 + 5, y + 1.6), (x1 + 25, y + 1.6), (paint: concrete, thickness: 0.6pt, dash: (0.6pt, 2.2pt))) } else { nn-at(x1 + 4.6, y - 2, box(width: 60mm, height: 4mm, align(left + horizon, nn-word(size: 8.4pt, v)))) }
      }
    }
    let (q, s) = (places.first(), P.sheets.first())
    if ax != none { nn-arrow((q.x, q.y + s.h + 1.6), (q.x + s.w, q.y + s.h + 1.6), thick: 0.75pt, long: 1.8); nn-mid(q.x + s.w / 2, q.y + s.h + 4.2, 40, 3, nn-word(size: 7.4pt, ax)) }
    if ay != none { let g = q.x - if index { 3.4 } else { 0 }; nn-arrow((g - 1.6, q.y + s.h), (g - 1.6, q.y), thick: 0.75pt, long: 1.8); nn-at(g - 5, q.y + s.h / 2 - 15, box(width: 3mm, height: 30mm, align(center + horizon, rotate(-90deg, reflow: true, nn-word(size: 7.4pt, ay))))) }
  }))
}

// ---------- 3. a tray with holes ----------
#let nn-ways = (N: (-1, 0), E: (0, 1), S: (1, 0), W: (0, -1))
#let nn-tray-plan(d) = {
  nn-keys(d, ("rows", "way", "ways", "values", "arrows", "ask", "mark", "index", "u", "cap", "loose"), "a tray")
  let get(k, usual) = d.at(k, default: usual)
  let G = d.rows.map(r => if type(r) == str { r.clusters() } else { r })
  let (n, m) = (G.len(), G.first().len())
  assert(G.all(r => r.len() == m), message: "the rows of the tray have different lengths: " + G.map(r => str(r.len())).join(", "))
  for (i, r) in G.enumerate() { for (j, v) in r.enumerate() { assert(v in ("S", "G", "o", "#", "."), message: "row " + str(i + 1) + " of the tray has " + repr(v) + ": S is the start, G the goal, o a hole, # a wall, . a free square") } }
  let find(x) = { let out = (); for (i, r) in G.enumerate() { for (j, v) in r.enumerate() { if v == x { out.push((i, j)) } } }; out }
  // the ways: letters N, E, S, W, one for each tilt, and J, a hop over one wall. They begin at S, or at `from`
  let ways = nn-list(get("way", none)) + nn-list(get("ways", none))
  let ways = ways.map(w => if type(w) == str { (way: w) } else { w }).enumerate().map(((k, w)) => {
    let at = if "from" in w { let q = w.from.match(regex("^r(\d+)c(\d+)$")); assert(q != none, message: "a way begins at a place such as \"r2c3\", not at " + repr(w.from)); (int(q.captures.at(0)) - 1, int(q.captures.at(1)) - 1) } else { let s = find("S"); assert(s.len() == 1, message: "the tray has " + str(s.len()) + " squares S, and a way needs one to begin at, or its own `from`"); s.first() }
    let stops = (at,)
    let (name, before) = ("the way " + repr(w.way), none)
    for (t, x) in w.way.clusters().enumerate() {
      assert(x in nn-ways or x == "J", message: name + " has the letter " + repr(x) + ": a tilt is N, E, S or W, and J hops over a wall")
      assert(x != "J" or before != none, message: name + " begins with a hop, and a hop goes on in the direction of the tilt before it")
      let (a, b) = nn-ways.at(if x == "J" { before } else { before = x; x })
      if x == "J" { let (i, j) = (at.at(0) + a, at.at(1) + b); assert(i >= 0 and i < n and j >= 0 and j < m and G.at(i).at(j) == "#", message: name + " hops with tilt " + str(t + 1) + ", and there is no wall in front of it"); at = (i, j) }
      at = (at.at(0) + a, at.at(1) + b)
      assert(at.at(0) >= 0 and at.at(0) < n and at.at(1) >= 0 and at.at(1) < m, message: name + " leaves the tray with tilt " + str(t + 1))
      let here = G.at(at.at(0)).at(at.at(1))
      assert(here != "#", message: name + " runs into a wall with tilt " + str(t + 1) + ": J hops over one")
      assert(here != "o" or t + 1 == w.way.clusters().len(), message: name + " falls into a hole with tilt " + str(t + 1) + ", and goes on")
      stops.push(at)
    }
    let end = G.at(at.at(0)).at(at.at(1))
    assert(end == "G" or w.at("open", default: false), message: name + " ends at row " + str(at.at(0) + 1) + ", column " + str(at.at(1) + 1) + " and not at the goal: say open: true if that is meant")
    let line = w.at("line", default: ("solid", "dashes", "dots").at(calc.min(k, 2)))
    assert(line in ("solid", "dashes", "dots"), message: "the line of a way is solid, dashes or dots, not " + repr(line))
    (way: w.way, stops: stops, line: line)
  })
  let places(k) = nn-list(get(k, none)).map(s => {
    if s in ("values", "arrows") { return (kind: s.first(), r: 0, c: 0) }
    let q = s.match(regex("^([ra])(\d+)c(\d+)$"))
    assert(q != none, message: "there is no place " + repr(s) + " in a tray: \"r2c3\" is a value, \"a2c3\" an arrow, \"values\" and \"arrows\" are all of them")
    let (r, c) = (int(q.captures.at(1)), int(q.captures.at(2)))
    assert(r >= 1 and r <= n and c >= 1 and c <= m, message: "the tray has " + str(n) + " rows and " + str(m) + " columns: there is no " + repr(s))
    (kind: if q.captures.at(0) == "r" { "v" } else { "a" }, r: r, c: c)
  })
  let asks = places("ask")
  let free(i, j) = G.at(i).at(j) in ("S", ".")
  let open(k, i, j) = asks.any(a => a.kind == k and ((a.r == 0 and free(i, j)) or (a.r == i + 1 and a.c == j + 1)))
  for a in asks { if a.r > 0 { assert(G.at(a.r - 1).at(a.c - 1) not in ("#", "o"), message: "the tray asks for something in row " + str(a.r) + ", column " + str(a.c) + ", where there is a " + if G.at(a.r - 1).at(a.c - 1) == "#" { "wall" } else { "hole" }) } }
  let sheet(k, what) = { let v = get(k, none); if v == none { range(n).map(_ => range(m).map(_ => none)) } else { let v = v.map(r => if type(r) == str { r.clusters().map(x => if x in (".", " ") { none } else { x }) } else { r }); assert(v.len() == n and v.all(r => r.len() == m), message: what + " have another shape than the tray, which has " + str(n) + " rows and " + str(m) + " columns"); v } }
  let (values, arrows) = (sheet("values", "the values"), sheet("arrows", "the arrows"))
  for i in range(n) { for j in range(m) {
    assert(not open("v", i, j) or values.at(i).at(j) == none, message: "the tray asks for the value in row " + str(i + 1) + ", column " + str(j + 1) + ", and it stands in the data: leave it out, as none")
    assert(not open("a", i, j) or arrows.at(i).at(j) == none, message: "the tray asks for the arrow in row " + str(i + 1) + ", column " + str(j + 1) + ", and it stands in the data: leave it out, as none")
    let a = arrows.at(i).at(j)
    assert(a == none or a in nn-ways, message: "an arrow in a tray is N, E, S or W, not " + repr(a))
  } }
  let has(k, v) = asks.any(a => a.kind == k) or v.flatten().any(x => x != none)
  let u = get("u", if asks.any(a => a.kind == "v") and ways.len() > 0 { 12.6 } else if asks.any(a => a.kind == "v") { 11.4 } else if has("v", values) and has("a", arrows) { 11 } else if has("v", values) { 10 } else { 9 })
  (G: G, n: n, m: m, u: u, ways: ways, values: values, arrows: arrows, open: open, has-v: has("v", values), has-a: has("a", arrows))
}
#let tray-of(d) = context {
  let c = blocks.at(blk.get())
  let P = nn-tray-plan(d)
  let get(k, usual) = d.at(k, default: usual)
  let (u, n, m) = (P.u, P.n, P.m)
  let index = get("index", false)
  let (rim, lead) = (1.6, if index { 4 } else { 0 })
  let (ox, oy) = (lead + rim, lead + rim)
  nn-fits(ox + m * u + rim, "the tray", help: "make `u`, the side of a square, smaller", box(width: (ox + m * u + rim) * 1mm, height: (oy + n * u + rim) * 1mm, {
    // the rim, and the floor of the tray
    nn-at(lead, lead, rect(width: (m * u + 2 * rim) * 1mm, height: (n * u + 2 * rim) * 1mm, radius: 2mm, fill: wall-dark, stroke: 1.1pt + ink))
    nn-at(ox, oy, rect(width: m * u * 1mm, height: n * u * 1mm, radius: 0.6mm, fill: white, stroke: 0.7pt + ink))
    for i in range(1, n) { nn-line((ox, oy + i * u), (ox + m * u, oy + i * u), (paint: concrete, thickness: 0.5pt, dash: (1.6pt, 1.6pt))) }
    for j in range(1, m) { nn-line((ox + j * u, oy), (ox + j * u, oy + n * u), (paint: concrete, thickness: 0.5pt, dash: (1.6pt, 1.6pt))) }
    for i in range(n) { for j in range(m) {
      let v = P.G.at(i).at(j)
      let (x, y) = (ox + j * u, oy + i * u)
      let (cx, cy) = (x + u / 2, y + u / 2)
      if v == "#" { nn-at(x, y, rect(width: u * 1mm, height: u * 1mm, fill: concrete, stroke: 0.9pt + ink)); nn-hatch(x + 0.4, y + 0.4, u - 0.8, u - 0.8, white) }
      if v == "o" { nn-at(cx - u * 0.34, cy - u * 0.34, circle(radius: u * 0.34 * 1mm, fill: ink, stroke: (paint: concrete, thickness: 1.2pt))) }
      if v == "G" { nn-at(x + 0.5, y + 0.5, rect(width: (u - 1) * 1mm, height: (u - 1) * 1mm, fill: c.tint, stroke: 1.2pt + c.deep, radius: 0.6mm)) }
    } }
    // the ways: the first as a full line, the second with dashes. A little apart where they share a square
    let k = P.ways.len()
    for (w, way) in P.ways.enumerate() {
      let off = (if k == 1 { 0 } else { (w - (k - 1) / 2) * calc.min(1.9, u / (k + 2)) }) - if P.has-v { 1.4 } else { 0 }
      let pts = way.stops.map(s => (ox + (s.at(1) + 0.5) * u + off, oy + (s.at(0) + 0.5) * u + off))
      if pts.len() < 2 { continue }
      let pen = (paint: c.deep, thickness: 1.7pt, join: "round", cap: "round", dash: (solid: none, dashes: (4pt, 3pt), dots: (0.1pt, 3pt)).at(way.line))
      let (a, b) = (pts.at(-2), pts.at(-1))
      let (dx, dy) = (if b.at(0) > a.at(0) { 1 } else if b.at(0) < a.at(0) { -1 } else { 0 }, if b.at(1) > a.at(1) { 1 } else if b.at(1) < a.at(1) { -1 } else { 0 })
      let back = { let e = way.stops.last(); if P.G.at(e.at(0)).at(e.at(1)) == "G" { u / 2 - 1.6 } else { u * 0.2 } }       // at the goal it stops just inside the edge
      let stop = (ox + (way.stops.last().at(1) + 0.5) * u - dx * back + if dx == 0 { off } else { 0 }, oy + (way.stops.last().at(0) + 0.5) * u - dy * back + if dy == 0 { off } else { 0 })
      let line-to = pts.slice(0, -1) + ((stop.at(0) - dx * 2, stop.at(1) - dy * 2),)
      place(top + left, curve(stroke: pen, curve.move((line-to.first().at(0) * 1mm, line-to.first().at(1) * 1mm)), ..line-to.slice(1).map(q => curve.line((q.at(0) * 1mm, q.at(1) * 1mm)))))
      nn-head(stop.at(0), stop.at(1), dx, dy, paint: c.deep, long: 2.8)
      for q in pts.slice(1, -1) { nn-at(q.at(0) - 0.75, q.at(1) - 0.75, circle(radius: 0.75mm, fill: white, stroke: 0.9pt + c.deep)) }
    }
    for i in range(n) { for j in range(m) {
      let v = P.G.at(i).at(j)
      let (x, y) = (ox + j * u, oy + i * u)
      let (cx, cy) = (x + u / 2, y + u / 2)
      let (val, arr) = (P.values.at(i).at(j), P.arrows.at(i).at(j))
      let (ask-v, ask-a) = ((P.open)("v", i, j), (P.open)("a", i, j))
      // the marble at the start, the word at the goal: in the middle when the square is empty, in a corner when it holds a number
      let tuck = P.ways.len() > 0                 // where ways run through the middle, the numbers stand in the lower right corner
      let corner = not tuck and (val != none or ask-v or arr != none or ask-a)
      if v == "S" { let (mx, my, r) = if corner { (x + 1.9, y + 1.9, 1.3) } else { if tuck and P.has-v { (cx - 1.4, cy - 1.4, if ask-v { calc.max(0.9, calc.min(u * 0.18, u / 2 - 4.55)) } else { u * 0.18 }) } else { (cx, cy, u * 0.24) } }; nn-at(mx - r, my - r, circle(radius: r * 1mm, fill: white, stroke: 1.1pt + ink)); nn-at(mx - r * 0.5, my - r * 0.6, circle(radius: r * 0.22 * 1mm, fill: ink)) }
      if v == "G" { if corner { nn-at(x + 1, y + 1, box(width: 8mm, height: 3mm, align(left + horizon, nn-word(size: 7pt, weight: 700, fill: c.deep, "goal")))) } else {
        if tuck and (val != none or ask-v) { nn-at(x + u - 12.7, y + u - if ask-v { 8.2 } else { 6.3 }, box(width: 12mm, height: 2.6mm, align(right + horizon, nn-word(size: 7pt, weight: 700, fill: c.deep, "goal")))) }
        else { nn-mid(cx, if tuck { cy + 0.5 } else { cy }, u, 3, nn-word(size: 7.4pt, weight: 700, fill: c.deep, "goal")) }
      } }
      let both = (val != none or ask-v) and (arr != none or ask-a)
      let vy = if corner and v in ("S", "G") { cy + 1.5 } else { cy } + if both { 1.6 } else { 0 }
      if tuck and ask-v { nn-write(x + u - 4.1, y + u - 3.2, 7, 5.2) }
      else if tuck and val != none { nn-at(x + u - 8.7, y + u - 3.4, box(width: 8mm, height: 3mm, align(right + horizon, nn-mono(val, size: 7.6pt, weight: 600)))) }
      else if ask-v { nn-write(cx, if both { y + u - 3.3 } else if v in ("S", "G") { y + u - 3.7 } else { cy }, u - 1.8, if both { 5.2 } else { 6.2 }) }
      else if val != none { nn-mid(cx, if both { y + u - 2.6 } else { vy }, u, 4, nn-mono(val, size: 8.4pt, weight: 600)) }
      let ay = if both { y + 3 } else { cy }
      if ask-a { nn-at(cx - 2.2 + if v == "S" { 1.2 } else { 0 }, ay - 2.2, circle(radius: 2.2mm, fill: white, stroke: (paint: ink, thickness: 0.7pt, dash: (1.6pt, 1.6pt)))) }
      else if arr != none { let (b, a) = nn-ways.at(arr); let l = if both { 2 } else { 2.6 }; let ax = cx + if v == "S" { 1.2 } else { 0 }; nn-arrow((ax - a * l, ay - b * l), (ax + a * l, ay + b * l), thick: 1.3pt, long: 2.2) }
    } }
    if index {
      for j in range(m) { nn-mid(ox + (j + 0.5) * u, 1.6, u, 3, nn-word(size: 7pt, weight: 600, fill: soft-ink, str(j + 1))) }
      for i in range(n) { nn-mid(1.6, oy + (i + 0.5) * u, 3.4, 3, nn-word(size: 7pt, weight: 600, fill: soft-ink, str(i + 1))) }
    }
    for (l, s) in get("mark", (:)).pairs() { let q = s.match(regex("^r(\d+)c(\d+)$")); assert(q != none, message: "a letter in a tray stands at a square such as \"r2c3\""); nn-letter(ox + int(q.captures.at(1)) * u - 2.4, oy + (int(q.captures.at(0)) - 1) * u + 2.4, l, c) }
  }))
}

// ---------- one door for all three, and the size of a picture ----------
#let nn-item(it) = {
  let d = it
  let p = d.remove("p", default: none)
  assert(p in ("layers", "window", "tray"), message: "there is no drawing " + repr(p) + ": layers, window or tray")
  (layers: layers-of, window: window-of, tray: tray-of).at(p)(d)
}
// pictures side by side, each as wide as it is: #nn-side(layers-of(..), tray-of(..), gap: 7)
#let nn-side(gap: 7, align: horizon, ..x) = context {
  let w = x.pos().map(b => measure(b).width)
  nn-fits((w.sum() + gap * 1mm * (w.len() - 1)) / 1mm, "the row of " + str(w.len()) + " pictures", help: "put one of them below the others, or make `gap` smaller", grid(columns: w, column-gutter: gap * 1mm, align: align, ..x.pos()))
}
#let nn-size(it) = context { let m = measure(nn-item(it)); [#calc.round(m.width / 1mm, digits: 1) mm wide, #calc.round(m.height / 1mm, digits: 1) mm high] }
