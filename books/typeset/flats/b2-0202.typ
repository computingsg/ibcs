// Blk 5 #02-02: arrays and lists in one and two dimensions. Its plan is blueprint/maps/b2-0202.json, and its listings,
// its board and its numbers come from code/make_b2_0202_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door, flat-pages, keyplan, kp) = kit("B2.2.2")
#let D = json("../gen/b2-0202.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
#let ha(x) = hand(size: 9.6pt, str(x))
#let as-list(v) = "[" + v.map(str).join(", ") + "]"
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)

// ---------- the pictures ----------
// a list as a row of places: the index above each place and the value inside it
#let strip(values, name: none, w: 7.4mm, ht: 6mm, fills: (:), idx: true, size: 8.4pt, label-w: 13.6mm) = {
  let n = values.len()
  let lab(x) = table.cell(stroke: none, align: right + horizon, inset: (right: 1.6mm), x)
  table(columns: (if name != none { (label-w,) } else { () }) + (w,) * n, rows: (if idx { (3.3mm,) } else { () }) + (ht,), inset: 0pt, align: center + horizon,
    stroke: (x, y) => if (idx and y == 0) or (name != none and x == 0) { none } else { 0.6pt + ink },
    ..(if idx { (if name != none { (lab(text(size: 6.6pt, fill: soft-ink)[index]),) } else { () }) + range(n).map(i => table.cell(stroke: none, mono(str(i), size: 6.4pt, fill: soft-ink))) } else { () }),
    ..(if name != none { (lab(name),) } else { () }),
    ..values.enumerate().map(((i, x)) => table.cell(fill: fills.at(str(i), default: none), if x == none { [] } else if type(x) == content { x } else { mono(str(x), size: size, weight: 600) })))
}
// the staircases go up and the chutes go down: the colours of their places on the strip
#let jump-fills = {
  let f = (:)
  for (a, b) in D.stairs { f.insert(str(a), c.tint) }
  for (a, b) in D.chutes { f.insert(str(a), wall-dark) }
  f
}
// a stairwell: flights that turn at each landing, and an arrow at the top
#let stairwell(ht, w: 3.2mm) = box(width: w + 1.2mm, height: ht + 2.2mm, {
  place(top + left, dx: -0.6mm, dy: 2.2mm + ht - 0.5mm, rect(width: w + 2.4mm, height: 1mm, fill: c.deep, radius: 0.3mm))
  place(top + left, dx: (w + 1.2mm) / 2 - 1.6mm, polygon(fill: c.deep, (0mm, 2.2mm), (3.2mm, 2.2mm), (1.6mm, 0mm)))
  place(top + left, dy: 2.2mm, rect(width: w + 1.2mm, height: ht, fill: c.tint, stroke: 0.5pt + c.deep, radius: 0.5mm))
  let n = calc.max(2, int(calc.round(ht / 3.1mm)))
  let fh = (ht - 1.2mm) / n
  place(top + left, dx: 0.6mm, dy: 2.8mm, curve(stroke: (paint: c.deep, thickness: 0.9pt, join: "round", cap: "round"),
    curve.move((0mm, fh * n)), ..range(1, n + 1).map(i => curve.line((if calc.odd(i) { w } else { 0mm }, fh * (n - i))))))
})
// a rubbish chute: a hopper at the top, a pipe, and an arrow at the bottom
#let chute-pipe(ht, w: 2.6mm) = box(width: w + 2mm, height: ht + 4mm, {
  place(top + left, polygon(fill: ink, (0mm, 0mm), (w + 2mm, 0mm), (w + 1mm, 1.6mm), (1mm, 1.6mm)))
  place(top + left, dx: 1mm, dy: 1.6mm, rect(width: w, height: ht, fill: wall-dark, stroke: 0.6pt + ink))
  place(top + left, dx: 0.2mm, dy: 1.6mm + ht, polygon(fill: ink, (0mm, 0mm), (w + 1.6mm, 0mm), (w / 2 + 0.8mm, 2.4mm)))
})
// where a flat sits in the list of rows
#let spot(n) = {
  for (r, row) in D.board.enumerate() {
    let x = row.position(v => v == n)
    if x != none { return (r, x) }
  }
}
// the block as a board: the flats in a zigzag from the void deck, the staircases and the chutes of the list `jump`
#let board-pic(cw: 18.4mm, ch: 14.6mm) = {
  let (rows, cols) = (D.rows, D.cols)
  let (bw, bh) = (cw * cols, ch * rows)
  let (roof, deck, rail) = (5.4mm, 9.4mm, 2.6mm)
  box(width: bw + 13mm, height: roof + bh + deck + 0.6mm, {
    // the roof: a water tank and a row of solar panels
    place(top + left, dx: cw * 0.55, dy: roof - 3.6mm, rect(width: 9mm, height: 3.6mm, fill: wall, stroke: 0.6pt + ink))
    for i in range(4) {
      place(top + left, dx: cw * 2.6 + i * 7.6mm, dy: roof - 2.5mm, polygon(fill: c.tint, stroke: 0.5pt + ink, (0mm, 2.5mm), (5.2mm, 2.5mm), (6.4mm, 0mm), (1.2mm, 0mm)))
    }
    place(top + left, dx: -1.2mm, dy: roof - 0.5mm, rect(width: bw + 2.4mm, height: 1mm, fill: ink))
    // the flats
    for (r, row) in D.board.enumerate() {
      let floor = rows - r
      let y = roof + r * ch
      for (x, n) in row.enumerate() {
        place(top + left, dx: x * cw, dy: y, rect(width: cw, height: ch, fill: if n == D.home { lit } else { white }, stroke: 0.7pt + ink))
        place(top + left, dx: x * cw, dy: y + ch - rail, rect(width: cw, height: rail, fill: wall, stroke: (top: 0.4pt + concrete)))
        // the way to walk: along the corridor, and up at its end
        let last = n == row.fold(0, calc.max)
        if n != D.home {
          let tri = if last { ((0mm, 1.5mm), (1.7mm, 1.5mm), (0.85mm, 0mm)) } else if calc.odd(floor) { ((0mm, 0mm), (1.5mm, 0.8mm), (0mm, 1.6mm)) } else { ((1.5mm, 0mm), (0mm, 0.8mm), (1.5mm, 1.6mm)) }
          place(top + left, dx: x * cw + cw / 2 - 0.8mm, dy: y + ch - rail + 0.5mm, polygon(fill: concrete, ..tri))
        }
        place(top + left, dx: x * cw, dy: y + 1.5mm, box(width: cw, align(center, text(font: "Fira Sans", weight: 700, size: 12pt, str(n)))))
        if n == D.home { place(top + left, dx: x * cw, dy: y + 6.6mm, box(width: cw, align(center, hand(size: 8.4pt)[home]))) }
      }
      place(top + left, dx: bw + 2.2mm, dy: y + ch / 2 - 1.3mm, cond([floor #floor], weight: 600, size: 6.8pt, fill: soft-ink))
    }
    // the staircases and the chutes
    for (a, b) in D.stairs {
      let ((ra, xa), (rb, xb)) = (spot(a), spot(b))
      place(top + left, dx: xa * cw + 1.1mm, dy: roof + rb * ch + 3.4mm, stairwell((ra - rb) * ch + ch - 8.8mm))
    }
    for (a, b) in D.chutes {
      let ((ra, xa), (rb, xb)) = (spot(a), spot(b))
      place(top + left, dx: xa * cw + cw - 5.9mm, dy: roof + ra * ch + 4.8mm, chute-pipe((rb - ra) * ch + ch - 12.2mm))
    }
    // the void deck: pillars, the place to start, and the lift that is down
    let y = roof + bh
    for i in range(cols + 1) {
      place(top + left, dx: calc.min(calc.max(i * cw - 0.9mm, 0mm), bw - 1.8mm), dy: y, rect(width: 1.8mm, height: deck, fill: wall-dark, stroke: 0.5pt + ink))
    }
    place(top + left, dx: -2mm, dy: y + deck, line(length: bw + 4mm, stroke: 0.9pt + ink))
    place(top + left, dx: 2.6mm, dy: y + 1.7mm, box(width: cw - 5.2mm, height: 6mm, fill: c.tint, stroke: 0.7pt + ink, radius: 1pt, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 12pt, "0"))))
    place(top + left, dx: cw + 0.9mm, dy: y + 2.5mm, box(width: cw - 1.8mm, align(center, text(size: 7.4pt, fill: soft-ink)[start here])))
    place(top + left, dx: cw * 2 + 0.9mm, dy: y + 2.5mm, box(width: cw - 1.8mm, align(center, text(size: 7.4pt, fill: soft-ink)[void deck])))
    place(top + left, dx: cw * 4 + 2.4mm, dy: y + 2.2mm, rect(width: 5.6mm, height: 7.2mm, fill: wall, stroke: 0.6pt + ink))
    place(top + left, dx: cw * 4 + 5.2mm, dy: y + 2.2mm, line(length: 7.2mm, angle: 90deg, stroke: 0.5pt + ink))
    place(top + left, dx: cw * 4 + 9mm, dy: y + 3.4mm, hand(size: 7.4pt)[lift])
  })
}
// the list of lists as a table: the index of each row and column, and one item picked out
#let mini-board(hi: (1, 2), w: 8.4mm, ht: 5.2mm) = {
  let lab(x, on) = mono(x, size: 6.4pt, fill: if on { c.deep } else { soft-ink }, weight: if on { 700 } else { 400 })
  table(columns: (10.5mm,) + (w,) * D.cols, rows: (3.8mm,) + (ht,) * D.rows, inset: 0pt, align: center + horizon,
    stroke: (x, y) => if x == 0 or y == 0 { none } else { 0.6pt + ink },
    [], ..range(D.cols).map(x => lab(if x == 0 { "col 0" } else { str(x) }, x == hi.at(1))),
    ..D.board.enumerate().map(((r, row)) => (align(right + horizon, pad(right: 1.4mm, lab("row " + str(r), r == hi.at(0)))),) + row.enumerate().map(((x, n)) =>
      table.cell(fill: if (r, x) == hi { c.tint } else if r == hi.at(0) or x == hi.at(1) { pale } else { none }, mono(str(n), size: 8pt, weight: if (r, x) == hi { 700 } else { 400 })))).flatten())
}
// lamps to shade: rows of circles, with the index of each row and column
#let lamp-grid(rows, cols, u: 6mm) = box(width: cols * u + 9mm, height: rows * u + 4mm, {
  for x in range(cols) { place(top + left, dx: 9mm + x * u, dy: 0mm, box(width: u, align(center, mono(str(x), size: 6.4pt, fill: soft-ink)))) }
  for r in range(rows) {
    place(top + left, dx: 0mm, dy: 4mm + r * u + u / 2 - 1.2mm, box(width: 8mm, align(right, mono("row " + str(r), size: 6.4pt, fill: soft-ink))))
    for x in range(cols) { place(top + left, dx: 9mm + x * u + 0.6mm, dy: 4mm + r * u + 0.6mm, circle(radius: u / 2 - 0.6mm, stroke: 0.7pt + ink)) }
  }
})

