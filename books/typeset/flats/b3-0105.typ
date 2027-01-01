// Blk B3 #01-05: encapsulation and information hiding. Its plan is blueprint/maps/b3-0105.json, and its listings,
// its class boxes and the messages of the two languages come from code/make_b3_0105_data.py, which runs the printed code.
#import "../flat.typ": *
#import "../uml.typ": class-box, member
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B3.1.5", compact: true)
#let D = json("../gen/b3-0105.json")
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
#let minus = sym.minus

// ---------- the picture ----------
// The claw machine, drawn so that it can stand beside its class box: a signboard for the name of the class, the
// glass for what is private, and the panel with the slot, the joystick and the button for what is public.
#let tag(body, fill: ink) = box(fill: fill, radius: 1pt, inset: (x: 2.6pt, y: 1.3pt), cond(body, weight: 700, size: 5.8pt, fill: white, track: 0.1em))
#let machine = box(width: 31mm, height: 47.6mm, {
  let s = 0.9pt + ink
  let thin = 0.6pt + ink
  let at(x, y, body) = place(top + left, dx: x, dy: y, body)
  // the cabinet and its feet
  at(2mm, 45.4mm, rect(width: 4.4mm, height: 2.2mm, fill: ink))
  at(24.6mm, 45.4mm, rect(width: 4.4mm, height: 2.2mm, fill: ink))
  at(0mm, 0mm, rect(width: 31mm, height: 45.6mm, radius: (top: 2.4mm, bottom: 0.6mm), fill: white, stroke: s))
  at(0mm, 0mm, rect(width: 31mm, height: 6.2mm, radius: (top: 2.4mm), fill: c.deep, stroke: s))
  at(0mm, 1.55mm, box(width: 31mm, align(center, cond([1 COIN #h(1.5pt)·#h(1.5pt) 1 PLAY], weight: 700, size: 6.6pt, fill: white, track: 0.1em))))
  // the glass, with the rail, the claw and the prizes
  at(2.4mm, 8.2mm, rect(width: 26.2mm, height: 20.4mm, radius: 0.8mm, fill: c.tint, stroke: 0.8pt + ink))
  at(2.4mm, 10.3mm, line(length: 26.2mm, stroke: thin))
  at(11.2mm, 9.6mm, rect(width: 3.6mm, height: 1.5mm, radius: 0.3mm, fill: ink))
  at(0mm, 0mm, line(start: (13mm, 11.1mm), end: (13mm, 15.2mm), stroke: thin))
  at(12.1mm, 14.9mm, circle(radius: 0.9mm, fill: ink))
  for (x1, x2) in ((12.4mm, 10.2mm), (13.6mm, 15.8mm)) {
    at(0mm, 0mm, line(start: (x1, 16.3mm), end: (x2, 18.4mm), stroke: 0.9pt + ink))
    at(0mm, 0mm, line(start: (x2, 18.4mm), end: (x2 + (13mm - x2) * 0.32, 20.6mm), stroke: 0.9pt + ink))
  }
  at(0mm, 0mm, line(start: (13mm, 16.4mm), end: (13mm, 19.8mm), stroke: 0.9pt + ink))
  // a bear, a ball and a box
  at(4.6mm, 22.4mm, circle(radius: 0.9mm, fill: white, stroke: thin))
  at(7.6mm, 22.4mm, circle(radius: 0.9mm, fill: white, stroke: thin))
  at(4.7mm, 22.9mm, circle(radius: 2.3mm, fill: white, stroke: thin))
  at(6mm, 24.5mm, circle(radius: 0.26mm, fill: ink))
  at(7.4mm, 24.5mm, circle(radius: 0.26mm, fill: ink))
  at(6.45mm, 25.5mm, ellipse(width: 1.1mm, height: 0.8mm, fill: ink))
  at(11.6mm, 23.6mm, circle(radius: 2mm, fill: c.main, stroke: thin))
  at(17.6mm, 23.2mm, rect(width: 4.6mm, height: 4.3mm, radius: 0.3mm, fill: white, stroke: thin))
  at(0mm, 0mm, line(start: (19.9mm, 23.2mm), end: (19.9mm, 27.5mm), stroke: 0.8pt + c.deep))
  at(0mm, 0mm, line(start: (17.6mm, 25.3mm), end: (22.2mm, 25.3mm), stroke: 0.8pt + c.deep))
  at(23.2mm, 24.6mm, circle(radius: 1.5mm, fill: white, stroke: thin))
  at(16.6mm, 11.6mm, tag([PRIVATE], fill: c.deep))
  // the panel: the joystick, the button and the slot
  at(2.4mm, 30.4mm, rect(width: 26.2mm, height: 12.6mm, radius: 0.8mm, fill: pale, stroke: 0.8pt + ink))
  at(4.8mm, 39.4mm, rect(width: 6mm, height: 1.7mm, radius: 0.8mm, fill: ink))
  at(0mm, 0mm, line(start: (7.8mm, 39.6mm), end: (9mm, 35.6mm), stroke: 1.3pt + ink))
  at(7.7mm, 33.6mm, circle(radius: 1.35mm, fill: c.deep, stroke: thin))
  at(13.6mm, 36.6mm, circle(radius: 1.9mm, fill: c.main, stroke: 0.8pt + ink))
  at(21.6mm, 35.6mm, rect(width: 4.4mm, height: 5.6mm, radius: 0.5mm, fill: white, stroke: thin))
  at(23.3mm, 36.5mm, rect(width: 1mm, height: 3.8mm, radius: 0.5mm, fill: ink))
  at(16.6mm, 31.4mm, tag([PUBLIC]))
})
#let picture = block(width: 100%, above: 0.8em, below: 0pt, breakable: false, {
  grid(columns: (auto, 1fr), column-gutter: 4.6mm, align: (left + bottom, left + bottom),
    scale(x: 92%, y: 92%, reflow: true, machine),
    {
      class-box(D.box, size: 6.8pt)
      v(0.6mm)
      text(size: 8.2pt, fill: soft-ink)[The glass is the #minus, the panel the +.]
    })
})

#assert(D.use.out == ("slip", "no coin", "1", "2") and D.use.glass == 7, message: "the statements at the machine print four lines, and the seventh reaches for the attribute")
#assert(D.use.stop.ends-with("has no attribute '__prizes'") and D.use.refusal == "prizes has private access in Claw", message: "what Python and Java say at the glass")
#assert(D.use.mangled == "_Claw__prizes", message: "the longer name that the second worked example and door 3 print")
#assert(D.places.len() == 4 and D.private_py.len() == 3 and D.private_jv.len() == 3, message: "four numbered places, three private attributes")
#assert(D.trace.prizes == 1 and D.trace.steps.len() == 6 and D.trace.given == ((0, 0, 1), (1, 0, 1)) and D.trace.more == 3, message: "question 2: one prize, six rows, two of them given, three more coins")
#assert(D.gecko.cheat == 2 and D.gecko.line == 2 and D.gecko.py.at(1) == "claw.__plays = 2" and D.gecko.jv.at(1) == "claw.plays = 2;", message: "question 4 names the gecko's line")
#assert(D.refill.start == 2 and D.refill.room == 10 and D.refill.tries == (5, -3, 4) and D.refill.gives == (7, 7, 7), message: "question 5 gives three calls of refill")
#assert(D.inside.len() == 4 and D.book.mark == 49 and D.book.wish == 94 and D.box.attrs.len() == 3, message: "question 7 has four rows, question 8 a mark of 49 and a wish of 94, and the class has three attributes")
#assert(D.screen.log.len() == 8 and D.screen.log.filter(s => s.gives == none).map(s => s.step) == (5, 7), message: "question 9: eight steps, two of them with a code")
#assert(D.slips.max == 100 and D.slips.good.len() == 35 and D.slips.long == 101 and D.slips.counted == 1, message: "question 11 names three slips and what count gives")

#let pages = flat-pages[
#opener(
  before: (("B3.1.4", [classes and objects]), ("B3.1.2", [class boxes])),
  story: [The site locks a bank account, in lesson B3.1.5.],
  agak: [The claw machine outside the mama shop keeps its prizes behind glass, and gives a player a coin slot, a joystick and a button. The class `Claw` is built in the same way. Its claw grips firmly on every third play.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 7.]
      v(1.2mm)
      grid(columns: (1fr, auto), row-gutter: 2.4mm, align: (left + bottom, right + bottom),
        [(a) The gecko wants a prize for no coin. Outside the class it writes one line that sets the count of plays to 2. Does it win a prize?], blank(w: 16mm),
        [(b) The technician swaps the number inside the machine for a list of names. How many lines of a player's program must change?], blank(w: 16mm))
    })],
  side: {
    v(0.6mm)
    notice(none, turn: -1.2deg, fill: c.tint)[#set text(size: 8.8pt); #cond([ON THE GLASS], weight: 700, size: 7.6pt, track: 0.07em) #h(2pt) Do not shake or sweet-talk the machine.]
  })

#sec([Like this], [prizes behind glass], note: [In both listings: #goal(1) private attributes #h(1mm) #goal(2) #goal(3) a test before a change #h(1mm) #goal(4) a getter])
#grid(columns: (80mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  {
    listing(D.py_claw, lang: "python", title: "Python", size: 7.2pt, tags: D.tags_py, mark: D.private_py)
    picture
  },
  {
    listing(D.jv_claw, lang: "java", title: "Java", size: 7.2pt, tags: D.tags_jv, mark: D.private_jv)
    v(-1.2mm)
    small-note[Class boxes spell names as Java does: `insertCoin` for Python's `insert_coin`.]
  })

