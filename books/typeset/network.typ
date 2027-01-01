// Networks drawn from data: a map of devices and lines, a ladder of messages, labels inside labels, bits with a prefix, a
// nest of letterboxes, a certificate, a lock with two keys, and a line of distances. Made for Blk 2.
//
//   #import "../network.typ": *
//   #net(D.four_ways)   #ladder(D.tick)   #wrap(D.labels)   #bits(D.box45)   #nest(D.parts)   ...
//
// Every picture is one dictionary, written in the page or read from the JSON of a data script, and site/network.js draws
// net, ladder, wrap, bits and nest from the same dictionaries. All places and sizes are numbers in millimetres; u: 0.85mm
// makes the whole picture smaller. A picture that is wider than its place stops the build and says by how much. Every one
// can be read without its colours. For planning a page net-size(d), ladder-size(d), wrap-size(d), bits-size(d) and
// nest-size(d) give (width, height) in mm. An item for the site has its kind beside its data, (p: "ladder", who: ...):
// net-item(it) draws it here too, so that a page and its marking can take one picture from one place.
//
// 1. A MAP          #net((nodes: (A: (at: (8, 8), kind: "phone", name: "phone"), S: (at: (40, 8), kind: "switch")),
//                         links: ((a: "A", b: "S", kind: "radio"),), zones: ((around: ("A", "S"), name: "at home"),)))
//   Height: from the top of the highest thing to the foot of the lowest words. A name takes 3.8 mm, a second line 3.4.
//   nodes   by name, each with  at: its middle in mm, from any corner: the picture finds its own edges
//     kind  dot (a letter in a circle), blank (a dashed box), or one of the shapes of art/network.json: phone tablet laptop
//           screen printer camera watch ear speaker sensor server servers · nic switch router firewall ap modem gateway
//           tower cloud · block shop helper box table · note card envelope pouch lock open-lock round-key square-key
//     name  words under it; sub: a second line, an address is set in typewriter letters; side: "above", "left", "right"
//     in    a word inside (written "in": "45" in a page, because in is a word of Typst): the number of a block, the letter of a helper, a letterbox 45, the letter of a dot
//     mark  a letter in a circle at its corner, for a question about it
//     ask   a place to write: "name" under it, "sub" on the second line, "in" inside it; or several, as a list
//     off   true: a cross lies over it. It is out of order.       on: true: a thick line runs round it
//     size  0.8 makes this one smaller
//   links   each from a to b: the names of two nodes
//     kind  "wire" (as it stands), "radio" (dashed), "tunnel" (a pipe)
//     say   a few letters or a price on the line, at t: 0.5 of its length; ask: true puts a box to write in there instead
//     mark  a letter in a circle on the line            on: true: the way that is taken, a thick line
//     cut   true: the line is broken, with a cross; or the place of the cross, 0 to 1       arrow: "to" (from a to b), "from" or "both"
//     hide  true: not drawn, so that the learner draws it
//     bend  4: the line bows out by 4 mm                 via: ((x, y), ...) corners on its way
//   zones   frames round some nodes: around: names, name: words in its corner, kind: "own" (a pale field, as it stands) or
//           "other" (no field, a dashed edge), side: "bottom" for the words, pad: 2.5 (room inside), box: (x, y, w, h) by hand
//   The build stops when things lie on each other, or when a line runs through words or through a third node, and says where
//   (loose: true lets it pass).
//   Places:  ring-places(names, 20) and row-places(names, 18) give the `at` of every node, full-mesh(names) and
//            star("S", names) the links
//
// 2. A LADDER       #ladder((who: ("you", "17-45"), steps: ((from: 0, to: 1, say: "card 1"), (from: 1, to: 0, say: "tick 1", kind: "tick"))))
//   Height: 8 mm for the names (15.5 with shapes over them), then `row` mm for each row (5.8 or more), and 5.3 mm.
//   who     the names over the lines, two to four; or (name: "table", kind: "table") with its shape over it, or (ask: true)
//   row     6.4 mm between rows; gap: 56 mm between two lines; rows: how many rows (as many as it needs, as it stands)
//   steps   from the top, each one row below the one before unless at: says the row (0 is the first)
//     a message   from, to: numbers of lines, or to: "all" for a call that everybody hears
//       kind      "card" (as it stands), "tick" (dashed), "sealed" (two lines)
//       say       its words, along the arrow; ask: true a box to write them in; t: 0.5 where they stand
//       takes     rows until it arrives, 0.6 as it stands. A late one takes 3 and crosses the others
//       lost      true, or the part of its way that it gets (0.72 as it stands): it ends in a cross
//       mark      a letter in a circle at its start, for a question        hide: true leaves the arrow for the learner to draw
//     (wait: 0, at: 2, to: 5, say: "2 s")     a bracket beside line 0, from row 2 to row 5
//     (note: 1, at: 4, say: "has 1, 2, 4")    words beside line 1; ask: true a box to write in, wide: 16
//     (band: 0, to: 3, say: "the greeting")   a pale field behind the steps of the rows 0 to 3, with its name at the left
//   clock   ((0, "0 s"), (4, "2 s")) a time at the left of a row, with a hair line
//   The build stops when an arrow runs through words, a box, a letter or a note, and says which (loose: true lets it pass).
//   Long words want a taller row: 21 letters over arrows that go to and fro need row 8
//
// 3. LABELS         #wrap((layers: ((name: "pouch", say: "K7 to M2"), (name: "envelope", say: "12-08 to 17-45"), (name: "note", say: "Look under the bench."))))
//   The layers stand from the outside in, and the last one is the message itself.
//   style, here or in the data:
//   style "nest"    one inside the other. Height: 7.5 mm for each layer but the last (8.9 with a place to write), which takes 8.4
//   style "bar"     side by side, as they go over the line: labels first, then the message. Height 9 mm, and 4.4 for bytes
//   style "steps"   one bar for each layer, from the message alone to the whole. Height: 10.6 mm for each
//   name, say   what it is called, and what stands on it        bytes: its size; tail: bytes behind the message (a frame has 4)
//   ask     "name", "say" or "bytes", or several: a place to write
//   scale   true: a bar whose parts are as long as their bytes. As it stands a bar has a tear in it: it is not to scale
//   w       the width of a nest (84 as it stands); wide: the width of a bar (150), and in a layer the width of its part
//   The build stops when the words of a layer do not fit, and says how much they need
//
// 4. BITS           #bits((n: 6, prefix: 2, weights: true, rows: ((value: 45, name: "box 45"),)))
//   n       6, 8 or 32 cells. Cells of 8 mm, and of 5 mm for 32, which fill 168 mm
//   Height: 7 mm for each row (6.2 for 32), 3 for weights, 5.6 for names; for 32 cells 4 for the words over a row, and 5.6 for the numbers under it (7 with a box)
//   prefix  so many cells from the left are shaded with lines, and a thick line stands behind them. 0: none
//   rows    each: value: 45 or "192.0.2.77", or bits: "101101"; name: words before it; ask: "all", "prefix", "rest" or places
//           from 0: empty cells; number: true prints the value behind it, ask-number: true a box for it (for 32 cells the
//           four numbers stand under it, and ask-number: (3,) empties the last); pen: true sets its bits in handwriting
//   names   two words or so for the two sides, under a line: ("the part", "the box in it"); "" a line to write on
//   weights true: 32 16 8 4 2 1 over the cells
//
// 5. LETTERBOXES    #nest((n: 64, high: 8, parts: ((0, 16), (16, 16)), mark: (45,)))
//   numbered from `first` (0), from top to bottom and then from left to right, `high` boxes on top of each other
//   parts   (first box, how many): a thick edge round each part; numbers: "all" (as it stands), "ends", "none" or a list
//   mark    boxes that are filled; ask: boxes without their number, to write it in
//   Height: high x 6.2 mm + 1. small: true is for the margin: boxes of 3.4 x 2.6 mm without numbers
//
// 6. KEYS           #certificate((name: "shop.example", key: "the round key", from: "1 March 2027", to: "16 June 2027", issuer: "the organizer"), ask: ("to",))
//                   66 x 41 mm. labels: (key: "its open key") says a label in other words. stamp: true (as it stands), false (none), or words under it, 14 letters.
//                   Beside the stamp the two dates and the issuer have 23 mm, about 17 letters, and without it all three have 39
//                   #locks(("round-key", "square-key"), words: ("shuts it, and anybody may have it", "opens it, and only one has it"))
//                   a message, the key that shuts, the locked message, the key that opens, the message: 120 x 22 mm, and the words have room for 26 mm by three lines
//                   #net-icon("lock")  one shape by itself, for a line of text or a table: any kind of a map
//
// 7. DISTANCES      #distances((from: 0, to: 7, places: ((3, "across the table"), (40, "up the block")), times: ("5 ns", "", ...)))
//   a line in steps of ten, from 10^from metres to 10^to. places: (metres, words) over it, in two heights so that they do not
//   meet; times: words under each step, none for a box to write in. Height 22 mm, and 5 more with times
#import "theme.typ": *

