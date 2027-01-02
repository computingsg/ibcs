// Blk 5 #04-05: tracing recursive algorithms (syllabus B2.4.5, HL only).
// The rows of the worked trace, the tree of calls, the tray and the listings come from ../gen/b2-0405.json,
// which ../../code/make_b2_0405_data.py writes by running the printed code. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.4.5", compact: true)
#let D = json("../gen/b2-0405.json")
#let c = F.colour
#let size = 7.6pt
// code inside a sentence that must not break at a space
#let nb(s) = box(raw(s))

// a drink can, seen from the side
#let can(w: 4.3mm, tall: 7.4mm, fill: white) = box(width: w, height: tall, {
  place(top + left, rect(width: w, height: tall, radius: (top: w * 0.24, bottom: w * 0.18), fill: fill, stroke: 0.6pt + ink))
  place(top + left, dy: tall * 0.14, line(length: w, stroke: 0.45pt + ink))
  place(top + left, dy: tall * 0.86, line(length: w, stroke: 0.45pt + ink))
})
// ten empties pay for one more can
#let trade = {
  set align(center)
  grid(columns: (auto,) * 5, column-gutter: 0.9mm, row-gutter: 1.1mm, ..range(10).map(k => can()))
  v(-1.2mm)
  text(size: 8.4pt)[10 empties, \ 10 cents each]
  v(-2.6mm)
  text(size: 11pt, fill: concrete, sym.arrow.b)
  v(-2.8mm)
  can(w: 5.6mm, tall: 9.6mm, fill: c.main)
  v(-1.6mm)
  text(size: 8.4pt)[\$1 buys \ 1 more can]
}
// the two ways of a trace: the calls go down the table and the returns come back up
#let way(n, name, arrow) = grid.cell(colspan: n, pad(x: 1mm, {
  block(below: 1mm)[#cond(upper(name), weight: 700, size: 6.8pt, fill: c.deep, track: 0.07em) #h(1fr) #text(size: 8.6pt, weight: 700, fill: c.deep, arrow)]
  line(length: 100%, stroke: 0.7pt + c.deep)
}))
#let stair-cols = (27mm, 31mm, 29mm, 27mm, 24mm, 1fr)
#let stair(cells, rows: 3) = block(width: 100%, breakable: false, above: 0.7em, below: 0.7em, {
  grid(columns: stair-cols, way(4, [going down: the calls], sym.arrow.b), way(2, [coming up: the returns], sym.arrow.t))
  v(-2.4mm)
  table(columns: stair-cols, rows: (auto,) + (6.2mm,) * rows, align: (left + horizon,) + (center + horizon,) * 5, inset: (x: 5pt, y: 3pt),
    ..thead([the call], [cans from this trip], [empties left over], [it asks], [it gets back], [it returns]),
    ..cells)
})
#let pen-size = 9.4pt
#let worked = D.stairs.map(r => if r.base {
  (raw("more(" + str(r.empties) + ")"), table.cell(colspan: 4, hand(size: pen-size)[fewer than 10 empties: the base case, no call]), hand(size: pen-size, str(r.back)))
} else {
  (raw("more(" + str(r.empties) + ")"), hand(size: pen-size, str(r.cans)), hand(size: pen-size, str(r.left)), hand(size: pen-size)[more(#r.asks)], hand(size: pen-size, str(r.got)), hand(size: pen-size)[#r.cans + #r.got = #r.back])
}).flatten()
// a tray seen from above, with the squares that the cook's rule cuts
#let tray(t, unit: 1.8mm) = box(width: t.a * unit + 9.5mm, height: t.b * unit + 5mm, {
  place(top + left, dx: 9.5mm, box(width: t.a * unit, align(center, text(size: 7.6pt, fill: soft-ink)[#t.a cm])))
  place(top + left, dy: 5mm, box(width: 8.4mm, height: t.b * unit, align(right + horizon, text(size: 7.6pt, fill: soft-ink)[#t.b cm])))
  let big = calc.max(..t.squares.map(s => s.size))
  let small = calc.min(..t.squares.map(s => s.size))
  for s in t.squares {
    place(top + left, dx: 9.5mm + s.x * unit, dy: 5mm + s.y * unit, rect(width: s.size * unit, height: s.size * unit, stroke: 0.6pt + ink,
      fill: if s.size == big { c.tint } else if s.size == small { wall-dark } else { white }))
  }
  place(top + left, dx: 9.5mm, dy: 5mm, rect(width: t.a * unit, height: t.b * unit, stroke: 1.1pt + ink))
})
// the tree of calls: each call is a tag with its two inputs and a space for the value that it returns
#let call-tree(t, slot: 12mm, row: 9.7mm, nw: 11.2mm, nh: 4.7mm) = {
  let n = t.nodes
  let slots = calc.max(..n.map(x => x.x)) + 1
  let levels = calc.max(..n.map(x => x.level))
  let cx(k) = n.at(k).x * slot + slot / 2
  let cy(k) = n.at(k).level * row
  let first-base = n.position(x => x.base)
  box(width: slots * slot, height: levels * row + nh + 0.4mm, {
    for (k, node) in n.enumerate() {
      if node.made_by >= 0 {
        place(top + left, line(start: (cx(node.made_by), cy(node.made_by) + nh), end: (cx(k), cy(k)), stroke: 0.6pt + ink))
      }
    }
    for (k, node) in n.enumerate() {
      place(top + left, dx: cx(k) - nw / 2, dy: cy(k), box(width: nw, height: nh, radius: 1.1mm, stroke: 0.6pt + ink, clip: true, fill: white,
        grid(columns: (1fr, 4.3mm), rows: nh, align: center + horizon,
          grid.cell(fill: if node.base { wall-dark } else { c.tint }, text(font: "Fira Mono", size: 6.3pt, str(node.args.at(0)) + "," + str(node.args.at(1)))),
          grid.cell(stroke: (left: 0.6pt + ink), if k == first-base { hand(size: 8pt)[1] }))))
    }
  })
}
// the song as a chain: each one blames the next, and the last one has a reason of its own
#let chain = (
  ([stork], [is thin]), ([fish], [stay down]), ([grass], [is too long]), ([buffalo], [will not eat]), ([stomach], [hurts]),
  ([rice], [is raw]), ([firewood], [is wet]), ([rain], [fell]), ([frog], [called the rain]), ([snake], [eats frogs]))
#let blame = grid(columns: (1fr,) * 10, column-gutter: 1.1mm, row-gutter: 1.1mm, align: center + top,
  ..chain.enumerate().map(((k, x)) => box(width: 100%, height: 5mm, radius: 0.9mm, inset: 0pt, stroke: 0.5pt + c.deep, fill: if k == 9 { c.deep } else { c.tint },
    align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 8.2pt, fill: if k == 9 { white } else { ink }, x.at(0))))),
  ..chain.map(x => text(size: 7.4pt, fill: soft-ink, x.at(1))))
#let fact(a, b) = block(width: 100%, height: 19.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.55em); *#a* #b]

#let pages = flat-pages[
#opener(
  before: (("B2.4.4", [the pile of calls]), ("B2.3.4", [return values]), ("B2.1.2", [slicing a string])),
  story: [Tracing on sticky notes is on the site, in lesson B2.4.5.],
  agak: grid(columns: (1fr, 27mm), column-gutter: 5mm, align: (left + top, center + top),
    [Since April 2026 a drink in a can or a plastic bottle costs 10 cents more in Singapore. The 10 cents is a deposit. You get it back when you put the empty can or bottle, the *empty*, into a return machine.

     A school buys 1,000 cans for sports day, at \$1 a can with the deposit. So 10 empties pay for 1 more can. The school returns every empty and spends the refunds on more cans. It returns those empties too, and goes on until its empties cannot pay for a can.

     (a) How many more cans does the school get? \ (b) How many of its trips to the machine pay for at least one can?],
    { v(0.5mm); trade }),
  side: {
    v(0.2mm)
    block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 7pt), {
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      v(-4pt)
      set text(size: 9.4pt)
      grid(columns: (auto, 1fr, auto), row-gutter: 0.6mm, column-gutter: 2mm, align: (left + bottom, left + bottom, right + bottom),
        [(a)], [more cans], blank(w: 13mm),
        [(b)], [trips], blank(w: 13mm))
      v(-1pt)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 2.]
    })
  })

