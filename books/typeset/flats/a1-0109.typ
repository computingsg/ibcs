// Blk 1 #01-09: cloud services. Its plan is blueprint/maps/a1-0109.json, and its numbers come from
// code/make_a1_0109_data.py, which checks them against the model in code/rent.py.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.1.9")
#let D = json("../gen/a1-0109.json")
#let c = F.colour

#let ha(x) = hand(size: 9.6pt, if type(x) in (int, float) { str(x) } else { x })
// ---------- the pictures: what stands there when the committee arrives, yours in the colour of the block and the company's in grey ----------
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let poly(fill: white, stroke: 0.6pt + ink, ..points) = place(top + left, polygon(fill: fill, stroke: stroke, ..points.pos().map(p => (p.at(0) * 1mm, p.at(1) * 1mm))))
#let seg(a, b, stroke: 0.7pt + ink) = place(top + left, line(start: (a.at(0) * 1mm, a.at(1) * 1mm), end: (b.at(0) * 1mm, b.at(1) * 1mm), stroke: stroke))
#let slab(mine: false) = {
  let paint = 0.7pt + if mine { c.main } else { white }
  poly(fill: if mine { c.tint } else { wall-dark }, stroke: if mine { 1pt + c.deep } else { 0.7pt + ink }, (0.4, 16.4), (23.6, 16.4), (20.2, 8.6), (3.8, 8.6))
  poly(fill: none, stroke: paint, (3, 15.2), (21, 15.2), (18.8, 9.8), (5.2, 9.8))
  seg((12, 15.2), (12, 9.8), stroke: paint)
}
#let person(x, y, shirt) = {
  at(x - 1.6, y + 0.8, rect(width: 3.2mm, height: 3.9mm, radius: (top: 1.5mm, bottom: 0.3mm), fill: shirt, stroke: 0.6pt + ink))
  at(x - 1.2, y - 1.2, circle(radius: 1.2mm, fill: ink))
}
#let tent(x) = {
  for dx in (0.6, 6.2) { seg((x + dx, 6.4), (x + dx, 11), stroke: 0.8pt + ink) }
  poly(fill: concrete, (x, 6.6), (x + 3.4, 2.2), (x + 6.8, 6.6))
  poly(fill: white, stroke: none, (x + 2.3, 6.35), (x + 3.4, 2.6), (x + 4.5, 6.35))
}
#let speaker(x) = {
  seg((x + 1.3, 6.4), (x + 1.3, 11), stroke: 0.9pt + ink)
  at(x, 2.9, rect(width: 2.6mm, height: 4mm, radius: 0.4mm, fill: ink))
  at(x + 0.5, 4.7, circle(radius: 0.8mm, fill: wall-dark))
  at(x + 0.85, 3.5, circle(radius: 0.45mm, fill: wall-dark))
}
#let scene(way) = box(width: 24mm, height: 17mm, {
  slab(mine: way == 0)
  if way == 0 {
    seg((3.6, 3), (3.6, 10), stroke: 0.9pt + ink)
    at(0.2, 1.2, box(width: 9.4mm, height: 4mm, fill: c.deep, radius: 0.6mm, align(center + horizon, cond([OURS], weight: 700, size: 7.2pt, fill: white, track: 0.08em))))
    person(15.2, 6.4, c.main)
    seg((16.4, 8.8), (18.2, 8), stroke: 0.9pt + ink)
    seg((18.9, 4.6), (17.6, 12), stroke: 0.9pt + ink)
    poly(fill: lit, (16.9, 11.8), (18.5, 12.1), (18.9, 14.2), (15.7, 13.6))
  }
  if way == 1 {
    // a power point on a post, and a tap
    seg((5.6, 7), (5.6, 10), stroke: 0.9pt + ink)
    at(3.8, 3.4, rect(width: 3.6mm, height: 3.6mm, radius: 0.4mm, fill: white, stroke: 0.7pt + ink))
    for (x, y) in ((5.3, 4.1), (4.6, 5.5), (6, 5.5)) { at(x, y, rect(width: 0.6mm, height: 0.8mm, fill: ink)) }
    seg((18.6, 4.4), (18.6, 10), stroke: 1.5pt + ink)
    seg((18.8, 5), (15.9, 5), stroke: 1.5pt + ink)
    seg((16.1, 5), (16.1, 6.4), stroke: 1.5pt + ink)
    seg((17.6, 3.6), (19.6, 3.6), stroke: 1.2pt + ink)
    at(15.6, 7.3, circle(radius: 0.5mm, fill: pen))
  }
  if way >= 2 { tent(2.2); tent(15); speaker(10.7) }
  if way == 3 {
    place(top + left, curve(stroke: 1.1pt + ink, curve.move((7.6mm, 12.6mm)), curve.quad((12mm, 17mm), (16.4mm, 12.6mm))))
    person(6.2, 10.6, concrete)
    person(17.8, 10.6, concrete)
  }
})
#let brick(w) = {
  let mine = w == "you"
  box(width: 100%, height: 6.7mm, radius: 1.2pt, fill: if mine { c.tint } else { wall-dark }, stroke: if mine { 1pt + c.deep } else { 0.6pt + concrete },
    align(center + horizon, text(size: 9.2pt, weight: if mine { 700 } else { 400 }, fill: if mine { c.deep } else { ink }, if mine [you] else [the company])))
}
// the people on the page at once, hour by hour: every bar is drawn to the same scale
#let crowd-pic = {
  let (bar, tall) = (1.9mm, 15.5mm)
  let scale-of(n) = tall * n / 4000
  box(width: 50mm, height: 24mm, {
    place(top + left, dx: 2.9mm, dy: 0.2mm, text(size: 8pt)[*#D.page.busy* at once])
    place(top + left, dx: 11mm, dy: tall - 4.4mm, text(size: 8pt)[*#D.page.quiet* at once, hour after hour])
    for i in range(24) {
      let h = if i == 0 { tall } else { scale-of(D.page.quiet) }
      place(top + left, dx: i * bar, dy: tall - h, rect(width: bar - 0.3mm, height: h, fill: c.deep))
    }
    place(top + left, dy: tall + 0.35mm, line(length: 24 * bar, stroke: 0.7pt + ink))
    for (i, l) in ((0, [9 a.m.]), (12, [9 p.m.]), (21.4, [9 a.m.])) { place(top + left, dx: i * bar, dy: tall + 1.2mm, text(size: 7.4pt, fill: soft-ink, l)) }
  })
}
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, first: left) = table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ticks(n) = (tick-box,) * n
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// the guest list on a bamboo pole, and the cloud that brings the rain
#let pole-pic = box(width: 46mm, height: 18mm, {
  for (x, y, r) in ((30, 1.6, 2.6), (34, 0.2, 3.6), (39.4, 1.4, 2.9)) { at(x, y, circle(radius: r * 1mm, fill: concrete)) }
  at(30, 4, rect(width: 15.2mm, height: 3.2mm, radius: 1.6mm, fill: concrete))
  for (x, y) in ((32, 9), (35.4, 10.4), (38.8, 8.8), (42, 10.2)) { seg((x, y), (x - 0.7, y + 2), stroke: 0.9pt + pen) }
  seg((0, 6.4), (28.4, 4.9), stroke: 1.8pt + concrete)
  for (x, turn, words) in ((2, -3deg, [GUEST LIST]), (11, -3deg, [page 2]), (20, -3deg, [page 3])) {
    at(x, 6.2 - x * 0.05, rotate(turn, origin: top + left, reflow: false, box(width: 7mm, height: 10mm, fill: white, stroke: 0.7pt + ink, {
      place(top + center, dy: -0.9mm, rect(width: 1.1mm, height: 2mm, fill: c.main, stroke: 0.4pt + ink))
      place(top + center, dy: 1.7mm, box(width: 7mm, align(center, { set par(leading: 0.2em); cond(words, weight: 700, size: 4.6pt, track: 0em) })))
      for i in range(3) { place(top + left, dx: 1.1mm, dy: (5.4 + i * 1.3) * 1mm, line(length: 4.6mm, stroke: 0.5pt + rule-grey)) }
    })))
  }
})