#let NETS = json("art/network.json")
#let nk-at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let nk-mid(x, y, w, h, body) = place(top + left, dx: x - w / 2, dy: y - h / 2, box(width: w, height: h, align(center + horizon, body)))
#let nk-line(p, q, stroke) = place(top + left, line(start: p, end: q, stroke: stroke))
#let nk-list(v) = if v == none or v == false { () } else if type(v) == array { v } else { (v,) }
#let nk-fits(w, what, body) = layout(size => {
  assert(w <= size.width + 0.3mm, message: what + " is " + repr(calc.round(w / 1mm, digits: 1)) + " mm wide, and its place " + repr(calc.round(size.width / 1mm, digits: 1)) + " mm: give it more room, or a smaller u")
  body
})
// the words of the kit: a name, a note, an address
#let nk-name(body, size: 8.4pt, fill: ink) = cond(body, weight: 700, size: size, track: 0em, fill: fill)
#let nk-note(body, size: 7.8pt) = cond(body, weight: 500, size: size, track: 0em)
#let nk-is-address(s) = type(s) == str and s.match(regex("^[0-9A-Fa-f.:/-]+$")) != none and s.match(regex("[0-9]")) != none
#let nk-second(s, size: 7.8pt) = if nk-is-address(s) { mono(size: size * 0.92, s) } else { nk-note(size: size, s) }
// how wide some words are, about, in mm. site/network.js cannot measure, so both use this
#let nk-wide(s, size) = { let t = if type(s) == str { s } else { "M" * 10 }; t.clusters().len() * size / 1pt * 0.3528 * if nk-is-address(s) { 0.57 } else { 0.47 } }
#let nk-field(w, h, u: 1mm) = box(width: w * u, height: h * u, radius: 0.6 * u, fill: white, stroke: 0.9pt + ink)
#let nk-rule(w, h: 4.6mm) = box(width: w, height: h, stroke: (bottom: 0.7pt + ink))
#let nk-letter(l, r: 2.1mm, size: 7.8pt, fill: white) = box(width: 2 * r, height: 2 * r, radius: 50%, fill: fill, stroke: 0.9pt + ink, align(center + horizon, text(font: "Fira Sans", weight: 700, size: size, fill: if fill == white { ink } else { white }, top-edge: "cap-height", bottom-edge: "baseline", l)))
// an arrowhead: its tip, and the direction it points in
#let nk-head(x, y, dx, dy, paint: ink, long: 2.2mm) = {
  let (bx, by) = (x - dx * long, y - dy * long)
  place(top + left, polygon(fill: paint, stroke: none, (x, y), (bx - dy * long * 0.46, by + dx * long * 0.46), (bx + dy * long * 0.46, by - dx * long * 0.46)))
}
#let nk-cross(x, y, r: 1.5mm, thick: 1.5pt, paint: ink) = { for s in (-1, 1) { nk-line((x - r, y - s * r), (x + r, y + s * r), (paint: paint, thickness: thick, cap: "round")) } }

// ---------- one shape ----------
#let nk-shape(kind, x, y, c, u: 1mm) = {
  assert(kind in NETS, message: "there is no shape called " + repr(kind))
  let fill(k) = if k == "" { none } else { (w: white, t: c.tint, d: c.deep, i: ink).at(k) }
  let pen(k) = if k == "" { none } else { (paint: ink, thickness: (t: 0.55pt, m: 0.9pt, b: 1.6pt).at(k) * calc.max(u / 1mm, 0.7), cap: "round", join: "round") }
  let p(a, b) = (x + a * u, y + b * u)
  for s in NETS.at(kind).d {
    let k = s.at(0)
    if k == "rect" { nk-at(..p(s.at(1), s.at(2)), rect(width: s.at(3) * u, height: s.at(4) * u, radius: s.at(5) * u, fill: fill(s.at(6)), stroke: pen(s.at(7)))) }
    else if k == "circle" { nk-at(..p(s.at(1) - s.at(3), s.at(2) - s.at(3)), circle(radius: s.at(3) * u, fill: fill(s.at(4)), stroke: pen(s.at(5)))) }
    else if k == "line" { nk-line(p(s.at(1), s.at(2)), p(s.at(3), s.at(4)), pen(s.at(5))) }
    else {
      let (d, i, out) = (s.at(1), 0, ())
      while i < d.len() {
        let q(j) = p(d.at(i + j), d.at(i + j + 1))
        if d.at(i) == "M" { out.push(curve.move(q(1))); i += 3 } else if d.at(i) == "L" { out.push(curve.line(q(1))); i += 3 } else if d.at(i) == "C" { out.push(curve.cubic(q(1), q(3), q(5))); i += 7 } else { out.push(curve.close(mode: "straight")); i += 1 }
      }
      place(top + left, curve(fill: fill(s.at(2)), stroke: pen(s.at(3)), ..out))
    }
  }
}
// one shape in a box of its own size
#let net-icon(kind, u: 1mm, in_: none, baseline: 30%) = context {
  let c = blocks.at(blk.get())
  let s = NETS.at(kind)
  let (w, h) = ((s.w + 0.4) * u, (s.h + 0.4) * u)
  box(width: w, height: h, baseline: baseline, {
    nk-shape(kind, w / 2, h / 2, c, u: u)
    if in_ != none { let t = s.at("in"); nk-mid(w / 2 + t.at(0) * u, h / 2 + t.at(1) * u, s.w * u, 5 * u, text(font: "Fira Sans", weight: 700, size: t.at(2) * 1pt * (u / 1mm), fill: if t.at(3) == "w" { white } else { ink }, top-edge: "cap-height", bottom-edge: "baseline", in_)) }
  })
}

