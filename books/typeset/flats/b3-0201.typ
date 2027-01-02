// Blk 6 #02-01: inheritance. Its plan is blueprint/maps/b3-0201.json, and its listings, its class diagrams and
// the lines that the two languages give come from code/make_b3_0201_data.py, which runs the printed code.
#import "../flat.typ": *
#import "../uml.typ": class-box, class-diagram, object-box, link-sample, member
#let (F, opener, land, Q, K, M, can-table, next-door, flat-pages, keyplan, kp) = kit("B3.2.1")
#let D = json("../gen/b3-0201.json")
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
#let tt(s, size: 6.6pt, weight: 400, fill: ink) = text(font: "Fira Mono", size: size, weight: weight, fill: fill, s)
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
// one of the family speaks, after the shop has closed
#let says(who, body) = block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, top: 5pt, bottom: 6pt), {
  set text(size: 9.3pt)
  set par(leading: 0.56em)
  block(below: 1.5mm, cond(upper(who), weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
  body
})
#let two-kinds = D.counts.two
// what Java writes in another way, with the numbers of the listings
#let java-table = {
  let says = ([names the parent], [calls the parent’s constructor], [asks the parent’s getter], [asks Java to check that the method replaces one of the parent’s], [calls the parent’s version of the method])
  set text(size: 9.2pt)
  table(columns: (7mm, 47mm, 47mm, 1fr), align: (x, y) => (if x == 0 { center } else { left }) + horizon, inset: (x: 3.4pt, y: 2.6pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([], [Python], [Java], [what the line does]),
    ..D.in_java.enumerate().map(((i, row)) => (goal(i + 1), if row.at(0) == "" { text(fill: concrete)[no line] } else { cl(row.at(0), size: 7.2pt) }, cl(row.at(1), size: 7.2pt, lang: "java"), says.at(i))).flatten())
}

#let pages = flat-pages[
#opener(
  before: (("B3.1.5", [private attributes]), ("B3.1.4", [classes and objects]), ("B3.1.2", [class boxes])),
  story: [The site builds a family of pets, in lesson B3.2.1.],
  agak: [The technician puts the listings side by side. The owner’s `CoinMachine` (flat \#01-01) was one class for every machine. She wrote one class for each kind (flats \#01-02 to \#01-05). These four have a label now, and all four repeat the same lines for the label and the coins. So she writes those lines once, in a class called `Machine`, and builds each kind on it.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 3.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) One coin goes into a claw machine. No line of `Claw` counts coins. \ Its coins, when asked: 0, 1 or an error?], blank(w: 14mm),
        [(b) `Ride` and `Claw` alone take #two-kinds.jv.at(0) lines of Java. \ With the parent `Machine` added: more lines, or fewer?], blank(w: 14mm),
        [(c) Is a plain `Machine` object also a `Claw`? Yes or no?], blank(w: 14mm))
    })])

#sec([Like this], [one parent, two children], note: [A child class starts with all that its parent has.])
`Machine` is an ordinary class. The first line of `Claw` names it in brackets: `Claw` is now a *child class* of `Machine`, and `Machine` is its *parent class*. Exam papers say *subclass* and *superclass*.
#v(-0.4mm)
#grid(columns: (65mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py.Machine, lang: "python", title: "Python: the parent", size: 7.6pt),
  listing(D.py.Claw, lang: "python", title: "Python: a child", size: 7.6pt, tags: D.tags_claw))
