// Blk 2 #03-04: static and dynamic routing. Its plan is blueprint/maps/a2-0304.json. The flat has no code.
// The lists, the closed ways and the news come from code/six_tables.py, and code/make_a2_0304_data.py writes what the pages print.
// Lines that the learner fills in are left empty here. Answers are not kept here.
#import "../network.typ": *
#import "../flat.typ": *     // after the kit for networks, whose `part` leaves no record of the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.3.4", compact: true)
#let D = json("../gen/a2-0304.json")
#let c = F.colour

#let ha(x) = hand(size: 9.8pt, str(x))
// a table with a ruled head, for lists and answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let caption(body) = block(below: 0.4em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
#let range-of(x) = mono(size: 0.94em, x)

// ---------- your list, on a normal evening and after the cut. A line that changes has a field of its own ----------
#let hatch = tiling(size: (1.5mm, 1.5mm), { place(top + left, rect(width: 1.5mm, height: 1.5mm, fill: c.tint)); place(top + left, line(start: (0mm, 1.5mm), end: (1.5mm, 0mm), stroke: 0.4pt + c.deep.lighten(62%))) })
#let two-lists = {
  let W = D.worked
  set text(size: 9.3pt)
  table(columns: (17mm, 19mm, 15mm, 19mm, 15mm), rows: (auto, auto) + (5.5mm,) * W.list.len(), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
    stroke: (x, y) => (bottom: if y == 0 { none } else { 0.6pt + if y == 1 { ink } else { rule-grey } }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x == 3 { 0.9pt + ink } else { none }),
    fill: (x, y) => if y > 1 and x > 2 and W.list.at(y - 2).at(0) in W.changed { hatch } else { none },
    [], table.cell(colspan: 2, cond([a normal evening], weight: 700, size: 7.9pt, track: 0em)), table.cell(colspan: 2, cond([Mural to Bridge closed], weight: 700, size: 7.9pt, track: 0em)),
    ..([for], [give it to], [minutes], [give it to], [minutes]).map(x => cond(x, weight: 700, size: 7.9pt, track: 0em)),
    ..range(W.list.len()).map(i => {
      let (goal, to, min) = W.list.at(i)
      let (_, to2, min2) = W.after.at(i)
      let new(x) = if goal in W.changed { strong(x) } else { x }
      (strong(goal), to, str(min), new(to2), new(str(min2)))
    }).flatten())
}

#assert(D.worked.way == ("Clock", "Mural", "Bridge", "Kite") and D.worked.changed == ("Bridge", "Kite"), message: "the worked example: the way to the Kite, and two lines that change")
#assert(D.worked.list == (("Bridge", "Mural", 5), ("Fern", "Pond", 6), ("Kite", "Mural", 7), ("Mural", "Mural", 3), ("Pond", "Pond", 1)), message: "the worked example: the list of the Clock")
#assert(D.yours == ("Clock", "Pond") and D.q1.ask == ("Clock", "Mural", "Pond"), message: "your turn and question 1")
#assert(D.q3.evenings == (("Monday", "Fern", "Mural", 7), ("Tuesday", "Kite", "Pond", 8)) and D.q4.mine == "Mural" and D.q4.theirs == "Clock", message: "questions 3 and 4")
#assert(D.q5.every == 10 and D.q5.ways == 8 and D.q5.bars.rows.map(r => r.name) == ("Mural", "Bridge", "Clock", "Pond", "Fern", "Kite"), message: "question 5: the news")
#assert(D.q8.site == "198.51.100.0/24" and D.q8.provider == "198.51.100.0/25" and D.q8.asked == ("198.51.100.7", "198.51.100.200"), message: "question 8: the ranges")
#assert(D.letter == (tables: 6, lines: 30, many: 60), message: "the letter from Blk 5")

#let pages = flat-pages[
#opener(
  before: (("A2.1.3", [what a router reads]), ("A2.3.1", [whose address it is]), ("A2.3.3", [how packets travel])),
  story: [On the site, a digger cuts a fibre, in lesson A2.3.4.],
  side: {
    v(3.5mm)
    notice([Rules of the six tables], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 A table gives letters only to the tables next to it.
      #v(0.4mm)
      2 Each table has a list. For every other table it says to whom a letter goes next.
      #v(0.4mm)
      3 The list takes the quickest way, in minutes.
    ]
  },
  agak: [*Angel and Mortal* is a game for a month: each player is the secret angel of somebody, the mortal, and sends notes and small gifts under a pen name. Now six clubs in six estates play it together, and their tables pass each other's letters on. You run the table at the Clock. The numbers are minutes on foot.
    #block(width: 100%, above: 0.9em, below: 0.7em, align(center, net(D.map, u: 0.74mm)))
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.7em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: (1fr, auto), row-gutter: 2.6mm, align: (left + bottom, right + bottom),
        [(a) A letter is for the Bridge. To whom do you give it?], blank(w: 22mm),
        [(b) The way from the Mural to the Bridge is closed. How many of the five lines of your list have to change?], blank(w: 13mm),
        [(c) Nobody tells you. Where does a letter for the Bridge stop?], blank(w: 22mm))
      v(0.8mm)
    })])

