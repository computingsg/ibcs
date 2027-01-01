// Blk B3 #02-05: design patterns. Its plan is blueprint/maps/b3-0205.json, and its listings, its class diagram and
// the lines that the two languages give come from code/make_b3_0205_data.py, which runs the printed code.
#import "../flat.typ": *
#import "../uml.typ": class-box, class-diagram, link-sample
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B3.2.5")
#let D = json("../gen/b3-0205.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let cl(s, size: 7.4pt, lang: "python") = box(text(size: size / 0.848, raw(s, lang: lang)))
// lined paper for code whose numbers go on from `first`: two of them side by side hold a class in Java
#let code-rows(rows, first: 1, gap: 6.2mm) = block(width: 100%, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  for i in range(rows) {
    block(width: 100%, height: gap, above: 0pt, below: 0pt, stroke: (bottom: if i < rows - 1 { 0.45pt + rule-grey } else { none }), {
      place(left + horizon, dx: 1.6mm, text(font: "Fira Mono", size: 6.6pt, fill: concrete, if first + i < 10 { " " } + str(first + i)))
      place(left + top, dx: 8mm, line(length: gap, angle: 90deg, stroke: 0.6pt + rule-grey))
      for j in range(1, 5) {
        place(left + top, dx: 8mm + j * 9mm, line(length: gap, angle: 90deg, stroke: (paint: rule-grey, thickness: 0.45pt, dash: (0.8pt, 2pt))))
      }
    })
  }
})
// statements with numbers, as a run prints them
#let run(lines, size: 7.2pt, width: 100%, title: "The run") = listing(lines, lang: "python", title: title, size: size, width: width)
// somebody speaks: a candidate in the exam hall, or a program after the shop has closed
#let says(who, body) = block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, top: 5pt, bottom: 6pt), {
  set text(size: 9.3pt)
  set par(leading: 0.56em)
  block(below: 1.5mm, cond(upper(who), weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
  body
})
// what Java writes in another way, for the observer
#let java-table = {
  let says = ([lists the methods of every watcher], [promises to have those methods], [an empty list for watchers only])
  set text(size: 9.2pt)
  table(columns: (33mm, 85mm, 1fr), align: left + horizon, inset: (x: 3.4pt, y: 3.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([Python], [Java], [what the Java line does]),
    ..D.in_java.slice(2).enumerate().map(((i, row)) => (if row.at(0) == "" { text(fill: concrete)[no line] } else { cl(row.at(0), size: 6.9pt) }, cl(row.at(1), size: 6.9pt, lang: "java"), says.at(i))).flatten())
}

#let pages = flat-pages[
#opener(
  before: (("B3.2.3", [abstract classes and interfaces]), ("B3.2.2", [one call, many kinds]), ("B3.1.3", [static members])),
  story: [The site names the three patterns, in lesson B3.2.5.],
  agak: [The row has grown, and so has the technician’s program. Three of its problems are so common that each answer has a name: a *design pattern*. Every part of the program must write the day’s coins into *one book*. A word on the order form must become *the right kind of machine*. When the claw gives away its last prize, *whoever asked* must be told.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back at the foot of this page.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 2.8mm, align: (left + bottom, right + bottom),
        [(a) Five calls of #k("Ledger.get()"). `Ledger` objects made: 1, 5 or 6?], blank(w: 14mm),
        [(b) The form says #k("chair"). Does the caller write the name `Chair`?], blank(w: 14mm),
        [(c) Can Python stop a helper from making a second book?], blank(w: 14mm))
    })])

