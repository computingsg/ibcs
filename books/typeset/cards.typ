// The picture cards of Blk 3: a card of the estate, its back, a cube of numbers with its layers, and the table on Saturday.
// The pictures come from typeset/art/, drawn by tools/make-cards.py. Numbers, titles and borders come from code/cards.json.
// #import "../cards.typ": * must stand BEFORE #import "../flat.typ": *, as with the other kits.
#import "theme.typ": *

#let estate-cards = json("/code/cards.json")
// a card, a collector or a copy as a dictionary: card-row("007").title
#let card-row(no) = {
  let r = estate-cards.print.Card.find(r => r.at(0) == no)
  assert(r != none, message: "no card " + repr(no) + " in code/cards.json")
  (no: r.at(0), title: r.at(1), series: r.at(2), print-run: r.at(3), border: estate-cards.print.Series.find(s => s.at(0) == r.at(2)).at(1))
}
#let card-numbers = estate-cards.print.Card.map(r => r.at(0))
#let owner-of(copy) = estate-cards.print.Copy.find(r => r.at(0) == copy)

// the small tag with the number of a copy
#let copy-tag(copy) = box(fill: lit, stroke: 0.7pt + ink, radius: 1.5pt, inset: (x: 2.6pt, y: 1.9pt), text(font: "Fira Mono", weight: 700, size: 7.4pt, fill: ink, top-edge: "cap-height", bottom-edge: "baseline", str(copy)))
// a long title on two lines of about the same length. tools/make-cards.py has the same rule
#let in-two(title) = {
  let words = title.split(" ")
  let long(i) = calc.max(words.slice(0, i).join(" ").len(), words.slice(i).join(" ").len())
  let cut = range(1, words.len()).sorted(key: long).first()
  words.slice(0, cut).join(" ") + linebreak() + words.slice(cut).join(" ")
}

// One card, always 5 : 7. w: its width. 18 mm is the smallest that reads well.
// name: "in" prints the title in a field of the card, "under" prints number and title below it, none leaves the title out,
//       auto takes "in" from 26 mm on and "under" below that
// copy: the number of one copy. It hangs at the card as a small tag, for a question about things and not about kinds
// state: "new", "good" or "worn", as in the table Copy. A worn card has a bent corner and two creases
// turn: an angle, for cards that lie on a table. on: the colour behind the card, for the corner that is bent away
#let estate-card(no, w: 18mm, name: auto, copy: none, state: none, turn: 0deg, on: white) = {
  let k = card-row(no)
  if copy != none {
    let c = owner-of(copy)
    assert(c != none and c.at(1) == no, message: "copy " + str(copy) + " is not a copy of card " + no)
    assert(state == none or c.at(3) == state, message: "copy " + str(copy) + " is " + c.at(3))
  }
  let how = if name == auto { if w >= 26mm { "in" } else { "under" } } else { name }
  let u = w / 50
  let says = "Card " + no + ", " + k.title + ". Border: " + k.border + "." + if copy != none { " Copy " + str(copy) + "." } + if state == "worn" { " Worn." }
  let at(x, y, body) = place(top + left, dx: x * u, dy: y * u, body)
  let front = box(width: w, height: w * 1.4, {
    at(4.7, 4.7, box(width: 40.6 * u, height: 60.6 * u, clip: true, image("art/card-" + no + ".svg", width: 40.6 * u, alt: says)))
    if how == "in" {
      at(4.7, 54.3, box(width: 40.6 * u, height: 11 * u, fill: white, stroke: (top: 0.7 * u + ink), align(center + horizon, {
        set par(leading: 0.3em, justify: false)
        text(font: "Fira Sans", stretch: 75%, weight: 600, size: if k.title.len() <= 13 { 5.6 * u } else { 4.7 * u }, fill: ink, if k.title.len() <= 18 { k.title } else { in-two(k.title) })
      })))
    }
    at(0, 0, image("art/frame-" + lower(k.series) + ".svg", width: w, alt: ""))
    at(4.35, 4.35, box(width: 14 * u, height: 8.3 * u, fill: ink, radius: (bottom-right: 1.8 * u), align(center + horizon, text(font: "Fira Sans", stretch: 50%, weight: 800, size: 8 * u, fill: white, top-edge: "cap-height", bottom-edge: "baseline", no))))
    if state == "worn" {
      // the corner at the bottom right is bent up, and two creases run in from the sides
      let round(w, c) = (paint: c, thickness: w * u, cap: "round", join: "round")
      at(37, 57, polygon(fill: on, stroke: none, (13.3 * u, 0 * u), (13.3 * u, 13.3 * u), (0 * u, 13.3 * u)))
      at(37, 57, polygon(fill: wall-dark, stroke: round(0.8, ink), (12.6 * u, 0 * u), (0 * u, 12.6 * u), (2.4 * u, 2.4 * u)))
      for ((a, b), (c, d)) in (((1.6, 30), (11, 27)), ((38, 17), (48.4, 21))) {
        at(0, 0, line(start: (a * u, b * u), end: (c * u, d * u), stroke: round(1.5, white)))
        at(0, 0, line(start: (a * u, b * u), end: (c * u, d * u), stroke: round(0.45, concrete)))
      }
    }
    if copy != none { place(bottom + left, dx: -1mm, dy: 1mm, copy-tag(copy)) }
  })
  let card = if turn == 0deg { front } else { rotate(turn, reflow: true, front) }
  if how == "under" {
    box(width: w, align(center, { card; v(-2.2mm); set par(leading: 0.36em, justify: false); text(font: "Fira Sans", stretch: 75%, weight: 500, size: 7.4pt, fill: ink, if k.title.len() <= 13 { k.title } else { in-two(k.title) }) }))
  } else { card }
}

