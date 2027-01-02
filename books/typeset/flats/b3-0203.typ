// Blk 6 #02-03: abstraction and abstract classes. Its plan is blueprint/maps/b3-0203.json, and its listings, its
// diagrams and the messages of the two languages come from code/make_b3_0203_data.py, which runs the printed code.
#import "../flat.typ": *
#import "../uml.typ": class-box, class-diagram, member
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B3.2.3", compact: true)
#let D = json("../gen/b3-0203.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ha(x) = hand(size: 9.6pt, if type(x) == content { x } else { str(x) })
// what the screen shows: white on dark
#let screen(rows, size: 7.4pt, w: 100%, label: none) = block(width: w, fill: ink, radius: 2pt, inset: (x: 7pt, y: 5pt), breakable: false, {
  if label != none { cond(label, weight: 700, size: 6.8pt, fill: rgb("#cfcfcf"), track: 0.08em); v(-5.4pt) }
  stack(spacing: 3.2pt, ..rows.map(row => text(size: size / 0.848, weight: 500, fill: white, raw(row))))
})

#assert(D.py_machine.len() == 19 and D.jv_machine.len() == 22 and D.tags_py == ("3": 1, "11": 2) and D.tags_jv == ("1": 1, "13": 2), message: "the two listings and their two numbered places")
#assert(D.run.out == ("slip",) and D.run.before == ("slip", "nothing") and D.run.line == 4, message: "the worked run: one line in Python, two lines before the change, and line 4 builds the plain machine")
#assert(D.run.stop.ends-with("abstract class Machine") and D.run.refusal.starts-with("Machine is abstract"), message: "what Python and Java say at line 4")
#assert(D.q1.line == 4 and D.q1.py.len() == 6 and D.q3.kinds == ("Ride", "Claw", "Chair") and D.q3.calls.len() == 3, message: "question 1 names line 4, and question 3 has three kinds and three calls")
#assert(D.q3.kinds.all(x => D.q3.writes.at(x).contains("press")) and D.q3.kinds.filter(x => D.q3.writes.at(x).contains("insert_coin")) == ("Ride",), message: "question 3 says that every kind writes press(), and that only Ride writes insert_coin() too")
#assert(D.q4.start == 6 and D.q4.use.len() == 3 and D.q4.stock == 40 and D.q4.py.len() == 4 and D.q7.none == "no coin" and D.q7.word == "sticker", message: "the sticker machine: lines 6 to 8, 40 stickers, and the words of its button")
#assert(D.q5.gecko.line == 3 and D.q5.gecko.mark == 11 and D.q5.gecko.java_line == 1 and D.q5.gecko.was.len() - D.q5.gecko.now.len() == 5, message: "question 5: the gecko rubs five characters out of line 3, then line 11, then a word of line 1 of the Java")
#assert(D.q6.messages.len() == 4 and D.q6.messages.at(0).starts-with("StickerMachine") and D.q6.messages.at(3).ends-with("a body"), message: "question 6 names message 1 and message 4")
#assert(D.q8.rows.len() == 4 and D.q8.rows.at(1).len() == 3 and D.q10.out == ("no coin", "light") and D.q10.pressable.len() == 3, message: "question 8 has four rows, and question 10 two lines of output and an interface of three lines")
#assert(D.q11.diagram.rows.at(1) == ("Tabung", "Pig", "Tin") and D.q11.diagram.boxes.MoneyBox.ops.len() == 4, message: "question 11: three kinds of money box, and four methods in the box of the parent")

#let pages = flat-pages[
#opener(
  before: (("B3.2.1", [inheritance]), ("B3.2.2", [polymorphism])),
  story: [The site builds game characters, in lesson B3.2.3.],
  agak: [The shop's program keeps one object for every coin machine in the row. Last week a new line built #k("Machine(\"M0\")"), a machine of no kind. It took a dollar, and its button gave #k("\"nothing\""). The technician now makes the class `Machine` abstract: nobody can build a plain machine, and every kind must say what its button does.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after the second “Like this”.]
      v(1.2mm)
      grid(columns: (1fr, auto), row-gutter: 2.4mm, align: (left + bottom, right + bottom),
        [(a) How many of the four methods of `Machine` lose their lines?], blank(w: 16mm),
        [(b) Does a claw still get `insert_coin()` from `Machine`? Yes or no?], blank(w: 16mm))
    })],
  side: {
    v(0.6mm)
    notice(none, turn: -1.2deg, fill: c.tint)[#set text(size: 8.8pt); #cond([TAPED TO M0], weight: 700, size: 7.6pt, track: 0.07em) #h(2pt) Not out of order. This machine was never given a job.]
  })

