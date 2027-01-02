// Blk 5 #04-04: recursion (syllabus B2.4.4, HL only).
// The pictures of the worked example, the outputs and the listings come from ../gen/b2-0404.json, which
// ../../code/make_b2_0404_data.py writes by running the printed code. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.4.4", compact: true)
#let D = json("../gen/b2-0404.json")
#let c = F.colour
#let size = 7.6pt
// code inside a sentence that must not break at a space
#let nb(s) = box(raw(s))

// a tingkat seen from the side: a frame with a handle, and the tiers that are in it. Tier 1 is at the bottom.
#let tingkat(have, total: 3, w: 8mm, th: 4mm, num: 6.2pt, names: none) = {
  let gap = th * 0.11
  let side = w * 0.14
  let head-room = th * 0.95
  let body = total * th + (total - 1) * gap
  let wide = w + 2 * side
  box(width: wide, height: head-room + body + 1.5mm, {
    place(top + left, curve(stroke: (paint: ink, thickness: 0.7pt, cap: "round", join: "round"),
      curve.move((0.35mm, head-room + body + 0.7mm)), curve.line((0.35mm, head-room - 0.5mm)),
      curve.cubic((0.35mm, 0.4mm), (wide - 0.35mm, 0.4mm), (wide - 0.35mm, head-room - 0.5mm)),
      curve.line((wide - 0.35mm, head-room + body + 0.7mm))))
    place(top + left, dy: head-room + body + 0.7mm, rect(width: wide, height: 0.8mm, radius: 0.4mm, fill: ink))
    for k in range(1, total + 1) {
      let y = head-room + body - k * th - (k - 1) * gap
      if k <= have {
        place(top + left, dx: side, dy: y, rect(width: w, height: th, radius: th * 0.26, fill: wall, stroke: 0.65pt + ink, inset: 0pt,
          align(center + horizon, if names == none { text(font: "Fira Sans", stretch: 75%, weight: 700, size: num, str(k)) }
            else [#text(font: "Fira Sans", stretch: 75%, weight: 700, size: num, str(k))#h(1.6mm)#hand(size: num * 1.05, names.at(k - 1))])))
      } else {
        place(top + left, dx: side, dy: y, rect(width: w, height: th, radius: th * 0.26, stroke: (paint: rule-grey, thickness: 0.5pt, dash: (1pt, 1.4pt))))
      }
    }
  })
}
// the pile of calls, bottom first: the call on top is running, and the calls below it wait
#let cards(ns, rows: 4, w: 11.6mm, ch: 3.7mm, name: "lunch") = box(width: w, height: rows * (ch + 0.5mm), {
  for (i, n) in ns.enumerate() {
    let running = i == ns.len() - 1
    place(bottom + left, dy: -i * (ch + 0.5mm), rect(width: w, height: ch, radius: 0.8mm, inset: 0pt,
      fill: if running { c.deep } else { c.tint }, stroke: 0.5pt + c.deep,
      align(center + horizon, text(font: "Fira Mono", size: 5.7pt, weight: if running { 700 } else { 400 }, fill: if running { white } else { ink }, name + "(" + str(n) + ")"))))
  }
})
// one picture of the worked example: the tingkat, the pile, and the line that is printed
#let shot(s) = box(width: 23.6mm, {
  set align(center)
  grid(columns: (auto, auto), column-gutter: 1mm, align: bottom, tingkat(s.left), cards(s.pile))
  block(above: 1.3mm, below: 0pt, box(width: 100%, fill: pale, radius: 1.2pt, inset: (x: 0pt, y: 1.7pt), text(font: "Fira Mono", size: 6.2pt, s.line)))
})
#let phase(n, name) = grid.cell(colspan: n, pad(x: 1.2mm, {
  set align(center)
  block(below: 1mm, cond(upper(name), weight: 700, size: 6.8pt, fill: c.deep, track: 0.07em))
  line(length: 100%, stroke: 0.7pt + c.deep)
}))
// what a program printed: a few lines on a pale ground
#let printed(lines-out, title: none, w: auto) = box(width: w, fill: pale, radius: 2pt, inset: (x: 5pt, y: 4pt), {
  set par(leading: 0.42em)
  if title != none { block(below: 1.4mm, cond(upper(title), weight: 700, size: 6.8pt, fill: soft-ink, track: 0.07em)) }
  text(font: "Fira Mono", size: 6.8pt, lines-out.map(l => raw(l)).join(linebreak()))
})
// a row of slipper sizes as boxes. pick: the pivot. done: a size in its final place.
#let cells(row, pick: none, done: none) = box(baseline: 30%, {
  for x in row {
    box(width: 6.6mm, height: 5.2mm, stroke: 0.65pt + ink, radius: 1pt, fill: if x == pick { c.main } else if x == done { wall-dark } else { white },
      align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 8.4pt, fill: if x == pick { white } else { ink }, str(x))))
    h(0.7mm)
  }
})
// a square tile that holds smaller copies of itself: each square joins the middle points of the one before
#let tile(rounds, side: 40mm) = box(width: side, height: side, {
  let pts = ((0mm, 0mm), (side, 0mm), (side, side), (0mm, side))
  for k in range(rounds) {
    place(top + left, polygon(stroke: (if k == 0 { 1.1pt } else { 0.8pt }) + ink, ..pts))
    pts = range(4).map(i => ((pts.at(i).at(0) + pts.at(calc.rem(i + 1, 4)).at(0)) / 2, (pts.at(i).at(1) + pts.at(calc.rem(i + 1, 4)).at(1)) / 2))
  }
})
#let fact(a, b) = block(width: 100%, height: 19.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.55em); *#a* #b]

