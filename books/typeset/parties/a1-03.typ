// The block party of floor 03 in Blk A1 (A1.3): two pages for the learner and a key plan for the teacher.
// Its plan is blueprint/parties/a1-03.json. What the questions give comes from code/make_a1_03_party_data.py, which
// takes it from the model code/last_hour.py.
// A floor file imports this file and places `pages` and `key`.
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A1.3")
#let D = json("../gen/a1-03-party.json")
#let c = P.colour
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let ul(w) = box(width: w, height: 3.6mm, baseline: 0.8mm, stroke: (bottom: 0.7pt + ink))
#let proc(s) = mono(s, size: 9pt, weight: 700)
#let degrees(n) = if n < 0 { "\u{2212}" + str(-n) } else { str(n) }
// the ms of the core that one of the three processes needs, by its letter
#let need(k) = D.processes.find(x => x.at(0) == k).at(2)

// ---------- the computer in real size: 65 mm by 30 mm ----------
#let board = box(width: 65mm, height: 30mm, {
  let at(x, y, b) = place(top + left, dx: x, dy: y, b)
  at(0mm, 0mm, rect(width: 65mm, height: 30mm, radius: 3mm, fill: c.tint, stroke: 1pt + ink))
  for (x, y) in ((3.5mm, 3.5mm), (61.5mm, 3.5mm), (3.5mm, 26.5mm), (61.5mm, 26.5mm)) { at(x - 1.4mm, y - 1.4mm, circle(radius: 1.4mm, fill: white, stroke: 0.8pt + ink)) }
  for i in range(20) { for j in range(2) { at(7.5mm + i * 2.54mm, 2mm + j * 2.3mm, circle(radius: 0.5mm, fill: white, stroke: 0.7pt + ink)) } }
  at(0mm, 10mm, rect(width: 12mm, height: 11mm, fill: white, stroke: 0.8pt + ink, radius: (right: 0.8mm), align(center + horizon, { set par(leading: 0.35em); cond([memory \ card], size: 6.8pt, weight: 500) })))
  at(22mm, 8.6mm, rect(width: 13mm, height: 13mm, fill: ink, radius: 0.8mm, align(center + horizon, { set par(leading: 0.35em); cond([one \ core], size: 8pt, weight: 700, fill: white) })))
  at(41mm, 10.2mm, { set par(leading: 0.45em); cond([This is its real size.], size: 7.6pt, weight: 500) })
  for (x, w) in ((7.4mm, 11mm), (37.4mm, 8mm), (50mm, 8mm)) { at(x, 25.4mm, rect(width: w, height: 5.4mm, fill: wall-dark, stroke: 0.8pt + ink, radius: 0.6mm)) }
})

// ---------- small pictures of the five things that it works ----------
#let icon(which) = box(width: 8mm, height: 5.6mm, {
  let at(x, y, b) = place(top + left, dx: x, dy: y, b)
  let s = 0.8pt + ink
  if which == "music" {
    at(0mm, 0mm, polygon(fill: white, stroke: s, (0.6mm, 1.9mm), (2.1mm, 1.9mm), (4mm, 0.4mm), (4mm, 5.2mm), (2.1mm, 3.7mm), (0.6mm, 3.7mm)))
    for (r, x) in ((1.1mm, 4.5mm), (2mm, 5.2mm)) { at(x, 2.8mm - r, curve(stroke: s, curve.move((0mm, 0mm)), curve.quad((r * 0.75, r), (0mm, 2 * r)))) }
  } else if which == "score" {
    at(0.2mm, 0.7mm, rect(width: 7.6mm, height: 4.2mm, radius: 0.5mm, fill: ink, align(center + horizon, text(font: "Fira Mono", weight: 700, size: 7pt, fill: lit)[2:1])))
  } else if which == "names" {
    at(1.7mm, 0.2mm, rect(width: 4.4mm, height: 2.6mm, fill: white, stroke: s))
    at(0.5mm, 2mm, rect(width: 6.8mm, height: 2mm, radius: 0.5mm, fill: wall-dark, stroke: s))
    at(1.7mm, 3.3mm, rect(width: 4.4mm, height: 2.2mm, fill: white, stroke: s))
  } else if which == "finish" {
    at(0.4mm, 3.6mm, rect(width: 7mm, height: 1.6mm, radius: 0.4mm, fill: wall-dark, stroke: s))
    at(1.5mm, 1.1mm, rect(width: 4.8mm, height: 2.5mm, radius: (top: 1.9mm), fill: c.main, stroke: s))
  } else {
    at(0.5mm, 1.7mm, rect(width: 6.8mm, height: 3.6mm, radius: 0.4mm, fill: white, stroke: s))
    at(0.2mm, 0.6mm, rect(width: 7.4mm, height: 1.3mm, radius: 0.5mm, fill: wall-dark, stroke: s))
    at(3.1mm, 2.5mm, polygon(fill: none, stroke: 0.6pt + ink, (0.8mm, 0mm), (0.8mm, 2mm)))
    at(3.1mm, 2.5mm, polygon(fill: none, stroke: 0.6pt + ink, (0mm, 0.5mm), (1.6mm, 1.5mm)))
    at(3.1mm, 2.5mm, polygon(fill: none, stroke: 0.6pt + ink, (0mm, 1.5mm), (1.6mm, 0.5mm)))
  }
})

