// Blk B3 #01-02: designing classes with UML. Its plan is blueprint/maps/b3-0102.json. Its listings, its class boxes
// and its object come from code/make_b3_0102_data.py, which runs the printed code and reads every box off it.
#import "../flat.typ": *
#import "../uml.typ": class-box, object-box, member
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B3.1.2", compact: true)
#let D = json("../gen/b3-0102.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
// the owner's note: a thing to remember is underlined, a thing to do stands in a frame
#let keep(body) = underline(offset: 1.8pt, stroke: 1.1pt + c.main, body)
#let act(body) = box(inset: (x: 1.6pt), outset: (y: 2pt), radius: 2pt, stroke: 0.8pt + ink, body)
// one line of a class box, on a tint, inside a question
#let mline(m) = box(fill: c.tint, radius: 1.5pt, inset: (x: 3pt, y: 0pt), outset: (y: 2.2pt), member(m, size: 7.8pt))
// a table with a head row and thin rules
#let rows-table(cols, heads, cells, row-h: 6.2mm, al: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(cells.len(), cols.len()),
  align: (x, y) => (if x == 0 { left } else { al }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..cells)
// a box that someone has ticked by hand
#let ticked = box(width: 3.4mm, height: 3.4mm, baseline: 10%, stroke: 0.8pt + ink, radius: 0.8pt, {
  place(left + top, line(start: (0.6mm, 1.7mm), end: (1.4mm, 2.7mm), stroke: 1.1pt + pen))
  place(left + top, line(start: (1.4mm, 2.7mm), end: (3.3mm, 0.2mm), stroke: 1.1pt + pen))
})
// an object with every value left blank
#let empty-object(name) = object-box(name, D.box.name, D.attr_names.map(a => (a, none)))
// a blank that keeps its line low, for a narrow column
#let gap(w) = box(width: w, height: 4.7mm, baseline: 16%, stroke: (bottom: 0.7pt + ink))
// a note in small grey print
#let small-note(body) = text(size: 8.4pt, fill: soft-ink, body)
// a part whose mark stands at the end of its own line, for a part that does not reach the margin
#let part-in(l, m, body) = block(above: 0.75em, below: 0.5em, width: 100%, inset: (left: 6mm))[#plan((t: "m", m: m))#h(-6mm)#box(width: 6mm)[(#l)]#body #h(1fr) #marks(m)]

#let pages = flat-pages[
#opener(
  before: (("B2.3.4", [functions]), ("B3.1.1", [why objects])),
  story: [The site draws the plan of a pet, in lesson B3.1.2.],
  agak: [An old weighing machine stands outside the mama shop, the small shop at the foot of the block. A coin goes in, something goes on the plate, and a ticket comes out. Cinemas once had such machines too: your weight on one side of the ticket, a film star on the other. Nobody weighs themselves here any more. This week, the block weighs watermelons.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 4.4pt), {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after questions 1 and 7.]
      v(-0.6mm)
      [The owner has 3 machines of this kind, outside 3 shops.]
      v(-3.4mm)
      grid(columns: (1fr, auto), row-gutter: -0.4mm, align: (left + bottom, right + bottom),
        [(a) How many designs does a programmer need for them?], blank(w: 13mm),
        [(b) One coin goes in. How many machines count it?], blank(w: 13mm),
        [(c) Two coins, then two watermelons. How many tickets?], blank(w: 13mm))
    })],
  side: {
    v(2mm)
    block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), {
      set text(size: 8.6pt)
      set par(leading: 0.5em)
      [#cond([UML], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2pt) is short for Unified Modeling Language: one way to draw a design for any language, since 1997.]
    })
  })

