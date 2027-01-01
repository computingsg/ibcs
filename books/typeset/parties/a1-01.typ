// The block party of floor 01 in Blk A1 (A1.1): two pages for the learner and a key plan for the teacher.
// Its plan is blueprint/parties/a1-01.json. The numbers that the questions give come from
// code/make_a1_01_party_data.py, which works them out with the model code/live_show.py.
// A floor file imports this file and places `pages` and `key`.
#import "../flat.typ": *
#import "../cpu.typ": at, mid, tiny
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A1.1")
#let D = json("../gen/a1-01-party.json")
#let c = P.colour
// 40434 is printed as 40,434
#let num(n) = { let s = str(n); let k = s.len(); if k > 3 { s.slice(0, k - 3) + "," + s.slice(k - 3) } else { s } }
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let ul(w) = box(width: w, height: 3.6mm, baseline: 0.8mm, stroke: (bottom: 0.7pt + ink))
#let cell(body) = table.cell(align: center + horizon, body)

// ---------- question 1: one camera, one laptop drawn open, rented servers and 300 phones ----------
#let tag(l) = box(width: 4.4mm, height: 4.4mm, radius: 0.9mm, fill: ink, align(center + horizon, text(font: "Fira Sans", weight: 800, size: 8pt, fill: white, l)))
#let place-of(l, x, y, w, h, name, fill: white) = {
  at(x, y, rect(width: w * 1mm, height: h * 1mm, radius: 0.9mm, fill: fill, stroke: 0.9pt + ink))
  if l != none { at(x - 1.2, y - 1.2, tag(l)) }
  mid(x + w / 2, y + h / 2 + 0.5, w - 1, h - 1, text(font: "Fira Sans", stretch: 85%, weight: 600, size: 8.6pt, name))
}
#let arrow(x1, y1, x2, y2) = {
  place(top + left, line(start: (x1 * 1mm, y1 * 1mm), end: (x2 * 1mm, y2 * 1mm), stroke: 1.2pt + c.deep))
  let a = calc.atan2(x2 - x1, y2 - y1)
  place(top + left, dx: x2 * 1mm, dy: y2 * 1mm, rotate(a, origin: top + left, place(top + left, polygon(fill: c.deep, (0.6mm, 0mm), (-2.2mm, -1.3mm), (-2.2mm, 1.3mm)))))
}
#let scene = box(width: 160mm, height: 36.2mm, {
  // the camera on its three legs
  for x in (4.5, 10.5, 16.5) { place(top + left, line(start: (10.5mm, 13mm), end: (x * 1mm, 28.6mm), stroke: 1.1pt + ink)) }
  at(4.2, 5.2, rect(width: 12mm, height: 8mm, radius: 1mm, fill: c.main, stroke: 0.9pt + ink))
  at(6, 2.6, rect(width: 5mm, height: 2.6mm, radius: 0.6mm, fill: white, stroke: 0.8pt + ink))
  place(top + left, polygon(fill: white, stroke: 0.9pt + ink, (16.2mm, 7.6mm), (19.6mm, 6mm), (19.6mm, 12.4mm), (16.2mm, 10.8mm)))
  at(6, 7.4, circle(radius: 1.5mm, fill: white, stroke: 0.7pt + ink))
  at(6.8, 8.2, circle(radius: 0.7mm, fill: c.deep))
  arrow(21, 9.2, 27, 9.2)
  // the laptop, drawn open
  place(top + left, polygon(fill: wall-dark, stroke: 0.9pt + ink, (29mm, 28.6mm), (113mm, 28.6mm), (117mm, 31.2mm), (25mm, 31.2mm)))
  at(29, 0.6, rect(width: 84mm, height: 28mm, radius: (top: 1.6mm), fill: c.tint, stroke: 1.1pt + ink))
  at(32.4, 3.6, rect(width: 40mm, height: 22mm, radius: 1.2mm, fill: pale, stroke: 1.1pt + ink))
  at(34.4, 5, text(font: "Fira Sans", weight: 800, size: 9.6pt)[CPU])
  place-of("A", 35.4, 11.8, 15.6, 11.6, [registers])
  place-of("B", 54.2, 11.8, 15.6, 11.6, [cache])
  place-of("C", 77.2, 4, 17, 9.4, [RAM])
  place-of("D", 98.2, 4, 11.6, 9.4, [ROM])
  place-of("E", 77.2, 16.2, 17, 9.4, [SSD])
  place-of(none, 98.2, 16.2, 11.6, 9.4, [GPU])
  // the line, the rented servers, the phones
  arrow(114.4, 9.2, 123, 9.2)
  for k in range(3) {
    let y = 2.2 + k * 8.7
    at(124.5, y, rect(width: 17mm, height: 7.6mm, radius: 0.7mm, fill: white, stroke: 0.9pt + ink))
    for j in range(3) { at(135.5 + j * 1.8, y + 5, circle(radius: 0.5mm, fill: if j == 0 { c.main } else { concrete })) }
    for z in (2.6, 4.6) { place(top + left, line(start: (126.9mm, (y + z) * 1mm), end: (133.1mm, (y + z) * 1mm), stroke: 0.7pt + concrete)) }
  }
  at(123.3, 1, tag("F"))
  for (k, y) in (1, 10.2, 19.4).enumerate() {
    arrow(142.3, 14.4 + (k - 1) * 3, 150.1, y + 4.2)
    at(151.5, y, rect(width: 5.2mm, height: 8.4mm, radius: 0.8mm, fill: ink))
    at(152.1, y + 0.9, rect(width: 4mm, height: 5.8mm, fill: c.tint))
  }
  let under(x, w, body) = at(x - w / 2, 32.4, box(width: w * 1mm, align(center, text(size: 8.2pt, fill: soft-ink, body))))
  under(10.5, 21, [one camera])
  under(71, 84, [the laptop in the tent, drawn open])
  under(133, 30, [the rented servers])
  under(154.1, 18, [#D.residents phones])
  at(113.4, 4.6, box(width: 10mm, align(center, text(size: 8.2pt, fill: soft-ink)[line])))
})
#let items = ([the address of the next instruction], [the whole program that is running], [last year’s film, still on the laptop], [the first instructions after switch-on],
  [the sum that the ALU just worked out], [copies of what the CPU used just now], [the picture that a phone asks for next])
