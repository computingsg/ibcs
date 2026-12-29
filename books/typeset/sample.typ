// Sample pages: the opener of Blk B2 and the whole of flat #04-02 (syllabus B2.4.2).
// The corridor, the worked example and the listings come from gen/b2-0402.json, which ../code/make_sample_data.py
// writes by running the printed code. gen/estate.json comes from ../tools/check.js. Answers are not kept here.
#import "theme.typ": *

#let D = json("gen/b2-0402.json")
#let E = json("gen/estate.json")
#let B2 = E.find(b => b.id == "B2")
#let c = blocks.B2
#let book = "Same Same But Different"
#let hd = state("hd", (tile: [BLK B2], left: [PROGRAMMING #h(4pt)·#h(4pt) FLOOR 04 #h(4pt)·#h(4pt) ALGORITHMS], code: [\#04-02], title: [Linear and binary search], tab: true))
#let flat-head = (tile: [BLK B2], left: [PROGRAMMING #h(4pt)·#h(4pt) FLOOR 04 #h(4pt)·#h(4pt) ALGORITHMS], code: [\#04-02], title: [Linear and binary search], tab: true)

#set document(title: book + ": sample pages, Blk B2 #04-02", author: "computing.sg")
#set text(font: "Fira Sans", size: 10.2pt, fill: ink, lang: "en", region: "SG", hyphenate: false)
#set par(leading: 0.62em, spacing: 0.82em, justify: false)
#set raw(theme: "estate.tmTheme")
#show raw: set text(font: "Fira Mono", ligatures: false, size: 1.06em)
#set list(marker: text(fill: c.deep, weight: 700, "›"), indent: 0pt, body-indent: 5pt, spacing: 0.55em)
#set enum(indent: 0pt, body-indent: 5pt, spacing: 0.55em)
#set table(stroke: 0.6pt + ink, inset: (x: 5pt, y: 4pt))

