// Blk 4 #01-01: Types of machine learning in the real world. Its plan is blueprint/maps/a4-0101.json. The sounds, the
// points, the hours and the pictures come from code/make_a4_0101_data.py, which reads the rows of Blk 4 (code/knocks.json).
// It opens the block, so the box on the ceiling and the cut through Blk 31 are first met here.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.1.1", compact: true)
#let D = json("../gen/a4-0101.json")
#let c = F.colour

#let num(n) = { let s = str(calc.abs(n)); (if n < 0 { "−" } else { "" }) + if calc.abs(n) >= 1000 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let caption(body) = block(below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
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

// ---------- a sound as a picture: time to the right, pitch up, and what is dark was loud ----------
#let sound(d, w: 36, name: none, say: ()) = {
  let u = w / d.side
  let faint = 0.25pt + rule-grey.lighten(35%)
  box(width: w * 1mm + 4.4mm, height: w * 1mm + 4.2mm, {
    place(top + left, dx: 4.4mm, box(width: w * 1mm, height: w * 1mm, stroke: 0.9pt + ink, fill: white, clip: true, {
      for i in range(1, d.side) {
        place(top + left, dx: i * u * 1mm, line(angle: 90deg, length: w * 1mm, stroke: faint))
        place(top + left, dy: i * u * 1mm, line(length: w * 1mm, stroke: faint))
      }
      for (x, y, n, v) in d.runs { place(top + left, dx: x * u * 1mm, dy: y * u * 1mm, rect(width: u * 1mm, height: n * u * 1mm, fill: if v == 2 { ink } else { concrete })) }
      if name != none { place(top + right, dx: -1mm, dy: 1mm, dot(name)) }
      for (x, y, word) in say { place(top + left, dx: x * u * 1mm, dy: y * u * 1mm, box(fill: white, inset: (x: 0.6mm, y: 0.5mm), cond(word, weight: 700, size: 7.6pt, fill: c.deep))) }
    }))
    place(top + left, dy: w * 0.5mm - 7mm, box(width: 4mm, height: 14mm, align(center + horizon, rotate(-90deg, reflow: true, cond([pitch →], weight: 600, size: 7.2pt)))))
    place(bottom + left, dx: 4.4mm, box(width: w * 1mm, height: 3.4mm, align(center + bottom, cond([time →], weight: 600, size: 7.2pt))))
  })
}

// ---------- one of the three jobs: what comes with the sounds, a table, what becomes of it, and the name of the kind ----------
#let job(head, tab, body, kind, h: 76mm) = box(width: 100%, height: h, radius: 3pt, stroke: 0.9pt + ink, clip: true, {
  place(top + left, box(width: 100%, height: 6.6mm, fill: ink, inset: (x: 3mm), align(left + horizon, text(fill: white, size: 9.4pt, head))))
  place(top + left, dy: 6.6mm, block(width: 100%, inset: (x: 3mm, top: 2.2mm), { set text(size: 9.2pt); set par(leading: 0.5em, spacing: 0.62em); tab; v(0.6mm); body }))
  place(bottom + left, box(width: 100%, height: 7mm, fill: c.tint, stroke: (top: 0.9pt + ink), inset: (x: 3mm), align(left + horizon, text(weight: 700, size: 10pt, fill: c.deep, kind))))
})
// two rows that belong together: a clip at their right
#let clip-of(h) = box(width: 2.4mm, height: h, curve(stroke: 1.2pt + c.deep, curve.move((0mm, 0.5mm)), curve.line((1.8mm, 0.5mm)), curve.line((1.8mm, h - 0.5mm)), curve.line((0mm, h - 0.5mm))))

// the cut through Blk 31 in the first night: two floors heard it, and the ghost is off the list
#let on-the-list = (heard: (3, 4), box: 3, suspects: ("auntie", "child", "ghost", "pipe", "pump", "lift", "chair", "mortar"), out: ("ghost",))

#let pages = flat-pages[
#opener(
  before: (),
  story: [This is the first door of Blk 4. \ On the site, lesson A4.1.1 shows the kinds of learning in a greenhouse.],
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    For years people have scolded the Auntie for this noise, and she hears it too. So who is it? On its first night Kaypoh counts #D.one_night sounds. A box does not imagine things, so the ghost is off the list.
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) Nobody has knocked on a door yet to ask. What can Kaypoh do with the #D.one_night sounds? \ #pick[nothing yet] \ #pick[put alike ones together] \ #pick[say which ones come from the pipe]]
    })],
  side: {
    v(3.5mm)
    cut-of(on-the-list)
    v(1.2mm)
    text(size: 8.4pt, fill: soft-ink)[Kaypoh hangs in your own flat and keeps numbers.]
  })