#let pages = flat-pages[
#opener(
  before: (("B2.2.3", [stacks]), ("B2.3.4", [functions]), ("B2.4.3", [the slippers])),
  story: [The call stack explorer is on the site, in lesson B2.4.4.],
  agak: grid(columns: (1fr, 37mm), column-gutter: 5mm, align: (left + top, center + top),
    [Lunch comes in a tingkat: metal tiers that stack in a frame. Today it holds rice, curry chicken and long beans.

     Here is a rule for lunch from a tingkat of n tiers. *If no tier is left in the frame, makan (eat). Otherwise take off the top tier, have lunch from the tingkat that is left, then put the tier back.*

     The rule uses itself. "Lunch from the tingkat that is left" is the same rule, for a tingkat that is one tier shorter.

     (a) After lunch, which tier goes back first? \ (b) A function in Python can call itself in the same way, but only so many calls deep. Guess how deep.],
    { v(1mm); tingkat(3, w: 27mm, th: 7.6mm, num: 8.6pt, names: ([rice], [curry chicken], [long beans])) }),
  side: {
    v(3.5mm)
    block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 7pt), {
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      v(-4pt)
      set text(size: 9.4pt)
      grid(columns: (auto, 1fr, auto), row-gutter: 0.6mm, column-gutter: 2mm, align: (left + bottom, left + bottom, right + bottom),
        [(a)], [tier], blank(w: 13mm),
        [(b)], [calls deep], blank(w: 13mm))
      v(-1pt)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 5.]
    })
  })

#sec([Like this], [lunch from 3 tiers], note: [Cover the lines under the pictures and predict them.])
In code the rule is the function `lunch(n)`, on the next page. `lunch(3)` takes off tier 3 and calls `lunch(2)` for the rest, and so on. Beside each tingkat is the *pile* of calls. The call on top is running. The calls below it are waiting.
#block(width: 100%, breakable: false, above: 0.8em, below: 0.75em, grid(columns: (1fr,) * 7, row-gutter: 1.5mm, align: center + bottom,
  phase(3, [the calls pile up]), phase(1, [base case]), phase(3, [the calls come back, the last one first]),
  ..D.strip.map(shot)))
