// Blk 2 #03-03: packet switching. Its plan is blueprint/maps/a2-0303.json. The flat has no code.
// The letter and its cards are played by code/long_letter.py, and code/make_a2_0303_data.py writes what the pages print.
// Places to write are left empty here. Answers are not kept here.
#import "../network.typ": *
#import "../flat.typ": *     // after the kit for networks, whose `part` leaves no record of the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.3.3", compact: true)
#let D = json("../gen/a2-0303.json")
#let c = F.colour
#let W = D.worked

#let ha(x) = hand(size: 9.8pt, str(x))
#let many(n) = if n < 1000 { str(n) } else { str(calc.quo(n, 1000)) + "," + str(calc.rem(n, 1000) + 1000).slice(1) }
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))

// ---------- six cards whose labels say too little ----------
#let short-card(label, seed) = box(width: 24mm, height: 12mm, {
  at(0mm, 0mm, rect(width: 24mm, height: 12mm, radius: 1mm, fill: white, stroke: 0.9pt + ink))
  at(0mm, 0mm, rect(width: 24mm, height: 5mm, radius: (top: 1mm), fill: c.tint, stroke: 0.9pt + ink, align(center + horizon, cond(label, weight: 700, size: 8.2pt, track: 0em))))
  for i in range(3) { seg((2mm, 6.9mm + i * 1.7mm), (22mm - calc.rem(seed * 7 + i * 5, 7) * 1mm, 6.9mm + i * 1.7mm), thick: 0.9pt, paint: concrete) }
})

// ---------- an ambulance that sends a heart trace ----------
#let ambulance = box(width: 38mm, height: 26mm, {
  let g = 24mm
  seg((0mm, g), (38mm, g), thick: 0.9pt)
  // the body and the cab
  at(2mm, 7.6mm, rect(width: 23mm, height: 13.4mm, radius: (top-left: 1.2mm), fill: white, stroke: 1pt + ink))
  place(top + left, polygon(fill: white, stroke: 1pt + ink, (25mm, 10.4mm), (30.4mm, 10.4mm), (33.6mm, 15.4mm), (36mm, 16.4mm), (36mm, 21mm), (25mm, 21mm)))
  place(top + left, polygon(fill: c.tint, stroke: 0.8pt + ink, (26.6mm, 11.8mm), (29.8mm, 11.8mm), (32mm, 15.4mm), (26.6mm, 15.4mm)))
  at(2mm, 16.6mm, rect(width: 23mm, height: 2.2mm, fill: c.main, stroke: 0.6pt + ink))
  at(20mm, 5.4mm, rect(width: 3.6mm, height: 2.2mm, radius: (top: 1mm), fill: c.main, stroke: 0.8pt + ink))
  for x in (8.4mm, 30mm) { at(x - 2.7mm, g - 5.4mm, circle(radius: 2.7mm, fill: ink)); at(x - 1.1mm, g - 3.8mm, circle(radius: 1.1mm, fill: white)) }
  // the trace on its side
  let y = 12.4mm
  let pts = ((3.6, 0), (7, 0), (8, -1), (9, 0), (10, 0), (10.8, 1), (11.8, -3.6), (12.8, 1.8), (13.6, 0), (15.4, 0), (16.6, -1.3), (17.8, 0), (23.4, 0))
  place(top + left, curve(stroke: (paint: c.deep, thickness: 1.3pt, cap: "round", join: "round"), curve.move((3.6mm, y)), ..pts.slice(1).map(((px, py)) => curve.line((px * 1mm, y + py * 1mm)))))
  // three packets that leave it
  for i in range(3) { at(3mm + i * 6.4mm, 0.4mm + i * 0.5mm, rect(width: 4.6mm, height: 3mm, radius: 0.4mm, fill: if i == 1 { c.tint } else { white }, stroke: 0.8pt + ink)) }
})