// The back of a card, the same for all. copy: the number that is stamped on it, or none for a field to write in
#let card-back(w: 18mm, copy: none, turn: 0deg) = {
  let u = w / 50
  let back = box(width: w, height: w * 1.4, {
    place(top + left, image("art/card-back.svg", width: w, alt: "The back of a card" + if copy != none { ", with the number " + str(copy) }))
    if copy != none { place(top + left, dx: 10 * u, dy: 50.4 * u, box(width: 30 * u, height: 11.6 * u, align(center + horizon, text(font: "Fira Mono", weight: 700, size: 9.6 * u, fill: ink, top-edge: "cap-height", bottom-edge: "baseline", str(copy))))) }
  })
  if turn == 0deg { back } else { rotate(turn, reflow: true, back) }
}

// ---------- a cube of numbers, and its layers ----------
// d: (dims: ((name: "series", vals: ("Food", "Games")), (name: "month", vals: (...)), (name: "estate", vals: (...))),
//     cells: ((( , ), ...), ...))   cells.at(i).at(j).at(k) belongs to the i-th series, the j-th month and the k-th estate
// The first dimension runs down the front, the second across it, the third goes back from the front.
// pull: ("month", "May"): this slice is drawn a little way out of the cube. size: one cell in mm, 8 without it
// on: cells that are coloured, each (series, month, estate) with none for "every one": (("Food", none, "North"),)
// ask: cells of the layers that are left open, in the same way of writing. There none stands for the sum over that dimension.
//      Their numbers are left out of the data (none), because the files in typeset/gen are public
// sums: sums that are printed although a cell in them is left open: (((none, "June", "North"), 9),)
#let cube-dim(d, name) = {
  let i = d.dims.position(x => x.name == name)
  assert(i != none, message: "the cube has no dimension " + repr(name))
  i
}
#let cube-val(d, i, v) = {
  let k = if type(v) == int { v - 1 } else { d.dims.at(i).vals.position(x => x == v) }
  assert(k != none and k >= 0 and k < d.dims.at(i).vals.len(), message: "the cube has no " + repr(v) + " in " + d.dims.at(i).name)
  k
}
#let cube-in(d, spots, at) = spots.any(s => range(3).all(i => s.at(i) == none or cube-val(d, i, s.at(i)) == at.at(i)))
#let cube-check(d) = {
  assert(d.dims.len() == 3, message: "a cube has three dimensions")
  let (a, b, c) = d.dims.map(x => x.vals.len())
  if "cells" in d { assert(d.cells.len() == a and d.cells.all(r => r.len() == b and r.all(q => q.len() == c)), message: "the cells of the cube do not fit its dimensions: " + str(a) + " x " + str(b) + " x " + str(c)) }
  (a, b, c)
}

