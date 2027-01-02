// Blk 5 #01-03: handling exceptions. Its plan is blueprint/maps/b2-0103.json, and its listings and messages come
// from code/make_b2_0103_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.1.3", compact: true)
#let D = json("../gen/b2-0103.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a text as a program gets it, between its quote marks
#let q(s) = box(raw("\"" + s + "\""))
// a file as it was typed: a sheet with a number beside each line
#let sheet(rows, title: "packets.txt", w: 27mm, row-h: 4.3mm, size: 8.8pt) = box(width: w, stroke: 0.7pt + ink, radius: 2pt, clip: true, fill: white, {
  block(width: 100%, fill: wall, inset: (x: 5pt, y: 2.8pt), below: 0pt, cond(title, weight: 700, size: 7.2pt, track: 0.03em))
  block(width: 100%, inset: (x: 4pt, top: 2.4pt, bottom: 3pt), above: 0pt,
    grid(columns: (4.4mm, 1fr), rows: (row-h,) * rows.len(), column-gutter: 2.2mm, align: (right + horizon, left + horizon),
      ..rows.enumerate().map(((i, r)) => (text(font: "Fira Mono", size: 6.4pt, fill: concrete, str(i + 1)), text(size: size / 0.848, raw(r)))).flatten()))
})
// what the screen shows: white on dark. The pieces named in lit-up are set in a bright colour.
#let screen(rows, size: 7.4pt, lit-up: (), w: 100%, label: none) = block(width: w, fill: ink, radius: 2pt, inset: (x: 7pt, y: 5pt), breakable: false, {
  let paint(row) = {
    let pieces = ((row, false),)
    for t in lit-up {
      let found = ()
      for (s, on) in pieces {
        if on or not s.contains(t) { found.push((s, on)) } else {
          let bits = s.split(t)
          for (i, b) in bits.enumerate() {
            if b != "" { found.push((b, false)) }
            if i < bits.len() - 1 { found.push((t, true)) }
          }
        }
      }
      pieces = found
    }
    pieces.map(((s, on)) => text(size: size / 0.848, weight: if on { 700 } else { 500 }, fill: if on { lit } else { white }, raw(s))).join()
  }
  if label != none { cond(label, weight: 700, size: 6.8pt, fill: rgb("#cfcfcf"), track: 0.08em); v(-5.4pt) }
  stack(spacing: 3.2pt, ..rows.map(paint))
})
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
// a table of two halves, side by side
#let half(cols, heads, rows, h: 6mm) = table(columns: cols, rows: (auto,) + (h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)

#let pages = flat-pages[
#opener(
  before: (("B2.1.1", [data types]), ("B2.3.3", [loops])),
  story: [The site crashes a calculator, in lesson B2.1.3.],
  agak: [After the festive visits, a boy of seven has some packets with money in them. He types each amount into a file, one packet on a line. A program will add the lines.

    #grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
      sheet(D.file),
      block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
        set text(size: 9.4pt)
        cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
        h(3mm)
        text(size: 8.2pt, fill: soft-ink)[Come back after the first worked example.]
        v(-1.6mm)
        grid(columns: (1fr, auto), row-gutter: 0.7mm, align: (left + bottom, right + bottom),
          [(a) How much did the boy get?], [\$ #blank(w: 13mm)],
          [(b) Which line stops the program?], [file line #blank(w: 13mm)],
          [(c) What is its total at that moment?], [\$ #blank(w: 13mm)])
      }))])

#sec([Like this], [one bad line stops everything], note: [The line numbers are for the questions.])
The six lines of the file are in a list. `int` cannot read the third one, so Python *raises an exception*. Nothing handles it, so the program stops.
#v(-0.4mm)
#grid(columns: (82mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
  listing(D.py_plain, lang: "python", title: "Python", size: 7.6pt, mark: (4,)),
  {
    screen(D.plain.message, size: 7.2pt, lit-up: ("line 4", "ValueError", "'$20'"), label: [THE SCREEN])
    v(-1.5mm)
    screen((D.java_says,), size: 7.2pt, label: [JAVA STOPS TOO, AND SAYS])
  })
