// The problem set of Level 3 in Blk 2 (A2.3): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a2-03.json, and the numbers come from code/make_a2_03_party_data.py (model: code/three_ships.py).
// A floor file imports this file and places `pages` and `key`.
#import "../network.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A2.3")
#let D = json("../gen/a2-03-party.json")
#let c = P.colour
// what the sentences of the page say in words
#assert(D.pages == 6 and D.ships.len() == 3 and D.plans.len() == 3 and D.order_words == 10 and D.leaves.len() == 3 and D.leaves.at(0) == D.leaves.at(1) and D.shut == ("A", "L"), message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let num(n) = { let s = str(n); if s.len() > 3 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let small-box(w: 15mm) = count-box(w: w, h: 5.5mm)
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
// both pages are full, so the parts stand a little closer together than in a flat
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
// a table of a question, under the text of its part
#let rows(columns: (), rows: (), align: left + horizon, ..cells) = block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: columns, rows: rows, align: align, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..cells)))

// ---------- the sea between two houses, with the three ships on it ----------
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let sea(w: 178mm, h: 19mm) = box(width: w, height: h, clip: true, radius: 2pt, fill: c.tint, {
  let water = 13.4mm
  let mast(x, top, foot: water - 2mm) = at(x - 0.3mm, top, rect(width: 0.6mm, height: foot - top, fill: ink))
  // a square sail, a little full of wind: its middle, its top, its width and its height
  let sail(x, y, wide, high) = at(x - wide / 2, y, curve(fill: white, stroke: 0.6pt + ink, curve.move((0mm, 0mm)), curve.line((wide, 0mm)), curve.quad((wide + 0.9mm, high / 2), (wide, high)), curve.line((0mm, high)), curve.quad((0.9mm, high / 2), (0mm, 0mm))))
  let hull(x, y, wide, high, bow: 3mm) = at(x, y, polygon(fill: ink, (0mm, 0mm), (wide, -0.5mm), (wide - bow, high), (1.6mm, high)))
  let flag(x, y) = at(x, y, polygon(fill: c.deep, (0mm, 0mm), (-3mm, 0.7mm), (0mm, 1.5mm)))
  // the barque: two masts with square sails, and one with a sail along the ship
  for (dx, top) in ((7mm, 1.6mm), (14mm, 0.8mm), (21mm, 1.6mm)) { mast(41mm + dx, top) }
  for dx in (14mm, 21mm) { sail(41mm + dx, 2.2mm, 4.6mm, 3.2mm); sail(41mm + dx, 5.9mm, 5.8mm, 4mm) }
  at(41mm + 1.4mm, 3.4mm, polygon(fill: white, stroke: 0.6pt + ink, (5.2mm, 0mm), (5.2mm, 7mm), (0mm, 7mm)))
  at(41mm + 24.5mm, 3.6mm, polygon(fill: white, stroke: 0.6pt + ink, (0mm, 0mm), (5mm, 7mm), (0.4mm, 6mm)))
  hull(41mm, water - 1.9mm, 30mm, 3.4mm)
  // the clipper: long and low, three masts with three sails each
  for dx in (8mm, 17mm, 26mm) { mast(80mm + dx, 0.5mm); sail(80mm + dx, 1mm, 4mm, 2.3mm); sail(80mm + dx, 3.8mm, 5.6mm, 2.7mm); sail(80mm + dx, 7mm, 7mm, 3.1mm) }
  at(80mm + 30.6mm, 2.8mm, polygon(fill: white, stroke: 0.6pt + ink, (0mm, 0mm), (6.4mm, 7.6mm), (0.4mm, 6.6mm)))
  hull(80mm, water - 1.5mm, 37mm, 2.9mm, bow: 5mm)
  // the mail steamer: a funnel with its smoke, and a wheel at its side
  for dx in (5mm, 25mm) { mast(127mm + dx, 2.4mm) }
  for (dx, y, r) in ((12.6mm, 2.3mm, 1.1mm), (10mm, 1.9mm, 1.4mm), (6.6mm, 1.7mm, 1.1mm)) { at(127mm + dx - r, y - r, circle(radius: r, fill: wall)) }
  at(127mm + 13mm, 3.4mm, rect(width: 2.8mm, height: 8mm, fill: c.deep))
  hull(127mm, water - 1.9mm, 32mm, 3.4mm, bow: 2mm)
  at(127mm + 10.6mm, water - 3.6mm, circle(radius: 3.6mm, fill: white, stroke: 1.2pt + ink))
  for a in range(4) { at(127mm + 14.2mm, water, place(line(start: (-3.4mm * calc.cos(a * 45deg), -3.4mm * calc.sin(a * 45deg)), end: (3.4mm * calc.cos(a * 45deg), 3.4mm * calc.sin(a * 45deg)), stroke: 0.7pt + ink))) }
  // the water, and what each ship is
  at(0mm, water, rect(width: w, height: h - water, fill: c.deep))
  let free(x) = not ((46, 63), (88, 106), (128, 155)).any(r => x > r.at(0) and x < r.at(1))
  for i in range(30) { if free(2 + i * 6) { at(2mm + i * 6mm, water + (if calc.even(i) { 2mm } else { 3.6mm }), line(length: 2.6mm, stroke: 0.5pt + c.tint)) } }
  for (x, wide, s) in ((38mm, 36mm, D.ships.at(0)), (80mm, 37mm, D.ships.at(1)), (125mm, 36mm, D.ships.at(2))) {
    at(x, water + 1.7mm, box(width: wide, height: 3.6mm, align(center + horizon, cond(s.name, weight: 700, size: 8pt, fill: white, track: 0.02em))))
  }
  // the two quays
  for (x, name) in ((0mm, [Singapore]), (w - 15mm, [London])) { at(x, water - 2.4mm, rect(width: 15mm, height: h, fill: ink)); at(x, water + 0.6mm, box(width: 15mm, height: 4mm, align(center + horizon, cond(name, weight: 600, size: 7.4pt, fill: white, track: 0em)))) }
  // a house by the river, with its roof of tiles and its two doors
  at(2mm, 2.8mm, polygon(fill: c.deep, (0mm, 2.6mm), (1.4mm, 0mm), (9.6mm, 0mm), (11mm, 2.6mm)))
  at(2.6mm, 5.4mm, rect(width: 9.8mm, height: 5.6mm, fill: white, stroke: 0.6pt + ink))
  for dx in (1.2mm, 5.6mm) { at(2.6mm + dx, 7mm, rect(width: 3mm, height: 4mm, fill: wall)) }
  // a house in London, with its chimneys
  at(w - 12.6mm, 4.6mm, rect(width: 9.8mm, height: 6.4mm, fill: white, stroke: 0.6pt + ink))
  for dx in (1mm, 6.6mm) { at(w - 12.6mm + dx, 2.4mm, rect(width: 2mm, height: 2.2mm, fill: ink)) }
  for (dx, dy) in ((1.1mm, 1.1mm), (4.1mm, 1.1mm), (7.1mm, 1.1mm), (1.1mm, 3.7mm), (7.1mm, 3.7mm)) { at(w - 12.6mm + dx, 4.6mm + dy, rect(width: 1.5mm, height: 1.6mm, fill: wall)) }
})

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 41mm), column-gutter: 4mm, align: (left + horizon, left + horizon),
  [*Singapore, in the 1850s.* A merchant’s house by the river sends a letter of six pages to its house in London. For months, nobody hears whether a ship has arrived. So the clerk writes each page twice, and gives it to two ships. Letters did travel like this. These houses, ships, days and prices are made up.],
  notice([Telegraph office, 1859], turn: -1deg)[Our new cable is silent. \ It carried 4,359 words. \ Please write a letter.])
