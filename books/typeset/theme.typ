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

// one colour for each block and one for the playground, under the topic that lives there. B3 and B4 share Blk 6, so they
// share its green. "deep" carries white text, "tint" sits behind black text
#let blocks = (
  A1: (main: rgb("#e5484d"), deep: rgb("#b3282d"), tint: rgb("#fde8e8")),
  A2: (main: rgb("#2f86e0"), deep: rgb("#1f5fa8"), tint: rgb("#e2effc")),
  A3: (main: rgb("#12a594"), deep: rgb("#0b7468"), tint: rgb("#daf4f0")),
  A4: (main: rgb("#8e4ec6"), deep: rgb("#6c38a0"), tint: rgb("#efe5fa")),
  B1: (main: rgb("#e38b0b"), deep: rgb("#955c05"), tint: rgb("#fdf0d5")),
  B2: (main: rgb("#e0468f"), deep: rgb("#ab2a68"), tint: rgb("#fce4ef")),
  B3: (main: rgb("#30a46c"), deep: rgb("#1c7a4c"), tint: rgb("#ddf5e8")),
  B4: (main: rgb("#30a46c"), deep: rgb("#1c7a4c"), tint: rgb("#ddf5e8")),
)
#let blk = state("blk", "B2")
#let col(part) = context blocks.at(blk.get()).at(part)

// ---------- addresses ----------
// Where every unit and every problem set lives: blueprint/places.json is the only list. Everything here looks an address
// up in it, and nothing works one out from a syllabus code. So another map of the estate is another table in that file.
#let places = json("/blueprint/places.json")
#let flat-list = json("/blueprint/flats.json").flats
#let estate = json("gen/estate.json")
#let floor-names = json("/blueprint/floors.json").names
#let two-digit(n) = if n < 10 { "0" + str(n) } else { str(n) }
// the block of a topic ("B3" lives in Blk 6), or none for the topic of the playground
#let block-of(topic) = places.blocks.find(b => b.topics.contains(topic))
#let block-no(no) = places.blocks.find(b => b.no == no)
#let at-play(topic) = places.playground.topics.contains(topic)
// the place of a unit ("A1.3.4") or of the problem set of a section ("A1.1"), as the list has it
#let place-of(code) = if code in places.units { places.units.at(code) } else { places.problems.at(code) }
// the number alone: "#03-04" on a door. A unit of the playground has a number without a level: "2"
#let number-of(code) = {
  let p = place-of(code)
  if "playground" in p { str(p.playground) } else { "#" + two-digit(p.level) + "-" + two-digit(p.flat) }
}
// the address as it is read on a page of `from`, a unit or a problem set: "#03-04" in its own block and "Blk 1 #03-04"
// everywhere else. In the playground "Playground 2", and its problem set is "the problems of the playground"
#let address-of(code, from: none) = {
  let p = place-of(code)
  if "playground" in p { if code in places.units { "Playground " + str(p.playground) } else { "the problems of the playground" } }
  else if from != none and place-of(from).at("block", default: 0) == p.block { number-of(code) }
  else { "Blk " + str(p.block) + " " + number-of(code) }
}
// the name of the home of a topic, for the black and coloured tiles: "BLK 1" or "PLAYGROUND"
#let tile-of(topic) = if at-play(topic) { "PLAYGROUND" } else { "BLK " + str(block-of(topic).no) }
// the homes of the estate in the order of the syllabus: Blk 1 to Blk 4, the playground, Blk 5 and Blk 6, each under its first topic
#let homes = estate.map(b => b.id).filter(t => at-play(t) or block-of(t).topics.first() == t)
#let home-place(topic) = homes.position(t => t == if at-play(topic) { topic } else { block-of(topic).topics.first() })
// the section of a flat, and the short name of a level. Where two topics share a block, a topic with one section lends its own name
#let section-of(f) = f.block + "." + str(f.floor)
#let level-name(section) = {
  let topic = section.split(".").first()
  let home = block-of(topic)
  let alone = estate.find(b => b.id == topic).floors.len() == 1
  if home != none and home.topics.len() > 1 and alone { estate.find(b => b.id == topic).title } else { floor-names.at(section) }
}
// the doors on one level of a block, in order: the number of each and the units behind it
#let doors-on(no, level) = {
  let here = flat-list.filter(f => { let p = places.units.at(f.code); p.at("block", default: 0) == no and p.level == level })
  here.map(f => places.units.at(f.code).flat).dedup().sorted().map(n => (flat: n, units: here.filter(f => places.units.at(f.code).flat == n)))
}
// A problem set mixes the units of one section. The last level of a block may hold one unit only, and then there is nothing
// to mix: its set is the mixed review of the whole block
#let whole-set(section) = {
  let home = block-of(section.split(".").first())
  home != none and home.levels.last() == section and flat-list.filter(f => section-of(f) == section).len() == 1
}
// the problem sets of a block, in the order of their doors on the top level
#let sets-of(no) = places.problems.pairs().filter(((k, p)) => p.at("block", default: 0) == no).sorted(key: ((k, p)) => p.flat).map(((k, p)) => k)
// the level whose units a set mixes, as its number: "A1.3" is for Level 3
#let level-of-section(section) = { let home = block-of(section.split(".").first()); if home == none { 0 } else { home.levels.position(x => x == section) + 1 } }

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
// the page on the site that marks a unit or a problem set: the same address as in its QR code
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

