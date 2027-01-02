// Two sets as two circles, drawn from data, and the three signs for sets. Nothing here knows a right answer: the data comes
// from the script that writes the numbers of a flat.
//
//   #import "../circles.typ": circles, set-of, with-signs
//   #show: with-signs                                       once at the head of the pages: ∪, ∩ and ⊆ in our own font
//   #circles(D.worked)                                      the two circles, from data
//   #circles((fill: ("both",), small: true))                a small sign for one operation
//   #set-of(D.worked.both)                                  {25, 47, 63}, and {     } for an empty list
//
// `circles(d)`: a dictionary, the same as on the site. Every key may be left out.
//   names    ("phone", "backup")     the name over each circle, the first at the left
//   first, both, second              lists of items: only in the first circle, in both, only in the second. Numbers or words
//   fill     ("both",)               the parts that are shaded, with a tint and with lines that read in grey: first, both, second
//   ask      (first: 3, both: 3, second: 3)    so many lines to write on in a part, in place of items. All have one length, and
//                                    each end stays 1 mm or more away from the circles
//   inside   true                    the first circle lies in the second. Then every item of the first is in `both`, and
//                                    `first` stays empty
//   small    true                    a sign of 16 x 10.6 mm for a table: no names and no items
// Options of the function, for print only
//   r        20                      the radius in mm. The middles stand one radius apart, so that the three parts are
//                                    equally wide on the middle line: 20 mm each
//   size     10pt                    the size of the items; step: 7.5 is the way from one item to the next, in mm
// SIZES, in mm: 3r wide, and 2r + 5.6 high with names (61 x 46 for r: 20), plus 1 for the edge.
// Everything can be read in black and white: a shaded part has lines across it, and never a colour alone.
#import "theme.typ": *

// ∪, ∩ and ⊆ are not in Fira Sans. tools/make-signs.py draws them for the books and for the site
#let with-signs(body) = {
  show regex("[∪∩⊆]"): set text(font: "SSBD Signs")
  body
}
// a set in its brackets: {25, 47, 63}. It may break into the next line between two items
#let set-of(items) = if items.len() == 0 [{ }] else [{#items.map(x => if type(x) == content { x } else { str(x) }).join(", ")}]

// the points of an arc, from angle a to angle b, clockwise on the page (0 is at the right, 90 at the foot)
#let ci-arc(cx, cy, r, a, b, n: 40) = range(n + 1).map(i => {
  let t = (a + (b - a) * i / n) * 1deg
  (cx + r * calc.cos(t), cy + r * calc.sin(t))
})
// Slanting lines across a part, for a tint that also reads in grey: for each line the stretches that lie in the part.
// They are worked out and drawn one by one, because a pattern of tiles shows its seams in some readers of PDFs
#let ci-lines(part, A, B, inside, gap) = {
  // where the line with this offset runs through a circle, as two places along the line, or none
  let through(p, k) = {
    let off = k - (p.x + p.y) / calc.sqrt(2)
    if calc.abs(off) >= p.r { return none }
    let (half, mid) = (calc.sqrt(p.r * p.r - off * off), (p.x - p.y) / calc.sqrt(2))
    (mid - half, mid + half)
  }
  let made = ()
  let k = calc.min(A.x + A.y, B.x + B.y) / calc.sqrt(2) - calc.max(A.r, B.r) + gap / 2
  while k < calc.max(A.x + A.y, B.x + B.y) / calc.sqrt(2) + calc.max(A.r, B.r) {
    let (a, b) = (through(A, k), through(B, k))
    let (one, other) = if part == "second" { (b, a) } else { (a, b) }
    if part == "both" and inside { if a != none { made.push((k, ..a)) } }
    else if part == "both" {
      if a != none and b != none and calc.max(a.at(0), b.at(0)) < calc.min(a.at(1), b.at(1)) { made.push((k, calc.max(a.at(0), b.at(0)), calc.min(a.at(1), b.at(1)))) }
    } else if one != none {
      if other == none or other.at(1) <= one.at(0) or other.at(0) >= one.at(1) { made.push((k, ..one)) } else {
        if other.at(0) > one.at(0) { made.push((k, one.at(0), other.at(0))) }
        if other.at(1) < one.at(1) { made.push((k, other.at(1), one.at(1))) }
      }
    }
    k += gap
  }
  // from the place along a line back to x and y
  let point(k, t) = ((k + t) / calc.sqrt(2) * 1mm, (k - t) / calc.sqrt(2) * 1mm)
  made.map(((k, from, to)) => (point(k, from), point(k, to)))
}