#sec([Like this], [a class that nobody can build], note: [#goal(1) the class is marked abstract #h(1mm) #goal(2) `press()` keeps only its head])
#grid(columns: (80mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  {
    listing(D.py_machine, lang: "python", title: "Python", size: 7.2pt, tags: D.tags_py, mark: D.marks_py)
    v(-1.2mm)
    small-note[Line 1 brings `ABC` and `abstractmethod` from Python's library. `pass` stands where a line must stand and there is nothing to do.]
  },
  listing(D.jv_machine, lang: "java", title: "Java", size: 7.2pt, tags: D.tags_jv, mark: D.marks_jv))
#v(-1.4mm)
#grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + horizon, right + top),
  [Nothing else changed. The attributes, the constructor and three methods are those of flat \#02-01, and so are `Ride`, `Claw` and `Chair`.

   A class diagram marks an abstract class by a slanted name or by the word #k("{abstract}"). This one marks the abstract method in the same way. It leaves out the constructors, and the members of the three kinds.],
  class-diagram(D.diagram.rows, D.diagram.boxes, links: D.diagram.links, size: 6.8pt, gap-x: 5mm, gap-y: 4mm))

#page-end()
#sec([Like this], [at the row], note: [These statements stand after the classes in Python, and in `main` in Java.])
#grid(columns: (54mm, 73mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + top),
  listing(D.run.py, lang: "python", title: "Python", size: 7.2pt, mark: (D.run.line,)),
  listing(D.run.jv, lang: "java", title: "Java", size: 7.2pt, mark: (D.run.line,)),
  {
    screen(D.run.out, label: [THE SCREEN, IN PYTHON])
    v(-1mm)
    small-note[Before the change, the six lines printed #k(D.run.before.at(0)) and #k(D.run.before.at(1)) in both languages.]
  })
#v(-1.4mm)
*Python* prints one line and stops at line #D.run.line: #k(D.run.stop). *Java* does not compile, so not even line 3 runs. Its compiler says: #k(D.run.refusal). This is abstraction (Playground 2) in a program: `Machine` keeps what every machine can do, and leaves out how each kind does it.
#tint-note([Your turn])[Line #D.run.line moves up to line 1. Python then prints #blank(w: 9mm) lines before it stops, and Java prints #blank(w: 9mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Abstract class: no object of it can be built.], [A name of its type is fine. The exam says “instantiate” for “build”.]),
    (2, [Abstract method: each child must write it.], [Until a child does, no object of that child can be built.]),
    (3, [Abstract is not empty.], [The class can hold attributes, a constructor and finished methods.]),
  ).map(((n, a, b)) => block(width: 100%, height: 19.8mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Six statements run three times: with the plain `Machine` of flat \#02-01, and with the abstract `Machine` in each language. Java writes #k(D.q1.jv_line) as line #D.q1.line.
  #grid(columns: (82mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    block(width: 100%, above: 0.6em, below: 0pt, listing(D.q1.py, lang: "python", title: "Python", size: 7.2pt, mark: (D.q1.line,))),
    {
      block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
        set text(size: 9.4pt)
        ruled((1fr, 37mm), ([`Machine` is], [the screen shows]),
          ([plain], [],
           [abstract, in Python], [],
           [abstract, in Java], []), row-h: 5.6mm, lefts: (0,))
      })
      part("a", m: 2)[Fill in the cells. Write a dash for an empty screen.]
    })
  #part("b", m: 1)[Both languages refuse line #D.q1.line. Which one refuses it before line 1 has run? #blank(w: 20mm)]
]
#Q(2, parts: true)[
  `Machine` is abstract. What may a line still do? Row E needs Java, where every name has a type.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((9mm, 1fr, 15mm, 17mm), ([], [a line that], [can], [cannot]),
      ([A], [builds an object of `Machine`], tick-box, tick-box,
       [B], [calls `get_label()` on a chair, a method whose lines stand in `Machine`], tick-box, tick-box,
       [C], [stands in the constructor of `Claw` and calls the constructor of `Machine`], tick-box, tick-box,
       [D], [calls `press()` on every machine of a list, and never asks for its kind], tick-box, tick-box,
       [E], [gives the type `Machine` to a name for a claw: #text(size: 8.2pt, k("Machine m = new Claw(\"M2\", 8);"))], tick-box, tick-box), row-h: 5.4mm, first: center, lefts: (1,))
  })
  #part("a", m: 2)[Tick one box in each row.]
  #part("b", m: 1)[A classmate says that an abstract class “cannot be used”. Write the letters of two rows that use `Machine` itself. #blank(w: 9mm) #blank(w: 9mm)]
]