#sec([Like this], [from the owner's words to a class box], note: [The marks become the lines of the box.])
The shop's owner wrote down what the machine must do. A designer marks each thing that a machine must #keep[remember] and each thing that it must #act[do], and draws the box.
#v(-0.2mm)
#grid(columns: (53mm, auto, 1fr), column-gutter: 4.5mm, align: (left + top, left + top, left + top),
  {
    v(1.5mm)
    notice([The owner's note], turn: -0.7deg, fill: pale, {
      set par(leading: 0.62em)
      hand(size: 9.2pt)[It counts the #keep[coins] it takes. \ It knows the #keep[tickets] left on its roll. \ #act[Put a coin in]: now a #keep[coin is waiting]. \ #act[Weigh] what is on the plate, in grams, and give a ticket. \ One coin, one ticket.]
    })
  },
  {
    v(1mm)
    class-box(D.box, letters: true)
    v(-1.2mm)
    text(size: 8.2pt, fill: soft-ink)[#k("+") public: any code may use it.]
  },
  {
    set text(size: 9.3pt)
    set par(leading: 0.5em)
    let st(n, body) = block(above: 0.55em, below: 0.55em, grid(columns: (5.4mm, 1fr), align: (left + top, left + top), move(dy: 0.3mm, goal(n)), body))
    st(1)[*The name* of the class: a noun, with a capital letter.]
    st(2)[*Attributes*, A to C: what every machine remembers. A line reads: sign, name, colon, type.]
    st(3)[*The constructor*, D, sets up a new machine. It is named after the class, and no type follows it.]
    st(4)[*Methods*, E and F: what every machine can do. In the brackets: what a method needs. After them: the type that it gives back, or #k("void") for nothing.]
  })

#sec([Like this], [from the box to an object], note: [In Java, the three lines stand in #k("main").])
To use a class, its box is enough. Line 1 makes *an object*: one machine, with values of its own.
#v(-0.4mm)
#grid(columns: (50mm, 71mm, 1fr), column-gutter: 3mm, align: (left + top, left + top, center + top),
  listing(D.py_use, lang: "python", title: "Python", size: 7.6pt),
  listing(D.jv_use, lang: "java", title: "Java", size: 7.6pt),
  {
    v(0.6mm)
    object-box("a", D.box.name, D.a_after.map(r => (r.at(0), r.at(1))))
    v(-2.2mm)
    text(size: 8.2pt, fill: soft-ink)[the object after line 3]
  })
#v(-0.6mm)
#text(size: 9.4pt)[Line 1 fits D: it hands over one #k("int"), the tickets on a new roll. Line 3 fits F: it hands over an #k("int") and gets a #k("String") back. Both languages print #k(D.use_prints.at(0)). Python writes #k("insert_coin") for #k("insertCoin") and #k("False") for #k("false").]

#sec([Your turn], [one more sentence, one line less], note: [Use the two worked examples.])
#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  [The owner adds: “Each machine knows the name of its shop.” Write the new line of the box. \ #k("+") #blank(w: 22mm) #k(":") #blank(w: 22mm)],
  [Stop after line 2. What does the object hold then? \ #k("coins =") #blank(w: 10mm) #h(2mm) #k("tickets =") #blank(w: 10mm) #h(2mm) #k("paid =") #blank(w: 12mm)])

#page-end()
#sec([Like this], [the same class as code], note: [The numbers are the four steps of the first worked example.])
A programmer writes the class from its box. The box gives every header. What happens inside a method is the programmer's work.
#v(-0.4mm)
#grid(columns: (92mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
  {
    listing(D.py_class, lang: "python", title: "Python", size: 7.4pt, tags: D.tags.python)
    v(-1mm)
    block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), {
      set text(size: 9pt)
      set par(leading: 0.5em)
      [Python writes no types: the box keeps them. Java writes each type first: #k("int grams"). Here Java has no keyword before a member, and the box draws that as #k("+"). Read line F of the box aloud: “public, weigh, takes an int called grams, gives back a String”.]
    })
  },
  listing(D.jv_class, lang: "java", title: "Java", size: 7.4pt, tags: D.tags.java))

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [A line reads one way.], [Sign, name, colon, type. A method has brackets: what goes in stands inside them, what comes back stands after them.]),
    (2, [A class box holds no object's values.], [It is the design. Each object that is made from it keeps values of its own.]),
    (3, [A box says what, not how.], [It shows what a method takes and gives back. What happens inside is in the code.]),
  ).map(((n, a, b)) => block(width: 100%, height: 23.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Two machines are made from the class of the worked example. Trace the five lines.
  #v(0.2mm)
  #grid(columns: (1fr, 33mm), column-gutter: 5mm, align: (left + top, left + top),
    {
      grid(columns: (46mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
        listing(D.py_trace, lang: "python", title: "Python", size: 7.4pt),
        listing(D.jv_trace, lang: "java", title: "Java", size: 7.4pt))
      part-in("a", 2)[Fill in the two objects, as line 5 leaves them.]
      part-in("b", 1)[Line 4 prints #blank(w: 22mm). #h(2mm) Line 5 prints #blank(w: 22mm).]
      part-in("c", 1)[The owner sets up a third machine, #k("c"). Count what there is now: \ #blank(w: 8mm) class box(es) and #blank(w: 8mm) object(s).]
    },
    {
      empty-object("a")
      v(-1.5mm)
      empty-object("b")
    })
]
#page-end()
#Q(2, parts: true)[
  Not every noun becomes an attribute. Tick where the box of the worked example puts each thing.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, with-marks(2, {
    set text(size: 9.4pt)
    rows-table((1fr, 22mm, 22mm, 27mm, 25mm), ([(a) #h(3pt) one tick in each row: the first row is done], [an attribute], [a parameter], [what comes back], [not in the box]),
      ([the tickets left on the roll], ticked, tick-box, tick-box, tick-box,
       [the weight on the plate], tick-box, tick-box, tick-box, tick-box,
       [the words on the ticket], tick-box, tick-box, tick-box, tick-box,
       [whether a coin is waiting], tick-box, tick-box, tick-box, tick-box,
       [the colour of the machine], tick-box, tick-box, tick-box, tick-box), row-h: 5.3mm, al: center)
  }))
  #part("b", m: 1)[Defend your tick for the weight on the plate. #ln(1)]
]
#Q(3, parts: true)[
  Each pair differs in one detail. An underlined member is shared by all the objects of its class.
  #let pair(i) = stack(dir: ttb, spacing: 1.9mm, mline(D.pairs.at(i).at(0)), mline(D.pairs.at(i).at(1)))
  #let one(l, i, body) = block(above: 0.62em, below: 0.5em, width: 100%, grid(columns: (6mm, 56mm, 1fr, 0pt), align: (left + top, left + top, left + horizon, right + bottom),
    [(#l)], pair(i), [#plan((t: "m", m: 1))#set par(leading: 0.5em); #body], move(dx: 9mm, box(width: 9mm, align(right, marks(1))))))
  #one("a", 0)[The second takes #gap(16mm) and gives back #gap(16mm).]
  #one("b", 1)[The method is the #gap(16mm) line. Its mark: #gap(22mm).]
  #one("c", 2)[A coin goes into machine #k("a"). How many coins has #k("b") then? \ By the first line #gap(8mm), by the second #gap(8mm).]
]
#land(2)
#Q(4)[
  A Secondary 4 student drew the box of the worked example from memory, just before the bell. Four of its six lines break the notation. For each one, write its letter and say what is wrong with it.
  #block(width: 100%, above: 0.5em, below: 0.2em, breakable: false, grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    class-box(D.hurried, letters: true),
    {
      set text(size: 9.4pt)
      rows-table((13mm, 1fr), ([line], [what is wrong with it]), ([], []) * 4, row-h: 7.7mm)
    }))
]
#Q(5, parts: true)[
  The factory's design for next year's machine. Nobody has written its code yet.
  #block(width: 100%, above: 0.5em, below: 0.2em, breakable: false, grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    class-box(D.signs),
    {
      set par(leading: 0.52em)
      text(size: 9.2pt)[#k("+") *public*: any code may use it. \ #k("−") *private*: only the code inside this class. \ #k("#") *protected*: this class, and classes built on it (floor 02).]
      part-in("a", 1)[The owner's program holds a machine #k("a"). Tick what the design lets that program do.]
      v(-0.6mm)
      pad(left: 6mm, text(size: 9.4pt, grid(columns: (auto, auto), column-gutter: 4mm, row-gutter: 1.8mm,
        [#tick-box #h(3pt) call #k("insertCoin()")], [#tick-box #h(3pt) set #k("coins") to 0],
        [#tick-box #h(3pt) call #k("printTicket(\"free\")")], [#tick-box #h(3pt) call #k("getCoins()")])))
    }))
  #part("b", m: 1)[A classmate says: “Private means that nobody can see it.” Say why this is wrong. #ln(1)]
  #part("c", m: 1)[Only #blank(w: 22mm) is meant to call #k("printTicket"). \ What could a cheeky program do if it were public? #ln(1)]
]
#page-end()
#Q(6, parts: true)[
  The technician asks for two more methods. A designer adds their lines to the box.
  #part("a", m: 2)[Write the header of each method in your language.
    #v(-0.8mm)
    #grid(columns: (auto, 1fr), column-gutter: 4mm, row-gutter: 0.8mm, align: (left + bottom, left + bottom),
      mline(D.new_lines.at(0)), gap(100%), mline(D.new_lines.at(1)), gap(100%))]
  #part("b", m: 1)[Now the other way. A Java header: #k(D.heavy_java) \ Its line of the box: #blank(w: 100mm)]
  #part("c", m: 1)[A machine has 45 tickets left. Then #k("refill(20)") is called. Is the box alone enough to be sure how many tickets the machine has now? Give a reason. #ln(1)]
]
#Q(7, parts: true)[
  A customer puts in two coins and then weighs two watermelons. Predict what the program prints.
  #v(0.2mm)
  #grid(columns: (58mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
    listing(D.py_coins, lang: "python", title: "Python", size: 7.4pt),
    listing(D.jv_coins, lang: "java", title: "Java", size: 7.4pt))
  #part("a", m: 2)[It prints three lines: #h(1mm) #blank(w: 25mm) #h(2mm) #blank(w: 25mm) #h(2mm) #blank(w: 25mm)]
  #part("b", m: 1)[The machine has taken #blank(w: 8mm) coins and given #blank(w: 8mm) ticket(s).]
]
#Q(8, parts: true)[
  Upgrade the design of the worked example. A customer may now put in several coins before the first weighing, and each coin buys one ticket.
  #part("a", m: 1)[Line #blank(w: 9mm) of its box cannot do this. #h(1mm) Put in its place: #k("+") #blank(w: 24mm) #k(":") #blank(w: 18mm)]
  #part("b", m: 2)[Say in words what each method must now do to your new attribute. \ #k("insertCoin") #blank(w: 58mm) #h(3mm) #k("weigh") #blank(w: 62mm)]
]
#land(3)
#Q(9, parts: true)[
  A stepper at the fitness corner counts steps. A resident wrote its class in Python, which shows no types. Work back from the code to the box: each type follows from what the code does.
  #part("a", m: 3)[Draw its class box beside the code. You may not need every line.]
  #block(width: 100%, above: 0.4em, below: 0.2em, breakable: false, pad(left: 6mm, grid(columns: (84mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_stepper, lang: "python", title: "Python", size: 7.4pt),
    class-box((name: none, attrs: 2, ops: 5), width: 100%, write: 5.7mm))))
  #part("b", m: 1)[Write the Java header of #k("reached"). #blank(w: 70mm)]
]
#page-end()
#Q(10, parts: true)[
  In question 9 the stepper is told its target at every call. That is *design A*. Here are two more. \
  *Design B:* each stepper keeps its own target, set when the stepper is made. \
  *Design C:* all steppers share one target.
  #part("a", m: 2)[Write the three lines of B's box that differ from A's.
    #v(-0.8mm)
    #grid(columns: (auto, 1fr, auto, 1fr), column-gutter: 3mm, row-gutter: 0.8mm, align: left + bottom,
      [an attribute], blank(w: 100%), [the constructor], blank(w: 100%),
      [#k("reached")], grid.cell(colspan: 3, blank(w: 61mm)))]
  #part("b", m: 1)[C's box has B's attribute with one mark more. Which mark? #blank(w: 40mm)]
  #part("c", m: 1)[Write A, B or C: the design that fits each need best.
    #v(-0.8mm)
    #grid(columns: (1fr, auto), row-gutter: 0.6mm, align: (left + bottom, right + bottom),
      [The steppers at the void deck are set for 100 steps, and the ones at the park for 200.], blank(w: 10mm),
      [A grandmother aims for 50 steps and her grandson for 300, in turns, on one stepper.], blank(w: 10mm),
      [For a fitness month, one line of code raises the target of every stepper.], blank(w: 10mm))]
]
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 66mm), column-gutter: 6mm, align: (left + top, left + top),
    {
      [An AED is a machine that can save a person whose heart has stopped. In Singapore's housing estates, the aim is one for every two blocks, in a cabinet at a lift lobby. A~program keeps track of the cabinets.]
      set list(spacing: 0.55em)
      [
        - A cabinet knows its block, such as #k("Blk 204A"), the year in which its pads were put in, and whether its door is open.
        - Its door can be opened and closed.
        - New pads can be put in: the year is given.
        - A cabinet can say whether its pads are out of date in a given year.
        - Pads last the same number of years at every cabinet.
      ]
      part-in("a", 5)[Construct the UML class diagram of #k("Cabinet").]
    },
    {
      v(0.5mm)
      class-box((name: none, attrs: 5, ops: 6), width: 66mm, write: 5.4mm)
    })
  #part("b", m: 2)[State the type that you gave the attribute for the block, and justify it. #ln(1)]
  #part("c", m: 2)[Outline one thing that the diagram tells about a method, and one thing that it does not tell.
    #v(-0.8mm)
    #grid(columns: (auto, 1fr, auto, 1fr), column-gutter: 3mm, align: left + bottom, [It tells], blank(w: 100%), [It does not tell], blank(w: 100%))]
]
#sec([Jio a friend], [set your own question])
Write one line of a class box: a new method for the weighing machine. Your friend writes its header in Python or Java, and says what goes in and what comes back. Then swap.
#block(breakable: false, jio-box(q-lines: 2, a-lines: 2))

