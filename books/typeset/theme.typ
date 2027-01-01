// Design system for the workbook: colours, type and the parts every page is built from.
// Fonts: Fira Sans (three widths), Fira Mono, Shantell Sans. All under the SIL Open Font Licence.

// ---------- colour ----------
#let ink = rgb("#1d1d24")
#let soft-ink = rgb("#55555f")
#let rule-grey = rgb("#bdb9ae")
#let pale = rgb("#f5f2ea")
#let wall = rgb("#ece8dd")
#let wall-dark = rgb("#d6d0c1")
#let concrete = rgb("#8f897a")
#let lit = rgb("#ffd24a")
#let pen = rgb("#1b3f94")

// one colour for each block; "deep" carries white text, "tint" sits behind black text
#let blocks = (
  A1: (main: rgb("#e5484d"), deep: rgb("#b3282d"), tint: rgb("#fde8e8")),
  A2: (main: rgb("#2f86e0"), deep: rgb("#1f5fa8"), tint: rgb("#e2effc")),
  A3: (main: rgb("#12a594"), deep: rgb("#0b7468"), tint: rgb("#daf4f0")),
  A4: (main: rgb("#8e4ec6"), deep: rgb("#6c38a0"), tint: rgb("#efe5fa")),
  B1: (main: rgb("#e38b0b"), deep: rgb("#955c05"), tint: rgb("#fdf0d5")),
  B2: (main: rgb("#e0468f"), deep: rgb("#ab2a68"), tint: rgb("#fce4ef")),
  B3: (main: rgb("#30a46c"), deep: rgb("#1c7a4c"), tint: rgb("#ddf5e8")),
  B4: (main: rgb("#5b5bd6"), deep: rgb("#4141ad"), tint: rgb("#e6e6fb")),
)
#let blk = state("blk", "B2")
#let col(part) = context blocks.at(blk.get()).at(part)

// ---------- type ----------
#let cond(body, weight: 600, size: 8.2pt, fill: ink, track: 0.03em) = text(
  font: "Fira Sans", stretch: 75%, weight: weight, size: size, fill: fill, tracking: track, body)
#let xcond(body, weight: 800, size: 20pt, fill: ink) = text(
  font: "Fira Sans", stretch: 50%, weight: weight, size: size, fill: fill, body)
#let hand(body, size: 10.5pt) = text(font: "Shantell Sans", weight: 450, size: size, fill: pen, body)
#let mono(body, size: 8.6pt, weight: 400, fill: ink) = text(font: "Fira Mono", size: size, weight: weight, fill: fill, body)
#let muted(body) = text(fill: soft-ink, body)

// ---------- the PDF itself ----------
// The date of each PDF. tools/editions.py changes it when a page of that PDF has changed, and then builds the PDF again.
#let editions = json("/booklets/editions.json").editions
#let dated(name) = {
  let (y, m, d) = editions.at(name).split("-").map(int)
  let month = ("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December").at(m - 1)
  [#d #month #y]
}
// a line in the PDF's own list of contents. It prints nothing
#let bookmark(level, title) = { show heading: it => []; heading(level: level, outlined: false, bookmarked: true, title) }
// the key plans stand under one line of that list: the first of them writes it
#let teacher-part = state("teacher-part", false)
#let key-bookmark(title) = {
  context if not teacher-part.get() { bookmark(1, "For teachers: key plans") }
  teacher-part.update(true)
  bookmark(2, title)
}
// the page on the site that marks a flat or a block party: the same address as in its QR code
#let site-page(code, body) = link("https://computing.sg/ibcs/books/?u=" + code, body)

