// Search trees for the pages, drawn from data. Nothing here knows a right answer: the data comes from the script that
// writes the numbers of a flat, which runs the printed `insert` and reads the tree off its nodes (code/tree_model.py).
//
//   #import "../trees.typ": grow, small-tree, tree, tree-area      by name: a star would bring the theme's own `part` with it
//   #tree(D.trees.worked)                                   the data: a list of (key: 65, parent: 38, side: "right")
//   #tree(grow(38, 24, 65, 30))                             or the keys in the order in which they come in
//
// The root has no parent and no side (none). Every node has a column of its own, and the columns stand in the order of a
// walk in order: the left part of a node, the node, its right part. So in a search tree the keys grow from left to right,
// and a key that stands in the wrong part is seen at once, if one knows the rule.
//
// What a tree can show. Each option names nodes by their keys.
//   way      (38, 65, 50)            a way down: these nodes have a thick ring, and the links between them are thick
//   new      (57,)                   a node that has come in or moved up: a thick ring and a tint, a thick link
//   gone     (81,)                   a node that is not there any more: dashed, and so is its link
//   blank    (50,)                   a node to fill in: empty, with room for a number written by hand
//   words    ("65": "1 larger")      a few words on the link to this node, so the key of the dictionary is the child's key as text
//   notes    ("38": [b])             a letter or a number at the shoulder of a node
//   heights  true                    dotted lines behind the rows, and at the left the links that lead down to each: 0, 1, 2
//   caption  [ ]                     a line under the tree
// Sizes: `step` is the width of a column, `rise` the way down from one row to the next, `h` the height of a node.
//   height of the drawing = h + rise x (rows - 1), so 24.6 mm for three rows and 33.8 mm for four; a caption adds 5 mm
//   width of the drawing  = step x nodes, so 77 mm for seven nodes
// `small-tree(...)` is the same with smaller nodes: 19 mm for three rows, 8 mm for a node, 56 mm for seven nodes.
//
// A place where the learner draws a tree of their own
//   #tree-area(5)                                           5 dotted lines, one for each row, in a frame; 8.4 mm for a row
//   #tree-area(6, root: 65, width: 92mm, rise: 7.4mm)       the root is printed in the middle of the first line, which tells nothing
//   height = rise x rows + 2 mm
//
// Everything can be read in black and white: thick and thin, solid and dashed, and never by the colour alone.
#import "theme.typ": *

// the tree that grows when the keys come in one by one, smaller to the left and the others to the right
#let grow(..keys) = {
  let nodes = ()
  for k in keys.pos() {
    let (parent, side) = (none, none)
    let here = if nodes.len() == 0 { none } else { nodes.first().key }
    while here != none {
      parent = here
      side = if k < here { "left" } else { "right" }
      let next = nodes.find(n => n.parent == parent and n.side == side)
      here = if next == none { none } else { next.key }
    }
    nodes.push((key: k, parent: parent, side: side))
  }
  nodes
}
// where each node stands: its row, and its column in the order of a walk in order
#let tree-places(nodes) = {
  let kid(key, side) = nodes.find(n => n.parent == key and n.side == side)
  let walk(n, row) = if n == none { () } else { walk(kid(n.key, "left"), row + 1) + ((key: n.key, row: row),) + walk(kid(n.key, "right"), row + 1) }
  let root = nodes.find(n => n.parent == none)
  assert(root != none, message: "a tree needs a root, a node without a parent")
  let order = walk(root, 0)
  assert(order.len() == nodes.len(), message: "every node needs a parent in the tree, and a side of its own: " + repr(nodes))
  let at = (:)
  for (i, p) in order.enumerate() { at.insert(str(p.key), (row: p.row, col: i)) }
  at
}

#let tree-node(key, h, size, blank: false, gone: false, new: false, on-way: false, c: none) = {
  let name = text(font: "Fira Sans", stretch: 75%, weight: if gone { 500 } else { 700 }, size: size, fill: if gone { soft-ink } else { ink }, if blank { "" } else { str(key) })
  let w = calc.max(h, measure(name).width + 2.6mm)
  if blank { w = h + 3mm }
  let edge = if gone { (paint: soft-ink, thickness: 0.8pt, dash: (2.2pt, 1.6pt)) } else if new or on-way { 1.9pt + c.deep } else { 0.9pt + ink }
  (w: w, body: box(width: w, height: h, radius: h / 2, fill: if new { c.tint } else { white }, stroke: edge, align(center + horizon, name)))
}

