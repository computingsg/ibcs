// Blk 4 #03-03: Evaluation metrics and hyperparameter tuning. Its plan is blueprint/maps/a4-0303.json. The sounds, the
// counts and the scores come from code/make_a4_0303_data.py, which reads the rows of Blk 4 (code/knocks.json).
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.3", compact: true)
#let D = json("../gen/a4-0303.json")
#let c = F.colour

#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the same before the marks of a door or a letter, which stand at the end of its last line
#let last = box(width: 60fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// k and its number, which never stand on two lines
#let kn(n) = box[k = #n]
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 5.6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// the eight later sounds, one in each column: their two numbers, their maker, and what Kaypoh says
#let eight(who, col, wrong: false) = ruled((31mm,) + (1fr,) * 8, ([sound], ..D.later.map(r => [#r.at(0)])),
  ([knocks, gap], ..D.later.map(r => [#r.at(1), #r.at(2)]), [it was a], ..D.later.map(r => r.at(3)),
    who, ..D.later.map(r => if wrong and r.at(col) != r.at(3) { box(stroke: 0.9pt + c.deep, radius: 2pt, inset: (x: 2.6pt, y: 1.8pt), baseline: 1.8pt, strong(r.at(col))) } else { r.at(col) })), row-h: 5.4mm)
#let forty(rows, cols: (22mm, 1fr, 1fr, 1fr, 1fr)) = ruled(cols, ([votes needed], [found], [accused wrongly], [missed], [left in peace]), rows.map(r => r.map(x => [#x])).flatten(), lefts: ())

#let pages = flat-pages[
#opener(
  before: (("A4.3.2", [the nearest neighbours vote]),),
  story: [Lesson A4.3.3 on the site has a matrix to play with.],
  side: { v(3.5mm); move(dx: -1mm, box(width: 51mm, cut-of((heard: (3, 4), w: 51, suspects: ("pipe", "marble", "child", "pump", "washer", "lift", "chair", "mortar"), new: ("marble",))))) },
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    Kaypoh has learned twelve sounds by now. One of them was a real marble, from a game, so the marble is on the list. When a new sound comes, the learned sounds that are nearest to it vote. The number k says how many of them may vote.

    Since then eight more sounds have come in. You two asked about every one of them, and did not tell Kaypoh. Now you can find out how good it is.
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) With #kn(1) Kaypoh is right about all 12 sounds that it has learned. How many of the 8 later ones will it get right? #blank(w: 12mm) of 8]
    })])
