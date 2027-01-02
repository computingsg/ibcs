// The problem set of Level 2 in Blk 2 (A2.2): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a2-02.json, and the numbers come from code/make_a2_02_party_data.py (model: code/port_night.py).
// A floor file imports this file and places `pages` and `key`.
#import "../network.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A2.2")
#let D = json("../gen/a2-02-party.json")
#let c = P.colour
// what the sentences of the page say in words
#assert(D.copy == 0.5 and D.apart == 10 and D.at.len() == 4 and D.cranes == 12 and D.operators == 3 and D.cameras == 8 and D.off == 2 and D.keep == 10 and D.names.len() == 3, message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
// both pages are full, so the parts stand a little closer together than in a flat
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
// a table of a question, under the text of its part
#let rows(columns: (), rows: (), align: left + horizon, ..cells) = block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: columns, rows: rows, align: align, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..cells)))
#let tick = count-box.with(w: 13mm, h: 5.4mm)
#let addr(n) = mono(size: 8.6pt, D.gate + str(n) + "/" + str(D.prefix))

// ---------- the yard by night: twelve cranes, two vehicles, the control room, and the cables under the ground ----------
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let yard(w: 178mm, h: 28.2mm) = box(width: w, height: h, clip: true, radius: 2pt, fill: ink, {
  let ground = 18.2mm
  let x(n) = if n <= D.half { 8mm + (n - 1) * 11mm } else { 115mm + (n - 1 - D.half) * 11mm }
  let (xa, xb, xc) = ((x(1) + x(6)) / 2, (x(7) + x(12)) / 2, w / 2)
  let wire = 0.9pt + lit
  at(0mm, ground, rect(width: w, height: h - ground, fill: c.deep))
  // the cables
  for n in range(1, D.cranes + 1) {
    let m = if n <= D.half { xa } else { xb }
    place(top + left, line(start: (x(n), ground), end: (m + (x(n) - m) * 0.16, 22.6mm), stroke: wire))
  }
  for m in (xa, xb) { place(top + left, line(start: (m, 24.8mm), end: (xc, 24.8mm), stroke: 1.5pt + lit)) }
  place(top + left, line(start: (xc, ground - 1mm), end: (xc, 24mm), stroke: 1.5pt + lit))
  for (m, l) in ((xa, "A"), (xb, "B"), (xc, "C")) {
    at(m - 7mm, 22.3mm, box(width: 14mm, height: 5mm, radius: 1.2pt, fill: white, stroke: 0.9pt + ink, align(center + horizon, cond([switch #l], weight: 700, size: 7.6pt, track: 0em))))
  }
  at(0mm, ground - 0.5mm, line(length: w, stroke: 1.4pt + concrete))
  // the cranes: two legs, a girder with the number, and the boxes that they lift
  let paints = (c.main, wall, c.tint, concrete)
  let heights = ((3, 1, 2), (2, 4, 1), (1, 2, 3), (4, 3, 0), (2, 0, 3), (1, 3, 2), (3, 2, 0), (0, 2, 4), (2, 3, 1), (1, 4, 2), (3, 0, 2), (2, 1, 3))
  for n in range(1, D.cranes + 1) {
    let m = x(n)
    for dx in (-4.4mm, 3.7mm) { at(m + dx, 6mm, rect(width: 0.7mm, height: ground - 6.4mm, fill: wall)) }
    at(m - 4.9mm, 5mm, rect(width: 9.8mm, height: 1.3mm, fill: wall))
    at(m - 2.5mm, 1mm, box(width: 5mm, height: 4mm, radius: 0.8pt, fill: lit, align(center + horizon, cond(str(n), weight: 700, size: 7.4pt, track: 0em))))
    for (i, k) in heights.at(n - 1).enumerate() {
      for j in range(k) { at(m - 3.5mm + i * 2.4mm, ground - 0.8mm - (j + 1) * 1.6mm, rect(width: 2.2mm, height: 1.4mm, fill: paints.at(calc.rem(i + j + n, 4)))) }
      // the lowest stack gets the box that hangs on the crane
      if k == calc.min(..heights.at(n - 1)) {
        at(m - 2.4mm + i * 2.4mm - 0.1mm, 6.3mm, line(angle: 90deg, length: 1.7mm, stroke: 0.5pt + wall))
        at(m - 3.5mm + i * 2.4mm, 8mm, rect(width: 2.2mm, height: 1.4mm, fill: lit))
      }
    }
  }
  // the control room, with its three operators
  at(xc - 10mm, 4.4mm, rect(width: 20mm, height: ground - 4.9mm, fill: wall, stroke: none))
  at(xc - 11mm, 3.2mm, rect(width: 22mm, height: 1.5mm, fill: concrete))
  at(xc - 8.6mm, 6.2mm, rect(width: 17.2mm, height: 5.4mm, fill: lit, stroke: 0.6pt + ink))
  for dx in (-5.6mm, 0mm, 5.6mm) {
    at(xc + dx - 0.95mm, 7.2mm, circle(radius: 0.95mm, fill: ink))
    at(xc + dx - 1.7mm, 9.3mm, box(width: 3.4mm, height: 2.3mm, radius: (top: 1.5mm), fill: ink))
  }
  at(xc - 8.6mm, 12.5mm, box(width: 17.2mm, height: 4mm, align(center + horizon, cond([control room], weight: 700, size: 6.8pt, track: 0em))))
  // two vehicles without a cabin
  for (m, p) in ((73.2mm, c.main), (w - 73.2mm, c.tint)) {
    at(m - 4mm, ground - 2.9mm, rect(width: 8mm, height: 1.2mm, fill: wall))
    at(m - 3.2mm, ground - 5.1mm, rect(width: 6.4mm, height: 2.1mm, fill: p))
    for dx in (-3mm, 1.4mm) { at(m + dx, ground - 2.1mm, circle(radius: 0.8mm, fill: concrete)) }
    at(m + 3.2mm, ground - 3.6mm, circle(radius: 0.45mm, fill: lit))
  }
})

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 53mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*A container port works through the night.* Twelve cranes lift the boxes, with nobody in the cabin. Vehicles without drivers carry them. In the control room, three operators watch by camera and help when a crane is not sure. The port is invented. The questions come from Level 2.],
  notice([On the control room door], turn: -1deg)[Please do not wave at the cranes. They cannot wave back.])
#yard()

#Q(1)[
  The picture shows the cables of the yard. One more cable is planned, from switch A to switch B.
  #near("a", m: 3)[Then *one* thing breaks. How many of the #D.cranes cranes can the control room no longer reach?]
  #rows(columns: (1fr, 46mm, 46mm), rows: (auto,) + (6.9mm,) * 3, align: (x, y) => (if x == 0 { left } else { center }) + horizon,
    ..thead([what breaks], [as in the picture], [with the new cable]),
    [the cable from switch A to switch C], tick(), tick(),
    [switch B], tick(), tick(),
    [switch C], tick(), tick())
  #near("b", m: 1)[When does the new cable help, and when does it not? #dotted()]
]

#Q(2)[
  A lane closes, and all #D.vehicles vehicles need the new map. A copy for one vehicle takes half a minute.
  #near("a", m: 2)[After how many minutes does every vehicle have the map?]
  #rows(columns: (1fr, 22mm), rows: (auto,) + (6.9mm,) * 2, align: (x, y) => (if x == 0 { left } else { center }) + horizon,
    ..thead([the way], [minutes]),
    [Only the server sends copies, to one vehicle after the other.], tick(),
    [Every half minute, each one who has it (the server too) sends it to one more.], tick())
  #near("b", m: 2)[In this yard, all vehicles share one radio channel, and only one copy at a time can be on its way. Now the second way takes #tick() minutes. Why? #dotted()]
  #near("c", m: 2)[Vehicle #D.swap.at(0) already drives by the new map, and vehicle #D.swap.at(1) still by the old one. What can go wrong? Write one line for the server to put on the map, so that it cannot happen. #dotted() #linebreak() #dotted()]
]