#sec([Like this], [your list, before and after], note: [The thick line is the way of a letter to the Kite.])
#grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + horizon, right + horizon), net(D.worked.map, u: 0.7mm), two-lists)
#block(width: 100%, above: 0.8em, below: 0.6em)[#set par(leading: 0.55em, spacing: 0.7em)
  *1 A letter for the Kite.* Your list says: Mural. The Mural's list says: Bridge. The Bridge's list says: Kite. That takes 3 + 2 + 2 = 7 minutes. Each list says only who gets the letter next: the *next hop*.

  *2 The way from the Mural to the Bridge is closed.* If somebody wrote your list once and for all, you go on giving letters for the Bridge to the Mural, and they get no further. That is *static routing*. If the tables tell each other the news and write their lists again, two of your lines change. That is *dynamic routing*.

  In a network, the list is the *routing table* of a router, the minutes are the *cost* of a way, and the rules for telling the news are a *routing protocol*.]
#tint-note([Your turn])[All ways are open again, but the one from the Clock to the Pond is closed. Two lines of your list change: \
  for the #blank(w: 16mm) give it to #blank(w: 16mm), #blank(w: 9mm) minutes #h(1fr) for the #blank(w: 16mm) give it to #blank(w: 16mm), #blank(w: 9mm) minutes]

#page-end()
#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1.3fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [One step at a time.], [A router looks up the destination in its routing table, and sends the packet to the next hop. The next one looks again.]),
    (2, [Static or dynamic.], [Static: a person writes the table, and it stays until a person changes it. Dynamic: the routers tell each other what they know, and work it out again.]),
    (3, [News takes time.], [After a change, the tables do not fit together for a while. When they fit again, the network has *converged*.]),
  ).map(((n, a, b)) => block(width: 100%, height: 22.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Here is the list of the Kite, on a normal evening. Two of its lines are written.
  #block(width: 100%, above: 0.6em, below: 0.3em, grid(columns: (82mm, 1fr), column-gutter: 7mm, align: left + top,
    ruled((1fr, 30mm, 24mm), ([for], [give it to], [minutes]), D.q1.given.map(((goal, to, min)) => (strong(goal), ha(to), ha(min))).flatten() + D.q1.ask.map(t => (strong(t), [], [])).flatten(), row-h: 5.7mm),
    {
      part("a", m: 3)[Fill in the other three lines.]
      part("b", m: 1)[A letter goes from the Kite to the Pond. Write its way, table by table. #lines(1, gap: 8mm)]
    }))
]
#Q(2, parts: true)[
  One routing protocol adds up minutes. Another one counts steps, from one table to the next.
  #part("a", m: 1)[From the Clock to the Kite by the fewest steps: #blank(w: 42mm), in #blank(w: 9mm) minutes.]
  #part("b", m: 1)[The way in your own list has #blank(w: 10mm) steps, and it saves #blank(w: 10mm) minutes.]
  #part("c", m: 1)[Your list is written again, by steps. In which lines do you now give the letter to somebody else, and to whom? (If two ways have the same number of steps, the line stays as it is.) #ln(1)]
  #part("d", m: 1)[When is it good enough to count steps? #ln(1)]
]
#Q(3, parts: true)[
  On three evenings one way is closed, a different one each time. Your new list tells you which.
  #part("a", m: 1)[Monday: only the line for the Fern is new. It says: Mural, 7 minutes. #h(1fr) #blank(w: 17mm) to #blank(w: 17mm)]
  #part("b", m: 1)[Tuesday: only the line for the Kite is new. It says: Pond, 8 minutes. #h(1fr) #blank(w: 17mm) to #blank(w: 17mm)]
  #part("c", m: 2)[Wednesday: nothing is new. Which way may be closed? Name two. \ #blank(w: 17mm) to #blank(w: 17mm) #h(5mm) or #h(5mm) #blank(w: 17mm) to #blank(w: 17mm)]
]

#sec([Jio a friend], [set your own question])
Make one for a friend. Choose another table, not the Clock, and close one way on the map. Write only the lines of its list that are new. Your friend finds out which way you closed.
#jio-box(q-lines: 1, a-lines: 1)

