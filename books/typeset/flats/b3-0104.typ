// Blk B3 #01-04: defining classes and creating objects. Its plan is blueprint/maps/b3-0104.json, and its listings,
// its class boxes and the numbers of its worked morning come from code/make_b3_0104_data.py, which runs the printed code.
#import "../flat.typ": *
#import "../uml.typ": class-box, object-box, names-and-objects, member
#let (F, opener, land, Q, K, M, can-table, next-door, flat-pages, keyplan, kp) = kit("B3.1.4")
#let D = json("../gen/b3-0104.json")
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
#let gap(w) = box(width: w, height: 4.6mm, baseline: 18%, stroke: (bottom: 0.7pt + ink))
// as high as a gap and as wide as nothing: it keeps a row without a gap on the same line as a row with one
#let strut = box(width: 0pt, height: 4.6mm, baseline: 18%)
// statements with numbers, some with a gap to write in
#let gap-listing(rows, w: 100%, title: none) = block(width: w, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  if title != none {
    block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond(upper(title), weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  }
  block(width: 100%, inset: (x: 5pt, top: 4.5pt, bottom: 5pt), above: 0pt,
    grid(columns: (6.2mm, 1fr), rows: (5.5mm,) * rows.len(), align: (right + horizon, left + horizon),
      ..rows.enumerate().map(((i, r)) => (pad(right: 5pt, text(font: "Fira Mono", size: 6.4pt, fill: concrete, str(i + 1))), r)).flatten()))
})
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
// an object box that shows only the two values that the methods change
#let two-rows(name, state: none, blank: 12mm) = object-box(name, "Ride", (("left", if state == none { none } else { str(state.at(0)) }), ("coins", if state == none { none } else { str(state.at(1)) })), blank: blank)
// the three rides of the shop, by their names in the program
#let ride(name) = D.rides.find(r => r.name == name)
// a statement of the Python as Java writes it, for the notes
#let jv(s) = k(s)
// the numbers beside the two listings of the class: the same four jobs in both languages
#let tags-py = ((str(D.tags_py.ctor), 1), (str(D.tags_py.own), 2), (str(D.tags_py.does), 3), (str(D.tags_py.tells), 4)).to-dict()
#let tags-jv = ((str(D.tags_jv.ctor), 1), (str(D.tags_jv.own), 2), (str(D.tags_jv.does), 3), (str(D.tags_jv.tells), 4)).to-dict()