// ---------- small parts ----------
// a door plate: the flat's number, with two screws
#let plate(code, size: 30pt, c: none) = context {
  let c = if c == none { blocks.at(blk.get()) } else { c }
  box(fill: white, stroke: 1.4pt + ink, radius: 3.5pt, inset: (x: 9pt, y: 5pt), baseline: 20%)[
    #box(baseline: -32%, circle(radius: 1.3pt, fill: rule-grey, stroke: 0.4pt + concrete))
    #h(4pt)#xcond(code, size: size, weight: 800)#h(4pt)
    #box(baseline: -32%, circle(radius: 1.3pt, fill: rule-grey, stroke: 0.4pt + concrete))
  ]
}
#let miniplate(code) = box(fill: white, stroke: 0.8pt + ink, radius: 2pt, inset: (x: 3.5pt, y: 1.6pt), baseline: 18%)[
  #text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, code)]

// section label: the local name in the block colour, the plain name beside it
#let sec(local, plain, note: none) = context {
  let c = blocks.at(blk.get())
  block(above: 1.15em, below: 0.75em, breakable: false, sticky: true, width: 100%,
    grid(columns: (auto, auto, 1fr), column-gutter: 6pt, align: (left + horizon, left + horizon, left + horizon),
      box(fill: c.deep, radius: 2.2pt, inset: (x: 6pt, y: 3.6pt),
        cond(upper(local), weight: 700, size: 9.4pt, fill: white, track: 0.06em)),
      text(weight: 600, size: 10.6pt, plain),
      if note != none { pad(left: 2pt, text(size: 8.6pt, fill: soft-ink, note)) }))
}

// a landing on the stairs: step drawing, number and name
#let landing(n, name, what) = context {
  let c = blocks.at(blk.get())
  block(above: 1.1em, below: 0.7em, breakable: false, sticky: true, width: 100%,
    stroke: (bottom: 0.9pt + c.deep), inset: (bottom: 3.5pt),
    grid(columns: (auto, 1fr), column-gutter: 7pt, align: bottom,
      box(width: 15mm, height: 6.6mm, {
        for i in range(4) {
          place(bottom + left, dx: i * 3.75mm,
            rect(width: 3.75mm, height: (i + 1) * 1.65mm,
              fill: if i < n { c.main } else { white }, stroke: 0.6pt + c.deep))
        }
      }),
      [#cond([LANDING #n], weight: 700, size: 8.4pt, fill: c.deep, track: 0.08em)#h(6pt)#text(weight: 700, size: 11.6pt, name)#h(7pt)#text(size: 8.8pt, fill: soft-ink, what)]))
}

// a tag for the kind of thinking, and for the one thing that changes
#let form(name) = context box(stroke: 0.7pt + blocks.at(blk.get()).deep, radius: 1.6pt, inset: (x: 3.6pt, y: 1.5pt), baseline: 16%,
  cond(upper(name), weight: 700, size: 6.9pt, fill: blocks.at(blk.get()).deep, track: 0.07em))
#let dial(name) = box(inset: (x: 0pt, y: 1.5pt), baseline: 16%)[
  #box(baseline: 8%, circle(radius: 2.9pt, stroke: 0.7pt + ink, inset: 0pt)[#place(center + horizon, dy: -1.1pt, line(length: 2.3pt, angle: 90deg, stroke: 0.7pt + ink))])#h(2.5pt)#cond([changes: #name], weight: 500, size: 7.6pt, fill: soft-ink, track: 0.01em)]
#let marks(n) = cond([[#n]], weight: 700, size: 9.4pt)

// the house gecko: it eats bugs
#let cicak(h: 9mm, turn: 0deg, fill: ink) = rotate(turn, reflow: true,
  image(bytes(read("art/cicak.svg").replace("#1d1d24", fill.to-hex())), format: "svg", height: h, alt: "A house gecko"))

