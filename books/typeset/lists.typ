// Linked lists and arrays, drawn from data. Everything can be read in black and white: what is new is thick and has a
// number, what is gone is thin, in dashes and crossed out, and a start (head, tail) is white on black.
//
//   #import "../lists.typ": chain, linked, slots
//
//   chain(("Kranji", "Marsiling", "Woodlands"))            a row of nodes with head, the arrows of next, and None at the end
//   chain(D.names, double: true, tail: true)               a doubly linked list: next above, prev below
//   chain(D.names, ring: true, tail: true)                 the last node leads back to the first
//   linked(D.pic.worked)                                   any picture from data: nodes out of order, new and gone arrows
//   slots(("bag", "cap", none), start: 1)                  an array: boxes side by side, with their index or place
//
// HEIGHTS, in mm. A row of `chain` is 7, `places` adds 4 above it, `notes` adds 4 below it, a ring adds 6.5 below it.
// `linked` is as high as the picture's own `size`. `slots` is h (7.5) and 3.6 for its row of numbers; `moves` add 5 above it.
//
// `chain`: options
//   head, tail   the word on the box of a start ("head" and "tail"; true takes that word, none or false leaves it out)
//   end          the word where next ends: "None", "null", "nobody"; none leaves the box out. Not drawn in a ring
//   front        the same for prev of the first node, in a doubly linked list. none by default
//   w, h, gap    the size of a node and the room between two, in mm as numbers. w: auto fits the longest word
//   cells        true splits a node into its value and its reference (and prev in front of it). The arrows start in them
//   arrows       false leaves the arrows between the nodes out, for a learner who draws them ("next" or "prev": only these
//                are printed). The arrows of head and tail stay
//   places       the place of each node above it, from this number on: places: 1
//   notes        words or letters under the nodes: ([A], none, [B])
//   new, gone    places in the row (0, 1, 2 ...) of nodes that come, with a thick edge, or that go, crossed out
//   A value of `none` is a node with a line to write on.
// `chain-data` takes the same options and gives the picture as data, to change before it goes to `linked`.
//
// `linked(pic)`: the picture as data, sizes and places in mm, x to the right and y down
//   size         (width, height)
//   boxes        each (id:, holds:, x:, y:, w:, h:, kind:) with kind "node", "start", "end" or "block". More, if wanted:
//                place: a number, printed above it with `places: true`; note: words under it; letter: a letter beside it;
//                new: true, gone: true. holds: none is a line to write on
//   arrows       each (from:, to:, ref:) with the ids of two boxes and "next", "prev", "head" or "tail". More, if wanted:
//                path    the points of the line, its tip at the last. null for the first or the last point: the program finds
//                        it. With no path at all the line runs between the middles of the two boxes, from edge to edge
//                strong  has just been set: thick, and step: 2 puts that number beside it, at label: (x, y) or at its middle
//                old     no longer holds: thin, in dashes, crossed out
//                blank   the learner draws it: nothing is printed
//   options      cells: none, "next" or "both" (as above), places: true, size: of the words, u: 1mm (the scale)
//
// `slots(values)`: options
//   start        the number of the first box: 0 for an index, 1 for a place. none: no numbers
//   numbers      "above" (as it comes) or "below"
//   w, h, gap    in mm as numbers; gap: 2.2 stands the boxes apart, as blocks of a memory
//   mark, blank  boxes (counted from 0) on a tint with a thick edge, or with a line to write on. A value of "" is an empty place
//   moves        small arrows over the boxes, such as ((3, 2), (4, 3)): what stood at 3 goes to 2
#import "theme.typ": *

#let ll-at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let ll-write = (bottom: (paint: concrete, thickness: 0.6pt, dash: (0.6pt, 1.8pt)))
#let ll-cell = 3.2            // the width of the part of a node that holds a reference

// words that get smaller until they fit
#let ll-fit(w, size, make) = context {
  let s = size
  while s > 5pt and measure(make(s)).width > w { s -= 0.2pt }
  make(s)
}
#let ll-dot(n, size: 3.5mm) = context box(width: size, height: size, radius: 50%, fill: blocks.at(blk.get()).deep, stroke: 0.7pt + white,
  align(center + horizon, text(font: "Fira Sans", weight: 700, size: 6.6pt, fill: white, str(n))))