// ---------- the pictures ----------
#let arrow(w: 6mm) = box(width: w, height: 2.2mm, {
  place(left + horizon, line(length: w - 1.5mm, stroke: 0.9pt + c.deep))
  place(right + horizon, polygon(fill: c.deep, stroke: none, (0mm, 0mm), (1.9mm, 1.1mm), (0mm, 2.2mm)))
})
// The worked morning: every statement, and the two values that change in each ride. A value that the statement
// has just set is written by hand, and the others are grey.
#let morning-table = {
  let cell(state, mine, i) = if state == none { [] } else if mine { hand(size: 9.6pt, str(state.at(i))) } else { text(size: 8.8pt, fill: concrete, str(state.at(i))) }
  set text(size: 9.2pt)
  table(columns: (5mm, 1fr, 11.5mm, 11.5mm, 11.5mm, 11.5mm), rows: (auto, auto) + (5.5mm,) * D.morning.len(), align: (x, y) => (if x == 0 { right } else if x == 1 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 1 { ink } else if y == 0 { none } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x == 2 or x == 4 { 0.6pt + rule-grey } else { none }),
    table.cell(rowspan: 2, colspan: 2, fill: pale, align: left + bottom, cond([the statement, in Python], weight: 700, size: 7.6pt, track: 0.03em)),
    table.cell(colspan: 2, fill: pale, cond([the rocket], weight: 700, size: 7.6pt, track: 0.03em)),
    table.cell(colspan: 2, fill: pale, cond([the pony], weight: 700, size: 7.6pt, track: 0.03em)),
    ..("left", "coins", "left", "coins").map(x => table.cell(fill: pale, tt(x, size: 6.8pt))),
    ..D.morning.enumerate().map(((i, r)) => (tt(str(i + 1), size: 6.4pt, fill: concrete), text(size: 7.4pt / 0.848, raw(r.says, lang: "python")),
      cell(r.rocket, r.on == "rocket", 0), cell(r.rocket, r.on == "rocket", 1), cell(r.pony, r.on == "pony", 0), cell(r.pony, r.on == "pony", 1))).flatten())
}
// One statement that makes an object, in three steps.
#let one-birth = {
  let step(title, body) = block(width: 100%, height: 22.4mm, radius: 2.4pt, stroke: 0.7pt + ink, inset: (x: 5pt, top: 3.6pt, bottom: 3pt), {
    set par(leading: 0.5em)
    set text(size: 8.9pt)
    block(below: 1.6mm, cond(title, weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
    body
  })
  block(width: 100%, above: 0.6em, below: 0.5em, breakable: false,
    grid(columns: (1fr, 6mm, 1.14fr, 6mm, 1fr), align: (left + top, center + horizon, left + top, center + horizon, left + top),
      step([A NEW OBJECT])[#k("Ride(\"Rasa Sayang\", 60)") makes a new `Ride` object, not yet filled in. Java writes `new` in front. This is *instantiation*.],
      arrow(),
      step([THE CONSTRUCTOR, AT #h(1pt)#num(1)])[It runs by itself, once, on that object. `self` is the new object, `tune` gets #k("\"Rasa Sayang\"") and `seconds` gets #k("60"). Its four lines fill the object in.],
      arrow(),
      step([THE NAME])[The call hands the finished object to the name `rocket`. The constructor has no `return`: handing over is the call’s own job.]))
}

// Question 10: three names and two objects. The learner draws the arrow of `favourite`.
#let fav-pic(label) = box({
  place(top + left, dy: -1.2mm, cond(label, weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
  names-and-objects(("rocket", "boat", "favourite"),
    (object-box(none, "Ride", (("coins", none),), blank: 9mm), object-box(none, "Ride", (("coins", none),), blank: 9mm)), to: (0, 1, none), gap: 11mm)
})
// Question 11: two pails, their two names, and the two names that the method has for them while the call runs.
#let pour-pic = box({
  place(top + left, dy: -1.2mm, cond([WHILE THE CALL RUNS], weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
  names-and-objects(("red", "blue", "self", "other"),
    (object-box(none, "Pail", (("fish", none),), blank: 9mm), object-box(none, "Pail", (("fish", none),), blank: 9mm)), to: (0, 1, none, none), gap: 14mm)
})
#let noon = D.q12.noon
// a ride that speaks, after the shop has closed
#let says(who, body) = block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, top: 5pt, bottom: 6pt), {
  set text(size: 9.3pt)
  set par(leading: 0.56em)
  block(below: 1.5mm, cond(upper(who), weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
  body
})

#let pages = flat-pages[
#opener(
  before: (("B3.1.2", [class boxes]), ("B3.1.3", [static or instance]), ("B2.3.4", [parameters, return])),
  story: [The site brings two pets to life and runs a shelter, in lesson B3.1.4.],
  agak: [Three kiddie rides stand outside the mama shop: a rocket, a pony and a bumboat. Each has its own tune and its own number of seconds for a one-dollar coin. The technician did not write three programs. One class, `Ride`, was enough: each ride is an object made from it.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 10.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) A coin buys 60 seconds on the rocket. A coin goes in, and 70 seconds later a second coin. How many seconds are left then?], blank(w: 14mm),
        [(b) The technician changes one line of the class. How many of the three rides behave in the new way?], blank(w: 14mm),
        [(c) The program says #k("favourite = rocket"). How many rides does the program have now?], blank(w: 14mm))
    })])

#sec([Like this], [one plan, three rides], note: [The class is the plan. An object is one ride made from it.])
The class box says what every ride *has*, its four attributes, and what every ride *can do*, its methods. A coin adds the ride’s own `seconds` to its `left`. `tick` lets time pass: it takes `passed` away from `left`, and stops at 0. Each statement names the one ride that it is for.
#v(-0.6mm)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    class-box(D.box)
    v(-1.4mm)
    block(width: 62mm, small-note[The class box of `Ride`. It spells names as Java does: Python writes `insert_coin` for `insertCoin`.])
  },
  morning-table)