#sec([Like this], [one book, and one workshop], note: [Two patterns that look after how objects are made.])
Each machine counts its own coins, and the shop wants one total. So every part of the program must reach the same `Ledger` object: a *singleton*. And only `Workshop` knows how each kind of machine is built: a *factory*.
#v(-0.4mm)
#grid(columns: (76mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  {
    listing(D.py.Ledger, lang: "python", title: "Python: one book for all", size: 7.6pt, tags: D.tags.ledger)
    v(-1.2mm)
    run(D.one.use, size: 7.2pt, title: "Two machines write")
    v(-1.4mm)
    small-note[It prints #k(D.one.out): both amounts are in one object.]
  },
  {
    listing(D.py.Workshop, lang: "python", title: "Python: a word becomes a machine", size: 7.6pt, tags: D.tags.workshop)
    v(-1.2mm)
    run(D.two.use, size: 7.2pt, title: "The caller")
    v(-1.4mm)
    small-note[It prints #k(D.two.out). The caller holds a `Machine` and presses it, and the chair’s own #k("press()") runs. In Java the first line is #k("Machine m = Workshop.build(\"chair\", \"M3\");") and #k("build") compares texts with #k("kind.equals(\"ride\")").]
    v(0.4mm)
    set text(size: 9.6pt)
    [#num(4) #k("build") is the only place that names `Ride`, `Claw` and `Chair`. It is static too.

     #num(5) A word that it does not know gives #k("None") (Java: #k("null")).]
  })
#v(-0.6mm)
#{
  set text(size: 9.6pt)
  grid(columns: (1fr, 1fr, 1fr), column-gutter: 5mm, align: left + top,
    [#num(1) `__only` is static: the class keeps it, and no object does. It starts as #k("None").],
    [#num(2) At the first call of #k("get()") there is no book yet. One is made and kept.],
    [#num(3) Every call returns that one book. Nobody outside the class writes #k("Ledger()").])
}
#v(-0.2mm)
#small-note[*Java closes the door.* Its `Ledger` has the constructor #k("private Ledger() { }"), so #k("new Ledger()") in any other class is refused when the program is compiled. Python has no such word. There the pattern is an agreement: everybody calls #k("Ledger.get()").]

#page-end()
#sec([Like this], [the claw tells whoever asked], note: [A subject keeps a list of watchers and tells each one.])
The technician wants a message when the claw is empty, the shop owner wants a sign on the shutter, and next month somebody else will ask. So the claw names nobody: `Machine` gets a list, #k(D.list_line), and two methods. In this *observer* pattern the claw is the *subject*, and the phone and the sign are its *watchers*: the pattern’s *observers*.
#v(-0.4mm)
#grid(columns: (99mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  {
    listing(D.py.machine_new, lang: "python", title: "Python: new in Machine", size: 7.2pt, tags: D.tags.machine, start: D.starts.machine_new)
    v(-1.2mm)
    listing(D.py.claw_press, lang: "python", title: "Python: press() of Claw", size: 7.2pt, tags: D.tags.press, start: D.starts.claw_press)
  },
  {
    set text(size: 9.6pt)
    [#num(1) #k("subscribe") puts a watcher on the list.

     #num(2) #k("announce") tells every watcher on the list, in the order in which they subscribed.

     #num(3) The claw announces when its last prize has gone. It does not know who listens.]
    v(0.2mm)
    run(D.three.use, size: 7.2pt, title: "One prize, three coins")
  })
#v(-0.6mm)
#grid(columns: (122mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py.watchers, lang: "python", title: "Python: two watchers", size: 6.9pt, tags: D.tags.watchers),
  {
    set text(size: 9.6pt)
    [#num(4) A watcher is any object with #k("update(label, news)"). Each does its own thing with the news.]
    v(0.6mm)
    small-note[The run prints #D.three.out.map(x => k(x)).join([, ], last: [ and ]). The two lines in the middle come before #k("prize"): #k("press()") announces before it returns.]
    v(0.6mm)
    small-note[In Java the list holds `Watcher` objects. `Watcher` is an *interface*: a list of methods that a class promises to have.]
  })
#v(-0.4mm)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  class-diagram(D.diagram.rows, D.diagram.boxes, links: D.diagram.links, size: 6.8pt, gap-x: 22mm, gap-y: 5mm),
  small-note[The dashed line with a hollow triangle #link-sample("implements") reads “promises to have the methods of”. The hollow diamond of flat \#02-04 fits: watchers are handed in. The other boxes show names only.])
#v(-0.2mm)
#java-table

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Singleton: one object for the whole program.], [The class keeps it in a static attribute and hands it out through a static method, which makes it at the first call.]),
    ([Factory: one method builds the right kind.], [It turns a word into an object and returns it as the parent type. A new kind changes one place.]),
    ([Observer: a subject tells its watchers.], [It keeps a list and tells each watcher in turn. It knows only that each one has #k("update").]),
  ).map(((a, b)) => block(width: 100%, height: 23.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Statements are in Python. Java writes #k("Ledger.get().getTotal()") and so on.])
#land(1)
#Q(1, parts: true)[
  The constructor of `Ledger` now ends with #k(D.q1.new_line). Then these statements run.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (60mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      run(D.q1.use, size: 7.2pt, title: "Python"),
      {
        set text(size: 9.2pt)
        ruled((19mm, 1fr, 20mm, 13mm), ([statement], [#k("__only") is #k("None") at its start?], [books so far], [total]),
          ([2], [], [], [], [3], [], [], [], [4], [], [], []), row-h: 5.2mm, first: center)
      }))
  #part("a", m: 2)[Fill in the table. Its last two columns show the end of each statement.]
  #part("b", m: 1)[Every line that the program prints, in order: #blank(w: 26mm) #h(1mm) #blank(w: 26mm) #h(1mm) #blank(w: 26mm)]
]
#Q(2, parts: true)[
  A part-time helper, who has not read the first example, writes these statements.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (92mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      run(D.q2.use, size: 7.2pt, title: "Python"),
      part("a", m: 1)[Python runs all four statements. Statement 4 prints #blank(w: 22mm)]))
  #part("b", m: 1)[Java, with #k(D.q2.java) #h(2mm) #tick-box #h(1mm) compiles #h(2mm) #tick-box #h(1mm) does not compile]
  #part("c", m: 1)[The word in Java’s `Ledger` that decides part (b): #blank(w: 20mm) \ Statement 2 as it should be, in Python or Java: #blank(w: 50mm)]
]
#Q(3, parts: true)[
  The shop owner’s new order form has three words. The new machines get labels from M20.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (88mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      {
        run(D.q3.use, size: 7.2pt, title: "Python")
        v(-1.4mm)
        small-note[With a coin, a ride’s #k("press()") returns its tune.]
      },
      {
        part("a", m: 1)[The three lines that it prints: \ #blank(w: 30mm) #h(1mm) #blank(w: 30mm) \ #blank(w: 30mm)]
        part("b", m: 1)[During the run, #k("build") makes #blank(w: 9mm) objects and #blank(w: 9mm) classes.]
      }))
  #part("c", m: 1)[Of the names `Ride`, `Claw` and `Chair`, the seven lines write #blank(w: 12mm). In Java, line 4 begins with the type of #k("m"): #blank(w: 18mm)]
]
#Q(4, parts: true)[
  Last month the claw told one phone, and its own lines named it.
  #block(width: 100%, above: 0.5em, below: 0em, breakable: false, {
    set text(size: 9.2pt)
    table(columns: (27mm, 1fr, 62mm), align: left + horizon, inset: (x: 3.4pt, y: 3pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([], [last month], [now]),
      ..([the constructor], [what is kept], [in #k("press()")]).zip(D.q4.rows).enumerate().map(((i, (what, row))) => (what, cl(row.at(0), size: 6.9pt),
        [#cl(row.at(1), size: 6.9pt)#if i == 1 [ #h(1mm) in `Machine`]])).flatten())
  })
  #part("a", m: 1)[Last month, telling the sign too meant new lines in the class #blank(w: 18mm).]
  #part("b", m: 1)[Now no class changes: the caller gains one line. Write it: #blank(w: 44mm)]
  #part("c", m: 1)[What does `Claw` need from every watcher now? #blank(w: 60mm)]
]

#page-end()
#land(2)
#Q(5, parts: true)[
  A helper tidies #k("get()"). Then the three statements of the first example run again.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (66mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      listing(D.q5.get, lang: "python", title: "Python: the tidied get()", size: 7.2pt, start: D.q5.start),
      {
        part("a", m: 1)[The program prints #blank(w: 14mm).]
        part("b", m: 1)[`Ledger` objects that are made: #blank(w: 9mm) \ Where are the 3 coins now? #blank(w: 34mm)]
      }))
  #part("c", m: 1)[The line that the helper took out, in Python or Java: #blank(w: 64mm)]
]
#Q(6, parts: true)[
  A pen slips on the order form. The program stops at statement 3.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (66mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      {
        run(D.q6.use, size: 7.2pt, title: "Python")
        v(-1.4mm)
        small-note[Python says #k(D.q6.python_says). \ Java says #k(D.q6.java_says). Neither names the form.]
      },
      {
        part("a", m: 1)[Before it stops, the program prints #blank(w: 18mm).]
        part("b", m: 1)[The statement with the mistake: #blank(w: 9mm) \ What #k("build") gave back: #blank(w: 18mm)]
        part("c", m: 1)[Before it presses, a caller can test what it got, in Python or Java: #k("if") #blank(w: 36mm)]
      }))
]
#Q(7, parts: true)[
  #part("a", m: 3)[A tally counts how often the claws run empty, and prints nothing. Fill in the three gaps of the Java class.
    #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
      grid(columns: (66mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
        listing(D.q7.py, lang: "python", title: "Python", size: 6.9pt),
        listing(D.q7.jv, lang: "java", title: "Java, with three gaps", size: 6.9pt)))]
  #part("b", m: 1)[Two claws, M2 and M24, hold one prize each, and one tally watches both. After three coins and three presses each, #k("tally.get_count()") gives #blank(w: 9mm). #k("update") tells them apart by its #blank(w: 14mm).]
]
#Q(8, parts: true)[
  The technician finds six lines on her screen. Beside them are the caller’s lines, with three gaps.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (50mm, 76mm), column-gutter: 4mm, align: (left + top, left + top),
      listing(D.q8.screen, lang: none, title: "The screen", size: 7.2pt),
      run(D.q8.use, size: 7.2pt, title: "Python: the caller")))
  #part("a", m: 2)[Fill in the three gaps.]
  #part("b", m: 1)[For the last prize, #k("press()") announced #h(1mm) #tick-box #h(1mm) before #h(2mm) #tick-box #h(1mm) after #h(1mm) it returned.]
]

#page-end()
#land(3)
#Q(9, parts: true)[
  At home there is one TV remote, and the whole family presses the same one. Its class `Remote` is built like `Ledger`: #k("Remote.get()") gives the one remote. The rest is written already: a constructor that sets `channel` to 1, #k("press(n)"), which sets the channel to #k("n"), and #k("get_channel()").
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (72mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      code-rows(8, gap: 5mm),
      {
        part("a", m: 3)[Write the static attribute of `Remote` and its method #k("get()"), in Python or in Java. In Java, close the constructor too.]
        part("b", m: 1)[A sister runs #k("Remote.get().press(5)"), and then her brother runs #k("Remote.get().press(8)"). Now #k("Remote.get().get_channel()") gives #blank(w: 9mm). Can the remote say who pressed last? #blank(w: 12mm)]
      }))
]
#Q(10, parts: true)[
  Kueh tutu is a small steamed rice cake with a filling. At the stall a customer says #k("peanut") or #k("coconut"). Two programs build the cake.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (auto, auto, 1fr), column-gutter: 3.5mm, row-gutter: 2.4mm, align: (left + horizon, left + horizon, left + horizon),
      [*A*], k(D.q10.a), [The stall’s program builds it from the customer’s word.],
      [*B*], k(D.q10.b), [A classmate lets the customer’s own line build it.]))
  #part("a", m: 1)[Today both lines give a peanut cake. The line that names a kind of cake as a class: #blank(w: 9mm)]
  #part("b", m: 1)[Next month a peanut cake is built with the grams of its filling: #k("Peanut(grams)"). Of #D.q10.customers customers’ lines, those that change if all are like A: #blank(w: 9mm) #h(1mm) if all are like B: #blank(w: 9mm)]
  #part("c", m: 1)[Like that also can? One point for line B: #blank(w: 80mm) \ One point against it: #blank(w: 80mm)]
]
#Q(11, parts: true)[
  At a fire drill the school’s alarm sounds once. The classroom lines up at the door, the laboratory turns off its gas, and the canteen shuts its stoves. The alarm knows nothing of gas or stoves.
  #part("a", m: 1)[At the drill, the part of the claw is played by #blank(w: 26mm), and its watchers are #blank(w: 50mm).]
  #part("b", m: 1)[A library opens next year. What changes in the alarm? #blank(w: 22mm) #h(2mm) What must the library do, once? #blank(w: 26mm)]
  #part("c", m: 1)[#k("announce") tells its watchers one after another. And the alarm? #blank(w: 50mm)]
]
#Q(12, parts: true)[
  #part("a", m: 2)[Five needs, and three patterns. Tick one box in each row.
    #block(width: 100%, above: 0.5em, below: 0em, breakable: false, {
      set text(size: 9.4pt)
      ruled((1fr, 16mm, 13mm, 15mm, 18mm), ([the need], [singleton], [factory], [observer], [no pattern]),
        ([An exam hall’s one clock, read by every part of the program],
         [A hire form says #k("tent") or #k("fan"): build the right object],
         [Residents who asked are told when the lift works again],
         [The rocket ride counts its plays for the day],
         [Two claws each keep their own number of prizes]).map(x => (x, tick-box, tick-box, tick-box, tick-box)).flatten(), row-h: 5mm)
    })]
  #part("b", m: 1)[When a need takes *no pattern*, what is enough for it? #blank(w: 44mm)]
]

