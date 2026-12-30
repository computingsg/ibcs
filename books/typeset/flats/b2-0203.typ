// Blk B2 #02-03: stacks. Its plan is blueprint/maps/b2-0203.json, and its listings, the pile of its worked example
// and its numbers come from code/make_b2_0203_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.2.3", compact: true)
#let D = json("../gen/b2-0203.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a door number as a program gets it, between its quote marks
#let q(s) = box(raw("\"" + s + "\""))
#let as-list(v) = "[" + v.map(x => if type(x) == str { "\"" + x + "\"" } else { str(x) }).join(", ") + "]"
#let doors-in-words(v) = v.slice(0, -1).join(", ") + " and " + v.last()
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

// ---------- the pictures ----------
// one plastic stool from the side, with its door number on the seat
#let stool(label, w: 15mm, ht: 12mm, s: 2.3mm, t: 4mm, f: 1.7mm, fill: white, size: 6.4pt) = box(width: w, height: ht, {
  let xo = w - s + s * (t / ht)                  // the outer edge of the right leg, at the under side of the seat
  place(polygon(fill: fill, stroke: 0.6pt + ink,
    (s, 0mm), (w - s, 0mm), (w, ht), (w - f, ht), (xo - f, t), (w - xo + f, t), (f, ht), (0mm, ht)))
  place(top + center, dy: (t - size * 0.72) / 2, mono(label, size: size, weight: 700))
})
// a pile of stools on the floor, bottom first. Only the top stool is tinted: it is the only one that can be touched
#let pile(items, w: 15mm, ht: 12mm, d: 4.2mm, room: none, ..args) = {
  let n = items.len()
  let places = if room == none { calc.max(n, 1) } else { room }
  box(width: w + 3mm, height: ht + (places - 1) * d + 0.8mm, {
    place(bottom + left, line(length: w + 3mm, stroke: 0.8pt + ink))
    for (i, x) in items.enumerate() {
      place(bottom + left, dx: 1.5mm, dy: -0.8mm - i * d, stool(x, w: w, ht: ht, t: d, fill: if i == n - 1 { c.tint } else { white }, ..args))
    }
  })
}
// the pile of the worked example with its two ends named, for the side of the first page
#let named-pile = box(width: 100%, {
  let p = D.film.at(3).pile
  grid(columns: (auto, 1fr), column-gutter: 2.5mm, align: (left + bottom, left + top),
    pile(p, w: 17mm, ht: 12.4mm, d: 4.5mm, size: 6.8pt),
    {
      set par(leading: 0.42em)
      hand(size: 9pt)[the top: the only stool that can be touched]
      v(3.6mm)
      hand(size: 9pt)[the bottom: first on, last off]
      v(0.4mm)
    })
})
// the worked example as a strip of pictures: one frame for each call. Its heads use the numbers beside the listings,
// because the line numbers differ between Python and Java
#let film = {
  let frames = D.film
  let said(f) = if f.call == "push" { [#cond([PUSH], weight: 700, size: 7.2pt, track: 0.06em) #mono(f.item, size: 7.6pt, weight: 600)] } else { cond(upper(f.call), weight: 700, size: 7.2pt, track: 0.06em) }
  let gives(f) = if f.call == "push" { [] } else { text(size: 8.4pt)[gives #mono(f.item, size: 8.2pt, weight: 700)] }
  let over(body) = block(width: 100%, inset: (x: 1.2mm, bottom: 1.3mm), stroke: (bottom: 0.6pt + c.deep), align(center, text(size: 7.8pt, fill: c.deep, weight: 600, body)))
  block(width: 100%, above: 0.7em, below: 0.6em, grid(columns: (1fr,) * frames.len(), row-gutter: 1.5mm, column-gutter: 1.2mm, align: center + bottom,
    grid.cell(colspan: 4, over[#num(1) once for each stool]), over[#num(2) once], grid.cell(colspan: 4, over[#num(3) #num(4) until the pile is empty]),
    ..frames.map(said),
    ..frames.map(f => pile(f.pile, w: 13mm, ht: 10.4mm, d: 3.9mm, room: 4, size: 6.2pt)),
    ..frames.map(gives)))
}
// eight calls to write, each over its number
#let call-row(n) = grid(columns: (1fr,) * n, column-gutter: 2.4mm, row-gutter: 0.8mm, align: center,
  ..range(n).map(i => box(width: 100%, height: 6mm, stroke: (bottom: 0.7pt + ink))),
  ..range(n).map(i => mono(str(i + 1), size: 6.6pt, fill: soft-ink)))
// one more row of a table of orders, with two boxes to tick
#let order-row(o) = (text(font: "Fira Mono", size: 8.6pt, weight: 600, o.join(", ")), tick-box, tick-box)

#let pages = flat-pages[
#opener(
  before: (("B2.2.2", [lists]), ("B2.3.3", [loops])),
  story: [The site stacks plates and checks brackets, in lesson B2.2.3.],
  side: { v(2.6mm); named-pile },
  agak: [It is Deepavali, the festival of lights, and the family at door 01 has asked the whole corridor in. Four neighbours lend a stool each. Every stool has its door number under the seat. As the guests leave, the stools go on one pile by the door, and only the top stool can be lifted off.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 6, and see the last page.]
      v(0.8mm)
      grid(columns: (1fr, auto), row-gutter: 0.7mm, align: (left + bottom, right + bottom),
        [(a) Three stools go on the pile in a fixed order, and the top one may go home at any time. How many orders of return can happen?], blank(w: 14mm),
        [(b) And with four stools?], blank(w: 14mm),
        [(c) How many calls deep can a Python program go?], blank(w: 14mm))
    })])