#let letter-box = box(width: 8mm, height: 4.9mm, stroke: 0.7pt + ink, radius: 1pt)
#let item-list(from, to) = table(columns: (1fr, 9mm), inset: (x: 2pt, y: 1.5pt), stroke: none, align: (left + horizon, right + horizon),
  ..range(from, to).map(i => (items.at(i), letter-box)).flatten())

#let pages = party-pages[
#title-block()
#grid(columns: (1fr, 52mm), column-gutter: 7mm, align: (left + horizon, left + horizon),
  block(above: 1.4em, below: 0.4em)[*The telematch, the estate’s morning of team games, goes out live today.* One camera films the hard court. A laptop in the tent compresses the film and sends it to a page that the committee rents. The questions come from all nine flats of the floor, and none says which flat it is from.],
  notice([This camera is live], turn: -1deg)[If you are off sick today, please stand behind it.])

#Q(1)[
  It is 9.14 a.m. A letter marks each place in the picture where something is kept.
  #v(0.6mm)
  #scene
  #v(-0.6mm)
  #part("a", m: 3)[Where is each of these now? Write one letter in each box. You may use a letter twice.]
  #v(-0.6mm)
  #pad(left: 6mm, grid(columns: (1fr, 1fr), column-gutter: 4mm, align: (left + top, left + top), item-list(0, 4), item-list(4, 7)))
  #v(-0.6mm)
  #part("b", m: 1)[A child trips over the cable, and the battery of the laptop is flat. Which places in the laptop lose all that they hold? Letters: #ul(24mm)]
]

#Q(2)[
  A film is a row of still pictures, called frames. The camera sends a new frame every #D.frame_ms ms. The laptop cuts each frame, #num(D.width) by #num(D.height) pixels, into blocks of #D.block by #D.block pixels. One small core of its GPU compresses one block in #D.core_ms ms, and no block waits for another.
  #part("a", m: 2)[Work back from the #D.frame_ms ms. One frame has #count-box(w: 17mm) blocks. To keep up with the camera, the laptop needs at least #count-box(w: 15mm) such cores.]
  #part("b", m: 1)[“Let the GPU compress the next #D.fps frames all at once,” says a volunteer. But a frame is stored as its difference from the compressed frame before it. Why does this plan fail? #dotted() #linebreak() #dotted()]
]

#Q(3)[
  At 10 a.m. a volunteer turns the compression off, “so that my grandmother sees it sharper”. A raw frame is about #D.raw_millions million bits, and the line from the tent carries #D.line_millions million bits a second.
  #part("a", m: 1)[The camera takes #num(D.a_minute) frames a minute. Through the line go #count-box() raw frames a minute.]
  #part("b", m: 1)[What does the grandmother see now? #dotted()]
  #part("c", m: 1)[The compression goes on again. Some fine detail still never reaches her phone, and no app can bring it back. Why not? #dotted() #linebreak() #dotted()]
]
#page-end()