// "Jio a friend" for this flat: two lines of your own, three rolls for a friend, and the trail kept covered
#let jio-own = {
  let head(x) = cond(x, weight: 700, size: 7.6pt, track: 0.1em)
  let note(x) = text(size: 8.2pt, fill: soft-ink, x)
  let cell = (x: 8pt, top: 6pt, bottom: 7pt)
  block(width: 100%, above: 0.7em, stroke: 0.8pt + ink, radius: 3pt, clip: true,
    grid(columns: (1.1fr, 0.8fr, 1.1fr),
      block(inset: cell, width: 100%)[
        #head[MY TWO LINES]
        #v(-1.4mm)
        #k("jump[")#blank(w: 9mm)#k("] =") #blank(w: 9mm) #h(1fr) #note[my staircase] \
        #k("jump[")#blank(w: 9mm)#k("] =") #blank(w: 9mm) #h(1fr) #note[my chute]],
      grid.cell(stroke: (left: 0.8pt + ink), inset: cell)[
        #head[THREE ROLLS FOR A FRIEND]
        #v(-1.4mm)
        #blank(w: 9mm) #h(1fr) #blank(w: 9mm) #h(1fr) #blank(w: 9mm) \
        #box(height: 6mm, baseline: 22%, note[from place 0])],
      grid.cell(fill: pale, stroke: (left: 0.8pt + ink), inset: cell)[
        #head[THE TRAIL] #h(1fr) #note[cover it before you swap]
        #v(-1.4mm)
        #k("[")#blank(w: 36mm)#k("]") \
        #text(size: 8.6pt)[Marked by #blank(w: 24mm)]]))
}

#let pages = flat-pages[
#opener(
  before: (("B2.2.1", [static or dynamic]), ("B2.3.3", [loops])),
  story: [Quiz scores in rows and columns are on the site, in lesson B2.2.2.],
  agak: [The lift at Blk 16 is broken again, and home is flat 20, on the top floor. So the children of the block turn the climb into a game. Roll a die and walk that many flats from the void deck. A staircase takes a counter up. A rubbish chute takes it down.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 4. For (c), see Relak one corner.]
      v(-1.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.7mm, align: (left + bottom, right + bottom),
        [(a) The board, kept in one list: how many places?], blank(w: 14mm),
        [(b) The fewest rolls that can take a counter home?], blank(w: 14mm),
        [(c) Two players: about how many turns each?], blank(w: 14mm))
    })])

