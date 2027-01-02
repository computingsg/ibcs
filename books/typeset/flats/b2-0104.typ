// Blk 5 #01-04: debugging. Its plan is blueprint/maps/b2-0104.json, and its listings and the evidence of its
// worked examples come from code/make_b2_0104_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.1.4", compact: true)
#let D = json("../gen/b2-0104.json")
#let c = F.colour
#let E = D.example

#let k(s) = box(raw(s))
// a log of jumps as a program gets it, between its quote marks
#let q(s) = box(raw("\"" + s + "\""))
// what the screen shows: white on dark
#let screen(rows, size: 7.4pt, w: 100%, label: none) = block(width: w, fill: ink, radius: 2pt, inset: (x: 7pt, y: 5pt), breakable: false, {
  if label != none { cond(label, weight: 700, size: 6.8pt, fill: rgb("#cfcfcf"), track: 0.08em); v(-4pt) }
  stack(spacing: 3.2pt, ..rows.map(r => text(size: size / 0.848, weight: 500, fill: white, raw(r))))
})
// a screen to write on
#let screen-blank(n, w: 100%, label: [THE SCREEN], gap: 6mm) = block(width: w, stroke: 0.8pt + ink, radius: 2pt, clip: true, breakable: false, above: 0.5em, below: 0.5em, {
  block(width: 100%, fill: ink, inset: (x: 6pt, y: 2.6pt), below: 0pt, cond(label, weight: 700, size: 6.8pt, fill: white, track: 0.08em))
  block(width: 100%, inset: (x: 6pt, top: 0pt, bottom: 3pt), above: 0pt, lines(n, gap: gap))
})
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
// one variable as a debugger shows it at a pause
#let chip(name, value) = box(stroke: 0.6pt + ink, radius: 1.5pt, inset: (x: 3.4pt, y: 2pt), baseline: 22%, fill: white)[#text(size: 7.8pt, fill: soft-ink, raw(name))#h(3pt)#text(size: 8.6pt, weight: 700, raw(value))]
// a small label over a part of a worked example
#let over(body) = cond(body, weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
// a cell of a trace table that is given
#let given(s) = mono(s, size: 8.8pt, weight: 500)
// a trace table: the jumps are given, the other cells are filled in
#let trace(jumps, heads, widths, row: 6.4mm) = table(columns: widths, rows: (5.6mm,) + (row,) * jumps.len(), align: center + horizon, inset: (x: 3pt, y: 2pt),
  ..thead(..heads), ..jumps.map(j => (given(j),) + ([],) * (heads.len() - 1)).flatten())
// one tool of the debugger: a card with a dark head, as tall as its neighbours
#let tool(label, body) = block(width: 100%, height: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond(upper(label), weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  block(width: 100%, inset: (x: 7pt, top: 5pt, bottom: 5pt), above: 0pt, { set text(size: 9.2pt); set par(leading: 0.52em); body })
})
// what a tool shows, on a pale ground
#let shown(label, body) = block(width: 100%, fill: pale, radius: 2pt, inset: (x: 6pt, top: 4pt, bottom: 5pt), above: 0.6em, below: 0.6em, {
  cond(label, weight: 700, size: 6.6pt, fill: soft-ink, track: 0.07em)
  v(-1.5mm)
  body
})

