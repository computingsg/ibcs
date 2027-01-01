// Blk A1 #01-08: compression, played out loud on the hard court. Its plan is blueprint/maps/a1-0108.json, and its rows,
// ropes and numbers come from code/make_a1_0108_data.py, which works them out with code/shout.py.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.1.8", compact: true)
#let D = json("../gen/a1-0108.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let ha(x) = hand(size: 9.6pt, str(x))
// a table with a ruled head and rows of one height
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)

// ---------- the pictures ----------
// a team cap, seen from the side, with the letter that is called. The letter carries the colour in a grey print
#let cap-of = (R: (fill: rgb("#e5484d"), text: white), W: (fill: white, text: ink), B: (fill: rgb("#2f6fc4"), text: white))
#let cap(x, w: 6.2mm) = box(width: w, height: 0.72 * w, {
  let u = w / 100
  let look = cap-of.at(x)
  let edge = 0.55pt + ink
  place(top + left, dx: 30 * u, dy: 1 * u, circle(radius: 4 * u, fill: look.fill, stroke: edge))
  place(top + left, dx: 52 * u, dy: 56 * u, rect(width: 46 * u, height: 14 * u, radius: (top-right: 12 * u, bottom-right: 5 * u, rest: 0pt), fill: look.fill, stroke: edge))
  place(top + left, dx: 2 * u, dy: 5 * u, rect(width: 66 * u, height: 65 * u, radius: (top: 32 * u, bottom: 4 * u), fill: look.fill, stroke: edge))
  place(top + left, dx: 2 * u, dy: 9 * u, box(width: 66 * u, height: 61 * u, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 0.46 * w, fill: look.text, x))))
})
#let caps(row, w: 6.2mm, gap: 0.5mm) = box(stack(dir: ltr, spacing: gap, ..row.clusters().map(x => cap(x, w: w))))
// the runs of a row: a bracket under each, with what is called
#let brackets(lengths, labels, w: 6.2mm, gap: 0.5mm) = box(stack(dir: ltr, spacing: gap, ..lengths.zip(labels).map(((n, t)) => {
  let wide = n * w + (n - 1) * gap
  box(width: wide, height: 6mm, {
    place(top + left, dx: 0.5mm, dy: 0.5mm, line(length: wide - 1mm, stroke: 0.8pt + c.deep))
    place(top + left, dx: 0.5mm, dy: 0mm, line(length: 0.9mm, angle: 90deg, stroke: 0.8pt + c.deep))
    place(top + left, dx: wide - 0.5mm, dy: 0mm, line(length: 0.9mm, angle: 90deg, stroke: 0.8pt + c.deep))
    place(top + left, dy: 1.7mm, box(width: wide, align(center, mono(t, size: 10pt, weight: 700, fill: c.deep))))
  })
})))
// eight hands on one rope. Each hand has a stick with the marks 0 to 9. ghost: another rope to compare with, thin and behind.
// Without a ghost the dots are filled. With one, the rope is the far team's: its dots are hollow. Without marks the board is empty
#let rope(marks, ghost: none, pitch: 9.4mm, u: 1.55mm) = {
  let n = 8
  let top-gap = 1.3mm
  let x(i) = pitch * (i + 0.5)
  let y(m) = top-gap + (9 - m) * u
  let far = ghost != none
  box(width: pitch * n, height: y(0) + 1.3mm, {
    for p in range(calc.quo(n, 2)) {
      if calc.even(p) { place(top + left, dx: pitch * 2 * p, rect(width: pitch * 2, height: y(0) + 1.3mm, fill: pale)) }
    }
    for i in range(n) {
      place(top + left, line(start: (x(i), y(9)), end: (x(i), y(0)), stroke: 0.5pt + concrete))
      for m in range(10) { place(top + left, line(start: (x(i) - 0.55mm, y(m)), end: (x(i) + 0.55mm, y(m)), stroke: 0.35pt + concrete)) }
    }
    if far {
      for i in range(n - 1) { place(top + left, line(start: (x(i), y(ghost.at(i))), end: (x(i + 1), y(ghost.at(i + 1))), stroke: (paint: soft-ink, thickness: 0.7pt, dash: (1.6pt, 1.6pt)))) }
    }
    if marks != none { for i in range(n - 1) { place(top + left, line(start: (x(i), y(marks.at(i))), end: (x(i + 1), y(marks.at(i + 1))), stroke: 1.5pt + if far { c.main } else { ink })) } }
    if marks != none { for i in range(n) {
      if far { place(top + left, dx: x(i) - 1mm, dy: y(marks.at(i)) - 1mm, circle(radius: 1mm, fill: white, stroke: 1pt + c.main)) }
      else { place(top + left, dx: x(i) - 0.85mm, dy: y(marks.at(i)) - 0.85mm, circle(radius: 0.85mm, fill: ink)) }
    } }
  })
}
// numbers under the rope, one cell for each hand or one for each pair
#let under(pitch, rows) = grid(columns: (pitch,) * 8, align: center + horizon, row-gutter: 0.9mm,
  ..rows.map(r => r.map(v => grid.cell(colspan: calc.quo(8, r.len()), text(size: 8.6pt, v)))).flatten())
