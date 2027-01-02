// The problem set of Level 4 in Blk 3 (A3.4, HL only): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a3-04.json, and the map, the tables and the numbers come from code/make_a3_04_party_data.py
// (model: code/near_and_soon.py). Nobody is to blame for a mosquito: no sentence says who brought the fever, and none calls a
// home dirty. A booklet imports this file and places `pages` and `key`.
#import "../tables.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A3.4")
#let D = json("../gen/a3-04-party.json")
#let c = P.colour
#let (inside, outside) = (D.looked.inside, D.looked.outside)
// what the sentences of the pages say in words, and what the picture takes for granted
#assert(D.reports.len() == 3 and D.cases.len() == 3 and D.weeks == (9, 10, 11, 12) and D.cases.East.last() == 9 and D.near == 3 * D.square and D.another == "03/04/2027", message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
// both pages are full, so the parts stand a little closer together than in a flat
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
#let tick = count-box.with(w: 13mm, h: 5.4mm)

// ---------- the map: squares of 50 m, a canal, eight homes and the canteen ----------
#let map(s: 8.3) = {
  let (w, h) = (13.4 * s, 6 * s)
  let X(x) = (x + 0.7) * s * 1mm
  let Y(y) = (5.5 - y) * s * 1mm
  let at(x, y, body) = place(top + left, dx: x, dy: y, body)
  let small(t, fill: soft-ink) = cond(t, weight: 700, size: 7pt, fill: fill, track: 0.06em)
  let canal = D.canal
  box(width: w * 1mm, height: (h + 4.4) * 1mm, {
    at(0mm, 0mm, rect(width: w * 1mm, height: h * 1mm, fill: pale, stroke: 0.8pt + ink))
    for x in range(13) { at(X(x), 0mm, line(angle: 90deg, length: h * 1mm, stroke: 0.4pt + concrete)) }
    for y in range(6) { at(0mm, Y(y), line(length: w * 1mm, stroke: 0.4pt + concrete)) }
    at(X(canal) - 1.1mm, 0mm, rect(width: 2.2mm, height: h * 1mm, fill: rgb("#a9cfe6"), stroke: none))
    at(X(canal) - 5.2mm, h * 1mm - 9mm, rotate(-90deg, reflow: true, small([CANAL], fill: rgb("#2b6a8c"))))
    at(1.2mm, h * 1mm + 1.2mm, small([TOWN WEST])); at(0mm, h * 1mm + 1.2mm, box(width: w * 1mm, align(right, small([TOWN EAST ]))))
    // where somebody works
    for (k, p) in D.work.pairs() {
      at(X(p.at(0)) - 1.7mm, Y(p.at(1)) - 1.7mm, rect(width: 3.4mm, height: 3.4mm, fill: white, stroke: 1pt + ink))
      at(X(p.at(0)) + 2.8mm, Y(p.at(1)) - 3.6mm, small([#k WORKS HERE]))
    }
    for (k, p) in D.homes.pairs() {
      at(X(p.at(0)) - 2.3mm, Y(p.at(1)) - 2.3mm, circle(radius: 2.3mm, fill: c.tint, stroke: 1pt + ink, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7.6pt, top-edge: "cap-height", bottom-edge: "baseline", k))))
    }
    // the scale: as many squares as the rule needs
    let n = calc.quo(D.near, D.square)
    at(X(canal - n), h * 1mm + 2.6mm, line(length: n * s * 1mm, stroke: 1pt + ink))
    for k in range(n + 1) { at(X(canal - n) + k * s * 1mm, h * 1mm + 1.8mm, line(angle: 90deg, length: 1.6mm, stroke: 1pt + ink)) }
    at(X(canal) + 1.6mm, h * 1mm + 1.2mm, small([#D.near m]))
  })
}

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 52mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*A mosquito carries dengue fever from one person to the next.* Two people who fall ill within #D.days days, and live or work within #D.near m of each other, are linked. Linked cases form a cluster, and helpers look for still water in its homes, because this mosquito breeds in it. All of that is real. Towns, cases and all other numbers are invented. The questions come from Level 4.],
  notice([On a flowerpot], turn: -1deg)[No vacancy. No swimming. \ No eggs.])
#v(0.8mm)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, right + top), map(), table-of(D.patient + (size: 8)))

#Q(1)[
  #near("a", m: 2)[Use the homes only, and find the two clusters on the map. The larger one has #tick(w: 11mm) cases: #dotted(w: 34mm)#h(1pt), and the other one has #tick(w: 11mm) cases: #dotted(w: 24mm)#h(1pt).]
  #near("b", m: 1)[D and E are neighbours. Why are they not a cluster? #dotted()]
  #near("c", m: 1)[Two cases of one cluster live more than #D.near m apart. Which two, and why are both in it? #linebreak() #dotted()]
  #near("d", m: 1)[E works at the canteen. With places of work, the larger cluster has #tick(w: 11mm) cases. Why? #linebreak() #dotted()]
]

#Q(2)[
  A clinic, a hospital and a laboratory each send a report. Nobody cleans the three reports before they are loaded, and the map shows a new cluster of three in Blk 41.
  #block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: (28mm, 30mm, 40mm, 1fr), rows: (auto,) + (5mm,) * 3 + (7.4mm,), align: left + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
    ..thead([from], [case_no], [ill_since], [home]),
    ..D.reports.map(r => ([#r.first()], ..r.slice(1).map(x => mono(size: 8.8pt, x)))).flatten(),
    [*the clean row*], [], [], [])))
  #near("a", m: 1)[Why does this cluster not exist? #dotted()]
  #near("b", m: 2)[Fill in the clean row, and write a rule for each column that makes it from any of the reports. #linebreak() #dotted() #linebreak() #dotted()]
  #near("c", m: 1)[Another report of the laboratory says #D.another. Which day is that, and how do you know? #linebreak() #dotted()]
]
#page-end()