// the rope and its six levels, beside a child
#let rope-chart() = {
  let ys = (26.1mm, 20.5mm, 14.6mm, 8.8mm, 5.3mm, 1.6mm)
  let names = ("ankles", "knees", "waist", "shoulders", "ears", "over the head")
  let limb(x1, y1, x2, y2, wide: 1.3mm) = place(top + left, line(start: (x1, y1), end: (x2, y2), stroke: (paint: c.deep, thickness: wide, cap: "round")))
  block(width: 100%, above: 0pt, below: 0pt, {
    over([THE ROPE AND ITS LEVELS])
    v(-1.4mm)
    box(width: 100%, height: 28.6mm, {
      let x0 = 8.6mm
      // the child
      place(top + left, dx: x0 - 1.95mm, dy: 3.35mm, circle(radius: 1.95mm, fill: c.deep))
      place(top + left, dx: x0 - 2.1mm, dy: 7.9mm, rect(width: 4.2mm, height: 8mm, radius: (top: 1.5mm, bottom: 0.9mm), fill: c.deep))
      limb(x0 - 2mm, 8.9mm, x0 - 3.9mm, 14.5mm, wide: 1.1mm)
      limb(x0 + 2mm, 8.9mm, x0 + 3.9mm, 14.5mm, wide: 1.1mm)
      limb(x0 - 1.1mm, 15.6mm, x0 - 1.45mm, 27.1mm)
      limb(x0 + 1.1mm, 15.6mm, x0 + 1.45mm, 27.1mm)
      limb(x0 - 1.45mm, 27.3mm, x0 - 2.7mm, 27.3mm, wide: 1.1mm)
      limb(x0 + 1.45mm, 27.3mm, x0 + 2.7mm, 27.3mm, wide: 1.1mm)
      // the levels: the rope lies at level 0, as a chain of rubber bands
      for (i, y) in ys.enumerate() {
        if i == 0 {
          for j in range(8) { place(top + left, dx: j * 2.42mm, dy: y - 0.65mm, ellipse(width: 3mm, height: 1.3mm, stroke: 0.7pt + ink, fill: white)) }
        } else {
          place(top + left, dy: y, line(length: 20mm, stroke: (paint: soft-ink, thickness: 0.5pt, dash: (1.4pt, 1.6pt))))
        }
        place(top + left, dx: 22mm, dy: y - 1.45mm, [#text(weight: 700, size: 8pt, str(i))#h(3pt)#text(size: 7.6pt, fill: soft-ink, names.at(i))])
      }
    })
  })
}

// a hopscotch court in chalk: nine squares, and a stone on square 4
#let court() = {
  let s = 5.4mm
  let cells = ((1, 0, 0.5), (2, 1, 0.5), (3, 2, 0.5), (4, 3, 0), (5, 3, 1), (6, 4, 0.5), (7, 5, 0), (8, 5, 1), (9, 6, 0.5))
  box(width: 7 * s, height: 2 * s, {
    for (n, col, row) in cells {
      place(top + left, dx: col * s, dy: row * s, rect(width: s, height: s, stroke: 0.8pt + soft-ink, fill: white, align(center + horizon, text(font: "Shantell Sans", size: 7.6pt, fill: soft-ink, str(n)))))
    }
    place(top + left, dx: 3 * s + 3.45mm, dy: 0.4mm, ellipse(width: 1.6mm, height: 1.3mm, fill: ink))
  })
}

// an answer as a candidate wrote it
#let slip(letter, body) = block(width: 100%, stroke: 0.7pt + ink, radius: 2pt, inset: (x: 7pt, top: 4.5pt, bottom: 6pt), fill: white, {
  cond([ANSWER #letter], weight: 700, size: 7pt, track: 0.08em)
  v(-1.7mm)
  set par(leading: 0.42em)
  hand(size: 9.4pt, body)
})

#let pages = flat-pages[
#opener(
  before: (("B2.3.2", [selection]), ("B2.3.3", [loops])),
  story: [The site hunts an average that says 912, in lesson B2.1.4.],
  side: { v(4mm); rope-chart() },
  agak: [Zero point is a jumping game with a rope of rubber bands. One block keeps a log of every turn, #k("Y") for a clean jump and #k("N") for a miss, and scores it by its own house rules.

    #block(width: 100%, stroke: 0.7pt + ink, radius: 2pt, inset: (x: 7pt, top: 5.4pt, bottom: 6pt), above: 0.75em, below: 0.7em, {
      set text(size: 9.2pt)
      set par(leading: 0.5em)
      grid(columns: (auto, 1fr, 1.3fr), column-gutter: 4mm, row-gutter: 1.7mm, align: left + top,
        grid.cell(rowspan: 2, cond([HOUSE \ RULES], weight: 700, size: 7.6pt, track: 0.08em)),
        [The rope starts at level 0.], [A clean jump: up one level.],
        [A miss: back to level 0.], [The score is the highest level that the rope reached.])
    })
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
      set text(size: 9.4pt)
      [A program scores a log. For #k(E.long_log) it says #text(weight: 700, str(E.first_says)), with no error message.]
      v(-1.8mm)
      [(a) The score should be #blank(w: 11mm). #h(1fr) (b) It counted the #blank(w: 25mm). \ (c) The shortest log that shows the fault has #blank(w: 11mm) jumps.]
    })])