#let num(x) = mono(str(x), size: 9pt, weight: 700)
// the number of a mark to fill in
#let mark-box(x: none) = box(width: 6.6mm, height: 6mm, baseline: 22%, stroke: 0.8pt + ink, radius: 1pt, if x != none { align(center + horizon, ha(x)) })
#let W = D.worked
#assert(W.row.len() == 12 and W.runs.len() == 3 and W.shouts == 6 and W.rope_shouts == 6 and W.off == 1 and W.called == ((2, 3),) and D.keep == 2, message: "the worked example: three runs, six shouts in both rounds, and one step called, 3 for pair 2")
#assert(D.q3.byte == 255 and D.q3.most == 9 and D.q2.run == "8R" and D.q2.shouts == 2, message: "questions 2 and 3: the limits of a count, and the call of eight red caps")
#assert(D.q6.count == 1 and D.q6.colour == 3 and D.q5.called == ((2, 3),) and D.bits.files == 16, message: "questions 5 and 6 and the thinker's door")

#let pages = flat-pages[
#opener(
  before: (("A1.1.7", [files and storage]),),
  story: [Lesson A1.1.8 on the site packs a suitcase. Here the packing is done out loud.],
  agak: [Telematch morning: team games on a noisy hard court, and the loudhailer is broken. You see a row of players in team caps. The far team cannot, and must set out the same row from a box of caps. So you shout. *One shout is one letter or one digit*, and the shortest call wins.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Cover the worked example first.]
      v(-1.2mm)
      grid(columns: (1fr, auto), align: (left + bottom, right + bottom), row-gutter: 2mm,
        [(a) How few shouts for #caps(W.row, w: 4.5mm, gap: 0.2mm)?], blank(w: 20mm),
        grid.cell(colspan: 2)[(b) Next, they copy the shape of a rope, and the judges sit far away. What can you leave out? #blank(w: 52mm)])
    })])

