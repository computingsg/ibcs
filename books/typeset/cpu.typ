// The computer of Blk A1, drawn twice with every part in the same place:
//   court(...)   the game at the telematch, seen from above: the caller, the calculator, five players with boards, runners
//                in three lanes, and sixteen pails. Natural size 96 mm x 54 mm.
//   cpu(...)     the plain machine: a CPU with its control unit, ALU, registers and buses, and primary memory.
//                Natural size 79 mm x 54 mm. Side by side they fill the 178 mm of a page.
// Its states come from code/court_cpu.py through a flat's data script. Both pictures take the same options:
//
//   #import "../cpu.typ": court, cpu, board, photo
//   #court(boards: (PC: 4), pails: D.pails)                       one state. A board that is not named is wiped clean
//   #cpu(boards: (PC: 4, MAR: 4), memory: ((4, "LOAD 12"), none, (12, 32)))    none in `memory` is a row of dots
//
//   boards    what each board shows, by name: PC, MAR, MDR, IR, AC
//   write     boards (or "pail 12", "address 12") left empty, with a dotted line to write on: ("MAR", "AC")
//   steps     numbers on the routes, to match the rows of a table: ("PC>MAR": 1, "address": 2, "control": 2, "data": 3,
//             "MDR>IR": 4, "PC": 5). Routes: "PC>MAR", "IR>MAR", "MDR>IR", "MDR>AC", "AC>MDR", "MDR>ALU", "AC>ALU",
//             "ALU>AC", "IR>CU", the lanes "address", "data", "control", and a board by its name. A route without a
//             number: ("MDR>AC": none). "data" draws both heads; "data in" and "data out" draw one.
//   letters   parts whose name is taken away and replaced by a letter, for a question: (CU: "A", ALU: "B", data: "C").
//             Parts: CU, ALU, PC, MAR, MDR, IR, AC, address, data, control, memory
//   missing   parts that are gone. Their place is drawn in dashes: ("ALU",) or ("MDR",)
//   runners   court only, slips on the lanes: (address: "4", data: "LOAD 12", control: "read")
//   crews: 2  court only, and cores: 2 for cpu: a second whole crew (or core) at the same pails (or memory). These pictures
//             are wider: 118 mm x 54 mm for the court and 91 mm x 54 mm for the machine. They take pails, memory and zoom
//   names     cpu only: false leaves out the full names above the registers and the ALU, as an exam diagram does
//   zoom      1 is the natural size; 1.3 makes picture and words larger
//
//   board(name, value, w:, h:, size:, write:)   one board by itself
//   photo(title, (("PC", 5), ("MAR", none)), write: ("MAR",))    a photo of some boards, with a caption under it
//   chip(cores: 8, others: ([GPU], [neural engine]), w:, h:)      a phone's chip from above: its cores and its co-processors
//   player(x, y, shirt:, reach:)                 one player from above, inside a box of your own, in mm
#import "theme.typ": *

#let board-order = ("PC", "MAR", "MDR", "IR", "AC")
#let full-names = (PC: [program \ counter], MAR: [memory \ address register], MDR: [memory \ data register], IR: [instruction \ register], AC: [accumulator])
#let wiped = rgb("#e9e6dd")
#let on-it = (bottom: (paint: concrete, thickness: 0.6pt, dash: (0.6pt, 1.8pt)))

// a board: its name on a dark strip, and under it what it shows
#let board(name, value, w: 13.6mm, h: 8.8mm, size: 7.4pt, write: false, mark: false, letter: none) = context {
  let c = blocks.at(blk.get())
  let strip = h * 0.37
  box(width: w, height: h, {
    place(top + left, rect(width: w, height: h, radius: 0.8mm, stroke: 0.9pt + ink, fill: if write { white } else if value == none { wiped } else if mark { c.tint } else { white }))
    place(top + left, block(width: w, height: strip, radius: (top: 0.8mm), fill: if letter == none { ink } else { white }, stroke: 0.9pt + ink,
      align(center + horizon, if letter == none { text(font: "Fira Sans", stretch: 85%, weight: 700, size: size * 0.92, fill: white, tracking: 0.04em, name) } else { text(font: "Fira Sans", weight: 700, size: size, fill: c.deep, letter) })))
    if write {
      place(top + left, dx: 1.4mm, dy: strip, box(width: w - 2.8mm, height: h - strip - 1.2mm, stroke: on-it))
    } else if value != none {
      place(top + left, dy: strip, box(width: w, height: h - strip, align(center + horizon, mono(str(value), size: size, weight: 700))))
    }
  })
}

