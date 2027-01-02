// Blk 1 #01-02: the GPU. Its plan is blueprint/maps/a1-0102.json, and its numbers come from
// code/make_a1_0102_data.py, which plays every job of the pages with code/pegs.py.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.1.2")
#let D = json("../gen/a1-0102.json")
#let c = F.colour
#let ha(x) = hand(size: 9.8pt, if type(x) == content { x } else { str(x) })
// a whole number with its thousands set apart by commas
#let th(n) = { let s = str(n); let out = ""; for (i, d) in s.clusters().enumerate() { if i > 0 and calc.rem(s.len() - i, 3) == 0 { out += "," }; out += d }; out }
#let plain-stroke(x, y) = (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })

// ---------- drawings ----------
// a person: filled in when there is something to do, and only an outline when there is not
#let person(on: true, u: 1.0) = box(width: 1.9mm * u, height: 2.95mm * u, {
  let f = if on { ink } else { white }
  let s = (if on { ink } else { concrete }) + 0.45pt
  place(top + left, dx: 0.35mm * u, circle(radius: 0.6mm * u, fill: f, stroke: s))
  place(top + left, dx: 0.2mm * u, dy: 1.45mm * u, rect(width: 1.5mm * u, height: 1.5mm * u, radius: (top: 0.6mm * u), fill: f, stroke: s))
})
#let flag(w, on, outline: concrete) = polygon(fill: if on { c.deep } else { white }, stroke: (if on { c.deep } else { outline }) + 0.4pt, (0mm, 0mm), (w * 0.86, 0mm), (w * 0.43, w * 1.25))
// all the places of the line, in rows. `on` tells which flags are up, and `hands` where a person stands
#let flag-rows(n, in-row, w, on, pitch, hands: none) = box(width: in-row * w, height: calc.ceil(n / in-row) * pitch, {
  for r in range(calc.ceil(n / in-row)) {
    place(top + left, dy: r * pitch, line(length: in-row * w, stroke: 0.6pt + ink))
  }
  for i in range(n) {
    let (x, y) = (calc.rem(i, in-row) * w + w * 0.07, calc.quo(i, in-row) * pitch)
    place(top + left, dx: x, dy: y, flag(w, on(i)))
    if hands != none and hands(i) { place(top + left, dx: x + w * 0.43 - 0.9mm, dy: y + w * 1.25 + 0.15mm, person(u: 0.95)) }
  }
})
#let box-pile(rows, in-row, up, w: 9mm, bh: 1.45mm) = box(width: in-row * w, height: rows * bh, {
  for r in range(rows) { for k in range(in-row) {
    let on = r * in-row + k < up
    place(bottom + left, dx: k * w, dy: -r * bh, rect(width: w - 0.5mm, height: bh - 0.3mm, radius: 0.3mm, fill: if on { c.deep } else { white },
      stroke: if on { 0.4pt + c.deep } else { (paint: concrete, thickness: 0.45pt, dash: (1pt, 1pt)) }))
  } }
})
#let crowd(n, columns: 3) = box(width: columns * 2.5mm, height: calc.ceil(n / columns) * 2.68mm, for i in range(n) {
  place(top + left, dx: calc.rem(i, columns) * 2.5mm, dy: calc.quo(i, columns) * 2.68mm, person(on: false, u: 0.84))
})
#let cap(body) = cond(body, weight: 700, size: 7.4pt, fill: c.deep, track: 0.07em)
#let tell(body) = text(size: 8.8pt, body)

#let k(t) = box(raw(t))
// an answer line with a label in front of it
#let said(label) = block(above: 0.2em, below: 0.2em, grid(columns: (auto, 1fr), column-gutter: 2mm, align: (left + bottom, left + bottom),
  text(size: 9pt, fill: soft-ink, label), box(width: 100%, height: 6.4mm, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))))