#sec([Like this], [find the first wrong row], note: [Lines 1 to 9 do the same jobs in both languages.])
The first version had *no lines 8 and 9*, the tinted ones. It raised no error, and it gave wrong scores. To hunt the fault, take the shortest log that goes wrong, #k(E.log), and work out its score from the rules first: #E.rules_say.
#v(-0.4mm)
#grid(columns: (74mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
  listing(D.py_zero, lang: "python", title: "Python: the mended function", size: 7.6pt, mark: D.fix),
  listing(D.jv_zero, lang: "java", title: "Java: the mended function", size: 7.6pt, mark: D.fix))
#v(-0.2mm)
#{
  let wrong = range(E.rows.len()).find(i => E.rows.at(i).at(1) != E.rules_levels.at(i))
  grid(columns: (1fr, 71mm), column-gutter: 0mm, align: (left + top, left + top),
    pad(right: 6mm, {
      over([BY HAND: A TRACE TABLE])
      v(-1.7mm)
      text(size: 9.4pt)[The first version runs #k(E.log) and returns #E.first_gives. One row for each pass of the loop:]
      v(-0.8mm)
      box({
        table(columns: (12mm, 12mm, 12mm, 22mm), rows: (5.6mm,) * (E.rows.len() + 1), align: center + horizon, inset: (x: 3pt, y: 2pt),
          fill: (x, y) => if y == wrong + 1 { c.tint },
          ..thead([jump], [level], [best], [the rules say]),
          ..E.rows.enumerate().map(((i, r)) => (..r.map(given), text(size: 9pt)[level #E.rules_levels.at(i)])).flatten())
        place(top + left, dx: 60mm, dy: 5.6mm * (wrong + 1) + 0.9mm, hand(size: 9.2pt)[the first wrong row])
      })
      v(-0.6mm)
      block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.4pt); #set par(leading: 0.53em); *The first wrong row is the miss.* The rules say level #E.rules_levels.at(wrong), and the program still has #E.rows.at(wrong).at(1). No line of the first version is wrong: lines are missing. Lines 8 and 9 mend it.]
    }),
    block(width: 100%, stroke: (left: 0.6pt + rule-grey), inset: (left: 6mm), {
      sec([Your turn], [run the same log again])
      text(size: 9.4pt)[Trace the mended function for #k(E.log). Now lines 8 and 9 run for the miss.]
      v(-0.6mm)
      trace(E.log.clusters(), ([jump], [level], [best]), (12mm, 15mm, 15mm), row: 6.2mm)
      v(-1.4mm)
      text(size: 9.4pt)[It returns #blank(w: 9mm). The rules say #blank(w: 9mm). \ For #k(E.long_log) it returns #blank(w: 9mm).]
    }))
}

#page-end()
#sec([Like this], [the same evidence on a computer], note: [For a program that is too long to trace by hand.])
The first version runs #k(E.log) once more, and the computer does the tracing, in three ways.
#v(-0.4mm)
#grid(columns: (1fr, 1fr, 1fr), rows: (42mm,), column-gutter: 4mm, align: left + top,
  tool([A print statement])[
    Add #k(E.print_line) as the last line of the loop.
    #shown([THE SCREEN SHOWS], stack(spacing: 3.4pt, ..E.rows.map(r => text(size: 8.2pt / 0.848, weight: 500, raw(r.join(" "))))))
    The rows of the table. Take the print out when the hunt is over.
  ],
  tool([A breakpoint])[
    Put it on line #E.pause_line. The program *pauses* there each time, before the line runs, and shows its variables.
    #shown([AT THE THIRD PAUSE], [#chip("jump", E.third_pause.jump) #h(0.6mm) #chip("level", E.third_pause.level) #h(0.6mm) #chip("best", E.third_pause.best)])
    The rules say level 0 here.
  ],
  tool([Step by step])[
    From a pause, run one line at a time, and watch which line comes next.
    #shown([FROM THE SECOND PAUSE], grid(columns: (5mm, 1fr), row-gutter: 3.2pt, align: (left + horizon, left + horizon),
      ..E.steps.map(n => (text(font: "Fira Mono", size: 7.6pt, weight: 700, str(n)), text(size: 7.6pt / 0.848, raw(D.py_zero.at(n - 1).trim(), lang: "python")))).flatten()))
    For the miss, no line touches `level`.
  ])

#sec([Die die must know], [three habits], note: [They work for every bug of this flat.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Know the answer first.], [Work out from the rules what the program should give. Without that, a wrong 5 looks fine.]),
    (2, [Find the first difference.], [Go down the rows from the top. The fault acted in the first wrong row or before it, never after.]),
    (3, [Change one thing.], [Then run every test again, the old ones too. A fix can break what worked.]),
  ).map(((n, a, b)) => block(width: 100%, height: 19.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  Write what the mended function returns for each log. One mark for each letter.
  #v(-0.8mm)
  #grid(columns: (4.6mm, auto, 24mm) * 3, column-gutter: 1.6mm, row-gutter: 1mm, align: left + bottom,
    ..(([(a)], "YYNY"), ([(b)], "YYY"), ([(c)], "YNYNY"), ([], "NYYNY"), ([], "NNN"), ([], "")).map(((n, s)) => (n, q(s), blank(w: 10mm))).flatten())
]
#Q(2, parts: true)[
  Two helpers each mistype one line of the mended function. Both versions return 0 for every log. Each helper adds #k(E.print_line) as the last line of the loop, and runs the log #k("YY").
  #v(0.6mm)
  #grid(columns: (1fr, 1fr), column-gutter: 7mm, align: (left + top, left + top),
    ..(
      ([HELPER A, LINE 5], "if jump == \"y\":"),
      ([HELPER B, LINE 7], "best = min(best, level)"),
    ).map(((who, code)) => {
      [#over(who) #h(2mm) #k(code)]
      v(-0.6mm)
      screen-blank(2)
    }))
  #part("a", m: 2)[Write the two lines that each screen shows.]
  #part("b", m: 1)[Which column of the two screens tells the two bugs apart? #blank(w: 20mm)]
]
#Q(3, parts: true)[
  In another version, two lines of the mended function have changed places: line 6 is now #k("best = max(best, level)") and line 7 is #k("level = level + 1"). Trace it for the log #k("YYN").
  #v(0.2mm)
  #grid(columns: (auto, 1fr), column-gutter: 8mm, align: (left + top, left + top),
    trace(("Y", "Y", "N"), ([jump], [level], [best], [`best`, by the rules]), (12mm, 15mm, 15mm, 27mm)),
    {
      part("a", m: 2)[Fill in the table. \ This version returns #blank(w: 10mm).]
      part("b", m: 1)[The first wrong row is row #blank(w: 9mm), \ in the column #blank(w: 18mm).]
    })
]

