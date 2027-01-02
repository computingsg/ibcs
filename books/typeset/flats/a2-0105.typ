// Blk 2 #01-05: the TCP/IP model. Its plan is blueprint/maps/a2-0105.json. The flat has no code.
// The way of the clue and the sizes come from code/labels.py, and code/make_a2_0105_data.py writes what the pages print.
// Cells that the learner fills in are left empty here. Answers are not kept here.
#import "../network.typ": *
#import "../flat.typ": *     // after the kit for networks, whose `part` leaves no record of the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.1.5", compact: true)
#let D = json("../gen/a2-0105.json")
#let c = F.colour
#let (from, to) = D.numbers

#let ha(x) = hand(size: 9.8pt, str(x))
#let many(n) = if n < 1000 { str(n) } else { str(calc.quo(n, 1000)) + "," + str(calc.rem(n, 1000) + 1000).slice(1) }
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let caption(body) = block(below: 0.4em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))

// ---------- four layers in each of five devices, for the learner to shade ----------
#let hatch = tiling(size: (1.5mm, 1.5mm), { place(top + left, rect(width: 1.5mm, height: 1.5mm, fill: c.tint)); place(top + left, line(start: (0mm, 1.5mm), end: (1.5mm, 0mm), stroke: 0.5pt + c.deep.lighten(45%))) })
#let stacks(devices, full: ()) = {
  let (lw, bw, gap, bh, top-h) = (29mm, 21mm, 7mm, 5.8mm, 14.6mm)
  let x(i) = lw + i * (bw + gap)
  box(width: x(devices.len() - 1) + bw + 0.5mm, height: top-h + 4 * bh + 4.6mm, {
    for (j, l) in D.layers.enumerate() { at(0mm, top-h + j * bh, box(width: lw - 2.4mm, height: bh, align(right + horizon, cond(l, weight: 700, size: 8.4pt, track: 0em)))) }
    for (i, (kind, name)) in devices.enumerate() {
      at(x(i), 0mm, box(width: bw, height: 9.4mm, align(center + bottom, net-icon(kind))))
      at(x(i) - 3mm, 9.9mm, box(width: bw + 6mm, height: 4.2mm, align(center + horizon, cond(name, weight: 700, size: 8.4pt, track: 0em))))
      for j in range(4) { at(x(i), top-h + j * bh, rect(width: bw, height: bh, fill: if i in full { hatch } else { white }, stroke: 0.8pt + ink)) }
      if i > 0 {
        // the line between two devices leaves and enters at the lowest layer
        let (a, b, y) = (x(i - 1) + bw / 2, x(i) + bw / 2, top-h + 4 * bh)
        for (p, q) in (((a + 1.6mm, y), (a + 1.6mm, y + 3mm)), ((a + 1.6mm, y + 3mm), (b - 1.6mm, y + 3mm)), ((b - 1.6mm, y + 3mm), (b - 1.6mm, y))) { seg(p, q, thick: 1pt) }
      }
    }
  })
}

// ---------- a noise meter at the fence of a building site ----------
#let meter = box(width: 46mm, height: 33mm, {
  let g = 31.6mm
  seg((0mm, g), (46mm, g), thick: 0.9pt)
  // a tower crane far behind
  seg((38mm, g), (38mm, 4.6mm), thick: 1.1pt, paint: concrete)
  seg((26mm, 6.4mm), (46mm, 6.4mm), thick: 1.1pt, paint: concrete)
  seg((38mm, 2mm), (27mm, 6.4mm), thick: 0.7pt, paint: concrete)
  seg((38mm, 2mm), (45mm, 6.4mm), thick: 0.7pt, paint: concrete)
  seg((38mm, 2mm), (38mm, 6.4mm), thick: 1.1pt, paint: concrete)
  seg((29.6mm, 6.4mm), (29.6mm, 13.4mm), thick: 0.7pt, paint: concrete)
  at(27.4mm, 13.4mm, rect(width: 4.4mm, height: 2.6mm, fill: white, stroke: 0.7pt + concrete))
  // the fence
  for i in range(9) { at(1mm + i * 4.9mm, g - 11mm, rect(width: 4.4mm, height: 11mm, fill: if calc.even(i) { c.tint } else { white }, stroke: 0.8pt + ink)) }
  // the meter on its pole
  seg((11.4mm, g), (11.4mm, g - 20mm), thick: 1.6pt)
  at(6.2mm, g - 24.6mm, rect(width: 10.4mm, height: 8.4mm, radius: 1mm, fill: white, stroke: 1pt + ink, align(center + horizon, cond([72 dB], weight: 700, size: 7.6pt, track: 0em))))
  seg((11.4mm, g - 24.6mm), (11.4mm, g - 26.4mm), thick: 1.2pt)
  at(9.7mm, g - 29.6mm, circle(radius: 1.7mm, fill: c.main, stroke: 0.9pt + ink))
  for r in (3mm, 4.8mm) { at(11.4mm - r, g - 27.9mm - r, { place(top + left, curve(stroke: 0.7pt + soft-ink, curve.move((r - r * 0.87, r * 0.5)), curve.quad((-r * 0.16, r), (r - r * 0.87, r * 1.5)))); place(top + left, curve(stroke: 0.7pt + soft-ink, curve.move((r + r * 0.87, r * 0.5)), curve.quad((r * 2.16, r), (r + r * 0.87, r * 1.5)))) }) }
})