// a photo of a few boards, with words under it
#let photo(title, boards, write: (), w: auto, bw: 17mm, bh: 10.4mm, gap: 2.4mm, words: 24pt) = {
  let n = boards.len()
  let wide = if w == auto { n * bw + (n - 1) * gap + 7mm } else { w }
  box(width: wide, stroke: 0.7pt + concrete, fill: white, radius: 0.6mm, inset: 1.6mm, {
    block(width: 100%, fill: pale, inset: (y: 2mm), below: 1.6mm, align(center, grid(columns: n, column-gutter: gap, ..boards.map(b => board(b.at(0), b.at(1), w: bw, h: bh, size: 8.6pt, write: write.contains(b.at(0)))))))
    block(height: words, width: 100%, above: 0mm, below: 0mm, { set par(leading: 0.42em); set text(size: 8.6pt); title })
  })
}

// ---------- the parts of the two pictures ----------
#let number-dot(n, size: 3.5mm) = context circle(radius: size / 2, fill: blocks.at(blk.get()).deep, stroke: 0.7pt + white, inset: 0pt, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 6.6pt, fill: white, str(n))))
// a line through points (in mm), with an arrowhead at its end and, for two-way traffic, at its start
#let route(points, both: false, weight: 1.3pt, colour: ink, head: 1.9) = {
  let tip(at, from) = {
    let (dx, dy) = (at.at(0) - from.at(0), at.at(1) - from.at(1))
    let far = calc.max(calc.abs(dx), calc.abs(dy))
    let (ux, uy) = (dx / far, dy / far)
    (back: (at.at(0) - ux * head * 0.8, at.at(1) - uy * head * 0.8),
      shape: place(top + left, polygon(fill: colour, stroke: none, (at.at(0) * 1mm, at.at(1) * 1mm),
        ((at.at(0) - ux * head - uy * head * 0.5) * 1mm, (at.at(1) - uy * head + ux * head * 0.5) * 1mm),
        ((at.at(0) - ux * head + uy * head * 0.5) * 1mm, (at.at(1) - uy * head - ux * head * 0.5) * 1mm))))
  }
  let end = tip(points.last(), points.at(points.len() - 2))
  let start = tip(points.first(), points.at(1))
  let p = points
  p.at(p.len() - 1) = end.back
  if both { p.at(0) = start.back }
  for i in range(p.len() - 1) {
    place(top + left, line(start: (p.at(i).at(0) * 1mm, p.at(i).at(1) * 1mm), end: (p.at(i + 1).at(0) * 1mm, p.at(i + 1).at(1) * 1mm), stroke: (paint: colour, thickness: weight, cap: "round")))
  }
  end.shape
  if both { start.shape }
}
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let mid(x, y, w, h, body) = at(x - w / 2, y - h / 2, box(width: w * 1mm, height: h * 1mm, align(center + horizon, body)))
#let tiny(body, fill: ink, size: 6.8pt, weight: 600) = text(font: "Fira Sans", stretch: 85%, weight: weight, size: size, fill: fill, body)

// where things stand, in mm from the top left corner. The court and the machine share it.
#let cell = (IR: (2.2, 19.6), PC: (17.8, 19.6), MAR: (33.4, 19.6), ALU: (2.2, 41.4), AC: (17.8, 41.4), MDR: (33.4, 41.4))
#let (bw, bh) = (13.6, 8.8)
#let lane-y = (control: 6.6, address: 24.0, data: 45.8)

// a player from above: shoulders, two arms to the thing in front of them (reach, in mm), and a head of hair
#let player(x, y, shirt: white, reach: 2.4) = {
  for side in (-1, 1) {
    at(x + side * 2.9 - 0.55, y - 0.2, rect(width: 1.1mm, height: (reach + 0.2) * 1mm, radius: 0.5mm, fill: shirt, stroke: 0.6pt + ink))
  }
  at(x - 3.6, y - 1.1, rect(width: 7.2mm, height: 2.2mm, radius: 1.1mm, fill: shirt, stroke: 0.7pt + ink))
  at(x - 1.5, y - 1.7, circle(radius: 1.5mm, fill: ink, stroke: 0.5pt + white))
  at(x - 0.9, y - 1.2, circle(radius: 0.32mm, fill: concrete))
}
#let gone(x, y, w, h, words) = {
  at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: 0.8mm, stroke: (paint: concrete, thickness: 0.9pt, dash: (1.6pt, 1.8pt))))
  mid(x + w / 2, y + h / 2, w, h, tiny(fill: soft-ink, size: 6.2pt, words))
}