#page-end()
#land(2)
#Q(4, parts: true)[
  The way from the Mural to the Bridge is closed. The Mural knows it and has a new list. The slip with the news for you was eaten by a gecko, so your list is the old one.
  #beside(net(D.q4.map, u: 0.72mm), gap: 5mm, [
    For the Bridge, the Mural's list now says: #D.q4.theirs. Yours still says: #D.q4.mine.
    #part("a", m: 1)[You give a letter for the Bridge to the Mural. Write the next four tables after the Mural. \ #blank(w: 15mm) #h(1fr) #blank(w: 15mm) #h(1fr) #blank(w: 15mm) #h(1fr) #blank(w: 15mm)]
    #part("b", m: 1)[Each list makes sense on its own. Why do the two not work together? #lines(2, gap: 6.4mm)]
  ])
  #part("c", m: 1)[Every table that gets this letter from another table makes a stroke on it. The table that makes the sixth stroke throws the letter away. Which table is that? #blank(w: 22mm)]
  #part("d", m: 1)[An IP packet has such a number in its header, the time to live. Each router makes it smaller by~1. What would happen without it? #ln(1)]
]
#Q(5, parts: true)[
  The way from the Mural to the Bridge is closed at 7.00, and both notice it at once. At 7.10, 7.20 and so on, all tables tell their neighbours what they know. Whoever hears of it writes a new list.
  #beside(minutes(D.q5.bars), gap: 5mm, [
    #part("a", m: 2)[Draw the other four bars. Each begins when its table knows of the change.]
    #part("b", m: 1)[Now all lists fit together again. This *convergence* took #blank(w: 10mm) minutes.]
    #part("c", m: 1)[Even without a change, the news goes round, on all #D.q5.ways ways and in both directions. That makes #blank(w: 12mm) messages an hour.]
  ])
  #part("d", m: 1)[The clubs want to tell the news every minute. What gets better, and what does it cost? #ln(1)]
]
#Q(6, parts: true)[
  One line of a list can stand for all others: a *default route*.
  The Pond's list has five lines: for the Clock, the Mural and the Bridge give it to the Clock, for the Fern and the Kite give it to the Fern.
  #beside(ruled((27mm, 27mm), ([for], [give it to]), ([],) * 6, row-h: 7.4mm), gap: 6mm, [
    #part("a", m: 2)[Write the same list with three lines.]
    #part("b", m: 1)[There is no table called the Moon. A letter for the Moon comes to the Pond. What does the Pond do with it by the long list, and what by the short one? #lines(2, gap: 6.4mm)]
  ])
  #part("c", m: 1)[A seventh table opens at the Gate. Its only way leads to the Pond. How many lines does its list need at least, and what do they say? #ln(1)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  Write these sentences from the game in the words of a network.
  #part("a", m: 2)[“For the Kite: give it to the Mural, 7 minutes.” #lines(2, gap: 6.6mm)]
  #part("b", m: 1)[“On Sunday somebody writes all six lists, and nobody may change them.” #h(1fr) #blank(w: 31mm)]
  #part("c", m: 1)[“The player M2 keeps the number 12-08 for the whole month.” #h(1fr) #blank(w: 31mm)]
  #part("d", m: 1)[Here the game is not like a network. Minutes are measured with a watch, but the cost of a line is set by the person who runs the routers. Why may a short line get a high cost? #ln(1)]
]
#Q(8, parts: true)[
  #range-of(D.q8.site) is a range of addresses: all that begin with the same 24 bits. Networks _announce_ their ranges, which means that they tell their neighbours: “Packets for these addresses come to me.” If two lines of a routing table fit a packet, the one with more fixed bits counts, because it says more exactly where the packet belongs.
  #v(0.5mm)
  On 24 February 2008 a provider wanted to keep its own customers away from a large video site. By mistake it told the whole internet: “A part of that site's addresses is here.” With small numbers: the site announces #range-of(D.q8.site), and the provider #range-of(D.q8.provider).
  #part("a", m: 1)[How many addresses does each of them announce? #h(1fr) site #blank(w: 12mm) #h(3mm) provider #blank(w: 12mm)]
  #part("b", m: 2)[Where does a router send a packet for #range-of(D.q8.asked.at(0)), and why? #lines(2, gap: 6.6mm)]
  #part("c", m: 1)[And a packet for #range-of(D.q8.asked.at(1)), and why? #ln(1)]
  #part("d", m: 1)[The provider does not answer the telephone. What can the site announce, so that all its packets come home again? #ln(1)]
  #part("e", m: 1)[Why did routers in other countries believe the provider? #ln(1)]
]
#Q(9, parts: true)[
  Static or dynamic routing?
  #part("a", m: 4)[Decide for each network, and give the reason in a few words.]
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((66mm, 26mm, 1fr), ([the network], [static or dynamic], [because]), (
    [A sheep farm in the hills has one line to its provider.], [], [],
    [A provider has 900 routers, and gets new lines every week.], [], [],
    [A payment network may send its data by one approved way only.], [], [],
    [The pumping stations for a town's water are joined in a ring. Nobody is there at night.], [], []), row-h: 9.4mm, size: 9pt))
]

#page-end()
#Q(10, parts: true)[
  A town's library has a main building and eight branches. Each branch has one line, to the main building. The main building has a line to each of two providers.
  #part("a", m: 1)[The shortest routing table that a branch can have: for #blank(w: 24mm) next hop #blank(w: 24mm)]
  #part("b", m: 1)[Should this table be static or dynamic? Give the reason. #ln(1)]
  #part("c", m: 1)[Which kind fits between the main building and its two providers? Give the reason. #ln(1)]
  #part("d", m: 1)[Two branches get a cable between them, as a spare. Then one of them loses its line to the main building. Why does the spare cable not help yet, and what has to change? #lines(2, gap: 6.4mm)]
]
#v(2mm)
#land(4)
#Q(11, parts: true)[
  #beside(net(D.q11.map, u: 0.72mm), gap: 7mm, [
    The fire service of a town joins four stations and its control room. The numbers are the costs of the lines. The routers use static routing.
    #part("a", m: 2)[Describe what a router does with its routing table when a packet arrives. #lines(3, gap: 6.2mm)]
  ])
  #part("b", m: 2)[Complete two lines of the routing table of Station A. \ Control room: next hop #blank(w: 24mm) cost #blank(w: 8mm) #h(1fr) Station D: next hop #blank(w: 24mm) cost #blank(w: 8mm)]
  #part("c", m: 4)[Roadworks cut the line from Station B to the control room. Explain what now happens to packets from Station A to the control room, and what dynamic routing would change. #lines(5, gap: 6.2mm)]
  #part("d", m: 3)[Compare and contrast static and dynamic routing. Refer to the work for people and to the load on the routers. #lines(4, gap: 6.2mm)]
  #part("e", m: 2)[Recommend one of the two for the fire service, and justify your answer. #lines(2, gap: 6.2mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [A broken cable, a gate and two terms. Knock on at least two doors.])