#sec([Like this], [the rule in code, and its trace], note: [The line numbers are for the questions.])
`more(empties)` returns the number of extra cans. It trades every 10 empties for a can. Then it calls itself for the empties that it has after the trade.
#grid(columns: (84mm, 1fr), column-gutter: 3mm,
  listing(D.py_more, lang: "python", title: "more in Python", size: size, tags: ("2": 1, "4": 2, "5": 3)),
  listing(D.jv_more, lang: "java", title: "more in Java", size: size, tags: ("2": 1, "5": 2, "6": 3)))
#block(width: 100%, above: 0.6em, below: 0.6em, text(size: 9.4pt)[#goal(1) the base case: no can, no call #h(1fr) #goal(2) the cans from this trip #h(1fr) #goal(3) the smaller problem: its answer is added])
A class returns #D.stairs.at(0).empties empties. In the trace of #raw("more(" + str(D.stairs.at(0).empties) + ")"), each call has one row. The calls go *down* the table. The returns come back *up*, so the last two columns are filled from the bottom.
#stair(worked)
Only when #raw("more(" + str(D.stairs.last().empties) + ")") has returned #D.stairs.last().back can #raw("more(" + str(D.stairs.at(1).empties) + ")") finish its sum, and then #raw("more(" + str(D.stairs.at(0).empties) + ")"): #D.stairs.at(0).back more cans.
#block(above: 0.7em, below: 0pt)[*Your turn.* Trace #raw("more(" + str(D.turn.empties) + ")"): the calls on the way down, then the last two columns from the bottom up.]
#stair((raw("more(" + str(D.turn.empties) + ")"),) + ([],) * (6 * D.turn.rows - 1), rows: D.turn.rows)