// ---------- a pigeon with a packet on its leg ----------
#let pigeon = box(width: 27mm, height: 23mm, {
  let p(x, y) = (x * 1mm, y * 1mm)
  let pen = (paint: ink, thickness: 1pt, cap: "round", join: "round")
  // tail, body and head in one line
  place(top + left, curve(fill: white, stroke: pen, curve.move(p(1, 15.4)), curve.cubic(p(6, 13.8), p(8.4, 8.6), p(14, 7.6)), curve.cubic(p(16, 7.2), p(16.4, 5.4), p(16.6, 4)), curve.cubic(p(17, 1), p(22, 0.6), p(22.6, 4)),
    curve.cubic(p(22.9, 6), p(22.4, 7), p(22.4, 9)), curve.cubic(p(22.4, 15), p(17, 17.6), p(12, 17)), curve.cubic(p(8, 16.6), p(5, 17), p(2.4, 17.6)), curve.close()))
  place(top + left, polygon(fill: c.main, stroke: 0.8pt + ink, p(22.4, 3.6), p(24.4, 4.9), p(22.6, 5.1)))
  at(19.3mm, 2.9mm, circle(radius: 0.6mm, fill: ink))
  place(top + left, curve(fill: c.tint, stroke: pen, curve.move(p(7.6, 13.4)), curve.cubic(p(9, 9.6), p(14, 8.6), p(18, 10.4)), curve.cubic(p(17, 14.4), p(12, 15.4), p(4.4, 15.8)), curve.close()))
  // the collar, and two bars on the wing
  place(top + left, curve(fill: c.main, stroke: 0.8pt + ink, curve.move(p(16.2, 6)), curve.cubic(p(18, 7.4), p(20.4, 7.6), p(22.5, 7)), curve.line(p(22.4, 9.2)), curve.cubic(p(20, 10), p(17, 9.6), p(14.6, 7.5)), curve.close()))
  for (x0, y0, x1, y1) in ((9.6, 11.2, 8.6, 15.4), (12, 10.2, 11, 14.9)) { seg(p(x0, y0), p(x1, y1), thick: 1.7pt) }
  // the legs, and the small scroll on one of them
  for x in (12.2, 15.6) { seg(p(x, 17), p(x + 0.4, 21.4)); seg(p(x + 0.4, 21.4), p(x + 2, 22)); seg(p(x + 0.4, 21.4), p(x - 1, 22)) }
  at(13.9mm, 18.1mm, rect(width: 3.8mm, height: 1.9mm, radius: 0.3mm, fill: white, stroke: 0.8pt + ink))
  seg(p(14.9, 18.2), p(14.9, 19.9), thick: 0.6pt); seg(p(16.7, 18.2), p(16.7, 19.9), thick: 0.6pt)
})

#assert(W.cards == 7 and W.last == 12 and W.leaves == 7 and W.ten == (10, 5) and W.steps == ((6, 2), (11, 6), (12, 7)) and W.late == 3, message: "the worked example: seven cards")
#assert(D.ways == (footbridge: 3, underpass: 5, "round the field": 8) and D.writer == "17-45" and D.friend == "12-08" and D.theirs == 54, message: "the three ways, and who writes")
#assert(D.q1.n == 6 and D.q2.cards == 4 and D.q2.tables == 3 and D.q2.more == (20, 5) and D.q3.now == 12 and D.q3.longest == 8, message: "questions 1 to 3")
#assert(D.q5.cards == 7 and D.q6.words == 240 and D.q6.label == 10 and D.q8 == (bits: 64000, header: 40, ms: (20, 100)) and D.q9.needs == 6, message: "questions 5 to 9")
#assert(D.q11 == (trace: 12000, each: 1200, seconds: 10) and D.door2.sum == 50 and D.letter.places == 7, message: "question 11, door 2 and a letter")