// ---------- 1. a map of a network ----------
#let nk-half(n) = { let k = n.at("size", default: 1); let kind = n.at("kind", default: "dot"); if kind == "dot" { (3.5 * k, 3.5 * k) } else if kind == "blank" { (5.8 * k, 3.9 * k) } else { (NETS.at(kind).w / 2 * k, NETS.at(kind).h / 2 * k) } }
#let nk-round(n) = n.at("kind", default: "dot") in ("dot", "router")
#let nk-asks(n, what) = nk-list(n.at("ask", default: none)).contains(what)
// the words beside a node, as (left, top, right, bottom) round its middle, or none
#let nk-words(n) = {
  let (a, b) = nk-half(n)
  let name = nk-asks(n, "name") or n.at("name", default: "") != ""
  let sub = nk-asks(n, "sub") or n.at("sub", default: "") != ""
  let wide = calc.max(if nk-asks(n, "name") { 17 } else if name { nk-wide(n.name, 8.4pt) } else { 0 }, if nk-asks(n, "sub") { 17 } else if sub { nk-wide(n.sub, 7.8pt) } else { 0 })
  let high = (if nk-asks(n, "name") { 5.4 } else if name { 3.8 } else { 0 }) + (if nk-asks(n, "sub") { 5.4 } else if sub { 3.4 } else { 0 })
  let side = n.at("side", default: "below")
  if high == 0 { none } else if side == "below" { (-wide / 2, b + 0.7, wide / 2, b + 0.7 + high) } else if side == "above" { (-wide / 2, -b - 0.7 - high, wide / 2, -b - 0.7) } else if side == "left" { (-a - 1 - wide, -high / 2, -a - 1, high / 2) } else { (a + 1, -high / 2, a + 1 + wide, high / 2) }
}
// the room that a node takes with its words, its mark and the line round it, in the same way
#let nk-room(n) = {
  let (a, b) = nk-half(n)
  let more = if n.at("on", default: false) { 1.4 } else { 0 }
  let r = (-a - more, -b - more, a + more, b + more)
  let w = nk-words(n)
  if w != none { r = (calc.min(r.at(0), w.at(0)), calc.min(r.at(1), w.at(1)), calc.max(r.at(2), w.at(2)), calc.max(r.at(3), w.at(3))) }
  if "mark" in n { r = (r.at(0), calc.min(r.at(1), -b - 2.5), calc.max(r.at(2), a + 2.9), r.at(3)) }
  r
}
#let nk-set(r, n) = (r.at(0) + n.at.at(0), r.at(1) + n.at.at(1), r.at(2) + n.at.at(0), r.at(3) + n.at.at(1))
#let nk-zone(d, z) = {
  if "box" in z { return z.box }
  let pad = z.at("pad", default: 2.5)
  let r = z.around.map(k => { assert(k in d.nodes, message: "a zone holds " + repr(k) + ", which is no node"); nk-set(nk-room(d.nodes.at(k)), d.nodes.at(k)) })
  let words = if z.at("name", default: "") == "" { 0 } else { 3.6 }
  let low = z.at("side", default: "top") == "bottom"
  let (x0, y0) = (calc.min(..r.map(q => q.at(0))) - pad, calc.min(..r.map(q => q.at(1))) - pad - if low { 0 } else { words })
  let (x1, y1) = (calc.max(..r.map(q => q.at(2))) + pad, calc.max(..r.map(q => q.at(3))) + pad + if low { words } else { 0 })
  let want = nk-wide(z.at("name", default: ""), 7.6pt) + 4
  if x1 - x0 < want { let m = (want - x1 + x0) / 2; (x0, x1) = (x0 - m, x1 + m) }
  (x0, y0, x1 - x0, y1 - y0)
}
// where a line from node n towards the point q leaves the node
#let nk-border(n, q, gap: 0.5) = {
  let (x, y) = (n.at.at(0), n.at.at(1))
  let (dx, dy) = (q.at(0) - x, q.at(1) - y)
  let l = calc.sqrt(dx * dx + dy * dy)
  if l == 0 { return (x, y) }
  let (ux, uy) = (dx / l, dy / l)
  let (a, b) = nk-half(n)
  let out = if nk-round(n) { a } else { calc.min(if ux == 0 { 1000 } else { a / calc.abs(ux) }, if uy == 0 { 1000 } else { b / calc.abs(uy) }) }
  (x + ux * (out + gap), y + uy * (out + gap))
}
// a point at the part t of a way of straight pieces, and the direction there
#let nk-along(pts, t) = {
  let legs = range(pts.len() - 1).map(i => { let (a, b) = (pts.at(i), pts.at(i + 1)); calc.sqrt(calc.pow(b.at(0) - a.at(0), 2) + calc.pow(b.at(1) - a.at(1), 2)) })
  let left = legs.sum() * t
  for (i, l) in legs.enumerate() {
    if left <= l or i == legs.len() - 1 { let (a, b) = (pts.at(i), pts.at(i + 1)); let k = if l == 0 { 0 } else { left / l }; return (a.at(0) + (b.at(0) - a.at(0)) * k, a.at(1) + (b.at(1) - a.at(1)) * k, (b.at(0) - a.at(0)) / calc.max(l, 0.001), (b.at(1) - a.at(1)) / calc.max(l, 0.001)) }
    left -= l
  }
}
#let nk-way(d, l) = {
  let (a, b) = (d.nodes.at(l.a), d.nodes.at(l.b))
  let via = l.at("via", default: ())
  let bow = l.at("bend", default: 0)
  if bow != 0 {
    // a bow is drawn as short straight pieces, so that words, cuts and heads find their place on it
    let (x0, y0, x1, y1) = (a.at.at(0), a.at.at(1), b.at.at(0), b.at.at(1))
    let far = calc.sqrt(calc.pow(x1 - x0, 2) + calc.pow(y1 - y0, 2))
    let (cx, cy) = ((x0 + x1) / 2 + (y1 - y0) / far * 2 * bow, (y0 + y1) / 2 - (x1 - x0) / far * 2 * bow)
    let p = nk-border(a, (cx, cy))
    let q = nk-border(b, (cx, cy))
    return range(17).map(i => { let t = i / 16; (calc.pow(1 - t, 2) * p.at(0) + 2 * t * (1 - t) * cx + t * t * q.at(0), calc.pow(1 - t, 2) * p.at(1) + 2 * t * (1 - t) * cy + t * t * q.at(1)) })
  }
  let first = if via.len() > 0 { via.first() } else { b.at }
  let last = if via.len() > 0 { via.last() } else { a.at }
  (nk-border(a, first),) + via + (nk-border(b, last),)
}
// what stands on a line, as a rectangle: its words, its box to write in or its letter
#let nk-tag(d, l, way) = {
  let (x, y, ..) = nk-along(way, l.at("t", default: 0.5))
  let (w, h) = if "mark" in l { (4.6, 4.6) } else if l.at("ask", default: false) == true { (8, 5) } else if l.at("say", default: "") != "" { (nk-wide(str(l.say), 8.2pt) + 1.4, 3.6) } else { return none }
  (x - w / 2, y - h / 2, x + w / 2, y + h / 2)
}
#let nk-edges(d) = {
  let r = d.nodes.values().map(n => nk-set(nk-room(n), n)) + d.at("zones", default: ()).map(z => { let (x, y, w, h) = nk-zone(d, z); (x, y, x + w, y + h) })
  for l in d.at("links", default: ()) {
    let way = nk-way(d, l)
    let tag = nk-tag(d, l, way)
    if tag != none { r.push(tag) }
    for (x, y) in way { r.push((x - 0.5, y - 0.5, x + 0.5, y + 0.5)) }
  }
  (calc.min(..r.map(q => q.at(0))) - 0.4, calc.min(..r.map(q => q.at(1))) - 0.4, calc.max(..r.map(q => q.at(2))) + 0.4, calc.max(..r.map(q => q.at(3))) + 0.4)
}
#let net-size(d) = { let (x0, y0, x1, y1) = nk-edges(d); (calc.round(x1 - x0, digits: 1), calc.round(y1 - y0, digits: 1)) }
// what a reader would stumble over: things that lie on each other, and lines that run through words or through a third node
#let net-flaws(d) = {
  let bad = ()
  let meet(p, q, by: 0.3) = p.at(0) + by < q.at(2) and q.at(0) + by < p.at(2) and p.at(1) + by < q.at(3) and q.at(1) + by < p.at(3)
  let holds(r, x, y) = r.at(0) + 0.3 < x and x < r.at(2) - 0.3 and r.at(1) + 0.3 < y and y < r.at(3) - 0.3
  let names = d.nodes.keys()
  let rooms = d.nodes.values().map(n => nk-set(nk-room(n), n))
  for (i, a) in rooms.enumerate() { for (j, b) in rooms.enumerate() { if i < j and meet(a, b) { bad.push(names.at(i) + " and " + names.at(j) + " lie on each other") } } }
  let links = d.at("links", default: ()).filter(l => not l.at("hide", default: false))
  let ways = links.map(l => { let way = nk-way(d, l); let far = range(way.len() - 1).map(i => calc.sqrt(calc.pow(way.at(i + 1).at(0) - way.at(i).at(0), 2) + calc.pow(way.at(i + 1).at(1) - way.at(i).at(1), 2))).sum(); let n = calc.max(2, calc.ceil(far / 0.8)); range(n + 1).map(i => nk-along(way, i / n).slice(0, 2)) })
  let tags = links.map(l => nk-tag(d, l, nk-way(d, l)))
  for (i, l) in links.enumerate() {
    let line = "the line from " + l.a + " to " + l.b
    for name in names {
      let n = d.nodes.at(name)
      let words = nk-words(n)
      let (a, b) = nk-half(n)
      if name not in (l.a, l.b) and ways.at(i).any(((x, y)) => holds(nk-set((-a, -b, a, b), n), x, y)) { bad.push(line + " runs through " + name) }
      if words != none and ways.at(i).any(((x, y)) => holds(nk-set(words, n), x, y)) { bad.push(line + " runs through the words of " + name + ": give them another side") }
      if tags.at(i) != none and meet(tags.at(i), nk-set(nk-room(n), n)) { bad.push("what stands on " + line + " lies on " + name + ": give it another t, or more room") }
    }
    for (j, m) in links.enumerate() {
      if i != j and tags.at(i) != none and ways.at(j).any(((x, y)) => holds(tags.at(i), x, y)) { bad.push("the line from " + m.a + " to " + m.b + " runs through what stands on " + line) }
      if i < j and tags.at(i) != none and tags.at(j) != none and meet(tags.at(i), tags.at(j)) { bad.push("what stands on two lines meets, at " + line) }
    }
  }
  bad
}
#let net(d, u: 1mm) = context {
  let c = blocks.at(blk.get())
  for l in d.at("links", default: ()) { for e in (l.a, l.b) { assert(e in d.nodes, message: "a line ends at " + repr(e) + ", which is no node") } }
  let bad = net-flaws(d)
  assert(bad.len() == 0 or d.at("loose", default: false), message: "in this map " + bad.slice(0, calc.min(3, bad.len())).join("; "))
  let (x0, y0, x1, y1) = nk-edges(d)
  let p(q) = ((q.at(0) - x0) * u, (q.at(1) - y0) * u)
  let k = u / 1mm
  nk-fits((x1 - x0) * u, "the network of " + d.nodes.keys().join(", "), box(width: (x1 - x0) * u, height: (y1 - y0) * u, {
    for z in d.at("zones", default: ()) {
      let (x, y, w, h) = nk-zone(d, z)
      let other = z.at("kind", default: "own") == "other"
      nk-at(..p((x, y)), rect(width: w * u, height: h * u, radius: 2.4 * u, fill: if other { none } else { pale }, stroke: if other { (paint: ink, thickness: 0.8pt, dash: (3pt, 2.4pt)) } else { 0.8pt + concrete }))
      if z.at("name", default: "") != "" {
        let low = z.at("side", default: "top") == "bottom"
        nk-at(..p((x + 2, if low { y + h - 4.6 } else { y + 1 })), box(height: 3.6 * u, align(left + horizon, cond(z.name, weight: 700, size: 7.6pt * calc.max(k, 0.85), fill: c.deep, track: 0.02em))))
      }
    }
    for l in d.at("links", default: ()).filter(l => not l.at("hide", default: false)) {
      let way = nk-way(d, l)
      let kind = l.at("kind", default: "wire")
      let on = l.at("on", default: false)
      let arrow = l.at("arrow", default: "")
      let t = l.at("t", default: 0.5)
      let (mx, my, dx, dy) = nk-along(way, t)
      let pen = (paint: if on { c.deep } else { ink }, thickness: if on { 2.8pt } else { 1.1pt }, cap: "round", join: "round") + if kind == "radio" { (dash: if on { (5pt, 4.4pt) } else { (2.6pt, 2.6pt) }, cap: "butt") } else { (:) }
      let draw(pts) = {
        let pts = pts
        // the shaft stops inside the head
        if arrow in ("to", "both") { let (ex, ey, ax, ay) = nk-along(pts, 1); pts.at(pts.len() - 1) = (ex - ax * 1.6, ey - ay * 1.6) }
        if arrow in ("from", "both") { let (ex, ey, ax, ay) = nk-along(pts, 0); pts.at(0) = (ex + ax * 1.6, ey + ay * 1.6) }
        let run(s) = place(top + left, curve(stroke: s, curve.move(p(pts.first())), ..pts.slice(1).map(q => curve.line(p(q)))))
        if kind == "tunnel" { run((paint: ink, thickness: 3.2mm * k, cap: "butt")); run((paint: if on { c.main } else { c.tint }, thickness: 3.2mm * k - 1.8pt, cap: "butt")); run((paint: ink, thickness: 0.9pt, dash: (3pt, 2pt))) } else { run(pen) }
      }
      draw(way)
      if arrow in ("to", "both") { let (x, y, ax, ay) = nk-along(way, 1); nk-head(..p((x, y)), ax, ay, paint: pen.paint, long: (if on { 3.2 } else { 2.3 }) * u) }
      if arrow in ("from", "both") { let (x, y, ax, ay) = nk-along(way, 0); nk-head(..p((x, y)), -ax, -ay, paint: pen.paint, long: (if on { 3.2 } else { 2.3 }) * u) }
      let (px, py) = p((mx, my))
      let cut = l.at("cut", default: false)
      if cut != false {
        let (qx, qy, ..) = nk-along(way, if cut == true { if nk-tag(d, l, way) == none { 0.5 } else if t < 0.5 { 0.7 } else { 0.28 } } else { cut })
        let (qx, qy) = p((qx, qy))
        nk-mid(qx, qy, 4.4 * u, 4.4 * u, circle(radius: 2.1 * u, fill: white, stroke: none)); nk-cross(qx, qy, r: 1.35 * u, thick: 1.6pt)
      }
      if l.at("ask", default: false) == true { nk-mid(px, py, 8 * u, 5 * u, nk-field(8, 5, u: u)) } else if l.at("say", default: "") != "" { nk-mid(px, py, 40mm, 6mm, box(fill: white, outset: (x: 0.7mm, y: 0.5mm), nk-name(size: 8.2pt * calc.max(k, 0.85), str(l.say)))) }
      if "mark" in l { nk-mid(px, py, 4.6 * u, 4.6 * u, nk-letter(l.mark)) }
    }
    for (name, n) in d.nodes {
      let (x, y) = p(n.at)
      let kind = n.at("kind", default: "dot")
      let s = n.at("size", default: 1)
      let (a, b) = nk-half(n)
      let word = n.at("in", default: none)
      if n.at("on", default: false) { if nk-round(n) { nk-at(x - (a + 1) * u, y - (b + 1) * u, circle(radius: (a + 1) * u, stroke: 2pt + c.deep)) } else { nk-at(x - (a + 1) * u, y - (b + 1) * u, rect(width: 2 * (a + 1) * u, height: 2 * (b + 1) * u, radius: 1.4 * u, stroke: 2pt + c.deep)) } }
      if kind == "dot" { nk-at(x - a * u, y - b * u, circle(radius: a * u, fill: if nk-asks(n, "in") { white } else { c.tint }, stroke: 1pt + ink)) } else if kind == "blank" { nk-at(x - a * u, y - b * u, rect(width: 2 * a * u, height: 2 * b * u, radius: 1 * u, fill: white, stroke: (paint: ink, thickness: 0.9pt, dash: (2.4pt, 1.9pt)))) } else { nk-shape(kind, x, y, c, u: u * s) }
      let spot = if kind in ("dot", "blank") { (0, 0, 9.4, "i") } else { NETS.at(kind).at("in", default: none) }
      if nk-asks(n, "in") and kind not in ("dot", "blank") { nk-mid(x + spot.at(0) * u * s, y + spot.at(1) * u * s, 7 * u, 4 * u, nk-field(6.4 * s, 3.5 * s, u: u)) } else if word != none {
        assert(spot != none, message: "a " + kind + " has no place for a word inside it")
        nk-mid(x + spot.at(0) * u * s, y + spot.at(1) * u * s, 2 * a * u, 5 * u, text(font: "Fira Sans", stretch: if str(word).len() > 2 { 75% } else { 100% }, weight: 700, size: spot.at(2) * 1pt * k * s, fill: if spot.at(3) == "w" { white } else { ink }, top-edge: "cap-height", bottom-edge: "baseline", str(word)))
      }
      if n.at("off", default: false) { nk-cross(x, y, r: calc.min(a, b) * 0.95 * u, thick: 4.4pt, paint: white); nk-cross(x, y, r: calc.min(a, b) * 0.95 * u, thick: 2.2pt) }
      if "mark" in n { nk-mid(x + (a + 0.6) * u, y - (b + 0.2) * u, 4.6 * u, 4.6 * u, nk-letter(n.mark, fill: ink)) }
      // the words
      let lines = ()
      if nk-asks(n, "name") { lines.push((5.4, nk-rule(16 * u, h: 4.8 * u))) } else if n.at("name", default: "") != "" { lines.push((3.8, nk-name(size: 8.4pt * calc.max(k, 0.85), n.name))) }
      if nk-asks(n, "sub") { lines.push((5.4, nk-rule(16 * u, h: 4.8 * u))) } else if n.at("sub", default: "") != "" { lines.push((3.4, nk-second(size: 7.8pt * calc.max(k, 0.85), n.sub))) }
      let high = lines.map(l => l.at(0)).sum(default: 0)
      let side = n.at("side", default: "below")
      let top = if side == "below" { b + 0.7 } else if side == "above" { -b - 0.7 - high } else { -high / 2 }
      for (h, body) in lines {
        let (lx, where) = if side == "left" { (x - (a + 1) * u - 60mm, right) } else if side == "right" { (x + (a + 1) * u, left) } else { (x - 30mm, center) }
        nk-at(lx, y + top * u, box(width: 60mm, height: h * u, align(where + horizon, body)))
        top += h
      }
    }
  }))
}
// places for the nodes of a ring (the first stands on top) and of a row, and the links of a mesh and of a star
#let ring-places(names, r, at: (0, 0), turn: 0, flat: 1) = { let out = (:); for (i, n) in names.enumerate() { let a = (i / names.len() * 360 + turn) * 1deg; out.insert(n, (at.at(0) + r * calc.sin(a), at.at(1) - r * flat * calc.cos(a))) }; out }
#let row-places(names, gap, at: (0, 0), down: false) = { let out = (:); for (i, n) in names.enumerate() { out.insert(n, if down { (at.at(0), at.at(1) + i * gap) } else { (at.at(0) + i * gap, at.at(1)) }) }; out }
#let full-mesh(names) = { let out = (); for (i, a) in names.enumerate() { for b in names.slice(i + 1) { out.push((a: a, b: b)) } }; out }
#let star(middle, names) = names.map(n => (a: n, b: middle))