`lunch(0)` finds no tier in the frame. It makes no call, so the pile stops growing: this is the *base case*. Then the pile comes down. Each waiting call goes on from the place where it stopped, and puts back its own tier.
#block(above: 0.75em, below: 0pt)[*Your turn.* For a tingkat of 4 tiers, `lunch(4)` prints #blank(w: 10mm) lines. The fifth line is #blank(w: 30mm). The pile grows to #blank(w: 10mm) calls.]

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  fact([Base case.], [The input that is answered with no further call. Here it is `n == 0`. Without it, the calls end only in an error.]),
  fact([Recursive case.], [The function calls itself for a smaller problem, one step nearer the base case. Here it is #nb("lunch(n - 1)").]),
  fact([Call stack.], [The pile of calls. Each call that waits keeps its own `n` and its own place in the code. Last in, first out.]))

#page-end()
#sec([Like this], [the rule in code], note: [The line numbers are for the questions.])
#grid(columns: (68mm, 1fr), column-gutter: 3mm,
  listing(D.py_lunch, lang: "python", title: "lunch in Python", size: size, tags: ("2": 1, "5": 3, "6": 2, "7": 3)),
  listing(D.jv_lunch, lang: "java", title: "lunch in Java", size: size, tags: ("2": 1, "6": 3, "7": 2, "8": 3)))
#block(width: 100%, above: 0.6em, below: 0.3em, text(size: 9.4pt)[#goal(1) the base case: no call #h(1fr) #goal(2) the recursive case: the same job, one tier less #h(1fr) #goal(3) work before the call and after it])

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Here are the two halves of `lunch`, each as a function of its own. Each has one print and one call. Only their order differs. #h(2mm) #text(size: 8.6pt, fill: soft-ink)[In Java the print line is #nb("System.out.println(\"off \" + n);")]
  #v(0.4mm)
  #grid(columns: (45mm, 47mm, 1fr), column-gutter: 3.5mm, align: (left + top, left + top, left + top),
    listing(D.py_off, lang: "python", title: "off", size: size),
    listing(D.py_back, lang: "python", title: "back", size: size),
    {
      v(-1.5mm)
      part("a", m: 1)[`off(3)` prints \ #blank(w: 15mm) #blank(w: 15mm) #blank(w: 15mm)]
      part("b", m: 1)[`back(3)` prints \ #blank(w: 15mm) #blank(w: 15mm) #blank(w: 15mm)]
    })
  #part("c", m: 1)[Count `back(3)` as call 1. When the first line is printed, #blank(w: 10mm) calls have been made.]
]
#Q(2, parts: true)[
  Here is lunch with two loops, and no call to itself.
  #v(0.4mm)
  #grid(columns: (80mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.py_loops, lang: "python", title: "lunch with loops", size: size),
    {
      v(-1.5mm)
      part("a", m: 1)[Fill in the two gaps, so that #nb("lunch_loops(n)") prints what `lunch(n)` prints.]
      part("b", m: 1)[`lunch_loops` counts with one number, however tall the tingkat is. For 80 tiers, the pile of `lunch` grows to #blank(w: 12mm) calls.]
      text(size: 8.6pt, fill: soft-ink)[Java, first loop: #nb("for (int tier = n; tier >= 1; tier--)")]
    })
]
#Q(3, parts: true)[
  #part("a", m: 2)[Trace `lunch(2)` in the table: each line that is printed, the call that prints it, and the calls that wait below it on the pile. Row 1 is done.
  #block(width: 146mm, above: 0.6em, below: 0.5em, table(columns: (10mm, 42mm, 34mm, 1fr), rows: (auto,) + (6.3mm,) * 5, align: (center + horizon, left + horizon, left + horizon, left + horizon), inset: (x: 5pt, y: 3pt),
    ..thead([row], [the line printed], [printed by], [waiting below it, bottom first]),
    [1], hand(size: 9.6pt, D.first_row.line), hand(size: 9.6pt)[lunch(#D.first_row.by)], hand(size: 9.6pt)[none],
    ..range(2, 6).map(k => ([#k], [], [], [])).flatten()))]
  #part("b", m: 1)[Every waiting call stopped at the same line of code: line #blank(w: 10mm) in Python, line #blank(w: 10mm) in Java.]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  The gecko deletes one word from the base case: `return`. Every other line stays as it is.
  #part("a", m: 2)[Write the first four lines that `lunch(1)` prints now. \ #blank(w: 33mm) #h(1.5mm) #blank(w: 33mm) #h(1.5mm) #blank(w: 33mm) #h(1.5mm) #blank(w: 33mm)]
  #part("b", m: 1)[The base case is still there, and the calls still do not stop by themselves. Why not? #ln(1)]
]
#Q(5, parts: true)[
  #part("a", m: 2)[How does the work grow with the tingkat? Guess the empty boxes first. Then count.
  #block(width: 132mm, above: 0.6em, below: 0.6em, table(columns: (36mm, 1fr, 1fr, 1fr, 1fr), rows: (auto, 6.3mm, 6.3mm, 6.3mm), align: (left + horizon,) + (center + horizon,) * 4, inset: (x: 5pt, y: 3pt),
    ..thead([tiers in the tingkat], [3], [10], [500], [n]),
    [calls made], hand(str(D.counts.calls)), [], [], [],
    [lines printed], hand(str(D.counts.lines)), [], [], [],
    [tallest pile, in calls], hand(str(D.counts.pile)), [], [], []))]
  #part("b", m: 1)[Python stops a pile at about 1,000 calls (`RecursionError`). Java stops when the memory for the pile is full (`StackOverflowError`). Predict what `lunch(5000)` prints in Python before it stops. #ln(1)]
  #v(-0.6mm)
  #text(size: 8.8pt, fill: soft-ink)[Now check your guesses.]
]
#grid(columns: (1fr, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  Q(6, parts: true)[
    No tiers, and then −1 tiers.
    #part("a", m: 1)[`lunch(0)` prints #blank(w: 28mm) \
    `lunch(-1)`: can or not, and why? #ln(2)]
    #part("b", m: 1)[Change one line, so that `lunch(n)` stops for every whole number n. \ The new line: #blank(w: 34mm)]
  ],
  Q(7)[
    Gostan means reverse. The three lines of the recursive case stood in another order, and `lunch(2)` printed X. A third order printed Y. Work back: was the call #nb("lunch(n - 1)") the first, the second or the third of the three lines?
    #v(0.6mm)
    #grid(columns: (1fr, 1fr), column-gutter: 3mm, printed(D.gostan.x, title: [X], w: 100%), printed(D.gostan.y, title: [Y], w: 100%))
    #v(0.4mm)
    X: the #blank(w: 14mm) line #h(1fr) Y: the #blank(w: 14mm) line
  ])
