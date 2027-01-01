// Pages that every booklet has: the opener of a block, the guide to a flat and the page about the making.
// The samples and the booklets of the floors call them with their own words. Nothing here belongs to one flat.
// Compile with --root set to the books folder.
#import "flat.typ": *

#let estate-head(block-id, what) = head((block: block-id, tile: "THE ESTATE", left: (what,), code: "", title: "", tab: false))
// "here" is one flat or a list of flats: the flats that the pages hold
#let is-here(here, code) = if type(here) == array { here.contains(code) } else { here == code }

// ---------- the opener of a block: its question, its drawing, the house rules, the directory and the estate ----------
// title-size: a smaller size for a block whose name is too long for one line at 31pt
// floor-columns: the widths of the directory's columns, one for each floor, for a block whose floors differ much in size
// small-gap: the room above the small print, which closes up on a full page
#let block-opener(block-id, kicker: none, question: none, what-for: none, lift: none, here: none, done: (), gecko: none, small: none, title-size: 31pt, floor-columns: (1fr,) * 5, small-gap: -1mm) = [
#let E = estate
#let B = E.find(b => b.id == block-id)
#let c = blocks.at(block-id)
#head((block: block-id, bare: true, tab: true))
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  box(fill: c.deep, radius: 4pt, inset: (x: 12pt, top: 7pt, bottom: 7pt), align(center, {
    cond([BLK], weight: 600, size: 9.4pt, fill: white, track: 0.2em)
    v(-12pt)
    xcond(block-id, size: 54pt, weight: 900, fill: white)
  })),
  {
    v(1mm)
    cond(kicker, weight: 600, size: 8pt, fill: c.deep, track: 0.09em)
    v(-5.5pt)
    text(weight: 700, size: title-size, tracking: -0.01em, B.title)
    v(-12.5pt * (title-size / 31pt))
    block(width: 118mm, text(size: 12pt, weight: 500, question))
  })