// ---------- the blocks and the playground, drawn from the list of addresses ----------
#let shut-fill = rgb("#cbc5b6")
#let deck-fill = rgb("#f3f0e7")
// one window of a block, with the number of its door: white until the learner colours it in. hl: a black sill.
// here: it belongs to the pages in hand. Nothing in it: a neighbour who is not in this book
#let bay(w, h, number: none, done: false, hl: false, here: none, size: 8pt) = box(width: w, height: h + 1.2mm, if number == none {
  place(top + left, rect(width: w, height: h, radius: 0.5pt, fill: shut-fill, stroke: 0.5pt + concrete.lighten(30%)))
} else {
  if hl { place(top + left, dx: -0.35mm, dy: h, rect(width: w + 0.7mm, height: 1.2mm, fill: ink)) }
  place(top + left, rect(width: w, height: h, radius: 0.5pt, fill: if done { lit } else { white }, stroke: if here != none { 1.7pt + here } else { 0.8pt + ink }))
  place(top + left, box(width: w, height: h, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: if here != none { 800 } else { 600 }, size: size, fill: if here != none { here.darken(25%) } else { soft-ink }, number))))
})
// the front of a block: ten bays on every level, one window for each unit and, on the top level, one for each problem set.
// here: the codes of the pages in hand, units or sets. done: windows that are coloured in. gecko: (level, bay, turn)
#let block-front(no, here: (), done: (), w: 112mm, rh: 13.4mm, gecko: none) = {
  let b = block-no(no)
  let c = blocks.at(b.topics.first())
  let n = b.levels.len() + 1
  let (band, core, roof) = (15mm, 9.6mm, 9mm)
  let x0 = band + 2mm
  let pitch = (w - core - x0 - 0.9mm) / places.bays
  let (ww, wh) = (pitch - 1.15mm, 6.5mm)
  let holds(list, codes) = codes.any(x => if type(list) == array { list.contains(x) } else { list == x })
  let y-of(level) = roof + (n - level) * rh
  box(width: w, height: roof + n * rh + 1.2mm, {
    // the roof: a water tank and a parapet
    place(top + left, dx: band + 20mm, dy: 1.6mm, rect(width: 13mm, height: 4.8mm, fill: wall-dark, stroke: 0.7pt + concrete, radius: 0.8pt))
    for x in (21.5mm, 30.5mm) { place(top + left, dx: band + x, dy: 6.4mm, rect(width: 1mm, height: 1.2mm, fill: concrete)) }
    place(top + left, dy: roof - 1.6mm, rect(width: w, height: 1.6mm, fill: concrete))
    // the wall, with the level of the problem sets in the block's own colour
    place(top + left, dy: roof, rect(width: w, height: n * rh, fill: wall, stroke: 0.8pt + concrete))
    place(top + left, dy: roof, rect(width: w - core, height: rh, fill: c.tint, stroke: 0.8pt + concrete))
    // the lift at the far end, taller than the roof
    place(top + left, dx: w - core, dy: 2.6mm, rect(width: core, height: roof - 2.6mm + n * rh, fill: wall-dark, stroke: 0.8pt + concrete))
    place(top + left, dx: w - core, dy: 3.6mm, box(width: core, align(center, cond([LIFT], weight: 700, size: 5.2pt, fill: soft-ink, track: 0.14em))))
    // the end wall, painted with the number of the block
    place(top + left, dy: roof, rect(width: band, height: n * rh, fill: c.deep))
    place(top + left, dy: roof + 2mm, box(width: band, align(center, xcond(str(no), size: 40pt, weight: 900, fill: white))))
    for level in range(n, 0, step: -1) {
      let y = y-of(level)
      let top-level = level == n
      let doors = if top-level { sets-of(no).map(k => (flat: place-of(k).flat, codes: (k,), hl: flat-list.filter(f => section-of(f) == k).all(f => f.hl) and not whole-set(k))) } else { doors-on(no, level).map(d => (flat: d.flat, codes: d.units.map(u => u.code), hl: d.units.all(u => u.hl))) }
      place(top + left, dx: band, dy: y + rh - 0.3pt, line(length: w - band - core, stroke: 0.6pt + if top-level { concrete } else { wall-dark }))
      for x in (2.6mm, 5.3mm) { place(top + left, dx: w - core + x, dy: y + 3.2mm, rect(width: 1.5mm, height: 5.6mm, fill: white, stroke: 0.4pt + concrete)) }
      place(top + left, dx: x0, dy: y + 1.25mm, [#cond([LEVEL #level], weight: 700, size: 6.8pt, fill: c.deep, track: 0.05em)#h(4pt)#text(font: "Fira Sans", stretch: 75%, size: 7.6pt, weight: 600, if top-level { [Problems: one mixed set for each level] } else { level-name(b.levels.at(level - 1)) })])
      for j in range(1, places.bays + 1) {
        let d = doors.find(d => d.flat == j)
        let x = x0 + (j - 1) * pitch
        if d != none {
          place(top + left, dx: x, dy: y + 4.9mm, bay(ww, wh, number: two-digit(j), hl: d.hl, done: holds(done, d.codes), here: if holds(here, d.codes) { c.main } else { none }))
        } else if level > 1 {
          place(top + left, dx: x, dy: y + 4.9mm, bay(ww, wh))
        }
      }
      // the void deck takes the rest of the ground level: letterboxes, a notice board and a bench, as far as there is room
      if level == 1 {
        let used = calc.max(..doors.map(d => d.flat))
        let free = places.bays - used
        let x1 = x0 + used * pitch - 0.2mm
        let wide = w - core - x1
        let y1 = y + 4.3mm
        let hh = rh - 4.3mm
        if free > 0 {
          place(top + left, dx: x1, dy: y1, rect(width: wide, height: hh, fill: deck-fill))
          for k in range(calc.quo(free + 1, 2) + 1) { let x = x1 + k * 2 * pitch; if x < w - core - 1mm { place(top + left, dx: x, dy: y1, rect(width: 1.5mm, height: hh, fill: wall-dark, stroke: 0.5pt + concrete)) } }
          let boxes = x1 + 2.9mm
          let cols = if free == 1 { 2 } else { 5 }
          for r in range(3) { for q in range(cols) { place(top + left, dx: boxes + q * 1.9mm, dy: y1 + 1.5mm + r * 1.9mm, rect(width: 1.6mm, height: 1.6mm, fill: wall, stroke: 0.3pt + concrete)) } }
          if free >= 4 {
            let x = x1 + 2 * pitch + 3.4mm
            place(top + left, dx: x, dy: y1 + 1.2mm, rect(width: 9.6mm, height: 5.4mm, fill: c.tint, stroke: 0.6pt + concrete))
            place(top + left, dx: x + 1mm, dy: y1 + 2.1mm, rect(width: 2.8mm, height: 3.4mm, fill: white, stroke: 0.3pt + concrete))
            place(top + left, dx: x + 4.8mm, dy: y1 + 2.1mm, rect(width: 3.6mm, height: 1.9mm, fill: white, stroke: 0.3pt + concrete))
          }
          if free >= 6 {
            let x = x1 + 4 * pitch + 3.4mm
            place(top + left, dx: x, dy: y1 + 5.4mm, rect(width: 9mm, height: 0.9mm, fill: concrete))
            for z in (0.8mm, 7.4mm) { place(top + left, dx: x + z, dy: y1 + 6.3mm, rect(width: 0.8mm, height: hh - 6.3mm, fill: concrete)) }
          }
          if free >= 3 { place(top + right, dx: -(core + 1mm), dy: y + 1.5mm, cond([VOID DECK], weight: 600, size: 5.6pt, fill: soft-ink, track: 0.12em)) }
        }
      }
    }
    if gecko != none { let (level, j, turn) = gecko; place(top + left, dx: x0 + (j - 1) * pitch, dy: y-of(level) + 3.4mm, cicak(h: 8.4mm, turn: turn)) }
    // the ground
    place(top + left, dx: -3mm, dy: roof + n * rh, line(length: w + 6mm, stroke: 1pt + ink))
  })
}

// a small block for the strip of the estate and for the page about the making: one width for all six, one window for each unit.
// fill: what colours a window, "here" (the block in hand) or "hl" (a window of an HL-only unit)
#let small-block(no, here: false, p: 1.08mm, rh: 2.55mm, fill: "here") = {
  let b = block-no(no)
  let c = blocks.at(b.topics.first())
  let n = b.levels.len() + 1
  let most = calc.max(..places.blocks.map(b => b.levels.len())) + 1
  let band = 1.9 * p
  let w = band + (places.bays + 0.9) * p
  box(width: w, height: most * rh + 1.3 * p, {
    let h = n * rh
    let on = fill == "here" and here
    place(bottom + left, dx: band + 2 * p, dy: -h, rect(width: 2.4 * p, height: 0.9 * p, fill: concrete))
    place(bottom + left, rect(width: w, height: h, fill: if on { c.deep } else { wall }, stroke: 0.6pt + if on { c.deep } else { concrete }))
    place(bottom + left, rect(width: band, height: h, fill: c.deep))
    for level in range(1, n + 1) {
      let top-level = level == n
      let doors = if top-level { sets-of(no).map(k => (flat: place-of(k).flat, hl: false)) } else { doors-on(no, level).map(d => (flat: d.flat, hl: d.units.all(u => u.hl))) }
      for j in range(1, places.bays + 1) {
        let d = doors.find(d => d.flat == j)
        let paint = if d == none { if on { c.deep.lighten(18%) } else { shut-fill } } else if fill == "hl" and d.hl { c.deep } else if top-level { if on { c.main.lighten(45%) } else { c.main.lighten(55%) } } else if on { c.tint } else { white }
        if d != none or level > 1 {
          place(bottom + left, dx: band + 0.55 * p + (j - 1) * p, dy: -(level - 1) * rh - 0.2 * rh, rect(width: 0.72 * p, height: 0.62 * rh, fill: paint, stroke: if d != none { 0.3pt + if fill == "hl" and d.hl { c.deep } else { concrete } }))
        }
      }
    }
    place(bottom + left, line(length: w, stroke: 0.8pt + ink))
  })
}