// ---------- 2. a ladder of messages ----------
#let nk-ladder-plan(d) = {
  let row = d.at("row", default: 6.4)
  let gap = d.at("gap", default: 56)
  let who = d.who.map(w => if type(w) == str { (name: w) } else { w })
  let at = -1
  let steps = ()
  for s in d.steps { let s = s; if "at" in s { at = s.at } else if "band" in s { s.insert("at", s.band) } else { at += 1 }; if "at" not in s { s.insert("at", at) }; steps.push(s) }
  // the last row that something touches: an arrow's tip, the foot of a bracket, a note's lower edge, the foot of a band
  let ends = steps.map(s => if "from" in s { s.at + s.at("takes", default: 0.6) } else if "band" in s { s.to + 0.6 } else if "to" in s { s.to } else { s.at + 2.8 / row })
  let rows = d.at("rows", default: calc.max(0, ..ends) + 0.3)
  let last = who.len() - 1
  // room beside the outer lines: for the names over them, and for brackets and notes
  let need(s) = (if s.at("ask", default: false) == true { s.at("wide", default: 16) } else { nk-wide(s.at("say", default: ""), 7.8pt) }) + if "wait" in s { 5 } else { 3 }
  let side-of(s) = s.at("side", default: { let i = s.at("wait", default: s.at("note", default: 0)); if i == 0 { "left" } else { "right" } })
  let beside = steps.filter(s => "wait" in s or "note" in s)
  let head(w) = calc.max(20, nk-wide(w.at("name", default: ""), 8.4pt) + 5) / 2
  let bands = steps.filter(s => "band" in s).map(s => nk-wide(s.at("say", default: ""), 7.6pt) + 3)
  let clock = d.at("clock", default: ()).map(k => nk-wide(k.at(1), 7.4pt) + 2)
  let left = calc.max(head(who.first()), ..beside.filter(s => side-of(s) == "left" and s.at("wait", default: s.at("note", default: 0)) == 0).map(need)) + calc.max(0, ..bands, ..clock)
  let right = calc.max(head(who.last()), ..beside.filter(s => side-of(s) == "right" and s.at("wait", default: s.at("note", default: 0)) == last).map(need))
  let tall = if who.any(w => "kind" in w) { 15.5 } else { 8 }
  (who: who, steps: steps, row: row, gap: gap, rows: rows, left: left, right: right, tall: tall, side-of: side-of, w: left + gap * last + right + 0.4, h: tall + 2.9 + row * rows + 2.4, x: i => left + gap * i, y: r => tall + 4.6 + row * r)
}
#let ladder-size(d) = { let p = nk-ladder-plan(d); (calc.round(p.w, digits: 1), calc.round(p.h, digits: 1)) }
// every arrow of a ladder in mm: where it starts, its way and its direction, and where its words stand.
// low and high say how far the words lie above the arrow (for a box: round it)
#let nk-arrows(L) = {
  let out = ()
  let last = L.who.len() - 1
  for (i, s) in L.steps.enumerate() {
    if "from" not in s { continue }
    let kind = s.at("kind", default: "card")
    let (y0, y1) = ((L.y)(s.at), (L.y)(s.at + s.at("takes", default: 0.6)))
    let to = if s.to == "all" { (if s.from < last { (last,) } else { () }) + (if s.from > 0 { (0,) } else { () }) } else { (s.to,) }
    for (n, t) in to.enumerate() {
      let way = if t > s.from { 1 } else { -1 }
      let (xa, xb) = ((L.x)(s.from) + way * 0.5, (L.x)(t) - way * 0.5)
      let (dx, dy) = (xb - xa, y1 - y0)
      let far = calc.sqrt(dx * dx + dy * dy)
      let lost = s.at("lost", default: false)
      let part = if lost == false or lost == none { 1 } else if lost == true { 0.72 } else { lost }
      let asks = s.at("ask", default: false) == true
      let wide = if asks { s.at("wide", default: 17) } else { nk-wide(s.at("say", default: ""), 8.2pt) }
      // the words of a lost message stand before its cross
      let where = if "t" in s { s.t * part } else if part == 1 { 0.5 } else if asks { 0.5 * part } else { calc.max(0.2, calc.min(0.5, part - (wide / 2 + 1.6) / far)) }
      let words = if n > 0 or wide == 0 { none } else { (x: xa + dx * where, y: y0 + dy * where, wide: wide, asks: asks, low: if asks { -2.6 } else if kind == "sealed" { -4.8 } else { -4.2 }, high: if asks { 2.6 } else if kind == "sealed" { -2.1 } else { -1.5 }) }
      out.push((i: i, s: s, kind: kind, first: n == 0, to: t, way: way, xa: xa, y0: y0, dx: dx, dy: dy, far: far, ux: dx / far, uy: dy / far, part: part, words: words))
    }
  }
  out
}
// what a reader would stumble over in a ladder: words, boxes, letters and notes that an arrow runs through, and bands that meet
#let ladder-flaws(d) = {
  let L = nk-ladder-plan(d)
  let bad = ()
  let all = nk-arrows(L).filter(a => not a.s.at("hide", default: false))
  let called(a) = if a.s.at("say", default: "") != "" { repr(a.s.say) } else { "step " + str(a.i + 1) }
  // points on an arrow, and the ends of its cross
  let points(a) = { let n = calc.max(2, calc.ceil(a.far * a.part / 0.8)); range(n + 1).map(i => (a.xa + a.dx * a.part * i / n, a.y0 + a.dy * a.part * i / n)) + if a.part < 1 { let (x, y) = (a.xa + a.dx * a.part + a.ux * 1.3, a.y0 + a.dy * a.part + a.uy * 1.3); ((x - 1.2, y - 1.2), (x + 1.2, y - 1.2), (x, y), (x - 1.2, y + 1.2), (x + 1.2, y + 1.2)) } else { () } }
  for a in all {
    let (ex, ey) = if a.words != none and a.words.asks { (1, 0) } else { (a.ux * a.way, a.uy * a.way) }
    for b in all {
      if b.i == a.i { continue }
      let pts = points(b)
      if a.words != none and pts.any(((x, y)) => { let (rx, ry) = (x - a.words.x, y - a.words.y); let (along, across) = (rx * ex + ry * ey, ry * ex - rx * ey); calc.abs(along) < a.words.wide / 2 and a.words.low + 0.1 < across and across < a.words.high - 0.1 }) { bad.push("the arrow of " + called(b) + " runs through the words of " + called(a)) }
      if a.first and "mark" in a.s and pts.any(((x, y)) => calc.pow(x - a.xa - a.ux * 5, 2) + calc.pow(y - a.y0 - a.uy * 5, 2) < 3.6) { bad.push("the arrow of " + called(b) + " runs through the letter of " + called(a)) }
    }
  }
  for s in L.steps.filter(s => "note" in s or "wait" in s) {
    let way = if (L.side-of)(s) == "left" { -1 } else { 1 }
    let x = (L.x)(s.at("wait", default: s.at("note", default: 0))) + way * if "wait" in s { 3.4 } else { 1.6 }
    let far = x + way * if s.at("ask", default: false) == true { s.at("wide", default: 16) } else { nk-wide(s.at("say", default: ""), 7.8pt) }
    let y = if "wait" in s { ((L.y)(s.at) + (L.y)(s.to)) / 2 } else { (L.y)(s.at) }
    let half = if s.at("ask", default: false) == true { 2.5 } else { 1.4 }
    for b in all { if points(b).any(((px, py)) => calc.min(x, far) < px and px < calc.max(x, far) and calc.abs(py - y) < half) { bad.push("the arrow of " + called(b) + " runs through the note " + repr(s.at("say", default: "to write"))) } }
  }
  let bands = L.steps.filter(s => "band" in s)
  for (i, s) in bands.enumerate() { for t in bands.slice(i + 1) { if (L.y)(t.band) - 4.6 < (L.y)(s.to) + 0.6 * L.row + 1 and (L.y)(s.band) - 4.6 < (L.y)(t.to) + 0.6 * L.row + 1 { bad.push("two bands lie on each other: begin the second one " + str(calc.round(5.6 / L.row + 0.6, digits: 1)) + " rows after the last row of the first") } } }
  bad
}
#let ladder(d, u: 1mm) = context {
  let c = blocks.at(blk.get())
  let L = nk-ladder-plan(d)
  let bad = ladder-flaws(d)
  let called = "the ladder of " + L.who.map(w => w.at("name", default: "?")).join(", ")
  assert(bad.len() == 0 or d.at("loose", default: false), message: "in " + called + " " + bad.slice(0, calc.min(3, bad.len())).join("; "))
  let k = u / 1mm
  let P(x, y) = (x * u, y * u)
  let small = calc.max(k, 0.85)
  nk-fits(L.w * u, called, box(width: L.w * u, height: L.h * u, {
    for s in L.steps.filter(s => "band" in s) {
      let (y0, y1) = ((L.y)(s.band) - 4.6, (L.y)(s.to) + 0.6 * L.row + 1)
      nk-at(..P(0, y0), rect(width: L.w * u, height: (y1 - y0) * u, radius: 1.2 * u, fill: pale, stroke: none))
      nk-at(..P(1.4, y0), box(height: (y1 - y0) * u, align(left + horizon, nk-name(size: 7.6pt * small, fill: c.deep, s.at("say", default: "")))))
    }
    for (r, words) in d.at("clock", default: ()) {
      let y = (L.y)(r)
      nk-line(P(nk-wide(words, 7.4pt) + 2, y), P(L.w, y), (paint: rule-grey, thickness: 0.6pt, dash: (1pt, 1.6pt)))
      nk-at(..P(0, y - 2), box(height: 4 * u, align(left + horizon, nk-note(size: 7.4pt * small, words))))
    }
    for (i, w) in L.who.enumerate() {
      let x = (L.x)(i)
      let hw = calc.max(20, nk-wide(w.at("name", default: ""), 8.4pt) + 5)
      nk-line(P(x, L.tall), P(x, L.h), 1.3pt + ink)
      if "kind" in w { nk-at((x - 7) * u, 0mm, box(width: 14 * u, height: 9.2 * u, align(center + horizon, net-icon(w.kind, u: 0.86 * u, in_: w.at("in", default: none))))) }
      nk-at(..P(x - hw / 2, L.tall - 6), box(width: hw * u, height: 6 * u, radius: 1 * u, fill: if w.at("ask", default: false) == true { white } else { c.tint }, stroke: 0.9pt + ink, align(center + horizon, if w.at("ask", default: false) != true { nk-name(size: 8.4pt * small, w.name) })))
    }
    for a in nk-arrows(L) {
      let s = a.s
      if s.at("hide", default: false) { continue }
      let (ux, uy) = (a.ux, a.uy)
      let pen = (paint: if a.kind == "tick" { c.deep } else { ink }, thickness: 1.2pt, cap: "round") + if a.kind == "tick" { (dash: (3pt, 2pt), cap: "butt") } else { (:) }
      let (xe, ye) = (a.xa + a.dx * a.part, a.y0 + a.dy * a.part)
      let stop = if a.part < 1 { 0 } else { 1.6 }
      let shaft(off) = nk-line(P(a.xa - uy * off, a.y0 + ux * off), P(xe - ux * stop - uy * off, ye - uy * stop + ux * off), pen)
      if a.kind == "sealed" { shaft(-0.5); shaft(0.5) } else { shaft(0) }
      if a.part < 1 { nk-cross(..P(xe + ux * 1.3, ye + uy * 1.3), r: 1.4 * u, thick: 1.7pt) } else { nk-head(..P(xe, ye), ux, uy, paint: pen.paint, long: 2.4 * u) }
      // a call to everybody is heard at every line that it passes
      if s.to == "all" { for i in range(calc.min(s.from, a.to) + 1, calc.max(s.from, a.to)) { let f = ((L.x)(i) - a.xa) / a.dx; nk-head(..P((L.x)(i) - a.way * 0.5, a.y0 + a.dy * (f - a.way * 0.5 / a.dx)), ux, uy, paint: pen.paint, long: 2.4 * u) } }
      let w = a.words
      if w != none {
        if w.asks { nk-mid(..P(w.x, w.y), w.wide * u, 5.2 * u, nk-field(w.wide, 5.2, u: u)) } else {
          nk-at(w.x * u - 30mm, w.y * u - (if a.kind == "sealed" { 5.2mm } else { 4.6mm }) * small, rotate(calc.atan2(a.dx * a.way, a.dy * a.way), origin: center + bottom, box(width: 60mm, height: 4.6mm * small, align(center + top, box(height: 3.4mm * small, align(horizon, nk-name(size: 8.2pt * small, s.say)))))))
        }
      }
      if a.first and "mark" in s { nk-mid(..P(a.xa + ux * 5, a.y0 + uy * 5), 4.6 * u, 4.6 * u, nk-letter(s.mark)) }
    }
    for s in L.steps.filter(s => "wait" in s or "note" in s) {
      let i = s.at("wait", default: s.at("note", default: 0))
      let way = if (L.side-of)(s) == "left" { -1 } else { 1 }
      let x = (L.x)(i)
      let asks = s.at("ask", default: false) == true
      let words = if asks { nk-field(s.at("wide", default: 16), 5, u: u) } else { nk-note(size: 7.8pt * small, s.at("say", default: "")) }
      if "wait" in s {
        let (y0, y1) = ((L.y)(s.at), (L.y)(s.to))
        for (a, b) in ((P(x + way * 1, y0), P(x + way * 2.6, y0)), (P(x + way * 2.6, y0), P(x + way * 2.6, y1)), (P(x + way * 1, y1), P(x + way * 2.6, y1))) { nk-line(a, b, 1pt + ink) }
        let my = (y0 + y1) / 2
        nk-at(if way < 0 { (x - 3.4) * u - 60mm } else { (x + 3.4) * u }, my * u - 3mm, box(width: 60mm, height: 6mm, align((if way < 0 { right } else { left }) + horizon, words)))
      } else {
        nk-at(if way < 0 { (x - 1.6) * u - 60mm } else { (x + 1.6) * u }, (L.y)(s.at) * u - 3mm, box(width: 60mm, height: 6mm, align((if way < 0 { right } else { left }) + horizon, words)))
      }
    }
  }))
}

