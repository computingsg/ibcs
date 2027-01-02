// The flat builder. It makes the fixed parts of a flat from the flat's plan in ../blueprint/maps:
// the opener, the tags of every question, the doors, the letters and the whole key plan.
// A flat's own file then holds only what was written for that flat.
// Compile with --root set to the books folder, because the plans are read from /blueprint.
// Blocks, levels and door numbers come from ../blueprint/places.json, through the functions in theme.typ.
// Every part leaves a record with the label <plan>. tools/check-pages.js reads the records
// after the pages are made, and compares the pages with the plan: pages, questions, marks.
#import "theme.typ": *
#import "theme.typ" as th

#let registers = json("/blueprint/registers.json")
#let book = "Same Same But Different"
#let sep = [ #h(4pt)·#h(4pt) ]
#let text-width = 178mm

#let plan(v) = [#metadata(v)<plan>]
#let plan-here(v) = context plan(v + (page: here().page()))
#let head(v) = [#metadata(v)<head>]
// the running head of a page: the head set on this page, or else the last one before it
#let head-here() = {
  let p = here().page()
  let on = query(<head>).filter(m => m.location().page() == p)
  if on.len() > 0 { on.first().value } else {
    let before = query(selector(<head>).before(here()))
    if before.len() > 0 { before.last().value } else { none }
  }
}