#set page(
  paper: "a4",
  margin: (top: 21mm, bottom: 20mm, x: 16mm),
  header: context {
    if counter(page).get().first() > 1 {
      let h0 = hd.get()
      grid(columns: (1fr, auto), align: (left + bottom, right + bottom),
        [#box(fill: if h0.tab { c.deep } else { ink }, radius: 1.6pt, inset: (x: 4pt, y: 2pt), baseline: 18%, cond(h0.tile, weight: 700, size: 7.4pt, fill: white, track: 0.08em))#h(6pt)#cond(h0.left, weight: 500, size: 7.4pt, fill: soft-ink, track: 0.09em)],
        [#cond(h0.code, weight: 700, size: 7.8pt, track: 0.04em)#h(5pt)#cond(h0.title, weight: 500, size: 7.8pt, fill: soft-ink, track: 0.01em)])
      v(-6.5pt)
      line(length: 100%, stroke: 0.6pt + rule-grey)
    }
  },
  footer: context {
    grid(columns: (1fr, auto), align: (left + horizon, right + horizon),
      cond([#book #h(4pt)·#h(4pt) sample pages #h(4pt)·#h(4pt) Python and Java], weight: 500, size: 7.4pt, fill: soft-ink, track: 0.05em),
      lift(counter(page).display()))
  },
  background: context {
    if hd.get().tab {
      place(top + right, dy: 21mm + 5 * 27mm, rect(width: 4.6mm, height: 23mm, fill: c.deep, radius: (left: 2pt),
        align(center + horizon, rotate(-90deg, reflow: true, cond([B2], weight: 700, size: 7.6pt, fill: white, track: 0.06em)))))
    }
  },
)

// ------------------------------------------------------------------ page 1: the block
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

#hd.update((tile: [THE ESTATE], left: [HOW IT WORKS], code: [], title: [], tab: false))
#pagebreak()

// ------------------------------------------------------------------ the flat
#let two(main, side) = grid(columns: (121mm, 1fr), column-gutter: 7mm, align: (left + top, left + top), main, side)
#let T = D.worked
#let thead(..cells) = cells.pos().map(x => table.cell(fill: pale, cond(x, weight: 700, size: 7.6pt, track: 0.03em)))
#let trace-blank(rows: 4, w: 112mm) = block(width: w, above: 0.6em, below: 0.7em, table(
  columns: (13mm, 13mm, 13mm, 20mm, 1fr), rows: (auto,) + (7.4mm,) * rows, align: center + horizon,
  ..thead([low], [high], [mid], [items[mid]], [what happens next]),
  ..([],) * (rows * 5)))
#let step(n, name) = block(above: 0.75em, below: 0.5em, sticky: true)[#box(fill: ink, radius: 50%, width: 4.6mm, height: 4.6mm, baseline: 26%, align(center + horizon, text(weight: 700, size: 8pt, fill: white, str(n))))#h(5pt)#text(weight: 700, size: 10.8pt, name)]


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

#hd.update(flat-head)
#pagebreak()

// ---------------- flat, page 1
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  plate([\#04-02], size: 26pt),
  {
    cond([BLK B2 #h(4pt)·#h(4pt) FLOOR 04 #h(4pt)·#h(4pt) ALGORITHMS], weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
    v(-7pt)
    text(weight: 700, size: 23pt, tracking: -0.01em)[Linear and binary search]
    v(-10pt)
    [#miniplate[B2.4.2] #h(3pt) #cond([SL and HL #h(4pt)·#h(4pt) about two lessons and one homework #h(4pt)·#h(4pt) Python and Java], weight: 500, size: 8.4pt, fill: soft-ink, track: 0.02em)]
  })
#v(-1.5mm)
#line(length: 100%, stroke: 1.2pt + c.deep)
#v(-2mm)

#two({
  sec([After this flat], [you can])
  [- write a linear search and a binary search
   - trace either one by hand, with a row for each read
   - say when binary search cannot be used, and why
   - compare the two by counting reads as the list grows]

  sec([Agak-agak], [guess first], note: [2 minutes. No marks, no working.])
  [Your friend has moved to a new block, and you are looking for flat 116. The corridor has 16 doors, and the door numbers go up from left to right. You can read a number only when you stand at that door. Some numbers are missing, so you cannot count your way there.]
  v(0.5mm)
  corridor(D.doors, hide: range(16), labels: false, index: false, w: 6.6mm)
  v(0.5mm)
  [(a) If you are clever, what is the most doors you must read? \ (b) And on a corridor of 1,000 doors? #h(1fr) #text(size: 8.8pt, fill: soft-ink)[Write your guesses in the box.]]
}, {
  v(4mm)
  block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 7pt, y: 6pt), {
    cond([ANSWERS AND MORE PRACTICE], weight: 700, size: 7pt, track: 0.07em)
    v(-4pt)
    grid(columns: (auto, 1fr), column-gutter: 3.5mm, align: (left + horizon, left + horizon),
      image("art/qr-b2-0402.svg", width: 13.5mm, alt: "QR code that opens the answers and more practice for this flat"),
      {
        set par(leading: 0.45em)
        text(size: 8pt)[computing.sg/\ ibcs/books]
        linebreak()
        text(size: 8pt)[door code #text(font: "Fira Mono", weight: 700, size: 7.8pt)[B2-0402]]
      })
  })
  v(4.5mm)
  notice([Before you knock], turn: 0.6deg)[
    #set par(leading: 0.5em)
    #miniplate[\#02-02] #h(2pt) lists and arrays \
    #miniplate[\#03-03] #h(2pt) loops \
    #miniplate[\#04-01] #h(2pt) Big O
    #v(1pt)
    The phone book and the nine-year bug are stories on the site, in lesson B2.4.2.
  ]
  v(3.5mm)
  block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 7pt), {
    cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
    v(-4pt)
    set text(size: 9.4pt)
    grid(columns: (auto, 1fr, auto), row-gutter: 0.6mm, column-gutter: 2mm, align: (left + bottom, left + bottom, right + bottom),
      [(a)], [16 doors], blank(w: 13mm),
      [(b)], [1,000 doors], blank(w: 13mm))
    v(-1pt)
    text(size: 8.2pt, fill: soft-ink)[Come back after Landing 2.]
  })
})

#sec([Like this], [a worked example], note: [Cover the right side of the table and predict each row.])
Reading every door from the left would find flat 116 after #D.linear_reads reads. The doors are in order, so there is a better way. Read the middle door, then throw away the half that cannot hold the flat. In the table, `low` and `high` are the two ends of the part still in play, and `mid` is its middle door.
#v(0.3mm)
#block(width: 100%, breakable: false, table(
  columns: (9mm, auto, 10mm, 10mm, 10mm, 17mm, 1fr), align: center + horizon, inset: (x: 3pt, y: 2.6pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead([read], [the corridor: one door for each item, with its index below], [low], [high], [mid], [items[mid]], [then]),
  ..T.rows.enumerate().map(((i, r)) => (
    cond(str(i + 1), weight: 700, size: 10pt),
    pad(y: 0.5mm, corridor(D.doors, low: r.low, high: r.high, mid: r.mid, w: 6.15mm, found: r.act == "found")),
    hand(str(r.low)), hand(str(r.high)), hand(str(r.mid)), hand(str(r.value)),
    align(left, hand(size: 9.2pt, if r.act == "right" [too small: go right] else if r.act == "left" [too big: go left] else [found: return #r.mid])),
  )).flatten()))
#v(-1.2mm)
Four reads, not #D.linear_reads. The corridor has no door 104, 113 or 114, and it made no difference: binary search needs the doors *in order*, not in a run. #text(size: 8.6pt, fill: soft-ink)[(Some buildings skip numbers that sound unlucky.)]

#sec([Your turn], [the same search, a new flat], note: [Use the first corridor in the table.])
Now you want flat #D.turn.target. Which doors do you read, in order? #blank(w: 11mm) #blank(w: 11mm) #blank(w: 11mm) #h(3mm) Reads: #blank(w: 10mm)

#pagebreak(weak: true)
// ---------------- page 3
#sec([Like this], [the same two searches in code])
#step(1, [The plain way: linear search])
#grid(columns: (74mm, 1fr), column-gutter: 4mm,
  listing(D.lin, lang: "python", title: "Python", size: 8pt),
  listing(D.jlin, lang: "java", title: "Java", size: 8pt))
#step(2, [The clever way: binary search])
#block(width: 100%, above: 0.5em, below: 0.6em, text(size: 9.4pt)[#goal(1) set the two ends #h(1fr) #goal(2) find the middle #h(1fr) #goal(3) compare, then throw half away #h(1fr) #goal(4) stop: found, or nothing left])
#v(0.3mm)
#grid(columns: (74mm, 1fr), column-gutter: 4mm,
  listing(D.py, lang: "python", title: "Python", size: 8pt, tags: ("2": 1, "5": 2, "6": 3, "7": 4, "12": 4)),
  listing(D.jv, lang: "java", title: "Java", size: 8pt, tags: ("2": 1, "5": 2, "6": 3, "7": 4, "14": 4)))

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Linear search], [reads the items one by one from the start. It works on any list.]),
    ([Binary search], [reads the middle item and throws half away. It works only on a sorted list.]),
    ([Both], [return the index of the target, or −1 when the target is not there.]),
  ).map(((a, b)) => block(width: 100%, height: 15.2mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.6pt); #set par(leading: 0.55em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#landing(1, [Spot the difference], [two cases, one difference])
#q(f: "Compare", d: "the search")[
  Fill in the table for the 16 doors of the worked example. Then circle every row in which the two searches differ.
  #with-marks(3, block(width: 100%, above: 0.7em, below: 0.6em, table(columns: (1fr, 32mm, 32mm), rows: (auto,) + (6.3mm,) * 5, align: (left + horizon, center + horizon, center + horizon),
    ..thead([], [linear search], [binary search]),
    [Does it work when the doors are jumbled?], [], [],
    [Reads needed to find 116], hand[#D.linear_reads], hand[#T.reads],
    [Reads needed to find 101], [], [],
    [Reads needed to learn that 104 is missing], [], [],
    [Value returned when the target is missing], [], [])))
  #with-marks(1)[In one row, linear search is the faster of the two. Which row, and why? #lines(1)]
]