#page-end()
#land(2)
#Q(4, parts: true)[
  The first version again, with three prints to choose from. It runs the log #k(E.log).
  #v(0.3mm)
  #grid(columns: (81mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_prints, lang: "python", size: 7.6pt),
    {
      part("a", m: 2)[Write the six lines that the screen shows.]
      screen-blank(6, gap: 5.7mm)
    })
  #part("b", m: 1)[Which print shows the row of the miss: A, B or C? Why do the other two not show it? #ln(2)]
]
#Q(5, parts: true)[
  The gecko changed one line inside the loop of the mended function. The block's test still passes: #k("highest(\"YYN\")") returns 2. Then a child's turn is #k("YYNY"). The rules say 2, and the program says 1.
  #part("a", m: 2)[The gecko changed line #blank(w: 9mm). It now says #blank(w: 50mm) \ #text(size: 8.8pt, fill: soft-ink)[A way in: trace #k("YYNY") by the rules. Where can a 2 turn into a 1?]]
  #part("b", m: 1)[Why does the log #k("YYN") not catch this bug? #ln(1)]
]
#Q(6, parts: true)[
  The same hunt in Java. Choose from: #h(1.5mm) #k("length") #h(2.5mm) #k("\"Y\"") #h(2.5mm) #k("toCharArray") #h(2.5mm) #k("\" \"") #h(2.5mm) #k("'Y'")
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (46mm, 1fr), rows: (auto,) + (6.6mm,) * 3, align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([Python], [Java]),
      k("for jump in jumps:"), [#k("for (char jump : jumps.")#blank(w: 24mm)#k("()) {")],
      k("if jump == \"Y\":"), [#k("if (jump ==") #blank(w: 12mm) #k(") {")],
      k(E.print_line), [#k("System.out.println(jump +") #blank(w: 10mm) #k("+ level + \" \" + best);")])
  })
  #part("a", m: 2)[Fill in the three gaps.]
  #part("b", m: 1)[A classmate writes #k("jump == \"Y\"") in the Java. Java refuses the program before it runs. \ Which two types was it asked to compare? #blank(w: 22mm) and #blank(w: 22mm)]
]
#Q(7, parts: true)[
  A helper's version ends with #k("return level"). The helper tests it with one log, #k("YYNYYY"), gets 3, and says: tested, so it is correct.
  #part("a", m: 1)[Why like that? Why does this log give the right answer? #ln(1)]
  #part("b", m: 2)[A log of two jumps catches the bug: #blank(w: 14mm). It returns #blank(w: 9mm), and the rules say #blank(w: 9mm).]
]

