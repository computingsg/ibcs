// The problem set of Level 3 in Blk 6 (B4.1): two pages for the learner and a key plan for the teacher.
// Its plan is blueprint/parties/b4-01.json. Every flat of this level is HL only, so the set is one paper for HL.
// The rail, the table, the tree and the listings come from code/make_b4_01_party_data.py, which runs the shop in Python
// and in Java (code/dry_cleaner.py and code/DryCleaner.java).
// A floor file imports this file and places `pages` and `key`.
#import "../flat.typ": *
#import "../slots.typ": slots
#import "../trees.typ": tree
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("B4.1")
#let D = json("../gen/b4-01-party.json")
#let c = P.colour
#let size = 6.8pt
#let k(s) = box(raw(s))
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen")
#let boxes = P.questions.fold(0, (n, x) => n + x.boxes.hl)
// what the sentences of the pages say in words or work out from
#assert(D.hooks == 12 and D.counter == 10 and D.slots == 10 and D.noon == (slip: 53, hour: 416, what: "gown") and D.gone == 59 and D.week == 60, message: "a number that a sentence spells out has changed")
#let dotted(w: 1fr) = box(width: w, height: 5mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let gap(w) = dotted(w: w)
#let cell(body) = table.cell(align: center + horizon, body)
// both pages are full, so the parts stand a little closer together than in a flat
#let near(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, part(l, body, m: m))
#let mid-head(..cells) = cells.pos().map(x => table.cell(fill: pale, align: center + horizon, cond(x, weight: 700, size: 7.6pt, track: 0.03em)))

// the body of a method: a listing as in the flats, without its column for tags, so that two of them leave room for a part
#let body-of(lines-of-code, lang, title, w) = block(width: w, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond(upper(title), weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  block(width: 100%, inset: (x: 5pt, top: 4.5pt, bottom: 5pt), above: 0pt, {
    set par(leading: 0.5em)
    grid(columns: (5.6mm, 1fr), rows: (3.6mm,) * lines-of-code.len(), align: (right + horizon, left + horizon),
      ..lines-of-code.enumerate().map(((i, l)) => (pad(right: 5pt, text(font: "Fira Mono", size: 6.4pt, fill: concrete, str(i + 1))), text(size: size / 0.848, raw(l, lang: lang)))).flatten())
  })
})
#let both(name, side) = grid(columns: (52mm, 53.4mm, 1fr), column-gutter: (2mm, 4mm), align: left + top,
  body-of(D.py.at(name), "python", "Python: the body", 52mm), body-of(D.jv.at(name), "java", "Java: the body", 53.4mm), side)