#pagebreak(weak: true)
// ---------------- page 4
#two({
  q(f: "Trace", d: "the order of the doors")[
    Corridor A is in order. Corridor B has the same eight doors, jumbled. You want flat 108.
    #v(0.5mm)
    #grid(columns: (auto, auto), column-gutter: 4mm, row-gutter: 1.2mm, align: left + horizon,
      [*A*], corridor(D.l1.A, labels: false, w: 6.6mm),
      [*B*], corridor(D.l1.B, labels: false, w: 6.6mm))
    #part("a", m: 2)[Trace the binary search on corridor A. #trace-blank(rows: 3, w: 100%)]
    #part("b", m: 1)[Follow the same code on corridor B. What does it return? Where is 108 really? #lines(2)]
    #part("c", m: 1)[Complete the rule. Binary search may throw half the list away only if #lines(1)]
  ]
}, {
  v(5mm)
  notice([Why one change at a time?], turn: -0.7deg, fill: c.tint)[
    At the cai png stall you point at dishes and the price is a surprise. So what does the fish cost? Order the same plate twice, once with fish. Change two dishes and you learn nothing.
    #v(1pt)
    The stairs do the same to an idea.
  ]
  v(6mm)
  notice([Catch no ball?], turn: 0.5deg)[
    In question 2(b), do not look for 108 with your eyes. Do only what the code does: read `items[mid]`, compare, then move `low` or `high`.
  ]
})

