// Logic drawn from data: gates, circuits, truth tables, Karnaugh maps, and players who act as gates.
// The data comes from code/logic_model.py, so a drawing says what the model works out. It is made in the script that
// writes the numbers of a flat, and read here from its JSON:
//
//   from logic_model import *
//   c = circuit('(D AND NOT R) OR M')                 or the data of a circuit, written out
//   out['fan'] = picture(c, names={'1': 'P'}, ask=['1', 'Q'])
//   out['fan_table'] = wire_table(c, ['1'], {'1': 'P'})
//   out['fan_map'] = map_picture('DMR', ones(tree_of(c, 'Q'), 'DMR'), groups=[[2, 3, 6, 7], [4, 6]])
//
//   #import "../gates.typ": *
//   #logic-circuit(D.fan)        #logic-table(D.fan_table, blank: ("P", "Q"))        #logic-map(D.fan_map)
//
// A single gate           #logic-gate("NAND", ins: ("A", "B"), out: "Q")      the shape, with its wires and letters
//   n: 3 inputs; named: true writes its name inside; letter: "X" puts a box with a letter in its place, letter: ""
//   an empty box; values: (A: 1, Q: 0) puts values on its wires, ask: ("Q",) a box to write on
//   #gate-chart(("AND", "OR"), names: false)            a row of shapes, each over its name or over a line to write on
// A circuit               #logic-circuit(pic, u: 1mm)   pic is what picture() gives. Every option can be given here too:
//   values  the values that are printed: (A: 1, "1": 0)        a 1 is white on dark, a 0 is dark on white
//   live    true: a wire that carries a 1 is drawn thick (only wires whose value is given)
//   ask     wires with an empty box to write the value in, such as ("1", "Q"); a wire that stands in `values` too has
//           its value written in by hand, for a worked example
//   names   a letter for an inner wire: ("1": "P")
//   hide    a letter in place of a gate, ("2": "X"), or an empty box, ("2": "")
//   broken  a wire that is stuck: ("1": 0). It is cut by a cross, and the note under it says "always 0"
//   words   a few words before an input or behind an output: (A: "lid is shut"). They stand on one line; word-w: 22mm
//           sets long words in two lines instead, and stops if the words of two neighbours would meet
//   named   true writes the name of every gate inside it
//   #wire-key               the two rules for lines: a dot joins, and lines without a dot only cross
// A truth table           #logic-table(t, blank: ("Q",), cells: ((2, "P"),), mark: (4,), pen: ("P",), split: 2)
//   blank   columns to fill in, by their heads, or "all"; cells: single cells to fill in, each (row, head), rows from 0
//   pen     columns in handwriting, for a worked example; mark: rows on a tint; split: 2 sets 16 rows in two halves
//   words   a few words under a letter of the head; count: true numbers the rows
// A Karnaugh map          #logic-map(m, blank: true, numbers: true)    m is what map_picture() gives, with its groups
//   blank   empty cells; labels: false leaves the order of the labels to be filled in; numbers: true prints the number
//   of the row of the truth table in each cell (best on a map without groups, whose lines would meet the numbers); pen: true sets the values in handwriting; tags: false hides the numbers
//   of the groups. Groups differ in their lines (solid, dashed, dotted, dash and dot), so they can be told apart in grey.
//   A group that goes over an edge of the map is open there, and sticks out a little.
// Human gates             #human-gates(((name: "A", flag: 1), (name: "P", sees: ("A", "B"), card: "AND", flag: none)))
//   a row of players with a flag: up is 1 and filled, down is 0 and white. An arrow under the ground runs from a flag to
//   the player who watches it. card: what stands on the chest: a rule, a letter, or "" for an empty bib to write on.
//   flag: none leaves the flag out, and puts a box to write 1 or 0 in above the player
// A field to draw on      #logic-field(("A", "B"), ("Q",), w: 80mm, h: 40mm)     dots, with the inputs and outputs set
// Algebra                 #logic-signs(D.signs)     an expression in signs, with bars, from signs() of the model.
//   Everywhere else the pages use the words NOT, AND, OR: that is the notation of the exam.
#import "theme.typ": *

#let gk-at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let gk-mid(x, y, w, h, body) = place(top + left, dx: x - w / 2, dy: y - h / 2, box(width: w, height: h, align(center + horizon, body)))
#let gk-line(p, q, stroke) = place(top + left, line(start: p, end: q, stroke: stroke))

