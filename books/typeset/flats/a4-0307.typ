// Blk 4 #03-07: Genetic algorithms. Its plan is blueprint/maps/a4-0307.json. The nights, the list of chance, the walk, the two
// runs and the minutes come from code/make_a4_0307_data.py, which reads the knocks of Blk 4 (code/knocks.json).
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.7", compact: true)
#let D = json("../gen/a4-0307.json")
#let c = F.colour

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the last line of a door shares its room with the marks: it takes nearly all of it
#let rest-last = box(width: 12fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// a string of bits in a line of text
#let str-of(s) = box(mono(size: 9.4pt, s))
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// the marks of a part that stands in a grid, with the record that the build counts
#let marks-here(m) = [#plan((t: "m", m: m))#marks(m)]

// ---------- strings of bits, one under the other ----------
// heads: rows of small words over the columns, each (name, words); know: one row of numbers, in bold; rows: (name:, bits: or
// none for boxes to write in, end: what stands at the right, or none for a line to write on, cut: after which bit, flip: which
// bit gets a ring); part: after which rows a little room is left. u, h: a box; label, last: what is left and right of the boxes. In mm
#let strings-of(rows, heads: (), know: none, end-head: none, part: (), u: 6, h: 5.6, label: 15, last: 16, n: 8) = {
  let (up, room) = (4.2, 1.5)
  let top-of = heads.len() * up + if know != none { h } else { 0 }
  let high = top-of + h * rows.len() + room * part.len()
  let grey = soft-ink
  box(width: (label + n * u + last) * 1mm, height: high * 1mm, {
    let at(x, y, w, hh, al, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, box(width: w * 1mm, height: hh * 1mm, align(al + horizon, body)))
    for (i, (name, words)) in heads.enumerate() {
      at(0, i * up, label, up, left, cond(name, weight: 500, size: 7.4pt, fill: grey))
      for (k, x) in words.enumerate() { at(label + k * u, i * up, u, up, center, cond(x, weight: 500, size: 7.4pt, fill: grey)) }
    }
    if end-head != none { at(label + n * u + 2, (heads.len() - 1) * up, last - 2, up, left, cond(end-head, weight: 500, size: 7.4pt, fill: grey)) }
    if know != none {
      at(0, heads.len() * up, label, h, left, text(size: 8.4pt, weight: 600, know.at(0)))
      for (k, x) in know.at(1).enumerate() { at(label + k * u, heads.len() * up, u, h, center, text(size: 9pt, weight: 600, str(x))) }
    }
    for (r, row) in rows.enumerate() {
      let y = top-of + r * h + room * part.filter(p => p <= r).len()
      at(0, y, label, h, left, text(size: 8.4pt, weight: 600, row.name))
      let bits = row.at("bits", default: none)
      for i in range(n) {
        let one = bits != none and bits.at(i) == "1"
        place(top + left, dx: (label + i * u) * 1mm, dy: y * 1mm, rect(width: u * 1mm, height: h * 1mm, fill: if one { c.tint } else { white }, stroke: 0.6pt + concrete))
        if bits != none { at(label + i * u, y, u, h, center, mono(size: 9.6pt, weight: if one { 700 } else { 400 }, fill: if one { ink } else { grey }, bits.at(i))) }
      }
      let f = row.at("flip", default: none)
      if f != none { place(top + left, dx: (label + (f - 0.5) * u - h / 2 + 0.3) * 1mm, dy: (y + 0.3) * 1mm, circle(radius: (h / 2 - 0.3) * 1mm, stroke: 1.3pt + c.deep)) }
      let k = row.at("cut", default: none)
      if k != none { place(top + left, dx: (label + k * u) * 1mm, dy: (y - 0.5) * 1mm, line(angle: 90deg, length: (h + 1) * 1mm, stroke: 2pt + c.deep)) }
      let e = row.at("end", default: [])
      if e == none { place(top + left, dx: (label + n * u + 2) * 1mm, dy: (y + h - 0.9) * 1mm, line(length: (last - 2) * 1mm, stroke: 0.7pt + ink)) }
      else { at(label + n * u + 2, y, last - 2, h, left, text(size: 8.8pt, e)) }
    }
  })
}
#let bit-row = ([bit], range(1, 9).map(str))
#let hour-row = ([hour from], D.hours)

