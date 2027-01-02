// Blk 1 #01-03: CPU vs GPU. Its plan is blueprint/maps/a1-0103.json, and its numbers come from
// code/make_a1_0103_data.py, which plays every job of the pages on a clock with code/teams.py.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.1.3")
#let D = json("../gen/a1-0103.json")
#let c = F.colour
#let ha(x) = hand(size: 9.8pt, if type(x) == content { x } else { str(x) })
// a whole number with its thousands set apart by commas
#let th(n) = { let s = str(n); let out = ""; for (i, d) in s.clusters().enumerate() { if i > 0 and calc.rem(s.len() - i, 3) == 0 { out += "," }; out += d }; out }
#let plain-stroke(x, y) = (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let cap(body) = cond(body, weight: 700, size: 7.4pt, fill: c.deep, track: 0.07em)
#let tell(body) = text(size: 8.4pt, body)

// ---------- drawings ----------
// a person: filled in when there is something to do, and only an outline when there is not
#let person(on: true, u: 1.0) = box(width: 1.9mm * u, height: 2.95mm * u, {
  let f = if on { ink } else { white }
  let s = (if on { ink } else { concrete }) + 0.45pt
  place(top + left, dx: 0.35mm * u, circle(radius: 0.6mm * u, fill: f, stroke: s))
  place(top + left, dx: 0.2mm * u, dy: 1.45mm * u, rect(width: 1.5mm * u, height: 1.5mm * u, radius: (top: 0.6mm * u), fill: f, stroke: s))
})
// the two kinds of stamp
#let star(w, on: true) = box(width: w, height: w, polygon(fill: if on { c.deep } else { white }, stroke: (if on { c.deep } else { concrete }) + 0.5pt,
  ..range(10).map(i => { let r = if calc.even(i) { 0.5 } else { 0.21 }; let a = i * 36deg - 90deg; (w * (0.5 + r * calc.cos(a)), w * (0.54 + r * calc.sin(a))) })))
#let heart(w, on: true) = {
  let at(x, y) = (w * x / 24, w * y / 24)
  box(width: w, height: w, curve(fill: if on { c.deep } else { white }, stroke: (if on { c.deep } else { concrete }) + 0.5pt,
    curve.move(at(12, 22.5)),
    curve.cubic(at(12, 22.5), at(2, 15.5), at(2, 8.6)),
    curve.cubic(at(2, 5.2), at(4.6, 2.5), at(7.7, 2.5)),
    curve.cubic(at(9.6, 2.5), at(11.2, 3.5), at(12, 5)),
    curve.cubic(at(12.8, 3.5), at(14.4, 2.5), at(16.3, 2.5)),
    curve.cubic(at(19.4, 2.5), at(22, 5.2), at(22, 8.6)),
    curve.cubic(at(22, 15.5), at(12, 22.5), at(12, 22.5)),
    curve.close()))
}
// the caller, with a loudhailer, and what comes out of it
#let caller(words, u: 1.9, w: 34mm) = box(width: w, height: 2.95mm * u, {
  place(top + left, person(u: u))
  place(top + left, dx: 1.5mm * u, dy: 0.15mm * u, polygon(fill: c.deep, (0mm, 0.45mm * u), (1.5mm * u, 0mm), (1.5mm * u, 1.3mm * u), (0mm, 0.85mm * u)))
  place(top + left, dx: 3.3mm * u, dy: -0.15mm, hand(size: 8.6pt, words))
})
#let asking(u: 1.0) = box(width: 2.6mm * u, height: 3.4mm * u, {
  place(bottom + left, person(u: u))
  place(top + left, line(start: (1.5mm * u, 2.3mm * u), end: (2.3mm * u, 0.25mm * u), stroke: (paint: ink, thickness: 0.42mm * u, cap: "round")))
})
#let any-questions = box(width: 100%, height: 11.5mm, {
  place(bottom + left, caller["Any questions?"])
  for i in range(D.children) { place(bottom + left, dx: 34mm + calc.rem(i, 40) * 2.95mm, dy: -calc.quo(i, 40) * 4.9mm, asking(u: 1.12)) }
  for i in range(D.champions) { place(bottom + left, dx: 155.5mm + i * 5.6mm, { person(u: 1.9); place(bottom + left, dx: 2.9mm, dy: 0.2mm, star(2.2mm)) }) }
})
// one whistle: eight of the eighty, each with a wristband of one kind. Only the children of the kind that is called have work
#let whistle(call) = box(width: 64mm, height: 7.6mm, {
  let show-kind = (star: star, heart: heart)
  for (i, k) in D.kinds.picture.enumerate() {
    place(bottom + left, dx: i * 7.9mm, person(on: k == call, u: 1.75))
    place(bottom + left, dx: i * 7.9mm + 3.7mm, dy: -1.1mm, (show-kind.at(k))(2.9mm, on: k == call))
  }
})
// an answer line with a label in front of it
#let said(label) = block(above: 0.2em, below: 0.2em, grid(columns: (auto, 1fr), column-gutter: 2mm, align: (left + bottom, left + bottom),
  text(size: 9.5pt, label), box(width: 100%, height: 6.6mm, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))))
