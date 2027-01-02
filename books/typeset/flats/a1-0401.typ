// Blk 1 #04-01: interpreters, compilers, JIT and bytecode. Its plan is blueprint/maps/a1-0401.json.
// The strips of the four ways are played by code/rule_book.py, and code/make_a1_0401_data.py writes what the pages print.
// Cells that the learner fills in are left empty here. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.4.1", compact: true)
#let D = json("../gen/a1-0401.json")
#let c = F.colour
#let W = D.worked

#let ha(x) = hand(size: 9.8pt, str(x))
#let thousands(n) = { let s = str(n); if s.len() > 3 { s.slice(0, s.len() - 3) + "," + s.slice(s.len() - 3) } else { s } }
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let caption(body) = block(below: 0.4em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))
// the letter of a way, or of a pack
#let badge(l) = box(width: 4.4mm, height: 4.4mm, radius: 0.8mm, fill: c.deep, align(center + horizon, cond(l, weight: 700, size: 8.6pt, fill: white, track: 0em)))
// in a list, where it stands beside the first line of a text
#let way(l) = move(dy: -0.75mm, badge(l))

// ---------- the one drawing of this flat: the day of one way, cell by cell ----------
// Light: a line is said. Striped: it is written. Yellow, with a key: a look at the key. Dark, with its number: it is done.
#let stripes = tiling(size: (1.5mm, 1.5mm), { place(rect(width: 1.5mm, height: 1.5mm, fill: white)); place(line(start: (0mm, 1.5mm), end: (1.5mm, 0mm), stroke: 0.7pt + c.main)) })
#let cell-w = 3.3mm
#let cell-h = 5.4mm
#let key-sign = box(width: 2.6mm, height: 1.4mm, { at(0mm, 0mm, circle(radius: 0.6mm, stroke: 0.7pt + ink)); seg((1.25mm, 0.6mm), (2.5mm, 0.6mm), thick: 0.7pt); seg((2.1mm, 0.6mm), (2.1mm, 1.25mm), thick: 0.7pt) })
#let inside(kind, line) = if kind == "do" { cond(str(line), weight: 700, size: 8pt, fill: white, track: 0em) } else if kind == "look" { key-sign } else if kind == "say" { text(size: 6.9pt)[say] } else { box(fill: white, inset: (x: 1.6pt, y: 0.6pt), text(size: 6.9pt)[write]) }
#let paint(kind) = (do: c.deep, look: lit, say: c.tint, write: stripes).at(kind)
#let step-box(kind, line, n) = rect(width: n * cell-w, height: cell-h, fill: paint(kind), stroke: 0.6pt + ink, inset: 0pt, align(center + horizon, inside(kind, line)))
#let strip(steps) = box(width: steps.fold(0, (t, s) => t + s.at(2)) * cell-w, height: cell-h, {
  let t = 0
  for (kind, line, n) in steps { at(t * cell-w, 0mm, step-box(kind, line, n)); t += n }
})
#let names = (A: [interpreter], B: [translator], C: [cards], D: [drawings])
#let four-ways = {
  let (label, before, most) = (24mm, 25mm, 36)
  let x0 = label + before
  box(width: 100%, height: 4 * 7.3mm + 4.6mm, {
    at(label - 1mm, -0.4mm, box(width: before, align(center, cond([THE DAY BEFORE], weight: 700, size: 6.8pt, fill: c.deep, track: 0.05em))))
    for t in range(0, most + 1, step: 5) { at(x0 + t * cell-w - 5mm, -0.3mm, box(width: 10mm, align(center, text(size: 6.9pt, fill: soft-ink, str(t))))) }
    for (i, (l, w)) in W.pairs().enumerate() {
      let y = 3.6mm + i * 7.3mm
      at(0mm, y, box(height: cell-h, align(horizon, grid(columns: 2, column-gutter: 1.6mm, align: left + horizon, badge(l), text(size: 9pt, names.at(l))))))
      if w.before > 0 { at(label + 1.2mm, y, rect(width: before - 4.4mm, height: cell-h, fill: stripes, stroke: 0.6pt + ink, inset: 0pt, align(center + horizon, box(fill: white, inset: (x: 2pt, y: 0.8pt), text(size: 6.9pt)[5 lines: #w.before cells])))) }
      at(x0, y, strip(w.day))
      at(x0 + w.cells * cell-w + 1.2mm, y, box(height: cell-h, align(horizon, text(size: 9pt, weight: 700, str(w.cells)))))
    }
    seg((x0, 2.6mm), (x0, 4 * 7.3mm + 3.4mm), thick: 1.5pt)
  })
}
#let legend = {
  set text(size: 8.4pt)
  grid(columns: (auto,) * 4 + (1fr,), column-gutter: 5.5mm, align: left + horizon,
    ..((("say", 2), [say a line]), (("write", 5), [write a line]), (("look", 1), [look at the key]), (("do", 1), [do line 1])).map((((kind, n), words)) => grid(columns: 2, column-gutter: 1.5mm, align: left + horizon, step-box(kind, 1, n), words)), [])
}

// ---------- the open book: the German page, and the English in pencil ----------
#let potato = box(width: 5.4mm, height: 3.8mm, { at(0mm, 0mm, ellipse(width: 5.4mm, height: 3.8mm, fill: rgb("#d9b777"), stroke: 0.8pt + ink)); for (x, y) in ((1.5mm, 1.2mm), (3.3mm, 0.9mm), (2.6mm, 2.4mm), (4.1mm, 2.2mm)) { at(x, y, circle(radius: 0.22mm, fill: ink)) } })
#let rule-book = box(width: 119mm, height: 32.6mm, {
  at(0mm, 1.3mm, rect(width: 119mm, height: 31.2mm, radius: 1.4mm, fill: c.deep, stroke: 0.9pt + ink))
  at(1.5mm, 0mm, rect(width: 61mm, height: 30.6mm, fill: pale, stroke: 0.7pt + ink))
  at(62.5mm, 0mm, rect(width: 55mm, height: 30.6mm, fill: white, stroke: 0.7pt + ink))
  at(4mm, 1.9mm, cond([KARTOFFELLAUF], weight: 700, size: 10.4pt, track: 0.08em))
  at(65mm, 1.6mm, hand(size: 9.6pt, [the potato run]))
  for (i, l) in D.page.enumerate() {
    at(4mm, 7.3mm + i * 4.6mm, text(size: 8.8pt)[#text(weight: 700, str(i + 1)) #h(2pt) #l.de])
    at(65mm, 7.3mm + i * 4.6mm, hand(size: 8.5pt, [#(i + 1) #h(1pt) #l.en]))
  }
  // a potato on a spoon at the corner of the book
  seg((98.6mm, 3.9mm), (108mm, 3.9mm), thick: 1.8pt)
  at(107.4mm, 2.1mm, ellipse(width: 7.4mm, height: 3.8mm, fill: white, stroke: 0.9pt + ink))
  at(108.4mm, 0.4mm, potato)
})

// ---------- the five drawings of way D ----------
#let little(x, ground, sit: false) = {
  at(x - 0.8mm, ground - if sit { 4.1mm } else { 6.2mm }, circle(radius: 0.8mm, fill: white, stroke: 0.7pt + ink))
  if sit { seg((x, ground - 2.5mm), (x, ground - 0.5mm), thick: 0.9pt); seg((x, ground - 0.5mm), (x + 1.8mm, ground - 0.5mm), thick: 0.9pt) } else {
    seg((x, ground - 4.6mm), (x, ground - 2.1mm), thick: 0.9pt); for s in (-0.7mm, 0.7mm) { seg((x, ground - 2.1mm), (x + s, ground), thick: 0.9pt) } }
}
#let arrow-head(x, y, turn) = place(top + left, dx: x, dy: y, rotate(turn, origin: top + left, reflow: false, polygon(fill: ink, (0mm, 0mm), (-1.5mm, -0.8mm), (-1.5mm, 0.8mm))))
#let frames = (
  { for i in range(3) { little(2.4mm + i * 2.6mm, 7.8mm) }; seg((9.7mm, 1.6mm), (9.7mm, 8mm), thick: 1.4pt) },
  { seg((1mm, 6.6mm), (5.4mm, 5.3mm), thick: 1.4pt); at(4.9mm, 3.6mm, ellipse(width: 5mm, height: 2.4mm, fill: white, stroke: 0.8pt + ink)); at(5.3mm, 1.5mm, scale(70%, origin: top + left, potato)) },
  { at(3.8mm, 0.7mm, scale(66%, origin: top + left, potato)); seg((5.7mm, 3.6mm), (5.7mm, 4.6mm), thick: 0.9pt); arrow-head(5.7mm, 5.6mm, 90deg); at(2.4mm, 5.2mm, polygon(fill: none, stroke: 0.9pt + ink, (0mm, 0mm), (6.6mm, 0mm), (5.6mm, 3.1mm), (1mm, 3.1mm))) },
  { at(4.4mm, 0.8mm, scale(66%, origin: top + left, potato)); at(8.6mm, 0.3mm, cond([?], weight: 700, size: 8.6pt)); place(top + left, curve(stroke: 0.9pt + ink, curve.move((9mm, 4.6mm)), curve.cubic((9mm, 8.4mm), (3mm, 8.4mm), (2.6mm, 5.4mm)))); arrow-head(2.5mm, 4.6mm, -95deg) },
  { little(4mm, 7.8mm, sit: true); seg((1.4mm, 7.8mm), (8.6mm, 7.8mm), thick: 0.7pt); at(6.4mm, 0.8mm, cond([!!], weight: 700, size: 10pt)) },
)
#let drawing(i) = box(width: 11.2mm, height: 9.2mm, fill: white, stroke: 0.7pt + ink, radius: 0.6mm, frames.at(i))
#let five-drawings = grid(columns: 5, column-gutter: 1.4mm, ..range(5).map(drawing))

// ---------- the folder that Python makes ----------
#let tree(..rows) = block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 7pt, y: 6pt), { set par(leading: 0.62em); set text(font: "Fira Mono", size: 8.2pt); rows.pos().join(linebreak()) })

// ---------- the pedal, and the whistle ----------
#let pedal = box(width: 31mm, height: 34mm, {
  seg((0mm, 9.6mm), (4mm, 9.6mm), thick: 2pt); seg((27mm, 9.6mm), (31mm, 9.6mm), thick: 2pt)
  at(3.6mm, 0.4mm, rect(width: 23.8mm, height: 33mm, radius: 2.4mm, fill: c.main, stroke: 1pt + ink))
  for (i, turn) in (-50deg, 20deg, 80deg).enumerate() {
    let x = 8.6mm + i * 6.9mm
    at(x - 2.4mm, 3.6mm, circle(radius: 2.4mm, fill: white, stroke: 0.9pt + ink))
    place(top + left, dx: x, dy: 6mm, rotate(turn, origin: top + left, reflow: false, line(start: (0mm, 0mm), end: (0mm, -2.1mm), stroke: 1.3pt + ink)))
    at(x - 4mm, 9mm, box(width: 8mm, align(center, cond(([LOUD], [CAVE], [CHOIR]).at(i), weight: 700, size: 5.8pt, fill: white, track: 0.03em))))
  }
  at(14.6mm, 13.6mm, circle(radius: 0.95mm, fill: lit, stroke: 0.7pt + ink))
  at(6.4mm, 17.6mm, rect(width: 18.2mm, height: 12.8mm, radius: 1.4mm, fill: wall, stroke: 0.9pt + ink))
  for i in range(4) { seg((8.6mm, 20mm + i * 2.6mm), (22.4mm, 20mm + i * 2.6mm), thick: 1.2pt, paint: concrete) }
})
#let whistle = box(width: 19mm, height: 13mm, {
  at(7.4mm, 2.2mm, rect(width: 10.6mm, height: 4mm, fill: c.main, stroke: 0.9pt + ink))
  at(1.6mm, 2.2mm, circle(radius: 4.8mm, fill: c.main, stroke: 0.9pt + ink))
  at(7mm, 2.55mm, rect(width: 4mm, height: 3.3mm, fill: c.main))
  at(4.2mm, 4.8mm, circle(radius: 2.2mm, fill: white, stroke: 0.8pt + ink))
  at(10.6mm, 2mm, rect(width: 2.6mm, height: 1.3mm, fill: ink))
  for (a, b) in (((11mm, 0.9mm), (10mm, -0.6mm)), ((13mm, 0.8mm), (13.4mm, -0.9mm))) { seg(a, b, thick: 0.9pt) }
})

#assert(D.cost == (seconds: 5, say: 2, write: 5, look: 1, do: 1) and D.potatoes == 3 and D.page.len() == 5, message: "the page has five lines, and the costs are those of the notice")
#assert((W.A.cells, W.B.cells, W.C.cells, W.D.cells) == (33, 11, 36, 22) and W.B.before == 25 and W.A.day.filter(s => s.at(0) == "do").len() == 11, message: "the worked example: 11 lines, and A three cells sooner than C")
#assert(D.q1.potatoes == 10 and D.q1.shown == (done: 11, said: 11, written: 0, cells: 33) and D.yours.potatoes == 2, message: "question 1 and your turn")
#assert(D.q2.pages == 12 and D.q2.book == 300 and D.q2.games == (1, 10, 20) and D.q2.shown == (33, 311), message: "question 2: a book of 12 pages")
#assert(D.q4 == (tries: 20, book: 300, one: 36, teams: 50), message: "question 4: 20 tries and 50 teams")
#assert((D.q5.once, D.q5.often, D.q5.again) == (40, 3, 200) and D.q5.three == (22, 25, 25) and D.q5.six == (40, 25, 25), message: "question 5: the long page")
#assert("Kartoffellaufschiedsrichterpfeife".len() == 33, message: "relak one corner: the longest word")
#assert(D.door5 == (minutes: 6, programmers: 10, builds: 8, hour: 60, servers: 20, server: 15, times: 10), message: "door 5")

#let pages = flat-pages[
#opener(
  before: (("A1.1.5", [how a CPU works]), ("A1.3.1", [operating systems])),
  story: [The site sets a Python game against a C++ game, in lesson A1.4.1.],
  side: {
    v(3.5mm)
    notice([What it costs], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      #v(0.5mm)
      One cell is #D.cost.seconds seconds. \
      say a line #h(1fr) *#D.cost.say* \
      write or draw a line #h(1fr) *#D.cost.write* \
      look at the key #h(1fr) *#D.cost.look* \
      do what a line says #h(1fr) *#D.cost.do*
      #v(0.6mm)
      #text(size: 8pt, fill: soft-ink)[One player at a time.]
    ]
    v(3.2mm)
    notice([Relak one corner], turn: 0.7deg)[
      #v(0.7mm)
      #grid(columns: (1fr, auto), align: (left + top, right + top), {
        set par(leading: 0.42em)
        text(weight: 700)[Kartoffellauf- \ schiedsrichter- \ pfeife]
      }, whistle)
      #v(-0.6mm)
      The longest word in the book has 33 letters. It is the whistle of the referee of the potato run.
    ]
  },
  agak: [In the 1970s Singapore watched *Telematch*, a television show from West Germany. The committee has an old rule book from there, and nobody on the court reads German. Each team has three potatoes to fetch.
    #block(above: 0.7em, below: 0.55em, rule-book)
    The pencil is only for you. Four ways to play from the page:
    #block(above: 0.6em, below: 0.5em, { set par(leading: 0.5em); grid(columns: (auto, 1fr), column-gutter: 2mm, row-gutter: 1.5mm, align: left + top,
      way("A"), [An interpreter says each line in English when it is needed.],
      way("B"), [A translator writes every line in English the day before.],
      way("C"), [An interpreter speaks. When a line comes a second time, it is written on a card, and from then on the players read the card.],
      way("D"), [Every line is drawn the day before. The players look each drawing up in a one-page key, every time that it comes.]) })
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.7em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.3mm, align: (left + bottom, right + bottom),
        [(a) How many times does the interpreter of way A speak?], blank(w: 13mm),
        [(b) How many lines does the translator of way B write?], blank(w: 13mm),
        [(c) On the day, which is done sooner: A or C?], blank(w: 13mm))
      v(0.8mm)
    })])

