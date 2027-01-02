// Blk 2 #01-02: modern digital infrastructure. Its plan is blueprint/maps/a2-0102.json, and its numbers come from
// code/make_a2_0102_data.py, which checks them against the model in code/round_trip.py.
#import "../network.typ": *
#import "../flat.typ": *     // after network.typ, which brings the plain `part` of the theme along
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.1.2")
#let D = json("../gen/a2-0102.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
#let ha(x) = hand(size: 9.6pt, if type(x) == int { num(x) } else { x })
#let none-or(n) = if n == 0 { "none" } else { num(n) }
#let ticks(n) = (tick-box,) * n
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,)) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// ---------- drawings: the gift cupboard, a player with a code, a train ----------
#let seg(x1, y1, x2, y2, paint: ink, thick: 0.8pt, dash: none) = place(top + left, line(start: (x1, y1), end: (x2, y2), stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))
#let chip(x, y, u: 1mm) = {
  for i in (-1.5, -0.5, 0.5, 1.5) { seg(x + i * u, y - 3 * u, x + i * u, y + 3 * u, thick: 0.9pt * (u / 1mm)); seg(x - 3 * u, y + i * u, x + 3 * u, y + i * u, thick: 0.9pt * (u / 1mm)) }
  place(top + left, dx: x - 2.3 * u, dy: y - 2.3 * u, rect(width: 4.6 * u, height: 4.6 * u, radius: 0.5 * u, fill: ink))
}
#let gift(x, y, u: 1mm) = {
  place(top + left, dx: x - 2 * u, dy: y - 3 * u, rect(width: 4 * u, height: 3 * u, fill: c.main, stroke: 0.6pt + ink))
  seg(x, y - 3 * u, x, y, paint: white, thick: 1pt * (u / 1mm))
  place(top + left, dx: x - 1.6 * u, dy: y - 4.3 * u, ellipse(width: 1.6 * u, height: 1.3 * u, stroke: 0.6pt + ink, fill: white))
  place(top + left, dx: x, dy: y - 4.3 * u, ellipse(width: 1.6 * u, height: 1.3 * u, stroke: 0.6pt + ink, fill: white))
}
// three doors by two, a camera on top and a foot that may hold the chip. (x, y) is the middle of its base
#let cupboard(x, y, u: 1mm, thinks: false, opens: false) = {
  let (w, h) = (22 * u, 21 * u)
  place(top + left, dx: x - w / 2, dy: y - h, rect(width: w, height: h, fill: white, stroke: 0.9pt + ink, radius: 0.5 * u))
  for row in (0, 1) { for col in (0, 1, 2) {
    let (dx, dy) = (x - w / 2 + (0.9 + col * 6.9) * u, y - h + (0.9 + row * 6.7) * u)
    let inside = opens and row == 0 and col == 2
    place(top + left, dx: dx, dy: dy, rect(width: 6.4 * u, height: 6.1 * u, fill: if inside { ink } else { c.tint }, stroke: 0.6pt + ink))
    if inside { gift(dx + 3.2 * u, dy + 6 * u, u: 0.95 * u) } else { place(top + left, dx: dx + 4.7 * u, dy: dy + 2.6 * u, circle(radius: 0.45 * u, fill: ink)) }
  } }
  if opens { place(top + left, polygon(fill: c.tint, stroke: 0.7pt + ink, (x + w / 2, y - h + 0.9 * u), (x + w / 2 + 4.6 * u, y - h - 0.7 * u), (x + w / 2 + 4.6 * u, y - h + 7.1 * u), (x + w / 2, y - h + 7 * u))) }
  if thinks { chip(x, y - 3.3 * u, u: 0.85 * u) }
  // the camera
  place(top + left, dx: x - 2.6 * u, dy: y - h - 3.6 * u, rect(width: 5.2 * u, height: 3.6 * u, radius: 0.7 * u, fill: ink))
  place(top + left, dx: x - 1.1 * u, dy: y - h - 2.9 * u, circle(radius: 1.1 * u, fill: white, stroke: 0.5pt + white))
  place(top + left, dx: x - 0.5 * u, dy: y - h - 2.3 * u, circle(radius: 0.5 * u, fill: ink))
}
#let cells = ((0, 0), (1, 0), (0, 1), (3, 0), (4, 1), (4, 0), (2, 2), (0, 3), (1, 4), (0, 4), (3, 3), (4, 4), (2, 4), (4, 3), (2, 1))
#let code-card(x, y, u: 1mm) = {
  place(top + left, dx: x, dy: y, rect(width: 6.4 * u, height: 9 * u, radius: 0.9 * u, fill: white, stroke: 0.9pt + ink))
  for (a, b) in cells { place(top + left, dx: x + (0.9 + a * 0.92) * u, dy: y + (1.4 + b * 0.92) * u, rect(width: 0.94 * u, height: 0.94 * u, fill: ink)) }
}
#let player(x, ground) = {
  for s in (-1.3mm, 1.3mm) { seg(x + s, ground - 8mm, x + s, ground, thick: 1.2pt) }
  place(top + left, dx: x - 2.7mm, dy: ground - 17mm, rect(width: 5.4mm, height: 9.6mm, radius: (top: 1.7mm, bottom: 0.4mm), fill: c.main, stroke: 0.8pt + ink))
  place(top + left, dx: x - 2.1mm, dy: ground - 21.6mm, circle(radius: 2.1mm, fill: white, stroke: 0.8pt + ink))
  seg(x + 2mm, ground - 15.4mm, x + 7mm, ground - 18.6mm, thick: 1.5pt)
}
#let label(x, y, w: 30mm, a: center, body) = place(top + left, dx: if a == center { x - w / 2 } else { x }, dy: y, box(width: w, align(a, { set par(leading: 0.35em); nk-name(body) })))
#let three-places = {
  let (w, h, ground) = (178mm, 32.6mm, 30.4mm)
  block(width: w, height: h, above: 0.5em, below: 0.6em, {
    // at the table
    place(top + left, rect(width: 62mm, height: h, radius: 1.6mm, fill: pale, stroke: 0.6pt + soft-ink))
    place(top + left, dx: 2.4mm, dy: 1.6mm, cond([AT THE TABLE], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em))
    seg(3mm, ground, 59mm, ground)
    player(9mm, ground)
    code-card(15.4mm, 7.2mm)
    for dy in (1mm, 8mm) { seg(22.4mm, 7.2mm + dy, 39.2mm, 7.6mm, paint: c.deep, thick: 0.6pt, dash: (1.6pt, 1.6pt)) }
    cupboard(43mm, ground, thinks: true, opens: true)
    label(46.2mm, 3.6mm, a: left, w: 14mm)[camera]
    label(54.7mm, 23.4mm, a: left, w: 8mm)[chip]
    // over the internet
    seg(62mm, 15mm, 73mm, 15mm, thick: 1.1pt)
    label(67.6mm, 10.4mm, w: 12mm)[the line]
    seg(92mm, 13.4mm, 112.8mm, 10mm, thick: 1.1pt)
    seg(92mm, 18mm, 112.8mm, 23.4mm, thick: 1.1pt)
    nk-shape("cloud", 82.4mm, 15mm, c, u: 1.25mm)
    label(82.4mm, 23.4mm)[the internet]
    // the rented computers
    place(top + left, dx: 107mm, rect(width: 71mm, height: h, radius: 1.6mm, stroke: (paint: soft-ink, thickness: 0.7pt, dash: (2.4pt, 2pt))))
    place(top + left, dx: 130mm, dy: 1.6mm, cond([RENTED COMPUTERS IN DATA CENTRES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.04em))
    nk-shape("servers", 119mm, 9.8mm, c, u: 0.92mm)
    nk-shape("servers", 119mm, 24.2mm, c, u: 0.92mm)
    place(top + left, dx: 130mm, dy: 7.2mm, text(size: 9.4pt)[*in Singapore,* \ 30 km away])
    place(top + left, dx: 130mm, dy: 20mm, text(size: 9.4pt)[*on the other side of the world,* \ 16,000 km away])
  })
}
// the time of one answer as a bar: the way there, the sending, the work and the way back
#let fills = (way: white, send: ink, work: c.main)
#let swatch(k) = box(width: 2.6mm, height: 2.6mm, baseline: 8%, fill: fills.at(k), stroke: 0.6pt + ink)
#let bar-w = 46mm
#let time-bar(r) = box(width: bar-w, height: 3.8mm, {
  let (one, x) = (bar-w / D.limit.code, 0)
  for (n, k) in ((r.way / 2, "way"), (r.send, "send"), (r.work, "work"), (r.way / 2, "way")) {
    if n > 0 { place(top + left, dx: x * one, rect(width: n * one, height: 3.8mm, fill: fills.at(k), stroke: 0.6pt + ink)); x += n }
  }
})
#let times = {
  let row(name, r, cut) = ([#name], ha(none-or(r.way)), ha(none-or(r.send)), ha(r.work), [#ha(r.all)#h(2pt)#text(size: 8.4pt)[ms]], time-bar(r), cut)
  set text(size: 9.4pt)
  let t = table(columns: (1fr, 25mm, 21mm, 17mm, 18mm, bar-w + 3mm, 21mm), rows: (auto, 6mm, 6mm, 6mm),
    align: (x, y) => (if x in (0, 5) { left } else { center }) + horizon, inset: (x, y) => (x: if x == 5 { 1.5mm } else { 3.4pt }, y: 2.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, right: if x == 5 and y > 0 { 1.8pt + c.deep } else { none }),
    ..thead([the bot thinks], [#swatch("way")#h(2pt) the way, \ there and back], [#swatch("send")#h(2pt) sending \ the picture], [#swatch("work")#h(2pt) the work], [together], [0 #h(1fr) the limit: 200 ms], [with the line cut, the door]),
    ..row([in the cupboard], D.code.cupboard, [still opens]), ..row([in Singapore], D.code.singapore, [stays shut]), ..row([16,000 km away], D.code.far, [stays shut]))
  block(width: 100%, above: 0.5em, below: 0.6em, t)
}
#let fact(a, b, h: auto) = block(width: 100%, height: h, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]

// ---------- question 2: the same evening at two cupboards, as the head of its table ----------
#let cut-off(thinks, words) = box(width: 31mm, height: 13.6mm, {
  cupboard(5mm, 9.9mm, u: 0.38mm, thinks: thinks)
  seg(9.2mm, 6.4mm, 20.4mm, 6.4mm, thick: 1.1pt)
  nk-cross(14.8mm, 6.4mm, r: 1.6mm)
  nk-shape("servers", 25.6mm, 6mm, c, u: 0.66mm)
  place(top + left, dy: 10.6mm, box(width: 31mm, align(center, cond(words, weight: 700, size: 7.6pt, track: 0.03em))))
})

// ---------- question 8: a train that looks at the rails ----------
#let rail-pic = {
  let (w, h, rail) = (169mm, 25mm, 20.4mm)
  block(width: w, height: h, above: 0.5em, below: 0.4em, {
    // the tunnel
    place(top + left, dx: 0mm, dy: 0mm, rect(width: 92mm, height: rail + 2.4mm, fill: pale, stroke: none))
    place(top + left, curve(stroke: 1.2pt + ink, curve.move((0mm, 1mm)), curve.line((92mm, 1mm)), curve.line((92mm, 5mm))))
    label(2mm, 2mm, a: left, w: 30mm)[in the tunnel]
    // rails
    seg(0mm, rail, 112mm, rail, thick: 1.6pt)
    for i in range(23) { place(top + left, dx: 1mm + i * 5mm, dy: rail + 0.6mm, rect(width: 2.6mm, height: 1.2mm, fill: soft-ink)) }
    // the train
    place(top + left, dx: 22mm, dy: 6.4mm, rect(width: 62mm, height: 11.4mm, radius: (left: 1mm, right: 3.4mm), fill: white, stroke: 1pt + ink))
    place(top + left, dx: 22mm, dy: 14.6mm, rect(width: 62mm, height: 1.3mm, fill: c.main))
    for i in range(4) { place(top + left, dx: 25mm + i * 8.2mm, dy: 8.6mm, rect(width: 6mm, height: 4mm, radius: 0.5mm, fill: c.tint, stroke: 0.6pt + ink)) }
    for x in (28mm, 33mm, 73mm, 78mm) { place(top + left, dx: x - 1.25mm, dy: rail - 2.6mm, circle(radius: 1.25mm, fill: ink)) }
    nk-shape("server", 65mm, 10.6mm, c, u: 0.58mm)
    // the camera under the floor, and what it sees
    place(top + left, dx: 50.5mm, dy: 17.8mm, rect(width: 4mm, height: 1.5mm, fill: ink))
    place(top + left, polygon(fill: c.main, stroke: none, (51.6mm, 19.3mm), (53.4mm, 19.3mm), (57mm, rail), (48mm, rail)))
  })
}

