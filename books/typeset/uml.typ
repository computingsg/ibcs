// Class boxes and object boxes drawn from data. The data of a class box is what code/uml_model.py reads off the
// printed code (its `box`), so a diagram on a page says what the listing beside it is.
//
//   #import "../uml.typ": class-box, object-box, names-and-objects, member
//   #class-box(D.boxes.ride)
//
// The data of a class
//   name    the name of the class, or none for a line to write it on
//   attrs   the attributes: each (sign: "+", text: "tune : String", static: false); or a number, for that many
//   ops     the operations, in the same form; or a number           lines to write on
// A sign is "+", "-" or "#". A minus sign is drawn as a true minus. A static member is underlined.
//   abstract  true for an abstract class: its name is slanted and {abstract} stands under it. A member with
//             abstract: true is slanted too, and {abstract} follows it. (Both marks are UML's own: italics in print,
//             and the words in braces for a diagram drawn by hand. The fonts of the book have no italic, so the kit
//             slants the upright letters.)
//   keyword   a word for guillemets above the name, such as "interface"
//   bare      true for a box with its name only. UML lets a diagram leave the two other parts out, and then the box
//             says nothing about the members of the class. A box drawn with empty parts would say that it has none.
//
// Several classes on one diagram: `class-diagram`, further down, with the arrow of inheritance, an association,
// aggregation and composition.
#import "theme.typ": *

#let uml-sign(s) = if s == "-" { "−" } else { s }
#let abstract-word = "{abstract}"
// the book has no italic face, so a slanted name is upright letters pushed over
#let uml-slant(body) = box(skew(ax: -11deg, body))
#let uml-words(m, size) = {
  let words = mono(size: size, if m.static { underline(offset: 1.4pt, stroke: 0.55pt, m.text) } else { m.text })
  if m.at("abstract", default: false) { box[#uml-slant(words)#mono(size: size, " " + abstract-word)] } else { words }
}
#let write-on = (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt)))

// one member inside a line of text: its sign, its words, underlined when it is static
#let member(m, size: 8.2pt) = box[#mono(size: size, uml-sign(m.sign))#h(0.45em)#uml-words(m, size)]

// A class box.
//   hide     members left as lines to write on: "a1" is the first attribute, "o2" the second operation
//   letters  a letter beside every member (A, B, C ... down the box), to ask about one line
//   mark     members on a tint
//   width    auto fits the longest printed line; a box with lines to write on is at least 52 mm wide
#let class-box(d, width: auto, size: 7.6pt, hide: (), letters: false, mark: (), write: 6.3mm) = context {
  let c = blocks.at(blk.get())
  let row = size.pt() * 0.3528 * 1.62 * 1mm
  let attrs = if type(d.attrs) == int { (none,) * d.attrs } else { d.attrs }
  let ops = if type(d.ops) == int { (none,) * d.ops } else { d.ops }
  let members = attrs.enumerate().map(((i, m)) => (m: m, key: "a" + str(i + 1))) + ops.enumerate().map(((i, m)) => (m: m, key: "o" + str(i + 1)))
  let printed(e) = e.m != none and not hide.contains(e.key)
  let bold-name = if d.name == none { none } else { text(font: "Fira Mono", weight: 700, size: size + 1.2pt, fill: white, d.name) }
  let is-abstract = d.at("abstract", default: false)
  let keyword = d.at("keyword", default: none)
  let small-line(words) = text(font: "Fira Mono", size: size - 0.4pt, fill: white, words)
  let name = if d.name == none { none } else if not is-abstract and keyword == none { bold-name } else {
    stack(dir: ttb, spacing: 1.1mm,
      ..(if keyword != none { (small-line("«" + keyword + "»"),) } else { () }),
      if is-abstract { uml-slant(bold-name) } else { bold-name },
      ..(if is-abstract { (small-line(abstract-word),) } else { () }))
  }
  let pad-x = 2.2mm
  let sign-w = 3.3mm
  let letter-w = if letters { 5.2mm } else { 0mm }
  let widest = calc.max(0pt, ..members.filter(printed).map(e => measure(uml-words(e.m, size)).width))
  let bare = d.at("bare", default: false)
  let gaps = members.any(e => not printed(e)) or d.name == none
  let w = if width != auto { width } else {
    calc.max(widest + sign-w + letter-w + 2 * pad-x + 1.2mm, if name == none { 0pt } else { measure(name).width + 2 * pad-x + 5mm }, if gaps { 52mm } else { 30mm })
  }
  let letter(n) = box(width: 3.5mm, height: 3.5mm, radius: 50%, stroke: 0.6pt + c.deep, fill: white,
    align(center + horizon, text(font: "Fira Sans", weight: 700, size: 6.6pt, fill: c.deep, "ABCDEFGHIJKLMNOPQRSTUVWXYZ".at(n))))
  let line-of(e, n) = if printed(e) {
    box(width: 100%, height: row, fill: if mark.contains(e.key) { c.tint }, grid(columns: (letter-w, sign-w, 1fr), align: left + horizon,
      if letters { letter(n) }, mono(size: size, uml-sign(e.m.sign)), uml-words(e.m, size)))
  } else {
    // a line to write on, with a little air under it so that it does not touch the next member
    box(width: 100%, height: write, pad(bottom: 1.1mm, grid(columns: (letter-w, 1fr), rows: (100%,), align: left + bottom,
      if letters { pad(bottom: 0.5mm, letter(n)) }, box(width: 100%, height: 100%, stroke: write-on))))
  }
  let part(list, from) = block(width: 100%, above: 0pt, below: 0pt, stroke: (top: 0.8pt + ink), inset: (x: pad-x, top: 1.1mm, bottom: 1.3mm),
    if list.len() == 0 { box(height: 2.2mm) } else { stack(dir: ttb, spacing: 0pt, ..list.enumerate().map(((i, e)) => line-of(e, from + i))) })
  block(width: w, breakable: false, stroke: 0.8pt + ink, radius: 2.2pt, clip: true, {
    block(width: 100%, above: 0pt, below: 0pt, fill: if name == none { white } else { c.deep }, inset: (x: pad-x, y: 1.3mm),
      if name == none { box(width: 100%, height: write - 1.6mm, stroke: write-on) } else { align(center, name) })
    if not bare {
      part(members.slice(0, attrs.len()), 0)
      part(members.slice(attrs.len()), attrs.len())
    }
  })
}

