// DRAFT (w152) of the two learner pages of the problem set of Level 4 in Blk 3 (A3.4, HL only). It states no answers.
#import "../tables.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A3.4")
#let c = P.colour
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
#let rows(columns: (), rows: (), align: left + horizon, ..cells) = block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: columns, rows: rows, align: align, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..cells)))
#let tick = count-box.with(w: 13mm, h: 5.4mm)

// ---------- the map: a grid of 50 m, a canal, eight homes and a canteen ----------
#let homes = (A: (1, 5), B: (2, 3), C: (1, 1), D: (11, 5), E: (12, 4), F: (6, 2), G: (8, 3), H: (12, 0))
#let days = (A: 2, B: 8, C: 19, D: 4, E: 24, F: 10, G: 13, H: 15)
#let map(s: 8.3) = {
  let (w, h) = (13.4 * s, 6 * s)
  let X(x) = (x + 0.7) * s * 1mm
  let Y(y) = (5.5 - y) * s * 1mm
  let at(x, y, body) = place(top + left, dx: x, dy: y, body)
  let small(t, fill: soft-ink) = cond(t, weight: 700, size: 7pt, fill: fill, track: 0.06em)
  box(width: w * 1mm, height: (h + 4.4) * 1mm, {
    at(0mm, 0mm, rect(width: w * 1mm, height: h * 1mm, fill: pale, stroke: 0.8pt + ink))
    for x in range(13) { at(X(x), 0mm, line(angle: 90deg, length: h * 1mm, stroke: 0.4pt + concrete)) }
    for y in range(6) { at(0mm, Y(y), line(length: w * 1mm, stroke: 0.4pt + concrete)) }
    at(X(7) - 1.1mm, 0mm, rect(width: 2.2mm, height: h * 1mm, fill: rgb("#a9cfe6"), stroke: none))
    at(X(7) - 5.2mm, h * 1mm - 9mm, rotate(-90deg, reflow: true, small([CANAL], fill: rgb("#2b6a8c"))))
    at(1.2mm, h * 1mm + 1.2mm, small([TOWN WEST])); at(0mm, h * 1mm + 1.2mm, box(width: w * 1mm, align(right, small([TOWN EAST ]))))
    // the canteen where E works
    at(X(3) - 1.7mm, Y(0) - 1.7mm, rect(width: 3.4mm, height: 3.4mm, fill: white, stroke: 1pt + ink))
    at(X(3) + 2.8mm, Y(0) - 3.6mm, small([E WORKS HERE]))
    for (k, p) in homes.pairs() {
      at(X(p.at(0)) - 2.3mm, Y(p.at(1)) - 2.3mm, circle(radius: 2.3mm, fill: c.tint, stroke: 1pt + ink, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7.6pt, top-edge: "cap-height", bottom-edge: "baseline", k))))
    }
    // the scale: three squares
    at(X(4), h * 1mm + 2.6mm, line(length: 3 * s * 1mm, stroke: 1pt + ink))
    for k in range(4) { at(X(4) + k * s * 1mm, h * 1mm + 1.8mm, line(angle: 90deg, length: 1.6mm, stroke: 1pt + ink)) }
    at(X(7) + 1.6mm, h * 1mm + 1.2mm, small([150 m]))
  })
}

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 52mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*A mosquito carries dengue fever from one person to the next.* Two people who fall ill within 14 days, and live or work within 150 m of each other, are linked. Linked cases form a cluster, and then helpers look for still water in the homes there. The 14 days and the 150 m are real. Towns, cases and all other numbers are invented. The questions come from Level 4.],
  notice([On a flowerpot], turn: -1deg)[No vacancy. No swimming. \ No eggs.])
#v(0.8mm)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, right + top),
  map(),
  table-of((name: "Patient", sub: "days in March", size: 8, cols: ("_patient", "ill_since", "home"), rows: homes.keys().map(k => (k, days.at(k), if homes.at(k).at(0) < 7 { "Town West" } else { "Town East" })))))

#Q(1)[
  #near("a", m: 2)[Find the two clusters by the homes on the map. The larger one has #tick(w: 11mm) cases: #dotted(w: 34mm)#h(1pt), and the other one has #tick(w: 11mm) cases: #dotted(w: 24mm)#h(1pt).]
  #near("b", m: 1)[D and E are neighbours. Why are they not a cluster? #dotted()]
  #near("c", m: 1)[Two cases of one cluster live more than 150 m apart. Which two, and why are both in it? #linebreak() #dotted()]
  #near("d", m: 1)[E works at the canteen. With places of work, the larger cluster has #tick(w: 11mm) cases. Why? #linebreak() #dotted()]
]

