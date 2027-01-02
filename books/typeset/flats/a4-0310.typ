// Blk 4 #03-10: Choosing and comparing models. Its plan is blueprint/maps/a4-0310.json. The sounds, the scores, the far sound
// and the tables come from code/make_a4_0310_data.py, which reads the rows of Blk 4 (code/knocks.json) and the three models
// (code/three_boxes.py). It is the last flat of Level 3: three models are right equally often, and the box has room for one.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.10", compact: true)
#let D = json("../gen/a4-0310.json")
#let c = F.colour
#let E = D.example

#let num(n) = { let s = str(calc.abs(n)); (if n < 0 { "−" } else { "" }) + if calc.abs(n) >= 1000 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
// a number with its decimals, as a table of measurements prints it
#let dec(x, d) = { let s = str(calc.round(x * 1.0, digits: d)); if not s.contains(".") { s += "." }; while s.len() - s.position(".") - 1 < d { s += "0" }; s }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the last line of a door, of its own, with room for the marks beside it
#let door-line = box(width: 148mm, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// the cut through Blk 31: who is still on the list before the last flat of the level
#let on-the-list = (heard: (3, 4), suspects: ("pipe", "pump", "child", "lift", "chair", "mortar"))

// the three models side by side, and one sound that all three get wrong
#let three = {
  set text(size: 9.2pt)
  set par(leading: 0.5em)
  let side(x) = text(weight: 600, x)
  let head(x) = table.cell(fill: ink, text(fill: white, weight: 700, size: 9.6pt, x))
  table(columns: (28mm, 50mm, 1fr, 45mm), inset: (x: 2.6mm, y: 1.5mm), align: left + horizon,
    stroke: (x, y) => (bottom: 0.6pt + if y == 6 { ink } else { rule-grey }, left: if x > 1 { 0.6pt + rule-grey } else { none }), fill: (x, y) => if x == 0 { c.tint } else { white },
    head([]), head([the five nearest]), head([two questions]), head([one neuron]),
    side([how it answers]), [The five learned sounds that are most like the new one vote.], [7 knocks or more? Pipe. \ If not, a gap of 6 or more? Person. \ If not, pipe.], [knocks − gap + 2 \ More than 0? Pipe. \ If not, person.],
    side([sound #E.miss: \ #E.at.at(0) knocks, gap #E.at.at(1)]), [#E.votes of the 5 say person], [person], [#E.at.at(0) − #E.at.at(1) + 2 = #num(E.sum): person],
    side([later sounds]), ..range(3).map(i => [*#E.right of #E.later*, wrong about #E.miss]),
    side([what it keeps]), [twelve sounds with makers], [two questions and their answers], [three numbers: 1, −1 and 2],
    side([after a new visit]), [The sound goes on the list.], [The questions are made again, from all the sounds.], [If it was wrong, its three numbers move a little.])
}

// ---------- the poster of the gecko: a score in big letters, and in small print how it was tested ----------
#let poster = rotate(-0.5deg, box(width: 100%, stroke: 1pt + ink, radius: 2pt, fill: white, inset: (x: 3mm, top: 2.2mm, bottom: 2.2mm), {
  let col(name, score, small) = align(center, { text(size: 9.6pt, weight: 600, name); linebreak(); text(size: 17pt, weight: 800, fill: c.deep)[#score.at(0) of #score.at(1)!]; v(-1.2mm); text(size: 7.6pt, fill: soft-ink, small) })
  set par(leading: 0.5em)
  grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
    col([the nearest one alone], D.poster.alone, [tested with the twelve sounds \ that it has learned]),
    col([the neuron], D.poster.neuron, [tested with \ the eight later sounds]),
    col([the two questions], D.poster.questions, [tested with four of the later sounds, \ all of them from a #D.poster.all_from]))
}))

#let pages = flat-pages[
#opener(
  before: (("A4.3.2", [nearest, and a tree]), ("A4.3.3", [a fair test])),
  story: [Lesson A4.3.10 on the site has three teams and one judge.],
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    Now three models are ready on your laptop. Each one says “pipe” or “person”. One asks the five nearest sounds, one asks two questions, and one is a single neuron. All three have learned from the same twelve sounds. The box has room for one of them.
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) You test all three with the same eight later sounds. Which one is right most often? \ #pick[the five nearest] #h(4mm) #pick[the two questions] #h(4mm) #pick[the neuron] #h(4mm) #pick[no difference]]
    })],
  side: {
    v(3.5mm)
    cut-of(on-the-list)
  })