#let pages = flat-pages[
#opener(
  before: (("A2.1.1", [whose network is it?]),),
  story: [The site has a storm and a shuttle with no driver, in lesson A2.1.2.],
  agak: [*Angel and Mortal* is a game for a month. Each player is the secret angel of another player, the mortal, and sends notes and small gifts under a pen name. You run the table at a void deck.

    Gifts wait there in a locked cupboard. A player holds up the code for a gift, a camera takes a picture of it, and *the bot*, the club's program, reads it and opens the door.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 5pt), {
  set text(size: 9.4pt)
  [(a) The bot can run in three places. Which one answers first?]
  v(-1.4mm)
  grid(columns: (auto, auto, auto), column-gutter: 1fr, [#tick-box #h(1pt) a small chip in the cupboard], [#tick-box #h(1pt) a big computer in Singapore], [#tick-box #h(1pt) the same one on the other side of the world])
  v(-2.2mm)
  [(b) Your guess for the slowest of the three: #blank(w: 16mm) ms. One second has 1,000 ms.]
})

#sec([Like this], [one code, three places to think], note: [The door must open within 200 ms, or players pull at it.])
#three-places
#times
Light needs 1 ms for 200 km of glass fibre, so 16,000 km take 80 ms there and 80 ms back. The machines on the way add 10 ms, near or far. The nearest place is not the first to answer, because the chip is small. All three keep the limit, so the line decides: the door must open when the line is cut, too.
#grid(columns: (1fr, 1fr), column-gutter: 4mm,
  fact([Edge computing], [means working close to where the data is made. The picture stays at the table, and no line is needed. The limitation: the computer is small, and each cupboard needs one of its own.]),
  fact([Cloud computing], [means renting computers in data centres, over the internet. They are fast, and you get ten more in minutes. The limitation: no line, no answer, and the picture goes to somebody else’s computer.]))
#tint-note([Your turn])[The same computer in Japan, 6,000 km away. There and back: #blank(w: 12mm) ms. Together: #blank(w: 12mm) ms.]

#sec([Die die must know], [the other three of the five kinds])
#grid(columns: (1.3fr, 1fr, 1.1fr), column-gutter: 4mm,
  ..(([The internet], [joins the networks of many owners by common rules, so that their devices can reach each other. The web, email and calls all run over it.]),
    ([A distributed system], [is many computers that share one job. From outside they look like one.]),
    ([A mobile network], [joins phones by radio. Each mast serves one area, a *cell*, and all phones in the cell share it.])).map(((a, b)) => fact(a, b, h: 16.8mm)))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Photos of the gifts go up on the club's wall. First the bot checks that no name and no door number can be read on them, and the player waits for 2 seconds at most.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    let r(name, p) = (name, [], ha(none-or(p.send)), ha(p.work), [])
    ruled((1fr, 34mm, 28mm, 24mm, 30mm), ([all times in ms], [the way, there and back], [sending the photo], [the work], [together]),
      (..r([in the cupboard], D.photo.cupboard), ..r([in Singapore], D.photo.singapore), ..r([16,000 km away], D.photo.far)), row-h: 6mm)
  })
  #part("b", m: 2)[Where should this job run? Say why, and say what the club must accept there. #ln(2)]
]
#Q(2, parts: true)[
  At 7.20 p.m. the line is cut for half an hour. Cupboard B got the list of this evening's codes at 7.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    table(columns: (1fr, 34mm, 34mm), rows: (auto,) + (5.4mm,) * 3, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([tick what works before the line is back \ (a row may stay empty)], cut-off(false, [A asks a data centre]), cut-off(true, [B has a chip])),
      [A code of this evening opens its door.], ..ticks(2),
      [A new code, made at home at 7.30, opens its door.], ..ticks(2),
      [The organizer sees at home which gifts are gone.], ..ticks(2))
  })
  #part("b", m: 1)[Eight cupboards are in use, and the program must change. What is more work with B? #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  The bot gets popular. On the last evening, 1,000 clubs together send 500 photos a second to the data centre. A computer there takes one photo after the other, 40 ms for each.
  #part("a", m: 1)[One computer checks #blank(w: 12mm) photos a second, so #blank(w: 12mm) computers must share the job.]
  #part("b", m: 1)[One breaks down. Photos left over each second: #blank(w: 11mm). With one more from the start: #blank(w: 11mm).]
  #part("c", m: 1)[The next day brings 50 photos in all. Why is it good now that these computers are rented? #ln(1)]
]
#Q(4, parts: true)[
  On the last evening, cupboards with drinks stand in Blk 14 and in Blk 17. Each player has one code, for one drink at either. Both cupboards keep a list of the used codes, and tell each other at once. Then the gecko lies down on the cable, and they cannot talk.
  #part("a", m: 1)[A player takes a drink in Blk 14, then shows the same code in Blk 17. What happens, and why? #ln(1)]
  #part("b", m: 2)[Two rules for such an evening. Give one disadvantage of each.
    #v(-1.2mm)
    #grid(columns: (auto, 1fr), column-gutter: 3mm, row-gutter: 0.6mm, align: bottom, ..for r in ([“Go on opening, and compare the lists later.”], [“Open nothing until the lists are the same.”]) { (r, box(width: 100%, height: 6.6mm, stroke: (bottom: (paint: soft-ink, thickness: 0.7pt, dash: "dotted")))) })]
]