#v(2.5mm)
#grid(columns: (114mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    facade(B, here: here, done: done, gecko: gecko, names: floor-names)
    v(0.5mm)
    set text(size: 8.2pt)
    grid(columns: 4, column-gutter: 5mm, align: horizon,
      [#box(width: 5mm, height: 3.6mm, baseline: 14%, stroke: 0.8pt + ink, radius: 0.8pt) #h(2pt) not yet],
      [#box(width: 5mm, height: 3.6mm, baseline: 14%, stroke: 0.8pt + ink, fill: lit, radius: 0.8pt) #h(2pt) done: colour it in],
      [#box(width: 5mm, height: 3.6mm, baseline: 14%, stroke: 1.6pt + c.main, radius: 0.8pt) #h(2pt) these pages],
      [#box(fill: ink, radius: 0.8pt, inset: (x: 1.8pt, y: 1pt), baseline: 10%, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 5.6pt, fill: white, "HL")) #h(2pt) HL only])
  },
  {
    v(2mm)
    notice([What this block is for], turn: -0.8deg)[
      #what-for
    ]
    v(3.6mm)
    notice([House rules], turn: 0.7deg, fill: c.tint)[
      #set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)))
      + Guess before you read on. #box[Agak-agak] costs nothing.
      + Take the stairs in order. Each landing changes one more thing.
      + Knock on a door or two. Neighbours see what you miss.
      + Double confirm on the site. All ticked? Light up your window.
    ]
    v(3.6mm)
    notice([Lift notice], turn: -0.5deg)[
      #lift
      #v(-3pt)
      #align(right, text(size: 7.6pt, fill: soft-ink)[The management])
    ]
  })

#v(2mm)
#block(width: 100%, stroke: 1pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 8pt, y: 4pt), below: 0pt,
    grid(columns: (1fr, auto), cond([DIRECTORY], weight: 700, size: 8.6pt, fill: white, track: 0.14em), cond([FLOOR · FLAT · WHAT YOU LEARN THERE], weight: 500, size: 7pt, fill: white, track: 0.1em)))
  block(width: 100%, inset: (x: 7pt, top: 6pt, bottom: 5pt), above: 0pt,
    grid(columns: floor-columns, column-gutter: 5mm,
      ..B.floors.enumerate().map(((k, f)) => {
        set par(leading: 0.42em)
        block(below: 0.55em, stroke: (bottom: 0.8pt + c.deep), inset: (bottom: 2.5pt), width: 100%)[#xcond("0" + str(k + 1), size: 13pt, fill: c.deep)#h(4pt)#cond(floor-names.at(f.id), weight: 700, size: 8.2pt)]
        for (j, u) in f.units.enumerate() {
          let me = is-here(here, u.code)
          block(above: 0.48em, below: 0.48em, grid(columns: (5.4mm, 1fr),
            text(font: "Fira Mono", size: 6.6pt, weight: if me { 700 } else { 400 }, fill: if me { c.deep } else { soft-ink }, "0" + str(j + 1)),
            text(font: "Fira Sans", stretch: 75%, size: 8.3pt, weight: if me { 700 } else { 400 }, fill: if me { c.deep } else { ink })[#if u.hl [#box(fill: ink, radius: 0.8pt, inset: (x: 1.6pt, y: 0.7pt), baseline: 8%, text(weight: 700, size: 5.2pt, fill: white, "HL")) ]#u.title]))
        }
      })))
})

#v(1.5mm)
#grid(columns: (52mm, 1fr), column-gutter: 6mm, align: (left + bottom, right + bottom),
  {
    cond([THE ESTATE], weight: 700, size: 8.6pt, track: 0.14em)
    v(-2.5pt)
    text(size: 8.7pt)[Eight blocks, 25 floors and 112 flats: one flat for every idea in the course. A flat's number is its place in the syllabus, so \#04-02 in Blk B2 is B2.4.2.]
  },
  grid(columns: 8, column-gutter: 1.7mm, align: bottom, ..E.map(b => small-block(b, here: b.id == block-id))))
#v(small-gap)
#text(size: 6.4pt, fill: soft-ink, small)
]

// ---------- the guide to a flat: the rooms, the stairs, the tags, the doors and the estate words ----------
// code: false for a floor that prints no code: three tags, the worked example and the door code are then told without it
#let guide-page(block-id, floor-words: (), code: true) = [
#let c = blocks.at(block-id)
#estate-head(block-id, "HOW IT WORKS")
#bookmark(1, "How a flat works")
#let room(n, local, plain, what) = block(width: 100%, inset: (x: 5.5pt, top: 5pt, bottom: 3pt), {
  set par(leading: 0.42em, spacing: 0.34em)
  [#box(fill: ink, radius: 50%, width: 3.8mm, height: 3.8mm, baseline: 24%, align(center + horizon, text(weight: 700, size: 6.8pt, fill: white, str(n))))#h(3.5pt)#cond(upper(local), weight: 700, size: 8.1pt, fill: c.deep, track: 0.05em)]
  parbreak()
  text(weight: 600, size: 8.9pt, plain)
  parbreak()
  text(size: 8.1pt, fill: soft-ink, what)
})
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  plate([START], size: 26pt),
  {
    cond([THE ESTATE #h(4pt)·#h(4pt) READ THIS PAGE ONCE], weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
    v(-7pt)
    text(weight: 700, size: 23pt, tracking: -0.01em)[Every flat is built the same way]
    v(-10pt)
    text(size: 9.4pt, fill: soft-ink)[The course has 112 ideas and each one has a flat. Learn the rooms once and you can find your way in all of them.]
  })
#v(-1.5mm)
#line(length: 100%, stroke: 1.2pt + c.deep)
#v(-2mm)

#sec([Floor plan], [the twelve rooms of a flat], note: [Come in by the door and leave by the window.])
#box(width: 100%, inset: (x: 6mm), {
  block(width: 100%, stroke: 2pt + ink, radius: 1pt, clip: true, table(columns: (1fr,) * 4, rows: (14.4mm,) * 4, stroke: 0.6pt + ink, inset: 0pt, align: left + top,
    room(1, [After this flat], [you can ...], [Tick each line at the end.]),
    room(2, [Agak-agak], [guess first], [Two minutes, no marks.]),
    table.cell(colspan: 2, room(3, [Like this], [a worked example], if code [First in pictures, then in code, with the steps numbered.] else [First as a game, then as a computer does it, step by step.])),
    room(4, [Die die must know], [the facts to keep], [Three at most.]),
    table.cell(colspan: 2, fill: c.tint, room(5, [Same same but different], [the stairs: four landings of questions], [The biggest room. Most of your time goes here.])),
    room(6, [Jio a friend], [set your own question], [Swap books and mark.]),
    table.cell(colspan: 2, room(7, [Knock next door], [other points of view], [The same idea, as an engineer, a tester or a boss sees it.])),
    room(8, [Down the chute], [ideas to throw away], [Wrong, but they sound right.]),
    room(9, [Letterbox], [mail from other flats], [Where it turns up next.]),
    table.cell(colspan: 2, room(10, [Double confirm], [check yourself], [Mark your work on the site, then tick what you can do.])),
    room(11, [Lobang], [exam tips], [What earns the marks.]),
    room(12, [Relak one corner], [a game or a joke], [You have earned it.]),
  ))
  // the door: a gap in the wall, the leaf and its swing
  place(top + left, dx: -1.4pt, dy: 4mm, rect(width: 2.8pt, height: 6mm, fill: white))
  place(top + left, dx: -6mm, curve(stroke: 0.7pt + ink, curve.move((6mm, 4mm)), curve.line((0mm, 4mm)), curve.cubic((0mm, 7.31mm), (2.69mm, 10mm), (6mm, 10mm))))
  place(top + left, dx: -6mm, dy: 11.4mm, cond([IN], weight: 700, size: 6.4pt, fill: soft-ink, track: 0.1em))
  // the window: lit when the flat is done
  place(bottom + right, dx: 1.5mm, dy: -2.4mm, rect(width: 3mm, height: 9.6mm, fill: lit, stroke: 0.9pt + ink))
  place(bottom + right, dx: 6mm, dy: -13.4mm, cond([OUT], weight: 700, size: 6.4pt, fill: soft-ink, track: 0.1em))
})

#sec([The stairs], [room 5, where the practice is], note: [Take the landings in order. Stuck? Go down one and try again.])
#grid(columns: (1fr,) * 4, column-gutter: 5mm,
  ..(
    ([Spot the difference], [Two cases, one difference. You see what matters.]),
    ([Change one thing], [One dial moves and the rest stay. You see what each part does.]),
    ([Somewhere else], [The same idea in a new place. You see how far it reaches.]),
    ([All together now], [Several things change at once, as they do in an exam.]),
  ).enumerate().map(((i, (a, b))) => block(width: 100%, {
    set par(leading: 0.5em, spacing: 0.55em)
    [#stairs(i + 1)#h(6pt)#cond([LANDING #(i + 1)], weight: 700, size: 7.8pt, fill: c.deep, track: 0.08em)]
    parbreak()
    text(weight: 700, size: 10.2pt, a)
    parbreak()
    text(size: 8.7pt, b)
  })))

#grid(columns: (1.28fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([What a question asks], [the tag above it])
    grid(columns: (31mm, 1fr), row-gutter: 1.9mm, column-gutter: 2mm, align: (left + horizon, left + horizon),
      ..(
        ("Trace", if code [follow the code by hand, row by row] else [follow it by hand, row by row]),
        ("Predict", [say what will happen, then check]),
        ("Compare", [put two things side by side]),
        ("Sabo", [break it on purpose, then say why it broke]),
        ("Zhng it", if code [change working code so that it does more] else [change what works so that it does more]),
        ("Translate", if code [move between Python, Java and pictures] else [move between words, pictures and tables]),
        ("Gostan", [work backwards from the answer]),
        ("Why like that?", [give the reason]),
        ("Can or not?", [decide, and defend your decision]),
        ("Like that also can?", [find another way that works]),
        ("Exam style", [the whole job, against the clock]),
      ).map(((a, b)) => (form(a), text(size: 8.8pt, b))).flatten())
    v(0.4mm)
    line(length: 100%, stroke: 0.5pt + rule-grey)
    v(-1.2mm)
    grid(columns: (31mm, 1fr), row-gutter: 1.7mm, column-gutter: 2mm, align: (left + horizon, left + horizon),
      box(fill: ink, radius: 1.6pt, inset: (x: 3.6pt, y: 1.5pt), cond([KIASU ROUND], weight: 700, size: 6.9pt, fill: white, track: 0.07em)), text(size: 8.8pt)[harder than the exam asks for],
      dial("the size"), text(size: 8.8pt)[the one thing that is new in this question],
      box(cicak(h: 6.4mm, turn: 62deg, fill: c.deep)), text(size: 8.8pt)[the gecko eats bugs: a bug is near])
  },
  {
    sec([Knock next door], [the ten neighbours])
    grid(columns: (auto, auto, 1fr), row-gutter: 1.75mm, column-gutter: 2.6mm, align: (left + horizon, left + horizon, left + horizon),
      ..(
        ("01", [The engineer], [What does the machine do?]),
        ("02", [The builder], [How would I make it?]),
        ("03", [The tester], [How do I break it?]),
        ("04", [The user], [Does it work for me?]),
        ("05", [The boss], [What does it cost?]),
        ("06", [The neighbour], [Is it fair to everyone?]),
        ("07", [The grandfather], [How was it done last time?]),
        ("08", [The new kid], [What is it like that I know?]),
        ("09", [The thinker], [How do we know it is true?]),
        ("10", [The examiner], [What earns the marks?]),
      ).map(((n, who, asks)) => (miniplate[\##n], text(weight: 600, size: 8.8pt, who), text(size: 8.6pt, fill: c.deep, asks))).flatten())
    v(0.6mm)
    text(size: 8.5pt, fill: soft-ink)[A flat opens two to five of these doors, by its size. Over a block you meet all ten.]
    v(1.4mm)
    block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 7pt, y: 6pt), {
      set par(leading: 0.5em)
      text(size: 8.7pt)[*On the site.* Each flat has a door code, such as #text(font: "Fira Mono", weight: 700, size: 8.2pt, if code [B2-0402] else [#block-id\-0104]). Key it in at #link("https://computing.sg/ibcs/books/")[computing.sg/ibcs/books] for the answers, fresh questions of each kind and the labs.]
    })
  })

#sec([Estate words], [said in Singapore, explained here])
#block(width: 100%, fill: pale, radius: 3pt, inset: (x: 9pt, y: 7pt), {
  set text(size: 8.5pt)
  set par(leading: 0.45em)
  let w(term, meaning) = [*#term* #h(3pt) #meaning]
  // the words of the estate, and after them the words that this floor uses: in the order of the alphabet, down each column
  let words = (
    ("agak-agak", [a rough guess (Malay)]), ("cai png", [rice with dishes you pick]), ("catch no ball", [did not understand]),
    ("chop", [a rubber stamp]), ("die die", [no matter what]), ("double confirm", [check it twice]),
    ("gostan", [to reverse (from "go astern")]), ("jio", [to invite (Hokkien)]), ("kiasu", [afraid to lose out (Hokkien)]),
    ("last time", [in the past]), ("lobang", [a good tip (Malay for "hole")]), ("relak one corner", [take it easy for a while]),
    ("sabo", [to set someone up (from "sabotage")]), ("same same but different", [alike, with a twist]), ("zhng", [to upgrade (Hokkien)]),
    ..floor-words,
  ).sorted(key: x => x.at(0))
  let rows = calc.ceil(words.len() / 3)
  // with the words of a floor there are more rows, so the rows sit a little closer: the page holds eight, which is 24 words
  let more = floor-words.len() > 0
  grid(columns: if more { (0.93fr, 1fr, 1.19fr) } else { (0.92fr, 1fr, 1.2fr) }, column-gutter: if more { 5mm } else { 6mm },
    row-gutter: if rows > 7 { 1.5mm } else if more { 1.75mm } else { 1.9mm },
    ..range(rows).map(r => range(3).map(k => { let i = k * rows + r; if i < words.len() { w(..words.at(i)) } else { [] } })).flatten())
})
]