#let pages = flat-pages[
#opener(
  before: (("A1.1.7", [secondary storage]),),
  story: [Lesson A1.1.9 on the site orders a pizza in four ways.],
  side: { v(3.5mm); notice([For rent], turn: -0.8deg, fill: c.tint)[One hard court. Floor, tap, power point. No tent. \ Rain included.] },
  agak: [Our hard court is being repainted. You are on the committee that must rent another one for the telematch, and there is more than one way to rent. Four things are needed: a court with power and water; tents, chairs and sound; the games; the guest list.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
      set text(size: 9.4pt)
      [#cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(5pt) How many of the four are still your job?]
      v(-1.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.7mm, align: (left + bottom, right + bottom),
        [(a) You rent a bare court.], blank(w: 14mm),
        [(b) You rent a court with tents, chairs and sound.], blank(w: 14mm),
        [(c) You pay a company to run the whole morning.], blank(w: 14mm))
    })])

#sec([Like this], [four ways to get a court], note: [Each layer stands on the one below. Read a column from the ground up.])
#{
  let small(body) = text(size: 9.2pt, body)
  let cap(body) = cond(body, weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  let names = ([our own \ court], [a bare \ court], [a court with \ tents and sound], [a company \ runs it all])
  let long = ([in a cupboard], [infrastructure \ as a service], [platform \ as a service], [software \ as a service])
  set par(leading: 0.42em)
  grid(columns: (30mm, 1fr, 1fr, 1fr, 1fr, 43mm), column-gutter: 2mm, row-gutter: (1.4mm, 1.8mm, 1mm, 1mm, 1mm, 2mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon, left + horizon),
    [], ..range(4).map(scene), [],
    align(bottom, cap([AT THE TELEMATCH])), ..names.map(n => text(size: 9pt, weight: 700, n)), align(bottom, cap([IN A COMPUTER])),
    ..range(3, -1, step: -1).map(l => (small(D.layers.at(l).court), ..D.table.at(l).map(brick), small(D.layers.at(l).computer))).flatten(),
    small[what it is called], ..range(4).map(w => { if w == 0 { text(size: 9.2pt, weight: 700)[your own \ server] } else { xcond(D.ways.at(w).cloud, size: 12.4pt) }; linebreak(); text(size: 7.8pt, fill: soft-ink, long.at(w)) }), [])
}
#v(0.8mm)
From left to right, 4, 3, 2 and 1 of the four are your job. Even a company that runs everything cannot know who is coming. In the cloud, the company is the cloud provider, and you are its customer.
#v(-1mm)
#tint-note([Your turn])[You rent the court with tents and sound. A loudspeaker breaks. Whose job is that? #blank(w: 30mm) \ Nobody understands the rules of a game. Whose job is that? #blank(w: 30mm)]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([The cloud is rented computers.], [They stand in data centres. You reach them over the internet, when you need them, and you pay for what you use.]),
    ([Three things to rent.], [*IaaS*: virtual servers, storage, networks. *PaaS*: a place that runs your code. *SaaS*: a finished app, such as mail in a browser.]),
    ([Four words to compare them.], [*Control*: what may I change? *Flexibility*: can I fit it to my job? *Resource management*: who looks after it? *Resource availability*: is there enough when needed?]),
  ).map(((a, b)) => block(width: 100%, height: 25.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Two friends and you wrote a sign-up page for the telematch. It can run on IaaS or on PaaS.
  #table-part("a", m: 2, {
    set text(size: 9.4pt)
    ruled((1fr, 20mm, 20mm), ([whose job is it? Y: you and your friends. C: the cloud company.], [on IaaS], [on PaaS]), (
      [Swap a broken disk.], ha[C], ha[C],
      [Install the security updates of the operating system.], [], [],
      [Mend a mistake in the program behind the page.], [], [],
      [Notice the rush at 9 a.m. and start more servers.], [], [],
      [Decide who may read the phone numbers.], [], []), row-h: 5.5mm)
  })
  #part("b", m: 1)[You can all program. For IaaS, somebody must also know how to #blank(w: 46mm).]
]
#Q(2, parts: true)[
  The page could also be a ready-made form, which is SaaS. What can you do with each?
  #table-part("a", m: 2, {
    set text(size: 9.4pt)
    ruled((1fr, 24mm, 24mm), ([tick all that you can do], [your page, PaaS], [a form, SaaS]), (
      [Have a page tonight without writing a program.], ..ticks(2),
      [Change the questions that the page asks.], ..ticks(2),
      [Add a rule of your own: the oldest players get the tent in the shade.], ..ticks(2),
      [Change a setting deep in the operating system.], ..ticks(2)), row-h: 5.5mm)
  })
  #part("b", m: 1)[More control: with #blank(w: 16mm). For this, you have to #blank(w: 66mm).]
]