#sec([Like this], [three models, one test], note: [Knocks in one burst. Gap between the first two, in tenths of a second.])
#three
#sec([Like this], [the score cannot choose, so you do])
What else counts for this box? The Auntie says: “I want to check every answer myself.” So you write:
#block(width: 100%, above: 0.7em, below: 0.7em, stroke: (left: 2pt + c.deep), inset: (left: 4mm, y: 0.6mm))[We take the *two questions*, because everybody can count the knocks and follow the answer. \ *The price:* after every new visit the questions have to be made again.]
A model whose reasons people can follow is *interpretable*. Comparing and choosing is *model selection*.
#tint-note([Your turn])[Write the same two sentences for the neuron. \ We take the neuron, because #rest \ The price: #rest]

#page-end()
#sec([Die die must know], [three rules for a choice])
#block(width: 100%, { set text(size: 9.6pt); set par(leading: 0.52em)
  table(columns: (38mm, 1fr), inset: (x: 3mm, y: 1.7mm), align: left + horizon, stroke: (x, y) => (bottom: 0.6pt + rule-grey, top: if y == 0 { 0.9pt + ink } else { none }), fill: (x, y) => if x == 0 { c.tint } else { white },
    [*1* #h(1mm) *The same test*], [All models get the same new examples, and no model has learned from any of them.],
    [*2* #h(1mm) *Many headings*], [How often a model is right is one. Others are memory, the work for one answer, learning again, and reasons that people can follow.],
    [*3* #h(1mm) *A reason, a price*], [The best model for one task may be wrong for the next. Say why yours fits, and what you give up for it.]) })

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top),
    [A new sound has #D.one.at.at(0) knocks and a gap of #D.one.at.at(1). Mark it in the field. The cuts are the two questions, the slanted line is the neuron.
      #part("a", m: 1)[What do the two questions say, and after how many? \ #blank(w: 30mm) after #blank(w: 12mm)]
      #part("b", m: 2)[What is the sum of the neuron, and what does it say? \ #blank(w: 22mm) so #blank(w: 30mm)]
      #part("c", m: 1)[The five nearest are numbers #D.one.five.slice(0, 4).map(str).join(", ") and #D.one.five.at(4). Read their makers in the field. What do the five say? #blank(w: 26mm)]
      #part("d", m: 1)[What does this show about models with equal scores? #ln(1)]],
    move(dx: 9mm, dots-of(D.field)))
]

#Q(2, parts: true)[
  Soon every block in town has such a box, and all of them share their visits.
  #table-part("a", m: 2, ruled((1fr, 22mm, 24mm, 24mm), ([sounds learned], ..D.two.sizes.map(num)),
    (([the five nearest: sounds to keep], [#D.two.first.at(0)], [], []), ([the five nearest: distances to work out for one answer], [#D.two.first.at(1)], [], []), ([the neuron: numbers to keep], [#D.two.first.at(2)], [], [])).flatten(), row-h: 7mm))
  #part("b", m: 2)[When does each do most of its work: before any new sound comes, or again for each one? \ the five nearest: #blank(w: 48mm) #h(1fr) the neuron: #blank(w: 48mm)]
]

#land(2)
#Q(3, parts: true)[
  Back to sound #E.miss, with #E.at.at(0) knocks and a gap of #E.at.at(1). All three models said person. A plumber looked, and it was a pipe. Find the cause in the field of question 1.
  #part("a", m: 1)[Seven of the twelve learned sounds are from a pipe. How many of these seven have fewer than 7 knocks and a gap of 6 or more? #blank(w: 16mm)]
  #part("b", m: 2)[“We need a fourth model,” says the Auntie. Why will it probably make the same mistake? #ln(2)]
  #part("c", m: 1)[Kaypoh may keep numbers, but no sounds. Which third number would give the next model a better chance? #rest]
]

#page-end()
#Q(4, parts: true)[
  The wind before a storm shakes an open window, somewhere above you. Kaypoh counts #D.four.at.at(0) knocks with a gap of #D.four.at.at(1). In the field of question 1, the five nearest sounds are numbers #D.four.five.slice(0, 4).map(str).join(", ") and #D.four.five.at(4).
  #part("a", m: 2)[What do the three models say? \ the five nearest: #blank(w: 24mm) #h(1fr) the two questions: #blank(w: 24mm) #h(1fr) the neuron: #blank(w: 24mm)]
  #part("b", m: 1)[Why can none of them say that it was neither a pipe nor a person? #ln(1)]
  #part("c", m: 1)[The nearest learned sound is number #D.four.nearest. It is #D.four.steps.at(0) knocks and #D.four.steps.at(1) tenths away, and #D.four.steps.at(0) × #D.four.steps.at(0) + #D.four.steps.at(1) × #D.four.steps.at(1) = #D.four.squares. For the eight later sounds this number was never above #D.four.later. Write a rule that makes the box say “I do not know this one” here, and never at the eight. #ln(1)]
]

#Q(5)[
  Three people in the block have a wish each. Which of the three models fits it best, and why? The table of the worked example helps, and a model may fit two wishes. The last wish is your own.
  #block(above: 0.6em, below: 0.3em, ruled((66mm, 30mm, 1fr), ([the wish], [the model], [because]),
    ([“I told you today what it was. That has to count tonight, without any new learning.”], [“Learn from my visit, then throw the sound away. Never ask for it again.”], [“When it says person, I want to see which old sounds it was thinking of.”], text(fill: soft-ink)[yours:]).map(x => (x, [], [])).flatten(), lefts: (0,), row-h: 9mm))
]