// ---------- the blocks on a grid of squares; the home block is dark ----------
#let walk-map(W, u: 5) = {
  let X(x) = (x + 0.75) * u
  let Y(y) = (W.up - y + 0.6) * u
  box(width: (W.across + 1.5) * u * 1mm, height: (W.up + 1.2) * u * 1mm, {
    for x in range(W.across + 1) { place(top + left, dx: X(x) * 1mm, dy: Y(W.up) * 1mm, line(angle: 90deg, length: W.up * u * 1mm, stroke: 0.6pt + concrete)) }
    for y in range(W.up + 1) { place(top + left, dx: X(0) * 1mm, dy: Y(y) * 1mm, line(length: W.across * u * 1mm, stroke: 0.6pt + concrete)) }
    for (name, (x, y)) in W.places.pairs() {
      let home = name == W.home
      place(top + left, dx: (X(x) - 3.2) * 1mm, dy: (Y(y) - 2.3) * 1mm, rect(width: 6.4mm, height: 4.6mm, radius: 0.8mm, fill: if home { ink } else { white }, stroke: 1pt + ink, inset: 0pt,
        align(center + horizon, text(size: 8.4pt, weight: 700, fill: if home { white } else { ink }, name))))
    }
  })
}

// ---------- one step of a round: what you do, the strings, and the name of the step ----------
#let card(head, body, name, h: 45.4mm) = box(width: 100%, height: h, radius: 3pt, stroke: 0.9pt + ink, clip: true, {
  place(top + left, box(width: 100%, height: 6.4mm, fill: ink, inset: (x: 3mm), align(left + horizon, text(fill: white, size: 9.4pt, head))))
  place(top + left, dy: 6.4mm, block(width: 100%, inset: (x: 3mm, top: 2mm), { set text(size: 9.2pt); set par(leading: 0.48em, spacing: 0.6em); body }))
  place(bottom + left, box(width: 100%, height: 6.4mm, fill: c.tint, stroke: (top: 0.9pt + ink), inset: (x: 3mm), align(left + horizon, text(weight: 700, size: 10pt, fill: c.deep, name))))
})
#let small-strings(rows) = strings-of(rows, end-head: [points], heads: (([], range(1, 9).map(str)),), u: 4.1, h: 4.9, label: 10.6, last: 8)
#let letters = ("A", "B", "C", "D")
#let sums(s) = [#s.heard.map(str).join(" + ") − #s.wakes × #D.waking = *#s.points*]

#let pages = flat-pages[
#opener(
  before: (("A4.1.1", [learning from points]), ("B2.4.1", [counting orders])),
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    Now Kaypoh moves under the sink, right beside the pipe. There is no socket there, and its battery lasts for four hours a night. Which four? You breed the answer: keep the best nights, mix them, change a little.
    #block(width: 100%, above: 0.9em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.6em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) Two nights get #D.guess.at(0) points and #D.guess.at(1) points. Their child takes its first hours from one of them, and the rest from the other. Can it get more points than both? #h(2mm) #pick[never] #h(3mm) #pick[sometimes] #h(3mm) #pick[always]]
    })],
  side: {
    cut-of((heard: (3, 4), suspects: ("pipe", "pump", "robot", "child", "lift", "chair", "mortar"), out: ("robot",)))
  })