// ---------- the shapes ----------
#let gate-body = 9.2
#let gate-round = 1.7
#let gate-curve = 1.3
#let gate-tall = ("1": 6.6, "2": 8.0, "3": 11.6, "4": 15.4)
#let gate-pin = ("1": (0,), "2": (-2.1, 2.1), "3": (-3.9, 0, 3.9), "4": (-5.7, -1.9, 1.9, 5.7))
#let gate-size(kind, n) = if kind == "NOT" { (6 + gate-round, gate-tall.at("1")) } else {
  (gate-body + if kind in ("NAND", "NOR", "XNOR") { gate-round } else { 0 } + if kind in ("XOR", "XNOR") { gate-curve } else { 0 }, gate-tall.at(str(n)))
}
// how far a wire runs into the box of a gate before it meets the curved back
#let gate-reach(kind, n, i) = if kind in ("AND", "NAND", "NOT") { 0 } else {
  let t = (1 - 2 * gate-pin.at(str(n)).at(i) / gate-tall.at(str(n))) / 2
  2 * t * (1 - t) * 2.6
}
// one gate, as a box of its own size. u is the length of one millimetre of the drawing
#let gate-shape(kind, n: 2, u: 1mm, named: false, fill: white, stroke: 1pt + ink) = {
  let (w, h) = gate-size(kind, n)
  let x0 = if kind in ("XOR", "XNOR") { gate-curve } else { 0 }
  let p(x, y) = (x * u, y * u)
  box(width: w * u, height: h * u, {
    if kind == "NOT" {
      place(top + left, polygon(fill: fill, stroke: stroke, p(0, 0), p(6, h / 2), p(0, h)))
    } else if kind in ("AND", "NAND") {
      let r = calc.min(h / 2, 4.4)
      let k = 0.5523
      place(top + left, curve(fill: fill, stroke: stroke, curve.move(p(0, 0)), curve.line(p(gate-body - r, 0)),
        curve.cubic(p(gate-body - r + k * r, 0), p(gate-body, h / 2 * (1 - k)), p(gate-body, h / 2)),
        curve.cubic(p(gate-body, h / 2 * (1 + k)), p(gate-body - r + k * r, h), p(gate-body - r, h)), curve.line(p(0, h)), curve.close(mode: "straight")))
    } else {
      let b = gate-body
      place(top + left, dx: x0 * u, curve(fill: fill, stroke: stroke, curve.move(p(0, 0)), curve.line(p(b * 0.22, 0)),
        curve.cubic(p(b * 0.6, 0), p(b * 0.84, h * 0.22), p(b, h / 2)), curve.cubic(p(b * 0.84, h * 0.78), p(b * 0.6, h), p(b * 0.22, h)),
        curve.line(p(0, h)), curve.quad(p(2.6, h / 2), p(0, 0)), curve.close(mode: "straight")))
      if x0 > 0 { place(top + left, curve(stroke: stroke, curve.move(p(0, h)), curve.quad(p(2.6, h / 2), p(0, 0)))) }
    }
    let tip = x0 + if kind == "NOT" { 6 } else { gate-body }
    if kind in ("NOT", "NAND", "NOR", "XNOR") { place(top + left, dx: tip * u, dy: (h - gate-round) / 2 * u, circle(radius: gate-round / 2 * u, fill: white, stroke: stroke)) }
    if named {
      let size = if kind == "NOT" { 4.7pt } else { 6.3pt }
      let (a, e) = if kind == "NOT" { (0, 4.6) } else if kind in ("AND", "NAND") { (0, 8.8) } else { (x0 + 1, 7.6) }
      place(top + left, dx: a * u, box(width: e * u, height: h * u, align(center + horizon, cond(kind, weight: 700, size: size * (u / 1mm), track: 0em))))
    }
  })
}
// what stands in place of a gate: a letter, or nothing yet
#let gate-box(letter, w, h, u: 1mm) = box(width: w * u, height: h * u, radius: 1.2mm, fill: white,
  stroke: if letter == "" { (paint: ink, thickness: 0.9pt, dash: (2.2pt, 1.8pt)) } else { 1pt + ink },
  align(center + horizon, cond(letter, weight: 800, size: 11pt * (u / 1mm))))

// a value on a wire: 1 is white on dark, 0 is dark on white
#let logic-value(v, u: 1mm, s: 3.5) = context box(width: s * u, height: s * u, radius: 0.8 * u, fill: if v == 1 { blocks.at(blk.get()).deep } else { white }, stroke: 0.8pt + if v == 1 { blocks.at(blk.get()).deep } else { ink },
  align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7.6pt * (u / 1mm), fill: if v == 1 { white } else { ink }, top-edge: "cap-height", bottom-edge: "baseline", str(v))))
