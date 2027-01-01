// Blk B3 #02-02: polymorphism. Its plan is blueprint/maps/b3-0202.json, and its listings, its statements, the parts
// of the messages of the two languages and its class box come from code/make_b3_0202_data.py, which runs the printed code.
#import "../flat.typ": *
#import "../uml.typ": class-diagram, link-sample
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B3.2.2", compact: true)
#let D = json("../gen/b3-0202.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// lined paper for code whose numbers go on from `first`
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
#let run(lines, size: 7.2pt, width: 100%, title: "The run", lang: "python") = listing(lines, lang: lang, title: title, size: size, width: width)
#let turns = D.round.turns
// what a press gives, class by class: the family on one card
#let card = {
  let line-of(name, body) = block(width: 100%, above: 0pt, below: 1.5mm, {
    set par(leading: 0.48em, hanging-indent: 3mm)
    [#k(name) #h(1mm) #body]
  })
  block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 6.5pt, top: 5pt, bottom: 4pt), {
    set text(size: 8.8pt)
    block(below: 2.2mm, cond([WHAT A PRESS GIVES], weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
    line-of("Machine")[“nothing”, coin or no coin.]
    line-of("Ride")[“no coin” before its first coin, and its tune after that.]
    line-of("Claw")[“no coin” when every coin is used up. If not: “prize” at each third play while prizes last, and “slip” at the others.]
    line-of("Chair")[“no coin” before its first coin, and “kneads” after that.]
    v(0.4mm)
    small-note[Each kind adds one getter of its own: #k(D.round.own.Ride.at(0).replace("getLeft", "get_left()")), #k(D.round.own.Claw.at(0).replace("getPrizes", "get_prizes()")), #k(D.round.own.Chair.at(0).replace("getMinutes", "get_minutes()")).]
  })
}

#let pages = flat-pages[
#opener(
  before: (("B3.2.1", [overriding]), ("B3.1.4", [objects in a list]), ("B2.2.2", [lists and arrays])),
  story: [The site holds a talent show, in lesson B3.2.2.],
  agak: [Before the shutters go up, the technician walks the row outside the mama shop. She drops a test coin into each machine and presses its button. Her program makes the same round: one loop calls #k("m.press()"), and it never asks what kind `m` is.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after the two worked examples.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, column-gutter: 3mm, align: (left + bottom, right + bottom),
        [(a) The round says #k("m.press()") to a rocket ride, a claw machine and a massage chair. Methods named `press` that run: 1, 3 or 4?], blank(w: 14mm),
        [(b) A new kind of machine joins the row next month. \ Lines of the loop that must change: 0, 1 or all?], blank(w: 14mm),
        [(c) A Java class gets two methods of one name: one takes no value, the other takes a number. How many of the two does Java keep: 0, 1 or 2?], blank(w: 14mm))
    })])

#sec([Like this], [one loop, three answers], note: [One call, and each object answers in its own way.])
#k("rocket"), #k("claw") and #k("chair") are made as in flat \#02-01: a `Ride`, a `Claw` and a `Chair`. Each is a kind of `Machine`.
#v(-0.4mm)
#grid(columns: (102mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  {
    listing(D.round.py, lang: "python", title: "Python: the round", size: 7pt, tags: ("1": 1, "4": 2))
    v(-1.6mm)
    listing(D.round.jv, lang: "java", title: "Java", size: 7pt, tags: ("1": 1, "4": 2))
  },
  card)
