// Blk A1 #02-03: logic gates, played by people with flags on the hard court. Its plan is blueprint/maps/a1-0203.json, and
// its tables and circuits come from code/make_a1_0203_data.py, which works them out with code/logic_model.py.
#import "../gates.typ": *
#import "../flat.typ": *                       // after gates.typ, which hands on the plain part() of the theme: this one counts marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.2.3", compact: true)
#let D = json("../gen/a1-0203.json")
#let c = F.colour
#let W = D.worked

#let k(s) = box(raw(s))
#let ha(x) = hand(size: 10.4pt, str(x))
// a table with a ruled head and rows of one height
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)

// ---------- the pictures ----------
// what the gecko did to NAND: the circle leaves the tip of the shape, and one stands at each input
#let moved-not(u: 1mm) = {
  let (w, h) = gate-size("AND", 2)
  let r = 0.85
  box(width: (3 + 2 * r + w + 3) * u, height: 8 * u, baseline: 42%, {
    for p in gate-pin.at("2") {
      gk-line((0mm, (4 + p) * u), (3 * u, (4 + p) * u), 0.9pt + ink)
      gk-at(3 * u, (4 + p - r) * u, circle(radius: r * u, fill: white, stroke: 1pt + ink))
    }
    gk-at((3 + 2 * r) * u, (8 - h) / 2 * u, gate-shape("AND", u: u))
    gk-line(((3 + 2 * r + w - 0.1) * u, 4 * u), ((6 + 2 * r + w) * u, 4 * u), 0.9pt + ink)
  })
}
// an OR gate whose output runs back to its own second input. The model of the kit takes no ring, so it is drawn here
#let ring(u: 1mm) = {
  let (w, h) = gate-size("OR", 2)
  let (gx, gy) = (27, 7.4)
  let (pin-a, pin-b) = gate-pin.at("2").map(p => gy + p)
  let wire(..ps) = { let p = ps.pos(); for i in range(p.len() - 1) { gk-line((p.at(i).at(0) * u, p.at(i).at(1) * u), (p.at(i + 1).at(0) * u, p.at(i + 1).at(1) * u), 1pt + ink) } }
  let (dot-x, low, back-x) = (43, 15.6, 20)
  box(width: 66 * u, height: 17 * u, {
    wire((14, pin-a), (gx + gate-reach("OR", 2, 0), pin-a))
    wire((gx + w - 0.1, gy), (50, gy))
    wire((dot-x, gy), (dot-x, low), (back-x, low), (back-x, pin-b), (gx + gate-reach("OR", 2, 1), pin-b))
    gk-at((dot-x - 0.9) * u, (gy - 0.9) * u, circle(radius: 0.9 * u, fill: ink))
    gk-at(gx * u, (gy - h / 2) * u, gate-shape("OR", u: u))
    gk-at(0mm, (pin-a - 2.5) * u, box(width: 13 * u, height: 5 * u, align(right + horizon, text(size: 8.8pt)[bell #gk-letter("B", u: u)])))
    gk-at(51 * u, (gy - 2.5) * u, box(height: 5 * u, align(left + horizon, text(size: 8.8pt)[#gk-letter("Q", u: u) the sign])))
  })
}
// two platform doors, A shut and B open. A sensor on each sends one bit to a gate that is not named
#let platform(u: 1mm) = box(width: 60 * u, height: 25 * u, {
  let (top, foot) = (9.4, 21.6)
  let wire(..ps) = { let p = ps.pos(); for i in range(p.len() - 1) { gk-line((p.at(i).at(0) * u, p.at(i).at(1) * u), (p.at(i + 1).at(0) * u, p.at(i + 1).at(1) * u), 0.9pt + ink) } }
  let pane(x, w, glass: c.tint) = gk-at(x * u, top * u, box(width: w * u, height: (foot - top) * u, fill: glass, stroke: 0.8pt + ink, radius: 0.4 * u))
  // a fence of glass, the doors in it, and the edge of the platform
  for (x, w) in ((0, 4), (18, 5), (37, 4)) { pane(x, w, glass: white) }
  for (x, w) in ((4, 7), (11, 7)) { pane(x, w) }
  for (x, w) in ((23, 2), (35, 2)) { pane(x, w) }
  gk-line((0mm, foot * u), (41 * u, foot * u), 1.6pt + ink)
  for (x, t) in ((11, [shut]), (30, [open])) { gk-mid(x * u, 23.8 * u, 14 * u, 3 * u, text(size: 8pt, fill: soft-ink, t)) }
  for (x, t) in ((11, "A"), (30, "B")) { gk-mid(x * u, 15.4 * u, 5 * u, 5 * u, box(fill: white, radius: 50%, width: 4.6 * u, height: 4.6 * u, align(center + horizon, gk-letter(t, u: u, size: 9.6pt)))) }
  let (a, b) = gate-pin.at("2").map(p => 4.2 + p)
  wire((11, 8.4), (11, a), (45, a)); wire((30, 8.4), (30, b), (45, b)); wire((54.2, 4.2), (57, 4.2))
  for x in (11, 30) { gk-at((x - 1.1) * u, 7.5 * u, rect(width: 2.2 * u, height: 1.9 * u, fill: ink)) }
  gk-at(45 * u, 0.2 * u, gate-box("?", 9.2, 8, u: u))
  gk-at(57.4 * u, 1.7 * u, box(height: 5 * u, align(left + horizon, gk-letter("Q", u: u, size: 9.6pt))))
})
#assert(W.up == 4 and W.enough == 3 and W.a == 0 and W.b == 1 and D.bibs.len() == 7, message: "the worked example: A is down, B is up, four of seven bibs lift, three whistles are enough")
#assert(D.q5.tick == 500 and D.q5.gate == 25 and D.q5.whistle == (1, 0, 0, 1, 0, 0) and D.q7.bell == (0, 1, 0), message: "questions 5 and 7: the whistles, the tick and the bell")

#let pages = flat-pages[
#opener(
  before: (("A1.2.1", [binary]),),
  story: [Lesson A1.2.3 on the site has a playground for gates.],
  side: {
    v(2.5mm)
    align(center, human-gates(((name: "A", flag: W.a), (name: "B", flag: W.b), (name: "Q", sees: ("A", "B"), card: "?", flag: none)), u: 0.84mm))
  },
  agak: [Telematch, the quiet game: *Name that bib*. Players A and B each hold a flag, up or down. Player Q looks at both, then lifts a flag or not, by the rule on a bib. There are seven bibs: NOT, AND, OR, NAND, NOR, XOR and XNOR. (NOT looks at A only.) Q wears one of them inside out. You tell A and B what to do, blow the whistle and watch Q. The fewest whistles win.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Cover the worked example first.]
      v(-1.2mm)
      grid(columns: (1fr, auto), align: (left + bottom, right + bottom), row-gutter: 2mm,
        [(a) A is down and B is up. How many of the seven bibs lift the flag?], blank(w: 14mm),
        [(b) How many whistles are always enough to name the bib?], blank(w: 14mm))
    })])

#sec([Like this], [a worked example], note: [One whistle, seven bibs. A flag that is up is a 1, a flag that is down is a 0.])
#block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, inset: (x: 7pt, top: 6pt, bottom: 7pt), {
  set text(size: 9.4pt)
  set par(leading: 0.5em)
  let gates = D.bibs
  table(columns: (20mm,) + (1fr,) * gates.len(), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x, y) => (x: 1pt, y: if y == 2 { 3.6pt } else { 2.4pt }),
    stroke: (x, y) => (top: if y == 3 { 0.6pt + rule-grey } else { none }),
    [], ..gates.map(g => cond(g, weight: 700, size: 10.4pt)),
    text(size: 8.8pt)[the shape], ..gates.map(g => logic-gate(g, ins: ("",) * if g == "NOT" { 1 } else { 2 }, out: "", u: 1.08mm, lead: 3)),
    text(size: 8.8pt)[Q is 1 when], ..gates.map(g => W.says.at(g).replace(" 1", "\u{a0}1").replace("the same", "the\u{a0}same")),
    text(size: 8.8pt)[A = #W.a, B = #W.b], ..gates.map(g => ha(W.out.at(g))))
  v(-0.6mm)
  [Four flags go up, three stay down. So one whistle leaves at most four bibs, a good second one leaves two, and a third one settles it: *three whistles are always enough*. Two are not: they have only four different results, and there are seven bibs.]
})
#block(width: 100%, breakable: false, above: 0.9em, {
  set text(size: 9.4pt)
  set par(leading: 0.5em)
  table(columns: (43.5mm, 1fr), align: (left + horizon, left + horizon), inset: (x: 5pt, y: 3.6pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([on the court], [in a computer]),
    [a flag, up or down], [an *input*: one bit, 1 or 0, as a high or a low voltage on a wire],
    [the rule on a bib], [a *logic gate*: a few transistors that do one Boolean operation. It has one *output*, and that can be an input of the next gate.],
    [the whistle, then a look], [nothing like it. A gate follows its inputs all the time, in less than a billionth of a second.],
    [every pair of flags, once], [a *truth table*. Two inputs need four rows: 00, 01, 10 and 11.])
})
#tint-note([Your turn])[Both flags are down. Which bibs lift a flag now? #h(1fr) #blank(w: 83mm) \ Look at the shapes of these bibs. What do all of them have? #h(1fr) #blank(w: 83mm)]

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([One bit out:], [a gate gives one bit. The same bits at its inputs always give the same bit.]),
    ([N means NOT, at the end:], [NAND is AND, then NOT. NOR is OR, then NOT. XNOR is XOR, then NOT.]),
    ([Three jobs:], [in a CPU, gates decide (are two numbers equal?), calculate (add them) and remember (keep a bit).]),
  ).map(((a, b)) => block(width: 100%, height: 18.2mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top), logic-table(D.q1, blank: ("OR", "XOR"), h: 5.1mm), {
    v(1mm)
    [OR and XOR look alike, and nearly always they do the same.]
    part("a", m: 2)[Fill in both columns.]
    part("b", m: 1)[Q wears one of these two bibs. One whistle settles it, if A is #blank(w: 15mm) and B is #blank(w: 15mm) (up or down).]
  })
]
#Q(2, parts: true)[
  #grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top), logic-table(D.q2, blank: D.q2.cols, h: 5.1mm), {
    [NAND is AND, then NOT. The gecko puts the NOT first, on each flag.]
    v(-0.4mm)
    grid(columns: (auto, auto, auto), column-gutter: 7mm, align: center + horizon,
      [NAND #h(1.5mm) #logic-gate("NAND", ins: ("", ""), out: "", lead: 3)], sym.arrow.r, [the gecko’s #h(1.5mm) #moved-not()])
    v(-0.8mm)
    part("a", m: 2)[Fill in both columns.]
    part("b", m: 1)[Which of the seven bibs has the gecko made? #blank(w: 24mm)]
  })
]