// ---------- the page ----------
// bound: the pages are printed on both sides and bound at the left, so a left-hand page (an even one)
// has its page number and its thumb tab at its outer edge, the left one.
// edition: the name of the PDF in booklets/editions.json. Its date stands at the foot of every page.
#let pages-of(foot: none, title: none, bound: false, edition: none, doc) = {
  set document(title: if title == none { book } else { book + ": " + title }, author: "computing.sg")
  set text(font: "Fira Sans", size: 10.2pt, fill: ink, lang: "en", region: "SG", hyphenate: false)
  set par(leading: 0.62em, spacing: 0.82em, justify: false)
  set raw(theme: "estate.tmTheme")
  show raw: set text(font: "Fira Mono", ligatures: false, size: 1.06em)
  // A listing is set one line at a time, and a line that stands alone does not show the grammar that `void` is the
  // type of a method. So the word is set in bold here, as int and boolean are. No printed Java has it in a string.
  show raw.where(lang: "java"): it => { show regex("\\bvoid\\b"): set text(weight: 700); it }
  set list(marker: context text(fill: blocks.at(blk.get()).deep, weight: 700, "›"), indent: 0pt, body-indent: 5pt, spacing: 0.55em)
  set enum(indent: 0pt, body-indent: 5pt, spacing: 0.55em)
  set table(stroke: 0.6pt + ink, inset: (x: 5pt, y: 4pt))
  set page(
    paper: "a4",
    margin: (top: 21mm, bottom: 20mm, x: 16mm),
    header: context {
      let h0 = head-here()
      if h0 != none and not h0.at("bare", default: false) {
        let c = blocks.at(h0.block)
        grid(columns: (1fr, auto), align: (left + bottom, right + bottom),
          [#box(fill: if h0.tab { c.deep } else { ink }, radius: 1.6pt, inset: (x: 4pt, y: 2pt), baseline: 18%, cond(h0.tile, weight: 700, size: 7.4pt, fill: white, track: 0.08em))#h(6pt)#cond(h0.left.join(sep), weight: 500, size: 7.4pt, fill: soft-ink, track: 0.09em)],
          [#cond(h0.code, weight: 700, size: 7.8pt, track: 0.04em)#h(5pt)#cond(h0.title, weight: 500, size: 7.8pt, fill: soft-ink, track: 0.01em)])
        v(-6.5pt)
        line(length: 100%, stroke: 0.6pt + rule-grey)
      }
    },
    footer: context {
      // a cover has no foot
      let h0 = head-here()
      if h0 == none or not h0.at("cover", default: false) {
        let words = cond([#book#if foot != none [#sep#foot]#if edition != none [#sep#dated(edition)]], weight: 500, size: 7.4pt, fill: soft-ink, track: 0.05em)
        let number = lift(counter(page).display())
        if bound and calc.even(here().page()) {
          grid(columns: (auto, 1fr), align: (left + horizon, right + horizon), number, words)
        } else {
          grid(columns: (1fr, auto), align: (left + horizon, right + horizon), words, number)
        }
      }
    },
    background: context {
      let h0 = head-here()
      if h0 != none and h0.tab {
        // the thumb tab: one place on the page edge for each of the seven homes, the six blocks and the playground
        let outer-left = bound and calc.even(here().page())
        place(top + (if outer-left { left } else { right }), dy: 21mm + home-place(h0.block) * 31mm, rect(width: 4.6mm, height: 23mm, fill: blocks.at(h0.block).deep,
          radius: if outer-left { (right: 2pt) } else { (left: 2pt) },
          align(center + horizon, rotate(-90deg, reflow: true, cond(tile-of(h0.block), weight: 700, size: 7.6pt, fill: white, track: 0.06em)))))
      }
    },
  )
  doc
  [#metadata(none)<last-page>]   // the site shows how many pages a booklet has
}

// the end of a page of a flat: a record of how far down the page the content reaches, then the break
#let page-end() = {
  context plan((t: "page", page: here().page(), y: calc.round(here().position().y / 1mm, digits: 1)))
  pagebreak(weak: true)
}

// ---------- parts that any flat may use ----------
#let two(main, side) = grid(columns: (121mm, 1fr), column-gutter: 7mm, align: (left + top, left + top), main, side)
#let thead(..cells) = cells.pos().map(x => table.cell(fill: pale, cond(x, weight: 700, size: 7.6pt, track: 0.03em)))
#let step(n, name) = block(above: 0.75em, below: 0.5em, sticky: true)[#box(fill: ink, radius: 50%, width: 4.6mm, height: 4.6mm, baseline: 26%, align(center + horizon, text(weight: 700, size: 8pt, fill: white, str(n))))#h(5pt)#text(weight: 700, size: 10.8pt, name)]
// an empty table for a trace: a header, then rows to fill in
#let trace-table(heads, widths, rows: 4, w: 112mm, h: 7.4mm) = block(width: w, above: 0.6em, below: 0.7em, table(
  columns: widths, rows: (auto,) + (h,) * rows, align: center + horizon,
  ..thead(..heads),
  ..([],) * (rows * heads.len())))
#let ln(n) = lines(n, gap: 7mm)
#let hl-tag = box(fill: ink, radius: 0.8pt, inset: (x: 1.8pt, y: 1pt), baseline: 10%, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 5.6pt, fill: white, "HL"))
#let tint-note(title, body) = context block(width: 100%, above: 0.9em, below: 0.7em, fill: blocks.at(blk.get()).tint, radius: 3pt, inset: (x: 8pt, y: 5pt), breakable: false, {
  set text(size: 9.2pt)
  set par(leading: 0.5em)
  [#cond(upper(title), weight: 700, size: 7.6pt, fill: blocks.at(blk.get()).deep, track: 0.08em) #h(5pt) #body]
})
// marks that the build can count: the same parts as in the theme, with a record
#let part(l, body, m: none) = th.part(l, [#if m != none { plan((t: "m", m: m)) }#body], m: m)
#let with-marks(m, body) = th.with-marks(m, [#plan((t: "m", m: m))#body])

// a door and a letter for a flat of four pages: the same parts as in the theme, a little smaller
#let cdoor(number, who, asks, body) = context {
  let c = blocks.at(blk.get())
  block(width: 100%, breakable: false, above: 0.62em, below: 0.62em,
    grid(columns: (11.5mm, 1fr), column-gutter: 4mm,
      box(width: 11.5mm, height: 19mm, {
        place(top + left, rect(width: 11.5mm, height: 19mm, fill: c.tint, stroke: 1pt + ink, radius: (top: 2pt)))
        place(top + left, dx: 1.3mm, dy: 1.3mm, rect(width: 8.9mm, height: 16.4mm, stroke: 0.5pt + c.deep, radius: 1pt))
        place(top + center, dy: 2.8mm, box(fill: white, stroke: 0.7pt + ink, radius: 1.2pt, inset: (x: 1.8pt, y: 1.1pt), text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7pt, number)))
        place(right + horizon, dx: -2.2mm, dy: 1.4mm, circle(radius: 0.7mm, fill: ink))
      }),
      {
        block(below: 0.42em)[#text(weight: 700, size: 10.4pt, who)#h(6pt)#text(size: 9.2pt, fill: c.deep, weight: 600, asks)]
        body
      }))
}
#let cletter(from, body) = context {
  let c = blocks.at(blk.get())
  block(width: 100%, breakable: false, above: 0.6em, below: 0.6em,
    grid(columns: (10.5mm, 1fr), column-gutter: 3.2mm,
      box(width: 10.5mm, height: 7.4mm, {
        place(top + left, rect(width: 10.5mm, height: 7.4mm, fill: white, stroke: 0.9pt + ink, radius: 1pt))
        place(top + left, polygon(stroke: 0.7pt + ink, fill: c.tint, (0mm, 0mm), (10.5mm, 0mm), (5.25mm, 3.9mm)))
      }),
      {
        block(below: 0.4em, cond(from, weight: 700, size: 8.2pt, fill: c.deep, track: 0.05em))
        set text(size: 9.6pt)
        body
      }))
}
// wrong sentences to cross out, each with a line for the true one
#let chute(..sentences, gap: 0.8em, after: 0.4em, col: 8mm, line-gap: 7.6mm) = for s in sentences.pos() {
  block(above: gap, below: after, breakable: false, grid(columns: (col, 1fr), align: (left + top, left + top),
    box(width: 5.2mm, height: 5.2mm, stroke: 0.8pt + ink, radius: 1pt, align(center + horizon, polygon(fill: ink, (0mm, 0mm), (3mm, 0mm), (2.2mm, 2.6mm), (0.8mm, 2.6mm)))),
    [#v(0.6mm)#text(weight: 500, s) #lines(1, gap: line-gap)]))
}
// the box for "Jio a friend": a question of your own, and its answer
#let jio-box(q-lines: 4, a-lines: 3) = block(width: 100%, above: 0.8em, stroke: 0.8pt + ink, radius: 3pt, clip: true,
  grid(columns: (1.5fr, 1fr),
    block(inset: (x: 8pt, top: 6pt, bottom: 8pt), width: 100%)[
      #cond([MY QUESTION], weight: 700, size: 7.6pt, track: 0.1em) #h(1fr) #text(size: 8.6pt, fill: soft-ink)[the dial I turned:] #blank(w: 36mm)
      #lines(q-lines)
    ],
    grid.cell(fill: pale, stroke: (left: 0.8pt + ink), inset: (x: 8pt, top: 6pt, bottom: 8pt))[
      #cond([MY ANSWER], weight: 700, size: 7.6pt, track: 0.1em) #h(1fr) #text(size: 8.2pt, fill: soft-ink)[cover it before you swap]#box(width: 0pt, height: 6mm, baseline: 22%)
      #lines(a-lines)
      #v(-1mm)
      #text(size: 8.6pt)[Marked by #blank(w: 24mm) #h(1fr) #blank(w: 7mm) out of #blank(w: 7mm)]
    ]))

#let flat-of(code) = {
  let f = flat-list.find(x => x.code == code)
  assert(f != none, message: code + " is not a flat of the estate")
  f
}
// the number of a flat, without its block: "#03-04". A unit of the playground is "Playground 2"
#let door-no(f) = if at-play(f.block) { address-of(f.code) } else { number-of(f.code) }
// text from a plan: what stands between backticks is code
// A string of a plan, set as text: what stands between backticks is code, and a straight quote or apostrophe of the
// words becomes the curly one that the pages use everywhere else. Code keeps its straight ones.
#let curly(p) = p.replace(regex("(^|[\\s(\\[])\""), m => m.captures.at(0) + "\u{201C}").replace("\"", "\u{201D}").replace(regex("(^|[\\s(\\[])'"), m => m.captures.at(0) + "\u{2018}").replace("'", "\u{2019}")
#let tx(s) = s.split("`").enumerate().map(((i, p)) => if calc.odd(i) { raw(p) } else { curly(p) }).join()
#let landing-says = (
  (page: [two cases, one difference], plan: [contrast: two cases with one difference]),
  (page: [one dial moves, the rest stay], plan: [separation: one dial moves at a time]),
  (page: [the same idea in a new place], plan: [generalization: a new setting for the same idea]),
  (page: [several things change at once, as in an exam], plan: [fusion: several dials at once]),
)