#v(-0.8mm)
#{
  set text(size: 9.6pt)
  grid(columns: (1fr, 1fr), column-gutter: 6mm, row-gutter: 2mm, align: (left + top, left + top),
    [#num(1) A claw machine *is a kind of* machine. A `Claw` object has all that a `Machine` object has.],
    [#num(2) The child’s constructor first calls the parent’s. That one sets `label` and `coins`.],
    [#num(3) `__coins` is private to `Machine`: no line of `Claw` can name it. `Claw` asks the getter.],
    [#num(4) `press()` is written again under the same name. For a claw, these lines run: `Claw` *overrides* it.])
}
#v(0.2mm)
#grid(columns: (94mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  {
    run(D.one.use, size: 7.2pt, title: "One coin, two presses")
    v(-1.4mm)
    small-note[It prints #k(D.one.out). Java writes #k("claw.insertCoin()") in line 2.]
  },
  {
    set text(size: 9.2pt)
    ruled((1fr, 21mm, 23mm), ([the call], [runs lines of], [because]),
      (k("claw.insert_coin()"), [`Machine`], [not in `Claw`],
       k("claw.get_coins()"), [`Machine`], [not in `Claw`],
       k("claw.press()"), [`Claw`], [written again]), row-h: 5.4mm)
  })

#page-end()
#sec([Like this], [a child that adds to what it replaces], note: [`super()` reaches the parent’s version.])
A ride does more than count when a coin drops: it adds seconds. So `Ride` writes `insert_coin()` again. At #num(5) the new method first calls the parent’s version, which counts the coin, and then does its own part. Nothing is copied from `Machine`.
#v(-0.4mm)
#grid(columns: (89mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  {
    listing(D.py.Ride, lang: "python", title: "Python: another child", size: 7.6pt, tags: D.tags_ride)
    v(-1.2mm)
    small-note[Two coins go into #k("rocket = Ride(\"M1\", \"Rasa Sayang\", 60)"). Then #k("rocket.get_coins()") gives #D.two.out.split(" ").at(0) and #k("rocket.get_left()") gives #D.two.out.split(" ").at(1): each coin ran lines of both classes.]
  },
  {
    align(center, class-diagram(D.diagram.rows, D.diagram.boxes, links: D.diagram.links, gap-x: 6mm, gap-y: 10mm))
    v(-0.4mm)
    small-note[The *class diagram* of the family. The line with a hollow triangle #link-sample("inherits") reads “is a kind of”, and the triangle points to the parent. A child’s box lists only what the child adds or writes again. The diagram leaves the constructors out, and spells names as Java does: `insertCoin` for `insert_coin`.]
  })
#v(0.4mm)
#java-table
#v(-1.4mm)
#small-note[Python has no check like #num(4) when it runs. There, a replacing method with a misspelt name becomes one more method, and the parent’s lines go on running.]
#v(-0.4mm)
#tint-note([Your turn])[#k("rocket.get_label()") runs the lines of #blank(w: 20mm). #h(2mm) #k("rocket.press()") runs the lines of #blank(w: 20mm). \ `Ride` has one method that neither replaces a method of `Machine` nor calls one: #blank(w: 26mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A child class has all that its parent has.], [It may add attributes and methods. It may replace a method by writing it again: that is overriding. It cannot give anything up.]),
    ([The parent builds its own part.], [The child’s constructor calls the parent’s first. The parent’s private attributes are in every child object, and only the parent’s lines can name them.]),
    ([Inherit only for “is a kind of”.], [The gain is one place to change, not fewer lines. `Ride` and `Claw` alone take #two-kinds.py.at(0) lines of Python, and #two-kinds.py.at(1) as a family. In Java: #two-kinds.jv.at(0), then #two-kinds.jv.at(1).]),
  ).map(((a, b)) => block(width: 100%, height: 30.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Statements are in Python. Java writes #k("claw.insertCoin();") and so on.])
#land(1)
#Q(1, parts: true)[
  Three objects are made: #k("plain") is a `Machine`, #k("claw") is a `Claw` and #k("rocket") is a `Ride`.
  #part("a", m: 2)[For each call alone, write the class whose lines run first, or a cross if it stops the program.
    #block(width: 100%, above: 0.5em, below: 0em, breakable: false, {
      set text(size: 9.4pt)
      ruled((44mm, 1fr, 1fr, 1fr), ([the call], [#k("x") is #k("plain")], [#k("x") is #k("claw")], [#k("x") is #k("rocket")]),
        D.q1.calls.map(x => (k("x." + x), [], [], [])).flatten(), row-h: 5.4mm)
    })]
  #part("b", m: 1)[One cell calls the parent’s method of the same name. Which cell? #blank(w: 44mm)]
]
#Q(2, parts: true)[
  #k("plain = Machine(\"M0\")") and #k("claw = Claw(\"M2\", 8)") are made. One coin goes into #k("plain") and two go into #k("claw"). Then #k("claw.press()") runs once.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (auto, auto, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + top),
      object-box("plain", "Machine", D.q2.held.plain.map(a => (a, none)), blank: 13mm),
      object-box("claw", "Claw", D.q2.held.claw.map(a => (a, none)), blank: 13mm),
      {
        part("a", m: 1)[Fill in both boxes.]
        part("b", m: 1)[In the box of #k("claw"), ring each attribute that got its first value from a line of `Machine`.]
        part("c", m: 1)[Of the four attributes in a claw object, lines of `Claw` can name #blank(w: 9mm). For the others they call #blank(w: 26mm).]
      }))
]
#Q(3, parts: true)[
  A plain machine, a claw and a ride stand under a cloth, in some order. A test asks each one three questions, as in #k("isinstance(a, Ride)") (Java: #k("a instanceof Ride")).
  #part("a", m: 1)[Write the class of each machine.
    #block(width: 100%, above: 0.5em, below: 0em, breakable: false, {
      set text(size: 9.4pt)
      ruled((14mm, 1fr, 1fr, 1fr, 60mm), ([], [a `Machine`?], [a `Ride`?], [a `Claw`?], [so its class is]),
        D.q3.names.enumerate().map(((i, n)) => (k(n), ..D.q3.said.at(i), [])).flatten(), row-h: 5.4mm, first: center)
    })]
  #part("b", m: 1)[Why can no machine answer *no, yes, no*? #blank(w: 84mm)]
  #part("c", m: 1)[Java refuses #k(D.q3.java) Why? Row #blank(w: 9mm) column #blank(w: 22mm) says it.]
]
#land(2)
#Q(4, parts: true)[
  Line #D.q4.line of `Ride`, the call #k(D.q4.call), is deleted. Then these statements run.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (72mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      run(D.q4.use, size: 6.9pt, title: "Python"),
      {
        part("a", m: 1)[Python stops at statement #blank(w: 8mm). \ Before that, it printed #blank(w: 22mm).]
        part("b", m: 1)[Never made for #k("rocket"): #blank(w: 14mm) and #blank(w: 14mm)]
      }))
  #part("c", m: 1)[Java finds the mistake #h(1.5mm) #tick-box #h(1mm) when the class is compiled #h(2.5mm) #tick-box #h(1mm) at statement 1 #h(2.5mm) #tick-box #h(1mm) at statement 3. \ No line passes on what `Machine`’s constructor needs: the #blank(w: 22mm)]
]