#let pages = flat-pages[
#opener(
  before: (("A2.1.4", [numbered cards and ticks]), ("A2.3.1", [both addresses on an envelope])),
  story: [The site cuts a photo into numbered pieces and sends a message through a simulator, in lesson A2.3.3.],
  side: {
    v(3.5mm)
    notice([How a letter leaves], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 Every card has a number. \
      2 One runner leaves each minute, with one card. Card 1 leaves at minute 1. \
      3 Each runner takes the way that is clear just then. \
      4 No runner waits for another.
    ]
  },
  agak: [*Angel and Mortal:* for a month, each player of the club is the secret angel of another player, the *mortal*, and sends notes and small gifts under a pen name. You run the table in Blk 14.
    #v(0.4mm)
    Clubs in other estates play too. Tonight #D.writer writes a long letter to the club in the next estate, whose table stands in Blk #D.theirs. The letter fills *seven cards*. Three ways lead there:
    #block(above: 0.9em, below: 0.8em, net(D.net, u: 0.86mm))
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.7em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: 1fr, row-gutter: 0.2mm,
        [(a) Card 1 leaves first. Must it arrive first? #h(1fr) #blank(w: 13mm)],
        [(b) At which minute is the whole letter there? #h(1fr) #blank(w: 13mm)],
        [#v(1.4mm) (c) At minute #W.ten.at(0), #("no", "one", "two", "three", "four", "five", "six").at(W.ten.at(1)) cards are there. How many of them can they \ read, from card 1 on and without a gap? #h(1fr) #blank(w: 13mm)])
      v(0.8mm)
    })])

#sec([Like this], [seven cards, three ways], note: [A bar begins when the card leaves, and its tip shows when it arrives.])
#grid(columns: (auto, 1fr), column-gutter: 4mm, align: left + top, minutes(W.strip), {
  set text(size: 9.2pt)
  set par(leading: 0.5em, spacing: 0.7em)
  [*1* Card 2 leaves after card 1 and arrives before it.]
  parbreak()
  [*2* Card 3 goes round the field. Until it comes, cards 4, 5 and 6 wait, and nobody can read on.]
  parbreak()
  [*3* They can read up to card #W.steps.at(0).at(1) at minute #W.steps.at(0).at(0), up to card #W.steps.at(1).at(1) at minute #W.steps.at(1).at(0), and all of it at minute #W.steps.at(2).at(0).]
})
#block(width: 100%, above: 0.9em, below: 0.6em, wrap(D.label, style: "bar"))
In a network, a card is a *packet*. Its label is the *header*, with both addresses and the *sequence number*. The words on it are the *payload*. Each packet finds its own way, and between two packets a line is free for others: that is *packet switching*.
#tint-note([Your turn])[Card 3 takes the underpass instead. It arrives at minute #blank(w: 10mm), and the letter is whole at minute #blank(w: 10mm).]

