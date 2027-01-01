// The playground's own pages: the cover of its booklet and the page that opens it. All the rest comes from the kit that
// every booklet shares: front.typ for the frame of a cover, the strip of the estate, the guide and the page about the making.
// Four pieces stand for the four units of computational thinking: the swings, the slide, the see-saw and the climbing
// frame. Their names and their numbers come from ../blueprint/places.json.
// Compile with --root set to the books folder.
#import "front.typ": *

#let play = places.playground
#let play-topic = play.topics.first()
#let play-set = play.levels.first()
#let play-units = flat-list.filter(f => f.block == play-topic).sorted(key: f => place-of(f.code).playground)
#let yellow = blocks.at(play-topic)
#assert(play.topics.len() == 1 and play.levels.len() == 1 and play-units.len() == 4 and play-units.map(f => play.pieces.at(f.code)) == ("the swings", "the slide", "the see-saw", "the climbing frame"), message: "the playground is drawn with four pieces, one for each unit, in this order")

// ---------- the four pieces, drawn in lines ----------
// A bar is a list of points in millimetres from the top left corner of its drawing: a pair is the end of a straight line,
// and three pairs are a curve. The ink edges of all bars come first and the paint after them, so that the joints are clean.
// ghost: one colour and no edges, for the faint drawing behind the title
#let route(points, stroke) = {
  let at((x, y)) = (x * 1mm, y * 1mm)
  place(top + left, curve(stroke: stroke, curve.move(at(points.first())), ..points.slice(1).map(p =>
    if type(p.first()) == array { curve.cubic(..p.map(at)) } else { curve.line(at(p)) })))
}
#let bars(paint, ..paths, t: 2.2pt, edge: 0.9pt, ghost: none) = {
  let brush(paint, t) = (paint: paint, thickness: t, cap: "round", join: "round")
  if ghost == none { for p in paths.pos() { route(p, brush(ink, t + 2 * edge)) } }
  for p in paths.pos() { route(p, brush(if ghost == none { paint } else { ghost }, if ghost == none { t } else { t + 2 * edge })) }
}
#let swings(ghost: none) = box(width: 31mm, height: 31mm, {
  let seat(x, y, paint) = {
    for dx in (0.5, 4.9) { route(((x + dx, 2.4), (x + dx, y)), 0.7pt + if ghost == none { ink } else { ghost }) }
    place(top + left, dx: x * 1mm, dy: y * 1mm, rect(width: 5.4mm, height: 1.3mm, radius: 0.4mm, fill: if ghost == none { paint } else { ghost }, stroke: if ghost == none { 0.8pt + ink }))
  }
  seat(9.4, 21.4, blocks.A1.main)
  seat(16.2, 19.4, blocks.A2.main)
  bars(yellow.main, ((3.1, 18), (7, 18)), ((24, 18), (27.9, 18)), t: 1.5pt, ghost: ghost)
  bars(yellow.main, ((1.2, 30), (5, 2), (8.8, 30)), ((22.2, 30), (26, 2), (29.8, 30)), ((3.4, 2), (27.6, 2)), ghost: ghost)
})
#let slide(ghost: none) = box(width: 36mm, height: 33mm, {
  bars(blocks.A3.main, ((9.5, 15.6), ((18.5, 16.8), (17.5, 30), (29.5, 31), (34, 31)).slice(0, 3), (34.2, 31)), t: 4pt, ghost: ghost)
  bars(yellow.main, ((3, 20.4), (10, 20.4)), ((3, 24.6), (10, 24.6)), ((3, 28.8), (10, 28.8)), t: 1.3pt, edge: 0.7pt, ghost: ghost)
  bars(yellow.main, ((3, 7), (3, 32)), ((10, 7), (10, 32)), ghost: ghost)
  bars(yellow.main, ((1.4, 16), (11.6, 16)), t: 2.4pt, ghost: ghost)
  place(top + left, polygon(fill: if ghost == none { blocks.A1.main } else { ghost }, stroke: if ghost == none { (paint: ink, thickness: 1pt, join: "round") }, (0.4mm, 7.4mm), (6.5mm, 1mm), (12.6mm, 7.4mm)))
})
#let see-saw(ghost: none) = box(width: 40mm, height: 20mm, {
  place(top + left, polygon(fill: if ghost == none { yellow.main } else { ghost }, stroke: if ghost == none { (paint: ink, thickness: 1pt, join: "round") }, (20mm, 10.8mm), (16.4mm, 19.4mm), (23.6mm, 19.4mm)))
  bars(yellow.main, ((8.6, 13), (7.4, 8.4)), ((31.4, 7.4), (30.2, 2.8)), t: 1.5pt, ghost: ghost)
  bars(blocks.B2.main, ((1.6, 15.2), (38.4, 5.8)), t: 3.2pt, ghost: ghost)
})
// one way down the climbing frame is painted in the colour of the other pieces: a trace from the top to the ground
#let climbing-frame(ghost: none) = box(width: 25mm, height: 31mm, {
  let (x, y) = ((1.4, 8.8, 16.2, 23.6), (1.8, 9, 16.2, 23.4, 30))
  bars(blocks.A4.main, ((x.at(0), y.at(2)), (x.at(0), y.at(4))), ((x.at(1), y.at(0)), (x.at(1), y.at(4))), ((x.at(2), y.at(0)), (x.at(2), y.at(4))), ((x.at(3), y.at(1)), (x.at(3), y.at(4))),
    ((x.at(1), y.at(0)), (x.at(2), y.at(0))), ((x.at(1), y.at(1)), (x.at(3), y.at(1))), ((x.at(0), y.at(2)), (x.at(3), y.at(2))), ((x.at(0), y.at(3)), (x.at(3), y.at(3))), t: 1.9pt, ghost: ghost)
  if ghost == none { route(((x.at(1), y.at(0)), (x.at(1), y.at(1)), (x.at(2), y.at(1)), (x.at(2), y.at(2)), (x.at(3), y.at(2)), (x.at(3), y.at(3)), (x.at(2), y.at(3)), (x.at(2), y.at(4))), (paint: yellow.main, thickness: 1.9pt, cap: "round", join: "round")) }
})
#let pieces = (swings, slide, see-saw, climbing-frame)