// stops the build when a drawing is wider than the place it stands in
#let cube-fits(w, what, body) = layout(room => {
  assert(w <= room.width + 0.1mm, message: what + " is " + str(calc.round(w / 1mm, digits: 1)) + " mm wide and has " + str(calc.round(room.width / 1mm, digits: 1)) + " mm")
  body
})
#let cube-head(name) = cond(upper(name), weight: 700, size: 7pt, fill: soft-ink, track: 0.05em)

#let cube(d) = context {
  let (rows, cols, deep) = cube-check(d)
  let s = d.at("size", default: 8)
  let (dx, dy) = (s * 0.46, s * 0.34)
  let c = blocks.at(d.at("topic", default: "A3"))
  let on = d.at("on", default: ())
  let pull = d.at("pull", default: none)
  let (pd, pv) = if pull == none { (none, none) } else { let i = cube-dim(d, pull.at(0)); (i, cube-val(d, i, pull.at(1))) }
  let out = if pd == none { (0, 0) } else if pd == 1 { (0, -1.35 * s) } else { (1.35 * s, 0) }
  let label(body, bold: false) = text(font: "Fira Sans", stretch: 75%, size: 7.6pt, weight: if bold { 700 } else { 400 }, fill: if bold { c.deep } else { ink }, body)
  let heads = d.at("labels", default: true)
  // the third dimension is written at the lower right, or along the top edge at the left where a slice that moves right would cover it
  let names-left = pd in (0, 2)
  // room round the drawing for the words, as wide as they are
  let mm(body) = measure(body).width / 1mm
  let (w0, w1, w2) = d.dims.map(x => x.vals.map(v => mm(label(v, bold: true))))
  let (h0, h1, h2) = d.dims.map(x => mm(cube-head(x.name)))
  if heads {
    assert(s >= 6.5, message: "below size 6.5 the names at the side of a cube lie on each other. Without names (labels: false) it can be smaller")
    let need = calc.max(0, ..range(1, cols).map(j => (w1.at(j - 1) + w1.at(j)) / 2 + 0.8), w1.first() - 1.2)
    assert(need <= s, message: "the names " + d.dims.at(1).vals.join(", ") + " touch each other under the cube. They have room from size " + str(calc.ceil(need * 10) / 10) + " on, or make them shorter")
  }
  let left = if not heads { 1 } else { calc.max(..w0, h0, ..(if names-left { w2.enumerate().map(((k, w)) => calc.max(w + 1.3, if k >= deep - 2 { w + h2 + 2.7 } else { 0 }) - (k + 0.5) * dx) } else { () })) + 1.6 }
  let top = deep * dy + (if pd == 1 { 1.35 * s } else { 0 }) + 1
  let right = if names-left { deep * dx + 1.35 * s + 1 } else if not heads { deep * dx + 1 } else { calc.max(deep * dx + 1.6 + h2, ..w2.enumerate().map(((k, w)) => (k + 0.5) * dx + 2 + w)) }
  let low = if heads { 8.4 } else { 1 }
  cube-fits((left + cols * s + right) * 1mm, "the cube", box(width: (left + cols * s + right) * 1mm, height: (top + rows * s + low) * 1mm, {
    let pt(x, y) = ((left + x) * 1mm, (top + y) * 1mm)
    // from the back to the front. A slice that goes up needs its whole column behind the next one, a slice that goes to the right its whole row
    let order = if pd == 1 { range(cols).map(j => range(rows).rev().map(i => (i, j))) } else { range(rows).rev().map(i => range(cols).map(j => (i, j))) }.flatten().chunks(2)
    for k in range(deep).rev() { for (i, j) in order {
      let me = (i, j, k)
      let moved = pd != none and me.at(pd) == pv
      let hit = moved or cube-in(d, on, me)
      let (x, y) = (j * s + k * dx + if moved { out.at(0) } else { 0 }, i * s - k * dy + if moved { out.at(1) } else { 0 })
      let line = (paint: ink, thickness: if moved { 1pt } else { 0.7pt }, join: "round")
      let (front, over, side) = if hit { (c.main.lighten(58%), c.main.lighten(74%), c.main.lighten(14%)) } else { (white, pale, wall-dark) }
      place(std.top + std.left, polygon(fill: front, stroke: line, pt(x, y), pt(x + s, y), pt(x + s, y + s), pt(x, y + s)))
      place(std.top + std.left, polygon(fill: over, stroke: line, pt(x, y), pt(x + dx, y - dy), pt(x + s + dx, y - dy), pt(x + s, y)))
      place(std.top + std.left, polygon(fill: side, stroke: line, pt(x + s, y), pt(x + s + dx, y - dy), pt(x + s + dx, y + s - dy), pt(x + s, y + s)))
    } }
    if heads {
      // words at a point: where says which of their sides stands on it
      let here(x, y, where, body) = { let (a, b) = pt(x, y); place(std.top + std.left, dx: a, dy: b, box(width: 0mm, height: 3.4mm, align(where, box(width: 60mm, align(where, body))))) }
      let bold(i, v) = pd == i and pv == v
      for (i, v) in d.dims.at(0).vals.enumerate() { here(-1.4, (i + 0.5) * s - 1.7, std.right + horizon, label(v, bold: bold(0, i))) }
      for (j, v) in d.dims.at(1).vals.enumerate() { here((j + 0.5) * s, rows * s + 0.9, center + std.top, label(v, bold: bold(1, j))) }
      for (k, v) in d.dims.at(2).vals.enumerate() {
        if names-left { here((k + 0.5) * dx - 2.5, -(k + 0.5) * dy - 2.2, std.right + horizon, label(v, bold: bold(2, k))) }
        else { here(cols * s + (k + 0.5) * dx + 1.8, rows * s - (k + 0.5) * dy - 1, std.left + horizon, label(v, bold: bold(2, k))) }
      }
      let name(i) = cube-head(d.dims.at(i).name)
      here(cols * s / 2, rows * s + 4.6, center + std.top, name(1))
      here(-1.4, rows * s + 0.9, std.right + std.top, name(0))
      if names-left { here(-left, -deep * dy - 1, std.left + std.top, name(2)) } else { here(cols * s + deep * dx + 1.4, rows * s + 0.9, std.left + std.top, name(2)) }
    }
  }))
}