#v(-0.4mm)
#text(size: 9.4pt)[Read the message from its last line: the *type* of the exception, then the text that `int` could not read. Above it: *line 4* of the program, where it stopped. The total so far, 18, is lost.]

#sec([Like this], [try, except, finally], note: [Lines 1 to 11 do the same jobs in both languages.])
Now the risky line stands inside a `try`. If it fails, the program jumps to the `except` part, counts one more skipped line, and goes on with the next line of the file. The `finally` part runs each time.
#v(-0.4mm)
#grid(columns: (78.5mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
  listing(D.py_careful, lang: "python", title: "Python", size: 7.2pt, tags: ("6": 1, "8": 2, "10": 3)),
  listing(D.jv_careful, lang: "java", title: "Java", size: 7.2pt, tags: ("6": 1, "8": 2, "10": 3)))
#v(-0.8mm)
#block(width: 100%, fill: ink, radius: 2pt, inset: (x: 7pt, y: 4.2pt), grid(columns: (auto,) + (1fr,) * 6 + (auto,), column-gutter: 2mm, row-gutter: 2.4pt, align: (left + horizon,) + (center + horizon,) * 7,
  grid.cell(rowspan: 2, cond([BOTH PRINT], weight: 700, size: 7.2pt, fill: white, track: 0.08em)),
  ..range(6).map(i => cond("file line " + str(i + 1), weight: 500, size: 6.4pt, fill: rgb("#cfcfcf"))), cond([at the end], weight: 500, size: 6.4pt, fill: rgb("#cfcfcf")),
  ..D.careful.prints.map(p => mono(p, size: 8.4pt, weight: 500, fill: white))))