// the first ten places of the line under a rule: the numbers that rule A reads, or the glances of rule B
#let rule-row(by) = box(width: 65mm, height: 9.6mm, {
  let w = 6.5mm
  let y = 3.2mm
  place(top + left, dy: y, line(length: 10 * w, stroke: 0.7pt + ink))
  for i in range(10) {
    let red = calc.even(i)
    place(top + left, dx: i * w + 1.1mm, dy: y, polygon(fill: if red { c.deep } else { white }, stroke: 0.7pt + (if red { c.deep } else { ink }), (0mm, 0mm), (4.3mm, 0mm), (2.15mm, 4.2mm)))
    if by == "place" {
      place(top + left, dx: i * w, dy: 0mm, box(width: w, align(center, mono(str(i + 1), size: 6.8pt, weight: 700))))
    } else if i > 0 {
      place(top + left, dx: (i - 1) * w + w / 2, dy: 0.5mm, curve(stroke: 0.7pt + ink, curve.move((0.3mm, 2.1mm)), curve.cubic((1.2mm, -0.4mm), (w - 1.4mm, -0.4mm), (w - 0.5mm, 1.7mm))))
      place(top + left, dx: i * w + w / 2 - 1.15mm, dy: 1.5mm, polygon(fill: ink, (0mm, 0.1mm), (1.3mm, -0.2mm), (0.75mm, 1mm)))
    }
  }
})
// one square of the map now, with the four beside it, and the same square a minute later
#let map-square = {
  let u = 3.7mm
  let grid-of(fills) = box(width: 5 * u, height: 4 * u, {
    for y in range(4) { for x in range(5) {
      place(top + left, dx: x * u, dy: y * u, rect(width: u, height: u, stroke: 0.4pt + concrete, fill: fills(x, y)))
    } }
  })
  let near(x, y) = (calc.abs(x - 2) + calc.abs(y - 1)) <= 1
  grid(columns: (auto, auto, auto), column-gutter: 1.6mm, row-gutter: 0.9mm, align: (center + horizon, center + horizon, center + horizon),
    grid-of((x, y) => if near(x, y) { c.main.lighten(45%) } else { white }), text(size: 11pt, weight: 700)[→],
    grid-of((x, y) => if x == 2 and y == 1 { c.deep } else { white }),
    text(size: 7.6pt, fill: soft-ink)[now], [], text(size: 7.6pt, fill: soft-ink)[a minute later])
}