#assert(D.hands == (("P6", "V2"), ("V2", "G4"), ("G4", "X3"), ("X3", "K7")) and (from, to) == ("14-11", "52-09"), message: "the worked example: four pouches and one pair of numbers")
#assert(D.yours == (end: "18-31", badge: "T9", first: "P6"), message: "your turn: a player in the same estate")
#assert(D.q1.numbers == (to, from) and D.q1.given == 2 and D.q1.n == 4 and D.q1.row == ("X3", "G4"), message: "question 1: the second pouch of the way back is given")
#assert(D.q3.most == 1500 and D.q3.sizes == (10, 1000, 4000) and D.q3.shown.size == 1000 and D.q3.many == 400 and D.q3.header == (TCP: 20, IP: 20, frame: 14, check: 4), message: "question 3: the sizes")
#assert(D.q4.badges == ("P6", "K7") and D.q7.number == "12-08" and D.q7.pen == "Lost Left Slipper", message: "questions 4 and 7: a badge, and an angel")
#assert(D.q6.all == 92 and D.q11.reading == 34 and D.q11.header == (UDP: 8, IP: 20, frame: 14, check: 4), message: "questions 6 and 11: a frame of 92 bytes, a reading of 34")
#assert(D.door1 == (bytes: 1, least: 46), message: "door 1: one letter in a frame")

#let pages = flat-pages[
#opener(
  before: (("A2.1.3", [what a switch and a router read]), ("A2.1.4", [TCP, UDP, and cards with a number])),
  story: [The site sends a chat message down the four layers and up again, in lesson A2.1.5.],
  side: {
    v(3.5mm)
    notice([Badge or number?], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      A *badge*, such as K7, belongs to a person. It says nothing about the place.
      #v(0.4mm)
      A *number*, such as 52-09, is a block and a letterbox. It belongs to the place.
      #v(0.4mm)
      A *box*: every player has three, for notes, for gifts and for clues.
    ]
  },
  agak: [*Angel and Mortal:* for a month, each player of the club is the secret angel of another player, and sends notes and small gifts under a pen name. You run the table in Blk 14.
    #v(0.5mm)
    Tonight the organizer sends a clue to K7, who sleeps at a grandmother's in the next estate this week. The clue is in an envelope, that envelope is in a second one, and the second one is in a pouch.
    #block(above: 0.9em, below: 0.7em, net(D.net))
    Three helpers stand on the way. Each one takes the envelope out of its pouch, reads what is on it, and puts it into a new pouch for the next stop.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.7em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.3mm, align: (left + bottom, right + bottom),
        [(a) How many pouches does the clue need?], blank(w: 13mm),
        [(b) How often is an envelope changed on the way?], blank(w: 13mm),
        [(c) How many of the three helpers read the clue?], blank(w: 13mm))
      v(0.8mm)
    })])