// a question: number plate, tags, text, marks
#let qn = counter("q")
#let q(body, f: none, d: none, m: none, hl: false, bug: false, tail: none) = {
  qn.step()
  block(above: 1.15em, below: 0.75em, width: 100%,
    grid(columns: (8.8mm, 1fr, 9mm), column-gutter: 0pt, align: (left + top, left + top, right + bottom),
      context box(width: 6.4mm, height: 5.6mm, fill: blocks.at(blk.get()).tint, stroke: 0.8pt + blocks.at(blk.get()).deep, radius: 1.6pt,
        align(center + horizon, cond(qn.display(), weight: 700, size: 9.4pt, track: 0em))),
      {
        if f != none or d != none or hl or tail != none {
          block(below: 0.5em, {
            if f != none { form(f); h(5pt) }
            if hl { box(fill: ink, radius: 1.6pt, inset: (x: 3.6pt, y: 1.5pt), baseline: 16%, cond([KIASU ROUND], weight: 700, size: 6.9pt, fill: white, track: 0.07em)); h(5pt) }
            if tail != none { tail; h(5pt) }
            if d != none { dial(d) }
            if bug { h(6pt); context box(height: 2.6mm, baseline: 0%, clip: false, move(dy: -1.9mm, cicak(h: 6.4mm, turn: 62deg, fill: blocks.at(blk.get()).deep))) }
          })
        }
        body
      },
      if m != none { marks(m) }))
}
// a part of a question; its marks sit in the right margin of the question
#let part(l, body, m: none) = block(above: 0.75em, below: 0.5em, width: 100%, {
  grid(columns: (1fr, 0pt), align: (left + top, right + bottom),
    block(inset: (left: 6mm), width: 100%)[#h(-6mm)#box(width: 6mm)[(#l)]#body],
    if m != none { move(dx: 9mm, box(width: 9mm, align(right, marks(m)))) })
})

// marks in the right margin, beside any piece of a question
#let with-marks(m, body) = grid(columns: (1fr, 0pt), align: (left + top, right + bottom), body, move(dx: 9mm, box(width: 9mm, align(right, marks(m)))))

// places to write
#let lines(n, gap: 7.6mm) = block(above: 0.35em, below: 0.6em, width: 100%, {
  for i in range(n) { block(width: 100%, height: gap, above: 0pt, below: 0pt, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt)))) }
})
#let blank(w: 16mm) = box(width: w, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let fill-in(w, body) = box(width: w, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink), align(center + bottom, pad(bottom: 1.2pt, hand(body))))
#let tick-box = box(width: 3.4mm, height: 3.4mm, baseline: 10%, stroke: 0.8pt + ink, radius: 0.8pt)

// code with line numbers; tags is a dictionary from line number to a subgoal number
// start: the number of the first line, for a part of a longer listing
#let listing(lines-of-code, lang: "python", title: none, tags: (:), width: 100%, size: 8.5pt, mark: (), start: 1) = context {
  let c = blocks.at(blk.get())
  block(width: width, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
    if title != none {
      block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond(upper(title), weight: 700, size: 7.6pt, fill: white, track: 0.09em))
    }
    block(width: 100%, inset: (x: 5pt, top: 4.5pt, bottom: 5pt), above: 0pt, {
      set par(leading: 0.5em)
      grid(columns: (6.2mm, 1fr, 4.6mm), rows: (3.6mm,) * lines-of-code.len(), align: (right + horizon, left + horizon, right + horizon),
        ..lines-of-code.enumerate().map(((i, l)) => {
          let n = i + start
          let hit = mark.contains(n)
          (
            pad(right: 5pt, text(font: "Fira Mono", size: 6.4pt, fill: concrete, str(n))),
            box(width: 100%, height: 100%, fill: if hit { c.tint } else { none }, align(left + horizon, text(size: size / 0.848, raw(l, lang: lang)))),
            if str(n) in tags { box(width: 3.3mm, height: 3.3mm, radius: 50%, fill: c.deep, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 6.4pt, fill: white, str(tags.at(str(n)))))) }
          )
        }).flatten())
    })
  })
}
#let goal(n) = context box(width: 3.6mm, height: 3.6mm, radius: 50%, fill: blocks.at(blk.get()).deep, baseline: 20%, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 6.8pt, fill: white, str(n))))

