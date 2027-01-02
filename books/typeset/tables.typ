// Databases drawn from data: a table with its keys, a schema in one line, SQL with line numbers, an entity relationship
// diagram, a join, a star and what hangs on what. Made for Blk 3. The manual of each part stands over it.
//
//   #import "../tables.typ": *      BEFORE  #import "../flat.typ": *     it brings the theme with it, and the kit of a flat has its own `part`
//
// 1. table-of(d)      a table: #table-of((name: "Copy", cols: ("_copy_id", "card_no*", "state"), rows: ((101, "007", "good"),)))
// 2. rel(...)         Copy(copy_id, card_no*, state) in a line of text
// 3. sql(code)        a listing;  sq(code)  SQL in a sentence;  sql-lines(clauses)  ruled lines for a query by hand
// 4. er(d)            boxes and links, with crow's feet or with diamonds
// 5. join-of(d)       two tables, the lines between their rows, and the result
// 6. star-schema()    a table of facts and the tables round it, as a dictionary for er
// 7. depends(d)       the columns of a table, and which of them decide which
//    db-item(it)      any of them from one item, (p: "table", ...), as the site takes it: table, er, star, join, depends
//
// A COLUMN is a word or a dictionary. In a word a low line in front says "in the primary key" and a star behind it "foreign key":
// "_copy_id", "card_no*", "_card_no*", "state". The dictionary: (id: "card_no", key: "fk", to: "Card", type: "CHAR(3)", align: "right"),
// with the key "pk", "fk", "pk fk" or "uq". In the JSON of a data script both look the same, with braces.
// A VALUE is a text, a number, true or false. none (null in JSON) prints NULL, "" prints nothing.
// NOTHING HERE KNOWS A RIGHT ANSWER. A place to write is named in `ask`, and what belongs there does not stand in the data.
// A key is told by the letters on its tag and by a line under its name, and every picture can be read in grey. No letter is smaller than 7 pt.
// Every picture is as wide as its words. One that is wider than its place stops the build and says by how much.
// For planning a page #table-size(d), #join-size(d) and #depends-size(d) print the size in mm, and er-size(d) gives it.
// The names that begin with db-, tb-, er-, jn- and dp- are for this file only, except er-size and er-flaws.
#import "theme.typ": *

// ---------- small things ----------
#let db-list(v) = if v == none or v == false { () } else if type(v) == array { v } else { (v,) }
#let db-at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let db-box(x, y, w, h, body, align-to: left + horizon) = db-at(x, y, box(width: w * 1mm, height: h * 1mm, align(align-to, body)))
#let db-line(p, q, stroke) = place(top + left, line(start: (p.at(0) * 1mm, p.at(1) * 1mm), end: (q.at(0) * 1mm, q.at(1) * 1mm), stroke: stroke))
#let db-dots = (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))
#let db-fits(w, what, body, help: "fewer columns, smaller letters (size), or widths by hand") = layout(size => {
  assert(w * 1mm <= size.width + 0.3mm, message: what + " is " + repr(calc.round(w, digits: 1)) + " mm wide, and its place " + repr(calc.round(size.width / 1mm, digits: 1)) + " mm: " + help)
  body
})
#let db-word(body, size: 8pt, weight: 500, fill: ink) = cond(body, weight: weight, size: size, fill: fill, track: 0em)
#let db-letter(l, c, r: 1.85) = box(width: 2mm * r, height: 2mm * r, radius: 50%, fill: white, stroke: 0.8pt + c.deep, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7pt, fill: c.deep, top-edge: "cap-height", bottom-edge: "baseline", l)))
// the tag of a key: PK on black, FK in a frame. They are told apart in grey, and by their letters
#let key-tag(k, size: 7pt) = {
  let said = (pk: "PK", fk: "FK", uq: "UQ").at(k)
  box(height: 3mm, inset: (x: 0.7mm), radius: 0.5mm, fill: if k == "pk" { ink } else { white }, stroke: 0.6pt + ink, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: size, fill: if k == "pk" { white } else { ink }, top-edge: "cap-height", bottom-edge: "baseline", said)))
}

// a column from a word or a dictionary: see the head of this file
#let col-of(x) = if type(x) == dictionary { x } else if x == none { (id: none) } else {
  let (pk, fk) = (x.starts-with("_"), x.ends-with("*"))
  let id = x.slice(if pk { 1 } else { 0 }, if fk { -1 } else { x.len() })
  (id: id, ..if pk or fk { (key: (if pk { ("pk",) } else { () } + if fk { ("fk",) } else { () }).join(" ")) })
}
#let keys-of(c) = { let k = c.at("key", default: none); if k == none { () } else if type(k) == array { k } else { k.split(" ").filter(x => x != "") } }

