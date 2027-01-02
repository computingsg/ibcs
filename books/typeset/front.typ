// Pages that every booklet has: the cover, the page of its block, the guide to a flat and the page about the making.
// The sample and the booklets call them with their own words. Nothing here belongs to one flat.
// Compile with --root set to the books folder.
#import "flat.typ": *
#import "theme.typ" as th

#let estate-head(block-id, what) = head((block: block-id, tile: "THE ESTATE", left: (what,), code: "", title: "", tab: false))
// the small print that every booklet carries
#let small-print = [Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. People and data are invented.]
// the units, or the problem sets, of a booklet in order, each on a new page, and after them their key plans
#let parts(..list) = { for f in list.pos() { pagebreak(); f.pages }; for f in list.pos() { pagebreak(); f.key } }
// "here" is one code or a list of codes: the units, or the problem sets, that the pages hold
#let is-here(here, code) = if type(here) == array { here.contains(code) } else { here == code }
// the whole estate in one row: six blocks of one width and the playground, in the order of the syllabus.
// here: the topic whose home is in hand. big: for the page about the making, where a filled window is a unit for HL only
#let estate-row(here: none, big: false) = {
  let on(t) = here != none and home-place(here) == home-place(t)
  let units(t) = flat-list.filter(f => if at-play(t) { f.block == t } else { block-of(t).topics.contains(f.block) })
  grid(columns: homes.len(), column-gutter: if big { 1fr } else { 2mm }, row-gutter: if big { 2mm } else { 1.5mm }, align: center + bottom,
    ..homes.map(t => if at-play(t) { playground-scene(w: if big { 32mm } else { 20mm }, numbers: false) } else {
      small-block(block-of(t).no, here: on(t), p: if big { 1.62mm } else { 1.08mm }, rh: if big { 3.7mm } else { 2.5mm }, fill: if big { "hl" } else { "here" }) }),
    ..homes.map(t => {
      let c = blocks.at(t)
      if big {
        let (n, hl) = (units(t).len(), units(t).filter(f => f.hl).len())
        set par(leading: 0.55em)
        xcond(if at-play(t) { "Playground" } else { str(block-of(t).no) }, size: 12.5pt, fill: c.deep)
        linebreak()
        text(font: "Fira Sans", stretch: 75%, size: 7.4pt, fill: soft-ink)[#n #if at-play(t) [units] else [flats]#if hl > 0 [, #hl HL]]
      } else { text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, fill: if on(t) { c.deep } else { ink }, if at-play(t) { "Playground" } else { "Blk " + str(block-of(t).no) }) }
    }))
}
#assert(flat-list.len() == 112 and flat-list.filter(f => f.hl).len() == 44 and places.blocks.len() == 6, message: "the pages say: six blocks and a playground, 112 units, 44 of them for HL only")

// ---------- the page of a block: its question, its drawing, the house rules, the directory and the estate ----------
// no: the number of the block. title-size: a smaller size for a name that is too long for one line at 31pt
// level-columns: the widths of the directory's columns, one for each level, for a block whose levels differ much in size
// two-columns: a level whose flats stand in two columns of the directory, for a level with ten, and the widths of the two
// gecko: (level, bay, turn), the window that the gecko sits on. small-gap: the room above the small print
// lift: the third notice. lift-title and lift-by: its heading and who signs it, when it does not come from the management.
// lift-wide: a longer notice, which goes across the page under the drawing and not into the column beside it
#let block-opener(no, kicker: none, question: none, what-for: none, lift: none, lift-title: [Lift notice], lift-by: [The management], lift-wide: false, here: none, done: (), gecko: none, small: none, title-size: 31pt, level-columns: none, two-columns: none, small-gap: 0.6mm) = [
#let B = block-no(no)
#let topic = B.topics.first()
#let c = blocks.at(topic)
#head((block: topic, bare: true, tab: true))
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  box(fill: c.deep, radius: 4pt, width: 25mm, inset: (x: 4pt, top: 7pt, bottom: 7pt), align(center, {
    cond([BLK], weight: 600, size: 9.4pt, fill: white, track: 0.2em)
    v(-12pt)
    xcond(str(no), size: 54pt, weight: 900, fill: white)
  })),
  {
    v(1mm)
    cond(kicker, weight: 600, size: 8pt, fill: c.deep, track: 0.09em)
    v(-5.5pt)
    text(weight: 700, size: title-size, tracking: -0.01em, B.title)
    v(-12.5pt * (title-size / 31pt))
    block(width: 124mm, text(size: 12pt, weight: 500, question))
  })