#let write-box(w: 4.6, h: 4.6, u: 1mm) = box(width: w * u, height: h * u, radius: 0.6 * u, fill: white, stroke: 0.9pt + ink)

#let gk-dict(d) = if d == none { (:) } else { d }
// a drawing that is wider than the place it stands in stops the build, and says by how much
#let gk-fits(w, what, body) = layout(size => {
  assert(w <= size.width + 0.3mm, message: what + " is " + repr(calc.round(w / 1mm, digits: 1)) + " mm wide, and its place " + repr(calc.round(size.width / 1mm, digits: 1)) + " mm: give it more room, or a smaller u")
  body
})
#let gk-letter(body, u: 1mm, size: 10.4pt) = cond(body, weight: 700, size: size * calc.max(u / 1mm, 0.85), track: 0em)

// ---------- a circuit ----------
#let logic-circuit(pic, u: 1mm, values: auto, live: auto, ask: auto, names: auto, hide: auto, broken: auto, words: auto, named: auto, word-w: auto) = context {
  let c = blocks.at(blk.get())
  let opt(given, key, none-is) = { let v = if given == auto { pic.at(key, default: none) } else { given }; if v == none { none-is } else { v } }
  let values_ = opt(values, "values", (:))
  let live_ = opt(live, "live", false)
  let ask_ = opt(ask, "ask", ())
  let names_ = opt(names, "names", (:))
  let hide_ = opt(hide, "hide", (:))
  let broken_ = opt(broken, "broken", (:))
  let words_ = opt(words, "words", (:))
  let named_ = opt(named, "named", false)
  let at = pic.at("at")
  // the words beside the inputs and the outputs: one line each, or a width of your own in which long words take two lines
  let say(v) = { set par(leading: 0.35em); text(size: 8.2pt, words_.at(v)) }
  let room(ends) = {
    let said = ends.keys().filter(k => k in words_)
    if said.len() == 0 { 0mm } else if word-w == auto { calc.max(..said.map(k => measure(say(k)).width + calc.max(0mm, 2.6mm + measure(gk-letter(k, u: u)).width - 5 * u))) + 0.2mm } else {
      for a in said { for b in said { if a != b { assert(calc.abs(ends.at(a).at(1) - ends.at(b).at(1)) * u >= (measure(say(a), width: word-w).height + measure(say(b), width: word-w).height) / 2, message: "the words at " + a + " and " + b + " run into each other: make word-w wider, or leave it out") } } }
      word-w
    }
  }
  let left-w = room(at.in)
  let right-w = room(at.out)
  let note-h = if broken_.len() > 0 { 1.5mm } else { 0mm }
  let out-of = (:)
  for (q, s) in pic.out { out-of.insert(s, q) }
  let asks(s) = s in ask_ or out-of.at(s, default: "-") in ask_
  let val(s) = values_.at(s, default: values_.at(out-of.at(s, default: "-"), default: none))
  let tight(s) = s in at.in or asks(s) and at.spots.pairs().any(((t, o)) => t != s and calc.abs(o.at(0) - at.spots.at(s).at(0)) < 4 and calc.abs(o.at(1) - at.spots.at(s).at(1)) < 5)
  // how far above its wire the name of a wire stands, and the room that the highest name needs above the drawing
  let lift(s) = if s in broken_ { 3.3 } else if asks(s) { if tight(s) { 3.65 } else { 4.1 } } else if val(s) != none { 3.6 } else { 2.1 }
  let up = calc.max(0, ..names_.keys().map(s => lift(s) + 1.9 - at.spots.at(s).at(1)))
  let p(q) = (left-w + q.at(0) * u, (up + q.at(1)) * u)
  let thick(s) = if live_ and values_.at(s, default: 0) == 1 { 2pt + c.deep } else { 0.9pt + ink }
  gk-fits(left-w + at.w * u + right-w, "this circuit", box(width: left-w + at.w * u + right-w, height: (up + at.h) * u + note-h, {
    // the wires, then the gates on top of them
    for (s, segs) in at.wires { for seg in segs { let st = stroke(thick(s)); gk-line(p(seg.at(0)), p(seg.at(1)), std.stroke(paint: st.paint, thickness: st.thickness, cap: "round")) } }
    for d in at.dots { let (x, y) = p(d); gk-at(x - 0.75 * u, y - 0.75 * u, circle(radius: 0.75 * u, fill: ink)) }
    for (name, g) in at.g {
      let (x, y) = p((g.x, g.y - g.h / 2))
      if name in hide_ {
        // a box hides the bubble and the curves too: the wires are drawn up to its sides
        for i in range(g.n) { let pin = gate-pin.at(str(g.n)).at(i); gk-line((x - 0.2 * u, y + (g.h / 2 + pin) * u), (x + 0.1 * u, y + (g.h / 2 + pin) * u), 0.9pt + ink) }
        gk-at(x, y, gate-box(hide_.at(name), g.w, g.h, u: u))
      } else { gk-at(x, y, gate-shape(g.kind, n: g.n, u: u, named: named_)) }
    }
    // the letters
    for (v, q) in at.in {
      let (x, y) = p(q)
      let w = measure(gk-letter(v, u: u)).width
      gk-at(x - 1.1mm - w, y - 2.1 * u, box(height: 4.2 * u, align(horizon, gk-letter(v, u: u))))
      if v in words_ { gk-at(0mm, y - 4mm, box(width: left-w + x - left-w - 2.6mm - w, height: 8mm, align(right + horizon, say(v)))) }
    }
    for (q, e) in at.out {
      let (x, y) = p(e)
      let w = measure(gk-letter(q, u: u)).width
      gk-at(x + 1.1mm, y - 2.1 * u, box(height: 4.2 * u, align(horizon, gk-letter(q, u: u))))
      if q in words_ { gk-at(x + 2.6mm + w, y - 4mm, box(width: right-w + 1mm, height: 8mm, align(left + horizon, say(q)))) }
    }
    // what is on the wires: a value, a box to write in, a name, a fault
    for (s, spot) in at.spots {
      let (x, y) = p(spot)
      let value = val(s)
      let bw = 4.4
      let bh = if tight(s) { 3.5 } else { 4.4 }
      if s in broken_ {
        let r = 1.35 * u
        gk-at(x - r, y - r, circle(radius: r, fill: white, stroke: 0.9pt + ink))
        gk-line((x - 0.95 * u, y - 0.95 * u), (x + 0.95 * u, y + 0.95 * u), 1.1pt + ink)
        gk-line((x - 0.95 * u, y + 0.95 * u), (x + 0.95 * u, y - 0.95 * u), 1.1pt + ink)
        gk-at(x - 8mm, y + 1.7 * u, box(width: 16mm, align(center, cond([always #broken_.at(s)], weight: 700, size: 7.4pt, fill: c.deep))))
      } else if asks(s) { gk-mid(x, y, bw * u, bh * u, write-box(w: bw, h: bh, u: u)); if value != none { gk-mid(x, y, bw * u, bh * u, hand(size: 10pt * (u / 1mm), str(value))) } } else if value != none { gk-mid(x, y, 3.5 * u, 3.5 * u, logic-value(value, u: u)) }
      if s in names_ {
        gk-mid(x, y - lift(s) * u, 8mm, 4mm, gk-letter(names_.at(s), u: u, size: 9pt))
      }
    }
  }))
}
#let wire-key(size: 8.4pt) = box({
  box(width: 7mm, height: 4mm, baseline: 30%, { gk-line((0mm, 2mm), (7mm, 2mm), 0.9pt + ink); gk-line((3.5mm, 2mm), (3.5mm, 4mm), 0.9pt + ink); gk-at(2.75mm, 1.25mm, circle(radius: 0.75mm, fill: ink)) })
  text(size: size)[ A dot joins the lines.#h(8pt)]
  box(width: 7mm, height: 4mm, baseline: 30%, { gk-line((0mm, 2mm), (7mm, 2mm), 0.9pt + ink); gk-line((3.5mm, 0mm), (3.5mm, 4mm), 0.9pt + ink) })
  text(size: size)[ Without a dot, they only cross.]
})

// ---------- one gate by itself ----------
#let logic-gate(kind, n: auto, ins: auto, out: "Q", u: 1mm, named: false, letter: none, values: (:), ask: (), lead: 5) = {
  let n = if ins != auto { ins.len() } else if n != auto { n } else if kind == "NOT" { 1 } else { 2 }
  let ins = if ins == auto { ("A", "B", "C", "D").slice(0, n) } else { ins }
  let (w, h) = gate-size(kind, n)
  let lw = if ins.any(x => x != "") { 4 } else { 0.5 }
  let rw = if out != "" { 4 } else { 0.5 }
  let hh = calc.max(h, 8)
  let pins = gate-pin.at(str(n))
  let y(i) = (hh / 2 + pins.at(i)) * u
  box(width: (lw + lead + w + lead + rw) * u, height: hh * u, baseline: 42%, {
    for i in range(n) { gk-line((lw * u, y(i)), ((lw + lead + if letter == none { gate-reach(kind, n, i) } else { 0 }) * u, y(i)), 0.9pt + ink) }
    gk-line(((lw + lead + w - 0.1) * u, hh / 2 * u), ((lw + lead + w + lead) * u, hh / 2 * u), 0.9pt + ink)
    gk-at((lw + lead) * u, (hh - h) / 2 * u, if letter == none { gate-shape(kind, n: n, u: u, named: named) } else { gate-box(letter, w, h, u: u) })
    for (i, a) in ins.enumerate() {
      gk-at(0mm, y(i) - 2 * u, box(width: (lw - 0.9) * u, height: 4 * u, align(right + horizon, gk-letter(a, u: u, size: 9.6pt))))
      if a in values { gk-mid((lw + lead / 2 - 0.2) * u, y(i), 3.5 * u, 3.5 * u, logic-value(values.at(a), u: u)) } else if a in ask { gk-mid((lw + lead / 2 - 0.2) * u, y(i), 4.2 * u, 3.5 * u, write-box(w: 4.2, h: 3.5, u: u)) }
    }
    gk-at((lw + 2 * lead + w + 0.9) * u, hh / 2 * u - 2 * u, box(height: 4 * u, align(left + horizon, gk-letter(out, u: u, size: 9.6pt))))
    if out in values { gk-mid((lw + lead + w + lead / 2) * u, hh / 2 * u, 3.5 * u, 3.5 * u, logic-value(values.at(out), u: u)) } else if out in ask { gk-mid((lw + lead + w + lead / 2) * u, hh / 2 * u, 4.4 * u, 4.4 * u, write-box(w: 4.4, h: 4.4, u: u)) }
  })
}
// a row of shapes, each over its name, or over a line to write its name on. names: a list leaves only those printed
#let gate-chart(kinds, names: true, letters: false, u: 1mm, cell-w: 1fr, size: 9pt) = grid(columns: (cell-w,) * kinds.len(), align: center + bottom, row-gutter: 1.6mm,
  ..kinds.map(k => logic-gate(k, ins: ("",) * if k == "NOT" { 1 } else { 2 }, out: "", u: u, lead: 3)),
  ..kinds.enumerate().map(((i, k)) => [#if letters { cond([ABCDEFG].text.at(i) + "  ", weight: 800, size: size) }#if names == true or (type(names) == array and k in names) { cond(k, weight: 700, size: size) } else { box(width: 15mm, height: 5mm, baseline: 15%, stroke: (bottom: 0.7pt + ink)) }]))

// ---------- a truth table ----------
#let logic-table(t, blank: (), cells: (), pen: (), mark: (), split: 1, words: (:), count: false, h: 5.8mm, in-w: 7.4mm, out-w: auto, size: 9.8pt) = context {
  let c = blocks.at(blk.get())
  let n-in = t.in.len()
  let heads = t.in + t.cols
  let total = t.rows.len()
  let per = calc.ceil(total / split)
  let empty(r, i) = i >= n-in and (blank == "all" or heads.at(i) in blank) or cells.any(x => x.at(0) == r and x.at(1) == heads.at(i))
  let widths = heads.enumerate().map(((i, x)) => if i < n-in { in-w } else if out-w != auto { out-w } else { calc.max(9mm, measure(cond(x, weight: 700, size: 8.6pt, track: 0em)).width + 3.4mm) })
  let half(k) = table(columns: if count { (6mm,) } else { () } + widths, rows: (auto,) + (h,) * per, align: center + horizon, inset: (x: 1mm, y: 0.8mm),
    stroke: (x, y) => {
      let x = if count { x - 1 } else { x }
      if x < 0 { none } else { (top: if y <= 1 { 0.9pt + ink } else { 0.5pt + rule-grey }, bottom: 0.9pt + ink, left: if x == 0 or x == n-in { 0.9pt + ink } else { 0.5pt + rule-grey }, right: 0.9pt + ink) }
    },
    fill: (x, y) => {
      let x = if count { x - 1 } else { x }
      if x < 0 { none } else if y == 0 { pale } else if (k * per + y - 1) in mark { c.tint } else { none }
    },
    ..if count { ([],) } else { () },
    ..heads.map(x => { set par(leading: 0.3em); v(0.5mm, weak: false); cond(x, weight: 700, size: if x.len() > 2 { 8.6pt } else { 9.6pt }, track: 0em); if x in words { linebreak(); text(size: 7pt, fill: soft-ink, words.at(x)) }; v(0.3mm, weak: false) }),
    ..range(k * per, calc.min((k + 1) * per, total)).map(r => (
      ..if count { (text(size: 7.4pt, fill: soft-ink, str(r)),) } else { () },
      ..t.rows.at(r).enumerate().map(((i, v)) => if empty(r, i) { [] } else if heads.at(i) in pen { hand(size: size, str(v)) } else { text(size: size, weight: if i >= n-in and v == 1 { 700 } else { 400 }, str(v)) }))).flatten())
  box(if split == 1 { half(0) } else { grid(columns: split, column-gutter: 6mm, ..range(split).map(half)) })
}

// ---------- a Karnaugh map ----------
#let group-strokes = (
  c => (paint: c.deep, thickness: 1.6pt),
  c => (paint: ink, thickness: 1.5pt, dash: (4.4pt, 2.4pt)),
  c => (paint: ink, thickness: 1.8pt, dash: ("dot", 2.2pt), cap: "round"),
  c => (paint: c.deep, thickness: 1.4pt, dash: (6pt, 2pt, 1.2pt, 2pt)),
)
#let logic-map(m, groups: auto, blank: false, cells: (), labels: true, numbers: false, pen: false, tags: true, letters: none, cw: 9.6mm, ch: 8.4mm, size: 11pt) = context {
  let c = blocks.at(blk.get())
  let groups = if groups == auto { m.at("groups", default: ()) } else { groups }
  let (nr, nc) = (m.rows.len(), m.cols.len())
  let (x0, y0) = (10mm, 9mm)
  let out = if groups.any(g => g.parts.any(q => q.at(4).len() > 0)) { 2mm } else { 0mm }
  let (w, h) = (nc * cw, nr * ch)
  let name(v) = v.join("")
  gk-fits(x0 + w + out + 0.4mm, "this map", box(width: x0 + w + out + 0.4mm, height: y0 + h + out + 0.4mm, {
    // the corner: which inputs stand at the side, which on top
    gk-line((2.6mm, 2.3mm), (x0, y0), 0.7pt + ink)
    gk-at(0mm, y0 - 4.3mm, box(width: 6mm, height: 4mm, align(center + horizon, gk-letter(name(m.side), size: 9.6pt))))
    gk-at(x0 - 4.4mm, 0mm, box(height: 4mm, align(left + horizon, gk-letter(name(m.top), size: 9.6pt))))
    for (k, l) in m.cols.enumerate() { gk-at(x0 + k * cw, y0 - 5.5mm, box(width: cw, height: 4.2mm, align(center + horizon, if labels { mono(l, size: 8.8pt, weight: 500) } else { box(width: 6mm, height: 3.6mm, stroke: (bottom: 0.7pt + ink)) }))) }
    for (r, l) in m.rows.enumerate() { gk-at(0mm, y0 + r * ch, box(width: x0 - 2mm, height: ch, align(right + horizon, if labels { mono(l, size: 8.8pt, weight: 500) } else { box(width: 6mm, height: 4mm, stroke: (bottom: 0.7pt + ink)) }))) }
    // the cells
    for r in range(nr) { for k in range(nc) {
      let (no, v) = m.cells.at(r).at(k)
      gk-at(x0 + k * cw, y0 + r * ch, box(width: cw, height: ch, fill: white, stroke: 0.6pt + concrete, {
        if numbers { place(bottom + right, dx: -0.7mm, dy: -0.6mm, text(size: 5.8pt, fill: soft-ink, str(no))) }
        if letters != none { place(top + left, dx: 0.8mm, dy: 0.7mm, text(size: 6pt, fill: soft-ink, letters.at(r * nc + k))) }
        if not blank and not cells.contains((r, k)) { align(center + horizon, if pen { hand(size: size, str(v)) } else { text(size: size, weight: if v == 1 { 700 } else { 400 }, fill: if v == 1 { ink } else { soft-ink }, str(v))}) }
      }))
    } }
    gk-at(x0, y0, rect(width: w, height: h, stroke: 1pt + ink))
    // the groups, each a little further in than the one before
    for (i, g) in groups.enumerate() {
      let in_ = (0.7 + 0.72 * calc.rem(i, 4)) * 1mm
      let st = group-strokes.at(calc.rem(i, 4))(c)
      for (j, q) in g.parts.enumerate() {
        let (r0, r1, k0, k1, open) = q
        let xa = if "left" in open { x0 - 1.5mm } else { x0 + k0 * cw + in_ }
        let xb = if "right" in open { x0 + w + 1.5mm } else { x0 + (k1 + 1) * cw - in_ }
        let ya = if "top" in open { y0 - 1.5mm } else { y0 + r0 * ch + in_ }
        let yb = if "bottom" in open { y0 + h + 1.5mm } else { y0 + (r1 + 1) * ch - in_ }
        let side(s) = if s in open { none } else { st }
        let r(a, b) = if a in open or b in open { 0mm } else { 2mm }
        gk-at(xa, ya, rect(width: xb - xa, height: yb - ya, stroke: (left: side("left"), right: side("right"), top: side("top"), bottom: side("bottom")),
          radius: (top-left: r("top", "left"), top-right: r("top", "right"), bottom-left: r("bottom", "left"), bottom-right: r("bottom", "right"))))
      }
    }
    if tags and groups.len() > 1 {
      for (i, g) in groups.enumerate() {
        // on top of all the lines: the number of a group sits on a corner of its line, another corner for each group, as
        // far as it has one
        let in_ = (0.7 + 0.72 * calc.rem(i, 4)) * 1mm
        let corners = (("left", "top"), ("right", "top"), ("left", "bottom"), ("right", "bottom"))
        let found = range(4).map(n => corners.at(calc.rem(n + i, 4))).map(k => g.parts.filter(q => k.all(s => s not in q.at(4))).map(q => (k, q))).sum().at(0, default: none)
        if found != none {
          let ((sx, sy), (r0, r1, k0, k1, open)) = found
          let tx = if sx == "left" { x0 + k0 * cw + in_ + 0.35mm } else { x0 + (k1 + 1) * cw - in_ - 0.35mm }
          let ty = if sy == "top" { y0 + r0 * ch + in_ + 0.35mm } else { y0 + (r1 + 1) * ch - in_ - 0.35mm }
          gk-mid(tx, ty, 2.6mm, 2.6mm, box(width: 2.6mm, height: 2.6mm, radius: 50%, fill: white, stroke: 0.6pt + ink, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 5.8pt, top-edge: "cap-height", bottom-edge: "baseline", str(g.at("tag", default: i + 1))))))
        }
      }
    }
  }))
}

