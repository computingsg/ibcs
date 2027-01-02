// Blk 5 #03-01: sequence. Its plan is blueprint/maps/b2-0301.json, and its listings, its strip of pictures and
// its numbers come from code/make_b2_0301_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.3.1")
#let D = json("../gen/b2-0301.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
// a table of two halves, side by side
#let half(cols, heads, rows, row-h: 5.8mm) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ha(x) = hand(size: 9.6pt, str(x))
// an answer line with a label in front of it
#let said(label) = block(above: 0.2em, below: 0.2em, grid(columns: (auto, 1fr), column-gutter: 2mm, align: (left + bottom, left + bottom),
  text(size: 9pt, fill: soft-ink, label), box(width: 100%, height: 6.4mm, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))))

// The machine's parts, drawn small: a cup, four oranges, the door, a coin and the screen.
#let cup-pic(w: 7.6mm, ht: 10mm) = box(width: w + 1mm, height: ht, {
  place(top + left, dx: 0.5mm, dy: 1.3mm, polygon(fill: white, stroke: 0.8pt + ink, (0mm, 0mm), (w, 0mm), (w - 1.4mm, ht - 1.3mm), (1.4mm, ht - 1.3mm)))
  place(top + left, rect(width: w + 1mm, height: 1.3mm, radius: 0.4mm, fill: ink))
})
#let orange-pic(r: 2.3mm) = box(width: 2 * r, height: 2 * r + 0.8mm, {
  place(bottom + left, circle(radius: r, fill: c.tint, stroke: 0.7pt + ink))
  place(top + left, dx: r - 0.2mm, rotate(-28deg, ellipse(width: 2mm, height: 0.95mm, fill: ink)))
})
#let four-oranges = box(width: 10.2mm, height: 10.8mm, {
  for (dx, dy) in ((0mm, 0mm), (5.6mm, 0mm), (0mm, 5.4mm), (5.6mm, 5.4mm)) { place(top + left, dx: dx, dy: dy, orange-pic()) }
})
#let door-pic(w: 8.2mm, ht: 10mm) = box(width: w + 3.2mm, height: ht, {
  place(top + left, rect(width: w, height: ht, stroke: 0.8pt + ink, fill: white))
  place(top + left, dx: w, polygon(fill: c.tint, stroke: 0.8pt + ink, (0mm, 0mm), (3.2mm, 1.5mm), (3.2mm, ht - 1.5mm), (0mm, ht)))
  place(top + left, dx: w + 1.8mm, dy: ht / 2 - 0.5mm, circle(radius: 0.5mm, fill: ink))
})
#let coin-pic(r: 4.2mm) = box(width: 2 * r, height: 2 * r, {
  place(top + left, circle(radius: r, fill: c.tint, stroke: 0.8pt + ink))
  place(top + left, box(width: 2 * r, height: 2 * r, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 9.4pt, fill: ink)[\$2])))
})
#let screen-pic(words) = box(inset: (x: 2.6mm, y: 1.7mm), radius: 1.2mm, fill: ink, text(font: "Fira Mono", weight: 700, size: 9pt, fill: white, words))
// one step of the first cup: the line number, a picture, what happens and what the line changes
#let step(n, pic, what, change) = block(width: 100%, height: 21.6mm, stroke: (left: 2.4pt + c.deep), inset: (left: 5pt, right: 2pt, y: 0.6pt), {
  set text(size: 8.6pt)
  set par(leading: 0.5em)
  grid(columns: (auto, 1fr), column-gutter: 2mm, align: (left + top, right + top),
    pad(top: 1mm, cond([LINE #n], weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em)), box(height: 11mm, align(horizon, pic)))
  v(-0.9mm)
  what
  linebreak()
  change
})

#assert(D.passed == 1000000, message: "question 7 prints 1,000,000")
#assert(D.orders == 24, message: "door 3 prints 24 orders")
#assert(D.scale.tub == 30 and D.scale.rate == 4 and D.scale.reading == 280, message: "question 8 names a tub of 30 g and $4 for 100 g")
#assert(D.filled.oranges == 40 and D.filled.cups == 12, message: "the first guess names 40 oranges and 12 cups")
#let pages = flat-pages[
#opener(
  before: (("B2.1.1", [variables]),),
  story: [The site changes pocket money into yen, in lesson B2.3.1.],
  agak: [At the void deck, a machine squeezes four oranges into a cup for \$2. One cup takes five steps: a cup drops, four oranges roll down, the machine squeezes them, it seals the cup, and it opens its door. A program inside says what to do, and when.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after Landing 3.]
      v(-1.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.7mm, align: (left + bottom, right + bottom),
        [(a) #D.filled.oranges oranges and #D.filled.cups cups: how many cups of juice?], blank(w: 22mm),
        [(b) Are there two lines that can change places with no harm?], blank(w: 22mm),
        [(c) A name is used too early. Lines that Java runs:], blank(w: 22mm))
    })])