#q(f: "Sabo", d: "one character of the code", m: 2, bug: true)[
  A classmate types `while low < high` in place of `while low <= high`. Sabo this version: find the shortest list that makes it give a wrong answer. Write the list, the target and what the function returns.
  #lines(2)
]

#landing(2, [Change one thing], [one dial moves, the rest stay])
Questions 4 to 9 use the 16 doors of the worked example, unless they say so.
#q(f: "Trace", d: "where the target is", m: 4)[
  Count the reads for each target. You may draw on the corridor.
  #v(0.5mm)
  #corridor(D.doors, labels: false, w: 6.6mm)
  #block(width: 124mm, above: 0.7em, below: 0.7em, table(columns: (36mm, 1fr, 1fr, 1fr, 1fr), rows: (auto, 7.2mm, 7.2mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon),
    ..thead([target], [109], [101], [119], [104]),
    [number of reads], [], [], [], [],
    [value returned], [], [], [], []))
  Where must the target be for the search to take the most reads? #blank(w: 50mm)
]
#rough(note: [For questions 4 and 5. Nobody marks this.])

#pagebreak(weak: true)
// ---------------- page 5
#q(f: "Agak-agak, then count", d: "the size of the list", m: 3)[
  The worst case for 16 doors is 5 reads. Fill in the rest.
  #block(width: 136mm, above: 0.7em, below: 0.7em, table(columns: (36mm, 1fr, 1fr, 1fr, 1fr, 1fr), rows: (auto, 7.2mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon, center + horizon),
    ..thead([number of doors], [16], [32], [64], [1,000], [1,000,000]),
    [most reads], hand[5], [], [], [], []))
  When the corridor doubles, the worst case grows by #blank(w: 10mm) read. #h(2mm) Now check your guesses.
]
#q(f: "Zhng it", d: "the direction of the order")[
  In the next block the same 16 door numbers go *down* from left to right: 119, 118, 117 and so on.
  #part("a", m: 1)[Unchanged, the code looks for 118. It reads door #blank(w: 10mm) first, goes #blank(w: 12mm) and returns #blank(w: 10mm).]
  #part("b", m: 1)[Zhng it with one character: line #blank(w: 9mm) change #blank(w: 9mm) to #blank(w: 9mm) #h(3mm) Same line in Java? #blank(w: 10mm)]
]
#q(f: "Predict", d: "repeated values", m: 2)[
  `items = [101, 103, 103, 103, 107, 109, 111]` and the target is 103.
  #v(1.5mm)
  Binary search returns index #blank(w: 12mm) #h(7mm) Linear search returns index #blank(w: 12mm)
  #v(1mm)
  Both answers are right. Which search would you use to find the *first* 103, and why? #lines(1)
]
#q(f: "Translate", d: "the language", hl: true, bug: true)[
  Line 5 looks almost the same in both languages. It is not. A Java `int` cannot go above 2,147,483,647.
  #part("a", m: 2)[With `low = 1500000000` and `high = 2000000000`, Java gives `mid = -397483648`. Explain why. #lines(2)]
  #part("b", m: 1)[Python gives 1,750,000,000 for the same line. Why is Python safe here? #lines(1)]
  #part("c", m: 1)[Rewrite the Java line so that it cannot go wrong. #v(0.6mm) #code-paper(rows: 1)]
]
#q(f: "Gostan", d: "the direction of the question")[
  Gostan means reverse. A binary search on 15 sorted items read index 7, then 11, then 9.
  #part("a", m: 1)[It stopped there. At which index is the target? #blank(w: 12mm)]
  #part("b", m: 1)[Bigger or smaller? The target is #blank(w: 17mm) than `items[7]` and #blank(w: 17mm) than `items[11]`.]
  #part("c", m: 1)[Only two indexes can ever be read second in this list. Which two? #blank(w: 12mm) and #blank(w: 12mm)]
]

#sec([Relak one corner], [a game for two], note: [Five minutes. Fewest bells wins.])
#grid(columns: (1fr, 58mm), column-gutter: 7mm, align: (left + top, left + top),
  [*Ding dong.* A writes 8 door numbers in order on a slip of paper, hides it, and names a flat that may or may not be there. B rings one bell at a time ("Ding dong, door 5") and A reads out that door's number. B must name the right door, from 0 to 7, or say "no such flat". Count the bells, then swap. \
   Halving needs at most #blank(w: 10mm) bells. Can luck beat that? #blank(w: 11mm)],
  table(columns: (1fr, 10mm, 10mm, 10mm), rows: (auto, 6.4mm, 6.4mm), align: (left + horizon, center + horizon, center + horizon, center + horizon),
    ..thead([bells used in round], [1], [2], [3]),
    [me], [], [], [],
    [my friend], [], [], []))