#page-end()
#land(4)
#Q(13, parts: true)[
  Closing time: the shop owner’s program runs. Its classes are those of the examples.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (71mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      run(D.q13.use, size: 6.9pt, title: "Python"),
      {
        part("a", m: 1)[The first line on the screen: #blank(w: 30mm) \ It appears during press #blank(w: 9mm) of the claw.]
        part("b", m: 1)[The phone is on the chair’s list too. Lines that it prints for the chair: #blank(w: 9mm), because #blank(w: 44mm)]
        part("c", m: 1)[The last line on the screen: #blank(w: 14mm)]
      }))
  #part("d", m: 1)[One line number for each pattern: #h(1mm) singleton #blank(w: 9mm) #h(2mm) factory #blank(w: 9mm) #h(2mm) observer #blank(w: 9mm)]
]
#Q(14, parts: true)[
  A prawning pond rents rods by the hour: customers fish for prawns, and a rod’s time is up one hour after it goes out. The pond’s program keeps a `Rod` object for each rod that is out.
  #part("a", m: 3)[One board lists the rods that are out. The cashier’s part of the program and the snack bar’s part must use the same `Board` object. Describe how the singleton pattern makes sure of this. #lines(3, gap: 6.2mm)]
  #part("b", m: 2)[A customer asks for an #k("hourly") rod or a #k("night") rod, and #k("Rods.build(kind)") returns an object of the right class. Outline one advantage of this method for the rest of the program. #lines(2, gap: 6.2mm)]
  #part("c", m: 2)[When a rod’s time is up, the rod must tell every object in its list #k("watchers").
    #grid(columns: (1fr, 70mm), column-gutter: 4mm, align: (left + top, left + top),
      [Each of them has a method #k("update(number, news)"). Construct #k("time_up()") of `Rod` (Java: #k("timeUp()")): every watcher gets the rod’s #k("number") and the news #k("\"time up\"").],
      code-rows(5, gap: 4.9mm))]
  #part("d", m: 3)[The owner’s son says: “Simpler: let each phone ask its rod once a minute whether the time is up.” Evaluate the observer pattern against his way, for this pond. #lines(3, gap: 6.2mm)]
]