// a line through points in units of u, with its tip at the last one
#let ll-route(points, u: 1mm, weight: 0.9pt, colour: ink, dash: none, tip: 2.1, slim: 0.52) = {
  let n = points.len()
  let (q, p) = (points.at(n - 1), points.at(n - 2))
  let (dx, dy) = (q.at(0) - p.at(0), q.at(1) - p.at(1))
  let len = calc.sqrt(dx * dx + dy * dy)
  let (ux, uy) = (dx / len, dy / len)
  let neck = (q.at(0) - ux * tip * 0.8, q.at(1) - uy * tip * 0.8)
  let pts = points.slice(0, n - 1) + (neck,)
  let pen = (paint: colour, thickness: weight, dash: dash, cap: "butt", join: "round")
  place(top + left, curve(stroke: pen, curve.move((pts.at(0).at(0) * u, pts.at(0).at(1) * u)), ..pts.slice(1).map(a => curve.line((a.at(0) * u, a.at(1) * u)))))
  let w = tip * slim
  place(top + left, polygon(fill: colour, stroke: none, (q.at(0) * u, q.at(1) * u),
    ((q.at(0) - ux * tip - uy * w) * u, (q.at(1) - uy * tip + ux * w) * u),
    ((q.at(0) - ux * tip + uy * w) * u, (q.at(1) - uy * tip - ux * w) * u)))
}
// the middle of the longest stretch of a line
#let ll-middle(points) = {
  let best = (0, points.at(0))
  for i in range(points.len() - 1) {
    let (p, q) = (points.at(i), points.at(i + 1))
    let (dx, dy) = (q.at(0) - p.at(0), q.at(1) - p.at(1))
    let len = calc.sqrt(dx * dx + dy * dy)
    if len > best.at(0) { best = (len, ((p.at(0) + q.at(0)) / 2, (p.at(1) + q.at(1)) / 2)) }
  }
  best.at(1)
}
#let ll-cross(at, u: 1mm, r: 1.25, weight: 1.1pt, colour: ink) = {
  for s in (1, -1) {
    place(top + left, line(start: ((at.at(0) - r) * u, (at.at(1) - r * s) * u), end: ((at.at(0) + r) * u, (at.at(1) + r * s) * u), stroke: weight + colour))
  }
}
// where the line from the middle of box a towards a point leaves the box, with a little air
#let ll-edge(a, to, air: 0.5) = {
  let (cx, cy) = (a.x + a.w / 2, a.y + a.h / 2)
  let (dx, dy) = (to.at(0) - cx, to.at(1) - cy)
  let far = calc.sqrt(dx * dx + dy * dy)
  let t = calc.min(if dx == 0 { 1e9 } else { (a.w / 2) / calc.abs(dx) }, if dy == 0 { 1e9 } else { (a.h / 2) / calc.abs(dy) })
  (cx + dx * t + dx / far * air, cy + dy * t + dy / far * air)
}