#page-end()
#Q(3, parts: true)[
  The morning round of flat \#02-02 runs with the abstract `Machine`: the loop makes three calls on each machine `m`. Every kind writes its own `press()`, and `Ride` its own `insert_coin()` too.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((40mm, 1fr, 1fr, 1fr), ([`m` names], ..D.q3.calls.map(x => raw("m." + x))),
      ([the rocket, a `Ride`], [], [], [],
       [the claw, a `Claw`], [], ha[Machine], [],
       [the chair, a `Chair`], [], [], []), row-h: 5.6mm, lefts: (0,))
  })
  #part("a", m: 2)[In each empty cell, write the class whose lines run first for that call.]
  #part("b", m: 2)[In the whole round, the #k("press()") of `Machine` itself runs #blank(w: 9mm) times. While these three machines were built, the constructor of `Machine` ran #blank(w: 9mm) times.]
]
#land(2)
#Q(4, parts: true)[
  The technician's apprentice writes his first kind, a sticker machine with #D.q4.stock stickers, and tests it in Python. Line #D.q4.start is there to show him how far the program gets.
  #grid(columns: (76mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    block(width: 100%, above: 0.6em, below: 0pt, listing(D.q4.py + ("",) + D.q4.use, lang: "python", title: "Python", size: 7.2pt)),
    {
      v(0.4mm)
      part("a", m: 1)[First the screen shows #blank(w: 28mm)]
      part("b", m: 1)[It stops at line #blank(w: 9mm), not at line 1. Why? #linebreak() #blank(w: 68mm)]
      part("c", m: 1)[Python's message names an abstract class. Which one? #blank(w: 34mm)]
    })
]
#Q(5, parts: true)[
  The gecko wants its plain machine back. In the Python of “Like this” it rubs five characters out of line #D.q5.gecko.line: #k(D.q5.gecko.now). These statements then run to the end.
  #grid(columns: (77mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    block(width: 100%, above: 0.6em, below: 0pt, listing(D.q5.use, lang: "python", title: "Python", size: 7.2pt)),
    {
      part("a", m: 1)[The last statement prints #blank(w: 24mm)]
      part("b", m: 1)[The five characters are back, and line #D.q5.gecko.mark of the class is rubbed out. Does the first statement stop the program? #blank(w: 12mm)]
    })
  #part("c", m: 1)[Python refuses a plain machine only with both #blank(w: 28mm) and #blank(w: 28mm).]
  #v(-0.6mm)
  #small-note[Java needs less: with the word `abstract` in line #D.q5.gecko.java_line of its listing, the compiler refuses every plain machine, even when each method has its lines.]
]
#Q(6)[
  The compiler answered four of these five changes to the Java of this flat with a message. Write the letter of each change beside its message. One letter is left over: that program compiles.
  #grid(columns: (1fr, 46mm), column-gutter: 6mm, align: (left + top, left + horizon),
    block(width: 100%, above: 0.5em, below: 0.4em, {
      set text(size: 9.4pt)
      grid(columns: (auto, 1fr), column-gutter: 2.4mm, row-gutter: 1.5mm,
        [*A*], [A statement builds an object of `Machine`.],
        [*B*], [`press()` of `Machine` keeps the word `abstract` and gets a body.],
        [*C*], [`Claw` writes `press()` without the line `@Override`.],
        [*D*], [`StickerMachine`, a child of `Machine`, has no `press()`.],
        [*E*], [The head of `press()` in `Machine` loses the word `abstract`.])
    }),
    small-note[Python allows B: a child reaches those lines with #k("super().press()").])
  #block(width: 100%, above: 0.4em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((8mm, 1fr, 17mm), ([], [the compiler says], [change]),
      D.q6.messages.enumerate().map(((i, m)) => ([#(i + 1)], text(size: 7.4pt, k(m)), [])).flatten(), row-h: 5.6mm, first: center, lefts: (1,))
  })
]

#page-end()
#Q(7)[
  Give the apprentice's class its button: write `press()` for `StickerMachine` in your language. With no coin paid, it returns #k("\"" + D.q7.none + "\""). Otherwise it takes one sticker off the count and returns #k("\"" + D.q7.word + "\""). Java keeps the count as #k("private int stickers;") in the class.
  #v(0.6mm)
  #code-paper(rows: 8, gap: 5.2mm)
]
#land(3)
#Q(8)[
  A money box takes coins through a slot. Tabung is a Malay word for a money box. A clay tabung is smashed to open it, and a plastic pig has a stopper underneath. Write these lines in Java.
  #block(width: 100%, above: 0.5em, below: 0.2em, breakable: false, {
    set text(size: 9.2pt)
    table(columns: (1fr, 37mm, 56mm), rows: (auto, 5.6mm, 10.2mm, 5.6mm, 10.2mm), align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([what the lines say], [in Python], [in Java]),
      [No plain money box can be built.], text(size: 8pt, k(D.q8.rows.at(0).at(0))), [],
      [Each kind opens in its own way. Opening gives back the number of coins.], text(size: 8pt, stack(spacing: 2.4pt, ..D.q8.rows.at(1).enumerate().map(((i, row)) => [#if i == 2 { h(1.4em) }#k(row)]))), [],
      [A pig is a kind of money box.], text(size: 8pt, k(D.q8.rows.at(2).at(0))), [],
      [The pig says how it opens. Java is asked to check it against the parent's.], text(size: 8pt, k(D.q8.rows.at(3).at(0))), [])
  })
]
#Q(9, parts: true)[
  At a car wash the driver presses one button, WASH. Behind the wall, brushes, foam and water take their turns, and the coins fall into a box that only the attendant can open.
  #part("a", m: 1)[Abstraction: for the driver, the wash keeps #blank(w: 28mm) and leaves out #blank(w: 28mm).]
  #part("b", m: 1)[A classmate says: “So the car wash is an abstract class.” Give one reason why it is not. #ln(1)]
  #part("c", m: 1)[“One button stands for the whole wash.” #h(1fr) #tick-box abstraction #h(2mm) #tick-box encapsulation \ “Only the attendant's key reaches the coins.” #h(1fr) #tick-box abstraction #h(2mm) #tick-box encapsulation]
]
#Q(10, parts: true)[
  #grid(columns: (1fr, 47mm), column-gutter: 5mm, align: (left + top, left + top),
    [One night the lights go out, and the technician adds her torch to the list of things that she presses. In Python, the class `Torch` needs one method, `press()`, and the list #k("[Claw(\"M2\", 8), Torch()]") runs as it is: the loop prints #k(D.q10.out.at(0)) and #k(D.q10.out.at(1)). Java wants one type for the list. An *interface* is a list of methods that a class promises to have.],
    listing(D.q10.pressable, lang: "java", title: "Java", size: 7.2pt))
  #v(-0.4mm)
  Two heads make the promise: #text(size: 8.4pt, k(D.q10.keeps.at(0))) and #text(size: 8.4pt, k(D.q10.keeps.at(1))). The list gets the type #k("Pressable[]").
  #part("a", m: 1)[Why does she not make `Torch` a child of `Machine`? #blank(w: 64mm)]
  #part("b", m: 1)[Java refuses #k(D.q10.refused), though the first thing in the list is a claw. Why? #linebreak() #blank(w: 110mm)]
  #part("c", m: 1)[Tick what `Pressable` holds. #h(1fr) #tick-box attributes #h(3mm) #tick-box methods with lines #h(3mm) #tick-box heads of methods]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
    block(above: 0.5em, class-diagram(D.q11.diagram.rows, D.q11.diagram.boxes, links: D.q11.diagram.links, opts: (Tabung: (width: 17mm), Pig: (width: 13mm), Tin: (width: 13mm)), size: 6.8pt, gap-x: 3mm, gap-y: 5mm)),
    [`Tabung`, `Pig` and `Tin` are subclasses of the abstract class `MoneyBox`. Each implements `open()`, which takes coins out of the box and returns how many came out. The diagram leaves out the constructors, and the members of the subclasses.
     #part("a", m: 1)[State what #k("{abstract}") tells a programmer about `MoneyBox`. #ln(1)]
     #part("b", m: 2)[Outline why `open()` is abstract and `drop()` is not. #ln(2)]])
  #part("c", m: 3)[Construct the class `Tin`. Its lid is taped shut, so `open()` shakes one coin out: it takes one coin and returns 1. An empty tin returns 0. (`coins` is private. Python writes `get_coins`.) #v(0.6mm) #code-paper(rows: 10, gap: 5.1mm)]
  #part("d", m: 2)[A program holds twelve money boxes of the three kinds in one list and calls `open()` on each. Explain why every call finds a method to run, although `MoneyBox` has no lines for `open()`. #ln(2)]
]

#sec([Jio a friend], [set your own question])
Think of a family with no plain member: nobody sits “an exam” in no subject. Name its abstract class, one method that all kinds share and one that each kind writes. A friend names two kinds.
#jio-box(q-lines: 2, a-lines: 1)

#sec([Knock next door], [other points of view], note: [The same class looks different from each flat. Knock on at least two doors.])
#K(5)[With the plain `Machine`, a kind that forgot its button reached the row, and a customer lost a dollar. With the abstract `Machine`, the same mistake stops a test in Python and does not compile in Java. Who finds the mistake each time? Name one price of the abstract way.][#ln(2)]

#page-end()
#sec([Knock next door], [two more doors])
#K(6)[Three other shops use the technician's class `Machine` and have written eleven kinds of their own. She adds a second abstract method, `refund()`. What happens to the eleven kinds when her new file arrives? Whom should she have asked? What could she write instead, so that they still run?][#ln(2)]
#K(8)[A notice on the PE board says: “Ball game today.” Nobody can play “a ball game”: on the court it becomes football, or hantam bola. In hantam bola a thrower tries to hit the other players with a ball. The notice is still useful: everybody brings shoes. Explain an abstract class with this notice, and name one thing that the class has and the notice has not.][#ln(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([An abstract class is an empty class.], [Abstraction is another word for hiding data.], [Every child of an abstract class is abstract too.], gap: 0.6em, after: 0.2em, line-gap: 6.4mm)

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B3.2.2")[A loop calls #k("m.press()") on a rocket, a claw and a chair. Which `press()` runs is chosen by the class of the #blank(w: 20mm), when the line #blank(w: 16mm).]
    v(1.2mm)
    M("B3.1.5")[`coins` is private in `Machine`. The `press()` of `Chair` needs the number of coins. Write the call that gives it. #blank(w: 34mm)]
    v(1.2mm)
    M("B1.1.2")[A model keeps what one question needs. The round asks one thing of every machine: what does its button do? Name one thing about a claw that this model leaves out. #blank(w: 34mm)]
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
  })

#grid(columns: (1fr, 52mm), column-gutter: 8mm, align: (left + top, left + horizon),
  [
    #sec([Lobang], [exam tips])
    - Exam words: superclass and subclass for parent and child class, “instantiate” for “build an object”.
    - An abstract class cannot be instantiated. A subclass that is instantiated must implement all its abstract methods. Say both.
    - Abstraction leaves detail out. Encapsulation keeps data behind methods. Answer the one that is asked.
  ],
  notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
    The laziest method on the estate: `press()` of `Machine`. It says `pass`, and its children do all the work.
  ])

#v(1fr)
#next-door-line[Next door, a machine gets parts of its own.]
]

#let key = keyplan(
  doors-note: [The other seven open in the other flats of this level.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the two listings, the row, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, Landing 4, two doors.
    ]
    kp([Play it out], [before the listings])[Hand out cards that say “rocket”, “claw” and “chair”, and one that says only “machine”. Call “press!” and let each pupil act the card. What can the pupil with “machine” do? Let the class make a rule for the cards.]
    kp([Two speeds], [same flat])[*More time:* run the six statements of “at the row” in both languages before question 1. \ *Flying:* in Python, give the abstract `press()` a line that returns #k("\"click\""), and let a child call #k("super().press()"). Java forbids this. \ After the name of the class, Python’s message says more, in words that differ from version to version. The pages print the start.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
