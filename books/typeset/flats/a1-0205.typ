// Blk 1 #02-05: building logic diagrams. Its plan is blueprint/maps/a1-0205.json. The flat has no code.
// Every circuit comes from code/logic_model.py, and code/make_a1_0205_data.py writes what the pages print. What the
// learner fills in is left empty there. Answers are not kept here.
#import "../gates.typ": *
#import "../flat.typ": *                       // after gates.typ
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.2.5", compact: true)
#let D = json("../gen/a1-0205.json")
#let c = F.colour
#let W = D.worked

// an expression does not break over a line, and neither does a row of bits
#let ex(s) = box(text(number-width: "proportional", s))
#let bits(s) = box(s.clusters().join(h(2.6pt)))
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let caption(body) = block(below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
// the letter of a sensor, on a small plate: it stands for the same thing in the picture and in the text
#let tag(a) = box(width: 4.2mm, height: 4.2mm, baseline: 22%, radius: 0.9mm, fill: c.deep, align(center + horizon, cond(a, weight: 700, size: 8.6pt, fill: white, track: 0em)))
#let place-no(n, u: 1mm) = box(width: 3.7 * u, height: 3.7 * u, baseline: 20%, radius: 50%, fill: white, stroke: 1pt + c.deep, align(center + horizon, cond(str(n), weight: 700, size: 7.6pt * (u / 1mm), fill: c.deep, track: 0em)))

// a picture that is wider than the text of its part: it begins under the letter of the part
#let out(w, body) = move(dx: -6mm, box(width: w, body))

// ---------- drawings ----------
#let wires(u, thick: 0.9pt, ..lines) = for ps in lines.pos() { for i in range(ps.len() - 1) { gk-line((ps.at(i).at(0) * u, ps.at(i).at(1) * u), (ps.at(i + 1).at(0) * u, ps.at(i + 1).at(1) * u), (paint: ink, thickness: thick, cap: "round")) } }
// the first step of the method: the last gate alone, with a smaller rule at each input
#let last-gate(kind, a, b, out, u: 1mm) = {
  let (w, h) = gate-size(kind, 2)
  let (x, y) = (22, 9)
  let pins = gate-pin.at("2").map(p => y + p)
  box(width: 46 * u, height: 18.3 * u, {
    wires(u, ((17, 4), (19.4, 4), (19.4, pins.at(0)), (x, pins.at(0))), ((17, 14), (19.4, 14), (19.4, pins.at(1)), (x, pins.at(1))), ((x + w - 0.1, y), (x + w + 6, y)))
    for (t, yy) in ((a, 4), (b, 14)) { gk-at(0mm, (yy - 2.6) * u, box(width: 16.4 * u, height: 5.2 * u, radius: 1mm, fill: pale, stroke: (paint: soft-ink, thickness: 0.7pt, dash: (2pt, 1.6pt)), align(center + horizon, cond(t, weight: 700, size: 8.6pt, track: 0em)))) }
    gk-at(x * u, (y - h / 2) * u, gate-shape(kind, u: u))
    gk-at((x + w + 7.1) * u, (y - 2.1) * u, box(height: 4.2 * u, align(horizon, gk-letter(out, u: u))))
  })
}
// the start signal with a number on five of its wires: the places for one more player
#let five-places(u: 1.12mm) = {
  let at = D.q4.circuit.at
  let spot(n) = (((7.1, at.spots.J.at(1)), (10.9, at.spots.F.at(1)), (26.2, at.spots.at("1").at(1)), (25.6, at.spots.at("2").at(1)), (46.4, at.spots.at("3").at(1)))).at(n)
  box(width: at.w * u, height: at.h * u, {
    logic-circuit(D.q4.circuit, u: u)
    for n in range(D.q4.places) { let (x, y) = spot(n); gk-mid(x * u, y * u, 3.7 * u, 3.7 * u, place-no(n + 1, u: u)) }
  })
}
// four flags and three AND gates: each gate takes the last result and the next flag, or the gates take pairs
#let g-u = 0.762mm
#let flag-lines(p, top, n) = for k in range(n) { gk-at(0mm, top + k * p - 2mm, box(width: 3mm, height: 4mm, align(right + horizon, cond(str(k), weight: 700, size: 8.4pt, track: 0em)))) }
#let chain-plan = {
  let (p, top, x0, w, gap) = (3.2mm, 2mm, 7.4mm, 9.2 * g-u, 3.1mm)
  let n = D.q5.drawn
  let x(i) = x0 + (i - 1) * (w + gap)
  let y(k) = top + k * p
  box(width: x(n - 1) + w + 8mm, height: y(n - 1) + 2mm, {
    flag-lines(p, top, n)
    for k in range(n) { gk-line((4mm, y(k)), (x(calc.max(1, k)), y(k)), 0.8pt + ink) }
    for i in range(1, n) {
      gk-at(x(i), y(i) - p / 2 - 4 * g-u, gate-shape("AND", u: g-u, stroke: 0.9pt + ink))
      let (ox, oy) = (x(i) + w - 0.1mm, y(i) - p / 2)
      if i < n - 1 { gk-line((ox, oy), (ox + gap / 2, oy), 0.8pt + ink); gk-line((ox + gap / 2, oy), (ox + gap / 2, y(i)), 0.8pt + ink); gk-line((ox + gap / 2, y(i)), (x(i + 1), y(i)), 0.8pt + ink) } else { gk-line((ox, oy), (ox + 4mm, oy), 0.8pt + ink); gk-at(ox + 4.8mm, oy - 2mm, box(height: 4mm, align(horizon, gk-letter("Q", size: 9.6pt)))) }
    }
  })
}
#let pairs-plan = {
  let (p, top, x0, w, gap) = (3.2mm, 2mm, 7.4mm, 9.2 * g-u, 5.4mm)
  let n = D.q5.drawn
  let y(k) = top + k * p
  let depth = int(calc.round(calc.log(n, base: 2)))
  box(width: x0 + depth * (w + gap) + 3mm, height: y(n - 1) + 2mm, {
    flag-lines(p, top, n)
    for k in range(n) { gk-line((4mm, y(k)), (x0, y(k)), 0.8pt + ink) }
    for l in range(depth) {
      let many = calc.pow(2, depth - 1 - l)
      for j in range(many) {
        let mid(ll, jj) = y(0) + (calc.pow(2, ll) * (2 * jj + 1) - 0.5) * p
        let (gx, gy) = (x0 + l * (w + gap), mid(l, j))
        gk-at(gx, gy - 4 * g-u, gate-shape("AND", u: g-u, stroke: 0.9pt + ink))
        let ox = gx + w - 0.1mm
        if l < depth - 1 {
          let ny = mid(l + 1, calc.quo(j, 2)) + if calc.even(j) { -p / 2 } else { p / 2 }
          gk-line((ox, gy), (ox + gap / 2, gy), 0.8pt + ink); gk-line((ox + gap / 2, gy), (ox + gap / 2, ny), 0.8pt + ink); gk-line((ox + gap / 2, ny), (gx + w + gap, ny), 0.8pt + ink)
        } else { gk-line((ox, gy), (ox + 4mm, gy), 0.8pt + ink); gk-at(ox + 4.8mm, gy - 2mm, box(height: 4mm, align(horizon, gk-letter("Q", size: 9.6pt)))) }
      }
    }
  })
}
// a bicycle with a motor in its back wheel, and its three sensors
#let bicycle = box(width: 52mm, height: 34mm, {
  let seg(p, q, t: 1.5pt, col: ink) = gk-line(p, q, (paint: col, thickness: t, cap: "round"))
  let (back, front, crank, seat, head) = ((9.5mm, 24mm), (41.5mm, 24mm), (24mm, 24mm), (19.6mm, 10.5mm), (36.6mm, 9.6mm))
  for (x, y) in (back, front) { gk-at(x - 8.6mm, y - 8.6mm, circle(radius: 8.6mm, stroke: 1.5pt + ink)); for a in range(6) { seg((x - 8.2mm * calc.cos(a * 30deg), y - 8.2mm * calc.sin(a * 30deg)), (x + 8.2mm * calc.cos(a * 30deg), y + 8.2mm * calc.sin(a * 30deg)), t: 0.35pt, col: soft-ink) } }
  gk-at(back.at(0) - 2.5mm, back.at(1) - 2.5mm, circle(radius: 2.5mm, fill: c.main, stroke: 1pt + ink))
  gk-at(front.at(0) - 0.8mm, front.at(1) - 0.8mm, circle(radius: 0.8mm, fill: ink))
  seg(back, crank); seg(back, seat); seg(seat, crank); seg(seat, head); seg(crank, head); seg(head, front)
  // the battery on the frame, the saddle, the bars and a brake lever
  gk-at(0mm, 0mm, polygon(fill: c.tint, stroke: 0.9pt + ink, (26.6mm, 19.2mm), (32mm, 13mm), (33.9mm, 14.7mm), (28.5mm, 20.9mm)))
  seg(seat, (18.7mm, 7.8mm)); seg((15.6mm, 7.6mm), (22mm, 7.6mm), t: 2.6pt)
  seg(head, (35.6mm, 6mm)); seg((35.6mm, 6mm), (40.4mm, 5mm)); seg((36.6mm, 7.6mm), (40.6mm, 8mm), t: 1pt)
  // the pedals
  gk-at(crank.at(0) - 1.7mm, crank.at(1) - 1.7mm, circle(radius: 1.7mm, fill: white, stroke: 1pt + ink))
  seg((24mm, 24mm), (26.6mm, 28.6mm), t: 1.2pt); seg((25mm, 28.8mm), (28.4mm, 28.8mm), t: 1.8pt)
  seg((24mm, 24mm), (21.4mm, 19.4mm), t: 1.2pt); seg((19.8mm, 19.2mm), (23.2mm, 19.2mm), t: 1.8pt)
  gk-at(29.4mm, 26.8mm, tag("T")); gk-at(45mm, 9.6mm, tag("V")); gk-at(41.8mm, 3.4mm, tag("B"))
  seg((46.6mm, 14.2mm), (45.6mm, 16.4mm), t: 0.7pt, col: soft-ink)
})
// a chip seen from above: 14 legs, and its four gates
#let chip = box(width: 33mm, height: 17mm, {
  for i in range(7) { for s in (0, 1) { gk-at(2.9mm + i * 4mm, if s == 0 { 0.4mm } else { 13.8mm }, rect(width: 1.6mm, height: 2.8mm, radius: 0.3mm, fill: rule-grey, stroke: 0.6pt + ink)) } }
  gk-at(0.4mm, 3mm, rect(width: 31.4mm, height: 11mm, radius: 0.8mm, fill: c.tint, stroke: 1pt + ink))
  gk-at(0.4mm, 7mm, box(width: 1.5mm, height: 3mm, fill: white, stroke: (top: 0.9pt + ink, right: 0.9pt + ink, bottom: 0.9pt + ink), radius: (right: 1.5mm)))
  for i in range(4) { gk-at(3.6mm + i * 7mm, 6.3mm, gate-shape("NAND", u: 0.54mm, stroke: 0.9pt + ink)) }
})