#sec([Like this], [one game, by hand], note: [Play it first. No die? There are rolls in Relak one corner.])
#grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  board-pic(),
  {
    set text(size: 9.3pt)
    set par(leading: 0.54em)
    v(4.6mm)
    cond([HOW TO PLAY], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
    v(-1.2mm)
    set enum(body-indent: 4pt, spacing: 0.62em, numbering: n => text(weight: 700, str(n)))
    [+ Put a counter on place 0. Roll, and walk that many flats.
     + At the foot of a staircase, go up to its top.
     + At the mouth of a chute, slide down to its end.
     + Home is flat 20. A roll that would pass it is not used.]
    v(0.6mm)
    grid(columns: (auto, 1fr, auto, 1fr), column-gutter: 2mm, align: left + horizon,
      stairwell(6.4mm), [stairs: up], chute-pipe(5.2mm), [chute: down])
    v(2.6mm)
    notice([Lift B], turn: -1deg)[Under repair. Please use the stairs. The chute is for rubbish only.]
  })
#v(-0.8mm)
The program keeps the whole board in one list, `jump`. For any place `n`, the item `jump[n]` says where a counter that stops on `n` will end.
#v(-0.4mm)
#strip(D.jump, name: k("jump"), fills: jump-fills)
#v(-1mm)
#small-note[Most places keep the counter: #k("jump[4]") is #D.jump.at(4). A staircase sends it up: #k("jump[3]") is #D.jump.at(3). A chute sends it down: #k("jump[17]") is #D.jump.at(17).]
#v(0.8mm)
One game: the rolls are #D.rolls.slice(0, -1).map(str).join(", ") and #D.rolls.last(). The counter starts on place 0.
#v(-1.6mm)
#grid(columns: (97mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  {
    set text(size: 9.3pt)
    ruled((9mm, 24mm, 33mm, 12mm, 1fr), ([roll], [`place + roll`], [`jump[place + roll]`], [`place`], []),
      D.worked.map(r => (mono(str(r.roll), weight: 600), ha(str(r.asked - r.roll) + " + " + str(r.roll) + " = " + str(r.asked)), ha("jump[" + str(r.asked) + "] is " + str(r.place)), ha(r.place),
        align(left, hand(size: 8.6pt, (stairs: "up", chute: "down", stay: "", home: "home").at(r.how))))).flatten(), row-h: 5.4mm, first: center)
  },
  {
    v(-0.4mm)
    tint-note([Your turn])[The rolls are #D.turn.slice(0, -1).map(str).join(", ") and #D.turn.last(). \ The counter stops on #blank(w: 8.5mm), #blank(w: 8.5mm) and #blank(w: 8.5mm).]
  })