// the routes inside the crew or the CPU, as points
#let inner-routes(r) = {
  let edge(name, side) = {
    let (x, y) = cell.at(name)
    (w: (x, y + bh / 2), e: (x + bw, y + bh / 2), n: (x + bw / 2, y), s: (x + bw / 2, y + bh)).at(side)
  }
  (
    "PC>MAR": (edge("PC", "e"), edge("MAR", "w")),
    "MDR>IR": ((cell.MDR.at(0), cell.MDR.at(1) + 2.2), (cell.MDR.at(0) - 1.2, cell.MDR.at(1) + 2.2), (cell.MDR.at(0) - 1.2, 32.8), (cell.IR.at(0) + 6.8, 32.8), edge("IR", "s")),
    "MDR>AC": (edge("MDR", "w"), edge("AC", "e")),
    "AC>MDR": (edge("AC", "e"), edge("MDR", "w")),
    "AC>ALU": (edge("AC", "w"), edge("ALU", "e")),
    "ALU>AC": (edge("ALU", "e"), edge("AC", "w")),
    "MDR>ALU": ((cell.MDR.at(0) + 6.8, cell.MDR.at(1) + bh), (cell.MDR.at(0) + 6.8, 52.6), (cell.ALU.at(0) + 6.8, 52.6), edge("ALU", "s")),
    "IR>MAR": ((cell.IR.at(0) + 10, cell.IR.at(1) + bh), (cell.IR.at(0) + 10, 31.2), (cell.MAR.at(0) + 8, 31.2), edge("MAR", "s")),
    "IR>CU": (edge("IR", "n"), (cell.IR.at(0) + 6.8, 11.2)),
  ).at(r)
}
// where the number of a route stands
#let number-at = ("PC>MAR": (32.4, 27.4), "MDR>IR": (20.6, 32.8), "MDR>AC": (32.4, 49.4), "AC>MDR": (32.4, 49.4), "AC>ALU": (16.8, 49.4), "ALU>AC": (16.8, 49.4),
  "MDR>ALU": (24.6, 52.6), "IR>MAR": (26, 31.2), "IR>CU": (11.6, 14.4), PC: (18, 28.4), MAR: (46.8, 28.4), MDR: (46.8, 50.2), IR: (2.4, 28.4), AC: (18, 50.2))
#let has(steps, key) = steps.keys().contains(key)
#let lane-step(steps, lane) = {
  let k = steps.keys().find(k => k == lane or k.starts-with(lane + " "))
  if k == none { none } else { (key: k, n: steps.at(k)) }
}