#let tree(nodes, step: 11mm, rise: 9.2mm, h: 6.2mm, size: 9pt, way: (), new: (), gone: (), blank: (), words: (:), notes: (:), heights: false, caption: none) = context {
  let c = blocks.at(blk.get())
  let at = tree-places(nodes)
  let rows = calc.max(..at.values().map(p => p.row)) + 1
  let margin-w = if heights { 7mm } else { 0mm }
  let (wide, tall) = (margin-w + nodes.len() * step, h + (rows - 1) * rise)
  let x-of(key) = margin-w + (at.at(str(key)).col + 0.5) * step
  let y-of(key) = h / 2 + at.at(str(key)).row * rise
  for list in (way, new, gone, blank) { for key in list { assert(str(key) in at, message: "no node " + str(key) + " in this tree") } }
  for key in words.keys() + notes.keys() { assert(key in at, message: "no node " + key + " in this tree") }
  let picture = box(width: wide, height: tall, {
    if heights {
      for r in range(rows) {
        place(top + left, dx: 5mm, dy: h / 2 + r * rise, line(length: wide - 5mm, stroke: (paint: rule-grey, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
        place(top + left, dy: r * rise, box(width: 4mm, height: h, align(right + horizon, text(font: "Fira Mono", size: 6.6pt, fill: soft-ink, str(r)))))
      }
    }
    // the links first, and the nodes over them
    for n in nodes {
      if n.parent != none {
        let thick = (way.contains(n.key) and way.contains(n.parent)) or new.contains(n.key)
        let pen = if gone.contains(n.key) { (paint: soft-ink, thickness: 0.8pt, dash: (2.2pt, 1.6pt)) } else if thick { 1.9pt + c.deep } else { 0.9pt + ink }
        place(top + left, line(start: (x-of(n.parent), y-of(n.parent)), end: (x-of(n.key), y-of(n.key)), stroke: pen))
      }
    }
    for n in nodes {
      let said = words.at(str(n.key), default: none)
      if said != none {
        // words stand on the link, in the free strip between the two rows
        let tag = box(fill: white, inset: (x: 0.7mm, y: 0.35mm), text(font: "Fira Sans", stretch: 75%, weight: 600, size: 7.4pt, said))
        let m = measure(tag)
        let (across, down) = ((x-of(n.parent) + x-of(n.key)) / 2, (y-of(n.parent) + y-of(n.key)) / 2)
        // a steep link is short: its words stand beside it, on the side to which it leans
        let steep = calc.abs(at.at(str(n.key)).col - at.at(str(n.parent)).col) < 2
        let dx = if not steep { -m.width / 2 } else if n.side == "right" { 1.3mm } else { -m.width - 1.3mm }
        place(top + left, dx: across + dx, dy: down - m.height / 2 - if steep { 0.9mm } else { 0mm }, tag)
      }
    }
    for n in nodes {
      let it = tree-node(n.key, h, size, blank: blank.contains(n.key), gone: gone.contains(n.key), new: new.contains(n.key), on-way: way.contains(n.key), c: c)
      place(top + left, dx: x-of(n.key) - it.w / 2, dy: y-of(n.key) - h / 2, it.body)
      let note = notes.at(str(n.key), default: none)
      if note != none {
        // the link to a left child comes from the right, so its note stands at the left shoulder
        let tag = cond(note, weight: 700, size: 7.4pt, fill: c.deep)
        place(top + left, dx: if n.side == "left" { x-of(n.key) - it.w / 2 - 0.3mm - measure(tag).width } else { x-of(n.key) + it.w / 2 + 0.3mm }, dy: y-of(n.key) - h / 2 - 1.2mm, tag)
      }
    }
  })
  if caption == none { picture } else { stack(dir: ttb, spacing: 1.8mm, picture, box(width: wide, align(center, text(size: 8.6pt, fill: soft-ink, caption)))) }
}
#let small-tree(nodes, ..options) = tree(nodes, step: 8mm, rise: 6.9mm, h: 5.2mm, size: 7.6pt, ..options)

// an empty place for a tree: one dotted line for each row. The root may be printed, always in the middle
#let tree-area(rows, width: 100%, rise: 8.4mm, root: none, h: 6.2mm, size: 9pt, note: none) = context {
  let c = blocks.at(blk.get())
  block(width: width, height: rise * rows + 2mm, above: 0.6em, below: 0.6em, breakable: false, radius: 2.2pt, stroke: (paint: rule-grey, thickness: 0.8pt), {
    for r in range(rows) {
      place(top + left, dx: 2.5mm, dy: 1mm + rise * (r + 0.5), line(length: 100% - 5mm, stroke: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
    }
    if root != none { place(top + center, dy: 1mm + rise / 2 - h / 2, tree-node(root, h, size, c: c).body) }
    if note != none { place(bottom + right, dx: -2mm, dy: -0.8mm, box(fill: white, inset: (x: 0.6mm), text(size: 7.6pt, fill: soft-ink, note))) }
  })
}
