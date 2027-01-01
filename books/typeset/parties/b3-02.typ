// The block party of floor 02 in Blk B3 (B3.2): two pages for the learner and a key plan for the teacher.
// Its plan is blueprint/parties/b3-02.json. Every flat of this floor is HL only, so the party is one paper for HL.
// The diagram, the program of the last night, the method for closing time and the numbers that the questions give
// come from code/make_b3_02_party_data.py, which runs the printed code in Python and in Java.
// A floor file imports this file and places `pages` and `key`.
#import "../flat.typ": *
#import "../uml.typ": class-diagram
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("B3.2")
#let D = json("../gen/b3-02-party.json")
#let c = P.colour
#let size = 6.8pt
#let k(s) = box(raw(s))
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let boxes = P.questions.fold(0, (n, x) => n + x.boxes.hl)
#let dotted(w: 1fr) = box(width: w, height: 5.6mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let cell(body) = table.cell(align: center + horizon, body)
// a head over cells that are set in the middle
#let mid-head(..cells) = cells.pos().map(x => table.cell(fill: pale, align: center + horizon, cond(x, weight: 700, size: 7.6pt, track: 0.03em)))
#let thick = cell(count-box(w: 11mm, h: 4.6mm))
#let ha(x) = hand(size: 9.6pt, str(x))
// a letter in a ring, beside a note and beside the line of the diagram that it belongs to
#let ring(s) = box(width: 3.7mm, height: 3.7mm, radius: 50%, stroke: 0.7pt + c.deep, fill: white, baseline: 20%,
  align(center + horizon, text(font: "Fira Sans", weight: 700, size: 6.8pt, fill: c.deep, s)))
// The cells with a thick edge are counted in the plan: in the stock sheet a class, in the trace table (line, column).
#let thick-class = "CoinBox"
#let thick-cells = ((D.rows.at(2), 1), (D.rows.at(3), 2))

// the stock sheet: a class and an empty cell, in two columns of four
#let sheet = {
  let name(s) = if s == "plain" { [plain #raw("Machine")] } else { raw(s) }
  let half(list) = list.map(s => (align(left + horizon, name(s)), if s == thick-class { thick } else { cell[] })).flatten()
  set text(size: 9pt)
  grid(columns: (1fr, 1.3fr), column-gutter: 3mm,
    ..(D.sheet.slice(0, 4), D.sheet.slice(4)).map(list => table(columns: (1fr, 15mm), rows: (4.8mm,) + (5.8mm,) * 4, align: left + horizon, inset: (x: 4pt, y: 1.6pt),
      ..thead([class]), ..mid-head([objects]), ..half(list))))
}

#let pages = party-pages[
#title-block()
#grid(columns: (1fr, 58mm), column-gutter: 7mm, align: (left + horizon, left + horizon),
  block(above: 1.4em, below: 0.4em)[*On the last night of the year, the mama shop closes early and counts everything it has.* The technician counts too: the objects in her program, the coins in the boxes, and what the book says. The questions come from all five flats of the floor, in no order, and none says which flat it is from.],
  notice([Stocktake tonight], turn: -1deg)[The scrap dealer comes at nine for the massage chair, and pays by the kilogram. Will the uncle asleep in it please get up first?])

#Q(1, parts: false)[
  Next year a new weighing machine joins the row: the class `Weigher`. Three lines of the diagram have no mark yet. Read the technician’s notes, and draw each mark at the end where it belongs.
  #v(0.6mm)
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + horizon, right + horizon),
    {
      set par(leading: 0.5em)
      set text(size: 9.4pt)
      grid(columns: (4mm, 1fr), column-gutter: 1.6mm, row-gutter: 2.8mm,
        ring("A"), [Each machine is handed to the row, already made.],
        ring("B"), [Rides, claws, chairs and weighers are all kinds of machine.],
        ring("C"), [A weigher makes its own roll of tickets. Nothing else ever names that roll.])
    },
    class-diagram(D.diagram.rows.enumerate().map(((i, r)) => if i == 1 { r.slice(0, 4) + (6mm, r.at(4)) } else { r }), D.diagram.boxes,
      links: D.diagram.links.map(l => if "label" in l { l + (label: ring(l.label)) } else { l }),
      opts: (Row: (width: 13mm), Machine: (width: 21mm), CoinBox: (width: 18mm), Ride: (width: 12mm), Claw: (width: 12mm), Chair: (width: 13mm), Weigher: (width: 18mm), Roll: (width: 12mm)),
      gap-x: (16mm, 5mm), gap-y: 11mm, size: 6.8pt))
]