#page-end()
#sec([Like this], [the same game in code], note: [Line 6 is the whole move.])
Three lists do the work. `jump` is the board. `rolls` holds what the die showed. `trail` starts empty, and line 7 adds the counter's new place to its end after every roll.
#v(-0.4mm)
#listing(D.py_game, lang: "python", title: "Python", size: 7.6pt, tags: ("1": 1, "6": 2))
#v(-1.4mm)
#listing(D.jv_game, lang: "java", title: "Java", size: 7.6pt, tags: ("1": 1, "6": 2))
#v(-1.6mm)
#small-note[Both print #k(D.out_game.at(0)) and then #k(D.out_game.at(1)): the first place on the trail, and how many places it has. Java needs #text(size: 7.6pt, k("import java.util.ArrayList;")) above its class.]

#sec([Like this], [the block as a list of lists], note: [Which floor is flat 13 on?])
#grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + horizon, left + top),
  [A block is a list of floors, and a floor is a list of flats. So `board` is a list of four rows, and each row is a list of five flats. Row 0 is the top floor, as on paper. The table shows #k("board[1][2]"): go to row 1, then to column 2 of that row. In the listings, lines 7 and 8 walk along every row in turn.],
  mini-board())
#v(-0.4mm)
#grid(columns: (75mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
  listing(D.py_floor, lang: "python", title: "Python", size: 7.2pt, tags: ("9": 3)),
  listing(D.jv_floor, lang: "java", title: "Java", size: 7.2pt, tags: ("9": 3)))
#v(-1.6mm)
#small-note[Both print #k(D.out_floor.at(0)). #k("len(board)") is #D.rows, the number of rows. #k("len(board[row])") is #D.cols, the number of flats in that row. Row 0 is floor #D.rows, so the floor is #k("len(board) - row").]