#sec([Like this], [eight sounds that it has not learned], note: [Gap: tenths of a second between the first two knocks.])
#eight([Kaypoh says (#kn(1))], 4, wrong: true)
#block(above: 0.7em, below: 0.7em)[“Person” is the *positive* case here: it is what the box is there to find. So every answer is one of four kinds.]
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    matrix-of((p: "matrix", yes: "person", no: "pipe", tp: D.worked.four.at(0), fp: D.worked.four.at(1), fn: D.worked.four.at(2), tn: D.worked.four.at(3), sums: true, names: true))
    block(width: 65mm, above: 2mm, { set text(size: 9pt); set par(leading: 0.5em)
      [This is a *confusion matrix*. In plain words:]
      grid(columns: (auto, auto), column-gutter: 2.4mm, row-gutter: 1.2mm, align: (right, left), ..([true positive], [*found*], [false negative], [*missed*], [false positive], [*accused wrongly*], [true negative], [*left in peace*])) })
  },
  {
    let (tp, fp, fn, tn) = D.worked.four
    ruled((18mm, 1fr, 40mm), ([measure], [it asks], [here]),
      ([*accuracy*], [How many of all the answers are right?], [(#tp + #tn) ÷ #(tp + fp + fn + tn) = #D.worked.accuracy],
        [*precision*], [It said “person” #(tp + fp) times. How often was it true?], [#tp ÷ #(tp + fp) = #D.worked.precision],
        [*recall*], [There were #(tp + fn) persons. How many did it find?], [#tp ÷ #(tp + fn) = #D.worked.recall],
        [*F1 score*], [How good are precision and recall together?], [2 × #D.worked.precision × #D.worked.recall ÷ (#D.worked.precision + #D.worked.recall) = #D.worked.f1]), lefts: (0, 1), row-h: 9.4mm, size: 9.1pt)
    v(0.6mm)
    text(size: 8.4pt, fill: soft-ink)[Two decimals are enough in this flat.]
  })
#tint-note([Your turn])[A much simpler box always says “person”. On the same eight sounds: precision #blank(w: 13mm) recall #blank(w: 13mm)]

#page-end()
#sec([Die die must know], [three sentences for the whole flat])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    [A model is tested with examples that it has *not learned from*.],
    [*Precision* looks at what the model said: how much of it was true? *Recall* looks at what was there: how much of it was found?],
    [A *hyperparameter* is set by people before the learning starts, such as k. To try out several values for it is called *tuning*.],
  ).map(b => block(width: 100%, height: 19mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Now five neighbours vote about the same eight sounds. “Person” is the positive case again.
  #block(above: 0.5em, below: 0.6em, eight([Kaypoh says (#kn(5))], 5))
  #grid(columns: (54mm, 1fr), column-gutter: 13mm, align: (left + top, left + top),
    [#part("a", m: 2)[Fill in the confusion matrix.] #v(0.4mm) #matrix-of(D.fill.box)],
    part("b", m: 3)[Work out three measures. Write the fraction first. \ accuracy #rest \ precision #rest \ recall #rest])
  #part("c", m: 1)[One of the three is the same as with #kn(1). Which one, and why did it not change? #ln(1)]
]
#Q(2, parts: true)[
  A plumber reads the same eight answers. Plumbers look for pipes that knock. So in this question, and only here, “pipe” is the positive case.
  #part("a", m: 1)[Before you count: which of your three numbers from question 1 stays as it is? #rest]
  #part("b", m: 2)[Work out the other two for the plumber: #blank(w: 42mm) #h(2mm) #rest]
]

#land(2)
#Q(3, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 13mm, align: (left + top, right + top),
    [The field shows the twelve sounds that Kaypoh has learned. Numbers 14 and 17 came later. Both were pipes, and with #kn(1) Kaypoh said “person” both times.
      #part("a", m: 1)[Which learned sound is the nearest to both? #blank(w: 12mm)]
      #part("b", m: 2)[It was the real marble, so its maker, “person”, is right. Explain why this sound does harm here all the same. #ln(3)]],
    move(dx: 9mm, dots-of((p: "dots", x: (name: "knocks", to: 13), y: (name: "gap", to: 12), unit: 3.2, words: (three: "later"),
      dots: D.field.map(((no, a, b, m)) => (no: no, at: (a, b), is: m)) + D.two.map(((no, a, b)) => (no: no, at: (a, b), is: "three"))))))
  #part("c", m: 1)[Why does it do no harm with #kn(5)? #rest]
]

#page-end()
#let claim(l, s) = part(l, m: 1)[#s \ #pick[can] #h(3mm) #pick[cannot] #h(3mm) because #rest]
#Q(4, parts: true)[
  You try out four values of k. One number is missing: you have it from question 1.
  #block(above: 0.5em, below: 0.5em, ruled((58mm,) + (1fr,) * 4, ([k], ..D.scores.map(s => [#s.at(0)])),
    ([right about the 12 learned sounds], ..D.scores.map(s => [#s.at(1)]), [right about the 8 later sounds], ..D.scores.map(s => if s.at(2) == none { box(width: 11mm, height: 4.4mm, stroke: 0.6pt + concrete, radius: 1pt) } else { [#s.at(2)] })), row-h: 6mm))
  Can or not?
  #claim("a", [“#kn(1) is right about all twelve, so we build in #kn(1).”])
  #claim("b", [“With #kn(1) it is always right about a sound that it has learned.”])
  #claim("c", [“#kn(11) asks the most sounds, so #kn(11) knows best.”])
  #part("d", m: 1)[*Overfitting* means: very good with the learned examples, and clearly worse with new ones. *Underfitting* means: poor with both. Which k shows which? \ overfitting: k = #blank(w: 12mm) #h(8mm) underfitting: k = #blank(w: 12mm)]
]
#Q(5, parts: true)[
  Forty more sounds have come in, and eight of them were persons. (Made for this page.) Until now three votes of five were enough for “person”. You try a stricter rule: four of five.
  #block(above: 0.5em, below: 0.5em, forty(D.forty.rules))
  #table-part("a", m: 2, [Work out three measures for each rule.
    #block(above: 0.5em, below: 0pt, ruled((30mm, 1fr, 1fr, 1fr), ([votes needed], [precision], [recall], [F1 score]), D.forty.rules.map(r => ([#r.at(0)], [], [], [])).flatten(), lefts: (), row-h: 7mm))])
  #part("b", m: 1)[What did the stricter rule make better, and what worse? Answer with numbers of sounds. #ln(1)]
  #part("c", m: 2)[Zhng Kaypoh: which rule do you build in? Name the mistake that you want to avoid, and say what this mistake costs somebody in the block. #ln(2)]
]
#Q(6, parts: true)[
  The gecko sat on a wire. Since last night the box says “pipe” to everything. You test it with the same forty sounds. “Person” is the positive case again.
  #part("a", m: 1)[What is its accuracy? #rest]
  #part("b", m: 1)[What is its recall, and what goes wrong when you work out its precision? #rest]
  #part("c", m: 1)[The report prints only the accuracy. What would you tell the person who reads it? #ln(1)]
]
#M("B2.1.4")[A program was mended until it passed all its tests. Why does a test that it has never met tell you more? \ #last]

#page-end()
#land(3)
#Q(7, parts: true)[
  Is this fever dengue? A study looked at 1,200 patients in Singapore and Vietnam, each in the first three days of a fever. The list of the patients was cut into ten parts of equal size. In each round one part is kept back for the test, and a decision tree learns from the other nine. This is called *cross-validation*. Let the list run from number 1 to number 1,200, and let round 1 test the first part.
  #part("a", m: 2)[Round 4 tests number #blank(w: 15mm) to number #blank(w: 15mm). Its tree learns from #blank(w: 15mm) patients.]
  #part("b", m: 1)[How many trees are made? #blank(w: 15mm) #h(3mm) How often is each patient tested? #blank(w: 15mm)]
  #part("c", m: 1)[Somebody came twice, and stands in the list as number 100 and as number 700. Why is the test of round 1 too easy now? #ln(1)]
]
#Q(8, parts: true)[
  Is the ankle broken? Doctors in Canada looked for a few questions that can show, without an #box[X-ray], that it is not. In every doubt their rule says “broken”, and an #box[X-ray] is taken. They report: of 689 ankles that were #box[X-rayed], 70 were broken. (Breaks that are too small to matter do not count.) The rule had said “broken” about all 70, and “not broken” about 40.1% of the others.
  #grid(columns: (58mm, 1fr), column-gutter: 13mm, align: (left + top, left + top),
    [#part("a", m: 3)[Go back to the matrix. “Broken” is the positive case.] #v(0.4mm) #matrix-of(D.fill.ankle)],
    [#part("b", m: 1)[What is the precision of the rule? #rest]
      #part("c", m: 2)[The accuracy of the rule is only 0.46. Explain why a hospital may use it all the same. #ln(3)]])
]
#Q(9, parts: true)[
  #grid(columns: (1fr, 53.4mm), column-gutter: 13mm, align: (left + top, left + top),
    [Somebody taught a camera at a cat flap to recognize a cat that brings prey, a mouse or a bird. Then the flap locks for a quarter of an hour. This is the report after five weeks: “The cat came home 187 times. Six times it had prey, and five of those times the flap was locked. Once it was locked and there was no prey.”
      #part("a", m: 2)[Write it as a matrix. “Prey” is the positive case.]],
    { v(2mm); matrix-of(D.fill.flap) })
  #part("b", m: 2)[Precision and recall are the same number here. What does each of them say about the cat? \ precision: #rest \ recall: #rest]
  #part("c", m: 1)[“Better a cat in the rain once too often than one mouse in the kitchen.” \ Which of the two measures does this home want to raise? #rest]
]
#M("A2.4.3")[The alarm of a network rang 50 times last month: twice for an attack, 48 times for the nightly backup. What is its precision? #last]
#M("A1.3.7")[An alarm rings when the smoke is above a limit. Somebody raises the limit. Which becomes more frequent, the false alarm or the miss? #last]

#page-end()
#Q(10, parts: true)[
  The radar of an airport sees spots that move. A decision tree has to tell whether they are birds or rain. Two hyperparameters have to be set first: how many questions may follow one another, and how many spots each leaf must hold at least. Each pair was tried with cross-validation in five parts, and has a score out of 100. (Made for this page.)
  #grid(columns: (1fr, 52mm), column-gutter: 6mm, align: (left + top, left + top),
    ruled((46mm,) + (1fr,) * 4, ([questions, one after the other], ..D.radar.leaf.map(x => if x == 5 [#x in a leaf] else [#x])), D.radar.rows.map(r => r.map(x => [#x])).flatten(), lefts: ()),
    { set text(size: 8.8pt); set par(leading: 0.5em); [To try every pair of a table is a *grid search*. To try pairs that are drawn by lot is a *random search*. With few tries it still meets many values of both numbers.] })
  #grid(columns: (1fr, 1fr), column-gutter: 15mm,
    part("a", m: 1)[How many trees had to learn for this table? #rest],
    part("b", m: 1)[Next time there is time for #D.radar.next trees. How many pairs can be tried? #rest])
  #part("c", m: 2)[Which pair is the best one so far, and why should the search not stop there? #ln(2)]
  #part("d", m: 1)[Some spots were kept back for the last test. May they help to choose the pair? Give a reason. #ln(1)]
]
#land(4)
#Q(11, parts: true)[
  A rip current is a strong stream that runs from a beach out to sea. It can carry swimmers away. A camera films the water, and a model says whether there is one. It was tested with two settings, on 500 films that it had not learned from. Of these, 40 show a rip current. (Made for this page.)
  #block(above: 0.5em, below: 0.5em, ruled((24mm, 1fr, 1fr, 1fr, 1fr), ([setting], [true positive], [false positive], [false negative], [true negative]), D.beach.rows.map(r => r.map(x => [#x])).flatten(), lefts: (), row-h: 5mm))
  #part("a", m: 1)[State what a false negative is in this case. #lines(1, gap: 6.2mm)]
  #part("b", m: 3)[Calculate the accuracy, the precision and the recall of setting A. #lines(2, gap: 6.2mm)]
  #part("c", m: 2)[Explain why accuracy alone is a poor guide on this beach. #lines(2, gap: 6.2mm)]
  #part("d", m: 3)[Setting B has a precision of 0.7 and a recall of 0.7. Compare the two settings from the point of view of the people on the beach. #lines(3, gap: 6.2mm)]
  #part("e", m: 3)[The makers tried 20 settings on these films, and report the best F1 score of all. Explain why this score makes the model look better than it is, and describe what they should have done. #lines(3, gap: 6.2mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [Knock on at least two doors.])
#K(3)[A program in Korea listens to noises from the floor above and names them. In the test, 95.27% of its answers were right. All the sounds came from three homes, and the test used other recordings from the same three homes. \ What does the test show? #rest \ What does it not show? #rest \ The three homes are all you have. How could you still test what your last answer leaves open? \ #last]
#K(6)[A letter hangs at the lift: “Your box has said ‘person’ ten times about my home. Four times I was asleep.” \ What is the name of this mistake? #rest \ Which measure does the writer want you to raise, and what is its value for this home? #rest \ The box prints “person”. Write something better for it to print, which says how sure it is. \ #last]
#K(10)[The question was: “Distinguish between a hyperparameter and a value that a model learns.” [2] \ Answer A: “A hyperparameter is a bigger and more important parameter.” \ Answer B: “k is a hyperparameter, because people set it before the learning. The limit ‘7 knocks or more’ is learned, because the tree finds it in the examples.” \ How many marks does A get, and how many does B get? #rest \ Chosen or learned? How deep a tree may grow: #blank(w: 24mm) The question at its root: #rest \ Write one sentence with which A would get its first mark. #last]
#v(1fr)
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([“All twelve right, so it is ready.”], [“Precision is just another word for recall.”], [“Whoever finds them all is the best.”], line-gap: 7.4mm, gap: 1.2em)
    sec([Jio a friend], [a matrix of your own])
    text(size: 9.6pt)[Write down ten things about your friend, each with yes or no, such as “had breakfast today”. Take only what nobody minds telling. Your friend says what is true. Make the matrix together. Who in the class has the best precision, and who has the best recall?]
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.4pt)
    list(
      [Write the fraction first. It shows what you divided.],
      [Say what “positive” means in the case. Then write “a broken ankle that the rule missed”, not only “a false negative”.],
      [“It overfits” needs two numbers: one for the learned examples, one for new ones.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[Once in three months it was a real marble. Kaypoh learned it by heart, and now it hears marbles everywhere.]
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })
#v(1fr)
#next-door-line[Eight sounds, and nobody has asked who made them.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the guess, the worked example, Landing 1 and question 3.
      + Lesson 2: questions 4 to 7.
      + Homework: questions 8 to 10, and one door.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Also can], [more than one right answer])[Question 5(c) and question 11(d): either choice, when the mistake and its cost go together. A fraction counts as much as its decimal. At the doors, the marks are for the reason.]
    kp([Two speeds], [same flat])[*More time:* in question 8, begin with two sums: how many ankles were broken, and how many were not? \ *Flying:* a box throws a coin for each of the forty sounds of question 5. What will its precision and its recall be, roughly?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