// The same cube cut into plain tables, one for each value of a dimension. by: its name, the last one without it
// sums: true adds a line and a column with the sums. labels: "first" writes the names of the rows once, "all" beside every table
#let layers(d, by: none, sums: false, labels: "first", gap: 4mm, cell: (8.6mm, 5.6mm)) = context {
  let n = cube-check(d)
  let b = if by == none { 2 } else { cube-dim(d, by) }
  let (r, q) = range(3).filter(i => i != b)
  let c = blocks.at(d.at("topic", default: "A3"))
  let (on, ask) = (d.at("on", default: ()), d.at("ask", default: ()))
  let same(s, at) = range(3).all(i => if s.at(i) == none { at.at(i) == none } else { at.at(i) != none and cube-val(d, i, s.at(i)) == at.at(i) })
  let value(at) = {          // at: one place for each dimension, none for a sum
    let parts = range(3).map(i => if at.at(i) == none { range(n.at(i)) } else { (at.at(i),) })
    let all = parts.at(0).map(i => parts.at(1).map(j => parts.at(2).map(k => d.cells.at(i).at(j).at(k)))).flatten()
    let told = d.at("sums", default: ()).find(s => same(s.at(0), at))
    if all.contains(none) { return if told == none { none } else { told.at(1) } }
    assert(told == none or told.at(1) == all.sum(), message: "the cells come to " + str(all.sum()) + " and not to " + repr(told))
    all.sum()
  }
  let head(body) = text(font: "Fira Sans", stretch: 75%, size: 7.8pt, weight: 600, body)
  let tab(k) = box(fill: c.deep, radius: (top: 1.5pt), inset: (x: 4pt, y: 2.4pt), cond([#d.dims.at(b).name: #d.dims.at(b).vals.at(k)], weight: 600, size: 7.6pt, fill: white, track: 0.02em))
  // every column is as wide as the longest name over it, and no tab is wider than its table
  let wide(i) = (..d.dims.at(i).vals, if sums { "all" }).filter(v => v != none).map(v => measure(head(v)).width + 2mm)
  let many = n.at(q) + if sums { 1 } else { 0 }
  let cw = calc.max(cell.at(0), ..wide(q), ..range(n.at(b)).map(k => measure(tab(k)).width / many))
  let nw = calc.max(..wide(r))
  let total = n.at(b) * many * cw + (if labels == "all" { n.at(b) } else { 1 }) * nw + (n.at(b) - 1) * gap
  let one(k) = {
    let with-names = labels == "all" or k == 0
    let place-of(i, j) = { let at = (none, none, none); at.at(b) = k; at.at(r) = i; at.at(q) = j; at }
    let (down, over) = (range(n.at(r)) + if sums { (none,) }, range(n.at(q)) + if sums { (none,) })
    let show-cell(i, j) = {
      let at = place-of(i, j)
      let open = ask.any(s => same(s, at))
      let v = value(at)
      let inner = i != none and j != none
      assert(open or v != none, message: if inner { "the cube has no number here, and it is not asked for: " } else { "a cell of this sum is left open, so the sum is asked for too, or it stands in sums: " } + repr(at))
      assert(not open or (if inner { v == none } else { not d.at("sums", default: ()).any(s => same(s.at(0), at)) }), message: "this number is asked for, so it must not stand in the data: " + repr(at))
      let hit = inner and cube-in(d, on, at)
      table.cell(fill: if hit { c.main.lighten(74%) } else if not inner { pale }, if open { box(width: cw - 1.6mm, height: cell.at(1) - 1.4mm, stroke: 0.9pt + ink, radius: 1pt, fill: white) }
        else { cond(str(v), weight: if hit or not inner { 700 } else { 500 }, size: 8.6pt, track: 0em) })
    }
    let name-col = if with-names { (nw,) } else { () }
    box(stack(dir: ttb, spacing: 0pt,
      align(std.right, tab(k)),
      table(columns: name-col + (cw,) * over.len(), rows: (4.6mm,) + (cell.at(1),) * down.len(), inset: (x: 2.4pt, y: 0pt), align: (x, y) => if with-names and x == 0 { std.left + horizon } else { center + horizon }, stroke: 0.6pt + ink,
        ..(if with-names { (table.cell(stroke: (left: none, top: none, right: 0.6pt + ink, bottom: 0.6pt + ink), []),) } else { () }),
        ..over.map(j => table.cell(fill: wall, head(if j == none { [all] } else { d.dims.at(q).vals.at(j) }))),
        ..down.map(i => (if with-names { (table.cell(fill: wall, head(if i == none { [all] } else { d.dims.at(r).vals.at(i) })),) } else { () }) + over.map(j => show-cell(i, j))).flatten())))
  }
  cube-fits(total, "the row of layers", grid(columns: n.at(b), column-gutter: gap, align: std.bottom, ..range(n.at(b)).map(one)))
}

// ---------- the table on a Saturday ----------
// The covered table by the playground: every card of the estate on a string, the book on a laptop, and who has or wants what.
// It is 150 x 40 mm and stands on its lower edge, so it fits beside one door on a cover. w: another width. sign: the words on the cloth
#let card-table(w: 150mm, sign: [SWAP HERE ON SATURDAYS#h(5pt)·#h(5pt)NO CARD IS FOR SALE], topic: "A3") = {
  let c = blocks.at(topic)
  let pt(x, y) = (x * 1mm, y * 1mm)
  let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
  let bold = (paint: ink, thickness: 0.8pt, join: "round", cap: "round")
  let shape(fill, ..points, s: bold) = place(top + left, polygon(fill: fill, stroke: s, ..points.pos().map(p => pt(..p))))
  let panel(x, y, w, h, fill: white, s: bold, r: 0mm) = at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: r, fill: fill, stroke: s))
  let seg(x1, y1, x2, y2, s) = place(top + left, line(start: pt(x1, y1), end: pt(x2, y2), stroke: s))
  let drawing = box(width: 150mm, height: 40mm, {
    // the roof on its two posts
    for x in (5, 142.6) { panel(x, 3, 2.4, 37, fill: concrete); panel(x - 0.9, 38.2, 4.2, 1.8, fill: wall-dark) }
    shape(c.deep, (0.5, 3.6), (4, 0.5), (146, 0.5), (149.5, 3.6))
    seg(0.5, 3.6, 149.5, 3.6, 1.6pt + ink)
    // the string with the cards, each on a peg
    let sag(x) = 5.6 + 1.3 * (1 - calc.pow((x - 75) / 68, 2))
    place(top + left, curve(stroke: 0.7pt + ink, curve.move(pt(7.2, sag(7.2))), ..range(1, 30).map(i => { let x = 7.2 + i * 135.6 / 29; curve.line(pt(x, sag(x))) })))
    for (i, no) in card-numbers.enumerate() {
      let x = 19 + i * 16
      let turn = (-2, 1.5, -1, 2, 1, -2, 1.5, -1.5).at(calc.rem(i, 8)) * 1deg
      at(x - 5.4, sag(x) + 0.5, rotate(turn, origin: top, estate-card(no, w: 10.8mm, name: none)))
      panel(x - 0.6, sag(x) - 0.9, 1.2, 2.7, fill: lit, s: 0.6pt + ink, r: 0.25mm)
    }
    // the table with its cloth
    for x in (31, 103) { panel(x, 31, 1.8, 9, fill: concrete) }
    panel(33.8, 31, 68.4, 6.2, fill: c.tint)
    at(33.8, 31, box(width: 68.4mm, height: 6.2mm, align(center + horizon, cond(sign, weight: 700, size: 7.6pt, fill: c.deep, track: 0.04em))))
    panel(25, 29.4, 86, 1.8, fill: rgb("#c98d5f"), r: 0.5mm)
    // stacks of cards, a cup and the book on a laptop
    for (x, n) in ((34, 5), (46, 3), (57.5, 7)) { for k in range(n) { panel(x + calc.rem(k * 2, 3) * 0.3, 28.7 - k * 0.72, 8, 0.72, fill: if calc.rem(k, 2) == 0 { white } else { c.tint }, s: 0.5pt + ink) } }
    panel(72.6, 26, 3, 3.4, fill: white, r: (bottom: 0.8mm)); place(top + left, curve(stroke: 0.9pt + ink, curve.move(pt(75.6, 26.8)), curve.cubic(pt(77.4, 26.6), pt(77.4, 28.6), pt(75.4, 28.4))))
    for (x, y) in ((73.4, 25.2), (74.8, 25.2)) { place(top + left, curve(stroke: 0.6pt + concrete, curve.move(pt(x, y)), curve.cubic(pt(x - 0.7, y - 0.7), pt(x + 0.7, y - 1.4), pt(x, y - 2.1)))) }
    shape(wall-dark, (88.4, 29.4), (90, 28.6), (104, 28.6), (105.6, 29.4))
    panel(90.6, 23.2, 12.8, 5.5, fill: ink, r: 0.5mm)
    panel(91.2, 23.8, 11.6, 4.3, fill: white, s: none)
    for k in range(4) { panel(91.6, 24.1 + k * 0.96, 10.8, 0.82, fill: if k == 0 { c.deep } else { c.tint }, s: none) }
    for x in (94.2, 97, 99.8) { seg(x, 24, x, 27.9, 0.4pt + white) }
    // the board: who has what, who wants what
    for (a, b) in ((118, 116.6), (134, 135.4)) { seg(a, 26, b, 39.8, (paint: ink, thickness: 1.5pt, cap: "round")) }
    panel(116, 24.6, 20, 11, fill: white, r: 0.5mm)
    seg(126, 24.6, 126, 35.6, 0.7pt + ink); seg(116, 28, 136, 28, 0.7pt + ink)
    for (x, word) in ((116, [HAVE]), (126, [WANT])) { at(x, 24.6, box(width: 10mm, height: 3.4mm, align(center + horizon, cond(word, weight: 700, size: 7pt, fill: c.deep, track: 0.04em)))) }
    for (x, y, k) in ((117.3, 29, 0), (121.4, 29.3, 1), (117.6, 32.2, 2), (121.6, 32.4, 0), (127.4, 29.2, 1), (131.4, 29, 2), (127.2, 32.3, 0)) { panel(x, y, 3.2, 2.3, fill: (lit, c.tint, rgb("#fde8e8")).at(k), s: 0.5pt + ink) }
    // two stools, and a cat that has come first
    let stool(x) = { panel(x + 1.6, 34.4, 5, 5.6, fill: wall-dark); panel(x, 32.8, 8.2, 2, fill: concrete, r: 0.8mm) }
    stool(13); stool(106.5 - 1)
    let fur = rgb("#e8a04c")
    let curvy(fill, start, ..steps) = place(top + left, curve(fill: fill, stroke: bold, curve.move(pt(..start)), ..steps.pos().map(s => curve.cubic(..s.map(p => pt(..p)))), curve.close(mode: "straight")))
    place(top + left, curve(stroke: (paint: ink, thickness: 2.7pt, cap: "round"), curve.move(pt(14.8, 32)), curve.cubic(pt(11.6, 32), pt(11, 29.8), pt(12, 27.8)))); place(top + left, curve(stroke: (paint: fur, thickness: 1.3pt, cap: "round"), curve.move(pt(14.8, 32)), curve.cubic(pt(11.6, 32), pt(11, 29.8), pt(12, 27.8))))
    curvy(fur, (14, 32.8), ((13.4, 28.8), (15.6, 27), (17.2, 26.8)), ((19.4, 27.2), (20.4, 30), (20, 32.8)))
    shape(fur, (16.2, 24.8), (16.3, 22.4), (17.8, 23.8)); shape(fur, (19, 23.8), (20.5, 22.4), (20.6, 24.8))
    at(16, 23.3, ellipse(width: 4.8mm, height: 3.9mm, fill: fur, stroke: bold))
    for x in (17.5, 19.3) { at(x - 0.28, 24.7, circle(radius: 0.28mm, fill: ink)) }
    seg(18.1, 25.9, 18.7, 25.9, 0.6pt + ink)
  })
  if w == 150mm { drawing } else { scale(w / 150mm * 100%, reflow: true, drawing) }
}