// the playground: the swings, the slide, the see-saw and the climbing frame, one for each unit of computational thinking.
// It is drawn 64 mm wide and 26 mm high, and w sets its width. numbers: the lamps over the pieces, done: lamps that are on
#let playground-scene(w: 64mm, numbers: true, done: (), here: none, ground: true) = {
  let c = blocks.B1
  let bar = 1.5pt + c.deep
  let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
  let seg(x1, y1, x2, y2, s) = place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: s))
  let s = w / 64mm
  let drawing = box(width: 64mm, height: 26mm, {
    if ground { place(bottom + left, rect(width: 64mm, height: 3.4mm, radius: 0.8mm, fill: rgb("#e9c983"), stroke: 0.6pt + c.deep)) }
    // the swings
    for (a, b) in ((4, 2), (4, 6.4), (17, 14.6), (17, 19)) { seg(a, 9.4, b, 23, bar) }
    seg(4, 9.4, 17, 9.4, bar)
    seg(8.6, 9.4, 7.6, 18.4, 0.7pt + ink); seg(6.4, 18.5, 8.9, 18.2, 2.2pt + blocks.A1.main)
    seg(12.6, 9.4, 13.8, 18.4, 0.7pt + ink); seg(12.5, 18.3, 15, 18.6, 2.2pt + blocks.A2.main)
    // the slide
    for x in (23, 26) { seg(x, 7.8, x, 23, bar) }
    for k in range(4) { seg(23, 10.6 + k * 3.3, 26, 10.6 + k * 3.3, 0.9pt + c.deep) }
    place(top + left, curve(stroke: 3.2pt + blocks.A3.main, curve.move((26mm, 8.6mm)), curve.cubic((31mm, 10.6mm), (31mm, 20.6mm), (37.4mm, 22.2mm))))
    // the see-saw
    place(top + left, polygon(fill: c.deep, (45mm, 16.8mm), (43.2mm, 23mm), (46.8mm, 23mm)))
    seg(39.9, 19.4, 50.1, 14.2, 2.6pt + blocks.B2.main)
    // the climbing frame
    for k in range(4) { seg(53.4 + k * 3, 10.4, 53.4 + k * 3, 23, 1pt + blocks.A4.main); seg(53.4, 10.4 + k * 4.2, 62.4, 10.4 + k * 4.2, 1pt + blocks.A4.main) }
    if numbers {
      for (k, x) in (10.5, 24.5, 45, 57.9).enumerate() {
        at(x - 2.6, 0.4, circle(radius: 2.6mm, fill: if done.contains(k + 1) { lit } else { white }, stroke: if here == k + 1 { 1.5pt + c.main } else { 0.8pt + ink }))
        at(x - 2.6, 0.4, box(width: 5.2mm, height: 5.2mm, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 8pt, str(k + 1)))))
      }
    }
  })
  if w == 64mm { drawing } else { scale(s * 100%, reflow: true, drawing) }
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