// a player who sleeps standing up, with the flag where it was
#let sleeper(name, card, flag, u: 0.8mm) = box(width: 17 * u, height: 27 * u, {
  let (x, ground) = (6.4 * u, 26.4 * u)
  flag-player(x, ground, u: u, flag: flag, card: card, shirt: c.tint)
  gk-mid(x - 0.4 * u, ground - 19.4 * u, 6 * u, 4 * u, gk-letter(name, u: u, size: 9.6pt))
  for (dx, dy, size) in ((-4.4, 17.2, 6.4pt), (-5.6, 19.6, 7.6pt), (-4.6, 22.6, 9pt)) { gk-mid(x + dx * u, ground - dy * u, 4 * u, 4 * u, text(size: size, weight: 700, style: "italic", fill: c.deep)[z]) }
})
#let chain = (
  (name: "J", flag: W.row.J), (name: "F", flag: W.row.F), (name: "X", sees: ("J", "F"), card: "AND", flag: W.up.X),
  (name: "S", sees: ("X", "Y"), card: "AND", flag: W.up.S), (name: "Y", sees: ("W",), card: "NOT", flag: W.up.Y), (name: "W", flag: W.row.W))
#assert(W.row == (J: 1, F: 1, W: 0) and W.up == (X: 1, Y: 1, S: 1) and D.q4.places == 5 and D.q5 == (drawn: 4, sizes: (4, 8, 64), chain: 3, pairs: 2), message: "the words of the pages fit the numbers of the data script")
#assert(D.door2.first.len() == 4 and D.door2.bad.len() == 3 and D.door1.tests.len() == 2)
// a slip of paper for one player: the name, the bib, and whom to look at. Or a slip with gaps
#let slip(body) = box(stroke: (paint: soft-ink, thickness: 0.7pt, dash: (2pt, 1.6pt)), fill: white, radius: 1mm, inset: (x: 4pt), outset: (y: 3.2pt), text(size: 9pt, body))
#let slip-of(name, bib, ..sees) = slip[*#name*: #cond(bib, weight: 700, size: 8.6pt, track: 0em), look at #sees.pos().join(" and ")]
#let slip-gap(name, n) = slip[*#name*: #blank(w: 10mm), look at #blank(w: 8mm)#if n == 2 [ and #blank(w: 8mm)]]

