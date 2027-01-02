// Blk 2 #01-04: protocols. Its plan is blueprint/maps/a2-0104.json. The flat has no code.
// The cards and the ticks are played by code/cards.py, and code/make_a2_0104_data.py writes what the pages print.
// One way of drawing serves the whole flat: the ladder of network.typ. Places to write are left empty here, and answers are not kept here.
#import "../flat.typ": *
#import "../network.typ": ladder
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.1.4", compact: true)
#let D = json("../gen/a2-0104.json")
#let c = F.colour
#let W = D.worked

#let ha(x) = hand(size: 9.8pt, str(x))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let caption(body) = block(below: 0.4em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))

#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))

// ---------- the cards of a note ----------
#let scribble(w, seed) = for i in range(3) { seg((2mm, 6.2mm + i * 1.7mm), (w - 2mm - calc.rem(seed * 7 + i * 5, 6) * 1mm, 6.2mm + i * 1.7mm), thick: 0.9pt, paint: concrete) }
#let card(no, w: 17mm, h: 11.6mm, say: none) = box(width: w, height: h, {
  at(0mm, 0mm, rect(width: w, height: h, radius: 1mm, fill: white, stroke: 0.9pt + ink))
  if no != none { at(1.4mm, 1.2mm, circle(radius: 1.9mm, fill: c.deep, stroke: none)); at(1.4mm, 1.2mm, box(width: 3.8mm, height: 3.8mm, align(center + horizon, cond(str(no), weight: 700, size: 7.6pt, fill: white, track: 0em)))) }
  if say == none { scribble(w, no) } else { at(0mm, 0mm, box(width: w, height: h, inset: 1mm, align(center + horizon, { set par(leading: 0.4em); hand(size: 8.6pt, say) }))) }
})
// the slip that comes back
#let slip(no) = box(width: 26mm, height: 8.6mm, {
  at(0mm, 0mm, rect(width: 26mm, height: 8.6mm, radius: 1mm, fill: c.tint, stroke: (paint: c.deep, thickness: 1pt, dash: (2.4pt, 1.6pt))))
  place(top + left, curve(stroke: (paint: c.deep, thickness: 1.5pt, cap: "round", join: "round"), curve.move((2.2mm, 4.4mm)), curve.line((3.5mm, 6mm)), curve.line((6mm, 2.5mm))))
  at(7.4mm, 0mm, box(height: 8.6mm, align(horizon, text(size: 8pt)[I have card #no.])))
})
#let note-and-tick = grid(columns: (auto,) * 5 + (1fr, auto), column-gutter: 1.6mm, align: horizon, ..range(1, D.n + 1).map(i => card(i, w: 14.6mm)), [], slip(1))

// ---------- a request on its way, open and sealed ----------
#let on-the-way(sealed) = box(width: 58mm, height: 15mm, {
  at(0mm, 0mm, rect(width: 58mm, height: 15mm, radius: 1mm, fill: if sealed { pale } else { white }, stroke: (if sealed { 1.6pt } else { 0.9pt }) + ink))
  set text(font: "Fira Mono", size: 7.8pt)
  set par(leading: 0.5em)
  at(2.2mm, 1.9mm, if sealed { box(width: 54mm)[17 03 03 00 9c 5e f1 08 a7 \ c2 6d 93 0b e4 71 d8 2f 96 \ 48 bb 05 7c ...] } else { box(width: 54mm)[GET /smelly-feet HTTP/1.1 \ Host: health.example \ Accept: text/html] })
})

