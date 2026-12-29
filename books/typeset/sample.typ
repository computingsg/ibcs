// Sample pages: the opener of Blk B2, the guide to a flat, the whole of flat #04-02 (syllabus B2.4.2),
// its key plan and a page about the making. The flat and its key plan are made by flat.typ from the flat's
// own file, flats/b2-0402.typ, and from its plan in ../blueprint/maps. Answers are not kept here.
// Compile with --root set to the books folder.
#import "flat.typ": *
#import "flats/b2-0402.typ" as b2-0402

#let E = estate
#let B2 = E.find(b => b.id == "B2")
#let c = blocks.B2
#let estate-head(what) = head((block: "B2", tile: "THE ESTATE", left: (what,), code: "", title: "", tab: false))
#show: pages-of.with(foot: [sample pages#sep;Python and Java], title: "sample pages, Blk B2 #04-02")

// ------------------------------------------------------------------ page 1: the block
#head((block: "B2", bare: true, tab: true))
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  box(fill: c.deep, radius: 4pt, inset: (x: 12pt, top: 7pt, bottom: 7pt), align(center, {
    cond([BLK], weight: 600, size: 9.4pt, fill: white, track: 0.2em)
    v(-12pt)
    xcond([B2], size: 54pt, weight: 900, fill: white)
  })),
  {
    v(1mm)
    cond([THEME B #h(4pt)·#h(4pt) 5 FLOORS #h(4pt)·#h(4pt) 18 FLATS #h(4pt)·#h(4pt) ABOUT 40 HOURS OF CLASS TIME AT SL, 42 AT HL], weight: 600, size: 8pt, fill: c.deep, track: 0.09em)
    v(-5.5pt)
    text(weight: 700, size: 31pt, tracking: -0.01em)[Programming]
    v(-12.5pt)
    block(width: 118mm, text(size: 12pt, weight: 500)[How do you write a program that works, and that somebody else can still read, test and change?])
  })

#v(2.5mm)
#grid(columns: (114mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    facade(B2, here: "B2.4.2", done: ("B2.1.1", "B2.1.2", "B2.1.3", "B2.2.1"), gecko: (67mm, 10.6mm, 58deg),
      names: ("B2.1": "Fundamentals", "B2.2": "Data structures", "B2.3": "Constructs", "B2.4": "Algorithms", "B2.5": "Files"))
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
      Blk B2 is where you write programs. You store data, make decisions, repeat steps, and split a big job into small functions. You write in Python or in Java, and you learn to read both.
    ]
    v(3.6mm)
    notice([House rules], turn: 0.7deg, fill: c.tint)[
      #set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)))
      + Guess before you read on. #box[Agak-agak] costs nothing.
      + Take the stairs in order. Each landing changes one more thing.
      + Knock on at least two doors. Neighbours see what you miss.
      + Double confirm on the site. Then light up your window.
    ]
    v(3.6mm)
    notice([Lift notice], turn: -0.5deg)[
      Lift A stops at every floor. Lift B goes to the middle floor first. Residents who want to know which is faster may ask at \#04-02.
      #v(-3pt)
      #align(right, text(size: 7.6pt, fill: soft-ink)[The management])
    ]
  })