#sec([Like this], [one cup, eight lines], note: [Lines 1 to 8 do the same jobs in both languages.])
The machine's program keeps four numbers. Lines 1 to 3 run once, when the machine is filled. Lines 4 to 8 run once for each cup, and line 8 shows three of the numbers on the technician's screen.
#v(-0.4mm)
#grid(columns: (62mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py_juice, lang: "python", title: "Python", size: 7.6pt, tags: ("1": 1, "6": 2, "7": 3)),
  listing(D.jv_juice, lang: "java", title: "Java", size: 7.6pt, tags: ("1": 1, "6": 2, "7": 3)))
#v(-1.6mm)
#{
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink)[Java says #text(size: 7.6pt, k("int")) when it first meets a name that holds a whole number: on lines 1, 2, 3 and 7. In both languages, a line such as line 4 works out its right side first, and then stores the answer.]
}
#v(-0.6mm)
#block(width: 100%, stroke: 0.7pt + rule-grey, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 4pt), {
  [#cond([THE FIRST CUP], weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em) #h(2mm) #text(size: 9pt)[The machine was filled with #D.filled.oranges oranges and #D.filled.cups cups. Each of lines 4 to 7 changes one name.]]
  v(-0.8mm)
  grid(columns: (1fr,) * 5, column-gutter: 3mm,
    step(4, cup-pic(), [A cup drops.], [#k("cups") is #D.strip.at(0).value]),
    step(5, four-oranges, [Four are squeezed.], [#k("oranges") is #D.strip.at(1).value]),
    step(6, door-pic(), [The door opens.], [#k("sold") is #D.strip.at(2).value]),
    step(7, coin-pic(), [\$2 for each cup sold.], [#k("takings") is #D.strip.at(3).value]),
    step(8, screen-pic(D.shown), [The screen shows], [three numbers.]))
})
#v(-0.6mm)
#tint-note([Your turn])[Change lines 1 and 2 to #k("oranges = 10") and #k("cups = 3"). After the first cup, line 8 shows #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm).]

#sec([Die die must know], [three facts], note: [The numbers are the ones beside the listings.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [One line at a time.], [Line 1 runs first, then line 2, and so on down to line 8.]),
    (2, [A wrong order can still run.], [Put line 7 above line 6: Python says nothing. The fault is yours to find.]),
    (3, [A line uses the values of that moment.], [Line 7 works out `takings` once. It does not watch `sold`.]),
  ).map(((n, a, b)) => block(width: 100%, height: 19.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  A second cup is sold, so lines 4 to 8 run again. The table shows what the four names hold after each line.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    half((1fr, 26mm, 26mm, 26mm, 26mm), ([the second cup], [`oranges`], [`cups`], [`sold`], [`takings`]), (
      [after line 4], ha(D.second.oranges), ha(D.second.cups), ha(D.second.sold), ha(D.second.takings),
      [after line 5], [], [], [], [],
      [after line 6], [], [], [], [],
      [after line 7], [], [], [], []))
  })
  #part("a", m: 2)[Fill in the three empty rows. The first row is done.]
  #part("b", m: 1)[After line #blank(w: 9mm), the takings do not match the cups sold. Line #blank(w: 9mm) puts that right.]
]
#Q(2, parts: true)[
  The gecko makes lines 6 and 7 change places. The program still runs.
  #part("a", m: 1)[After the first cup, line 8 shows #k("36 11") #blank(w: 9mm). After the second cup, it shows #k("32 10") #blank(w: 9mm).]
  #part("b", m: 1)[After ten cups, the screen says that the takings are \$#blank(w: 10mm). The cash box holds \$#blank(w: 10mm).]
  #part("c", m: 1)[Why does Python give no error message? #ln(1)]
]

#land(2)
#Q(3)[
  Line 7 moves to a new place. The other seven lines keep their order. What does the screen show for the first cup? Write the word “stops” if the program stops before line 8.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 6mm,
      half((1fr, 30mm), ([line 7 stands], [the screen shows]), (
        [just after line 6, as printed], ha(D.shown),
        [just after line 5], []), row-h: 5.8mm),
      half((1fr, 30mm), ([line 7 stands], [the screen shows]), (
        [just after line 3], [],
        [just after line 2], []), row-h: 5.8mm))
  })
]
#Q(4, parts: true)[
  Two lines change places, and nothing else changes. Can line 8 still show #k(D.shown) for the first cup?
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 6mm,
      half((1fr, 11mm, 14mm), ([lines that change places], [can], [cannot]), (
        [lines 1 and 2], tick-box, tick-box,
        [lines 4 and 5], tick-box, tick-box,
        [lines 6 and 7], tick-box, tick-box), row-h: 5.6mm),
      half((1fr, 11mm, 14mm), ([lines that change places], [can], [cannot]), (
        [lines 5 and 6], tick-box, tick-box,
        [lines 3 and 6], tick-box, tick-box,
        [lines 7 and 8], tick-box, tick-box), row-h: 5.6mm))
  })
  #part("a", m: 2)[Tick one box in each row.]
  #part("b", m: 1)[In question 2 the takings are wrong: line 7 #blank(w: 22mm) the name that line 6 #blank(w: 22mm).]
]
#Q(5, parts: true)[
  In the last row of question 3, line 7 stands just after line 2.
  #part("a", m: 1)[Python runs #blank(w: 9mm) lines and then stops at the line that moved. Java runs #blank(w: 9mm) lines, because it checks every line before it runs the first.]
  #part("b", m: 1)[Which language finds this mistake before a customer can meet it? #blank(w: 24mm)]
]