#Q(6, parts: true)[
  The gecko has made a poster. Every number on it is true.
  #block(above: 0.8em, below: 0.8em, poster)
  #part("a", m: 1)[Which of the three results says nothing about new sounds, and why? #ln(1)]
  #part("b", m: 2)[Name two things that are wrong with the third test. #ln(2)]
  #part("c", m: 1)[Write one rule for the next poster that makes the comparison fair. #ln(1)]
]

#sec([Knock next door], [the first of three doors], note: [Knock on at least two. The others come after Landing 4.])
#K(9)[“This box is right about 7 of 8 sounds, and that one about 6 of 8. So this one is better.” \ One sound more or less: by how many points out of 100 does a score move? #rest \ Suppose that the other box is right #D.often.worse times in #D.often.of in the long run. In #D.often.times of 100 such tests it still gets #D.often.better or #D.often.of right. What do you say to the sentence now? #rest \ What would make you surer, without a better model? #rest]

#page-end()
#land(3)
#Q(7, parts: true)[
  A small chip listens all day for a few words, such as “on”, “off” and “stop”. In 2017 researchers compared networks for such chips, all with one test.
  #block(above: 0.6em, below: 0.6em, ruled((1fr, 32mm, 32mm, 44mm), ([network], [right, out of 100], [memory, in KB], [steps for one answer, in millions]),
    D.nets.map(((a, r, m, s)) => (a, dec(r, 1), dec(m, 1), str(s))).flatten(), row-h: 5.4mm))
  #part("a", m: 1)[The large network has #D.times.memory times the memory of the small one, and ten times the steps. How many more of 1,000 words does it get right? #blank(w: 20mm)]
  #part("b", m: 1)[Your chip has 100 KB. Which network do you take, and why? #rest]
  #part("c", m: 2)[Under which heading does the plain network beat the newer, small one? In what kind of thing would this matter most, and why? #ln(2)]
]

#Q(8, parts: true)[
  Hospitals in the United States wanted a model that says which patients with pneumonia, an infection of the lungs, are in danger. Several models learned from the same records. A neural network was right most often. Another model was a list of rules that people could read. One rule said “has asthma: lower risk”, but every doctor knows that asthma makes pneumonia worse.
  #part("a", m: 2)[The records were true. But patients with asthma had been taken to intensive care at once. Explain how the rule came about. #ln(2)]
  #part("b", m: 1)[What could happen if a model with this rule decides who may go home? #ln(1)]
  #part("c", m: 2)[In the end nobody used the network, although it was right most often. Explain why. #ln(2)]
]

#Q(9)[
  A hospital ward looks for a model that watches the pulse of its patients and calls for help. Under which heading do you compare the models for each of these five people? One heading is left over.
  #block(above: 0.8em, below: 0.9em, text(size: 9.2pt, ([precision], [recall], [memory], [time for one answer], [learning again], [reasons that people can follow]).map(x => strong(x)).join([ #h(1fr)·#h(1fr) ])))
  #ruled((24mm, 1fr, 42mm), ([who], [says], [heading]),
    (([a nurse], [“At night it rings and rings, and then there is nothing.”]), ([a daughter], [“It must not miss the one time when my father needs help.”]), ([a doctor], [“When it calls me, I want to know what it has seen.”]), ([a technician], [“It has to fit into the small box beside the bed.”]), ([the manager], [“Next year we get other sensors, and all this starts again.”])).map(((a, b)) => (a, b, [])).flatten(), lefts: (0, 1), row-h: 7.4mm)
  #text(size: 8.8pt, fill: soft-ink)[*Precision:* how many of the calls were needed? #h(2mm) *Recall:* how many of the moments of danger were noticed?]
]

#page-end()
#Q(10)[
  Can this kind of model do the job, or not? If not, name a kind that can.
  #block(above: 0.5em, below: 0.3em, ruled((1fr, 31mm, 9mm, 42mm), ([the job], [suggestion], [can], [if not, this kind can]),
    (([How many litres will a hot spring give tomorrow? There is a list of days with rain and litres.], [linear regression]),
     ([Is this cow ill? A vet has looked at 900 cows and written down “ill” or “healthy”.], [clustering]),
     ([Which of eleven kinds of moth is in this photo? There are thousands of photos with names.], [convolutional neural network]),
     ([What is a short round trip to 30 weather stations?], [association rules]),
     ([A robot hand is to spin a pen. It gets a point for every turn.], [reinforcement learning]),
     ([Which rooms of a museum do people see in the same visit? There is a list of rooms for every ticket.], [decision tree])).map(((a, b)) => (a, b, tick-box, [])).flatten(), lefts: (0, 1), row-h: 9.4mm, size: 9.1pt))
]