#let pages = flat-pages[
#opener(
  before: (("A1.1.1", [cores, co-processors]),),
  story: [Lesson A1.1.2 on the site fills a stadium with painters. Here they peg flags.],
  agak: [A telematch is a morning of team games. The estate holds one today on its hard court, and two jobs must be done first. At every whistle, one champion does #D.pace steps. Each of #D.children children does one.
    #v(-0.6mm)
    (a) Peg #D.flags flags on a line. Who is done first? #blank(w: 27mm)
    #v(-0.8mm)
    (b) Build a tower of #D.boxes boxes. Who is done first? #blank(w: 27mm)])

#sec([Like this], [a worked example], note: [The champion is a grandmother who has pegged washing for fifty years.])
This is the court after the first whistle. Cover the table below, and say its four numbers first.
#v(-0.6mm)
#grid(columns: (120mm, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    [#cap[JOB 1: #D.flags FLAGS, EACH IN ITS OWN PLACE] #h(1fr) #box(baseline: 10%, person(u: 0.95)) #tell[the champion: *#D.pace flags up*]]
    v(-1.2mm)
    flag-rows(D.flags, 60, 2mm, i => i < D.pace, 3.7mm)
    v(-1mm)
    [#h(1fr) #tell[the forty, each at the start of six places: *#D.children flags up*]]
    v(-1.2mm)
    flag-rows(D.flags, 60, 2mm, i => calc.rem(i, 6) == 0, 5.9mm, hands: i => calc.rem(i, 6) == 0)
  },
  {
    cap[JOB 2: A TOWER OF #D.boxes BOXES]
    v(-0.6mm)
    grid(columns: (auto, auto, auto, auto, auto), column-gutter: (1.2mm, 7mm, 1.2mm, 2.4mm), align: bottom,
      box-pile(D.boxes, 1, D.pace), person(u: 1.1), box-pile(D.boxes, 1, 1), person(u: 1.1), crowd(D.children - 1))
    v(-1.4mm)
    grid(columns: (19mm, 1fr), tell[*#D.pace boxes up*], tell[*1 box up*, and #(D.children - 1) wait])
  })
#v(-1mm)
#{
  set text(size: 9.5pt)
  table(columns: (1fr, 40mm, 96mm), align: left + horizon, inset: (x: 5pt, y: 2.8pt), stroke: plain-stroke,
    ..thead([whistles needed], [#D.flags flags], [a tower of #D.boxes boxes]),
    [the champion], [#D.flags ÷ #D.pace = #D.worked.flags.champion], [#D.boxes ÷ #D.pace = #(D.boxes / D.pace), so *#D.worked.tower.champion*],
    [the forty], [#D.flags ÷ #D.children = *#D.worked.flags.forty*], [#D.worked.tower.forty, because only one box goes up at each whistle])
}
The teams are the same in both jobs. A flag does not wait for any other flag, so all forty children work at once. A box waits for the box under it, so one child works and #(D.children - 1) wait. A computer has both teams:
#v(-0.4mm)
#{
  set text(size: 9.5pt)
  set par(leading: 0.5em)
  table(columns: (47mm, 1fr), align: left + horizon, inset: (x: 5pt, y: 2.8pt), stroke: plain-stroke,
    ..thead([on the court], [inside the computer]),
    [the champion], [A *CPU* core. A CPU has a few cores, and each one is fast.],
    [the forty], [A *graphics processing unit* (GPU). It has thousands of small, simple *cores*, which work in *parallel*: at the same time.],
    [pegging #D.flags flags], [One small calculation, done on millions of items. For a *frame* of a game, it is the colour of every *pixel*.],
    [building the tower], [A chain of steps. Each step needs the result of the step before it.])
}
#v(-0.6mm)
#tint-note([Your turn])[Wipe #D.chairs wet chairs. Whistles: the champion #blank(w: 10mm), the forty #blank(w: 10mm). Flags or tower? #blank(w: 18mm)]

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A GPU], [has thousands of small, simple cores. They do the same calculation on many items at the same time.]),
    ([It suits], [jobs in which no item waits for another: *graphics rendering* (drawing each frame), *machine learning*, *simulation*.]),
    ([It does not suit], [a chain. When each step needs the one before, most of its cores wait, and a CPU core is faster.]),
  ).map(((a, b)) => block(width: 100%, height: 19.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Two rules give the same line of #D.flags flags: red, white, red, white, to its end.
  #v(-0.4mm)
  #grid(columns: (1fr, 66mm), column-gutter: 5mm, row-gutter: 1.6mm, align: (left + horizon, left + horizon),
    [*Rule A.* Odd places are red. Even places are white.], rule-row("place"),
    [*Rule B.* Look at the flag on your left. Peg the other colour.], rule-row("left"))
  #block(width: 100%, above: 0.6em, below: 0.2em, {
    set text(size: 9.5pt)
    table(columns: (22mm, 1fr, 1fr, 1fr), rows: (auto, 5.7mm, 5.7mm), align: (left + horizon, center + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 2.4pt), stroke: plain-stroke,
      ..thead([], [whistles: the champion], [whistles: the forty], [children who wait, at each whistle]),
      [rule A], ha(D.worked.flags.champion), ha(D.worked.flags.forty), ha(0),
      [rule B], [], [], [])
  })
  #part("a", m: 2)[Fill in the row for rule B.]
  #part("b", m: 1)[The two lines look the same. Which rule do you give the forty, and why? #ln(1)]
]
#Q(2, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    [Now build a wall. A box can go up as soon as the box under it is there. This wall has #D.wall.rows rows of #D.wall.in_a_row boxes.],
    box-pile(D.wall.rows, D.wall.in_a_row, D.boxes, w: 6.2mm, bh: 3.2mm))
  #part("a", m: 1)[For these #D.boxes boxes, the champion needs #blank(w: 10mm) whistles and the forty need #blank(w: 10mm).]
  #part("b", m: 1)[Another wall of #D.boxes boxes takes the forty #D.other_wall whistles. It has #blank(w: 10mm) rows of #blank(w: 10mm) boxes.]
  #part("c", m: 1)[What sets the time of the forty here: the number of boxes, of rows or of children? #blank(w: 19mm)]
]