#sec([Die die must know], [three facts], note: [The numbers are the ones beside the listings.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Count from 0.], [`jump` has #D.jump.len() items, so its indexes run from 0 to #D.home. There is no #k("jump[" + str(D.jump.len()) + "]").]),
    (2, [An index is not a value.], [An index says where, and a value says what. At index 3 sits the value #D.jump.at(3).]),
    (3, [Row, then column.], [#k("board[1][2]") is row 1, then column 2 of that row: flat #D.board.at(1).at(2).]),
  ).map(((n, a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#strip(D.jump, name: k("jump"), fills: jump-fills)
#Q(1, parts: true)[
  A program can ask the list `jump` two kinds of question.
  #part("a", m: 1)[By index: #k("jump[6]") is #blank(w: 10mm), #k("jump[16]") is #blank(w: 10mm) and #k("jump[20]") is #blank(w: 10mm).]
  #part("b", m: 1)[By value: 7 sits at index #blank(w: 10mm) and at index #blank(w: 10mm), and 17 sits at #blank(w: 26mm).]
  #part("c", m: 1)[One of the two kinds needs a search through the list. Which kind, and why? #ln(1)]
]
#Q(2, parts: true)[
  A new game has #k("rolls = " + as-list(D.q2_rolls)). Trace lines 5 to 7 of the listing.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (84mm,) + (15mm,) * D.q2_rolls.len(), rows: (5.6mm, 6.2mm, 6.2mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 2 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x > 0 { 0.6pt + rule-grey } else { none }),
      table.cell(fill: pale)[`roll`], ..D.q2_rolls.map(r => table.cell(fill: pale, mono(str(r), weight: 600))),
      [`place + roll`, the index that line 6 asks for], ..([],) * D.q2_rolls.len(),
      [`place`, which line 7 adds to `trail`], ..([],) * D.q2_rolls.len())
  })
  #part("a", m: 1)[Fill in the two empty rows.]
  #part("b", m: 1)[After the loop, #k("trail[0]") is #blank(w: 10mm), #k("len(trail)") is #blank(w: 10mm) and the last item is #k("trail[")#blank(w: 9mm)#k("]").]
  #part("c", m: 1)[Line 5 could be #k("for i in range(len(rolls)):") and do the same job. \ Then line 6 needs #blank(w: 24mm) in place of `roll`.]
]
#Q(3, parts: true)[
  The gecko gives the worked example one more roll: #k("rolls = " + as-list(D.rolls + (D.q3_extra,))). The counter is home after five rolls, and the loop goes round once more.
  #part("a", m: 1)[The program stops at line #blank(w: 9mm). \ Java's message ends: #h(1mm) #k("Index") #blank(w: 9mm) #k("out of bounds for length") #blank(w: 9mm)]
  #part("b", m: 1)[The list has that many items. Why is there no item with that index? #ln(1)]
  #part("c", m: 1)[Rule 4 of the game needs one more line, above line 6. \ Complete it: #h(1mm) #k("if place + roll") #blank(w: 10mm) #k("len(jump):")]
]

#land(2)
#Q(4, parts: true)[
  A game left #k("trail = " + as-list(D.q9_trail)). Work back from the trail.
  #part("a", m: 2)[The rolls were #k("[")#blank(w: 9mm)#k(",") #blank(w: 9mm)#k(",") #blank(w: 9mm)#k(",") #blank(w: 9mm)#k("]"). Could any other rolls leave this trail? #blank(w: 14mm)]
  #part("b", m: 1)[The fewest rolls from place 0 to flat #D.home: #blank(w: 9mm) #h(3mm) Which rolls? #blank(w: 30mm)]
]