#let third = notice(lift-title, turn: if lift-wide { -0.2deg } else { -0.5deg })[
  #lift
  #v(-3pt)
  #align(right, text(size: 7.6pt, fill: soft-ink, lift-by))
]

#v(2.5mm)
#grid(columns: (114mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    block-front(no, here: here, done: done, gecko: gecko)
    v(0.8mm)
    set text(size: 8.2pt)
    let item(sign, body) = grid(columns: (6mm, auto), column-gutter: 1.6mm, align: (left + horizon, left + horizon), sign, body)
    let sample(..how) = move(dy: 0.3mm, bay(5mm, 3.5mm, number: "", ..how))
    grid(columns: 3, column-gutter: 6mm, row-gutter: 1.1mm, align: left + horizon,
      item(sample(), [not yet]), item(sample(done: true), [done: colour it in]), item(sample(here: c.main), [these pages]),
      item(sample(hl: true), [HL only]), grid.cell(colspan: 2, item(move(dy: 0.3mm, bay(5mm, 3.5mm)), [a neighbour who is not in this book])))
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
    if not lift-wide { v(3.6mm); third }
  })
#if lift-wide { v(3mm); third }

#v(2mm)
#block(width: 100%, stroke: 1pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 8pt, y: 4pt), below: 0pt,
    grid(columns: (1fr, auto), cond([DIRECTORY], weight: 700, size: 8.6pt, fill: white, track: 0.14em), cond([LEVEL · FLAT · WHAT YOU LEARN THERE], weight: 500, size: 7pt, fill: white, track: 0.1em)))
  block(width: 100%, inset: (x: 7pt, top: 6pt, bottom: 5pt), above: 0pt, below: 0pt,
    grid(columns: if level-columns == none { (1fr,) * B.levels.len() } else { level-columns }, column-gutter: 5mm,
      ..B.levels.enumerate(start: 1).map(((level, section)) => {
        set par(leading: 0.42em)
        block(below: 0.55em, stroke: (bottom: 0.8pt + c.deep), inset: (bottom: 2.5pt), width: 100%)[#cond([LEVEL #level], weight: 800, size: 8pt, fill: c.deep, track: 0.04em)#h(4pt)#cond(level-name(section), weight: 700, size: 8.2pt, track: 0em)]
        let lines = doors-on(no, level).map(d => d.units.map(u => {
          let me = is-here(here, u.code)
          block(above: 0.48em, below: 0.48em, grid(columns: (5.4mm, 1fr),
            text(font: "Fira Mono", size: 6.6pt, weight: if me { 700 } else { 400 }, fill: if me { c.deep } else { soft-ink }, two-digit(d.flat)),
            text(font: "Fira Sans", stretch: 75%, size: 8.3pt, weight: if me { 700 } else { 400 }, fill: if me { c.deep } else { ink })[#if u.hl [#box(fill: ink, radius: 0.8pt, inset: (x: 1.6pt, y: 0.7pt), baseline: 8%, text(weight: 700, size: 5.2pt, fill: white, "HL")) ]#u.title]))
        })).flatten()
        if two-columns != none and level == two-columns.at(0) {
          let half = calc.ceil(lines.len() / 2)
          grid(columns: two-columns.at(1), column-gutter: 2.8mm, lines.slice(0, half).join(), lines.slice(half).join())
        } else { lines.join() }
      })))
  // the top level: one problem set for each level below it
  block(width: 100%, above: 0pt, fill: c.tint, stroke: (top: 0.8pt + c.deep), inset: (x: 7pt, y: 4.4pt), {
    cond([LEVEL #(B.levels.len() + 1)], weight: 800, size: 8pt, fill: c.deep, track: 0.04em)
    h(4pt)
    cond([Problems], weight: 700, size: 8.2pt, track: 0em)
    h(9pt)
    sets-of(no).map(k => {
      let me = is-here(here, k)
      box[#text(font: "Fira Mono", size: 6.6pt, weight: if me { 700 } else { 400 }, fill: if me { c.deep } else { soft-ink }, two-digit(place-of(k).flat))#h(3pt)#text(font: "Fira Sans", stretch: 75%, size: 8.3pt, weight: if me { 700 } else { 400 }, fill: if me { c.deep } else { ink }, if whole-set(k) [the whole block] else [Level #level-of-section(k)])]
    }).join(h(11pt))
  })
})

#v(1.5mm)
#grid(columns: (54mm, 1fr), column-gutter: 5mm, align: (left + bottom, right + bottom),
  {
    cond([THE ESTATE], weight: 700, size: 8.6pt, track: 0.14em)
    v(-2.5pt)
    text(size: 8.7pt)[Six blocks and a playground hold the 112 units of the course. A level is a section of the syllabus, and a flat is one of its points: #box[#address-of("B2.4.2")] is B2.4.2.]
  },
  estate-row(here: topic))
#v(small-gap)
#text(size: 6.4pt, fill: soft-ink, small)
]

// ---------- the guide to a flat: the rooms, the stairs, the tags, the doors and the estate words ----------
// block-id: the topic ("A1"), for its colour and its example. In the playground the page speaks of units.
// floor-words: the words that this booklet uses and the estate's list does not have
// code: false for a booklet that prints no code: three tags and the worked example are then told without it
// keep: what the room "Die die must know" says about the number of its facts, for a booklet with a flat that has more than three
// like and moves: what the worked example does and what "Translate" moves between, for a block where the words for code or for no code do not fit
#let guide-page(block-id, floor-words: (), code: true, keep: [Three at most.], like: none, moves: none) = [
#let c = blocks.at(block-id)
#let play = at-play(block-id)
#let unit-word = if play { "unit" } else { "flat" }
#let example = flat-list.find(f => f.block == block-id and f.flat == 4).code
#estate-head(block-id, "HOW IT WORKS")
#bookmark(1, "How a " + unit-word + " works")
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
    text(weight: 700, size: 23pt, tracking: -0.01em)[Every #unit-word is built the same way]
    v(-10pt)
    text(size: 9.4pt, fill: soft-ink)[The course has 112 ideas, and each one has a flat or a place in the playground. Learn the rooms once and you can find your way in all of them.]
  })
#v(-1.5mm)
#line(length: 100%, stroke: 1.2pt + c.deep)
#v(-2mm)

#sec([Floor plan], [the twelve rooms of a #unit-word], note: if play [Come in by the gate and leave under the lamp.] else [Come in by the door and leave by the window.])
#box(width: 100%, inset: (x: 6mm), {
  block(width: 100%, stroke: 2pt + ink, radius: 1pt, clip: true, table(columns: (1fr,) * 4, rows: (14.4mm,) * 4, stroke: 0.6pt + ink, inset: 0pt, align: left + top,
    room(1, [After this #unit-word], [you can ...], [Tick each line at the end.]),
    room(2, [Agak-agak], [guess first], [Two minutes, no marks.]),
    table.cell(colspan: 2, room(3, [Like this], [a worked example], if like != none { like } else if code [First in pictures, then in code, with the steps numbered.] else if play [First as a story, then made exact, step by step.] else [First as a game, then as a computer does it, step by step.])),
    room(4, [Die die must know], [the facts to keep], keep),
    table.cell(colspan: 2, fill: c.tint, room(5, [Same same but different], [the stairs: four landings of questions], [The biggest room. Most of your time goes here.])),
    room(6, [Jio a friend], [set your own question], [Swap books and mark.]),
    table.cell(colspan: 2, room(7, [Knock next door], [other points of view], [The same idea, as an engineer, a tester or a boss sees it.])),
    room(8, [Down the chute], [ideas to throw away], [Wrong, but they sound right.]),
    room(9, [Letterbox], [mail from other #(unit-word)s], [Where it turns up next.]),
    table.cell(colspan: 2, room(10, [Double confirm], [check yourself], [Mark your work on the site, then tick what you can do.])),
    room(11, [Lobang], [exam tips], [What earns the marks.]),
    room(12, [Relak one corner], [a game or a joke], [You have earned it.]),
  ))
  // the door: a gap in the wall, the leaf and its swing
  place(top + left, dx: -1.4pt, dy: 4mm, rect(width: 2.8pt, height: 6mm, fill: white))
  place(top + left, dx: -6mm, curve(stroke: 0.7pt + ink, curve.move((6mm, 4mm)), curve.line((0mm, 4mm)), curve.cubic((0mm, 7.31mm), (2.69mm, 10mm), (6mm, 10mm))))
  place(top + left, dx: -6mm, dy: 11.4mm, cond([IN], weight: 700, size: 6.4pt, fill: soft-ink, track: 0.1em))
  // the window, or the lamp of the playground: lit when the unit is done
  if play { place(bottom + right, dx: 2.6mm, dy: -4.6mm, circle(radius: 2.6mm, fill: lit, stroke: 0.9pt + ink)) } else { place(bottom + right, dx: 1.5mm, dy: -2.4mm, rect(width: 3mm, height: 9.6mm, fill: lit, stroke: 0.9pt + ink)) }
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
        ("Translate", if moves != none { moves } else if code [move between Python, Java and pictures] else [move between words, pictures and tables]),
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
    text(size: 8.5pt, fill: soft-ink)[A #unit-word opens two to five of these doors, by its size. #if play [In the playground] else [Over a block] you meet all ten.]
    v(1.4mm)
    block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 7pt, y: 6pt), {
      set par(leading: 0.5em)
      text(size: 8.7pt)[*On the site.* Each #unit-word has a code, its number in the syllabus: #if play [#address-of(example) is] else [#box[#address-of(example)] is] #text(font: "Fira Mono", weight: 700, size: 8.2pt, example). Key it in at #link("https://computing.sg/ibcs/books/")[computing.sg/ibcs/books] for the answers, fresh questions of each kind and the labs.]
    })
  })

#sec([Estate words], [said in Singapore, explained here])
#block(width: 100%, fill: pale, radius: 3pt, inset: (x: 9pt, y: 7pt), {
  set text(size: 8.5pt)
  set par(leading: 0.45em)
  let w(term, meaning) = [*#term* #h(3pt) #meaning]
  // the words of the estate, and after them the words that this booklet uses: in the order of the alphabet, down each column
  let words = (
    ("agak-agak", [a rough guess (Malay)]), ("chop", [a rubber stamp]), ("die die", [no matter what]), ("double confirm", [check it twice]),
    ("gostan", [to reverse (from "go astern")]), ("jio", [to invite (Hokkien)]), ("kiasu", [afraid to lose out (Hokkien)]),
    ("last time", [in the past]), ("lobang", [a good tip (Malay for "hole")]), ("relak one corner", [take it easy for a while]),
    ("sabo", [to set someone up (from "sabotage")]), ("same same but different", [alike, with a twist]), ("zhng", [to upgrade (Hokkien)]),
    ..floor-words,
  ).sorted(key: x => lower(x.at(0)))
  // the words of a booklet make more rows, so the rows sit a little closer: the page holds eight, which is 24 words
  let more = floor-words.len() > 0
  layout(size => {
    let lines = words.map(x => w(..x))
    let long = lines.map(x => measure(x).width)
    let longest(from, to) = if from < to { calc.max(..long.slice(from, to)) } else { 0pt }
    // three columns as even as their longest lines allow: the first cut that leaves room between them, and else a row more
    let n = lines.len()
    let least = calc.ceil(n / 3)
    let cut = none
    for rows in range(least, calc.max(least, 8) + 1) {
      for a in range(rows, calc.max(rows - 3, 0), step: -1) {
        for b in range(rows, calc.max(rows - 3, 0), step: -1) {
          if cut == none and n - a - b >= 1 and n - a - b <= rows and size.width - longest(0, a) - longest(a, a + b) - longest(a + b, n) >= 4mm { cut = (a, b, rows) }
        }
      }
    }
    let (a, b, rows) = if cut == none { (least, least, least) } else { cut }
    let ends = ((0, a), (a, calc.min(a + b, n)), (calc.min(a + b, n), n))
    let cells = range(rows).map(r => ends.map(e => if e.at(0) + r < e.at(1) { lines.at(e.at(0) + r) } else { [] }))
    // each column is as wide as its longest line, and what is left of the width is shared out between them
    let widths = ends.map(e => longest(..e))
    let left = (size.width - widths.sum()) / 2
    grid(columns: if left >= 2mm { widths.map(x => x + 0.1pt) } else { widths.map(x => x / 1mm * 1fr) }, column-gutter: if left >= 2mm { calc.min(left - 0.2pt, 9mm) } else { 3mm },
      row-gutter: if rows > 7 { 1.5mm } else if more { 1.75mm } else { 1.9mm },
      ..cells.flatten())
  })
})
]

// ---------- the page about the making: type, colours, checks, facts, licence and the whole estate ----------
// words: for a booklet without a guide page, the Singapore words of its pages, each (word, meaning)
#let about-page(block-id, head-word: "ABOUT THESE PAGES", kicker: [HOW THESE PAGES WERE MADE], intro: none, checks: none, facts: none, made: none, words: ()) = [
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
  [#xcond(number-of("B2.4.2"), size: 30pt)#h(9pt)#xcond(if at-play(block-id) [PLAY] else [BLK #block-of(block-id).no], size: 30pt, fill: c.deep)#h(9pt)#xcond([0123456789], size: 30pt, weight: 600)], text(size: 8.8pt)[*Fira Sans Extra Condensed* #h(3pt) door plates and block numbers],
  text(font: "Fira Mono", size: 11.5pt)[mid = (low + high) \/\/ 2 #h(8pt) != #h(4pt) <= #h(4pt) >= #h(4pt) ->], text(size: 8.8pt)[*Fira Mono* #h(3pt) code. No joined-up symbols, so `!=` prints the way you type it],
  hand(size: 15pt)[too small: go right #h(8pt) 12 #h(8pt) found!], text(size: 8.8pt)[*Shantell Sans* #h(3pt) worked answers, in pen blue])
#v(-1mm)
#text(size: 8.6pt, fill: soft-ink)[All of them are open fonts under the SIL Open Font License.]

#sec([The colours], [one for each block and one for the playground])
#grid(columns: (1fr,) * homes.len(), column-gutter: 3mm,
  ..homes.map(t => {
    let k = blocks.at(t)
    block(width: 100%, {
      block(width: 100%, height: 11mm, fill: k.deep, radius: (top: 2.5pt), below: 0pt, align(center + horizon, if at-play(t) { xcond([PLAYGROUND], size: 10.4pt, fill: white) } else { xcond(str(block-of(t).no), size: 17pt, fill: white) }))
      block(width: 100%, height: 6mm, fill: k.main, above: 0pt, below: 0pt)
      block(width: 100%, height: 6mm, fill: k.tint, above: 0pt, below: 0pt, radius: (bottom: 2.5pt), stroke: (bottom: 0.4pt + rule-grey, x: 0.4pt + rule-grey))
      v(1.3mm)
      set par(leading: 0.4em)
      text(font: "Fira Sans", stretch: 75%, weight: 600, size: 7.8pt, if at-play(t) { places.playground.title } else { block-of(t).title })
    })
  }))
#v(0.5mm)
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + horizon, left + horizon),
  grid(columns: 4, column-gutter: 2.2mm, row-gutter: 1mm, align: center,
    rect(width: 11mm, height: 6mm, fill: ink, radius: 1.5pt), rect(width: 11mm, height: 6mm, fill: concrete, radius: 1.5pt), rect(width: 11mm, height: 6mm, fill: lit, radius: 1.5pt), rect(width: 11mm, height: 6mm, fill: pen, radius: 1.5pt),
    ..([ink], [concrete], [lit window], [pen]).map(x => text(size: 7pt, fill: soft-ink, x))),
  text(size: 9.2pt)[Colour never carries a meaning alone: a label, a shape or a number always says the same thing, so the pages survive a black and white photocopier.])

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([The checks], [why the numbers can be trusted])
    text(size: 9.4pt, checks)
    sec([The words], [Singapore English, on purpose])
    text(size: 9.4pt, if words == () [The estate words name the rooms and the kinds of question. Each one has a plain label beside it, and the questions themselves are in standard English.] else [The questions are in standard English. Said in Singapore: #words.map(((w, m)) => [*#w*, #m]).join([; ]).])
  },
  {
    sec([The facts], [where they come from])
    text(size: 9.4pt, facts)
    sec([The small print], [licence])
    text(size: 9.4pt)[Text and pictures: CC BY-NC-SA 4.0, computing.sg. Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB).]
  })
#sec([The estate], [six blocks and a playground, 112 units], note: [A filled window is for HL only. The top level holds the problems.])
#block(width: 100%, estate-row(big: true))
#v(1fr)
#grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + horizon, left + horizon),
  cicak(h: 9mm, turn: 90deg, fill: c.deep),
  text(size: 7.6pt, fill: soft-ink, made))
]