#v(-1.2mm)
#small-note[The ride that a statement is for is written by hand, and the other ride is grey. Java writes statement 1 as #k(D.make_java.rocket) and statement 3 as #k("rocket.insertCoin();"). In a program, time passes for a ride only when a statement says so: statements 4 and 5 are the same 20 seconds, told to each ride.]

An *object box* shows the values of one object at one moment: its *state*. Here the morning has ended.
#v(-0.8mm)
#grid(columns: (auto, auto, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + top),
  object-box("rocket", "Ride", (("tune", D.morning_ends.rocket.at(0)), ("seconds", D.morning_ends.rocket.at(1)), ("left", D.morning_ends.rocket.at(2)), ("coins", D.morning_ends.rocket.at(3)))),
  object-box("pony", "Ride", (("tune", D.morning_ends.pony.at(0)), ("seconds", D.morning_ends.pony.at(1)), ("left", D.morning_ends.pony.at(2)), ("coins", D.morning_ends.pony.at(3)))),
  block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, top: 5pt, bottom: 6pt),
    grid(columns: (1fr, auto), column-gutter: 4mm, align: (left + top, right + top),
      {
        set text(size: 9.4pt)
        set par(leading: 0.55em)
        cond([YOUR TURN], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
        v(-1.4mm)
        [The bumboat has a morning of four statements. Fill in its box.]
        v(0.2mm)
        stack(dir: ttb, spacing: 2.3mm, ..((D.turn.make,) + D.turn.calls).map(x => text(size: 7.3pt / 0.848, raw(x, lang: "python"))))
      },
      box(fill: white, radius: 2.2pt, align(left, object-box("boat", "Ride", (("tune", none), ("seconds", none), ("left", none), ("coins", none)), blank: 19mm))))))

#page-end()
#sec([Like this], [the plan in code], note: [Reading a class runs nothing. Its lines wait for an object.])
Here is the class in both languages. The numbers mark the same four jobs: #num(1) the *constructor*, #num(2) a value that the constructor sets by itself, #num(3) a method that changes the object, and #num(4) a method that hands back a value.
#v(-0.4mm)
#grid(columns: (93mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  {
    listing(D.py_class, lang: "python", title: "Python", size: 7.6pt, tags: tags-py)
    v(-1mm)
    small-note[*Where Java’s class differs.* Its attributes are named at the top, each with a type (lines #D.java_lines.fields.at(0) to #D.java_lines.fields.at(1)). Its constructor has the name of the class. A method says in front what it hands back: `void` means nothing. Inside a method, Java writes `left` where Python writes #k("self.left"). It needs `this.` only in lines #D.java_lines.this.at(0) and #D.java_lines.this.at(1), where a parameter has the name of an attribute.
      #v(0.6mm)
      The statements that use a class stand under it in Python. In Java they stand in `main`, in a class of its own. This flat prints them without that frame.]
  },
  listing(D.jv_class, lang: "java", title: "Java", size: 7.6pt, tags: tags-jv))
#v(0.2mm)
#one-birth
#v(1mm)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + top),
  names-and-objects(("rocket",), (object-box(none, "Ride", (("tune", "\"Rasa Sayang\""), ("seconds", "60"), ("left", "0"), ("coins", "0"))),), to: (0,), gap: 12mm),
  {
    [*The truer picture.* A box with the name in its head is a shortcut. The name is not part of the object: it is a label that *holds* the object, and the arrow shows which one. The object’s own head says only its class.

     A call of a method works like the constructor’s call. In #k("pony.tick(20)"), `self` is the object that the name `pony` holds, and `passed` is 20. So only the pony’s `left` changes.]
  })
