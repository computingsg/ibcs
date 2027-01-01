// Blk A1 #02-02: how binary stores text, images, sound and video. Its plan is blueprint/maps/a1-0202.json. The flat has no code.
// The desks, the mats, the cheer and the sizes come from code/desks.py, and code/make_a1_0202_data.py writes what the
// pages print. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.2.2", compact: true)
#let D = json("../gen/a1-0202.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number with commas between the thousands
#let com(n) = {
  let s = str(n)
  let out = ""
  for (i, d) in s.clusters().enumerate() { if i > 0 and calc.rem(s.len() - i, 3) == 0 { out += "," }; out += d }
  out
}
// bits with a little space between them
#let bits(s, size: 9.6pt, weight: 600) = box(mono(s.clusters().join(" "), size: size, weight: weight))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let beside(one, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, one, { v(0.6mm); parts }))
#let caption(body) = block(below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
#let seg(x1, y1, x2, y2, paint: ink, thick: 0.8pt) = place(top + left, line(start: (x1, y1), end: (x2, y2), stroke: (paint: paint, thickness: thick, cap: "round")))

// ---------- a row of players, each with a hand up or down: the helpers of #02-01 ----------
#let player(x, u, hand, shirt: white) = {
  let m = u * 1mm
  for d in (-1.1, 1.1) { seg((x + d) * m, 14.6 * m, (x + d) * m, 21 * m, thick: 1.1pt * u) }
  seg((x - 2) * m, 7.8 * m, (x - 3.1) * m, 13.6 * m, thick: 1.5pt * u)
  if hand == "1" {
    seg((x + 1.9) * m, 8 * m, (x + 3.5) * m, 1.7 * m, thick: 1.5pt * u)
    place(top + left, dx: (x + 3.6 - 0.95) * m, dy: 0mm, circle(radius: 0.95 * m, fill: c.main, stroke: 0.7pt * u + ink))
  } else { seg((x + 2) * m, 7.8 * m, (x + 3.1) * m, 13.6 * m, thick: 1.5pt * u) }
  place(top + left, dx: (x - 2.3) * m, dy: 7 * m, rect(width: 4.6 * m, height: 8 * m, radius: (top: 1.4 * m, bottom: 0.4 * m), fill: shirt, stroke: 0.8pt * u + ink))
  place(top + left, dx: (x - 1.95) * m, dy: 2.9 * m, circle(radius: 1.95 * m, fill: white, stroke: 0.8pt * u + ink))
  for d in (-0.7, 0.7) { place(top + left, dx: (x + d - 0.24) * m, dy: 4.5 * m, circle(radius: 0.24 * m, fill: ink)) }
}
#let crew(row, pitch: 10.6, u: 1, shirt: c.tint, size: 10pt) = {
  let n = row.clusters().len()
  let w = pitch * n * u * 1mm
  box(width: w, height: 21 * u * 1mm + 5.6mm, {
    for (i, b) in row.clusters().enumerate() { player((i + 0.5) * pitch, u, b, shirt: shirt) }
    place(top + left, dy: 21 * u * 1mm, line(length: w, stroke: 0.9pt + ink))
    place(top + left, dy: 21 * u * 1mm + 0.9mm, grid(columns: (pitch * u * 1mm,) * n, rows: 4.6mm, align: center + horizon, ..row.clusters().map(b => mono(b, size: size, weight: 700))))
  })
}

// ---------- mats, empty boxes for bits, and what the hands are worth ----------
#let mat-rows(rows, w: 4.4mm) = box(table(columns: (w,) * rows.at(0).len(), rows: (w,) * rows.len(), inset: 0pt, stroke: 0.6pt + ink,
  ..rows.map(r => r.clusters().map(b => table.cell(fill: if b == "1" { ink } else { white })[])).flatten()))