#sec([Jio a friend], [set your own question], note: [A need at school or at home that fits one pattern, written without its name.])
#jio-box(q-lines: 1, a-lines: 1)

#page-end()
#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(2)[
  The order form gets a new word: #k(D.d2.word). A pony ride is a `Ride` that plays #D.d2.tune, with #D.d2.seconds seconds for a coin.
][#grid(columns: (84mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    {
      [What #k("Workshop.build") gains, in Python or Java:]
      v(-1.2mm)
      code-rows(3, gap: 4.9mm)
    },
    [Lines of the callers that change: #blank(w: 9mm) \ Two words now build objects of one class. Must a caller know that? #blank(w: 12mm)])]
#K(3)[
  A tester slips a massage chair into the list of #k("claw = Claw(\"M2\", 8)"). Her four statements: #k(D.d3.use.at(1)), then #k(D.d3.use.at(2)), then #k(D.d3.use.at(3)) and #k(D.d3.use.at(4)).
][In Python: is #k("subscribed") printed? #blank(w: 12mm) #h(2mm) Is the technician told before it stops? #blank(w: 12mm) \ In Java, statement 2 #h(1mm) #tick-box #h(1mm) compiles #h(2mm) #tick-box #h(1mm) does not compile. #h(1mm) Why? \ #blank(w: 96mm)]
#K(6)[
  A night owl wins the last prize at three in the morning, and the technician’s phone rings. She wants to leave the list at night, but `Machine` has no way out.
][#grid(columns: (84mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    {
      [Write #k("unsubscribe(watcher)") for `Machine`, in Python or Java.]
      v(-1.2mm)
      code-rows(3, gap: 4.9mm)
    },
    [The sign is always told after her phone. Who decided that? \ #blank(w: 60mm)])]
#K(7)[
  Last time, each programmer who needed one shared object or a list of watchers worked out the answer alone. In 1994 four authors described 23 such answers in one book, each under a name. The idea came from an architect’s book of 1977: 253 named patterns for towns and buildings.
][Lines that `Ledger` and your `Remote` share word for word: all, some or none? #blank(w: 12mm) \ So what does the name “singleton” pass on? #blank(w: 66mm)]
#K(10)[
  An exam asks: “Evaluate the use of the singleton pattern for the shop’s ledger.” [4]
  #v(0.2mm)
  #grid(columns: (1fr, 1fr), column-gutter: 4mm,
    says([Candidate A])[“A good choice. There is only one ledger object, so all the coins go into one total. Any class can reach it through #k("Ledger.get()"), and it is made only when it is first needed.”],
    says([Candidate B])[“One ledger object keeps all the coins in one total, which the shop needs. But any line can write to it, so a wrong total is hard to trace. For one small shop it is still a fair choice.”])
][Marks out of 4: #h(1mm) A #blank(w: 9mm) #h(1mm) B #blank(w: 9mm) #h(3mm) What B has and A lacks: #blank(w: 44mm)]

#sec([Relak one corner], [when zhng goes too far])
#block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), {
  set text(size: 9.4pt)
  set par(leading: 0.56em)
  [A keen helper read about patterns on Monday. By Friday his greeting to the first customer had a singleton that keeps the words, a factory that builds a voice and an observer that tells the voice to speak: #D.relak.lines lines of Python, which print #k(D.relak.says). The technician’s version is #k("print(\"" + D.relak.says + "\")"). Which problem of this flat did the helper have?]
})

#page-end()
#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([In a singleton, every member is static.], [A factory makes new classes while the program runs.], [A subject must know the class of each of its watchers.], [A design pattern is a piece of code to copy into a program.], line-gap: 6.6mm)

#sec([Letterbox], [mail from other flats], note: [The same idea turns up all over the estate.])
#M("B3.1.3")[In `Ledger`, #k("get()") is static and #k("write()") is not. The one that can be called before any `Ledger` object exists: #blank(w: 18mm) #h(2mm) `__only` is kept by the #blank(w: 18mm), not by an object.]
#M("B3.2.2")[#k("announce") has one line that calls #k("update"), and in the run of the claw that line printed in two ways. What chooses the lines that run, and when? #blank(w: 62mm)]
#M("B3.2.3")[A helper wants the workshop to end with #k("return Machine(label)") in place of #k("return None"). With this `Machine` it cannot work. Why? #blank(w: 62mm)]
#M("A1.3.4")[You can check the homework corner of the whiteboard after every period, or the monitor can say when it changes. The observer’s way: #blank(w: 22mm) #h(2mm) A sign that asks the claw “empty?” every minute hears “yes” once in #D.letter.hours hours. It asks #blank(w: 12mm) times and hears “no” #blank(w: 12mm) times.]

#sec([Double confirm], [check before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    set list(marker: tick-box, body-indent: 6pt, spacing: 0.75em)
    [- I marked the stairs with the answers on the site, door code #text(font: "Fira Mono", size: 8.6pt, weight: 700, F.door).
     - I can point to the three parts of a singleton, in both languages.
     - Of my three guesses, #blank(w: 8mm) were right.]
    v(1.6mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 18mm, h: 15mm), chop(F.door, r: 11.6mm),
      text(size: 9pt)[*Colour your window*, here and on the block at the front. Then get the chop. \ Date #blank(w: 24mm)])
  },
  {
    can-table()
    v(-1mm)
    text(size: 9pt)[When all four ticks are in the last column, the flat is yours.]
  })

#sec([Lobang], [exam tips])
- To describe a pattern, give the problem that it answers, its parts and how they work together.
- For “evaluate”, give a gain and a cost, and then a judgement for the case in the question.
- Exam papers say *subclass* and *superclass* for a child class and its parent class, and *observer* for a watcher.

#v(1fr)
#next-door-line[Bring your three patterns: the block party mixes all five flats.]
]

#let key = keyplan(
  doors-note: [Five more on this floor.],
  side: {
    kp([Time], [three lessons and one homework])[
      + Lesson 1: the guesses, the examples, questions 1 to 4.
      + Lesson 2: questions 5 to 9.
      + Homework: questions 10 to 12, marked on the site.
      + Lesson 3: Landing 4 against the clock, then two doors.
    ]
    kp([Play it out], [before question 8])[One learner is the claw, with a list. Others ask to go on it. At “empty” the claw tells each in order, and each does a different thing.]
    kp([Two speeds], [same flat])[*More time:* act out question 1 with a real book. \ *Flying:* door 6, then test the new method.]
    kp([A word on words], [for the teacher])[Many books call this workshop a simple factory. In a Factory Method, child classes choose what is built.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
