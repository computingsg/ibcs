// Blk 4 #03-02: Classification, k-NN and decision trees. Its plan is blueprint/maps/a4-0302.json. The sounds, their sums, the
// tree, the tables and the listings come from code/make_a4_0302_data.py, which reads the rows of Blk 4 (code/knocks.json).
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.2", compact: true)
#let D = json("../gen/a4-0302.json")
#let c = F.colour

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the letter or the number of a case
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(l))))
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// small print beside a drawing or a table
#let aside(body) = { set text(size: 8.6pt, fill: soft-ink); set par(leading: 0.5em, spacing: 0.7em); body }
#let code(s) = raw(s, lang: "python")
// "k = 3 ____"
#let for-k(k, w: 17mm) = box[k = #k #h(0.6mm) #blank(w: w)]

// the cut through Blk 31: who is still on the list
#let on-the-list = (heard: (3, 4), suspects: ("pipe", "child", "pump", "washer", "lift", "chair", "mortar"))
// a tree in which every yes ends at once, drawn from left to right: a question, no goes on, yes goes down to an end
#let chain(tree, w: 160.2mm, bw: 27.4mm) = {
  let node(body, leaf: false) = box(width: bw, height: 6.2mm, radius: if leaf { 1.2mm } else { 3.1mm }, fill: if leaf { c.tint } else { white }, stroke: 0.9pt + ink, align(center + horizon, cond(body, weight: 700, size: 8.6pt, track: 0em)))
  let word(body) = cond(body, weight: 600, size: 7.6pt, track: 0em)
  let arrow(a, b) = { line(start: a, end: b, stroke: 0.8pt + ink) }
  let steps = ()
  let t = tree
  while "ask" in t { steps.push((t.ask, t.yes.leaf)); t = t.no }
  let n = steps.len()
  let gap = (w - bw * (n + 1)) / n
  box(width: w, height: 18.6mm, {
    for (i, (q, end)) in steps.enumerate() {
      let x = i * (bw + gap)
      place(top + left, dx: x, node(q))
      place(top + left, arrow((x + bw, 3.1mm), (x + bw + gap, 3.1mm)))
      place(top + left, polygon(fill: ink, (x + bw + gap - 1.5mm, 2.3mm), (x + bw + gap, 3.1mm), (x + bw + gap - 1.5mm, 3.9mm)))
      place(top + left, dx: x + bw, dy: -0.3mm, box(width: gap - 1mm, align(center, word[no])))
      place(top + left, arrow((x + bw / 2, 6.2mm), (x + bw / 2, 12.4mm)))
      place(top + left, polygon(fill: ink, (x + bw / 2 - 0.8mm, 10.9mm), (x + bw / 2, 12.4mm), (x + bw / 2 + 0.8mm, 10.9mm)))
      place(top + left, dx: x + bw / 2 + 1.2mm, dy: 7.6mm, word[yes])
      place(top + left, dx: x, dy: 12.4mm, node(end, leaf: true))
    }
    place(top + left, dx: n * (bw + gap), node(t.leaf, leaf: true))
  })
}
// a sentence to throw away, with two short lines for a true one
#let drop(s) = grid(columns: (8mm, 1fr), align: (left + top, left + top),
  box(width: 5.2mm, height: 5.2mm, stroke: 0.8pt + ink, radius: 1pt, align(center + horizon, polygon(fill: ink, (0mm, 0mm), (3mm, 0mm), (2.2mm, 2.6mm), (0.8mm, 2.6mm)))),
  [#v(0.6mm)#text(weight: 500, s) #lines(2, gap: 6.4mm)])
#let ruby-head(body) = table.cell(fill: pale, align: left + horizon, cond(body, weight: 700, size: 7.8pt, track: 0.03em))

#let pages = flat-pages[
#opener(
  before: (("A4.1.1", [learning with labels]),),
  story: [Lesson A4.3.2 on the site sorts songs.],
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    The two of you have made twelve visits, so twelve sounds have a *maker*: pipe or person. Tonight a new one comes in: #D.tonight.at(0) knocks, and half a second between the first two. Nobody has gone to ask yet.
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) What should Kaypoh say about tonight’s sound? \ #pick[pipe] #h(5mm) #pick[person] \ It can only go by the twelve sounds that it knows. How many of the most similar ones should it ask? \ #pick[one] #h(5mm) #pick[three] #h(5mm) #pick[five]]
    })],
  side: {
    v(1.5mm)
    cut-of((..on-the-list, h: 42))
  })
