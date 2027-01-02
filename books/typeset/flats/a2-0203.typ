// Blk 2 #02-03: client-server and peer-to-peer. Its plan is blueprint/maps/a2-0203.json, and its numbers and pictures come
// from code/make_a2_0203_data.py, which checks them against the model in code/hand_it_on.py.
#import "../network.typ": *
#import "../flat.typ": *     // after network.typ, which brings the plain `part` of the theme along
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.2.3")
#let D = json("../gen/a2-0203.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
#let ticks(n) = (tick-box,) * n
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,)) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// ---------- the two ways, side by side ----------
#let way(name, picture, h: 62mm, body) = block(width: 100%, height: h, stroke: 0.7pt + soft-ink, radius: 1.6mm, inset: (x: 3mm, top: 2.2mm, bottom: 2.2mm), {
  cond(upper(name), weight: 700, size: 7.8pt, fill: c.deep, track: 0.06em)
  v(-1.4mm)
  picture
  v(1fr)
  set text(size: 9.4pt)
  set par(leading: 0.5em)
  body
})

// ---------- question 3: four sheets with one strip each ----------
#let strips-pic = {
  let (w, h, strip) = (9.4mm, 15.2mm, 3.8mm)
  grid(columns: (auto,) * 4, column-gutter: 2.6mm, row-gutter: 1mm, align: center,
    ..range(4).map(i => box(width: w, height: h, {
      for k in range(4) { place(top + left, dy: k * strip, rect(width: w, height: strip, fill: if k == i { c.main } else { white }, stroke: (paint: ink, thickness: 0.7pt, dash: if k == i { none } else { (1.4pt, 1.4pt) }), align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.4pt, fill: if k == i { white } else { soft-ink }, str(k + 1))))) }
    })),
    ..range(4).map(i => nk-note(size: 7.8pt, [player #(i + 1)])))
}

#let pages = flat-pages[
#opener(
  before: (("A2.1.4", [cards and ticks]),),
  story: [On the site, lesson A2.2.3 argues about a game file for 30 friends.],
  agak: [*Angel and Mortal* is a game for a month. Each player is the secret angel of another player, the mortal, and sends notes and small gifts under a pen name. You run the table at a void deck.

    This week the organizer has written a sheet with clues, and all #D.players players want a copy before they go home. Photos are against the rules, and one copy by hand takes two minutes. So far the organizer writes every copy, and the queue is long. The first player has a sheet already, and looks at the queue.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 5pt), {
  set text(size: 9.6pt)
  [(a) Only the organizer writes. The last player has a sheet after about #h(1fr) #blank(w: 16mm) minutes.]
  v(-2mm)
  [(b) Everybody who has a sheet writes the next one. The last player has a sheet after #h(1fr) #blank(w: 16mm) minutes.]
})

#sec([Like this], [one sheet, two ways to hand it on], note: [Ask of each way: who gives?])
#grid(columns: (66mm, 1fr), column-gutter: 4mm,
  way([only the organizer writes], rounds(D.worked.alone))[#(D.worked.sheets - D.worked.rounds - 1) players are still waiting. One copy comes after the other: #D.players × #D.minutes = *#D.worked.last.alone minutes* until the last one has a sheet.],
  way([everybody who has a sheet writes], rounds(D.worked.together))[Nobody is waiting. In each round, the number of sheets doubles, so five rounds are enough: #D.worked.rounds × #D.minutes = *#D.worked.last.together minutes*.])
#tint-note([Your turn])[More players come. After #D.turn minutes there are #blank(w: 12mm) sheets in the first way and #blank(w: 12mm) in the second.]
*The same in a network.* A computer that asks is a *client*, like a player in the queue. One that waits for questions and answers them is a *server*, like the organizer. In this *client-server model*, the server can become a *bottleneck*, a narrow place that everybody has to pass. Web pages and email work this way. A computer that both takes and gives is a *peer*, and peers work *peer-to-peer (P2P)*. Big files are often handed on like this.

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Client and server are roles.], [One computer can ask here and answer there.]),
    ([One giver is easy to find,], [and easy to overrun. Everybody asks at the same place.]),
    ([With peers,], [more takers soon mean more givers.]),
  ).map(((a, b)) => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  More clubs want the sheet. There is one at the start, and each copy takes two minutes.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 27mm, 27mm, 27mm), ([minutes until there are …], ..D.q1.map(n => [#num(n) sheets])), (
      [only the organizer writes], [], [], [],
      [everybody who has a sheet writes], [], [], []), row-h: 7mm)
  })
  #part("b", m: 1)[From 100 to 1,000 sheets is ten times as many. What does that do to the time in each way? #ln(1)]
]
#Q(2, parts: true)[
  Everybody who has a sheet writes, for five rounds. One clue says “Look behind box #D.q2.clue.” In round~#D.q2.round, one player slips and writes #D.q2.slip on one copy. After that, everybody copies what stands on their own sheet.
  #part("a", m: 1)[How many sheets say #D.q2.slip? After round 2: #blank(w: 11mm) #h(1fr) round 3: #blank(w: 11mm) #h(1fr) round 4: #blank(w: 11mm) #h(1fr) round 5: #blank(w: 11mm)]
  #part("b", m: 2)[A player finds the #D.q2.slip on their own sheet, and nobody remembers who copied from whom, or when. How many of the other 30 players must show their sheets, and why? \
    If only the organizer had written, and had slipped once: #ln(1) Now: #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 8mm, align: (left + top, left + top), [
    The organizer cuts the sheet into four strips. It takes half a minute to copy one strip. Four players want all four strips. \
    The picture belongs to (b). It shows what the players have when they start to copy for each other.
  ], strips-pic)
  #part("a", m: 1)[The organizer copies every strip for every player. That takes #blank(w: 12mm) minutes.]
  #part("b", m: 1)[The organizer copies only one strip for each player, a different one for each. Then the players copy for each other, all at the same time: in half a minute, each of them gives one strip and gets one. That takes #blank(w: 12mm) minutes in all.]
  #part("c", m: 1)[Player 3 goes home before they start to copy. What do the others miss, and who can help? #ln(1)]
]
#Q(4)[
  Where does the club stop being like a network? Tick all that fit.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 24mm, 24mm), ([what somebody says], [the club], [a network]), (
      [A copy of a copy of a copy is as good as the first sheet.], ..ticks(2),
      [When somebody leaves who has a copy, there is one less giver.], ..ticks(2),
      [Whoever gives can serve only one at a time.], ..ticks(2)), row-h: 6mm)
  })
]