#page-end()
#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [A message is cut into packets.], [Each has a header and a payload, and goes on its own.]),
    (2, [Packets overtake and get lost.], [Their numbers show the order, and a gap. Putting them in order again is called *reassembly*.]),
    (3, [No line is kept for one message.], [Packets of many messages take turns on each line.]),
  ).map(((n, a, b)) => block(width: 100%, height: 20.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The next letter has six cards. They leave at minutes 1 to 6 by the ways that the strip names.
  #beside(minutes(D.q1.strip), gap: 3mm, {
    let row = D.q1.strip.row * 1mm
    grid(columns: 1fr, rows: (row,) * D.q1.n, align: left + horizon, ..range(D.q1.n).map(i => blank(w: 15mm)))
    v(-0.5mm)
    text(size: 8.4pt)[arrives at minute]
  })
  #part("a", m: 2)[Draw a bar for each card, as in the worked example, and write down when the card arrives.]
  #part("b", m: 1)[In which order do the cards arrive? #h(2mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm) #blank(w: 9mm)]
  #part("c", m: 1)[At which minute can they read cards 1 to 4 without a gap? #blank(w: 11mm)]
]
#Q(2, parts: true)[
  A letter of #("no", "one", "two", "three", "four").at(D.q2.cards) cards goes a longer way, past three tables, one behind the other. Each table copies every card into its book, one minute for a card. The walking is quick, so leave it out.
  #part("a", m: 1)[Each table copies the *whole* letter, then hands it on. Table 3 is done after minute #blank(w: 11mm).]
  #part("b", m: 2)[Now each *card* goes on as soon as it is in the book. Fill in which card tables 2 and 3 copy.]
  #beside(minutes(D.q2.strip), gap: 4mm, { v(6.4mm); set text(size: 8.8pt); [A box stays empty when a table has nothing to copy.] })
  #part("c", m: 2)[#D.q2.more.at(0) cards and five tables: #blank(w: 13mm) minutes as a whole letter, and #blank(w: 13mm) minutes card by card.]
]
#Q(3, parts: true)[
  Another letter has seven cards, and card 1 leaves at minute 1, card 2 at minute 2, and so on. The club in Blk #D.theirs writes down when each card comes:
  #block(above: 0.5em, below: 0.4em, ruled((22mm,) + (12mm,) * D.q3.came.len(), ([minute], ..D.q3.came.map(x => str(x.at(0)))), ([card], ..D.q3.came.map(x => ha(x.at(1)))), row-h: 5.6mm))
  #grid(columns: (86mm, 1fr), column-gutter: 15mm, part("a", m: 1)[Which way did card 3 take? #blank(w: 30mm)], part("b", m: 1)[And card 5? #blank(w: 30mm)])
  #part("c", m: 1)[It is minute #D.q3.now. Which card have they not got, and how do they know that there is one? #ln(1)]
  #part("d", m: 1)[After which minute is it certain that this card will not come? #blank(w: 11mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  On Friday, #D.friend and #D.writer each send a letter of three cards to the club in Blk #D.theirs. To save time, somebody has shortened all labels. All six cards arrive:
  #block(above: 0.6em, below: 0.4em, grid(columns: 6, column-gutter: 3.4mm, ..(1, 3, 2, 2, 1, 3).enumerate().map(((i, n)) => short-card([#n of 3], i + 1))))
  #part("a", m: 1)[They take one card of each number. How many different letters can they make? #blank(w: 11mm)]
  #part("b", m: 1)[How many of these letters has nobody written? #blank(w: 11mm)]
  #part("c", m: 1)[What must each label say as well? #blank(w: 62mm)]
  #part("d", m: 1)[Next week, #D.writer sends two letters. What else must each label say then? #blank(w: 30mm)]
]
#Q(5, parts: true)[
  Two things lie on your table at minute 0: a letter of #("no", "one", "two", "three", "four", "five", "six", "seven").at(D.q5.cards) cards, and behind it a note of one card that says “The rehearsal is off!” One card leaves each minute, from minute 1 on.
  #part("a", m: 1)[The letter goes first. The note leaves at minute #blank(w: 11mm).]
  #part("b", m: 2)[Now letter and note take turns, one card of each, and the letter begins. The note leaves at minute #blank(w: 11mm), and the last card of the letter at minute #blank(w: 11mm).]
  #part("c", m: 1)[By taking turns, the note leaves #blank(w: 11mm) minutes earlier, and the letter's last card #blank(w: 11mm) later.]
]
#Q(6, parts: true)[
  A letter has #D.q6.words words. The label of a card takes as much room as #D.q6.label words. On the way *one card gets lost*, and it is written again, with its label.
  #block(width: 100%, above: 0.6em, below: 0.4em, {
    let cell(v) = if v == none { [] } else { ha(v) }
    ruled((1fr,) * 5, ([letter words on a card], [cards], [carried, with labels], [again, for the lost card], [carried in all]),
      D.q6.rows.map(r => ([#if r.at(1) == none {place(left + horizon, dx: 2mm, strong(("(a)", "(b)").at(D.q6.rows.filter(x => x.at(1) == none).position(x => x == r))))}#r.at(0)], ..r.slice(1).map(cell))).flatten(), row-h: 6mm, first: center)
  })
  #grid(columns: (1fr, 1fr), column-gutter: 15mm, part("a", m: 1)[Fill in the row for #D.q6.rows.at(1).at(0) words.], part("b", m: 1)[Fill in the row for #D.q6.rows.at(4).at(0) words.])
  #part("c", m: 1)[Which two of these five sizes carry the fewest words in all? #blank(w: 11mm) and #blank(w: 11mm)]
  #part("d", m: 1)[Very small cards cost a lot, because #blank(w: 92mm)]
  #part("e", m: 1)[One large card costs even more, because #blank(w: 72mm)]
]
#sec([Jio a friend], [set your own question])
Write a sentence with one word on each card, and no numbers. Shuffle it. Can a friend put it in order? Then find one that makes sense in two orders, like *I saw only the cat* and *Only I saw the cat*.
#jio-box(q-lines: 1, a-lines: 1)

#page-end()
#land(3)
#Q(7, parts: true)[
  A router and a receiver put questions to a packet. Which part of it answers each one? Choose from sequence number, source address, *checksum*, payload and destination address. One is left over.
  #block(width: 100%, above: 1em, below: 0.6em, grid(columns: (1fr, 1fr), column-gutter: 15mm, row-gutter: 2.4mm,
    part("a", m: 1)[“Where do you want to go?” \ #blank(w: 48mm)],
    part("b", m: 1)[“To whom do I send my answer?” \ #blank(w: 48mm)],
    part("c", m: 1)[“Are you the third piece or the fourth?” \ #blank(w: 48mm)],
    part("d", m: 1)[“Did anything change on the way?” \ #blank(w: 48mm)]))
  #part("e", m: 1)[Here a router is not like your table. A runner who finds all ways closed brings the card back to you. What does a router do with a packet when its memory is full? #ln(1)]
]
#Q(8, parts: true)[
  A telephone call over the internet makes #many(D.q8.bits) bits of voice each second. Each packet has #D.q8.header bytes of headers.
  #part("a", m: 1)[How many bytes are #D.q8.ms.at(0) ms of voice? #blank(w: 15mm)]
  #part("b", m: 1)[With #D.q8.ms.at(0) ms of voice in a packet, the headers are #blank(w: 13mm) per cent of the whole packet.]
  #part("c", m: 1)[And with #D.q8.ms.at(1) ms of voice in a packet? About #blank(w: 13mm) per cent.]
  #part("d", m: 2)[Even so, calls usually take #D.q8.ms.at(0) ms. Give two reasons. #lines(2, gap: 6.6mm)]
]
#Q(9, parts: true)[
  A row of houseboats shares one radio link to the shore. It carries 1~Mbit/s. Each boat needs all of it, but only for #D.q9.needs seconds in each minute.
  #part("a", m: 1)[The link is kept for one boat. For how many seconds of each minute is it idle? #blank(w: 13mm)]
  #part("b", m: 1)[Packets share the link. How many boats can it serve, if no two need it at once? #blank(w: 11mm)]
  #part("c", m: 1)[Two boats begin to send in the same second. What do they notice? #ln(1)]
  #part("d", m: 1)[Name a job for which a line of its own is worth its price, and say why. #ln(1)]
]
#Q(10, parts: true)[
  A photo travels through switches and routers in 400 packets. Tick what can be, and mend the sentences that are wrong.
  #with-marks(4, {
    let rows = ([Two packets of the photo take different ways.], [The last router puts the packets in order.], [A switch picks the next device by its MAC address.], [A router looks at the photo to find out where it goes.])
    ruled((8mm, 86mm, 11mm, 13mm, 1fr), ([], [], [can], [cannot], [mended]), rows.enumerate().map(((i, r)) => ([*(#"abcd".at(i))*], align(left, r), tick-box, tick-box, [])).flatten(), row-h: 8.8mm, size: 9.2pt)
  })
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 38mm), column-gutter: 5mm, align: (left + top, right + top),
    [An ambulance sends the heart trace of a patient to the hospital while it drives. The trace is #many(D.q11.trace) bytes each second, and each packet carries #many(D.q11.each) bytes of it. A doctor at the hospital watches the trace on a screen.], scale(82%, origin: top + right, reflow: true, ambulance))
  #part("a", m: 1)[Calculate the number of packets that leave the ambulance each second. #blank(w: 20mm)]
  #part("b", m: 3)[Describe the purpose of *three* items in the header of each packet. #lines(4, gap: 6.3mm)]
  #part("c", m: 4)[On its way the ambulance changes from one mast to the next. Some packets take another way, and one is lost. Explain how the hospital's computer still gets the whole trace, in order. #lines(6, gap: 6.3mm)]
  #part("d", m: 2)[Explain *one* advantage of packet switching over a line that is kept for the ambulance alone. #lines(3, gap: 6.3mm)]
  #part("e", m: 3)[A student suggests packets with ten seconds of the trace in each, to save headers. Evaluate the suggestion. #lines(4, gap: 6.3mm)]
]
#sec([Knock next door], [other points of view], note: [The same letter looks different from each flat. Knock on at least two doors.])
#K(2)[You build something into the letter, so that a lost card need not be sent again. Four cards carry one number each, and a fifth card carries their sum. These cards come: #h(1mm) #D.door2.came.map(x => if x == none { box(width: 11mm, height: 5mm, baseline: 22%, stroke: (paint: ink, thickness: 0.9pt, dash: (2.4pt, 1.8pt)), radius: 0.6mm, align(center + horizon, hide(ha(0)))) } else { box(width: 11mm, height: 5mm, baseline: 22%, stroke: 0.9pt + ink, radius: 0.6mm, align(center + horizon, ha(x))) }).join(h(1.6mm)) #h(1mm) and the sum, #D.door2.sum. \ The number on the lost card is #blank(w: 13mm). \ The trick fails when #blank(w: 100mm)]

#page-end()
#K(3)[A program sorts the cards of a letter by their number and joins them. Write down the numbers of *two* sets of cards with which you would test it, in the order in which they come, and say what each set could find.
  #v(0.5mm)
  1 #h(1mm) cards #blank(w: 40mm) could find #blank(w: 76mm) \
  2 #h(1mm) cards #blank(w: 40mm) could find #blank(w: 76mm)]
#K(9)[You send numbered packets to a friend, each of them once, and the friend writes down in which order they arrive. Suppose that packets on the same way never overtake each other. \ They arrive as #D.door9.came.map(str).join(", "). What does that prove about their ways? #ln(1) They arrive as 1, 2, 3, 4, 5. Does that prove that all of them went the same way? Say why. #ln(1)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([What leaves first arrives first.], [The smaller the packets, the better.], [Routers put the packets back in order.])
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Describe* an item of the header: name it, and say what it is for. A list of names gets no marks.],
      [*Explain* a delivery in steps, and say who does each one: the sender, a router or the receiver.],
      [*Evaluate* needs both sides: what the change saves, what it costs, and your verdict for this case.])
    v(2mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      #grid(columns: (1fr, 27mm), column-gutter: 3mm, align: (left + top, right + horizon),
        [On 1~April 1990 a paper in the official style told how to send packets by bird: on a small scroll, held to one leg with tape. It promised low speed and low altitude. Look for RFC 1149.], pigeon)
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.4.3")[The seven cards of the worked example came in the order #D.letter.came.map(str).join(", "). How many swaps does bubble sort need to put them in order? #blank(w: 13mm)]
    v(0.6mm)
    M("B2.2.2")[`parts` is a list with #D.letter.places empty places, one for each card. Card 3 comes. Which index does it get? #blank(w: 13mm)]
    v(0.6mm)
    M("A2.1.4")[In a live call one packet is lost. Is it sent again? Which protocol carries the call? #blank(w: 50mm)]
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
#next-door-line[SL: take the lift to \#05-03.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the letter, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2, and question 7 together.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[Seven students are the cards, and each gets a way: 3, 5 or 8 claps. One leaves with each clap. The class reads the letter aloud as far as it goes without a gap. Play it again with one card that never comes.]
    kp([Two speeds], [same flat])[*More time:* in question 2, let three students be the tables and copy four cards. \ *Flying:* in question 6, find a size that is not in the table and carries even fewer words.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