#let pages = flat-pages[
#opener(
  before: (("A1.2.3", [the seven gates]), ("A1.2.4", [truth tables])),
  story: none,
  side: {
    v(4.4mm)
    block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 8pt), {
      set text(size: 9.4pt)
      set par(leading: 0.5em)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      linebreak()
      v(-1mm)
      [(a) Player X falls asleep with the flag down. When will the game start: too early, too late, or never? #h(1fr) #blank(w: 17mm)]
      v(-0.6mm)
      [(b) You draw this chain with gates. Do you draw X, Y or S first? #h(1fr) #blank(w: 17mm)]
      v(-0.4mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles both.]
    })
  },
  agak: [The telematch court is long, and the starter at one end cannot see every flag. So a chain of players passes the decision on. Each of them has a bib, looks at one or two flags, and lifts a flag or not. The starter watches only the last flag, S. (The red thing on the fourth floor is a towel.)

    #block(width: 100%, above: 0.7em, below: 0.6em, stroke: (left: 2.4pt + c.deep), inset: (left: 7pt, y: 2pt))[*Start if the judges are ready and the first-aid helpers are ready and the court is not wet.*]

    #align(center, human-gates(chain, u: 0.86mm))
    #v(-1.5mm)
    #block(width: 100%, above: 0.3em, below: 0.4em)[#set text(size: 9.2pt); *J*: the judges are ready. *F*: the first-aid helpers are ready. *W*: the court is wet. *S*: start. An arrow runs from a flag to the player who watches it.]
])