#sec([Like this], [a worked example], note: [One game, two rounds. Only the first must come back exactly.])
#block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  set text(size: 9.4pt)
  set par(leading: 0.5em)
  let head(a, b) = grid.cell(fill: ink, inset: (x: 5pt, y: 3.4pt), [#cond(upper(a), weight: 700, size: 7.8pt, fill: white, track: 0.07em) #h(1.4mm) #text(size: 8.2pt, fill: white, b)])
  let rule(body) = grid.cell(colspan: 3, align: left + horizon, inset: (x: 7pt, top: 5pt, bottom: 3.4pt), body)
  let called(..lines) = { set par(spacing: 0.5em); lines.pos().join(parbreak()) }
  let big(s) = mono(s, size: 12.5pt, weight: 700, fill: c.deep)
  grid(columns: (66mm, 1fr, 66mm), align: center + horizon, inset: (x: 4pt, top: 2.6pt, bottom: 4.6pt),
    head([you see], [the original]), head([you shout], [compressed]), head([the far team sets out], [decompressed]),
    rule[*Round 1, the caps.* Every cap must be right. A *run* is a line of equal caps. Call its count, then its cap.],
    { caps(W.row, w: 4.9mm, gap: 0.3mm); v(-2.6mm); brackets(W.lengths, W.runs, w: 4.9mm, gap: 0.3mm) },
    called(big(W.call), [*#W.shouts shouts*, not #W.one_by_one]),
    { caps(W.row, w: 4.9mm, gap: 0.3mm); v(-1.2mm); [the same twelve caps] },
    grid.hline(stroke: 0.6pt + ink),
    rule[*Round 2, the rope.* Near enough is right. In each pair, the first hand is a *step* above the *average*, and the second is the same step below it. The judges cannot see a difference of 1, so you call only steps of #D.keep or more.],
    { rope(W.rope, pitch: 7.6mm, u: 1.25mm); v(-2.8mm); under(7.6mm, (W.rope.map(num), W.averages.map(a => [average #num(a)]), W.steps.map(s => [step #num(s)]))) },
    called(big(W.averages.map(str).join(" ")), [the averages], big(W.called.at(0).map(str).join(" ")), [pair #W.called.at(0).at(0), step #W.called.at(0).at(1)], [*#W.rope_shouts shouts*, not #W.rope.len()]),
    { rope(W.far, ghost: W.rope, pitch: 7.6mm, u: 1.25mm); v(-2.8mm); under(7.6mm, (W.far.map(num),)); v(-1mm); [no hand is off by more than #W.off] })
})
#block(width: 100%, breakable: false, above: 0.9em, {
  set text(size: 9.4pt)
  set par(leading: 0.5em)
  table(columns: (43.5mm, 1fr), align: (left + horizon, left + horizon), inset: (x: 5pt, y: 3pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([on the court], [in a computer]),
    [a shout: one letter or digit], [a *byte*: one character of a text file. Fewer bytes take less storage and arrive sooner.],
    [round 1: each run, once], [*Run-length encoding* (RLE) stores a count and a value for each run. Decompression gives back the exact original, so RLE is *lossless*. So are ZIP, PNG and FLAC.],
    [round 2: the averages, and only the big steps], [*Transform coding* changes the data into a form, such as frequencies, that keeps broad shape and fine detail apart. It then drops detail that people hardly notice, for good: this is *lossy*. JPEG does it to blocks of 8 by 8 pixels. MP3 and video use the same idea.])
})
#tint-note([Your turn])[The caps #caps(D.turn.row, w: 4.6mm, gap: 0.2mm) are called as #blank(w: 24mm). That takes #blank(w: 8mm) shouts. Hands at #D.turn.hands.at(0) and #D.turn.hands.at(1) have the average #blank(w: 8mm) and the step #blank(w: 8mm).]

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Lossless:], [every bit comes back. Use it when one changed value could matter.]),
    ([Lossy:], [fine detail goes for good. A photo can shrink to a tenth of its size and look the same.]),
    ([RLE needs runs:], [equal values side by side. Each run costs a count and a value.]),
  ).map(((a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Three rows of the same twelve caps: six red, six white. One by one, each row takes #D.q1.one_by_one shouts.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((74mm, 1fr, 1fr, 1.3fr), ([the row], [runs], [shouts, as runs], [fewer or more than #D.q1.one_by_one?]), (
      caps(D.q1.rows.at(0), w: 5.4mm), ha(D.q1.shown.runs), ha(D.q1.shown.shouts), ha(str(D.q1.shown.fewer) + " fewer"),
      caps(D.q1.rows.at(1), w: 5.4mm), [], [], [],
      caps(D.q1.rows.at(2), w: 5.4mm), [], [], []), row-h: 6.4mm)
  })
  #part("a", m: 2)[Fill in the two empty rows. The first row is done.]
  #part("b", m: 1)[Another row of twelve caps takes exactly #D.q1.one_by_one shouts when it is called in runs. It has #blank(w: 9mm) runs.]
]
#Q(2, parts: true)[
  Eight red caps are one run, called as #k(D.q2.run): #D.q2.shouts shouts. The gecko swaps one of them for a white cap.
  #part("a", m: 2)[Call each row in runs, and count the shouts.
    #v(-0.6mm)
    #grid(columns: (auto, 1fr), row-gutter: 1mm, column-gutter: 6mm, align: (left + horizon, left + horizon),
      ..D.q2.rows.map(r => (caps(r, w: 5.4mm), [call: #blank(w: 40mm) #h(4mm) shouts: #blank(w: 10mm)])).flatten())]
  #part("b", m: 1)[In a photo of a plain white wall, each pixel differs a little from its neighbour. What does RLE do to the size of this file, and why? #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  The far team reads a digit, then a letter. So a count stops at #D.q3.most, and a longer run needs more calls.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((52mm,) + (1fr,) * D.q3.lengths.len(), ([white caps in one run], ..D.q3.lengths.map(n => [#n])), (
      [shouts, one by one], ..D.q3.lengths.map(ha),
      [shouts, as a run], ..D.q3.lengths.map(n => if n == D.q3.shown { ha(D.q3.shown_shouts) } else { [] })), row-h: 5.6mm)
  })
  #part("a", m: 2)[Fill in the last row.]
  #part("b", m: 1)[One real picture format gives a count one byte, so a count stops at #D.q3.byte. \ A run of #D.q3.long white pixels takes #blank(w: 9mm) pairs of a count and a colour.]
]

#Q(4, parts: true)[
  A new rope. A step of 0 is never called. A step that you call takes 2 shouts: its pair and its size.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
    {
      let label(t) = grid.cell(align: right + horizon, text(size: 8.6pt, t))
      let empty = grid.cell(stroke: 0.6pt + concrete, [])
      grid(columns: (auto,) + (16mm,) * 4, rows: (auto, auto, 6.2mm, 6.2mm), column-gutter: (2mm, 0pt, 0pt, 0pt), row-gutter: (0.6mm, 1.2mm, 0pt),
        [], grid.cell(colspan: 4, rope(D.q4.rope, pitch: 8mm, u: 1.25mm)),
        label([hands]), grid.cell(colspan: 4, under(8mm, (D.q4.rope.map(num),))),
        label([average]), ..(empty,) * 4,
        label([step]), ..(empty,) * 4)
    },
    {
      set text(size: 9.4pt)
      v(1mm)
      ruled((1fr, 19mm, 29mm), ([steps that you call], [shouts], [most a hand is off]), ([all but 0], [], [], [#D.keep or more], [], [], [none], [], []), row-h: 6.6mm)
    }))
  #part("a", m: 1)[Under each pair, write its average and its step.]
  #part("b", m: 2)[Count all the shouts for each rule. How many marks off can a hand of the far team be?]
  #part("c", m: 1)[One by one, this rope takes #D.q4.one_by_one shouts. Where does the saving come from: the change to averages and steps, or the steps that you leave out? How do you know? #ln(1)]
]

#page-end()
#Q(5, parts: true)[
  The far team hears the averages #D.q5.averages.map(num).join([ ]), then pair #num(D.q5.called.at(0).at(0)), step #num(D.q5.called.at(0).at(1)). Only steps of #D.keep or more are called.
  #part("a", m: 2)[#box(width: 100%, baseline: 100% - 2.9mm, grid(columns: (1fr, auto, auto), column-gutter: (6mm, 1.4mm), align: (left + top, right + top, left + top),
    [Write the eight marks of the far team's rope in the boxes. Then draw the rope on the sticks.],
    { set text(size: 7.6pt, fill: soft-ink); v(0.2mm); [9]; v(7.9mm); [0] },
    { rope(none, pitch: 8.4mm, u: 1.3mm); v(-3mm); grid(columns: (8.4mm,) * 8, align: center, ..range(8).map(i => mark-box())) }))]
  #part("b", m: 1)[Your own first pair was not #num(6) #num(6). Write a pair that it may have been: #h(2mm) #mark-box()#h(0.8mm)#mark-box()]
  #part("c", m: 1)[Can a program work out your own rope from the call? Give the reason. #ln(1)]
]

#land(3)
#Q(6, parts: true)[
  In a picture with full colour, a count takes #D.q6.count byte, and the colour of one pixel takes #D.q6.colour bytes.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((62mm,) + (1fr,) * 3, ([pixels in one run], ..D.q6.lengths.map(n => [#n])), ([bytes, one by one], [], [], [], [bytes, as a run], [], [], []), row-h: 5.6mm)
  })
  #part("a", m: 1)[Fill in the bytes.]
  #part("b", m: 1)[On the court, a run saves from #blank(w: 9mm) caps on. In this picture, it saves from #blank(w: 9mm) pixels on.]
  #part("c", m: 1)[#D.q6.mixed pixels, no two neighbours alike: #blank(w: 16mm) bytes one by one, #blank(w: 16mm) in runs.]
]
#Q(7, parts: true)[
  In 2013, a man copied a building plan on an office scanner. Three rooms were marked 14.13, 21.11 and 17.42 square metres. The copy was easy to read, and all three rooms said 14.13. To save space, the scanner had kept one of several patches that looked alike, and used it for all of them.
  #part("a", m: 1)[Lossy or lossless? #blank(w: 22mm) #h(3mm) How do you know? #blank(w: 64mm)]
  #part("b", m: 2)[Why is this copy more dangerous than a copy with blurred numbers? #ln(2)]
]