#sec([Like this], [one ceiling, three jobs], note: [Knocks in one burst. Gap between the first two, in tenths of a second.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 3.6mm,
  job([*Names* come with the sounds],
    ruled((1fr, 1fr, 1.3fr), ([knocks], [gap], [maker]), D.named.map(((a, b, m)) => ([#a], [#b], strong(m))).flatten(), row-h: 4.7mm, lefts: (), size: 9.2pt),
    [On twelve mornings you two climb the stairs, greet, and ask: please, can you do that again? Now twelve sounds have a *maker*. Here are four.

      Kaypoh gives a new sound the maker of the sound that it is most like.],
    [Supervised learning]),
  job([*Nothing* comes with them],
    grid(columns: (1fr, 14.6mm), align: (left + top, left + top),
      ruled((1fr, 1fr), ([knocks], [gap]), D.heaps.flatten().map(x => [#x]), row-h: 4.7mm, lefts: (), size: 9.2pt),
      for (i, y) in (4.1mm, 13.5mm).enumerate() { place(top + left, dx: 0.4mm, dy: y, clip-of(8.5mm)); place(top + left, dx: 3.6mm, dy: y + 2.9mm, text(size: 8.6pt)[heap #(i + 1)]) }),
    [The #D.one_night sounds of the first night. Nobody has asked who made them. Here are four.

      Kaypoh puts alike ones together. It cannot say which heap is the pipe.],
    [Unsupervised learning]),
  job([*Points* come for what it did],
    ruled((13mm, 11mm, 1fr, 10.5mm), ([ear], [caught], [for nothing], [points]), (..D.nights.map(((e, a, b, p)) => (e, [#a], [#b], strong(num(p)))).flatten(), D.third.at(0), [#D.third.at(1)], [#D.third.at(2)], []), row-h: (4.7mm, 4.7mm, 6.4mm), size: 9.2pt),
    [To save its battery, Kaypoh sleeps until a sound is loud enough. How sharp should its ear be? It tries, one setting a night. A sound caught is a point. Waking up for nothing costs one.

      It keeps to what pays best.],
    [Reinforcement learning]))
#tint-note([Your turn])[Work out the points of the third night. Which ear does Kaypoh keep after that? #blank(w: 30mm)]

#page-end()
#sec([Like this], [two more names: who looks, and where it begins])
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    sound(D.pictures.example, w: 44, say: ((10.4, 3.2, [a knock]), (27.6, 25.4, [a hum])))
    block(width: 48mm, above: 1.2mm, { set text(size: 8.4pt, fill: soft-ink); set par(leading: 0.46em); [Three knocks, and the pump.] })
  },
  {
    set par(leading: 0.56em)
    [*Who decides what to look at?* Knocks and gap were our idea. A picture of the sound shows much more. Time runs to the right and pitch goes up, so a knock is an upright line and a hum is a level one. With #D.side by #D.side squares that makes #num(D.numbers) numbers. A network with many layers takes them all, and finds out by itself what matters. This is *deep learning*. It needs thousands of examples.

    *Where does it begin?* At nothing, or with a borrowed network, which has learned something else. One that knows photos can already see edges, lines and spots. To teach it further, with a few examples of your own, is *transfer learning*. A team in Korea did it with pictures of sounds. #D.ask.each of each kind were enough to name 95 in 100 rightly, in the homes where they were recorded.]
  })

#sec([Die die must know], [three questions, five names])
#let cell(body, name) = [#body \ #text(weight: 700, fill: c.deep, name)]
#block(width: 100%, { set text(size: 9.3pt); set par(leading: 0.5em)
  table(columns: (49mm, 1fr, 1fr, 1fr), inset: (x: 3mm, y: 1.9mm), align: left + horizon,
    stroke: (x, y) => (bottom: 0.6pt + rule-grey, top: if y == 0 { 0.9pt + ink } else { none }), fill: (x, y) => if x == 0 { c.tint } else { white },
    [*1* #h(1mm) What comes with the examples?], cell([the right answer, a *label*], [supervised]), cell([nothing], [unsupervised (UL)]), cell([points for what it did], [reinforcement (RL)]),
    [*2* #h(1mm) Who decides what to look at?], [people, who choose the columns], table.cell(colspan: 2, cell([a network with many layers], [deep (DL)])),
    [*3* #h(1mm) Where does it begin?], [at nothing], table.cell(colspan: 2, cell([with a network that has learned something else], [transfer (TL)]))) })
#v(-1mm)
#text(size: 9.6pt)[And before all three: can somebody write down the rule? Then the machine does not have to learn.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Do Kaypoh’s jobs by hand, with the tables of the worked example.
  #part("a", m: 1)[Name the maker: #D.new.at(0).at(0) knocks, gap #D.new.at(0).at(1) #blank(w: 26mm) #h(3mm) #D.new.at(1).at(0) knocks, gap #D.new.at(1).at(1) #blank(w: 26mm)]
  #part("b", m: 2)[One more sound without a maker has #D.more.at(0) knocks and a gap of #D.more.at(1). It joins heap #blank(w: 12mm) . \ “Then it is the pipe,” says the Auntie. How can she know that, when Kaypoh does not? #ln(1)]
  #part("c", m: 1)[Which jobs could Kaypoh do before your first visit? \ #pick[name the makers] #h(5mm) #pick[make heaps] #h(5mm) #pick[find the best ear]]
]

#Q(2, parts: true)[
  A visit takes #D.ask.visit minutes. So the #D.ask.have makers cost you #calc.round(D.ask.hours) hours on the stairs.
  #part("a", m: 2)[Let us say that a network which begins at nothing needs #num(D.ask.alone) sounds with a maker, and a borrowed one #D.ask.borrowed. Hours on the stairs: from nothing #blank(w: 20mm) #h(1mm) borrowed #blank(w: 20mm)]
  #part("b", m: 1)[How many visits do the heaps need? #blank(w: 22mm)]
  #part("c", m: 1)[Every night brings #D.one_night more sounds, for free. Why does Kaypoh not get better at naming makers? #ln(1)]
]

#page-end()
#Q(3, parts: true)[
  Two nights, two tricks of the gecko.
  #part("a", m: 2)[First it licks the makers off. What can Kaypoh still do with these twelve sounds, and what not any more? \ still: #blank(w: 62mm) #h(2mm) not any more: #rest]
  #part("b", m: 1)[Then it pays a point for each time Kaypoh wakes up. Which ear pays best now? #rest]
  #part("c", m: 1)[Did Kaypoh make a mistake? Say why, or why not. #rest]
]

#land(2)
#Q(4, parts: true)[
  Six more wishes for the box. For some, a written rule will do. The others it has to learn.
  #table-part("a", m: 3, ruled((7mm, 1fr, 22mm, 22mm), ([], [the wish], [a rule will do], [it has to learn]),
    ([beep when the battery is below 10%], [say whether a chair was pushed in or a nail went into a wall], [tell by the sound whether it rains or somebody showers], [count the sounds between midnight and one o’clock], [say from the sound how old a pipe is], [sleep from 6 in the morning to 10 in the evening]).enumerate().map(((i, x)) => (strong(str(i + 1)), x, tick-box, tick-box)).flatten(), lefts: (1,), row-h: 5.4mm))
  #part("b", m: 1)[Take one wish that the box has to learn. Why can nobody write down the rule for it? #ln(1)]
]
#Q(5)[
  Make four wishes into orders for a machine. What comes out is a *name*, a *number*, *heaps* or a *move*, each once. What comes with the examples is the *right answer*, *nothing* or *points*.
  #block(above: 0.6em, below: 0.3em, ruled((62mm, 38mm, 22mm, 1fr), ([the Auntie’s wish], [goes in], [comes out], [comes with the examples]),
    (([Which nights are like each other?], [the knocks of each hour]), ([Is this the pump, or the lift?], [one sound]), ([Where should the empty lift wait, so that nobody stands there long?], [the hour, and where it is]), ([How many knocks will there be tonight?], [rain, and the water used])).map(((a, b)) => (a, b, [], [])).flatten(), lefts: (0, 1), row-h: (7.4mm, 7.4mm, 9.6mm, 7.4mm), size: 9.1pt))
]

#Q(6, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top),
    [Two more sounds, as pictures of #D.side by #D.side squares.
      #part("a", m: 2)[Read them. One mark for each. \ P: #blank(w: 13mm) knocks, a hum? #blank(w: 15mm) \ Q: #blank(w: 13mm) knocks, a hum? #blank(w: 15mm)]],
    move(dx: 9mm, grid(columns: (auto, auto), column-gutter: 2.4mm, sound(D.pictures.P, w: 33, name: "P"), sound(D.pictures.Q, w: 33, name: "Q"))))
  #part("b", m: 2)[Who chose to count knocks and gaps? Who chooses what to look at in the pictures? #ln(1)]
  #part("c", m: 1)[Why are twelve pictures too few for a network that begins at nothing? #ln(1)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  In a port, customs officers open a container of planks. The papers name one kind of wood. Is it true? Some kinds are protected, and few people can tell them apart with a magnifying glass. A team took about 2,300 pictures of ten kinds, and experts named each one. Then it taught a network further with them. This network has many layers, and had learned from photos of everyday things.
  #part("a", m: 2)[Which of the five names fit this network? Tick all that do. \ #pick[supervised] #h(3mm) #pick[unsupervised] #h(3mm) #pick[reinforcement] #h(3mm) #pick[deep] #h(3mm) #pick[transfer]]
  #part("b", m: 2)[What did the network know before, and what did it not know at all? #ln(2)]
  #part("c", m: 1)[Another network has learned from millions of sentences which word comes next. Why does the team not borrow that one? #ln(1)]
]
#let slip(l, body, turn: 0deg) = rotate(turn, box(width: 38.5mm, height: 13mm, fill: white, stroke: 0.8pt + ink, radius: 1mm, inset: (left: 7.4mm, right: 1.6mm, y: 1.6mm), { place(top + left, dx: -6.2mm, dy: -0.2mm, dot(l)); set text(size: 8pt); set par(leading: 0.42em); body }))
#Q(8, parts: true)[
  The day after a match, four machines in a football stadium print a slip each.
  #block(above: 0.6em, below: 0.6em, grid(columns: 4, column-gutter: 1fr,
    slip("A", mono(size: 7.8pt)[Row K, seat 14: \ broken (93%)], turn: -0.8deg),
    slip("B", [#mono(size: 7.8pt)[Group 3: \ 4,120 visitors] \ #hand(size: 8.6pt)[early, eat twice]], turn: 0.5deg),
    slip("C", mono(size: 7.8pt)[On Saturday: \ 18,400 visitors], turn: -0.4deg),
    slip("D", mono(size: 7.8pt)[Mower: turn left. \ Points: 86], turn: 0.7deg)))
  #table-part("a", m: 4, ruled((9mm, 1fr, 1fr), ([slip], [one example that the machine may have learned from], [what came with this example]),
    ("A", "B", "C", "D").map(l => (strong(l), [], [])).flatten(), lefts: (), row-h: 7.2mm))
  #part("b", m: 1)[Who wrote the words in pen on slip B, and why not the machine? #rest]
]

#Q(9, parts: true)[
  An office looks after 300 dams, and has two wishes.
  #block(above: 0.6em, below: 0.5em, grid(columns: (1fr, 1fr), column-gutter: 5mm,
    ..(("P", [Which dam will need a repair this year?], [Three numbers for each dam: its age, its height, and how much water gets through it in a day. And which ones were repaired.]),
      ("Q", [Is there a crack in this photo?], [Two million photos of concrete. On each of them people have marked the cracks.])).map(((l, a, b)) => block(width: 100%, height: 20.4mm, stroke: 0.7pt + ink, radius: 3pt, inset: (x: 3mm, y: 2mm), { set text(size: 9.3pt); set par(leading: 0.48em); [#dot(l) #h(1mm) *#a* \ #b] }))))
  #part("a", m: 2)[For which wish do you take deep learning? #h(2mm) #pick[P] #h(2mm) #pick[Q] #h(3mm) Give two reasons. #ln(2)]
  #part("b", m: 2)[“Why is our dam on the list?” asks the mayor of the village below it. For which wish is the answer easier to explain? Say why. #ln(2)]
]
#page-end()
#Q(10)[
  Six machines at work. Write the letter of each name once. What came with the examples: the right answer, nothing or points?
  #block(above: 0.5em, below: 0.4em, { set text(size: 8.9pt); set par(leading: 0.5em); grid(columns: (auto, auto, auto), column-gutter: 1fr, row-gutter: 1.6mm,
    ..([market basket analysis], [medical imaging diagnostics], [natural language processing], [object detection and classification], [robotics navigation], [sentiment analysis]).enumerate().map(((i, x)) => grid(columns: 2, column-gutter: 1.4mm, align: horizon, dot("ABCDEF".at(i)), x))) })
  #block(above: 0.5em, below: 0.3em, ruled((1fr, 12mm, 36mm), ([what it does], [letter], [came with the examples]),
    ([It puts a Tamil letter into Malay. It learned from pages that exist in both languages.],
      [The till of a petrol station finds that people who buy ice at night buy charcoal too. Nobody told it what to look for.],
      [A robot boat finds its way between rocks. Each bump costs it 10.],
      [It looks at a drop of blood and says: malaria, or not. Doctors had named the cells in old pictures.],
      [A concert is called off, and 4,000 messages come in. How many are angry? People had sorted 500 old ones.],
      [In a satellite picture it draws a box round each ship and writes “ferry” or “tanker”. In old pictures people had drawn such boxes.]).map(x => (x, [], [])).flatten(), lefts: (0,), row-h: 8.6mm, size: 9pt))
]

#land(4)
#Q(11, parts: true)[
  A hundred years ago, many people who had come to Singapore for work could not write. A letter writer wrote home to China for them, and the letter carried money. Such a letter is called a *qiaopi*. An archive has 40,000 of them, and four jobs for its computers.
  #block(above: 0.5em, below: 0.4em, { set text(size: 9.3pt); set par(leading: 0.5em); grid(columns: (6mm, 1fr), row-gutter: 1.7mm, ..(
    [A robot arm lifts one sheet after the other from a pile. It gets 1 point for a sheet, and loses 20 for a tear.],
    [Which letters come from the same hand? Nobody knows who wrote them, or how many letter writers there were.],
    [A network is to type out the handwriting. Volunteers have typed out 2,000 lines for it. Before that, it has learned from a million lines of modern handwriting.],
    [The letters are put in order by the year that stands in the list of the archive.]).enumerate().map(((i, x)) => (strong(str(i + 1)), x)).flatten()) })
  #part("a", m: 2)[Define the term “supervised learning”. #lines(2, gap: 6.4mm)]
  #part("b", m: 4)[Identify the type of machine learning for job 1 and for job 2. Give a reason for each. #lines(4, gap: 6.4mm)]
  #part("c", m: 3)[Explain why the archive does not let the network begin at nothing in job 3. #lines(3, gap: 6.4mm)]
  #part("d", m: 2)[Outline why deep learning suits job 3 better than rules that a person writes. #lines(2, gap: 6.4mm)]
  #part("e", m: 1)[State why job 4 needs no machine learning. #lines(1, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [One box, three points of view. Knock on at least two doors.])
