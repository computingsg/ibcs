// The problem set of Level 1 in Blk 2 (A2.1): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a2-01.json, and the numbers come from code/make_a2_01_party_data.py (model: code/night_walk.py).
// A floor file imports this file and places `pages` and `key`.
#import "../network.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A2.1")
#let D = json("../gen/a2-01-party.json")
#let c = P.colour
// what the sentences of the page say in words
#assert(D.longest == 10 and D.every == 5 and D.sights == ("9.20", "9.41") and D.headers.len() == 2, message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let num(n) = { let s = str(n); if s.len() > 3 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
// both pages are full, so the parts stand a little closer together than in a flat
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
// a table of a question, under the text of its part
#let rows(columns: (), rows: (), align: left + horizon, ..cells) = block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: columns, rows: rows, align: align, inset: (x: 4pt, y: 2pt), stroke: if cells.pos().len() > 0 and type(cells.pos().first()) == table.cell or rows.first() == auto { grey-lines } else { (x, y) => (bottom: 0.6pt + rule-grey, top: if y == 0 { 0.6pt + rule-grey } else { none }) }, ..cells)))

// ---------- the walk by night: the tent, the canal, twelve lamps and a viaduct over one of them ----------
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let walk(w: 178mm, h: 18.6mm) = box(width: w, height: h, clip: true, radius: 2pt, fill: ink, {
  let gap = 12.1mm
  let x(n) = 32mm + (n - 1) * gap
  let water = 13.6mm
  // the canal, with the lamps in the water
  at(0mm, water, rect(width: w, height: h - water, fill: c.deep))
  for i in range(30) { at(2mm + i * 6mm, water + (if calc.even(i) { 2.4mm } else { 3.8mm }), line(length: 2.6mm, stroke: 0.5pt + c.tint)) }
  // the path
  at(0mm, water - 0.5mm, line(length: w, stroke: 1.4pt + concrete))
  // the viaduct stands over its post
  let v = x(D.dead)
  at(v - 8mm, 1.2mm, rect(width: 16mm, height: 2mm, fill: concrete))
  for dx in (-6.4mm, 4.8mm) { at(v + dx, 3.2mm, rect(width: 1.6mm, height: water - 3.7mm, fill: concrete)) }
  // the posts
  for n in range(1, D.posts + 1) {
    at(x(n) - 0.25mm, 7.4mm, line(angle: 90deg, length: water - 7.9mm, stroke: 0.9pt + wall))
    at(x(n) - 2.3mm, 4mm, box(width: 4.6mm, height: 4.6mm, radius: 50%, fill: lit, align(center + horizon, cond(str(n), weight: 700, size: 7.2pt, track: 0em))))
    at(x(n) - 0.7mm, water + 0.9mm, line(length: 1.4mm, stroke: 1pt + lit))
  }
  // the tent, and its voice
  at(4mm, 3.4mm, polygon(fill: white, stroke: 0.7pt + ink, (0mm, 9.7mm), (6.5mm, 0mm), (13mm, 9.7mm)))
  at(8.6mm, 7.7mm, polygon(fill: lit, (0mm, 5.4mm), (1.9mm, 0mm), (3.8mm, 5.4mm)))
  for r in (2.2mm, 3.9mm, 5.6mm) { at(18.4mm, 7.6mm - r, box(width: r, height: 2 * r, clip: true, place(right + horizon, circle(radius: r, stroke: 0.8pt + wall)))) }
})

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 44mm), column-gutter: 6mm, align: (left + horizon, left + horizon),
  [*On Saturday night, #D.walkers people walk #D.km km along a canal.* At each of #D.posts posts stand two marshals with one radio, and the control tent has another. All the radios share *one channel*: one voice at a time, and everybody hears it. It is dark, and no post can see the next one. The questions come from Level 1.],
  notice([On the wall of the tent], turn: -1deg)[Ten seconds for each call. \ Jokes wait until midnight.])
#walk()

#Q(1, parts: false)[
  Each line has a name in the world of networks. Write it on the right. Two words are left over.
  #block(above: 0.6em, below: 0.7em)[acknowledgement · gateway · handshake · lease · retransmission · router]
  #rows(columns: (1fr, 46mm), rows: (auto,) + (6.2mm,) * 4,
    ..thead([what is said or done], [the word]),
    [“Copied.”], [],
    [Nobody says “copied”, so the tent says the same call again.], [],
    [“Tonight you are Post 12. Give this number back at midnight.”], [],
    [The tent rewrites a call in the form of the ambulance service.], [])
]