// ---------- the page about the making: type, colours, checks, facts, licence and the whole estate ----------
#let about-page(block-id, head-word: "ABOUT THESE PAGES", kicker: [HOW THESE PAGES WERE MADE], intro: none, checks: none, facts: none, made: none) = [
#let E = estate
#let c = blocks.at(block-id)
#estate-head(block-id, head-word)
#bookmark(1, "About these pages")
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  plate([ABOUT], size: 26pt),
  {
    cond([THE ESTATE #h(4pt)·#h(4pt) #kicker], weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
    v(-7pt)
    text(weight: 700, size: 23pt, tracking: -0.01em)[Type, colour and checks]
    v(-10pt)
    text(size: 9.4pt, fill: soft-ink, intro)
  })
#v(-1.5mm)
#line(length: 100%, stroke: 1.2pt + c.deep)
#v(-2mm)

#sec([The type], [one family, five jobs])
#table(columns: (1fr, 71mm), align: (left + horizon, left + horizon), inset: (x: 0pt, y: 4.6pt),
  stroke: (x, y) => (bottom: 0.5pt + rule-grey),
  text(size: 13.4pt)[Read the middle door, then throw half away.], text(size: 8.8pt)[*Fira Sans* #h(3pt) the reading text, at 10.2 point],
  cond([LANDING 2 #h(5pt)·#h(5pt) CHANGES: THE SIZE OF THE LIST], weight: 700, size: 11pt, track: 0.07em), text(size: 8.8pt)[*Fira Sans Condensed* #h(3pt) labels, tags and tables],
  [#xcond([\#04-02], size: 30pt)#h(9pt)#xcond(block-id, size: 30pt, fill: c.deep)#h(9pt)#xcond([0123456789], size: 30pt, weight: 600)], text(size: 8.8pt)[*Fira Sans Extra Condensed* #h(3pt) door plates and block numbers],
  text(font: "Fira Mono", size: 11.5pt)[mid = (low + high) \/\/ 2 #h(8pt) != #h(4pt) <= #h(4pt) >= #h(4pt) ->], text(size: 8.8pt)[*Fira Mono* #h(3pt) code. No joined-up symbols, so `!=` prints the way you type it],
  hand(size: 15pt)[too small: go right #h(8pt) 12 #h(8pt) found!], text(size: 8.8pt)[*Shantell Sans* #h(3pt) worked answers, in pen blue])
#v(-1mm)
#text(size: 8.6pt, fill: soft-ink)[All of them are open fonts under the SIL Open Font License.]

#sec([The colours], [one for each block])
#grid(columns: (1fr,) * 8, column-gutter: 3mm,
  ..E.map(b => {
    let k = blocks.at(b.id)
    block(width: 100%, {
      block(width: 100%, height: 11mm, fill: k.deep, radius: (top: 2.5pt), below: 0pt, align(center + horizon, xcond(b.id, size: 17pt, fill: white)))
      block(width: 100%, height: 6mm, fill: k.main, above: 0pt, below: 0pt)
      block(width: 100%, height: 6mm, fill: k.tint, above: 0pt, below: 0pt, radius: (bottom: 2.5pt), stroke: (bottom: 0.4pt + rule-grey, x: 0.4pt + rule-grey))
      v(1.3mm)
      set par(leading: 0.4em)
      text(font: "Fira Sans", stretch: 75%, weight: 600, size: 7.8pt, b.title)
    })
  }))
#v(0.5mm)
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + horizon, left + horizon),
  grid(columns: 4, column-gutter: 2.2mm, row-gutter: 1mm, align: center,
    rect(width: 11mm, height: 6mm, fill: ink, radius: 1.5pt), rect(width: 11mm, height: 6mm, fill: concrete, radius: 1.5pt), rect(width: 11mm, height: 6mm, fill: lit, radius: 1.5pt), rect(width: 11mm, height: 6mm, fill: pen, radius: 1.5pt),
    ..([ink], [concrete], [lit window], [pen]).map(x => text(size: 7pt, fill: soft-ink, x))),
  text(size: 9.2pt)[The eight colours follow the eight lands of the site. Colour never carries a meaning alone: a label, a shape or a number always says the same thing, so the pages survive a black and white photocopier.])

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([The checks], [why the numbers can be trusted])
    text(size: 9.4pt, checks)
    sec([The words], [Singapore English, on purpose])
    text(size: 9.4pt)[The estate words name the rooms and the kinds of question. Each one has a plain label beside it, and the questions themselves are in standard English.]
  },
  {
    sec([The facts], [where they come from])
    text(size: 9.4pt, facts)
    sec([The small print], [licence])
    text(size: 9.4pt)[Text and pictures: CC BY-NC-SA 4.0, computing.sg. Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB).]
  })
#sec([The estate], [8 blocks, 25 floors, 112 flats], note: [One window for each flat. A filled window is an HL-only flat: 44 of the 112.])
#block(width: 100%, grid(columns: 8, column-gutter: 1fr, align: bottom, ..E.map(b => big-block(b))))
#v(1fr)
#grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + horizon, left + horizon),
  cicak(h: 9mm, turn: 90deg, fill: c.deep),
  text(size: 7.6pt, fill: soft-ink, made))
]