#page-end()
#land(3)
#Q(5, parts: true)[
  A publishing house has #D.q5.computers computers and a #D.q5.speed Mbps line to the internet. Today each computer needs an update of #D.q5.megabytes MB. How much comes over the line? (1 MB is 8 megabits, 1 GB is 1,000 MB.)
  #part("a", m: 2)[Each computer fetches it from its maker's server: #blank(w: 14mm) GB, in at least #blank(w: 14mm) minutes.]
  #part("b", m: 1)[One computer fetches it, and the others take it from each other: #blank(w: 14mm) GB.]
  #part("c", m: 1)[Which part of the network has more to do in (b) than in (a), and why? #ln(1)]
]
#Q(6)[
  Four services want to do without a server. Every user keeps a copy of the data, and two copies may differ for some minutes. Can that work? Tick, and say why in a few words.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((66mm, 11mm, 14mm, 1fr), ([the data], [can], [cannot], [because …]), (
      [sheets of music, which never change], ..ticks(2), [],
      [who has voted, at 50 polling places], ..ticks(2), [],
      [which train may enter a single track], ..ticks(2), [],
      [supper places, to which 30 friends add], ..ticks(2), []), row-h: 9.4mm)
  })
]
#Q(7, parts: true)[
  In a call app, the voice goes straight from phone to phone. Its firm still runs servers.
  #part("a", m: 1)[Why must your phone ask a server first, before it can reach a friend's phone? #ln(1)]
  #part("b", m: 1)[Some firewalls let in nothing that was not asked for. How can the voice still arrive? #ln(1)]
  #part("c", m: 1)[Most calls do go straight. What does the firm save? #ln(1)]
]

#land(4)
#Q(8, parts: true)[
  An organization teaches first aid in five countries. Each week its 25 trainers get new films, 3 GB in all. Some of the films show rules that have changed. The films can be kept on one server, or be handed on from laptop to laptop.
  #part("a", m: 4)[Contrast the two ways for reliability and for keeping the films up to date. #lines(4, gap: 6.3mm)]
  #part("b", m: 2)[Recommend *one* of the two ways for this organization, with reasons from the text. #lines(2, gap: 6.3mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same two ways look different from each flat. Knock on at least one door.])
#K(6)["Since last week my video calls break up every evening, and I send nothing at all," says a neighbour who gets the internet through a phone. Last week the neighbour's laptop got a new program for editing films. It came in parts, from other people's computers. \ Explain it in two sentences, without the words client, server and peer. What would you do?][#ln(3)]
#v(1.6mm)
#K(9)[A free film about the sea comes to you in #num(D.door9.pieces) pieces, from the computers of #D.door9.strangers strangers. You trust none of them. A program can work out a number from each piece. If one bit of the piece is changed, its number changes. \ Which one thing do you still need from somebody you trust? How do you use it, and what do you do with a wrong piece?][#ln(3)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([Peer-to-peer is always faster.], [A peer-to-peer service has no server at all.], [Peer-to-peer is only for stolen films.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11mm, 11mm, 17mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.2.4")[#D.letter.players players queue for a copy, and each copy takes #D.letter.minutes minutes. \ The last one has it after #blank(w: 11mm) min. \ The average wait for a turn is #blank(w: 11mm) min.]
    M("A2.2.1")[Draw a line between any two computers that talk. Which topology do you get with one server? And with many peers?][#ln(1)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 66mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- "Compare and contrast" wants what is alike and what is different. For a difference, take one point and give both sides, joined with "while".
     - Take each reason from the text. "It is faster" earns nothing.
     - Examples of peer-to-peer: sharing files, calls, and a *blockchain*, a list that many computers keep together, mostly with nobody in charge.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Heard at the table, 7.50 p.m.
      #v(0.6mm)
      *Organizer:* Who has the first sheet? \
      *Player:* Me. \
      *Player:* Me. \
      *Player:* Me.]
  })

#v(1fr)
#next-door-line[The right boxes, and no list.]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this level.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 35 minutes: the guess, the game below, the worked example, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 10 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [one sentence, two ways])[Write a long sentence with two numbers in it. One pupil copies it for everybody, while the class looks at the clock. Then start again, and whoever has it copies it for one more. Compare the times. Then all read their copies aloud. Who can find the first slip?]
    kp([Also can], [more than one right answer])[In questions 6, 7 and 8 and at both doors, the marks are for the reason. In question 8(b) the other way can earn both marks too, if its reasons come from the text.]
    kp([Two speeds], [same flat])[*More time:* act out question 3 with four pupils and a sheet in strips. \ *Flying:* in question 3, a player who has a strip starts to copy while the organizer is still writing. How many minutes are enough now?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