// ---------- 1. a table with its keys ----------
// #table-of((name: "Copy", sub: "6 of 14 rows", cols: ("_copy_id", "card_no*", "owner*", "state"), rows: ((101, "007", 1, "good"), ...), ask: ("r1c4",)))
//   name, sub     on the black bar, at its left and right; without a name there is no bar
//   cols, rows    every row has one value for each column. Numbers in a column without a key stand at the right
//   ask           places to write       mark   places with a thick ring       on   places that are taken: tint, bold, an arrow at a whole row
//   new, gone     rows that came in (a plus) and that went out (a minus, struck through)
//     a place     "r2c3" a cell · "r2" a row · "c3" a column · "h3" the name of column 3 · "k3" its tag · "keys" all tags · "name" the name of the table · "rows" all cells
//   letters       true: A, B, C at the left of the rows, or a list of your own (none leaves one out)
//   types         true: the types in a third line of the head; a column with type: none gets a line to write on       keys: false   no tags, no line under a name
//   more          a last line: true for "and so on", or your words       groups   (("giver", 9, 11),): a word over the columns 9 to 11
//   size: 8 pt    pad: 1.5 mm beside a value       w   the table fills so many mm       widths   by hand, none for a column that finds its own
//   Height: 4.8 for the bar + 4 for tags (6 to write) + 4 for names (4.8 without tags, 6.6 to write) + 3.9 for types + 4.7 for a row (6.6 to write) + 4.2 for `more`
// what stands in a cell, as it is printed
#let db-value(v, size, bold: false, fill: ink) = {
  let w = if bold { 700 } else { 500 }
  if v == none { text(font: "Fira Mono", size: 7pt, fill: if fill == ink { soft-ink } else { fill }, "NULL") }
  else if type(v) == bool { db-word(size: size, weight: w, fill: fill, if v { "TRUE" } else { "FALSE" }) }
  else if type(v) == content { v }
  else { db-word(size: size, weight: w, fill: fill, str(v)) }
}
// "r3c2" -> (3, 2), "r3" -> (3, 0), "c2" -> (0, 2), "h2" -> the head, "k2" -> the tag, "name"
#let db-place(s) = {
  let m = s.match(regex("^r(\d+)c(\d+)$"))
  if m != none { return (kind: "cell", r: int(m.captures.at(0)), c: int(m.captures.at(1))) }
  let m = s.match(regex("^([rchk])(\d+)$"))
  if m != none { let n = int(m.captures.at(1)); return (r: (kind: "row", r: n, c: 0), c: (kind: "col", r: 0, c: n), h: (kind: "head", r: 0, c: n), k: (kind: "key", r: 0, c: n)).at(m.captures.at(0)) }
  assert(s in ("name", "keys", "rows"), message: "no such place in a table: " + repr(s))
  (kind: s, r: 0, c: 0)
}
// every measure of a table, in mm. It asks for the widths of words, so it stands in a context
#let tb-plan(d) = {
  let get(k, usual) = d.at(k, default: usual)
  let tb-pad = get("pad", 1.5)
  let size = get("size", 8) * 1pt
  assert(size >= 7pt, message: "the letters of a table are 7 pt or larger: " + repr(get("name", "a table")) + " has " + repr(size))
  let head-size = calc.max(7pt, size - 0.6pt)
  let cols = d.cols.map(col-of)
  let (n, rows) = (cols.len(), get("rows", ()))
  for (i, r) in rows.enumerate() { assert(r.len() == n, message: "row " + str(i + 1) + " of " + repr(get("name", "a table")) + " has " + str(r.len()) + " values for " + str(n) + " columns") }
  let asks = db-list(get("ask", none)).map(db-place)
  let asked(kind, r, c) = asks.any(p => p.kind == kind and p.r == r and p.c == c)
  let open(r, c) = asked("cell", r, c) or asked("row", r, 0) or asked("col", 0, c) or asks.any(p => p.kind == "rows")
  for p in asks + db-list(get("mark", none)).map(db-place) + db-list(get("on", none)).map(db-place) + db-list(get("gone", none)).map(db-place) {
    assert(p.r <= rows.len() and p.c <= n, message: repr(get("name", "the table")) + " has " + str(rows.len()) + " rows and " + str(n) + " columns: there is no place r" + str(p.r) + "c" + str(p.c))
  }
  let tags = cols.any(c => keys-of(c).len() > 0) or asks.any(p => p.kind in ("key", "keys"))
  if get("keys", true) == false { tags = false }
  let types = get("types", false)
  let mm(x) = x / 1mm
  let number(j) = { let vs = rows.enumerate().map(((i, r)) => r.at(j)).filter(v => v != none and v != ""); vs.len() > 0 and vs.all(v => type(v) in (int, float)) and keys-of(cols.at(j)).len() == 0 }
  let hands = get("widths", none)
  let widths = range(n).map(j => {
    if hands != none and hands.at(j) != none { return hands.at(j) }
    let c = cols.at(j)
    let w = if c.id == none or asked("head", 0, j + 1) { 15 } else { mm(measure(mono(size: head-size, weight: 700, c.id)).width) }
    let t = if not tags { 0 } else if asks.any(p => p.kind == "keys") or asked("key", 0, j + 1) { 8.4 } else { keys-of(c).map(k => mm(measure(key-tag(k)).width) + 0.8).sum(default: 0) }
    let y = if types and "type" in c and c.type != none { mm(measure(mono(size: 7pt, c.type)).width) } else if types and "type" in c { 15 } else { 0 }
    let cells = rows.enumerate().map(((i, r)) => if open(i + 1, j + 1) { 10 } else if r.at(j) == none or type(r.at(j)) != content { mm(measure(db-value(r.at(j), size, bold: true)).width) } else { mm(measure(r.at(j)).width) })
    calc.max(w, t, y, ..cells) + 2 * tb-pad + 0.2
  })
  // a table that is to fill a width shares what is left over among its columns
  let w = get("w", none)
  if w != none {
    let have = widths.sum()
    assert(have <= w + 0.3, message: repr(get("name", "the table")) + " needs " + repr(calc.round(have, digits: 1)) + " mm, and w gives it " + repr(w))
    widths = widths.map(x => x + (w - have) / n)
  }
  let (row, write) = (get("row", 4.7), get("write", 6.6))
  let heights = rows.enumerate().map(((i, r)) => {
    let h = calc.max(row, ..range(n).map(j => if open(i + 1, j + 1) { write } else if type(r.at(j)) in (str, content) and hands != none { mm(measure(box(width: (widths.at(j) - 2 * tb-pad) * 1mm, { set par(leading: 0.42em); db-value(r.at(j), size) })).height) + 1.9 } else { 0 }))
    h
  })
  let named = get("name", none) != none or asks.any(p => p.kind == "name")
  let signs = db-list(get("on", none)).any(x => x.starts-with("r") and not x.contains("c")) or db-list(get("new", none)).len() > 0 or db-list(get("gone", none)).len() > 0
  let letters = get("letters", false)
  let lead = if letters != false { 5 } else { 0 } + if signs { 3.6 } else { 0 }
  let top = if named { if asks.any(p => p.kind == "name") { 6.6 } else { 4.8 } } else { 0 }
  let tag-h = if tags { if asks.any(p => p.kind in ("key", "keys")) { 6 } else { 4 } } else { 0 }
  let name-h = if range(n).any(j => cols.at(j).id == none or asked("head", 0, j + 1)) { 6.6 } else if tags { 4 } else { 4.8 }
  let groups = get("groups", ())
  for g in groups { assert(g.at(1) >= 1 and g.at(1) <= g.at(2) and g.at(2) <= n, message: repr(get("name", "the table")) + " has " + str(n) + " columns, and the group " + repr(g.at(0)) + " goes from " + str(g.at(1)) + " to " + str(g.at(2))) }
  let group-h = if groups.len() > 0 { 4.2 } else { 0 }
  // a group is at least as wide as its word
  for g in groups { let (a, b) = (g.at(1) - 1, g.at(2)); let (have, need) = (widths.slice(a, b).sum(), mm(measure(db-word(size: 7.6pt, weight: 700, g.at(0))).width) + 2 * tb-pad); if need > have { for j in range(a, b) { widths.at(j) += (need - have) / (b - a) } } }
  let type-h = if types { if cols.any(c => "type" in c and c.type == none) { 6 } else { 3.9 } } else { 0 }
  let more = if get("more", false) == false { 0 } else { 4.2 }
  let y0 = top + group-h + tag-h + name-h + type-h
  let ys = (y0,)
  for h in heights { ys.push(ys.last() + h) }
  let xs = (lead,)
  for x in widths { xs.push(xs.last() + x) }
  (size: size, head-size: head-size, cols: cols, rows: rows, n: n, asks: asks, asked: asked, open: open, tags: tags, types: types, number: number, widths: widths, heights: heights,
    lead: lead, letters: letters, signs: signs, pad: tb-pad, top: top, groups: groups, group-h: group-h, tag-h: tag-h, name-h: name-h, type-h: type-h, more: more, y0: y0, ys: ys, xs: xs, w: xs.last(), h: ys.last() + more)
}
// the whole picture, with its left upper corner at (0, 0)
#let tb-draw(d, P, c) = {
  let get(k, usual) = d.at(k, default: usual)
  let (x0, w, tb-pad) = (P.lead, P.w - P.lead, P.pad)
  let top = P.top + P.group-h
  let (on, gone, new) = (db-list(get("on", none)).map(db-place), db-list(get("gone", none)).map(db-place), db-list(get("new", none)).map(db-place))
  let hit(list, r, c) = list.any(p => (p.kind == "cell" and p.r == r and p.c == c) or (p.kind == "row" and p.r == r) or (p.kind == "col" and p.c == c))
  // the grounds
  db-at(x0, 0, box(width: w * 1mm, height: P.h * 1mm, radius: 0.9mm, clip: true, fill: white, {
    if P.top > 0 {
      if (P.asked)("name", 0, 0) { db-line((1.5, P.top - 1.2), (w - 1.5, P.top - 1.2), db-dots) } else {
        db-at(0, 0, rect(width: w * 1mm, height: P.top * 1mm, fill: ink))
        db-box(tb-pad, 0, w - 2 * tb-pad, P.top, mono(size: 8pt, weight: 700, fill: white, d.name))
        if get("sub", none) != none { db-box(tb-pad, 0, w - 2 * tb-pad, P.top, align-to: right + horizon, db-word(size: 7pt, fill: white, d.sub)) }
      }
    }
    db-at(0, P.top, rect(width: w * 1mm, height: (P.y0 - P.top) * 1mm, fill: pale))
    for (i, h) in P.heights.enumerate() { for j in range(P.n) {
      if not (P.open)(i + 1, j + 1) and (hit(on, i + 1, j + 1) or hit(new, i + 1, j + 1)) { db-at(P.xs.at(j) - x0, P.ys.at(i), rect(width: P.widths.at(j) * 1mm, height: h * 1mm, fill: c.tint)) }
    } }
  }))
  // the head: the tags, the names, the types
  for (j, col) in P.cols.enumerate() {
    let (x, cw) = (P.xs.at(j) + tb-pad, P.widths.at(j) - 2 * tb-pad)
    let side = if col.at("align", default: none) != none { (left: left, right: right, center: center).at(col.align) } else if (P.number)(j) { right } else { left }
    if P.tags {
      if P.asks.any(p => p.kind == "keys") or (P.asked)("key", 0, j + 1) { db-at(x, top + 1, rect(width: 8mm, height: 4.6mm, radius: 0.5mm, fill: white, stroke: 0.7pt + ink)) }
      else { db-box(x, top + 0.7, cw + tb-pad, P.tag-h - 0.9, align-to: side + horizon, keys-of(col).map(k => key-tag(k)).join(h(0.8mm))) }
    }
    let y = top + P.tag-h
    if col.id == none or (P.asked)("head", 0, j + 1) { db-line((x - 0.3, y + P.name-h - 1.2), (x + cw + 0.3, y + P.name-h - 1.2), db-dots) }
    else {
      let said = mono(size: P.head-size, weight: 700, col.id)
      db-box(x, y, cw, P.name-h, align-to: side + horizon, if keys-of(col).contains("pk") and get("keys", true) and not P.asks.any(p => p.kind == "keys") and not (P.asked)("key", 0, j + 1) { underline(offset: 1.5pt, stroke: 0.7pt, said) } else { said })
    }
    if P.types and "type" in col {
      if col.type == none { db-line((x - 0.3, y + P.name-h + P.type-h - 1.1), (x + cw + 0.3, y + P.name-h + P.type-h - 1.1), db-dots) }
      else { db-box(x, y + P.name-h - 0.3, cw, P.type-h, align-to: side + horizon, mono(size: 7pt, fill: soft-ink, col.type)) }
    }
  }
  // the lines
  for j in range(1, P.n) { let inside = P.groups.any(g => g.at(1) <= j and j < g.at(2)); db-line((P.xs.at(j), if inside { top } else { P.top }), (P.xs.at(j), P.ys.last()), 0.5pt + rule-grey) }
  for g in P.groups {
    let (xa, xb) = (P.xs.at(g.at(1) - 1), P.xs.at(g.at(2)))
    db-box(xa, P.top + 0.2, xb - xa, P.group-h, align-to: center + horizon, db-word(size: 7.6pt, weight: 700, g.at(0)))
    db-line((xa + 0.8, top), (xb - 0.8, top), 0.7pt + soft-ink)
  }
  for i in range(1, P.rows.len()) { db-line((x0, P.ys.at(i)), (P.w, P.ys.at(i)), 0.5pt + rule-grey) }
  db-line((x0, P.y0), (P.w, P.y0), 0.8pt + ink)
  if P.more > 0 { db-line((x0, P.ys.last()), (P.w, P.ys.last()), 0.5pt + rule-grey) }
  // the rows
  for (i, r) in P.rows.enumerate() {
    let (y, h) = (P.ys.at(i), P.heights.at(i))
    let dead = hit(gone, i + 1, 0)
    for j in range(P.n) {
      let (x, cw) = (P.xs.at(j) + tb-pad, P.widths.at(j) - 2 * tb-pad)
      let col = P.cols.at(j)
      let side = if col.at("align", default: none) != none { (left: left, right: right, center: center).at(col.align) } else if (P.number)(j) { right } else { left }
      if (P.open)(i + 1, j + 1) { db-line((x - 0.3, y + h - 1.3), (x + cw + 0.3, y + h - 1.3), db-dots) }
      else { db-box(x, y, cw, h, align-to: side + horizon, { set par(leading: 0.42em); db-value(r.at(j), P.size, bold: hit(on, i + 1, j + 1) or hit(new, i + 1, j + 1), fill: if dead { soft-ink } else { ink }) }) }
    }
    if dead { db-line((x0 + 0.9, y + h / 2), (P.w - 0.9, y + h / 2), 0.9pt + ink) }
    if P.letters != false {
      let l = if type(P.letters) == array { P.letters.at(i, default: none) } else { "ABCDEFGHIJKLMNOPQRSTUVWXYZ".at(i) }
      if l != none { db-box(0, y, 4.2, h, db-letter(l, c)) }
    }
    if P.signs {
      let sx = P.lead - 3.3
      if hit(new, i + 1, 0) { db-box(sx, y, 2.9, h, align-to: center + horizon, text(font: "Fira Sans", weight: 700, size: 10pt, fill: c.deep, "+")) }
      else if dead { db-box(sx, y, 2.9, h, align-to: center + horizon, text(font: "Fira Sans", weight: 700, size: 10pt, fill: c.deep, "−")) }
      else if on.any(p => p.kind == "row" and p.r == i + 1) { db-at(sx + 0.5, y + h / 2 - 1.05, polygon(fill: c.deep, (0mm, 0mm), (1.9mm, 1.05mm), (0mm, 2.1mm))) }
    }
  }
  if P.more > 0 { db-box(x0 + tb-pad, P.ys.last(), w - 2 * tb-pad, P.more, db-word(size: 7.4pt, fill: soft-ink, if d.more == true { "and so on" } else { d.more })) }
  // the frame, and the rings over it
  db-at(x0, 0, rect(width: w * 1mm, height: P.h * 1mm, radius: 0.9mm, stroke: 0.9pt + ink))
  for p in db-list(get("mark", none)).map(db-place) {
    let (x, y, mw, mh) = if p.kind == "cell" { (P.xs.at(p.c - 1), P.ys.at(p.r - 1), P.widths.at(p.c - 1), P.heights.at(p.r - 1)) }
      else if p.kind == "row" { (x0, P.ys.at(p.r - 1), w, P.heights.at(p.r - 1)) }
      else if p.kind == "col" { (P.xs.at(p.c - 1), P.y0, P.widths.at(p.c - 1), P.ys.last() - P.y0) }
      else if p.kind == "head" { (P.xs.at(p.c - 1), P.top, P.widths.at(p.c - 1), P.y0 - P.top) }
      else { (x0, 0, w, P.top) }
    db-at(x + 0.15, y + 0.15, rect(width: (mw - 0.3) * 1mm, height: (mh - 0.3) * 1mm, radius: 1mm, stroke: 1.9pt + c.deep))
  }
}
#let table-of(d) = context {
  let c = blocks.at(blk.get())
  let P = tb-plan(d)
  db-fits(P.w, "the table " + repr(d.at("name", default: none)), box(width: P.w * 1mm, height: P.h * 1mm, tb-draw(d, P, c)))
}
// how wide and how high a table is, in mm: #table-size(d) prints it, for planning a page
#let table-size(d) = context { let P = tb-plan(d); [#calc.round(P.w, digits: 1) x #calc.round(P.h, digits: 1) mm] }