#Q(2)[
  The program of the last night. The scrap dealer’s lorry carries machines, so it is a `Row` too. Answer before you run anything.
  #v(0.6mm)
  #grid(columns: (70mm, 1fr), column-gutter: 5mm, align: left + top,
    {
      listing(D.night, lang: "python", title: "Python", size: size)
      v(-1.2mm)
      set par(leading: 0.5em)
      text(size: 8.2pt, fill: soft-ink)[In Java: #k(D.in_java.at(0)) #h(1fr) #k(D.in_java.at(1)) #linebreak() #k(D.in_java.at(2))]
    },
    {
      part("a", m: 2)[How many objects of each class does it make?]
      sheet
      part("b", m: 1)[The `Ledger` object is made while line #count-box(w: 9mm) runs.]
      part("c", m: 1)[No line names `CoinBox`. Which class makes the boxes, and when? #dotted() #linebreak() #dotted()]
      // the foot of the sheet: a line that no program counts
      v(1.6mm)
      grid(columns: (auto, 1fr), column-gutter: 3mm, align: (left + horizon, left + horizon), cicak(h: 6.4mm, turn: 90deg, fill: c.deep),
        text(size: 8.8pt, fill: soft-ink)[Geckos: one, or two. It would not keep still.])
    })
]

#Q(3)[
  Now follow the coins. Each one drops into the machine’s box. `collect()` empties the box and returns what was in it. For a row, it does so for every machine. `write(n)` adds `n` to the book.
  #v(0.6mm)
  #grid(columns: (80mm, 1fr), column-gutter: 5mm, align: left + top,
    {
      set text(size: 9pt)
      table(columns: (12mm, 1fr, 1fr, 1fr), rows: (8.4mm,) + (5.8mm,) * D.rows.len(), align: left + horizon, inset: (x: 3pt, y: 1.6pt),
        ..mid-head([after line], [coins in the claw’s box], [coins in the chair’s box], [total in the book]),
        cell[#D.rows.at(0)], ..D.first.map(v => cell(ha(v))),
        ..D.rows.slice(1).map(n => (cell[#n],) + range(3).map(i => if (n, i) in thick-cells { thick } else { cell[] })).flatten())
    },
    {
      part("a", m: 2)[Complete the table. Its first row is done.]
      part("b", m: 1)[From line #D.last_coin on, every row has the same sum: #count-box(w: 9mm) #h(1mm) Why does the sum never change? #dotted() #linebreak() #dotted()]
    })
]
#page-end()

#Q(4)[
  #grid(columns: (64mm, 1fr), column-gutter: 6mm, align: left + top,
    {
      listing(D.py_close, lang: "python", title: "Python", size: size)
      v(-1.4mm)
      text(size: 8pt, fill: soft-ink)[Java, line 4: #k(D.jv_close)]
      v(3.4mm)
      block(width: 55mm, part("a", m: 2)[Complete the last two rows of the table.])
    },
    {
      [`Row` gets a method for closing time. It should write the day’s coins into the book, but the gecko has changed one word. `get_coins()` reads the meter, which never goes back. The technician tests the method on three evenings, with a new book and a row of one claw.]
      v(0.6mm)
      set text(size: 9pt)
      table(columns: (1fr, 15mm, 15mm, 15mm), rows: (4.8mm,) + (5.5mm,) * 3, align: left + horizon, inset: (x: 3pt, y: 1.6pt),
        ..thead([after evening]), ..mid-head([1], [2], [3]),
        align(left + horizon)[coins that went in], ..D.evenings.map(n => cell[#n]),
        align(left + horizon)[total the book should say], cell(ha(D.evening_one.should)), cell[], thick,
        align(left + horizon)[total the book says], cell(ha(D.evening_one.says)), cell[], thick)
    })
  #part("b", m: 1)[The faulty line, written right: #dotted()]
  #part("c", m: 1)[After the first evening the method looked right. Why? #dotted()]
]

#Q(5, parts: false)[
  At the end of the night, eight people speak about the program. Each describes one idea, without its name. Write the number of the idea in the box. One idea is left over.
  #v(0.4mm)
  #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 6pt, y: 4.2pt), { set text(font: "Fira Sans", stretch: 75%, size: 8.9pt); stack(dir: ltr, spacing: 1fr, ..D.ideas.enumerate().map(((i, s)) => [#text(weight: 700, fill: c.deep, str(i + 1)) #s])) })
  #v(0.4mm)
  #{
    let voice(who, words, thick: false) = grid(columns: (auto, 1fr), column-gutter: 2.2mm, align: (left + horizon, left + horizon),
      if thick { count-box(w: 8.4mm, h: 6mm) } else { box(width: 8.4mm, height: 6mm, stroke: 0.7pt + ink, radius: 1.4pt) },
      { set par(leading: 0.48em); text(size: 9.2pt)[*#who* “#words”] })
    grid(columns: (1fr, 1fr), column-gutter: 6mm, row-gutter: 2.2mm,
      voice([The rocket’s maker:], [My ride was given a way to take a coin. It uses its own.], thick: true),
      voice([The owner:], [Whoever asks for the book gets the same one. There is no second.], thick: true),
      voice([The scrap dealer:], [The chair’s coin box was built in. It came with the chair.], thick: true),
      voice([A Java fan:], [#k("insertCoin()") and #k("insertCoin(3)") are two methods with one name.]),
      voice([The technician:], [I never check the claw. It calls me when its last prize goes.]),
      voice([The next shop’s owner:], [I gave up my row. The machines from it still run.]),
      voice([The chair’s maker:], [I never wrote how my chair takes a coin. It does so all the same.]),
      voice([The helper:], [I write one word on a form. The workshop knows what to build.]))
  }
]

#Q(6)[
  `Weigher` is a child of the abstract class `Machine`. A new weigher makes its own `Roll`, with the number of tickets that it is given. Write in Python or in Java.
  #v(-0.4mm)
  #grid(columns: (1fr, 1fr), column-gutter: 7mm, align: left + top,
    {
      part("a", m: 2)[Construct code for the constructor of `Weigher`. Its parameters are the label and the number of tickets.
        #v(0.4mm) #code-paper(rows: 5, gap: 5mm)]
      part("b", m: 1)[The order form gets the word #k(D.word). Construct the line that `build` runs for it. Each new roll has #D.tickets tickets. #linebreak() #dotted()]
    },
    part("c", m: 3)[Every morning, one loop calls #k("m.press()") for each machine `m` of the row. Explain why no line of that loop changes when a weigher joins, and why it never meets a machine without a `press()`. #dotted() #linebreak() #dotted() #linebreak() #dotted() #linebreak() #dotted() #linebreak() #dotted()])
]

#sec([Double confirm], [check yourself], note: [Do this before you look at the answers.])
#grid(columns: (1fr, 78mm, 19mm), column-gutter: 5mm, align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. The #in-words.at(boxes) boxes make *#P.box_totals.all*. A different total means a bug in a box. Find it before the gecko does.],
  {
    windows(w: 9.6mm, h: 8.4mm, gap: 2mm)
    v(-1.2mm)
    set par(leading: 0.5em)
    text(size: 8.6pt, fill: soft-ink)[Then mark the rest on the site. Colour a window when the questions from its flat are right.]
  },
  {
    qr(width: 15mm)
    v(-2mm)
    set par(leading: 0.45em)
    site-page(P.code, text(size: 8pt)[door code \ #text(font: "Fira Mono", weight: 700, size: 8.4pt, P.door)])
  })
#v(1fr)
#next-floor(slim: true)[There, objects hold on to one another.]
]

#let key = key(
  intro: [The party is the mixed review of the floor, for HL. Its questions come in no order, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.25fr, 1.25fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After flat \#02-05, with the pages of the floor closed.
      + Learners add up their boxes before any marking.
      + Then act question 3 out: a claw and a chair with a cup of counters each, and one book.
    ],
    kp([For real], [two languages])[Question 6: both languages catch a `Weigher` without a `press()` before a loop can press it. Java refuses to compile the class. Python stops with a `TypeError` at the line that builds one.],
    kp([New here], [Q4])[Flat \#02-05 writes the meter into the book at closing time. There it is right, because the line runs once. Question 4 runs it every evening. Ask how many evenings a good test needs.]))