#land(4)
#Q(11, parts: true)[
  An app for learning words guesses which words you have forgotten, and asks you those first. Three models have learned from the answers of many learners. (The numbers are made up.)
  #block(above: 0.6em, below: 0.6em, ruled((1fr, 38mm, 38mm, 40mm), ([], [A: decision tree], [B: k-nearest neighbours], [C: neural network, 5 layers]),
    (([score on what it has learned], ..D.case.learned.map(x => [#x%])), ([score on new learners], ..D.case.met_first.map(x => [#x%])), ([memory], [3 KB], [310 MB], [25 MB]), ([time for one answer], [0.1 ms], [600 ms], [15 ms]),
     ([what it can show as a reason], [the questions it asked], [the most similar cases], [only its numbers]), ([to learn again], [1 minute], [add the new answers], [9 hours])).flatten(), row-h: 5.6mm, size: 9pt))
  #part("a", m: 2)[Identify the model that overfits most. Support your answer with two numbers. #lines(2, gap: 6.4mm)]
  #part("b", m: 2)[Explain why the models are tested with learners whom they have never met, and not with other answers of the same learners. #lines(2, gap: 6.4mm)]
  #part("c", m: 4)[Compare models A and B under two headings other than the score. #lines(4, gap: 6.4mm)]
  #part("d", m: 4)[The app is for old phones without the internet. It has to tell learners why it asks for a word. Justify the choice of one model for this app. #lines(4, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [two more doors], note: [A prize, and two answers.])
#K(5)[A film service guesses how its customers will like a film. It promised a million dollars for a program that does this 10% better than its own. In 2009 a team won the money. The service never used the winning program. It used two parts of an earlier one, which was 8.43% better. \ How many percentage points lie between the earlier program and the prize? #rest \ The gain was not worth the work, said the service. What work does a larger model bring, besides learning? #rest \ You plan the next contest. Write a rule that makes sure that you can use the winner. \ #door-line]
#K(10)[“A box in an orchard wakes the farmer before a frost. Justify the choice of a decision tree.” [3] \ *A* “A decision tree is simple, fast and easy to understand.” \ *B* “The tree keeps a few limits, so it runs in the box, without the internet. The farmer can read why it rang. A neural network might notice a few more nights of frost, but nobody could check it.” \ Which answer would fit any other task, word for word? #rest \ What does the last sentence of B do that A never does? #rest \ Take one word of A, and write a sentence with it that fits the orchard. \ #door-line]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([Take the model that is right most often.], [A bigger model is a better model.], [Three models agree, so it is true.], line-gap: 7.4mm, gap: 1.5em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Compare*: put both models under one heading, then go on to the next heading.],
      [*Justify*: use the words of the case, such as “old phones”. Then say what you give up.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      All three models gave the same wrong answer to number #E.miss. In school this is called copying.
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.4.1")[The model of the five nearest has learned n sounds. Write the number of distances for one answer in Big O. #blank(w: 24mm)]
    v(0.6mm)
    M("A3.2.7")[A copied column saves work at every question and costs work at every change. Which of our three models is most like that? #blank(w: 32mm)]
    v(0.6mm)
    M("A1.1.4")[The battery runs out, and you put in a new one. What has become of the neuron’s three numbers, if they stood in RAM? And if they stood in ROM? \ #blank(w: 72mm)]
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
#next-door-line[Sixteen jars of sambal, and all ten flats in one pot.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: how do you get to school (below), the guess, the worked example, Landing 1.
      + Lesson 2: Landing 2 and question 8.
      + Homework: questions 7, 9 and 10, and one door.
      + Next lesson, 25 minutes: Landing 4.
    ]
    kp([Jio a friend], [before the guess])[How do you get to school: by bus, by train, by bicycle or on foot? Agree on four headings and fill in the table together. Does anybody change their mind, and because of which row?]
    kp([Also can], [more than one right answer])[Question 3(c): any number that could tell a pipe from a person. Question 4(c): more than one limit does it. Question 5, the last wish: any wish with a model that fits it. Question 11(d): another model can earn up to 2 marks, if the answer deals with both conditions.]
    kp([Two speeds], [same flat])[*More time:* draw a ring round the five nearest before question 1(c). \ *Flying:* find another sound about which the two questions and the neuron do not agree.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