#land(2)
#Q(3, parts: true)[
  Sign-up opens on a Monday at 9 a.m. and closes one week later. One server can serve #D.page.each people at once. Renting it costs #D.page.rent an hour, buying it costs #D.page.buy (all invented). First guess the rent for the week: #box[\$#blank(w: 12mm)].
  #table-part("a", m: 2, grid(columns: (1fr, 50mm), column-gutter: 5mm, align: (left + top, left + bottom), {
    set text(size: 9.3pt)
    ruled((1fr, 12mm, 15mm, 15mm, 24mm), ([when], [hours], [at once], [servers], [hours × servers]), (
      [the first hour], [1], D.page.busy, [], [],
      [every other hour], [#D.page.rest], [#D.page.quiet], [], [],
      table.cell(colspan: 4, align: right + horizon)[the rent for the week, in dollars], []), row-h: 6.2mm)
  }, crowd-pic))
  #part("b", m: 1)[Somebody forgets to give the spare servers back. Now the week costs \$#blank(w: 18mm).]
  #part("c", m: 1)[An owner must buy #blank(w: 9mm) for \$#blank(w: 16mm). After the first hour, #blank(w: 9mm) of them stand idle.]
]
#Q(4, parts: true)[
  Three other estates needed such a page. Each chose another model, and each was right.
  #table-part("a", m: 2, {
    set text(size: 9.4pt)
    table(columns: (16mm, 1fr), rows: (auto,) + (6.4mm, 7.6mm, 7.6mm), align: left + horizon, inset: (x: 3.4pt, y: 2.2pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([they chose], [a fact about the estate or its page that makes this choice right]),
      [*SaaS*], ha[It asks for a name, a block and a game. Any ready-made form can do that.],
      [*PaaS*], [], [*IaaS*], [])
  })
  #part("b", m: 1)[The PaaS estate's programmer moves away. What should it choose now, and what does it lose? #ln(1)]
]

