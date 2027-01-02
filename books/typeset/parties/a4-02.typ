// The problem set of Level 2 in Blk 4 (A4.2, HL only): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a4-02.json, and the buttons and the numbers come from code/make_a4_02_party_data.py (model:
// code/loose_buttons.py). The ten buttons are drawn in their real size: do not scale the picture. Nothing on these pages or in
// their data says in which unit a width was measured. A booklet imports this file and places `pages` and `key`.
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A4.2")
#let D = json("../gen/a4-02-party.json")
#let c = P.colour
#let F = D.factory
// what the sentences of the pages say in words, and what the picture takes for granted
#assert(D.buttons.len() == 10 and D.square == 10 and D.wanted.holes == 4 and D.cabinet.holes == 2 and D.colours == 10 and F.left == 10 and D.buttons.filter(x => x.holes == none).map(x => x.name) == ("H",), message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen")
#let num(n) = { let s = str(n); if s.len() > 3 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
#let tick = count-box.with(w: 13mm, h: 5.4mm)
#let ring(t) = box(circle(radius: 1.7mm, stroke: 0.8pt + c.deep, fill: white, inset: 0pt, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7.2pt, fill: c.deep, top-edge: "cap-height", bottom-edge: "baseline", t))))
#let named(n) = D.buttons.find(x => x.name == n)