#v(-0.6mm)
#tint-note([Your turn])[The call #k("rocket.insert_coin()"). #h(2mm) `self` is the object that the name #blank(w: 16mm) holds. \ Line #blank(w: 8mm) of the Python adds 1 to its #blank(w: 16mm), and line #blank(w: 8mm) adds its own #blank(w: 18mm) to its `left`.]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([One class, many objects.], [The class is written once. Each object has its own four values.]),
    ([The name before the dot picks the object.], [Inside the method it is `self`. In Java it is `this`.]),
    ([A name holds an object. It is not the object.], [A second name for a ride is not a second ride.]),
  ).map(((a, b)) => block(width: 100%, height: 19.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
Every question starts with *three new rides*: a coin buys #ride("rocket").seconds seconds on the rocket, #ride("pony").seconds on the pony and #ride("boat").seconds on the boat. Statements are in Python. Java writes #k("rocket.insertCoin();") and #k("pony.isRunning()").
#v(-2.4mm)
#land(1)
#Q(1, parts: true)[
  #part("a", m: 2)[Four statements run, one after another. Fill in the rocket’s box after each one.
    #block(width: 100%, above: 0.7em, below: 0.1em, breakable: false,
      grid(columns: (auto, 1fr, auto, 1fr, auto, 1fr, auto), align: (left + bottom, center + bottom, left + bottom, center + bottom, left + bottom, center + bottom, left + bottom),
        ..D.q1.enumerate().map(((i, x)) => (
          stack(dir: ttb, spacing: 1.5mm, [#tt(str(i + 1), size: 6.4pt, fill: concrete) #h(0.6mm) #cl(x, size: 7.2pt)], two-rows("rocket")),
          if i < 3 { pad(bottom: 7mm, arrow(w: 5mm)) })).flatten().filter(x => x != none)))]
  #part("b", m: 1)[How many statements changed the boat? #blank(w: 9mm) #h(5mm) The pony’s `left` at the end: #blank(w: 12mm)]
]
#Q(2, parts: true)[
  The pony has one coin in, so its `left` is #D.q2.left. Take each call below alone, on that pony.
  #part("a", m: 2)[A method *changes* its object, or it *tells* something about it. Fill in the table.
    #block(width: 100%, above: 0.6em, below: 0em, breakable: false, {
      set text(size: 9.4pt)
      ruled((46mm, 1fr, 1fr, 1fr), ([the call], [changes the pony? yes or no], [it hands back], [`left` after it]),
        D.q2.calls.map(x => (k(x), [], [], [])).flatten(), row-h: 5.6mm)
    })]
  #part("b", m: 1)[A cousin writes #k("print(pony.tick(30))") to see the seconds left. Python shows `None`, and Java refuses the line: `tick` hands back nothing. After the call, print #blank(w: 26mm).]
]
#Q(3, parts: true)[
  #part("a", m: 2)[Take each line alone. Tick *cannot* if Python stops at it with an error and Java refuses it.
    #block(width: 100%, above: 0.7em, below: 0em, breakable: false, grid(columns: (1fr, 1fr), column-gutter: 9mm, row-gutter: 2.8mm,
      ..(1, 2, 0, 3).map(i => [#k(D.q3.at(i)) #h(1fr) #tick-box #h(1mm) can #h(3mm) #tick-box #h(1mm) cannot])))]
  #part("b", m: 1)[Both lines that cannot run name the #blank(w: 15mm) before the dot, where an #blank(w: 15mm) must stand.]
]
#land(2)
#Q(4, parts: true)[
  Two runs make the same three calls on a new pony, in a different order.
  #part("a", m: 2)[Each run ends with #k(D.q4.last). What does it show?
    #block(width: 100%, above: 0.6em, below: 0em, breakable: false, {
      set text(size: 9.4pt)
      ruled((13mm, 1fr, 1fr, 1fr, 30mm), ([run], [first], [then], [last], [it shows]),
        ([A], ..D.q4.a.map(k), [], [B], ..D.q4.b.map(k), []), row-h: 5.6mm, first: center)
    })]
  #part("b", m: 1)[In run A, just before the second coin, `left` is #blank(w: 10mm). Without the stop at 0 it would be #blank(w: 12mm).]
]
#Q(5)[
  The afternoon rain got into the technician’s notes, and three names have run. The notes still show four statements on three new rides, and the three boxes at the end. Write the names back in.
  #block(width: 100%, above: 0.5em, below: 0em, breakable: false,
    grid(columns: (1fr, auto, auto, auto), column-gutter: 4mm, align: (left + horizon, left + horizon, left + horizon, left + horizon),
      block(fill: pale, radius: 2pt, inset: (x: 5pt, y: 2.4pt), grid(columns: (5mm, auto), rows: (5mm,) * D.q5.rows.len(), align: (left + horizon, left + horizon),
        ..D.q5.rows.enumerate().map(((i, r)) => ([#strut#tt(str(i + 1), size: 6.4pt, fill: concrete)], if r.starts-with("____") { [#gap(15mm)#cl(r.slice(4), size: 7.6pt)] } else { [#strut#cl(r, size: 7.6pt)] })).flatten())),
      two-rows("rocket", state: D.q5.ends.rocket), two-rows("pony", state: D.q5.ends.pony), two-rows("boat", state: D.q5.ends.boat)))
]

#page-end()
#Q(6, parts: true)[
  A second-hand ride plays “#D.q6.tune” for #D.q6.seconds seconds, and its counter already shows #D.q6.coins coins. Its object must not start at 0, so the constructor must take the number of coins as a *third value*.
  #part("a", m: 1)[The new header, in Python or Java: #h(1fr) #blank(w: 90mm)]
  #part("b", m: 1)[One line of its body must change. Write the new line: #h(1fr) #blank(w: 58mm)]
  #part("c", m: 1)[Make this ride, with the name `old`: #h(1fr) #blank(w: 86mm)]
  #part("d", m: 1)[A classmate ends the constructor with #k(D.q6.last_py), to hand the ride back. Python stops when a ride is made, and Java refuses #k(D.q6.last_jv). A constructor hands back #blank(w: 18mm).]
]
#Q(7, parts: true)[
  Python’s header is #k(D.q7.header), with two names in its brackets. Yet the call #k(D.q7.call) gives only one value.
  #part("a", m: 1)[In this call, `self` is #blank(w: 40mm) and `passed` is #blank(w: 10mm).]
  #part("b", m: 1)[A classmate writes #k(D.q7.wrong). Python stops: `tick` takes 2 values and got #blank(w: 9mm). \ The value that the classmate did not count stands before the #blank(w: 14mm).]
  #part("c", m: 1)[In Java the object before the dot is called `this`. The constructor says #k(D.jv_class.at(D.java_lines.this.at(0) - 1).trim()) and then plain #k(D.jv_class.at(D.java_lines.plain - 1).trim()). Why does only the first line need `this.`? #ln(1)]
]
#Q(8, parts: true)[
  A coin goes into the rocket. It is counted, and the rocket does not move: the gecko has been at the class. After one coin, #k(D.q8.use.at(2)) shows #k(D.q8.shown) in both languages.
  #part("a", m: 1)[Python: the line that adds the seconds now reads #k(D.q8.py.at(2).trim()). Write it as it should be. #h(1fr) #blank(w: 80mm)]
  #part("b", m: 1)[The gecko’s `left` is gone after the call: a #blank(w: 15mm) name. Rides that now stand still: #blank(w: 9mm) of 3.]
  #part("c", m: 1)[Java: two lines of the constructor now read #k(D.q8.jv.at(1).trim()) and #k(D.q8.jv.at(2).trim()). Write them as they should be. #h(1fr) #blank(w: 44mm) #h(2mm) #blank(w: 54mm)]
  #part("d", m: 1)[A Java attribute that no line has set holds 0 if it is an `int`, and `null`, no object at all, if it is a `String`. After the gecko’s constructor: #h(3mm) `seconds` is #blank(w: 12mm) #h(3mm) `tune` is #blank(w: 14mm)]
]
#land(3)
#Q(9, parts: true)[
  #block(width: 100%, above: 0.2em, below: 0.1em, breakable: false, pad(right: -9mm,
    grid(columns: (1fr, 55mm, auto), column-gutter: 4mm, align: (left + horizon, left + horizon, left + horizon),
      [A fish stall keeps its male fighting fish one to a jar: two in one jar will fight. Its program has a class `Betta`, and four statements run.],
      listing(D.q9.py, lang: "python", size: 7.2pt, width: 55mm),
      class-box(D.q9.box, size: 7pt))))
  #grid(columns: (1.6fr, 1fr), column-gutter: 13mm, align: (left + top, left + top),
    part("a", m: 1)[After line 2: #h(1mm) objects #blank(w: 9mm), jars needed #blank(w: 9mm)],
    part("b", m: 1)[Line 4 shows #blank(w: 13mm).])
  #part("c", m: 1)[Between lines 2 and 3 the two fish have equal values, and #k("a == b") is still #blank(w: 14mm). For objects of a class like this one, `==` asks whether the two names hold #blank(w: 34mm).]
]

#page-end()
#Q(10, parts: true)[
  A boy of six has a favourite ride, and he changes his mind. Five statements run on new rides. The pictures show the names and the objects, and leave the pony out: no statement touches it.
  #block(width: 100%, above: 1.1em, below: 0.1em, breakable: false, pad(right: -9mm,
    grid(columns: (50mm, 1fr, 1fr), column-gutter: 4mm, align: (left + horizon, center + horizon, center + horizon),
      listing(D.q10.py, lang: "python", size: 7.2pt, width: 50mm),
      fav-pic([AFTER LINE 2]), fav-pic([AFTER LINE 5]))))
  #part("a", m: 2)[In each picture, draw the arrow of `favourite` and fill in `coins` in both boxes.]
  #part("b", m: 1)[With the pony, the program now has #blank(w: 9mm) `Ride` objects, and #blank(w: 9mm) names that hold one.]
  #small-note[Java: line 1 is #k(D.q10.java_first) and line 3 is #k(D.q10.java_third).]
]
#Q(11, parts: true)[
  Longkang fishing at a fish farm: a brother’s pail is #k(D.q11.calls.at(0)) and his sister’s is #k(D.q11.calls.at(1)). He pours his catch into her pail: #k(D.q11.calls.at(2)). The picture shows this call.
  #block(width: 100%, above: 0.9em, below: 0.1em, breakable: false,
    grid(columns: (81mm, 1fr), column-gutter: 5mm, align: (left + horizon, center + horizon),
      listing(D.q11.py_class, lang: "python", size: 7.2pt, width: 81mm),
      pour-pic))
  #part("a", m: 2)[The method has two names of its own. Draw the arrows of `self` and `other`. Then write the fish in each pail when the call has ended.]
  #part("b", m: 1)[In a second run the call is #k(D.q11.itself): the red pail is poured into itself. Then `self` and `other` hold #blank(w: 28mm). #k("red.fish") ends at #blank(w: 9mm): the program has lost #blank(w: 9mm) fish.]
  #small-note[Java: #k(D.q11.java_header + " {") holds the lines #k(D.q11.java_body.at(0)) and #k(D.q11.java_body.at(1)). The type of the parameter is the class itself, and `this` stands where Python has `self`.]
]
#Q(12, parts: true)[
  At noon the rocket has #noon.rocket.at(0) seconds left and #noon.rocket.at(1) coins, the pony #noon.pony.at(0) and #noon.pony.at(1), and the boat #noon.boat.at(0) and #noon.boat.at(1). The technician puts the three rides in a list, and a loop adds up the takings.
  #grid(columns: (61mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.q12.py_total, lang: "python", size: 7.2pt, width: 61mm),
    [#part("a", m: 1)[The program shows #blank(w: 12mm).]
     #part("b", m: 1)[Put two lines in place of line 4, so that the program counts the rides that still move. Use `is_running()`. Java’s brace takes a third line. #v(0.4mm) #code-rows(3, first: 4, gap: 6mm)]])
  #part("c", m: 1)[A second loop over the row finds the ride that took the most coins. Before it: #k(D.q12.py_best.at(0)). \ Its body is #k(D.q12.py_best.at(2).trim()) and then #k("best =") #blank(w: 14mm). \ At the end, `best` and #blank(w: 16mm) are two names for one object.]
  #part("d", m: 1)[The pony goes for repair, and #k(D.q12.remove) runs. Then: \ #k("len(row)") #blank(w: 9mm) #h(5mm) #k("pony.coins") #blank(w: 9mm) #h(5mm) `Ride` objects in the program #blank(w: 9mm)]
  #small-note[Java: #k(D.q12.java_row) and #k(D.q12.java_for). An array cannot lose a place: part (d) needs an #k("ArrayList<Ride>").]
]