#sec([Like this], [one pile, call by call], note: [Only the tinted stool can be touched.])
The guests from doors #doors-in-words(D.leaving) leave in that order, and each stool goes on the pile. A pile like this is a *stack*. It has four calls: push, peek, pop and isEmpty.
#film
#grid(columns: (70mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
  listing(D.py_stools, lang: "python", title: "Python", size: 7.6pt, tags: ("4": 1, "5": 2, "6": 3, "7": 4)),
  listing(D.jv_stools, lang: "java", title: "Java", size: 7.6pt, tags: ("4": 1, "6": 2, "7": 3, "8": 4)))
#v(-1.6mm)
#small-note[Both print #k(D.out_stools.at(0)): the door number on top, and how many stools there are. Then come four lines, from #k(D.out_stools.at(1)) to #k(D.out_stools.last()). Java needs #text(size: 7.6pt, k("import java.util.ArrayDeque;")) above its class.]
#tint-note([Your turn])[Another evening, the guests leave in the order #D.turn.join(", "). The first line printed is #blank(w: 10mm) #blank(w: 8mm), and the stools go home to doors #blank(w: 9mm), #blank(w: 9mm), #blank(w: 9mm) and #blank(w: 9mm).]

#page-end()
#sec([Die die must know], [four calls], note: [The numbers are the ones beside the listings.])
#block(width: 100%, above: 0.7em, below: 0.7em, {
  set text(size: 9.4pt)
  table(columns: (7mm, 17mm, 1fr, 32mm, 32mm), align: (center + horizon, left + horizon, left + horizon, left + horizon, left + horizon), inset: (x: 4pt, y: 3.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([], [the call], [what it does], [Python, on a list], [Java, on an ArrayDeque]),
    goal(1), [*push*], [puts an item on the top], k("pile.append(x)"), k("pile.push(x)"),
    goal(2), [*peek*], [gives the top item, and leaves it there], k("pile[-1]"), k("pile.peek()"),
    goal(3), [*isEmpty*], [asks whether the stack is empty, and changes nothing], k("len(pile) == 0"), k("pile.isEmpty()"),
    goal(4), [*pop*], [takes the top item off, and gives it back], k("pile.pop()"), k("pile.pop()"))
})
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Last in, first out.], [The item that went on last comes off first. For short: LIFO.]),
    ([Underflow.], [A pop from an empty stack. Python and Java both stop the program.]),
    ([Overflow.], [A push onto a stack of fixed size that is full.]),
  ).map(((a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Another evening. The helper takes stools home while guests are still leaving.
  #v(0.4mm)
  #grid(columns: (52mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_trace, lang: "python", size: 7.6pt),
    {
      set text(size: 9.4pt)
      table(columns: (17mm, 1fr, 22mm), rows: (auto,) + (6.1mm,) * 5, align: (x, y) => (if x == 1 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
        stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
        ..thead([after line], [the pile, bottom first], [printed]),
        [3], hand(size: 9.6pt)[07, 02], hand(size: 9.6pt)[nothing],
        [4], [], [], [6], [], [], [7], [], [], [8], [], [])
    })
  #part("a", m: 2)[Fill in the four empty rows. Write each pile from the bottom up, as Python shows a list.]
  #part("b", m: 1)[Line 9 prints #blank(w: 10mm). After it, #k("len(pile)") is #blank(w: 9mm).]
]
#Q(2, parts: true)[
  Two helpers start with the same pile, #k("pile = " + as-list(D.q2_pile)). Each runs two lines.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((16mm, 1fr, 19mm, 19mm, 30mm), ([helper], [the two lines], [`x`], [`y`], [`len(pile)` after]),
      ([A], align(left, [#k("x = pile[-1]") #h(2mm) then #h(2mm) #k("y = pile[-1]")]), [], [], [],
       [B], align(left, [#k("x = pile.pop()") #h(2mm) then #h(2mm) #k("y = pile.pop()")]), [], [], []), row-h: 6.2mm, first: center)
  })
  #part("a", m: 2)[Fill in the two rows.]
  #part("b", m: 1)[Which helper only looked? #blank(w: 9mm) #h(3mm) The stack's word for that call: #blank(w: 22mm)]
]
#Q(3, parts: true)[
  The gecko counts the family's own stool too. In the Python of the worked program, it changes line~6 to #k("for i in range(" + str(D.gecko_count) + "):").
  #part("a", m: 1)[The program prints its first line and #blank(w: 9mm) lines of #k("return to"). Then it stops at line #blank(w: 9mm).]
  #part("b", m: 1)[Python says #k("IndexError: pop from empty list"). What is this error called for a stack, and why does it happen here? #ln(1)]
  #part("c", m: 1)[Java stops at the same call. The call that would have saved both programs: #blank(w: 24mm)]
]
#v(1fr)
#align(right, box(width: 112mm, align(left, notice([Corridor notice], turn: -1deg)[To whoever pulled the bottom stool out first: the other five are fine now. Next time, the top one, please.])))

#page-end()
#land(2)
#Q(4, parts: true)[
  Two piles now. Line 4 takes the top stool of `a` and puts it on `b`.
  #v(0.4mm)
  #grid(columns: (62mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_two, lang: "python", size: 7.6pt),
    {
      part("a", m: 1)[Predict what line 5 prints. \ #blank(w: 62mm)]
      part("b", m: 1)[On top of `b` is #blank(w: 10mm). In `a` it was at the #blank(w: 20mm).]
    })
  #part("c", m: 1)[Lines 3 and 4 run once more with `a` and `b` swapped, and every stool moves back. \ Now `a` is #blank(w: 56mm). \ One move from pile to pile #blank(w: 24mm) the order, and two moves #blank(w: 24mm) it.]
]
#Q(5, parts: true)[
  Work back from the walk that the helper wants.
  #part("a", m: 1)[The helper wants one walk along the corridor with no turning back: doors #doors-in-words(D.walk), in that order. \ So the stool of door #blank(w: 9mm) must go on the pile first, and the stool of door #blank(w: 9mm) last.]
  #part("b", m: 2)[One evening the guests left in the order #D.leaving.join(", "), and each stool went on the pile when its guest left. The stools came home in the order #D.home_order.join(", "). Write the eight calls: #k("push") or #k("pop"). #v(0.4mm) #call-row(8)]
]
#Q(6, parts: true)[
  Three stools go on the pile in the order #D.three.join(", "). The helper may take the top stool home at any time, also between two pushes. Can the stools come home in each of these orders?
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 8mm,
      ruled((1fr, 16mm, 16mm), ([the stools come home], [can], [cannot]), D.six.slice(0, 3).map(order-row).flatten()),
      ruled((1fr, 16mm, 16mm), ([the stools come home], [can], [cannot]), D.six.slice(3).map(order-row).flatten()))
  })
  #part("a", m: 2)[Tick one box in each row.]
  #part("b", m: 1)[Take an order that cannot happen. Which stool is in the way, and of which stool? #ln(1)]
]
#Q(7, parts: true)[
  Say it in the other language. The table of the four calls will help.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 1fr), ([Python], [Java]), (align(left, k("pile.append(\"09\")")), [], [], align(left, k("String door = pile.peek();")), [], align(left, k("while (!pile.isEmpty()) {"))), row-h: 6.2mm, first: left)
  })
  #part("a", m: 2)[Fill in the three empty places.]
  #part("b", m: 1)[After the four pushes of the worked example, Python's #k("print(pile)") shows #k(D.shown_py): the top is at the right. Java's #k("System.out.println(pile)") shows the top first, with no quote marks. Java shows #blank(w: 46mm)]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  A text box keeps the letters of one line in a stack. In `keys`, the sign #k("<") stands for the backspace key. Line 8 joins the letters of the list into one string.
  #v(0.4mm)
  #grid(columns: (55mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_back, lang: "python", size: 7.6pt),
    {
      part("a", m: 1)[The program prints #blank(w: 26mm).]
      part("b", m: 1)[With #k("keys = \"a<<b\"") the program stops at line #blank(w: 9mm). \ Why? #box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))]
      part("c", m: 1)[Zhng it: a backspace in an empty box must do nothing. Write the line that goes above line 5. \ #blank(w: 60mm)]
    })
  #part("d", m: 1)[A new key, #k("#"), wipes the line. Above line 6 go #blank(w: 40mm) and #blank(w: 24mm).]
]
#Q(9, parts: true)[
  The worked program keeps its stack in a Python list, and a list can do more than a stack. Take #k("pile = " + as-list(D.leaving)).
  #part("a", m: 1)[#k("pile.pop(0)") takes out the stool of door #blank(w: 9mm). In the real pile, that stool is at the #blank(w: 20mm).]
  #part("b", m: 2)[In Java, #k("pile.get(1)") does not even compile: an #k("ArrayDeque") has no call that reaches the middle. Give two reasons why a programmer may be glad of a structure that can do less. #ln(2)]
]
#Q(10, parts: true)[
  A classmate keeps the top of the stack at the front of the list: #k("pile.insert(0, x)") to push, and #k("pile.pop(0)") to pop.
  #part("a", m: 1)[Push #q("07"), #q("02"), #q("11") this way. The list is #blank(w: 40mm), and a pop gives #blank(w: 11mm).]
  #part("b", m: 1)[Like that also can? Is this pile still last in, first out? #blank(w: 12mm) \ What makes a stack? #h(2mm) #tick-box #h(1mm) where its top sits #h(4mm) #tick-box #h(1mm) the order in which its items leave]
  #part("c", m: 1)[With #D.many stools on the pile, a push at the front moves #blank(w: 14mm) items up one place. \ A push at the end moves #blank(w: 14mm). So the top of a Python list should be its #blank(w: 16mm).]
]