// ---------- 2. a schema in one line ----------
// #rel("Copy", "_copy_id", "card_no*", "owner*", "state")   Copy(copy_id, card_no*, owner*, state), with a line under copy_id
//   a name that is none is a line to write on, and a length sets how long that line is
// #rel(T.Copy)   the same from the dictionary of a table.    keys: false leaves the line and the stars out, for a learner to add them
#let rel(name, ..cols, keys: true, size: 8.8pt) = {
  let (name, cols) = if type(name) == dictionary { (name.at("name", default: none), name.cols) } else { (name, cols.pos()) }
  let gap(w) = box(width: w, height: 5mm, baseline: 18%, stroke: (bottom: 0.7pt + ink))
  let one(x) = if x == none { gap(20mm) } else if type(x) in (length, relative) { gap(x) } else if type(x) == content { x } else {
    let c = col-of(x)
    if c.id == none { gap(20mm) } else { let ks = if keys { keys-of(c) } else { () }; let said = mono(size: size, c.id); box(if ks.contains("pk") { underline(offset: 1.7pt, stroke: 0.8pt, said) } else { said } + if ks.contains("fk") { mono(size: size, "*") }) }
  }
  (if name == none { gap(24mm) } else if type(name) in (length, relative) { gap(name) } else { mono(size: size, weight: 700, name) }) + mono(size: size, "(") + cols.map(one).join(mono(size: size, ", ")) + mono(size: size, ")")
}

// ---------- 3. SQL ----------
// The colours of the kit's listings, by one rule for all statements: a word in capitals is a word of SQL and stands in bold, a text
// in single quotes is red, a note behind -- is grey. Three or more low lines are a place to write, as wide as they are
#let sql-parts(line) = {
  let (out, rest) = ((), line)
  let rules = (("note", regex("^--.*$")), ("text", regex("^'[^']*'")), ("gap", regex("^_{3,}")), ("name", regex("^[A-Za-z][A-Za-z0-9_]*")), ("other", regex("^[^A-Za-z'_-]+")), ("other", regex("^.")))
  while rest.len() > 0 {
    for (kind, rx) in rules {
      let m = rest.match(rx)
      if m != none {
        out.push((if kind == "name" { if m.text == upper(m.text) and m.text.len() > 1 { "word" } else { "name" } } else { kind }, m.text))
        rest = rest.slice(m.text.len())
        break
      }
    }
  }
  out
}
// a piece of SQL in a line of text: #sq("GROUP BY series")
#let sq(s, size: 8.8pt) = for (kind, t) in sql-parts(s) {
  if kind == "gap" { box(width: t.len() * 0.6 * size, height: 5mm, baseline: 18%, stroke: (bottom: 0.7pt + ink)) }
  else { mono(size: size, weight: if kind == "word" { 700 } else { 400 }, fill: if kind == "text" { rgb("#ab2a68") } else if kind == "note" { rgb("#6a6a75") } else { ink }, t) }
}
// #sql("SELECT title\nFROM Card;", title: "the first try", mark: (2,), ask: (3,))
//   mark   lines on a tint, with a bar at the left      ask    lines to write on, without their text       tags   ("2": "a"): a letter at the end of a line
//   start  the number of the first line       numbers: false leaves them out (one statement of one line)       row   the height of a line in mm: 3.7, and 6.4 where somebody writes
#let sql(code, title: none, width: 100%, size: 8.4pt, mark: (), ask: (), tags: (:), start: 1, numbers: true, row: auto) = context {
  let c = blocks.at(blk.get())
  let lines-of = if type(code) == array { code } else { code.split("\n") }
  let gap(i, l) = ask.contains(i + start) or l.contains("___")
  let h(i, l) = if row != auto { row } else if gap(i, l) { 6.4 } else { 3.7 }
  layout(place => {
  let have = (if type(width) == length { width } else { place.width * (width / 100%) }) - if numbers { 6.2mm + 10pt } else { 12pt } - if tags.len() > 0 { 4.6mm } else { 0mm } - if mark.len() > 0 { 1.4mm } else { 0mm }
  for (i, l) in lines-of.enumerate() { assert(l.clusters().len() * 0.6 * size <= have + 0.2mm, message: "line " + str(i + start) + " of the SQL has " + str(l.clusters().len()) + " letters, and there is room for " + str(calc.floor(have / (0.6 * size))) + ": " + l) }
  block(width: width, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
    if title != none { block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond(upper(title), weight: 700, size: 7.6pt, fill: white, track: 0.09em)) }
    block(width: 100%, inset: (left: if numbers { 5pt } else { 7pt }, right: 5pt, top: 4.5pt, bottom: 5pt), above: 0pt,
      grid(columns: (if numbers { 6.2mm } else { 0mm }, 1fr, if tags.len() > 0 { 4.6mm } else { 0mm }), rows: lines-of.enumerate().map(((i, l)) => h(i, l) * 1mm), align: (right + horizon, left + horizon, right + horizon),
        ..lines-of.enumerate().map(((i, l)) => {
          let n = i + start
          (
            if numbers { pad(right: 5pt, text(font: "Fira Mono", size: 7pt, fill: rgb("#6a6a75"), str(n))) },
            box(width: 100%, height: 100%, fill: if mark.contains(n) { c.tint } else { none }, stroke: if mark.contains(n) { (left: 2pt + c.deep) } else { none }, inset: (left: if mark.len() > 0 { 1.4mm } else { 0mm }),
              if ask.contains(n) { align(left + bottom, pad(bottom: 0.9mm, line(length: 100%, stroke: db-dots))) } else { align(left + horizon, sq(l, size: size)) }),
            if str(n) in tags { db-letter(str(tags.at(str(n))), c, r: 1.65) }
          )
        }).flatten()))
  })  })
}
// Ruled lines for a query written by hand, with the words of its clauses in front: #sql-lines(("SELECT", "FROM", "WHERE"), w: 120mm)
//   an entry   "SELECT"              the word, and a line behind it                none    a line without a word
//              ("FROM", "Card")      printed whole, with nothing to write          ("JOIN", none, "ON", none)    words and lines by turns; a length is a line of that length
//   gap: 7.4mm from line to line; numbers: true puts line numbers in front; end: true prints the semicolon at the end of the last line
#let sql-lines(clauses, w: 100%, gap: 7.4mm, size: 9pt, numbers: false, end: false) = block(width: w, above: 0.5em, below: 0.6em, breakable: false, stack(dir: ttb, spacing: 0mm,
  ..clauses.enumerate().map(((i, x)) => {
    let list = if type(x) == array { x } else if x == none or x == "" { (none,) } else { (x, none) }
    if end and i == clauses.len() - 1 { list.push(";") }
    box(width: 100%, height: gap, grid(columns: (if numbers { 6mm } else { 0mm },) + list.map(y => if y == none { 1fr } else if type(y) == length { y } else { auto }), column-gutter: (0mm,) + (1.6mm,) * (list.len() - 1), rows: (gap - 0.9mm,), align: left + bottom,
      if numbers { text(font: "Fira Mono", size: 7pt, fill: rgb("#6a6a75"), str(i + 1)) },
      ..list.map(y => if type(y) == str { sq(y, size: size) } else { line(length: 100%, stroke: db-dots) })))
  })))