#let bare(cols, rows, w: 4.8mm, h: auto, thick: 0.6pt) = box(baseline: if rows == 1 { 24% } else { 0% }, table(columns: (w,) * cols, rows: (if h == auto { w } else { h },) * rows, inset: 0pt, stroke: thick + ink, ..range(cols * rows).map(_ => [])))
#let worths(row, w: 8.6mm) = box(table(columns: (w,) * 8, rows: (4mm, 5.4mm), inset: 0pt, align: center + horizon, stroke: (x, y) => if y == 1 { 0.6pt + ink } else { none },
  ..D.worked.worth.map(x => text(size: 8pt, fill: soft-ink, str(x))), ..row.clusters().map(b => table.cell(fill: if b == "1" { c.tint } else { white }, mono(b, size: 10pt, weight: 700)))))

// ---------- the four desks ----------
#let desk(name, rule, says, chip) = block(width: 100%, height: 37mm, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: c.deep, inset: (x: 6pt, y: 4pt), above: 0pt, below: 0pt, cond(upper(name), weight: 700, size: 8.6pt, fill: white, track: 0.05em))
  block(width: 100%, inset: (x: 6pt, top: 5pt), above: 0pt, { set text(size: 9.2pt); set par(leading: 0.52em); rule })
  place(bottom + left, dy: -6.6mm, block(width: 100%, height: 10mm, align(center + horizon, says)))
  place(bottom + left, block(width: 100%, fill: c.tint, inset: (x: 6pt, y: 4.2pt), { set text(size: 8.8pt); chip }))
})
#let W = D.worked
#let loudness = box(width: 30mm, height: 4.4mm, stroke: 0.8pt + ink, fill: white, place(left + top, rect(width: 30mm * W.number / 255, height: 4.4mm, fill: c.main, stroke: none)))