#page-end()
#sec([Your turn], [fix one line, run again], note: [Use the two worked examples.])
The boy changes line 3 of the file to `20`, and runs both programs again.
#v(-0.6mm)
#grid(columns: (auto, auto), column-gutter: 10mm, row-gutter: 0.6mm, align: left + bottom,
  [The first program stops at line #blank(w: 10mm) of the file.], [By then, its `total` is #blank(w: 12mm).],
  [The second program ends with a total of #blank(w: 12mm).], [Its last line says #blank(w: 26mm).])

#sec([Die die must know], [three facts], note: [The numbers are the ones beside the second worked example.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [A failed line jumps.], [When line 6 fails, the rest of the `try` is skipped. Line 7 does not run for that line of the file.]),
    (2, [The type must match.], [#k("except ValueError") catches a `ValueError` only. Another type still stops the program.]),
    (3, [`finally` always runs.], [After a good line, and after a bad line. Question 5 shows one more case.]),
  ).map(((n, a, b)) => block(width: 100%, height: 19.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))
#v(-0.6mm)
#text(size: 9.4pt)[The program says 24, and the boy got \$54. Only `skipped 3` warns him that the total is not complete.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  Write what each call gives, or VE where it raises a `ValueError`. One mark for each letter.
  #v(-0.8mm)
  #grid(columns: (4.6mm, auto, 16mm, 4.6mm, auto, 16mm, 4.6mm, auto, 14mm), column-gutter: 1.6mm, row-gutter: 1mm, align: left + bottom,
    [(a)], k("int(\" 20 \")"), blank(w: 12mm), [(b)], k("int(\"020\")"), blank(w: 12mm), [(c)], k("int(\"-5\")"), blank(w: 12mm),
    [], k("int(\"2 0\")"), blank(w: 12mm), [], k("int(\"20.50\")"), blank(w: 12mm), [], k("int(\"1,000\")"), blank(w: 12mm))
]
#Q(2, parts: true)[
  Four things go wrong for the program that adds the packets. Each is an unexpected *input*, an unavailable *resource*, or an error in the *logic* of the program.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    let kinds = text(size: 8.6pt, fill: soft-ink)[input #h(2.4mm) resource #h(2.4mm) logic]
    half((1fr, 44mm, 34mm), ([what goes wrong], [its kind: circle one], [an exception is raised?]), (
      [A line of the file says `ten`.], text(size: 8.6pt, fill: soft-ink)[#box(outset: (x: 2.2pt, y: 2.4pt), radius: 50%, stroke: 0.9pt + pen)[input] #h(2.4mm) resource #h(2.4mm) logic], hand(size: 9.6pt)[yes],
      [The file is not in the folder.], kinds, [],
      [A line of the file says `-5`.], kinds, [],
      [The loop starts at the second line of the file.], kinds, [],
    ), h: 5.8mm)
  })
  #part("a", m: 2)[Circle the kind of each row, and write yes or no. The first row is done.]
  #part("b", m: 1)[Compare the rows with no exception with the others. Why are they harder to find? #ln(1)]
]
#Q(3, parts: true)[
  A cousin's file has four lines. Line 2 ends with a capital letter O, not a zero. Trace the Python of the second worked example for this file.
  #v(0.2mm)
  #grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
    sheet(D.second_file, title: "cousin.txt", w: 25mm),
    {
      set text(size: 9.4pt)
      table(columns: (25mm, 30mm, 30mm, 30mm), rows: (auto,) + (5.8mm,) * 4, align: center + horizon, inset: (x: 4pt, y: 2.6pt),
        ..thead([line of the file], [does line 7 run?], [does line 9 run?], [line 11 prints]),
        [1], hand(size: 9.6pt)[yes], hand(size: 9.6pt)[no], hand(size: 9.6pt)[50], [2], [], [], [], [3], [], [], [], [4], [], [], [])
      v(-1.2mm)
      [The last line prints #blank(w: 34mm)]
    })
  #part("a", m: 2)[Fill in the table and the last line.]
  #part("b", m: 1)[Which line of the file is wrong but raises no exception? What must the program test? #ln(1)]
]

#page-end()

#land(2)
Questions 4 to 7 change the Python of the second worked example. The file is the boy's again.
#Q(4, parts: true)[
  A classmate puts the whole loop inside one `try`.
  #v(0.3mm)
  #grid(columns: (82mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_outside, lang: "python", size: 7.6pt),
    {
      part("a", m: 1)[The program prints #blank(w: 22mm).]
      part("b", m: 1)[The loop never reaches #blank(w: 10mm) lines of the file.]
      part("c", m: 1)[When is this place for the `try` the better one? #ln(2)]
    })
]
#Q(5, parts: true)[
  A helper changed one word of the Python. Now the program stops, and the screen shows this:
  #v(0.2mm)
  #grid(columns: (96mm, 1fr), column-gutter: 5mm, align: (left + top, left + horizon),
    screen(("10", "18", "18", D.plain.message.last()), size: 7.2pt),
    part("a", m: 1)[The helper changed line #blank(w: 10mm).])
  #part("b", m: 1)[The third number came from line #blank(w: 10mm), when the program was already failing. What does this show about `finally`? #ln(1)]
  #part("c", m: 1)[Without lines 10 and 11, the screen would show #blank(w: 10mm) numbers before the message.]
]
#Q(6, parts: true)[
  Java does the same jobs with other words: #h(1.5mm) `catch` #h(2.5mm) `finally` #h(2.5mm) `NumberFormatException` #h(2.5mm) `parseInt`
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (46mm, 1fr), rows: (auto,) + (6.6mm,) * 3, align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([Python], [Java]),
      k("amount = int(line)"), [#k("int amount = Integer.")#blank(w: 17mm)#k("(line);")],
      k("except ValueError:"), [#k("}") #blank(w: 14mm) #k("(")#blank(w: 42mm) #k("e) {")],
      k("finally:"), [#k("}") #blank(w: 15mm) #k("{")])
  })
  #part("a", m: 2)[Fill in the four gaps.]
  #part("b", m: 1)[A file has two lines, #q("10") and #q(" 8 "). Python ends with #k("skipped 0"). Java's `parseInt` takes no spaces, so the Java ends with #blank(w: 28mm).]
]

#Q(7, parts: true)[
  A helper finds lines 8 and 9 fussy, and writes #k("except:") and `pass` in their place. An `except` with no type catches every exception, and `pass` does nothing.
  #part("a", m: 1)[The last line of the screen now says #blank(w: 30mm).]
  #part("b", m: 1)[Next, the helper mistypes line 7 as #k("total = total + amout"). \ Now all six numbers on the screen are #blank(w: 10mm).]
  #part("c", m: 1)[No message appears for the misspelt name. Why like that? What should line 8 name? #ln(1)]
]