#v(1fr)
#tint-note([Lift joke])[A lift is a debugger. It goes one floor at a time, and everybody inside watches the number.]

#page-end()
#land(3)
#Q(8, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + horizon),
    [Hopscotch at the void deck: nine squares in chalk, and a stone on square 4. The player hops on every square but the stone's, up to square 9, and then turns round. The program prints the hops, and no error message.],
    court())
  #v(0.3mm)
  #grid(columns: (62mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    listing(D.py_hop, lang: "python", size: 7.6pt),
    {
      set text(size: 9.4pt)
      table(columns: (1fr, 22mm, 28mm), rows: (5.6mm,) + (6.2mm,) * 3, align: center + horizon, inset: (x: 3pt, y: 2pt),
        ..thead([`square`, when line 3 tests it], [line 3 says], [printed next]),
        given("7"), hand(size: 9.6pt)[True], hand(size: 9.6pt)[hop 7], given("8"), [], [], given("9"), [], [])
      v(-1.4mm)
      part("a", m: 1)[Fill in the table for the end of the run.]
    })
  #part("b", m: 1)[The screen should also show #blank(w: 15mm). Correct line #blank(w: 8mm): #blank(w: 42mm)]
  #part("c", m: 1)[By mistake, line 6 is indented and stands inside the `if`. Three hops appear, and the program never ends. `square` stays at #blank(w: 8mm), because #blank(w: 62mm)]
]
#Q(9, parts: true)[
  A classmate finds stepping slow: for the log #k(E.long_log), the mended function runs #E.long_steps lines. The classmate tries another way: one breakpoint, on line 9, and a look at `level` at each pause.
  #part("a", m: 1)[The program pauses #blank(w: 9mm) times. At the pauses, `level` is #blank(w: 9mm) and then #blank(w: 9mm).]
  #part("b", m: 1)[At the first pause, the classmate steps on. Line 9 runs, and then lines #blank(w: 9mm), #blank(w: 9mm) and #blank(w: 9mm).]
  #part("c", m: 1)[With helper A's bug of question 2, the same breakpoint pauses #blank(w: 9mm) times for this log, \ because #blank(w: 96mm)]
]
#Q(10, parts: true)[
  Work back from the screen. A helper changed one line of the mended function, added #k(E.print_line) as the last line of the loop, and ran the log #k("YYNY").
  #v(0.3mm)
  #grid(columns: (27mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    screen(("Y 1 1", "Y 2 2", "N 2 0", "Y 3 3"), size: 7.8pt, label: [THE SCREEN]),
    {
      part("a", m: 1)[The first wrong row is row #blank(w: 9mm). By the rules it says #blank(w: 20mm)]
      part("b", m: 1)[The helper changed line #blank(w: 9mm). It now says #blank(w: 40mm)]
    })
  #part("c", m: 1)[The program returns 3. The `return` line hands that value back. Is that line at fault? Why? #ln(1)]
]
#sec([Jio a friend], [set your own question], note: [Work out the answer first. Then swap books and mark each other's answers.])
Sabo one line of the mended function. Give your friend two logs, and what your version returns for each. Your friend names the line.
#jio-box(q-lines: 2, a-lines: 1)