#sec([Like this], [one round of breeding])
*A night is a string* of eight bits, one for each hour from 10 pm on: 1 means listen, 0 means sleep. To write an answer like this is called *encoding*. Chance makes the first four nights, A to D: the *population*. On the ceiling Kaypoh has counted the knocks of a usual night, so each night can get its points. This is the *evaluation*.
#v(-0.5mm)
#grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + horizon, left + horizon),
  card([*Points* for a night], grid(columns: (7.5mm, 1fr), row-gutter: 1.5mm,
    [*+1*], [for each knock in the hours that Kaypoh listens],
    [*−#D.waking*], [for each time that it wakes up],
    [*0*], [in all, if it listens for more than four hours]), [Fitness function], h: 37.9mm),
  strings-of(D.start.enumerate().map(((i, s)) => (name: [*#letters.at(i)*], bits: s.night, end: sums(s))), heads: (bit-row, hour-row), end-head: [points], know: ([knocks], D.knocks), label: 14.5, last: 37, h: 5.9))
#v(0mm)
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 3.6mm,
  card([*1* #h(1mm) *Choose* the two best], [
    #v(-0.6mm) #small-strings(range(2).map(i => (name: [#letters.at(i)], bits: D.start.at(i).night, end: [*#D.start.at(i).points*])))
    They become the parents, and they stay for the next round too.], [Selection]),
  card([*2* #h(1mm) *Cut* them and join the pieces], [
    #v(-0.6mm) #small-strings(D.example.cut.enumerate().map(((i, s)) => (name: [child #(i + 1)], bits: s.night, cut: D.example.after, end: [*#s.points*])))
    Both are cut after bit #D.example.after. Child 1 gets the front of the better one and the end of the other. Child 2 gets the rest.], [Crossover]),
  card([*3* #h(1mm) *Flip* a bit], [
    #v(-0.6mm) #small-strings(D.example.flips.enumerate().map(((i, s)) => (name: [child #(i + 1)], bits: s.night, flip: s.bit, end: [*#s.points*])))
    In each child one bit flips. Chance says which one.], [Mutation]))
#v(-0.4mm)
The children replace C and D. That was one *generation*. The best night had #D.start.at(0).points points. Now the best one has #calc.max(..D.example.flips.map(s => s.points)).
#tint-note([Your turn])[How many points does the night #str-of(D.turn) get? #blank(w: 22mm)]

#page-end()
#sec([Die die must know], [three facts])
+ An answer is a string. The fitness function gives it one number, and a larger number is better.
+ Selection keeps what is good, crossover mixes two strings, and mutation changes a little by chance.
+ The rule that says when to stop is called *termination*. It is decided before the first round.

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#let trace-rows = ((name: [parent 1], end: none), (name: [parent 2], end: none), (name: [child 1, cut]), (name: [child 2, cut]), (name: [child 1, flip], end: none), (name: [child 2, flip], end: none))
#let trace-grid = strings-of(trace-rows, heads: (bit-row,), know: ([knocks], D.knocks), end-head: [points], part: (2, 4), u: 5.4, h: 6, label: 19.4, last: 15)
#let ch(i, key) = [#D.chance.at(i - 1).at(key)]
#Q(1, parts: true)[
  #block(width: 100% + 9mm, {
    grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
      [*Breed on.* Do rounds 2 and 3 by hand. Chance says where to cut and which bits flip. Here is its list, so that everybody gets the same. In each round, take the two best of the four nights that are there. Parent 1 is the better one, and child 1 gets its front. Write points where there is a line.],
      { v(0.8mm); ruled((31mm, 9mm, 9mm, 9mm), ([round], [2], [3], [4]), ([cut after bit], ..(2, 3, 4).map(i => ch(i, "after")), [flip in child 1: bit], ..(2, 3, 4).map(i => ch(i, "first")), [flip in child 2: bit], ..(2, 3, 4).map(i => ch(i, "second"))), row-h: 5mm) })
    v(0.6mm)
    grid(columns: (78mm, 78mm), column-gutter: 1fr,
      ..(("a", 2), ("b", 3)).map(((l, n)) => grid(columns: (1fr, auto), row-gutter: 1mm, [(#l) #h(1mm) Round #n], marks-here(3), grid.cell(colspan: 2, trace-grid))))
  })
]
#Q(2, parts: true)[
  *Round 4 is odd.* Take the two best nights that you have after round 3.
  #part("a", m: 1)[In how many places do their strings differ? #blank(w: 20mm)]
  #part("b", m: 2)[Cut them after bit #ch(4, "after"), as the list says. Then try a cut after bit 5 instead. Which strings do you get? Why only those? #ln(2)]
  #part("c", m: 1)[Now flip, as the list says. Points of child 1 #blank(w: 18mm) #h(2mm) Points of child 2 #blank(w: 18mm)]
]
#Q(3, parts: true)[
  *Breeding without flips.* Go back to the first four nights, A to D.
  #part("a", m: 1)[At which hour does none of them listen? #blank(w: 30mm)]
  #part("b", m: 1)[Mutation is switched off. Will a child, or a child of a child, ever listen at that hour? Say why. #ln(2)]
  #part("c", m: 1)[A computer gives points to every night that there is. The best one is #str-of(D.best). How many points does it get? #blank(w: 22mm)]
  #part("d", m: 2)[Your best night after round 4 comes close to it. Which two bits still have to flip? #blank(w: 22mm) \ And how many points does it get if only one of these two flips? #blank(w: 16mm) or #blank(w: 16mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  *The gecko has eaten a line of the fitness function:* the one about more than four hours. The rest is as before, and the breeding goes on for a thousand rounds.
  #part("a", m: 2)[Which night gets the most points now? #blank(w: 42mm) #h(2mm) How many points? #rest]
  #part("b", m: 1)[The battery still lasts for four hours. When does Kaypoh fall silent in this night, and how many knocks has it counted by then? \ time #blank(w: 30mm) #h(4mm) knocks #blank(w: 30mm)]
  #part("c", m: 1)[“The breeding is broken,” says the Auntie. Is she right? Give a reason. #ln(1)]
]
#let order(w) = text(font: "Fira Mono", size: 10pt, weight: 700, w.map(str).join("  "))
#Q(5, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top), [
    *Five more blocks want a box.* You start at Blk #D.walk.home, walk to each of the five and come back to Blk #D.walk.home, always along the lines. A walk is written as an order of blocks, and shorter is better. Two walks become parents:
    #block(above: 0.9em, below: 0.7em, grid(columns: (5mm, auto, auto), column-gutter: 3mm, row-gutter: 2.6mm, align: left + horizon, ..("P", "Q").enumerate().map(((i, l)) => (strong(l), order(D.walk.orders.at(i)), [#h(2mm) #D.walk.squares.at(i) squares])).flatten()))],
    move(dx: 9mm, walk-map(D.walk, u: 4.9)))
  #part("a", m: 2)[Cut both after the second block. Write down the child that has the front of P and the end of Q. What is wrong with this child? #ln(2)]
  #part("b", m: 1)[Here is a better way to join them. Keep the front of P. Then go through the whole of Q from the left, and add each block that is not in the walk yet. #rest]
  #part("c", m: 2)[How long is the new walk, in squares? Show how you counted. #ln(1)]
  #part("d", m: 1)[A walk has no bits to flip. Which small change, made by chance, gives another walk that works? #ln(1)]
]
#Q(6, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top), [
    *Where was the cut?* E and F are two other nights. Each child got the front of E and the end of F. Then one of its bits flipped.
    #part("a", m: 2)[Child 1: where was the cut, and which bit flipped? \ cut after bit #blank(w: 14mm) #h(3mm) flipped: bit #blank(w: 14mm)]],
    move(dx: 9mm, strings-of(((name: [E], bits: D.others.E), (name: [F], bits: D.others.F), ..D.others.kids.enumerate().map(((i, s)) => (name: [child #(i + 1)], bits: s))), heads: (bit-row,), part: (2,), label: 13, last: 0)))
  #part("b", m: 2)[Child 2: there are two places where the cut may have been. Which two? Why can nobody tell which one it was? #ln(2)]
]

#page-end()
#land(3)
#Q(7)[
  *Three jobs for breeding.* A *candidate* is one possible answer. Fill in the empty boxes. The first row shows how.
  #block(above: 0.6em, below: 0.3em, ruled((54mm, 31mm, 1fr, 31mm), ([the job], [one candidate is], [points for], [a small change]), (
    [When should Kaypoh listen?], [eight bits, one for each hour], [knocks that it counts, and less for waking up], [one bit flips],
    [The nose of a fast train: a sharp one makes less noise when the train leaves a tunnel. A short one leaves more room for passengers.], [numbers that describe the shape of the nose], [], [],
    [A hearing aid with twelve settings. Only the person who wears it can say how well it sounds.], [], [], [one setting moves a little],
    [A volleyball league: each of eight teams plays each other team once. Nobody can play twice on one evening.], [an evening for each of the 28 matches], [], []), lefts: (0, 1, 2, 3), row-h: (10mm, 19mm, 15mm, 19mm)))
]
#Q(8)[
  *Is breeding the right tool?* Write yes or no, and say why. Each row earns its mark with the reason.
  #block(above: 0.6em, below: 0.3em, ruled((7mm, 74mm, 15mm, 1fr), ([], [the job], [yes or no], [why]), (
    [A drill makes 300 holes in a metal plate. In which order does it move the least?],
    [Which of 500 boxes is the heaviest?],
    [You forgot the four digits of your own lock. Which number opens it?],
    [37 tickets cost \$14 each. What do they cost together?],
    [At which angles must 24 loudspeakers hang, so that every row of a concert hall hears well?]).enumerate().map(((i, x)) => (strong(str(i + 1)), x, [], [])).flatten(), lefts: (1,), row-h: 10.4mm))
]
#Q(9, parts: true)[
  *One program, started twice.* A post boat leaves the harbour, stops at #D.boat.islands islands and comes back. To find the shortest way is a *travelling salesperson problem*. There are about #D.boat.billions billion orders, and a genetic algorithm looks for a short one.
  #block(above: 0.6em, below: 0.5em, ruled((47mm, 19mm, 19mm, 19mm, 19mm, 19mm), ([shortest way so far, in km, after], ..D.boat.after.map(r => [#r rounds])), D.boat.runs.enumerate().map(((i, row)) => ([run #(i + 1)], ..row.map(x => [#x]))).flatten(), row-h: 5mm))
  #part("a", m: 1)[“One of the two runs must be broken. The same program has to give the same answer.” Is that right? Give a reason. #rest]
  #part("b", m: 1)[Which run looks better after 100 rounds? #blank(w: 20mm) #h(2mm) And after 400 rounds? #blank(w: 20mm)]
  #part("c", m: 1)[In the last 200 rounds run 2 has found nothing shorter. May the captain write “The shortest way is #D.boat.runs.at(1).last() km”? Give a reason. #rest]
  #part("d", m: 1)[“Then we start it ten more times and take the shortest of all.” Like that also can? Say why. #ln(1)]
]