#v(1fr)
#tint-note([Lift joke])[The lift tries to close its doors. Except when a neighbour runs up. Finally, it closes them anyway.]

#page-end()
#land(3)
#Q(8)[
  A tin of sweets waits for the children who visit. Trace the program three times, and write what the screen shows. One mark for each letter.
  #v(0.3mm)
  #grid(columns: (70mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_sweets, lang: "python", size: 7.6pt),
    {
      set text(size: 9pt)
      grid(columns: (1fr, 1fr, 1fr), column-gutter: 3.5mm, align: left + top,
        ..(
          ([a], [RUN 1], [as it is printed]),
          ([b], [RUN 2], [line 2 is #k("children = 0")]),
          ([c], [RUN 3], [line 2 is #k("children = \"five\""), and line 5 raises a `TypeError`]),
        ).map(((n, a, b)) => {
          [(#n) #h(0.6mm) #cond(a, weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)]
          linebreak()
          box(height: 12.6mm, align(top, { set par(leading: 0.45em); text(size: 8.4pt, b) }))
          ln(4)
        }))
    })
]
#Q(9, parts: true)[
  A booking form asks: how many people? One person types #k("10 pax"). On many forms, pax means persons. Two ways to read the text:
  #v(0.3mm)
  #grid(columns: (67mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    {
      listing(D.py_way_1, lang: "python", size: 7.6pt)
      v(-1.6mm)
      listing(D.py_way_2, lang: "python", size: 7.6pt)
    },
    {
      set text(size: 9.4pt)
      half((1fr, 30mm, 30mm), ([the text], [way 1 gives], [way 2 gives]), (
        q("10"), hand(size: 9.6pt)[10], hand(size: 9.6pt)[10], q(" 10"), [], [], q("10 pax"), [], [], q("-2"), [], []), h: 5.8mm)
      part("a", m: 2)[Fill in the table. Write T where the way answers #k("Type a number.")]
      part("b", m: 1)[Like that also can? One way lets a booking for −2 people through. Which way? What must it test as well? #ln(1)]
    })
]
#Q(10, parts: true)[
  Work back from each message to its cause.
  #part("a", m: 1)[#k(D.messages.at(0).says) #h(1mm) came from #k(D.messages.at(0).code.last()). The list holds the three winners of the block's sack race, so its last position is #blank(w: 10mm).]
  #part("b", m: 1)[#k(D.messages.at(1).says) \ The folder has `packets.txt`. The name in the program has no #blank(w: 10mm).]
  #part("c", m: 1)[#k(D.messages.at(2).says) #h(1mm) came from #k(D.messages.at(2).code.last()). A dinner bill is shared, and `people` was #blank(w: 10mm).]
]
#sec([Jio a friend], [set your own question], note: [Work out the answer first. Then swap books and mark each other's answers.])
Turn the dial of question 3: write a file of four lines, with one line that the program cannot read. Your friend writes the totals that the screen shows.
#jio-box(q-lines: 2, a-lines: 1)

#page-end()
#land(4)
#Q(11, parts: true)[
  The cousins want their average packet, in whole dollars.
  #v(0.3mm)
  #pad(right: -9mm, grid(columns: (71mm, 1fr), column-gutter: 3mm,
    listing(D.py_average, lang: "python", title: "The average in Python", size: 7.2pt),
    {
      listing(D.jv_average, lang: "java", title: "The average in Java", size: 7.2pt)
      v(-1.6mm)
      text(size: 8.6pt, fill: soft-ink)[In Java, `main` makes the same two lists and has the same three calls as lines 12 to 16 of the Python.]
    }))
  #part("a", m: 2)[Identify the two lines of the Python function that can raise an exception, and state when each one does. #ln(2)]
  #part("b", m: 2)[State, in order, what the program prints before it stops. #ln(1)]
  #part("c", m: 3)[The program stops during the call on line 15. State the type of the exception in Python, and explain why the `except` on line 8 does not catch it. #ln(3)]
  #part("d", m: 2)[Outline a change to `average`, so that a list with no amount gives the answer 0. #ln(2)]
]