// a lamp on a post, with the number of its unit: lit on the cover, and white on the opening page until the learner colours it in
#let lamp(n, on: true, h: 40mm, d: 9mm) = box(width: d, height: h, {
  place(top + center, dy: d - 0.5mm, rect(width: 1.3mm, height: h - d + 0.5mm, fill: ink))
  place(bottom + center, rect(width: 4.6mm, height: 1.3mm, radius: (top: 0.6mm), fill: ink))
  place(top + center, circle(radius: d / 2, fill: if on { lit } else { white }, stroke: 1.2pt + ink))
  place(top + center, dy: d - 1.1mm, rect(width: 3.6mm, height: 1.3mm, radius: 0.4mm, fill: ink))
  place(top + center, box(width: d, height: d, align(center + horizon, text(font: "Fira Sans", weight: 800, size: d / 9mm * 12pt, str(n)))))
})

// ---------- what stands around the playground ----------
// a block of flats behind the playground, in pale lines. Its end wall, with its number, is on the side of the playground
#let far-block(no, side: right, w: 50mm, rh: 6mm, end: 11mm) = {
  let b = block-no(no)
  let c = blocks.at(b.topics.first())
  let n = b.levels.len() + 1
  let h = n * rh
  let edge = 0.6pt + concrete
  let k = calc.floor((w - end - 1.5mm) / 5.4mm)        // windows on a level
  box(width: w, height: h + 5mm, {
    place(bottom + side, dx: if side == right { -end - 9mm } else { end + 9mm }, dy: -h - 1.4mm, rect(width: 11mm, height: 3.2mm, fill: wall-dark, stroke: edge))
    place(bottom + left, dy: -h, rect(width: w, height: 1.4mm, fill: concrete))
    place(bottom + left, rect(width: w, height: h, fill: white, stroke: edge))
    for level in range(n) {
      let y = -level * rh
      if level > 0 { place(bottom + left, dy: y, line(length: w, stroke: edge)) }
      for j in range(k) {
        let x = end + 1.5mm + j * 5.4mm
        if level == 0 {
          place(bottom + side, dx: if side == right { -x } else { x }, rect(width: 1.2mm, height: rh, fill: wall-dark, stroke: 0.4pt + concrete))
        } else {
          place(bottom + side, dx: if side == right { -x } else { x }, dy: y - 1.3mm, rect(width: 3.6mm, height: rh - 2.8mm, fill: if calc.rem(3 * j + 5 * level, 7) == 0 { lit.lighten(45%) } else { wall }, stroke: 0.4pt + concrete))
        }
      }
    }
    place(bottom + side, rect(width: end, height: h, fill: c.deep.lighten(12%), stroke: edge))
    place(bottom + side, dy: -h + 12.4mm, box(width: end, align(center, xcond(str(no), size: 30pt, weight: 900, fill: white))))
  })
}
#let tree(r: 7mm, h: 24mm) = {
  let leaves = ((0, -0.1, 0.86), (-0.78, 0.42, 0.66), (0.8, 0.38, 0.7), (0.05, 0.5, 0.74))
  let (w, mid) = (3.2 * r, 1.6 * r)
  box(width: w, height: h, {
    place(top + left, dx: mid - 0.7mm, dy: r, rect(width: 1.4mm, height: h - r, fill: wall-dark, stroke: 0.6pt + concrete))
    for (x, y, k) in leaves { place(top + left, dx: mid + x * r - k * r, dy: r + y * r - k * r, circle(radius: k * r, fill: blocks.B3.tint, stroke: 1.2pt + blocks.B3.deep.lighten(35%))) }
    for (x, y, k) in leaves { place(top + left, dx: mid + x * r - k * r, dy: r + y * r - k * r, circle(radius: k * r, fill: blocks.B3.tint)) }
  })
}
#let sand = (light: rgb("#f6dfae"), dark: rgb("#e9c983"))
// a board on two legs, for something to read beside a piece
#let board(body, w: 25mm, h: 18.6mm, legs: 3.4mm) = box(width: w, height: h + legs, {
  for x in (3mm, w - 4.2mm) { place(bottom + left, dx: x, rect(width: 1.2mm, height: legs + 1mm, fill: ink)) }
  place(top + left, rect(width: w, height: h, radius: 0.8mm, fill: white, stroke: 1.1pt + ink))
  place(top + left, box(width: w, height: h, align(center + horizon, body)))
})

