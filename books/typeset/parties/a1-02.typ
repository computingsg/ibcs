// The block party of floor 02 in Blk A1 (A1.2): two pages for the learner and a key plan for the teacher.
// Its plan is blueprint/parties/a1-02.json. What the questions give comes from code/make_a1_02_party_data.py, which
// takes it from the models code/seven_bars.py and code/logic_model.py.
// A floor file imports this file and places `pages` and `key`.
#import "../gates.typ": logic-table, logic-map, logic-field
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A1.2")
#let D = json("../gen/a1-02-party.json")
#let c = P.colour
// 2000 is printed as 2,000
#let num(n) = { let s = str(n); let k = s.len(); if k > 3 { s.slice(0, k - 3) + "," + s.slice(k - 3) } else { s } }
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let ul(w) = box(width: w, height: 3.6mm, baseline: 0.8mm, stroke: (bottom: 0.7pt + ink))
#let code(s) = mono(s, size: 9.4pt, weight: 700)
#let line-to-write(body) = block(width: 100%, height: 7mm, above: 0mm, below: 0mm, stroke: (bottom: 0.7pt + ink), align(left + bottom, pad(bottom: 1.4mm, body)))

// ---------- one digit of the board: seven bars with pointed ends, a little slanted ----------
// on: the bars that are lit. named: the letter of each bar on it. empty: outlines on paper, to shade by hand
#let off-bar = rgb("#45454f")
#let digit(on, h: 15mm, named: false, empty: false) = {
  let w = h * 0.56
  let r = h * 0.062
  let e = h * 0.018
  let slant = 0.11
  let (x0, x1, y0, y1, y2) = (r, w - r, r, h / 2, h - r)
  let p(x, y) = (x + (h - y) * slant, y)
  let flat(y) = ((x0 + e, y), (x0 + e + r, y - r), (x1 - e - r, y - r), (x1 - e, y), (x1 - e - r, y + r), (x0 + e + r, y + r))
  let tall(x, ya, yb) = ((x, ya + e), (x + r, ya + e + r), (x + r, yb - e - r), (x, yb - e), (x - r, yb - e - r), (x - r, ya + e + r))
  let bars = (a: (flat(y0), (w / 2, y0)), b: (tall(x1, y0, y1), (x1, (y0 + y1) / 2)), c: (tall(x1, y1, y2), (x1, (y1 + y2) / 2)), d: (flat(y2), (w / 2, y2)),
    e: (tall(x0, y1, y2), (x0, (y1 + y2) / 2)), f: (tall(x0, y0, y1), (x0, (y0 + y1) / 2)), g: (flat(y1), (w / 2, y1)))
  box(width: w + h * slant, height: h, for (l, (points, mid)) in bars {
    let is-on = l in on
    place(top + left, polygon(fill: if empty { white } else if is-on { lit } else { off-bar }, stroke: if empty { 0.8pt + ink } else { none }, ..points.map(q => p(..q))))
    if named {
      let (x, y) = p(..mid)
      place(top + left, dx: x - 2mm, dy: y - 2mm, box(width: 4mm, height: 4mm, align(center + horizon, text(font: "Fira Sans", weight: 700, size: r * 1.55, fill: if is-on { ink } else { white }, l))))
    }
  })
}
#let panel(body, inset: (x: 3mm, y: 2.6mm)) = box(fill: ink, radius: 1.6mm, inset: inset, body)