#pagebreak(weak: true)
// ---------------- page 6
#landing(3, [Somewhere else], [the same idea in a new place])
#q(f: "Why like that?", d: "the kind of data")[
  A folder lists the photos of a class outing in order of name.
  #v(0.8mm)
  `photos = ["pic1.jpg", "pic10.jpg", "pic11.jpg", "pic2.jpg", "pic3.jpg", "pic9.jpg"]`
  #part("a", m: 1)[Why does `"pic10.jpg"` come before `"pic2.jpg"`? #lines(1)]
  #part("b", m: 1)[Binary search for `"pic3.jpg"` on this list returns 4. Why does it still work? #lines(1)]
  #part("c", m: 1)[In Java, `items[mid] < target` does not compile for text. What do you write in its place? #v(0.6mm) #code-paper(rows: 1)]
]
#q(f: "Can or not?", d: "the layout", m: 2)[
  At one wet market the stalls are numbered 1 to 120 along one aisle: odd numbers on the left, even numbers on the right. You are sent to stall 58 for fish. How does the layout help before any search starts? What is the most stall numbers you must read?
  #lines(2)
]
#q(f: "Can or not?", d: "no order at all", m: 2)[
  Along one road the blocks were numbered as they were built: 118, 105, 123, 101, 110, in no order. Which search can a visitor use to find Blk 110 from the road? The estate's directory board lists the blocks in order, each with its place on a map. What does the board do for the visitor?
  #lines(2)
]
#q(f: "Like that also can?", d: "what is being searched", m: 2)[
  One ambitious mala stall sells its soup at spice levels 1 to 64. You can eat level 1 and you cannot eat level 64. One bowl tests one level. What is the most bowls you need to find your highest level? What must be true about the levels for this to work?
  #lines(2)
]

#sec([Jio a friend], [set your own question])
Turn one dial of the worked example and write a new question. Work out the answer first. Then jio a friend: swap books and mark each other's answers.
#block(width: 100%, above: 0.8em, stroke: 0.8pt + ink, radius: 3pt, clip: true,
  grid(columns: (1.5fr, 1fr),
    block(inset: (x: 8pt, top: 6pt, bottom: 8pt), width: 100%)[
      #cond([MY QUESTION], weight: 700, size: 7.6pt, track: 0.1em) #h(1fr) #text(size: 8.6pt, fill: soft-ink)[the dial I turned:] #blank(w: 36mm)
      #lines(4)
    ],
    grid.cell(fill: pale, stroke: (left: 0.8pt + ink), inset: (x: 8pt, top: 6pt, bottom: 8pt))[
      #cond([MY ANSWER], weight: 700, size: 7.6pt, track: 0.1em) #h(1fr) #text(size: 8.2pt, fill: soft-ink)[cover it before you swap]#box(width: 0pt, height: 6mm, baseline: 22%)
      #lines(3)
      #v(-1mm)
      #text(size: 8.6pt)[Marked by #blank(w: 24mm) #h(1fr) #blank(w: 7mm) out of #blank(w: 7mm)]
    ]))

#pagebreak(weak: true)
// ---------------- page 7
#landing(4, [All together now], [several things change at once, as in an exam])
#q(f: "Exam style")[
  The seats in an exam hall are listed in order of candidate number. Absent candidates are left out.
  #v(0.8mm)
  `hall = [2804, 2811, 2850, 2907, 2996, 3001, 3015, 3120]`
  #part("a", m: 4)[Construct a function `seat_of(numbers, target)` that uses binary search. It returns the position of `target` in the list, or −1. #v(0.6mm) #code-paper(rows: 14)]
  #part("b", m: 2)[Trace your function for the target 2996 on the list above. #trace-blank(rows: 4, w: 118mm)]
  #part("c", m: 2)[The invigilator wants to know how many candidates have numbers below 3000. Outline one change to your function so that it returns this count, although 3000 is not in the list. #lines(2)]
  #part("d", m: 2)[Tomorrow's list has 240 numbers and arrives unsorted. One late candidate must be found, once. Evaluate whether the list should be sorted first. #lines(3)]
]

