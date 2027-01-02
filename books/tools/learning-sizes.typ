// The numbers of typeset/learning.typ for the samples in tools/learning-samples.json, so that tools/check-site.js can hold
// site/learning.js against them. Everything is in millimetres: of a field of dots its size and where the dots, lines, cuts,
// rings and centres stand, counted from the upper left corner of the field; of a tree its boxes; of the four numbers the
// sums; of the curves their points; of the cut its floors and its list. Run it again when one of the two changes:
//   typst eval --root . --font-path typeset/fonts/ttf --ignore-system-fonts 'query(<numbers>).first().value' --in tools/learning-sizes.typ > tools/learning-sizes.json
#import "../typeset/learning.typ": *
#let all = json("learning-samples.json").samples
#let r2(v) = calc.round(float(v), digits: 2)
#let field(P) = {
  let at(p) = (r2(p.at(0) - P.left), r2(p.at(1) - P.top))
  (field: (r2(P.X.len), r2(P.Y.len)), every: P.every, dots: P.dots.map(p => at((p.x, p.y))), lines: P.lines.map(l => at(l.p) + at(l.q)), errors: P.errors.map(e => at((e.x, e.y0)) + at((e.x, e.y1))),
    cuts: P.cuts.map(k => at(k.p) + at(k.q)), areas: P.areas.map(a => at(a.r.slice(0, 2)) + at(a.r.slice(2, 4))), rings: P.rings.map(g => at(g.m) + (r2(g.r),)), centres: P.centres.map(k => at(k.m)), key: P.key.map(k => k.at(0)))
}
#let boxes(n, x, y) = ((r2(x + n.mid - n.bw / 2), r2(y), r2(n.bw), r2(n.bh)),) + n.kids.map(k => boxes(k.n, x + k.x, y + n.bh + n.drop)).join(default: ())
#context [#metadata(all.pairs().map(((k, it)) => (k, {
  let (w, h) = ln-measures(it)
  (size: (r2(w), r2(h)), ..if it.p == "dots" { field(ln-dots-plan(it)) }
    else if it.p == "questions" { (boxes: boxes(ln-tree-plan(it).root, 0, 0)) }
    else if it.p == "matrix" { (sums: ln-four-plan(it).sum) }
    else if it.p == "curves" { let P = ln-curve-plan(it); (points: P.lines.map(l => l.points.map(p => (r2(p.at(0) - P.left), r2(p.at(1) - P.top)))), spots: P.spots.map(s => r2(s.y - P.top))) }
    else { let P = ln-cut-plan(it); (floors: range(1, P.floors + 1).map(f => r2((P.y)(f))), row: r2(P.row), over: P.over) })
})).to-dict()) <numbers>]