#Q(4)[
  It is noon. The laptop has kept the film as it was sent: #D.hours hours at #D.sent_millions million bits a second.
  #part("a", m: 2)[8 bits are one byte, and 1 MB is a million bytes. The film takes #count-box(w: 15mm) MB. Circle the smallest disc that holds it: #h(5mm) #D.discs.map(((name, mb)) => box[#name #num(mb) MB]).join(h(9mm))]
  #part("b", m: 2)[Two members of the committee make plans. Write _can_ or _cannot_, and give the reason.]
  #v(-0.4mm)
  #pad(left: 6mm, table(columns: (72mm, 20mm, 1fr), rows: (auto, 10.6mm, 10.6mm), align: (left + horizon, center + horizon, left + horizon), inset: (x: 4pt, y: 2.6pt),
    ..thead([the plan], [can or cannot], [because]),
    [“The film is on the page that we rent. So we wipe it off the laptop.”], [], [],
    [“Next year #num(D.next_year) residents will watch. We rent more servers, only for that morning.”], [], []))
]

#Q(5)[
  A program on the laptop reads each frame from the camera, compresses it and sends it to the rented page. There, #D.residents residents watch at the same time.
  #part("a", m: 2)[Describe what the address bus and the data bus do when the CPU reads one pixel from RAM. #lines(2, gap: 6.6mm)]
  #part("b", m: 2)[The program reads each pixel several times. Explain how cache memory makes this faster. #lines(2, gap: 6.6mm)]
  #part("c", m: 2)[Each phone needs #D.sent_millions million bits a second, and the tent’s line carries #D.line_millions million. Explain why the committee rents servers and does not send the film to each phone from the laptop. #lines(2, gap: 6.6mm)]
]

#Q(6)[
  Each frame goes through three steps, and a step holds one frame. The laptop can finish a frame before it starts the next. Or the steps overlap: once a step is free, the next frame moves in.
  #v(0.4mm)
  #let S = D.steps
  #table(columns: (27mm, 15mm, 1fr, 15mm, 29mm, 29mm), align: (left + horizon,) + (center + horizon,) * 5, inset: (x: 4pt, y: 2.4pt),
    ..thead([], [take it in], [compress it], [send it], [frames a second, one after the other], [frames a second, with the overlap]),
    [the CPU alone], [#S.cpu.at("in") ms], [#S.cpu.squeeze ms], [#S.cpu.send ms], hand(str(D.example.a_second)), count-box(w: 12mm, h: 5mm),
    [with the GPU], [#S.gpu.at("in") ms], [copy #D.copy_ms ms, work #D.work_ms ms], [#S.gpu.send ms], count-box(w: 12mm, h: 5mm), count-box(w: 12mm, h: 5mm))
  #v(-1mm)
  #part("a", m: 2)[The camera sends #D.fps frames a second. My guess: #ul(9mm) of the four ways keep up. Now fill in the boxes. The first number is done: #S.cpu.at("in") + #S.cpu.squeeze + #S.cpu.send = #D.example.ms ms for a frame, and 1,000 ÷ #D.example.ms = #D.example.a_second.]
  #let ways = box[#tick-box#h(3pt)latency#h(2mm)#tick-box#h(3pt)throughput]
  #part("b", m: 2)[Tick what improves. Overlap:#h(2mm)#ways#h(1fr)GPU:#h(2mm)#ways]
  #part("c", m: 2)[A shop offers a GPU with twice as many cores, and the #D.work_ms ms of work become #D.less_work_ms. Should the committee buy it? Justify your answer with numbers. #lines(2, gap: 6.6mm)]
]

#sec([Double confirm], [check yourself], note: [Do this, then mark the rest on the site. Colour a window if its questions are right.])
#grid(columns: (45mm, 1fr, 15mm), column-gutter: (4mm, 4mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. *SL:* #in-words.at(boxes("sl")) boxes make *#num(P.box_totals.sl)*. *HL:* #in-words.at(boxes("sl") + boxes("hl")) boxes make *#num(P.box_totals.all)*.],
  windows(w: 9.6mm, h: 7mm, gap: 2.4mm),
  {
    qr(width: 13.5mm)
    v(-2.4mm)
    set par(leading: 0.4em)
    site-page(P.code, text(size: 7.8pt)[door code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.door)])
  })
#v(1fr)
#next-floor(slim: true)[There, everything is 0s and 1s.]
]

#let key = key(
  intro: [The mixed review of the floor. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.25fr, 1.25fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of the floor, with its pages closed.
      + Learners add up their boxes before any marking.
      + Then ask who got a question from the wrong flat's idea, and which word misled them.
    ],
    kp([For real], [four million bits])[A large video site asks for at least 4 million bits a second for live pictures of this size. Raw, they need more than 300 times as many. Real formats use blocks of several sizes, and a block can lean on its neighbours. The 1 ms, and blocks that never wait, are a simpler model.],
    kp([New here], [Q3 and Q6])[For question 3, ask what a viewer wants more: a sharp picture, or one that is not late. In question 6 the pace comes from outside the laptop, from the camera. Ask learners to name that pace before anyone says “buy”.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