#Q(3)[
  #grid(columns: (1fr, 74mm), column-gutter: 6mm, align: (left + top, right + top),
    [New cases in a region of three towns, week by week. The leaders of the region see only the last line, with the sums.],
    table(columns: (18mm,) + (14mm,) * 4, rows: (auto,) + (5.2mm,) * 3 + (7mm,), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
      ..thead([town], ..D.weeks.map(w => [week #w])),
      ..D.cases.pairs().map(((town, cases)) => ([#town], ..cases.map(n => [#n]))).flatten(),
      [*all*], ..([#tick(w: 11mm)],) * D.weeks.len()))
  #near("a", m: 1)[Fill in the sums. What do the leaders think? #dotted()]
  #near("b", m: 2)[Which operation takes them from the sums to the towns, and what do they see then? #linebreak() #dotted()]
  #near("c", m: 1)[Hill and West go on as before, and East stays at #D.cases.East.last(). In week 13, the sum is #tick()#h(1pt).]
]

#Q(4)[
  Helpers look into #inside.at(0) homes in clusters. In #inside.at(1) of them, they find still water. A program that looks for rules in these data reports: “If a home has still water, it is in a cluster. Confidence: 100%.”
  #near("a", m: 1)[Why must the program find 100% here? #dotted()]
  #near("b", m: 1)[Then helpers look into #outside.at(0) homes outside the clusters, too, and find still water in #outside.at(1). Over all #(inside.at(0) + outside.at(0)) homes, the confidence of the rule is #tick() % (to the nearest whole number).]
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
  *Evaluate* the decision to put every cluster on a public map, with its blocks and number of cases. #lines(5, gap: 6.4mm)
]

#sec([Double confirm], [check yourself], note: [Colour a flat’s window when its questions are right.])
#grid(columns: (60mm, 1fr, auto), column-gutter: (4mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. All #in-words.at(P.questions.fold(0, (n, x) => n + x.boxes.hl)) make *#P.box_totals.all*.],
  windows(w: 17mm, h: 9mm, gap: 2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[Trees, and all four levels.]
]

#let key = key(
  intro: [The mixed review of Level 4. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [with care])[
      + HL only, after Level 4, with its pages closed. A ruler helps in question 1.
      + Somebody in the room may have had dengue fever. Nobody is to blame for a mosquito.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [in Singapore])[The National Environment Agency shows the clusters on a public map, which is brought up to date every day. Two cases within #D.days days and #D.near m are enough, at home or at work. The mosquito breeds in clean water that stands still, and as much as a 20-cent coin is enough.],
    kp([New here], [Q1])[A cluster is a chain, and not a circle round one point. Ask: which one person holds this chain together? Who would be in no cluster without this person?]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ])] }),
)