// One object: its name and its class underlined, as UML writes an object, then one row for each attribute.
//   rows   each (attribute, value); a value is text as the code would print it, or none for a blank to fill in
//   name   none leaves the name out: an object that no name holds
#let object-box(name, cls, rows, width: auto, size: 7.6pt, blank: 13mm, mark: ()) = context {
  let c = blocks.at(blk.get())
  let row = size.pt() * 0.3528 * 1.72 * 1mm
  let title = mono(size: size, weight: 700, underline(offset: 1.4pt, stroke: 0.55pt, if name == none { ": " + cls } else { name + " : " + cls }))
  let pad-x = 2.2mm
  // a blank is a little higher than a printed row, so that a value can be written on it by hand
  let high(r) = if r.at(1) == none { row + 1.5mm } else { row }
  let value(x) = if x == none { box(width: blank, height: 3.6mm, stroke: (bottom: 0.6pt + ink)) } else { mono(size: size, x) }
  let words(r) = grid(columns: 2, rows: (high(r),), align: (left + horizon, left + horizon), mono(size: size, r.at(0) + " = "), value(r.at(1)))
  let line-of(r) = box(width: 100%, height: high(r), fill: if mark.contains(r.at(0)) { c.tint }, words(r))
  let widest = calc.max(measure(title).width, ..rows.map(r => measure(words(r)).width))
  let w = if width != auto { width } else { widest + 2 * pad-x + 1.2mm }
  block(width: w, breakable: false, stroke: 0.8pt + ink, radius: 2.2pt, clip: true, {
    block(width: 100%, above: 0pt, below: 0pt, fill: c.tint, inset: (x: pad-x, y: 1.2mm), align(center, title))
    block(width: 100%, above: 0pt, below: 0pt, stroke: (top: 0.8pt + ink), inset: (x: pad-x, top: 0.9mm, bottom: 1.1mm),
      if rows.len() == 0 { box(height: 2.2mm) } else { stack(dir: ttb, spacing: 0pt, ..rows.map(line-of)) })
  })
}