// ---------- the clothes: each hangs from the point (0, 0), sizes in mm ----------
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let pen = 0.8pt + ink
#let shape(fill, ..points) = at(0, 0, polygon(fill: fill, stroke: pen, ..points.pos().map(p => (p.at(0) * 1mm, p.at(1) * 1mm))))
#let stroke-line(weight, ..points) = at(0, 0, curve(stroke: (paint: ink, thickness: weight, cap: "round", join: "round"), curve.move((points.pos().first().at(0) * 1mm, points.pos().first().at(1) * 1mm)), ..points.pos().slice(1).map(p => curve.line((p.at(0) * 1mm, p.at(1) * 1mm)))))
#let hanger = {
  at(0, 0, curve(stroke: (paint: ink, thickness: 0.8pt, cap: "round"), curve.move((0mm, 1.9mm)), curve.line((0mm, 1.2mm)), curve.cubic((1.5mm, 0.6mm), (1mm, -0.9mm), (0mm, -0.8mm))))
  stroke-line(0.8pt, (-4.6, 4), (0, 1.9), (4.6, 4), (-4.6, 4))
}
#let clothes = (
  trousers: {
    hanger
    shape(c.main, (-3.4, 4), (3.4, 4), (4, 16.4), (0.7, 16.4), (0, 8), (-0.7, 16.4), (-4, 16.4))
    stroke-line(0.6pt, (-3.45, 5.3), (3.45, 5.3))
  },
  dress: {
    hanger
    shape(c.tint, (-3, 3.1), (-1.5, 3.3), (0, 5.2), (1.5, 3.3), (3, 3.1), (2.4, 8.2), (5.6, 16.4), (-5.6, 16.4), (-2.4, 8.2))
    stroke-line(1.6pt, (-2.4, 8.2), (2.4, 8.2))
    for (x, y) in ((-1.6, 10.6), (1.4, 10.4), (-3.2, 13.2), (0, 12.9), (3, 13.3), (-1.5, 15.1), (1.7, 15.2)) { at(x - 0.4, y - 0.4, circle(radius: 0.4mm, fill: c.deep)) }
  },
  jacket: {
    hanger
    shape(c.deep, (-4.9, 3.9), (-1.6, 2.6), (1.6, 2.6), (4.9, 3.9), (6.1, 13.6), (4.3, 13.8), (3.9, 8), (3.9, 16.4), (-3.9, 16.4), (-3.9, 8), (-4.3, 13.8), (-6.1, 13.6))
    shape(white, (-1.6, 2.6), (1.6, 2.6), (0, 9))
    stroke-line(1.5pt, (0, 3.6), (0, 7.4))
    at(0, 0, curve(stroke: 0.7pt + white, curve.move((0mm, 9mm)), curve.line((0mm, 16mm))))
    for y in (10.6, 12.8) { at(0.7, y, circle(radius: 0.4mm, fill: white)) }
  },
  saree: {
    hanger
    shape(c.tint, (-3.2, 4), (4.2, 4), (4.2, 14.4), (-3.2, 14.4))
    shape(c.main, (-4.4, 4), (2.6, 4), (2.6, 16.4), (-4.4, 16.4))
    at(-4.4, 9.9, rect(width: 7mm, height: 2.5mm, fill: white, stroke: 0.6pt + ink))
    for i in range(5) { at(-4.4 + i * 1.4, 9.9, polygon(fill: c.deep, (0mm, 2.5mm), (0.7mm, 0.4mm), (1.4mm, 2.5mm))) }
    for (x, y) in ((-3, 5.6), (-0.9, 6.8), (1.2, 5.6), (-3, 8.2), (1.2, 8.2)) { at(x - 0.45, y - 0.45, rotate(45deg, rect(width: 0.9mm, height: 0.9mm, fill: white))) }
  },
  curtain: {
    hanger
    shape(white, (-5.6, 4), (5.6, 4), (5.9, 16.4), (-5.9, 16.4))
    for i in range(4) { at(-5.2 + i * 2.9, 4.2, polygon(fill: c.tint, (0mm, 0mm), (1.4mm, 0mm), (1.5mm, 12mm), (0mm, 12mm))) }
    for i in range(7) { stroke-line(0.5pt, (-4.2 + i * 1.4, 4), (-4.2 + i * 1.4, 16.4)) }
    stroke-line(1.2pt, (-5.6, 4.1), (5.6, 4.1))
  },
  gown: {
    hanger
    shape(white, (-2.6, 3.3), (-1.3, 4.4), (0, 3.9), (1.3, 4.4), (2.6, 3.3), (2.1, 8.4), (-2.1, 8.4))
    at(0, 0, curve(fill: white, stroke: pen, curve.move((-2.1mm, 8.4mm)), curve.cubic((-3.4mm, 11.4mm), (-7.4mm, 13.6mm), (-8.4mm, 18.4mm)),
      ..range(6).map(i => curve.quad(((-8.4 + (i + 0.5) * 2.8) * 1mm, 20.2mm), ((-8.4 + (i + 1) * 2.8) * 1mm, 18.4mm))), curve.cubic((7.4mm, 13.6mm), (3.4mm, 11.4mm), (2.1mm, 8.4mm)), curve.close(mode: "straight")))
    stroke-line(1.4pt, (-2.1, 8.4), (2.1, 8.4))
    for (x, y) in ((0, 11), (-1.9, 12.6), (1.9, 12.6), (-3.9, 14.9), (0, 14.4), (3.9, 14.9), (-5.9, 17.2), (-2, 16.9), (2, 16.9), (5.9, 17.2)) { at(x - 0.35, y - 0.35, circle(radius: 0.35mm, fill: c.deep)) }
  },
)
// a tag: the number of the slip, and under it the hour when the piece is due
#let tag(slip, hour, w: 10.4) = box(width: w * 1mm, height: 7.4mm, fill: white, stroke: 0.9pt + ink, radius: 1.3mm, {
  place(top + center, dy: 0.95mm, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 10pt, str(slip)))
  place(top + center, dy: 4.55mm, text(font: "Fira Mono", size: 6.8pt, str(hour)))
})
// the rail: a ring of hooks, from the first to the last and back behind
#let rail = box(width: 178mm, height: 33mm, {
  let (first, step, front, back) = (8.2, 14.69, 8.6, 4.4)
  let x(n) = first + (n - 1) * step
  let end = 178 - 0.8
  // the line behind, and the two turns
  let r = (front - back) / 2
  at(0, 0, curve(stroke: (paint: soft-ink, thickness: 1pt), curve.move((3mm, front * 1mm)), curve.cubic((0.2mm, front * 1mm), (0.2mm, back * 1mm), (3mm, back * 1mm)), curve.line(((end - 2.2) * 1mm, back * 1mm)),
    curve.cubic(((end + 0.6) * 1mm, back * 1mm), ((end + 0.6) * 1mm, front * 1mm), ((end - 2.2) * 1mm, front * 1mm))))
  at(3, front, line(length: (end - 5.2) * 1mm, stroke: 2pt + ink))
  // from each hook to the next one
  for n in range(1, D.hooks) { at(x(n) + step / 2 - 0.9, front - 1.15, polygon(fill: ink, (0mm, 0mm), (2.2mm, 1.15mm), (0mm, 2.3mm))) }
  for n in (4, 9) { at(x(n) + 0.9, back - 0.95, polygon(fill: soft-ink, (1.9mm, 0mm), (0mm, 0.95mm), (1.9mm, 1.9mm))) }
  // the clothes and their tags
  for p in D.rail {
    at(x(p.hook), front + 3.4, clothes.at(p.what))
    at(x(p.hook) - 5.2, front + 16.8, tag(p.slip, p.hour))
  }
  for n in range(1, D.hooks + 1) {
    if not D.rail.any(p => p.hook == n) { at(x(n), front + 3.4, curve(stroke: (paint: ink, thickness: 0.8pt, cap: "round"), curve.move((0mm, -1mm)), curve.line((0mm, 1.2mm)), curve.cubic((0mm, 2.8mm), (2.1mm, 2.6mm), (1.9mm, 1.2mm)))) }
    at(x(n) - 2.3, front - 2.3 + 0.4, box(width: 4.6mm, height: 4.6mm, radius: 50%, fill: if n == D.counter { ink } else { white }, stroke: 0.9pt + ink, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7.2pt, fill: if n == D.counter { white } else { ink }, str(n)))))
  }
  // the hook that is at the counter now
  at(x(D.counter) - 8, 0, box(width: 16mm, height: 3.9mm, radius: 1mm, fill: ink, align(center + horizon, text(font: "Fira Mono", size: 7pt, fill: white, "counter"))))
  at(x(D.counter) - 1, 3.8, polygon(fill: ink, (0mm, 0mm), (2mm, 0mm), (1mm, 1.6mm)))
  at(x(7) + 2.6, 1.2, cicak(h: 9mm, turn: 84deg, fill: c.deep))
})