// ---------- 4. entities and their links ----------
// #er((boxes: (Collector: (at: (0, 0), fields: ("_collector_id", "called")), Copy: (at: (64, 0), fields: ("_copy_id", "owner*"))),
//      links: ((a: "Collector", b: "Copy", at-a: "one", at-b: "none-many", say: "owns"),)))
//   boxes    by name, each with  at: its middle in mm, from any corner;  fields: its columns, without them a box with a name only;
//            w, h: a size by hand;  name: other words than its key, none for a line to write on
//   links    a, b: the names of two boxes;  at-a, at-b: the sign at each: "one" (one and only one), "none-one", "many" (one or more),
//            "none-many", "bar" and "foot" (only the larger number is told), "blank" (a dashed ring to draw in), none (a plain end);
//            say: a verb, read from a to b;  mark: a letter on the line;  hide: true leaves the line for the learner to draw;
//            side-a, side-b: "left", "right", "top", "bottom";  slide-a, slide-b: mm from the middle of that side;  bend: 0.5, where a line turns
//   ask      "l1a", "l1b" a sign · "l1say" a verb · "Copy" a name · "Copy.3" a field · "Copy.k3" a tag, "Copy.keys" all tags · "Copy.t3" a type
//   types    true: the type behind each field       keys: false   no tags       size: 7.6 pt
//   style    "crow", or "diamond": the verb in a diamond, with 1 and N (M and N) beside the lines
//   The build stops when a link names a box that is not there, a foreign key points at no column, a table has fewer foreign keys than links
//   that need one (unkeyed: true lets that pass), things touch, a line runs through a box, through words or on another line, or a sign has no
//   room. It says which (loose: true lets all of it pass). er-flaws(d) gives the sentences, er-size(d) the size.
//   Room: one 4.4 mm, many 5, with a ring 6.2, blank 8, in diamonds 7 each; a verb 3 mm and 1.33 for each letter
// The names stand in Fira Mono, and each of its letters is 0.6 em wide. So every width here is a sum, and site/tables.js gets the same one
#let er-mono(s, size) = s.clusters().len() * size * 0.6 * 0.3528
#let er-said(s) = s.clusters().len() * 8 * 0.47 * 0.3528
#let ER-ENDS = ("one", "none-one", "many", "none-many", "bar", "foot", "blank")
// one box: its rows and its size
#let er-box(name, b, d) = {
  let size = d.at("size", default: 7.6)
  let asks = db-list(d.at("ask", default: none))
  let asked(k) = asks.contains(name + k)
  let fields = b.at("fields", default: ()).map(col-of)
  let types = d.at("types", default: false)
  let all = asked(".keys")
  let keys = d.at("keys", default: true)
  let rows = fields.enumerate().map(((i, f)) => {
    let n = str(i + 1)
    let (no-name, no-key, no-type) = (f.id == none or asked("." + n), keys and (all or asked(".k" + n)), types and (asked(".t" + n) or ("type" in f and f.type == none)))
    (f: f, no-name: no-name, no-key: no-key, no-type: no-type, h: if no-name or no-type { 6.4 } else if no-key { 5.6 } else { 4.4 })
  })
  let tag-w = if not keys or rows.len() == 0 { 0 } else { calc.max(..rows.map(r => if r.no-key { 9 } else { keys-of(r.f).len() * 5.2 })) }
  let name-w = calc.max(0, ..rows.map(r => if r.no-name { 18 } else { er-mono(r.f.id, size) }))
  let type-w = if not types { 0 } else { calc.max(0, ..rows.map(r => if r.no-type { 17 } else if r.f.at("type", default: none) == none { 0 } else { er-mono(r.f.type, 7) })) }
  let title = b.at("name", default: name)
  let no-title = title == none or asked("")
  let w = calc.max(if no-title { 24 } else { er-mono(title, size + 0.6) + 6 }, if rows.len() == 0 { 20 } else { 1.8 + tag-w + name-w + if type-w > 0 { 2.4 + type-w } else { 0 } + 1.8 })
  if b.at("w", default: none) != none {
    assert(b.w >= w - 0.3, message: "the box " + repr(name) + " needs " + repr(calc.round(w, digits: 1)) + " mm, and w gives it " + repr(b.w))
    w = b.w
  }
  let head-h = if rows.len() == 0 { b.at("h", default: 9) } else if no-title { 7 } else { 5.2 }
  let h = head-h + if rows.len() == 0 { 0 } else { rows.map(r => r.h).sum() + 1 }
  let (x, y) = b.at
  (name: name, title: title, no-title: no-title, rows: rows, tag-w: tag-w, name-w: name-w, type-w: type-w, size: size, head-h: head-h, x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2, w: w, h: h, x: x, y: y)
}
#let er-level(side) = side in ("left", "right")
// how far an end reaches from its box
#let er-reach(e, diamond) = if e == none { 0 } else if diamond { 7 } else { (one: 4.4, none-one: 6.2, many: 5, none-many: 6.2, bar: 3, foot: 3.6, blank: 8).at(e) }
// where the lines run: for each link its points, from a to b
#let er-plan(d) = {
  assert(d.at("size", default: 7.6) >= 7, message: "the letters of a drawing are 7 pt or larger, and not " + repr(d.at("size", default: 7.6)))
  let B = (:)
  for (name, b) in d.boxes { B.insert(name, er-box(name, b, d)) }
  let links = d.at("links", default: ())
  let diamond = d.at("style", default: "crow") == "diamond"
  let asks = db-list(d.at("ask", default: none))
  for (i, l) in links.enumerate() {
    assert(l.a != l.b, message: "link " + str(i + 1) + " leads from " + l.a + " back to itself, and this drawing has no way for that")
    for e in (l.a, l.b) { assert(e in B, message: "link " + str(i + 1) + " names a box that is not there: " + repr(e)) }
    for e in (l.at("at-a", default: none), l.at("at-b", default: none)) { assert(e == none or e in ER-ENDS, message: "an end is one of " + ER-ENDS.join(", ") + ", and not " + repr(e)) }
  }
  for (name, b) in B { for r in b.rows {
    let to = r.f.at("to", default: none)
    if to != none and not d.at("loose", default: false) {
      let (box-name, col) = (to.split(".").at(0), to.split(".").at(1, default: none))
      assert(box-name in B, message: name + "." + repr(r.f.id) + " points at a box that is not there: " + repr(to))
      let there = B.at(box-name).rows
      if there.len() > 0 { assert(if col == none { there.any(x => keys-of(x.f).contains("pk") or x.no-key or x.no-name) } else { there.any(x => x.f.id == col) }, message: name + "." + repr(r.f.id) + " points at no column: " + repr(to) + if col == none { " has no primary key" } else { "" }) }
    }
  } }
  for a in asks {
    let m = a.match(regex("^l(\d+)(a|b|say)$"))
    if m != none { assert(int(m.captures.at(0)) <= links.len(), message: "ask: there is no link " + m.captures.at(0)) } else {
      let (box-name, rest) = (a.split(".").at(0), a.split(".").at(1, default: none))
      assert(box-name in B and (rest == none or rest == "keys" or rest.match(regex("^[kt]?\d+$")) != none), message: "ask: there is no place " + repr(a))
      if rest != none and rest != "keys" { assert(int(rest.trim(regex("[kt]"))) <= B.at(box-name).rows.len(), message: "ask: there is no place " + repr(a)) }
    }
  }
  // the signs at the two ends of each link
  let marks = links.enumerate().map(((i, l)) => ("a", "b").map(s => if asks.contains("l" + str(i + 1) + s) { "blank" } else { l.at("at-" + s, default: none) }))
  // the sides where each line leaves and arrives
  let sides = links.map(l => {
    let (A, C) = (B.at(l.a), B.at(l.b))
    let (gx, gy) = (calc.max(C.x0 - A.x1, A.x0 - C.x1), calc.max(C.y0 - A.y1, A.y0 - C.y1))
    let level = gx > 0 and (gy <= 0 or gx >= gy)
    let (sa, sb) = if level { if C.x0 >= A.x1 { ("right", "left") } else { ("left", "right") } } else { if C.y0 >= A.y1 { ("bottom", "top") } else { ("top", "bottom") } }
    (l.at("side-a", default: sa), l.at("side-b", default: sb))
  })
  let ends-at(name, side) = {
    let here = ()
    for (i, l) in links.enumerate() {
      if l.a == name and sides.at(i).at(0) == side { here.push((i: i, e: 0, far: B.at(l.b))) }
      if l.b == name and sides.at(i).at(1) == side { here.push((i: i, e: 1, far: B.at(l.a))) }
    }
    here.sorted(key: p => (if er-level(side) { p.far.y } else { p.far.x }, p.i))
  }
  // along its side: alone in the middle, several evenly spread in the order of the boxes that they lead to
  let first = links.enumerate().map(((i, l)) => (0, 1).map(e => {
    let (name, side) = (if e == 0 { l.a } else { l.b }, sides.at(i).at(e))
    let here = ends-at(name, side)
    let k = here.position(p => p.i == i and p.e == e)
    let b = B.at(name)
    let (from, long) = if er-level(side) { (b.y0, b.h) } else { (b.x0, b.w) }
    let by-hand = l.at(if e == 0 { "slide-a" } else { "slide-b" }, default: none)
    (at: if by-hand != none { from + long / 2 + by-hand } else { from + long * (k + 1) / (here.len() + 1) }, free: here.len() == 1 and by-hand == none, lo: from + 2.4, hi: from + long - 2.4)
  }))
  let paths = links.enumerate().map(((i, l)) => {
    let (sa, sb) = sides.at(i)
    let (A, C) = (B.at(l.a), B.at(l.b))
    let (p, q) = first.at(i)
    let (pa, qa) = (p.at, q.at)
    // a straight line where there can be one
    if er-level(sa) == er-level(sb) and sa != sb {
      let (lo, hi) = (calc.max(p.lo, q.lo), calc.min(p.hi, q.hi))
      if p.free and q.free { if lo <= hi { pa = calc.max(lo, calc.min(hi, (pa + qa) / 2)); qa = pa } }
      else if p.free { if qa >= p.lo and qa <= p.hi { pa = qa } }
      else if q.free { if pa >= q.lo and pa <= q.hi { qa = pa } }
    }
    let point(b, side, at) = (left: (b.x0, at), right: (b.x1, at), top: (at, b.y0), bottom: (at, b.y1)).at(side)
    let (P, Q) = (point(A, sa, pa), point(C, sb, qa))
    let t = l.at("bend", default: 0.5)
    if er-level(sa) and er-level(sb) { if calc.abs(P.at(1) - Q.at(1)) < 0.05 { (P, Q) } else { let x = P.at(0) + (Q.at(0) - P.at(0)) * t; (P, (x, P.at(1)), (x, Q.at(1)), Q) } }
    else if not er-level(sa) and not er-level(sb) { if calc.abs(P.at(0) - Q.at(0)) < 0.05 { (P, Q) } else { let y = P.at(1) + (Q.at(1) - P.at(1)) * t; (P, (P.at(0), y), (Q.at(0), y), Q) } }
    else if er-level(sa) { (P, (Q.at(0), P.at(1)), Q) } else { (P, (P.at(0), Q.at(1)), Q) }
  })
  // the words of a link: on its longest piece, in the middle of what the signs at the ends leave free, over a level line and at the right of an upright one
  let says = links.enumerate().map(((i, l)) => {
    let asked = asks.contains("l" + str(i + 1) + "say")
    let word = l.at("say", default: none)
    if l.at("hide", default: false) or (word == none and not asked and not diamond) { return none }
    let pts = paths.at(i)
    let long(k) = calc.abs(pts.at(k + 1).at(0) - pts.at(k).at(0)) + calc.abs(pts.at(k + 1).at(1) - pts.at(k).at(1))
    let k = range(pts.len() - 1).sorted(key: k => -long(k)).first()
    let (p, q) = (pts.at(k), pts.at(k + 1))
    let (from, to) = (if k == 0 { er-reach(marks.at(i).at(0), diamond) } else { 0 }, long(k) - if k == pts.len() - 2 { er-reach(marks.at(i).at(1), diamond) } else { 0 })
    let f = (from + to) / 2 / long(k)
    let (mx, my) = (p.at(0) + (q.at(0) - p.at(0)) * f, p.at(1) + (q.at(1) - p.at(1)) * f)
    let level = calc.abs(p.at(1) - q.at(1)) < 0.05
    let wide = if asked { 17 } else if word == none { 0 } else { er-said(word) }
    if diamond { let (w, h) = (calc.max(16, wide + 11), 10); return (i: i, k: k, x: mx, y: my, w: w, h: h, level: level, asked: asked, word: word, turn: none, free: to - from) }
    let w = wide + if asked { 0 } else { 3 }
    let turn = if level { if q.at(0) > p.at(0) { "right" } else { "left" } } else { if q.at(1) > p.at(1) { "down" } else { "up" } }
    if level { (i: i, k: k, x: mx, y: my - if asked { 3.6 } else { 2.5 }, w: w, h: if asked { 6 } else { 3.6 }, level: level, asked: asked, word: word, turn: turn, free: to - from) }
    else { (i: i, k: k, x: mx + 1.4 + w / 2, y: my, w: w, h: if asked { 6 } else { 3.6 }, level: level, asked: asked, word: word, turn: turn, free: to - from) }
  })
  (B: B, links: links, sides: sides, paths: paths, says: says, marks: marks, diamond: diamond, asks: asks)
}
// what is wrong with a drawing, as sentences
#let er-flaws(d) = {
  let P = er-plan(d)
  let out = ()
  let list = P.B.values()
  for (i, a) in list.enumerate() { for b in list.slice(i + 1) {
    if a.x0 < b.x1 + 2 and b.x0 < a.x1 + 2 and a.y0 < b.y1 + 2 and b.y0 < a.y1 + 2 { out.push("the boxes " + a.name + " and " + b.name + " touch, or stand less than 2 mm apart") }
  } }
  for (i, l) in P.links.enumerate() {
    if l.at("hide", default: false) { continue }
    let pts = P.paths.at(i)
    let named = "link " + str(i + 1) + " (" + l.a + " to " + l.b + ")"
    for k in range(pts.len() - 1) {
      let (p, q) = (pts.at(k), pts.at(k + 1))
      let (x0, x1, y0, y1) = (calc.min(p.at(0), q.at(0)), calc.max(p.at(0), q.at(0)), calc.min(p.at(1), q.at(1)), calc.max(p.at(1), q.at(1)))
      for b in list { if x0 < b.x1 - 0.1 and x1 > b.x0 + 0.1 and y0 < b.y1 - 0.1 and y1 > b.y0 + 0.1 { out.push(named + " runs through the box " + b.name) } }
    }
    let long(k) = calc.abs(pts.at(k + 1).at(0) - pts.at(k).at(0)) + calc.abs(pts.at(k + 1).at(1) - pts.at(k).at(1))
    let need = (er-reach(P.marks.at(i).at(0), P.diamond), er-reach(P.marks.at(i).at(1), P.diamond))
    let s = P.says.at(i)
    if pts.len() == 2 { if long(0) < need.sum() + 1 { out.push(named + " is " + repr(calc.round(long(0), digits: 1)) + " mm long, and its ends need " + repr(calc.round(need.sum() + 1, digits: 1)) + ": move the boxes apart") } }
    else { if long(0) < need.at(0) { out.push(named + ": its end at " + l.a + " has " + repr(calc.round(long(0), digits: 1)) + " mm, and needs " + repr(need.at(0))) }; if long(pts.len() - 2) < need.at(1) { out.push(named + ": its end at " + l.b + " has " + repr(calc.round(long(pts.len() - 2), digits: 1)) + " mm, and needs " + repr(need.at(1))) } }
    if s != none {
      let hits = list.filter(b => s.x - s.w / 2 < b.x1 - 0.1 and s.x + s.w / 2 > b.x0 + 0.1 and s.y - s.h / 2 < b.y1 - 0.1 and s.y + s.h / 2 > b.y0 + 0.1)
      for b in hits { out.push("the words of " + named + " lie on the box " + b.name) }
      let size = if s.level { s.w } else { s.h }
      if size > s.free + 0.05 { out.push((if P.diamond { "the diamond" } else { "the words" }) + " of " + named + " need " + repr(calc.round(size, digits: 1)) + " mm, and the signs at the ends leave " + repr(calc.round(calc.max(0, s.free), digits: 1)) + ": a longer line, or fewer words") }
      for (j, o) in P.says.enumerate() { if j > i and o != none and calc.abs(s.x - o.x) < (s.w + o.w) / 2 and calc.abs(s.y - o.y) < (s.h + o.h) / 2 { out.push("the words of links " + str(i + 1) + " and " + str(j + 1) + " lie on each other") } }
    }
  }
  // where foreign keys are shown, every link that ends in many needs one
  let keyed = P.B.values().any(b => b.rows.any(r => keys-of(r.f).contains("fk")))
  if keyed and not d.at("unkeyed", default: false) { for (name, b) in P.B {
    let n = P.links.enumerate().filter(((i, l)) => (0, 1).any(e => (l.a, l.b).at(e) == name and P.marks.at(i).at(e) in ("many", "none-many", "foot") and P.marks.at(i).at(1 - e) in ("one", "none-one", "bar"))).len()
    let have = b.rows.filter(r => keys-of(r.f).contains("fk")).len()
    if b.rows.len() > 0 and have < n and not b.rows.any(r => r.no-key or r.no-name or r.f.id == none) { out.push(name + " is the many end of " + str(n) + if n == 1 { " link and has " } else { " links and has " } + str(have) + if have == 1 { " foreign key" } else { " foreign keys" } + " (unkeyed: true, if that is meant)") }
  } }
  // lines that run on top of each other, and words on the line of another link
  let pieces = P.paths.enumerate().map(((i, pts)) => if P.links.at(i).at("hide", default: false) { () } else { range(pts.len() - 1).map(k => {
    let (p, q) = (pts.at(k), pts.at(k + 1))
    (i: i, x0: calc.min(p.at(0), q.at(0)), x1: calc.max(p.at(0), q.at(0)), y0: calc.min(p.at(1), q.at(1)), y1: calc.max(p.at(1), q.at(1)))
  }) }).flatten()
  for (m, u) in pieces.enumerate() { for v in pieces.slice(m + 1) { if u.i != v.i {
    let level = u.y1 - u.y0 < 0.05 and v.y1 - v.y0 < 0.05 and calc.abs(u.y0 - v.y0) < 1.2 and calc.min(u.x1, v.x1) - calc.max(u.x0, v.x0) > 0.3
    let upright = u.x1 - u.x0 < 0.05 and v.x1 - v.x0 < 0.05 and calc.abs(u.x0 - v.x0) < 1.2 and calc.min(u.y1, v.y1) - calc.max(u.y0, v.y0) > 0.3
    if level or upright { out.push("links " + str(u.i + 1) + " and " + str(v.i + 1) + " run on top of each other: another bend for one of them") }
  } } }
  for s in P.says { if s != none { for u in pieces { if u.i != s.i and u.x0 < s.x + s.w / 2 - 0.1 and u.x1 > s.x - s.w / 2 + 0.1 and u.y0 < s.y + s.h / 2 - 0.1 and u.y1 > s.y - s.h / 2 + 0.1 { out.push("link " + str(u.i + 1) + " runs through the words of link " + str(s.i + 1)) } } } }
  // two signs on one side of a box
  for (name, b) in P.B { for side in ("left", "right", "top", "bottom") {
    let here = ()
    for (i, l) in P.links.enumerate() { if not l.at("hide", default: false) { for e in (0, 1) { if (l.a, l.b).at(e) == name and P.sides.at(i).at(e) == side { let p = if e == 0 { P.paths.at(i).first() } else { P.paths.at(i).last() }; here.push((at: p.at(if er-level(side) { 1 } else { 0 }), need: if P.marks.at(i).at(e) == "blank" and not P.diamond { 3.8 } else { 2 })) } } } }
    here = here.sorted(key: p => p.at)
    for k in range(1, here.len()) { let (u, v) = (here.at(k - 1), here.at(k)); if v.at - u.at < u.need + v.need - 0.05 { out.push("two lines at the " + side + " of " + name + " are " + repr(calc.round(v.at - u.at, digits: 1)) + " mm apart, and their signs need " + repr(u.need + v.need) + ": a higher or wider box (h, w), or another side") } }
  } }
  out
}
// where the number at an end stands in the diamond style: beside its line, near the box
#let er-number(p, dx, dy) = if dy == 0 { (p.at(0) + 3.4 * dx, p.at(1) - 3.2) } else { (p.at(0) + 3, p.at(1) + 3.4 * dy) }
#let er-edges(P) = {
  let (xs, ys) = ((), ())
  for b in P.B.values() { xs += (b.x0, b.x1); ys += (b.y0, b.y1) }
  for (i, pts) in P.paths.enumerate() { if not P.links.at(i).at("hide", default: false) { for p in pts { xs.push(p.at(0)); ys.push(p.at(1)) } } }
  for s in P.says { if s != none { xs += (s.x - s.w / 2, s.x + s.w / 2); ys += (s.y - s.h / 2, s.y + s.h / 2) } }
  for i in range(P.links.len()) { for e in (0, 1) { if P.marks.at(i).at(e) == "blank" and not P.links.at(i).at("hide", default: false) {
    let pts = P.paths.at(i); let p = if e == 0 { pts.first() } else { pts.last() }; let side = P.sides.at(i).at(e)
    let (dx, dy) = (left: (-1, 0), right: (1, 0), top: (0, -1), bottom: (0, 1)).at(side)
    if P.diamond {
      let (mx, my) = er-number(p, dx, dy)
      xs += (mx - 2.9, mx + 2.9); ys += (my - 3.1, my + 2.7)
      continue
    }
    xs += (p.at(0) + 4.2 * dx - 3.7, p.at(0) + 4.2 * dx + 3.7); ys += (p.at(1) + 4.2 * dy - 3.7, p.at(1) + 4.2 * dy + 3.7)
  } } }
  (calc.min(..xs) - 0.3, calc.min(..ys) - 0.3, calc.max(..xs) + 0.3, calc.max(..ys) + 0.3)
}
#let er-size(d) = { let (x0, y0, x1, y1) = er-edges(er-plan(d)); (calc.round(x1 - x0, digits: 1), calc.round(y1 - y0, digits: 1)) }
// the marks at the end of a line: p is the point on the edge of the box, (dx, dy) leads away from it
#let er-mark(e, p, dx, dy, c) = {
  let pen = (paint: ink, thickness: 0.9pt, cap: "round")
  let at(far, off) = (p.at(0) + dx * far - dy * off, p.at(1) + dy * far + dx * off)
  let bar(far) = db-line(at(far, -1.6), at(far, 1.6), pen)
  let ring(far) = { let m = at(far, 0); db-at(m.at(0) - 1.15, m.at(1) - 1.15, circle(radius: 1.15mm, fill: white, stroke: 0.9pt + ink)) }
  let foot = { for s in (-1, 1) { db-line(at(3.3, 0), at(0, s * 1.8), pen) } }
  if e == "one" { bar(2.2); bar(3.8) } else if e == "none-one" { bar(2.2); ring(4.7) }
  else if e == "many" { foot; bar(4.5) } else if e == "none-many" { foot; ring(4.6) }
  else if e == "bar" { bar(2.4) } else if e == "foot" { foot }
  else if e == "blank" { let m = at(4.2, 0); db-at(m.at(0) - 3.7, m.at(1) - 3.7, circle(radius: 3.7mm, fill: white, stroke: (paint: c.deep, thickness: 0.9pt, dash: (1.8pt, 1.5pt)))); db-line(at(0, 0), at(7.9, 0), 0.7pt + concrete) }
}
#let er-draw(d, P, c) = {
  let pen = (paint: ink, thickness: 0.9pt, cap: "round", join: "round")
  let way = (left: (-1, 0), right: (1, 0), top: (0, -1), bottom: (0, 1))
  for (i, l) in P.links.enumerate() {
    if l.at("hide", default: false) { continue }
    let pts = P.paths.at(i)
    for k in range(pts.len() - 1) { db-line(pts.at(k), pts.at(k + 1), pen) }
    if not P.diamond { for e in (0, 1) {
      let mark = P.marks.at(i).at(e)
      if mark != none { er-mark(mark, if e == 0 { pts.first() } else { pts.last() }, ..way.at(P.sides.at(i).at(e)), c) }
    } }
  }
  for (name, b) in P.B {
    let (x, y) = (b.x0, b.y0)
    db-at(x, y, box(width: b.w * 1mm, height: b.h * 1mm, radius: 0.9mm, clip: true, fill: white, if b.rows.len() == 0 or not b.no-title { db-at(0, 0, rect(width: b.w * 1mm, height: b.head-h * 1mm, fill: if b.no-title { white } else { c.tint })) }))
    if b.no-title { db-line((x + 2, y + b.head-h - if b.rows.len() == 0 { 2.2 } else { 1.3 }), (x + b.w - 2, y + b.head-h - if b.rows.len() == 0 { 2.2 } else { 1.3 }), db-dots) }
    else { db-box(x, y, b.w, b.head-h, align-to: center + horizon, mono(size: (b.size + 0.6) * 1pt, weight: 700, b.title)) }
    if b.rows.len() > 0 {
      db-line((x, y + b.head-h), (x + b.w, y + b.head-h), 0.8pt + ink)
      let yy = y + b.head-h + 0.5
      for r in b.rows {
        let fx = x + 1.8 + b.tag-w
        if r.no-key { db-at(x + 1.2, yy + (r.h - 4.4) / 2, rect(width: 8mm, height: 4.4mm, radius: 0.5mm, fill: white, stroke: 0.7pt + ink)) }
        else if b.tag-w > 0 { db-box(x + 1.5, yy, b.tag-w, r.h, keys-of(r.f).map(k => key-tag(k)).join(h(0.6mm))) }
        if r.no-name { db-line((fx, yy + r.h - 1.3), (fx + b.name-w, yy + r.h - 1.3), db-dots) }
        else { let said = mono(size: b.size * 1pt, r.f.id); db-box(fx, yy, b.name-w + 1, r.h, if keys-of(r.f).contains("pk") and not r.no-key and d.at("keys", default: true) { underline(offset: 1.5pt, stroke: 0.7pt, said) } else { said }) }
        if b.type-w > 0 { let tx = fx + b.name-w + 2.4; if r.no-type { db-line((tx, yy + r.h - 1.3), (tx + b.type-w, yy + r.h - 1.3), db-dots) } else if r.f.at("type", default: none) != none { db-box(tx, yy, b.type-w + 1, r.h, mono(size: 7pt, fill: soft-ink, r.f.type)) } }
        yy += r.h
      }
    }
    db-at(x, y, rect(width: b.w * 1mm, height: b.h * 1mm, radius: 0.9mm, stroke: 1pt + ink))
  }
  for s in P.says { if s != none {
    if P.diamond {
      db-at(s.x - s.w / 2, s.y - s.h / 2, polygon(fill: white, stroke: 1pt + ink, (0mm, s.h / 2 * 1mm), (s.w / 2 * 1mm, 0mm), (s.w * 1mm, s.h / 2 * 1mm), (s.w / 2 * 1mm, s.h * 1mm)))
      if s.asked { db-line((s.x - 6, s.y + 1.6), (s.x + 6, s.y + 1.6), db-dots) } else if s.word != none { db-box(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, align-to: center + horizon, db-word(size: 8pt, weight: 600, s.word)) }
    } else if s.asked { db-line((s.x - s.w / 2, s.y + 1.8), (s.x + s.w / 2, s.y + 1.8), db-dots) }
    else {
      let (x, y) = (s.x - s.w / 2, s.y - s.h / 2)
      let tri = (right: ((0mm, 0mm), (1.7mm, 0.95mm), (0mm, 1.9mm)), left: ((1.7mm, 0mm), (0mm, 0.95mm), (1.7mm, 1.9mm)), down: ((0mm, 0.1mm), (1.9mm, 0.1mm), (0.95mm, 1.8mm)), up: ((0mm, 1.8mm), (1.9mm, 1.8mm), (0.95mm, 0.1mm))).at(s.turn)
      if s.turn == "left" { db-at(x, s.y - 0.95, polygon(fill: c.deep, ..tri)); db-box(x + 2.5, y, s.w, s.h, db-word(size: 8pt, weight: 600, s.word)) }
      else { db-box(x, y, s.w - 2.4, s.h, align-to: right + horizon, db-word(size: 8pt, weight: 600, s.word)); db-at(x + s.w - 1.8, s.y - 0.95, polygon(fill: c.deep, ..tri)) }
    }
  } }
  for (i, l) in P.links.enumerate() {
    if l.at("hide", default: false) { continue }
    let pts = P.paths.at(i)
    if P.diamond {
      // 1 and N beside the line, near the box: M and N where both are many
      let ends = (0, 1).map(e => P.marks.at(i).at(e))
      let many(e) = e in ("many", "none-many", "foot")
      for e in (0, 1) { if ends.at(e) != none {
        let p = if e == 0 { pts.first() } else { pts.last() }
        let (dx, dy) = way.at(P.sides.at(i).at(e))
        let (mx, my) = er-number(p, dx, dy)
        if ends.at(e) == "blank" { db-at(mx - 2.9, my - 3.1, rect(width: 5.8mm, height: 5.8mm, radius: 0.5mm, fill: white, stroke: 0.8pt + ink)) }
        else { db-box(mx - 3, my - 2.4, 6, 4.8, align-to: center + horizon, text(font: "Fira Sans", weight: 700, size: 9.6pt, if many(ends.at(e)) { if e == 0 and many(ends.at(1)) { "M" } else { "N" } } else { "1" })) }
      } }
    }
    if l.at("mark", default: none) != none {
      let long(k) = calc.abs(pts.at(k + 1).at(0) - pts.at(k).at(0)) + calc.abs(pts.at(k + 1).at(1) - pts.at(k).at(1))
      let k = range(pts.len() - 1).sorted(key: k => -long(k)).first()
      let (p, q) = (pts.at(k), pts.at(k + 1))
      db-at((p.at(0) + q.at(0)) / 2 - 1.85, (p.at(1) + q.at(1)) / 2 - 1.85, db-letter(l.mark, c))
    }
  }
}
#let er(d) = {
  let P = er-plan(d)
  let flaws = if d.at("loose", default: false) { () } else { er-flaws(d) }
  assert(flaws.len() == 0, message: "the drawing of " + P.B.keys().join(", ") + ": " + flaws.join("; "))
  let (x0, y0, x1, y1) = er-edges(P)
  context {
    let c = blocks.at(blk.get())
    db-fits(x1 - x0, "the drawing of " + P.B.keys().join(", "), help: "boxes nearer to each other, or smaller letters (size)", box(width: (x1 - x0) * 1mm, height: (y1 - y0) * 1mm, place(top + left, dx: -x0 * 1mm, dy: -y0 * 1mm, er-draw(d, P, c))))
  }
}