#Q(8, parts: true)[
  Change `lunch` so that its output shows how deep each call is. Every line is pushed to the right by two spaces for each call that waits below it. The first call is now #nb("lunch(2, 0)"). #h(2mm) #box(text(size: 8.6pt, fill: soft-ink)[In Java, line 2 is #raw("String pad = \"  \".repeat(depth);")])
  #v(0.4mm)
  #grid(columns: (73mm, 31mm, 1fr), column-gutter: 3.5mm, align: (left + top, left + top, left + top),
    listing(D.py_depth, lang: "python", title: "lunch, with its depth", size: size),
    printed(D.pushed, title: [it must print], w: 100%),
    {
      v(-1.5mm)
      part("a", m: 1)[Fill in the gap.]
      part("b", m: 1)[#nb("put back tier 1") stands exactly under #nb("take off tier 1"). Why? #ln(2)]
    })
]
#rough(note: [Draw the pile here, one call on top of another. Nobody marks this.])

#page-end()
#land(3)
#Q(9, parts: true)[
  Quicksort is a sort that uses itself. *Take the last pair as the pivot. Move the smaller sizes to its left and the bigger sizes to its right, in the order they stood. Then sort each side in the same way.* Here are the slippers of \#04-03 again. Round 1 takes #D.quick.looks looks: each of the other pairs is compared with the pivot once.
  #block(above: 0.7em, below: 0.6em, grid(columns: (auto, auto, auto, auto), column-gutter: 4mm, align: left + horizon,
    cells(D.quick.row, pick: D.quick.pivot),
    text(size: 11pt, fill: concrete, sym.arrow.r),
    [#cells(D.quick.left)#h(2mm)#cells((D.quick.pivot,), done: D.quick.pivot)#h(2mm)#cells(D.quick.right)],
    text(size: 8.6pt, fill: soft-ink)[#D.quick.pivot is in its final place]))
  #part("a", m: 1)[Left side: pivot #blank(w: 9mm), then #blank(w: 9mm) on its left and #blank(w: 9mm) on its right, in #blank(w: 8mm) looks. \ Right side: pivot #blank(w: 8mm), then #blank(w: 8mm) on its left, in #blank(w: 7mm) look. In all: #blank(w: 8mm) looks (selection sort: #D.quick.selection).]
  #part("b", m: 1)[A side with one pair, or with none, is the base case. Why does it need no call? #ln(1)]
  #part("c", m: 1)[Every call can make two more calls. How can you be sure that the sorting ends? #ln(1)]
]
#Q(10, parts: true)[
  A toy echo in the stairwell: each time the word comes back, it has lost its first letter. The problem that gets smaller is a word, not a number. In Python, `word[1:]` is the word without its first letter.
  #v(0.4mm)
  #grid(columns: (47mm, 68mm, 1fr), column-gutter: 3.5mm, align: (left + top, left + top, left + top),
    listing(D.py_echo, lang: "python", title: "echo in Python", size: size),
    listing(D.jv_echo, lang: "java", title: "echo in Java", size: size),
    {
      set text(size: 8.8pt)
      cond([JAVA PHRASE BOOK], weight: 700, size: 7pt, fill: soft-ink, track: 0.07em)
      v(-1.6mm)
      [#nb("word.length()") \ #nb("word.isEmpty()") \ #nb("word.charAt(0)") \ #nb("word.substring(1)")]
    })
  #part("a", m: 1)[#nb("echo(\"HELLO\")") prints #blank(w: 17mm) #blank(w: 15mm) #blank(w: 13mm) #blank(w: 11mm) #blank(w: 9mm)]
  #part("b", m: 2)[Translate: fill in the two gaps in the Java. The phrase book has two phrases too many.]
]
#sec([Jio a friend], [set your own question], note: [Work out the answer first. Then swap books and mark each other's answers.])
Turn the dial of question 7. Put the three lines in an order of your own, or add a fourth line. Write what your `lunch(2)` prints, and let your friend work back to the code.
#jio-box(q-lines: 2, a-lines: 2)
#sec([Relak one corner], [a tile that draws itself], note: [A game for two, with one pencil.])
#grid(columns: (27mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  tile(3, side: 27mm),
  [The rule for a square: *if it is too small to draw, stop. Otherwise draw it, then do the same for the square that joins the middle points of its sides.* Three squares are drawn. Take turns to draw the next one. The player who cannot fit another square loses.

   Each square has half the area of the one before. This base case is not a number that reaches 0: it is a size, and your pencil decides it. A picture that holds smaller copies of itself is a *fractal*. Programs often draw fractals with recursion.])