// ---------- human gates ----------
// one player with a flag, seen from the front. (x, ground): the middle of the feet
#let flag-player(x, ground, u: 1mm, flag: 1, card: none, shirt: white) = context {
  let c = blocks.at(blk.get())
  for s in (-1, 1) { gk-at(x + s * 1.1 * u, ground - 5.6 * u, line(length: 5.6 * u, angle: 90deg, stroke: 1.1pt + ink)) }
  // the free arm, then the arm with the flag: up is a 1, down is a 0
  gk-line((x - 2.4 * u, ground - 12.2 * u), (x - 4 * u, ground - 7.6 * u), 1.3pt + ink)
  if flag == 1 {
    gk-line((x + 2.4 * u, ground - 12.2 * u), (x + 4.4 * u, ground - 16.6 * u), 1.3pt + ink)
    gk-line((x + 4.2 * u, ground - 15.4 * u), (x + 5 * u, ground - 24.2 * u), 1pt + ink)
    gk-at(x + 4.45 * u, ground - 24.2 * u, polygon(fill: c.deep, stroke: 0.8pt + ink, (0.55 * u, 0mm), (6.4 * u, 0.9 * u), (5.6 * u, 4.7 * u), (0.12 * u, 4.2 * u)))
  } else if flag == 0 {
    gk-line((x + 2.4 * u, ground - 12.2 * u), (x + 4.3 * u, ground - 8.2 * u), 1.3pt + ink)
    gk-line((x + 4 * u, ground - 9.4 * u), (x + 5.4 * u, ground - 0.9 * u), 1pt + ink)
    gk-at(x + 4.75 * u, ground - 5.2 * u, polygon(fill: white, stroke: 0.8pt + ink, (0mm, 0.1 * u), (5.6 * u, 0mm), (5.9 * u, 3.9 * u), (0.65 * u, 4.3 * u)))
  } else { gk-line((x + 2.4 * u, ground - 12.2 * u), (x + 4 * u, ground - 7.6 * u), 1.3pt + ink) }
  gk-at(x - 2.7 * u, ground - 13.2 * u, rect(width: 5.4 * u, height: 8 * u, radius: (top: 1.6 * u, bottom: 0.4 * u), fill: shirt, stroke: 0.8pt + ink))
  gk-at(x - 1.9 * u, ground - 17.2 * u, circle(radius: 1.9 * u, fill: white, stroke: 0.8pt + ink))
  if card != none {
    let words = cond(card, weight: 700, size: 6.6pt * (u / 1mm), track: 0em)
    let w = calc.max(8.4 * u, measure(words).width + 2 * u)
    gk-mid(x, ground - 9.2 * u, w, 4.6 * u, box(width: w, height: 4.6 * u, radius: 0.5 * u, fill: white, stroke: if card == "" { (paint: ink, thickness: 0.9pt, dash: (2pt, 1.6pt)) } else { 0.9pt + ink }, align(center + horizon, words)))
  }
}
#let human-gates(row, u: 1mm, pitch: 19, note-h: 5) = context {
  let c = blocks.at(blk.get())
  let place-of = (:)
  for (i, p) in row.enumerate() { place-of.insert(p.name, i) }
  let x(i) = (7 + i * pitch) * u
  let deep = calc.max(0, ..row.enumerate().map(((i, p)) => p.at("sees", default: ()).map(s => calc.abs(i - place-of.at(s)))).flatten())
  let ground = 26 * u
  let low = ground + (if deep == 0 { 1 } else { 4.6 + 3 * deep }) * u
  gk-fits((18.5 + (row.len() - 1) * pitch) * u, "this row of players", box(width: (18.5 + (row.len() - 1) * pitch) * u, height: low + 0.5mm, {
    gk-line((0mm, ground), ((18.5 + (row.len() - 1) * pitch) * u, ground), 0.9pt + ink)
    // who watches whom: an arrow under the ground, from the flag to the eyes that watch it
    for (i, p) in row.enumerate() {
      let seen = p.at("sees", default: ())
      for (k, s) in seen.enumerate() {
        let from = place-of.at(s)
        let side = if from < i { -1 } else { 1 }
        let xa = x(from) - side * 1.2 * u
        let xe = x(i) + side * (1.2 + 2 * (seen.len() - 1 - k)) * u
        let d = (4.4 + 2.9 * calc.abs(i - from)) * u
        gk-at(0mm, 0mm, curve(stroke: 1pt + c.deep, curve.move((xa, ground + 0.8 * u)), curve.cubic((xa, ground + d), (xe, ground + d), (xe, ground + 2.4 * u))))
        gk-at(xe - 0.9 * u, ground + 0.9 * u, polygon(fill: c.deep, (0.9 * u, 0mm), (1.8 * u, 1.9 * u), (0mm, 1.9 * u)))
      }
    }
    for (i, p) in row.enumerate() {
      let f = p.at("flag", default: none)
      flag-player(x(i), ground, u: u, flag: f, card: p.at("card", default: none), shirt: if p.at("sees", default: ()).len() > 0 { c.tint } else { white })
      gk-mid(x(i), ground - 19.5 * u, 6 * u, 4 * u, gk-letter(p.name, u: u, size: 9.6pt))
      if f == none { gk-mid(x(i) + 5.4 * u, ground - 21.2 * u, 4.8 * u, 4.8 * u, write-box(w: 4.8, h: 4.8, u: u)) }
    }
  }))
}