#sec([Jio a friend], [set your own question])
Write six calls for a pile that starts empty: four pushes and two pops, mixed as you like. No pop may find the pile empty. A friend writes what the two pops give back, and the pile at the end.
#jio-box(q-lines: 2, a-lines: 2)

#page-end()
#land(4)
#Q(11, parts: true)[
  A coach takes a school group from Singapore to three stops. Bags go into the hold through one door, so the hold is a stack. Each bag has the number of its stop, and the coach reaches stop 1 first. The list shows the hold from the bottom up: #h(1mm) #k("hold = " + as-list(D.hold))
  #part("a", m: 2)[State what #k("hold.pop()") returns #blank(w: 12mm), and the value of #k("len(hold)") after that call #blank(w: 12mm).]
  #part("b", m: 2)[The bags for stop 3 were loaded first. Outline why. #ln(2)]
  #part("c", m: 4)[At each stop, the driver takes out bags for as long as the top bag is for that stop. Construct code that removes those bags for a stop number `stop`, and outputs how many it removed. The code must not fail when the hold becomes empty. #v(0.6mm) #code-paper(rows: 7)]
  #part("d", m: 2)[A late bag for stop 2 is loaded last of all, so that #k("hold = " + as-list(D.late)). Describe what the code of part (c) does at stop 1, and what the driver must do. #ln(2)]
]