// ---------- lot 41 ----------
#let lot = box(width: 30mm, height: 25mm, {
  // an armchair from the side of the buyers
  at(4mm, 2mm, rect(width: 17mm, height: 13mm, radius: (top: 4mm, bottom: 0.6mm), fill: c.tint, stroke: 0.9pt + ink))
  for x in (8.25mm, 12.5mm, 16.75mm) { for y in (5.4mm, 9mm) { at(x - 0.5mm, y, circle(radius: 0.5mm, fill: ink)) } }
  at(6mm, 12.4mm, rect(width: 13mm, height: 4.4mm, radius: 1.2mm, fill: white, stroke: 0.9pt + ink))
  at(1.6mm, 9.4mm, rect(width: 5mm, height: 10.4mm, radius: (top: 2mm, bottom: 0.4mm), fill: c.main, stroke: 0.9pt + ink))
  at(18.4mm, 9.4mm, rect(width: 5mm, height: 10.4mm, radius: (top: 2mm, bottom: 0.4mm), fill: c.main, stroke: 0.9pt + ink))
  at(6.6mm, 16.8mm, rect(width: 11.8mm, height: 3mm, fill: c.tint, stroke: 0.9pt + ink))
  for x in (3.2mm, 21mm) { seg((x, 19.8mm), (x, 23.4mm), thick: 1.8pt) }
  seg((0mm, 23.8mm), (30mm, 23.8mm), thick: 0.9pt)
  // its ticket
  seg((22.6mm, 10.6mm), (25mm, 7.4mm), thick: 0.7pt)
  place(top + left, dx: 21.6mm, dy: 1.2mm, rotate(8deg, box(width: 8mm, height: 6.4mm, fill: white, stroke: 0.9pt + ink, radius: 0.6mm, align(center + horizon, { set par(leading: 0.25em); cond([LOT \ 41], weight: 700, size: 6.8pt, track: 0.02em) }))))
})

// ---------- a pager, with digits of seven strokes ----------
#let strokes = ("0": "abcdef", "1": "bc", "3": "abcdg", "7": "abc")
#let digit(d, w: 2.5mm, h: 4.6mm) = box(width: w + 1.1mm, height: h, {
  let on = strokes.at(d)
  let s(name, p, q) = if name in on { seg(p, q, thick: 1.5pt) }
  let m = h / 2
  let e = 0.35mm
  s("a", (e, 0mm), (w - e, 0mm)); s("g", (e, m), (w - e, m)); s("d", (e, h), (w - e, h))
  s("f", (0mm, e), (0mm, m - e)); s("b", (w, e), (w, m - e)); s("e", (0mm, m + e), (0mm, h - e)); s("c", (w, m + e), (w, h - e))
})
#let pager(number) = box(width: 38mm, height: 16.4mm, {
  at(0mm, 0mm, rect(width: 38mm, height: 16.4mm, radius: 2mm, fill: wall-dark, stroke: 0.9pt + ink))
  at(2.6mm, 2.4mm, rect(width: 32.8mm, height: 8mm, radius: 0.8mm, fill: white, stroke: 0.8pt + ink))
  at(4.6mm, 4.1mm, number.clusters().map(digit).join())
  for (i, r) in (1.1mm, 1.1mm, 1.5mm).enumerate() { at(20mm + i * 5mm, 13.3mm - r, circle(radius: r, fill: white, stroke: 0.8pt + ink)) }
})

#assert(D.n == 5 and D.way == 1 and D.wait == 3 and D.to == "17-45", message: "the worked example: five cards, one minute, three minutes")
#assert(W.log.at("with") == (cards: 6, ticks: 5, came: (1, 2, 3, 4, 5), last: 12) and W.log.without == (cards: 5, ticks: 0, came: (1, 2, 4, 5), last: 5), message: "the worked example: its table")
#assert(D.q2.n == 10 and D.q2.lost == (4, 9) and D.q2.shown == (10, 10, 10), message: "question 2: ten cards")
#assert(D.q5.sizes == (1, 50), message: "question 5: the two notes")
#assert(D.q6.pieces == 11 and D.q6.lost == 4 and D.q6.again == 3 and D.q6.given == (1, 2, 3), message: "question 6: the song")
#assert(D.q7.days == 7 and D.q7.block == 12 and D.q7.player == "K4" and D.q7.names == ("offer", "request", "discover", "acknowledge"), message: "question 7: seven days")
#assert(D.q8.segments == 50 and D.q8.window == 10 and D.q8.there_and_back == 200, message: "question 8: the numbers of TCP")
#assert(D.door2.times == 20 and D.door3.n == 5 and D.letter.came == (3, 1, 2), message: "the doors and the letter")