// ---------- 5. two tables, the pairs, and what comes out ----------
// #join-of((left: T.Copy, right: T.Card, on: ("card_no", "card_no"), result: ("title", "copy_id")))
// The drawing finds the pairs itself, so a line can never be wrong. `on: none` joins every row with every row. NULL meets nothing.
//   left, right   dictionaries of a table, each with its own ask, mark and letters       rows   only these rows of the left one, by their first values
//   lines: false  the learner draws the lines       show-on: false   the two columns are not in bold       kind: "left"   a row without a partner comes out too
//   result        columns that come out, "Card.card_no" where both tables have the name; without it there is no third table
//   result-at     "right", or "below"       ask: "result"   its cells are empty, room: how many rows it has       gap: 18 mm between the tables       size: 8 pt
#let jn-index(table, name, what) = {
  let ids = table.cols.map(c => col-of(c).id)
  let i = ids.position(x => x == name)
  assert(i != none, message: what + ": the table " + repr(table.at("name", default: none)) + " has no column " + repr(name) + ", only " + ids.filter(x => x != none).join(", "))
  i
}
// (left row, right row) for each pair, from 0; none for a row without a partner
#let jn-left(d) = { let t = d.left; let want = d.at("rows", default: none); if want != none { t.insert("rows", want.map(v => { let r = t.rows.find(r => r.at(0) == v); assert(r != none, message: "rows: " + repr(v) + " is not in the first column of " + repr(t.at("name", default: none))); r })) }; t }
#let jn-pairs(d) = {
  let (L, R, on) = (d.left.rows, d.right.rows, d.at("on", default: none))
  let out = ()
  let (i, j) = if on == none { (none, none) } else { (jn-index(d.left, on.at(0), "on"), jn-index(d.right, on.at(1), "on")) }
  for (a, l) in L.enumerate() {
    let met = false
    for (b, r) in R.enumerate() { if on == none or (l.at(i) != none and l.at(i) == r.at(j)) { out.push((a, b)); met = true } }
    if not met and d.at("kind", default: "inner") == "left" { out.push((a, none)) }
  }
  out
}
// a column of the result: "title", or "Card.card_no" where both tables have it
#let jn-column(d, name) = {
  let (a, b) = (d.left.cols.map(c => col-of(c).id), d.right.cols.map(c => col-of(c).id))
  if name.contains(".") {
    let (t, c) = name.split(".")
    if t == d.left.name { return (0, jn-index(d.left, c, "result")) }
    assert(t == d.right.name, message: "result: there is no table " + repr(t))
    return (1, jn-index(d.right, c, "result"))
  }
  assert(not (a.contains(name) and b.contains(name)), message: "result: both tables have a column " + repr(name) + ". Say " + d.left.name + "." + name + " or " + d.right.name + "." + name)
  if a.contains(name) { (0, a.position(x => x == name)) } else { (1, jn-index(d.right, name, "result")) }
}
#let jn-result(d) = {
  if d.at("result", default: none) == none { return none }
  let cols = d.result.map(c => jn-column(d, c))
  let asked = db-list(d.at("ask", default: none)).contains("result")
  let rows = if asked { ((none,) * cols.len(),) * d.at("room", default: d.left.rows.len()) } else {
    jn-pairs(d).map(((a, b)) => cols.map(((side, j)) => if side == 0 { d.left.rows.at(a).at(j) } else if b == none { none } else { d.right.rows.at(b).at(j) }))
  }
  let heads = d.result.enumerate().map(((i, x)) => { let (side, j) = cols.at(i); let from = col-of((d.left, d.right).at(side).cols.at(j)); (id: x, ..if keys-of(from).len() > 0 { (align: "left") } else { (:) }) })
  (cols: heads, rows: rows, ..if asked { (ask: ("rows",)) } else { (:) }, size: d.at("size", default: d.left.at("size", default: 8)))
}
#let jn-plan(d) = {
  let d = { let e = d; e.insert("left", jn-left(d)); if "rows" in e { let _ = e.remove("rows") }; e }
  let on = d.at("on", default: none)
  // the two columns that are compared stand in bold, unless show-on is false
  let lit(table, k) = { let t = table; if on != none and d.at("show-on", default: true) { t.insert("on", db-list(t.at("on", default: none)) + ("c" + str(jn-index(table, on.at(k), "on") + 1),)) }; if "size" in d { t.insert("size", d.size) }; t }
  let (A, B, C) = (lit(d.left, 0), lit(d.right, 1), jn-result(d))
  let (PA, PB, PC) = (tb-plan(A), tb-plan(B), if C == none { none } else { tb-plan(C) })
  let gap = d.at("gap", default: 18)
  let below = d.at("result-at", default: "right") == "below"
  let xb = PA.w + gap
  let xc = if below { 0 } else { xb + PB.w + 11 }
  let high = calc.max(PA.h, PB.h)
  let yc = if PC == none { 0 } else if below { high + 7.5 } else { calc.max(0, (high - PC.h) / 2) }
  (A: A, B: B, C: C, PA: PA, PB: PB, PC: PC, xb: xb, xc: xc, yc: yc, below: below, pairs: jn-pairs(d), gap: gap,
    w: calc.max(xb + PB.w, if PC == none { 0 } else { xc + PC.w }), h: calc.max(high, if PC == none { 0 } else { yc + PC.h }))
}
#let join-of(d) = context {
  let c = blocks.at(blk.get())
  let J = jn-plan(d)
  let pen = (paint: ink, thickness: 0.9pt, cap: "round")
  db-fits(J.w, "the join of " + repr(d.left.at("name", default: none)) + " and " + repr(d.right.at("name", default: none)), help: "fewer columns, a smaller gap, smaller letters (size), or result-at: \"below\"", box(width: J.w * 1mm, height: J.h * 1mm, {
    db-at(0, 0, box(width: J.PA.w * 1mm, height: J.PA.h * 1mm, tb-draw(J.A, J.PA, c)))
    db-at(J.xb, 0, box(width: J.PB.w * 1mm, height: J.PB.h * 1mm, tb-draw(J.B, J.PB, c)))
    if d.at("lines", default: true) { for (a, b) in J.pairs { if b != none {
      let (p, q) = ((J.PA.w + 0.9, J.PA.ys.at(a) + J.PA.heights.at(a) / 2), (J.xb + J.PB.lead - 0.9, J.PB.ys.at(b) + J.PB.heights.at(b) / 2))
      db-line(p, q, pen)
      for m in (p, q) { db-at(m.at(0) - 0.65, m.at(1) - 0.65, circle(radius: 0.65mm, fill: ink)) }
    } } }
    if J.PC != none {
      if J.below { let x = calc.min(J.PC.w, J.w) / 2; db-line((x, calc.max(J.PA.h, J.PB.h) + 1.4), (x, J.yc - 2.6), 1.6pt + ink); db-at(x - 1.6, J.yc - 3.6, polygon(fill: ink, (0mm, 0mm), (3.2mm, 0mm), (1.6mm, 2.5mm))) }
      else { let y = J.yc + J.PC.h / 2; db-line((J.xc - 9.2, y), (J.xc - 3.6, y), 1.6pt + ink); db-at(J.xc - 4, y - 1.6, polygon(fill: ink, (0mm, 0mm), (2.5mm, 1.6mm), (0mm, 3.2mm))) }
      db-at(J.xc, J.yc, box(width: J.PC.w * 1mm, height: J.PC.h * 1mm, tb-draw(J.C, J.PC, c)))
    }
  }))
}
#let join-size(d) = context { let J = jn-plan(d); [#calc.round(J.w, digits: 1) x #calc.round(J.h, digits: 1) mm] }