// ---------- the cover of a floor's booklet: the corridor with one door for each flat, and the directory ----------
// props: one small drawing for each flat, to stand beside its door. short: a short name for each flat.
// The page numbers of the directory are read from the records that the flats, the party and the key plans leave.
// languages: the languages that the floor prints, or none for a floor without code.
#let floor-cover(code, tagline: none, props: (), gecko: none, notice-title: [Lift notice], notice-body: none, facts: (), small: none, languages: [PYTHON AND JAVA]) = context {
  let (block-id, floor-no) = code.split(".")
  let floor = int(floor-no)
  let c = blocks.at(block-id)
  let flats = flat-list.filter(x => x.block == block-id and x.floor == floor)
  // A floor is for HL only when its flats and its party are. The one flat of floor 04 in Blk A1 is for HL only, and its
  // party, the mixed review of the whole block, has questions for SL too
  let plan = json("/blueprint/parties/" + lower(block-id) + "-" + two-digit(floor) + ".json")
  let hl-floor = flats.all(f => f.hl) and plan.questions.all(q => q.sl == 0)
  let records = query(<plan>)
  let page-of(kind, code) = {
    let r = records.find(x => x.value.t == kind and x.value.code == code)
    if r == none { "?" } else { str(r.value.page) }
  }
  // on a screen, a row of the directory is a link to its page
  let to(kind, code, body) = {
    let r = records.find(x => x.value.t == kind and x.value.code == code)
    if r == none { body } else { link(r.location(), body) }
  }
  let W = 178mm
  let band = 97mm           // the band of the block's colour, from the top edge of the paper
  let wall-h = 61mm          // the corridor wall below it
  head((block: block-id, bare: true, tab: false, cover: true))
  blk.update(block-id)
  // the band and the wall run to the edges of the paper
  place(top + left, dx: -16mm, dy: -21mm, rect(width: 210mm, height: band, fill: c.deep))
  place(top + left, dx: -16mm, dy: -21mm + band, rect(width: 210mm, height: wall-h, fill: wall))
  place(top + left, dx: -16mm, dy: -21mm + band + wall-h, line(length: 210mm, stroke: 1.3pt + ink))
  // ----- the title -----
  box(width: W, height: band - 21mm, {
    // the number of the block, painted large on the wall as on a real block
    place(top + right, dx: 4mm, dy: -9mm, text(font: "Fira Sans", stretch: 50%, weight: 900, size: 150pt, fill: c.main.transparentize(52%), block-id))
    place(top + left, cond([A WORKBOOK FOR COMPUTER SCIENCE#if languages != none [#sep#languages]#sep;#if hl-floor [HL ONLY] else [SL AND HL]], weight: 600, size: 8.6pt, fill: white, track: 0.14em))
    place(top + left, dy: 8mm, { set par(leading: 0.3em); text(weight: 800, size: 47pt, fill: white, tracking: -0.015em)[Same Same \ But Different] })
    place(top + left, dy: 45.5mm, text(size: 13pt, weight: 500, fill: white, tagline))
    place(bottom + left, dy: -7mm, grid(columns: (auto, auto, auto), column-gutter: 3mm, align: left + horizon,
      plate([BLK #block-id], size: 19pt), plate([FLOOR #two-digit(floor)], size: 19pt),
      pad(left: 2mm, text(weight: 700, size: 25pt, fill: white, tracking: -0.01em, floor-names.at(code)))))
  })
  // ----- the corridor: a door for each flat, with something of that flat beside it -----
  // more than six doors leave no room between them: they are narrower and stand open, and the thing of each flat is in its doorway
  let many = flats.len() > 6
  let dw = if many { 16.6mm } else { 19mm }
  let dh = 40mm
  let pitch = (W - 4mm) / flats.len()
  box(width: W, height: wall-h, {
    // a string of flags along the ceiling: the block party is at the end of this corridor
    let n = 38
    let fw = 210mm / n
    place(top + left, dx: -16mm, dy: 3.2mm, line(length: 210mm, stroke: 0.9pt + ink))
    for i in range(n) {
      place(top + left, dx: -16mm + i * fw + 0.5mm, dy: 3.2mm, polygon(fill: (c.main, white, c.tint, white).at(calc.rem(i, 4)), stroke: 0.55pt + ink,
        (0mm, 0mm), (fw - 1mm, 0mm), ((fw - 1mm) / 2, 4.2mm)))
    }
    for (k, f) in flats.enumerate() {
      let x = 2mm + k * pitch + if many { (pitch - dw) / 2 } else { 0mm }
      place(bottom + left, dx: x, rect(width: dw, height: dh, fill: c.tint, stroke: 1.2pt + ink, radius: (top: 2pt)))
      if many {
        place(bottom + left, dx: x + 1.2mm, rect(width: dw - 2.4mm, height: dh - 9.8mm, fill: lit.lighten(64%), stroke: 0.9pt + ink))
        place(bottom + left, dx: x, dy: -dh + 8.5mm, box(width: dw, align(center, miniplate(door-no(f)))))
        if f.hl { place(bottom + left, dx: x + dw - 5mm, dy: -dh + 3.5mm, hl-tag) }
        if k < props.len() { place(bottom + left, dx: x + 1.2mm, dy: -0.5mm, box(width: dw - 2.4mm, height: dh - 10.4mm, align(center + bottom, props.at(k)))) }
      } else {
        place(bottom + left, dx: x + 1.7mm, dy: -1.7mm, rect(width: dw - 3.4mm, height: dh - 3.4mm, stroke: 0.55pt + c.deep, radius: 1pt))
        place(bottom + left, dx: x, dy: -dh + 10.2mm, box(width: dw, align(center, miniplate(door-no(f)))))
        place(bottom + left, dx: x + dw - 4.1mm, dy: -dh * 0.44, circle(radius: 1mm, fill: ink))
        if f.hl { place(bottom + left, dx: x + dw - 5.2mm, dy: -dh + 1.6mm, hl-tag) }
        if k < props.len() { place(bottom + left, dx: x + dw + 1.2mm, box(width: pitch - dw - 2mm, height: dh, align(center + bottom, props.at(k)))) }
      }
      // the doormat
      place(bottom + left, dx: x + 1.5mm, dy: 2.6mm, rect(width: dw - 3mm, height: 1.6mm, radius: 0.6mm, fill: wall-dark, stroke: 0.5pt + concrete))
    }
    if gecko != none { place(top + left, dx: gecko.at(0), dy: gecko.at(1), cicak(h: 9.4mm, turn: gecko.at(2), fill: c.deep)) }
  })
  // ----- the directory -----
  v(if many { 6.5mm } else { 9mm })
  let row(kind, code, tile, title, level, size) = (
    align(left + horizon, to(kind, code, tile)), align(left + horizon, to(kind, code, title)), align(left + horizon, text(size: 8.6pt, fill: soft-ink, level)),
    align(right + horizon, text(size: 8.6pt, fill: soft-ink, size)), align(right + horizon, to(kind, code, lift(page-of(kind, code)))))
  block(width: 100%, stroke: 1.1pt + ink, radius: 3pt, clip: true, {
    block(width: 100%, fill: ink, inset: (x: 9pt, y: 4.6pt), below: 0pt,
      grid(columns: (1fr, auto), cond([DIRECTORY#sep;FLOOR #two-digit(floor)], weight: 700, size: 9pt, fill: white, track: 0.14em), cond([TAKE THE LIFT TO THE PAGE], weight: 500, size: 7.2pt, fill: white, track: 0.1em)))
    block(width: 100%, inset: (x: 9pt, y: 3pt), above: 0pt,
      table(columns: (17mm, 1fr, 25mm, 17mm, 15mm), inset: (x: 0pt, y: if many { 2.1pt } else { 3.3pt }), stroke: (x, y) => (bottom: if y < flats.len() + 1 { 0.5pt + rule-grey }),
        ..flats.map(f => row("flat", f.code, miniplate(door-no(f)), text(weight: 600, size: 10.6pt, f.title), if f.hl [#hl-tag #h(1pt) HL only] else [SL and HL], [#f.pages pages])).flatten(),
        ..row("party", code, miniplate[PARTY], [#text(weight: 600, size: 10.6pt)[The block party] #h(3pt) #text(size: 9pt, fill: soft-ink)[#if flats.len() == 1 and flat-list.all(x => x.block != block-id or x.floor <= floor) [the whole block, mixed] else [the whole floor, mixed]]], if hl-floor [#hl-tag #h(1pt) HL only] else [SL and HL], [2 pages]),
        ..row("key", flats.first().code, miniplate[KEY], [#text(weight: 600, size: 10.6pt)[Key plans] #h(3pt) #text(size: 9pt, fill: soft-ink)[for the teacher: how each question is built]], [], [#(flats.len() + 1) pages])))
  })
  // ----- a notice, three facts and the small print -----
  v(1fr)
  grid(columns: (84mm, 1fr), column-gutter: 10mm, align: (left + bottom, left + bottom),
    notice(notice-title, turn: -0.9deg)[
      #notice-body
      #v(-3pt)
      #align(right, text(size: 7.6pt, fill: soft-ink)[The management])
    ],
    grid(columns: (auto, 1fr), column-gutter: 3mm, row-gutter: 2.4mm, align: (left + top, left + top),
      ..facts.map(((a, b)) => (text(weight: 700, size: 10.2pt, a), { set par(leading: 0.5em); text(size: 9.2pt, fill: soft-ink, b) })).flatten()))
  v(3mm)
  text(size: 6.6pt, fill: soft-ink, small)
}