#sec([Like this], [a worked example], note: [One method for every diagram: find the last gate first.])
#block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, inset: (x: 7pt, top: 6pt, bottom: 6pt), {
  set text(size: 9.4pt)
  set par(leading: 0.5em)
  grid(columns: (52mm, 1fr, 1fr), column-gutter: 4mm, row-gutter: 1.6mm, align: left + top,
    [#caption[1 what does the rule do last?]#ex(W.rule) joins two smaller rules with an AND. So an AND stands at the right end. Draw it first.],
    [#caption[2 ask again, for each input]J AND F ends with an AND. NOT W ends with a NOT. Now only letters are left, so stop.],
    [#caption[3 test it, from the left]Give every inner wire a name. Take a row, here J F W = #bits("110"), and fill in X, then Y, then S.],
    last-gate("AND", "J AND F", "NOT W", "S"), logic-circuit(W.plain), logic-circuit(W.tested))
  v(0.4mm)
  [Player X asleep, flag down: now X is 0 for good, so S is 0 in every row. *The game never starts.*]
})
#block(width: 100%, breakable: false, above: 0.8em, {
  set text(size: 9.4pt)
  set par(leading: 0.5em)
  table(columns: (56mm, 1fr), align: (left + horizon, left + horizon), inset: (x: 5pt, y: 3.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([on the court], [in a computer]),
    [a flag that one player watches], [a *wire* from the output of one gate to the input of another],
    [a flag that two players watch], [one output that feeds two inputs. On paper, the line splits at a *dot*.],
    [the starter], [whatever the last output drives: a lamp, a motor, or more gates],
    [each player needs a moment], [so does each gate. That is its *delay*, far less than a billionth of a second.])
})
#tint-note([Your turn])[Which gate stands at the right end? #h(1fr) #ex("NOT (A AND B) OR C") #blank(w: 12mm) #h(1fr) #ex("NOT ((A AND B) OR C)") #blank(w: 12mm)]

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([The last gate first:], [draw from the output back to the letters, and test from the letters on.]),
    ([A dot joins:], [lines that cross without a dot do not touch. They only get past each other.]),
    ([One to many:], [an output can feed many inputs. But two outputs never meet on one wire.]),
  ).map(((a, b)) => block(width: 100%, height: 14.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 4.4pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The example ended at J F W = #bits("110"), and the game could start. Then one flag changes at a time.
  #v(-0.6mm)
  #grid(columns: (50mm, 50mm, 1fr), column-gutter: 9.6mm, align: left + top,
    part("a", m: 1)[The rain comes. W goes up. #v(0.4mm) #out(50mm, logic-circuit(D.q1.at(0), u: 0.9mm))],
    part("b", m: 1)[The judges run. J is down. #v(0.4mm) #out(50mm, logic-circuit(D.q1.at(1), u: 0.9mm))],
    part("c", m: 1)[While W is up, can J or F still lift S? Say why. #ln(1)])
]
#Q(2, parts: true)[
  Two helpers copy the plan of the lunch signal. Their copies differ in one dot.
  #v(-0.6mm)
  #grid(columns: (95mm, 1fr), column-gutter: 9.6mm, align: left + top,
    part("a", m: 2)[Write the rule of each copy. #v(0.4mm) #grid(columns: (1fr, 1fr), column-gutter: 3mm, row-gutter: 0.4mm, logic-circuit(D.q2.at(0), u: 0.81mm), logic-circuit(D.q2.at(1), u: 0.81mm), [1: S = #blank(w: 31mm)], [2: S = #blank(w: 31mm)])],
    [#part("b", m: 1)[Which rows of J F tell the copies apart? #h(1fr) #blank(w: 20mm)]
     #part("c", m: 1)[How many gates does copy 1 really need? #h(1fr) #blank(w: 20mm)]])
]

#land(2)
#Q(3, parts: true)[
  It is a hot morning. A player can fall asleep standing up, and the flag stays where it was.
  #v(-0.6mm)
  #grid(columns: (1fr, auto), column-gutter: 12mm, align: (left + top, right + horizon),
    part("a", m: 3)[In which of the eight rows of J F W is S wrong now? Fill in the table.
      #block(width: 100%, above: 0.4em, below: 0.2em, breakable: false, {
        set text(size: 9.4pt)
        ruled((34mm, 32mm, 1fr), ([], [rows with a wrong S], [what happens on the court]), (
          [X asleep, flag down], [], [the game never starts], [Y asleep, flag up], [], []), row-h: 5.7mm, others: left)
      })],
    { sleeper("X", "AND", 0); h(1mm); sleeper("Y", "NOT", 1) })
  #part("b", m: 1)[In a chip, nobody sees a sleeper. Row #bits("000") gives S = 0. Why can one still be asleep? #ln(1)]
]
#Q(4, parts: true)[
  #grid(columns: (1fr, 62mm), column-gutter: 9.6mm, align: (left + top, left + top), {
    [For a practice start there is a new flag, M. One more player, with an *OR* bib, looks at M and at the flag on one wire, and passes the result on.]
    part("a", m: 3)[Which place does each wish need?
      #block(width: 100%, above: 0.4em, below: 0.2em, breakable: false, {
        set text(size: 9.4pt)
        ruled((1fr, 13mm), ([When M is up, the game can start ...], [place]), (
          [... whatever the other flags say.], [],
          [... on a wet court too, if J and F are up.], [],
          [... without J and F, if the court is dry.], []), row-h: 5.4mm)
      })]
  }, {
    five-places()
    part("b", m: 1)[Now try place 2. What happens when M is up? #ln(1)]
  })
]
#Q(5, parts: true)[
  All teams must be ready before a race, with one flag each. Here are two plans for four teams.
  #v(-0.4mm)
  #grid(columns: (auto, auto, 1fr), column-gutter: 7mm, align: left + top,
    [#caption[plan A: a chain]#chain-plan], [#caption[plan B: in pairs]#pairs-plan],
    part("a", m: 2)[Count the gates on the longest path.
      #block(width: 100%, above: 0.4em, below: 0.2em, breakable: false, {
        set text(size: 9.4pt)
        ruled((1fr,) + (10.5mm,) * 3, ([flags, or bits], ..D.q5.sizes.map(n => [#n])), ([plan A], [#D.q5.chain], [], [], [plan B], [#D.q5.pairs], [], []), row-h: 5.4mm)
      })])
  #part("b", m: 1)[On the court, a few seconds do not matter. Why does the maker of a CPU choose plan B? #ln(1)]
]

#page-end()
#land(3)
#Q(6, parts: true)[
  In Singapore, the motor of a power-assisted bicycle may help only while the pedals turn, and not at 25 km/h or more. On this one, a pulled brake lever stops it too. T: the pedals turn. V: 25 km/h or more. B: a brake lever is pulled. M: the motor helps.
  #grid(columns: (1fr, auto), column-gutter: 12mm, align: (left + top, right + bottom),
    part("a", m: 3)[Draw the diagram with NOTs and two-input ANDs. #v(0.6mm) #logic-field(("T", "V", "B"), ("M",), w: 88mm, h: 34mm)],
    bicycle)
  #part("b", m: 2)[Write a rule for the same motor with three gates or fewer. #h(1fr) M = #blank(w: 52mm)]
]
#Q(7, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 8mm, align: (left + top, right + top), {
    [The manual of an induction cooker was thrown away with the old newspapers. Only this diagram is left. C: switched on. P: a pan is on it. T: too hot inside. H: heat. B: a beep.]
    v(1mm)
    part("a", m: 1)[It heats if #blank(w: 66mm) \ #blank(w: 83mm)]
    part("b", m: 1)[It beeps if #blank(w: 66mm)]
  }, logic-circuit(D.q7, u: 0.92mm))
  #part("c", m: 1)[In one row it is switched on, but it neither heats nor beeps. Which row? #h(1fr) C P T = #blank(w: 18mm)]
  #part("d", m: 1)[Write a new rule for B, so that it beeps in that row too. #h(1fr) B = #blank(w: 52mm)]
]

