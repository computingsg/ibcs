// The numbers of typeset/tables.typ for the samples in tools/db-samples.json, so that tools/check-site.js can hold
// site/tables.js against them: of a diagram its boxes, its lines and the places of its words, in millimetres; of what hangs on what
// its lanes; of a join the rows that meet and what comes out; of a table the columns that stand at the right. Run it again when one of the two changes:
//   typst eval --root . --font-path typeset/fonts/ttf --ignore-system-fonts 'query(<numbers>).first().value' --in tools/db-sizes.typ > tools/db-sizes.json
#import "../typeset/tables.typ": *
#let all = json("db-samples.json").samples
#let round2(v) = calc.round(float(v), digits: 2)
#let plain(d) = { let o = d; for k in ("p", "cap") { if k in o { let _ = o.remove(k) } }; o }
#let sky(d) = { let o = plain(d); let (name, fields, round) = (o.remove("name"), o.remove("fields", default: none), o.remove("round")); star-schema(name, fields, round, ..o) }
#let drawn(d) = {
  let P = er-plan(d)
  (flaws: er-flaws(d), edges: er-edges(P).map(round2), boxes: P.B.values().map(b => (b.x0, b.y0, b.x1, b.y1).map(round2)),
    paths: P.paths.map(w => w.map(p => p.map(round2))), says: P.says.map(s => if s == none { none } else { (s.x, s.y, s.w, s.h).map(round2) }))
}
#let lanes(d) = {
  let o = d
  o.insert("deps", d.at("deps", default: ()).map(p => (from: (), to: ()) + p))          // an empty lane has no columns in the data
  let Z = dp-plan(o)
  (edges: (0, 0, Z.w, Z.h).map(round2), letters: Z.letters.map(x => if x == none { none } else { round2(x) }), lanes: Z.deps.enumerate().map(((i, p)) => if p.hide { () } else { (p.from + p.to).map(k => round2((Z.x-of)(k, i))) }))
}
#context [#metadata(all.pairs().map(((k, it)) => (k,
  if it.p == "er" { drawn(plain(it)) } else if it.p == "star" { drawn(sky(it)) }
  else if it.p == "join" { let J = jn-plan(plain(it)); (pairs: J.pairs.map(p => p.map(x => x)), rows: if J.C == none { none } else { J.C.rows }) }
  else if it.p == "depends" { lanes(plain(it)) }
  else if it.p == "table" { let P = tb-plan(plain(it)); (right: range(P.n).filter(j => P.cols.at(j).at("align", default: none) == "right" or (P.cols.at(j).at("align", default: none) == none and (P.number)(j))), tags: P.tags, signs: P.signs) }
  else { none })).to-dict()) <numbers>]