#pagebreak(weak: true)
// ---------------- page 8
#sec([Knock next door], [other points of view], note: [The same search looks different from each flat. Knock on at least two doors.])
#door([\#01], [The engineer], [What does the machine do?])[
  Each read throws away at least half of the doors that are left. From 16 doors the search goes 16, 8, 4, 2, 1, and that last door must still be read: 5 reads.
  #v(1mm)
  #grid(columns: (1fr, 9mm), align: (left + top, right + bottom),
    [A corridor of 1,000,000 doors can be halved #blank(w: 12mm) times, so the most reads is #blank(w: 12mm).], marks(1))
]
#door([\#03], [The tester], [How do I break it?])[
  A tester does not check that code works. A tester hunts for the input that makes it fail. Sabo your own `seat_of`: write five tests, each for a different reason.
  #grid(columns: (1fr, 9mm), align: (left + top, right + bottom),
    block(width: 100%, above: 0.6em, below: 0.2em, table(columns: (1fr, 16mm, 18mm, 1fr), rows: (auto,) + (6mm,) * 5, align: center + horizon,
      ..thead([list], [target], [expected], [why this test]))), marks(3))
]
#door([\#05], [The boss], [What does it cost?])[
  The estate office keeps its repair requests in a log, in order of flat number. A clerk reads one line a second, and the boss promises every caller an answer within 20 seconds.
  #v(1mm)
  #grid(columns: (1fr, 9mm), align: (left + top, right + bottom),
    [How long can the log be for each search before the promise breaks? #lines(2)], marks(2))
]
#door([\#06], [The neighbour], [Is it fair to everyone?])[
  A sorted list makes the search fast for the computer. People still read a list from the top and stop early. In a class register sorted by name, the same pupils are always called first.
  #v(1mm)
  #grid(columns: (1fr, 9mm), align: (left + top, right + bottom),
    [Suggest a way to keep the fast search and still give everyone a turn at the top. #lines(2)], marks(2))
]
#door([\#07], [The grandfather], [How was it done last time?])[
  The first binary search was published in 1946. The first that was right for every size of list came in 1962. In 2006 the bug of question 8 was found in Java's own library. It had been there for about nine years.
  #v(1mm)
  #grid(columns: (1fr, 9mm), align: (left + top, right + bottom),
    [Why did nobody meet the bug for nine years? #lines(1)], marks(1))
  #v(-1mm)
  #text(size: 7pt, fill: soft-ink)[Source: Joshua Bloch, Google Research blog, 2 June 2006.]
]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#for s in ([Binary search is always the faster choice.], [Binary search needs numbers with no gaps.], [When the target is missing, binary search returns the nearest item.]) {
  block(above: 0.8em, below: 0.4em, breakable: false, grid(columns: (8mm, 1fr), align: (left + top, left + top),
    box(width: 5.2mm, height: 5.2mm, stroke: 0.8pt + ink, radius: 1pt, align(center + horizon, polygon(fill: ink, (0mm, 0mm), (3mm, 0mm), (2.2mm, 2.6mm), (0.8mm, 2.6mm)))),
    [#v(0.6mm)#text(weight: 500, s) #lines(1)]))
}

#pagebreak(weak: true)
// ---------------- page 9
#sec([Letterbox], [mail from other flats], note: [The same idea turns up all over the estate.])
#letter([FROM \#04-01 #h(3pt)·#h(3pt) BIG O])[
  Linear search is O(n) and binary search is O(log n). Use your table from question 5 to say what each of these means when n doubles. #h(1fr) #marks(2)
  #lines(2)
]
#letter([FROM \#04-03 #h(3pt)·#h(3pt) BUBBLE SORT])[
  Binary search needs a sorted log, and sorting has a price. Bubble sort can need 1,000 × 999 ÷ 2 comparisons for 1,000 requests. How many is that? At one comparison a second, how many hours would the clerk at \#05 need? #h(1fr) #marks(2)
  #lines(2)
]
#letter([FROM BLK A3 #h(3pt)·#h(3pt) DATABASES])[
  A database can keep an index for a column: a sorted list of the values, each with the place of its row. Why does an index make a search on that column fast? #h(1fr) #marks(1)
  #lines(1)
]
#letter([FROM BLK B4 #h(3pt)·#h(3pt) HL ONLY])[
  A binary search tree keeps the halving in its shape: smaller values to the left, bigger to the right. You will build one in Blk B4.
]

#sec([Double confirm], [check before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm,
  {
    set list(marker: tick-box, body-indent: 6pt, spacing: 0.75em)
    [- I marked the stairs with the answers on the site, door code #text(font: "Fira Mono", size: 8.6pt, weight: 700)[B2-0402].
     - I ran my `seat_of` on the five tests from door \#03.
     - My two guesses were off by #blank(w: 9mm) and #blank(w: 9mm).]
  },
  table(columns: (1fr, 12mm, 12mm, 19mm), align: (left + horizon, center + horizon, center + horizon, center + horizon), inset: (x: 3pt, y: 3.2pt),
    ..thead([I can], [not yet], [almost], [can teach it]),
    ..([write both searches], [trace them by hand], [say when binary search fails], [compare the two]).map(x => (text(size: 9.2pt, x), tick-box, tick-box, tick-box)).flatten()))