// ---------- 6. a star: one table of facts in the middle, and the tables that describe it ----------
// #er(star-schema("Swap", ("swap_id", "card_no*", ...), (Card: (...), Day: (...), Estate: (...))))   gives the dictionary of `er`
//   round   the boxes round the middle, by name, each a list of fields, in the order: left above, right above, left below, right below; five and six: the middle of the sides too
//   dx, dy  how far their middles stand from the middle of the star, in mm (they find it themselves)       say   one verb for all lines
//   gap     the length of the lines, 17 mm and more with a verb; any other key goes to `er`: types, ask, size, style
#let star-schema(name, fields, round, dx: auto, dy: auto, gap: auto, say: none, ..more) = {
  let n = round.len()
  assert(n >= 2 and n <= 6, message: "a star has two to six tables round its middle")
  let spots = (
    "2": ((-1, 0), (1, 0)), "3": ((-1, -1), (1, -1), (0, 1)), "4": ((-1, -1), (1, -1), (-1, 1), (1, 1)),
    "5": ((-1, -1), (1, -1), (-1, 1), (1, 1), (0, 1)), "6": ((-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1))).at(str(n))
  // a verb or a diamond stands on the piece of its line beside the outer table, and the line turns behind it
  let diamond = more.named().at("style", default: "crow") == "diamond"
  let wide = if diamond { calc.max(16, 11 + if say == none { 0 } else { er-said(say) }) } else { 0 }
  let gap = if gap != auto { gap } else if diamond { wide + 15 } else if say == none { 17 } else { calc.max(17, er-said(say) + 15) }
  let bend = if diamond { calc.min(0.9, (wide + 7.5) / gap) } else if say == none { 0.5 } else { calc.max(0.5, 1 - 6.8 / gap) }
  let given(f) = if type(f) == dictionary { f } else if f != none { (fields: f) } else { (:) }
  let size-of(k, f) = { let b = er-box(k, (at: (0, 0), ..given(f)), more.named()); (b.w, b.h) }
  let (mw, mh) = size-of(name, fields)
  let sizes = round.pairs().map(((k, f)) => size-of(k, f))
  let beside = sizes.enumerate().filter(((i, s)) => spots.at(i).at(0) != 0).map(((i, s)) => s)
  let dx = if dx == auto { mw / 2 + gap + calc.max(..beside.map(s => s.at(0))) / 2 } else { dx }
  let high = calc.max(..beside.map(s => s.at(1)))
  let dy = if dy == auto { if n < 3 { 0 } else if n == 3 { 0 } else if n == 6 { high + 4 } else { high / 2 + 3 } } else { dy }
  // a middle without fields grows, so that two or three lines find room at its sides
  let rows = calc.max(..("left", "right").map(s => range(n).filter(i => spots.at(i).at(0) == if s == "left" { -1 } else { 1 }).len()))
  let middle = given(fields)
  if "fields" not in middle and "h" not in middle { middle.insert("h", calc.max(9, 4 * (rows + 1) + 0.5)) }
  let boxes = (:)
  boxes.insert(name, (at: (0, 0), ..middle))
  let links = ()
  for (i, (k, f)) in round.pairs().enumerate() {
    let ((sx, sy), (w, h)) = (spots.at(i), sizes.at(i))
    let y = if sx == 0 { sy * (mh / 2 + (if diamond { 26 } else if say == none { 14 } else { 16 }) + h / 2) } else { sy * dy }
    boxes.insert(k, (at: (sx * dx, y), ..given(f)))
    links.push((a: k, b: name, at-a: "one", at-b: "none-many", ..if say != none { (say: say) } else { (:) }, bend: bend, ..if sx != 0 { (side-a: if sx < 0 { "right" } else { "left" }, side-b: if sx < 0 { "left" } else { "right" }) } else { (:) }))
  }
  (boxes: boxes, links: links, ..more.named())
}