// ---------- the cheer as a wave ----------
#let T = D.q5
#let plot-w = 142mm
#let plot-h = 42mm
#let wave = {
  let left-w = 11mm
  let at(t) = left-w + plot-w * t / T.seconds
  let up(l) = 1mm + plot-h * (1 - l / T.top)
  box(width: left-w + plot-w + 4mm, height: plot-h + 16.4mm, {
    for l in range(T.top + 1) {
      seg(left-w, up(l), left-w + plot-w, up(l), paint: rule-grey, thick: if l == 0 { 0.9pt } else { 0.45pt })
      place(top + left, dx: left-w - 6mm, dy: up(l) - 2mm, box(width: 4mm, height: 4mm, align(right + horizon, text(size: 7.8pt, fill: soft-ink, str(l)))))
    }
    for i in range(T.seconds * T.rate) { place(top + left, dx: at(i / T.rate), dy: 1mm, line(angle: 90deg, length: plot-h + 6.4mm, stroke: (paint: soft-ink, thickness: 0.8pt, dash: "dotted"))) }
    place(top + left, curve(stroke: (paint: c.deep, thickness: 1.5pt, join: "round", cap: "round"), curve.move((at(T.wave.at(0).at(0)), up(T.wave.at(0).at(1)))), ..T.wave.slice(1).map(p => curve.line((at(p.at(0)), up(p.at(1)))))))
    for s in range(T.seconds + 1) { place(top + left, dx: at(s) - 5mm, dy: plot-h + 1.8mm, box(width: 10mm, height: 4mm, fill: none, align(center + horizon, box(fill: white, inset: (x: 1.6pt), outset: (y: 1.1mm), text(size: 7.8pt, fill: soft-ink)[#s~s])))) }
    for i in range(T.seconds * T.rate) { place(top + left, dx: at(i / T.rate) - 3.2mm, dy: plot-h + 8.4mm, rect(width: 6.4mm, height: 6.4mm, fill: white, stroke: 0.8pt + ink)) }
    place(top + left, dx: 0mm, dy: 0mm, cond([level], weight: 600, size: 7.6pt, fill: soft-ink))
  })
}

// ---------- the sign of a station, a sticker, and what the nurse carries ----------
#let station = box(fill: ink, radius: 1.4mm, inset: (x: 5mm, y: 2.6mm), grid(columns: (auto, auto), column-gutter: 7mm, align: horizon,
  text(size: 17pt, weight: 600, fill: white, D.q9.codes.keys().map(_ => "").join() + "Simei"), image("../art/simei-zh-ta.svg", height: 6.4mm, alt: "The same name in Chinese and in Tamil")))
#let sticker(turn) = box(width: 17mm, height: 17mm, stroke: 0.8pt + ink, clip: true, {
  for x in range(6) { for y in range(6) { if calc.even(x + y) { place(top + left, dx: x * 17mm / 6, dy: y * 17mm / 6, rect(width: 17mm / 6, height: 17mm / 6, fill: wall, stroke: none)) } } }
  place(center + horizon, cicak(h: 13mm, turn: turn, fill: c.deep))
})
// a price label of electronic paper
#let label = box(width: 46mm, height: 34.5mm, fill: wall-dark, stroke: 0.9pt + ink, radius: 1.6mm, {
  place(top + left, dx: 2.6mm, dy: 2.2mm, rect(width: 40.8mm, height: 30.1mm, fill: white, stroke: 0.6pt + ink))
  place(top + left, dx: 2.9mm, dy: 2.5mm, rect(width: 40.2mm, height: 6.4mm, fill: rgb("#c4202b"), stroke: none))
  place(top + left, dx: 5mm, dy: 4.2mm, cond([THIS WEEK], weight: 700, size: 8.6pt, fill: white, track: 0.08em))
  place(top + left, dx: 5mm, dy: 11mm, text(size: 10.4pt, weight: 700)[Papaya])
  place(top + left, dx: 5mm, dy: 15.6mm, text(size: 7.8pt)[one, from Johor])
  place(bottom + left, dx: 5mm, dy: -4.6mm, grid(columns: (0.55mm, 0.9mm) * 9, rows: 6mm, ..range(18).map(i => if calc.even(i) { rect(width: if calc.rem(i, 6) == 0 { 0.9mm } else { 0.45mm }, height: 6mm, fill: ink, stroke: none) } else { [] })))
  place(bottom + right, dx: -4.6mm, dy: -4mm, text(size: 21pt, weight: 700, fill: rgb("#c4202b"))[\$2.80])
})
#let bag = box(width: 57mm, height: 26mm, {
  // the chest piece and its cable
  place(top + left, curve(stroke: (paint: ink, thickness: 1.8pt, cap: "round"), curve.move((11mm, 9mm)), curve.cubic((14mm, -2mm), (24mm, 1mm), (22mm, 12mm)), curve.cubic((21mm, 20mm), (23mm, 22mm), (27mm, 17mm))))
  place(top + left, dx: 4mm, dy: 8mm, circle(radius: 7mm, fill: wall-dark, stroke: 1pt + ink))
  place(top + left, dx: 7mm, dy: 11mm, circle(radius: 4mm, fill: white, stroke: 0.8pt + ink))
  // the tablet with the sound of a heart
  place(top + left, dx: 26.5mm, dy: 1mm, rect(width: 30mm, height: 24mm, radius: 1.8mm, fill: ink))
  place(top + left, dx: 28.5mm, dy: 3mm, rect(width: 26mm, height: 20mm, radius: 0.6mm, fill: white))
  let beat(x, a) = for i in range(9) { let h = a * calc.sin(calc.pi * (i + 1) / 10) * (if calc.even(i) { 1 } else { -0.8 }); seg(x + i * 0.5mm, 13mm, x + i * 0.5mm, 13mm - h * 1mm, paint: c.deep, thick: 0.9pt) }
  seg(30mm, 13mm, 53mm, 13mm, paint: c.deep, thick: 0.9pt)
  for b in (31.5mm, 42.5mm) { beat(b, 6); beat(b + 5mm, 3.6) }
})