#let pages = flat-pages[
#opener(
  before: (("A2.1.1", [four kinds of network]), ("A2.1.3", [devices on the way])),
  story: [The site chooses TCP or UDP for a stream, an email and a call, in lesson A2.1.4.],
  side: {
    v(3.5mm)
    notice([Rules of the table], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 #D.to is Blk 17, letterbox 45. \
      2 Every card has a number, and the table keeps a copy. \
      3 A helper reads the number, and not the note. \
      4 A card that is lost is nobody’s fault. \
      5 The gecko carries no cards.
    ]
  },
  agak: [*Angel and Mortal* is a game of clubs and schools in Singapore. For a month you are the secret angel of another player, your *mortal*, and send notes and small gifts. Notes for another block go over one table: *yours*.
    #v(0.4mm)
    Tonight a note on five cards goes to letterbox #D.to. The way takes a helper #D.way minute, with a card or with a *tick*. Card 3 gets lost the first time.
    #block(above: 0.7em, below: 0.7em, note-and-tick)
    *Rule A, with ticks:* the next card goes when the tick is back. No tick #D.wait minutes after a card went out? The same card goes again. \
    *Rule B, without ticks:* a card goes out every minute, and nobody asks.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.7em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: 1fr, row-gutter: 0.2mm,
        [(a) How many cards are carried by rule A? #h(1fr) #blank(w: 13mm)],
        [(b) The last card is there at minute: #h(1fr) rule A #blank(w: 13mm) #h(1fr) rule B #blank(w: 13mm)],
        [(c) By which rule do you know that the note is complete? #h(1fr) #blank(w: 13mm)])
      v(0.8mm)
    })])