#page-end()
#sec([Like this], [at the glass], note: [These statements stand after the class in Python, and in `main` in Java.])
#grid(columns: (54mm, 73mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + top),
  listing(D.py_use, lang: "python", title: "Python", size: 7.2pt, mark: (D.use.glass,)),
  listing(D.jv_use, lang: "java", title: "Java", size: 7.2pt, mark: (D.use.glass,)),
  {
    screen(D.use.out, label: [THE SCREEN])
    v(-1mm)
    small-note[Lines 1 to 6 use the machine as a player does. Line #D.use.glass reaches past the methods.]
  })
#v(-1.4mm)
*Python* prints the four lines and stops at line #D.use.glass: #k(D.use.stop). Inside the class, Python keeps the attribute under a longer name, #k(D.use.mangled), so the object has no `__prizes` to give. *Java* does not compile, so nothing runs. Its compiler says: #k(D.use.refusal).
#tint-note([Your turn])[Two more coins go in and the player plays twice more, just before line #D.use.glass. The screen gets two more lines: #blank(w: 16mm) and #blank(w: 16mm). After that, `get_prizes()` gives #blank(w: 9mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Private: only its own class.], [Python: two underscores, as in #k("self.__prizes"). Java: the word `private`. In a class box: #minus.]),
    (2, [Encapsulation: data and its methods in one class.], [Code outside reaches the data through public methods only.]),
    (3, [Information hiding: the inside may change.], [Code outside knows only the public methods, so none of it has to change.]),
  ).map(((n, a, b)) => block(width: 100%, height: 19.8mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  A second machine, `claw2`, holds 5 prizes. Four pieces of code read them straight from the attribute, by the name that the class uses: `__prizes` in Python, `prizes` in Java.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((9mm, 1fr, 24mm, 24mm), ([], [the code that reads], [it works], [it does not]),
      ([A], [a statement outside every class], tick-box, tick-box,
       [B], [a method of `Claw`, called on `claw2` itself], tick-box, tick-box,
       [C], [a method of `Claw` that is given `claw2` as a parameter], tick-box, tick-box,
       [D], [a method of another class that is given `claw2` as a parameter], tick-box, tick-box), row-h: 5.5mm, first: center, lefts: (1,))
  })
  #part("a", m: 2)[Tick one box in each row. Python and Java agree on every row.]
  #part("b", m: 1)[A classmate says that private means “only the object itself”. Which row says otherwise? #blank(w: 9mm)]
]
#Q(2, parts: true)[
  A machine starts with #D.trace.prizes prize: #k("Claw(" + str(D.trace.prizes) + ")"). Follow it call by call.
  #grid(columns: (106mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    block(width: 100%, above: 0.6em, below: 0pt, breakable: false, {
      set text(size: 9.4pt)
      ruled((33mm, 1fr, 16mm, 16mm, 16mm), ([what happens], [`play` gives], [`coins`], [`plays`], [`prizes`]),
        ([at the start], ha(minus), ..D.trace.given.at(0).map(ha),
         [#D.trace.steps.at(0)], ha(minus), ..D.trace.given.at(1).map(ha),
         ..D.trace.steps.slice(1).map(s => ([#s], [], [], [], [])).flatten()), row-h: 5.5mm)
    }),
    {
      v(1mm)
      part("a", m: 2)[Fill in the five rows. Write a dash where `play` is not called.]
      part("b", m: 2)[#if D.trace.more == 3 [Three] more coins go in, and three more plays follow. How many of them win a prize? #blank(w: 9mm) #linebreak() Which test of `play` decides that, #goal(2) or #goal(3)? #blank(w: 9mm)]
    })
]

#page-end()
#Q(3, parts: true)[
  Three attributes, three different lives. Fill in the empty cells. Write the names of methods as your language spells them, and “none” where the class has no such method.
  #with-marks(2, block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
    set text(size: 9.4pt)
    ruled((54mm, 1fr, 1fr, 1fr), ([], [`prizes`], [`coins`], [`plays`]),
      ([a method that gives it out], [], [], ha[none],
       [the methods that change it later], [], [], [],
       [can a call make it smaller?], ha[yes], [], []), row-h: 6.2mm)
  }))
  #with-marks(1)[A classmate says that `prizes` is public now, because its getter hands it out. Name one thing that a line outside the class still cannot do to `prizes`. #blank(w: 40mm)]
]
#land(2)
#Q(4)[
  The gecko wants a prize for no coin, and it knows about the third play. Line #D.gecko.line is its own. Flats \#01-01 to \#01-04 kept attributes open: #k("self.plays") in Python, no `private` in Java. Fill in the four empty cells.
  #block(width: 100%, above: 0.5em, below: 0.5em, breakable: false, grid(columns: (54mm, 73mm), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.gecko.py, lang: "python", title: "Python", size: 7.2pt, mark: (D.gecko.line,)),
    listing(D.gecko.jv, lang: "java", title: "Java", size: 7.2pt, mark: (D.gecko.line,))))
  #block(width: 100%, above: 0.5em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((47mm, 34mm, 1fr, 31mm), ([the class of `claw`], [line #D.gecko.line], [the screen shows], [attributes of `claw`]),
      ([open, as in the earlier flats], text(size: 8.2pt, k("claw.plays = " + str(D.gecko.cheat))), [], ha(str(D.box.attrs.len())),
       [private, in Python], text(size: 8.2pt, k(D.gecko.py.at(D.gecko.line - 1))), [], [],
       [private, in Java], text(size: 8.2pt, k(D.gecko.jv.at(D.gecko.line - 1))), [], ha(minus)), row-h: 6.4mm)
  })
]
#Q(5, parts: true)[
  The technician needs a public method `refill(n)`. It adds `n` prizes and gives back the number then in the box, which holds at most #D.refill.room. When `n` is less than 1, or the prizes would not all fit, it changes nothing. With #D.refill.start prizes inside, #k("refill(" + str(D.refill.tries.at(0)) + ")") gives #D.refill.gives.at(0), then #k("refill(" + str(D.refill.tries.at(1)) + ")") gives #D.refill.gives.at(1), then #k("refill(" + str(D.refill.tries.at(2)) + ")") gives #D.refill.gives.at(2).
  #part("a", m: 3)[Write `refill` in your language. #v(0.6mm) #code-paper(rows: 6, gap: 6mm)]
  #part("b", m: 1)[A classmate writes a setter in its place: `set_prizes(n)` stores any `n`. Write one call of it that breaks a rule of the machine. #blank(w: 44mm)]
]
#Q(6)[
  Each row says one thing in three ways. Fill in the class box and the column of your language.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.2pt)
    table(columns: (1fr, 37mm, 33mm, 39mm), rows: (auto,) + (5.8mm,) * 3, align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([what the owner wants], [in the class box], [in Python], [in Java]),
      [The prizes stay behind glass.], member(D.translate.prizes_box, size: 7.8pt), table.cell(colspan: 2)[],
      [Anybody may ask for the coins.], [], text(size: 8pt, k(D.translate.coins_py)), text(size: 8pt, k(D.translate.coins_jv)),
      [The count of plays stays inside.], [], table.cell(colspan: 2)[])
  })
]