#page-end()
#land(3)
#Q(6, parts: true)[
  #grid(columns: (1fr, 66mm), column-gutter: 6mm, align: (left + top, left + top),
    [Three dishes stand on the turntable of a round table: the #D.dishes.front in front of you, the #D.dishes.left on your left and the #D.dishes.right on your right. The turntable turns one place. Now the #D.dishes.left is in front of you, and the #D.dishes.front is on your right. Python moves all three in one line: \ #text(size: 9pt, k(D.py_turn.at(1)))],
    {
      set text(size: 9.4pt)
      table(columns: (1fr,), rows: (auto,) + (5.7mm,) * 4, align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
        stroke: (x, y) => (bottom: if y == 0 { 0.6pt + ink } else if y == 4 { 0.6pt + rule-grey } else { none }, top: if y == 0 { 0.6pt + ink } else { none }),
        ..thead([Java: one value at a time]),
        k("String keep = front;"),
        [#k("front =") #blank(w: 24mm)#k(";")],
        [#k("left =") #blank(w: 24mm)#k(";")],
        [#k("right =") #blank(w: 24mm)#k(";")])
    })
  #part("a", m: 2)[Fill in the three gaps.]
  #part("b", m: 1)[Leave out the first line and end with #k("right = front;") Which dish is lost? #blank(w: 22mm)]
]
#Q(7, parts: true)[
  Work back from each fault to the step that is in the wrong place.
  #part("a", m: 2)[A technician adds five lines, to count the cups that #D.filled.oranges oranges make. The count passes 1,000,000 and goes on.
    #grid(columns: (54mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
      listing(D.py_count, lang: "python", title: "Python", size: 7.6pt),
      [Line 3 repeats the indented lines under it as long as its test is true. \ Line #blank(w: 9mm) is in the wrong place. \ It belongs #blank(w: 50mm). \ With the line there, `sold` ends at #blank(w: 9mm).])]
  #part("b", m: 1)[The cup arm is told: wait for the squeezer to be ready, then drop a cup. The squeezer is told: wait for a cup, then get ready. Nothing moves, and no message comes. This is a *deadlock*. Change one instruction so that the machine works. #ln(1)]
]

#land(4)
#Q(8, parts: true)[
  A sweet shop sells by weight. This program works out the price of one tub of sweets, in cents.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (46mm, 58mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + horizon),
    listing(D.py_scale, lang: "python", title: "Python", size: 7.6pt),
    listing(D.jv_scale, lang: "java", title: "Java", size: 7.6pt),
    {
      set par(leading: 0.5em)
      text(size: 8.6pt, fill: soft-ink)[Lines 1 to 4 do the same jobs in both languages. The scale weighs the tub and the sweets together: #D.scale.reading g here. The tub weighs #D.scale.tub g. Sweets cost \$#D.scale.rate for 100 g, which is #D.scale.rate cents for a gram.]
    }))
  #part("a", m: 1)[State the output of the program. #blank(w: 16mm)]
  #part("b", m: 1)[Lines 2 and 3 change places. State the new output. #blank(w: 16mm)]
  #part("c", m: 2)[Explain why the program of part (b) runs with no error message, although its answer is wrong. #ln(2)]
  #part("d", m: 2)[With nothing on the scale, the reading is 0. State the output then: #blank(w: 16mm) \ A check on the reading must go after line #blank(w: 9mm) and before line #blank(w: 9mm).]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least one door.])
#K(1)[A processor keeps the number of its next instruction in a counter. It adds one after each instruction, so lines run in order. Take each line of the machine's program as one instruction. \ When line 5 is done, the counter holds #blank(w: 9mm). To run lines 4 to 8 again, it must be set to #blank(w: 9mm). \ To repeat, the counter goes to a #blank(w: 22mm) number. To skip, it goes to a #blank(w: 22mm) one.]
#K(3)[A tester runs lines 4 to 7 of the machine's program in all #D.orders orders, for the first cup. \ Line 8 still shows #k(D.shown) in #blank(w: 10mm) orders. In all the others, line #blank(w: 9mm) runs before line #blank(w: 9mm).]
#K(8)[Before school you put on socks, put on shoes, pack your bag and lock the door. Like the lines of a program, some of these steps can change places and some cannot.][#said([two steps that can change places]) #said([two steps that cannot])]
#v(2mm)
#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([When `sold` changes, line 7 changes `takings` again by itself.], [If the lines are in the wrong order, the program stops with an error.], [A computer runs the most important line first.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A1.1.5")[A processor does #k("sold = sold + 1") in three small steps: _add 1_, _load the value of_ `sold`, _store the answer in_ `sold`. \ Their order: #blank(w: 14mm), #blank(w: 14mm), #blank(w: 14mm)]
    M("B2.1.1")[#k("cups = cups - 1") names `cups` twice. Which side of the #k("=") is worked out first? #blank(w: 14mm) \ If `cups` is 1 before, it is #blank(w: 9mm) after.]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 62mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- In a trace, write one row for every line that runs, even when only one name changes.
     - "The order is wrong" earns no mark. Name the line that runs too early, and the value that it uses.
     - A check on a value goes before the first line that uses the value.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[A notice on the machine: "Step 1: cup. Step 2: juice. On Tuesday the machine did step 2 first. The floor has been mopped."]
  })

#v(1fr)
#next-door-line[Gold, silver or bronze?]
]

#let key = keyplan(
  doors-note: [The other seven open in \#03-02, \#03-03 and \#03-04. The level shows all ten.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landings 1 and 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [act it out, before question 2])[Five pupils are the machine. Each holds a card with one of lines 4 to 8, and a sixth keeps the four numbers on the board. The class calls the lines in the printed order, and each pupil changes one number when called. Then two pupils change places, and the class runs the machine again. Ask the board keeper what the screen shows, and who noticed first.]
    kp([Two speeds], [same flat])[*More time:* trace a third cup before question 1, with the listing covered. \ *Flying:* in Python, #k("a, b = b, a") swaps two values with no third name. What does Python work out first? And why can lines 4 and 5 run at the same moment on two processors, when lines 6 and 7 cannot?]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