#sec([Like this], [one note, two rules], note: [Time runs down the page.])
#grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  [#caption[A #h(1mm) with ticks: the rule of TCP] #ladder(W.at("with"))], {
    grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + top, left + top), [#caption[B #h(1mm) without ticks: the rule of UDP] #ladder(W.without)], {
      v(4.6mm)
      set par(leading: 0.5em, spacing: 0.75em)
      set text(size: 9.2pt)
      [*Rule A pays with time. Rule B pays with a gap.*]
      parbreak()
      [In a network, a card is a *segment* or a packet.]
      parbreak()
      [A tick is an *acknowledge\u{00AD}ment*, ACK for short.]
      parbreak()
      [And the same card again is a *retransmission*.]
    })
    v(1mm)
    ruled((1fr, 21mm, 27mm), ([], [rule A], [rule B]), (
      [cards that are carried], [#W.log.at("with").cards], [#W.log.without.cards],
      [ticks that are carried], [#W.log.at("with").ticks], [#W.log.without.ticks],
      [the last card is there at minute], [#W.log.at("with").last], [#W.log.without.last],
      [#D.to has the cards], [all five], [#W.log.without.came.map(str).join(", ")],
      [you know that they are there], [yes], [no]), row-h: 4.9mm, size: 8.9pt)
  })
#tint-note([Your turn])[Another evening, and nothing gets lost. By rule A, #blank(w: 10mm) cards and #blank(w: 10mm) ticks are carried, and the last card is there at minute #blank(w: 10mm). By rule B, #blank(w: 10mm) cards are carried, and the last one is there at minute #blank(w: 10mm).]

#page-end()
#sec([Die die must know], [three facts and five protocols])
A *protocol* is a set of rules that both sides keep: what to send, when, and what to do if something is lost.
#v(0.4mm)
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [TCP makes sure.], [Both sides greet each other first. What is sent has numbers, and it goes again if no acknowledgement comes.]),
    (2, [UDP just sends.], [No greeting and no acknowledge\u{00AD}ment: each packet goes out once. A gap stays, unless the program itself mends it.]),
    (3, [The others ask for something.], [HTTP asks a server for a page. HTTPS asks under a seal. DHCP asks for an IP address. TCP or UDP carries their words.]),
  ).map(((n, a, b)) => block(width: 100%, height: 22.5mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.8em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em)
  *TCP:* Transmission Control Protocol. #h(1mm) *UDP:* User Datagram Protocol. #h(1mm) *HTTP:* Hypertext Transfer Protocol. #h(1mm) *HTTPS:* Hypertext Transfer Protocol Secure. #h(1mm) *DHCP:* Dynamic Host Configuration Protocol.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #beside(ladder(D.q1.ladder), gap: 5mm, [
    A note on two cards goes to #D.to by rule A. Card 1 arrives, but this time its *tick* gets lost.
    #part("a", m: 2)[Fill in the four boxes.]
    #part("b", m: 2)[All in all, #blank(w: 9mm) cards and #blank(w: 9mm) ticks are carried. #D.to gets card #blank(w: 9mm) twice.]
    #part("c", m: 1)[#D.to has that card already. Why must it send a tick again all the same? #lines(3, gap: 6.6mm)]
  ])
]
#Q(2, parts: true)[
  Now the note is on ten cards. On some evenings, cards 4 and 9 get lost, once each.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((1fr, 27mm, 27mm, 38mm), ([], [cards carried], [ticks carried], [cards that #D.to has]), (
    [with ticks, and nothing is lost], ..D.q2.shown.map(ha),
    [with ticks, and cards 4 and 9 are lost], [], [], [],
    [without ticks, and nothing is lost], [], [], [],
    [without ticks, and cards 4 and 9 are lost], [], [], []), row-h: 5.6mm))
  #part("a", m: 3)[Fill in the table.]
  #part("b", m: 1)[A note on _n_ cards, and _k_ of them get lost once. Rule A: #blank(w: 15mm) cards, #blank(w: 15mm) ticks.]
]
#Q(3, parts: true)[
  You write down every card that goes out, and #D.to writes down every card that comes. Each note has three cards, and the rule is A.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((24mm, 38mm, 38mm, 1fr), ([], [went out], [came]  , [what got lost]),
    D.q3.evenings.enumerate().map(((i, e)) => ([#e.at(0)], [#e.at(1).map(str).join(h(2mm))], [#e.at(2).map(str).join(h(2mm))], if i < 2 { [] } else { [#blank(w: 9mm) cards and #blank(w: 9mm) ticks] })).flatten(), row-h: 6.4mm))
  #part("a", m: 4)[Fill in what got lost. For Monday and Tuesday, write “card” or “tick”, and its number.]
  #part("b", m: 1)[Your own list is the same on Monday and Tuesday. What can it tell you, and what not? #ln(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  A note with a clue is on four cards. Its writer has forgotten the numbers. The rule is A, and the tick for the second card gets lost.
  #block(above: 0.5em, below: 0.3em, grid(columns: 4, column-gutter: 3mm, ..D.q4.note.map(w => card(none, w: 38mm, h: 6.6mm, say: w))))
  #part("a", m: 1)[So #D.to gets #blank(w: 9mm) cards and goes up #blank(w: 9mm) floors, where the writer meant #blank(w: 9mm).]
  #part("b", m: 1)[The same words come again and again. Why can #D.to not simply throw the extra cards away? #lines(1, gap: 6.4mm)]
  #part("c", m: 2)[Now the cards have numbers. What can #D.to do about a copy? #blank(w: 50mm) \ And about two cards that come in the wrong order? #blank(w: 50mm)]
]
#Q(5, parts: true)[
  #beside(ladder(D.q5.ladder), gap: 5mm, [
    Rule A gets better: before the first card, the two sides greet each other. In TCP this is the *three-way handshake*: SYN, SYN-ACK, ACK.
    #part("a", m: 2)[The way must work in both directions. You know that it does after message #blank(w: 9mm), and #D.to knows it after message #blank(w: 9mm).]
  ])
  #part("b", m: 2)[Count all that is carried by rule A if nothing gets lost: greeting, cards and ticks. A note on 1~card: #blank(w: 11mm), where rule B carries 1. A note on 50~cards: #blank(w: 11mm), where rule B carries 50.]
  #part("c", m: 1)[Which of the two notes should go by rule B, and why? #blank(w: 54mm)]
]
#Q(6, parts: true)[
  The club sings by phone, live, for a player abroad. The song travels in pieces of one second, and piece 4 gets lost. By rule A it goes again and comes #D.q6.again seconds late. The pieces are played in order.
  #block(above: 0.6em, below: 0.3em, {
    let cell(x, fill: white) = box(width: 11.4mm, height: 5.7mm, fill: fill, stroke: 0.7pt + ink, align(center + horizon, x))
    grid(columns: (34mm,) + (11.4mm,) * D.q6.pieces, row-gutter: 0mm, align: left + horizon,
      text(size: 8.4pt, fill: soft-ink)[second], ..range(1, D.q6.pieces + 1).map(i => box(width: 11.4mm, height: 4.4mm, align(center + horizon, text(size: 8.4pt, fill: soft-ink, str(i))))),
      [without ticks, B], ..range(D.q6.pieces).map(i => cell(if i < D.q6.given.len() { ha(D.q6.given.at(i)) } else { [] })),
      [with ticks, A], ..range(D.q6.pieces).map(i => cell(if i < D.q6.given.len() { ha(D.q6.given.at(i)) } else { [] })))
  })
  #part("a", m: 2)[Which piece does the player hear in each second? Write a dot for a second without sound.]
  #part("b", m: 1)[If no other piece gets lost, the song by rule A ends #blank(w: 9mm) seconds late, and by rule B #blank(w: 9mm).]
  #part("c", m: 2)[Which rule is better for the live song, and which for a recording to keep? What decides? #lines(2, gap: 6mm)]
]
#sec([Jio a friend], [set your own question])
Play a note of four cards by rule A in secret, and lose two things. Draw the ladder first. Then give a friend the two lists, as in question 3. What got lost?
#jio-box(q-lines: 1, a-lines: 1)