#K(1)[In September 2025, several cables on the floor of the Red Sea were cut. Messages between the Gulf and Singapore still arrived, but later than before. \ What did the routers do, without any person? #blank(w: 78mm) \ What can no router do? #blank(w: 112mm)]
#v(1.6mm)
#K(5)[The way from the Clock to the Bridge leads through a gate. Its key costs the clubs \$40 a month, and on a normal evening no list uses this way. The boss wants to give the key back. \ How many ways lead from the Clock, the Mural and the Pond to the other three tables? #blank(w: 10mm) \ On which evening does no letter get across without the key? #blank(w: 56mm)]
#v(1.6mm)
#K(10)[“Distinguish between a routing table and a routing protocol. [2]” A student writes: “A routing table is a table for routing. A routing protocol is a protocol for routing.” That says each term twice and earns nothing. Write what each one does. \ The table: #blank(w: 120mm) \ The protocol: #blank(w: 115mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([The first router decides the whole way of a packet.], [The best way is the one with the fewest routers.], [With dynamic routing, nothing ever gets lost.], line-gap: 7.4mm, gap: 1.2em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Compare and contrast:* one of your sentences must say what is the same.],
      [A line is cut: go from router to router, and say what each one does.],
      [*Recommend:* name the case. How large is it, how often does it change, and who is there at night?])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      How much is infinity? In the old routing protocol RIP it is 16. A way with 16 steps counts as no way at all.
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.4.1")[Six tables have six lists of five lines: #D.letter.lines lines. How many do #D.letter.many tables have? #blank(w: 16mm) How do the lines grow with the tables, in Big O? #blank(w: 16mm)]
    v(1mm)
    M("A2.1.5")[A router reads the destination address, and no further. In which layer of the TCP/IP model does it work? \ #blank(w: 72mm)]
    v(1mm)
    M("A2.3.1")[Why does no router on the internet have a line for #mono(size: 8.6pt, "192.168.17.45")? \ #blank(w: 72mm)]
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
#next-door-line[Bring your lists: the problem set mixes all four flats.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the letter, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[Six students are the tables. Each one holds its own list and sees no other. A letter for the Kite starts at the Clock, and everybody looks only into their own list. Then the teacher closes a way and tells only its two ends. Every clap, neighbours tell each other the news. How many claps until no letter goes wrong?]
    kp([Two speeds], [same flat])[*More time:* in question 3, write the way of each of your five letters first, table by table. \ *Flying:* in question 5, a letter for the Bridge leaves your table at 7.05. Follow it until it arrives.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