// ---------- the scene: a 6 with its bars named, its byte, and the ten digits ----------
#let scene = {
  let X = D.example
  let names = ("",) + D.bars.clusters().rev()
  grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + horizon, left + horizon),
    panel(inset: (x: 3.4mm, y: 3mm), digit(X.lit, h: 36mm, named: true)),
    {
      grid(columns: (35mm, auto, 1fr), column-gutter: 3mm, align: (left + horizon, left + horizon, left + horizon),
        [To show a #X.n, every \ bar but one is lit. \ Its byte:],
        table(columns: (9.4mm,) * 8, rows: (4.6mm, 6.6mm), align: center + horizon, inset: 0pt, stroke: (x, y) => if y == 1 { 0.7pt + ink } else { none },
          ..names.map(l => text(font: "Fira Sans", weight: 600, size: 8.6pt, fill: soft-ink, l)),
          ..X.bits.clusters().map(b => table.cell(fill: if b == "1" { c.tint } else { white }, text(size: 11pt, weight: if b == "1" { 700 } else { 400 }, b)))),
        [In hexadecimal: #code(X.hex)])
      v(2.4mm, weak: true)
      panel(grid(columns: (1fr,) * 10, align: center + horizon, ..D.digits.map(d => digit(d, h: 16.5mm))))
    })
}

#let pages = party-pages[
#title-block()
#v(1.6mm)
#grid(columns: (1fr, 46mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*At the telematch, the points go up in lights.* The board beside the hard court draws each digit with seven bars, a to g. A small controller keeps one byte for each digit: a 1 lights a bar, and a 0 leaves it dark. The first bit drives no bar and is always 0. The questions come from all five flats of the floor, and none says which flat it is from.],
  notice([This board counts to 99], turn: -1deg)[Please win by less.])
#v(0.6mm)
#scene

#Q(1)[
  A team has #D.kept points. Three places keep this #D.kept at the same time.
  #part("a", m: 3)[Write the #D.kept as each place keeps it.]
  #v(-0.4mm)
  #pad(left: 6mm, table(columns: (37.5mm, 1fr, 30mm, 41mm), rows: (auto, 8.4mm, 10.8mm, 8.4mm), align: left + horizon, inset: (x: 4pt, y: 1.6pt),
    ..thead([the place], [how it keeps a digit], [the row of bits], [the same, written shorter]),
    [the scorer’s program], [as a number, in 4 bits], [], table.cell(fill: pale)[],
    [the results file], { set par(leading: 0.45em); [as a character, in 1 byte \ (“0” is #D.zero, “1” is #(D.zero + 1))] }, [], [in denary: #count-box(w: 12mm)],
    [the controller], [as bars of light, in 1 byte], [], [in hexadecimal: #ul(9mm)]))
  #v(-0.4mm)
  #part("b", m: 1)[The team wins one more point, so a program adds 1 to each row. In which place is the new row _not_ a #(D.kept + 1), and why? #dotted() #linebreak() #dotted()]
]

#Q(2)[
  A gecko creeps into the board and sits on the wire of one bar. That bar never lights again. Now a team with #D.points points sees a #D.shows. “Our #D.other is still a #D.other, so the board is fine,” says an uncle.
  #part("a", m: 1)[Which bar is dark? Bar #ul(10mm)]
  #part("b", m: 1)[The uncle’s #D.other proves little. In all, #count-box(w: 10mm) digits still look right: #ul(32mm)]
  #part("c", m: 2)[The gecko is out, and a helper tests the board with two bytes. In hexadecimal, #ul(11mm) finds _any_ bar that never lights, and #ul(11mm) finds _any_ bar that never goes dark.]
]

#Q(3)[
  For the final, a shop lends a second board. It looks the same, but on it a 0 lights a bar and a 1 leaves it dark.
  #part("a", m: 1)[The controller sends it the old byte for a #D.example.n, #code(D.example.hex). Which bars light up? #ul(28mm)]
  #part("b", m: 1)[One helper adds logic gates in front of the bars: #count-box(w: 10mm) of them, each a #ul(15mm) gate.]
  #part("c", m: 1)[Another helper needs no new part. What does this helper change, and what is the byte for a #D.example.n now, in hexadecimal? #dotted()]
]
#page-end()

#Q(4)[
  One more digit, beside the points, calls the next team: 0 to #(D.teams - 1). It has no controller. Three switches set the number in binary: X is worth 4, Y is worth 2 and Z is worth 1. Each bar has its own logic circuit. The circuit of bar #D.bar has the output E, which is 1 when the bar is lit.
  #v(0.6mm)
  #grid(columns: (42mm, 1fr), column-gutter: 12mm, align: left + top,
    { part("a", m: 2)[Complete the truth table for E.]; pad(left: 6mm, logic-table(D.table, blank: ("E",), h: 6.6mm, in-w: 8mm, out-w: 11mm)) },
    {
      part("b", m: 3)[Construct the Karnaugh map, and write E in its simplest form.]
      pad(left: 6mm, grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + bottom), logic-map(D.map, blank: true, labels: false, groups: (), ch: 8mm), {
        line-to-write([E =]); line-to-write([])
      }))
      part("c", m: 2)[Draw the logic diagram for your expression.]
      pad(left: 6mm, logic-field(("X", "Y", "Z"), ("E",), w: 92mm, h: 32mm))
    })
]

