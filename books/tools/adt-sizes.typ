// What typeset/lists.typ, trees.typ, slots.typ and circles.typ make of the pictures in tools/adt-samples.json: the size of
// each in mm, where the boxes and the arrows of a row of nodes stand, and the row and the column of every node of a tree.
// tools/check-site.js compares all this with site/adt.js, so that a page and its marking draw one picture. After a change in
// one of those files or in the samples, write the file again, from books/:
//   typst eval --root . --font-path typeset/fonts/ttf --ignore-system-fonts 'query(<sizes>).first().value' --in tools/adt-sizes.typ > tools/adt-sizes.json
#import "/typeset/lists.typ": chain, chain-data, linked, ll-cell, slots as boxes-in-a-row
#import "/typeset/trees.typ": tree, small-tree, tree-places, grow
#import "/typeset/slots.typ": slots
#import "/typeset/circles.typ": circles
#let D = json("/tools/adt-samples.json").samples
#let rest(it, ..names) = it.pairs().filter(((k, v)) => k not in ("p", "cap", "loose") + names.pos()).to-dict()
#let mm(it, ..names) = it.pairs().map(((k, v)) => (k, if k in names.pos() { v * 1mm } else { v })).to-dict()
#let nodes-of(it) = if "grow" in it { grow(..it.grow) } else { it.nodes }
#let drawn = (
  list: it => if "values" in it { chain(it.values, ..rest(it, "values")) } else { linked(it, cells: it.at("cells", default: none), places: it.at("places", default: false)) },
  array: it => boxes-in-a-row(it.values, ..rest(it, "values")),
  tree: it => (if it.at("small", default: false) { small-tree } else { tree })(nodes-of(it), ..mm(rest(it, "nodes", "grow", "small"), "step", "rise", "h")),
  slots: it => slots(rest(it)), circles: it => circles(rest(it)))
#context {
  let size(body) = { let m = measure(body); (calc.round(m.width / 1mm, digits: 3), calc.round(m.height / 1mm, digits: 3)) }
  // the width that `chain` finds for its nodes when none is given
  let wide(it) = calc.max(13, ..it.values.filter(v => v != none).map(v => calc.ceil(measure(text(font: "Fira Sans", stretch: 85%, weight: 600, size: 8.2pt, str(v))).width / 1mm) + 4)) + if it.at("cells", default: false) { if it.at("double", default: false) { 2 * ll-cell } else { ll-cell } } else { 0 }
  let rows = D.pairs().filter(((k, it)) => it.p == "list" and "values" in it).map(((k, it)) => (k, chain-data(it.values, ..(w: wide(it)), ..rest(it, "values"))))
  let trees = D.pairs().filter(((k, it)) => it.p == "tree").map(((k, it)) => (k, tree-places(nodes-of(it))))
  [#metadata((sizes: D.pairs().map(((k, it)) => (k, size((drawn.at(it.p))(it)))).to-dict(), rows: rows.to-dict(), trees: trees.to-dict())) <sizes>]
}