#page-end()
#Q(5, parts: true)[
  A classmate changes line #D.q5.line of `Claw` to #k(D.q5.py) (Java: #k(D.q5.jv.replace(" {", ""))). Python makes a claw, takes a coin and prints the coins. It stops at the first press, with a message that names #k(D.q5.longer). Java does not compile the class: #k(D.q5.java_says).
  #part("a", m: 1)[The name under which a claw object really keeps its coins: #blank(w: 42mm)]
  #part("b", m: 1)[Printing the coins worked: #k("get_coins()") is written in the class #blank(w: 22mm).]
  #part("c", m: 1)[The classmate says: “The coins are inside my claw object, so my class may name them.” \ Not so: an attribute is private to the #blank(w: 18mm) whose lines set it, not to the #blank(w: 18mm).]
]
#Q(6, parts: true)[
  The technician tries another way. In `Machine` she writes #k(D.q6.py) with one underscore (Java: #k(D.q6.jv)), and line #D.q5.line of `Claw` names the attribute itself.
  #part("a", m: 2)[May a line of each class name the attribute? Write *can* or *cannot*.
    #block(width: 100%, above: 0.5em, below: 0em, breakable: false, {
      set text(size: 9.4pt)
      ruled((44mm, 1fr, 1fr), ([], [two underscores (Java: `private`)], [one underscore (Java: `protected`)]),
        ([a line of `Machine`], [], [], [a line of `Claw`], [], []), row-h: 5.4mm)
    })]
  #part("b", m: 1)[With one underscore, the shop’s own program, in the same file, runs #k(D.q6.set_py) (Java: #k(D.q6.set_jv)). \ Then #k("claw.get_coins()") gives #blank(w: 14mm). She goes back to two underscores.]
]
#Q(7, parts: true)[
  For the collection book, every machine must give one line: its label and its coins, such as #k(D.q7.claw) for the claw after one coin. Write Python or Java.
  #part("a", m: 1)[Written once, `report()` serves every kind of machine. Its class: #blank(w: 20mm) #h(1mm) Its `return` line:
    #block(width: 100%, above: 0.5em, below: 0em, code-rows(1, gap: 6mm))]
  #part("b", m: 1)[`Ride` is not touched. After two coins in the rocket, #k("rocket.report()") gives #blank(w: 22mm).]
  #part("c", m: 2)[A ride’s line must end with its seconds left, as in #k(D.q7.pony) for a pony ride after one coin. Write `report()` for `Ride`. `Machine`’s lines must still join the label and the coins.
    #block(width: 100%, above: 0.5em, below: 0em, code-rows(3, gap: 5.8mm))]
]
#Q(8, parts: true)[
  The bumboat ride gets a string of lights for the night. Its class is built on `Ride`.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false,
    grid(columns: (83.6mm, 1fr), column-gutter: 3.8mm, align: (left + top, left + top),
      {
        listing(D.q8.py, lang: "python", title: "Python: a child of a child", size: 6.9pt)
        v(-1.4mm)
        small-note[Java’s class also has a constructor that passes on the three values: #k(D.q8.jv_call)]
      },
      run(D.q8.use, size: 6.9pt)))
  #part("a", m: 1)[Statement 1 runs the `__init__` of #blank(w: 18mm), which first calls that of #blank(w: 18mm).]
  #part("b", m: 2)[It prints three lines: #h(1mm) #blank(w: 36mm) #h(2mm) #blank(w: 36mm) #h(2mm) #blank(w: 36mm)]
  #part("c", m: 1)[Statement 3 runs lines of #blank(w: 8mm) classes, in this order: #blank(w: 44mm)]
]