#sec([Knock next door], [other points of view], note: [The same stack looks different from each flat. Knock on at least two doors.])
#K(4)[The text box of question 8 has one way back: backspace. You typed #k("Deepvali") and you want #k("Deepavali"). With backspace alone, #blank(w: 9mm) letters must go before you can type the #k("a"). A second stack, `right`, saves them: the left arrow pops a letter from `text` and pushes it onto `right`, and the right arrow moves one back. After four left arrows, `right` is, bottom first, #blank(w: 30mm). Does this box work for you now? Say why.][#ln(1)]
#K(6)[The town council's app lists residents' reports with the newest on top, and the officer always opens the top one. At 8 am someone reports a corridor light. All day, new reports come in faster than the officer can clear them. When is the 8 am report opened? Is last in, first out fair to everyone here, and which order would be?][#ln(2)]

#page-end()
#sec([Knock next door], [one more door])
#K(7)[In 1955, Friedrich Bauer and Klaus Samelson found a way for a machine to work out a formula with a stack. They called it the Keller, which is German for cellar. A stack still works out formulas. One way: write each sign after its two numbers, and read from the left. For a number, push it. For a sign, pop two numbers, work them out and push the answer. Try #k(D.formula.join(" ")). After the 4, the stack is #k("[2, 3, 4]"). After the #D.formula.at(3) it is #blank(w: 22mm), and after the #D.formula.at(4) it is #blank(w: 14mm). In the usual way of writing, the formula is #blank(w: 34mm).]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([A pop gives back the item that has waited longest.], [A peek takes the top item off the stack.], [isEmpty empties the stack.])

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.2.1")[A real pile of stools is safe up to six, so one program keeps it in a static structure: an array of 6 places. Which call can now fail when the pile is full? #blank(w: 14mm) #h(1mm) The name of that error: #blank(w: 22mm)]
    v(1.2mm)
    M("B2.3.4")[The unfinished calls of a program wait on a stack. `main` calls #k("party()"), and #k("party()") calls #k("count()"). While #k("count()") runs, the call at the bottom of the stack is #blank(w: 18mm). Python lets this stack grow to about #D.limit calls. Then it stops the program.]
    v(1.2mm)
    M("A1.3.4")[The CPU is playing a video when the keyboard interrupts it. While the CPU serves the keyboard, the network card interrupts. Each unfinished job waits on a stack. Write the three jobs in the order in which they are finished.][#ln(1)]
    v(1.2mm)
    M("B2.4.1")[A pop touches only the top. From a pile of 4 stools it takes one step. From a pile of 4,000 it takes #blank(w: 10mm) step, so a pop is O(#blank(w: 9mm)).]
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
      To eat: haw flakes, thin sweet discs in a roll. To wear: bangles on a wrist. Which end is the top? \
      A program tried every mix of pushes and pops.
      #v(-0.8mm)
      #grid(columns: (auto, auto, auto), column-gutter: 5mm, row-gutter: 1.2mm, align: (right, right, right),
        text(size: 7.4pt, fill: soft-ink)[stools], text(size: 7.4pt, fill: soft-ink)[orders that can happen], text(size: 7.4pt, fill: soft-ink)[out of],
        ..D.relak.map(r => ([#r.stools], strong[#r.can], [#r.all])).flatten())
      #v(-0.8mm)
      With four stools, ten orders cannot happen. Find three.
    ]
  })

#sec([Lobang], [exam tips])
- In a trace, write the whole stack after every call, bottom first. Do not keep it in your head.
- Say "top" and "bottom". The words "first" and "last" can mean either end.
- Before every pop, ask whether the stack could be empty here. If it could, test for that first.

#v(1fr)
#next-door-line[A queue comes next. At the canteen, who is served first: the first to come, or the last?]
]

#let key = keyplan(
  doors-note: [Doors 4 and 6 open here for the first time on this floor. With them, the floor has shown all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the pile call by call, both listings, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 15 minutes.
    ]
    kp([Play it out], [before the listings])[Five books, each with a door number on a slip. One pupil is the pile and may hold the books only as a pile. A caller reads the calls of question 1, and the class says what comes back before the pile shows it. Then ask the pile for its bottom book.]
    kp([Two speeds], [same flat])[*More time:* draw every pile of question 1 as a tower before writing it as a list. \ *Flying:* with two stacks and the four calls only, hand the stools back in the order in which they went on: first in, first out.]
    kp([Sources], [for the facts])[#text(size: 8.6pt, F.map.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ]))]
  })