// squared paper for code written by hand: numbered rows and faint lines for each level of indent
#let code-paper(rows: 10, gap: 7.2mm) = block(width: 100%, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  for i in range(rows) {
    block(width: 100%, height: gap, above: 0pt, below: 0pt, stroke: (bottom: if i < rows - 1 { 0.45pt + rule-grey } else { none }), {
      place(left + horizon, dx: 1.6mm, text(font: "Fira Mono", size: 6.6pt, fill: concrete, if i + 1 < 10 { " " } + str(i + 1)))
      place(left + top, dx: 8mm, line(length: gap, angle: 90deg, stroke: 0.6pt + rule-grey))
      for k in range(1, 5) {
        place(left + top, dx: 8mm + k * 9mm, line(length: gap, angle: 90deg, stroke: (paint: rule-grey, thickness: 0.45pt, dash: (0.8pt, 2pt))))
      }
    })
  }
})

// a row of doors: the list as a corridor. low, high and mid are indexes; out-of-range doors are closed off.
#let corridor(items, low: none, high: none, mid: none, w: 7mm, found: false, labels: true, index: true, hide: ()) = context {
  let c = blocks.at(blk.get())
  let n = items.len()
  let ty = if labels { 4.6mm } else { 0mm }
  let dh = 6.8mm
  box(width: n * w, height: ty + dh + if index { 3.4mm } else { 0mm }, {
    for (i, v) in items.enumerate() {
      let gone = (low != none and i < low) or (high != none and i > high)
      let is-mid = mid != none and i == mid
      place(top + left, dx: i * w, dy: ty,
        rect(width: w - 0.7mm, height: dh, radius: (top: 1.4pt),
          fill: if is-mid { if found { c.deep } else { c.main } } else if gone { wall } else { white },
          stroke: if gone { 0.5pt + rule-grey } else { 0.8pt + ink },
          inset: 0pt,
          {
            place(center + horizon, dy: -0.5mm, if hide.contains(i) { text(size: 7pt, fill: soft-ink, "?") } else { text(font: "Fira Sans", stretch: 75%, weight: if is-mid { 700 } else { 500 }, size: 7.4pt,
              fill: if is-mid { white } else if gone { concrete } else { ink }, str(v)) })
            place(right + horizon, dx: -0.75mm, dy: 1.9mm, circle(radius: 0.42mm, fill: if is-mid { white } else if gone { rule-grey } else { ink }))
          }))
      if index {
        place(top + left, dx: i * w, dy: ty + dh + 0.7mm, box(width: w - 0.7mm, align(center, text(font: "Fira Mono", size: 5.6pt, fill: soft-ink, str(i)))))
      }
    }
    if labels {
      let lab(i, t) = place(top + left, dx: (i - 1.5) * w, box(width: 4 * w - 0.7mm, align(center, cond(t, weight: 700, size: 6.6pt, fill: c.deep, track: 0em))))
      if low != none and high != none and mid != none {
        if low == high { lab(mid, [low = mid = high]) }
        else {
          if low == mid { lab(low, [low, mid]) } else { lab(low, [low]); lab(mid, [mid]) }
          if high != mid { lab(high, [high]) }
        }
      }
    }
  })
}

// a sticky notice with a pin
#let notice(title, body, turn: 0deg, fill: white, w: 100%) = rotate(turn, block(width: w, fill: fill, stroke: 0.7pt + rule-grey, inset: (x: 8pt, top: 9pt, bottom: 8pt), radius: 1.5pt, {
  place(top + center, dy: -12pt, circle(radius: 2.3pt, fill: ink))
  if title != none { block(below: 0.5em, cond(upper(title), weight: 700, size: 8.6pt, track: 0.07em)) }
  set text(size: 9.2pt)
  set par(leading: 0.56em)
  body
}))

