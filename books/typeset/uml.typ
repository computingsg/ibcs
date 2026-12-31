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
#import "theme.typ": *

#let uml-sign(s) = if s == "-" { "−" } else { s }
#let uml-words(m, size) = mono(size: size, if m.static { underline(offset: 1.4pt, stroke: 0.55pt, m.text) } else { m.text })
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
  let name = if d.name == none { none } else { text(font: "Fira Mono", weight: 700, size: size + 1.2pt, fill: white, d.name) }
  let pad-x = 2.2mm
  let sign-w = 3.3mm
  let letter-w = if letters { 5.2mm } else { 0mm }
  let widest = calc.max(0pt, ..members.filter(printed).map(e => measure(uml-words(e.m, size)).width))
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
    part(members.slice(0, attrs.len()), 0)
    part(members.slice(attrs.len()), attrs.len())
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
