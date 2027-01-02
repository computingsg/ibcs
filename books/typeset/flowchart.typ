// A flowchart drawn from data: the same data that code/flowchart_model.py walks, so a picture and its trace agree.
//
//   #import "../flowchart.typ": flowchart
//   #flowchart(D.charts.count, tint: c.tint, deep: c.deep)
//
// The data of a chart
//   n     boxes by id: (column, row, kind, text) and, for a shape left empty, (blank: true, w: 40, h: 12) in millimetres
//         kind is end, box, io, ask or dot. A column is in centimetres from the main line. A row counts from the top.
//   e     arrows: (from, to, label) and, for an arrow that turns, a way:
//         via   the corners in order, each (column, row). A half row is the gap below that row.
//         join  a point where the arrow ends on another line, in place of the side of the box that it leads to.
//   gap   optional: the gap in millimetres below a row, by row number, where a line needs room to join.
// An arrow without a way goes straight when its boxes share a column or a row. If they share neither, it leaves an
// ask by the side and comes in from above, and it leaves any other box downwards and comes in from the side.
#import "theme.typ": *

#let flowchart(d, tint: rgb("#f3efe6"), deep: ink, size: 7pt, gap: 2.8, numbers: true, weight: 0.6pt) = context {
  let nodes = d.n
  let unit = d.at("unit", default: 10)
  let gaps = d.at("gap", default: (:))
  let lh = size.pt() * 0.3528 * 1.36
  let word(t, w: 400, fill: ink) = mono(size: size, weight: w, fill: fill, t)
  let same(u, v) = calc.abs(u - v) < 0.05

  // the size of every shape
  let shape = (:)
  for (id, n) in nodes {
    let kind = n.at(2)
    let o = if n.len() > 4 { n.at(4) } else { (:) }
    let ls = n.at(3).split("\n")
    let tw = calc.max(..ls.map(l => measure(word(l)).width / 1mm))
    let th = ls.len() * lh
    let (w, hh, slant) = if kind == "end" { (calc.max(tw + 6, 13), 4.5, 0) } else if kind == "box" { (calc.max(tw + 4.6, 14.5), th + 1.5, 0) } else if kind == "io" { (calc.max(tw + 7.4, 16.5), th + 1.5, 2.0) } else if kind == "ask" {
      let b = th / 2 + 3.0
      let a = (tw / 2 + 0.7) / (1 - ((th - 1.2) / 2) / b)
      (2 * calc.max(a, 9.5), 2 * b, 0)
    } else { (5.2, 5.2, 0) }
    if "w" in o { w = o.w }
    if "h" in o { hh = o.h }
    shape.insert(id, (kind: kind, lines: ls, w: w, h: hh, slant: slant, col: n.at(0), row: n.at(1), blank: o.at("blank", default: false)))
  }

  // rows: every row is as high as its highest shape, and a half row is the middle of the gap below it
  let last-row = calc.max(..shape.values().map(s => s.row))
  let band = range(last-row + 1).map(r => calc.max(0, ..shape.values().filter(s => s.row == r).map(s => s.h)))
  let gap-below(r) = gaps.at(str(r), default: gap)
  let tops = (0,)
  for r in range(last-row) { tops.push(tops.at(r) + band.at(r) + gap-below(r)) }
  let centre(r) = tops.at(r) + band.at(r) / 2
  let y-of(r) = {
    if r <= 0 { centre(0) + r * (band.at(0) + gap) } else if r >= last-row { centre(last-row) + (r - last-row) * (band.at(last-row) + gap) } else {
      let k = calc.floor(r)
      let t = r - k
      let mid = tops.at(k) + band.at(k) + gap-below(k) / 2
      if t == 0 { centre(k) } else if t <= 0.5 { centre(k) + (mid - centre(k)) * t * 2 } else { mid + (centre(k + 1) - mid) * (t - 0.5) * 2 }
    }
  }
  for id in shape.keys() {
    let s = shape.at(id)
    s.insert("x", s.col * unit)
    s.insert("y", y-of(s.row))
    shape.insert(id, s)
  }
  let side(s, to) = {
    if to == "n" { (s.x, s.y - s.h / 2) } else if to == "s" { (s.x, s.y + s.h / 2) } else if to == "w" { (s.x - s.w / 2 + s.slant / 2, s.y) } else { (s.x + s.w / 2 - s.slant / 2, s.y) }
  }

  // the corners of every arrow
  let routes = ()
  for e in d.e {
    let a = shape.at(e.at(0))
    let b = shape.at(e.at(1))
    let way = if e.len() > 3 { e.at(3) } else { (:) }
    let via = way.at("via", default: ()).map(p => (p.at(0) * unit, y-of(p.at(1))))
    let join = if "join" in way { (way.join.at(0) * unit, y-of(way.join.at(1))) } else { none }
    let first = if via.len() > 0 { via.first() } else if join != none { join } else { (b.x, b.y) }
    let pts = ()
    if same(first.at(0), a.x) { pts.push(side(a, if first.at(1) > a.y { "s" } else { "n" })) } else if same(first.at(1), a.y) { pts.push(side(a, if first.at(0) > a.x { "e" } else { "w" })) } else if a.kind == "ask" {
      pts.push(side(a, if first.at(0) > a.x { "e" } else { "w" }))
      pts.push((first.at(0), a.y))
    } else {
      pts.push(side(a, if first.at(1) > a.y { "s" } else { "n" }))
      pts.push((a.x, first.at(1)))
    }
    pts += via
    if join != none { pts.push(join) } else {
      let p = pts.last()
      if same(p.at(0), b.x) { pts.push(side(b, if p.at(1) < b.y { "n" } else { "s" })) } else if same(p.at(1), b.y) { pts.push(side(b, if p.at(0) < b.x { "w" } else { "e" })) } else { panic("flowchart: the arrow from " + e.at(0) + " to " + e.at(1) + " needs a corner") }
    }
    routes.push((pts: pts, label: e.at(2)))
  }

  // the room that the picture needs
  let xs = ()
  let ys = (0, tops.at(last-row) + band.at(last-row))
  for s in shape.values() {
    xs.push(s.x - s.w / 2 - (if numbers { 3.4 } else { 0 }))
    xs.push(s.x + s.w / 2)
  }
  for r in routes {
    for p in r.pts {
      xs.push(p.at(0))
      ys.push(p.at(1))
    }
  }
  let x0 = calc.min(..xs) - 0.5
  let y0 = calc.min(..ys) - 0.5
  let wide = calc.max(..xs) + 0.5 - x0
  let high = calc.max(..ys) + 0.5 - y0
  let pen-line = (paint: ink, thickness: weight, cap: "square")
  let at(x, y, body) = place(left + top, dx: (x - x0) * 1mm, dy: (y - y0) * 1mm, body)
  let small(t, fill: deep) = text(font: "Fira Sans", weight: 600, size: 6.3pt, fill: fill, t)

  box(width: wide * 1mm, height: high * 1mm, {
    // arrows first, so that every shape covers the end of its lines
    for r in routes {
      let p = r.pts
      for i in range(p.len() - 1) {
        place(left + top, line(start: ((p.at(i).at(0) - x0) * 1mm, (p.at(i).at(1) - y0) * 1mm), end: ((p.at(i + 1).at(0) - x0) * 1mm, (p.at(i + 1).at(1) - y0) * 1mm), stroke: pen-line))
      }
      let (tip, from) = (p.last(), p.at(p.len() - 2))
      let (dx, dy) = (tip.at(0) - from.at(0), tip.at(1) - from.at(1))
      let far = calc.max(calc.abs(dx), calc.abs(dy))
      let (ux, uy) = (dx / far, dy / far)
      let (bx, by) = (tip.at(0) - ux * 1.9, tip.at(1) - uy * 1.9)
      place(left + top, polygon(fill: ink, stroke: none,
        ((tip.at(0) - x0) * 1mm, (tip.at(1) - y0) * 1mm),
        ((bx - uy * 0.8 - x0) * 1mm, (by + ux * 0.8 - y0) * 1mm),
        ((bx + uy * 0.8 - x0) * 1mm, (by - ux * 0.8 - y0) * 1mm)))
      if r.label != "" {
        let (a, b) = (p.at(0), p.at(1))
        if same(a.at(0), b.at(0)) {
          if b.at(1) > a.at(1) { at(a.at(0) + 1.0, a.at(1) + 0.1, small(r.label)) } else { at(a.at(0) + 1.0, a.at(1) - 2.6, small(r.label)) }
        } else if b.at(0) > a.at(0) { at(a.at(0) + 0.5, a.at(1) - 2.9, small(r.label)) } else { at(a.at(0) - 6.5, a.at(1) - 2.9, box(width: 6mm, align(right, small(r.label)))) }
      }
    }
    for (id, s) in shape {
      let (lx, ty) = (s.x - s.w / 2, s.y - s.h / 2)
      let (w, hh) = (s.w * 1mm, s.h * 1mm)
      let outline = weight + ink
      let inside = if s.blank or s.kind == "box" or s.kind == "io" { white } else if s.kind == "end" { ink } else if s.kind == "ask" { tint } else { white }
      let picture = if s.kind == "end" { rect(width: w, height: hh, radius: hh / 2, fill: inside, stroke: outline) } else if s.kind == "box" { rect(width: w, height: hh, fill: inside, stroke: outline) } else if s.kind == "io" { polygon(fill: inside, stroke: outline, (s.slant * 1mm, 0mm), (w, 0mm), (w - s.slant * 1mm, hh), (0mm, hh)) } else if s.kind == "ask" { polygon(fill: inside, stroke: outline, (w / 2, 0mm), (w, hh / 2), (w / 2, hh), (0mm, hh / 2)) } else { circle(radius: w / 2, fill: inside, stroke: outline) }
      at(lx, ty, picture)
      if not s.blank {
        let words = if s.kind == "end" { s.lines.map(l => word(l, w: 500, fill: white)) } else if s.kind == "dot" { s.lines.map(l => word(l, w: 700)) } else { s.lines.map(l => word(l)) }
        at(lx, ty, box(width: w, height: hh, align(center + horizon, stack(dir: ttb, spacing: (lh - size.pt() * 0.3528 * 0.72) * 1mm, ..words.map(x => align(center, x))))))
      }
      if numbers and s.kind != "dot" and id.match(regex("^\d+$")) != none {
        let n = text(font: "Fira Sans", weight: 700, size: 6.3pt, fill: deep, id)
        // an arrow that comes in from the left ends at half the height of its box: the number then stands above the arrowhead
        let met = routes.any(r => { let (q, z) = (r.pts.at(r.pts.len() - 2), r.pts.last()); same(z.at(0), lx) and same(z.at(1), s.y) and same(q.at(1), z.at(1)) and q.at(0) < z.at(0) })
        if s.kind == "ask" { at(s.x - s.w * 0.27 - 5.4, s.y - s.h * 0.27 - 2.9, box(width: 5mm, align(right, n))) } else { at(lx - 5.6, if met { s.y - 3.2 } else { ty + 0.1 }, box(width: 5mm, align(right, n))) }
      }
    }
  })
}