#v(-0.5mm)
When all four ticks are in the last column, the flat is yours.
#v(0.5mm)
#grid(columns: (auto, auto, 1fr), column-gutter: 7mm, align: (left + horizon, left + horizon, left + horizon),
  window([\#04-02]),
  chop("B2-0402"),
  [*Colour your window*, here and on the block at the front.
   #v(0.4mm)
   *Then get the chop.* Yours, a friend's or your teacher's will do. A chop is a rubber stamp, and "confirm plus chop" means that it is certain.
   #v(0.6mm)
   Date #blank(w: 30mm)])

#grid(columns: (1fr, 60mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- *Construct* means code that would run. Check the loop condition and both returns before you move on.
     - In a *trace*, give every read its own row. Write `low`, `high` and `mid` even when they have not changed.
     - If the question says the list is unsorted, do not use binary search, however short the list is.]
  },
  {
    v(9mm)
    notice([Lift joke], turn: 0.8deg, fill: c.tint)[
      Why did the linear search get home late?
      #v(3pt)
      #rotate(180deg, block(width: 100%, text(size: 8.2pt, fill: soft-ink)[It stopped at every floor.]))
    ]
  })

#v(1fr)
#block(width: 100%, above: 1.3em, fill: pale, radius: 3pt, inset: (x: 9pt, y: 7pt),
  grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + horizon, left + horizon),
    [#cond([NEXT DOOR ALONG], weight: 700, size: 7.4pt, fill: soft-ink, track: 0.1em) \ #miniplate[\#04-03] #h(3pt) #text(weight: 700)[Bubble sort and selection sort]],
    text(size: 9.4pt)[How does a list get into order in the first place? Before you go, take five things from your pencil case and put them in order of length. Count how many times you compare two of them.]))

#hd.update((tile: [BLK B2], left: [TEACHER'S GUIDE], code: [\#04-02], title: [Key plan], tab: true))
#pagebreak()
// ------------------------------------------------------------------ the key plan, from the teacher's guide
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  plate([KEY PLAN], size: 26pt),
  {
    cond([FOR TEACHERS #h(4pt)·#h(4pt) BLK B2 \#04-02 #h(4pt)·#h(4pt) LINEAR AND BINARY SEARCH], weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
    v(-7pt)
    text(weight: 700, size: 23pt, tracking: -0.01em)[What changes in each question]
    v(-10pt)
    text(size: 9.4pt, fill: soft-ink)[A key plan shows where every flat sits in a block. This one shows where every question sits: what it changes, what it keeps and what the learner must do.]
  })
#v(-1.5mm)
#line(length: 100%, stroke: 1.2pt + c.deep)
#v(-1mm)

#let kp-land(n, name, why) = table.cell(colspan: 5, fill: c.tint, align: left + horizon, inset: (x: 5pt, y: 3.4pt))[#box(baseline: 6%, scale(62%, reflow: true, stairs(n)))#h(6pt)#cond([LANDING #n], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)#h(6pt)#text(weight: 700, size: 9.4pt, name)#h(7pt)#text(size: 8.4pt, fill: soft-ink, why)]
#{
  set text(size: 8.8pt)
  set par(leading: 0.45em)
  table(columns: (8mm, 38mm, 1fr, 0.74fr, 11mm), align: (center + horizon, left + horizon, left + horizon, left + horizon, center + horizon), inset: (x: 4pt, y: 3.2pt),
    stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
    ..thead([Q], [the learner must], [the one thing that changes], [what stays the same], [marks]),
    kp-land(1, [Spot the difference], [contrast: two cases with one difference]),
    [*1*], form("Compare"), [the search: linear or binary], [the 16 doors and the targets], [4],
    [*2*], form("Trace"), [the order of the doors: sorted or jumbled], [the values, the target, the code], [4],
    [*3*], form("Sabo"), [one character: `<=` becomes `<`], [the rest of the code], [2],
    kp-land(2, [Change one thing], [separation: one dial moves at a time]),
    [*4*], form("Trace"), [where the target is: middle, first, last, missing], [the 16 doors and the code], [4],
    [*5*], form("Agak-agak, then count"), [the size of the list: 16 up to 1,000,000], [the code; always the worst case], [3],
    [*6*], form("Zhng it"), [the direction of the order: up or down], [the algorithm], [2],
    [*7*], form("Predict"), [repeated values in the list], [the code], [2],
    [*8*], form("Translate"), [the language, so the size of a number], [line 5 of the code], [4],
    [*9*], form("Gostan"), [the direction: from the reads back to the target], [the algorithm], [3],
    kp-land(3, [Somewhere else], [generalization: a new setting for the same idea]),
    [*10*], form("Why like that?"), [the kind of data: text, not numbers], [the algorithm], [3],
    [*11*], form("Can or not?"), [the layout: two lists woven into one aisle], [the idea of order], [2],
    [*12*], form("Can or not?"), [the order itself: there is none], [the task], [2],
    [*13*], form("Like that also can?"), [what is searched: a level, not a list], [the halving], [2],
    kp-land(4, [All together now], [fusion: several dials at once]),
    [*14*], form("Exam style"), [setting, data and task, all at once], [nothing: this is the exam], [10],
  )
}
#v(-1.5mm)
#align(right, text(size: 8.8pt)[The stairs *47* #h(5pt)·#h(5pt) the doors *9* #h(5pt)·#h(5pt) the letterbox *5* #h(5pt)·#h(5pt) the whole flat *61 marks*])