#sec([Like this], [three potatoes, four ways], note: [From the thick line on, a cell is 5 seconds of the day.])
#four-ways
#v(-0.8mm)
#legend
#block(width: 100%, above: 0.7em, below: 0.6em)[All four do the same 11 lines. In B and D the long work was done the day before. C is later than A: a card costs 5 cells, and with three potatoes it is needed only once more.]
#tint-note([Your turn])[Two potatoes. Way A says #blank(w: 9mm) lines. Way C writes #blank(w: 9mm) cards, and each of them is needed #blank(w: 9mm) times more. Sooner done on the day, A or C: #blank(w: 9mm)]

#page-end()
#sec([Die die must know], [three facts, and the words for them])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [An interpreter carries a line out.], [It reads the line and does what it says, every time the line comes up. You get no translation to keep.]),
    (2, [A compiler translates the whole program before it runs.], [The machine code fits one kind of processor and one operating system.]),
    (3, [Bytecode is for a virtual machine.], [This program interprets it. Its JIT compiler turns the parts that run often into machine code. Java works like this.]),
  ).map(((n, a, b)) => block(width: 100%, height: 26mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#v(0.6mm)
#grid(columns: (1fr, 1fr), column-gutter: 6mm, align: top,
  ruled((33mm, 1fr), ([on the court], [in a computer]), (
    [the German page], [*source code*],
    [A, the voice], [an *interpreter*],
    [B, the translator], [a *compiler*],
    [the English page], [*machine code*, an *executable* file]), row-h: 4.6mm, size: 8.8pt, others: left),
  ruled((37mm, 1fr), ([on the court], [in a computer]), (
    [C, the cards], [*just-in-time (JIT) compilation*],
    [D, the drawings], [*bytecode*],
    [D, a player with the key], [a *virtual machine*],
    [the day before], [before the program runs]), row-h: 4.6mm, size: 8.8pt, others: left))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Now each team has ten potatoes. The strip of way A would be wider than this page, so count.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((1fr,) + (29mm,) * 4, ([], [lines done], [lines said], [lines written, in all], [cells on the day]), (
    [way A, three potatoes], ha(D.q1.shown.done), ha(D.q1.shown.said), ha(D.q1.shown.written), ha(D.q1.shown.cells),
    ..("A", "B", "C").map(l => ([way #l, ten potatoes], [], [], [], [])).flatten()), row-h: 5.9mm))
  #part("a", m: 4)[Fill in the table: one mark for the lines done, and one for the rest of each row.]
  #part("b", m: 1)[With three potatoes, a card was needed once more. Now it is needed #blank(w: 10mm) times more.]
]
#Q(2, parts: true)[
  In way B the whole book is put into English. Its #D.q2.pages pages take #D.q2.book cells. Then the only game that anybody plays is the potato run, with three potatoes.
  #beside(ruled((33mm,) + (20mm,) * 3, ([all cells], ..D.q2.games.map(n => if n == 1 [1 game] else [#n games])), (
    [way A], ha(D.q2.shown.at(0)), [], [], [way B, whole book], ha(D.q2.shown.at(1)), [], []), row-h: 5.9mm), gap: 5mm, {
    part("a", m: 2)[Fill in the table.]
    part("b", m: 1)[Way B needs fewer cells in all from game #blank(w: 10mm) on.]
  })
  #part("c", m: 1)[For a program that is needed only once: way #blank(w: 9mm). For one that runs all day: way #blank(w: 9mm).]
]
#Q(3, parts: true)[
  Three potatoes again. Three things are wrong. *1* A gecko has left a present on line 5 of the book, and nobody can read the line. *2* The court has no spoons. *3* Line 2 says “with your hand”, and its author meant “with the spoon”.
  #beside(ruled((17mm,) + (12mm,) * 3, ([fault], [1], [2], [3]), ([way A], [], [], [], [way B], [], [], []), row-h: 6mm), gap: 6mm, {
    part("a", m: 3)[When does each fault show? Write *D*: the day before, *L*: on the day, when the game comes to that line, or *N*: not at all.]
    part("b", m: 1)[In way A, the game comes to line 5 after #blank(w: 10mm) cells.]
  })
  #part("c", m: 2)[The translator has no question about the page. What does the committee know now, and what does it not know? #lines(2, gap: 7.2mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  In the week before, the committee tries out the potato run #D.q4.tries times, with three potatoes, and changes one line after every try. In way B, the whole book (#D.q4.book cells) is put into English again before every try. On Saturday the English book is ready, nothing changes, and #D.q4.teams teams play.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((1fr, 52mm, 52mm), ([all cells], [the week: #D.q4.tries tries], [Saturday: #D.q4.teams teams]), ([way A], [], [], [way B, with the whole book], [], []), row-h: 5.9mm))
  #part("a", m: 2)[Fill in the table: one mark for each column.]
  #part("b", m: 1)[In the week, the translator has a better idea. Now a try takes only #D.q4.one cells in all. What is still written before a try? \ #blank(w: 110mm)]
  #part("c", m: 2)[For a year, a group of programmers changes its program many times a day. Then a shop sells it. Which way suits the year, and which one the shop? Give a reason for each. #lines(2, gap: 7.4mm)]
]
#Q(5, parts: true)[
  Way C waits until a line comes for the second time. Why not write it down the first time? Count only the cells for saying and writing.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((1fr,) + (28mm,) * 3, ([a line goes on a card], [three potatoes], [six potatoes], [a long page]), (
    [never: that is way A], [#D.q5.three.at(0)], [#D.q5.six.at(0)], [],
    [the first time that it comes], [#D.q5.three.at(1)], [#D.q5.six.at(1)], [],
    [the second time that it comes: that is way C], [#D.q5.three.at(2)], [#D.q5.six.at(2)], []), row-h: 5.9mm))
  #part("a", m: 2)[The long page has #D.q5.once lines that come once, and #D.q5.often that come #D.q5.again times each. Fill in its column.]
  #part("b", m: 1)[The best rule for three potatoes: #blank(w: 32mm) For the long page: #blank(w: 32mm)]
  #part("c", m: 2)[A JIT compiler counts how often each part of a program runs, and compiles only what runs often. What would be lost if it compiled every part the first time? And if it compiled nothing? #lines(2, gap: 7.4mm)]
]
#Q(6, parts: true)[
  After the telematch, four courts write to the committee. Each of them used a different way.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((1fr, 20mm), ([the message], [the way]), (
    [“Every line was on paper before breakfast. After that, the players only read and ran.”], [],
    [“Nobody spoke and nobody wrote. We looked things up all morning.”], [],
    [“No voice left. For every team I said the same three lines ten times.”], [],
    [“Two slow rounds. Then the players read, and I had almost nothing more to do.”], []), row-h: 5.9mm))
  #part("a", m: 2)[Write the letter of the way beside each message.]
  #part("b", m: 2)[You drag a map on a web page. First it moves in small jumps, and a moment later smoothly, though nothing new has been loaded. Which of the four ways is this, and what has happened? #lines(2, gap: 7.4mm)]
]

#page-end()
#Q(7, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top),
    [Osaka wants a potato run too. Its helpers read Japanese, but no German and no English. Four packs are ready for the post. On the right are the drawings of way D.], five-drawings)
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((9mm, 1fr, 24mm, 20mm), ([], align(left)[what is in the pack], [Osaka can play], [like 1 to 4]), (
    badge("P"), [the English page of way B], tick-box, [],
    badge("Q"), [the German page, and an interpreter from German into Japanese], tick-box, [],
    badge("R"), [the drawings of way D, and the key in English], tick-box, [],
    badge("S"), [the drawings of way D, and a key in Japanese], tick-box, []).enumerate().map(((i, x)) => if calc.rem(i, 4) == 1 { align(left, x) } else { x }), row-h: 5.9mm))
  #part("a", m: 2)[Tick the packs with which Osaka can play.]
  #part("b", m: 2)[A laptop gets four programs. Which one is each pack like? Write 1 to 4 in the last column.
    #block(above: 0.5em, below: 0pt, grid(columns: (auto, 1fr), column-gutter: 2.5mm, row-gutter: 1.9mm,
      [*1*], [source code, and an interpreter for laptops], [*2*], [machine code for the processor of a phone],
      [*3*], [bytecode, and a virtual machine for laptops], [*4*], [bytecode, and a virtual machine for phones]))]
  #part("c", m: 2)[Bangkok wants to play as well. What must somebody write in Thai? \ Way B: #blank(w: 56mm) Way D: #blank(w: 56mm)]
]
#land(3)
#Q(8, parts: true)[
  An interpreter on the court and an interpreter in a computer are alike, but not in everything. Where is each sentence true? Tick one box or both.
  #let boxes = [#h(1fr) #tick-box #h(1pt) on the court #h(4mm) #tick-box #h(1pt) in a computer]
  #part("a", m: 1)[One says what a line means, and somebody else does it. #boxes]
  #part("b", m: 1)[A line that comes ten times is worked out ten times. #boxes]
  #part("c", m: 1)[If a word is hard to read, the interpreter may guess. #boxes]
  #part("d", m: 2)[Put this into the words of the computer: “The translator put the page into English the day before. On the day, nobody needed the German page or the translator.” #lines(2, gap: 7.4mm)]
]
#Q(9, parts: true)[
  #grid(columns: (1fr, 52mm), column-gutter: 5mm, align: (left + top, left + top), {
    [A pupil’s program has two files, and `main.py` starts with the line `import tools`. After the first run there is a new folder. The pupil has not made it.]
    part("a", m: none)[What is in the file with the long name? Tick one.]
  }, tree([main.py], [tools.py], [\_\_pycache\_\_/], [#h(4mm)tools.cpython-313.pyc]))
  #with-marks(1, block(above: 0.3em, below: 0.4em, inset: (left: 6mm), grid(columns: (1fr, 1fr), row-gutter: 1.6mm, [#tick-box #h(2pt) a spare copy of `tools.py`], [#tick-box #h(2pt) machine code for this laptop’s processor], [#tick-box #h(2pt) bytecode for Python’s virtual machine], [#tick-box #h(2pt) what the program has printed])))
  #part("b", m: 1)[A loop in `tools.py` took 3 seconds in the first run. In the second run the new file is there, and the loop takes about #blank(w: 11mm) seconds.]
  #part("c", m: 2)[The pupil deletes the new folder and starts the program once more. What happens, and why? #lines(2, gap: 7.4mm)]
  #part("d", m: 1)[“Python is interpreted, so it is never compiled.” Mend the sentence. #ln(1)]
]

#page-end()
#Q(10, parts: true)[
  A program that calms you before an exam, in two versions. Each has one mistake, in line 3.
  #block(width: 100%, above: 0.6em, below: 0.4em, grid(columns: (53mm, 53mm, 1fr), column-gutter: 4mm, align: left + top,
    ..D.q10.enumerate().map(((i, v)) => listing(v, title: [version #(i + 1)], mark: (3,))),
    { part("a", m: 1)[Until it stops, version 1 prints #blank(w: 9mm) lines, and version 2 prints #blank(w: 9mm).] }))
  #part("b", m: 2)[When does Python find each of the two mistakes, and why? #lines(2, gap: 7.2mm)]
  #part("c", m: 2)[In Java, two versions with the same two mistakes print #blank(w: 10mm) and #blank(w: 10mm) lines. Why? #ln(1)]
]
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 26mm), column-gutter: 5mm, align: (left + top, right + top), {
    [A company makes an effects pedal for electric guitars. The sound comes in as numbers, and the pedal has to change each piece of it and send it on within 3~ms. All the pedals have the same processor and little memory. They get a new program about once a year.]
    parbreak()
    [The company also makes a phone app that sends new sounds to the pedal. The app runs on many makes of phones, and a new version comes out every two weeks.]
  }, scale(83%, reflow: true, pedal))
  #part("a", m: 3)[The app is sent out as bytecode. Explain why this suits the app. #lines(3, gap: 6.9mm)]
  #part("b", m: 6)[A programmer suggests an interpreted program for the pedal. Evaluate this suggestion. #lines(6, gap: 7mm)]
]

#sec([Jio a friend], [set your own question])
Write the rules of a game of your own, with one loop. A friend works out which is done sooner on the day, A~or~C, and by how many cells. Find your own answer first.
#jio-box(q-lines: 2, a-lines: 1)

#page-end()

#sec([Knock next door], [other points of view], note: [Who translates, and when? Knock on at least two doors.])
#K(3)[A phone game saves itself when the battery is at 3 per cent, and in that line a name is misspelled. \ In Python, who finds out, and when? #blank(w: 84mm) \ A test that finds it on the first day: #blank(w: 50mm) And in Java? #blank(w: 24mm)]
#K(5)[#D.door5.programmers programmers compile the program #D.door5.builds times a day, #D.door5.minutes minutes each time. They wait #blank(w: 8mm) hours a day in all, at \$#D.door5.hour an hour. Interpreted, the program needs no waiting, but #D.door5.servers more servers at \$#D.door5.server a day. Cheaper: #blank(w: 22mm) Next year it would be #(D.door5.servers * D.door5.times) more servers. Cheaper then: #blank(w: 22mm)]
#K(7)[In the early 1980s, most home computers started straight into a BASIC interpreter, and magazines printed programs to type in. Give two reasons to print BASIC and not machine code. \ *1* #blank(w: 66mm) #h(2mm) *2* #blank(w: 66mm)]
#K(9)[The translator has a child in team B2, and nobody else here reads German. How can the committee check the English page? #blank(w: 100mm) \ In 1984 Ken Thompson showed that a compiler can add a secret door to a program. Why is it no help to read the source code? #blank(w: 72mm)]

#v(1.6mm)
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([A compiled program runs on any computer.], [An interpreter makes a file that runs without it.], [JIT means: everything is compiled first.], gap: 0.6em, after: 0.2em, line-gap: 7mm)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Say what is translated, into what, and when.],
      [“Interpreted” and “compiled” tell how a program is run. They are not two kinds of language.],
      [To evaluate, start from the product: how fast must it react, how often does it change, where must it run?])
  })