#v(-0.6mm)
#{
  set text(size: 9.2pt)
  ruled((12mm, 24mm, 1fr, 1fr, 34mm), ([turn], [`m` names], [#k("m.insert_coin()") runs first the lines of], [#k("m.press()") runs the lines of], [line 4 prints]),
    turns.enumerate().map(((i, t)) => ([#(i + 1)], k(t.at(0)), raw(t.at(2)), raw(t.at(3)), k(t.at(4)))).flatten(), row-h: 5.2mm, first: center)
}
#v(-0.6mm)
#{
  set text(size: 9.6pt)
  grid(columns: (1fr, 1fr), column-gutter: 6mm, row-gutter: 2mm, align: (left + top, left + top),
    [#num(1) The row holds three objects of three classes. Java gives the row a type, #k("Machine[]"): an object may stand in it if it is a kind of `Machine`.],
    [#num(2) Line 4 is written once and runs three times. Each time, the object that `m` names answers with the `press()` of its own class: *polymorphism*, “many forms”.],
    [#num(3) Nobody can tell from line 4 which `press()` will run. The object picks it, as the line runs: the *dynamic* kind. No line asks for the kind of `m`.],
    [#num(4) So a new kind can join next month. Its class writes its own `press()`, and line 1 gets one more name. Lines 2 to 4 do not change by one character.])
}
#v(-0.8mm)
#tint-note([Your turn])[In one round, #k("m.get_label()") runs the lines of #blank(w: 9mm) class, and #k("m.press()") runs the lines of #blank(w: 9mm) classes. \ A second claw machine joins the row. Of lines 2 to 4, the number that must change is #blank(w: 9mm).]

#page-end()
#sec([Like this], [two methods of one name], note: [The other kind of polymorphism.])
A child drops #D.we2.three coins for #D.we2.three plays. Java’s `Machine` gets a second `insertCoin`, which takes a number.
#v(-0.4mm)
#grid(columns: (63mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  listing(D.we2.jv, lang: "java", title: "Java: in Machine", size: 7.2pt),
  {
    set text(size: 9.6pt)
    [Java keeps both: the name is *overloaded*. For each call it picks one by the arguments. #k(D.we2.use_jv.at(0)) gets the first, and #k(D.we2.use_jv.at(1)) gets the second. Java settles this when it compiles the program, before a line runs: *static* polymorphism.]
    v(-0.6mm)
    grid(columns: (57mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      listing(D.we2.py, lang: "python", title: "Python: in Machine", size: 7.2pt),
      [Python does not choose by parameters. One method with a *default value* takes both calls.])
  })
#v(-1mm)
After #k(D.we2.use.at(0)) and #k(D.we2.use.at(1)), the claw has counted #D.we2.out coins in both languages.

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([One call, many forms.], [Each object answers #k("m.press()") with the method of its own class.]),
    ([The object picks, as the line runs.], [Not the name or its type. This is the dynamic kind.]),
    ([Overloading is the static kind.], [Java picks by the arguments, before the run.]),
  ).map(((a, b)) => block(width: 100%, height: 17.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Statements are in Python. Java writes #k("m.insertCoin();") and so on.])
#land(1)
#Q(1, parts: true)[
  Another morning: #k(D.q1.row), where #k(D.plain). No coin has gone in yet, and the loop of the first worked example runs unchanged.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (104mm, 1fr), column-gutter: 9mm, align: (left + top, left + top),
      part("a", m: 2)[Fill in the #D.q1.turns turns.
        #block(width: 100%, above: 0.5em, below: 0em, {
          set text(size: 9.4pt)
          ruled((10mm, 17mm, 1fr, 28mm), ([turn], [`m` names], [#k("m.press()") runs the lines of], [line 4 prints]),
            range(D.q1.turns).map(i => ([#(i + 1)], [], [], [])).flatten(), row-h: 4.9mm, first: center)
        })],
      part("b", m: 1)[The round pressed #blank(w: 9mm) objects. Their `press()` methods stand in #blank(w: 9mm) classes.]))
]
#Q(2, parts: true)[
  Each row shows one call that gave two answers.
  #part("a", m: 2)[Write the class that answered each time. Polymorphism at work: *yes* or *no*?
    #block(width: 100%, above: 0.5em, below: 0em, breakable: false, {
      set text(size: 9.2pt)
      ruled((26mm, 42mm, 1fr, 16mm, 16mm, 11mm), ([the call], [asked of], [it gave], [class], [class], [so]),
        ((k("press()"), [the claw, on two mornings], [#k(D.q2.claw.at(0).split(" ").at(1)), then #k(D.q2.claw.at(1).split(" ").at(1))]),
         (k("get_label()"), [the rocket, then the claw], [#k(D.q2.labels.at(0)), then #k(D.q2.labels.at(1))]),
         (k("press()"), [the rocket, then the claw], [#k(D.q2.round.at(0)), then #k(D.q2.round.at(1))]),
         (k("insert_coin()"), [the rocket, then the claw], [#D.q2.seconds seconds, then none])).map(r => (..r, [], [], [])).flatten(), row-h: 4.8mm, lefts: (1, 2))
    })]
  #part("b", m: 1)[So polymorphism needs answers that come from #blank(w: 50mm)]
]
#Q(3, parts: true)[
  A small program uses one name, `m`, for two machines.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (52mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      {
        run(D.q3.py, title: "Python")
        v(-1.4mm)
        small-note[Java: #k(D.q3.jv.at(0))]
      },
      {
        part("a", m: 1)[Line 3 prints #blank(w: 16mm) #h(2mm) Line 6 prints #blank(w: 16mm)]
        part("b", m: 1)[Lines 3 and 6 are the same text. What differs? \ #tick-box #h(1mm) the name #h(2.5mm) #tick-box #h(1mm) Java’s type of the name #h(2.5mm) #tick-box #h(1mm) the object]
        part("c", m: 1)[No loop and no list. Polymorphism? #blank(w: 10mm) \ The two calls ran the `press()` of #blank(w: 9mm) classes.]
      }))
]

#page-end()
#land(2)
#Q(4, parts: true)[
  Every machine can now try itself out: one coin, one press, one line of text. `try_out()` is written once, in `Machine`, and no child class writes it again. All machines are new.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (84mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      listing(D.q4.py, lang: "python", title: "Python: added to Machine", size: 7.2pt),
      listing(D.q4.jv, lang: "java", title: "Java: added to Machine", size: 7.2pt)))
  #part("a", m: 1)[#k("plain.try_out()") gives #blank(w: 26mm) #h(3mm) #k("claw.try_out()") gives #blank(w: 26mm)]
  #part("b", m: 1)[For the rocket, line 2 first runs the lines of #blank(w: 16mm). Its seconds left after that: #blank(w: 10mm)]
  #part("c", m: 1)[Which `press()` does line 3 run? #h(1.5mm) #tick-box #h(1mm) `Machine`’s, where the line stands #h(2.5mm) #tick-box #h(1mm) the object’s own]
]
#Q(5, parts: true)[
  She wants the round to print the prizes left in a claw. A fifth line joins the loop: #k(D.q5.ask) (Java: #k("m.getPrizes()")). She tries #k(D.q5.row.replace("row = ", "")), all new.
  #part("a", m: 1)[Python prints #blank(w: 8mm) lines and stops in turn #blank(w: 8mm): #text(size: 8.6pt, k(D.q5.py_says))]
  #part("b", m: 1)[Java does not compile the loop: #k(D.q5.jv_says). It refuses even a row of claws only. \ Through the name `m`, a line may ask only for what the class #blank(w: 20mm) has.]
  #part("c", m: 1)[A *cast* tells Java that `m` names a claw: #k(D.q5.cast.replace("System.out.println(", "").replace(");", "")). Java now compiles, and the program stops in the same turn as Python’s: #text(size: 8.6pt, k(D.q5.cast_says)). \ A cast changes #h(1mm) #tick-box #h(1mm) the object that `m` names, into a claw #h(2.5mm) #tick-box #h(1mm) what the name may be asked.]
  #part("d", m: 1)[With #k(D.q5.test) (Java: #k(D.q5.test_jv)) above the fifth line, the prizes are printed in #blank(w: 8mm) of the 3 turns.]
]
#Q(6, parts: true)[
  A classmate types Java’s two methods into Python’s `Machine`. Then five statements run.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (55mm, 48mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + top),
      listing(D.q6.py, lang: "python", title: "Python: in Machine", size: 7.2pt),
      run(D.q6.use),
      {
        part("a", m: 1)[Python prints #blank(w: 9mm) and then stops at statement #blank(w: 9mm). Its message ends: #text(size: 8.2pt, k(D.q6.py_says))]
      }))
  #part("b", m: 1)[Methods named `insert_coin` in the class: #blank(w: 9mm). The second `def` #blank(w: 24mm) the first.]
  #part("c", m: 1)[In Java, with its two methods, the same statements print #blank(w: 9mm) and #blank(w: 9mm).]
]
#Q(7, parts: true)[
  Last night the technician retyped the class `Chair`. This morning the round’s line for a new chair reads #k(D.q7.line), although its coin went in. The loop has not changed.
  #part("a", m: 1)[Work back. The `press()` that answered stands in the class #blank(w: 20mm).]
  #part("b", m: 1)[One line of `Chair` lost a letter. Write the faulty line: #blank(w: 52mm)]
  #part("c", m: 1)[This was Python. What did Python say before the round ran? #blank(w: 30mm) \ In Java, #k("@Override") stands above the method. Java would have #blank(w: 44mm)]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  The torch on the technician’s belt has a button too. It is no machine: it has no label and takes no coin. For fun she puts it at the end of a row of new machines: #k(D.q8.row).
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (52mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      {
        listing(D.q8.py, lang: "python", title: "Python", size: 7.2pt)
        v(-1.4mm)
        small-note[Java: #k(D.q8.jv.at(0)) with #k(D.q8.jv.at(1).trim().replace(" {", "")).]
      },
      {
        part("a", m: 1)[Python, with the short loop #k(D.q8.loop.at(0)) #k(D.q8.loop.at(1).trim()): \ it prints #blank(w: 9mm) lines, and the last one is #blank(w: 18mm)]
        part("b", m: 1)[Python, with the loop of the round: it prints #blank(w: 9mm) lines and stops at the torch, which has no #blank(w: 26mm)]
      }))
  #part("c", m: 1)[Java refuses the row before a line runs: #text(size: 8.6pt, k(D.q8.jv_says)). \ To stand in Java’s row, an object must be #blank(w: 40mm)]
  #part("d", m: 1)[`Torch` has no parent. As a line runs, Python asks only that the object has #blank(w: 26mm): *duck typing*. A ride and a torch answer one call: polymorphism? #blank(w: 10mm)]
]
#Q(9, parts: true)[
  *Class photo day.* The photographer calls “ready!” once. The front row sits on the ground, the middle row sits on the bench and the back row stands on it. #h(1mm) *Line dancing at the plaza.* The leader calls “step right!”, and forty dancers take the same step.
  #part("a", m: 2)[Fill in the table.
    #block(width: 100%, above: 0.5em, below: 0em, breakable: false, {
      set text(size: 9.4pt)
      ruled((34mm, 1fr, 1fr, 1fr), ([], [the round], [photo day], [line dancing]),
        ([the one call], k("m.press()"), [], [], [who answers it], [each machine], [], [], [ways of answering], [#D.round.turns.len()], [], []), row-h: 5.2mm)
    })]
  #part("b", m: 1)[Which of the two is like #k("m.get_label()") in the round, and why? #lines(1, gap: 6.4mm)]
]
#Q(10, parts: true)[
  A card shop prints the line inside each card. Its Python uses a default value. Its Java has two methods in `GreetingCard`: #k(D.q10.jv_methods.at(0)) with the line #k(D.q10.jv_first) and #k(D.q10.jv_methods.at(1)) with the line #k(D.q10.jv_second)
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (81mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      listing(D.q10.py, lang: "python", title: "Python", size: 7.2pt),
      part("a", m: 2)[Write `RayaCard` in Java. One method is enough.
        #block(width: 100%, above: 0.5em, below: 0em, code-rows(6, gap: 4.9mm))]))
  #part("b", m: 1)[With your class, #k("new RayaCard().greet()") gives #blank(w: 56mm)]
  #part("c", m: 1)[In that call, Java picked #k("greet()") before the run, by the #blank(w: 22mm). The call inside it ran the lines of #blank(w: 20mm), picked as the line ran, by the #blank(w: 18mm).]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, left + top),
    [A coin hair dryer hangs by the changing rooms of the swimming complex, and the technician takes it into her round as #k(D.q11.dryer.made). A coin starts it, and its button then changes the air. `press()` returns #k("\"" + D.q11.dryer.none + "\"") if no coin has gone in. If not, it returns #k("\"" + D.q11.dryer.words.at(0) + "\"") at the first press, #k("\"" + D.q11.dryer.words.at(1) + "\"") at the second, #k("\"" + D.q11.dryer.words.at(0) + "\"") at the third, and so on. The diagram leaves out the members of `Machine`.],
    class-diagram(D.q11.diagram.rows, D.q11.diagram.boxes, links: D.q11.diagram.links, size: 6.8pt, gap-y: 6mm))
  #part("a", m: 4)[Construct the subclass `Dryer` of the superclass `Machine`, in Python or in Java.
    #block(width: 100%, above: 0.5em, below: 0em, breakable: false, grid(columns: (1fr, 1fr), column-gutter: 4mm, code-rows(9, gap: 4.8mm), code-rows(9, first: 10, gap: 4.8mm)))]
  #part("b", m: 2)[State the three lines that the round prints for #k(D.q11.dryer.row), all new. \ #blank(w: 34mm) #h(2mm) #blank(w: 34mm) #h(2mm) #blank(w: 34mm)]
  #part("c", m: 3)[The loop was written long before `Dryer`. Explain how it can press a dryer without a change. #lines(3, gap: 6.2mm)]
]

#sec([Jio a friend], [set your own question], note: [One call that three things answer, each in its own way.])
Write the call and the three things. Your friend names a thing that cannot answer the call.
#jio-box(q-lines: 1, a-lines: 1)

#sec([Knock next door], [other points of view], note: [The same loop looks different from each flat. Knock on at least two doors.])
#K(3)[
  The technician tried #k("insertCoin(" + str(D.d3.three) + ")") on the claw only. A tester tries the rocket. `Ride` overrides only the method without a number, and adds its seconds there. Java: after #k(D.d3.jv) the rocket has #blank(w: 8mm) coins and #blank(w: 8mm) seconds left. The method that ran stands in the class #blank(w: 18mm). Python: #k(D.d3.py) stops, because the `insert_coin` of `Ride` takes #blank(w: 28mm)
]
#v(0.8mm)
#K(4)[
  The attendant of the swimming complex starts the round each morning and reads its lines. He has never seen the code. Last month the dryer of question 11 joined his row. For the dryer, he had to learn #blank(w: 10mm) new commands. What must the writer of every new class keep the same, so that it stays like that? #blank(w: 62mm)
]

#page-end()
#sec([Knock next door], [one more door])
#K(10)[
  A paper asks: “Outline what is meant by polymorphism.” Its scheme has three points, one mark each: one call; it runs different methods; the class of the object decides which. A candidate writes: “Polymorphism is when one call, such as #k("m.press()"), is used for every machine.” Marks earned: #blank(w: 9mm) of 3. Zhng it: write the answer again so that it earns all three.
][#ln(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([Polymorphism means that a child class inherits the methods of its parent.], [The type of the name decides which `press()` runs.], [A good loop asks each object for its kind before it calls a method.], gap: 0.6em, after: 0.2em, line-gap: 7mm)

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B3.2.1")[`Claw` writes #k("get_prizes()"), and `Machine` has no method of that name. Does `Claw` override anything with it? #blank(w: 12mm)]
    v(1.2mm)
    M("B3.1.3")[A static member belongs to the class, and not to one object. In “static polymorphism” the word says another thing: the method is picked #blank(w: 16mm) the program runs.]
    v(1.2mm)
    M("B2.2.2")[#k(D.round.py.at(0)), so #k("row[2].press()") presses the chair. After Python’s #k(D.letters.remove), which index holds the chair? #blank(w: 9mm)]
    v(1.2mm)
    M("A1.4.1")[Far down a long program stands #k(D.letters.too_many), a call with one value too many for the `Machine` of flat \#02-01. In which of our two languages do the lines above it still run? #blank(w: 18mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.door, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
    v(3mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      A notice taped to the shutter: “To all machines. Tomorrow at 7 a.m. I will press you. Answer in your own way. No need to tell me what kind you are. The technician.”
    ]
  })

#sec([Lobang], [exam tips])
- An answer on polymorphism needs one call, different methods, and the object’s class that picks.
- To distinguish overriding from overloading, put both on the same point: where the methods stand, what picks one, and when.
- Papers say *subclass* and *superclass*. Overriding is the dynamic kind, at run time. Overloading is the static kind, at compile time.

#v(1fr)
#next-door-line[Next door: the plain `Machine` of question 1 said “nothing”, and nobody stopped it. Should a machine of no kind exist at all?]
]

#let key = keyplan(
  doors-note: [Seven more on this floor.],
  side: {
    kp([Time], [three lessons and one homework])[
      + Lesson 1: Agak-agak, both examples, Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3, marked on the site.
      + Lesson 3: Landing 4 against the clock, then two doors.
    ]
    kp([Play it out], [before the first example])[Four learners stand in a row as a ride, a claw, a chair and a plain machine. Each holds a card that says what a press gives. A fifth is the loop: she hands each a coin and says “press”, and she may not look at the cards. Then a new kind joins with its own card. What must the loop learn?]
    kp([Two speeds], [same flat])[*More time:* act out question 4 with the cards. Who answers the `press()` inside `try_out()`? \ *Flying:* question 5(d) tests for one kind. What is lost if a loop tests for every kind in the row?]
    kp([A word on words], [for the teacher])[The site calls the two kinds dynamic, at run time, and static, at compile time. The pages use the same words.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
