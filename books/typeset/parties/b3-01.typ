// The block party of floor 01 in Blk B3 (B3.1): two pages for the learner and a key plan for the teacher.
// Its plan is blueprint/parties/b3-01.json. The listings, the class box and the numbers that the questions give
// come from code/make_b3_01_party_data.py, which runs the printed code in Python and in Java.
// A floor file imports this file and places `pages` and `key`.
#import "../flat.typ": *
#import "../uml.typ": class-box, member
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("B3.1")
#let D = json("../gen/b3-01-party.json")
#let size = 6.8pt
#let k(s) = box(raw(s))
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let boxes = P.questions.fold(0, (n, x) => n + x.boxes.sl)
#let ul(w) = box(width: w, height: 4.8mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let dotted(w: 1fr) = box(width: w, height: 5.6mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let cell(body) = table.cell(align: center + horizon, body)
#let thick = cell(count-box(w: 11mm, h: 4.6mm))
// The cells of the trace table that have a thick edge: (line, column). They are counted in the plan.
#let thick-cells = ((4, 2), (8, 1))

#let pages = party-pages[
#title-block()
#grid(columns: (1fr, 54mm), column-gutter: 7mm, align: (left + horizon, left + horizon),
  block(above: 1.4em, below: 0.4em)[*At the block party, candy floss comes from a pink cart and a blue cart.* Each cart has its own tub of sugar. Both take their sticks from the same cup, and it holds the night's last #in-words.at(D.cup). The questions come from all five flats of the floor, in no order, and none says which flat it is from.],
  notice([On the cup], turn: -1deg)[One scoop, one stick, one candy floss. No stick, no candy floss. A finger is not a stick.])