#page-end()
#land(3)
#Q(9, parts: true)[
  The orange coin phone at the void deck joins the family, as a small class.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (71mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
      listing(D.q9.jv, lang: "java", title: "Java", size: 7.2pt),
      {
        part("a", m: 3)[Write the class in Python.
          #block(width: 100%, above: 0.5em, below: 0em, code-rows(7, gap: 5.6mm))]
        part("b", m: 1)[Lines #D.q9.lines.at(0) to #D.q9.lines.at(1) are deleted from the Java. It then \ #tick-box #h(1mm) runs as before #h(3mm) #tick-box #h(1mm) refuses to compile \ #tick-box #h(1mm) stops when a phone is made.]
      }))
]
#Q(10, parts: true)[
  A milk bar keeps an old jukebox: a coin, a button, one tune for #D.q10.minutes minutes. A classmate writes one line for it: #k(D.q10.py). It works: #k("box = " + D.q10.made) counts its coins and plays its tune. (Java: with a constructor that passes the values on.)
  #part("a", m: 1)[Test the parent in that line. “A jukebox is a kind of #blank(w: 18mm).” #h(3mm) #tick-box #h(1mm) true #h(3mm) #tick-box #h(1mm) not true]
  #part("b", m: 1)[Next month `Ride` gets #k("get_max_weight()"), for the heaviest child that a ride may carry. \ On that day, every jukebox gets #blank(w: 44mm).]
  #part("c", m: 1)[The better parent of `Jukebox`: #blank(w: 22mm) #h(2mm) Then it must hold its own #blank(w: 34mm)]
]
#Q(11, parts: true)[
  Monday is ting xie: #D.q11.quiz.words Chinese words are read out, and each wrong one is then written #D.q11.quiz.times more times. The school’s program has `SpellingTest`, which keeps its words private. Its #k("mark(answers)") gives the number of right words.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (89.4mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
      {
        listing(D.q11.ting, lang: "python", title: "Python: the child", size: 7.2pt)
        v(-1.4mm)
        small-note[In Java, line #D.q11.lines.call reads #k(D.q11.jv)]
      },
      {
        part("a", m: 1)[#k(D.q11.use.at(0)) holds #D.q11.quiz.words words, and a pupil has #D.q11.quiz.right right. #k(D.q11.use.at(1)) gives #blank(w: 12mm).]
        part("b", m: 2)[Why like that? Line #D.q11.lines.call calls `mark()` and does not copy the parent’s loop. Give two reasons. #lines(2, gap: 6.6mm)]
      }))
]
#Q(12, parts: true)[
  On a flag day, a volunteer’s tin takes coins for a charity. For the charity’s program, a classmate writes #k(D.q12.py), “because a tin counts coins too”. It runs: after #D.q12.coins coins, #k("tin.get_coins()") gives #D.q12.coins. (Java: with a constructor that passes the label on.)
  #part("a", m: 1)[A tin has no button. Even so, #k("tin.press()") gives #blank(w: 24mm).]
  #part("b", m: 1)[Can `FlagTin` give up `press()`, so that a tin has none? #h(3mm) #tick-box #h(1mm) can #h(3mm) #tick-box #h(1mm) cannot]
  #part("c", m: 1)[Is a tin a kind of coin machine? #blank(w: 12mm) #h(2mm) Better to write: #blank(w: 44mm)]
]