#page-end()
#sec([Knock next door], [other points of view], note: [The same box looks different from each flat. Knock on at least two doors.])
#K(2)[Two builders share the work, each with a copy of the worked example's box: one writes the class, the other the owner's program, which uses it. Later the first changes one thing in secret: a method's name, a parameter's type or the lines inside a method. Which change is safe, and why?][#ln(2)]
#K(4)[An auntie reads Chinese, an uncle reads Tamil, and a boy of six cannot read. Write the new line of #k("weigh") if each customer first picks a language, and the line of a new method for the boy.][#ln(2)]
#K(8)[A baby born in a Singapore hospital gets a health booklet. Each has the same printed tables: date, weight, height. A nurse fills in one child's rows. Which is like a class, and which like an object: the printed tables, or one child's filled booklet? Which part of a class box does a booklet lack?][#ln(1)]
#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([A class box shows how many coins a machine has taken.], [An underlined member is the most important one.], [A class box is a program in short form.], gap: 0.55em, after: 0.3em, line-gap: 6.8mm)
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.4")[There, #k("notice(1, 2)") hands two arguments to `lifts` and `hours`. In #k("a.weigh(6400)") the argument is #gap(13mm), and in line F the parameter is #gap(13mm).]
    v(0.4mm)
    M("B1.1.2")[The worked example's box leaves out the machine's age and the lines inside its methods. Which big idea is at work? #gap(24mm)]
    v(0.4mm)
    M("B3.1.1")[An object remembers, and an object can do. Which part of a class box shows each: top, middle or bottom? Remembers: #gap(13mm) #h(1mm) Can do: #gap(13mm)]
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
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [
      - Three parts, always: the name, the attributes, the methods.
      - A type for every attribute, parameter and method: #k("void") when nothing comes back. No type after a constructor.
      - Use the names that the question uses.
    ]
  },
  {
    v(3mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      *Guess my box*, a game for two. Read out three lines of a class box and keep its name to yourself: #k("+ speed : int"), #k("+ on : boolean"), #k("+ faster() : void"). A ceiling fan? Then swap.
    ]
  })

#v(1fr)
#next-door-line[The underline of question 3 gets a flat of its own.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#01-01, \#01-03, \#01-04 and \#01-05. The floor shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the three worked examples, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 14 minutes.
    ]
    kp([Play it out], [before the code])[Three pupils are machines. Each holds a card with #k("coins"), #k("tickets") and #k("paid"), and changes it in pencil. A fourth holds the class box and never writes on it. Call out #k("b.insertCoin()"): one card changes. Then ask the fourth pupil how many coins there are. The box cannot say.]
    kp([Two speeds], [same flat])[*More time:* read every line of a box aloud as a sentence, as the note under the Python listing does for line F. \ *Flying:* UML may show a starting value after a type, as in #k("coins : int = 0"). Why is that not the mistake of line A in question 4? In Java, #k("#") also lets in the classes of the same package, and a member with no keyword is open to its package only. Find out what a package is, and why these pages draw such a member as #k("+").]
  },
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts on the pages.* #F.map.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }))