#let circles(d, r: 20, size: 10pt, step: 7.5) = context {
  let c = blocks.at(blk.get())
  let get(key, other) = d.at(key, default: other)
  let (small, inside) = (get("small", false), get("inside", false))
  let r = if small { 5 } else { r }
  let names = if small { (none, none) } else { get("names", (none, none)) }
  let head = if names.any(x => x != none) { 5.6 } else { 0 }
  let edge = 0.5
  // the two middles and the two radii. Inside: the first circle is smaller and stands a little to the left
  let (w, h) = (if inside { 2 * r } else { 3 * r }, 2 * r)
  let y = edge + head + r
  let A = if inside { (x: edge + 0.74 * r, y: y, r: 0.62 * r) } else { (x: edge + r, y: y, r: r) }
  let B = if inside { (x: edge + r, y: y, r: r) } else { (x: edge + 2 * r, y: y, r: r) }
  let arc(p, a, b) = ci-arc(p.x, p.y, p.r, a, b)
  // the three parts as outlines. The circles cross at 60 degrees over and under the line between the middles
  let parts = if inside {
    (both: arc(A, 0, 360), second: arc(B, 0, 360) + arc(A, 360, 0))
  } else {
    (first: arc(A, 60, 300) + arc(B, 240, 120), both: arc(A, -60, 60) + arc(B, 120, 240), second: arc(B, -120, 120) + arc(A, 60, -60))
  }
  let middle = if inside { (both: A.x, second: A.x + A.r + (B.x + B.r - A.x - A.r) / 2) } else { (first: edge + 0.5 * r, both: edge + 1.5 * r, second: edge + 2.5 * r) }
  let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
  let centred(x, y, body) = at(x - 20, y - 5, box(width: 40mm, height: 10mm, align(center + horizon, body)))
  box(width: (w + 2 * edge) * 1mm, height: (h + head + 2 * edge) * 1mm, {
    for part in get("fill", ()) {
      let shape = parts.at(part).map(p => (p.at(0) * 1mm, p.at(1) * 1mm))
      place(polygon(fill: c.tint, ..shape))
      for (from, to) in ci-lines(part, A, B, inside, if small { 0.95 } else { 1.7 }) { place(line(start: from, end: to, stroke: (if small { 0.65pt } else { 0.55pt }) + c.deep)) }
    }
    for p in (A, B) { at(p.x - p.r, p.y - p.r, circle(radius: p.r * 1mm, stroke: (if small { 0.8pt } else { 1.1pt }) + ink)) }
    for (p, name) in (A, B).zip(names) {
      if name != none {
        // over its circle, a little to the outside, so that two long names keep apart
        let x = if inside { p.x } else if p.x == A.x { p.x - 0.12 * r } else { p.x + 0.12 * r }
        if inside and p.r == A.r { centred(x, p.y - p.r + 3.6, cond(name, weight: 700, size: 8.6pt)) } else { centred(x, edge + head - 2.9, cond(name, weight: 700, size: 9.4pt)) }
      }
    }
    if not small {
      for (part, x) in middle {
        let items = get(part, ())
        // the name of an inner circle stands inside it, so its items move down and closer together
        let named = inside and part == "both" and names.at(0) != none
        let low = if named { y + 2.6 } else { y }
        let way = if named { calc.min(step, 6.2) } else { step }
        for (i, item) in items.enumerate() { centred(x, low + (i - (items.len() - 1) / 2) * way, text(size: size, if type(item) == content { item } else { str(item) })) }
        let n = get("ask", (:)).at(part, default: 0)
        let rows = range(n).map(i => low + (i - (n - 1) / 2) * (step + 0.5) + 1.8)
        // how far a circle reaches to each side of its middle at this height
        let reach(p, q) = if calc.abs(q - p.y) < p.r { calc.sqrt(p.r * p.r - calc.pow(q - p.y, 2)) } else { 0 }
        let free(q) = {
          let (a, b) = (reach(A, q), reach(B, q))
          let (left, right) = if part == "both" { (if inside { A.x - a } else { B.x - b }, A.x + a) } else if part == "first" { (A.x - a, B.x - b) } else { (A.x + a, B.x + b) }
          calc.min(x - left, right - x) - 1
        }
        let half = calc.min(0.31 * r, ..rows.map(free))
        for q in rows { at(x - half, q, line(length: 2 * half * 1mm, stroke: 0.7pt + ink)) }
      }
    }
  })
}