#v(2mm)
#block(width: 100%, stroke: 1pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 8pt, y: 4pt), below: 0pt,
    grid(columns: (1fr, auto), cond([DIRECTORY], weight: 700, size: 8.6pt, fill: white, track: 0.14em), cond([FLOOR · FLAT · WHAT YOU LEARN THERE], weight: 500, size: 7pt, fill: white, track: 0.1em)))
  block(width: 100%, inset: (x: 7pt, top: 6pt, bottom: 5pt), above: 0pt,
    grid(columns: (1fr,) * 5, column-gutter: 5mm,
      ..B2.floors.enumerate().map(((k, f)) => {
        set par(leading: 0.42em)
        block(below: 0.55em, stroke: (bottom: 0.8pt + c.deep), inset: (bottom: 2.5pt), width: 100%)[#xcond("0" + str(k + 1), size: 13pt, fill: c.deep)#h(4pt)#cond(("Fundamentals", "Data structures", "Constructs", "Algorithms", "Files").at(k), weight: 700, size: 8.2pt)]
        for (j, u) in f.units.enumerate() {
          let me = u.code == "B2.4.2"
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
  grid(columns: 8, column-gutter: 1.7mm, align: bottom, ..E.map(b => small-block(b, here: b.id == "B2"))))
#v(-1mm)
#text(size: 6.4pt, fill: soft-ink)[Sample pages, 29 December 2026. Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0. People and data are invented.]

#pagebreak()
#estate-head("HOW IT WORKS")
// ------------------------------------------------------------------ page 2: how the estate works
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
    table.cell(colspan: 2, room(3, [Like this], [a worked example], [First in pictures, then in code, with the steps numbered.])),
    room(4, [Die die must know], [the facts to keep], [Three at most.]),
    table.cell(colspan: 2, fill: c.tint, room(5, [Same same but different], [the stairs: four landings of questions], [The biggest room. Most of your time goes here.])),
    room(6, [Jio a friend], [set your own question], [Swap books and mark.]),
    table.cell(colspan: 2, room(7, [Knock next door], [other points of view], [The same idea, as an engineer, a tester or a boss sees it.])),
    room(8, [Down the chute], [ideas to throw away], [Wrong, but they sound right.]),
    room(9, [Letterbox], [mail from other flats], [Where it turns up next.]),
    table.cell(colspan: 2, room(10, [Double confirm], [check yourself], [Mark your work on the site, then colour your window.])),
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
        ("Trace", [follow the code by hand, row by row]),
        ("Predict", [say what will happen, then check]),
        ("Compare", [put two things side by side]),
        ("Sabo", [break it on purpose, then say why it broke]),
        ("Zhng it", [change working code so that it does more]),
        ("Translate", [move between Python, Java and pictures]),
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
      text(size: 8.7pt)[*On the site.* Each flat has a door code, such as #text(font: "Fira Mono", weight: 700, size: 8.2pt)[B2-0402]. Key it in at computing.sg/ibcs/books for the answers, fresh questions of each kind and the labs.]
    })
  })

#sec([Estate words], [said in Singapore, explained here])
#block(width: 100%, fill: pale, radius: 3pt, inset: (x: 9pt, y: 7pt), {
  set text(size: 8.5pt)
  set par(leading: 0.45em)
  let w(term, meaning) = [*#term* #h(3pt) #meaning]
  grid(columns: (0.92fr, 1fr, 1.2fr), column-gutter: 6mm, row-gutter: 1.9mm,
    w([agak-agak], [a rough guess (Malay)]), w([double confirm], [check it twice]), w([lobang], [a good tip (Malay for "hole")]),
    w([cai png], [rice with dishes you pick]), w([gostan], [to reverse (from "go astern")]), w([relak one corner], [take it easy for a while]),
    w([catch no ball], [did not understand]), w([jio], [to invite (Hokkien)]), w([sabo], [to set someone up (from "sabotage")]),
    w([chop], [a rubber stamp]), w([kiasu], [afraid to lose out (Hokkien)]), w([same same but different], [alike, with a twist]),
    w([die die], [no matter what]), w([last time], [in the past]), w([zhng], [to upgrade (Hokkien)]))
})

#pagebreak()
// ------------------------------------------------------------------ the flat, then its key plan from the teacher's guide
#b2-0402.pages
#pagebreak()
#b2-0402.key

#pagebreak()
#estate-head("ABOUT THESE PAGES")
// ------------------------------------------------------------------ about these pages
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  plate([ABOUT], size: 26pt),
  {
    cond([THE ESTATE #h(4pt)·#h(4pt) HOW THESE PAGES WERE MADE], weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
    v(-7pt)
    text(weight: 700, size: 23pt, tracking: -0.01em)[Type, colour and checks]
    v(-10pt)
    text(size: 9.4pt, fill: soft-ink)[Twelve sample pages from the booklet for Blk B2: the block, the guide to a flat, one whole flat, and its key plan.]
  })
#v(-1.5mm)
#line(length: 100%, stroke: 1.2pt + c.deep)
#v(-2mm)

#sec([The type], [one family, five jobs])
#table(columns: (1fr, 71mm), align: (left + horizon, left + horizon), inset: (x: 0pt, y: 4.6pt),
  stroke: (x, y) => (bottom: 0.5pt + rule-grey),
  text(size: 13.4pt)[Read the middle door, then throw half away.], text(size: 8.8pt)[*Fira Sans* #h(3pt) the reading text, at 10.2 point],
  cond([LANDING 2 #h(5pt)·#h(5pt) CHANGES: THE SIZE OF THE LIST], weight: 700, size: 11pt, track: 0.07em), text(size: 8.8pt)[*Fira Sans Condensed* #h(3pt) labels, tags and tables],
  [#xcond([\#04-02], size: 30pt)#h(9pt)#xcond([B2], size: 30pt, fill: c.deep)#h(9pt)#xcond([0123456789], size: 30pt, weight: 600)], text(size: 8.8pt)[*Fira Sans Extra Condensed* #h(3pt) door plates and block numbers],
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
    text(size: 9.4pt)[Every trace, count and output on these pages came from running the printed code, in Python 3.13 and in Java 21. The table of the worked example is drawn from the run itself. The Python and Java listings use the same names and the same order of steps, and they are run on the same lists.]
    sec([The words], [Singapore English, on purpose])
    text(size: 9.4pt)[The estate words name the rooms and the kinds of question. Each one has a plain label beside it, and the questions themselves are in standard English.]
  },
  {
    sec([The facts], [where they come from])
    text(size: 9.4pt)[The dates and the bug in question 8 and at door \#07 are from Joshua Bloch, "Extra, Extra - Read All About It: Nearly All Binary Searches and Mergesorts are Broken", Google Research blog, 2 June 2006. The corridor, the estate office, the wet market, the mala stall and the exam hall are invented, and so is every list.]
    sec([The small print], [licence])
    text(size: 9.4pt)[Text and pictures: CC BY-NC-SA 4.0, computing.sg. Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB).]
  })
#sec([The estate], [8 blocks, 25 floors, 112 flats], note: [One window for each flat. A filled window is an HL-only flat: 44 of the 112.])
#block(width: 100%, grid(columns: 8, column-gutter: 1fr, align: bottom, ..E.map(b => big-block(b))))
#v(1fr)
#grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + horizon, left + horizon),
  cicak(h: 9mm, turn: 90deg, fill: c.deep),
  text(size: 7.6pt, fill: soft-ink)[Typeset with Typst on 29 December 2026.])