#page-end()
#land(4)
#Q(13)[
  #grid(columns: (52mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    [The technician’s notebook for next month lists four things: the coin phone of question 9, a second pony ride, the jukebox of question 10 and the flag day tin of question 12. Draw every class that the family needs: a box with its name, a line and a triangle.],
    block(width: 100%, height: 37mm, stroke: 0.6pt + rule-grey, radius: 3pt, inset: (x: 3mm, y: 3mm), breakable: false,
      align(center + top, class-diagram(D.q13.diagram.rows, D.q13.diagram.boxes, links: D.q13.diagram.links, opts: (Machine: (width: 21mm), Ride: (width: 21mm), Claw: (width: 21mm)), size: 6.8pt, gap-x: 5mm, gap-y: 6mm))))
]
#Q(14, parts: true)[
  A capsule toy machine joins the row. A capsule costs `price` coins. `press()` returns #k("\"" + D.q14.toy.word + "\"") if at least `price` coins that have not been used are in the machine, and #k("\"no coin\"") if not. The machine counts the capsules that it has sold. The diagram leaves out the members of `Machine`.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
      class-diagram(D.q14.diagram.rows, (ToyMachine: D.q14.diagram.boxes.ToyMachine, Machine: D.q13.diagram.boxes.Machine), links: D.q14.diagram.links, size: 6.8pt, gap-x: 7mm),
      part("a", m: 2)[State two methods that can be called on a `ToyMachine` object and that `ToyMachine` does not define. \ #blank(w: 24mm) #h(2mm) #blank(w: 24mm)]))
  #part("b", m: 5)[Construct the class `ToyMachine`, in Python or in Java.
    #block(width: 100%, above: 0.5em, below: 0em, breakable: false, grid(columns: (1fr, 1fr), column-gutter: 4mm, code-rows(11, gap: 5.4mm), code-rows(11, first: 12, gap: 5.4mm)))]
  #part("c", m: 3)[`Ride` and `Claw` alone take #two-kinds.py.at(0) lines of Python (#two-kinds.jv.at(0) of Java). As a family with `Machine`: #two-kinds.py.at(1) (#two-kinds.jv.at(1)). A classmate says: “`Machine` was made to get a shorter program.” Evaluate this statement. #lines(3, gap: 6.6mm)]
]

#sec([Jio a friend], [set your own question], note: [Three things where one is a kind of another, and a pair that fails the test.])
#jio-box(q-lines: 1, a-lines: 1)

#page-end()
#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(1)[
  An engineer wants to watch a claw being made. She adds a last line to `Machine`’s constructor that prints #k(D.d1.made.at(0).slice(7, -2)), and a last line to `Claw`’s that prints #k(D.d1.made.at(1).slice(7, -2)). Then #k("claw = Claw(\"M2\", 8)") runs, and after it #k("plain = Machine(\"M0\")").
][Every line that is printed, in order: #blank(w: 30mm) #h(1mm) #blank(w: 30mm) #h(1mm) #blank(w: 30mm) \ When the first of them appears, the claw already has its #blank(w: 20mm) and its #blank(w: 20mm).]
#v(0.8mm)
#K(2)[
  A builder works from the plan and from nothing else. Here is the plan of the massage chair: its class box and the line to its parent. The members of `Machine` are left out.
][#grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    class-diagram(((D.d2.diagram.rows.at(0).at(1),), (D.d2.diagram.rows.at(0).at(0),)), D.d2.diagram.boxes, links: D.d2.diagram.links, size: 6.8pt, gap-y: 6mm),
    {
      [Write the head of `Chair`, its attribute and its constructor, in Python or Java.]
      v(-1.2mm)
      code-rows(7, gap: 4.9mm)
    })]
#v(0.8mm)
#K(7)[
  Without inheritance, a programmer who needs a second kind of thing copies the first class and changes the copy. In the 1960s in Oslo, Ole-Johan Dahl and Kristen Nygaard wrote programs that act out real systems, full of things that are kinds of other things. Their language Simula 67 let a class be built on another. The parent’s name stood in front, as in this head: #k(D.d7.simula)
][That head in Python: #blank(w: 34mm) #h(2mm) The claw’s head in Simula: #blank(w: 34mm)]
#v(0.8mm)
#K(8)[
  A new kid hears “inheritance” and thinks of her family: her grandmother’s sewing machine went to her mother, and will be hers one day. How far does that picture fit #k("class Claw(Machine)")? Write *fits* or *misleads*.
][#grid(columns: (auto, 16mm, 1fr, auto, 16mm), column-gutter: 2mm, row-gutter: 1.4mm, align: left + bottom,
    [The child gets what the parent has.], blank(w: 16mm), [], [The parent then has it no more.], blank(w: 16mm),
    [It passes on to the child’s children.], blank(w: 16mm), [], [A child is not a kind of its parent.], blank(w: 16mm))]