#page-end()
#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  fact([Going down.], [At the recursive call, a call stops in the middle of its line and waits. Its sum is not done yet.]),
  fact([Coming up.], [A `return` ends one call only. Its value goes to the call that waited, which can now finish its line.]),
  fact([On paper.], [One row for each call, down to the base case. Then the values that come back, from the bottom up.]))
#block(above: 0.6em, below: 0pt, text(size: 9.2pt, fill: soft-ink)[The pile of calls in \#04-04 grew upwards, and a table is read downwards. The order is the same in both: the newest call is the first to finish.])

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  `trips` is `more` with one change. Its last line is #nb(D.compare.last). For #D.compare.empties empties, both functions make the same #D.compare.calls.len() calls.
  #part("a", m: 2)[Fill in what each call returns, from the bottom up.
  #block(width: 112mm, above: 0.6em, below: 0.5em, table(columns: (36mm, 1fr, 1fr), rows: (auto,) + (6.3mm,) * D.compare.calls.len(), align: (left + horizon, center + horizon, center + horizon), inset: (x: 5pt, y: 3pt),
    ..thead([empties in the call], [`more` returns], [`trips` returns]),
    ..D.compare.calls.map(e => ([#e], [], [])).flatten()))]
  #part("b", m: 1)[So #raw("more(" + str(D.compare.empties) + ")") counts the extra cans. What does #raw("trips(" + str(D.compare.empties) + ")") count? #ln(1)]
]
#Q(2, parts: true)[
  A trace can also be kept as one line of sums. Each bracket holds what the next call returns: #h(1.5mm) #box[#raw("more(" + str(D.sums.empties) + ")") = #D.sums.parts.at(0) + (#D.sums.parts.at(1) + #D.sums.parts.at(2)) = #D.sums.total]
  #part("a", m: 2)[Write the line for `more(1000)`. #ln(1)]
  #part("b", m: 1)[`more(1000)` makes #blank(w: 10mm) calls. #blank(w: 10mm) of them pay for at least one can.]
  #v(-0.6mm)
  #text(size: 8.8pt, fill: soft-ink)[Now check your guesses.]
]
#Q(3, parts: true)[
  In Java, line 5 has one slash: #nb("int cans = empties / 10;") #h(0.5mm) For whole numbers from 0 up, `/` in Java throws the remainder away, as `//` does in Python. A friend translates the Java back into Python word for word and writes #nb("cans = empties / 10"). Now #raw("more(" + str(D.slash.empties) + ")") returns #D.slash.back.
  #part("a", m: 1)[In Python, #nb("365 / 10") is #blank(w: 14mm) and #nb("365 // 10") is #blank(w: 14mm).]
  #part("b", m: 2)[Trace the faulty function. `more(365)` asks `more(`#blank(w: 13mm)`)`, which asks `more(`#blank(w: 13mm)`)`, which returns 0. \ Coming up: 0, then #blank(w: 13mm), then #D.slash.back.]
]
#rough(note: [Room for your tables and your lines of sums. Nobody marks this.])