// Names on the left, objects on the right, and an arrow from each name to the object that it holds.
//   names    the names, as text
//   objects  the objects, each an object-box (or any content)
//   to       for each name the place of its object in the list (0 is the first), or none: the learner draws that arrow
#let names-and-objects(names, objects, to: (), gap: 15mm, pitch: 7.4mm, size: 7.6pt, space: 3mm) = context {
  let tag(n) = box(fill: white, stroke: 0.7pt + ink, radius: 1.2pt, inset: (x: 2.6pt, y: 1.8pt), mono(size: size, weight: 700, n))
  let tags = names.map(tag)
  let tag-w = calc.max(..tags.map(t => measure(t).width))
  let tag-h = calc.max(..tags.map(t => measure(t).height))
  let sizes = objects.map(o => measure(o))
  let obj-w = calc.max(..sizes.map(s => s.width))
  let tops = ()
  let y = 0pt
  for s in sizes { tops.push(y); y += s.height + space }
  let all-objects = y - space
  let all-names = names.len() * pitch
  let height = calc.max(all-objects, all-names)
  let off-o = (height - all-objects) / 2
  let off-n = (height - all-names) / 2
  box(width: tag-w + gap + obj-w, height: height, {
    for (i, t) in tags.enumerate() {
      place(top + left, dx: tag-w - measure(t).width, dy: off-n + i * pitch + (pitch - tag-h) / 2, t)
    }
    for (j, o) in objects.enumerate() { place(top + left, dx: tag-w + gap, dy: off-o + tops.at(j), o) }
    for (i, j) in to.enumerate() {
      if j != none {
        // arrows that share an object end a little apart, in the order of their names
        let same = to.enumerate().filter(((k, x)) => x == j).map(((k, x)) => k)
        let rank = same.position(k => k == i)
        let x0 = tag-w + 0.9mm
        let y0 = off-n + i * pitch + pitch / 2
        let x1 = tag-w + gap - 0.5mm
        let y1 = off-o + tops.at(j) + calc.min(sizes.at(j).height / 2, 6mm) + (rank - (same.len() - 1) / 2) * 2.4mm
        let dx = (x1 - x0) / 1mm
        let dy = (y1 - y0) / 1mm
        let len = calc.sqrt(dx * dx + dy * dy)
        let (ux, uy) = (dx / len, dy / len)
        let (bx, by) = (x1 / 1mm - 2.3 * ux, y1 / 1mm - 2.3 * uy)
        place(top + left, line(start: (x0, y0), end: (bx * 1mm, by * 1mm), stroke: 0.7pt + ink))
        place(top + left, polygon(fill: ink, (x1, y1), ((bx - 0.9 * uy) * 1mm, (by + 0.9 * ux) * 1mm), ((bx + 0.9 * uy) * 1mm, (by - 0.9 * ux) * 1mm)))
      }
    }
  })
}


// ---------- several classes on one diagram ----------
// A place where the learner draws a class box.
#let draw-here(width: 42mm, height: 30mm, note: none) = box(width: width, height: height, radius: 2.2pt,
  stroke: (paint: concrete, thickness: 0.7pt, dash: (2pt, 2pt)),
  if note != none { align(center + horizon, text(size: 7.4pt, fill: concrete, note)) })