#sea()

#Q(1)[
  Each house numbers its desks from 1. Desk 4 in Singapore writes to desk 4 in London.
  #near("a", m: 1)[“To desk 4” is too little on the cover. What is missing, and why? #dotted()]
  #near("b", m: 1)[The answer comes back. Its cover names the house in Singapore, and no desk. How can the doorkeeper still know which desk it is for? #dotted()]
  #near("c", m: 2)[Give each one the name that it would have in a network.]
  #rows(columns: (1fr, 1fr, 1fr), rows: (4.8mm, 7mm),
    [the number of a desk], [the address of a house], [“3 of 6” at the top of a page], [], [], [])
]

#Q(2)[
  From 1871, words can go to London by telegraph cable, too.
  #grid(columns: (91mm, 1fr), column-gutter: 4mm, align: left + top,
    rows(columns: (1fr, 35.5mm, 31mm), rows: (auto,) + (5.6mm,) * 3,
      ..thead([], [mail steamer], [telegraph]),
      [there in], [#D.steamer.days days], [less than a day],
      [carries], [#num(D.steamer.words) words a bag], [#D.wire.words_a_day words a day],
      [costs], [\$#D.steamer.dollars a bag], [\$#D.wire.dollars_a_word a word]),
    near("a", m: 1)[An order has ten words: “#D.order” By telegraph: #small-box() dollars.])
  #near("b", m: 1)[The accounts of the year have #num(D.accounts) words. By telegraph, they take #small-box() days.]
  #near("c", m: 2)[For each day of its voyage, the steamer carries #small-box() words (to the nearest whole number). Which of the two has the larger bandwidth? #blank(w: 23mm) The smaller latency? #blank(w: 23mm)]
  #near("d", m: 1)[All the same, the accounts go by telegraph. On the second day, an order comes in. How can the office send it at once, and the accounts as well? #dotted()]
]

#Q(3)[
  #near("a", m: 1)[The clerk gives the six pages to three ships. On which day does each ship arrive?]
  #rows(columns: (1fr, 34mm, 28mm, 28mm, 34mm), rows: (auto,) + (6.3mm,) * 3, align: (x, y) => (if x == 4 { center } else { left }) + horizon,
    ..thead([the ship], [its pages], [it leaves on], [it needs], [it arrives on day]),
    ..D.ships.map(s => ([#s.name], [#s.pages.map(str).join(", ")], [day #s.leaves], [#s.days days], small-box())).flatten())
  #near("b", m: 1)[The first ship is in. Which pages can London read now, and how does London see that some are missing? #dotted()]
  #near("c", m: 1)[All six pages are there on day #small-box()#h(1.5pt). If the clipper sinks, it is day #small-box()#h(1.5pt).]
  #near("d", m: 1)[All three ships are in. What does London do with the pages from the last one, and how does it know? #dotted()]
]
#page-end()

#Q(4)[
  Another letter of six pages has to go. One of the three ships will sink, and nobody knows which.
  #near("a", m: 2)[The clerk has three plans. Try each one three times, with another ship lost each time.]
  #rows(columns: (1fr,) + (40mm,) * 3, rows: (auto, 6.3mm, 6.3mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon,
    ..thead([], ..D.plans.map(p => [#p.letter: #p.says])),
    [it arrives whole in], ..(1, 2, 3).map(_ => [#small-box(w: 12mm) of 3 cases]),
    [pages to write], ..(1, 2, 3).map(_ => small-box(w: 12mm)))
  #near("b", m: 1)[The clerk likes plan B: “Then we lose a third at most.” What is wrong with that? #lines(1, gap: 6mm)]
  #near("c", m: 1)[A network spreads packets over several ways, and sends no spare copies. What can it do about a lost packet that the clerk cannot? #dotted()]
]

#Q(5)[
  A workshop sends a scan of an old sea chart from its computer #mono("10.4.0.8") to a museum in London.
  #near("a", m: 1)[*State* one reason why cables on the sea floor are glass fibre, and not copper. #lines(1, gap: 6mm)]
  #near("b", m: 3)[*Describe* how network address translation changes a packet from #mono("10.4.0.8"), and its answer. #lines(3, gap: 6mm)]
  #near("c", m: 2)[The server of the museum has a static address. *Explain* why. #lines(2, gap: 6mm)]
  #near("d", m: 2)[While the scan of #D.scan MB is on its way, a video call with the museum breaks up. *Explain* why. #lines(2, gap: 6mm)]
]

#Q(6)[
  Three messengers travel from Singapore to London. The numbers are days. Each port keeps a list: the next port for London, by the quickest way that it knows. From day 0, the way from Aden through Egypt is closed. The news goes by ship: Galle has it on day #D.news.G, and Singapore on day #D.news.S.
  #grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + horizon, left + top),
    net(D.map, u: 0.74mm),
    [#near("a", m: 1)[Before day 0, the list in Singapore says for London: next port #blank(w: 23mm), #small-box(w: 12mm) days in all.]
    #near("b", m: 1)[Messenger 1 leaves on day #D.leaves.at(0) with written orders: Galle, Aden, London. The journey ends in #blank(w: 18mm).]
    #near("c", m: 2)[Messenger 2 leaves on day #D.leaves.at(1), too, and follows the list in each port: #dotted() #h(1mm) In all: #small-box(w: 12mm) days.]])
  #near("d", m: 1)[Messenger 3 does the same, but leaves on day #D.leaves.at(2). This journey takes #small-box(w: 12mm) days.]
  #near("e", m: 2)[Messenger #blank(w: 7mm) uses static routing. The time until all lists agree is called #blank(w: 27mm).]
  #near("f", m: 1)[A telegraph brings the news to every port on day 1. Now messenger 2 needs #small-box(w: 12mm) days.]
]

#sec([Double confirm], [check yourself])
#grid(columns: (1fr, auto, auto), column-gutter: (5mm, 5mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL: all #in-words.at(boxes("sl")) make *#num(P.box_totals.sl)*. HL: all #in-words.at(boxes("sl") + boxes("hl")) make *#num(P.box_totals.all)*.],
  windows(w: 13mm, h: 6.2mm, gap: 1.2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[There, somebody minds the door.]
]

#let key = key(
  intro: [The mixed review of Level 3. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of Level 3, with its pages closed.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [copies at sea])[In January 1759, a printer in Philadelphia wrote that the ship with his first papers for Benjamin Franklin had been captured. Second copies were on another ship. In 1824, the ship with the collections of Stamford Raffles burnt at sea.],
    kp([New here], [Q4 and Q6])[For Q4, six learners can be the pages, and three chairs the ships. The class picks the chair that sinks. For Q6, put a coin on the map for each messenger, and another one for the news. Move them day by day, and ask in each port who is there first.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