#land(2)
#Q(3, parts: true)[
  More children come to help, each at one step a whistle. How many whistles do they need?
  #block(width: 100%, above: 0.6em, below: 0.2em, {
    set text(size: 9.5pt)
    table(columns: (58mm,) + (1fr,) * D.more.len(), rows: (auto, 5.7mm, 5.7mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.4pt), stroke: plain-stroke,
      ..thead([number of children], ..D.more.map(n => [#n])),
      [#D.flags flags, each in its own place], ha(D.worked.flags.forty), [], [], [],
      [a tower of #D.boxes boxes], ha(D.worked.tower.forty), [], [], [])
  })
  #part("a", m: 2)[Fill in the empty cells.]
  #part("b", m: 1)[What is the smallest number of children with the shortest time for the flags? #blank(w: 12mm)]
]
#Q(4, parts: true)[
  Eight teams have played eight games, and the committee wants one total from the #D.cards.count score cards. Card after card, one child needs #D.cards.one_by_one whistles, and it looks like a tower. But the forty can add in pairs: at each whistle, a child takes two cards and hands back one new card with their sum.
  #block(width: 100%, above: 0.6em, below: 0.2em, {
    set text(size: 9.5pt)
    table(columns: (50mm,) + (1fr,) * D.cards.columns, rows: (auto, 5.7mm, 5.7mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.4pt), stroke: plain-stroke,
      ..thead([whistle], ..range(1, D.cards.columns + 1).map(n => [#n])),
      [cards on the table before it], ha(D.cards.count), ..([],) * (D.cards.columns - 1),
      [sums done at this whistle], ha(calc.quo(D.cards.count, 2)), ..([],) * (D.cards.columns - 1))
  })
  #part("a", m: 2)[Fill in the table until one card is left. Whistles: #blank(w: 10mm) #h(3mm) Sums in all: #blank(w: 10mm)]
  #part("b", m: 2)[On a real computer, three ways to add #th(D.timed.numbers) numbers took #D.timed.times.at(0), #D.timed.times.at(1) and #th(D.timed.times.at(2)) millionths of a second. Which is which? \ CPU, one by one #blank(w: 13mm) #h(1fr) GPU, one by one #blank(w: 13mm) #h(1fr) the same GPU, in pairs #blank(w: 13mm)]
]

#page-end()
#Q(5, parts: true)[
  The game masters turn the court into the screen of a game. It has about #D.screen.million million pixels, and the colour of each one is worked out #D.screen.per_second times a second. One child works out one colour in a second.
  #part("a", m: 1)[Each second, #blank(w: 12mm) million colours are worked out. The court needs #blank(w: 12mm) million children.]
  #part("b", m: 1)[Singapore has about #D.screen.people_million million people. The court needs every one of them #blank(w: 11mm) times over.]
  #part("c", m: 1)[A GPU does it with #th(D.screen.cores) cores. So one small core works out #blank(w: 17mm) colours in a second.]
]

#land(3)
#Q(6)[
  Can many cores share out the job? Say what one item is, and what must be finished before it.
  #block(width: 100%, above: 0.6em, below: 0.2em, {
    set text(size: 9.5pt)
    set par(leading: 0.5em)
    table(columns: (1fr, 29mm, 32mm, 17mm), rows: (auto, 5.8mm, 9.4mm, 9.4mm, 9.4mm), align: (left + horizon, left + horizon, left + horizon, center + horizon), inset: (x: 4pt, y: 2.2pt), stroke: plain-stroke,
      ..thead([the job], [one item is], [finished before it], [can or not?]),
      [Make every pixel of a photo a little brighter.], ha[one pixel], ha[nothing], ha[can],
      [Scramble a password #th(D.scrambles) times. Each time, scramble the last result again.], [], [], [],
      [Try a thief's list of a million passwords. Scramble each one #th(D.scrambles) times and compare it.], [], [], [],
      [Train a neural network: multiply grids of numbers. A~row and a column make one number.], [], [], [])
  })
]
#Q(7, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    [A simulation forecasts a flash flood on a map of #th(D.flood.squares) squares. From the water in a square and in the four beside it, the program works out the water there one minute later. When every square is done, it starts again from the new map.],
    map-square)
  #part("a", m: 1)[Why can the squares of one minute be shared out among thousands of cores? #ln(1)]
  #part("b", m: 1)[However many cores there are, a forecast for one hour takes at least #blank(w: 11mm) rounds. Why? #ln(1)]
]
#land(4)
#Q(8, parts: true)[
  An eye clinic photographs the back of each patient's eye. A neural network looks for early signs of disease in the photo. It was trained with thousands of photos, on a computer with a GPU.
  #part("a", m: 2)[Describe the role of a GPU in a computer. #ln(2)]
  #part("b", m: 2)[Explain why a GPU is suitable for training the neural network. #ln(2)]
  #part("c", m: 2)[The waiting time of each patient is worked out from that of the patient before. Suggest why a GPU would not do this job faster. #ln(2)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same chip looks different from each flat. Knock on at least one door.])