// ---------- a field to draw a circuit on ----------
#let logic-field(ins, outs, w: 80mm, h: 40mm, gap: 4mm) = {
  let (nx, ny) = (calc.floor((w - 18mm) / gap), calc.floor((h - 4mm) / gap))
  let (x0, y0) = ((w - nx * gap) / 2, (h - ny * gap) / 2)
  box(width: w, height: h, stroke: 0.8pt + ink, radius: 3pt, {
    for i in range(nx + 1) { for j in range(ny + 1) { gk-at(x0 + i * gap - 0.18mm, y0 + j * gap - 0.18mm, circle(radius: 0.18mm, fill: concrete)) } }
    let put(names, at-left) = for (i, v) in names.enumerate() {
      let y = y0 + calc.round((i + 0.5) * ny / names.len() ) * gap
      let l = gk-letter(v, size: 10.4pt)
      if at-left { gk-at(2.4mm, y - 2.2mm, box(width: x0 - 4mm, height: 4.4mm, align(right + horizon, l))); gk-line((x0 - 1.2mm, y), (x0 + gap, y), 0.9pt + ink) } else { gk-at(w - x0 + 1.8mm, y - 2.2mm, box(height: 4.4mm, align(left + horizon, l))); gk-line((w - x0 - gap, y), (w - x0 + 1.2mm, y), 0.9pt + ink) }
    }
    put(ins, true); put(outs, false)
  })
}

// ---------- algebra in signs ----------
#let logic-signs(pieces, size: 11pt) = {
  let one(p) = if type(p) == dictionary { box(stroke: (top: 0.7pt + ink), inset: (top: 1.3pt), outset: (x: -0.3pt), p.bar.map(one).join()) } else { text(font: "Fira Sans", size: size, top-edge: "cap-height", p) }
  box(pieces.map(one).join())
}