#K(2)[“Make me a thing that tells me who it is,” says the Auntie. \ What must she bring you before you can begin? #rest \ She brings eleven pipes and one person. What will the thing nearly always say? #rest \ A sound is like none of the twelve. What should it say? #rest]
#K(8)[“It learns, so it understands.” \ What do you and Kaypoh both do when you learn? #rest \ Two knocks, gap 8: a person, says Kaypoh. It was two slippers. What do you know now that it does not? #rest \ Finish the sentence. It learns, but #rest]
#K(9)[Twelve visits. At one door somebody was shy and said: “That was the pipe.” It was not. \ What does Kaypoh learn from this answer? #rest \ Can it find out by itself that the answer was not true? Why? #rest \ How can you two make such an answer do less harm? #rest]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([Unsupervised means that nobody is watching.], [Points tell a machine the right move.], [Deep learning is a fourth kind beside the three.], line-gap: 7.4mm, gap: 1.5em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Describe* a kind of learning in three steps: what goes in, what comes with it, what comes out.],
      [*Distinguish* wants both sides of one point: “With labels …, without labels …”],
      [One machine can have several names. Ask the three questions, one after the other.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      On the stairs between floors 3 and 4: \ “I was on my way up, to ask about the marbles.” \ “And I was on my way down.”
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.2")[`if loud >= 42:` wakes Kaypoh up. Who chose the 42? And who finds the best ear in the third job? \ #blank(w: 72mm)]
    v(0.6mm)
    M("B1.1.2")[We keep two numbers of a sound. Name one thing that we left out, and say when it would help. \ #blank(w: 72mm)]
    v(0.6mm)
    M("A1.2.2")[1,000 pictures of sounds, each with #D.side by #D.side squares and one byte for a square. How many bytes? #blank(w: 30mm)]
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
#next-door-line[Who does the sums for Kaypoh, and where?]
]

#let key = keyplan(
  doors-note: [The other seven open in the other flats of this block.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the three rounds (below), the guess, the worked example, Landing 1.
      + Lesson 2: Landing 2 and question 7.
      + Homework: questions 8 to 10, and one door.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [three rounds, before the guess])[Twelve small things on a desk. *Names:* hold up four and say “A” or “B”, by a secret rule. The class names the rest. *Nothing:* a pair makes heaps, and the class guesses what they are. *Points:* one of you goes out, and the others agree on a move. Whoever comes back hears only “plus one” or “minus one”.]
    kp([Also can], [more than one right answer])[Question 8(a): any example that could lead to the slip. At the doors, the marks are for the reason.]
    kp([Two speeds], [same flat])[*More time:* cover two of the three tables, and say what comes with the third. \ *Flying:* make two heaps, and climb the stairs for one sound of each. What may go wrong?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
