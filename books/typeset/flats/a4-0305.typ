// Blk 4 #03-05: Association rules. Its plan is blueprint/maps/a4-0305.json. The twelve nights, the two worked examples and the
// numbers of the other questions come from code/make_a4_0305_data.py, which reads the rows of Blk 4 (code/knocks.json).
// It is for HL only. The first two measures were counted in A3.4.3, and the lift is new here.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.5")
#let D = json("../gen/a4-0305.json")
#let c = F.colour

#let num(n) = { let s = str(n); if n >= 1000 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, baseline: 1.2mm, stroke: (bottom: 0.5pt + rule-grey), height: 4.4mm)
#let caption(body) = block(below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
// a rule, and a word and its blank that stay on one line
#let arrow(a, b) = text(weight: 600)[#a~#sym.arrow.r #b]
#let gap(word, w: 13mm) = box[#word #blank(w: w)]
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// a ruled table with a pale head; lefts names the columns that stand at the left
#let lanes(widths, ..rows, h: 5.8mm, head: 5.4mm, size: 9.3pt, lefts: (0,)) = { set text(size: size); set par(leading: 0.46em); table(columns: widths, align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 1.8pt), rows: (head,) + (h,) * (rows.pos().len() - 1),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }), fill: (x, y) => if y == 0 { pale }, ..rows.pos().flatten()) }
#let hd(body) = cond(body, weight: 700, size: 8pt)

// ---------- the twelve nights: a full dot where it happened ----------
#let full(r) = circle(radius: r * 1mm, fill: ink, stroke: none)
#let the-nights = lanes((8mm, 34mm) + (1fr,) * D.n + (16mm,), ([], [], ..range(1, D.n + 1).map(n => hd[#n]), hd[nights]),
  ..D.nights.map(((k, name, on)) => ([*#k*], table.cell(align: left + horizon)[#name], ..range(1, D.n + 1).map(n => if n in on { full(1.15) }), [#on.len()])), h: 4.9mm, head: 4.7mm, size: 9pt)
// the same once more, small: letters only
#let the-nights-small = lanes((5.4mm,) + (4.15mm,) * D.n, ([], ..range(1, D.n + 1).map(n => hd[#n])), ..D.nights.map(((k, _, on)) => ([*#k*], ..range(1, D.n + 1).map(n => if n in on { full(0.95) }))), h: 4.1mm, head: 4.1mm, size: 8.8pt)

// ---------- how often it knocks: one bar for any night, and one for each left side ----------
#let bars(rows, any, w: 16, name: 22.8) = {
  let h = 4.7
  box(width: (name + w + 11) * 1mm, height: rows.len() * h * 1mm + 4.4mm, {
    place(top + left, dx: name * 1mm, cond([how often it knocks], weight: 700, size: 7.6pt, fill: c.deep))
    for (i, (word, share, said)) in rows.enumerate() {
      let y = 4.4mm + i * h * 1mm
      place(top + left, dy: y, box(width: name * 1mm - 1.2mm, height: h * 1mm, align(right + horizon, text(size: 8.8pt, word))))
      place(top + left, dx: name * 1mm, dy: y + 0.7mm, rect(width: w * 1mm, height: (h - 1.4) * 1mm, stroke: 0.4pt + rule-grey, fill: white))
      place(top + left, dx: name * 1mm, dy: y + 0.7mm, rect(width: w * share * 1mm, height: (h - 1.4) * 1mm, stroke: none, fill: if i == 0 { ink } else { c.deep }))
      place(top + left, dx: (name + w) * 1mm + 1.2mm, dy: y, box(width: 10.8mm, height: h * 1mm, align(left + horizon, text(size: 8.8pt, said))))
    }
    place(top + left, dx: (name + w * any) * 1mm, dy: 4.4mm, line(angle: 90deg, length: rows.len() * h * 1mm, stroke: (paint: ink, thickness: 0.9pt, dash: "dotted")))
  })
}

#let pages = flat-pages[
#opener(
  before: (("A3.4.3", [ten albums, and two numbers for a rule]), ("B4.1.5", [what two sets share])),
  story: [Lesson A4.3.5 on the site lets you set the smallest number.],
  side: { v(3.5mm); cut-of((heard: (3, 4), suspects: ("pipe", "marble", "child", "pump", "washer", "lift", "chair", "mortar"))) },
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    For twelve nights the two of you write down what happens between twelve and one: knocks, a shower, the pump on the roof, a washing machine, rain. “It always knocks when it rains,” says the Auntie. Does the rain have anything to do with it?
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Look at the table below for half a minute.]
      v(-0.4mm)
      [On how many of the 8 rainy nights did it knock? #blank(w: 12mm) \ What tells you more about the knocks? \ #pick[a shower] \ #pick[rain] \ #pick[both the same]]
    })])