#page-end()
#let B = D.boomerangs
#Q(10, parts: true)[
  *Who may have children?* A club breeds boomerangs. A string holds the shape, somebody cuts it from wood, and its points say how well it comes back: #("A", "B", "C", "D").map(x => [#x #B.points.at(x)]).join(", ").
  #part("a", m: 2)[*Roulette wheel selection:* each boomerang has as many fields on a wheel as it has points, #B.fields in all. About how often does each one come up in 100 turns? \ #("A", "B", "C", "D").map(x => [#x #blank(w: 17mm)]).join(h(4mm))]
  #part("b", m: 1)[Fields #B.first.at(0).at(0) to #B.first.at(0).at(1) belong to A, #B.first.at(1).at(0) to #B.first.at(1).at(1) to B, and so on. The wheel stops at #B.stops.at(0), then at #B.stops.at(1). Who are the parents? #rest]
  #part("c", m: 1)[*Tournament selection:* chance draws two of the four, and the better one becomes a parent. Can D ever become a parent in this way? #blank(w: 20mm) #h(2mm) Can it on the wheel? #blank(w: 20mm)]
  #part("d", m: 1)[The plainest way is to take the two best every time. Why can it help to let a weak one in now and then? #ln(1)]
]

#land(4)
#let W = D.wash
#Q(11, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top),
    [A factory makes crayons with one machine. Every day the machine makes each of 20 colours once. Between two colours it has to be washed. From light to dark this is quick, and from dark to light it takes long. A genetic algorithm looks for a good order.],
    move(dx: 9mm, { set align(left); text(size: 8.6pt)[Minutes of washing between two of the colours:]; v(-1.6mm)
      ruled((22mm, 14mm, 14mm, 14mm, 14mm), ([from #sym.arrow.b #h(1mm) to #sym.arrow.r], ..W.colours), W.colours.enumerate().map(((i, x)) => (x, ..W.minutes.at(i).map(m => if m == none { [] } else { [#m] }))).flatten(), row-h: 4.8mm) }))
  #part("a", m: 1)[State what one candidate solution is in this case. #lines(1, gap: 6.4mm)]
  #part("b", m: 2)[Calculate the minutes of washing for the order #W.orders.at(0).join(", "), and for the order #W.orders.at(1).join(", "). #lines(2, gap: 6.4mm)]
  #part("c", m: 2)[Outline a fitness function for this factory. #lines(2, gap: 6.4mm)]
  #part("d", m: 2)[Two orders are cut after the tenth colour, and their ends change places. Explain why a child may be useless to the factory, and how this can be avoided. #lines(2, gap: 6.4mm)]
  #part("e", m: 3)[Describe how selection, crossover and mutation lead from one generation to the next. #lines(3, gap: 6.4mm)]
  #part("f", m: 2)[After some hours the program gives out an order with 205 minutes. Discuss whether the factory should go on searching. #lines(2, gap: 6.4mm)]
]

#page-end()
#let R = D.run
#let T = D.tour
#sec([Knock next door], [other points of view], note: [Knock on at least two doors.])
#K(2)[A run starts with #R.strings strings and breeds #R.rounds rounds. The two best always stay and keep their points. To work out the points of one string takes half a second. \ How many strings get points at the start? #blank(w: 24mm) #h(2mm) And in each round? #rest \ How long does it take to work out the points of the whole run? #rest \ Eight cores share the work. How? Why is that possible? #rest-last]
#K(5)[A firm checks the fire extinguishers of #T.buildings buildings, and a program breeds the tour. The shortest one after #T.after.map(str).join(", ", last: " and ") rounds: #T.km.map(str).join(", ", last: " and ") km. \ Write two rules by which the program could stop by itself. #rest \ “Stop at the shortest tour of all,” says the boss. Why can it not? #rest-last]
#K(7)[Berlin, June 1964. Students look for a good shape for a plate with hinges in a stream of air. Their rule: change all angles a little, by chance. If it is no worse, keep it. Otherwise go back. \ Which step of your breeding is “change a little, by chance”? #rest \ And which one is “if it is no worse, keep it”? #rest \ Which of your steps is missing, and why could they not have it? \ #rest-last]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([The best of this round is the best there is.], [A flip is a fault. Switch it off.], [Two good walks, cut and joined, make a good walk.], line-gap: 7.4mm, gap: 1.5em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Name the thing of the case: not “a solution”, but “a list of eight hours”.],
      [A fitness function gives one number. Say what makes it larger, and what makes it smaller.],
      [Three steps, three marks: for each one say what goes in and what comes out.])
    v(2mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[“Keep the best, mix them, change a little,” reads the Auntie. “That is how my mother made sambal.”]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.2.1")[How many different strings of eight bits are there? #blank(w: 24mm)]
    v(0.6mm)
    M("B2.4.1")[In how many orders can you visit five blocks? #blank(w: 24mm)]
    v(0.6mm)
    M("B2.1.2")[`s` holds the text `MARBLES`. What is `s[:3] + s[4:]` in Python, or `s.substring(0, 3) + s.substring(4)` in Java? #blank(w: 34mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[Pipe or person? One small sum decides.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the guess, the worked example, Landing 1. Check round 2 together before anybody does round 3.
      + Lesson 2: Landing 2, and question 10.
      + Homework: questions 7 to 9, and one door.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [a race of two families])[Each of you makes four nights with a coin: heads is 1. Breed three rounds. A die says where to cut, and a second throw says which bit flips in both children. Whose best night has more points?]
    kp([Also can], [more than one right answer])[Question 5(d): any change after which every block is still visited once. Question 11(c): there is more than one way to turn minutes into points.]
    kp([Two speeds], [same flat])[*Short of time:* questions 1 to 3, 5, 8 and 11. \ *Flying:* show without a computer that no night gets more points than the one in question 3(c).]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).filter(x => x != "our own programs, on GitHub").dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