#sec([Like this], [one clue, three wrappers], note: [From the organizer, P6 at #from, to the player K7 at #to.])
#grid(columns: (84mm, 1fr), column-gutter: 5mm, align: left + top,
  wrap(D.nest),
  ruled((16mm, 1fr, 34mm), ([pouch], [on the pouch], [on envelope 2]), D.hands.enumerate().map(((i, h)) => ([#(i + 1)], [*#h.at(0)* to *#h.at(1)*], [#from to #to])).flatten(), row-h: 5mm, size: 9pt))
#block(width: 100%, above: 0.7em, below: 0.7em)[*A pouch is for one part of the way. Envelope 2 is for the whole way.* The helpers need the badge and the second number, so only K7 opens envelope 1. A network wraps a message in the same way:]
#ruled((20mm, 31mm, 1fr, 24mm, 39mm), ([in the game], [layer], [what it writes], [the whole is a], [protocols]), (
  [the clue], [*application*], [what one program tells the other], [message], [HTTP, HTTPS, DNS, DHCP],
  [envelope 1], [*transport*], [two *ports*, for the right program], [*segment*], [TCP, UDP],
  [envelope 2], [*internet*], [two *IP addresses*, for the right device], [*packet*], [IP],
  [pouch], [*network interface*], [two *MAC addresses*, for the next device], [*frame*], [Ethernet, Wi-Fi]), row-h: 5.2mm, size: 8.7pt, others: left)
#block(width: 100%, above: 0.5em, below: 0.7em)[#set text(size: 8.7pt); TCP also numbers its segments, as in “card 1 of 1”. A segment of UDP is called a datagram. A frame has a check at its end.]
#tint-note([Your turn])[
  The organizer sends a clue to #D.yours.badge, a player at #D.yours.end. Only your table is on the way. \
  Pouch 1: #D.yours.first to #blank(w: 11mm) #h(4mm) pouch 2: #blank(w: 11mm) to #blank(w: 11mm) #h(4mm) envelope 2: #blank(w: 16mm) to #blank(w: 16mm)]

#page-end()
#sec([Die die must know], [three facts and three words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [One layer, one job.], [It uses the layer below it, and need not know how that one does its work.]),
    (2, [Down at the sender, up at the receiver.], [Each layer adds its header. At the other end the same layer takes it off.]),
    (3, [Frames change, packets stay.], [At each router the packet gets a new frame. Its two IP addresses stay. (An exception, NAT, comes in Level 3.)]),
  ).map(((n, a, b)) => block(width: 100%, height: 22.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.7em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *Header:* what a layer writes in front of the data that it gets. #h(1mm) *Encapsulation:* a layer puts all that comes from the layer above behind its own header. #h(1mm) *Link layer:* another name for the network interface layer.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  K7 answers: “Found it. What is next?” The answer goes back past the same three helpers.
  #let pair(x, y, w) = if x == none { [#blank(w: w) to #blank(w: w)] } else { [#ha(x) to #ha(y)] }
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((26mm,) + (1fr,) * 4, ([], ..range(1, D.q1.n + 1).map(i => [pouch #i])), (
    [on the pouch], ..range(1, D.q1.n + 1).map(i => if i == D.q1.given { pair(..D.q1.row, 0mm) } else { pair(none, none, 10mm) }),
    [on envelope 2], ..range(1, D.q1.n + 1).map(i => if i == D.q1.given { pair(..D.q1.numbers, 0mm) } else { pair(none, none, 13mm) })), row-h: 8mm))
  #part("a", m: 3)[Fill in the other three columns.]
  #part("b", m: 1)[The clue itself came to K7 in pouch 4. Which badge stood beside K7 on that pouch? #blank(w: 12mm) Which wrapper told K7 who had sent the clue? #blank(w: 26mm)]
]
#Q(2, parts: true)[
  From now on a bicycle goes between G4 and X3. It carries tins and no pouches, with the two badges on the lid. The other three parts of the way keep their pouches.
  #part("a", m: 1)[Who has to learn something new? #h(2mm) #D.people.map(p => [#tick-box #h(1pt) #p]).join(h(5mm))]
  #part("b", m: 1)[Which wrappers inside the tin look different from before? #blank(w: 58mm)]
  #part("c", m: 2)[In a network, radio replaces the cable between two routers. Which layer writes other headers there? #blank(w: 38mm) What must the programs at the two ends change, and why? #ln(1)]
]
#Q(3, parts: true)[
  Now the same in bytes. TCP and IP write at least 20 bytes each. An Ethernet frame carries at most #many(D.q3.most) bytes between its own two parts.
  #block(above: 0.6em, below: 0.2em, wrap(D.q3.bar))
  #part("a", m: 1)[One frame has room for #blank(w: 16mm) bytes of a message at most.]
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((1fr,) + (26mm,) * 3, ([bytes in the message], ..D.q3.sizes.map(n => many(n))), (
    [frames], [], ha(D.q3.shown.frames), [],
    [bytes that are not the message], [], ha(D.q3.shown.extra), [],
    [bytes in all the frames], [], ha(many(D.q3.shown.all)), []), row-h: 5.6mm))
  #part("b", m: 2)[Fill in the table.]
  #part("c", m: 2)[An app sends #D.q3.many messages of 10 bytes, or one of 4,000. Which takes fewer bytes, and why? #ln(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  A gecko has written pouch 1: *#D.q4.badges.at(0) to #D.q4.badges.at(1)*. The two envelopes are as they were.
  #part("a", m: 1)[Where does the clue stop, and why? #ln(1)]
  #part("b", m: 1)[Mend the pouch: P6 to #blank(w: 12mm). Which wrapper already says where K7 is? #blank(w: 30mm)]
  #part("c", m: 1)[Mend: “The frame that leaves my phone carries the MAC address of the web server.” #ln(1)]
]
#Q(5, parts: true)[
  Another clue goes to K7. G4, at the edge of the estate, does the same work as before.
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((1fr, 20mm, 20mm), ([After this work, can G4 say …], [yes], [no]), (
    [to which block the clue goes?], tick-box, tick-box,
    [for which box it is?], tick-box, tick-box,
    [who has just handed it over?], tick-box, tick-box,
    [what the clue says?], tick-box, tick-box), row-h: 5.2mm))
  #part("a", m: 2)[Tick one box in each row.]
  #part("b", m: 1)[Next week every player gets a fourth box, for photos. How many of the five people on the way have to hear of it? #blank(w: 10mm) And if every helper had to check the box first? #blank(w: 10mm)]
  #part("c", m: 1)[In a network, a new app gets a port of its own. Why is no router changed for it? #ln(1)]
]
#Q(6, parts: true)[
  Somebody has recorded this frame on a cable. It has #D.q6.all bytes in all.
  #block(above: 0.6em, below: 0.3em, wrap(D.q6.bar))
  #part("a", m: 1)[Write the size of the message under the bar.]
  #part("b", m: 1)[Write TCP or UDP into the third part. How do you know? #ln(1)]
  #part("c", m: 2)[Behind the next router, the same message is recorded again. Write “same” or “new”. \ MAC addresses #blank(w: 14mm) #h(1fr) IP addresses #blank(w: 14mm) #h(1fr) ports #blank(w: 14mm) #h(1fr) message #blank(w: 14mm)]
]
#Q(7, parts: true)[
  Now an angel, #D.q7.badge at #D.q7.number, sends K7 a note. It is signed “#D.q7.pen”.
  #part("a", m: 1)[K7 knows who the angel is before the note is open. Which wrapper tells it? #blank(w: 23mm)]
  #part("b", m: 1)[So the angel leaves out the first number. What can K7 no longer do? #blank(w: 32mm)]
  #part("c", m: 1)[Change the way so that the angel stays secret, and an answer still comes back. #lines(2, gap: 6.6mm)]
  #part("d", m: 1)[A chat promises that nobody sees your name. Which header still tells its server from which address your message comes? #blank(w: 44mm)]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  The wrappers of a network are like those of the game, but not in everything. Where is each sentence true? Tick one box or both.
  #let boxes = [#h(1fr) #tick-box #h(1pt) in the game #h(4mm) #tick-box #h(1pt) in a network]
  #part("a", m: 1)[What arrives is the same thing that was sent, not a copy. #boxes]
  #part("b", m: 1)[Both ends have to use the same rules for a wrapper. #boxes]
  #part("c", m: 1)[One stop passes on thousands in a second. #boxes]
  #part("d", m: 2)[Put this into the words of a network: “X3 takes the envelope out of the pouch, reads the second number, and puts the envelope into a new pouch for K7.” #lines(2, gap: 6.6mm)]
]
#Q(9, parts: true)[
  A phone reads a web page. A switch, a router and the firewall of the site stand on the way. This firewall lets in only what comes for port 443. A device begins at the lowest layer, and it reads only as far up as its job needs.
  #block(above: 0.7em, below: 0.4em, stacks((("phone", [phone]), ("switch", [switch]), ("router", [router]), ("firewall", [firewall]), ("server", [web server])), full: (0, 4)))
  #part("a", m: 3)[The phone and the server use all four layers. Shade the layers whose headers the other three devices read.]
  #part("b", m: 1)[The firewall should also stop messages that contain a certain word. Why is that harder if the page comes by HTTPS? #ln(1)]
]
#Q(10, parts: true)[
  A town shows its notices on screens in the lift lobbies. The screens fetch them from one server. This morning four screens show nothing new. In which layer is the fault?
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((8mm, 1fr, 42mm), ([], [what the technician finds], [layer]), (
    [1], [The lamp beside the cable is dark.], [],
    [2], [The lamp is on. The screen has an IP address of last year's network.], [],
    [3], [The server can be reached, but the screen asks at the wrong port.], [],
    [4], [The server answers: “404 Not Found”.], []), row-h: 6.2mm, others: left))
  #part("a", m: 2)[Write the layer in each row.]
  #part("b", m: 1)[Why does a technician check the layers from the lowest one up? #ln(1)]
  #part("c", m: 2)[A fifth screen shows the notice of this morning, but the one for another block. Which three layers need no check, and why? #lines(2, gap: 6.6mm)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #place(top + right, dy: -1mm, scale(84%, reflow: true, meter))
  #block(width: 100% - 46mm, above: 0pt, below: 0.65em)[A noise meter stands at the fence of a building site. Every ten seconds its program sends the loudness to a server. The meter uses UDP, and an Ethernet cable joins it to the network.]
  #part("a", m: 2)[State the four layers of the TCP/IP model, \ from the program down to the cable.
    #grid(columns: (1fr,) * 4, column-gutter: 4mm, ..range(4).map(i => box(width: 100%, height: 8mm, align(left + bottom, box(width: 100%, stroke: (bottom: 0.7pt + ink), inset: (bottom: 1mm), text(size: 8pt, fill: soft-ink, str(i + 1)))))))]
  #part("b", m: 3)[Describe how a reading is encapsulated before it leaves the meter. #lines(4, gap: 6.4mm)]
  #part("c", m: 2)[A reading has #D.q11.reading bytes. On its way down it gets headers of 8, 20 and 14 bytes, and 4 bytes behind it. Calculate the size of the frame, and the share of it that is the reading. #lines(2, gap: 6.6mm)]
  #part("d", m: 4)[The meter is moved to a place without a cable, and Wi-Fi takes over. Explain what has to change in the four layers, and what does not. #lines(5, gap: 6.4mm)]
]

