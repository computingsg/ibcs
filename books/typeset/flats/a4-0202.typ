// Blk 4 #02-02: Feature selection. Its plan is blueprint/maps/a4-0202.json. Its tables come from code/make_a4_0202_data.py,
// which reads the rows of Blk 4 (code/knocks.json) with code/choose_columns.py.
// Places to write are left empty here, and answers are not kept here.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.2.2", compact: true)
#let D = json("../gen/a4-0202.json")
#let c = F.colour

#let num(n) = { let s = str(n); if n >= 1000 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a pipe or a person, with the sign that the two have in every drawing of this block
#let who(kind) = [#box(baseline: 0.55mm, ln-sign(kind, c, s: 0.85)) #h(0.6mm) #kind]
// how many sounds there are for each value of a column. cut: a thick rule after so many values, and what each side then says
#let counted(d, w: 7.4mm, cut: none, size: 9.2pt, foot: (), wrong: ()) = {
  set text(size: size)
  let n = d.values.len()
  let edge = (x, y) => if cut != none and x == cut + 1 { 1.8pt + c.deep } else { none }
  table(columns: (17mm,) + (w,) * n, rows: 5.2mm, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 2.6pt, y: 1.6pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: edge(x, y)),
    ..thead(d.name, ..d.values.map(v => [#v])),
    who("pipe"), ..d.pipe.enumerate().map(((i, v)) => table.cell(fill: if i in wrong { c.tint } else { none }, if i in wrong { strong[#v] } else { [#v] })), who("person"), ..d.person.map(v => [#v]), ..foot)
}
// three facts side by side, each with its first words in bold
#let facts(h, cols, ..items) = grid(columns: cols, column-gutter: 4mm, ..items.pos().map(body => block(width: 100%, height: h, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); #body]))
// what a program wrote down while it ran, in a frame with a name
#let log-of(name, list, w: 100%, h: 30.6mm) = block(width: w, height: h, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond(upper(name), weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  block(width: 100%, inset: (x: 6pt, top: 5pt), above: 0pt, { set par(leading: 0.5em); text(size: 7.9pt / 0.848, raw(list.join("\n"))) })
})
// the block in which the lamps are on where somebody wrote a line into the log
#let lamps = (lit: (3, 4, 5, 7, 9, 10, 12), suspects: ("auntie", "child", "ghost", "pipe", "pump", "lift", "chair", "mortar"), out: ("ghost",))

#let pages = flat-pages[
#opener(
  before: (("A4.2.1", [values that are clean]),),
  story: [On the site, lesson A4.2.2 picks the columns for the price of a used car.],
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    Kaypoh keeps five numbers for each sound: knocks, gap, loudness, hour and floor. Each of them costs a sensor, memory or somebody’s work. Which ones tell a pipe from a person, and which only take up room?
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) “Take the loudness,” says your cousin. “People are louder than pipes.” Whoever always says “pipe” is wrong for #D.example.always of the #D.table.len() sounds below. Kaypoh looks at the loudness only, with the best limit that there is. How many mistakes are left? \ #pick[0 or 1] #h(6mm) #pick[2 or 3] #h(6mm) #pick[4 or 5]]
    })],
  side: {
    v(3.5mm)
    cut-of(lamps)
  })