// ---------- 3. labels inside labels ----------
#let nk-put(l, what, wide, body) = if nk-asks(l, what) { nk-rule(wide, h: 4.4mm) } else { body }
#let nk-bytes(l) = { let n = l.at("bytes", default: none); if n == none { none } else if n == 1 { "1 byte" } else { str(n).replace(regex("(\d)(\d{3})$"), m => m.captures.at(0) + "," + m.captures.at(1)) + " bytes" } }
// the layers of a nest from the outside in: (left, top, width, height, height of the head of each)
#let nk-nest-of(d, w) = {
  let n = d.layers.len()
  let heads = d.layers.map(l => if nk-list(l.at("ask", default: none)).len() > 0 { 7.6 } else { 6.2 })
  let high = 8.4
  let out = ()
  for i in range(n).rev() { if i < n - 1 { high += heads.at(i) + 1.3 }; out.insert(0, (1.9 * i, heads.slice(0, i).sum(default: 0), w - 3.8 * i, high, if i == n - 1 { 8.4 } else { heads.at(i) })) }
  out
}
// the parts of a bar from the left, from the layer `from` on: labels, the message, and what stands behind it
#let nk-bar-of(d, from, w0) = {
  let all = d.layers
  let n = all.len()
  let scaled = d.at("scale", default: false) == true
  let total = all.map(l => l.at("bytes", default: 0) + l.at("tail", default: 0)).sum()
  let size(l) = if scaled { w0 * l.at("bytes", default: 0) / total } else { l.at("wide", default: calc.max(17, nk-wide(l.at("name", default: ""), 8.4pt) + 4, nk-wide(l.at("say", default: ""), 7.6pt) + 3)) }
  let tail(l) = if scaled { w0 * l.tail / total } else { 11 }
  let ends(l) = l.at("tail", default: 0) > 0
  let rest = w0 - all.slice(0, n - 1).map(size).sum(default: 0) - all.filter(ends).map(tail).sum(default: 0)
  let parts = all.enumerate().slice(from).map(((i, l)) => (l: l, i: i, n: l.at("bytes", default: 0), core: i == n - 1, tail: false, w: if i == n - 1 and not scaled { rest } else { size(l) })) + all.enumerate().slice(from).rev().filter(((i, l)) => ends(l)).map(((i, l)) => (l: l, i: i, n: l.tail, core: false, tail: true, w: tail(l)))
  let x = all.slice(0, from).map(size).sum(default: 0)
  for q in parts { ((..q, x: x),); x += q.w }
}
#let nk-below(d) = if d.layers.any(l => nk-asks(l, "bytes")) { 5.4 } else if d.layers.any(l => "bytes" in l) { 4.4 } else { 0 }
// width and height in mm, and what a reader would stumble over: words that do not fit into their place
#let wrap-size(d, style: auto) = {
  let style = if style == auto { d.at("style", default: "nest") } else { style }
  if style == "nest" { let w = d.at("w", default: 84); (w, calc.round(nk-nest-of(d, w).first().at(3), digits: 1)) } else { (d.at("wide", default: 150), calc.round(if style == "bar" { 9.6 + nk-below(d) } else { 10.6 * d.layers.len() - 1 + nk-below(d) }, digits: 1)) }
}
#let wrap-flaws(d, style: auto, w: auto) = {
  let style = if style == auto { d.at("style", default: "nest") } else { style }
  let bad = ()
  let n = d.layers.len()
  let called(l, i) = if l.at("name", default: "") != "" { repr(l.name) } else { "layer " + str(i + 1) }
  if style == "nest" {
    for (i, q) in nk-nest-of(d, if w == auto { d.at("w", default: 84) } else { w / 1mm }).enumerate() {
      let l = d.layers.at(i)
      let all = (if nk-asks(l, "name") { 20 } else { nk-wide(l.at("name", default: ""), 8.4pt) }, if nk-asks(l, "say") { 30 } else { nk-wide(l.at("say", default: ""), 8.2pt) * if i == n - 1 { 1.2 } else { 1 } }, if nk-asks(l, "bytes") { 15 } else if "bytes" in l { nk-wide(nk-bytes(l), 7.8pt) } else { 0 }).filter(v => v > 0)
      let want = all.sum(default: 0) + 2.4 * (all.len() - 1) - q.at(2) + 4
      if want > 0 { bad.push("the words of " + called(l, i) + " need " + str(calc.round(want, digits: 1)) + " mm more: make the picture wider") }
    }
  } else {
    for q in nk-bar-of(d, 0, if w == auto { d.at("wide", default: 150) } else { w / 1mm }) {
      if q.core and d.at("scale", default: false) != true and q.w < 18 { bad.push("the labels leave no room for the message: make the bar wider, or their words shorter") } else if not q.tail and calc.max(if nk-asks(q.l, "name") { 12 } else { nk-wide(q.l.at("name", default: ""), 8.4pt) }, if nk-asks(q.l, "say") { 12 } else { nk-wide(q.l.at("say", default: ""), 7.6pt) }) + 1 > q.w { bad.push("the words of " + called(q.l, q.i) + " do not fit into their part of the bar") }
    }
  }
  bad
}
#let wrap(d, style: auto, w: auto, u: 1mm) = context {
  let c = blocks.at(blk.get())
  let style = if style == auto { d.at("style", default: "nest") } else { style }
  let bad = wrap-flaws(d, style: style, w: w)
  assert(bad.len() == 0 or d.at("loose", default: false), message: "in these labels " + bad.join("; "))
  let list = d.layers
  let n = list.len()
  let k = calc.max(u / 1mm, 0.85)
  let fills = (white, c.tint, white, pale)
  if style == "nest" {
    let w = if w == auto { d.at("w", default: 84) } else { w / 1mm }
    let plan = nk-nest-of(d, w)
    nk-fits(w * u, "this nest of labels", box(width: w * u, height: plan.first().at(3) * u, {
      for (i, l) in list.enumerate() {
        let (x, y, bw, bh, head) = plan.at(i)
        nk-at(x * u, y * u, rect(width: bw * u, height: bh * u, radius: (if i == 0 { 2 } else { 0.8 }) * u, fill: fills.at(calc.rem(i, 4)), stroke: (if i == n - 1 { 0.9pt } else { 1.1pt }) + ink))
        nk-at((x + 2) * u, y * u, box(width: (bw - 4) * u, height: head * u, grid(columns: (auto, 1fr, auto), column-gutter: 2.4mm, rows: (100%,), align: (left + horizon, left + horizon, right + horizon),
          nk-put(l, "name", 20 * u, nk-name(size: 8.4pt * k, fill: c.deep, l.at("name", default: ""))),
          nk-put(l, "say", 100%, if i == n - 1 { text(size: 8.6pt * k, l.at("say", default: "")) } else { text(font: "Fira Sans", stretch: 85%, weight: 500, size: 8.2pt * k, l.at("say", default: "")) }),
          nk-put(l, "bytes", 15 * u, if nk-bytes(l) != none { nk-note(size: 7.8pt * k, nk-bytes(l)) }))))
      }
    }))
  } else {
    let w = if w == auto { d.at("wide", default: 150) } else { w / 1mm }
    let row-of(from, y, bytes: true) = {
      for q in nk-bar-of(d, from, w) {
        let (l, x) = (q.l, q.x)
        nk-at(x * u, y * u, rect(width: q.w * u, height: 9 * u, fill: if q.core { white } else { (c.tint, pale).at(calc.rem(n - 2 - q.i, 2)) }, stroke: 1pt + ink))
        nk-mid((x + q.w / 2) * u, (y + 4.5) * u, q.w * u, 9 * u, { set par(leading: 0.3em); if q.tail { nk-name(size: 7.4pt * k, [end]) } else { nk-put(l, "name", calc.min(q.w - 2, 18) * u, nk-name(size: 8.4pt * k, l.at("name", default: ""))); if l.at("say", default: "") != "" or nk-asks(l, "say") { linebreak(); nk-put(l, "say", calc.min(q.w - 2, 30) * u, nk-note(size: 7.6pt * k, l.at("say", default: ""))) } } })
        let asked = nk-asks(l, "bytes") and not q.tail
        if bytes and (q.n > 0 or asked) { nk-at((x + q.w / 2) * u - 15mm, (y + 9.3) * u, box(width: 30mm, height: (if asked { 5.4 } else { 4.4 }) * u, align(center + horizon, if asked { nk-rule(12 * u, h: 5 * u) } else { nk-note(size: 7.6pt * k, if q.w < 12 { str(q.n) } else { nk-bytes((bytes: q.n)) }) }))) }
        if q.core and d.at("scale", default: false) != true {
          // a tear: this bar is not to scale
          let tx = x + q.w - 5
          nk-at(0mm, 0mm, curve(fill: white, stroke: none, curve.move(((tx - 0.8) * u, (y - 0.3) * u)), curve.line(((tx + 0.6) * u, (y + 3) * u)), curve.line(((tx - 0.8) * u, (y + 6) * u)), curve.line(((tx + 0.6) * u, (y + 9.3) * u)), curve.line(((tx + 2) * u, (y + 9.3) * u)), curve.line(((tx + 0.6) * u, (y + 6) * u)), curve.line(((tx + 2) * u, (y + 3) * u)), curve.line(((tx + 0.6) * u, (y - 0.3) * u))))
          for o in (0, 1.4) { nk-at(0mm, 0mm, curve(stroke: 0.9pt + ink, curve.move(((tx - 0.8 + o) * u, (y - 0.3) * u)), curve.line(((tx + 0.6 + o) * u, (y + 3) * u)), curve.line(((tx - 0.8 + o) * u, (y + 6) * u)), curve.line(((tx + 0.6 + o) * u, (y + 9.3) * u)))) }
        }
      }
    }
    if style == "bar" {
      nk-fits(w * u, "this bar", box(width: w * u, height: (9.6 + nk-below(d)) * u, row-of(0, 0.3)))
    } else {
      nk-fits(w * u, "these bars", box(width: w * u, height: (10.6 * n - 1 + nk-below(d)) * u, { for i in range(n) { row-of(n - 1 - i, 0.3 + 10.6 * i, bytes: i == n - 1) } }))
    }
  }
}