#page-end()
#land(3)
#Q(7, parts: true)[
  In the club, #D.q7.player sleeps at an uncle’s in Blk #D.q7.block for a week and borrows a free number there. On a cruise ship, a phone borrows an *IP address* by *DHCP*. This ship has two DHCP servers.
  #beside(ladder(D.q7.ladder), gap: 4mm, [
    #part("a", m: 2)[DHCP has a name for each message: #D.q7.names.join(", "). Which is which? \ 1 #blank(w: 24mm) #h(1fr) 2 #blank(w: 24mm) \ 3 #blank(w: 24mm) #h(1fr) 4 #blank(w: 24mm)]
    #part("b", m: 2)[Message 1 goes to everybody. Why? #ln(1) What does message 3 tell server 2? #ln(1)]
  ])
  #part("c", m: 2)[The address is only lent: that is a *lease*. A cook stays on board for months. What must the cook’s phone do before the #D.q7.days days are over, and why are addresses not given away for ever? #lines(2, gap: 6.4mm)]
]
#Q(8, parts: true)[
  A network is like the table, but not in everything.
  #part("a", m: 1)[Put this into the words of TCP: “No tick after 3 minutes? The same card goes again.” #ln(1)]
  #part("b", m: 2)[At the table, each card waits for the tick of the card before. TCP can send several segments in a row. A server sends #D.q8.segments segments, and each ACK is back after #D.q8.there_and_back ms. One segment at a time, this takes #blank(w: 12mm) s. With #D.q8.window on the way at the same time, it takes #blank(w: 12mm) s.]
  #part("c", m: 1)[Mend this: “The ACK has come, so my friend has read the message.” #ln(1)]
]
#Q(9, parts: true)[
  #beside([#caption[HTTP: an open card] #on-the-way(false) #v(0.6mm) #caption[HTTPS: a sealed card] #on-the-way(true)], gap: 5mm, [
    A launderette has free Wi-Fi. While the socks go round, somebody reads a page of health.example about smelly feet, by HTTP and then by HTTPS. On the left is what passes through the box on the wall.
    #part("a", m: 2)[What can the owner of the Wi-Fi find out? Yes or no?]
    #ruled((1fr, 18mm, 20mm), ([], [by HTTP], [by HTTPS]), D.q9.seen.map(s => ([#s], [], [])).flatten(), row-h: 5.4mm, size: 9pt)
  ])
  #part("b", m: 1)[At the start, the server shows a *certificate*. What does the browser find out with it? #ln(1)]
  #part("c", m: 1)[Mend this: “There is a lock in the address bar, so this shop is honest.” #ln(1)]
]
#page-end()
#Q(10, parts: true)[
  TCP or UDP? What decided about the song in question 6 decides here as well.
  #part("a", m: 4)[Choose one for each job, and give a reason.]
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((68mm, 21mm, 1fr), ([the job], [TCP or UDP], [because]), D.q10.jobs.map(s => ([#s], [], [])).flatten(), row-h: 9.4mm, size: 9pt))
  #part("b", m: 1)[A model boat on a lake understands UDP only, and the message “come back” must arrive. What can the app on the phone do itself? #ln(1)]
]
#v(2mm)
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 30mm), column-gutter: 5mm, align: (left + top, right + top),
    [An auction house sells old furniture, in its hall and on the web at the same time. Buyers at home first download the catalogue, a file of 40 MB. During the auction they watch each piece on a live video, and they send their bids from a web page. The staff in the hall carry tablets, which join the network of the house in the morning.], lot)
  #part("a", m: 3)[Describe how a tablet gets its IP address with DHCP. #lines(4, gap: 6.2mm)]
  #part("b", m: 3)[Identify a transport protocol for the catalogue and one for the live video, and justify both. #lines(4, gap: 6.2mm)]
  #part("c", m: 2)[The bids travel by TCP. A bid arrives, but its acknowledgement gets lost. Explain why the bid is not counted twice. #lines(3, gap: 6.2mm)]
  #part("d", m: 4)[Explain *two* reasons why the page for bids should use HTTPS and not HTTP. #lines(5, gap: 6.2mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same tick looks different from each flat. Knock on at least two doors.])
#K(2)[You build an online game of curling. It sends the place of the stone #D.door2.times times a second, and the score after each round. \ The place goes by #blank(w: 16mm) and the score by #blank(w: 16mm). \ Packets may overtake one another. What must each one carry, so that the stone never jumps back? \ #blank(w: 62mm)]
#K(3)[You may lose one card on purpose. The cards have the numbers 1 to #D.door3.n, and there are no ticks. Which loss will #D.to never notice? Card #blank(w: 10mm) \ What would you print on every card, so that this loss shows as well? #blank(w: 42mm)]
#K(7)[In June 1998, 1.36 million people in Singapore had a pager. You dialled it, and it showed the number of your telephone. Then its owner looked for a telephone and called you back. \ To page somebody was like TCP or UDP? #blank(w: 16mm) \ What was the tick, and by which way did it come? #blank(w: 76mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([With TCP, no packet is ever lost.], [UDP is a worse TCP.], [HTTPS hides which server you visit.], line-gap: 7.4mm, gap: 1.6em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Describe* a protocol: say what it is for, and then its steps in order.],
      [*Justify* a protocol with the job: say what would go wrong there with the other one.],
      [*Explain* a reason: name what the protocol does, and then say what this saves in the case of the question.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      #grid(columns: (1fr, 38mm), column-gutter: 3mm, align: (left + top, right + horizon),
        [A pager shows numbers only, so friends made a protocol of their own. Turn the book upside down.], pager("17317071"))
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.3")[“While there is no tick, send the card again.” But the way is closed for good. What is wrong with this loop? \ #blank(w: 70mm)]
    v(0.6mm)
    M("A1.3.4")[Nobody stares at the clock for 3 minutes. An alarm rings when they are over. In a computer, the alarm of a timer is #blank(w: 30mm).]
    v(0.6mm)
    M("A2.3.3")[Packets go different ways and come as #D.letter.came.map(str).join(", "). Who puts them in order, IP or TCP, and with what? \ #blank(w: 70mm)]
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
#next-door-line[Next door: one note, and three wrappers round it.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the note, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[One student is the table and one is 17-45, at the other end of the room. Two helpers carry five cards and the ticks. A clap is a minute, and the gecko may take one thing. Play rule A, then rule B. Then the gecko takes a tick and not a card.]
    kp([Two speeds], [same flat])[*More time:* in question 3, put a line under each card that came. What is left over was lost. \ *Flying:* on Wednesday in question 3, two stories fit card 1. Draw both ladders.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