#page-end()
#Q(13)[
  Write each Java line of the class `Betta` in Python. One has no line in Python: write “none”.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false, {
    set text(size: 9.4pt)
    ruled((62mm, 1fr), ([in Java], [in Python]),
      (D.q13.fields.at(1), D.q13.jv.at(D.q13.rows.at(0) - 1).trim(), D.q13.jv.at(D.q13.rows.at(2) - 1).trim(), D.q13.jv.at(D.q13.rows.at(3) - 1).trim()).map(x => (cl(x, lang: "java"), [])).flatten(), row-h: 6.2mm)
  })
]
#land(4)
#Q(14, parts: true)[
  #pad(right: -9mm, grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, left + top),
    [A gasing is a spinning top. At the community club’s contest each top is spun several times, and only its longest spin counts. The program has one class, `Gasing`.
     #set list(spacing: 0.6em)
     - A new top has its colour, a best spin of 0 seconds, and 0 tries.
     - `spin` records one try: `tries` grows by 1, and a spin longer than `best` becomes the new `best`.
     - `beats` returns true if this top’s `best` is the longer one.],
    class-box(D.q14.box, size: 7pt)))
  #v(-1.6mm)
  #part("a", m: 6)[Construct the class `Gasing`, in Python or Java. #h(1fr) #text(size: 8.6pt, fill: soft-ink)[Python needs about half of these lines.]]
  #v(-0.2mm)
  #pad(left: 6.2mm, right: -9mm, grid(columns: (1fr, 1fr), column-gutter: 4mm, code-rows(11, gap: 5.9mm), code-rows(11, first: 12, gap: 5.9mm)))
  #with-marks(2, grid(columns: (66mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    part("b")[Construct statements that make a red top and a blue top, and record a spin of #D.q14.first seconds for the red top.],
    pad(top: 1.2mm, code-rows(3, gap: 5.9mm))))
  #part("c", m: 2)[The red top then spins for #D.q14.then.at(0) and #D.q14.then.at(1) seconds, and the blue top once, for #D.q14.blue. State: \ #k("red.best") #blank(w: 12mm) #h(6mm) #k("red.tries") #blank(w: 12mm) #h(6mm) what #k("red.beats(blue)") returns #blank(w: 16mm)]
]