#page-end()
#Q(5, parts: true)[
  The list of lists `board` holds the same #D.home flats. Predict each value.
  #v(0.4mm)
  #grid(columns: (66mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_floor.slice(0, D.rows), lang: "python", size: 7.6pt),
    {
      part("a", m: 2)[#k("board[0][0]") #blank(w: 9mm) #h(2mm) #k("board[3][0]") #blank(w: 9mm) \ #k("board[1][4]") #blank(w: 9mm) #h(2mm) #k("board[2][1]") #blank(w: 9mm)]
      part("b", m: 1)[#k("board[2]") is #blank(w: 42mm) \ and #k("len(board[2])") is #blank(w: 9mm).]
    })
]
#Q(6, parts: true)[
  Two walks through `board`. Both start with an empty list `seen`, and line 4 is the same in both.
  #v(0.4mm)
  #grid(columns: (1fr, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.py_walk, lang: "python", title: "Walk A", size: 7.2pt),
    listing(D.py_walk_cols, lang: "python", title: "Walk B", size: 7.2pt))
  #part("a", m: 1)[After walk A, the first six items of `seen` are #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm)]
  #part("b", m: 1)[After walk B, the first six items of `seen` are #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm)]
  #part("c", m: 1)[Line 4 runs #blank(w: 9mm) times in walk A and #blank(w: 9mm) times in walk B. \ The walk that goes along each corridor in turn is walk #blank(w: 9mm).]
]
#Q(7)[
  Can the program read each item? Write the value, or write "stops". Python counts a negative index from the end of a list, so #k("-1") is the last item. Java has no such rule.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 6mm,
      ruled((1fr, 19mm, 19mm), ([the item], [Python], [Java]), (k("board[0][4]"), [], [], k("board[4][0]"), [], [])),
      ruled((1fr, 19mm, 19mm), ([the item], [Python], [Java]), (k("board[3][5]"), [], [], k("board[-1][0]"), [], [])))
  })
]
#Q(8)[
  Say it in Java. In the listings, `jump` and `board` are arrays and `trail` is an `ArrayList`.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 6mm,
      ruled((33mm, 1fr), ([Python], [Java]), (k("len(jump)"), [], k("len(trail)"), [], k("trail[0]"), [])),
      ruled((33mm, 1fr), ([Python], [Java]), (k("trail.append(place)"), [], k("len(board)"), [], k("len(board[2])"), [])))
  })
]
#Q(9, parts: true)[
  Four can play. #k("players = " + "[" + D.players.map(p => "\"" + p + "\"").join(", ") + "]") and #k("places = [0, 0, 0, 0]") keep the game: the colour at index 1 owns the place at index 1.
  #part("a", m: 2)[Blue rolls a 3. Complete the move: #h(1mm) #k("places[")#blank(w: 8mm)#k("] = jump[places[")#blank(w: 8mm)#k("] +") #blank(w: 8mm)#k("]") \ Now `places` is #blank(w: 40mm).]
  #part("b", m: 2)[Green is called home for dinner, and #k("players.remove(\"green\")") takes out the name. To take out the item at index `i` there is #k("pop(i)"), and every item after it moves down one index. \ Green's place is taken out with #k("places.pop(")#blank(w: 8mm)#k(")"). Then yellow is at index #blank(w: 8mm) of both lists. \ Without the #k("pop"), yellow would get the place of #blank(w: 20mm).]
]

#page-end()
#land(3)
#Q(10, parts: true)[
  Every Singaporean household can claim CDC vouchers to spend at neighbourhood shops. They come in \$2, \$5 and \$10. A wallet app keeps one household's vouchers in #k("vouchers = " + as-list(D.vouchers)), and a \$5 voucher has just been spent.
  #part("a", m: 1)[In Python, #k("vouchers.remove(5)") leaves #k("[")#blank(w: 44mm)#k("]").]
  #part("b", m: 2)[In Java, `vouchers` is an #k("ArrayList<Integer>"), and the same call leaves #k(D.jv_vouchers). \ What did Java take the 5 to be? #blank(w: 34mm) #h(2mm) The wallet now shows \$#blank(w: 10mm) too little.]
]
#Q(11, parts: true)[
  The number on the front of a bus is made of small lamps. One digit is five rows of three lamps: 1 is on and 0 is off.
  #v(0.4mm)
  #grid(columns: (52mm, 30mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + top),
    listing(D.py_lamps, lang: "python", size: 7.6pt),
    lamp-grid(5, 3),
    {
      part("a", m: 1)[Shade the lamps that are on. \ The digit is #blank(w: 9mm).]
      part("b", m: 1)[Two lines turn it into a 3: \ #k("lamps[")#blank(w: 7mm)#k("][")#blank(w: 7mm)#k("] = 0") \ #k("lamps[")#blank(w: 7mm)#k("][")#blank(w: 7mm)#k("] = 1")]
    })
  #part("c", m: 1)[Write the line that turns off the middle lamp of the top row. #blank(w: 44mm)]
]
#Q(12, parts: true)[
  A technician says that the 15 lamps are wired one after another, row after row, so one list will do: \ #k("run = " + as-list(D.lamps.flatten())) \ The lamp at row `r` and column `c` is then #k("run[r * 3 + c]").
  #part("a", m: 1)[The lamp at row 3, column 2 is #k("run[")#blank(w: 9mm)#k("]"). #h(4mm) #k("run[7]") is the lamp at row #blank(w: 9mm), column #blank(w: 9mm).]
  #part("b", m: 2)[Like that also can? Name one job that is easier with `lamps` and one that is easier with `run`. #ln(2)]
]
#Q(13, parts: true)[
  This book's Blk 5 has #D.pages.len() levels of flats. `pages` holds the number of pages of each flat, level by level. The gecko adds them up.
  #v(0.4mm)
  #listing(("pages = " + "[" + D.pages.map(as-list).join(", ") + "]",) + D.py_gecko, lang: "python", size: 7.6pt)
  #part("a", m: 1)[#k("len(pages)") is #blank(w: 9mm), #k("len(pages[3])") is #blank(w: 9mm) and #k("len(pages[4])") is #blank(w: 9mm).]
  #part("b", m: 1)[The loop never reads #k("pages[")#blank(w: 7mm)#k("][")#blank(w: 7mm)#k("]"). \ The program stops when line 5 asks for #k("pages[")#blank(w: 7mm)#k("][")#blank(w: 7mm)#k("]").]
  #part("c", m: 1)[Write line 4 again so that every row is read to its own end. #blank(w: 58mm)]
]