#v(0.8mm)
#K(9)[
  A card is pinned above the bench: “Every claw keeps a count of coins, although no line of `Claw` sets one.” A thinker does not take a card’s word for it. He wants a test that the card could fail.
][Two statements to run on #k("claw = Claw(\"M2\", 8)") that could show the card wrong: \ #blank(w: 36mm) #h(2mm) #blank(w: 36mm) #h(3mm) A result that would show it wrong: #blank(w: 14mm)]

#sec([Relak one corner], [after the shutters come down])
#block(breakable: false, grid(columns: (1fr, 1fr, 1fr, 40mm), column-gutter: 4mm, align: (left + top, left + top, left + top, left + horizon),
  says([Who am I?])[“I hold five values. My own class can name only three of them.”],
  says([Who am I?])[“Press my button and you get nothing. My children still cannot count a coin without me.”],
  says([Who am I?])[“I wrote one method. Two classes stand above me, one on top of the other.”],
  {
    set text(size: 9.3pt)
    set par(leading: 0.56em)
    [Three of the family speak. Two are classes, and one is an object. \ Then write a riddle for the coin phone.]
  }))

#page-end()
#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([#k("class Claw(Machine)") copies the lines of `Machine` into `Claw`.], [The parent’s constructor always runs by itself.], [Two classes that share an attribute should be parent and child.], [Inheritance is there to make a program shorter.], line-gap: 7mm)

#sec([Letterbox], [mail from other flats], note: [The same idea turns up all over the estate.])
#M("B3.1.5")[`Claw` asks #k("get_coins()") and never names the attribute. If `__coins` gets a new name inside `Machine`, #blank(w: 9mm) lines of `Claw` change.]
#M("B3.1.4")[A classmate says that #k("claw = Claw(\"M2\", 8)") makes two objects: a claw, and a machine inside it. Objects that it makes: #blank(w: 9mm)]
#M("B3.1.2")[In a class box, #k("−") marks a private member and #k("+") a public one. A protected member gets #blank(w: 9mm).]
#M("B1.1.2")[The technician saw the same lines in every listing. `Machine` keeps only what every machine has. The two big ideas at work: #blank(w: 32mm) #h(2mm) #blank(w: 32mm)]

#sec([Double confirm], [check before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    set list(marker: tick-box, body-indent: 6pt, spacing: 0.75em)
    [- I marked the stairs with the answers on the site, code #text(font: "Fira Mono", size: 8.6pt, weight: 700, F.code).
     - I can point to the call of the parent’s constructor, in both languages.
     - Of my three guesses, #blank(w: 8mm) were right.]
    v(1.6mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 18mm, h: 15mm), chop(F.code, r: 11.6mm),
      text(size: 9pt)[*Colour your window*, here and on the block at the front. Then get the chop. \ Date #blank(w: 24mm)])
  },
  {
    can-table()
    v(-1mm)
    text(size: 9pt)[When all four ticks are in the last column, the flat is yours.]
  })

#sec([Lobang], [exam tips])
- To construct a subclass: the parent in the head, the parent’s constructor first, the parent’s getters for its private data.
- For “explain one advantage of inheritance”, name the classes and the one place that changes when a rule changes.

#v(1fr)
#next-door[Next door, the technician makes her morning round: one loop presses every machine, and each answers in its own way. Before you go: the loop calls #k("m.press()") and never asks what kind `m` is. How can that work?]
]

#let key = keyplan(
  doors-note: [Five more on this level.],
  side: {
    kp([Time], [three lessons and one homework])[
      + Lesson 1: Agak-agak, both examples, questions 1 to 4.
      + Lesson 2: questions 5 to 10.
      + Homework: questions 11 and 12, marked on the site.
      + Lesson 3: Landing 4 against the clock, then two doors.
    ]
    kp([Play it out], [before question 8])[Three learners stand as `NightRide`, `Ride` and `Machine`, each with a card of the methods that their class writes. Call “insert coin” on the night ride: a learner without the method passes the call up.]
    kp([Two speeds], [same flat])[*More time:* act out question 4 with the cards. \ *Flying:* design one parent for a tin and a machine.]
    kp([A word on words], [for the teacher])[Java’s tutorial calls private members “not inherited”. Here a child *has* them and cannot *name* them.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
