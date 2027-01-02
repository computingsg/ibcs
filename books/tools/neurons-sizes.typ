// The numbers of typeset/neurons.typ for the samples in tools/neurons-samples.json, so that tools/check-site.js can hold
// site/neurons.js against them: the size of every picture; of a network the places of its neurons, lines and weights and what every neuron adds up and
// gives out; of a sheet with a window every sheet that is worked out, its cells and its windows; of a tray the squares of every
// way and the places to write. In millimetres, the inputs of a network at x = 0 and the middle of every layer at y = 0. Run it
// again when one of the two changes:
//   typst eval --root . --font-path typeset/fonts/ttf --ignore-system-fonts 'query(<numbers>).first().value' --in tools/neurons-sizes.typ > tools/neurons-sizes.json
#import "../typeset/neurons.typ": *
#let all = json("neurons-samples.json").samples
#let r2(v) = if v == none { none } else { calc.round(float(v), digits: 2) }
#let plain(d) = { let o = d; for k in ("p", "cap", "loose") { if k in o { let _ = o.remove(k) } }; o }
#let net(d) = {
  let P = nn-layers-plan(d)
  (xs: P.xs.map(r2), ys: P.ys.map(y => y.map(r2)), boxes: P.boxes.map(b => (r2(b.w), r2(b.h), r2(b.at("a", default: 0)))), out: r2(P.out-w), under: P.under.map(r2),
    lines: P.lines.map(q => (q.a + q.b).map(r2)), added: P.added.map(((a, b)) => (a + b).map(r2)),
    weights: P.labels.map(x => (x.id, r2(x.x), r2(x.y), r2(x.w), r2(x.h))), sums: P.sums, outs: P.outs.slice(1), asks: P.asks, prints: P.shows)
}
#let sheet(d) = {
  let P = nn-window-plan(d)
  (sheets: P.sheets.map(s => (k: s.k, rows: s.rows, u: r2(s.u), size: s.size, sum: s.sum,
      open: range(s.rows.len()).map(r => range(s.rows.first().len()).filter(c => (P.open)(s.k, r + 1, c + 1)).map(c => "r" + str(r + 1) + "c" + str(c + 1))).flatten())),
    windows: P.wins.map(w => (on: w.on, at: (w.r, w.c, w.h, w.l), to: w.to)))
}
#let tray(d) = {
  let P = nn-tray-plan(d)
  let open(k) = range(P.n).map(r => range(P.m).filter(c => (P.open)(if k == "r" { "v" } else { "a" }, r, c)).map(c => k + str(r + 1) + "c" + str(c + 1))).flatten()
  (u: r2(P.u), ways: P.ways.map(w => (line: w.line, stops: w.stops.map(s => (s.at(0) + 1, s.at(1) + 1)))), open: open("r") + open("a"))
}
#context {
  // how wide and how high the whole picture is, in mm
  let size(it) = { let m = measure(nn-item(it)); (size: (r2(m.width / 1mm), r2(m.height / 1mm))) }
  [#metadata(all.pairs().map(((k, it)) => (k, size(it) + (layers: net, window: sheet, tray: tray).at(it.p)(plain(it)))).to-dict()) <numbers>]
}