#land(4)
#Q(8, parts: true)[
  A weather app sends phones a rain map, drawn in six flat colours, and a photo of the sky.
  #part("a", m: 2)[Describe how run-length encoding compresses one row of pixels of the rain map. #ln(2)]
  #part("b", m: 2)[The photo is sent as a JPEG. Outline how transform coding makes its file smaller. #ln(2)]
  #part("c", m: 2)[The makers want to send the rain map as a JPEG too. Justify why it should stay lossless. #ln(2)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same file looks different from each flat. Knock on at least one door.])
#K(6)[Two neighbours are on video calls over a slow network. One talks. The other signs, and hands, fingers and face carry every word. To keep up, the app drops fine detail. Who loses more, and why? #ln(1) In a study in 2006, people who sign compared two videos of the same size: 15 rough pictures each second, or 10 sharper ones. They liked the 10 better. What should the app drop for the signer, and what should it keep? #ln(1)]
#K(9)[An app promises to make _every_ file smaller, with nothing lost. Test it on the #D.bits.files files of #D.bits.bits bits. Under each, write a shorter file of its own: first those of 3 bits, then of 2, then of 1. Never use one twice.
  #block(width: 100%, above: 0.5em, below: 0.3em, table(columns: (1fr,) * D.bits.files, rows: (auto, 6mm), align: center + horizon, inset: (x: 0pt, y: 2pt), stroke: 0.6pt + concrete,
    ..range(D.bits.files).map(i => table.cell(fill: pale, mono(range(D.bits.bits).map(b => str(calc.rem(calc.quo(i, calc.pow(2, D.bits.bits - 1 - b)), 2))).join(), size: 8pt))), ..([],) * D.bits.files))
  Shorter files in all: #blank(w: 10mm) #h(1fr) Files that get none: #blank(w: 10mm) #h(1fr) Can the promise be true? #blank(w: 16mm) \
  Yet ZIP makes most documents smaller. What do real files have that helps it? #ln(1)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([The smallest file is always the best one.], [A JPEG saved as a PNG gets its detail back.], [If a copy looks sharp, nothing was lost.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.1.2")[A program keeps a call in the string #k("\"" + D.letters.call + "\""). The counts stand at the indexes #blank(w: 7mm), #blank(w: 7mm) and #blank(w: 7mm). Added up, the counts give the number of #blank(w: 20mm).]
    M("A2.3.2")[A link carries #D.letters.link million bits a second. A photo of #D.letters.photo MB takes #blank(w: 9mm) s, and its JPEG of #D.letters.jpeg MB takes #blank(w: 9mm) s. (1 MB is 8 million bits.)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.door, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 62mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- To describe RLE for two marks, say what a run is, and what is stored for it.
     - Take your reason from the job: who uses the file, and what could one changed value do?
     - "The quality goes down" is not enough. Say what is dropped, and that it is gone for good.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[A boy of six, asked at home about four hours of telematch: "Fun." Three letters. Very short, and very lossy.]
  })

#v(1fr)
#next-door-line[Next door: files on other people's computers.]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this floor. The floor shows all ten.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landings 1 and 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Play it out], [before question 1])[Twelve pupils stand in a row, each with a sheet of red, white or blue paper. One pupil calls the row across the room to three others, who set it out from a pile of sheets. The class counts the shouts. Play it with long runs, and then with no two neighbours alike. For round 2, eight hands hold a skipping rope against the board.]
    kp([Two speeds], [same flat])[*More time:* lay question 5 out with counters on squared paper, one column for each hand. \ *Flying:* the far team calls its own rope to a third team, by the same rule. Is anything more lost? Then one player steps out at the left, one joins at the right, and the pairs change.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