#page-end()
#land(2)
#Q(4, parts: true)[
  The gecko deletes one word from the last line: `return`. The line is now #nb(D.sabo.last). Every other line stays as it is.
  #part("a", m: 1)[`more(5)` returns #blank(w: 14mm) and `more(41)` returns #blank(w: 18mm).]
  #part("b", m: 1)[`more(365)` stops with this message: #h(1mm) #box(fill: pale, radius: 1.5pt, inset: (x: 4pt, y: 2.2pt), baseline: 2.2pt, text(font: "Fira Mono", size: 7.2pt, D.sabo.python)) \ Which two values was Python trying to add? #h(1.5mm) #blank(w: 14mm) and #blank(w: 18mm)]
  #part("c", m: 1)[Java does not compile the changed line. It says #nb("error: " + D.sabo.java). Python runs the line. What happens to the sum that the line works out? #ln(1)]
]
#Q(5, parts: true)[
  #part("a", m: 2)[How do the calls grow with the empties? Guess the empty boxes first. Then count.
  #block(width: 124mm, above: 0.6em, below: 0.6em, table(columns: (36mm, 1fr, 1fr, 1fr), rows: (auto, 6.3mm, 6.3mm), align: (left + horizon,) + (center + horizon,) * 3, inset: (x: 5pt, y: 3pt),
    ..thead([empties returned], str(D.predict.given.empties), ..D.predict.asked),
    [more cans], hand(str(D.predict.given.more)), [], [],
    [calls made], hand(str(D.predict.given.calls)), [], []))]
  #part("b", m: 1)[`lunch(5000)` in \#04-04 could not finish in Python. Why can `more(5000)`? #ln(1)]
]
#Q(6, parts: true)[
  Make `more` work for any price. A second input, `need`, is the number of empties that pay for one can: 10 for a \$1 can, 5 for a 50-cent can. Line 1 becomes #nb(D.need.head) and every `10` in the code becomes `need`. #h(1.5mm) #box(text(size: 8.6pt, fill: soft-ink)[In Java, line 1 becomes #raw(D.need.java)])
  #part("a", m: 1)[The call in the last line becomes #nb(D.need.call). Fill in the gap.]
  #part("b", m: 1)[#raw("more(" + str(D.need.first.at(0)) + ", " + str(D.need.first.at(1)) + ")") returns #blank(w: 12mm).]
]
#grid(columns: (1fr, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  Q(7, parts: true)[
    Suppose a can costs only its deposit of 10 cents, so `need` is 1.
    #part("a", m: 1)[#nb("more(3, 1)"): can or not, and why? #ln(2)]
    #part("b", m: 1)[For any number of empties, the calls end when `need` is at least #blank(w: 10mm).]
  ],
  Q(8, parts: true)[
    A trace of `more`, with 10 empties a can, had three calls. From the bottom up they returned #D.gostan.at(0), #D.gostan.at(1) and #D.gostan.at(2). Work back to the first call.
    #part("a", m: 1)[Cans from the first trip: #blank(w: 12mm)]
    #part("b", m: 1)[One first call that fits: #box[`more(`#blank(w: 13mm)`)`]]
  ])
#sec([Jio a friend], [set your own question], note: [Work out the answer first. Then swap books and mark each other's answers.])
Turn the dial of question 8. Trace a call of `more` in secret, with a number of empties of your own. Give your friend only the values that came back, from the bottom up. Your friend works back to a first call that fits.
#jio-box(q-lines: 2, a-lines: 1)