#Q(2)[
  Some news is for all #D.posts posts. A call takes #D.call seconds, and a “copied” #D.answer. The tent has two rules.
  #v(-0.25em)
  #grid(columns: (1fr, 52mm), column-gutter: 6mm, align: left + top,
    [*Rule A:* call one post after the other. Each one says “copied”. If nothing comes for #D.patience seconds, call that post again.],
    [*Rule B:* say the news once, for all. Nobody answers.])
  #near("a", m: 2)[How many seconds from the first word to the last, and how many posts know the news then?]
  #rows(columns: (1fr, 34mm, 42mm), rows: (auto,) + (6.9mm,) * 3, align: (x, y) => (if x == 0 { left } else { center }) + horizon,
    ..thead([the rule, and what happens], [seconds in all], [posts that know the news]),
    [A, and every call is heard], count-box(w: 15mm, h: 5.5mm), count-box(w: 15mm, h: 5.5mm),
    [A, and Posts #D.missed.map(str).join(" and ") miss their first call], count-box(w: 15mm, h: 5.5mm), count-box(w: 15mm, h: 5.5mm),
    [B, and Posts #D.missed.map(str).join(" and ") miss the call], count-box(w: 15mm, h: 5.5mm), count-box(w: 15mm, h: 5.5mm))
  #near("b", m: 2)[Every five minutes, the tent says how many walkers are still out. Which rule fits this news, and which protocol works like it? #blank(w: 12mm) #blank(w: 18mm) Why? #dotted()]
  #near("c", m: 2)[A child in a red raincoat is missing, and all posts must know it fast. Write a rule that is quicker than A and more reliable than B. #dotted() #linebreak() #dotted() If every call is heard, it takes #blank(w: 14mm) seconds.]
]

#Q(3)[
  Each walker wears a tag. At every post, a reader notes the tag and the time, turns its lamp green, and sends the scan by SIM card to a data centre. A page there shows the families where each walker was last. Under the viaduct, the reader of Post #D.dead has no signal from #D.gap.at(0) to #D.gap.at(1) p.m.
  #near("a", m: 2)[Why does each of these happen?]
  #rows(columns: (19mm, 62mm, 1fr), rows: (10.2mm,) * 2,
    [#D.sights.at(0) p.m.], [The lamp of Post #D.dead still turns green for each tag.], [],
    [#D.sights.at(-1) p.m.], [The page showed your friend at Post #D.next. Now it says Post #D.dead again.], [])
  #near("b", m: 1)[What should the page compare, so that nobody walks backwards on it? #dotted()]
]
#page-end()

#Q(4)[
  The gecko falls asleep on the radio of Post #D.stuck, and the button stays down. For six minutes, all radios play two marshals who talk about supper. A plan for next year: each post has its own line to the tent, and somebody there passes each call on to one post only.
  #near("a", m: 1)[In a network, tonight’s channel is like a #blank(w: 23mm) and next year’s plan like a #blank(w: 18mm).]
  #near("b", m: 2)[By this plan, which calls does a gecko on the button of Post #D.stuck stop, and which not? #dotted() #linebreak() #dotted()]
]

#Q(5)[
  In the tent, one box joins a laptop and a printer by cable, and two tablets by Wi-Fi. It has a SIM card, too. The list of the walkers’ illnesses is on a server in the office in town.
  #near("a", m: 1)[*State* the kind of network in the tent #blank(w: 14mm) and that of the mobile provider #blank(w: 14mm)#h(1pt).]
  #near("b", m: 2)[*Identify* two network devices whose work this box does here. #blank(w: 25mm) #blank(w: 25mm)]
  #near("c", m: 2)[The laptop opens the list through a VPN. *Explain* how this protects the list on its way. #lines(2, gap: 6.4mm)]
  #near("d", m: 3)[Another plan: a chat app on the marshals’ own phones, and no radios. *Evaluate* this plan. #lines(3, gap: 6.4mm)]
]

#Q(6)[
  Each scan has #D.size bytes. On its way it gets a segment header of #D.headers.at(0) bytes and a packet header of #D.headers.at(1).
  #near("a", m: 1)[Tonight, each scan travels alone. The packets of Post #D.last have #num(D.bytes_one) bytes in all: #count-box(w: 13mm, h: 5.5mm) scans.]
  #near("b", m: 2)[Packed together, the same scans need only #num(D.bytes_many) bytes: #count-box(w: 12mm, h: 5.5mm) packets, #count-box(w: 12mm, h: 5.5mm) scans in each.]
  #near("c", m: 1)[What do the families lose when scans are packed together? #dotted()]
]

#Q(7)[
  Another night walk is 30 km long, and no radio reaches all its posts. Three rules are ready.
  #near("a", m: 1)[Name the layer that does this kind of work in a network.]
  #rows(columns: (1fr, 36mm), rows: (5.8mm,) * 3,
    [*P* #h(1mm) Press the button, wait for the beep, and then speak.], [],
    [*Q* #h(1mm) Say for which post the call is. If it is not for you, pass it on.], [],
    [*R* #h(1mm) For a missing child, say the age, the clothes and the last post.], [])
  #near("b", m: 2)[The #blank(w: 24mm) layer has no rule yet. A call has #in-words.at(D.longest) seconds at most, and a list of lost things needs #D.part. Write the missing rule. #dotted()]
  #near("c", m: 1)[Two radios are dead, and a runner carries each call between them on paper. Which rule must change? #blank(w: 10mm) Why do the others stay? #dotted()]
]

#sec([Double confirm], [check yourself])
#grid(columns: (1fr, auto, auto), column-gutter: (5mm, 5mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL: all #in-words.at(boxes("sl")) make *#P.box_totals.sl*. HL: all #in-words.at(boxes("sl") + boxes("hl")) make *#P.box_totals.all*.],
  windows(w: 13mm, h: 6.8mm, gap: 1.2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[There, it matters who is joined to whom.]
]

#let key = key(
  intro: [The mixed review of Level 1. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of Level 1, with its pages closed.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [five on a channel])[In Singapore, a firm that gets a frequency for its walkie-talkies pays for it every year, and at least five small sets have to share it. A maker of race clocks lets each reader keep its scans, and marks those that were sent late.],
    kp([New here], [Q2 and Q3])[On one channel, twelve posts cannot answer at once: a good rule says who speaks when. Twelve learners, back to back, can try it. And what arrives last is not always the newest: how does a chat sort the messages of last night?]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