#Q(2)[
  A clinic, a hospital and a laboratory report the same patient. Nobody cleans the three reports before they are loaded, and the map shows a new cluster of three in Blk 41.
  #rows(columns: (28mm, 30mm, 40mm, 1fr), rows: (auto,) + (5mm,) * 3 + (7.4mm,),
    ..thead([from], [case_no], [ill_since], [home]),
    [the clinic], mono(size: 8.8pt)[WX-204], mono(size: 8.8pt)[2027-03-15], mono(size: 8.8pt)[Blk 41],
    [the hospital], mono(size: 8.8pt)[WX204], mono(size: 8.8pt)[15/3/27], mono(size: 8.8pt)[41],
    [the laboratory], mono(size: 8.8pt)[wx 204], mono(size: 8.8pt)[03/15/2027], mono(size: 8.8pt)[BLK 41],
    [*one clean row*], [], [], [])
  #near("a", m: 1)[Why does this cluster not exist? #dotted()]
  #near("b", m: 2)[Fill in the clean row, and write a rule for each column that turns all three reports into it. #linebreak() #dotted() #linebreak() #dotted()]
  #near("c", m: 1)[Another report of the laboratory says 03/04/2027. Which day is that, and how do you know? #linebreak() #dotted()]
]
#page-end()

#Q(3)[
  #grid(columns: (1fr, 74mm), column-gutter: 6mm, align: (left + top, right + top),
    [New cases in a region of three towns, week by week. The leaders of the region see only the last line, with the sums.],
    table(columns: (18mm,) + (14mm,) * 4, rows: (auto,) + (5.2mm,) * 3 + (7mm,), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
      ..thead([town], [week 9], [week 10], [week 11], [week 12]),
      [West], [16], [12], [8], [4], [East], [10], [10], [9], [9], [Hill], [2], [4], [8], [16],
      [*all*], tick(w: 11mm), tick(w: 11mm), tick(w: 11mm), tick(w: 11mm)))
  #near("a", m: 1)[Fill in the sums. What do the leaders think? #dotted()]
  #near("b", m: 2)[Which operation takes them from the sums to the towns, and what do they see then? #linebreak() #dotted()]
  #near("c", m: 1)[Hill and West go on as before, and East stays at 9. In week 13, the sum is #tick()#h(1pt).]
]

#Q(4)[
  Helpers look into 200 homes in clusters. In 16 of them, they find still water. A program that looks for rules in these data reports: “If a home has still water, it is in a cluster. Confidence: 100%.”
  #near("a", m: 1)[Why must the program find 100% here? #dotted()]
  #near("b", m: 1)[Then helpers look into 200 homes outside the clusters, too, and find still water in 14. Over all 400 homes, the confidence of the rule is #tick() % (to the nearest whole number).]
  #near("c", m: 1)[Compare this with a home that you pick without looking. What does the rule tell you now? #linebreak() #dotted()]
  #near("d", m: 1)[“So still water does no harm.” Why do the data not show that? #dotted()]
]

#Q(5)[
  Each town has its own machine. The gecko cuts the cases at the canal: homes in the west go to one machine, homes in the east to the other. Each machine looks for clusters in its own cases.
  #near("a", m: 1)[Which cluster on the map does neither machine find? #dotted()]
  #near("b", m: 2)[For clusters by home, which cases must each machine also hold? Write a rule, and name them. #linebreak() #dotted() #linebreak() #dotted()]
  #near("c", m: 1)[The line between the machines is cut for a day. Both go on working. What may be wrong? #linebreak() #dotted()]
]

#Q(6, parts: false)[
  *Evaluate* the decision to show every cluster on a public map, with its blocks and its cases. #lines(5, gap: 6.4mm)
]

#sec([Double confirm], [check yourself], note: [Colour a flat’s window when its questions are right.])
#grid(columns: (60mm, 1fr, auto), column-gutter: (4mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. All nine make *#P.box_totals.all*.],
  windows(w: 17mm, h: 9mm, gap: 2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)] },
    rect(width: 13.5mm, height: 13.5mm, stroke: 0.5pt + concrete, text(size: 6pt)[QR])))
#v(1fr)
#next-floor(slim: true)[There, a machine learns from the rows.]
]