#sec([Like this], [one sound, two ways to a label], note: [Gap: tenths of a second between the first two knocks.])
#grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  dots-of(D.field),
  {
    set text(size: 9.6pt)
    set par(leading: 0.56em)
    [*Ask the nearest.* Which learned sounds are most like tonight’s? For each one take the difference in knocks and the difference in gap. Multiply each by itself and add the two. The smallest sum is the nearest.]
    v(-0.6mm)
    ruled((13mm, 13mm, 10mm, 20mm, 1fr, 15mm), ([sound], [knocks], [gap], [differences], [the sum], [maker]),
      D.five.map(((no, a, b, p, q, s, m)) => (strong(str(no)), [#a], [#b], [#p and #q], [#(p * p) + #(q * q) = #s], m)).flatten(), row-h: 4.5mm, lefts: (), size: 9.1pt)
    v(-0.4mm)
    [*k* is how many of them vote. With k = 1 only number #D.five.at(0).at(0) speaks: Kaypoh says *#D.votes.at("1").at(0)*. With k = 3 numbers #D.five.at(0).at(0), #D.five.at(1).at(0) and #D.five.at(2).at(0) vote. Two of them were persons: Kaypoh says *#D.votes.at("3").at(0)*.]
    aside[A neighbour here is a sound that is like the new one, and not somebody next door. The sum is the distance multiplied by itself. Its root would leave the order as it is, so we do without.]
  })
#v(0.6mm)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  questions-of(D.tree),
  {
    set text(size: 9.6pt)
    set par(leading: 0.56em)
    [*Ask questions.* Begin at the top. Tonight’s sound has #D.tonight.at(0) knocks, so the answer is no. Its gap is #D.tonight.at(1), so it is no again. This way ends at *pipe*.

    The numbers at each end say which learned sounds came down there. The end says what most of them were.]
  })
#tint-note([Your turn])[Let the five nearest vote on tonight’s sound. What does Kaypoh say with k = 5? #blank(w: 30mm)]

#page-end()
#sec([Die die must know], [two ways to a label])
#list(spacing: 0.6em,
  [*Classification* gives a new thing a label from a fixed list. The model learns from examples that have their label already.],
  [*k-nearest neighbours* (k-NN) keeps all its examples. It finds the k of them that are nearest to the new thing and lets them vote.],
  [A *decision tree* is made of questions. The first one stands at the *root*. You follow the answers until you reach a *leaf*, and the leaf holds the label. A tree grows from the examples: the program looks for the question that leaves its two sides as little mixed as possible, and then does the same again on each side.])

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  A new sound has #D.q1.new.at(0) knocks and a gap of #D.q1.new.at(1). These six learned sounds are its nearest, in the order of their numbers.
  #grid(columns: (106mm, 1fr), column-gutter: 8mm, align: (left + top, left + top),
    {
      part("a", [Work out the five sums that are missing. #h(1fr) #plan((t: "m", m: 2))#marks(2)])
      v(-0.6mm)
      pad(left: 6mm, ruled((13mm, 13mm, 10mm, 1fr, 16mm), ([sound], [knocks], [gap], [the sum], [maker]),
        D.q1.rows.enumerate().map(((i, (no, a, b, m))) => (strong(str(no)), [#a], [#b], if i == 0 { let (p, q, s) = D.q1.given; [#(p * p) + #(q * q) = #s] } else { [] }, m)).flatten(), row-h: (5mm,) + (6.2mm,) * 5, lefts: (), size: 9.2pt))
    },
    part("b", m: 3)[What does Kaypoh say? \ #for-k(1, w: 22mm) \ #for-k(3, w: 22mm) \ #for-k(5, w: 22mm)])
]
#Q(2, parts: true)[
  For three more sounds the three nearest have been found already. The tree is the one of the worked example.
  #table-part("a", m: 3, ruled((40mm, 1fr, 27mm, 27mm), ([a new sound], [makers of its three nearest], [k = 3 says], [the tree says]),
    D.q2.map(((a, b, near)) => ([#a knocks, gap #b], near.join(", "), [], [])).flatten(), lefts: (0, 1), row-h: 6.8mm))
  #part("b", m: 1)[In one row the two ways do not agree. Which of the two numbers did the tree never look at, and why? #ln(1)]
]
#land(2)
#Q(3, parts: true)[
  “One neighbour can be wrong,” says the Auntie. “So ask more of them.” Take tonight’s sound again: #D.tonight.at(0) knocks, gap #D.tonight.at(1). Its five nearest stand in the worked example.
  #part("a", m: 1)[What happens with k = 2, and what with k = 4? #rest]
  #part("b", m: 1)[With which k can this never happen, as long as there are only two labels? #rest]
  #part("c", m: 1)[With k = 12, what does Kaypoh say tonight? #blank(w: 22mm) And about any other sound? #rest]
  #part("d", m: 1)[What do you tell the Auntie about “ask more of them”? #ln(1)]
]

#page-end()
#Q(4, parts: true)[
  Why does the tree begin with the knocks? Here are two first questions, tried on all twelve sounds. Each side gets the label of most of its sounds.
  #block(above: 0.6em, below: 0.5em, ruled((34mm, 1fr, 1fr, 18mm, 18mm, 15mm), ([the first question], [yes], [no], [impurity, yes], [impurity, no], [together]),
    (([#D.tree.ask],) + D.q4.at(0).enumerate().map(((i, x)) => if i < 2 { [#x.at(0) pipes, #x.at(1) persons] } else { [#x] }),
     ([#D.tree.no.ask],) + D.q4.at(1).enumerate().map(((i, x)) => if i < 2 { [#x.at(0) #(if x.at(0) == 1 { "pipe" } else { "pipes" }), #x.at(1) #(if x.at(1) == 1 { "person" } else { "persons" })] } else { [#x] })).flatten(), lefts: (0,), row-h: 5.6mm, size: 9.2pt))
  #aside[*Gini impurity* says how mixed a side is: 0 when all its sounds had the same maker, 0.5 when it is half and half. For #D.mixed_side.at(0)~pipes and #D.mixed_side.at(1)~persons it is 1 − (2/7)² − (5/7)² = #D.q4.at(0).at(3). “Together” weighs each side by its size.]
  #part("a", m: 2)[How many of the twelve get a wrong label? knocks first: #blank(w: 14mm) #h(2mm) gap first: #blank(w: 14mm)]
  #part("b", m: 1)[*Pure* means that all sounds of a side had the same maker. Which side is pure? #rest]
  #part("c", m: 2)[The tree goes by the impurity and not by the number of wrong labels, so it begins with the knocks. Why is that a good start? #ln(2)]
]
#Q(5, parts: true)[
  The gecko walks over the list. Now sound #D.q5.no (#D.q5.at.at(0) knocks, gap #D.q5.at.at(1)) is down as a person. It was a tap. Tonight’s sound and the two questions of the tree are as before.
  #part("a", m: 2)[What does Kaypoh say about tonight’s sound now? \ #for-k(1, w: 20mm) #h(3mm) #for-k(3, w: 20mm) #h(3mm) #for-k(5, w: 20mm) #h(3mm) Which are new? #rest]
  #part("b", m: 1)[Sounds #D.q5.leaf.map(str).join(", ", last: " and ") end in the last leaf of the tree. What does this leaf say now? #rest]
  #part("c", m: 1)[The list is right again, and k is 3. Name a sound whose maker the gecko could turn round, so that tonight’s answer changes. #blank(w: 14mm)]
]
#Q(6, parts: true)[
  The tree of the worked example becomes a program. Three places are empty.
  #part("a", m: 2)[Fill them in, in one of the two languages.
    #block(above: 0.6em, below: 0pt, grid(columns: (1fr, 1fr), column-gutter: 4mm, listing(D.program.py, lang: "python", title: "Python", size: 7.8pt), listing(D.program.jv, lang: "java", title: "Java", size: 7.8pt)))]
  #part("b", m: 1)[Now one sentence for the Auntie. Kaypoh says pipe if #rest]
]
#sec([Letterbox], [mail from other flats])
#M("B2.3.2")[With 9 knocks and a gap of 8 both conditions above are true. How many of the branches run? #blank(w: 16mm)]
#M("B2.4.3")[You want the three smallest of twelve sums. How many rounds of selection sort are enough? #blank(w: 16mm)]
#M("B4.1.4")[In a binary search tree the root holds a key. And in a decision tree? #rest]
#v(1mm)
#notice([Relak one corner], turn: -0.4deg, fill: c.tint)[Ask one neighbour and you get an answer. Ask three and you get a vote. Ask five and you get a meeting, with biscuits.]

#page-end()
#land(3)
#Q(7, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top),
    [Dinosaurs walked through mud, and the mud became stone. Each of these eight prints has three toes. Four were left by hunters, four by plant eaters. The numbers are made for this page: length and width in centimetres.
      #block(above: 0.6em, below: 0.4em, { set text(size: 9.1pt); table(columns: (auto, 1fr, 1fr, 1fr, 1fr), inset: (x: 3pt, y: 2.6pt), align: (left + horizon,) + (center + horizon,) * 4, stroke: (x, y) => (bottom: 0.6pt + rule-grey, top: 0.6pt + rule-grey),
        ..([hunters], ..D.q7.hunters.map(((a, b)) => [#a, #b])), ..([plant eaters], ..D.q7.eaters.map(((a, b)) => [#a, #b]))) })
      #part("a", m: 1)[A tree may only ask “Is the length … or more?” or “Is the width … or more?”. Try one such question on the eight prints. \ My question: #rest \ How many prints get the wrong label? #blank(w: 12mm)]],
    move(dx: 9mm, dots-of(D.q7.field)))
  #part("b", m: 2)[Add a third column, worked out from the other two, with which one question is enough. \ The column: #blank(w: 54mm) #h(2mm) The question: #rest]
  #part("c", m: 1)[Why did the tree not find this question without you? #ln(1)]
]
#Q(8, parts: true)[
  An app for people who oversleep collects marks for alarms, from 1 “slept on” to 5 “out of bed at once”. You have not tried the siren yet. The app wants to guess your mark.
  #block(above: 0.6em, below: 0.5em, ruled((16mm, 1fr, 1fr, 1fr, 1fr, 1fr, 34mm), ([], ..D.q8.alarms.map(x => [#x]), [the sum]),
    (D.q8.marks.pairs().map(((who, r)) => (strong(who), ..r.map(x => [#x]), if who in D.q8.given { [#D.q8.given.at(who)] } else { [] })).flatten() + (strong[you], ..D.q8.you.map(x => if x == none { strong[?] } else { [#x] }), [])), lefts: (), row-h: 6mm, size: 9.2pt))
  #part("a", m: 2)[How far are A and C from you, over the four alarms that you have tried? Write the two sums into the table.]
  #part("b", m: 2)[The app takes the two people who are nearest to you, and the mean of their marks for the siren. \ Who are they? #blank(w: 22mm) #h(3mm) What does it guess? #blank(w: 22mm)]
  #part("c", m: 1)[Somebody opens the app for the first time. Why can it guess nothing for them? #ln(1)]
  #aside[Shops and film services guess in the same way what a customer may like. This is *collaborative filtering*.]
]
#sec([Knock next door], [other points of view], note: [One here, two on the next page. Knock on at least two doors.])
#K(4)[“Why me?” asks a neighbour at the door. Last night Kaypoh said “person”. It can print two reasons. \ *1* #h(1mm) Two of the three most similar sounds were persons. #h(5mm) *2* #h(1mm) Only a few knocks, and a long gap. \ Which one comes from a tree? #blank(w: 11mm) #h(2mm) Which one can the neighbour check without the list? #rest \ Write one sentence for the door with which nobody feels accused. #rest \ #rest]

#page-end()
#Q(9, parts: true)[
  After a heart attack doctors open the blocked vessel. How great is the danger then? From 5,385 of these treatments in New York State, with 21 facts about each, a program grew this tree. It needs three of the facts. Water in the lungs is a sign that the heart is too weak.
  #block(above: 0.7em, below: 0.6em, chain(D.q9))
  #table-part("a", m: 4, ruled((72mm, 10mm, 13mm, 1fr), ([can this tree do it?], [can], [cannot], [because]),
    ([Name the risk of a patient in shock whose age nobody knows.], [Name the risk of a patient of 70, not in shock, whose lungs nobody has looked at yet.], [Help a nurse whose computer is down.], [Take the place of the doctors in this ward.]).map(x => (x, tick-box, tick-box, [])).flatten(), lefts: (0,), row-h: (8.4mm, 8.4mm, 6.8mm, 6.8mm), size: 9.2pt))
  #part("b", m: 1)[A patient of 58 is not in shock, and the lungs are clear. Tell the family in one sentence what the tree says, and why. #rest \ #rest]
]
#Q(10, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top),
    [In a small harbour one person looks at the boat and the wind, and says “go” or “stay”. Somebody wrote twelve mornings down: the length of the boat in metres, and the wind from 0 to 12.
      #part("a", m: 3)[Go back from the answers to the questions. Write a tree with three questions that gives all twelve answers. Draw its lines in the field. #v(27mm)]],
    move(dx: 9mm, dots-of(D.q10)))
  #part("b", m: 1)[The wind is 6. What does your tree say for a boat of 10 metres? #blank(w: 17mm) Of 6 metres? #rest]
  #part("c", m: 1)[“And never in fog.” Why can no tree learn this from the field? #rest]
]
#K(2)[Your program goes through the twelve sounds once. #code("best") is the nearest so far, and #code("smallest") is its sum. For sound #code("i") it has just worked out the sum #code("d"). \ When does sound #code("i") become the new #code("best")? Write the condition. #rest \ Two sounds are equally near. Which of them does your program keep? #rest \ How often does the loop run for 12 sounds? #blank(w: 16mm) For 12,000? #rest]
#K(8)[“k is 3, so the model sorts the sounds into three kinds.” \ What does k count? #rest \ Where does the number of kinds come from? #rest \ Take k = 5. How many different answers can Kaypoh give? #rest]

#page-end()
#land(4)
#Q(11, parts: true)[
  Rubies from different mines often hold different small amounts of other metals. A laboratory has nine rubies whose mine is certain. The numbers are made for this page, in a unit of the laboratory.
  #block(above: 0.6em, below: 0.5em, { set text(size: 9.2pt); table(columns: (22mm,) + (1fr,) * 9, inset: (x: 3pt, y: 2.6pt), align: center + horizon, stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ruby-head[ruby], ..range(1, 10).map(i => table.cell(fill: pale, strong(str(i)))), ruby-head[iron], ..D.q11.iron.map(x => [#x]), ruby-head[vanadium], ..D.q11.vanadium.map(x => [#x]), ruby-head[mine], ..D.q11.mine.map(x => strong(x))) })
  A ruby without papers comes in: iron #D.q11.new.at(0), vanadium #D.q11.new.at(1).
  #part("a", m: 2)[State, with a reason, whether finding its mine is classification or regression. #lines(2, gap: 6.2mm)]
  #part("b", m: 3)[Rubies #D.q11.near.map(str).join(", ", last: " and ") are its three nearest. Calculate the square of each distance, and state the mine that k-nearest neighbours gives with k = 3. #lines(2, gap: 6.2mm)]
  #part("c", m: 3)[Construct a decision tree with two questions that gives each of the nine rubies its mine. #v(27mm)]
  #part("d", m: 2)[Another laboratory draws a tree that is right about all nine rubies too, and it gives the new one another mine than your tree does. Explain how this can be. #lines(2, gap: 6.2mm)]
  #part("e", m: 2)[The laboratory collects 20,000 more rubies. Explain what this does to the work for one answer, for k-nearest neighbours and for a decision tree. #lines(2, gap: 6.2mm)]
]
#sec([Down the chute], [ideas to throw away], note: [Write a true one under each.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 5mm, ..([The nearest is always right.], [More neighbours are better.], [A tree looks at every column.]).map(drop))
#grid(columns: (1fr, 93mm), column-gutter: 6mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Show each square before you name the neighbours. The squares earn marks of their own.],
      [In a tree, write a question into each node, yes and no beside the branches, and a label into each leaf.],
      [If the question gives you the formula with the root, use the root.])
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#v(1fr)
#next-door-line[How good is Kaypoh?]
]

#let key = keyplan(
  doors-note: [The others open along this level.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the coins (below), the guess, the worked example, Landing 1 and question 3.
      + Lesson 2: questions 4 to 6, then question 7.
      + Homework: questions 8 to 10, and one door.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [a field of coins])[Put ten coins on a table: heads at one end, tails at the other, and a few of them on the wrong side. Your friend points at a free spot. Say heads or tails with k = 1, and then with k = 3. Find a spot where the two differ.]
    kp([Also can], [more than one right answer])[Questions 7, 10(a) and 11(c): test the learner’s own tree on every case of the table. Any tree that gets all of them right earns the marks, whichever question stands first. In question 7(a) the count must fit the question.]
    kp([Two speeds], [same flat])[*More time:* draw a circle around tonight’s sound with a pair of compasses, and widen it until three sounds are inside. \ *Flying:* in the field of question 7, draw the line that your new column makes. Could a tree make it out of its own questions?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