#Q(1)[
  The class `Cart` is one cart, as the program sees it. The program under it ends the night.
  #v(0.5mm)
  #grid(columns: (86mm, 79mm), column-gutter: 1fr,
    listing(D.py_cart, lang: "python", title: "Python", size: size),
    listing(D.jv_cart, lang: "java", title: "Java", size: size))
  #v(0.6mm)
  #grid(columns: (50mm, 61.5mm, 1fr), column-gutter: 4mm, align: left + top,
    listing(D.py_night, lang: "python", title: "Python", size: size),
    listing(D.jv_night, lang: "java", title: "Java", size: size),
    {
      set text(size: 9pt)
      table(columns: (10mm, 1fr, 1fr, 1fr), rows: (auto,) + (4.9mm,) * (D.calls.len() + 1), inset: (x: 2pt, y: 1.6pt),
        ..thead([after line], [scoops of #raw("pink")], [scoops of #raw("blue")], [sticks of #raw("Cart")]),
        cell[2], cell(hand(size: 9.6pt, str(D.start.pink))), cell(hand(size: 9.6pt, str(D.start.blue))), cell(hand(size: 9.6pt, str(D.start.sticks))),
        ..D.calls.map(n => (cell[#n],) + range(3).map(c => if (n, c) in thick-cells { thick } else { cell[] })).flatten())
    })
  #v(-1mm)
  #part("a", m: 4)[Complete the table: the three numbers after each line.]
  #part("b", m: 1)[At the end, the two tubs together hold #count-box(w: 9mm) scoops of sugar.]
]

#Q(2)[
  A new program for the same class, run on its own. The cup holds #D.cup sticks again.
  #v(0.5mm)
  #grid(columns: (52.5mm, 68.5mm, 1fr), column-gutter: 4mm, align: left + top,
    listing(D.py_names, lang: "python", title: "Python", size: size),
    listing(D.jv_names, lang: "java", title: "Java", size: size),
    {
      v(1mm)
      part("a", m: 2)[Lines 5 and 6 print #linebreak() #count-box(w: 9mm) #h(1mm) #count-box(w: 9mm)]
    })
  #v(-1mm)
  #part("b", m: 1)[What does line 2 make? #dotted()]
]
#page-end()
#Q(3)[
  #grid(columns: (auto, 1fr), column-gutter: 6mm, align: left + top,
    {
      v(0.6mm)
      class-box(D.box, size: 7.2pt)
      v(-1.6mm)
      set par(leading: 0.5em)
      block(width: 58mm, text(size: 8.6pt, fill: soft-ink)[The class `Cart` of question 1 as a class box. Questions 3 to 5 need no more than this box. `spin()` takes one scoop from its cart and one stick from the cup.])
    },
    {
      [Last year the program had no class. It kept the carts in two lists, `colours` and `scoops`. One night the pink cart's scoops jumped from 2 to 20, and a volunteer read all #D.last_year lines to find the line at fault. This year the program has the class `Cart`.]
      part("a", m: 2)[With the class, a jump like this can only come from a line inside `Cart`. Explain why. #dotted() #linebreak() #dotted() #linebreak() #dotted()]
    })
  #v(-1.4mm)
  #part("b", m: 1)[The class is not free. Name one thing that it costs in a program this small. #dotted()]
]

#Q(4)[
  This program should tell one cart's story: the pink cart makes a candy floss, the committee renames pink as rose, and the cart makes two more. That empties its tub. The program prints #D.slip.prints.
  #v(0.5mm)
  #grid(columns: (52.5mm, 68.5mm, 1fr), column-gutter: 4mm, align: left + top,
    listing(D.py_slip, lang: "python", title: "Python", size: size),
    listing(D.jv_slip, lang: "java", title: "Java", size: size),
    {
      v(1mm)
      part("a", m: 1)[Faulty line #h(1mm) #count-box(w: 9mm) #v(0.6mm) Written right: #v(-0.6mm) #ul(100%)]
    })
  #v(-1mm)
  #part("b", m: 2)[What did that line change, and what did it leave as it was? #dotted() #linebreak() #dotted()]
  #part("c", m: 1)[To stop lines like this, change one line of the class box. The new line: #h(1fr) #ul(38mm)]
]

#Q(5)[
  The class box gets one more line: #h(0.6mm) #box(stroke: 0.7pt + ink, inset: (x: 4pt, y: 2.6pt), radius: 1.5pt, baseline: 26%, member(D.add, size: 7.2pt)) #h(0.6mm) It puts `n` more sticks into the cup.
  #part("a", m: 1)[A program makes #in-words.at(D.carts) carts. State how many values it keeps: #h(1fr) of `scoops` #count-box(w: 9mm) #h(3mm) of `sticks` #count-box(w: 9mm)]
  #part("b", m: 2)[Construct the method, in Python (#k(D.add_py)) or in Java. #v(0.6mm) #code-paper(rows: 4, gap: 5.2mm)]
  #part("c", m: 2)[Explain why this method can be called before any cart is made, and `spin` cannot. #dotted() #linebreak() #dotted() #linebreak() #dotted()]
]

#sec([Double confirm], [check yourself], note: [Do this before you look at the answers.])
#grid(columns: (1fr, 78mm, 19mm), column-gutter: 5mm, align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. The #in-words.at(boxes) boxes make *#P.box_totals.sl*. A different total means a bug in a box. Find it before the gecko does.],
  {
    windows(w: 9.6mm, h: 8.4mm, gap: 2mm)
    v(-1.2mm)
    set par(leading: 0.5em)
    text(size: 8.6pt, fill: soft-ink)[Then mark the rest on the site. Colour a window when the questions from its flat are right.]
  },
  {
    qr(width: 15mm)
    v(-2mm)
    set par(leading: 0.45em)
    site-page(P.code, text(size: 8pt)[door code \ #text(font: "Fira Mono", weight: 700, size: 8.4pt, P.door)])
  })
#v(1fr)
#next-floor(slim: true)[There, one class is built on another.]
]

#let key = key(
  intro: [The party is the mixed review of the floor. Its questions come in no order, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.25fr, 1.25fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After flat \#01-05, with the pages of the floor closed.
      + Learners add up their boxes before any marking.
      + Then act question 1 out: two learners with a tub of counters each, and one cup of sticks between them.
    ],
    kp([For real], [private in Python])[In question 3, Java refuses any line outside `Cart` that names `scoops`. Python renames the attribute to `_Cart__scoops`, and a line that spells this name can still change it. So the answer holds for programs that keep to the rule. Say so when a learner asks.],
    kp([New here], [Q2 and Q4])[Question 2: a number that was read before a call does not follow the cart. Question 4: `spin()` changes two numbers together, and a line that changes one of them by hand leaves the other behind. Ask which attribute of `Cart` a line outside the class can still set.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