// ---------- the scene: the computer, five cables and five processes ----------
#let scene = {
  let rh = 5.3mm
  let hh = 4.4mm
  let jobs = (
    ("music", [sends music to the sound chip], [#need("M") ms]),
    ("score", [draws the points on the board], [#need("S") ms]),
    ("names", [makes a certificate for the printer], [#need("N") ms]),
    ("finish", [looks at the two finish buttons], [under 1 ms]),
    ("cool", [reads the cool box every 5 minutes], [under 1 ms]))
  grid(columns: (65mm, 12mm, 1fr), align: (left + horizon, left + top, left + top),
    board,
    box(width: 12mm, height: hh + 5 * rh, for i in range(5) {
      let (y0, y1) = ((hh + 5 * rh) / 2 + (i - 2) * 3.4mm, hh + (i + 0.5) * rh)
      place(top + left, curve(stroke: 1.1pt + ink, curve.move((0mm, y0)), curve.cubic((6mm, y0), (5mm, y1), (11.4mm, y1))))
    }),
    table(columns: (10mm, 15.5mm, 1fr, 21.5mm), rows: (hh,) + (rh,) * 5, align: left + horizon, inset: (x: 3pt, y: 0pt), stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
      ..thead([], [process], [what it does], [needs the core]),
      ..jobs.map(((n, what, ms)) => (scale(88%, reflow: true, icon(n)), proc(n), text(size: 9.2pt, what), text(size: 9.2pt, ms))).flatten()))
}

// ---------- a row of the core, one cell for every 10 ms ----------
#let cw = 8mm
#let axis(n, step: 1, w: cw) = box(width: n * w, height: 3.6mm, for i in range(0, n + 1, step: step) { place(top + left, dx: i * w - 5mm, box(width: 10mm, align(center, cond(str(i * D.cell), size: 7pt, weight: 500, fill: soft-ink)))) })
#let cells(n, h: 6.2mm) = box(width: n * cw, height: h, { for i in range(n) { place(top + left, dx: i * cw, rect(width: cw, height: h, stroke: 0.6pt + concrete)) }; place(top + left, rect(width: n * cw, height: h, stroke: 0.9pt + ink)) })

// ---------- two races on one line of time, with the looks at the buttons ----------
#let races = {
  let (x0, mm) = (21mm, 1.59mm)
  let until = D.every * 3
  let (hh, rh, gap) = (4.4mm, 4.6mm, 6.6mm)
  let at(x, y, b) = place(top + left, dx: x, dy: y, b)
  box(width: x0 + until * mm + 8mm, height: hh + rh + 2 * gap + 0.6mm, {
    // the turns
    for r in range(3) { for (i, (k, n)) in D.round.enumerate() {
      at(x0 + (r * 3 + i) * 10 * mm, hh, rect(width: 10 * mm, height: rh, fill: if calc.even(i + r) { pale } else { white }, stroke: 0.5pt + concrete, align(center + horizon, mono(n, size: 7.4pt))))
    } }
    at(0mm, hh, box(width: x0 - 2mm, height: rh, align(left + horizon, cond([the core], size: 8pt))))
    // the looks
    at(0mm, 0mm, text(size: 8pt, fill: c.deep)[#mono("finish", size: 8pt, weight: 700) #cond([looks], size: 8pt, weight: 700, fill: c.deep)])
    for r in range(4) {
      at(x0 + r * D.every * mm - 0.5mm, hh - 0.6mm, rect(width: 1mm, height: rh + 2 * gap + 1mm, fill: c.main))
      at(x0 + r * D.every * mm - 8mm, 0mm, box(width: 16mm, align(center, cond([#(r * D.every)#if r == 3 [ ms]], size: 8pt, weight: 700, fill: c.deep))))
    }
    // the presses
    for (k, race) in D.races.enumerate() {
      let y = hh + rh + k * gap
      // a look between the two presses needs the room between them, so the labels then stand outside
      let between = range(4).any(r => race.at(0) < r * D.every and r * D.every < race.at(1))
      at(0mm, y + 1.6mm, box(width: x0 - 2mm, height: 4.6mm, align(left + horizon, cond(([first race], [next race]).at(k), size: 8pt))))
      at(x0, y + gap - 1mm, line(length: until * mm, stroke: 0.6pt + ink))
      for (lane, t) in race.enumerate() {
        let left-of = if between { lane == 0 } else { lane == 1 }
        at(x0 + t * mm - 1.3mm, y + gap - 3.4mm, polygon(fill: if lane == 0 { ink } else { white }, stroke: 0.8pt + ink, (0mm, 0mm), (2.6mm, 0mm), (1.3mm, 2.3mm)))
        at(if left-of { x0 + t * mm - 21.8mm } else { x0 + t * mm + 1.9mm }, y + gap - 4.2mm, box(width: 20mm, align(if left-of { right } else { left }, cond([lane #(lane + 1) at #t], size: 7.6pt, weight: 500))))
      }
    }
  })
}

#let pages = party-pages[
#title-block()
#v(0.6mm)
#grid(columns: (1fr, 42mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*It is 11 a.m. at the telematch, and one hour is left.* A computer smaller than a bus card looks after the rest. It has one core, and five processes share it. The questions come from all seven flats of the floor.],
  notice([Please do not unplug], turn: -1deg)[It also cools the drinks.])
#v(-1.4mm)
#scene

#Q(1)[
  Listen inside the computer. Who speaks: a process (P), the operating system (S), a driver (D) or a part of the hardware (H)? And which word fits? One word is left over.
  #part("a", m: 5)[abstraction · context switch · interrupt · polling · security · virtual memory]
  #v(-0.3mm)
  #pad(left: 6mm, table(columns: (1fr, 14mm, 46mm), rows: (auto,) + (5.8mm,) * 6, align: (left + horizon, center + horizon, left + horizon), inset: (x: 4pt, y: 1.2pt),
    ..thead([a sentence], [who], [the word]),
    [“One sheet in. Now 300 rows of dots, please.”], hand[D], hand[device management],
    [“Print this. I don’t care who made the printer.”], [], [],
    [“No more paper!”], [], [],
    [“Your 10 ms are over. I note where you stopped.”], [], [],
    [“Anything new? No? I’ll ask again in five minutes.”], [], [],
    [“Your user may not read these names, so you may not.”], [], []))
]

#Q(2)[
  At 0 ms, N (#proc("names"), #need("N") ms) has just got the core. S (#proc("score"), #need("S") ms) and then M (#proc("music"), #need("M") ms) want it too. The sound chip still has music for #D.left ms. If M is not done by then, there is silence until it is.
  #part("a", m: 3)[Fill in the rows. For how long is there silence?]
  #v(-0.2mm)
  #pad(left: 6mm, grid(columns: (39mm, D.cells * cw, 1fr), row-gutter: 1mm, align: (left + horizon, left + horizon, right + horizon),
    [], axis(D.cells), [],
    ..([A. First come, first served], [B. M has number 1, and nobody is cut short], [C. Turns of #D.cell ms]).map(x => ({ set par(leading: 0.42em); text(size: 9.2pt, x) }, cells(D.cells), [#count-box(w: 12mm) ms])).flatten()))
  #part("b", m: 1)[In plan C, N is done #count-box(w: 12mm) ms later than in plan A.]
  #part("c", m: 1)[There is no silence in plan A if the chip still has music for at least #count-box(w: 12mm) ms.]
]

#Q(3)[
  #part("a", m: 2)[At 11.20 an update of the operating system is ready. It needs the core for some minutes, and then a restart. Outline one reason to install it at once, and one reason to wait until noon. #lines(2, gap: 6.2mm)]
  #part("b", m: 3)[Evaluate the plan for next year: five small computers, one job each, no operating system. #lines(3, gap: 6.2mm)]
]
#page-end()

#Q(4)[
  A relay ends at two big buttons, one for each lane. In both races below, a film in slow motion shows lane 1 first, by #D.gap ms. But after the first race the board says TIE. The program: three processes take turns of #D.cell ms, and after each round #proc("finish") has one look at both buttons.
  #v(0.5mm)
  #races
  #part("a", m: 2)[Why is there a TIE after the first race, and not after the next? #dotted() #lines(1, gap: 6mm)]
  #part("b", m: 2)[The board is always right if the presses are at least #count-box(w: 12mm) ms apart. An Olympic final in 2024 was won by #D.final ms. For that, #proc("finish") needs at least #count-box(w: 12mm) looks a second.]
  #part("c", m: 2)[A helper changes the program: now each press calls the CPU at once. But the first press counts three times: the metal in a button bounces, on and off, for a few ms. Why did this not show before? And what must the handler do after the first call? #dotted() #lines(1, gap: 6mm)]
]

#Q(5)[
  At 11.50 two more processes start: #proc("winner") for a fanfare and a name, #proc("clock") for a countdown and a gong. Each needs the loudspeakers and the board together. #proc("winner") takes the loudspeakers first, #proc("clock") the board, and each keeps what it has. Soon there is no sound, and the board stands still.
  #part("a", m: 2)[#count-box(w: 10mm) of the seven are stuck. In the ring: #ul(34mm) Behind it: #ul(34mm)]
  #part("b", m: 1)[“After 10 ms the core is taken away from everybody. That is pre-emption, so there can be no deadlock.” What is wrong? #dotted()]
]

#Q(6)[
  Every five minutes #proc("cool") reads the thermometer in the cool box. At #D.on_at °C or more it switches the cooler on, and at #D.off_at °C or less off. In between, it changes nothing. At #D.pulled somebody digs for a cold drink and pulls out the plug of the thermometer. From now on the reading is #degrees(D.lost).
  #part("a", m: 2)[Shade the cells in which the cooler is on after the reading. These are #count-box(w: 10mm) of the #D.times.len().]
  #v(-0.6mm)
  #pad(left: 6mm, table(columns: (18mm,) + (1fr,) * D.times.len(), rows: (4.6mm, 5.6mm, 6.2mm), align: center + horizon, inset: (x: 1pt, y: 0pt), stroke: (x, y) => if x > 0 { 0.6pt + concrete },
    table.cell(align: left + horizon, stroke: none, cond([time], size: 8pt)), ..D.times.map(t => cond(t, size: 7.4pt, weight: 500, fill: soft-ink)),
    table.cell(align: left + horizon, stroke: none, cond([reading, °C], size: 8pt)), ..D.readings.map(r => text(size: 9.4pt, degrees(r))),
    table.cell(align: left + horizon, stroke: none, cond([cooler], size: 8pt)), ..D.times.map(t => if t == D.times.first() { hand(D.begins, size: 9.5pt) })))
  #part("b", m: 1)[At noon the drinks are warm. Is this a false alarm or a miss? #ul(20mm) In which cool box is the other one worse? #h(2pt) #tick-box #h(1pt) ice cream #h(4pt) #tick-box #h(1pt) medicine that must never freeze]
  #part("c", m: 1)[What should #proc("cool") do with a reading that cannot be true? #dotted()]
]

#sec([Double confirm], [check yourself])
#grid(columns: (52mm, 1fr, 15mm), column-gutter: (6mm, 6mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. The #in-words.at(boxes("sl")) boxes of questions 1 to 4 make *#P.box_totals.sl*. With questions 5 and 6, all #in-words.at(boxes("sl") + boxes("hl")) make *#P.box_totals.all*.],
  windows(w: 12mm, h: 8mm, gap: 2mm),
  {
    qr(width: 13.5mm)
    v(-2.4mm)
    set par(leading: 0.4em)
    site-page(P.code, text(size: 7.8pt)[door code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.door)])
  })
#v(1fr)
#next-floor(slim: true)[SL: go on to the review of the block.]
]

#let key = key(
  intro: [The mixed review of the floor. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of the floor, with its pages closed.
      + Learners add up their boxes before any marking.
      + For an encore, pairs act out question 5 with a bell and a board.
    ],
    kp([For real], [inside a sound chip])[Most sound chips call with an interrupt when a part of their store is empty. Many apps refill it every 10 ms. A larger store forgives a slow schedule, but then a press on “pause” is heard later.],
    kp([New here], [Q4 and Q5])[In question 4, interrupts mend one fault and bring another. Ask which method is better before anyone reads part (c). In question 5, ask what a process gives back after its turn, and what it keeps. Then ask why #mono("names") now runs faster.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