#page-end()
#land(4)
#Q(14, parts: true)[
  The roof of a block has solar panels, which make electricity for its common areas by day. The panels are wired in groups, and `kwh[r][g]` is the energy from group `g` of row `r` yesterday, in kilowatt-hours.
  #v(0.4mm)
  #listing(D.py_roof, lang: "python", size: 7.6pt, width: 74mm)
  #part("a", m: 2)[State the value of #k("kwh[2][3]") and the value of #k("len(kwh[1])"). #h(3mm) #blank(w: 14mm) #h(2mm) #blank(w: 14mm)]
  #part("b", m: 3)[Construct code that outputs the total energy of each row, one row to a line. #v(0.6mm) #code-paper(rows: 7)]
  #part("c", m: 3)[A group that gives less than 10 kWh may be dirty or in shade. Construct code that outputs the row and the group of each such group. #v(0.6mm) #code-paper(rows: 7)]
  #part("d", m: 2)[A seventh group is later added to row 0 only. Explain why a loop written with #k("range(6)") no longer does the job, and state what should be written in its place. #ln(2)]
]

#sec([Jio a friend], [set your own question])
In pencil, add one staircase and one chute of your own to the board. Write the two lines that change `jump`, and work out the trail for three rolls. Then jio a friend: swap books, and mark each other's trail.
#jio-own

#page-end()
#sec([Knock next door], [other points of view], note: [The same list looks different from each flat. Knock on at least two doors.])
#K(1)[
  In Java an `int` takes 4 bytes, and the items of an array sit side by side in memory. Say that `jump[0]` starts at address 1000. Then `jump[1]` starts at 1004, and the machine finds any item with one sum: 1000 + index × 4.
][#k("jump[20]") starts at address #blank(w: 14mm). Why is the first index 0, and not 1? #lines(1)]
#K(2)[
  The gecko builds an empty board in one line, and then marks its own flat. \ #k("grid = [[0] * 5] * 4") #h(1.5mm) then #h(1.5mm) #k("grid[0][0] = 9") \ Python then shows `grid` as #text(size: 8.6pt, k(D.out_alias)).
][How many rows did the short cut really make? #blank(w: 10mm) \ A way that works is #k("grid = []"), then #k("for row in range(4):") and #k("grid.append(")#blank(w: 22mm)#k(")").]
#K(3, gap: none)[
  A tester looks for the input that makes a program fail. Write three lists of rolls to test the game of the listing, each for a different reason. One of them must stop the program at its last line.
][#block(width: 100%, above: 0.6em, below: 0.2em, table(columns: (44mm, 44mm, 1fr), rows: (auto,) + (6mm,) * 3, align: center + horizon,
  ..thead([`rolls`], [the trail I expect], [why this test])))]