#K(4)[In a video call, you blur the room behind you. For every frame, the laptop must decide which pixels are you, and blur the rest. On a slow laptop, one such app decides less exactly, and some of your hair is blurred too. Why does the app not just take longer over each frame?][#ln(2)]
#K(6)[In 2021, graphics cards ran short. Miners of digital coins and resellers with bots bought them as soon as they were on sale. One online shop then sold its cards by lottery. For each way of selling, name somebody who gains and somebody who loses.][#said([to the fastest click]) #said([by lottery, one card for each person])]

#v(3.5mm)
#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([A GPU is a faster kind of CPU.], [A GPU is only for pictures and games.], [Ten times the cores, one tenth of the time.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A1.1.1")[In a football video game, which one decides that it is a goal: the CPU, or its #box[co-processor], the GPU? Which one draws the net? \ goal #blank(w: 15mm) #h(1fr) net #blank(w: 15mm) #h(1fr)]
    M("B2.3.3")[Two loops run through every place #k("i") of an array. Loop 1 does #k("new[i] = old[i] + 20"). Loop 2 does #k("row[i] = row[i - 1] * 2"). \ The loop that a GPU can share out: #blank(w: 11mm) \ Copy what makes the other loop wait: \ #blank(w: 34mm)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 62mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- "A GPU is faster" is not enough. Say what its cores do at the same time.
     - Name the items of the scenario. "Data" is too vague.
     - Say what each item waits for, or that it waits for nothing.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[A notice at the court: "One cake takes 40 minutes in the oven. Thank you to the forty helpers who offered to bake it in one."]
  })

#v(2.5mm)
#tint-note([In real life])[Engineers simulate floods on GPUs. In one test, a map of #th(D.test.squares) squares took #D.test.cpu_minutes minutes on #D.test.cores CPU cores, and #D.test.gpu_minutes minutes on a GPU in the same computer.]
#v(1fr)
#next-door-line[SL: go on to \#01-04.]
]

#let key = keyplan(
  doors-note: [The other eight open in the flats beside this one. The level shows all ten.],
  side: {
    kp([Time], [half a lesson and one homework])[
      + Lesson: the first page and Landings 1 and 2.
      + Homework: Landing 3 and one door, on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [act it out, before question 1])[Give each pupil a slip with a small sum and blow a whistle: every sum is done at once. Now a chain: the first pupil takes a number, multiplies it by 3 and whispers the last digit to the next, to the end of the row. Time both. Which job would you give to one quick pupil?]
    kp([Two speeds], [same flat])[*More time:* play question 4 first with eight real cards. \ *Flying:* some new blocks of flats are put together from whole rooms that are made in a factory. Which part of the work is then like the flags, and which is still like the tower?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