#page-end()
#land(3)
#Q(9, parts: true)[
  A tray of agar-agar is #D.tray.a cm by #D.tray.b cm. The cook wants square pieces of one size, as large as possible, with nothing left over. Her rule: *cut off the largest squares that fit, then do the same with the strip that is left. The last squares give the size.* In the code, `a` and `b` are the sides of the piece that is still to be cut.
  #v(0.4mm)
  #grid(columns: (auto, 55mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + top),
    tray(D.tray),
    {
      listing(D.py_side, lang: "python", title: "side", size: size)
      v(-1.4mm)
      text(size: 8.6pt, fill: soft-ink)[In Java, line 1 is \ #nb("static int side(int a, int b) {")]
    },
    {
      v(-1.5mm)
      part("a", m: 1)[Fill in the calls. \ #raw("side(" + str(D.tray.a) + ", " + str(D.tray.b) + ")") \ #sym.arrow.r #raw("side(" + str(D.tray.second.at(0)) + ", " + str(D.tray.second.at(1)) + ")") \ #sym.arrow.r `side(`#blank(w: 6.5mm)`,`#blank(w: 6.5mm)`)` \ #sym.arrow.r `side(`#blank(w: 6.5mm)`,`#blank(w: 6.5mm)`)` \ #sym.arrow.r returns #blank(w: 9mm) cm]
    })
  #part("b", m: 1)[`more` adds its own cans to the answer that comes back. What does `side` do with the answer that comes back? #ln(1)]
  #part("c", m: 1)[How can you be sure that the calls of `side` end? #ln(1)]
]
#Q(10, parts: true)[
  At the cai png stall you point at the dishes that you want with your rice. Today there are 4 dishes and you take 2. `plates(4, 2)` counts the different plates. It looks at the first dish only: *with it, you take one dish fewer from the rest. Without it, you take all your dishes from the rest.* So one call makes two calls, and the calls form a tree.
  #v(0.4mm)
  #grid(columns: (86mm, 1fr), column-gutter: 2mm, align: (left + top, center + top),
    {
      listing(D.py_plates, lang: "python", title: "plates", size: size)
      v(-1.4mm)
      box(text(size: 8.6pt, fill: soft-ink)[Java, line 5: #text(size: 7.4pt, raw("int withIt = plates(dishes - 1, take - 1);"))])
    },
    { v(1mm); call-tree(D.tree) })
  #part("a", m: 1)[Each tag in the tree is a call: its two inputs, then a space. Write in the space the value that the call returns. One is done.]
  #part("b", m: 1)[Which call is made first: #nb("plates(3, 2)") or #nb("plates(1, 0)")? Give your reason. #ln(1)]
  #part("c", m: 1)[A friend needs no tree: 4 × 3 ÷ 2 = 6 plates. `plates` works much harder. For #D.big.take of #D.big.dishes dishes it makes #D.big.calls calls to return #D.big.back. Find in your tree where the wasted work starts. #ln(1)]
]
#sec([Relak one corner], [a song that calls itself], note: [Read it down the chain, then back up.])
#blame
#v(1mm)
In the Malay song *Bangau oh bangau*, a stork is asked why it is so thin. It blames the fish, the fish blame the grass, and so on. Only the snake has a reason of its own: the base case. Then each answer goes back up the chain to the stork. Make a chain of blame of your own for coming late to school, at least four calls deep. Give it a base case, or nobody gets an answer.

#page-end()
#land(4)
#Q(11, parts: true)[
  On the phone, a short form is spelt out so that it is heard correctly: #D.spell.word becomes #D.spell.out. The function `spell(word)` returns the word with a dash between its letters, so #raw("spell(\"" + D.spell.word + "\")") returns #raw("\"" + D.spell.out + "\""). It must call itself, and it has no loop.
  #block(above: 0.6em, below: 0.6em, fill: pale, radius: 2pt, inset: (x: 6pt, y: 4pt), width: 100%, {
    set text(size: 8.8pt)
    set par(leading: 0.45em)
    grid(columns: (auto, 1fr, 1fr, 1fr), column-gutter: 5mm, row-gutter: 1.5mm, align: left + horizon,
      cond([YOU MAY USE], weight: 700, size: 7pt, fill: soft-ink, track: 0.07em), [the first letter], [the rest of the word], [the number of letters],
      text(fill: soft-ink)[in Python], nb("word[0]"), nb("word[1:]"), nb("len(word)"),
      text(fill: soft-ink)[in Java], nb("word.charAt(0)"), nb("word.substring(1)"), nb("word.length()"))
  })
  #part("a", m: 4)[Construct `spell`, in Python or in Java. #code-paper(rows: 8)]
  #part("b", m: 2)[Trace #raw("spell(\"" + D.spell.word + "\")"). Show every call and the value that it returns. #ln(3)]
  #part("c", m: 2)[Explain why a correct `spell` could still fail for a text of 5,000 letters. #ln(3)]
]