#K(8)[
  The address of a flat is an index of two parts. Blk 5 \#04-02 is Level 4, flat 2. People count from 1 and lists count from 0, so in a list `block` that starts at Level 1, it is `block[3][1]`.
][In the same list, \#01-04 is #k("block[")#blank(w: 8mm)#k("][")#blank(w: 8mm)#k("]"). Name one more thing in your day that needs two indexes, and say which of the two comes first. #lines(1)]
#K(10)[
  A candidate must output every place in `trail`. The answer runs without an error, and it still loses a mark: #h(1mm) #k("for i in range(1, len(trail)):") #h(2mm) #k("print(trail[i])")
][Which place is never output? #blank(w: 22mm) \ A first line that earns the mark: #blank(w: 62mm)]

#v(1fr)
#sec([Relak one corner], [play it again, with reasons])
#block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 9pt, top: 7pt, bottom: 8pt), breakable: false, {
  set text(size: 9.3pt)
  set par(leading: 0.56em)
  [On old boards from India, each ladder was a virtue and each snake a vice. On this board, say the reason aloud as you go up or down.]
  v(-0.4mm)
  grid(columns: (12.5mm, 1fr, 12.5mm, 1fr, 12.5mm, 1fr), row-gutter: 2mm, column-gutter: 1.5mm, align: left + top,
    ..(
      ([1 to 10], [You counted from 0.]), ([3 to 13], [You checked `len` first.]), ([6 to 15], [You said the row first.]),
      ([16 to 5], [You took out the wrong 5.]), ([17 to 7], [You put the column first.]), ([19 to 2], [You asked for #k("jump[21]").]),
    ).map(((a, b)) => (text(weight: 700, a), b)).flatten())
  v(-0.2mm)
  [*No die?* Use these rolls in order, and cross each one out as you use it. \ #text(font: "Fira Mono", size: 9.6pt, D.strip.map(str).join(" "))]
  v(-0.8mm)
  [*Guess (c).* A program played #D.model.games_text games for two. Half of them were over within #D.model.half turns each.]
})

#page-end()
#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([A list of 21 items has a last index of 21.], [#k("board[2][3]") is the item in column 2 of row 3.], [When an item is taken out of a list, its place stays empty.], [#k("for roll in rolls:") gives `roll` the indexes 0, 1, 2 and so on.])

#sec([Letterbox], [mail from other flats], note: [The same idea turns up all over the estate.])
#M("B2.2.1")[In the Java listing, `jump` is an array and `trail` is an `ArrayList`. Give the reason for each choice.][#lines(1)]
#M("B2.3.3")[A loop inside a loop multiplies. Line 9 of the second listing runs 4 × 5 times. For a block of 50 floors with 40 flats on each, it runs #blank(w: 16mm) times.]
#M("A1.2.2")[A photo is a list of rows of pixels, and each pixel is three numbers: red, green and blue. One photo is 4,000 pixels wide and 3,000 pixels high. #h(2mm) Pixels: #blank(w: 26mm) #h(2mm) Numbers: #blank(w: 26mm)]
#M("B2.1.2")[A string has indexes too: with #k("word = \"lift\""), #k("word[0]") is #k("\"l\""). But the line #k("word[0] = \"g\"") stops a Python program. Write a line that makes #k("\"gift\"") from `word` in another way.][#lines(1)]

#sec([Double confirm], [check before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    set list(marker: tick-box, body-indent: 6pt, spacing: 0.75em)
    [- I marked the stairs with the answers on the site, code #text(font: "Fira Mono", size: 8.6pt, weight: 700, F.code).
     - I played one game and wrote down my trail.
     - My three guesses were off by #blank(w: 8mm), #blank(w: 8mm) and #blank(w: 8mm).]
    v(1.6mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 18mm, h: 15mm), chop(F.code, r: 11.6mm),
      text(size: 9pt)[*Colour your window*, here and on the block at the front. Then get the chop. \ Date #blank(w: 24mm)])
  },
  {
    can-table()
    v(-1mm)
    text(size: 9pt)[When all four ticks are in the last column, the flat is yours.]
  })

#sec([Lobang], [exam tips])
- Before you write `x[i]`, ask how big `i` can get. The last index is `len(x) - 1`.
- For a 2D list, say it aloud: row, then column. `len(t)` counts the rows, and `len(t[r])` the items of row `r`.
- In Java, `list.remove(5)` takes out index 5. To take out the value 5, write `list.remove(Integer.valueOf(5))`.

#v(1fr)
#next-door[A stack of stools comes next. Before you go, stack five books. Which book can you take first without lifting another?]
]

#let key = keyplan(
  doors-note: [The other five open in \#02-01, \#02-03 and \#02-04. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, one game, both listings, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 15 minutes.
    ]
    kp([Play it out], [before question 1])[Chalk 21 places on the floor. One pupil is the counter, one holds `jump` on a card and says where the counter ends, and one writes `trail` on the board. Roll five times. Which pupil could the program not do without?]
    kp([Two speeds], [same flat])[*More time:* stay with the strip of `jump`: one pupil names an index, the next names a value. \ *Flying:* change the game so that `jump` is made from two short lists of pairs, `stairs` and `chutes`.]
    kp([Sources], [for the facts])[#text(size: 8.6pt, F.map.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ]))]
  })