#let dot = box(width: 2.5mm, height: 2.5mm, radius: 50%, fill: c.deep)
#let nodot = box(width: 2.5mm, height: 2.5mm, radius: 50%, stroke: 0.4pt + rule-grey)
#grid(columns: (1.12fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [wrong ideas and their traps])
    {
      set text(size: 8.6pt)
      set par(leading: 0.45em)
      table(columns: (1fr, 31mm), align: (left + horizon, left + horizon), inset: (x: 4pt, y: 3pt),
        stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
        ..thead([the learner believes], [caught at]),
        [Binary search is always better.], [Q1, Q14(d), letter \#04-03],
        [It works on any list.], [Q2, Q12],
        [The numbers must have no gaps.], [the worked example],
        [`<` or `<=`: near enough.], [Q3],
        [A missing target returns the nearest.], [Q4, Q14(c)],
        [A line means the same in any language.], [Q8],
        [Twice the data means twice the work.], [Q5, letter \#04-01])
    }
    sec([Coverage], [where each kind is asked])
    table(columns: (1fr, 9mm, 9mm, 9mm, 9mm, 11mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 2.2pt),
      stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
      ..thead([landing], [1], [2], [3], [4], [doors]),
      ..(
        ("Trace", (1, 1, 0, 1, 0)), ("Predict", (0, 1, 0, 0, 0)), ("Compare", (1, 1, 0, 0, 0)), ("Sabo", (1, 0, 0, 0, 1)),
        ("Zhng it", (0, 1, 0, 1, 0)), ("Translate", (0, 1, 1, 0, 0)), ("Gostan", (0, 1, 0, 0, 0)), ("Why like that?", (0, 1, 1, 0, 1)),
        ("Can or not?", (0, 0, 1, 1, 1)), ("Like that also can?", (0, 0, 1, 0, 1)), ("Exam style", (0, 0, 0, 1, 0)),
      ).map(((f, v)) => (form(f), ..v.map(x => if x == 1 { dot } else { nodot }))).flatten())
    v(-1.2mm)
    text(size: 8.2pt, fill: soft-ink)[An empty row or column is a gap. The build reports it for every flat.]
  },
  {
    sec([Knock next door], [doors opened here])
    text(size: 8.7pt)[#miniplate[\#01] #miniplate[\#03] #miniplate[\#05] #miniplate[\#06] #miniplate[\#07] #h(3pt) The other five open in \#04-01 and \#04-03, so this floor shows all ten.]
    sec([Time], [two lessons and one homework])
    {
      set text(size: 8.7pt)
      set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)), spacing: 0.5em)
      [+ Lesson: Agak-agak, Like this, Landing 1.
       + Homework: Landing 2, marked on the site.
       + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 12 minutes.]
    }
    sec([Play it out], [before question 2])
    text(size: 8.7pt)[Sixteen pupils stand in a row, in order, each holding a door number face down. A visitor may turn over one card at a time. Count the cards turned for flat 116: first walking from the left, then halving. Now jumble the row and halve again.]
    sec([Two speeds], [same flat])
    text(size: 8.7pt)[*More time:* stay on Landing 1 with eight doors. The site draws a fresh corridor each time. \ *Flying:* the kiasu round, then change the code so that binary search returns the first 103 of question 7.]
  })

#hd.update((tile: [THE ESTATE], left: [ABOUT THESE PAGES], code: [], title: [], tab: false))
#pagebreak()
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