#let pages = party-pages[
#title-block()
#grid(columns: (1fr, 54mm), column-gutter: 7mm, align: (left + horizon, left + horizon),
  block(above: 1.2em, below: 0.4em)[*In the week before Deepavali, the dry cleaner’s is full of silk.* The clothes hang on a rail that runs in a ring, and a motor turns it. The questions come from all six flats of Level 3, in no order.],
  notice([No slip, no shirt], turn: -1deg)[The owner knows faces. \ The program knows numbers.])
#block(width: 100%, above: 0.9em, below: 0.9em, {
  rail
  v(-1.4mm)
  set text(size: 9.2pt)
  set par(leading: 0.5em, spacing: 0.7em)
  [*The rail* has #D.hooks hooks. Each knows its #k("piece") and the #k("next") hook. One step of the motor brings the next hook to the #k("counter"). A piece knows its #k("hook"), its #k("slip") and its #k("hour"). Its tag shows the last two: slip 85 is due at 414, which is Thursday (day 4), 2 p.m. No slip and no hour is given twice. In Java the names are #k("nextDue"), #k("takeIn") and #k("freeHook").]
  v(0.6mm)
  grid(columns: (94mm, 1fr, 31mm), column-gutter: (5mm, 3mm), align: (left + top, left + horizon, left + horizon),
    {
      [*#k("table")* finds a piece by its slip. The home slot is slip mod #D.slots. If that one is taken, the next slot is tried.]
      v(0.6mm)
      slots(D.table + (w: 9.4), h: 6)
    },
    tree(D.tree, step: 9mm, rise: 7.1mm, h: 5.4mm, size: 8.6pt),
    [*#k("hours")* is a search tree by the hour. *#k("ready")* and *#k("paid")* are sets of slips.])
  v(1mm)
  block(width: 100%, stroke: (left: 2.4pt + c.deep), fill: pale, radius: 3pt, inset: (x: 7pt, y: 4.4pt), {
    set text(size: 9pt)
    grid(columns: (19mm, 1fr, 1.12fr, 1.1fr), column-gutter: 4mm, align: left + top,
      [*The promise of the class #k("Shop")*],
      [#k("where(slip)") gives the hook of a piece in the shop. No such piece: #k("None") (Java: #k("null")).],
      [#k("next_due(hour)") gives the slip of the piece in the shop that is due first after this hour.],
      [#k("collect(slip)") hands over a piece that is ready and paid. Then it has left the shop.])
  })
})

#Q(1, parts: false)[
  The owner asks, and one line of the program answers. Write its number. Two lines are left over.
  #v(0.2mm)
  #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 6pt, y: 4pt), { set text(size: 9pt); let n(i, body) = [#text(font: "Fira Sans", weight: 700, fill: c.deep, str(i)) #h(1pt) #body]
    grid(columns: (1fr,) * 4, row-gutter: 2mm, n(1, k("counter.next")), n(2, [#k("ready") − #k("paid")]), n(3, k("table.get(43)")), n(4, [#k("paid") − #k("ready")]), n(5, k("hours.after(414)")), n(6, [#k("family") ⊆ #k("ready")]), n(7, [#k("ready") #text(size: 1.45em, top-edge: 0pt, bottom-edge: 0pt)[∩] #k("paid")]), n(8, k("table.get(414)"))) })
  #v(0.4mm)
  #{
    let asks(words) = grid(columns: (auto, 1fr), column-gutter: 2mm, align: (left + horizon, left + horizon), count-box(w: 8.4mm, h: 6mm), { set par(leading: 0.46em); text(size: 9.2pt)[“#words”] })
    grid(columns: (1fr, 1.06fr, 1fr), column-gutter: 4mm, row-gutter: 2.4mm,
      asks([Slip 43, please. \ Which piece is it?]), asks([Who has paid, but cannot have the clothes yet?]), asks([One step of the motor. Which hook comes?]),
      asks([One family, four slips. \ Is everything ready?]), asks([What can I hand over without asking for money?]), asks([Thursday, 2 p.m., is done. What is due next?]))
  }
]

#Q(2)[
  All five pieces came in this morning, and none has been collected. The rail has turned a lot since then, so the hooks do not tell the order. The table and the tree do, if you read them together.
  #let five = range(5).map(i => blank(w: 11.6mm)).join(h(2mm))
  #near("a", m: 2)[The order in which the slips came in: #h(1fr) #five]
  #near("b", m: 1)[Another order, with the same tree but another table: #h(1fr) #five]
]

#Q(3)[
  #v(-1.6mm)
  #grid(columns: (18mm, 1fr), column-gutter: 4mm, align: (left + horizon, left + top),
    box(width: 18mm, height: 31mm, { at(9, 2.4, clothes.gown); at(3.8, 22.6, tag(D.noon.slip, D.noon.hour)) }),
    {
      [At noon a wedding gown comes in. #k("take_in") finds all its places.]
      near("a", m: 1)[The table compares #D.noon.slip with the slips #gap(1fr) It goes into slot #count-box(w: 9mm)]
      near("b", m: 1)[The tree compares #D.noon.hour with #gap(1fr) It becomes the #gap(11mm) child of #gap(11mm)]
      near("c", m: 1)[The motor turns until a free hook is there. That is hook #gap(10mm), after #count-box(w: 9mm) steps.]
      near("d", m: 1)[Hanging up the gown changes #count-box(w: 9mm) of the references #k("next"). Why? #gap(1fr) #linebreak() #gap(1fr)]
    })
]
#page-end()

#Q(4)[
  The gecko has taken one line out of #k("collect"). Now `Shop` breaks its promise.
  #v(0.4mm)
  #both("collect", {
    near("a", m: 2)[All six pieces are in the shop, and #k("collect(59)") runs. Then:]
    set text(size: 8.4pt)
    table(columns: (1fr, 13mm, 13mm), rows: (4.8mm,) + (6.4mm,) * 2, align: left + horizon, inset: (x: 2.4pt, y: 1.4pt),
      ..thead([call]), ..mid-head([promise], [program]),
      k("where(59)"), cell[], cell[], k("next_due(416)"), cell(count-box(w: 10.8mm, h: 5mm)), cell(count-box(w: 10.8mm, h: 5mm)))
  })
  #near("b", m: 1)[The line that is missing: #dotted()]
  #near("c", m: 1)[A tester calls #k("where") after every #k("collect"), a thousand times. Every answer is right. Why does this test not find the fault? #dotted()]
  #near("d", m: 2)[A helper leaves #k("collect") as it is, and changes #k("next_due") until all its answers are right again. Does `Shop` keep its promise now? And what gets worse with every #k("collect")? #dotted() #linebreak() #dotted()]
]

#Q(5)[
  #k("take_in") asks #k("free_hook") for a free hook. But on Thursday evening every hook is taken.
  #v(0.4mm)
  #both("free_hook", near("a", m: 1)[One more jacket comes in. What does #k("free_hook") do? #linebreak() #dotted() #linebreak() #dotted()])
  #grid(columns: (1fr, 84mm), column-gutter: 5mm, align: left + top,
    near("b")[If no hook is free, it should return #k("None") (Java: #k("null")). Write the two lines to add, with an arrow to their place.],
    with-marks(2, { v(1mm); code-paper(rows: 2, gap: 6.6mm) }))
  #near("c", m: 1)[For the same reason, another structure of the shop must never be full. Which one is it, and what does it do before it is full? #dotted()]
]

#Q(6)[
  #near("a", m: 2)[The hours could stand in a hash table too, with the hour as the key. *Explain* why #k("next_due") would then need more time. #dotted() #linebreak() #dotted()]
  #near("b", m: 1)[Next year, each new piece simply gets the next free hour. The tree, which does not balance itself, holds #D.week hours then. *State* how many nodes a search for the last hour looks at. #count-box(w: 11mm)]
  #near("c", m: 3)[Then a singly linked list with #k("head") and #k("tail") could replace the tree. *Evaluate* this plan. #linebreak() #dotted() #linebreak() #dotted() #linebreak() #dotted()]
]

#sec([Double confirm], [check yourself], note: [Do this before you look at the answers.])
#grid(columns: (1fr, 74mm, 19mm), column-gutter: 5mm, align: (left + top, left + top, left + top),
  { set text(size: 9.6pt); set par(leading: 0.52em); [Add up the numbers in your #in-words.at(boxes) boxes with a thick edge. They make *#P.box_totals.all*. If yours do not, there is a bug in a box. Then mark the rest on the site, and colour a window when the questions from its flat are right.] },
  windows(w: 9.6mm, h: 8.4mm, gap: 2.4mm),
  {
    qr(width: 14mm)
    v(-2mm)
    set par(leading: 0.45em)
    site-page(P.code, text(size: 8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.4pt, P.code)])
  })
#v(1fr)
#next-floor(slim: true)[Above this level there is only the roof.]
]

#let key = key(
  intro: [This is the mixed review of Level 3, for HL. Its questions come in no order, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.25fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After flat \#03-06, with the pages of Level 3 closed.
      + Learners add up their boxes before any marking.
      + Then act question 4 out, as on the right.
    ],
    kp([Act it out], [Q4])[One learner is the rail, one the table, one the tree, one the two sets. Each has the six pieces on paper, and answers only what it is asked. A customer collects slip 59. Who has to be told? Then leave one of them out, and go on asking.],
    kp([New here], [Q4 and Q6])[Each flat looks at one structure. Here one piece is in several at the same time, and a method that changes one of them has to think of the others. In question 6, ask for a judgement that names the order in which the keys come.]))
