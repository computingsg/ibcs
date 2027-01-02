// Blk 4 #03-08: Artificial neural networks. Its plan is blueprint/maps/a4-0308.json. The neurons, the sounds and all numbers
// come from code/make_a4_0308_data.py, which reads the rows of Blk 4 (code/knocks.json).
#import "../learning.typ": *
#import "../neurons.typ": *
#import "../flat.typ": *   // after the kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.8", compact: true)
#let D = json("../gen/a4-0308.json")
#let c = F.colour

#let num(n) = { let s = str(calc.abs(n)); (if n < 0 { "−" } else { "" }) + if calc.abs(n) >= 1000 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
// a number behind a sign of its own: + 2, − 4, and (−1) where it is multiplied
#let plus(n) = if n < 0 { [− #num(-n)] } else { [+ #num(n)] }
#let times(n) = if n < 0 { [(#num(n))] } else { num(n) }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// room for a sketch
#let sketch(h, w: 100%) = block(width: w, height: h, above: 0.7em, below: 0.5em, stroke: 0.6pt + rule-grey, radius: 3pt)
#let ex(n, gap: 6.8mm) = lines(n, gap: gap)

#let pages = flat-pages[
#opener(
  before: (("A4.1.1", [examples with a label]), ("A1.2.3", [gates])),
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    For each sound it writes two numbers: the knocks in one burst, and the gap between the first two, in tenths of a second. Now one small sum is to decide: pipe or person.
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) Kaypoh learns from twelve sounds, each of them two numbers. How many numbers does it have to keep, so that it can judge the next sound? \ #pick[3] #h(8mm) #pick[12] #h(8mm) #pick[24]]
    })],
  side: { v(3.5mm); cut-of((heard: (3, 4))) })