// ---------- the kit of one flat ----------
#let kit(code, compact: auto) = {
  let f = flat-of(code)
  let map = json("/blueprint/maps/" + lower(f.door) + ".json")
  let c = blocks.at(f.block)
  let no = door-no(f)
  let small = if compact == auto { f.pages == 4 } else { compact }
  // a unit of the playground has no block, no level and no door: "unit" and "play" take the place of "flat" and "knock"
  let play = at-play(f.block)
  let unit-word = if play { "unit" } else { "flat" }
  let home = block-of(f.block)
  // "BLK 1 · LEVEL 3 · OPERATING SYSTEMS", or "COMPUTATIONAL THINKING"
  let line-up = if play { (upper(places.playground.title),) } else { (tile-of(f.block), "LEVEL " + str(place-of(code).level), upper(level-name(section-of(f)))) }
  let here-head = (block: f.block, tile: tile-of(f.block), left: if play { line-up } else { (upper(home.title),) + line-up.slice(1) }, code: no, title: f.title, tab: true)
  // the address of another unit, as it is read from this one
  let address(other) = upper(address-of(other.code, from: code))
  let short(title) = title.split(":").first()
  let sum(list) = list.fold(0, (n, x) => n + x.marks)

  let title-block() = {
    let pl = plate(if play { upper(no) } else { no }, size: if play { 19pt } else { 26pt })
    grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
      [#head(here-head)#bookmark(1, no + " " + f.title)#plan-here((t: "flat", code: code, pages: f.pages))#pl],
      {
        cond(line-up.join(sep), weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
        v(-7pt)
        context {
          // a title that is too long for the line gets a smaller size; a title with a colon gets its second half in grey
          let room = text-width - 6mm - measure(pl).width
          let halves = f.title.split(": ")
          let set-title(s) = if halves.len() == 2 {
            text(weight: 700, size: s, tracking: -0.01em)[#halves.at(0)#h(0.35em)#text(weight: 500, size: 0.6em, fill: soft-ink, tracking: 0em, halves.at(1))]
          } else { text(weight: 700, size: s, tracking: -0.01em, f.title) }
          let s = 23pt
          while s > 15pt and measure(set-title(s)).width > room { s -= 0.5pt }
          set-title(s)
        }
        v(-10pt)
        [#miniplate(code) #h(3pt) #cond([#map.level#sep;about #map.time#sep#if map.has_code [Python and Java] else if map.at("sql", default: false) [SQL] else [no code]], weight: 500, size: 8.4pt, fill: soft-ink, track: 0.02em)]
      })
    v(-1.5mm)
    line(length: 100%, stroke: 1.2pt + c.deep)
    v(-2mm)
  }
  let goals() = {
    sec([After this #unit-word], [you can])
    list(..map.goals.map(tx))
  }
  let qr-box() = site-page(code, block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 7pt, y: 6pt), {
    cond([ANSWERS AND MORE PRACTICE], weight: 700, size: 7pt, track: 0.07em)
    v(-4pt)
    grid(columns: (auto, 1fr), column-gutter: 3.5mm, align: (left + horizon, left + horizon),
      image("art/qr-" + lower(f.door) + ".svg", width: 13.5mm, alt: "QR code that opens the answers and more practice for this " + unit-word),
      {
        set par(leading: 0.45em)
        text(size: 8pt)[computing.sg/\ ibcs/books]
        linebreak()
        text(size: 8pt)[code #text(font: "Fira Mono", weight: 700, size: 7.8pt, code)]
      })
  }))
  // "Before you knock", in the playground "Before you play": the flats that this one builds on, each with a short name
  let knock(before, story) = {
    assert(before.map(x => x.at(0)) == map.before, message: code + ": the flats in Before you knock differ from the plan")
    notice([Before you #(if play { "play" } else { "knock" })], turn: 0.6deg, {
      set par(leading: 0.5em)
      before.map(((k, name)) => [#miniplate(address(flat-of(k))) #h(2pt) #name]).join(linebreak())
      if story != none { v(1pt); story }
    })
  }
  // the first page down to the worked example: title, goals, the guess, and the side column
  let opener(agak: none, agak-note: [2 minutes. No marks, no working.], before: (), story: none, side: none) = {
    title-block()
    two({
      goals()
      sec([Agak-agak], [guess first], note: agak-note)
      agak
    }, {
      v(4mm)
      qr-box()
      v(4.5mm)
      knock(before, story)
      side
    })
  }
  let land(n) = {
    let l = registers.landings.at(n - 1)
    [#plan((t: "land", n: n))#landing(n, l.name, landing-says.at(n - 1).page)]
  }
  // a question of the stairs: its tags and marks come from the plan
  let Q(n, body, parts: false) = {
    let m = map.questions.at(n - 1)
    let tag = if m.form == "Exam style" { none } else { tx(m.at("tag", default: m.dial.split(":").first())) }
    qn.update(n - 1)
    q(f: m.at("label", default: m.form), d: tag, m: if parts { none } else { m.marks }, hl: m.at("kiasu", default: false), bug: m.at("bug", default: false),
      [#plan((t: "q", flat: code, q: n, marks: m.marks, own: not parts))#body])
  }
  // a door to knock on: who lives there and what they ask come from the register, the marks from the plan
  let K(n, ..bodies, gap: 1mm, after: none) = {
    let d = map.doors.find(x => x.door == n)
    assert(d != none, message: code + ": door " + str(n) + " is not in the plan")
    let r = registers.doors.at(n - 1)
    let rec = plan((t: "door", flat: code, door: n, marks: d.marks))
    let bs = bodies.pos()
    assert(bs.len() in (1, 2), message: code + ": door " + str(n) + " has " + str(bs.len()) + " bodies. It takes one or two, and the marks stand beside the last")
    if small {
      cdoor("#" + two-digit(n), r.who, r.asks, [#rec#bs.at(0) #h(1fr) #marks(d.marks)#if bs.len() > 1 { bs.at(1) }#after])
    } else {
      door("#" + two-digit(n), r.who, r.asks, {
        rec
        if bs.len() > 1 { bs.at(0); if gap != none { v(gap) } }
        grid(columns: (1fr, 9mm), align: (left + top, right + bottom), bs.last(), marks(d.marks))
        after
      })
    }
  }
  // a letter: where it comes from is in the plan
  let M(from, ..bodies) = {
    let l = map.letters.find(x => x.from == from)
    assert(l != none, message: code + ": no letter from " + from + " in the plan")
    let label = if from.contains(".") {
      let o = flat-of(from)
      [FROM #address(o) #h(3pt)·#h(3pt) #upper(l.at("as", default: o.title))]
    } else {
      // mail from a whole topic: from its block, from its levels when it lives in this block, or from the playground
      let there = block-of(from)
      let sender = if there == none { "THE PLAYGROUND" } else if home != none and there.no == home.no {
        let on = range(there.levels.len()).filter(i => there.levels.at(i).starts-with(from + ".")).map(i => str(i + 1))
        if on.len() == 1 { "LEVEL " } else { "LEVELS " } + on.join(", ", last: " AND ")
      } else { tile-of(from) }
      [FROM #sender #h(3pt)·#h(3pt) #upper(l.at("as", default: estate.find(x => x.id == from).title))]
    }
    let bs = bodies.pos()
    assert(bs.len() in (1, 2), message: code + ": the letter from " + from + " has " + str(bs.len()) + " bodies. It takes one or two")
    let body = [#plan((t: "letter", flat: code, from: from, marks: l.marks))#bs.at(0)#if l.marks > 0 [ #h(1fr) #marks(l.marks)]#if bs.len() > 1 { bs.at(1) }]
    if small { cletter(label, body) } else { letter(label, body) }
  }
  // "I can ...": one row for each goal, in a few words
  let can-table(inset-y: 3.2pt, widths: (1fr, 12mm, 12mm, 19mm)) = table(columns: widths, align: (left + horizon, center + horizon, center + horizon, center + horizon), inset: (x: 3pt, y: inset-y),
    ..thead([I can], [not yet], [almost], [can teach it]),
    ..map.can.map(x => (text(size: 9.2pt, tx(x)), tick-box, tick-box, tick-box)).flatten())
  // the flat that comes next on this level, or the problem set of the level, which is up the lift. A level with one flat has
  // nothing to mix yet, so from there the way goes up to the first flat of the next level, if the block has one
  let next = flat-list.find(x => x.block == f.block and x.floor == f.floor and x.flat == f.flat + 1)
  let above = if next == none and f.flat == 1 and not play { flat-list.find(x => x.block == f.block and x.floor == f.floor + 1 and x.flat == 1) }
  let set-code = section-of(f)
  let next-label = if next != none { [#miniplate(if play { upper(door-no(next)) } else { door-no(next) }) #h(3pt) #text(weight: 700, next.title)#if next.hl [ #h(2pt) #hl-tag]] }
    else if above != none { [#miniplate(door-no(above)) #h(3pt) #text(weight: 700, above.title)] }
    else if play { [#miniplate[PROBLEMS] #h(3pt) #text(weight: 700)[The problems of the playground]] }
    else { [#miniplate(number-of(set-code)) #h(3pt) #text(weight: 700)[Problems for #if whole-set(set-code) [the whole block] else [Level #place-of(code).level]]] }
  let next-word = if play { [NEXT ALONG] } else if above != none { [UP TO LEVEL #place-of(above.code).level] } else if next == none { [UP THE LIFT] } else { [NEXT DOOR ALONG] }
  let next-door(body) = block(width: 100%, above: 1.3em, fill: pale, radius: 3pt, inset: (x: 9pt, y: 7pt),
    grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + horizon, left + horizon),
      [#cond(next-word, weight: 700, size: 7.4pt, fill: soft-ink, track: 0.1em) \ #next-label],
      text(size: 9.4pt, body)))
  let next-door-line(body) = block(width: 100%, above: 0.8em, fill: pale, radius: 3pt, inset: (x: 9pt, y: 5pt))[#cond(next-word, weight: 700, size: 7.4pt, fill: soft-ink, track: 0.1em) #h(5pt) #next-label #h(1fr) #text(size: 9pt, body)]
  // the pages of the flat, with the records that the build checks
  let flat-pages(body) = {
    blk.update(f.block)
    qn.update(0)
    body
    context plan((t: "end", code: code, page: here().page(), y: calc.round(here().position().y / 1mm, digits: 1)))
  }

  // ---------- the key plan: one page for the teacher, made from the plan ----------
  let keyplan(intro: [A key plan shows where every flat sits in a block. This one shows where every question sits: what it changes, what it keeps and what the learner must do.],
      first: none, side: none, doors-note: none, coverage: true, foot: none) = {
    let qs = map.questions
    let caught(s) = if s.starts-with("letter ") {
      let k = s.slice(7)
      "letter " + if k.contains(".") { address-of(k, from: code) } else if at-play(k) { "playground" } else { "Blk " + str(block-of(k).no) }
    } else if s == "worked example" { "the worked example" } else { s }
    let kp-land(n) = table.cell(colspan: 5, fill: c.tint, align: left + horizon, inset: (x: 5pt, y: 3.4pt))[#box(baseline: 6%, scale(62%, reflow: true, stairs(n)))#h(6pt)#cond([LANDING #n], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)#h(6pt)#text(weight: 700, size: 9.4pt, registers.landings.at(n - 1).name)#h(7pt)#text(size: 8.4pt, fill: soft-ink, landing-says.at(n - 1).plan)]
    let dot = box(width: 2.5mm, height: 2.5mm, radius: 50%, fill: c.deep)
    let nodot = box(width: 2.5mm, height: 2.5mm, radius: 50%, stroke: 0.4pt + rule-grey)
    blk.update(f.block)
    grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
      [#head((block: f.block, tile: tile-of(f.block), left: ("TEACHER’S GUIDE",), code: no, title: "Key plan", tab: true))#key-bookmark(no + " " + f.title)#plan-here((t: "key", code: code))#plate([KEY PLAN], size: 26pt)],
      {
        // one line: a long title is set closer, or stops at its colon
        layout(size => {
          let line(title, track) = cond([FOR TEACHERS#sep#upper(address-of(code))#sep#upper(title)], weight: 600, size: 7.8pt, fill: c.deep, track: track)
          let lines = (line(f.title, 0.1em), line(f.title, 0.05em), line(f.title.split(":").first(), 0.1em))
          lines.find(x => measure(x).width <= size.width)
        })
        v(-7pt)
        text(weight: 700, size: 23pt, tracking: -0.01em)[What changes in each question]
        v(-10pt)
        text(size: 9.4pt, fill: soft-ink, intro)
      })
    v(-1.5mm)
    line(length: 100%, stroke: 1.2pt + c.deep)
    v(-1mm)
    {
      set text(size: 8.8pt)
      set par(leading: 0.45em)
      table(columns: (8mm, 38mm, 1fr, 0.74fr, 11mm), align: (center + horizon, left + horizon, left + horizon, left + horizon, center + horizon), inset: (x: 4pt, y: 3.2pt),
        stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
        ..thead([Q], [the learner must], [the one thing that changes], [what stays the same], [marks]),
        ..range(1, 5).map(n => (kp-land(n), ..qs.filter(x => x.landing == n).map(x => (
          [*#x.q*], [#form(x.at("label", default: x.form))#if x.at("kiasu", default: false) [ #text(size: 7.4pt, fill: soft-ink)[kiasu]]], tx(x.dial), tx(x.keeps), [#x.marks])).flatten())).flatten())
    }
    v(-1.5mm)
    align(right, text(size: 8.8pt)[The stairs *#sum(qs)* #h(5pt)·#h(5pt) the doors *#sum(map.doors)* #h(5pt)·#h(5pt) the letterbox *#sum(map.letters)* #h(5pt)·#h(5pt) the whole #unit-word *#(sum(qs) + sum(map.doors) + sum(map.letters)) marks*])
    grid(columns: (1.12fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
      {
        first
        sec([Down the chute], [wrong ideas and their traps])
        {
          set text(size: 8.6pt)
          set par(leading: 0.45em)
          table(columns: (1fr, 33mm), align: (left + horizon, left + horizon), inset: (x: 4pt, y: if coverage { 3pt } else { 2.7pt }),
            stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
            ..thead([the learner believes], [caught at]),
            ..map.wrong_ideas.map(w => (tx(w.believes), w.caught_at.map(caught).join(", "))).flatten())
        }
        if coverage {
          sec([Coverage], [where each kind is asked])
          table(columns: (1fr, 9mm, 9mm, 9mm, 9mm, 11mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 2.2pt),
            stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
            ..thead([landing], [1], [2], [3], [4], [doors]),
            ..registers.forms.map(fm => (form(fm.name),
              ..range(1, 5).map(n => if qs.any(x => x.landing == n and x.form == fm.name) { dot } else { nodot }),
              if map.doors.any(x => x.form == fm.name) { dot } else { nodot })).flatten())
          v(-1.2mm)
          text(size: 8.2pt, fill: soft-ink, if registers.forms.all(fm => qs.any(x => x.form == fm.name) or map.doors.any(x => x.form == fm.name)) [Every form is used in this #unit-word.] else [An empty row is a form that this #unit-word leaves to its neighbours. The build lists them for every #unit-word.])
        }
      },
      {
        sec([Knock next door], [doors opened here])
        text(size: 8.7pt)[#map.doors.map(d => miniplate("#" + two-digit(d.door))).join([ ]) #h(3pt) #doors-note]
        side
      })
    if foot != none { v(1fr); foot }
    // where the key plan ends: tools/check-pages.js checks that it is still on its one page
    plan-here((t: "key-end", code: code))
  }
  // a section of the key plan's right column
  let kp(local, plain, body) = {
    sec(local, plain)
    set text(size: 8.7pt)
    set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)), spacing: 0.5em)
    body
  }

  // The pages print one code only, the number in the syllabus: F.code. F.door gives the same until no flat asks for it
  (F: f + (no: no, map: map, small: small, colour: c, door: code), opener: opener, title-block: title-block, goals: goals, qr-box: qr-box, knock: knock,
    land: land, Q: Q, K: K, M: M, can-table: can-table, next-door: next-door, next-door-line: next-door-line,
    flat-pages: flat-pages, keyplan: keyplan, kp: kp)
}

// ---------- a problem set: the mixed review of a level, on the top level of its block ----------
// In the code a set is called a party, as in /blueprint/parties, where its plan is. Its questions come from all the flats
// of one level and do not say which. The pages leave the same records as a flat: "party", then one for every question
// and every part with marks, then "end". tools/check-pages.js compares them with the plan.
// a box with a thick edge: the numbers in these boxes are added up at the end, as a check
#let count-box(w: 13mm, h: 6mm) = box(width: w, height: h, baseline: 24%, stroke: 1.5pt + ink, radius: 1.4pt)
#let party(code) = {
  let (block-id, floor-no) = code.split(".")
  let floor = int(floor-no)
  let file = lower(block-id) + "-" + two-digit(floor)
  let p = json("/blueprint/parties/" + file + ".json")
  let c = blocks.at(block-id)
  let play = at-play(block-id)
  let home = block-of(block-id)
  let level = level-of-section(code)         // the level whose flats the set mixes
  let no = if play { "PROBLEMS" } else { number-of(code) }
  let flats = flat-list.filter(x => x.block == block-id and x.floor == floor)
  // A level with one flat has nothing to mix. Its set is the mixed review of the whole block: the questions
  // draw on every level, and a window of the set or a column of its key plan stands for a level.
  let whole = whole-set(code)
  let pool = if whole { flat-list.filter(x => x.block == block-id) } else { flats }
  let maps = pool.map(f => json("/blueprint/maps/" + lower(f.door) + ".json"))
  // `at` holds the places in `pool` and `maps` of the flats that the window stands for
  let units = if whole {
    pool.map(x => x.floor).dedup().map(n => {
      let at = range(pool.len()).filter(i => pool.at(i).floor == n)
      let on = str(level-of-section(block-id + "." + str(n)))
      (plate: "Level " + on, head: on, short: floor-names.at(block-id + "." + str(n)), hl: at.all(i => pool.at(i).hl), at: at,
        teaches: [#floor-names.at(block-id + "." + str(n)): #at.len() #if at.len() == 1 [flat] else [flats]])
    })
  } else {
    range(flats.len()).map(i => { let f = flats.at(i); (plate: number-of(f.code), head: if play { number-of(f.code) } else { two-digit(place-of(f.code).flat) }, short: p.short.at(f.code), hl: f.hl, at: (i,), teaches: f.title.split(":").first()) })
  }
  // with more than six units the columns of the key plan are narrower, so that the names beside them keep their room
  let many = units.len() > 6
  // a total of four figures or more is printed with its comma
  let total(n) = if type(n) == int and n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { n }
  let qs = p.questions
  let sum(key) = qs.fold(0, (n, x) => n + x.at(key))
  // a level whose flats are all HL only has no question for SL: its set is one paper, for HL
  let hl-paper = qs.all(x => x.sl == 0)
  let sl-last = if hl-paper { none } else { qs.filter(x => x.sl > 0).last().q }
  // a level with no HL flat has no question for HL only: its set is one paper for SL and HL
  let one-paper = qs.all(x => x.hl == 0)
  let hl-only = box(fill: ink, radius: 1.6pt, inset: (x: 3.6pt, y: 1.5pt), baseline: 16%, cond([HL ONLY], weight: 700, size: 6.9pt, fill: white, track: 0.07em))
  // what the set mixes: "LEVEL 1, MIXED", "LEVELS 1 TO 4, MIXED" or "UNITS 1 TO 4, MIXED"
  let mixed = if play { "UNITS " + units.first().head + " TO " + units.last().head } else if whole { "LEVELS " + units.first().head + " TO " + units.last().head } else { "LEVEL " + str(level) } + ", MIXED"
  let line-up = if play { ("THE PLAYGROUND", "PROBLEMS", mixed) } else { (tile-of(block-id), "LEVEL " + str(place-of(code).level) + ": PROBLEMS", mixed) }
  let here-head = (block: block-id, tile: tile-of(block-id), left: if play { (upper(places.playground.title), "PROBLEMS") } else { (upper(home.title),) + line-up.slice(1) }, code: if play { "" } else { no }, title: p.title, tab: true)
  // a string of flags in place of the rule under the title
  let bunting = {
    let n = 32
    let w = text-width / n
    box(width: 100%, height: 4.4mm, {
      place(top + left, line(length: 100%, stroke: 1.2pt + c.deep))
      for i in range(n) {
        place(top + left, dx: i * w + 0.45mm, dy: 0.5pt, polygon(fill: (c.main, white, c.tint, white).at(calc.rem(i, 4)), stroke: 0.55pt + ink,
          (0mm, 0mm), (w - 0.9mm, 0mm), ((w - 0.9mm) / 2, 3.8mm)))
      }
    })
  }
  let title-block() = {
    grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
      [#head(here-head)#bookmark(1, (if play { "Problems" } else { no }) + " " + p.title)#plan-here((t: "party", code: code, pages: p.pages))#plate(no, size: if play { 21pt } else { 26pt })],
      {
        cond(line-up.join(sep), weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
        v(-7pt)
        text(weight: 700, size: 23pt, tracking: -0.01em, p.title)
        v(-10pt)
        [#miniplate(code) #h(3pt) #cond([#if hl-paper [HL only: #qs.len() questions, about #p.time.hl] else if one-paper [SL and HL: #qs.len() questions, about #p.time.sl] else [SL: questions 1 to #sl-last, about #p.time.sl#sep;HL: all #qs.len(), about #p.time.hl]#sep#if p.has_code [Python and Java] else if p.at("sql", default: false) [SQL] else [no code]], weight: 500, size: 8.4pt, fill: soft-ink, track: 0.02em)]
      })
    v(-1.5mm)
    bunting
    v(-2.4mm)
  }
  // a question of the set: its form and its marks come from the plan, and nothing says where it is from
  let Q(n, body, parts: true) = {
    let m = qs.at(n - 1)
    qn.update(n - 1)
    q(f: m.form, m: if parts { none } else { m.sl + m.hl }, bug: m.at("bug", default: false), tail: if m.sl == 0 and not hl-paper { hl-only } else { none },
      [#plan((t: "q", party: code, q: n, marks: m.sl + m.hl, own: not parts))#body])
  }
  let party-pages(body) = {
    blk.update(block-id)
    qn.update(0)
    body
    context plan((t: "end", code: code, page: here().page(), y: calc.round(here().position().y / 1mm, digits: 1)))
  }
  // one window for each flat of the level (or for each level of the block), to colour in when its questions are right
  let windows(w: 12mm, h: 10mm, gap: 3mm) = grid(columns: units.len(), column-gutter: gap, align: center + top,
    ..units.map(u => {
      window(u.plate, w: w, h: h)
      v(-2.4mm)
      set par(leading: 0.4em)
      text(font: "Fira Sans", stretch: 75%, size: 7.4pt, fill: soft-ink)[#u.short#if u.hl and not hl-paper [ #hl-tag]]
    }))
  let qr(width: 13.5mm) = site-page(code, image("art/qr-" + file + ".svg", width: width, alt: "QR code that opens the answers of this problem set"))
  // where the book goes on after the set: to the first flat of the next level, which is down the lift, or to the next home
  // (the set of a whole block is done last, so it leads to the next home, also when it stands for Level 1)
  let on = if home != none and not whole { home.levels.at(level, default: none) }
  let down = if on != none { flat-list.find(x => section-of(x) == on) }
  // where the review of the whole block stands first, as in Blk 3, the set of the last level leads back to it
  let review = if on == none and not whole and home != none { home.levels.find(whole-set) }
  let along = homes.at(home-place(block-id) + 1, default: none)
  let next-word = if down != none { [DOWN TO LEVEL #(level + 1)] } else if review != none { [LAST OF ALL] } else if along == none { [THE LAST STOP] } else if at-play(along) { [NEXT ALONG] } else { [NEXT BLOCK ALONG] }
  let next-stop = if down != none [#miniplate(number-of(down.code)) #h(3pt) #text(weight: 700, down.title)#if down.hl [ #h(2pt) #hl-tag]] else if review != none [#miniplate(number-of(review)) #h(3pt) #text(weight: 700)[The whole block]] else if along != none [#miniplate(tile-of(along)) #h(3pt) #text(weight: 700, if at-play(along) { places.playground.title } else { block-of(along).title })]
  let next-floor(body, slim: false) = block(width: 100%, above: if slim { 0.3em } else { 0.8em }, fill: pale, radius: 3pt, inset: (x: 9pt, y: if slim { 2.6pt } else { 5pt }))[#cond(next-word, weight: 700, size: 7.4pt, fill: soft-ink, track: 0.1em) #h(5pt) #next-stop#if body != [] [ #h(1fr) #text(size: 9pt, body)]]

  // ---------- the key plan of the set, with its whole level on the same page ----------
  let key(intro: none, notes: none, foot: none) = {
    let plates(codes) = codes.map(k => miniplate(number-of(k))).join(h(2pt))
    let dot = box(width: 2.5mm, height: 2.5mm, radius: 50%, fill: c.deep)
    let nodot = box(width: 2.5mm, height: 2.5mm, radius: 50%, stroke: 0.4pt + rule-grey)
    let marks-of(m) = m.questions.fold(0, (n, x) => n + x.marks) + m.doors.fold(0, (n, x) => n + x.marks) + m.letters.fold(0, (n, x) => n + x.marks)
    let lines = (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink })
    blk.update(block-id)
    grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
      [#head((block: block-id, tile: tile-of(block-id), left: ("TEACHER’S GUIDE",), code: if play { "Problems" } else { no }, title: "Key plan", tab: true))#key-bookmark((if play { "Problems" } else { no }) + " " + p.title)#plan-here((t: "key", code: code))#plate([KEY PLAN], size: 26pt)],
      {
        cond(("FOR TEACHERS", if play { "THE PLAYGROUND" } else { upper(address-of(code)) }, "PROBLEMS", mixed).join(sep), weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
        v(-7pt)
        text(weight: 700, size: 23pt, tracking: -0.01em)[Which #(if play { "units" } else { "flats" }) each question mixes]
        v(-10pt)
        text(size: 9.4pt, fill: soft-ink, intro)
      })
    v(-1.5mm)
    line(length: 100%, stroke: 1.2pt + c.deep)
    v(-1mm)
    {
      set text(size: 8.8pt)
      set par(leading: 0.45em)
      table(columns: (8mm, 33mm, 1fr, 1.08fr, 27mm) + if one-paper or hl-paper { (13mm,) } else { (9mm, 9mm) }, align: (center + horizon, left + horizon, left + horizon, left + horizon, left + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 3.4pt),
        stroke: lines,
        ..thead([Q], [the learner must], [what is mixed], [what it checks], [it draws on], ..if one-paper or hl-paper { ([marks],) } else { ([SL], [HL]) }),
        ..qs.map(x => ([*#x.q*], form(x.form), tx(x.mixes), tx(x.checks), plates(x.from), ..if one-paper or hl-paper { ([#(x.sl + x.hl)],) } else { (if x.sl > 0 [#x.sl] else [], if x.hl > 0 [#x.hl] else []) })).flatten())
    }
    v(-1.5mm)
    align(right, text(size: 8.8pt)[#if hl-paper [HL only *#sum("hl") marks*, about #p.time.hl #h(5pt)·#h(5pt) boxes with a thick edge: *#total(p.box_totals.all)*] else if one-paper [SL and HL *#sum("sl") marks*, about #p.time.sl #h(5pt)·#h(5pt) boxes with a thick edge: *#total(p.box_totals.sl)*] else [SL *#sum("sl") marks*, about #p.time.sl #h(5pt)·#h(5pt) HL *#(sum("sl") + sum("hl")) marks*, about #p.time.hl #h(5pt)·#h(5pt) boxes with a thick edge: *#total(p.box_totals.sl)* for SL, *#total(p.box_totals.all)* for HL]])
    grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
      {
        sec(if whole [The block] else if play [The playground] else [The level], if whole [what each level holds] else if play [what each unit holds] else [what each flat holds])
        set text(size: 8.6pt)
        set par(leading: 0.45em)
        table(columns: (if whole { 16mm } else { 13mm }, 1fr, 10mm, 11mm), align: (left + horizon, left + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 2.8pt), stroke: lines,
          ..thead(if whole [level] else if play [unit] else [flat], [what it teaches], [pages], [marks]),
          ..units.map(u => (miniplate(u.plate), [#u.teaches#if u.hl and not hl-paper [ #hl-tag]], [#u.at.fold(0, (n, i) => n + pool.at(i).pages)], [#u.at.fold(0, (n, i) => n + marks-of(maps.at(i)))])).flatten(),
          miniplate(if play { "set" } else { no }), [this problem set], [#p.pages], [#(sum("sl") + sum("hl"))])
        sec([Knock next door], if whole [the ten doors in this block] else if play [the ten doors around it] else [the ten doors on this level])
        table(columns: (1fr,) + (if units.len() > 9 { 5mm } else if many { 5.5mm } else if units.len() > 5 { 6.6mm } else { 9mm },) * units.len(), align: (left + horizon,) + (center + horizon,) * units.len(), inset: (x, y) => (x: if many and x > 0 { 1pt } else { 4pt }, y: 2.1pt), stroke: lines,
          ..thead([who lives there], ..units.map(u => [#u.head])),
          ..registers.doors.enumerate().map(((i, d)) => ([#miniplate("#" + two-digit(i + 1)) #h(2pt) #d.who],
            ..units.map(u => if u.at.any(k => maps.at(k).doors.any(x => x.door == i + 1)) { dot } else { nodot }))).flatten())
      },
      {
        sec([The forms], [how often each kind is asked])
        set text(size: 8.6pt)
        set par(leading: 0.45em)
        table(columns: (1fr,) + (if units.len() > 9 { 4.3mm } else if many { 5.1mm } else if units.len() > 5 { 6.2mm } else { 8.4mm },) * units.len() + (if units.len() > 9 { 7mm } else if many { 9mm } else { 11mm },), align: (left + horizon,) + (center + horizon,) * (units.len() + 1), inset: (x, y) => (x: if many and x > 0 { 1pt } else { 4pt }, y: 2.1pt), stroke: lines,
          ..thead(if whole [on level] else if play [in unit] else [in flat], ..units.map(u => [#u.head]), [set]),
          ..registers.forms.map(fm => {
            let count(list) = list.filter(x => x.form == fm.name).len()
            (form(fm.name), ..units.map(u => { let n = u.at.fold(0, (t, k) => t + count(maps.at(k).questions) + count(maps.at(k).doors)); if n > 0 [#n] else [#text(fill: rule-grey)[·]] }),
              { let n = count(qs); if n > 0 [*#n*] else [#text(fill: rule-grey)[·]] })
          }).flatten())
        sec([Down the chute], [wrong ideas that come back])
        table(columns: (1fr, 13mm, 11mm), align: (left + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 2.6pt), stroke: lines,
          ..thead([the learner believes], [from], [here]),
          ..p.met_again.map(w => (tx(w.believes), miniplate(number-of(w.flat)), w.at.join(", "))).flatten(),
          ..p.new_here.map(w => (tx(w.believes), text(size: 7.6pt, fill: soft-ink)[new], w.at.join(", "))).flatten())
      })
    if notes != none { v(1.5mm); notes }
    if foot != none { v(1fr); foot }
    plan-here((t: "key-end", code: code))
  }
  // a note at the foot of the key plan
  let kp(local, plain, body) = {
    sec(local, plain)
    set text(size: 8.7pt)
    set par(leading: 0.5em)
    set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)), spacing: 0.5em)
    body
  }

  // one code only, as in a flat: P.code is "A1.1", and P.door gives the same until no set asks for it
  (P: p + (door: code, colour: c, flats: flats, maps: maps, whole: whole, units: units, sl: sum("sl"), hl: sum("hl"), one-paper: one-paper, hl-paper: hl-paper), kp: kp, title-block: title-block, Q: Q, party-pages: party-pages,
    windows: windows, qr: qr, next-floor: next-floor, key: key, hl-only: hl-only)
}