#Q(3)[
  Four cameras and a recorder stand at the gate, each with its own cable to the same switch. There is no router. The recorder shows cameras 1, 2 and 3, but nothing from camera 4.
  #rows(columns: (1fr,) * 5, rows: (auto, 5.6mm), align: center + horizon,
    ..thead([recorder], [camera 1], [camera 2], [camera 3], [camera 4]),
    addr(D.recorder), ..D.at.map(addr))
  #near("a", m: 1)[“Buy a new switch!” What shows that the old one works? #dotted()]
  #near("b", m: 2)[Camera 4 gets a new cable and another port, and still there is no picture. Find the cause, and prove it with the parts that /#D.prefix makes. #dotted() #linebreak() #dotted()]
  #near("c", m: 1)[The smallest address that works for camera 4 is #mono(size: 9pt, D.gate)#h(1pt)#tick()#h(1pt).]
]
#page-end()

#Q(4)[
  Switch B also serves the canteen. Ports #D.ports.Cranes.map(str).join(" to ") are set to the group (VLAN) *Cranes*, and ports #D.ports.Canteen.map(str).join(" to ") to *Canteen*. To dust the switch, the gecko pulls out two plugs, and puts them back the wrong way round. Now crane #D.wrong.at(0) is in port #D.wrong.at(1), and the canteen’s menu screen in port #D.wrong.at(2). Both lamps are on.
  #near("a", m: 1)[What would change on a switch without groups? Why? #dotted()]
  #near("b", m: 2)[Here, what does crane #D.wrong.at(0) miss now, and what does the screen hear? #dotted() #linebreak() #dotted()]
  #near("c", m: 1)[New stickers on the ports do not help. What does? Why? #dotted()]
]