#let linked(pic, cells: none, places: false, size: 8.2pt, u: 1mm) = context {
  let c = blocks.at(blk.get())
  let (W, H) = (pic.size.at(0), pic.size.at(1))
  let by-id = (:)
  for b in pic.boxes { by-id.insert(b.id, b) }
  let has(x, key) = x.at(key, default: none) not in (none, false)
  let is-node(b) = b.kind == "node"
  // the spot inside a node where its reference starts
  let spot(b, ref) = if cells == none or not is-node(b) { none } else if cells == "next" {
    if ref == "next" { (b.x + b.w - ll-cell / 2, b.y + b.h / 2) } else { none }
  } else {
    if ref == "next" { (b.x + b.w - ll-cell / 2, b.y + b.h * 0.3) } else if ref == "prev" { (b.x + ll-cell / 2, b.y + b.h * 0.7) } else { none }
  }
  let line-of(a) = {
    let given = a.at("path", default: none)
    let (from, to) = (by-id.at(a.from), by-id.at(a.to))
    let mid(b) = (b.x + b.w / 2, b.y + b.h / 2)
    let start = spot(from, a.at("ref", default: none))
    if given == none {
      let s = if start != none { start } else { ll-edge(from, mid(to)) }
      let e = if start != none { ll-edge(to, s) } else { ll-edge(to, mid(from)) }
      (s, e)
    } else {
      let pts = given
      let n = pts.len()
      if pts.first() == none { pts.at(0) = if start != none { start } else { ll-edge(from, pts.at(1)) } }
      if pts.last() == none { pts.at(n - 1) = ll-edge(to, pts.at(n - 2)) }
      pts
    }
  }
  let arrows = pic.at("arrows", default: ()).filter(a => not has(a, "blank") and a.at("from", default: none) != none)
  box(width: W * u, height: H * u, {
    // the boxes
    for b in pic.boxes {
      let new = has(b, "new")
      let gone = has(b, "gone")
      let sides = if is-node(b) and cells == "both" { (ll-cell, ll-cell) } else if is-node(b) and cells == "next" { (0, ll-cell) } else { (0, 0) }
      let room = b.w - sides.sum()
      let edge = if b.kind == "end" { (paint: concrete, thickness: 0.8pt, dash: (1.6pt, 1.6pt)) } else if gone { (paint: concrete, thickness: 0.8pt, dash: (1.6pt, 1.6pt)) } else if new { 1.8pt + ink } else { 0.9pt + ink }
      let paint = if b.kind == "start" { ink } else if new { c.tint } else if b.kind == "end" { none } else { white }
      ll-at(b.x * u, b.y * u, rect(width: b.w * u, height: b.h * u, radius: if b.kind == "block" { 0pt } else if b.kind == "end" { b.h / 2 * u } else { 1.1 * u }, stroke: edge, fill: paint))
      // the parts that hold the references, with the spot where each arrow starts
      for (k, ref) in ("prev", "next").enumerate() {
        if sides.at(k) > 0 {
          let x = if k == 0 { b.x + ll-cell } else { b.x + b.w - ll-cell }
          ll-at(x * u, b.y * u, line(length: b.h * u, angle: 90deg, stroke: (if new { 1.2pt } else { 0.7pt }) + if gone { concrete } else { ink }))
          let s = spot(b, ref)
          if arrows.any(a => a.from == b.id and a.at("ref", default: "") == ref) { ll-at((s.at(0) - 0.65) * u, (s.at(1) - 0.65) * u, circle(radius: 0.65 * u, fill: ink)) }
        }
      }
      let words = b.at("holds", default: none)
      let code = b.kind in ("start", "end")
      ll-at((b.x + sides.at(0)) * u, b.y * u, box(width: room * u, height: b.h * u, if words == none {
        align(center + bottom, pad(bottom: 1.3 * u, box(width: (room - 3) * u, height: 1pt, stroke: ll-write)))
      } else if words != "" {
        align(center + horizon, ll-fit((room - 1.2) * u, if code { size * 0.9 } else { size }, s => if code {
          text(font: "Fira Mono", size: s, weight: if b.kind == "start" { 700 } else { 500 }, fill: if b.kind == "start" { white } else { soft-ink }, str(words))
        } else { text(font: "Fira Sans", stretch: 85%, weight: 600, size: s, fill: if gone { concrete } else { ink }, if type(words) == content { words } else { str(words) }) }))
      }))
      if places and b.at("place", default: none) != none {
        ll-at(b.x * u, (b.y - 3.8) * u, box(width: b.w * u, height: 3.4 * u, align(center + bottom, text(font: "Fira Mono", size: 6.6pt, fill: soft-ink, str(b.place)))))
      }
      if has(b, "note") {
        ll-at((b.x - 4) * u, (b.y + b.h + 0.8) * u, box(width: (b.w + 8) * u, height: 3.4 * u, align(center + top, text(font: "Fira Sans", stretch: 85%, weight: 600, size: 7.2pt, fill: soft-ink, b.note))))
      }
      if has(b, "letter") {
        ll-at((b.x - 1.9) * u, (b.y - 1.9) * u, box(width: 3.8 * u, height: 3.8 * u, radius: 50%, fill: white, stroke: 0.9pt + c.deep, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7pt, fill: c.deep, b.letter))))
      }
      if gone { ll-cross((b.x + b.w / 2, b.y + b.h / 2), u: u, r: b.h / 2 - 0.6, colour: concrete) }
    }
    // the arrows, the old ones first
    for a in arrows.sorted(key: a => if has(a, "old") { 0 } else if has(a, "strong") { 2 } else { 1 }) {
      let pts = line-of(a)
      if has(a, "old") {
        ll-route(pts, u: u, weight: 0.7pt, colour: soft-ink, dash: (2pt, 1.6pt), tip: 1.8)
        ll-cross(ll-middle(pts), u: u)
      } else if has(a, "strong") {
        ll-route(pts, u: u, weight: 1.7pt, colour: c.deep, tip: 2.7, slim: 0.56)
      } else {
        ll-route(pts, u: u)
      }
      if a.at("step", default: none) != none {
        let m = a.at("label", default: none)
        if m == none { m = ll-middle(pts) }
        ll-at(m.at(0) * u - 1.75mm, m.at(1) * u - 1.75mm, ll-dot(a.step))
      }
    }
  })
}

