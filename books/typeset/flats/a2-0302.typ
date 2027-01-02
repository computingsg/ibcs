// Blk 2 #03-02: transmission media. Its plan is blueprint/maps/a2-0302.json, and its numbers come from
// code/make_a2_0302_data.py, which checks them against the model in code/media.py.
#import "../network.typ": *
#import "../flat.typ": *     // after network.typ, which brings the plain `part` of the theme along
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.3.2")
#let D = json("../gen/a2-0302.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
#let ticks(n) = (tick-box,) * n
#let fact(a, b, h: auto) = block(width: 100%, height: h, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]
// a dotted line to write on, as wide as the rest of its row, for a reason after the name of a line
#let rest-line = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let named = [#blank(w: 24mm), because #rest-line]

// ---------- the worked example: three offers, side by side ----------
#let O = D.offers
#let metres(n) = if n >= 1000 { [#(n / 1000) km] } else { [#n m] }
#let offers = {
  set text(size: 9.4pt)
  let head(kind, name, term) = align(center, { medium(kind, w: 40mm); v(-1.6mm); [#text(size: 9.4pt)[#name: *#term*]]; v(0.5mm) })
  table(columns: (34mm, 1fr, 1fr, 1fr), rows: (auto,) + (5.9mm,) * 6,
    align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x > 1 { 0.6pt + rule-grey } else { none }),
    fill: (x, y) => if x == 0 or y == 0 { pale } else { none },
    [], head("copper", "copper", "twisted pair"), head("fibre", "glass", "fibre optic"), head("radio", "radio", "wireless"),
    [carries the bits as], [electric pulses], [flashes of light], [radio waves],
    [gets as far as], metres(O.copper.reach), metres(O.fibre.reach), [#metres(O.radio.reach), through the walls here],
    [carries each second], [#num(O.copper.mbit) Mbit], [#num(O.fibre.mbit) Mbit], [#O.radio.mbit Mbit for all together],
    [suffers from], [big motors, sparks], [a sharp bend], [thick walls, steel, other radios],
    [brings power along], [yes], [no], [no],
    [price], [\$#O.copper.metre a metre], [\$#O.fibre.metre a metre, two boxes \$#O.fibre.boxes], [two boxes \$#O.radio.boxes])
}

#let pages = flat-pages[
#opener(
  before: (("A2.1.2", [how long is the way?]), ("A2.1.3", [who does what?])),
  story: [The site wires up a hospital and a science block, in lesson A2.3.2.],
  agak: [*Angel and Mortal* is a game for a month. Each player is the secret angel of another player, the mortal, and sends notes and small gifts under a pen name. You run the table at the void deck of Blk 14.

    The gifts wait there in a plain cupboard with a lock. There is no socket near it. Now a camera is to watch the door. Its picture goes to the club's room in Blk 16.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 5pt), {
  set text(size: 9.4pt)
  [(a) Which line would you take to the camera, 60 m along the wall? #h(1fr) #tick-box #h(1pt) copper #h(1fr) #tick-box #h(1pt) glass fibre #h(1fr) #tick-box #h(1pt) radio]
  v(-1.6mm)
  [(b) Your guess for its price: #h(2pt) \$#blank(w: 16mm)]
})

#sec([Like this], [three offers for one camera], note: [Our own offers. A real shop has other prices.])
#grid(columns: (auto, 1fr), column-gutter: 8mm, align: (left + horizon, left + horizon),
  net(D.line),
  text(size: 9.6pt)[*What the job needs:* #D.example.metres m, #D.example.camera Mbit each second, and power for the camera. 1 Mbit is a million bits.])
#offers
What harms a line follows from what it carries: electricity, light or radio waves.
#grid(columns: (1fr, 1.9fr), column-gutter: 4mm,
  fact([1 Strike out what cannot do it.], [Check the distance, then the load. The radio ends at #O.radio.reach m. It is out.], h: 16.8mm),
  fact([2 Weigh what is left.], [Copper and glass both carry #D.example.camera Mbit easily. Copper costs #D.example.metres × \$#O.copper.metre = \$#D.example.rest.at(0).dollars and brings the power along. Glass costs \$#D.example.rest.at(1).dollars, and the camera still needs a socket. So the club takes copper.], h: 16.8mm))
#tint-note([Your turn])[The cupboard now stands #D.turn.metres m away, beside a socket. The cheapest line: #blank(w: 22mm) for \$#blank(w: 12mm).]

#sec([Die die must know], [four words for every line])
#grid(columns: (1fr, 1fr, 1fr, 1fr), column-gutter: 3.4mm,
  ..(([Bandwidth], [is how much a line can carry each second.]),
    ([Latency], [is how long a bit is on its way.]),
    ([Attenuation:], [a signal gets weaker on its way.]),
    ([Interference:], [a foreign signal gets mixed in.])).map(((a, b)) => fact(a, b, h: 12.6mm)))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The cupboard moves to Blk 13, #D.far.metres m from the club's room. There is no socket there either.
  #part("a", m: 1)[Which offers are struck out now, and by which row of the table? #ln(1)]
  #part("b", m: 1)[What does the offer that is left cost? \$#blank(w: 20mm)]
  #part("c", m: 1)[Where does the camera get its power from now? #ln(1)]
]
#Q(2, parts: true)[
  The club has #D.cameras.many cupboards now, all within #D.cameras.metres m of its room and each with a socket. Each gets a camera that sends #D.example.camera Mbit a second.
  #part("a", m: 1)[All share one radio. That leaves #blank(w: 14mm) Mbit a second for each. What do you see? #ln(1)]
  #part("b", m: 1)[How many such cameras can one radio carry at most? #blank(w: 14mm)]
  #part("c", m: 1)[Now each camera has its own copper line to the switch. How much can each use, and why? #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  There are three lines in the estate: one of copper, one of glass and one by radio. Each has one fault. Which line is it, and how do you know?
  #part("a", m: 1)[It has been weak since a steel door was put in. Nobody touched a cable. \ #named]
  #part("b", m: 1)[It is full of errors whenever the big motor beside it starts. \ #named]
  #part("c", m: 1)[It has been dead since somebody bent it sharply. The motor beside it never harmed it. \ #named]
]
#Q(4, parts: true)[
  The pictures of a month are #D.card.gigabytes GB. The copper line carries 1 Gbit a second. A helper with a memory card walks the #D.example.metres m in one minute. 1 GB is 8 Gbit. Leave out the time for copying.
  #part("a", m: 1)[The copper line needs #blank(w: 16mm) seconds.]
  #part("b", m: 1)[So the helper carries #blank(w: 16mm) Gbit a second. Who carries more? #blank(w: 22mm)]
  #part("c", m: 1)[The camera calls: somebody is opening the cupboard! Who should carry this message, and which of the four words is the reason? #ln(1)]
]

#page-end()
#Q(5, parts: true)[
  Which of the four words fits? One is left over.
  #part("a", m: 1)[“On the call, every answer comes a second late.” #h(1fr) #blank(w: 34mm)]
  #part("b", m: 1)[“A film took four hours before. On the new line it takes eight minutes.” #h(1fr) #blank(w: 34mm)]
  #part("c", m: 1)[“With every wall between me and the router I lose a bar.” #h(1fr) #blank(w: 34mm)]
  #part("d", m: 1)[*From the game to a network.* A gift carried to Blk~17 is gone from here. And a photo sent there? #ln(1)]
]

#land(3)
#Q(6, parts: true)[
  Your call to Tokyo goes through about #num(D.tokyo.km) km of glass on the sea floor, and not by a satellite. Light needs 5 microseconds for a kilometre of glass. One kind of satellite stands #num(D.tokyo.satellite) km above the equator, and radio waves go 300,000 km in a second.
  #part("a", m: 1)[How long is a word on its way through the glass? 1,000 microseconds are 1 ms. #h(1fr) #blank(w: 20mm) ms]
  #part("b", m: 1)[And up to this satellite and down again, at least? #h(1fr) #blank(w: 20mm) ms]
  #part("c", m: 1)[For whom is the satellite the right line all the same? Say why. #ln(1)]
]
#Q(7, parts: true)[
  Can this line do its job? Give the reason. Where it cannot, name a better line.
  #let job(l, body) = part(l, m: 1)[#body #h(1fr) #tick-box #h(1pt) can #h(3mm) #tick-box #h(1pt) cannot #ln(1)]
  #job("a")[Copper for a camera in a bell tower, #D.jobs.at(0).metres m from the switch, no socket.]
  #job("b")[Copper between two halls of a trade fair, #D.jobs.at(1).metres m apart.]
  #job("c")[Glass fibre, #D.jobs.at(2).metres m along a row of welding machines.]
]

#land(4)
#Q(8, parts: true)[
  A town shows films in a park. They are stored #D.park.films~m from the screen. A camera at the gate is #D.park.gate~m from a switch, without a socket. The food stalls take card payments and move every evening.
  #part("a", m: 2)[Identify a suitable medium for the camera and for the payments. Give a reason for each. #lines(2, gap: 6.5mm)]
  #part("b", m: 3)[Explain whether twisted pair is suitable for the films. If not, state a medium that is. #lines(3, gap: 6.5mm)]
  #part("c", m: 1)[State *one* risk of the medium that you chose for the payments. #ln(1)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same media, seen from other flats. Knock on at least one door.])
#K(1)[#D.wall.metres m of copper lie in a wall already, and nothing arrives at the far end. The wall may be opened again, at one place only. \ What do you put there, and after how many metres? What does it do with the signal? What must there be at that place as well, so that it works?][#ln(3)]
#v(1.6mm)
#K(6)[Twelve flats near each other have Wi-Fi at 2.4 GHz. In the usual plan three channels leave each other alone: 1, 6 and 11. Radios on one channel that hear each other must take turns. \ If all choose well, how many flats share a channel? You turn your router up to full power, so that your signal wins. Who pays for that, and how? What could you do in your own flat that helps you and them?][#ln(3)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([Glass fibre is always the best choice.], [On a Wi-Fi of 120 Mbit a second, everybody gets 120.], [With more bandwidth, the first bit comes sooner.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A1.1.8")[A photo of #D.photo.megabytes~MB goes over a radio link of #D.photo.mbit~Mbit a second. 1~MB is 8~Mbit. How long does it take? And when it is compressed to #D.photo.smaller~MB? \ #blank(w: 14mm) s #h(5mm) #blank(w: 14mm) s]
    M("A1.2.2")[Sound without compression: #num(D.sound.samples) samples a second, 16 bits each, for two ears. Does it fit through 1 Mbit a second?][#ln(1)]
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
    [- "Fast" is two words in an exam. Say bandwidth or latency.
     - Put a number into your reason: how far, how much each second, or how many dollars.
     - Say what the job needs before you name the medium.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[More than 99 of every 100 bytes that go from one continent to another go through cables on the sea floor. Only a few go by satellite.]
  })

#v(1fr)
#next-door-line[A letter on seven cards.]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this level.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 30 minutes: the guess, the worked example, the game below, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 10 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [cards and a box])[Two rows of pupils pass 20 cards along. Row A passes one card after the other. Row B waits until all 20 lie in a box, and passes the box once. The class times the first card and the last card in each row. Which row has the smaller latency? Which carries more each second, once it moves?]
    kp([Also can], [more than one right answer])[In questions 3, 6(c), 7 and 8 and at both doors, the marks are for the reason. Take any reason that is true and belongs to the job. In question 7, every line that can do the job is right as the better one.]
    kp([Two speeds], [same flat])[*More time:* copy the table of the three offers, to lie beside questions 1 to 4. \ *Flying:* copper can go on with a switch of \$150 after every 100 m. From which distance on is glass the cheaper one?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