#v(1.6mm)
#grid(columns: (1fr, 75mm), column-gutter: 6mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.1.4")[In question 3 there, two lines have changed places. Why can no compiler find that bug? #blank(w: 58mm)]
    v(0.4mm)
    M("A1.1.5")[A virtual machine reads an instruction, finds out what it means, and does it. The names in a CPU: #blank(w: 16mm), #blank(w: 16mm) and #blank(w: 16mm).]
    v(0.4mm)
    M("B2.4.2")[#"1,000,000" sorted items, at worst, in ns: \ compiled linear search, #D.letter.compiled ns a read: #blank(w: 17mm) \ interpreted binary search, #D.letter.interpreted ns a read: #blank(w: 11mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#v(1fr)
#next-door-line[Bring your four ways. The problem set mixes the whole block.]
]

#let key = keyplan(
  doors-note: [Each of the four asks who translates, and when.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the page, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and two doors, marked on the site.
      + Next lesson, 15 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[Write a page of four lines in a language that one student can read. That student is way A, and then way C. A team plays, and the class claps for every line that is said.]
    kp([Two speeds], [same flat])[*More time:* draw the first 20 cells of way A in question 1, and go on counting from there. \ *Flying:* Java does D and then C. Count the cells of the day for ten potatoes.]
    kp([A word on words], [for the teacher])[In 2026 the usual Python has a JIT compiler too, which is off unless somebody turns it on. The flat leaves it out.]
  },
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts on the pages.* #F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ])] }))