// ---------- 4. bits and a prefix ----------
#let nk-bits-of(r, n) = {
  let four = type(r.at("value", default: 0)) == str
  let v = if "bits" in r { r.bits.replace(" ", "").replace(".", "") } else if four { r.value.split(".").map(x => { let t = str(int(x), base: 2); "0" * (8 - t.len()) + t }).join() } else { let t = str(r.value, base: 2); "0" * (n - t.len()) + t }
  assert(v.len() == n, message: "a row of " + str(v.len()) + " bits in a picture of " + str(n))
  v.clusters()
}
#let nk-hatch(c) = tiling(size: (1.5mm, 1.5mm), { place(top + left, rect(width: 1.5mm, height: 1.5mm, fill: c.tint)); place(top + left, line(start: (0mm, 1.5mm), end: (1.5mm, 0mm), stroke: 0.5pt + c.deep.lighten(55%))) })
#let nk-bits-plan(d) = {
  let n = d.n
  let wide = n > 8
  let (cw, ch, cut) = (d.at("cell", default: if wide { 5 } else { 8 }), if wide { 6.2 } else { 7 }, if wide { 2.6 } else { 0 })
  let prefix = d.at("prefix", default: 0)
  let names = d.rows.map(r => r.at("name", default: ""))
  let lead = if wide or names.all(x => x == "") { 0.4 } else { calc.max(..names.map(x => nk-wide(x, 8.2pt))) + 2.4 }
  let after = d.rows.any(r => r.at("number", default: false) == true or r.at("ask-number", default: false) == true)
  let behind = if not wide and after { 17 } else { 0.4 }
  let x(i) = lead + i * cw + calc.quo(i, 8) * cut
  let w = x(n - 1) + cw + behind
  let y0 = (if prefix > 0 { 1 } else { 0.4 }) + if d.at("weights", default: false) { 3 } else { 0 }
  let over = wide and names.any(x => x != "")
  let gaps-of(r) = r.at("ask-number", default: ())
  let foot-of(r) = if not wide { 0 } else if gaps-of(r) not in ((), false) { 7 } else if r.at("number", default: false) == true { 5.6 } else { 0 }
  let each(r) = (if over { 4 } else { 0 }) + ch + foot-of(r) + if wide { 1.4 } else { 1 }
  let under = if d.at("names", default: ()).len() > 0 { 5.6 } else if prefix > 0 { 0.4 } else { 0 }
  (n: n, wide: wide, cw: cw, ch: ch, cut: cut, prefix: prefix, lead: lead, x: x, w: w, y0: y0, over: over, gaps-of: gaps-of, foot-of: foot-of, h: y0 + d.rows.map(each).sum() + under)
}
#let bits-size(d) = { let p = nk-bits-plan(d); (calc.round(p.w, digits: 1), calc.round(p.h, digits: 1)) }
#let bits(d, u: 1mm) = context {
  let c = blocks.at(blk.get())
  let (n, wide, cw, ch, cut, prefix, lead, x, w, y0, over, gaps-of, foot-of, h: high) = nk-bits-plan(d)
  let k = calc.max(u / 1mm, 0.85)
  nk-fits(w * u, "this row of bits", box(width: w * u, height: high * u, {
    if d.at("weights", default: false) { for i in range(n) { let v = calc.pow(2, calc.rem(if wide { 31 - i } else { n - 1 - i }, 8)); nk-mid((x(i) + cw / 2) * u, (1.8 + if over { 3.8 } else { 0 }) * u, cw * u, 3 * u, text(font: "Fira Sans", stretch: 75%, size: (if wide { 6.2pt } else { 7.6pt }) * k, fill: soft-ink, str(v))) } }
    let y = y0
    for (row, r) in d.rows.enumerate() {
      let v = nk-bits-of(r, n)
      let ask = r.at("ask", default: ())
      let empty(i) = ask == "all" or (ask == "prefix" and i < prefix) or (ask == "rest" and i >= prefix) or (type(ask) == array and i in ask)
      if over { nk-at(lead * u, (if row == 0 { 0.4 } else { y }) * u, box(height: 3.8 * u, align(left + horizon, nk-name(size: 8pt * k, r.at("name", default: ""))))); y += 4 } else if r.at("name", default: "") != "" { nk-at(0mm, y * u, box(width: (lead - 1.6) * u, height: ch * u, align(right + horizon, nk-name(size: 8.2pt * k, r.name)))) }
      for i in range(n) {
        nk-at(x(i) * u, y * u, box(width: cw * u, height: ch * u, fill: if i < prefix and not empty(i) { nk-hatch(c) } else { white }, stroke: 0.7pt + ink, align(center + horizon, if empty(i) { none } else if r.at("pen", default: false) { hand(size: (if wide { 9pt } else { 11pt }) * k, v.at(i)) } else { box(fill: if i < prefix { c.tint } else { none }, radius: 0.4 * u, inset: (x: 0.35 * u, y: 0.3 * u), text(font: "Fira Mono", weight: 500, size: (if wide { 8.6pt } else { 11pt }) * k, top-edge: "cap-height", bottom-edge: "baseline", v.at(i))) })))
      }
      let value = if type(r.at("value", default: 0)) == str { r.value } else { str(range(n).map(i => int(v.at(i)) * calc.pow(2, n - 1 - i)).sum()) }
      if prefix > 0 and prefix <= n { let bx = if prefix == n { x(n - 1) + cw } else { (x(prefix - 1) + cw + x(prefix)) / 2 }; nk-line((bx * u, (y - 0.8) * u), (bx * u, (y + ch + 0.8) * u), (paint: ink, thickness: 2.6pt, cap: "butt")) }
      if not wide {
        if r.at("ask-number", default: false) == true { nk-at((x(n - 1) + cw + 1.6) * u, y * u, box(height: ch * u, align(left + horizon, { nk-name(size: 9pt * k, [=]); h(1.2mm); box(baseline: 28%, nk-field(11, 5.4, u: u)) }))) } else if r.at("number", default: false) == true { nk-at((x(n - 1) + cw + 1.6) * u, y * u, box(height: ch * u, align(left + horizon, nk-name(size: 9.6pt * k, [\= #value])))) }
        y += ch + 1
      } else {
        y += ch
        let gaps = gaps-of(r)
        if r.at("number", default: false) == true or gaps not in ((), false) {
          for g in range(4) {
            let (xa, xb) = (x(g * 8), x(g * 8 + 7) + cw)
            let v4 = range(8).map(i => int(v.at(g * 8 + i)) * calc.pow(2, 7 - i)).sum()
            nk-mid((xa + xb) / 2 * u, (y + 1 + (foot-of(r) - 1) / 2) * u, 20 * u, 5 * u, if type(gaps) == array and g in gaps { nk-field(13, 4.8, u: u) } else { mono(size: 9.4pt * k, weight: 500, str(v4)) })
            if g < 3 { nk-mid((xb + cut / 2) * u, (y + 1 + (foot-of(r) - 1) / 2) * u, 3 * u, 5 * u, mono(size: 9.4pt * k, weight: 700, ".")) }
          }
          y += foot-of(r)
        }
        y += 1.4
      }
    }
    // the two sides, named under a line
    let sides = d.at("names", default: ())
    for (i, s) in sides.enumerate() {
      if prefix <= 0 or prefix >= n { continue }
      let (xa, xb) = if i == 0 { (x(0), x(prefix - 1) + cw - 0.5) } else { (x(prefix) + 0.5, x(n - 1) + cw) }
      nk-line((xa * u, (y + 0.5) * u), (xb * u, (y + 0.5) * u), 1pt + ink)
      for e in (xa, xb) { nk-line((e * u, (y - 0.4) * u), (e * u, (y + 0.5) * u), 1pt + ink) }
      nk-mid((xa + xb) / 2 * u, (y + 3) * u, calc.max(xb - xa, 10) * u, 4.4 * u, if s == "" { nk-rule(calc.min(xb - xa - 1, 30) * u, h: 4.2 * u) } else { nk-name(size: 7.8pt * k, fill: c.deep, s) })
    }
  }))
}

// ---------- 5. the letterboxes of a block ----------
#let nest-size(d, small: auto) = {
  let small = if small == auto { d.at("small", default: false) } else { small }
  let high = d.at("high", default: 8)
  (calc.round(calc.ceil(d.n / high) * if small { 3.4 } else { d.at("cell", default: 9) } + 1, digits: 1), calc.round(high * if small { 2.6 } else { 6.2 } + 1, digits: 1))
}
#let nest(d, small: auto, u: 1mm) = context {
  let c = blocks.at(blk.get())
  let small = if small == auto { d.at("small", default: false) } else { small }
  let (n, high, first) = (d.n, d.at("high", default: 8), d.at("first", default: 0))
  let wide = calc.ceil(n / high)
  let (bw, bh) = if small { (3.4, 2.6) } else { (d.at("cell", default: 9), 6.2) }
  let parts = d.at("parts", default: ())
  let show-no = d.at("numbers", default: if small { "none" } else { "all" })
  let ends = parts.map(p => (p.at(0), p.at(0) + p.at(1) - 1)).flatten()
  let shown(v) = if type(show-no) == array { v in show-no } else { show-no == "all" or (show-no == "ends" and v in ends) }
  let (w, h) = (wide * bw + 1, high * bh + 1)
  let k = calc.max(u / 1mm, 0.85)
  nk-fits(w * u, "this nest of letterboxes", box(width: w * u, height: h * u, {
    nk-at(0mm, 0mm, rect(width: w * u, height: h * u, radius: 0.7 * u, fill: wall-dark, stroke: (if small { 0.8pt } else { 1.1pt }) + ink))
    for i in range(n) {
      let (x, y) = (0.5 + calc.quo(i, high) * bw, 0.5 + calc.rem(i, high) * bh)
      let v = first + i
      let on = v in d.at("mark", default: ())
      if small { nk-at((x + 0.15) * u, (y + 0.15) * u, rect(width: (bw - 0.3) * u, height: (bh - 0.3) * u, fill: if on { c.deep } else { white }, stroke: 0.4pt + ink)) } else {
        nk-at((x + 0.35) * u, (y + 0.35) * u, rect(width: (bw - 0.7) * u, height: (bh - 0.7) * u, radius: 0.35 * u, fill: if on { c.deep } else { white }, stroke: 0.6pt + ink))
        nk-at((x + 1.6) * u, (y + 1.05) * u, rect(width: (bw - 3.2) * u, height: 0.6 * u, radius: 0.3 * u, fill: if on { white } else { ink }))
        if v not in d.at("ask", default: ()) and (shown(v) or on) { nk-mid((x + bw / 2) * u, (y + 3.75) * u, bw * u, 3.4 * u, text(font: "Fira Sans", weight: if on { 700 } else { 500 }, size: 7.8pt * k, fill: if on { white } else { ink }, top-edge: "cap-height", bottom-edge: "baseline", str(v))) }
      }
    }
    // a thick edge round each part. A part that is no whole number of columns stands inside one column
    for (a, m) in parts {
      let i = a - first
      let (x, y) = (0.5 + calc.quo(i, high) * bw, 0.5 + calc.rem(i, high) * bh)
      let (pw, ph) = if m >= high { (m / high * bw, high * bh) } else { (bw, m * bh) }
      assert(calc.rem(i, high) + calc.min(m, high) <= high and calc.fract(m / high) * high in (0, m), message: "the part (" + str(a) + ", " + str(m) + ") is no rectangle of boxes")
      nk-at(x * u, y * u, rect(width: pw * u, height: ph * u, stroke: (if small { 1.5pt } else { 2.4pt }) + ink))
    }
  }))
}

// ---------- one item as site/network.js takes it: its picture, its size in mm, its flaws ----------
#let net-item(it, u: 1mm) = (net: net, ladder: ladder, wrap: wrap, bits: bits, nest: nest).at(it.p)(it, u: u)
#let net-item-size(it) = (net: net-size, ladder: ladder-size, wrap: wrap-size, bits: bits-size, nest: nest-size).at(it.p)(it)
#let net-item-flaws(it) = if it.p == "net" { net-flaws(it) } else if it.p == "ladder" { ladder-flaws(it) } else if it.p == "wrap" { wrap-flaws(it) } else { () }

// ---------- 6. a certificate, a lock and its two keys ----------
#let certificate(d, ask: (), stamp: true, u: 1mm) = context {
  let c = blocks.at(blk.get())
  let (w, h) = (66, 41)
  let k = calc.max(u / 1mm, 0.85)
  let said = ("this is", "its public key", "valid from", "valid until", "issued by").zip(("name", "key", "from", "to", "issuer")).map(((a, b)) => (b, a)).to-dict() + d.at("labels", default: (:))
  let beside(key) = stamp != false and key in ("from", "to", "issuer")     // the stamp leaves 23.6 mm in these rows
  let line(key) = if key in ask { (nk-note(size: 7.8pt * k, said.at(key)), nk-rule(if beside(key) { 23.6 * u } else { 100% }, h: 4.6 * u)) } else if key in d {
    assert(not beside(key) or nk-wide(d.at(key), 8.4pt) < 24, message: "the words " + repr(d.at(key)) + " run under the stamp of the certificate: take shorter ones, or stamp: false")
    (nk-note(size: 7.8pt * k, said.at(key)), nk-name(size: 8.4pt * k, d.at(key)))
  } else { () }
  box(width: w * u, height: h * u, {
    nk-at(0mm, 0mm, rect(width: w * u, height: h * u, radius: 1.4 * u, fill: white, stroke: 1.2pt + ink))
    nk-at(1.2 * u, 1.2 * u, rect(width: (w - 2.4) * u, height: (h - 2.4) * u, radius: 0.8 * u, stroke: 0.6pt + c.deep))
    nk-at(1.2 * u, 1.2 * u, rect(width: (w - 2.4) * u, height: 6.4 * u, radius: (top: 0.8 * u), fill: c.deep))
    nk-at(4 * u, 1.2 * u, box(height: 6.4 * u, align(horizon, cond(d.at("title", default: "CERTIFICATE"), weight: 700, size: 8.6pt * k, fill: white, track: 0.1em))))
    nk-at(4 * u, 9 * u, box(width: (w - 8) * u, grid(columns: (18.6 * u, 1fr), rows: (5.9 * u,), align: left + horizon, ..("name", "key", "from", "to", "issuer").map(line).flatten())))
    if stamp != false {
      // the issuer's stamp: a ring of dashes and a tick, so that it is seen without its colour
      let (sx, sy, r) = if type(stamp) == str { (w - 11.5, h - 13.4, 5.6) } else { (w - 11.5, h - 11, 6.6) }
      assert(type(stamp) != str or nk-wide(stamp, 7pt) < 16.5, message: "the words " + repr(stamp) + " do not fit under the stamp: 14 letters do")
      nk-at((sx - r) * u, (sy - r) * u, circle(radius: r * u, fill: c.tint, stroke: 1.5pt + c.deep))
      nk-at((sx - r + 1.1) * u, (sy - r + 1.1) * u, circle(radius: (r - 1.1) * u, stroke: (paint: c.deep, thickness: 0.8pt, dash: (1.6pt, 1.4pt))))
      place(top + left, curve(stroke: (paint: c.deep, thickness: 2.4pt, cap: "round", join: "round"), curve.move(((sx - 2.4) * u, (sy + 0.1) * u)), curve.line(((sx - 0.7) * u, (sy + 1.9) * u)), curve.line(((sx + 2.7) * u, (sy - 2.2) * u))))
      if type(stamp) == str { nk-mid(sx * u, (sy + r + 2.1) * u, 20 * u, 3 * u, nk-note(size: 7pt * k, stamp)) }
    }
  })
}
// a message, the key that shuts the lock, the locked message, the key that opens it, the message again
#let locks(keys, words: ("", ""), names: ("the message", "nobody can read it", "the message"), ask: (), u: 1mm) = context {
  let c = blocks.at(blk.get())
  let k = calc.max(u / 1mm, 0.85)
  let (ya, xs) = (5.4, (8, 60, 112))
  nk-fits(120 * u, "this pair of keys", box(width: 120 * u, height: 22 * u, {
    for (i, kind) in ("note", "pouch", "note").enumerate() { nk-shape(kind, xs.at(i) * u, ya * u, c, u: 1.2 * u); nk-at((xs.at(i) - 11) * u, 11.4 * u, box(width: 22 * u, { set par(leading: 0.34em); align(center, nk-name(size: 7.8pt * k, names.at(i))) })) }
    for i in range(2) {
      let (xa, xb) = (xs.at(i) + 7, xs.at(i + 1) - 7)
      nk-line((xa * u, ya * u), ((xb - 1.6) * u, ya * u), 1.2pt + ink)
      nk-head(xb * u, ya * u, 1, 0, long: 2.4 * u)
      let mx = (xa + xb) / 2 - 0.6
      if i in ask { nk-mid(mx * u, ya * u, 18 * u, 6 * u, nk-field(16, 5.4, u: u)) } else { nk-mid(mx * u, ya * u, 12.4 * u, 5.6 * u, box(width: 12 * u, height: 5.4 * u, fill: white)); nk-shape(keys.at(i), mx * u, ya * u, c, u: 1.15 * u) }
      if words.at(i) != "" { nk-at((mx - 13) * u, 11.4 * u, box(width: 26 * u, { set par(leading: 0.34em); align(center, nk-note(size: 7.6pt * k, words.at(i))) })) }
    }
  }))
}

// ---------- 7. a line of distances ----------
#let distances(d, w: 170, u: 1mm) = context {
  let c = blocks.at(blk.get())
  let (from, to) = (d.at("from", default: 0), d.at("to", default: 7))
  let k = calc.max(u / 1mm, 0.85)
  let (xa, xb, y) = (9, w - 9, 15.4)
  let x(m) = xa + (xb - xa) * (calc.log(m) - from) / (to - from)
  let times = d.at("times", default: ())
  let words(e) = if e < 3 { str(calc.round(calc.pow(10, e))) + " m" } else { let v = calc.round(calc.pow(10, e - 3)); str(v).replace(regex("(\d)(\d{3})$"), m => m.captures.at(0) + "," + m.captures.at(1)) + " km" }
  let places = d.at("places", default: ()).sorted(key: p => p.at(0))
  for i in range(calc.max(0, places.len() - 2)) { let (a, b) = (places.at(i), places.at(i + 2)); assert(x(b.at(0)) - x(a.at(0)) >= (nk-wide(a.at(1), 8pt) + nk-wide(b.at(1), 8pt)) / 2 + 1, message: repr(a.at(1)) + " and " + repr(b.at(1)) + " meet on the line of distances") }
  nk-fits(w * u, "this line of distances", box(width: w * u, height: (22 + if times.len() > 0 { 5.4 } else { 0 }) * u, {
    nk-line((2 * u, y * u), ((w - 3.4) * u, y * u), 1.5pt + ink)
    nk-head((w - 1.4) * u, y * u, 1, 0, long: 2.6 * u)
    for e in range(from, to + 1) {
      let px = xa + (xb - xa) * (e - from) / (to - from)
      nk-line((px * u, (y - 1.3) * u), (px * u, (y + 1.3) * u), 1.3pt + ink)
      nk-mid(px * u, (y + 3.8) * u, 22 * u, 4 * u, nk-name(size: 8pt * k, words(e)))
      if times.len() > e - from { let t = times.at(e - from); if t == none { nk-mid(px * u, (y + 9) * u, 16 * u, 5 * u, nk-field(14, 4.8, u: u)) } else { nk-mid(px * u, (y + 8.6) * u, 24 * u, 4 * u, nk-note(size: 7.8pt * k, t)) } }
    }
    for (i, p) in places.enumerate() {
      let px = x(p.at(0))
      let high = if calc.even(i) { 7.4 } else { 1 }
      nk-line((px * u, (high + 4.2) * u), (px * u, (y - 0.6) * u), (paint: c.deep, thickness: 0.9pt))
      nk-mid(px * u, y * u, 3 * u, 3 * u, circle(radius: 1 * u, fill: c.deep, stroke: 0.6pt + white))
      nk-mid(px * u, (high + 2) * u, 60 * u, 4 * u, if p.at(1) == none { nk-rule(20 * u, h: 4 * u) } else { nk-name(size: 8pt * k, p.at(1)) })
    }
  }))
}