#Q(5)[
  A resident who cannot see follows the day on a phone that reads messages aloud. Two messages come in: a photo of the board, and the text #code(D.message).
  #part("a", m: 2)[How large is each message, before any compression? 1 MB is a million bytes.]
  #v(-0.4mm)
  #pad(left: 6mm, table(columns: (20mm, 1fr, 36mm), rows: 7.4mm, align: left + horizon, inset: (x: 4pt, y: 1.6pt),
    [the photo], [#num(D.photo.width) by #num(D.photo.height) pixels, and #D.photo.bytes bytes for each pixel], [#count-box(w: 13mm) MB],
    [the text], [1 byte for each character, and a space is a character too], [#count-box(w: 13mm) bytes]))
  #part("b", m: 1)[The phone reads the small message aloud. For the big one it says only “photo”. Why can it not read out the score? #lines(2, gap: 6.6mm)]
]

#Q(6)[
  The last bytes of the day go down the cable to the board, one for each digit.
  #part("a", m: 2)[For your block: #D.cable.at(0).map(code).join(h(2mm)) #h(3mm) For the guests: #D.cable.at(1).map(code).join(h(2mm)) #h(3mm) The board shows #count-box(w: 13mm) to #count-box(w: 13mm)]
  #part("b", m: 1)[Then the board has the last word: #D.last.map(code).join(h(2mm)). These are not digits. Shade the bars that light up, and write the three letters.]
  #v(1mm)
  #pad(left: 6mm, grid(columns: (auto, 1fr), column-gutter: 8mm, align: (left + horizon, left + horizon),
    grid(columns: 3, column-gutter: 4mm, ..range(3).map(_ => digit("", h: 21mm, empty: true))),
    [The letters: #ul(30mm)]))
]

#sec([Double confirm], [check yourself], note: [Do this, then mark the rest on the site. Colour a window if its questions are right.])
#grid(columns: (52mm, 1fr, 15mm), column-gutter: (6mm, 6mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. All #in-words.at(boxes("sl")) boxes together make *#num(P.box_totals.sl)*.],
  windows(w: 16mm, h: 9mm, gap: 3mm),
  {
    qr(width: 13.5mm)
    v(-2.4mm)
    set par(leading: 0.4em)
    site-page(P.code, text(size: 7.8pt)[door code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.door)])
  })
#v(1fr)
#next-floor(slim: true)[There, programs take turns.]
]

#let key = key(
  intro: [The mixed review of the floor. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of the floor, with its pages closed.
      + Learners add up their boxes before any marking.
      + For an encore, each pair sends another pair a short word in bytes.
    ],
    kp([For real], [two kinds of 6])[Chips that turn four bits into seven bars come in two kinds. One lights the top bar of a 6, as this board does, and the other leaves it dark. So a 6 can have two bytes. Ask learners for the second one.],
    kp([New here], [Q1 and Q4])[In question 1, ask for a vote on part (b) before anyone works it out. In question 4 the truth table comes from a picture. Let learners point at bar #D.bar eight times, and only then write.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