#page-end()
#Q(5)[
  Go back to the rented court. Is each sentence true of the court, of the cloud, or of both?
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    let three = ([court], [cloud], [both]).map(x => text(fill: soft-ink, weight: 600, x))
    ruled((1fr, 16mm, 16mm, 16mm), ([what somebody says], [circle], [one in], [each row]), (
      [You pay for the hours that you use.], ..three,
      [Ask for ten more, and you have them ten minutes later.], ..three,
      [Strangers use the same one at the same time, and you never see them.], ..three,
      [If you do not pay the rent, you are locked out.], ..three,
      [With no internet, you cannot get in.], ..three,
      [You can walk in and touch it.], ..three), row-h: 5mm)
  })
]

#land(3)
#Q(6, parts: true)[
  Three true stories from the cloud. Whose job was it to prevent each one?
  #table-part("a", m: 2, {
    set text(size: 9.4pt)
    set par(leading: 0.5em)
    ruled((1fr, 20mm, 20mm), ([tick one in each row], [the firm \ that rents], [the cloud \ company]), (
      [For almost ten years, anybody could look up where two million cars had been. One setting of the car maker's database was wrong.], ..ticks(2),
      [Thieves copied the records of many firms. They logged in with stolen passwords, and nothing asked them for a second step.], ..ticks(2),
      [Batteries caught fire in a data centre in Singapore, and apps stopped.], ..ticks(2)), row-h: (9.2mm, 9.2mm, 5.5mm))
  })
  #part("b", m: 1)[A manager says: "With SaaS, our data is their job." Which story proves this wrong, and how? #ln(1)]
]
#Q(7, parts: true)[
  After that fire, some services were back the same morning. Others were gone for days.
  #part("a", m: 1)[The customers of the first kind had paid for #blank(w: 78mm).]
  #part("b", m: 2)[In 2024, a cloud company deleted the servers of a pension fund in Australia by mistake. The fund had paid for the same thing as in (a). Why did it not help, and what did help in the end? #lines(2, gap: 6.2mm)]
]