#page-end()
#land(4)
#Q(11, parts: true)[
  The block also counts the falls of a turn. The rope falls when a miss sends it down from level 1 or higher. A miss at level 0 is not a fall: the rope is at the ankles already. This function should give the number of falls. It raises no error.
  #v(0.3mm)
  #pad(right: -9mm, grid(columns: (66mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    {
      listing(D.py_falls, lang: "python", title: "The falls in Python", size: 7.4pt)
      v(-1.2mm)
      trace(("Y", "N", "N", "Y"), ([jump], [level], [count]), (14mm, 17mm, 17mm), row: 6.2mm)
    },
    {
      listing(D.jv_falls, lang: "java", title: "The falls in Java", size: 7.4pt)
      v(-1.2mm)
      pad(right: 9mm, {
        part("a", m: 3)[Trace the function for the log #k("YNNY"). Complete the table on the left, one row for each pass of the loop, and state what the function returns. #h(2mm) #blank(w: 12mm)]
      })
    }))
  #part("b", m: 2)[Identify the first row of your table that differs from the rules, and explain the difference. #ln(2)]
  #part("c", m: 2)[Describe how a breakpoint on line 8 would show this error, with no change to the program. #ln(2)]
  #part("d", m: 2)[State the shortest log for which the function gives a wrong answer, and write line 7 as it should be, in Python or in Java. #ln(2)]
]

#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(3)[The block tests #k("highest") with two logs: #k("YYY") and #k("YYNYYY"). Three bugs pass both tests: the gecko's of question 5, the helper's of question 7, and #k("best = 1") on line 3. Zhng the test: add two logs that catch all three, and write what each should return.][#ln(2)]
#K(9)[After the fix, the function passes every test that the block wrote. Can the block say that it is correct for every log? A turn of ten jumps can go 1,024 ways, and a turn can have any length.][#ln(2)]

#page-end()
#sec([Knock next door], [one more door])
#K(10)[A question asks how a breakpoint helps to find a logic error, for 2 marks. Which answer earns both marks? #blank(w: 10mm) #h(1mm) Underline the words that earn each mark.][
  #v(0.8mm)
  #grid(columns: (0.8fr, 1.2fr), column-gutter: 5mm, align: (left + top, left + top),
    slip("A")[It stops the program, so that you can see what is wrong.],
    slip("B")[The program pauses at a chosen line. The programmer reads the variables there, and compares them with the values that the rules give.])
]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([The bug is on the line where the wrong value shows.], [A breakpoint ends the program.], [When a test passes, the function is correct.])

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B1.1.4")[A flowchart is traced with the same kind of table. What does one row of a trace table hold?][#ln(1)]
    M("B2.1.3")[Next door, a traceback named the line where the program stopped. Why is the fault not always on that line?][#ln(1)]
    M("B2.4.2")[A program of 64 lines ends with a wrong value. A print in the middle shows which half holds the first wrong line. At most, #blank(w: 9mm) prints find that line.]
    M("B2.3.4")[In \#03-04, programs have many functions. A debugger can then step over a call, or step into it.]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(3mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      The rope of zero point is a chain of rubber bands, about 4 metres long. Jumpers shout "zero point" as they go. Some call the game yeh-yeh. The scoring here is one block's house rules: ask at home how they played it.
    ]
  })

#sec([Lobang], [exam tips])
- In a trace table, write every row, also a row in which nothing changes.
- For a breakpoint, say where it goes, what you read there, and what you compare it with.
- To correct an error, give the line number and the whole line as it should be.

#v(1fr)
#next-door-line[Bring your trace tables. The problem set mixes all four flats.]
]

#let key = keyplan(
  doors-note: [Door 9 opens here for the first time. With it, these four flats have shown all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, both worked examples, Your turn, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 14 minutes.
    ]
    kp([Play it out], [before the examples])[Mark levels 0 to 5 on the board. One pupil is `level` and one is `best`, each with a small board. A caller reads a log, one jump at a time, and the two may do only what lines 1 to 7 say. At the first miss, nobody may tell `level` to change. The class will object, and what it objects to is the bug. Then hand out lines 8 and 9.]
    kp([Two speeds], [same flat])[*More time:* fill in the first trace table aloud, one pupil for each column, before the class reads it. \ *Flying:* in the Java of question 6, a classmate leaves the spaces out: #k("System.out.println(jump + level + best);"). For the first jump of #k(E.log) the screen shows 91. Why?]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