#sec([Jio a friend], [set your own question])
Draw a way with two or three helpers, and give everybody a badge and the two ends a number. Write the wrappers for each part of the way, with one mistake in them. A friend finds it, and says what would go wrong.
#jio-box(q-lines: 2, a-lines: 2)

#sec([Knock next door], [other points of view], note: [One letter, two books, two sentences. Knock on at least two doors.])
#K(1)[A program sends every key as soon as you press it: one letter, 1 byte, by TCP. The headers of TCP and of IP have 20 bytes each. An Ethernet frame carries at least #D.door1.least bytes, so the network card fills up what is missing. \ The packet has #blank(w: 10mm) bytes, so the card adds #blank(w: 10mm). With 18 more, the frame has #blank(w: 10mm) bytes.]

#page-end()
#K(9)[Two books draw the same network. One has the four layers of this flat. The other one has seven: physical, data link, network, transport, session, presentation and application. Must one of the books be wrong? Say why. #lines(1, gap: 7.6mm) How would you judge such a model, if not by the number of its layers? #lines(1, gap: 7.6mm)]
#K(10)[“Distinguish between a segment and a packet. [2]” A student writes: “A segment carries port numbers. A packet goes over the internet.” That earns one mark: the second sentence is not about the same point as the first. Write a second sentence about the same point: #lines(1, gap: 7.6mm) “The internet layer connects you to the internet.” Write a sentence that says what this layer does: #lines(1, gap: 7.6mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([The four layers are four devices on the way.], [Every device on the way unpacks the whole message.], [HTTP puts the bits on the cable.], line-gap: 8mm, gap: 1em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Name a layer, and then say what it adds: which header, and what is in it.],
      [“Describe encapsulation” has an order. Begin at the program and go down.],
      [Why layers? Name one change, and say which layers do not notice it.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      Seen at the table: a pouch, in it an envelope, in it another envelope, in it a note. The note says: “Save paper.”
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B3.1.5")[In a class, encapsulation hides the data. Does encapsulation in a network hide a message from somebody who opens every wrapper? What would? \ #blank(w: 72mm)]
    v(2mm)
    M("B2.3.4")[#mono(size: 8.6pt, "pouch(envelope2(envelope1(clue)))") \ Which of the three functions is done first, and which layer is that? \ #blank(w: 72mm)]
    v(2mm)
    M("A2.1.3")[At the foot of Blk 12 a helper passes pouches on and never opens one. What does this helper read, and which device is that? \ #blank(w: 72mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[Bring your wrappers: the problem set mixes all five flats.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the way, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 15 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[Five students wear the badges P6, V2, G4, X3 and K7. Take two envelopes that fit into each other, and four pouches. Each student says aloud what they read, and no more. Then send the answer back. For question 2, one part of the way gets a tin.]
    kp([Two speeds], [same flat])[*More time:* draw the frames of the longest message in question 3 as bars, each with its size. \ *Flying:* at door 1, somebody types 1,000 letters. Find a rule for the program that saves most of the bytes, and say what it costs the one who types.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