#page-end()
#Q(5, parts: true)[
  Where does the table stop being like the internet?
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 24mm, 24mm), ([tick all that fit], [the table], [the internet]), (
      [One person is in charge of all of it.], ..ticks(2),
      [What you send goes from stop to stop until it arrives.], ..ticks(2),
      [When one stop is closed, another way can be taken.], ..ticks(2)), row-h: 5.4mm)
  })
  #part("b", m: 1)[One web page does not open, but the chat works. Why is "The internet is down" wrong? #ln(1)]
]

#land(3)
#Q(6, parts: true)[
  In August 2014, more than 30,000 people were expected at each show of the National Day Parade at Marina Bay. Beside the seats stood a provider's van with a mast, for 2,000 more phones.
  #part("a", m: 1)[Your phone has full bars there, and your photo still does not go out. How can that be? #ln(1)]
  #part("b", m: 1)[Why do providers build many masts with small cells, and not one very tall mast for all? #ln(1)]
  #part("c", m: 1)[On the bus home you stay on one call for 10 km. What must the network do on the way? #ln(1)]
]
#Q(7)[
  Which kind is it, and what is its limitation? Use each kind and each letter once.
  #block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
    set text(size: 9.3pt)
    ruled((1fr, 36mm, 16mm), ([what people notice], [the kind], [limitation]), (
      [Your laptop falls into a canal. Your essay is there on the next one.], [], [],
      [A sensor on a wall decides on the spot that somebody fell.], [], [],
      [A drawing reaches a friend in Chile through many owners’ networks.], [], [],
      [Thousands of computers look for one answer, each in its own part.], [], [],
      [On a ferry, far from any cable, a phone opens a web page.], [], []), row-h: 5.4mm)
  })
  #{
    set text(size: 9pt)
    grid(columns: (auto, auto, auto), column-gutter: 1fr, row-gutter: 1.4mm,
      [*P* #h(2pt) No line, no service.], [*Q* #h(2pt) It is small, so heavy work is slow.], [*R* #h(2pt) Strangers can reach you too, and do harm.],
      [*S* #h(2pt) The parts must keep in step.], [*T* #h(2pt) Thick walls make it weak.], [])
  }
]

#land(4)
#Q(8, parts: true)[
  Cameras under a train take 30 photos of the rails each second, 1 MB each, while passengers ride. A computer on the train picks those that may show a fault. The train's radio carries 50 megabits a second at best, less in tunnels. At night the cloud compares the picked photos with older ones.
  #part("a", m: 1)[State the kind of infrastructure that picks the photos on the train. #blank(w: 40mm)]
  #part("b", m: 1)[Calculate the megabits that all photos of one second make. 1 MB is 8 megabits. #blank(w: 20mm)]
  #part("c", m: 2)[Explain why the photos are judged on the train, and not in a data centre. #lines(2, gap: 6.5mm)]
  #part("d", m: 2)[Describe *one* benefit and *one* limitation of the cloud for the work at night. #lines(2, gap: 6.5mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same five kinds look different from each flat. Knock on at least one door.])
#K(1)[On 14 October 2023 the cooling of a data centre failed, the computers of two banks shut down, and about 2.5 million payments and ATM transactions failed. Each bank had a second data centre. At one bank, a wrong setting in the network kept it from taking over in full. \ Why do computers shut down when it gets too hot? Why had nobody seen the wrong setting before? What would you do on a quiet night, so that it cannot happen again?][#ln(3)]
#v(1.6mm)
#K(6)[Since 31 July 2024, providers in Singapore may switch off 3G and use its radio room for newer networks. A neighbour of 78 has a phone with big keys that knows only 3G, and it works well. Providers rang older customers, took new SIM cards to those who cannot walk far, and had phones for \$0 with their cheapest plans. \ Who gains from the change, and who pays for it? What would be fair?][#ln(3)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([The nearest computer always answers first.], [The internet and the web are the same.], [A distributed system is a backup.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A1.1.4")[The chip keeps a list of this evening's codes. Which kind of memory in a computer works like that list, and when must the cupboard ask the data centre after all?][#ln(2)]
    M("A2.3.2")[A new cable carries ten times as much each second. Why does an answer from 16,000 km away still need more than 160 ms?][#ln(1)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 62mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- "Describe cloud computing" asks for what it does, one benefit and one limitation, each about the case in the question.
     - "It is faster" earns little. Say which part gets shorter: the way, the sending or the work.
     - Ask what still works when the line is cut. The answer often decides between edge and cloud.]
  },
  {
    v(5mm)
    notice([From the bot], turn: -0.6deg, fill: c.tint)[I am not slow. I am 16,000 km away, and your thumb is on the code. Kindly move it, and wait 180 ms.]
  })

#v(1fr)
#next-door-line[One note and six helpers.]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this level.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 30 minutes: the guess, the game below, the worked example, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 10 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [three bots and a runner])[One pupil sits at the door and works by hand. One sits at the far end of the room with a calculator, one at the end of the corridor with a calculator. A runner brings each of them a sum, and the class times the answer. Then double the way. Then send twenty sums.]
    kp([Also can], [more than one right answer])[In questions 1(b), 4(b) and 8(d) and at both doors, the marks are for the reason. Take any effect that is true and belongs to the case.]
    kp([Two speeds], [same flat])[*More time:* give the table of question 1 with the first column filled in. \ *Flying:* how far away may a data centre be if the door must open within 100 ms?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