// the marks at the ends of a line; a point is (x, y) in millimetres, d a direction of length 1
#let uml-poly(fill, stroke, ..pts) = place(top + left, polygon(fill: fill, stroke: stroke, ..pts.pos().map(p => (p.at(0) * 1mm, p.at(1) * 1mm))))
#let uml-seg(p, q, stroke) = place(top + left, line(start: (p.at(0) * 1mm, p.at(1) * 1mm), end: (q.at(0) * 1mm, q.at(1) * 1mm), stroke: stroke))
#let uml-dir(p, q) = {
  let (dx, dy) = (q.at(0) - p.at(0), q.at(1) - p.at(1))
  let len = calc.max(0.001, calc.sqrt(dx * dx + dy * dy))
  (dx / len, dy / len)
}
// a hollow triangle with its tip at t, pointing along d: "is a kind of"
#let uml-triangle(t, d) = {
  let b = (t.at(0) - 2.9 * d.at(0), t.at(1) - 2.9 * d.at(1))
  uml-poly(white, 0.7pt + ink, t, (b.at(0) - 1.75 * d.at(1), b.at(1) + 1.75 * d.at(0)), (b.at(0) + 1.75 * d.at(1), b.at(1) - 1.75 * d.at(0)))
}
// a diamond that starts at s and lies along d: hollow for aggregation, filled for composition
#let uml-diamond(s, d, filled) = uml-poly(if filled { ink } else { white }, 0.7pt + ink, s,
  (s.at(0) + 2.3 * d.at(0) - 1.3 * d.at(1), s.at(1) + 2.3 * d.at(1) + 1.3 * d.at(0)),
  (s.at(0) + 4.6 * d.at(0), s.at(1) + 4.6 * d.at(1)),
  (s.at(0) + 2.3 * d.at(0) + 1.3 * d.at(1), s.at(1) + 2.3 * d.at(1) - 1.3 * d.at(0)))
// an open arrowhead with its tip at t: "knows" or "uses"
#let uml-open(t, d) = {
  uml-seg(t, (t.at(0) - 2.5 * d.at(0) - 1.15 * d.at(1), t.at(1) - 2.5 * d.at(1) + 1.15 * d.at(0)), 0.7pt + ink)
  uml-seg(t, (t.at(0) - 2.5 * d.at(0) + 1.15 * d.at(1), t.at(1) - 2.5 * d.at(1) - 1.15 * d.at(0)), 0.7pt + ink)
}
#let uml-kinds = ("inherits", "implements", "association", "aggregation", "composition", "uses")
#let uml-head-length = (inherits: 2.9, implements: 2.9, association: 0, aggregation: 4.6, composition: 4.6, uses: 0)

// One line of a diagram by itself, for a sentence or a key: the mark of the kind at its right end (a triangle or an
// arrowhead) or at its left end (a diamond).
#let link-sample(kind, width: 13mm) = box(width: width, height: 3.6mm, baseline: 22%, {
  let w = width / 1mm
  let dashed = kind in ("implements", "uses")
  uml-seg((0, 1.8), (w, 1.8), (paint: ink, thickness: 0.7pt, dash: if dashed { (2pt, 1.6pt) } else { none }))
  if kind in ("inherits", "implements") { uml-triangle((w, 1.8), (1, 0)) }
  if kind == "uses" { uml-open((w, 1.8), (1, 0)) }
  if kind in ("aggregation", "composition") { uml-diamond((0, 1.8), (1, 0), kind == "composition") }
})