// a neighbour's door for "Knock next door"
#let door(number, who, asks, body) = context {
  let c = blocks.at(blk.get())
  block(width: 100%, breakable: false, above: 0.7em, below: 0.7em,
    grid(columns: (13.5mm, 1fr), column-gutter: 4mm,
      box(width: 13.5mm, height: 23mm, {
        place(top + left, rect(width: 13.5mm, height: 23mm, fill: c.tint, stroke: 1pt + ink, radius: (top: 2pt)))
        place(top + left, dx: 1.5mm, dy: 1.5mm, rect(width: 10.5mm, height: 20mm, stroke: 0.5pt + c.deep, radius: 1pt))
        place(top + center, dy: 3.2mm, box(fill: white, stroke: 0.7pt + ink, radius: 1.2pt, inset: (x: 2.2pt, y: 1.2pt), text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.6pt, number)))
        place(right + horizon, dx: -2.6mm, dy: 1.5mm, circle(radius: 0.8mm, fill: ink))
      }),
      {
        block(below: 0.45em)[#text(weight: 700, size: 10.6pt, who)#h(6pt)#text(size: 9.4pt, fill: c.deep, weight: 600, asks)]
        body
      }))
}

// a letter from another flat or block
#let letter(from, body) = context {
  let c = blocks.at(blk.get())
  block(width: 100%, breakable: false, above: 0.75em, below: 0.75em,
    grid(columns: (13.5mm, 1fr), column-gutter: 4mm,
      box(width: 13.5mm, height: 9.4mm, {
        place(top + left, rect(width: 13.5mm, height: 9.4mm, fill: white, stroke: 0.9pt + ink, radius: 1pt))
        place(top + left, polygon(stroke: 0.7pt + ink, fill: c.tint, (0mm, 0mm), (13.5mm, 0mm), (6.75mm, 5mm)))
      }),
      {
        block(below: 0.4em, cond(from, weight: 700, size: 8.6pt, fill: c.deep, track: 0.05em))
        body
      }))
}

// the lift display that shows the page number
#let lift(n) = box(fill: ink, radius: 2pt, inset: (x: 5pt, y: 3pt))[
  #box(baseline: -8%, polygon(fill: lit, (0pt, 4.4pt), (2.6pt, 0pt), (5.2pt, 4.4pt)))#h(3pt)#text(font: "Fira Mono", weight: 700, size: 9pt, fill: lit, n)]