// a row of nodes as data
#let chain-data(values, double: false, ring: false, head: true, tail: false, end: "None", front: none, w: 20, h: 7, gap: 8, arrows: true, places: none, notes: (), new: (), gone: (), start-w: 10, end-w: 11, cells: false) = {
  let n = values.len()
  let word(x, usual) = if x == true { usual } else if x == false { none } else { x }
  let (head, tail) = (word(head, "head"), word(tail, "tail"))
  let show-ref(r) = arrows == true or arrows == r
  let air = 0.5
  let top = if places != none { 4 } else { 0 }
  let y = top
  let x = 0
  let boxes = ()
  let lines = ()
  let (up, down) = if double { (y + h * 0.3, y + h * 0.7) } else { (y + h / 2, y + h / 2) }
  if double and front != none and head == none {
    boxes.push((id: "front", holds: front, x: 0, y: y, w: end-w, h: h, kind: "end"))
    x = end-w + gap
  }
  if head != none {
    boxes.push((id: "head", holds: head, x: 0, y: y, w: start-w, h: h, kind: "start"))
    x = start-w + gap * 0.8
    if n > 0 { lines.push((from: "head", to: "0", ref: "head", path: ((start-w + air, y + h / 2), (x - air, y + h / 2)))) }
  }
  let x0 = x
  for (i, v) in values.enumerate() {
    boxes.push((id: str(i), holds: v, x: x0 + i * (w + gap), y: y, w: w, h: h, kind: "node", place: if places == none { none } else { places + i }, note: notes.at(i, default: none), new: new.contains(i), gone: gone.contains(i)))
    if i + 1 < n and show-ref("next") { lines.push((from: str(i), to: str(i + 1), ref: "next", path: (if cells { none } else { (x0 + i * (w + gap) + w + air, up) }, (x0 + (i + 1) * (w + gap) - air, up)))) }
    if i > 0 and double and show-ref("prev") { lines.push((from: str(i), to: str(i - 1), ref: "prev", path: (if cells { none } else { (x0 + i * (w + gap) - air, down) }, (x0 + (i - 1) * (w + gap) + w + air, down)))) }
  }
  let right = x0 + n * w + (n - 1) * gap
  let bottom = y + h + if notes.any(x => x != none) { 4 } else { 0 }
  if double and front != none and head == none and show-ref("prev") { lines.push((from: "0", to: "front", ref: "prev", path: (if cells { none } else { (x0 - air, down) }, (end-w + air, down)))) }
  if not ring and end != none {
    boxes.push((id: "end", holds: end, x: right + gap, y: y, w: end-w, h: h, kind: "end"))
    if show-ref("next") { lines.push((from: str(n - 1), to: "end", ref: "next", path: (if cells { none } else { (right + air, up) }, (right + gap - air, up)))) }
    right += gap + end-w
  }
  if tail != none and (ring or end == none) {
    boxes.push((id: "tail", holds: tail, x: right + gap * 0.8, y: y, w: start-w, h: h, kind: "start"))
    lines.push((from: "tail", to: str(n - 1), ref: "tail", path: ((right + gap * 0.8 - air, y + h / 2), (right + air, y + h / 2))))
    right += gap * 0.8 + start-w
  }
  if ring and show-ref("next") {
    let last = x0 + (n - 1) * (w + gap)
    let deep = bottom + 5.5
    // with cells the way back starts in the cell of the last node; without them at its lower edge
    let (out, into) = if cells { (last + w - ll-cell / 2, x0 + if double { ll-cell + 2 } else { 4 }) } else { (last + w - 4, x0 + 4) }
    lines.push((from: str(n - 1), to: "0", ref: "next", path: (if cells { none } else { (out, y + h + air) }, (out, deep), (into, deep), (into, y + h + air))))
    bottom += 6.5
    if double and show-ref("prev") {
      let (out, into) = if cells { (x0 + ll-cell / 2, last + w - ll-cell - 2) } else { (x0 + 8, last + w - 8) }
      lines.push((from: "0", to: str(n - 1), ref: "prev", path: (if cells { none } else { (out, y + h + air) }, (out, deep - 2.5), (into, deep - 2.5), (into, y + h + air))))
    }
  }
  (size: (right, bottom), boxes: boxes, arrows: lines)
}
#let chain(values, w: auto, size: 8.2pt, u: 1mm, cells: false, double: false, ..more) = context {
  let words(v) = text(font: "Fira Sans", stretch: 85%, weight: 600, size: size, str(v))
  let extra = if cells { if double { 2 * ll-cell } else { ll-cell } } else { 0 }
  let wide = if w != auto { w } else { calc.max(13, ..values.filter(v => v != none).map(v => calc.ceil(measure(words(v)).width / u) + 4)) + extra }
  linked(chain-data(values, w: wide, double: double, cells: cells, ..more.named()), cells: if cells { if double { "both" } else { "next" } } else { none }, places: more.named().at("places", default: none) != none, size: size, u: u)
}