// A diagram of several classes.
//   rows    the rows of the diagram, top to bottom: each a list of keys of `boxes`. A length in a row is an empty
//           place of that width. A parent stands in a row above its children.
//   boxes   a dictionary: key -> the data of a class (as class-box takes it), or any content, such as draw-here()
//   opts    a dictionary: key -> the options of class-box for that class: (hide: ("o1",), mark: ("a2",), width: 40mm)
//   links   the lines, each a dictionary:
//             kind    "inherits" (from the child to its parent: a hollow triangle at the parent),
//                     "implements" (the same, dashed), "association" (a plain line), "aggregation" (a hollow diamond
//                     at `from`, the whole), "composition" (a filled diamond at `from`, the whole), "uses" (dashed,
//                     with an open arrowhead at `to`)
//             from, to   keys of boxes
//             label   words beside the middle of the line
//             mult    (at from, at to): the multiplicities, as text ("1", "0..*") or content (a blank), or none
//             arrow   true puts an open arrowhead at `to` of an association: `from` knows `to`
//             draw    "all" (the default), "line" (the line without its marks: the learner draws the triangle or the
//                     diamond), "none" (nothing: the learner draws the line too)
//             from-at, to-at   where the line leaves and meets a box, as a part of that side from 0 to 1
//             bend    for a line between two rows that is not straight: how far above the lower row it turns, as a
//                     part of the gap between the rows
//   gap-x   the space between the boxes of a row: one length, or one for each row
//   fit     none draws at the sizes given. auto makes a diagram that is wider than its place smaller until it fits,
//           letters and all; a length does the same for that width. Look at the letters after it: under about
//           6 pt they are hard to read, and fewer boxes in a row or fewer members (hide) serve the page better.
//   gap-y   the space between two rows
// Boxes of a row stand side by side with their tops level, and every row is centred. Lines between two rows leave
// a box at its bottom and meet the other at its top. Lines inside a row run level, between the two facing sides.
// Children of one parent meet on a common level line, as a tree. A line joins two boxes of one row or of two
// neighbouring rows.
#let class-diagram(rows, boxes, links: (), opts: (:), gap-x: 9mm, gap-y: 12mm, size: 7.6pt, label-size: 6.9pt, fit: none) = {
  let draw(limit) = context {
  let made = (:)
  for (key, value) in boxes {
    made.insert(key, if type(value) == dictionary and "attrs" in value { class-box(value, size: size, ..opts.at(key, default: (:))) } else { value })
  }
  let dims = (:)
  for (key, c) in made { dims.insert(key, measure(c)) }
  let gap-of(i) = if type(gap-x) == array { gap-x.at(i) } else { gap-x }
  let cell-w(k) = if type(k) == length { k } else { dims.at(k).width }
  let cell-h(k) = if type(k) == length { 0pt } else { dims.at(k).height }
  let widths = rows.enumerate().map(((i, r)) => r.map(cell-w).sum(default: 0pt) + gap-of(i) * calc.max(0, r.len() - 1))
  let total-w = calc.max(..widths)
  let heights = rows.map(r => calc.max(0pt, ..r.map(cell-h)))
  let pos = (:)
  let y = 0pt
  for (i, r) in rows.enumerate() {
    let x = (total-w - widths.at(i)) / 2
    for k in r {
      if type(k) != length { pos.insert(k, (x: x / 1mm, y: y / 1mm, w: dims.at(k).width / 1mm, h: dims.at(k).height / 1mm, row: i)) }
      x += cell-w(k) + gap-of(i)
    }
    y += heights.at(i) + gap-y
  }
  let total-h = y - gap-y
  let gy = gap-y / 1mm
  // the points of a line, from `from` to `to`
  let route(l) = {
    let (a, b) = (pos.at(l.from), pos.at(l.to))
    if a.row == b.row {
      let level = a.y + calc.min(a.h, b.h) * l.at("from-at", default: 0.5)
      if a.x < b.x { ((a.x + a.w, level), (b.x, level)) } else { ((a.x, level), (b.x + b.w, level)) }
    } else {
      let down = a.row < b.row
      let (u, lo) = if down { (a, b) } else { (b, a) }
      let tree = l.kind in ("inherits", "implements")
      let (o0, o1) = (calc.max(u.x, lo.x), calc.min(u.x + u.w, lo.x + lo.w))
      let (xu, xl) = (u.x + u.w / 2, lo.x + lo.w / 2)
      if not tree and o1 - o0 >= 6 { xu = (o0 + o1) / 2; xl = xu }
      let (u-key, lo-key) = if down { ("from-at", "to-at") } else { ("to-at", "from-at") }
      if u-key in l { xu = u.x + u.w * l.at(u-key) }
      if lo-key in l { xl = lo.x + lo.w * l.at(lo-key) }
      let (y0, y1) = (u.y + u.h, lo.y)
      let yb = y1 - gy * l.at("bend", default: if tree { 0.45 } else { 0.72 })
      let pts = if calc.abs(xu - xl) < 0.05 { ((xu, y0), (xl, y1)) } else { ((xu, y0), (xu, yb), (xl, yb), (xl, y1)) }
      if down { pts } else { pts.rev() }
    }
  }
  let words(x) = if type(x) == str { box(fill: white, inset: (x: 0.8pt), outset: (y: 0.6pt), mono(size: label-size, x)) } else { x }
  let drawn = box(width: total-w, height: total-h, {
    for (k, p) in pos { place(top + left, dx: p.x * 1mm, dy: p.y * 1mm, made.at(k)) }
    for l in links {
      assert(l.kind in uml-kinds, message: "a link is one of: " + uml-kinds.join(", "))
      let mode = l.at("draw", default: "all")
      if mode != "none" {
        let pts = route(l)
        let n = pts.len()
        let dashed = l.kind in ("implements", "uses")
        let stroke = (paint: ink, thickness: 0.7pt, dash: if dashed { (2pt, 1.6pt) } else { none })
        for i in range(n - 1) { uml-seg(pts.at(i), pts.at(i + 1), stroke) }
        let d0 = uml-dir(pts.at(0), pts.at(1))
        let d1 = uml-dir(pts.at(n - 2), pts.at(n - 1))
        if mode == "all" {
          if l.kind in ("inherits", "implements") { uml-triangle(pts.at(n - 1), d1) }
          if l.kind in ("aggregation", "composition") { uml-diamond(pts.at(0), d0, l.kind == "composition") }
          if l.kind == "uses" or (l.kind == "association" and l.at("arrow", default: false)) { uml-open(pts.at(n - 1), d1) }
        }
        // the multiplicities: beside each end, clear of its mark
        let mult = l.at("mult", default: (none, none))
        let ends = ((pts.at(0), d0, uml-head-length.at(l.kind), mult.at(0)), (pts.at(n - 1), (-d1.at(0), -d1.at(1)), if l.kind in ("inherits", "implements") { 2.9 } else if l.kind == "uses" or l.at("arrow", default: false) { 2.5 } else { 0 }, mult.at(1)))
        for (p, d, head, m) in ends {
          if m != none {
            let c = words(m)
            let (mw, mh) = (measure(c).width / 1mm, measure(c).height / 1mm)
            let far = head + 0.9
            if calc.abs(d.at(0)) > 0.5 {
              // a level line: the words stand above it
              let x = if d.at(0) > 0 { p.at(0) + far } else { p.at(0) - far - mw }
              place(top + left, dx: x * 1mm, dy: (p.at(1) - 0.9 - mh) * 1mm, c)
            } else {
              // an upright line: the words stand to its right
              let yy = if d.at(1) > 0 { p.at(1) + far } else { p.at(1) - far - mh }
              place(top + left, dx: (p.at(0) + 1.1) * 1mm, dy: yy * 1mm, c)
            }
          }
        }
        // the label: under the middle of the longest part of a level line, or to the left of an upright one
        // (the multiplicities stand to its right)
        if l.at("label", default: none) != none {
          let c = words(l.label)
          let (lw, lh) = (measure(c).width / 1mm, measure(c).height / 1mm)
          let longest = range(n - 1).sorted(key: i => -(calc.abs(pts.at(i + 1).at(0) - pts.at(i).at(0)) + calc.abs(pts.at(i + 1).at(1) - pts.at(i).at(1)))).at(0)
          let (p, q) = (pts.at(longest), pts.at(longest + 1))
          let (mx, my) = ((p.at(0) + q.at(0)) / 2, (p.at(1) + q.at(1)) / 2)
          if calc.abs(p.at(1) - q.at(1)) < 0.05 { place(top + left, dx: (mx - lw / 2) * 1mm, dy: (my + 0.9) * 1mm, c) }
          else { place(top + left, dx: (mx - 1.1 - lw) * 1mm, dy: (my - lh / 2) * 1mm, c) }
        }
      }
    }
  })
  if limit != none and total-w > limit {
    let f = limit / total-w
    scale(x: f * 100%, y: f * 100%, origin: top + left, reflow: true, drawn)
  } else { drawn }
  }
  if fit == auto { layout(avail => draw(avail.width)) } else { draw(fit) }
}