#the-nights
#v(-1.6mm)
#text(size: 7.6pt, fill: soft-ink)[A full dot: it happened between twelve and one. Made for this book, not measured.]

#sec([Like this], [two rules, three numbers])
#let (a, b) = D.example
#grid(columns: (1fr, 124mm), column-gutter: 4.4mm, align: (left + top, left + top),
  {
    set text(size: 9.2pt)
    set par(leading: 0.5em)
    [In an *association rule* you know what stands left of the arrow, and you want to know what stands right. In the ten albums of Blk 3 you counted the first two numbers. The *lift* is new.]
    v(1.6mm)
    bars((([on any night], D.any, [6 of 12]), ([with a shower], a.share, [4 of 5]), ([with rain], b.share, [4 of 8])), D.any)
  },
  {
    lanes((1fr, 30mm, 27mm), ([], [shower #sym.arrow.r knocks], [rain #sym.arrow.r knocks]), ([nights with both], [#a.both], [#b.both]), ([*support:* both ÷ all #D.n nights], [#a.support], [#b.support]), ([*confidence:* both ÷ nights with the left side], [#a.confidence], [#b.confidence]),
      ([knocks on any night], [#a.any], [#b.any]), ([*lift:* confidence ÷ knocks on any night], [#a.lift], [#b.lift]), h: 5.4mm, size: 9pt)
    set text(size: 9.4pt)
    [Both rules held on #a.both nights. With a shower it knocks 1.6 times as often as on any night. With rain it knocks exactly as often as on any night. Rain stands beside the knocks so often because it rains so often.]
  })
#tint-note([Your turn])[#arrow[pump][shower], rounded only at the end: #gap[support] #h(1mm) #gap[confidence] #h(1mm) #gap[lift]]

#page-end()

#sec([Die die must know], [three facts for the whole flat])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Support:], [out of all rows, how many hold everything in the rule. *Confidence:* out of the rows with the left side, how many hold the right side too.]),
    ([Lift], [is confidence ÷ how often the right side comes anyway. At 1 the left side tells you nothing. Above 1 the right side comes more often with it, below 1 less often.]),
    ([Each row,], [here a night, is a *transaction*. What can stand in it is an *item*, a group of items an *itemset*. No row has a label: this is unsupervised learning.]),
  ).map(((a, b)) => block(width: 100%, height: 22.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The pump on the roof ran on 5 nights, a washing machine on 6. One of them comes off the list today. Your guess first: #h(2mm) #pick[the pump] #h(3mm) #pick[the washing machine]. Then count.
  #table-part("a", m: 4, lanes((40mm, 1fr, 1fr), ([], [pump #sym.arrow.r knocks], [washing machine #sym.arrow.r knocks]), ([nights with both], [], []), ([support], [], []), ([confidence], [], []), ([lift], [], []), h: 7mm))
  #part("b", m: 1)[Which one comes off the list? Say its lift in a sentence. #ln(1)]
]
#Q(2, parts: true)[
  “#arrow[knocks][shower] is the same as #arrow[shower][knocks],” says the Auntie. “Both held on 4 nights.”
  #part("a", m: 2)[The numbers of #arrow[knocks][shower]: #gap[support] #h(1mm) #gap[confidence] #h(1mm) #gap[lift]]
  #part("b", m: 1)[Which of them differs from #arrow[shower][knocks], and why? #ln(1)]
  #part("c", m: 1)[It knocks, and you want to know if somebody is in the shower. Which of the two rules do you take? On how many of how many nights did it hold? #ln(1)]
]
#Q(3, parts: true)[
  A rule may have two things on its left: #arrow[shower and pump][knocks].
  #part("a", m: 1)[#gap([Its confidence:], w: 16mm) #h(6mm) #gap([Its lift:], w: 16mm)]
  #part("b", m: 1)[On which nights did only one of the two come, and did it knock then? #ln(1)]
  #part("c", m: 1)[“No shower and no pump, then no knocks,” says a neighbour. Which nights show that this is wrong? #blank(w: 24mm)]
  #part("d", m: 1)[So what does the confidence from (a) say, and what does it not say? #ln(1)]
]
#M("A3.4.3")[Of ten albums six have card 007, and four of these six have card 012 as well. Of all ten albums six have card 012. What is the lift of 007 #sym.arrow.r 012? #blank(w: 14mm)]

#page-end()
#land(2)
#sec([Like this, part two], [count less])
#let list(gs) = gs.map(((g, n)) => box[#g #n]).join([ · ])
#grid(columns: (1fr, 124mm), column-gutter: 5mm, align: (left + top, left + top),
  {
    set text(size: 9.2pt)
    set par(leading: 0.5em)
    [Five items make #D.every groups: 5 single ones, 10 pairs, 10 groups of three, 5 of four, and all five together. The two of you want only the *frequent* groups, here those that came on at least #D.least nights. Start small.]
  },
  { set text(size: 9pt); table(columns: (26mm, 14mm, 1fr, 1fr), align: (left + horizon, center + horizon, left + horizon, left + horizon), inset: (x: 3.4pt, y: 4.4pt), stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }), fill: (x, y) => if y == 0 { pale },
    [], hd[counted], hd[stay], hd[go],
    ..([single items], [pairs], [groups of three]).zip(D.levels).map(((name, l)) => (name, [#l.counted], list(l.stay), if l.go.len() == 0 [none] else { list(l.go) })).flatten()) })
#block(above: 0.5em, { set text(size: 9.4pt); [Why only one group of three? Take KPR. It holds PR, and PR came on 3 nights only. So KPR cannot have come on 4, and nobody has to count it. You have counted #D.levels.map(l => l.counted).sum() groups in place of #D.every. This way of counting is the *Apriori algorithm*.] })
#Q(4, parts: true)[
  #grid(columns: (1fr, 55.6mm), column-gutter: 5mm, align: (left + top, right + top),
    [
      Now three nights are enough: you want every group that came on at least 3 nights. The counts of the pairs stand above.
      #part("a")[#plan((t: "m", m: 1))Which pairs go? #blank(w: 34mm) #h(1fr) #marks(1)]
    ],
    the-nights-small)
  #part("b", m: 2)[Ring the groups of three that Apriori has to count: \ #h(1mm) #D.threes.map(g => [#g]).join(h(1fr))]
  #part("c", m: 2)[Count the ones that you ringed, in the table of the nights. Which of them stay? #ln(2)]
]
#Q(5, parts: true)[
  The Auntie now wants to write down #D.longer.things things a night.
  #part("a", m: 1)[Why does Apriori begin with the single items, and not with the largest group? #ln(1)]
  #part("b", m: 1)[How many pairs do #D.longer.things things make? #blank(w: 20mm)]
  #part("c", m: 1)[Only #D.longer.enough of the #D.longer.things come on enough nights. How many pairs does Apriori count? #blank(w: 20mm)]
  #part("d", m: 1)[In your own list of five, somebody asks for “at least 6 nights”. Which two items fall out at once, and which good rule falls with them? #ln(1)]
]
#Q(6, parts: true)[
  The gecko sets the smallest number to 1 night.
  #part("a", m: 1)[Look at night #D.gecko.night. How many of the #D.every groups stay now? #blank(w: 16mm)]
  #part("b", m: 2)[A new rule is #arrow[knocks, rain and washing machine][shower and pump]. Work out its numbers. \ #gap[confidence] #h(6mm) #gap[lift]]
  #part("c", m: 1)[“My new rule beats all of yours!” writes the gecko. You still trust #arrow[shower and pump][knocks] more. Why? #ln(1)]
]
#M("B2.4.1")[A list grows from 50 things to 100. How does the number of its pairs grow? \ #pick[it doubles] #h(4mm) #pick[it gets about four times as large] #h(4mm) #pick[it gets about 50 times as large]]

#page-end()
#land(3)
#Q(7, parts: true)[
  #let t = D.tales
  #grid(columns: (1fr, auto), column-gutter: 8mm, align: (left + top, right + top),
    [A program has read #t.n fairy tales and ticked who or what comes in them. May you say this about the #t.n tales? If not, say why.],
    { set text(size: 9pt); table(columns: (19mm, 11mm, 31mm, 11mm), rows: (4.6mm,) + (5mm,) * 4, align: (left + horizon, center + horizon, left + horizon, center + horizon), inset: (x: 3.4pt, y: 1.6pt), stroke: (x, y) => (bottom: 0.5pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x == 2 { 0.6pt + ink } else { none }), fill: (x, y) => if y == 0 { pale },
      hd[in the tale], hd[tales], hd[both in the tale], hd[tales],
      ..t.alone.pairs().zip(t.together).map((((a, n), (x, y, m))) => ([a #a], [#n], [#x and #y], [#m])).flatten()) })
  #for (l, s) in (("a", [“Where there is a wolf, there is a forest.”]), ("b", [“A king makes a forest more likely.”]), ("c", [“With a wolf, a king is less likely than usual.”]), ("d", [“Where there is a forest, there is a wolf.”]), ("e", [“A ring tells you more about a king than a forest does.”])) {
    table-part(l, m: 1, grid(columns: (77mm, 13mm, 18mm, 1fr), align: left + top, s, pick[can], pick[cannot:], rest))
  }
]
#Q(8, parts: true)[
  A runner keeps a diary of ten runs. ★ means: a blister on the foot.
  #lanes((18mm,) + (1fr,) * 10, (hd[km], ..D.runs.map(((km, _)) => [#km])), ([blister], ..D.runs.map(((_, b)) => if b == 1 [★])))
  An item is there or not there. So the kilometres have to turn into “long” or “not long”. The rule is #arrow[long][blister].
  #table-part("a", m: 3, lanes((26mm, 1fr, 1.5fr, 1fr, 1fr, 1fr), (hd[long means], hd[long runs], hd[of these with a blister], hd[support], hd[confidence], hd[lift]), ..D.limits.map(x => ([over #x km], [], [], [], [], [])), h: 6.2mm))
  #part("b", m: 1)[The limit goes up. What happens to the support, and why? #ln(1)]
  #part("c", m: 1)[Who decides where “long” begins? Choose one of the three limits for this runner, and give a reason from the table. #ln(1)]
]
#Q(9, parts: true)[
  #let s = D.shop
  A music shop has looked at #s.receipts receipts. (A plectrum is the small piece of plastic that plucks the strings of a guitar.) The rule is #arrow[strings][plectrum], with support #s.support, confidence #s.confidence and lift #s.lift. How many receipts have
  #grid(columns: (1fr, 1fr, 1fr), column-gutter: 14mm, part("a", m: 1)[both? #blank(w: 14mm)], part("b", m: 1)[strings? #blank(w: 14mm)], part("c", m: 1)[a plectrum? #blank(w: 14mm)])
  #part("d", m: 1)[What is the confidence of #arrow[plectrum][strings]? #blank(w: 16mm)]
]

#sec([Jio a friend], [ten classmates, five questions])
Ask ten classmates five questions with yes or no, such as “Do you like rain?” Ask only what nobody minds telling, and write no names. Who finds the rule with the highest lift? On how many people does it rest?
#notice([Relak one corner], turn: -0.8deg, fill: c.tint)[#arrow[Knocks][the Auntie is awake]: six nights of six, confidence 1. “So it is me after all,” she says. You work out the lift. It is 1: she is awake every night.]

#page-end()
#Q(10, parts: true)[
  A shop beside a hospital sells walking sticks and reading glasses. Its last #D.ages.all.at(1) customers:
  #lanes((30mm, 1fr, 1.2fr, 1.2fr, 1fr), ([], hd[customers], hd[bought a walking stick], hd[bought reading glasses], hd[bought both]), ..(..D.ages.rows, D.ages.all).map(r => r.map(x => [#x])), h: 5.6mm)
  #part("a", m: 2)[#arrow[walking stick][reading glasses], for all customers: #gap([confidence], w: 14mm) #h(1mm) #gap([lift], w: 14mm)]
  #part("b", m: 2)[The lift once more, for those of 60 or older: #blank(w: 14mm) and for those under 60: #blank(w: 14mm)]
  #part("c", m: 1)[“A walking stick is bad for the eyes,” somebody says. What do your numbers say to that? #ln(1)]
]
#sec([Knock next door], [other points of view], note: [Knock on at least two doors.])
#K(5)[“#arrow[shower and pump][knocks], your best rule,” reads the boss of the town council. “So the pump is broken. A new one costs 9,000 dollars.” \ On how many of the 6 nights with knocks did the pump run? #blank(w: 10mm) What can a new pump not change, even if the boss is right? #ln(1) #v(1mm) Is there a cheap way to find out whether the pump matters? Suggest one. #ln(1)][Which result would be a reason to buy a new pump? #ln(1)]
#K(6)[At the lift hangs a notice: “IT KNOCKS BECAUSE YOU SHOWER! No showers after midnight.” A nurse on the seventh floor comes home from work at one. Name two other jobs that end that late. #ln(1) #v(1mm) Your list has 5 nights with a shower. What does it not say about the nurse? #ln(1)][Zhng it: write a notice that is fair and still helps. #ln(1)]
#K(9)[“Whenever somebody showers, the pump starts.” Which night proves this wrong? #blank(w: 12mm) #v(1mm) Shower, pump and knocks came together on 4 nights. Think of one thing that could bring all three. #ln(1)][Plan a test for one afternoon: is it the shower, the pump, or only both together? #ln(2)]

#M("B4.1.5")[In Python, #box[`k = {4, 5, 6, 8, 10, 12}`] are the nights with knocks, and #box[`s = {4, 6, 7, 8, 10}`] those with a shower. What is #box[`s - k`]? #blank(w: 14mm)]

#page-end()
#land(4)
#Q(11, parts: true)[
  #let r = D.reports
  The police in a city collect reports of scam messages. For each report an officer ticks the signs that the message showed. There are #num(r.n) reports.
  #{ set text(size: 9.2pt); table(columns: (1fr, 18mm, 1fr, 18mm), rows: (4.8mm,) + (5.2mm,) * 3, align: (left + horizon, center + horizon, left + horizon, center + horizon), inset: (x: 3.4pt, y: 1.6pt), stroke: (x, y) => (bottom: 0.5pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x == 2 { 0.6pt + ink } else { none }), fill: (x, y) => if y == 0 { pale },
    hd[sign], hd[reports], hd[two signs in one report], hd[reports],
    ..range(3).map(i => (..r.alone.at(i), ..r.together.at(i, default: ([], []))).map(x => [#x])).flatten()) }
  #part("a", m: 2)[State what a transaction is in this list, and what an item is. #lines(2, gap: 6.4mm)]
  #part("b", m: 3)[Calculate the support, the confidence and the lift of the rule #arrow[parcel][fee]. #lines(3, gap: 6.4mm)]
  #part("c", m: 2)[An officer writes on a poster: “Eighty of a hundred parcel messages have a link.” With the help of the lift, explain why this is no special sign of parcel messages. #lines(2, gap: 6.4mm)]
  #part("d", m: 2)[The officers tick 30 signs. They look for every group of signs that stands in at least 100 reports. Describe how the Apriori algorithm finds these groups without counting all of them. #lines(2, gap: 6.4mm)]
  #part("e", m: 3)[A phone company wants to block every message that speaks of a parcel and a fee. Evaluate this plan. Think of where the list comes from. #lines(4, gap: 6.4mm)]
  #text(size: 8.6pt, fill: soft-ink)[Does a message ask *you* for a fee? Open the page of the firm yourself, and not the link.]
]
#grid(columns: (1fr, 93mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    chute(gap: 0.9em, line-gap: 7.6mm, [A confidence of 1 makes a good rule.], [If A #sym.arrow.r B holds, then B #sym.arrow.r A holds too.], [They always come together, so one brings the other.])
  },
  {
    sec([Lobang], [exam tips])
    { set text(size: 9.4pt); [Three numbers, three sentences: out of all rows, out of the rows with the left side, compared with any row. \ “Interpret the lift” wants a comparison: more often, less often, or as often as in all rows.] }
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10mm, 17mm))
  })
#v(1fr)
#next-door-line[Something here practises at night, and gets points for it.]
]
#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the guess, the worked example, Landing 1.
      + Lesson 2: part two, Landing 2 and question 7.
      + Homework: questions 8 to 10, and two doors.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [ten classmates, five questions])[On the board: one row for each person, without a name, and one column for each question. Every pair looks for the rule with the highest lift, and then counts the people behind it.]
    kp([Also can], [more than one right answer])[3(d): “it does not say what the next night brings” is right too. 5(d): any good rule that needs the shower or the pump. 8(c): any of the three limits, with a reason from the table. At the doors, the marks are for the reason.]
    kp([Two speeds], [same flat])[*More time:* write each night on a slip, with its letters. Lay out the slips with S, and count the K among them. \ *Flying:* twelve nights are thin evidence, for the washing machine and for the rain. Take only the six nights without shower and pump. Does the rain tell you something now?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