#land(2)
#Q(3, parts: true)[
  Three players, each with a bib worn inside out. For each of them, one whistle is missing.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.6pt)
    ruled((34mm,) + (17mm,) * 4 + (1fr,), ([the flags of A and B], [0 0], [0 1], [1 0], [1 1], [the bib is]),
      D.q3.map(p => ([Player #p.player lifts], ..p.seen.map(v => if v == none { text(weight: 700, fill: c.deep)[?] } else { [#v] }), box(grid(columns: 3, column-gutter: 2mm, align: horizon, write-box(w: 20, h: 4.9), [or], write-box(w: 20, h: 4.9))))).flatten(), row-h: 6.6mm)
  })
  #part("a", m: 3)[Name the two bibs that fit each player.]
  #part("b", m: 1)[A new player lifts the flag for 1 0. “Now try 0 1,” says a friend. Why is that whistle wasted? #ln(1)]
]
#Q(4, parts: true)[
  “Uncle says” is a game. If a move starts with “Uncle says”, you must do it. If it does not, you must not. One mistake and you are out. S is 1 if he said it, and D is 1 if you did it.
  #part("a", m: 2)[Write one gate in each gap. #h(4mm) out = S #blank(w: 20mm) D #h(8mm) safe = S #blank(w: 20mm) D]
  #part("b", m: 1)[A boy of six does it every time. Which gate, with S alone, tells when he is out? #blank(w: 18mm)]
]
#Q(5, parts: true)[
  Player Q wears the AND bib. Q looks only when the whistle blows, and holds the flag like that until the next one. An AND gate gets the same inputs.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.6pt)
    let w = D.q5.whistle
    ruled((46mm,) + (1fr,) * 6, ([moment], ..w.enumerate().map(((i, x)) => [#(i + 1)#if x == 1 [ #h(1pt) #text(fill: c.deep)[whistle]]])), (
      [A], ..D.q5.a.map(v => [#v]), [B], ..D.q5.b.map(v => [#v]),
      [player Q], ha(D.q5.shown), ..([],) * 5, [the output of the gate], ha(D.q5.shown), ..([],) * 5), row-h: 5.5mm)
  })
  #part("a", m: 2)[Fill in the last two rows.]
  #part("b", m: 1)[A CPU of #D.q5.ghz GHz has a tick of #D.q5.tick picoseconds. A simple gate takes about #D.q5.gate. At most how many gates can a signal pass in one tick, one after another? #blank(w: 14mm)]
]

#page-end()
#land(3)
#Q(6, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 8mm, align: (left + top, right + top),
    [At an MRT station, a train may leave only when every platform door is shut. Take two doors, A and B. A sensor at each door sends one bit to a gate, and Q = 1 lets the train leave.],
    platform())
  #part("a", m: 2)[Which gate does each design need?
    #block(width: 100%, above: 0.5em, below: 0.2em, breakable: false, {
      set text(size: 9.6pt)
      ruled((24mm, 1fr, 1fr, 34mm), ([], [the sensor of a shut door sends], [the sensor of an open door sends], [the gate]), ([design 1], [1], [0], [], [design 2], [0], [1], []), row-h: 6.4mm)
    })]
  #part("b", m: 2)[A wire breaks, and the gate reads 0 there from then on. Which design do you trust, and why? #ln(2)]
]
#Q(7, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 7mm, align: (left + top, right + top), {
    [Press the bell on a bus, and the sign “bus stopping” lights up. It is still lit after you let go. One OR gate can do that. Its output Q also runs back to one of its own inputs.]
  }, ring())
  #block(width: 100%, above: 0.75em, below: 0.2em, breakable: false, {
    set text(size: 9.6pt)
    ruled((46mm,) + (1fr,) * 3, ([], [before], [you press the bell], [you let go]), ([B], ..D.q7.bell.map(v => [#v]), [Q], ha(D.q7.shown), [], []), row-h: 5.8mm)
  })
  #part("a", m: 1)[Fill in the last row.]
  #part("b", m: 1)[Why does the sign stay lit? #ln(1)]
  #part("c", m: 1)[When the driver opens the doors, the sign goes out. One more gate in the loop does this. It takes Q and a bit D, which is 1 while the doors are shut. Which gate is it? #blank(w: 20mm)]
]

#land(4)
#Q(8, parts: true)[
  Two pumps, A and B, move the water of a big aquarium tank. A pump sends a~1 while it runs and a~0 while it stands still. A panel has three lamps, each with one gate. Green means that both pumps run, amber that exactly one runs, and red that neither runs.
  #part("a", m: 2)[Outline what a logic gate does. #ln(2)]
  #part("b", m: 3)[Identify the gate for each lamp. #h(1fr) green #blank(w: 19mm) #h(1fr) amber #blank(w: 19mm) #h(1fr) red #blank(w: 19mm)]
  #part("c", m: 2)[After a repair, the red lamp also lights when only one pump runs. In the other cases it is right. Suggest which gate was fitted by mistake, and explain your answer. #ln(2)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same gate sounds different from each flat. Knock on at least one door.])
#K(8)[People say “or” and mean two different gates. Is it OR or XOR?
  #block(width: 100%, above: 0.7em, below: 0.6em, breakable: false, grid(columns: (auto, auto, auto), column-gutter: 1fr, row-gutter: 0.4mm, align: left + top,
    [“The set comes with soup or salad.”], [“Do you take milk or sugar?”], [“Students or seniors pay half.”],
    ..range(3).map(i => blank(w: 30mm))))
  “Kopi or teh?” asks the auntie. “Can,” says the customer, just like an OR gate. What does the auntie still not know, and why can an OR gate never tell her?][#ln(1)]
#K(9)[The computer that flew to the Moon in 1969 was built from about 5,000 gates, and every one of them was a NOR. Two small pieces show how that can work.
  #block(width: 100%, above: 0.6em, below: 0.4em, breakable: false, grid(columns: (auto, auto, auto, auto), column-gutter: (3mm, 9mm, 3mm), align: horizon,
    logic-circuit(D.not_from_nor, u: 0.9mm), [acts like #blank(w: 16mm)], logic-circuit(D.or_from_nor, u: 0.9mm), [acts like #blank(w: 16mm)]))
  A friend tests the second piece with A = 1 and B = 1, gets a 1, and calls it an AND. What must the friend do to be sure, and why is that enough?][#ln(1)]

#grid(columns: (91mm, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([OR means one of the two, but not both.], [NOR turns both inputs round, then does OR.], [With a 0 at every input, a gate gives 0.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-0.6mm)
    [Cover the other pages. Fill in this table from memory.]
    v(-1.6mm)
    logic-table(D.every, blank: D.every.cols, h: 5mm, in-w: 6.6mm, out-w: 11mm)
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.2")[Python has #k("and"), #k("or") and #k("not"), but no word for the other gates. For two Booleans, one sign will do in an #k("if"): XOR is #k("a") #blank(w: 9mm) #k("b"), and XNOR is #k("a") #blank(w: 9mm) #k("b").]
    M("A1.1.1")[In a CPU, gates decide in the #blank(w: 20mm) unit, calculate in the #blank(w: 14mm) and remember in the #blank(w: 22mm).]
    v(2mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.door, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(4mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[The player in the NOT bib was told to go home for lunch. She stayed the whole afternoon.]
  })

#sec([Lobang], [exam tips])
- Say when the output is 1. “XNOR gives 1 when both inputs are the same” beats “the opposite of XOR”.
- For two marks on what a gate does, say what goes in, what comes out, and what links the two.
- Draw with care. A flat back is AND, a curved back is OR, and a second curve makes it XOR.

#v(1fr)
#next-door-line[Next door: rules with more inputs.]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this floor. The floor shows all ten.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landings 1 and 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Play it out], [before question 1])[Three pupils stand at the front. Two hold a flag or a sheet of paper. The third gets a hidden card with the name of a gate. The class says what the two must do, the teacher claps, and the third lifts a hand or not. Count the claps until the class can name the gate and prove it.]
    kp([Two speeds], [same flat])[*More time:* fill in a card for each bib first, with four rows, and keep the seven cards on the table. \ *Flying:* with luck, two whistles can name a bib. Which bibs? Then: two flags allow 16 different rules, and only seven have a bib. Describe three that have none.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