// a window to colour in when the flat is done. A unit of the playground has no window: it gets a round lamp on a post,
// in a box of the same size
#let window(code, w: 25mm, h: 21mm) = context box(width: w + 3mm, height: h + 7.5mm, {
  if at-play(blk.get()) {
    let d = calc.min(w, h * 0.74)
    place(top + center, dy: d - 0.6mm, rect(width: 1.5mm, height: h - d + 0.6mm, fill: ink))
    place(top + center, dy: h - 0.1mm, rect(width: calc.min(9mm, d * 0.62), height: 1.6mm, radius: (top: 0.7mm), fill: ink))
    place(top + center, circle(radius: d / 2, fill: white, stroke: 1.3pt + ink))
    place(top + center, dy: d - 1.5mm, rect(width: calc.min(5mm, d * 0.42), height: 1.6mm, radius: 0.5mm, fill: ink))
  } else {
    place(top + center, rect(width: w, height: h, fill: white, stroke: 1.3pt + ink, radius: 1pt))
    place(top + center, line(length: h, angle: 90deg, stroke: 0.8pt + ink))
    place(top + center, dy: h * 0.4, line(length: w, stroke: 0.8pt + ink))
    place(top + center, dy: h, rect(width: w + 3mm, height: 1.5mm, fill: ink))
  }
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