#assert(W.row == "01001101" and W.number == 77 and W.letter == "M" and W.adds == (64, 8, 4, 1), message: "the worked example: the row of 77")
#assert(D.sizes.page == 2000 and D.sizes.sound == (48000, 2, 10) and D.sizes.photo == (4000, 3000, 3) and D.sizes.film == (1920, 1080, 3, 30, 10), message: "the four sizes of the worked example")
#assert(D.q2.seven == 7 and D.q2.score == 250 and D.q3.widths == (6, 4), message: "questions 2 and 3")
#assert(D.q4.picture == (12, 8) and D.q4.depths == (1, 2, 3, 4) and D.q4.colours == 20, message: "question 4: 12 by 8 mats")
#assert(T.seconds == 4 and T.rate == 2 and T.bits == 3 and T.top == 7, message: "question 5: four seconds, twice a second, three bits")
#assert(D.q6.long == 320 and D.q7.cheer == (16, 8, 10) and D.q7.limit == 700, message: "questions 6 and 7")
#assert(D.q9.room == 12 and D.q9.codes == (Latin: 5, Chinese: 2, Tamil: 6), message: "question 9: 12 bytes, and the lengths of the three names")
#assert(D.q10.sticker == (512, 512, 4, 30, 3) and D.q10.kb == 256 and D.q11.heart == (4000, 16, 30) and D.q11.knee == (1600, 1200, 24), message: "questions 10 and 11")
#assert(D.door1 == (8000, 8) and D.door5.size == (400, 300) and D.door6 == 80000, message: "the doors")

#let pages = flat-pages[
#opener(
  before: (("A1.2.1", [rows of bits as numbers from 0 to 255]),),
  story: [The site opens a selfie, a voice note and a video, in lesson A1.2.2.],
  side: {
    v(3.5mm)
    notice([Rules for the run], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 Keep your place in the row. \ 2 Keep your hand as it is. \ 3 An itchy nose can wait.
    ]
  },
  agak: [Eight players stand in a row, and each keeps one hand up or down. Up is 1, and down is 0. The whole row runs to one of four desks. There a rule sheet says how the hands are read.
    #align(center, block(above: 0.8em, below: 0.4em, crew(W.row, u: 0.96)))
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(1.2mm)
      [(a) Is this row a number, a letter, a picture or a loudness? #h(1fr) #blank(w: 20mm)]
      v(1.4mm)
      [(b) Number these from the fewest bits (1) to the most (4).]
      v(0.6mm)
      grid(columns: (auto,) * 4, column-gutter: 1fr, ..([a page of text], [a photo], [10 s of sound], [10 s of film]).map(x => [#box(width: 5mm, height: 5mm, baseline: 24%, fill: white, stroke: 0.8pt + ink) #h(1mm) #x]))
    })])

#sec([Like this], [one row, four desks], note: [The same eight hands, read by four rule sheets.])
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon), worths(W.row),
  [Nothing in the row says what it means. *Only the rule sheet of a desk does.* In a computer, such a rule is called an *encoding*.])