#page-end()
#Q(7, parts: true)[
  The technician changes the inside: a list of names, `box`, takes the place of the number `prizes`. The table shows every other place where the two classes then differ. (The owner buys only bears.)
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.2pt)
    ruled((38mm, 1fr, 1fr), ([where the insides differ], [inside B, in Python], [inside B, in Java]),
      D.inside.map(r => ([#r.what], text(size: 8.2pt, k(r.py)), text(size: 8.2pt)[#k(r.jv)#if r.what == "the constructor" [ #h(1mm) in a loop]])).flatten(), row-h: 5.5mm)
  })
  #part("a", m: 1)[Lines 1 to #(D.use.glass - 1) of “at the glass” run on inside B. How many must be rewritten? #blank(w: 9mm)]
  #part("b", m: 1)[Tick what inside B had to keep the same. #h(1.5mm) #tick-box the names of the private attributes #linebreak() #tick-box the first line of every public method #h(2.5mm) #tick-box what each public method gives back]
  #part("c", m: 2)[“Code outside reaches `box` through methods only.” #h(1fr) #tick-box encapsulation #h(2mm) #tick-box information hiding \ “Code outside cannot tell a number from a list.” #h(1fr) #tick-box encapsulation #h(2mm) #tick-box information hiding]
]
#land(3)
#Q(8, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, left + top),
    [A report book goes home with a mark of #D.book.mark. Here is its class box. (Python writes `get_mark` for `getMark`.)
     #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
       set text(size: 9.4pt)
       ruled((1fr, 11mm, 13mm, 31mm), ([who wants what], [can], [cannot], [the method, or “none”]),
         ([The parent reads the mark.], tick-box, tick-box, [],
          [The student sets the mark to #D.book.wish.], tick-box, tick-box, [],
          [The parent signs the book.], tick-box, tick-box, [],
          [The parent rubs out the signature.], tick-box, tick-box, []), row-h: 5.5mm)
     })],
    class-box(D.book.box, size: 7.2pt))
  #part("a", m: 2)[Tick one box in each row, and name the method.]
  #part("b", m: 1)[A classmate wants to add `set_signed(value)`. Why would that be a mistake? #ln(1)]
]
#Q(9, parts: true)[
  `ScreenTime` limits a child's phone. Its attributes `limit`, `used` and `code` are private, with no getter. `use(minutes)` gives back the minutes that it allows: all of them, or what is left of the day's limit. `set_limit(code, limit)` works only with the parent's code. Here is the child's log of one day.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.2pt)
    table(columns: (15mm,) + D.screen.log.map(s => if s.gives == none { 32mm } else { 1fr }), rows: (auto, 5.5mm, 5.5mm), align: center + horizon, inset: (x: 2pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([step], ..D.screen.log.map(s => [#s.step])),
      table.cell(align: left + horizon)[the call], ..D.screen.log.map(s => text(size: 7.6pt, k(s.py))),
      table.cell(align: left + horizon)[it gives], ..D.screen.log.map(s => if s.gives == none { minus } else { [#s.gives] }))
  })
  #part("a", m: 2)[The day's first limit was #blank(w: 12mm) minutes. The parent's code is #blank(w: 14mm), as step #blank(w: 9mm) shows.]
  #part("b", m: 1)[After step #D.screen.log.len(), `limit` is #blank(w: 12mm) and `used` is #blank(w: 12mm).]
]
#Q(10, parts: true)[
  The class `Dispenser` models the hot tap of a water dispenser. Its attribute `unlocked` is private. `press_safety()` unlocks the tap. `hot()` gives #k("\"hot water\"") and locks it again, or gives #k("\"locked\"").
  #part("a", m: 1)[A resident calls `hot()`, then `press_safety()`, then `hot()` twice. The three calls of `hot()` give #blank(w: 22mm), #blank(w: 22mm) and #blank(w: 22mm).]
  #part("b", m: 1)[Two classmates explain why `unlocked` is private: “so that the program runs faster” and “so that nobody can read the code”. Neither is right. Write the real reason. #ln(1)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, left + top),
    [The estate's office keeps a suggestion box. Residents post slips of paper through its slot. Anybody may ask how many slips are in the box, and only the office may read them. The class `SuggestionBox` models the box. `slips` is a list of strings, and a slip holds plain letters, digits and punctuation.
     #part("a", m: 2)[Outline what is meant by encapsulation, with reference to this class. #ln(2)]],
    class-box(D.slips.box, size: 7.2pt))
  #part("b", m: 4)[Construct the method `post`. It adds the slip to `slips` and returns true. A slip with no characters, or with more than #D.slips.max characters, is not added, and the method returns false. After three slips of #D.slips.good.len(), 0 and #D.slips.long characters, `count()` returns #D.slips.counted. #v(0.6mm) #code-paper(rows: 7, gap: 5.8mm)]
  #part("c", m: 2)[The programmer later keeps the slips in a text file in place of the list. Explain why a program that calls only `post` and `count` needs no change. #ln(2)]
]

#sec([Jio a friend], [set your own question])
Think of a thing with one value that nobody should change freely. Write the members of its class, each with a + or a #minus. Your friend writes one line outside the class that the signs forbid, and one call that they allow.
#jio-box(q-lines: 3, a-lines: 2)

#sec([Knock next door], [other points of view], note: [The same class looks different from each flat. Knock on at least two doors.])
#K(3)[At the glass, Python gave away its longer name. Write one Python line outside the class that sets the real prizes of `claw` to 99 without calling a method. #blank(w: 56mm) #h(1mm) Run it, and check with the getter. Java has no longer name to type. Is Python's privacy a lock, or an agreement between programmers? Say what the two underscores are still good for.][#ln(2)]

#page-end()
#sec([Knock next door], [two more doors])
#K(6)[The service manual of one claw machine lists what its owner can set: the strongest grip of the claw, its weakest grip, and the share of the money that comes back as prizes. A player sees none of these settings. A class may hide its inside from other code. May a machine hide its rules from the person who pays? Give one reason for each side.][#ln(2)]
#K(7)[In December 1972 D. L. Parnas published “On the Criteria To Be Used in Decomposing Systems into Modules” in _Communications of the ACM_. He split one program into modules in two ways. The first followed the steps of the work. In the second, every module hid one decision that might change later: he called this information hiding. Our `Claw` hides at least two decisions. Name two of them.][#ln(1)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([A getter makes its attribute public.], [Encapsulation makes a program run faster.], [Every private attribute needs a setter.], gap: 0.6em, after: 0.2em, line-gap: 7mm)

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B3.1.4")[`claw1` and `claw2` are two objects of the class `Claw`. Three coins go into `claw1`. What does `claw2.get_coins()` give? #blank(w: 12mm)]
    v(1.2mm)
    M("B2.2.3")[Inside B takes its prize from the end of the list. One day the technician adds #k("\"duck\"") and then #k("\"frog\"") at the end. Which name leaves the list at the next prize? #blank(w: 20mm)]
    v(1.2mm)
    M("A2.1.5")[A web page stays the same when the copper cable under the road is replaced by fibre. Each layer of a network uses the layer below, and does not know how that layer works. Which of the two ideas of this flat is that? #blank(w: 34mm)]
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
      A notice taped to the claw machine: “The management cannot tell you how the claw decides. The management does not know either. It only calls `play()`.”
    ]
  })

#sec([Lobang], [exam tips])
- Encapsulation and information hiding are two ideas. Answer the one that the question names.
- For a private attribute, say how code outside reads it and how it changes it. “No method” is also an answer.
- “It does not compile” and “it stops when the line runs” are two different answers. Say which one you mean.

#v(1fr)
#next-door-line[Bring your class boxes: the party mixes all five flats.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#01-01 to \#01-04. The floor shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the class, the glass, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, Landing 4, two doors.
    ]
    kp([Play it out], [before the listings])[One pupil keeps a shoebox with a slot in its lid under the desk. The others pass notes through the slot: a coin, a play, a question about the prizes. Out of sight, the keeper swaps the counters in the box for name cards. The class plays on. Who noticed?]
    kp([Two speeds], [same flat])[*More time:* act out question 2 with real coins. \ *Flying:* in Python, print #k("vars(claw)") after the gecko's line and explain each name. \ Python 3.13 adds “Did you mean: 'get_prizes'?” to its message at the glass. The page leaves the hint out.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