// the block, drawn from the syllabus map: one floor for each sub-topic, one window for each flat
#let facade(b, here: none, done: (), w: 112mm, fh: 13.4mm, names: (:), gecko: none) = {
  let c = blocks.at(b.id)
  let floors = b.floors
  let nf = floors.len()
  let band = 16mm
  let core = 11mm
  let roof = 9mm
  let deck = 12mm
  let H = roof + nf * fh + deck + 2mm
  box(width: w, height: H, {
    // roof: water tank and parapet
    place(top + left, dx: band + 24mm, dy: 1.6mm, rect(width: 13mm, height: 4.8mm, fill: wall-dark, stroke: 0.7pt + concrete, radius: 0.8pt))
    place(top + left, dx: band + 25.5mm, dy: 6.4mm, rect(width: 1mm, height: 1.2mm, fill: concrete))
    place(top + left, dx: band + 34.5mm, dy: 6.4mm, rect(width: 1mm, height: 1.2mm, fill: concrete))
    place(top + left, dy: roof - 1.6mm, rect(width: w, height: 1.6mm, fill: concrete))
    // wall
    place(top + left, dy: roof, rect(width: w, height: nf * fh, fill: wall, stroke: 0.8pt + concrete))
    // lift core at the far end, taller than the roof
    place(top + left, dx: w - core, dy: 2.6mm, rect(width: core, height: roof - 2.6mm + nf * fh + deck, fill: wall-dark, stroke: 0.8pt + concrete))
    place(top + left, dx: w - core, dy: 3.6mm, box(width: core, align(center, cond([LIFT], weight: 700, size: 5.2pt, fill: soft-ink, track: 0.16em))))
    // end wall in the block colour, with the block number
    place(top + left, dy: roof, rect(width: band, height: nf * fh + deck, fill: c.deep))
    place(top + left, dy: roof + 2.4mm, box(width: band, align(center, xcond(b.id, size: 27pt, weight: 900, fill: white))))
    // floors, top floor first
    for (k, f) in floors.rev().enumerate() {
      let y = roof + k * fh
      let fno = nf - k
      let n = f.units.len()
      let inner = w - band - 22mm - core - 2mm
      let uw = calc.min(inner / n, 17mm)
      place(top + left, dx: band, dy: y + fh - 0.5pt, line(length: w - band - core, stroke: 0.6pt + wall-dark))
      place(top + left, dx: w - core + 3.4mm, dy: y + 3mm, rect(width: 1.5mm, height: 6mm, fill: white, stroke: 0.4pt + concrete))
      place(top + left, dx: w - core + 6.1mm, dy: y + 3mm, rect(width: 1.5mm, height: 6mm, fill: white, stroke: 0.4pt + concrete))
      place(top + left, dx: band + 2mm, dy: y + 1.7mm, text(font: "Fira Sans", stretch: 50%, weight: 800, size: 13pt, fill: concrete, "0" + str(fno)))
      place(top + left, dx: band + 2mm, dy: y + 7.3mm, cond(names.at(f.id, default: f.title), weight: 500, size: 5.9pt, fill: soft-ink, track: 0em))
      for (j, u) in f.units.enumerate() {
        let x = band + 22mm + j * uw
        let is-here = if type(here) == array { here.contains(u.code) } else { here == u.code }
        let is-done = done.contains(u.code)
        let ww = uw - 2.4mm
        let wy = y + 2.4mm
        place(top + left, dx: x, dy: wy, rect(width: ww, height: 6.9mm, radius: 0.8pt,
          fill: if is-done { lit } else { white },
          stroke: if is-here { 1.6pt + c.main } else { 0.8pt + ink }))
        place(top + left, dx: x + ww / 2, dy: wy, line(length: 6.9mm, angle: 90deg, stroke: 0.5pt + if is-here { c.main } else { concrete }))
        place(top + left, dx: x, dy: wy + 3.45mm, line(length: ww, stroke: 0.5pt + if is-here { c.main } else { concrete }))
        if u.hl {
          place(top + left, dx: x + ww - 4.4mm, dy: wy - 1.2mm, box(fill: ink, radius: 0.8pt, inset: (x: 1.5pt, y: 0.8pt), text(font: "Fira Sans", stretch: 75%, weight: 700, size: 5pt, fill: white, "HL")))
        }
        place(top + left, dx: x, dy: wy + 7.5mm, box(width: ww, align(center, text(font: "Fira Mono", size: 5.4pt, weight: if is-here { 700 } else { 400 }, fill: if is-here { c.deep } else { soft-ink }, "0" + str(j + 1)))))
      }
    }
    // void deck: columns, notice board, letterboxes, bench, lift doors
    let y0 = roof + nf * fh
    place(top + left, dx: band, dy: y0, rect(width: w - band - core, height: deck, fill: white, stroke: (bottom: 0.9pt + concrete)))
    for k in range(5) {
      place(top + left, dx: band + 6mm + k * 17.4mm, dy: y0, rect(width: 2.6mm, height: deck, fill: wall-dark, stroke: 0.5pt + concrete))
    }
    place(top + left, dx: band + 11.3mm, dy: y0 + 2.8mm, rect(width: 9.6mm, height: 6mm, fill: c.tint, stroke: 0.6pt + concrete))
    place(top + left, dx: band + 12.4mm, dy: y0 + 3.9mm, rect(width: 2.8mm, height: 3.6mm, fill: white, stroke: 0.3pt + concrete))
    place(top + left, dx: band + 16mm, dy: y0 + 3.9mm, rect(width: 3.6mm, height: 1.9mm, fill: white, stroke: 0.3pt + concrete))
    for r in range(3) { for q in range(5) {
      place(top + left, dx: band + 29.2mm + q * 1.9mm, dy: y0 + 3.2mm + r * 1.9mm, rect(width: 1.6mm, height: 1.6mm, fill: wall, stroke: 0.3pt + concrete))
    } }
    place(top + left, dx: band + 47.5mm, dy: y0 + 8.4mm, rect(width: 9mm, height: 0.9mm, fill: concrete))
    place(top + left, dx: band + 48.3mm, dy: y0 + 9.3mm, rect(width: 0.8mm, height: 2.7mm, fill: concrete))
    place(top + left, dx: band + 55mm, dy: y0 + 9.3mm, rect(width: 0.8mm, height: 2.7mm, fill: concrete))
    place(top + left, dx: w - core + 1.3mm, dy: y0 + 2.6mm, rect(width: 3.8mm, height: 9.4mm, fill: white, stroke: 0.6pt + concrete))
    place(top + left, dx: w - core + 5.9mm, dy: y0 + 2.6mm, rect(width: 3.8mm, height: 9.4mm, fill: white, stroke: 0.6pt + concrete))
    place(top + left, dx: w - core + 1.3mm, dy: y0 + 0.4mm, box(width: 3.8mm, align(center, text(font: "Fira Sans", weight: 700, size: 4.6pt, fill: soft-ink, "A"))))
    place(top + left, dx: w - core + 5.9mm, dy: y0 + 0.4mm, box(width: 3.8mm, align(center, text(font: "Fira Sans", weight: 700, size: 4.6pt, fill: soft-ink, "B"))))
    // the gecko is drawn after the void deck, so that it can sit there too
    if gecko != none { place(top + left, dx: gecko.at(0), dy: gecko.at(1), cicak(h: 8.4mm, turn: gecko.at(2))) }
    // ground
    place(top + left, dx: -3mm, dy: y0 + deck, line(length: w + 6mm, stroke: 1pt + ink))
  })
}