// a lane of the court, or a bus of the machine
#let lane(name, x0, x1, label, steps: (:), letter: none, slip: none, missing: false, people: true, deep: ink, tint: pale, ys: lane-y) = {
  let y = ys.at(name)
  let hit = lane-step(steps, name)
  let h = if people { 7.6 } else { 4.6 }
  if missing { return gone(x0, y - h / 2, x1 - x0, h, [gone]) }
  at(x0, y - h / 2, rect(width: (x1 - x0) * 1mm, height: h * 1mm, fill: if people { white } else { tint }, stroke: if people { (y: (paint: concrete, thickness: 0.8pt, dash: (2.4pt, 1.6pt))) } else { (y: 0.7pt + ink) }))
  let both = name == "data" and (hit == none or not (hit.key.ends-with(" in") or hit.key.ends-with(" out")))
  let back = hit != none and hit.key.ends-with(" in")
  let ay = if people { y + 2.1 } else { y }
  let line = if back { ((x1 - 0.6, ay), (x0 + 0.6, ay)) } else { ((x0 + 0.6, ay), (x1 - 0.6, ay)) }
  route(line, both: both, weight: if hit != none { 1.5pt } else { 0.9pt }, colour: if hit != none { deep } else { ink })
  let words = if letter != none { text(font: "Fira Sans", weight: 700, size: 8.4pt, fill: deep, letter) } else { box(tiny(size: if people and x1 - x0 < 30 { 6.3pt } else { 6.8pt }, label)) }
  let long = x1 - x0 > 30
  if people {
    if slip == none { mid((x0 + x1) / 2, y - 1.5, x1 - x0 + 2, 3.6, words) } else {
      if long { mid(x0 + 32, y - 1.5, 20, 3.6, words) } else { mid((x0 + x1) / 2, y - 5.6, 20, 3, words) }
      let cx = if long { x0 + 8 } else { x0 + 3.9 }
      player(cx, y - 1.5, shirt: tint, reach: 0.6)
      at(cx + 3.9, y - 3.2, box(fill: white, stroke: 0.6pt + ink, inset: (x: 1.4pt, y: 1.6pt), mono(size: 6pt, weight: 700, str(slip))))
    }
  } else if letter != none { mid((x0 + x1) / 2, y - 4.1, x1 - x0 + 4, 3, words) } else {
    // the name of a bus stands above it, in two lines, because the gap is narrow
    at((x0 + x1) / 2 - 7, y - 8.2, box(width: 14mm, height: 5.6mm, align(center + bottom, { set par(leading: 0.26em); show " ": linebreak(); tiny(size: 7pt, label) })))
  }
  if hit != none and hit.n != none { mid((x0 + x1) / 2, if people { ay } else { y }, 4, 4, number-dot(hit.n)) }
}

// the crew of the court, without its lanes: 48 mm wide
#let crew(boards, write, steps, letters, missing, c) = {
  // the caller, with a loudhailer
  if missing.contains("CU") { gone(2.2, 2.2, 13.6, 9, [caller gone]) } else {
    player(6.4, 5.4, shirt: c.main, reach: 0)
    at(8.9, 3.7, polygon(fill: white, stroke: 0.7pt + ink, (0mm, 1.1mm), (3.4mm, 0mm), (3.4mm, 3.4mm), (0mm, 2.3mm)))
    if "CU" in letters { mid(6.4, 9.6, 8, 3.4, text(font: "Fira Sans", weight: 700, size: 8.4pt, fill: c.deep, letters.CU)) } else { mid(6.4, 9.3, 14, 3, tiny[caller]) }
  }
  // the calculator, with a calculator
  let (ax, ay) = cell.ALU
  if missing.contains("ALU") { gone(ax, ay - 4.4, bw, bh + 4.4, [calculator \ gone]) } else {
    player(ax + 5.4, ay - 2.2, shirt: c.main)
    at(ax + 3.1, ay + 0.3, rect(width: 4.6mm, height: 5.4mm, radius: 0.5mm, fill: white, stroke: 0.7pt + ink))
    at(ax + 3.7, ay + 0.9, rect(width: 3.4mm, height: 1.2mm, fill: ink))
    for i in range(3) { for j in range(3) { at(ax + 3.8 + i * 1.2, ay + 2.7 + j * 0.9, rect(width: 0.7mm, height: 0.5mm, fill: ink)) } }
    if "ALU" in letters { mid(ax + 11, ay + 2.6, 5, 4, text(font: "Fira Sans", weight: 700, size: 8.4pt, fill: c.deep, letters.ALU)) } else { mid(ax + 5.6, ay + 7.6, 14, 3, tiny[calculator]) }
  }
  for name in board-order {
    let (x, y) = cell.at(name)
    if missing.contains(name) { gone(x, y - 4.4, bw, bh + 4.4, [#name \ gone]) } else {
      player(x + bw / 2, y - 2.3, shirt: lit)
      at(x, y, board(name, boards.at(name, default: none), write: write.contains(name), letter: letters.at(name, default: none)))
    }
  }
}
#let pail-zone(x0, pails, write, c) = {
  at(x0, 0.6, rect(width: 34mm, height: 53mm, radius: 1mm, fill: white, stroke: 0.7pt + concrete))
  for i in range(16) {
    let (col, row) = (calc.quo(i, 8), calc.rem(i, 8))
    let (x, y) = (x0 + 0.7 + col * 17, 1.4 + row * 6.5)
    at(x, y + 0.45, circle(radius: 2.45mm, fill: c.deep, stroke: 0.7pt + ink))
    at(x + 0.55, y + 1, circle(radius: 1.9mm, stroke: 0.4pt + white))
    mid(x + 2.45, y + 2.9, 5, 4, text(font: "Fira Sans", weight: 700, size: 6.8pt, fill: white, str(i)))
    let card = pails.at(i, default: none)
    if write.contains("pail " + str(i)) { at(x + 5.5, y + 0.5, box(width: 10.4mm, height: 4.6mm, stroke: on-it)) } else if card != none {
      at(x + 5.5, y + 0.9, box(width: 11.6mm, height: 4mm, align(left + horizon, mono(str(card), size: 6.3pt, weight: 700))))
    }
  }
}

