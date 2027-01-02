// The problem set of Level 3 in Blk 4 (A4.3, HL only): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a4-03.json, and the jars, the picture and the numbers come from code/make_a4_03_party_data.py
// (model: code/can_tahan.py). Nobody is laughed at for what they can stand, nobody is dared to eat anything, and an allergy
// is a line on the jar and never a guess. A booklet imports this file and places `pages` and `key`.
#import "../learning.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A4.3")
#let D = json("../gen/a4-03-party.json")
#let c = P.colour
#let T = D.test
// what the sentences of the pages say in words
#assert(D.jars.len() == 16 and D.later.len() == 4 and D.tasters == 5 and D.glasses.chilli.len() == 5 and D.glasses.slope == 1 and D.breed.bits == 8 and T.stand + T.cannot == 50, message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen")
#let boxes = P.questions.fold(0, (n, x) => n + x.boxes.hl)
#let dotted(w: 1fr) = box(width: w, height: 5.6mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
// both pages are full, so the parts stand a little closer together than in a flat
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
#let tick = count-box.with(w: 11.5mm, h: 5.2mm)
#let says(x) = if x == "?" [*?*] else if x == "can" [can tahan] else [*cannot*]

// the slips: two blocks of eight lines side by side
#let slips = {
  let half(rows) = table(columns: (6.4mm, 9.4mm, 9.4mm, 8.6mm, 16mm), rows: (auto,) + (4.15mm,) * rows.len(), align: (x, y) => (if x == 4 { left } else { center }) + horizon, inset: (x: 2.4pt, y: 1.4pt), stroke: grey-lines,
    ..thead([jar], [chilli], [sugar], [also], [verdict]),
    ..rows.map(((n, chilli, sugar, also, said)) => ([*#n*], [#chilli], [#sugar], if also == "?" [*?*] else [#also.clusters().join([ ])], says(said))).flatten())
  set text(size: 8.4pt)
  grid(columns: (auto, auto), column-gutter: 5mm, half(D.jars.slice(0, 8)), half(D.jars.slice(8)))
}

#let pages = party-pages[
#place(top + right, dy: 2.5mm, block(width: 50mm, align(left, notice([On the lid of jar 11], turn: -1deg)[“Not hot one.” (the cook)])))
#title-block()
#v(1.6mm)
#grid(columns: (1fr, 59mm), column-gutter: 5mm, align: (left + top, left + top),
  {
    [*Sambal is a paste of pounded chillies.* Sixteen kitchens of one estate bring a jar each. Its slip says how many spoons of chilli and of sugar are in it, and what else: *B* belacan, a paste of shrimps, *L* lime, *T* tamarind. Five tasters try jar after jar. What most of them say is the verdict: *can tahan*, we can stand it, or *cannot*. Jars 13 to 16 are still closed. All of it is invented. The questions come from Level 3.]
    v(0.4mm)
    slips
  },
  dots-of(D.plot))

#Q(1)[
  Somebody counted the glasses of water at five jars. The computer’s line: glasses = chilli + #D.glasses.start.
  #v(-0.6mm)
  #grid(columns: (84mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    pad(left: 6mm, table(columns: (38mm,) + (1fr,) * 5, rows: (5.1mm,) * 4, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3pt, y: 1.6pt), stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..([spoons of chilli], ..D.glasses.chilli.map(x => [#x])).map(x => table.cell(fill: pale, x)),
      [glasses of water], ..D.glasses.drunk.map(x => [#x]),
      [error: glasses \u{2212} line], [], [], [], [], [],
      [the error, squared], [], [], [], [], [])),
    near("a", m: 2)[Fill in both rows. The squares add up to #tick()#h(1pt). With the mean, #D.glasses.mean, in place of the line they make #D.glasses.around. So R² is #dotted(w: 13mm)#h(1pt).])
  #near("b", m: 1)[A neuron can work out the same line. Its weight is then #tick() and its bias #tick()#h(1pt).]
  #near("c", m: 1)[For a jar with #D.glasses.far spoons of chilli, the line says #(D.glasses.far * D.glasses.slope + D.glasses.start) glasses. Why should nobody believe it? #linebreak() #dotted()]
]

#Q(2)[
  The nearest jars with a verdict vote on jars 13 to 16, by chilli and sugar. Then the tasters try them.
  #v(-0.6mm)
  #grid(columns: (106mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    pad(left: 6mm, table(columns: (9mm, 28mm, 21mm, 21mm, 1fr), rows: (auto,) + (5mm,) * 4, align: (x, y) => (if x == 0 { center } else { left }) + horizon, inset: (x: 3pt, y: 1.6pt), stroke: grey-lines,
      ..thead([jar], [three nearest jars], [k = 1 says], [k = 3 says], [the tasters say]),
      ..D.later.map(((n, said)) => ([*#n*], [], [], [], says(said))).flatten())),
    near("a", m: 2)[Fill in the table. #linebreak() k = 1 is right #tick(w: 9mm) times, #linebreak() k = 3 is right #tick(w: 9mm) times.])
  #near("b", m: 1)[The tasters tried jar 12 straight after jar 11. Why do you doubt its verdict? #linebreak() #dotted()]
  #near("c", m: 1)[With which k does jar 12 do more harm, and why? #dotted()]
  #near("d", m: 1)[You take the better k. Which jars can now test it fairly? #dotted()]
]

#Q(3, parts: false)[
  #table(columns: (80mm, 9mm, 12mm, 1fr), rows: (auto,) + (7.6mm,) * 4, align: (x, y) => (if x in (1, 2) { center } else { left }) + horizon, inset: (x: 3pt, y: 1.6pt), stroke: grey-lines,
    ..thead([is this possible?], [can], [cannot], [because]),
    ..([One neuron learns to get jars 1 to 11 right.], [With longer training it gets all twelve right.], [Filters find a chilli anywhere on a photo.], [A better model finds out what else is in jar 14.]).map(t => (t, tick-box, tick-box, [])).flatten())
]
#page-end()

#Q(4)[
  By chilli and sugar, a program makes two groups of the jars. Group 2: jars #D.second.slice(0, -1).map(str).join(", ") and #D.second.last().
  #near("a", m: 1)[Work out the centre of group 2: chilli #tick()#h(1pt), sugar #tick()#h(1pt).]
  #near("b", m: 1)[A helper puts a sign on group 2: “cannot”. Why could the program not write this sign itself? #linebreak() #dotted()]
  #near("c", m: 2)[Is the sign any good? Compare it with another rule, on jars 1 to 12.]
  #block(above: 0.4em, below: 0.5em, width: 100%, pad(left: 6mm, table(columns: (1fr, 36mm, 30mm), rows: (auto,) + (6.9mm,) * 2, align: left + horizon, inset: (x: 4pt, y: 1.6pt), stroke: grey-lines,
    ..thead([the rule], [confidence, whole number], [lift, one decimal]),
    [If a jar is in group 2, then “cannot”.], [#tick(h: 4.8mm)#h(1.5pt)%], [],
    [If there is belacan in it, then there is lime in it.], [#tick(h: 4.8mm)#h(1.5pt)%], [])))
  #near("d", m: 1)[Which rule tells you nothing new? How do you see it? #dotted()]
  #near("e", m: 1)[For the groups, k = 2 is fine. Why is k = 2 a bad choice for the votes in question 2? #linebreak() #dotted()]
]

#Q(5)[
  Two programs look for a jar that many people like. Points tell them how well they do. Program A hands each visitor a spoon from a jar of its choice. Program B breeds recipes: eight bits say which of eight things go in, and each new recipe is cooked and tasted. The gecko gives one point for each glass of water that a visitor drinks, because glasses are easy to count.
  #near("a", m: 2)[In the end, program A #dotted() #linebreak() and program B #dotted()]
  #near("b", m: 1)[Write a better rule for the points. #dotted()]
  #near("c", m: 1)[For one visitor in ten, A picks a jar by chance. What may it miss without this? #linebreak() #dotted()]
  #near("d", m: 1)[B cooks #D.breed.new new recipes in each of #D.breed.rounds rounds: #tick() pots. There are #tick() strings of eight bits.]
]

#Q(6)[
  Two models were tested on 50 new jars: #T.stand that the tasters can stand, and #T.cannot that they cannot.
  #block(above: 0.5em, below: 0.4em, width: 100%, pad(left: 6mm, table(columns: (28mm, 21mm, 21mm, 27mm, 17mm, 1fr, 1fr), rows: (auto,) + (6.9mm,) * 2, align: left + horizon, inset: (x: 3pt, y: 1.6pt), stroke: grey-lines,
    ..thead([], [rightly said “cannot”], [wrongly said “cannot”], [right on the jars it learned from], [a cook can read why], [accuracy], [recall for “cannot”]),
    [tree], [#T.tree.at(0)], [#T.tree.at(1)], [#T.learned.tree%], [yes], [#tick(w: 10mm, h: 4.8mm)#h(1.5pt)%], [#tick(w: 10mm, h: 4.8mm)#h(1.5pt)%],
    [neural network], [#T.network.at(0)], [#T.network.at(1)], [#T.learned.network%], [no], [#tick(w: 10mm, h: 4.8mm)#h(1.5pt)%], [#tick(w: 10mm, h: 4.8mm)#h(1.5pt)%])))
  #near("a", m: 2)[*Calculate* the accuracy and the recall on the 50 new jars.]
  #near("b", m: 4)[Next year, a model will print “can tahan” or “cannot” on every lid. *Recommend* one of the two. #lines(5, gap: 7mm)]
]

#sec([Double confirm], [check yourself], note: [Colour a flat’s window when its questions are right.])
#grid(columns: (42mm, 1fr, auto), column-gutter: (3mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. All #in-words.at(boxes) make *#P.box_totals.all*.],
  windows(w: 8.8mm, h: 7mm, gap: 1.7mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[There, the box writes a letter.]
]

#let key = key(
  intro: [The mixed review of Level 3. No question says which flat it is from.],
  notes: grid(columns: (1.1fr, 1.2fr, 0.8fr), column-gutter: 6mm, align: left + top,
    kp([Run it], [with care])[
      + HL only, pages of Level 3 closed.
      + Nobody has to taste anything. If somebody brings jars, ask about allergies first.
      + Add up the boxes before marking.
    ],
    kp([For real], [how hot is hot?])[In 1912 Wilbur Scoville let tasters try chilli in more and more sugar water, until they no longer felt the heat. Today laboratories measure it. In Singapore the label of prepacked food must name shrimps.],
    kp([New here], [Q2])[A verdict is a measurement too, and it can go wrong. Ask: who measured here, with what, and what came just before?]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ])] }),
)