#block(width: 100%, above: 0.8em, below: 0.8em, breakable: false, grid(columns: (1fr,) * 4, column-gutter: 3mm,
  desk([Number desk], [Add what the raised hands are worth.], text(size: 10.4pt)[#W.adds.map(str).join(" + ") = *#W.number*], [an *integer*]),
  desk([Letter desk], [Find the number in the list: A is 65, B is 66, and so on.], text(size: 17pt, weight: 700, W.letter), [a *character*]),
  desk([Picture desk], [Lay a black mat for a hand that is up, and a white one for down.], mat-rows((W.row,)), [eight *pixels*]),
  desk([Loudness desk], [Cheer: 0 is silent, and 255 is as loud as the crowd can be.], stack(spacing: 1mm, loudness, text(size: 8.8pt)[#W.number of 255]), [one *sample* of a sound])))
Bigger things take many rows. To get a size, count what is stored and multiply. Nothing here is compressed.
#block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
  set text(size: 9.3pt)
  let (s, p, f) = (D.sizes.sound, D.sizes.photo, D.sizes.film)
  ruled((29mm, 1fr, 48mm, 29mm), ([], [what is stored], [the sum], [bytes]), (
    [a page of text], [#com(D.sizes.page) characters of 1 byte each], [#com(D.sizes.page) × 1], [#com(D.sizes.bytes.text)],
    [10 s of sound], [#com(s.at(0)) samples a second, 2 bytes each], [#com(s.at(0)) × 2 × 10], [#com(D.sizes.bytes.sound)],
    [a photo], [#com(p.at(0)) by #com(p.at(1)) pixels, 3 bytes each], [#com(p.at(0)) × #com(p.at(1)) × 3], [#com(D.sizes.bytes.photo)],
    [10 s of film], [30 pictures a second, #com(f.at(0)) by #com(f.at(1)) pixels], [#com(f.at(0)) × #com(f.at(1)) × 3 × 30 × 10], [#com(D.sizes.bytes.film)]), row-h: 5.4mm, lefts: (1, 2), others: right)
})
Ten seconds of sound take fewer bytes than one photo. Ten seconds of film take as many as about #calc.round(D.sizes.bytes.film / D.sizes.bytes.photo) photos.
#tint-note([Your turn])[The row #bits(D.turn) runs from desk to desk. Number: #blank(w: 12mm) Letter: #blank(w: 10mm) Black mats: #blank(w: 10mm)]

#page-end()
#sec([Die die must know], [three facts, four sizes and some words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Bits mean nothing without a rule.], [The rule is the encoding. Read by another rule, the same bits say something else.]),
    (2, [_n_ bits give 2#super[_n_] patterns.], [Each pattern can stand for one colour, one level of loudness or one character.]),
    (3, [To get a size, multiply.], [Take the bits for one, and how many there are. Divide by 8 for bytes. 1~kB is 1,000 bytes, and 1~MB is 1,000~kB.]),
  ).map(((n, a, b)) => block(width: 100%, height: 21.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.8em, below: 0.6em, breakable: false, grid(columns: (86mm, 1fr), column-gutter: 5mm, align: left + top, {
    set text(size: 9.3pt)
    ruled((15mm, 1fr), ([size of], [in bits]), (
      [text], [characters × bits for each],
      [image], [width × height × *colour depth*],
      [sound], [*sample rate* × *bit depth* × seconds],
      [video], [bits of a *frame* × frames a second × seconds, \ and the sound]), row-h: auto, others: left)
  }, {
    set text(size: 9pt)
    set par(leading: 0.55em)
    [*Pixel:* one dot of an image. *Resolution:* its width and height in pixels. *Colour depth:* bits for one pixel. *Sample:* the level of a sound at one moment. *Sample rate:* samples a second (Hz). *Bit depth:* bits for one sample. *Frame:* one image of a video. *Character set:* a list that gives each character a number. ASCII has 128. Unicode has those of the world's scripts, and *UTF-8* stores each in 1 to 4 bytes. *Metadata:* data about the data.]
  }))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Two rows run from desk to desk. Nobody in the row moves a hand.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, ruled((1fr, 27mm, 27mm, 50mm), ([the row], [number desk], [letter desk], [picture desk]), (
      bits(D.q1.row, size: 11pt), blank(w: 16mm), blank(w: 16mm), bare(8, 1, w: 5mm),
      bare(8, 1, w: 5mm), blank(w: 16mm), text(size: 12pt, weight: 700, D.q1.letter), bare(8, 1, w: 5mm)), row-h: 7.4mm))
  #part("a", m: 2)[Fill in the table. Shade the black mats.]
  #part("b", m: 1)[Both rows run on to the loudness desk. Which cheer is louder, and how do you know? #ln(1)]
  #part("c", m: 1)[The list at the letter desk ends at 127, so one hand is always down there. It is worth #blank(w: 12mm).]
]
#Q(2, parts: true)[
  The score is 7. It can run to the number desk as the *number* 7, or to the letter desk as the *character* 7. In the list of the letter desk the characters 0 to 9 stand in order, and 0 is 48.
  #part("a", m: 1)[The number 7: #bare(8, 1, w: 5mm) #h(8mm) The character 7: #bare(8, 1, w: 5mm)]
  #part("b", m: 1)[The two rows differ in two hands, worth #blank(w: 12mm) and #blank(w: 12mm).]
  #part("c", m: 1)[Now the score is #D.q2.score. Bytes as a number: #blank(w: 10mm) #h(3mm) Bytes as characters: #blank(w: 10mm)]
  #part("d", m: 1)[A phone number is made of digits. Why is it still stored as characters? #ln(1)]
]
#Q(3, parts: true)[
  Three rows reach the picture desk. The gecko has eaten the note with the width of the picture.
  #block(above: 0.7em, below: 0.6em, D.q3.mats.map(r => bits(r, size: 10.4pt)).join(h(5mm)))
  #beside(grid(columns: (auto, auto), column-gutter: 7mm, align: top, ..D.q3.widths.map(w => [#caption[#w mats wide] #bare(w, calc.quo(24, w), w: 4.8mm)])), {
    part("a", m: 2)[Lay the 24 mats in both grids, row after row.]
    part("b", m: 1)[One of them shows the number #blank(w: 11mm).]
    part("c", m: 1)[What must be stored beside the pixels, so that an image keeps its shape? Give the word for such data too. #ln(1)]
  })
]

#page-end()
#land(2)
#Q(4, parts: true)[
  A picture of a cup is 12 mats wide and 8 high. With one bit for each mat there are two colours. With more bits there can be more.
  #beside(mat-rows(D.q4.cup, w: 2.9mm), {
    {
      set text(size: 9.3pt)
      ruled((44mm, 15mm, 15mm, 15mm, 15mm), ([bits for one mat], ..D.q4.depths.map(n => [#n])), (
        [colours to choose from], [#D.q4.first.colours], [], [], [],
        [bits for the whole picture], [#D.q4.first.bits], [], [], []), row-h: 6mm)
    }
    part("a", m: 2)[Fill in the table.]
  }, gap: 7mm)
  #part("b", m: 1)[The shop sells mats in #D.q4.colours colours. To allow all of them, one mat needs at least #blank(w: 11mm) bits.]
  #part("c", m: 1)[“From 2 bits to 4 bits everything doubles.” What does double, and what does not? #ln(1)]
]
#Q(5, parts: true)[
  The loudness desk can also work the other way round: it listens to a real cheer and writes down the level. The drawing shows #T.seconds seconds. The desk measures twice a second, at the dotted lines.
  #block(above: 0.7em, below: 0.4em, align(center, wave))
  #part("a", m: 2)[Write the level at each dotted line into the box below it.]
  #part("b", m: 1)[Each level is stored in #T.bits bits. The first two samples are #bare(3, 1, w: 5mm) and #bare(3, 1, w: 5mm).]
  #part("c", m: 1)[Join your eight samples with a ruler. What did people hear that your line does not show? #ln(1)]
  #part("d", m: 1)[Now it measures *four* times a second. The loudest sample is at #blank(w: 13mm) s. Level: #blank(w: 9mm)]
  #part("e", m: 1)[Bits for the #T.seconds seconds: twice a second #blank(w: 12mm), four times a second #blank(w: 12mm).]
]

#Q(6, parts: true)[
  Four messages have arrived, and each is #D.q6.long bits long. In each, one number is missing.
  #part("a", m: 1)[*Text:* #blank(w: 11mm) characters, with 8 bits for each.]
  #part("b", m: 1)[*Picture:* 16 mats wide and #blank(w: 11mm) high, with 2 bits for each mat.]
  #part("c", m: 1)[*Sound:* 10 seconds, with 8 samples a second and #blank(w: 11mm) bits for each sample.]
  #part("d", m: 1)[*Film:* 5 seconds, with #blank(w: 11mm) pictures a second, each 8 by 4 mats with 1 bit for a mat.]
]

#page-end()
#Q(7, parts: true)[
  Ten seconds of cheering, with #D.q7.cheer.at(0) samples a second of #D.q7.cheer.at(1) bits each, make #com(D.q7.bits) bits. Only #D.q7.limit can be sent. Change *one* number, and by as little as you can. There are two ways.
  #part("a", m: 2)[Fewer samples: #blank(w: 11mm) a second, 8 bits each. Bits in all: #blank(w: 14mm) What gets lost? #ln(1)]
  #part("b", m: 2)[Fewer bits: 16 samples a second, #blank(w: 11mm) bits each. Bits in all: #blank(w: 14mm) What gets lost? #ln(1)]
]
#land(3)
#Q(8, parts: true)[
  On the court, a game master calls out the next desk. In a computer, nobody does. A file with a picture of the telematch begins with these three bytes: #D.q8.begins.map(r => box(mono(r, size: 9.8pt, weight: 600))).join(h(2.6mm))
  #part("a", m: 1)[At the letter desk they say #range(3).map(_ => blank(w: 10mm)).join(h(1.6mm)).]
  #part("b", m: 1)[What does a program learn from these three characters, before it reads the rest? #ln(1)]
  #part("c", m: 1)[Opened as plain text, the file is full of strange characters. Have the bits changed? Explain. #ln(1)]
  #part("d", m: 1)[Mend this sentence: “The computer can see that the file is a picture.” #ln(1)]
]
#Q(9, parts: true)[
  The sign of an MRT station has the same name in three scripts. The Tamil name is made of six characters: three letters, and three signs that are written on them or beside them.
  #beside({ v(1mm); station }, [In UTF-8 a letter from A to Z takes 1 byte. Each character of the Chinese name takes 3 bytes, and so does each of the Tamil name.])
  #part("a", m: 2)[Bytes for the Latin name: #blank(w: 11mm) #h(3mm) the Chinese name: #blank(w: 11mm) #h(3mm) the Tamil name: #blank(w: 11mm)]
  #part("b", m: 1)[A program keeps #D.q9.room bytes for a name. It cuts off the #blank(w: 22mm) name after #blank(w: 9mm) characters.]
  #part("c", m: 1)[Unicode has one list for all scripts, not one list for each. Give one advantage for this sign. #ln(1)]
]
#Q(10, parts: true)[
  #let s = D.q10.sticker
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    [A messaging app has animated stickers. This one has #s.at(0) by #s.at(1) pixels and lasts #s.at(4) seconds, with #s.at(3) pictures a second and no sound. Each pixel takes 4 bytes: for red, green, blue, and how see-through it is.],
    grid(columns: 3, column-gutter: 1.6mm, sticker(-24deg), sticker(0deg), sticker(24deg)))
  #part("a", m: 2)[Bytes for one picture: #blank(w: 24mm) #h(2mm) Pictures: #blank(w: 12mm) #h(2mm) Bytes for the sticker: #blank(w: 27mm)]
  #part("b", m: 1)[The app allows #D.q10.kb KB, here #D.q10.kb × 1,024 = #com(D.q10.limit) bytes. The sticker is #blank(w: 13mm) times as large.]
  #part("c", m: 1)[With half the width and half the height, it is still #blank(w: 13mm) times as large as the app allows.]
  #part("d", m: 1)[Real stickers have all their pixels and keep to the limit. How can that be? #ln(1)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top),
    [A nurse visits patients at home with a digital stethoscope and a tablet. The stethoscope records the sound of a heart with #com(D.q11.heart.at(0)) samples a second and a bit depth of #D.q11.heart.at(1) bits. The tablet keeps the recording, a photo of a healing knee and a typed note. Nothing is compressed.],
    bag)
  #part("a", m: 3)[Describe how the sound of the heart is stored as binary data. #lines(3, gap: 6.6mm)]
  #part("b", m: 2)[Calculate the size of a recording of #D.q11.heart.at(2) seconds in kilobytes. Show your working. #lines(2, gap: 6.6mm)]
  #part("c", m: 2)[The photo has a resolution of #com(D.q11.knee.at(0)) by #com(D.q11.knee.at(1)) pixels and a colour depth of #D.q11.knee.at(2) bits. Calculate its size in bytes. Show your working. #lines(2, gap: 6.6mm)]
  #part("d", m: 2)[One patient reads Tamil only, so the nurse types the note in Tamil. Explain why ASCII cannot store it, and how Unicode can. #lines(2, gap: 6.6mm)]
]

#sec([Jio a friend], [set your own question])
Lay a picture with 30 mats, black and white, in a rectangle of your choice. Write it as one line of bits. A friend gets the line, and not the width. Which pictures does your friend find, and which one is yours?
#jio-box(q-lines: 2, a-lines: 2)

#sec([Knock next door], [other points of view], note: [The same bits look different from each flat. Knock on at least two doors.])
#K(1)[An ordinary telephone line takes #com(D.door1.at(0)) samples a second of #D.door1.at(1) bits each. \ Bits in a second: #blank(w: 18mm) #h(3mm) Bytes in a minute: #blank(w: 20mm) \ It leaves out high sounds, and those are what tells an S from an F. So what do people have to do when they spell a name, and why?][#lines(1, gap: 6.6mm)]

#page-end()
#K(5)[#grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top), [The price labels of a supermarket are made of electronic paper. Each has #D.door5.size.at(0) by #D.door5.size.at(1) pixels in black, white or red. A new picture reaches it by radio, and the battery should last for five years. \ Bits for one pixel, at least: #blank(w: 11mm) \ Bytes for one picture: #blank(w: 19mm) \ The boss wants yellow as well, and then green. \ Extra bytes for yellow: #blank(w: 17mm) \ Extra bytes for yellow and green: #blank(w: 17mm)], label)]
#K(6)[In a village in Yunnan, many people had a surname that means “a flying bird”. Computers could not type its character. For their identity cards many of them took a similar one, which means “duck”. By 2023 China's list had more than #com(D.door6) characters. \ To give each of #com(D.door6) a number of its own, at least #blank(w: 11mm) bits are needed. \ What should have changed here, the name or the list? Say why.][#lines(1, gap: 6.6mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([Twice the sample rate makes a sound twice as loud.], [An image takes more bits when you zoom in.], [A text in English cannot be stored in Unicode.], line-gap: 6.6mm, gap: 0.7em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Write the whole sum with its units first. Divide by 8 at the end, if the answer is in bytes.],
      [Say which kilobyte you use: 1,000 bytes or 1,024.],
      [“Better quality” is not enough. Say what you can now hear or see.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      The letter desk read O, not M. Somebody in the row had an itchy nose.
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.1.2")[#k("len(\"" + D.letters.word + "\")") is #D.letters.word.clusters().len(), but in UTF-8 the word takes #(D.letters.word.clusters().len() + 1) bytes. \ The character that takes two: #blank(w: 14mm)]
    v(0.6mm)
    M("B2.2.2")[The cup of question 4 is stored as a list of rows. #k("cup[7][0]") is the mat at the bottom left. Where is #k("cup[0][11]")? \ #blank(w: 50mm)]
    v(0.6mm)
    M("A1.2.1")[Web pages write a colour with six hex digits, such as #k(D.letters.colour). \ The colour depth is then #blank(w: 11mm) bits.]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.door, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
  })

#v(1fr)
#next-door-line[Next door, two flags go in and one comes out.]
]

#let key = keyplan(
  doors-note: [The other seven open along this floor. The floor shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the game, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 15 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [play it, before question 1])[Eight students stand in a row, each with a hand up or down. Four desks have a rule sheet each: number, letter, mats of paper, loudness. Call a desk, and the row runs there. Then send the same row to another one. Once, call none, and ask the class what the row means.]
    kp([Two speeds], [same flat])[*More time:* give the list of the letter desk, with the numbers from 48 to 90. \ *Flying:* a picture as in question 4 has three colours, and every three mats may share their bits. How few bits does it need?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