#land(4)
#Q(8, parts: true)[
  A paper shredder in a school office has three sensors. P is 1 when there is paper in the slot, D is 1 when the door of the bin is shut, and F is 1 when the bin is full. The bin is ready when its door is shut and it is not full. The motor, M, runs when there is paper in the slot and the bin is ready. A warning lamp, W, is on when the door is open or the bin is full.
  #grid(columns: (96mm, 1fr), column-gutter: 9.6mm, align: left + top,
    part("a", m: 3)[Construct a logic diagram for M. #v(0.6mm) #logic-field(("P", "D", "F"), ("M",), w: 88mm, h: 30mm)],
    part("b", m: 2)[Complete the truth table. #v(0.6mm) #logic-table(D.q8, blank: D.q8.cols, h: 5.2mm)])
  #part("c", m: 2)[Explain how the diagram for M can also drive the lamp, with only one more gate. #ln(2)]
  #part("d", m: 1)[State one advantage of a circuit with fewer gates. #h(1fr) #blank(w: 70mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same circuit looks different from each flat. Knock on at least one door.])
#K(1)[This chip has four gates, all of them NAND. It is from the 1960s, and 50 years later you could still buy it new. An engineer needs #ex("Q = (A AND B) OR (C AND D)"), and puts a NAND in all three places.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, grid(columns: (auto, auto, 1fr), column-gutter: 7mm, align: horizon, chip, logic-circuit(D.door1.circuit, u: 0.86mm),
    {
      set text(size: 9.4pt)
      ruled((21mm, 1fr, 1fr, 1fr), ([A B C D], [X], [Y], [Q]), D.door1.tests.map(t => (bits(t), [], [], [])).flatten(), row-h: 5.4mm)
    }))
  Test two rows. Why is Q always right? What does a NAND make of one signal on both inputs?][#ln(2)]
#K(2)[A builder needs no drawing. A pile of slips is enough, one for each player, and a program can read it. Fill in the gaps for the start signal.
  #block(above: 0.95em, below: 1.05em, { slip-of(..D.door2.first); h(3mm); slip-gap("Y", 1); h(3mm); slip-gap("S", 2) })
  This pile has a mistake: #h(1.5mm) #D.door2.bad.map(s => slip-of(..s)).join(h(3mm)) \
  J is up, F is down. Why can nobody say what S is? How can a program find this in a million slips?][#ln(2)]

#grid(columns: (91mm, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([Two lines that cross are joined.], [A broken gate shows in every row.], [One output can feed only one gate.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(1.5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Six people stand in the sun so that one “yes” can reach the starter. In an office, this is called a meeting.]
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B1.1.4")[A line in a flowchart says what happens #blank(w: 14mm). A line in a logic diagram carries one #blank(w: 14mm).]
    M("B2.4.1")[All of n flags must be up. The longest path: O(#blank(w: 7.5mm)) in a chain, O(#blank(w: 11mm)) in pairs.]
    v(1mm)
    [*From memory:* draw the start signal.]
    v(-1.6mm)
    logic-field(("J", "F", "W"), ("S",), w: 78mm, h: 24mm)
    v(0.8mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 4mm, align: horizon,
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      { set text(size: 8.8pt); [Code #text(font: "Fira Mono", size: 8.4pt, weight: 700, F.code)]; linebreak(); [#tick-box #h(2pt) Marked on the site]; linebreak(); [Date #blank(w: 24mm)] })
  })

#sec([Lobang], [exam tips])
- Count the words NOT, AND and OR in the rule. If no gate is shared, your diagram has that many gates.
- Inputs on the left, outputs on the right, standard shapes. If a bubble is missing, it is another gate.
- Write a name on every inner wire. If the last gate goes wrong, the examiner can still see what was right.

#v(1fr)
#next-door-line[All five flats at once, and a board of lights.]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this level. The level shows all ten.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landings 1 and 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Play it out], [before question 3])[Six pupils make the chain of the start signal. Whisper to one player with a bib: “You are asleep, flag up” or “flag down”. The class sets J, F and W, and sees only the last flag. Who is asleep? Count the rows that the class needs, then let the sleeper wake up.]
    kp([Two speeds], [same flat])[*More time:* cut out paper gates and wool for the wires, and lay each diagram before drawing it. \ *Flying:* draw XOR with four NANDs and no other gate, then prove that three are too few.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