#Q(5)[
  #near("a", m: 2)[The #D.cranes cranes are in #mono(size: 9pt, D.crane_part). *Calculate* how many more devices can join. #linebreak() #dotted() #tick()]
  #near("b", m: 6)[“One network for everybody,” says the manager. “The guests’ Wi-Fi, the office and the cranes share the switches and one range of addresses. That saves money.” *Discuss* this plan. #lines(6, gap: 6.2mm)]
]

#Q(6)[
  At 03:00, the port’s DNS server starts again with an empty cache. Then, every ten seconds, the next vehicle asks it for #D.names.map(n => mono(size: 8.8pt, n)).join([, ], last: [ and ]). By 03:10, all #D.vehicles have asked, and no answer in the cache has run out.
  #near("a", m: 2)[By then, the vehicles have asked it #tick() questions, and it has asked other servers #tick()#h(1pt).]
  #near("b", m: 1)[Each vehicle keeps its answers for ten minutes, and then it asks again. At 03:40, the server is off for two minutes. In this time, #tick() vehicles get no answer.]
  #near("c", m: 1)[“Let them keep the answers for a whole day!” What is good about this, and what is bad? #linebreak() #dotted()]
]

#Q(7)[
  One machine does four jobs: DHCP, DNS, the files and the web page. There is money for a second one, and somebody says: “Move two of the jobs to it. Then each machine has less to do.”
  #near("a", m: 1)[After the move, #tick() machines are a single point of failure for some of the work.]
  #near("b", m: 2)[What should the second machine do instead? Which two jobs come first, and why? #dotted() #linebreak() #dotted()]
  #near("c", m: 1)[Now both machines lend addresses. What must be different on them? #dotted()]
]

#sec([Double confirm], [check yourself])
#grid(columns: (1fr, auto, auto), column-gutter: (5mm, 5mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL: all #in-words.at(boxes("sl")) make *#P.box_totals.sl*. HL: all #in-words.at(boxes("sl") + boxes("hl")) make *#P.box_totals.all*.],
  windows(w: 13mm, h: 6.8mm, gap: 1.2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[Now the data goes to sea.]
]

#let key = key(
  intro: [The mixed review of Level 2. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of Level 2, with its pages closed.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [five cranes each])[At a terminal in Singapore, one operator looks after up to five yard cranes, and about 80 per cent of the containers pass without a human hand. A maker of crane controls says that one person can watch about 25.],
    kp([New here], [Q4 and Q7])[In a star, any port will do, until the ports have groups. And a second machine is a spare only if it can do the same job. Which second things in your school are spares?]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