#let slots(values, start: 0, numbers: "above", w: 11, h: 7.5, gap: 0, mark: (), blank: (), moves: (), size: 8.2pt, u: 1mm) = context {
  let c = blocks.at(blk.get())
  let n = values.len()
  let over = if moves.len() > 0 { 5 } else { 0 }
  let row = if start == none { 0 } else { 3.6 }
  let y = over + if numbers == "above" { row } else { 0 }
  let middle(i) = i * (w + gap) + w / 2
  box(width: (n * w + (n - 1) * gap) * u, height: (over + row + h) * u, {
    for (i, v) in values.enumerate() {
      let hit = mark.contains(i)
      ll-at(i * (w + gap) * u, y * u, rect(width: w * u, height: h * u, stroke: if hit { 1.8pt + ink } else { 0.9pt + ink }, fill: if hit { c.tint } else { white }))
      ll-at(i * (w + gap) * u, y * u, box(width: w * u, height: h * u, if blank.contains(i) or v == none {
        align(center + bottom, pad(bottom: 1.3 * u, box(width: (w - 3) * u, height: 1pt, stroke: ll-write)))
      } else if v != "" { align(center + horizon, ll-fit((w - 1.4) * u, size, s => text(font: "Fira Sans", stretch: 85%, weight: 600, size: s, if type(v) == content { v } else { str(v) }))) }))
      if start != none {
        ll-at(i * (w + gap) * u, (if numbers == "above" { over } else { y + h + 0.5 }) * u, box(width: w * u, height: 3.1 * u, align(center + horizon, text(font: "Fira Mono", size: 6.6pt, fill: soft-ink, str(start + i)))))
      }
    }
    for (a, b) in moves {
      let side = if a > b { 1.2 } else { -1.2 }
      let (x0, x1) = (middle(a) - side, middle(b) + side)
      ll-route(((x0, over - 0.4), (x0, 1), (x1, 1), (x1, over - 0.3)), u: u, weight: 0.9pt, tip: 1.8)
    }
  })
}
