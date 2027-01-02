// Blk 2 #04-01: firewalls and NAT. Its plan is blueprint/maps/a2-0401.json. The flat has no code.
// The lists are read by code/first_fit.py, and code/make_a2_0401_data.py writes what the pages print.
// Places to write are left empty here, and answers are not kept here.
// network.typ comes first: it also brings the theme, and the kit of a flat has its own `part`
#import "../network.typ": *
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.4.1", compact: true)
#let D = json("../gen/a2-0401.json")
#let c = F.colour

#let ha(x) = hand(size: 9.8pt, if type(x) == content { x } else { str(x) })
#let adr(x, size: 8.4pt, weight: 400) = box(mono(str(x), size: size, weight: weight))   // an address, never cut at the end of a line
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let caption(body) = block(below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let pick(body) = box[#tick-box #h(1.2mm)#body]
#let either(a, b, w: 22mm) = box(width: 2 * w, grid(columns: (w, w), align: left + horizon, pick(a), pick(b)))
#let any-box(x) = if x == "any" { [any] } else { x }
// the guard's list: rule, from, for the box, what happens. hand-row: a rule that somebody has added in handwriting
#let board(rules, w: (9mm, 23mm, 20mm, 13mm), hand-row: none, row-h: 5.4mm) = ruled(w, ([rule], [from], [for the box], [it goes]),
  rules.enumerate().map(((i, (a, b, x))) => { let say(y) = if i + 1 == hand-row { ha(y) } else { [#y] }; (strong(str(i + 1)), say(a), say(b), say(if i + 1 == hand-row { x } else { strong(x) })) }).flatten(), row-h: row-h, first: center, others: left, size: 9.2pt)
#let packet-rules(rules, w: (9mm, 32mm, 28mm, 15mm), row-h: 5.4mm) = ruled(w, ([rule], [source address], [destination port], [action]),
  rules.enumerate().map(((i, (a, b, x))) => (strong(str(i + 1)), if a == "any" { [any] } else { adr(a) }, if b == "any" { [any] } else { [#b] }, strong(x))).flatten(), row-h: row-h, first: center, others: left, size: 9.2pt)

#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))

// ---------- the entrance of the void deck: the guard, and the board with four slips ----------
#let entrance = box(width: 46mm, height: 38mm, {
  // the block: a slab with its number, two pillars and the floor
  at(0mm, 0mm, rect(width: 46mm, height: 5.4mm, fill: c.tint, stroke: 1pt + ink))
  at(0mm, 0mm, box(width: 46mm, height: 5.4mm, align(center + horizon, cond([BLK 14], weight: 700, size: 8pt, track: 0.1em))))
  for x in (1mm, 41.6mm) { at(x, 5.4mm, rect(width: 3.4mm, height: 31.4mm, fill: white, stroke: 1pt + ink)) }
  seg((0mm, 36.8mm), (46mm, 36.8mm), thick: 1.3pt)
  // the board on its two legs, and the four slips of the list
  for x in (8.6mm, 22.6mm) { seg((x, 27mm), (x, 36.6mm), thick: 1.5pt) }
  at(6.6mm, 8.4mm, rect(width: 18mm, height: 19mm, radius: 0.8mm, fill: c.main, stroke: 1pt + ink))
  for (i, t) in (-1.4deg, 1.2deg, -0.6deg, 1.6deg).enumerate() {
    at(8.4mm, 10.1mm + i * 4.15mm, rotate(t, box(width: 14.4mm, height: 3.4mm, fill: white, stroke: 0.6pt + ink, {
      at(1.1mm, 0.75mm, text(font: "Fira Sans", weight: 700, size: 5.4pt, str(i + 1)))
      seg((3.4mm, 1.2mm), (if i == 3 { 8.6mm } else { 12.8mm }, 1.2mm), thick: 0.6pt)
      seg((3.4mm, 2.3mm), (if calc.even(i) { 9.4mm } else { 11.4mm }, 2.3mm), thick: 0.6pt)
    })))
  }
  // the guard: a cap, a face, a shirt with the badge, and a note in the hand
  for x in (32.2mm, 35.6mm) { seg((x, 29mm), (x, 36.2mm), thick: 2.2pt) }
  place(top + left, curve(fill: c.tint, stroke: 1pt + ink, curve.move((29.6mm, 30mm)), curve.line((29.6mm, 21.6mm)), curve.quad((29.8mm, 18.6mm), (33.9mm, 18.6mm)), curve.quad((38mm, 18.6mm), (38.2mm, 21.6mm)), curve.line((38.2mm, 30mm)), curve.close()))
  at(31.2mm, 11.9mm, circle(radius: 2.7mm, fill: white, stroke: 1pt + ink))
  place(top + left, curve(fill: c.deep, stroke: 1pt + ink, curve.move((30.6mm, 13.6mm)), curve.quad((30.8mm, 10.2mm), (33.9mm, 10.2mm)), curve.quad((37mm, 10.2mm), (37.2mm, 13.6mm)), curve.close()))
  seg((28.9mm, 13.7mm), (37.4mm, 13.7mm), thick: 1.5pt)
  at(33.6mm, 22.4mm, box(width: 3.6mm, height: 2.5mm, fill: white, stroke: 0.5pt + ink, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 4.8pt)[G4])))
  seg((29.8mm, 22mm), (27.6mm, 25.6mm), thick: 2pt)
  at(24.6mm + 0.6mm, 23.6mm, rotate(-12deg, rect(width: 4.4mm, height: 3.2mm, fill: white, stroke: 0.8pt + ink)))
})

// ---------- a slip of the list that rain has washed off ----------
#let slip(letter, rule, turn: 0deg, w: 44mm) = rotate(turn, box(width: w, height: 10.4mm, fill: white, stroke: 0.8pt + ink, radius: 0.6mm, inset: (x: 2mm, y: 1.5mm), {
  place(top + right, dx: 3.2mm, dy: -2.6mm, circle(radius: 2.2mm, fill: ink, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7.6pt, fill: white, letter))))
  set par(leading: 0.36em)
  let (from, box-of, what) = rule
  hand(size: 9pt)[from #from, \ #if box-of == "any" [for any box: #what] else [for the box of #box-of: #what]]
}))

#assert(D.worked.map(w => (w.note, w.goes)) == (("A", "in"), ("B", "back"), ("C", "in"), ("D", "back")) and D.guard.len() == 4 and D.guard.at(3).at(0) == "anything else", message: "the worked example: four rules and four notes")
#assert(D.packets.at(1) == ("any", 443, "allow") and D.packets.at(0).at(0) == "192.0.2.33" and D.packets.at(2).at(0) == "198.51.100.7" and D.yours == (("192.0.2.33", 443), ("198.51.100.24", 25)), message: "the worked example in a network, and your turn")
#assert(D.q1.map(x => x.at(0)) == ("E", "F", "G", "H", "I") and D.q3.len() == 5 and D.q3.at(3) == ("Postbox 198", "gifts", "back"), message: "questions 1 to 3: nine notes, and the rule of the helper")
#assert(D.q4.book.len() == 3 and D.q4.comes.len() == 4 and D.q5.total == 21 and D.q5.A == (192, 30) and D.q5.B == (198, 45), message: "questions 4 and 5: the notebook and the two lists")
#assert(D.q6.book.len() == 4 and D.q7.ports == (notes: 25, clues: 443) and D.q7.at("false") == "198.51.100.7", message: "questions 6 and 7")
#assert(D.q8.port == 41001 and D.q8.tries == 41500 and D.q8.login == (8443, 443) and D.q9.len() == 5 and D.q11.computers == 14, message: "questions 8, 9 and 11")
#assert(D.shops == (rules: 140, lost: 60, keep: 80, minutes: 5, times: 2), message: "door 5: the rules of the shops")

#let pages = flat-pages[
#show "Wi-Fi": it => box(it)
#opener(
  before: (("A2.1.3", [the guard, a router]), ("A2.1.4", [port numbers]), ("A2.3.1", [one postbox, NAT])),
  story: [On the site you set up a firewall, in lesson A2.4.1.],
  side: {
    v(5mm)
    align(center, entrance)
  },
  agak: [*Angel and Mortal* is a game for a month: each player is the secret angel of somebody, the *mortal*, and sends notes and gifts under a pen name.
    #v(0.4mm)
    In week 4 everybody has heard of it. On Monday 40 notes come in from outside your club, and some are nasty. Each one says from which postbox it comes, and for which of your boxes it is: notes, gifts or clues. The guard at the entrance has a few seconds for each, and may not open any. So you write the guard a list.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.4mm)
      [Rule 1: #ha[from Postbox 192, for any box: back.] Rule 2: #ha[from anybody, for the box of clues: in.] Now a note comes from Postbox 192 for the box of clues. Both rules fit.]
      grid(columns: 1fr, row-gutter: 1.1mm,
        [(a) What does the guard do with it? #h(1fr) #blank(w: 20mm)],
        [(b) Which rule wins: the stricter, the kinder or the first? #h(1fr) #blank(w: 20mm)])
      v(0.8mm)
    })])

#sec([Like this], [four rules, and four notes on Monday])
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  { caption[The guard’s list]; board(D.guard) },
  { caption[What the guard does]
    ruled((9mm, 21mm, 19mm, 1fr, 13mm), ([note], [from], [for the box], [the guard reads], [it goes]),
      D.worked.map(w => (strong(w.note), [#w.from], [#w.box], w.reads.map(((n, f)) => if f { [*#n yes*] } else { [#n no] }).join([, ]), strong(w.goes))).flatten(), row-h: 5.4mm, first: center, others: left, size: 9.2pt) })
#block(width: 100%, above: 1em, below: 1.3em)[Rule 2 fits note B as well, but the guard does not get that far. Nasty notes came from Postbox 192 last week, so all that it sends goes back until its club knows who wrote them. Clues may come from everybody, and Postbox 198 is an old friend.]
#grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, left + top),
  [*The same in a network.* A *firewall* stands where a network meets the internet, and filters the traffic. It looks at each packet as the guard looks at each note: from which address, for which address and port, and which way. *Inbound* rules are for what comes in, *outbound* rules for what leaves. Port 443 leads to a web server, whose pages are for everybody, as our clues are.],
  { caption[Inbound rules]; packet-rules(D.packets) })
#tint-note([Your turn])[One packet comes from #adr(D.yours.at(0).at(0)) for port #D.yours.at(0).at(1), another from #adr(D.yours.at(1).at(0)) for port #D.yours.at(1).at(1). Which rule decides, and how? \ The first: rule #blank(w: 10mm), #blank(w: 24mm) #h(1fr) The second: rule #blank(w: 10mm), #blank(w: 24mm) #h(1fr)]

#page-end()
#sec([Die die must know], [three facts about a firewall])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [The first rule that fits decides.], [Most firewalls read their rules from the top, and skip the rest.]),
    (2, [The last rule is for everything else.], [It says what happens to a packet that no other rule names. Usually it is blocked.]),
    (3, [It goes by what stands on a packet.], [That is the addresses, the ports, and the direction: in or out.]),
  ).map(((n, a, b)) => block(width: 100%, height: 18.8mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Five notes come on Tuesday. The guard reads the same list as on Monday.
  #block(width: 100%, above: 0.7em, below: 0.3em, ruled((14mm, 36mm, 34mm, 30mm, 1fr), ([note], [from], [for the box], [rule that decides], [what the guard does]),
    D.q1.map(((n, a, b)) => (strong(n), [#a], [#b], [], either(w: 20mm)[in][back])).flatten(), row-h: 5.9mm, first: center, others: left))
  #part("a", m: 3)[Fill in the table. One mark for E and F, one for G, one for H and I.]
  #part("b", m: 1)[How many rules does the guard read for all five notes? Count the deciding ones too. #blank(w: 14mm)]
]
#Q(2, parts: true)[
  Take the nine notes A to I, in the worked example and in question 1. Each time two rules change places, and all the rest stays as it was. If no note goes another way, write “none”.
  #part("a", m: 1)[Rules 1 and 2 change places. Which notes go another way now? #rest]
  #part("b", m: 1)[Rules 2 and 3 change places instead. Which notes go another way now? #rest]
  #part("c", m: 2)[Finish the rule. The order of two neighbours on a list matters only if \ there is a note that #rest, and the two rules #rest.]
]
#Q(3, parts: true)[
  Postbox 198 is a friend, but its gifts are sweets, and they melt. Gifts from there must go back, and everything else must stay as it was. A helper writes the new rule as number 4.
  #beside({ v(1mm); board(D.q3, hand-row: 4) }, {
    part("a", m: 1)[A gift comes from Postbox 198. Which rule decides, and what does the guard do? #rest]
    part("b", m: 1)[Which of the notes A to I does rule 4 decide? #rest]
  })
  #part("c", m: 1)[In which places on the board would the new rule work? Write all the numbers. #rest]
  #part("d", m: 1)[Finish the rule. A rule for one special case stands #rest]
]
#sec([Jio a friend], [guess my list])
One of you writes four rules for three postboxes and three boxes, and shows nobody. The other sends notes, one by one, and hears only “in” or “back”. After how many notes can you write a list that does the same?
#block(width: 100%, above: 0.7em)[Notes that I needed: #blank(w: 14mm) #h(6mm) Must the two lists look the same? #rest]

#page-end()
#land(2)
#Q(4, parts: true)[
  Our players write to other clubs, and the answers have to come in. So for the box of notes the guard has a notebook in place of the list. Each note that goes out gets a line. A note may come in only if a line fits: same player, same postbox, and written that evening or the one before.
  #block(width: 100%, above: 0.7em, below: 0.3em, grid(columns: (auto, 1fr), column-gutter: 4.5mm, align: (left + top, left + top),
    { caption[The notebook]; ruled((7mm, 16.4mm, 15.6mm, 24mm), ([line], [evening], [our player], [wrote to]), D.q4.book.enumerate().map(((i, r)) => (ha(i + 1), ..r.map(x => ha(x)))).flatten(), row-h: 5.8mm, first: center, others: left) },
    { caption[What comes in]; ruled((19.2mm, 21mm, 13mm, 30mm, 1fr), ([evening], [from], [for], [the guard], [line]), D.q4.comes.map(r => (..r.map(x => [#x]), either(w: 13.8mm)[in][back], [])).flatten(), row-h: 5.8mm, others: left) }))
  #part("a", m: 2)[Fill in the table. For each “in”, write the line that fits. One mark for every two rows.]
  #part("b", m: 1)[Some strangers write “answer” on their notes. Why does the guard not go by this word? #ln(1)]
  #part("c", m: 1)[Why does the guard cross out old lines? Give *one* reason. #rest]
  A firewall can keep such a notebook too. Then it is called *stateful*.
]
#Q(5, parts: true)[
  On Thursday #D.q5.total notes come. Here is what they turn out to be when they are opened. List A names whom the guard sends back: Postbox #D.q5.A.map(str).join([ and ]). All others may pass. List B names whom the guard lets in: Postbox #D.q5.B.map(str).join([ and ]). All others go back.
  #beside({ v(1mm); ruled((17mm, 11mm, 16mm, 24mm), ([postbox], [notes], [], [seen before?]), D.q5.rows.map(((n, k, what, seen)) => (strong(str(n)), [#k], [#what], [#seen])).flatten(), row-h: 5.2mm, first: center, others: left, size: 9.2pt) }, {
    part("a", m: 2)[Count the notes. One mark for each list. \
      List A: #blank(w: 9mm) nasty in, #blank(w: 9mm) friendly back \
      List B: #blank(w: 9mm) nasty in, #blank(w: 9mm) friendly back]
    part("b", m: 2)[What does each list do wrong with a new sender? \ List A #rest \ List B #rest]
  })
  #part("c", m: 1)[On the last evening the guard also keeps the list of who is whose angel. Which kind of list do you choose for that evening, and why? #rest]
  List A is a *block list*, list B an *allow list*. Older names, also in exams: blacklist and whitelist.
]
#Q(6, parts: true)[
  On Friday rain washes four slips off the board. Only the last rule, “anything else: back”, still hangs there. The guard’s book of this evening has four lines.
  #beside({ v(0.6mm); grid(columns: 2, column-gutter: 2.6mm, row-gutter: 2mm, ..("P", "Q", "R", "S").zip((-0.8deg, 0.7deg, 0.5deg, -0.6deg)).map(((l, t)) => slip(l, D.q6.slips.at(l), turn: t))) },
    ruled((9mm, 1fr, 18mm, 12mm), ([line], [from], [for the box], [it goes]), D.q6.book.enumerate().map(((i, r)) => (strong(str(i + 1)), ..r.map(x => [#x]))).flatten(), row-h: 5.1mm, first: center, others: left, size: 9.2pt), gap: 6mm)
  #part("a", m: 2)[Two lines of the book tell you something about the order of the slips. \ Line #blank(w: 8mm): slip #blank(w: 8mm) hangs above slip #blank(w: 8mm). #h(1fr) Line #blank(w: 8mm): slip #blank(w: 8mm) hangs above slip #blank(w: 8mm).]
  #part("b", m: 1)[Why do the other two lines tell you nothing? #rest]
  #part("c", m: 1)[Write one order that fits the book, from the top. #h(4mm) #box(baseline: 24%, grid(columns: (7mm,) * 4, rows: 6.2mm, stroke: 0.8pt + ink))]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  At the club’s server, notes come in as mail on port #D.q7.ports.notes, and the clues are a web page on port #D.q7.ports.clues.
  #part("a", m: 2)[Write these two new slips of the guard as rules for a firewall. One mark for each.
    #ruled((60mm, 1fr, 30mm, 24mm), ([the guard’s slip], [source address], [destination port], [action]), D.q7.slips.map(x => (ha(x), [], [], [])).flatten(), row-h: 6.6mm, others: left)]
  #part("b", m: 2)[Another computer writes #adr(D.q7.at("false")) as the sender on its own packet. What does the firewall of the worked example do with this packet, and where does an answer go? #rest #ln(1)]
]
#Q(8, parts: true)[
  The router in the hut of an oyster farm does NAT, and nobody has written any rules for it. Its table has one line: #adr(D.q8.laptop) talks with #adr(D.q8.server), port 443, through port #D.q8.port.
  #block(width: 100%, above: 0.8em, below: 0.6em, align(center, net(D.q8.map, u: 0.95mm)))
  #part("a", m: 1)[The stranger finds out that the camera is #adr(D.q8.camera), and sends a packet to port #D.q8.tries of the router. Does the camera get it? Say why. #rest]
  #part("b", m: 1)[To see the racks from home, the farmer adds a permanent line: port #D.q8.login.at(0) leads to the camera. Who on the internet can open the camera’s login page now? #rest]
  #part("c", m: 1)[Write two rules for port #D.q8.login.at(0) that let only the farmer in, from #adr(D.q8.farmer) at home. \ 1 from #rest: #blank(w: 20mm) #h(4mm) 2 from #rest: #blank(w: 20mm)]
  #part("d", m: 1)[A harmful program on the laptop calls the server of its maker. What does NAT do about that? #ln(1)]
]
#Q(9, parts: true)[
  The firewall at the edge of an estate agent’s office goes by addresses, ports, and who started a talk. In: only answers. Out: only to port 443, because the office reads even its mail in the browser.
  #part("a", m: 2)[Can it stop this? One mark for 1 to 3, one for 4 and 5.
    #block(width: 100%, above: 0.6em, below: 0.2em, grid(columns: (5mm, 1fr, auto), row-gutter: 2.1mm, align: (left + horizon, left + horizon, right + horizon),
      ..D.q9.enumerate().map(((i, x)) => (strong(str(i + 1)), [#x], either(w: 18mm)[can][cannot])).flatten()))]
  #part("b", m: 3)[Say why, for each “cannot”. #lines(3, gap: 7.1mm)]
]

#page-end()
#Q(10, parts: true)[
  A surveyor works with a laptop. In the morning it is in the office, behind the office’s firewall. In the afternoon it is in a café, on the café’s Wi-Fi.
  #part("a", m: 1)[In the café, another guest’s computer sends packets to the laptop. Does the office’s firewall check them? Say why. #rest]
  #part("b", m: 2)[A program on the laptop itself can read a list of rules too: a *host-based firewall*. Whose packets does it check that the office’s firewall never sees? \ In the café: #rest #h(3mm) In the office: #rest]
  #part("c", m: 1)[So why does the office keep its firewall at the edge? #rest]
]
#v(1mm)
#land(4)
#Q(11, parts: true)[
  A film archive has three things behind its firewall: a server with the public catalogue (port 443), a server with the films (port 22), and an office with #D.q11.computers computers. Two studios fetch copies of films. The office reaches the internet by network address translation (NAT). The inbound rules are:
  #block(width: 100%, above: 0.7em, below: 0.3em, packet-rules(D.q11.rules, w: (12mm, 48mm, 40mm, 24mm)))
  #part("a", m: 2)[Outline what a firewall does. #lines(2, gap: 6.9mm)]
  #part("b", m: 3)[State whether each packet is allowed or blocked, and which rule decides. One mark for each.
    #ruled((44mm, 30mm, 1fr, 24mm), ([from], [to port], [allowed or blocked], [rule]), D.q11.tries.map(((a, p)) => (adr(a), [#p], [], [])).flatten(), row-h: 6mm, others: left)]
  #part("c", m: 2)[Explain how NAT makes it harder to reach an office computer from the internet. #lines(3, gap: 6.8mm)]
  #part("d", m: 5)[Discuss how well the firewall protects the archive. #lines(7, gap: 6.8mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [One list of rules, three points of view. Knock on at least two doors.])
#K(3)[A shop for sheet music has a new firewall. Its builder shows you six tests: a customer opens a page, a customer pays, and so on. All six work. “Six of six,” says the builder, “so the list is right.” \ Which list of one single rule would pass all six as well? #rest \ Write one test that this list would fail. #rest \ From where must you send it, from inside or from outside? #rest]
#K(5)[The firewall of a chain of mattress shops has #D.shops.rules rules, and nobody knows any more what #D.shops.lost of them are for. Twice a year somebody has to check every rule, #D.shops.minutes minutes for each. \ How many hours a year do #D.shops.rules rules cost? #blank(w: 24mm) And #D.shops.keep? #blank(w: 24mm) \ You throw out an “allow” rule that was needed. Who notices, and how soon? #rest \ You throw out a “block” rule that was needed. Who notices? #rest]
#K(8)[“If everything from outside is sent back, then no web page can open, because a page comes from outside too.” \ A page is like the answer to a letter. Why does it still come? #rest \ What exactly is sent back? #rest]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([If two rules fit, the stricter one decides.], [NAT is a firewall.], [A firewall reads our mails, so they are safe.], line-gap: 7.4mm, gap: 1.5em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Trace:* write the number of the rule, not only “allow” or “block”.],
      [*Discuss:* both sides, and then an end that follows from them.],
      [Say what a firewall goes by. “It blocks bad things” earns nothing.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      Somebody has hung a rule 5 under the last one: “Free sweets for the guard.” The guard has never read that far.
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.2")[You write the guard’s list as a program. Rule 1 is an `if`. Why is rule 2 an `elif` (Java: `else if`), and not a second `if`? \ #blank(w: 72mm)]
    v(0.6mm)
    M("A2.3.1")[A packet from the internet has the source address #adr(D.letter). Why may a firewall block it at once? \ #blank(w: 72mm)]
    v(0.6mm)
    M("A2.1.4")[TCP greets with three messages. Which one shows a firewall who starts the talk? #blank(w: 30mm)]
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
#next-door-line[SL: go on to \#04-04.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the guard, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, on the site.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[Hang the four rules on the board, one under the other. One student is the guard and reads aloud, rule by rule. The others come with cards: a postbox, and one of the three boxes. The guard says the number of the rule first, and then “in” or “back”. Before question 2, two rules change places, and the same cards come again.]
    kp([Two speeds], [same flat])[*More time:* lay a sheet of paper over the list and pull it down, one rule at a time. \ *Flying:* can a list of three rules do the same as the guard’s four? Try, and say why or why not. \ *If somebody asks:* the firewall that comes with Windows has no order. There, a rule that blocks wins.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