#sec([Jio a friend], [set your own question])
Write four secret statements for the pony: coins and ticks, in an order of your own. Give your friend only its box at the end, `left` and `coins`. Your friend writes four statements that end in the same box. Are they yours?
#jio-box(q-lines: 1, a-lines: 2)

#page-end()
#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(1)[
  An engineer opens the machine and looks at its memory. Three rides are three sets of values. The methods are kept once, with the class, and every ride runs the same lines.
][The technician writes #k("pony.seconds = 120"). Rides that now give 120 seconds for a coin: #blank(w: 9mm) \ Then one line of `tick` is changed in the class. Rides whose `tick` is now different: #blank(w: 9mm)]
#v(1fr)
#K(2)[
  A builder adds a feature and breaks nothing. The shop wants to know how long each ride has really moved, to plan its servicing. A new attribute `ran` counts those seconds, from 0.
][The new line of the constructor, in Python or Java: #blank(w: 46mm) \ A ride has 60 seconds left, and #k("tick(150)") runs. Seconds that the ride really moves: #blank(w: 10mm) \ A careless new line adds `passed` to `ran`. Then `ran` grows by #blank(w: 10mm).]
#v(1fr)
#K(3)[
  A tester tries what nobody planned. The shop has room for a fourth ride that has not come: #k("spare = None"), or #k("Ride spare = null;") in Java. The name holds no object. The tester calls #k("spare.insert_coin()") all the same, and then rides the rocket without a coin: #k(D.door3.free).
][Both languages stop at the first call: no #blank(w: 16mm) stands before the dot. \ On a new rocket, the second call leaves `left` at #blank(w: 12mm) and `coins` at #blank(w: 9mm). \ `tick` checks that `left` is not below 0. It never checks #blank(w: 18mm).]
#v(1fr)
#K(8)[
  The new kid has never seen code, and asks: “Is this book a class too?” Every flat of the book has the same twelve rooms, and each flat fills them with questions of its own.
][The plan of rooms is the #blank(w: 14mm), one flat is an #blank(w: 14mm), and what fills it is its #blank(w: 14mm). \ “So the plan is the first flat.” Like that also can? #blank(w: 10mm) #h(2mm) Nobody can live in a #blank(w: 14mm).]
#v(1fr)
#K(10)[
  A question says: “Construct the class `Ride` from its class box.” One candidate’s constructor starts with #k(D.door10.py.at(0)) and sets the tune and the seconds inside: #k(D.door10.py.at(1).trim()) and #k(D.door10.py.at(2).trim()). It runs.
][Every ride made from it plays #blank(w: 26mm) for #blank(w: 9mm) seconds, the pony too. \ Write the header that fits the class box: #blank(w: 78mm)]

#v(1.6fr)
#sec([Relak one corner], [after closing time])
#block(breakable: false, grid(columns: (1fr, 1fr, 1fr, 44mm), column-gutter: 4mm, align: (left + top, left + top, left + top, left + horizon),
  says([The rocket])[“Who took the last coin today? `self` did.”],
  says([The pony])[“Cannot be. `self` slept all afternoon. I should know: I am `self`.”],
  says([The bumboat])[“You two! There is only one `self` here, and it is me.”],
  {
    set text(size: 9.3pt)
    set par(leading: 0.56em)
    [All three tell the truth. How can that be? \ And what does the pony call itself in Java?]
  }))