#sec([Like this], [one column, one cut], note: [Twelve sounds, and what your visits found.])
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: left + top,
  {
    ruled((9mm, 12.5mm, 10mm, 15mm, 10mm, 10.5mm, 18mm), ([no.], [knocks], [gap], [loudness], [hour], [floor], [maker]),
      D.table.map(r => r.slice(0, 6).map(v => [#v]) + (who(r.at(6)),)).flatten(), row-h: 4.6mm, lefts: (6,), size: 9.1pt)
    block(width: 85mm, above: 1.4mm, { set text(size: 8.2pt, fill: soft-ink); set par(leading: 0.46em); [Gap in tenths of a second. Loudness in decibels at the ceiling. Hour: whole hours after ten in the evening. Floor: where it was heard. Made for this book, not measured.] })
  },
  {
    set text(size: 9.6pt)
    set par(leading: 0.56em)
    [A column that a machine learns from is called a *feature*. To see what one is worth, cut it once: #box[“#D.example.cut knocks or more?”]]
    counted(D.shown, w: 6.9mm, cut: D.example.left, wrong: D.shown.pipe.enumerate().filter(((i, v)) => i < D.example.left and v > 0).map(x => x.at(0)), foot: (
      [it says], table.cell(colspan: D.example.left, who("person")), table.cell(colspan: D.shown.values.len() - D.example.left, who("pipe")),
      [mistakes], table.cell(colspan: D.example.left)[1 + 1], table.cell(colspan: D.shown.values.len() - D.example.left)[0]))
    [Each side gets the maker that most of its sounds have. The others on that side are mistakes. Here that makes #D.example.mistakes, and no other cut through the knocks makes fewer. Through the loudness the best cut is “#D.example.loud_cut or more”, and #D.example.loud_mistakes~mistakes are left.

    To choose columns is called *feature selection*. A *filter method* gives each column a score by itself, before any model is built, and keeps the best ones.]
  })
#tint-note([Your turn])[Cut the knocks at “#D.example.turn or more”. How many mistakes are there now? #blank(w: 22mm)]
#v(1mm)
#M("B1.1.2")[You leave out every column that does not matter for the question. Which word of computational thinking is this? #blank(w: 40mm)]

#page-end()
#sec([Die die must know], [three ways of choosing])
#facts(25mm, (1fr, 1fr, 1fr),
  [*A filter method* scores each column by itself and builds no model for it. It is fast. It does not see what columns do together.],
  [*A wrapper method* builds a model for every set of columns that it tries, counts the mistakes, and keeps the best set. It is slow, and its choice fits this kind of model.],
  [*With an embedded method* the model chooses while it learns. A decision tree asks about some columns and never about the others.])

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Here the twelve sounds are counted for two more columns. Find the best cut through each one. If two cuts are equally good, write either.
  #block(above: 0.7em, below: 0.6em, grid(columns: (auto, auto), column-gutter: 8mm, counted(D.one.gap, w: 7.6mm), counted(D.one.hour, w: 7.6mm)))
  #part("a", m: 2)[The gap: “#blank(w: 14mm) or more” makes #blank(w: 14mm) mistakes.]
  #part("b", m: 2)[The hour: “#blank(w: 14mm) or more” makes #blank(w: 14mm) mistakes.]
  #part("c", m: 1)[The best cut through the floor makes #D.one.floor mistakes. The filter may keep two of the five columns. Which ones? #rest]
]
#Q(2, parts: true)[
  A wrapper starts with no column and goes round by round.
  #block(above: 0.55em, below: 0.55em, { set text(size: 9.7pt); set par(leading: 0.5em); grid(columns: (6mm, 1fr), row-gutter: 1.7mm, ..(
    [It tries every column that is left: it adds this one, builds a model and counts the mistakes.],
    [It keeps the column with the fewest mistakes, and at a tie the first one in the table of the sounds.],
    [When a round has made nothing better, it stops and stays with what it had before this round.]).enumerate().map(((i, x)) => (strong(str(i + 1)), x)).flatten()) })
  Each model is a tree with at most two questions. With a single column the second question does not help, so there the mistakes are those of the best cut.
  #block(above: 0.7em, below: 0.3em, grid(columns: (43mm, 51mm, 1fr), column-gutter: 4mm, align: left + top,
    ruled((1fr, 15mm), ([two columns], [mistakes]), D.two.map(((a, b)) => (a, [#b])).flatten(), row-h: 4.8mm, size: 9pt),
    ruled((1fr, 15mm), ([three columns], [mistakes]), D.three.map(((a, b)) => (a, [#b])).flatten(), row-h: 4.8mm, size: 9pt),
    {
      part("a", m: 1)[Round 1: it keeps #rest]
      part("b", m: 1)[Round 2: it adds #rest \ Mistakes left: #blank(w: 12mm)]
      part("c", m: 1)[Round 3: what happens? \ #rest \ #rest]
      part("d", m: 1)[Models built in the three rounds: #blank(w: 14mm)]
    }))
  #part("e", m: 1)[Another program tries every set of one, two, three, four or five columns. How many models does it build? #blank(w: 18mm)]
]
#sec([Lobang], [exam tips])
#{
  set text(size: 9.6pt)
  list(
    [Filter or wrapper? Ask one question: is a model built for every try?],
    [*Calculate* the models round by round, and write the sum before its result.],
    [*Discuss* wants reasons from the case, for and against, and then your judgement.])
}

#page-end()
#land(2)
#Q(3, parts: true)[
  A bigger box keeps #D.ask.columns numbers for each sound. Its filter scores the #D.ask.columns columns and keeps #D.ask.keeps, and the box learns from these #D.ask.keeps. Its wrapper adds one column in each round, as in question 2. It keeps #D.ask.keeps and stops after round #D.ask.rounds.
  #part("a", m: 2)[How many models are built in all? Filter: #blank(w: 18mm) #h(3mm) Wrapper: #blank(w: 18mm)]
  #part("b", m: 1)[One model takes a minute. How long does the wrapper take? #blank(w: 12mm) hours #blank(w: 12mm) minutes]
  #part("c", m: 1)[Next week you want another kind of model. Which of the two has to choose its columns again, and why? #ln(1)]
]
#Q(4)[
  Kaypoh has to name the maker before anybody climbs the stairs. Four people want to give it a sixth column. Can or not? Give a reason each time.
  #block(above: 0.6em, below: 0.3em, ruled((66mm, 10mm, 12mm, 1fr), ([the sixth column], [can], [cannot], [because]),
    ([what your visit found], [whether the pump on the roof hums at that moment], [the name of the family that lives above], [how much colder or warmer it got in the last hour]).map(x => (x, tick-box, tick-box, [])).flatten(), lefts: (0, 3), row-h: 9.6mm, size: 9.3pt))
]
#Q(5, parts: true)[
  By accident the filter also gets the first column of the table of the sounds, “no.”. It finds one cut without a single mistake.
  #part("a", m: 1)[Where is this cut? “#blank(w: 14mm) or more”]
  #part("b", m: 1)[Why does this number tell the maker so well? #ln(1)]
  #part("c", m: 1)[Sounds 13, 14 and 15 come in. What does this model say about each of them? #rest]
  #part("d", m: 1)[Describe a test that shows what the column is worth. #ln(1)]
]
#Q(6, parts: true)[
  Two more programs say only how many models they have built.
  #part("a", m: 2)[One adds a column in each round. It kept #D.ask.keeps and stopped after round #D.ask.rounds, with #D.ask.models models. How many columns could it choose from? Show your working. #ln(1)]
  #part("b", m: 1)[The other tried every set of columns, and that made #D.ask.every models. How many columns did it have? #blank(w: 18mm)]
]
#v(1mm)
#M("B2.4.1")[A program tries every set of columns. Now it gets one column more. Its work #h(1mm) #pick[grows by one model] #h(2mm) #pick[about doubles] #h(2mm) #pick[grows four times as large]]

#page-end()
#land(3)
#let tick = text(font: "Fira Sans", weight: 700, size: 9.4pt)[✓]
#Q(7, parts: true)[
  Who gets off at the next stop and leaves a seat? On eight evenings you watched one person. The rule: this person gets off if at least one of the signs that you chose is there.
  #block(above: 0.7em, below: 0.3em, grid(columns: (82mm, 1fr), column-gutter: 5mm, align: left + top,
    {
      ruled((14mm, 12mm, 11mm, 15mm, 17mm, 1fr), ([evening], ..D.signs.map(s => [#s]), [got off]),
        D.train.enumerate().map(((i, (seen, off))) => ([#(i + 1)], ..seen.map(s => if s { tick } else { [] }), if off [yes] else [no])).flatten(), row-h: 4.9mm, lefts: (), size: 9.1pt)
      block(above: 1.4mm, { set text(size: 8.4pt, fill: soft-ink); set par(leading: 0.46em); [Phone: puts it away. Bag: closes it. Looks up: at the sign with the stops. Earphones: takes them out.] })
    },
    {
      part("a", m: 2)[Take one sign alone. How many evenings does the rule get wrong? \ phone #blank(w: 9mm) #h(1mm) bag #blank(w: 9mm) \ looks up #blank(w: 9mm) #h(1mm) earphones #blank(w: 9mm)]
      part("b", m: 1)[You wanted to try every pair. The gecko switched that off, so only a filter ran. It took the two best signs: #rest \ Their mistakes together: #blank(w: 9mm)]
    }))
  #part("c", m: 1)[Name a pair that makes fewer mistakes. #rest Its mistakes: #blank(w: 9mm)]
  #part("d", m: 1)[What did the filter not see? #rest]
]
#Q(8, parts: true)[
  A lamp learns which light somebody likes. A chair learns when somebody sits crooked. A collar learns what the dog is doing. Each one chose its columns by itself and left a log.
  #block(above: 0.7em, below: 0.6em, grid(columns: (43mm, 1fr, 47mm), column-gutter: 3mm, log-of("the lamp", D.logs.lamp), log-of("the chair", D.logs.chair), log-of("the collar", D.logs.collar)))
  Each `learn` builds one model. The collar multiplies each column by its weight and adds up.
  #part("a", m: 2)[Filter, wrapper or embedded method? #h(2mm) lamp #blank(w: 22mm) #h(1mm) chair #blank(w: 22mm) #h(1mm) collar #rest]
  #part("b", m: 2)[How many models did each one build? #h(2mm) lamp #blank(w: 14mm) #h(1mm) chair #blank(w: 14mm) #h(1mm) collar #blank(w: 14mm)]
  #part("c", m: 1)[The next collar is to be cheaper. What do the two zeros tell the people who build it? #ln(1)]
]
#Q(9, parts: true)[
  Two bar magnets lie on a table. You write down which poles face each other, and what they do.
  #block(above: 0.7em, below: 0.3em, grid(columns: (auto, 1fr), column-gutter: 7mm, align: left + top,
    ruled((20mm,) + (11.5mm,) * 4, ([left pole], ..D.magnets.map(m => [#m.at(0)])), ([right pole], ..D.magnets.map(m => [#m.at(1)]), [they], ..D.magnets.map(m => [#m.at(2)])), row-h: 5.6mm),
    part("a", m: 1)[A rule may look at one pole only. How few mistakes can it make in the four cases? \ left pole only #blank(w: 11mm) #h(2mm) right pole only #blank(w: 11mm)]))
  #part("b", m: 1)[What does a filter do with these two columns, and why? #rest]
  #part("c", m: 1)[Write a rule that looks at both poles and is never wrong. #rest]
  #part("d", m: 2)[Make one new column out of the two, so that a single question is enough. \ Its four values, in the order of the table: #box[#blank(w: 17mm) #blank(w: 17mm) #blank(w: 17mm) #blank(w: 17mm)] \ The question: #rest]
]

#page-end()
#Q(10, parts: true)[
  Hungry, or something else? A babysitter wrote down four signs for twenty cries of a baby, and later whether it had been hungry. *A* the last milk was more than two hours ago · *B* it turns its head from side to side · *C* it sucks its fist · *D* it cries louder and louder. Here are the mistakes for each set of signs.
  #block(above: 0.7em, below: 0.6em, { set text(size: 9pt); table(columns: (1fr,) * D.cries.len(), align: center + horizon, inset: (x: 1pt, y: 2.6pt), stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }), ..thead(..D.cries.map(x => x.at(0))), ..D.cries.map(x => [#x.at(1)])) })
  #part("a", m: 1)[A wrapper adds one sign in each round, as in question 2. Which signs does it keep? #rest]
  #part("b", m: 2)[“Like that also can?” says the other babysitter, and starts with all four. In each round one sign goes: the one whose loss leaves the fewest mistakes, and at a tie the one that stands first. It stops when every loss would bring more mistakes. Which signs are left? Show your rounds. #ln(2)]
  #part("c", m: 2)[Tonight somebody new looks after the baby. Which of the two sets do you give to this person, and why? Name a case in which the other set is better. #ln(2)]
]

#land(4)
#Q(11, parts: true)[
  A car insurer has #num(D.contracts) old contracts. A model is to say how likely a new customer is to have an accident in the next year, and the price follows from that. The columns: age · kilometres driven in a year · man or woman · occupation · colour of the car · number of the contract · cost of the repair after the accident.
  #part("a", m: 1)[Identify the column that nobody knows when a new contract is signed. #rest]
  #part("b", m: 2)[Describe how a filter method would choose among the columns. #lines(2, gap: 6.4mm)]
  #part("c", m: 2)[A wrapper method starts with no column and adds one in each round. It can choose from all seven columns and stops after the fourth round. Calculate how many models it has built. #lines(1, gap: 6.4mm)]
  #part("d", m: 4)[Explain one advantage and one disadvantage of a wrapper method compared with a filter method. #lines(4, gap: 6.4mm)]
  #part("e", m: 3)[In the European Union the price may not depend on whether a customer is a man or a woman. The insurer deletes this column and keeps the occupation. In its contracts 92 of 100 nurses are women, and 97 of 100 roofers are men. Discuss whether deleting the column is enough. #lines(3, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [One table, three points of view. Knock on at least two doors.])
#K(5)[A firm wants to build #num(D.boss.boxes) boxes like Kaypoh, which keep knocks and gap. A sensor for the loudness adds \$#D.boss.dollars to each box. \ What does it add for all boxes together? #blank(w: 30mm) \ Look at the two tables of question 2. Can it pay off? Why? #rest \ The firm gets the sensor for nothing. Name one thing that still costs more with a third column. \ #rest]
#K(6)[“One more column,” somebody says: “how often people have complained about the flat above.” \ What does a high number say, and what does it not say? #rest \ Each time the model says “person”, somebody complains again. What happens to this column, and to the next answer of the model? #rest \ “But with this column it makes fewer mistakes!” Answer in one sentence. \ #rest]
#K(9)[For each of the twelve sounds you toss a coin, and heads or tails go into a new column. There are #num(D.coins.all) such columns, and #D.coins.good of them make #D.example.mistakes mistakes or fewer, as few as the knocks. \ You make #D.coins.tried coin columns. About how many of them are as good as the knocks? #blank(w: 20mm) \ “We tried #D.coins.tried new columns and found some that are as good as the knocks!” What do you say? \ #rest \ Somebody shows you one column that makes a single mistake. What do you ask before you trust it? \ #rest]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([The more columns, the better the model.], [The two best columns make the best pair.], [A column without a single mistake is the one to keep.], line-gap: 7.4mm, gap: 1.5em)
    sec([Letterbox], [one more letter])
    M("A3.3.4")[The twelve sounds stand in a table `Sound`. What does this query give? #blank(w: 16mm) \ #v(0.5mm) #text(size: 8.4pt / 0.848, raw("SELECT COUNT(*) FROM Sound\nWHERE knocks >= 7 AND maker = 'person';"))]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.6pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(4mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      Kaypoh also wants to know the hour, the floor and how loud it was. \ “That is why it has this name,” says the Auntie.
    ]
  })

#v(1fr)
#next-door-line[“Give it everything,” says the Auntie.]
]

#let key = keyplan(
  doors-note: [The other seven open on this level and on Level 3.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the game with a friend (below), the guess, the worked example, Landing 1.
      + Lesson 2: Landing 2 and question 7.
      + Homework: questions 8 to 10, and one door.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [before the guess])[Who in the class likes to get up early? Each pair thinks of three yes-or-no questions that do not ask for it, and puts them to ten others. Then it strikes out one question after the other. Which one could go without doing harm?]
    kp([Also can], [more than one right answer])[Question 1(a): a cut may lie anywhere between two values, and two cuts are equally good. Question 10(c): either set, with a reason for it. \ *The score.* The mistakes of one cut are one way to score a column. Others are its correlation with the label, or a chi-squared test.]
    kp([Two speeds], [same flat])[*More time:* write each set of question 2 on a slip, and turn over the slips that are out. \ *Flying:* in question 10, change one number so that both ways end with the same signs.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