#land(4)
#Q(8, parts: true)[
  A group rescues wild animals. People report an animal in trouble with the group's app, which sends the place and a photo. On most days #D.rescue.usual reports come in. After a storm, #D.rescue.storm come in an hour. The group has one programmer and no other computer staff.
  #part("a", m: 1)[State the service model that leaves only the app and its data to the group. #h(1fr) #blank(w: 22mm)]
  #part("b", m: 2)[Explain how a cloud service can keep the app available after a storm. #lines(2, gap: 6.2mm)]
  #part("c", m: 4)[The programmer suggests IaaS, so that the group can install special software that names the animal in each photo. Evaluate this suggestion. #lines(4, gap: 6.1mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same cloud looks different from each flat. Knock on at least one door.])
#K(5)[A software company bought servers for #D.boss.bought. Its cloud bill fell from #D.boss.before to #D.boss.after a year, so the servers had paid for themselves after about #blank(w: 10mm) months. Why did buying pay here, and not in question 3?][#ln(1)]
#v(1.6mm)
#K(6)[The cloud's computers must be kept cool. Singapore paused new data centres in 2019, and many went to Johor, across the strait. Some kinds can use 50 million litres of water a day, and Johor now turns those away. Who gains from a data centre, who pays, and what would be fairer?][#ln(2)]
#v(1.6mm)
#K(10)["Distinguish between IaaS and SaaS. [2]" A candidate writes: "With IaaS you rent servers, storage and networks, and you look after the operating system and the apps yourself." This earns 1 mark. Why only 1? Add the sentence that earns the other.][#ln(2)]

#v(1.6mm)
#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([The cloud has no computers.], [More control is always better.], [Renting is always cheaper.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B1.1.2")[From IaaS to PaaS to SaaS, more of the machine is hidden from you. Which of the four big ideas is this? #blank(w: 32mm)]
    M("A2.4.4")[The guest list travels to a cloud company over the internet. \ What hides it on the way? #blank(w: 31mm) \ Who can read it there? #blank(w: 28mm)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 88mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- Name the layer, then who looks after it. "You do less" is too vague.
     - Tie each of the four words, such as control, to a fact of the scenario.
     - "Evaluate" wants both sides, then a decision. It may go either way.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint, grid(columns: (1fr, 46mm), column-gutter: 3mm, align: (left + top, right + horizon),
      [Grandmother hears that the guest list is in the cloud. "Quick, bring it in. It is going to rain!"], pole-pic))
  })

#v(1fr)
#next-door-line[Bring a whistle: the problem set mixes all nine flats.]
]

#let key = keyplan(
  first: kp([Exam words], [where each is asked])[Resource management in question 1, control and flexibility in 2 and 4, resource availability in 3, 7 and 8(b).],
  doors-note: [The other seven open in the other flats of this level.],
  side: {
    kp([Time], [half a lesson and one homework])[
      + Lesson, 28 minutes: the guesses, the worked example, questions 1 to 3.
      + Homework: questions 4 to 7 and one door, marked on the site.
      + Next lesson, 10 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [act it out, before question 1])[Groups of four. Each pupil holds one layer: the court, the tents, the games, the guest list. Call a way to rent. Those whose layer is still "yours" stand up. Then call trouble, such as "It rains". The holder of that layer answers, or points at the company.]
    kp([Also can], [more than one right answer])[In question 4, in 8(c) and at door 6, the marks are for the reasons. Any fact that makes the choice right will do.]
    kp([Two speeds], [same flat])[*More time:* write the layer beside each job of question 1. \ *Flying:* a shop's page needs one server day and night. Rented, it costs #D.page.rent an hour. Bought, it costs #D.page.buy, and then #D.flying.power a day for power. From which day on is buying cheaper?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