// stamps done against seconds: a straight line for the champions, and stairs for the eighty
#let chart = {
  let (w, h) = (88mm, 36mm)
  let (ox, oy) = (9.5mm, 1.5mm)
  let X(t) = ox + w * t / D.chart.until
  let Y(n) = oy + h * (1 - n / D.chart.top)
  let small(body) = text(size: 7.6pt, body)
  box(width: ox + w + 2mm, height: oy + h + 7.8mm, {
    for n in range(0, D.chart.top + 1, step: 320) {
      place(top + left, line(start: (ox, Y(n)), end: (ox + w, Y(n)), stroke: (if n == 0 { 0.8pt } else { 0.35pt }) + (if n == 0 { ink } else { rule-grey })))
      place(top + left, dy: Y(n) - 1.3mm, box(width: ox - 1.4mm, align(right, small[#n])))
    }
    for t in range(0, D.chart.until + 1, step: 20) {
      place(top + left, line(start: (X(t), Y(0)), end: (X(t), Y(0) + 0.9mm), stroke: 0.6pt + ink))
      place(top + left, dx: X(t) - 5mm, dy: Y(0) + 1.4mm, box(width: 10mm, align(center, small[#t])))
    }
    place(top + left, dx: ox, dy: Y(0) + 4.6mm, box(width: w, align(center, small(text(fill: soft-ink)[seconds since the start]))))
    // the champions
    place(top + left, line(start: (X(0), Y(0)), end: (X(D.chart.until), Y(D.chart.line.at(1))), stroke: 1.3pt + ink))
    // the eighty
    let (x0, y0) = D.chart.stairs.at(0)
    let path = (curve.move((X(0), Y(0))), curve.line((X(x0), Y(0))))
    let last = 0
    for (t, n) in D.chart.stairs {
      path.push(curve.line((X(t), Y(last))))
      path.push(curve.line((X(t), Y(n))))
      last = n
    }
    place(top + left, curve(stroke: (paint: c.deep, thickness: 2.1pt, join: "miter"), ..path))
    // names and two places to look at
    place(top + left, dx: X(15), dy: Y(262), small(strong[the champions]))
    place(top + left, dx: X(103.5) - 24mm, dy: Y(800), box(width: 24mm, align(right, small(text(fill: c.deep, strong[the eighty])))))
    place(top + left, dx: X(33), dy: Y(0) - 3.6mm, small(text(fill: c.deep)[the briefing]))
    let t = D.worked.at(str(D.tie)).eighty
    place(top + left, dx: X(t) - 1.25mm, dy: Y(D.tie) - 1.25mm, circle(radius: 1.25mm, fill: white, stroke: 1pt + ink))
    place(top + left, line(start: (X(t) - 1.1mm, Y(D.tie) - 1.1mm), end: (X(t) - 4.4mm, Y(D.tie) - 5.6mm), stroke: 0.5pt + ink))
    place(top + left, dx: X(t) - 42mm, dy: Y(D.tie) - 9mm, box(width: 41mm, align(right, small[after #t seconds, #D.tie each])))
    place(top + left, line(start: (X(x0) + 0.9mm, Y(y0) + 0.3mm), end: (X(x0) + 5mm, Y(y0) + 0.3mm), stroke: 0.5pt + ink))
    place(top + left, dx: X(x0) + 5.6mm, dy: Y(y0) - 1.1mm, small[the first #y0, after #x0 seconds])
  })
}

#let pages = flat-pages[
#opener(
  before: (("A1.1.2", [many equal items]),),
  story: [Lesson A1.1.3 on the site calls them two very different brains. Here they are two teams.],
  agak: [A telematch is a morning of team games, and every visitor's wristband needs a stamp. #if D.champions == 4 [Four] champions do one a second each. #if D.children == 80 [Eighty] children need #D.whistle seconds each, all on one whistle, after a briefing of #D.briefing seconds.
    #v(-0.6mm)
    (a) One visitor needs a stamp now. Which team is faster? #blank(w: 27mm)
    #v(-0.8mm)
    (b) At how many wristbands do the two teams tie? About #blank(w: 15mm)])

#sec([Like this], [a worked example], note: [The teams are new, and so are their numbers.])
Read the chart before the table. When do the eighty finish their first stamps, and where do the lines meet?
#v(-0.4mm)
#grid(columns: (66mm, 1fr), column-gutter: 8mm, align: (left + top, right + top),
  {
    cap[FOUR CHAMPIONS: ANY STEP]
    v(-0.5mm)
    grid(columns: (1fr,) * 4, align: center + top, row-gutter: 1mm,
      ..range(D.champions).map(_ => person(u: 2.3)),
      ..([stamps], [ties], [counts], [writes]).map(x => text(size: 8pt, x)))
    v(0.6mm)
    cap[EIGHTY CHILDREN: ONE STEP, ON ONE WHISTLE]
    v(-0.2mm)
    caller["Stamp!"]
    v(-1mm)
    box(width: 66mm, height: 4 * 4.1mm, for i in range(D.children) {
      place(top + left, dx: calc.rem(i, 20) * 3.3mm, dy: calc.quo(i, 20) * 4.1mm, person(u: 1.15))
    })
  },
  {
    align(left, cap[STAMPS DONE, SECOND BY SECOND])
    v(-0.8mm)
    chart
  })
#v(-1mm)
#{
  set text(size: 9.5pt)
  let w(n) = D.worked.at(str(n))
  table(columns: (28mm, 1fr, 1fr), align: left + horizon, inset: (x: 5pt, y: 2.8pt), stroke: plain-stroke,
    ..thead([wristbands], [the champions], [the eighty]),
    [1], [*#w(1).champions second*], [#D.briefing + #D.whistle = *#w(1).eighty seconds*],
    [#D.tie], [#D.tie ÷ #D.champions = *#w(D.tie).champions seconds*], [#D.briefing + #D.rounds.at(str(D.tie)) rounds of #D.whistle = *#w(D.tie).eighty seconds*],
    [#th(D.large)], [#th(D.large) ÷ #D.champions = *#th(w(D.large).champions) seconds*], [#D.briefing + #D.rounds.at(str(D.large)) rounds of #D.whistle = *#w(D.large).eighty seconds*])
}
One stamp now? Take a champion. At #D.tie wristbands the teams tie. For thousands, take the eighty.
#v(-0.4mm)
#{
  set text(size: 9.5pt)
  set par(leading: 0.5em)
  table(columns: (47mm, 1fr), align: left + horizon, inset: (x: 5pt, y: 2.8pt), stroke: plain-stroke,
    ..thead([on the court], [in the computer]),
    [four champions], [A *CPU*: a few powerful cores, for varied *sequential* work, one step after another.],
    [eighty children], [A *GPU*: hundreds or thousands of simple cores, for *parallel* work. They are in groups, and a group does the same step at the same time.],
    [the briefing], [The data is copied from RAM to the GPU's own memory. The CPU sends commands.],
    [the wait for the first stamp], [*Latency*: the time from the start to the first result.],
    [how steeply a line climbs], [*Throughput*: results in a second. The champions do #D.pace.champions, the eighty #D.pace.eighty once they begin.])
}
#v(-0.6mm)
#tint-note([Your turn])[#th(D.turn) wristbands. Seconds: the champions #blank(w: 12mm), the eighty #blank(w: 12mm).]

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A CPU], [is built for low latency. A few powerful cores do varied work, full of decisions. Large caches keep data close to them.]),
    ([A GPU], [is built for high throughput. Many simple cores and a fast memory of its own do one step on a lot of data.]),
    ([Together,], [they divide the tasks and share the data. The CPU coordinates: it sends commands, and waits for the results.]),
  ).map(((a, b)) => block(width: 100%, height: 19.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#let grid-table(columns, rows, ..cells, inset-y: 2.4pt, first: left) = block(width: 100%, above: 0.6em, below: 0.3em, {
  set text(size: 9.5pt)
  table(columns: columns, rows: rows, align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 4pt, y: inset-y), stroke: plain-stroke, ..cells)
})
#Q(1, parts: true)[
  A bank has two jobs for its computer. Which number matters in each, and so which processor?
  #with-marks(2, grid-table((1fr, 36mm, 24mm), (auto, 5.7mm, 5.7mm),
    ..thead([the job], [latency or throughput?], [CPU or GPU?]),
    [Check one card payment while the shopper waits.], [], [],
    [By tomorrow, use one formula on 90 million payments.], [], []))
]
#Q(2, parts: true)[
  At the next telematch nobody briefs the eighty, because they know the job. Fill in the last row.
  #with-marks(1, grid-table((52mm,) + (1fr,) * D.no_briefing.wristbands.len(), (auto, 5.7mm, 5.7mm),
    ..thead([wristbands], ..D.no_briefing.wristbands.map(n => th(n))),
    [seconds: the champions], ..D.no_briefing.champions.map(n => ha(th(n))),
    [seconds: the eighty, not briefed], [], [], [], []))
  #part("a", m: 1)[Now the teams tie at #blank(w: 12mm) wristbands, not at #D.tie.]
  #part("b", m: 1)[A phone's CPU and GPU share one memory. Why is its GPU useful even for small jobs? #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  Now there are several kinds of stamp: stars for players, hearts for helpers. A champion takes the right one each time. But at "Stars!", every child with another kind waits. Fill in the empty cells.
  #v(-0.6mm)
  #grid(columns: (auto, 1fr, auto, 1fr), column-gutter: 3mm, align: left + horizon,
    hand(size: 9.4pt)["Stars!"], whistle("star"), hand(size: 9.4pt)["Hearts!"], whistle("heart"))
  #with-marks(2, grid-table((72mm,) + (1fr,) * D.kinds.columns.len(), (auto, 5.7mm, 5.7mm, 5.7mm),
    ..thead([kinds of stamp, equally many in every round], [one], [two], [four]),
    [seconds for #D.kinds.wristbands wristbands: the champions], ..D.kinds.columns.map(_ => ha(D.kinds.champions)),
    [seconds for #D.kinds.wristbands wristbands: the eighty], ha(D.kinds.eighty), [], [],
    [children who wait at each whistle], ha(D.kinds.waiting), [], []))
  #part("a", m: 1)[The champions win when there are #blank(w: 10mm) kinds or more.]
  #part("b", m: 1)[Which kind of statement in a program makes some GPU cores wait like this? #blank(w: 25mm)]
]
#Q(4, parts: true)[
  Stamping makes people hungry. The champions eat #D.raisins.a_second.champions raisins a second, one each. The eighty eat #D.raisins.a_second.eighty a second, also during the briefing. Fill in the empty cells.
  #{
    let (s1, s2) = D.raisins.seconds
    with-marks(1, grid-table((26mm, 1fr, 1fr, 1fr, 1fr), (auto, 5.7mm, 5.7mm),
      ..thead([wristbands], [seconds: the champions], [seconds: the eighty], [raisins: the champions], [raisins: the eighty]),
      [#D.raisins.jobs.at(0)], ha(s1.champions), ha(s1.eighty), ha(D.raisins.given), [],
      [#th(D.raisins.jobs.at(1))], ha(th(s2.champions)), ha(s2.eighty), [], []))
  }
  #part("a", m: 2)[For #D.raisins.jobs.at(0) wristbands, each team can be the right choice. Complete both sentences.
    #said([Choose the champions if])
    #said([Choose the eighty if])]
  #v(1mm)
  #part("b", m: 1)[Raisins a second are like *power*, in watts, and raisins in all are like *energy*. A GPU needs more power than a CPU. When does it still use less energy? #ln(1)]
]

#page-end()
#Q(5)[
  The eighty are a model of a GPU, and a model is never the whole truth. Tick one box in each row.
  #grid-table((1fr, 25mm, 22mm, 14mm), (auto,) + (5.5mm,) * 4, inset-y: 2.2pt,
    ..thead([is true of], [the eighty only], [a GPU only], [both]),
    ..([One item alone takes as long as a full round.], [A worker who waits can go and help somebody else.], [Millions of items are finished every second.], [The orders come from somebody else.]).map(x => (x, tick-box, tick-box, tick-box)).flatten())
]

#land(3)
#Q(6, parts: true)[
  In a game, the CPU works out the next picture while the GPU draws this one. So the slower of the two sets the pace. A new part takes half the time of the old. How many pictures a second then?
  #{
    let g = D.games
    with-marks(2, grid-table((1fr, 15mm, 15mm, 24mm, 21mm, 21mm), (auto, 5.7mm, 5.7mm), inset-y: 2.2pt,
      ..thead([for each picture (1,000 ms are one second)], [CPU], [GPU], [pictures a second], [with a new CPU], [with a new GPU]),
      [A city: #th(g.city.people) people choose their way], ha[#g.city.cpu ms], ha[#g.city.gpu ms], ha(D.pictures.city), [], [],
      [A car race in the rain], ha[#g.race.cpu ms], ha[#g.race.gpu ms], ha(D.pictures.race), [], []))
  }
  #part("a", m: 1)[A player of both games has money for one new part. Which one do you advise, and why? #ln(1)]
]
#Q(7, parts: true)[
  A chat program on your own computer reads its whole model, #D.model.gb GB of numbers, for every word. A graphics card first reads what fits in its own memory, with a *bandwidth* of #D.model.own GB a second. Then the rest comes from RAM, at #D.model.far GB a second. Fill in the last column.
  #{
    let m = D.model
    with-marks(2, grid-table((1fr, 30mm, 34mm, 38mm), (auto, 5.7mm, 5.7mm), inset-y: 2.2pt,
      ..thead([two graphics cards at one price], [cores], [its own memory], [seconds for each word]),
      ..("A", "B").map(k => ([card #k], [#th(m.cards.at(k).cores)], [#m.cards.at(k).memory GB], [])).flatten()))
  }
  #part("a", m: 1)[Card A has more cores. Why do they not help here? #ln(1)]
  #part("b", m: 1)[A CPU core reads RAM too. What does it have, so that it needs RAM less often? #blank(w: 22mm)]
]
#land(4)
#Q(8, parts: true)[
  A driving school has a simulator. The learner sits in a driver's seat, and three screens show the street around it. The computer has a CPU and a GPU, and shows 60 new pictures every second.
  #part("a", m: 2)[Distinguish between the core architecture of a CPU and that of a GPU. #ln(2)]
  #part("b", m: 2)[Explain why the CPU works out what each pedestrian in the street does next. #ln(2)]
  #part("c", m: 3)[Describe how the CPU and the GPU work together to show each new picture. #ln(3)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same two chips look different from each flat. Knock on at least one door.])
#K(5)[Every night, a power company simulates a thousand versions of the next day, sunny or not, to plan its electricity. On rented CPUs, a night costs \$#D.rewrite.before. On a rented GPU it would cost \$#D.rewrite.after. But a programmer must first rewrite the program: #if D.rewrite.weeks == 3 [three] weeks at \$#th(D.rewrite.a_week) a week. That is paid back after #blank(w: 13mm) nights. Do you agree to it, and why?][#ln(2)]
#K(9)[For years, articles said that a GPU was #D.measured.claimed.at(0) to #th(D.measured.claimed.at(1)) times as fast as a CPU. In #D.measured.year, engineers timed #D.measured.programs programs on both, and the GPU was #D.measured.average times as fast on average. The engineers worked for a maker of CPUs. Write two questions that you would ask before you believe either number.][#ln(2)]

#v(3.5mm)
#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([The chip with more cores is faster.], [A GPU takes more power, so it wastes energy.], [With a good GPU, a computer needs no CPU.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.4.1")[An O(n²) program takes #D.square.cpu second on a CPU and #D.square.gpu seconds on a GPU. The input grows to ten times its size. Seconds: \ CPU #blank(w: 15mm) #h(1fr) GPU #blank(w: 15mm) #h(1fr) \ What has the GPU not changed? #blank(w: 16mm)]
    M("A1.1.2")[Many video files store a frame as what has changed since the frame before. To get all the frames back: flags or a tower? #blank(w: 14mm)]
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
    [- To distinguish, put both sides of one point in one sentence: "A CPU has ..., whereas a GPU has ..."
     - "Faster" needs a job. Say of what kind, and how large.
     - Energy is power multiplied by time. Do not mix up the two words.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[The briefing ends with "Any questions?" Eighty hands go up. The four champions start to stamp.]
  })

#v(3mm)
#any-questions
#v(2mm)
#tint-note([In real life])[In Singapore, a learner driver must train on a simulator before the practical test. Its scenes include wet roads and a cyclist in a blind spot.]
#v(1fr)
#next-door-line[What is kept close at hand?]
]

#let key = keyplan(
  doors-note: [The other eight open in the flats beside this one. The level shows all ten.],
  side: {
    kp([Time], [half a lesson and one homework])[
      + Lesson: the first page and Landings 1 and 2.
      + Homework: Landing 3 and one door, on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [act it out, before question 1])[Cut 60 slips of paper. One pupil is the champion, and initials one slip a second. The others wait while you read out a briefing of 10 seconds. Then each initials one slip at your clap, which comes every five seconds. Race for 4 slips, then for 60. At how many slips would they tie?]
    kp([Two speeds], [same flat])[*More time:* leave out question 7, and do question 4 (a) in pairs, one pupil for each team. \ *Flying:* with one kind of stamp, the teams tie at #D.tie wristbands. Where do they tie with two kinds, with three, and with four? And how could the wristbands be handed out so that nobody waits?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