#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(1)[`more(5)` returns 0 and is finished. What happens to its place on the pile of calls? Where does the 0 go? Name the call that takes it, and say what that call does next.][#ln(2)]
#K(2)[A builder asks three questions before a function may call itself. Which input is small enough to answer at once? Which smaller problem do I hand on? What do I do with its answer? Answer them for `tallest(blocks)`, the most storeys in a list such as #nb("[12, 16, 25, 9]").][#ln(3)]
#K(6)[`more` counts 10 cents for every empty. The machine pays only for a container that is empty, not crushed and has a barcode that it can read. It pays into a travel card or a phone app. Name a neighbour for whom `more` promises too much. What would you change to be fair to them?][#ln(2)]
#K(10)[A candidate must trace `more(41)` and state what it returns, for 2 marks. The answer: "more(41) calls more(5). more(5) returns 0. So the answer is 0." Give it a mark out of 2 and write the step that is missing.][#ln(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([A recursive function returns the value that its base case returns.], [When one call reaches a `return`, the whole run is over.], [Without the last `return`, the answer still comes back, because the sum is still worked out.], gap: 0.55em, after: 0.25em, line-gap: 6.6mm)

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.4.4")[In `lunch`, the work that waited for the call to come back was a print. In `more`, the work that waits is #blank(w: 34mm).]
    M("B2.4.1")[Look at your table in question 5. With ten times as many empties, the number of calls goes up by about #blank(w: 9mm). So the calls grow as #h(2mm) n #h(4mm) log n #h(4mm) n² #h(2mm) (circle one).]
    v(1.2mm)
    M("B2.1.1")[Every call of `more` has its own `cans`. When `more(41)` sets `cans` to 4, what happens to the 36 that `more(365)` keeps? Why?][#ln(1)]
    M("B4.1.3")[The length of a linked list, with no loop: an empty list has length #blank(w: 9mm). Any other list has length 1 + the length of #blank(w: 30mm).]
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
    notice([Lift notice], turn: -0.8deg, fill: c.tint)[
      *LOST: one base case.* Last seen in a function on Level 4. The calls have been going down ever since. If found, please return 0.
    ]
  })

#sec([Lobang], [exam tips])
- In a trace, show the values that come *back* as well as the calls. There are marks for both.
- To *construct* a recursive function, write the base case first. Then trust the smaller call, and decide what to do with its answer.
- Before you stop, check two things: every path ends in a `return`, and every call is for a smaller problem.

#v(1fr)
#next-door-line[Bring your traces. The problem set mixes all five flats.]
]

#let key = keyplan(
  doors-note: [With these four, every door has been opened twice on this level.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, Like this, questions 1 to 5.
      + Homework: questions 6 to 10, marked on the site.
      + Next lesson: Landing 4 in 12 minutes, then two doors.
    ]
    kp([Play it out], [before question 1])[Three pupils are `more(365)`, `more(41)` and `more(5)`. Each works out its cans, passes the new number of empties to the next on a slip, and waits with a hand up. The last one writes 0 and passes the slip back. Each adds its own cans, says the sum and passes it on. Ask when the first pupil could say 40.]
    kp([Two speeds], [same flat])[*More time:* the table for `more(128)` on the board, the returns in another colour. \ *Flying:* each trade turns 10 empties into 1, so a can costs 9. Test #nb("(empties - 1) // 9") against `more`. They differ for one input in Python, and for none in Java. Why?]
  },
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts on the pages.* #F.map.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }))