// one small block for the map of the estate
#let small-block(b, here: false, u: 2.3mm) = {
  let c = blocks.at(b.id)
  let nf = b.floors.len()
  let wide = calc.max(..b.floors.map(f => f.units.len()))
  let w = 4.4mm + wide * u * 0.62
  box(width: w, height: 5 * (u + 1.1mm) + 10mm, {
    let h = nf * (u + 1.1mm) + 1.2mm
    place(bottom + left, dy: -7.6mm, rect(width: w, height: h, fill: if here { c.deep } else { wall }, stroke: 0.7pt + if here { c.deep } else { concrete }))
    place(bottom + left, dy: -7.6mm, rect(width: 1.9mm, height: h, fill: c.deep))
    for (k, f) in b.floors.enumerate() {
      for j in range(f.units.len()) {
        place(bottom + left, dx: 3.1mm + j * u * 0.62, dy: -7.6mm - 1.1mm - k * (u + 1.1mm), rect(width: u * 0.42, height: u, fill: if here { c.tint } else { white }, stroke: 0.3pt + concrete))
      }
    }
    place(bottom + left, dy: -7.6mm, line(length: w, stroke: 0.8pt + ink))
    place(bottom + left, box(width: w, align(center, {
      text(font: "Fira Sans", stretch: 75%, weight: 700, size: 8pt, fill: if here { c.deep } else { ink }, b.id)
    })))
  })
}