// ---------- ten buttons on a cutting mat, in real size ----------
#let looks = (A: white, B: rgb("#4a4350"), C: c.main, D: rgb("#dfeaf3"), E: c.deep, F: white, G: rgb("#f3e3c0"), H: concrete, J: rgb("#8a7a66"), K: c.tint)
#let button(b) = {
  let (d, fill) = (b.size, looks.at(b.name))
  let dark = b.name in ("B", "C", "E", "J")
  let rim = if dark { white } else { ink }
  box(width: d * 1mm, height: d * 1mm, {
    place(circle(radius: d / 2 * 1mm, fill: fill, stroke: 0.9pt + ink))
    place(dx: d * 0.11mm, dy: d * 0.11mm, circle(radius: d * 0.39mm, stroke: 0.5pt + rim.transparentize(35%)))
    let (off, hole) = (d * 0.105, calc.max(0.55, calc.min(d * 0.052, 1.1)))
    let spots = if b.holes == 4 { ((-1, -1), (1, -1), (-1, 1), (1, 1)) } else if b.holes == 2 { ((-1.1, 0), (1.1, 0)) } else { () }
    for (x, y) in spots { place(dx: (d / 2 + x * off - hole) * 1mm, dy: (d / 2 + y * off - hole) * 1mm, circle(radius: hole * 1mm, fill: white, stroke: 0.7pt + ink)) }
    // the middle has broken out: one sees the mat through it
    if b.holes == none {
      let jag = ((-0.16, -0.20), (0.02, -0.23), (0.13, -0.17), (0.22, -0.18), (0.24, -0.02), (0.18, 0.06), (0.21, 0.17), (0.08, 0.20), (-0.05, 0.26), (-0.14, 0.17), (-0.24, 0.13), (-0.21, -0.03))
      // a crack runs from the hole to the edge
      for (from, to) in (((0.24, -0.02), (0.36, 0.03)), ((0.36, 0.03), (0.47, -0.01)), ((-0.05, 0.26), (-0.09, 0.35))) { place(line(start: ((0.5 + from.at(0)) * d * 1mm, (0.5 + from.at(1)) * d * 1mm), end: ((0.5 + to.at(0)) * d * 1mm, (0.5 + to.at(1)) * d * 1mm), stroke: 0.7pt + ink)) }
      place(polygon(fill: c.tint.lighten(45%), stroke: 0.8pt + ink, ..jag.map(((x, y)) => ((0.5 + x) * d * 1mm, (0.5 + y) * d * 1mm))))
    }
  })
}
#let mat = {
  let (w, h) = D.mat
  let s = D.square
  box(width: w * 1mm, height: h * 1mm, {
    place(rect(width: w * 1mm, height: h * 1mm, fill: c.tint.lighten(45%), stroke: 0.8pt + ink))
    for k in range(1, calc.quo(w, s)) { place(dx: k * s * 1mm, line(angle: 90deg, length: h * 1mm, stroke: 0.4pt + c.main.lighten(45%))) }
    for k in range(1, calc.quo(h, s)) { place(dy: k * s * 1mm, line(length: w * 1mm, stroke: 0.4pt + c.main.lighten(45%))) }
    for b in D.buttons { place(dx: (b.at.at(0) - b.size / 2) * 1mm, dy: (b.at.at(1) - b.size / 2) * 1mm, button(b)) }
    for b in D.buttons { place(dx: (b.label.at(0) - 1.7) * 1mm, dy: (b.label.at(1) - 1.7) * 1mm, ring(b.name)) }
  })
}
#let list = table(columns: (7mm, 15mm, 19mm, 13mm, 16mm), rows: (auto,) + (4.9mm,) * D.buttons.len(), align: (x, y) => (if x in (0, 4) { left } else { center }) + horizon, inset: (x: 3pt, y: 1.6pt), stroke: grey-lines,
  ..thead([], [width], [mm thick], [holes], [from a]),
  ..D.buttons.map(b => (ring(b.name), [#b.width], [#b.thickness], if b.holes == none [] else [#b.holes], [#b.from])).flatten())

// ---------- the widths on a line, as they stand in the table: jackets on one row, shirts on the other ----------
#let strip = {
  let (zero, one, y-jacket, y-shirt, y0) = (16, 4.1, 4.0, 10.2, 12.4)     // where 0 stands, so many millimetres for one, the two rows, the line
  let X(v) = (zero + v * one) * 1mm
  let at(x, y, body) = place(top + left, dx: x, dy: y * 1mm, body)
  let small(t) = cond(t, weight: 600, size: 7.6pt, fill: soft-ink, track: 0.02em)
  let letter(t) = text(font: "Fira Sans", weight: 700, size: 8pt, top-edge: "cap-height", bottom-edge: "baseline", t)
  box(width: 166mm, height: (y0 + 4.4) * 1mm, {
    at(0mm, y-jacket - 1.2, small([jacket])); at(0mm, y-shirt - 1.2, small([shirt]))
    at(X(0) - 2mm, y0, line(length: (35 * one + 4) * 1mm, stroke: 0.9pt + ink))
    for v in range(0, 36, step: 5) { at(X(v), y0, line(angle: 90deg, length: 1.4mm, stroke: 0.8pt + ink)); at(X(v) - 5mm, y0 + 2, box(width: 10mm, align(center, small([#v])))) }
    for b in D.buttons {
      let (jacket, x) = (b.from == "jacket", X(b.width))
      let y = if jacket { y-jacket - if b.name == "B" { 3.1 } else { 0 } } else { y-shirt }        // B and C are neighbours: one row is not enough
      at(x - 1mm, y - 1, if jacket { rect(width: 2mm, height: 2mm, fill: ink, stroke: 0.8pt + ink) } else { circle(radius: 1mm, fill: white, stroke: 1pt + ink) })
      // the letter stands above its sign, so that nobody reads a circle as an O
      if b.name == "B" { at(x + 1.6mm, y - 1, letter("B")) } else if b.name == "C" { at(x - 3.1mm, y - 1, letter("C")) } else { at(x - 4mm, y - 3.6, box(width: 8mm, align(center, letter(b.name)))) }
    }
  })
}

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 50mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*A tailor keeps a tin with about #D.in_tin loose buttons.* A small program is to say for each of them: shirt or jacket? For ten buttons the tailor knows it. Three people have measured how wide these ten are: one in millimetres, one in inches, one in lignes, the unit in which buttons are sold. They wrote down only the numbers. The questions come from Level 2.],
  { notice([In the shop window], turn: -1deg)[Lost a button? \ We have #D.in_tin others.]; v(1.6mm); align(center, text(weight: 600, size: 9.4pt)[#D.inch.lignes lignes = 1 inch = #D.inch.mm mm]) })
#v(0.8mm)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, right + top), list,
  align(left, box(width: D.mat.at(0) * 1mm, { mat; v(-1.2mm); text(size: 8.4pt, fill: soft-ink)[The ten buttons on a cutting mat, in real size. Each square is #D.square mm wide.] })))

#Q(1)[
  #near("a", m: 1)[Repair the widths of B and C, in whole millimetres. #h(4mm) B: #tick() #h(4mm) C: #tick()]
  #near("b", m: 2)[A shirt needs a button #D.wanted.from to #D.wanted.to mm wide, with four holes. “None of the ten fits,” says the program. The tailor points at one at once. Which one is it, and why did the program miss it? #linebreak() It is #dotted(w: 12mm)#h(1pt), #tick() whole millimetres wide. The program missed it because #dotted() #linebreak() #dotted()]
  #near("c", m: 2)[“Take out every width that lies far away from the others, and the column is clean.” Name two buttons that show that this is wrong, and say why. #linebreak() #dotted() #linebreak() #dotted()]
]

#Q(2)[
  A filter gives each column its best single cut, such as “thickness #D.limit or more: jacket”, and counts the buttons that stand on the wrong side.
  #near("a", m: 1)[For the thickness, this cut is the best one. Buttons on the wrong side: #tick(w: 11mm)]
  #near("b", m: 2)[These are the widths as they stand in the table. On the wrong side of the best cut: #tick(w: 11mm) #linebreak() #strip #linebreak() Draw arrows to where your repaired buttons go. Now on the wrong side of the best cut: #tick(w: 11mm)]
  #near("c", m: 1)[Of these two columns, the filter keeps one: before the repair #dotted()#h(1pt), after it #dotted()]
  #near("d", m: 1)[“This is the best cut, so it is right for all #D.in_tin buttons.” What do you say? #dotted() #linebreak() #dotted()]
]
#page-end()

#Q(3)[
  H has lost its middle. A program fills the gap in the table with the mean of the nine others.
  #near("a", m: 1)[How many holes does it write down for H? Give one decimal place. #dotted()]
  #near("b", m: 1)[Why is this wrong, and what would fit better? #dotted()]
  #near("c", m: 1)[Take the best cut through the holes of the nine others. Buttons on the wrong side: #tick(w: 11mm)]
]

#Q(4)[
  The tailor wants a cabinet with one drawer for every kind of button: #D.cabinet.width steps of width, #D.cabinet.thickness steps of thickness, two or four holes.
  #near("a", m: 1)[How many drawers is that? #tick() #h(4mm) And with ten colours as well? #tick()]
  #near("b", m: 1)[Put all ten known buttons in. At least #tick() drawers of the larger cabinet hold none of them.]
  #near("c", m: 1)[To be as full of known buttons as the smaller one, the larger cabinet needs #tick() of them.]
  #near("d", m: 1)[Which column of the smaller cabinet can the program do without, and why? #linebreak() #dotted()]
  #near("e", m: 1)[“Then the cabinet can do without it, too.” Why does the tailor say no? #linebreak() #dotted()]
]

#Q(5)[
  A program joins two columns into one: width × width × thickness, the material in a button.
  #near("a", m: 1)[Work it out for two buttons, E: #tick(w: 14mm) #h(4mm) and G: #tick(w: 14mm)]
  #near("b", m: 1)[Buttons on the wrong side of the best cut through this column: at least #tick(w: 11mm) Why? #linebreak() #dotted()]
  #near("c", m: 1)[Now back again. Another button has #D.back.at(0) there, and it is #D.back.at(1) mm wide. So it is #tick(w: 11mm) mm thick. Somebody sees only the #D.back.at(0). Name another width and thickness that it can mean. #dotted()]
]

#Q(6)[
  A factory takes #F.measures measures of each button: millimetres, grams, per cent. A model learns “good” or “faulty” from #F.known buttons. When it says “faulty”, the people at the machines ask why.
  #near("a", m: 1)[One column goes from #F.ends.at(0) to #F.ends.at(1). *Calculate* the value that min-max gives to #F.value. #dotted()]
  #near("b", m: 2)[*Explain* why the #F.measures columns need one scale before a program joins them. #lines(2, gap: 6.4mm)]
  #near("c", m: 4)[The factory can keep ten columns, or join all #F.measures into ten new ones. *Evaluate* both ways. #lines(4, gap: 6.4mm)]
]

#sec([Double confirm], [check yourself], note: [Colour a flat’s window when its questions are right.])
#grid(columns: (60mm, 1fr, auto), column-gutter: (4mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. All #in-words.at(P.questions.fold(0, (n, x) => n + x.boxes.hl)) make *#num(P.box_totals.all)*.],
  windows(w: 20mm, h: 9mm, gap: 4mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[There, Kaypoh begins to learn.]
]

#let key = key(
  intro: [The mixed review of Level 2. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [with buttons])[
      + HL only, after Level 2, with its pages closed.
      + Print the pages at 100 per cent, and bring a few real buttons and a ruler: the picture has the real size.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [lines and lines])[Buttons are sold by the ligne, 40 to the inch. Watchmakers have another ligne, more than three times as long. So even a number with its unit can mean two things. The tailor, the tin and the factory are invented.],
    kp([New here], [Q1])[A search for odd values finds only what lies far away from the rest. Ask: how could you find a wrong number that lies in the middle of the others?]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ])] }),
)
