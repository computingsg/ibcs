// Two small drawings for Blk 3 Level 4 (w151, a first version that works). Both read in grey, and no number of an answer stands in them.
// 1. squares(d): a map cut into squares, with dots, letters and a cross for "you". All places in metres from the corner at the top left.
//    (cols: 6, rows: 5, metres: 100, cell: 11mm, you: (210, 240), dots: ((282, 270, "P"), (60, 440)), say: "100 metres")
// 2. field(d): points between two axes. (x: (15, 23), y: (6, 11), every: (1, 1), size: (66mm, 42mm), names: ("length in cm", "width in cm"),
//    points: ((16, 7), ...), pad: (0, 0), down: false, x-words: none, y-words: none). pad: how far the frame stands outside the first and last line,
//    in the units of the axes; down: true lets y grow downwards (a timetable).
#let F = "Fira Sans"
#let squares(d) = {
  let c = d.at("cell", default: 11mm); let m = d.at("metres", default: 100); let W = c * d.cols; let H = c * d.rows; let at(p) = (p.at(0) / m * c, p.at(1) / m * c)
  box(width: W + 6mm, height: H + 11mm, {
    for i in range(d.cols) { place(dx: 6mm + c * i, dy: 0mm, box(width: c, height: 5mm, align(center + horizon, text(font: F, size: 8pt, weight: 600, str.from-unicode(65 + i))))) }
    for j in range(d.rows) { place(dx: 0mm, dy: 5mm + c * j, box(width: 5mm, height: c, align(center + horizon, text(font: F, size: 8pt, weight: 600, str(j + 1))))) }
    for i in range(d.cols + 1) { place(dx: 6mm + c * i, dy: 5mm, line(angle: 90deg, length: H, stroke: if i in (0, d.cols) { 0.9pt } else { 0.5pt + luma(150) })) }
    for j in range(d.rows + 1) { place(dx: 6mm, dy: 5mm + c * j, line(length: W, stroke: if j in (0, d.rows) { 0.9pt } else { 0.5pt + luma(150) })) }
    for p in d.dots { let (x, y) = at(p); place(dx: 6mm + x - 1mm, dy: 5mm + y - 1mm, circle(radius: 1mm, fill: black)); if p.len() > 2 { place(dx: 6mm + x + 1.5mm, dy: 5mm + y - 1.6mm, text(font: F, size: 8.5pt, weight: 700, p.at(2))) } }
    let (x, y) = at(d.you); for a in (45deg, -45deg) { place(dx: 6mm + x - 1.6mm, dy: 5mm + y - if a > 0deg { 1.6mm } else { -1.6mm }, line(angle: a, length: 4.5mm, stroke: 1.5pt)) }
    place(dx: 6mm + x + 2mm, dy: 5mm + y - 4.2mm, text(font: F, size: 8pt, weight: 600, "you"))
    place(dx: 6mm, dy: 5mm + H + 2.4mm, line(length: c, stroke: 1.2pt)); place(dx: 6mm + c + 1.5mm, dy: 5mm + H + 0.9mm, text(font: F, size: 8pt, d.at("say", default: "100 metres")))
  })
}
#let field(d) = {
  let (w, h) = d.at("size", default: (66mm, 42mm)); let (x0, x1) = d.x; let (y0, y1) = d.y; let (ex, ey) = d.at("every", default: (1, 1)); let (px, py) = d.at("pad", default: (0, 0)); let down = d.at("down", default: false)
  let X(x) = (x - x0 + px) / (x1 - x0 + 2 * px) * w; let Y(y) = { let v = (y - y0 + py) / (y1 - y0 + 2 * py) * h; if down { v } else { h - v } }
  let L = 13mm; let top = if down { 9mm } else { 2mm }; let n = int((x1 - x0) / ex); let k = int((y1 - y0) / ey)
  box(width: L + w + 4mm, height: top + h + if down { 2mm } else { 10mm }, {
    for i in range(n + 1) { let x = x0 + ex * i; place(dx: L + X(x), dy: top, line(angle: 90deg, length: h, stroke: 0.4pt + luma(190))); let s = if d.at("x-words", default: none) != none { d.x-words.at(i) } else { str(x) }; place(dx: L + X(x) - 6mm, dy: if down { top - 4.4mm } else { top + h + 1mm }, box(width: 12mm, align(center, text(font: F, size: 7.5pt, s)))) }
    for j in range(k + 1) { let y = y0 + ey * j; place(dx: L, dy: top + Y(y), line(length: w, stroke: 0.4pt + luma(190))); let s = if d.at("y-words", default: none) != none { d.y-words.at(j) } else { str(y) }; place(dx: 0mm, dy: top + Y(y) - 1.5mm, box(width: L - 1.5mm, align(right, text(font: F, size: 7.5pt, s)))) }
    place(dx: L, dy: top, rect(width: w, height: h, stroke: 0.9pt))
    for p in d.points { place(dx: L + X(p.at(0)) - 1.1mm, dy: top + Y(p.at(1)) - 1.1mm, circle(radius: 1.1mm, fill: black)) }
    let (a, b) = d.names; place(dx: L, dy: if down { 0mm } else { top + h + 5mm }, box(width: w, align(center, text(font: F, size: 8pt, weight: 600, a)))); if b != none { place(dx: 0mm, dy: top, box(width: 4mm, height: h, align(center + horizon, rotate(-90deg, reflow: true, text(font: F, size: 8pt, weight: 600, b))))) }
  })
}