// rough paper: fills what is left of the page
#let rough(note: [Nobody marks this.], height: 1fr) = block(width: 100%, height: height, above: 1.1em, below: 0pt, radius: 3pt,
  stroke: 0.6pt + rule-grey, clip: true,
  fill: tiling(size: (5mm, 5mm), place(center + horizon, circle(radius: 0.26mm, fill: concrete))),
  place(top + left, dx: 5pt, dy: 5pt, box(fill: white, radius: 1.5pt, inset: (x: 4pt, y: 2.2pt))[#cond([ROUGH PAPER], weight: 700, size: 7.4pt, track: 0.1em)#h(5pt)#text(size: 7.8pt, fill: soft-ink, note)]))

// confirm plus chop: room for a stamp or a signature when the flat is done
#let chop(code, r: 14mm) = context {
  let c = blocks.at(blk.get())
  box(width: 2 * r + 1mm, height: 2 * r + 1mm, {
    place(center + horizon, circle(radius: r, stroke: (paint: c.deep, thickness: 1.1pt, dash: (3pt, 2.2pt))))
    place(center + horizon, circle(radius: r - 2mm, stroke: 0.5pt + c.deep))
    place(center + horizon, dy: -(r - 5.6mm), cond([CONFIRM], weight: 700, size: 6.8pt, fill: c.deep, track: 0.16em))
    place(center + horizon, dy: r - 6.6mm, cond([PLUS CHOP], weight: 700, size: 6.8pt, fill: c.deep, track: 0.16em))
    place(center + horizon, dy: r - 4mm, text(font: "Fira Mono", size: 5.4pt, fill: c.deep, code))
  })
}

// a window to colour in when the flat is done
#let window(code, w: 25mm, h: 21mm) = box(width: w + 3mm, height: h + 7.5mm, {
  place(top + center, rect(width: w, height: h, fill: white, stroke: 1.3pt + ink, radius: 1pt))
  place(top + center, line(length: h, angle: 90deg, stroke: 0.8pt + ink))
  place(top + center, dy: h * 0.4, line(length: w, stroke: 0.8pt + ink))
  place(top + center, dy: h, rect(width: w + 3mm, height: 1.5mm, fill: ink))
  place(bottom + center, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 8pt, code))
})

// the stairs drawing on its own
#let stairs(n) = context {
  let c = blocks.at(blk.get())
  box(width: 15mm, height: 6.6mm, {
    for i in range(4) {
      place(bottom + left, dx: i * 3.75mm, rect(width: 3.75mm, height: (i + 1) * 1.65mm, fill: if i < n { c.main } else { white }, stroke: 0.6pt + c.deep))
    }
  })
}

// a block for the map of the whole estate: one window for each flat, filled when the flat is HL only
#let big-block(b, u: 2.6mm) = {
  let c = blocks.at(b.id)
  let nf = b.floors.len()
  let wide = calc.max(..b.floors.map(f => f.units.len()))
  let pitch = u * 0.9
  let fh = u + 1.5mm
  let w = 2.6mm + 1.6mm + wide * pitch + 0.6mm
  let flats = b.floors.map(f => f.units.len()).sum()
  let hl = b.floors.map(f => f.units.filter(x => x.hl).len()).sum()
  box(width: w, height: 5 * fh + 4mm + 11.5mm, {
    let h = nf * fh + 1.5mm
    let base = -11mm
    place(bottom + left, dy: base, rect(width: w, height: h, fill: wall, stroke: 0.7pt + concrete))
    place(bottom + left, dy: base, rect(width: 2.6mm, height: h, fill: c.deep))
    place(bottom + left, dx: w - 5mm, dy: base - h, rect(width: 3.2mm, height: 1.4mm, fill: concrete))
    for (k, f) in b.floors.enumerate() {
      for (j, un) in f.units.enumerate() {
        place(bottom + left, dx: 3.8mm + j * pitch, dy: base - 1.4mm - k * fh,
          rect(width: u * 0.62, height: u, fill: if un.hl { c.deep } else { white }, stroke: 0.4pt + if un.hl { c.deep } else { concrete }))
      }
    }
    place(bottom + left, dy: base, line(length: w, stroke: 0.9pt + ink))
    place(bottom + left, dy: -4.6mm, box(width: w, align(center, xcond(b.id, size: 12.5pt, fill: c.deep))))
    place(bottom + left, box(width: w, align(center, text(font: "Fira Sans", stretch: 75%, size: 7.2pt, fill: soft-ink)[#flats flats#if hl > 0 [, #hl HL]])))
  })
}