// ---------- the cover of a booklet ----------
// The parts that every cover has: the band with the title of the series, a wall with something along it, the directory,
// a notice, three facts and the small print. level-cover and problems-cover fill them for a level and for a top level.
// topic: for the colour. painted: what stands large on the wall behind the title. plates: one or two door plates, and name: the words beside them
// languages: the languages that the booklet prints, or none for a booklet without code. paper: for whom it is
// wall: what stands along the wall, 178 mm wide and wall-h high, drawn from its bottom left corner. flags: a string of them along the ceiling
// rows: the lines of the directory, each (kind, code, tile, title, who, size). The page numbers come from the records that
// the flats, the sets and the key plans leave, and on a screen a line opens its page. A line without a kind has no page here.
#let wall-h = 61mm
#let booklet-cover(topic, painted: none, plates: (), plate-size: 19pt, name: none, name-size: 25pt, languages: [PYTHON AND JAVA], paper: [SL AND HL], tagline: none,
    wall: none, flags: true, gecko: none, directory: none, rows: (), tight: false, notice-title: [Lift notice], notice-body: none, facts: (), small: none) = context {
  let c = blocks.at(topic)
  let records = query(<plan>)
  let record-of(row) = if row.at("kind", default: none) == none { none } else { records.find(x => x.value.t == row.kind and x.value.code == row.code) }
  let W = 178mm
  let band = 97mm           // the band of the block's colour, from the top edge of the paper
  head((block: topic, bare: true, tab: false, cover: true))
  blk.update(topic)
  // the band and the wall run to the edges of the paper
  place(top + left, dx: -16mm, dy: -21mm, rect(width: 210mm, height: band, fill: c.deep))
  place(top + left, dx: -16mm, dy: -21mm + band, rect(width: 210mm, height: wall-h, fill: th.wall))
  place(top + left, dx: -16mm, dy: -21mm + band + wall-h, line(length: 210mm, stroke: 1.3pt + ink))
  // ----- the title -----
  box(width: W, height: band - 21mm, {
    // the number of the block, painted large on the wall as on a real block
    if painted != none { place(top + right, dx: 4mm, dy: -9mm, if type(painted) == str { text(font: "Fira Sans", stretch: 50%, weight: 900, size: 150pt, fill: c.main.transparentize(52%), painted) } else { painted }) }
    place(top + left, cond([A WORKBOOK FOR COMPUTER SCIENCE#if languages != none [#sep#languages]#sep#paper], weight: 600, size: 8.6pt, fill: white, track: 0.14em))
    place(top + left, dy: 8mm, { set par(leading: 0.3em); text(weight: 800, size: 47pt, fill: white, tracking: -0.015em)[Same Same \ But Different] })
    place(top + left, dy: 45.5mm, text(size: 13pt, weight: 500, fill: white, tagline))
    place(bottom + left, dy: -7mm, grid(columns: plates.len() + 1, column-gutter: 3mm, align: left + horizon,
      ..plates.map(p => plate(p, size: plate-size)),
      pad(left: 2mm, text(weight: 700, size: name-size, fill: white, tracking: -0.01em, name))))
  })
  // ----- the wall -----
  box(width: W, height: wall-h, {
    if flags {
      let n = 38
      let fw = 210mm / n
      place(top + left, dx: -16mm, dy: 3.2mm, line(length: 210mm, stroke: 0.9pt + ink))
      for i in range(n) {
        place(top + left, dx: -16mm + i * fw + 0.5mm, dy: 3.2mm, polygon(fill: (c.main, white, c.tint, white).at(calc.rem(i, 4)), stroke: 0.55pt + ink,
          (0mm, 0mm), (fw - 1mm, 0mm), ((fw - 1mm) / 2, 4.2mm)))
      }
    }
    wall
    if gecko != none { place(top + left, dx: gecko.at(0), dy: gecko.at(1), cicak(h: 9.4mm, turn: gecko.at(2), fill: c.deep)) }
  })
  // ----- the directory -----
  // a level with ten flats has twelve lines here, so they stand closer still
  let full = rows.len() > 11
  v(if full { 4.6mm } else if tight { 6.5mm } else { 9mm })
  block(width: 100%, stroke: 1.1pt + ink, radius: 3pt, clip: true, {
    block(width: 100%, fill: ink, inset: (x: 9pt, y: 4.6pt), below: 0pt,
      grid(columns: (1fr, auto), cond([DIRECTORY#sep#directory], weight: 700, size: 9pt, fill: white, track: 0.14em), cond(if at-play(topic) [FOLLOW THE ARROW TO THE PAGE] else [TAKE THE LIFT TO THE PAGE], weight: 500, size: 7.2pt, fill: white, track: 0.1em)))
    block(width: 100%, inset: (x: 9pt, y: 3pt), above: 0pt,
      table(columns: (17mm, 1fr, 25mm, 17mm, 15mm), inset: (x: 0pt, y: if full { 1.35pt } else if tight { 2.1pt } else { 3.3pt }), stroke: (x, y) => (bottom: if y < rows.len() - 1 { 0.5pt + rule-grey }),
        ..rows.map(row => {
          let r = record-of(row)
          let to(body) = if r == none { body } else { link(r.location(), body) }
          (align(left + horizon, to(miniplate(row.tile))), align(left + horizon, to(row.title)), align(left + horizon, text(size: 8.6pt, fill: soft-ink, row.at("who", default: []))),
            align(right + horizon, text(size: 8.6pt, fill: soft-ink, row.at("size", default: []))),
            align(right + horizon, if row.at("kind", default: none) != none { to(lift(if r == none { "?" } else { str(r.value.page) })) }))
        }).flatten()))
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
// two lines of a directory: what it is, and a few words about it in grey
#let dir-title(name, more) = [#text(weight: 600, size: 10.6pt, name)#if more != none [ #h(3pt) #text(size: 9pt, fill: soft-ink, more)]]

// a corridor: one door for each number, with something of that flat or that set beside it.
// doors: (number, hl) for each. More than five doors leave no room between them: they are narrower and stand open, and the
// thing of each flat is in its doorway
#let doors-along(topic, doors, props) = {
  let c = blocks.at(topic)
  let many = doors.len() > 5
  let dw = if many { 16.6mm } else { 19mm }
  let dh = 40mm
  let pitch = (178mm - 4mm) / doors.len()
  for (k, (number, hl)) in doors.enumerate() {
    let x = 2mm + k * pitch + if many { (pitch - dw) / 2 } else { 0mm }
    place(bottom + left, dx: x, rect(width: dw, height: dh, fill: c.tint, stroke: 1.2pt + ink, radius: (top: 2pt)))
    if many {
      place(bottom + left, dx: x + 1.2mm, rect(width: dw - 2.4mm, height: dh - 9.8mm, fill: lit.lighten(64%), stroke: 0.9pt + ink))
      place(bottom + left, dx: x, dy: -dh + 8.5mm, box(width: dw, align(center, miniplate(number))))
      if hl { place(bottom + left, dx: x + dw - 5mm, dy: -dh + 3.5mm, hl-tag) }
      if k < props.len() { place(bottom + left, dx: x + 1.2mm, dy: -0.5mm, box(width: dw - 2.4mm, height: dh - 10.4mm, align(center + bottom, props.at(k)))) }
    } else {
      place(bottom + left, dx: x + 1.7mm, dy: -1.7mm, rect(width: dw - 3.4mm, height: dh - 3.4mm, stroke: 0.55pt + c.deep, radius: 1pt))
      place(bottom + left, dx: x, dy: -dh + 10.2mm, box(width: dw, align(center, miniplate(number))))
      place(bottom + left, dx: x + dw - 4.1mm, dy: -dh * 0.44, circle(radius: 1mm, fill: ink))
      if hl { place(bottom + left, dx: x + dw - 5.2mm, dy: -dh + 1.6mm, hl-tag) }
      if k < props.len() { place(bottom + left, dx: x + dw + 1.2mm, box(width: pitch - dw - 2mm, height: dh, align(center + bottom, props.at(k)))) }
    }
    // the doormat
    place(bottom + left, dx: x + 1.5mm, dy: 2.6mm, rect(width: dw - 3mm, height: 1.6mm, radius: 0.6mm, fill: wall-dark, stroke: 0.5pt + concrete))
  }
}

// ---------- the cover of a level's booklet: its corridor with one door for each flat ----------
// code: the section, "A1.1". props: one small drawing for each flat, to stand beside its door
#let level-cover(code, tagline: none, props: (), gecko: none, notice-title: [Lift notice], notice-body: none, facts: (), small: none, languages: [PYTHON AND JAVA]) = {
  let topic = code.split(".").first()
  let home = block-of(topic)
  let level = level-of-section(code)
  let flats = flat-list.filter(f => section-of(f) == code)
  let hl-level = flats.all(f => f.hl)
  let for-whom(hl) = if hl [#hl-tag #h(1pt) HL only] else [SL and HL]
  let set-plan = json("/blueprint/parties/" + lower(topic) + "-" + two-digit(int(code.split(".").last())) + ".json")
  booklet-cover(topic, painted: str(home.no), plates: ([BLK #home.no], [LEVEL #level]), name: level-name(code), languages: languages, paper: if hl-level [HL ONLY] else [SL AND HL], tagline: tagline,
    wall: doors-along(topic, flats.map(f => (number-of(f.code), f.hl)), props), gecko: gecko,
    directory: [LEVEL #level], tight: flats.len() > 6,
    rows: flats.map(f => (kind: "flat", code: f.code, tile: number-of(f.code), title: dir-title(f.title, none), who: for-whom(f.hl), size: [#f.pages pages]))
      + ((tile: number-of(code), title: dir-title([Problems for #if whole-set(code) [the whole block] else [Level #level]], [in the booklet of Level #place-of(code).level]), who: for-whom(set-plan.questions.all(q => q.sl == 0)), size: [#set-plan.pages pages]),
        (kind: "key", code: flats.first().code, tile: "KEY", title: dir-title([Key plan#if flats.len() > 1 [s]], [for the teacher: how each question is built]), size: [#flats.len() page#if flats.len() > 1 [s]])),
    notice-title: notice-title, notice-body: notice-body, facts: facts, small: small)
}

// ---------- the cover of the booklet of a top level: one door for each problem set ----------
// no: the number of the block. sets: the sections whose sets are in the booklet, in the order of their doors
#let problems-cover(no, sets: (), tagline: none, props: (), gecko: none, notice-title: [Lift notice], notice-body: none, facts: (), small: none, languages: [PYTHON AND JAVA]) = {
  let home = block-no(no)
  let topic = home.topics.first()
  let level = home.levels.len() + 1
  let plan-of(k) = json("/blueprint/parties/" + lower(k.split(".").first()) + "-" + two-digit(int(k.split(".").last())) + ".json")
  let hl-set(k) = plan-of(k).questions.all(q => q.sl == 0)
  // what a set mixes and its name. Some names say already what the set mixes: "Level 1, all together"
  let set-title(k) = if plan-of(k).title.contains("all together") { dir-title(plan-of(k).title, none) } else { dir-title(if whole-set(k) [The whole block] else [Level #level-of-section(k)], plan-of(k).title) }
  booklet-cover(topic, painted: str(no), plates: ([BLK #no], [LEVEL #level]), name: [Problems], languages: languages, paper: if sets.all(hl-set) [HL ONLY] else [SL AND HL], tagline: tagline,
    wall: doors-along(topic, sets.map(k => (number-of(k), hl-set(k))), props), gecko: gecko,
    directory: [LEVEL #level],
    rows: sets.map(k => (kind: "party", code: k, tile: number-of(k), title: set-title(k), who: if hl-set(k) [#hl-tag #h(1pt) HL only] else [SL and HL], size: [#plan-of(k).pages pages]))
      + ((kind: "key", code: sets.first(), tile: "KEY", title: dir-title(if sets.len() == 1 [Key plan] else [Key plans], [for the teacher: what each question mixes]), size: if sets.len() == 1 [1 page] else [#sets.len() pages]),),
    notice-title: notice-title, notice-body: notice-body, facts: facts, small: small)
}