// ---------- the cover of the playground's booklet ----------
// The playground stands between Blk 4 and Blk 5, its neighbours in the order of the syllabus. Each piece has a lamp with
// the number of its unit, and something of that unit beside it: props are four small drawings, in the order of the units.
#let playground-wall(props: ()) = {
  let on(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
  let feet(x, y, body) = place(bottom + left, dx: x * 1mm, dy: y * 1mm - wall-h, body)   // y: where it stands, from the top of the wall
  // the estate behind
  feet(-16, 44, far-block(4, side: right, w: 52mm, rh: 6.3mm))
  feet(150, 44, far-block(5, side: left, w: 44mm, rh: 6.3mm))
  for (x, r, h) in ((48, 5.4, 19), (88, 6.6, 24), (122, 5, 17)) { feet(x, 44.6, tree(r: r * 1mm, h: h * 1mm)) }
  on(-16, 44, rect(width: 210mm, height: 3.4mm, fill: wall-dark, stroke: (top: 0.8pt + concrete)))
  on(-16, 47.4, rect(width: 210mm, height: wall-h - 47.4mm, fill: sand.light, stroke: (top: 1pt + ink)))
  for k in range(46) { on(-14 + 4.5 * k, 49.4 + calc.rem(k * 7, 11), circle(radius: 0.28mm, fill: sand.dark)) }
  // the four pieces, each with its lamp
  for (k, x) in (-12, 42, 100, 140.5).enumerate() { feet(x, 52.4, lamp(k + 1, h: 40mm)) }
  feet(-6, 54.6, swings())
  feet(49, 54.6, slide())
  feet(103.5, 55.4, see-saw())
  feet(149, 54.6, climbing-frame())
  // something of each unit: a board by the swings, a box at the foot of the slide, a trolley on the see-saw, and a chart by the frame
  let spots = ((20, 59.4), (81.5, 58.6), (103.4, 50.4), (174.4, 59.4))
  for (k, p) in props.enumerate() { let (x, y) = spots.at(k); feet(x, y, p) }
  place(bottom + left, dx: -16mm, line(length: 210mm, stroke: 1.3pt + ink))
}
#let playground-cover(tagline: none, props: (), gecko: none, notice-title: [Playground notice], notice-body: none, facts: (), small: none) = {
  let set-plan = json("/blueprint/parties/" + lower(play-topic) + "-01.json")
  let pages-of-keys = play-units.len() + 1
  booklet-cover(play-topic,
    painted: place(top + right, dx: 0mm, dy: 0mm, scale(190%, reflow: true, swings(ghost: color.mix((yellow.main, 40%), (yellow.deep, 60%))))),
    plates: ([PLAYGROUND],), name: play.title, tagline: tagline, languages: none,
    wall: playground-wall(props: props), flags: false, gecko: gecko,
    directory: [THE PLAYGROUND],
    rows: play-units.enumerate(start: 1).map(((k, f)) => (kind: "flat", code: f.code, tile: str(k), title: dir-title(f.title, none), who: [SL and HL], size: [#f.pages pages]))
      + ((kind: "party", code: play-set, tile: "PROBLEMS", title: dir-title(set-plan.title, [all four units, mixed]), who: [SL and HL], size: [#set-plan.pages pages]),
        (kind: "key", code: play-units.first().code, tile: "KEY", title: dir-title([Key plans], [for the teacher: how each question is built]), size: [#pages-of-keys pages])),
    notice-title: notice-title, notice-body: notice-body, facts: facts, small: small)
}

// ---------- the page that opens the playground ----------
// The four pieces from near, each with its lamp: white until the learner colours it in. done: the units whose lamps are lit
#let playground-front(done: ()) = {
  let short = json("/blueprint/parties/" + lower(play-topic) + "-01.json").short
  let (w, h, pitch) = (178mm, 60mm, 44.5mm)
  let feet(x, y, body) = place(bottom + left, dx: x, dy: y - h, body)
  block(width: w, height: h, fill: wall, stroke: 1pt + ink, radius: 3pt, clip: true, {
    place(bottom + left, rect(width: w, height: 18mm, fill: sand.light, stroke: (top: 1pt + ink)))
    for (k, f) in play-units.enumerate() {
      let x = k * pitch
      let (piece, dx, dy) = ((swings, 12mm, 46.6mm), (slide, 9.2mm, 46.6mm), (see-saw, 8mm, 47.2mm), (climbing-frame, 15mm, 46.6mm)).at(k)
      feet(x + 2mm, 45mm, lamp(k + 1, on: done.contains(f.code), h: 42mm, d: 11mm))
      feet(x + dx, dy, piece())
      place(bottom + left, dx: x + 5.2mm, dy: -2.2mm, box(width: pitch, align(center, {
        set par(leading: 0.42em)
        cond(play.pieces.at(f.code), weight: 700, size: 10pt)
        linebreak()
        cond(short.at(f.code), weight: 500, size: 8.6pt)
      })))
    }
  })
}
// The page is for the playground what block-opener is for a block: the question, the drawing to colour in, what it is for,
// the house rules, a sign, the directory and the whole estate.
#let playground-opener(question: none, what-for: none, sign: none, done: (), gecko: none, small: none) = [
#let c = yellow
#let set-plan = json("/blueprint/parties/" + lower(play-topic) + "-01.json")
#let hours = json("/blueprint/hours.json").blocks.at(play-topic)
#assert(hours.sl == hours.hl, message: "the page gives one class time for SL and HL")
#head((block: play-topic, bare: true, tab: true))
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  box(fill: c.deep, radius: 4pt, width: 25mm, inset: (x: 2pt, top: 7pt, bottom: 5pt), align(center, {
    cond([PLAYGROUND], weight: 600, size: 7.6pt, fill: white, track: 0.1em)
    v(-6pt)
    scale(66%, reflow: true, swings(ghost: white))
  })),
  {
    v(1mm)
    cond([THEME B#sep#play-units.len() UNITS#sep;ABOUT #hours.sl HOURS OF CLASS TIME AT SL AND AT HL], weight: 600, size: 8pt, fill: c.deep, track: 0.09em)
    v(-5.5pt)
    text(weight: 700, size: 31pt, tracking: -0.01em, play.title)
    v(-12.5pt)
    block(width: 124mm, text(size: 12pt, weight: 500, question))
  })
#v(2.5mm)
#box(width: 100%, {
  playground-front(done: done)
  if gecko != none { place(top + left, dx: gecko.at(0), dy: gecko.at(1), cicak(h: 8.4mm, turn: gecko.at(2), fill: c.deep)) }
})
#v(-1mm)
#[
  #set text(size: 8.2pt)
  #let sign-of(on) = box(baseline: 18%, circle(radius: 1.9mm, fill: if on { lit } else { white }, stroke: 0.9pt + ink))
  #sign-of(false) #h(2pt) not yet #h(5mm) #sign-of(true) #h(2pt) done: colour in the lamp #h(5mm) #text(fill: soft-ink)[Every unit is for SL and HL.]
]
#v(2.5mm)
#grid(columns: (1fr, 1.09fr, 0.96fr), column-gutter: 5mm, align: top,
  notice([What the playground is for], turn: -0.7deg, what-for),
  notice([House rules], turn: 0.6deg, fill: c.tint)[
    #set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)))
    + Guess before you read on. #box[Agak-agak] costs nothing.
    + Take the stairs in order. Each landing changes one more thing.
    + Knock on a door or two. Neighbours see what you miss.
    + Double confirm on the site. All ticked? Light up your lamp.
  ],
  notice([Playground sign], turn: -0.5deg)[
    #sign
    #v(-3pt)
    #align(right, text(size: 7.6pt, fill: soft-ink)[The management])
  ])
#v(2.5mm)
#block(width: 100%, stroke: 1pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 8pt, y: 4pt), below: 0pt,
    grid(columns: (1fr, auto), cond([DIRECTORY], weight: 700, size: 8.6pt, fill: white, track: 0.14em), cond([UNIT · WHAT YOU CAN DO AFTER IT], weight: 500, size: 7pt, fill: white, track: 0.1em)))
  block(width: 100%, inset: (x: 7pt, top: 6pt, bottom: 7.5pt), above: 0pt, below: 0pt,
    grid(columns: (1fr,) * play-units.len(), column-gutter: 5mm,
      ..play-units.enumerate(start: 1).map(((k, f)) => {
        let goals = json("/blueprint/maps/" + lower(play-topic) + "-01" + two-digit(f.flat) + ".json").goals
        set par(leading: 0.46em)
        block(below: 0.6em, stroke: (bottom: 0.8pt + c.deep), inset: (bottom: 3pt), width: 100%, height: 9.6mm, grid(columns: (5.6mm, 1fr), align: (left + top, left + top),
          xcond(str(k), size: 15pt, fill: c.deep), cond(f.title, weight: 700, size: 8.8pt)))
        for g in goals { block(above: 0.5em, below: 0.5em, grid(columns: (2.6mm, 1fr), text(size: 8pt, fill: c.deep, weight: 700, "›"), cond(g, weight: 400, size: 8.2pt, track: 0em))) }
      })))
  block(width: 100%, above: 0pt, fill: c.tint, stroke: (top: 0.8pt + c.deep), inset: (x: 7pt, y: 4.4pt),
    [#cond([Problems], weight: 700, size: 8.8pt, fill: c.deep)#h(8pt)#cond([#set-plan.title: one set that mixes the four units and does not say which question is from which], weight: 500, size: 8.4pt, track: 0em)])
})
#v(1fr)
#grid(columns: (54mm, 1fr), column-gutter: 5mm, align: (left + bottom, right + bottom),
  {
    cond([THE ESTATE], weight: 700, size: 8.6pt, track: 0.14em)
    v(-2.5pt)
    text(size: 8.7pt)[Six blocks and a playground hold the course’s 112 units. A unit is a point of the syllabus: #box[#address-of(play-units.at(1).code)] is #play-units.at(1).code.]
  },
  estate-row(here: play-topic))
#v(1mm)
#text(size: 6.4pt, fill: soft-ink, small)
]