#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(3)[Test the second worked example at its edges. (a) The file is empty: #k("lines = []"). What does the screen show? (b) Write a file of three lines that ends with a total of 0 and #k("skipped 3").][#ln(2)]
#K(4)[The boy sees 24 and #k("skipped 3"). He got \$54. Does the program work for him? Zhng the `except` part: what should it print, so that he can fix the file himself?][#ln(2)]

#page-end()
#sec([Knock next door], [one more door])
#K(5)[Before the festive season, a bank takes bookings for new banknotes online. One night's file has 5,000 bookings, and about 1 line in 100 cannot be read. The boss says: "Leave the handler out. When the program stops, somebody fixes the line and runs it again." Can or not? About how many times must somebody fix and run?][#ln(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([After the `except` part runs, the program goes back and finishes the `try`.], [#k("except ValueError:") catches every exception.], [The `finally` part runs only when an exception was raised.])

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.3.4")[A doorbell interrupts you. You answer it, and then go back to your work. An exception also makes a program leave its work for a handler. Name one way in which the two differ.][#ln(1)]
    M("B2.1.1")[#k("int(\"20.50\")") raises a `ValueError`. Which function reads this text? #blank(w: 16mm)]
    M("B2.1.2")[The boy's file says `$20`. Write one line that takes the `$` off, so that `int` can read the rest.][#ln(1)]
    M("B2.5.1")[On Level 5 the lines come from a real file. A file that was opened must be closed, whatever happens: `finally` is the place.]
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
      Red packets at Chinese New Year, green packets at Hari Raya. The green packet is believed to be the newer custom, shaped by the red one. Before it, children were given sweets and coins.
    ]
  })

#sec([Lobang], [exam tips])
- Trace a `try` with a finger. At the line that fails, jump to the `except` part, and do not go back.
- Name the exception that you expect. An `except` with no type hides your own mistakes too.
- In an answer, say what the handler does for the user, not only that it handles the error.

#v(1fr)
#next-door-line[No error, and a wrong answer.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#01-01, \#01-02 and \#01-04. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the two worked examples, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 14 minutes.
    ]
    kp([Play it out], [before question 3])[Six pupils hold the six lines of the boy's file on cards. One pupil is the program, and walks along the row with the total on a small board. At a card that `int` cannot read, the class calls out the name of the exception. The program steps to the `except` corner, adds 1 to `skipped`, and may not go back to that card. After every card, good or bad, it touches the `finally` wall and says the total.]
    kp([Two speeds], [same flat])[*More time:* trace the second worked example aloud for the boy's file, with a finger on lines 6, 7, 9 and 11. \ *Flying:* in Java, #k("new Scanner(new File(\"packets.txt\"))") does not compile until the program catches `FileNotFoundException` or declares it. Why might a language insist on a handler?]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