// ---------- 7. what hangs on what ----------
// #depends((name: "Moved", cols: ("_swap*", "_copy_id*", "card_no", "title", "series", "border"),
//           deps: ((from: "card_no", to: ("title", "series"), mark: "a"), (from: "series", to: "border", mark: "b"))))
// The head of a table, and under it one lane for each dependency: a dot under every column that it starts from, an arrow into every
// column that it decides. From two columns: both lines meet in the lane, so it takes both together.
//   mark   a letter in a ring on the line of the lane      hide: true   the lane is empty, a dotted line for the learner to draw on, its letter at the end
//   gap    the way down from lane to lane, 5 mm            size, w, name: as in a table. Keys as in a table too, keys: false leaves them out
#let dp-plan(d) = {
  let head = (name: d.at("name", default: none), cols: d.cols, rows: (), size: d.at("size", default: 8), ..if "w" in d { (w: d.w) } else { (:) }, ..if "keys" in d { (keys: d.keys) } else { (:) }, pad: d.at("pad", default: 1.9), ask: d.at("ask", default: none))
  let P = tb-plan(head)
  let ids = P.cols.map(c => c.id)
  let index(name, i) = { let k = ids.position(x => x == name); assert(k != none, message: "dependency " + str(i + 1) + ": there is no column " + repr(name) + ", only " + ids.filter(x => x != none).join(", ")); k }
  let deps = d.at("deps", default: ()).enumerate().map(((i, p)) => {
    let (from, to) = (db-list(p.from).map(x => index(x, i)), db-list(p.to).map(x => index(x, i)))
    for k in to { assert(not from.contains(k), message: "dependency " + str(i + 1) + ": " + repr(ids.at(k)) + " stands on both sides") }
    (from: from, to: to, mark: p.at("mark", default: none), hide: p.at("hide", default: false))
  })
  // every column shares its width among the lines that touch it, from left to right in the order of the lanes
  let uses = range(P.n).map(k => deps.enumerate().map(((i, p)) => if p.hide { () } else if p.from.contains(k) or p.to.contains(k) { (i,) } else { () }).flatten())
  for (k, u) in uses.enumerate() { assert(u.len() <= 1 or (u.len() - 1) * 2.4 <= P.widths.at(k) - 1.6, message: "the column " + repr(ids.at(k)) + " is too narrow for " + str(u.len()) + " lines: a larger pad or w") }
  let x-of(k, i) = { let u = uses.at(k); let n = u.position(x => x == i); P.xs.at(k) + P.widths.at(k) / 2 + (n - (u.len() - 1) / 2) * calc.min(2.8, (P.widths.at(k) - 1.6) / calc.max(1, u.len() - 1)) }
  let gap = d.at("gap", default: 5)
  // the letter of a lane stands on its line, in the widest stretch that no upright line crosses, or at the end where there is none
  let letter-at(i) = {
    let p = deps.at(i)
    if p.mark == none { none } else if p.hide { P.w + 3.9 } else {
      let own = (p.from + p.to).map(k => x-of(k, i))
      let (lo, hi) = (calc.min(..own), calc.max(..own))
      let crossed = range(i, deps.len()).filter(j => not deps.at(j).hide).map(j => (deps.at(j).from + deps.at(j).to).map(k => x-of(k, j))).flatten().filter(x => x >= lo and x <= hi).sorted()
      let best = range(crossed.len() - 1).map(m => (crossed.at(m + 1) - crossed.at(m), (crossed.at(m + 1) + crossed.at(m)) / 2)).sorted(key: v => -v.at(0)).first()
      if best.at(0) >= 5.4 { best.at(1) } else { P.w + 3.9 }
    }
  }
  let letters = range(deps.len()).map(letter-at)
  (head: head, P: P, deps: deps, x-of: x-of, gap: gap, letters: letters, w: P.w + if letters.any(x => x != none and x > P.w) { 6 } else { 0 }, h: P.h + if deps.len() > 0 { 0.9 + deps.len() * gap + if letters.last() != none { 1 } else { 0 } } else { 0 })
}
#let depends(d) = context {
  let c = blocks.at(blk.get())
  let Z = dp-plan(d)
  let y0 = Z.P.h
  let pen = (paint: ink, thickness: 1pt, cap: "round", join: "round")
  db-fits(Z.w, "the drawing of what hangs on what in " + repr(d.at("name", default: none)), box(width: Z.w * 1mm, height: Z.h * 1mm, {
    // the lowest lane first: where a line on its way down passes under a lane, a gap says that the two do not meet
    for (i, p) in Z.deps.enumerate().rev() {
      let y = y0 + (i + 1) * Z.gap
      if p.hide { db-line((Z.P.lead, y), (Z.P.w, y), db-dots) } else {
        let (from, to) = (p.from.map(k => (Z.x-of)(k, i)), p.to.map(k => (Z.x-of)(k, i)))
        let (lo, hi) = (calc.min(..from, ..to), calc.max(..from, ..to))
        db-line((lo, y), (hi, y), 1.9mm + white)
        db-line((lo, y), (hi, y), pen)
        for x in from { db-line((x, y0 + 1.2), (x, y), pen); db-at(x - 0.8, y0 + 0.5, circle(radius: 0.8mm, fill: ink)) }
        for x in to { db-line((x, y0 + 2), (x, y), pen); db-at(x - 1.05, y0 + 0.3, polygon(fill: ink, (1.05mm, 0mm), (2.1mm, 2.2mm), (0mm, 2.2mm))) }
      }
      if p.mark != none { db-at(Z.letters.at(i) - 1.85, y - 1.85, db-letter(p.mark, c)) }
    }
    db-at(0, 0, box(width: Z.P.w * 1mm, height: Z.P.h * 1mm, tb-draw(Z.head, Z.P, c)))
  }))
}
#let depends-size(d) = context { let Z = dp-plan(d); [#calc.round(Z.w, digits: 1) x #calc.round(Z.h, digits: 1) mm] }

// ---------- one door for the page and the site ----------
// (p: "table", ...), (p: "er", ...), (p: "join", ...), (p: "depends", ...), and (p: "star", name: "Swap", fields: (...), round: (...), ...):
// the same item is drawn here and by site/tables.js
#let db-item(it) = (table: table-of, er: er, join: join-of, depends: depends, star: it => {
  let rest = it
  for k in ("p", "name", "fields", "round") { let _ = rest.remove(k, default: none) }
  er(star-schema(it.name, it.at("fields", default: none), it.round, ..rest))
}).at(it.p)(it)