// The game on the court, seen from above.
#let court(boards: (:), pails: (), write: (), steps: (:), letters: (:), missing: (), runners: (:), crews: 1, zoom: 1, lanes: (control: [control lane], address: [address lane], data: [data lane])) = context {
  let c = blocks.at(blk.get())
  let floor = {
    // the lines of a hard court under the game
    at(0, 0, rect(width: 96mm, height: 54mm, radius: 1.4mm, fill: pale, stroke: 1pt + ink))
    at(1.2, 1.2, rect(width: 93.6mm, height: 51.6mm, radius: 0.8mm, stroke: 0.8pt + white))
    at(17.5, 15, circle(radius: 12mm, stroke: 1.2pt + white))
    at(1.2, 15, rect(width: 28mm, height: 24mm, stroke: 1.2pt + white))
  }
  let all-lanes(x0) = for name in ("control", "address", "data") {
    lane(name, if name == "control" { if crews == 1 { 14.6 } else { x0 } } else { x0 }, 60.4, lanes.at(name), steps: steps, letter: letters.at(name, default: none), slip: runners.at(name, default: none), missing: missing.contains(name), deep: c.deep, tint: c.tint)
  }
  let picture = if crews == 1 {
    box(width: 96mm, height: 54mm, {
      floor
      all-lanes(47.8)
      for (key, n) in steps {
        if key.contains(">") { route(inner-routes(key), colour: c.deep) }
      }
      crew(boards, write, steps, letters, missing, c)
      for (key, n) in steps {
        if key in number-at and n != none { let (x, y) = number-at.at(key); mid(x, y, 4, 4, number-dot(n)) }
      }
      pail-zone(61, pails, write, c)
    })
  } else {
    // two crews, each in one row, and one set of pails
    let one(y, n) = {
      at(1.6, y, rect(width: 66mm, height: 22.6mm, radius: 1mm, fill: white, stroke: 0.9pt + ink))
      at(3, y + 1.2, cond([CREW #n], weight: 700, size: 7pt, fill: c.deep, track: 0.06em))
      player(8, y + 8.8, shirt: c.main, reach: 0)
      at(10.2, y + 7.3, polygon(fill: white, stroke: 0.7pt + ink, (0mm, 1.1mm), (3.4mm, 0mm), (3.4mm, 3.4mm), (0mm, 2.3mm)))
      mid(8.6, y + 13.4, 14, 3, tiny[caller])
      player(23, y + 7.4, shirt: c.main, reach: 2)
      at(20.7, y + 9.7, rect(width: 4.6mm, height: 3mm, radius: 0.4mm, fill: white, stroke: 0.7pt + ink))
      at(21.3, y + 10.3, rect(width: 3.4mm, height: 1mm, fill: ink))
      mid(23, y + 14.8, 16, 3, tiny[calculator])
      for (i, name) in board-order.enumerate() {
        let x = 32 + calc.rem(i, 3) * 11.6
        let yy = y + 2 + calc.quo(i, 3) * 10.2
        at(x, yy, board(name, none, w: 10.6mm, h: 8.4mm, size: 6.8pt))
      }
    }
    box(width: 118mm, height: 54mm, {
      at(0, 0, rect(width: 118mm, height: 54mm, radius: 1.4mm, fill: pale, stroke: 1pt + ink))
      one(2.6, 1)
      one(28.8, 2)
      for y in (13.9, 40.1) { route(((67.6, y), (82.4, y)), both: true, weight: 1.3pt, colour: c.deep) }
      mid(75, 27, 14, 8, tiny[the same \ three lanes])
      pail-zone(83, pails, write, c)
    })
  }
  if zoom == 1 { picture } else { scale(zoom * 100%, reflow: true, picture) }
}

// The plain machine: the same parts in the same places.
#let cpu(boards: (:), memory: (), write: (), steps: (:), letters: (:), missing: (), cores: 1, zoom: 1, title: true, names: true, lanes: (control: [control bus], address: [address bus], data: [data bus])) = context {
  let c = blocks.at(blk.get())
  let big(l) = text(font: "Fira Sans", weight: 700, size: 9pt, fill: c.deep, l)
  let core = {
    // the control unit lies along the top, and its bus leaves it at the right
    if missing.contains("CU") { gone(2.2, 2.2, 44.8, 8.8, [gone]) } else {
      at(2.2, 2.2, rect(width: 44.8mm, height: 8.8mm, radius: 0.8mm, fill: c.tint, stroke: 0.9pt + ink))
      mid(24.6, 6.6, 44, 8, if "CU" in letters { big(letters.CU) } else { tiny(size: 7.6pt)[control unit (CU)] })
    }
    let (ax, ay) = cell.ALU
    if missing.contains("ALU") { gone(ax, ay - 3, bw, bh + 3, [gone]) } else {
      // the usual shape of an ALU: a block with a notch
      at(ax, ay - 0.6, polygon(fill: c.tint, stroke: 0.9pt + ink, (0mm, 0mm), (5mm, 0mm), (6.8mm, 2mm), (8.6mm, 0mm), (13.6mm, 0mm), (11.4mm, 9.4mm), (2.2mm, 9.4mm)))
      mid(ax + 6.8, ay + 5, 12, 6, if "ALU" in letters { big(letters.ALU) } else { tiny(size: 7.6pt)[ALU] })
      if names and not ("ALU" in letters) { at(ax - 0.9, ay - 7.1, box(width: (bw + 1.8) * 1mm, height: 5.6mm, align(center + bottom, { set par(leading: 0.24em); tiny(size: 6.1pt, weight: 500)[arithmetic \ logic unit] }))) }
    }
    for name in board-order {
      let (x, y) = cell.at(name)
      if missing.contains(name) { gone(x, y, bw, bh, [gone]) } else {
        if names and not (name in letters) { at(x - 0.9, y - 6, box(width: (bw + 1.8) * 1mm, height: 5.6mm, align(center + bottom, { set par(leading: 0.24em); tiny(size: 6.1pt, weight: 500, full-names.at(name)) }))) }
        at(x, y, board(name, boards.at(name, default: none), write: write.contains(name), letter: letters.at(name, default: none)))
      }
    }
  }
  let memory-box(x0, h) = {
    at(x0, 0.6, rect(width: 17.4mm, height: h * 1mm, radius: 0.8mm, fill: white, stroke: 0.9pt + ink))
    at(x0, 0.6, block(width: 17.4mm, height: 7.4mm, radius: (top: 0.8mm), fill: c.tint, stroke: 0.9pt + ink, align(center + horizon, if "memory" in letters { big(letters.memory) } else { set par(leading: 0.28em); tiny(size: 6.8pt)[primary \ memory] })))
    let rows = memory.len()
    let pitch = if rows == 0 { 0 } else { calc.min(5.6, (h - 8) / rows) }
    for (i, r) in memory.enumerate() {
      let y = 8.4 + i * pitch
      if r == none { mid(x0 + 8.7, y + pitch / 2, 10, pitch, text(size: 8pt, weight: 700, sym.dots.v)) } else {
        at(x0, y, box(width: 5mm, height: pitch * 1mm, align(right + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 6.8pt, fill: c.deep, str(r.at(0))))))
        if write.contains("address " + str(r.at(0))) { at(x0 + 6, y, box(width: 10.6mm, height: pitch * 1mm - 0.6mm, stroke: on-it)) } else { at(x0 + 5.7, y, box(width: 11.4mm, height: pitch * 1mm, align(left + horizon, mono(if r.at(1) == none { "" } else { str(r.at(1)) }, size: 6.2pt, weight: 700)))) }
      }
    }
  }
  let picture = if cores == 1 {
    box(width: 79mm, height: 54mm, {
      at(0, 0.3, rect(width: 48.9mm, height: 53.4mm, radius: 1.4mm, fill: pale, stroke: 1.1pt + ink))
      for name in ("control", "address", "data") {
        lane(name, 48.9, 61.2, lanes.at(name), steps: steps, letter: letters.at(name, default: none), missing: missing.contains(name), people: false, deep: c.deep, tint: white, ys: (control: 8.6, address: 24.6, data: 45.8))
      }
      for (key, n) in steps { if key.contains(">") { route(inner-routes(key), colour: c.deep) } }
      core
      for (key, n) in steps { if key in number-at and n != none { let (x, y) = number-at.at(key); mid(x, y, 4, 4, number-dot(n)) } }
      memory-box(61.2, 53)
    })
  } else {
    let one(y, n) = {
      at(0.3, y, rect(width: 58mm, height: 22mm, radius: 1.2mm, fill: pale, stroke: 1.1pt + ink))
      at(2, y + 1.2, cond([CORE #n], weight: 700, size: 7pt, fill: c.deep, track: 0.06em))
      at(2, y + 5, rect(width: 18mm, height: 6.4mm, radius: 0.6mm, fill: c.tint, stroke: 0.8pt + ink))
      mid(11, y + 8.2, 18, 6, tiny[control unit])
      at(2, y + 13.4, rect(width: 18mm, height: 6.4mm, radius: 0.6mm, fill: c.tint, stroke: 0.8pt + ink))
      mid(11, y + 16.6, 18, 6, tiny[ALU])
      for (i, name) in board-order.enumerate() {
        at(22.4 + calc.rem(i, 3) * 11.6, y + 2 + calc.quo(i, 3) * 9.8, board(name, none, w: 10.6mm, h: 8.2mm, size: 6.8pt))
      }
    }
    box(width: 91mm, height: 54mm, {
      one(1.4, 1)
      one(30.2, 2)
      for y in (12.4, 41.2) { route(((58.6, y), (72.6, y)), both: true, weight: 1.3pt, colour: c.deep) }
      mid(65.6, 26.8, 14, 8, tiny[the same \ buses])
      memory-box(73, 53)
    })
  }
  if zoom == 1 { picture } else { scale(zoom * 100%, reflow: true, picture) }
}

// A chip with several cores and its co-processors: one piece of silicon with pins.   #chip(cores: 8, others: ([GPU], [neural engine]))
#let chip(cores: 8, others: ([GPU], [neural engine]), w: 66mm, h: 30mm) = context {
  let c = blocks.at(blk.get())
  let (x0, y0) = (3mm, 2.6mm)
  let (iw, ih) = (w - 2 * x0, h - 2 * y0)
  box(width: w, height: h, {
    for i in range(13) {
      let x = x0 + iw * (i + 0.5) / 13
      place(top + left, dx: x - 0.7mm, dy: 0mm, rect(width: 1.4mm, height: h, fill: concrete))
    }
    for i in range(5) {
      let y = y0 + ih * (i + 0.5) / 5
      place(top + left, dx: 0mm, dy: y - 0.7mm, rect(width: w, height: 1.4mm, fill: concrete))
    }
    place(top + left, dx: x0 - 1mm, dy: y0 - 1mm, rect(width: iw + 2mm, height: ih + 2mm, radius: 1.2mm, fill: pale, stroke: 1pt + ink))
    let cw = iw * 0.56
    let half = calc.ceil(cores / 2)
    let (bw, bh) = ((cw - 1mm) / half, (ih - 1mm) / 2)
    for i in range(cores) {
      place(top + left, dx: x0 + 0.6mm + calc.rem(i, half) * bw, dy: y0 + 0.5mm + calc.quo(i, half) * bh, box(width: bw, height: bh, inset: 0.5mm, rect(width: 100%, height: 100%, radius: 0.6mm, fill: white, stroke: 0.8pt + ink, inset: 0pt, align(center + horizon, tiny(size: 7pt)[core]))))
    }
    let oh = (ih - 1mm) / others.len()
    for (i, o) in others.enumerate() {
      place(top + left, dx: x0 + cw + 0.4mm, dy: y0 + 0.5mm + i * oh, box(width: iw - cw - 0.8mm, height: oh, inset: 0.5mm, rect(width: 100%, height: 100%, radius: 0.6mm, fill: c.tint, stroke: 0.8pt + ink, inset: 0pt, align(center + horizon, tiny(size: 7.4pt, o)))))
    }
  })
}