#sec([Like this], [one neuron, two sounds])
This is the *neuron* in Kaypoh. Many books call it a *perceptron*. It has two *inputs* (A). Each input has a *weight* (B), and there is one more number, the *bias* (C). The neuron multiplies every input by its weight and adds everything up, with the bias (D). Then the *activation function* (E) turns the sum into the output (F). Here it is a step: 1 if the sum is above 0, otherwise 0. When a neuron gives out 1, we say that it *fires*.
#v(1mm)
#grid(columns: (1fr, 1fr), column-gutter: 2mm, nn-item(D.pictures.first), nn-item(D.pictures.second))
#v(-1mm)
#ruled((16mm, 28mm, 66mm, 18mm, 1fr), ([sound], [knocks, gap], [sum], [out], [so it says]),
  D.example.map(((no, k, g, s, o, who)) => ([#no], [#k, #g], [#k × #times(D.q2.weights.at(0)) + #g × #times(D.q2.weights.at(1)) + #D.q2.biases.at(0) = *#num(s)*], [*#o*], if who == "pipe" [the pipe] else [a person])).flatten(), row-h: 5mm, lefts: ())
Both answers are right. Now the twelve sounds can go: the neuron keeps only two weights and a bias.
#tint-note([Your turn])[Sound #D.turn.at(0) has #D.turn.at(1) knocks and a gap of #D.turn.at(2). #h(3mm) sum: #blank(w: 20mm) #h(3mm) out: #blank(w: 12mm)]

#sec([Die die must know], [four facts])
+ Output = activation function (input × weight + input × weight + … + bias).
+ To learn means to change weights and biases. Nothing else in the network changes.
+ A network has an *input layer*, one or more *hidden layers* and an *output layer*. What one layer gives out goes into the next. Another name for it is *multi-layer perceptron* (MLP).
+ A network can say which class something belongs to (*classification*), work out a number (*regression*), or find a pattern that it knows (*pattern recognition*).

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  *The box next door has a neuron of its own.* In words: “Take the knocks twice. Take away the gap. Take away 4. If anything is left, it was the pipe.”
  #part("a", m: 4)[Sketch this neuron. Write its numbers where they belong, and name these parts: inputs, weights, bias, activation function, output. #v(31mm)]
  #part("b", m: 1)[Sound #D.q1.at(0) has #D.q1.at(1) knocks and a gap of #D.q1.at(2). Next door says #blank(w: 24mm), yours says #blank(w: 24mm)]
]
#let S = D.q2.sounds
#Q(2, parts: true)[
  *Only the bias changes,* from #num(D.q2.biases.at(0)) to #num(D.q2.biases.at(1)). Both weights stay, #num(D.q2.weights.at(0)) and #num(D.q2.weights.at(1)). Sounds 1 to #D.q2.last_pipe were the pipe, #(D.q2.last_pipe + 1) to #S.len() a person.
  #block(above: 0.6em, below: 0.4em, ruled((27mm,) + (11.4mm,) * 12, ([sound],) + S.map(x => [#x.at(0)]), ([knocks],) + S.map(x => [#x.at(1)]) + ([gap],) + S.map(x => [#x.at(2)]) + ([knocks − gap],) + S.map(x => [#num(x.at(3))]), row-h: 4.6mm, size: 8.8pt))
  #part("a", m: 1)[Before you work it out: does your neuron say “pipe” more often now, or less often? #rest]
  #part("b", m: 2)[Two of the twelve sounds change sides. Which two? #rest]
  #part("c", m: 1)[How many of the twelve does it get right with the bias #num(D.q2.biases.at(0)), and how many with #num(D.q2.biases.at(1))? #rest]
  #part("d", m: 1)[Is there any bias with which it gets all twelve right? Compare the two sounds of (b). #ln(1)]
]
#Q(3, parts: true)[
  *Nobody types in the numbers.* A new neuron starts with zeros and looks at four sounds, one after the other. If it is right, nothing changes. If it says “person” and it was the pipe, add the knocks to the first weight, the gap to the second, and 1 to the bias. If it says “pipe” and it was a person, take them away. Fill in the table.
  #table-part("a", m: 4, ruled((14mm, 20mm, 18mm, 22mm, 42mm, 1fr), ([sound], [knocks, gap], [maker], [sum], [says], [weights and bias after it]),
    (D.q3.order + D.q3.order).enumerate().map(((i, x)) => ([#x.at(0)], [#x.at(1), #x.at(2)], [#x.at(3)]) + if i == 0 { ([#D.q3.first.at(0)], [#D.q3.first.at(1), wrong], [#D.q3.first.at(2), #h(2mm) #D.q3.first.at(3), #h(2mm) #D.q3.first.at(4)]) } else { ([], [], []) }).flatten(), row-h: 5.6mm, lefts: ()))
  #part("b", m: 1)[Once through the examples is an *epoch*. How many corrections does a third one bring? #rest]
  #part("c", m: 1)[What did people have to give to this neuron, if not its numbers? #rest]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  *Two boxes.* One hangs on your ceiling, one next door. A box gives 1 if it has heard the knock, otherwise 0. The pipe is heard in both flats, a person only in the flat right below. One neuron gets the two answers, with the weights 1 and 1.
  #part("a", m: 3)[Each wish says when the neuron is to fire, and only then. Find a bias, or write “none”.
    #block(above: 0.5em, below: 0.2em, ruled((1fr, 1fr, 1fr), ([1: at least one box has heard the knock], [2: both boxes have heard it], [3: exactly one box has heard it]), ([], [], []), row-h: 6.6mm, lefts: ()))]
  #part("b", m: 1)[Did you write “none”? Would other weights help? Say why, or why not. Think of what one box alone has to do to the sum. #rest \ #rest]
  #part("c", m: 1)[Which wish finds a person right above one of the two flats? #rest]
]
#Q(5, parts: true)[
  *Now with a hidden layer.* Two neurons get the answers of the boxes, and a third gets theirs.
  #grid(columns: (auto, 1fr), column-gutter: 2mm, align: (left + horizon, right + horizon), nn-item(D.q5), move(dx: 9mm, ruled((9mm, 8.6mm, 7.6mm, 7.6mm, 7.6mm), ([yours], [next], [H1], [H2], [out]), ([1], [1], [], [], [], [1], [0], [], [], [], [0], [1], [], [], [], [0], [0], [], [], []), row-h: 6mm, lefts: ())))
  #part("a", m: 3)[Work out what the three neurons give out. Fill in the table.]
  #part("b", m: 1)[When does H1 fire, and when does H2? Which wish of question 4 does the last neuron fulfil? #lines(2, gap: 6.6mm)]
  #part("c", m: 1)[Numbers to learn: in this network #blank(w: 22mm), in one neuron with two inputs #blank(w: 22mm)]
]
#Q(6, parts: true)[
  *One weight learns.* It guesses how many knocks are coming: guess = weight × showers. Two showers were running, and there were ten knocks. The weight is #D.q6.weight. The *loss* says how bad a guess is: take the difference between the guess and what came, and square it.
  #part("a", m: 1)[What does it guess, and how large is the loss? #rest]
  #part("b", m: 3)[If the weight grows a little, the loss falls: the slope of the loss is #num(D.q6.slope). The rule is: #box[new weight = weight − rate × slope]. Fill in the table.]
  #block(above: 0.4em, below: 0.4em, inset: (left: 6mm), grid(columns: (82mm, 1fr), column-gutter: 5mm, align: (left + top, left + horizon),
    ruled((16mm, 1fr, 1fr, 1fr), ([rate], [new weight], [new guess], [new loss]), D.q6.rates.map(r => ([#r], [], [], [])).flatten(), row-h: 5.6mm, lefts: ()),
    text(size: 8.8pt)[To go down the slope little by little is called *gradient descent*. In a network every weight has a slope of its own. All of them are worked out from the output back to the first layer, and that is called *backpropagation*.]))
  #part("c", m: 1)[The rate is called the *learning rate*. Why does the largest one not learn the fastest? #ln(1)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  *A glove for divers.* Under water a thumb that points up does not say “good”. It says “I want to go up.” A glove has five sensors, one in each finger, and a network tells two signs apart: “all is well” and “I want to go up”.
  #grid(columns: (1fr, 66mm), column-gutter: 4mm, [
    #part("a", m: 2)[Sketch the network: five inputs, one hidden layer of three neurons, two outputs. Join every neuron to every place of the layer before it, and name the three layers.]
    #part("b", m: 2)[How many weights are there, and how many biases? #rest]
    #part("c", m: 1)[The divers want a third sign: “something is wrong”. What changes in the sketch, and how many more numbers are there to learn? #ln(2)]], move(dx: 9mm, sketch(66mm, w: 57mm)))
]
#Q(8, parts: true)[
  *Four neurons have lost their labels.* All four have the same weights and the same bias, and they get the same inputs. So their sums are the same. Only the activation functions differ.
  #block(above: 0.6em, below: 0.4em, grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    ruled((17mm, 1fr), ([function], [what it does with the sum]), ([step], [gives 1 if it is above 0, otherwise 0], [*ReLU*], [keeps it if it is above 0, otherwise gives 0], [*sigmoid*], [squeezes it between 0 and 1; 0 becomes 0.5], [*tanh*], [squeezes it between −1 and 1; 0 stays 0]), row-h: 5mm, lefts: (0, 1)),
    ruled((22mm,) + (11.4mm,) * 4, ([what came out], [P], [Q], [R], [S]), ([first time], ..D.q8.rows.at(0).map(v => [#num(v)]), [second time], ..D.q8.rows.at(1).map(v => [#num(v)])), row-h: 6mm)))
  #part("a", m: 2)[Which neuron has which function? \ P #blank(w: 27mm) #h(2mm) Q #blank(w: 27mm) #h(2mm) R #blank(w: 27mm) #h(2mm) S #blank(w: 27mm)]
  #part("b", m: 1)[How large was the sum the first time? #rest]
  #part("c", m: 1)[R gave 0 the second time. What does this say about its sum, and what does it not say? #ln(2)]
]
#Q(9, parts: true)[
  *The gecko has eaten the activation functions.* A picture framer has a network that guesses the price of a frame in dollars. What goes in is the length x, in tens of centimetres. Each neuron only multiplies and adds now: \ #mono(size: 9pt)[H1 = 2 × x + 1] #h(8mm) #mono(size: 9pt)[H2 = x − 3] #h(8mm) #mono(size: 9pt)[price = 3 × H1 − 2 × H2 + 1]
  #part("a", m: 2)[Work out the price for x = 3, 4 and 5. #rest]
  #part("b", m: 1)[One single neuron, price = weight × x + bias, gives the same prices. Which weight, and which bias? #rest]
  #part("c", m: 1)[“Then I add ten more layers like these,” says the framer. What do they bring? Why? #ln(2)]
]

#page-end()
#Q(10, parts: true)[
  *A robot at the edge.* A small robot drives over a table. Two sensors at its front measure how far it is down, in cm. Over the table both say 3. Over the edge a sensor says 10 or more. If its neuron fires, the wheels stop. Three students have three neurons. Write 0 or 1 for each.
  #table-part("a", m: 2, ruled((24mm, 1fr, 1fr, 1fr), ([left, right], ..D.q10.neurons.map(((l, w, b)) => [#l: weights #w.at(0) and #w.at(1), bias #num(b)])), D.q10.read.map(r => ([#r.at(0), #r.at(1)], [], [], [])).flatten(), row-h: 5.8mm, lefts: ()))
  #part("b", m: 1)[Two of the three always do the same, whatever the sensors say. Which two, and why? #ln(1)]
  #part("c", m: 1)[Now all three get ReLU in place of the step, and the output says how hard to brake. Do the two still do the same? Why? #rest]
]
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 74mm), column-gutter: 5mm, [A firm makes jackets with an airbag for motorcycle racers. A small computer in the jacket reads two sensors many times a second: how far the rider leans to the side, in degrees, and how suddenly the speed changes, from 0 to 20. The airbag opens if the output is 1. The firm has 5,000 recorded moments, each with the label “fall” or “no fall”.], move(dx: 9mm, { ruled((24mm, 12mm, 22mm, 16mm), ([moment], [lean], [speed change], [label]), D.q11.moments.flatten().map(x => [#x]), row-h: 5mm); v(-1mm); text(size: 8.4pt, fill: soft-ink)[All numbers of this firm are made for this book.] }))
  #part("a", m: 1)[State what a weight does in a neuron. #ex(1)]
  #part("b", m: 2)[A single neuron has the weights 1 and 4 and the bias −90. It gives out 1 if its sum is above 0. Calculate its sum for the third moment, and state what happens to the airbag. #ex(2)]
  #part("c", m: 2)[No single neuron gets all three moments right. Explain why a hidden layer can help. #ex(2)]
  #part("d", m: 4)[Describe how the network learns from the recorded moments. #ex(4)]
  #part("e", m: 3)[1,000 moments were kept aside. A network with one hidden layer is right on 96% of the 4,000 that it learned from and on 95% of the 1,000 others. One with eight hidden layers is right on 99.9% and on 91%. Justify which one the firm should use. #ex(3)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [Knock on at least two doors.])
#K(1)[A network has 200 inputs, one hidden layer of 50 neurons and 4 outputs. \ How many multiplications does it take to judge one sound? #rest \ Which of them can all be done at the same moment, and which have to wait? #rest \ Which kind of chip is made for work like this? #rest]
#K(7)[July 1958. On a computer that weighs five tons, the first perceptron gets cards with a mark at the left or at the right. After 50 tries it can tell them apart. Its inventor calls it “the first machine which is capable of having an original idea”. \ You want to teach your own neuron the same. What do you need besides the cards? #rest \ What is different inside a neuron after 50 tries? #rest \ Was that an original idea? Say why, or why not. #rest]
#K(8)[“It has neurons, so it is a brain.” \ How is a neuron on paper like one in a head? #rest \ Name one thing that is quite different. #rest \ When Kaypoh says “pipe”, does it know what a pipe is? Why? #rest]
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top), {
  sec([Down the chute], [ideas to throw away], note: [Write a true one.])
  chute([A neuron thinks.], [The more layers, the better.], [A larger learning rate learns faster.], line-gap: 7.4mm, gap: 1.5em)
}, {
  sec([Lobang], [exam tips]); set text(size: 9.6pt)
  list([A sketch of a neuron has five names. The bias is the one that is forgotten.], [Write the sum before the output: 2 − 8 + 2 = −4, so 0.], [Classification, regression, pattern recognition: have an example of each.])
  v(2mm)
  notice([Relak one corner], turn: -0.8deg, fill: c.tint)[Kaypoh has three numbers and is never unsure. The Auntie says she knows people like that.]
})
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top), {
  sec([Letterbox], [mail from other flats])
  M("A1.2.3")[Which gate gives 1 only if exactly one input is 1? \ #blank(w: 30mm)]
  M("B2.3.4")[The function `fires(x, y)` returns `2 * x - y > 0`. What does `fires(3, 7)` return? #blank(w: 24mm)]
  M("B2.3.3")[Two loops: 10 epochs, and in each one 40 examples. How many sums is that? #blank(w: 20mm)]
}, {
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
#next-door-line[And what if a sound is a picture?]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the game (below), the guess, the worked example, Landing 1.
      + Lesson 2: Landing 2 and question 7.
      + Homework: questions 8 to 10, and one door.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [one of you is the neuron])[Think of two weights and a bias, each from −3 to 3, and write them down where nobody sees them. Your friend holds up 0 to 5 fingers on each hand. You say only 0 or 1. How many tries until your friend can say what you will answer next?]
    kp([Also can], [more than one right answer])[Question 1(a): the parts may look different, if all five are there. Question 4(a): a wish can have more than one right bias. At the doors, the marks are for the reason.]
    kp([Two speeds], [same flat])[*More time:* work through the first epoch of question 3 together, line by line, and leave the second to the learner. \ *Flying:* find other numbers for the three neurons of question 5 that fill the last column in the same way.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