#page-end()
#land(4)
#Q(11, parts: true)[
  The cleaners wash a block from the top floor down. On every floor they wash the corridor and leave a wet-floor sign. At the bottom they turn off the water. Then they walk back up and take each sign with them. `wash` is first called with the number of the top floor.
  #v(0.3mm)
  #grid(columns: (63mm, 1fr), column-gutter: 4mm,
    listing(D.py_wash, lang: "python", title: "wash in Python", size: size),
    listing(D.jv_wash, lang: "java", title: "wash in Java", size: size))
  #part("a", m: 2)[Identify the base case and the recursive case of `wash`. #ln(2)]
  #part("b", m: 2)[State the output of `wash(2)`. \ #blank(w: 27mm) #h(1fr) #blank(w: 27mm) #h(1fr) #blank(w: 27mm) #h(1fr) #blank(w: 27mm) #h(1fr) #blank(w: 27mm)]
  #part("c", m: 2)[Explain how the computer knows which sign to take first, after the water is off. #ln(3)]
  #part("d", m: 2)[Two loops could do the same job. Outline one advantage and one limitation of using recursion here. #ln(3)]
]

#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(4)[The class fund is in a spreadsheet. Cell B6 should hold the total, and the treasurer types #nb("=SUM(B2:B6)"). The spreadsheet warns of a circular reference. Why can B6 never be worked out? Why is a warning better for the treasurer than a spreadsheet that keeps trying?][#ln(2)]
#K(7)[Early languages gave each function one fixed place in memory, for its values and for the place to go back to. Why can `lunch(3)` not work like that? In 1960 Edsger Dijkstra described the way that is still used. What does each call get?][#ln(2)]
#K(8)[Russian dolls are a common picture of recursion: a doll holds a smaller doll, down to the smallest. Name one thing about `lunch` that the dolls do not show. Then give a picture of your own.][#ln(2)]
#K(9)[How can you be sure that `lunch(n)` stops for every whole number n from 0 up, without running them all? Does your reason still hold for #nb("lunch(2.5)") in Python?][#ln(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([The lines after the recursive call never run.], [A function with a base case always stops.], [When the base case is reached, the whole run is over.], gap: 0.55em, after: 0.25em, line-gap: 6.6mm)

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.2.3")[The pile of calls is a stack. For `lunch(3)`: \ pushed first #blank(w: 16mm) #h(1fr) popped first #blank(w: 16mm)]
    M("B2.4.1")[Suppose `lunch` called #nb("lunch(n - 1)") twice, one call after the other. Then `lunch(3)` makes #D.twice.calls calls and `lunch(10)` makes #blank(w: 14mm). For 10 tiers the pile is still never taller than #blank(w: 9mm) calls. Why?][#ln(1)]
    M("A1.1.4")[The pile of calls is kept in RAM. A program can stop with a stack overflow while most of the RAM is still free. What does that tell you about the memory for the pile?][#ln(1)]
    M("B4.1.4")[A binary tree is a node with a smaller tree on its left and on its right. To print it in order: print the left tree, the node, then the right tree. The base case is a tree that is #blank(w: 20mm).]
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
    v(3.5mm)
    notice([Lift notice], turn: 0.8deg, fill: c.tint)[
      *Story time, 8 pm.* Once there was a mountain. On the mountain was a temple. In the temple an old monk told a young monk a story: "Once there was a mountain ..."
      #v(-1.2mm)
      #text(size: 8.4pt, fill: soft-ink)[A bedtime story in many Chinese families. It has a recursive case and no base case. Give it one.]
    ]
  })

#sec([Lobang], [exam tips])
- To *explain* recursion, name the base case, the smaller call and the calls that wait on the stack.
- In a trace, the lines after a call are done when that call comes back. The last call made finishes first.
- A *limitation* needs its reason: every waiting call takes memory, so a deep recursion can overflow the stack.

#v(1fr)
#next-door-line[Bring the pile of calls with you.]
]

#let key = keyplan(
  doors-note: [The level had opened all ten by \#04-03.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, Like this, questions 1 to 6.
      + Homework: questions 7 to 10, marked on the site.
      + Next lesson: Landing 4 in 12 minutes, then two doors.
    ]
    kp([Play it out], [before question 3])[Four pupils are `lunch(3)` down to `lunch(0)`. Each stands up when called, says the line that the call prints, calls the next pupil and stays standing. `lunch(0)` says "makan!" and sits. Then each one says the last line and sits, in turn. Ask who stood the longest.]
    kp([Two speeds], [same flat])[*More time:* the pictures of the worked example again, with 2 tiers. \ *Flying:* write `lunch` for a list of dishes in place of a number. Then find how tall a tingkat your own Python and Java allow.]
  },
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts on the pages.* #F.map.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }))