#page-end()
#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([`Ride` is the first of the rides.], [#k("rocket.insert_coin()") puts a coin into every ride.], [The last line of a constructor returns the new object.], [#k("favourite = rocket") makes a copy of the rocket.], line-gap: 7mm)

#sec([Letterbox], [mail from other flats], note: [The same idea turns up all over the estate.])
#M("B3.1.2")[After question 6, one line of the class box of `Ride` is out of date. The constructor’s line now reads #k("+ Ride(tune : String, seconds : int,") #blank(w: 22mm) #k(")").]
#M("B3.1.3")[The shop wants one total of the coins of the whole row. That is one value for the class, and not one for each ride: a static attribute. The statement that shows it: #k("print(")#blank(w: 14mm)#k(".total)")]
#M("A3.2.4")[Two fish with equal values are still two objects, and the program tells them apart without help. A table cannot tell two equal rows apart, so every row gets a value of its own: its #blank(w: 20mm) key.]
#M("A1.1.4")[The three objects live in RAM while the program runs. The power fails at noon. When the program starts again, the pony’s `coins` is #blank(w: 9mm). To keep the takings, write them to #blank(w: 22mm).]

#sec([Double confirm], [check before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    set list(marker: tick-box, body-indent: 6pt, spacing: 0.75em)
    [- I marked the stairs with the answers on the site, door code #text(font: "Fira Mono", size: 8.6pt, weight: 700, F.door).
     - I played three rides with friends: each of us kept our own `left` and `coins`.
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
- Copy every name from the class box letter for letter. The rest of the program calls them by those names.
- To trace objects, draw one box for each object. A call can change the object before the dot, and an object in its brackets.
- Python: `self.` before every attribute. Java: `this.` where a parameter has the attribute’s name.

#v(1fr)
#next-door[Next door, the claw machine keeps its prizes behind glass. Before you go: any statement can say #k("rocket.left = 1000") today. Who gets a free ride?]
]

#let key = keyplan(
  doors-note: [The other five doors open at the other flats of this floor.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: Agak-agak, both examples, Landings 1 and 2.
      + Homework: Landing 3, marked on the site.
      + Lesson 2: Landing 4 against the clock, then two doors.
    ]
    kp([Play it out], [before the listings])[Three learners are the rides. Each holds two cards, `left` and `coins`. The class calls statements: “pony, insert coin”, “rocket, tick 20”. Only the ride that is named changes its cards. Then give one learner a second name, and call it.]
    kp([Two speeds], [same flat])[*More time:* play the morning of the first worked example with cards first. \ *Flying:* add `refund()`, which gives the last coin back if the ride has not moved since. What must the object remember?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
