// Blk 3 #02-02: Entity relationship diagrams. Its plan is blueprint/maps/a3-0202.json. Its diagrams and its cases come from
// code/make_a3_0202_data.py, which checks the lines of the book against the rows of the cards (code/cards.json).
#import "../tables.typ": *
#import "../flat.typ": *   // after the kit of the tables, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.2.2")
#let D = json("../gen/a3-0202.json")
#let c = F.colour

#let mono(x) = box(text(font: "Fira Mono", size: 8.6pt, x))
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
#let ticks(n) = (tick-box,) * n
#let empty(n) = ([],) * n
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 5mm, lefts: (0,)) = { set text(size: 9.3pt); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table or a drawing: its letter stands beside the head, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// a drawing as wide as the page: it goes out to the left, under the number of the question
#let wide(body) = block(above: 0.6em, below: 0.6em, width: 100%, move(dx: -8.9mm, box(width: 178mm, body)))
#let fact(a, b) = block(width: 100%, height: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.52em); *#a* #b]

#let pages = flat-pages[
#opener(
  before: (("A3.1.1", [why more than one table?]),),
  story: [The site draws a library, in lesson A3.2.2.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    Paati has come without a card. “A collector is somebody with cards”, says the other helper, “so she waits.” This week you draw the plan. A line leads from people to copies, and one small sign on this line decides about Paati.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  [ \ How many copies must a collector have at the least, so that Paati can stand in the book? #blank(w: 14mm) \
    At which end of the line stands the sign that says so? #h(2mm) #pick[at #mono("Collector")] #h(4mm) #pick[at #mono("Copy")]]
})

#sec([Like this], [ask twice, once from each end])
#ruled((25mm, 35mm, 35mm, 45mm, 1fr), ([begin with], [ask], [at least], [at most], [so you draw]), (
  [one collector], [How many copies?], [0: Paati has none], [many: one Uncle has three], [a ring and toes, *at #mono("Copy")*],
  [one copy], [How many collectors?], [1: it is somebody’s], [1: it lies in one hand], [two bars, *at #mono("Collector")*]), row-h: 5.8mm, lefts: (0, 1, 2, 3, 4))
#v(1.5mm)
#grid(columns: (99mm, 1fr), column-gutter: 5mm, align: (left + horizon, left + horizon),
  er(D.line),
  [So you read the sign at the *far end*. The part that touches the box says how many at the most. This is the *cardinality*. The part behind it says none or one at the least. This is the *modality*, or optionality.])
#v(1.5mm)
In words: one collector has none or many copies, and one copy belongs to one and only one collector.

#sec([Die die must know], [the four signs])
A bar is one, a ring is none, and toes are many. Because of the toes, the notation is called *crow’s foot*.
#v(1mm)
#grid(columns: (1fr, 1fr), column-gutter: 6mm, row-gutter: 3.4mm,
  ..D.signs.map(s => grid(columns: (55mm, 1fr), column-gutter: 1.5mm, align: horizon, er(s.line), strong(s.words))))
#v(0.6mm)
#tint-note([Your turn])[#grid(columns: (1fr, auto), column-gutter: 4mm, align: horizon,
  [The organizer thinks of a series before its first card is drawn. Later the series has many cards. Draw the sign at #mono("Card").], er(D.turn))]

#page-end()
#grid(columns: (1fr, 1fr, 1fr), rows: 17mm, column-gutter: 3mm,
  fact([Entity:], [a kind of thing that gets a box: collector, card, copy. Each has a key.]),
  fact([Relationship:], [a line between two boxes, with a verb. It is two sentences, one from each end.]),
  fact([Many at both ends:], [no column can hold that. A table in the middle takes the line apart, as #mono("Want") does.]))
#v(0.5mm)
#align(center, er(D.book))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The *ER diagram* above is the plan of the whole book. A row of #mono("Want") is a wish. Fill in numbers, or the word many.
  #table-part("a", m: 3, ruled((40mm, 24mm, 24mm, 1fr), ([], [at least], [at most], []), D.q1.map(((a, b)) => (a, ..empty(2), b)).flatten(), row-h: 5.6mm, lefts: (0, 3)))
  #part("b", m: 1)[Look at all five lines. At which end is the foreign key? #h(1mm) #pick[at the two bars] #h(3mm) #pick[at the toes]]
]
#Q(2, parts: true)[
  These five sentences are all true today. Which of them does the drawing promise for every day?
  #table-part("a", m: 3, ruled((1fr, 22mm, 22mm), ([], [every day], [only today]), D.q2.map(s => (s, ..ticks(2))).flatten()))
  #part("b", m: 1)[Choose one that is true only today. What has to happen so that it is true no longer? #ln(1)]
]
#Q(3, parts: true)[
  From people to cards there are two ways: over #mono("Copy") and over #mono("Want").
  #part("a", m: 2)[The Uncle in Blk 21 has two copies of the gecko. Could #mono("Want") also hold his wish for a gecko twice? Explain with the primary keys. #lines(2, gap: 6.4mm)]
  #table-part("b", m: 2, ruled((1fr, 22mm, 22mm, 22mm), ([In how many rows does Paati’s number stand?], mono("Collector"), mono("Copy"), mono("Want")), D.q3.map(s => (s, ..empty(3))).flatten(), row-h: 5.6mm))
]

#page-end()
#land(2)
#Q(4, parts: false)[
  The organizer adds two rules. Each card was drawn by one artist. An artist comes into the book only with a first card, and can draw many. Some cards have a story. No card has two, and each story belongs to one card. Draw the four signs.
  #v(1mm)
  #er(D.q4)
]
#Q(5, parts: true)[
  Here is the line of the worked example once more. All its signs are there.
  #v(0.5mm)
  #er(D.q5)
  #part("a", m: 2)[Read it aloud from both ends, and write the two sentences. #lines(2, gap: 6.4mm)]
  #part("b", m: 1)[The Uncle in Blk 21 has the copies 101, 102 and 104. Does this drawing allow it? Give the reason. #ln(1)]
  #part("c", m: 2)[Your rule from question 1 says where a foreign key stands. In which table would it stand here, and what would have to stand in the row of this Uncle? #lines(2, gap: 6.4mm)]
]
#Q(6, parts: true)[
  Some people put their copies into albums. The other helper sends you this drawing and not a word more.
  #v(0.5mm)
  #er(D.q6)
  #table-part("a", m: 3, ruled((1fr, 18mm, 18mm), ([Can it be?], [yes], [no]), D.can_it_be.map(s => (s, ..ticks(2))).flatten()))
  #part("b", m: 2)[Write the two sentences of the line between #mono("Page") and #mono("Copy"). #lines(2, gap: 6.4mm)]
]
#v(1mm)
#tint-note([Jio a friend])[Think of two things that belong together: a bus and its stops, a song and its singers. Say your two sentences, each with at least and at most. Your friend draws the line with its signs and reads it back. Change places.]

#page-end()
#land(3)
#Q(7, parts: true)[
  A dictionary of a sign language shows each sign in a short film, a clip. Many books draw such a plan in another way: the verb in a diamond, and 1, M or N beside the line. M and N both mean many, and you read them at the far end, as you read toes. Both ways are from 1976.
  #v(0.5mm)
  #wide(er(D.q7))
  #part("a", m: 3)[Draw the same with two plain ends: a bar for one, toes for many.]
  #wide(er(D.q7_empty))
  #part("b", m: 1)[Write 1, M or N: #h(1mm) Collector #blank(w: 9mm) owns #blank(w: 9mm) Copy #h(5mm) Collector #blank(w: 9mm) wants #blank(w: 9mm) Card]
  #part("c", m: 1)[A new word has no sign yet. Which way of drawing can say that it may stand there, and how? #ln(1)]
]
#Q(8, parts: true)[
  A fund lends old violins to young players. A violin is with one player at a time, and nobody has two. Some violins are being mended, and some players are still waiting.
  #table-part("a", m: 2, grid(columns: (1fr, 87mm), column-gutter: 4mm, align: (left + top, left + top), [Draw the two signs for today.], er(D.q8)))
  #part("b", m: 2)[The fund also wants to know who had each violin before. Which sign stands at both ends of this line now? Name the table that takes the line apart, and four of its columns. #lines(2, gap: 6.4mm)]
  #part("c", m: 1)[Without this table: what is lost each time a violin goes to the next player? #ln(1)]
]
#Q(9, parts: true)[
  An actor plays in many films, and a film has many actors. In each film the actor is somebody else: the baker, the ghost, the king. Where does this word stand, the #mono("part")?
  #part("a", m: 2)[One helper puts a column #mono("part") into #mono("Actor"), the other into #mono("Film"). What goes wrong in each case? #lines(2, gap: 6.4mm)]
  #part("b", m: 2)[Draw the table in the middle: its name, three columns, their keys, and the four signs.
    #er(D.q9)]
  #part("c", m: 2)[In film 5, actor 8 plays both twins: the baker and the thief. \ Write the two rows: #blank(w: 48mm) #h(3mm) #blank(w: 48mm) \ Which columns does the key need now? #blank(w: 66mm)]
]

#page-end()
#Q(10, parts: true)[
  An office of translators takes jobs. Plan A is this drawing. In plan B the languages do not stand in #mono("Job"). One more table has a row for each language of a job: #h(1mm) #rel(D.needs)
  #grid(columns: (95mm, 1fr), column-gutter: 3mm, align: top, [#v(1.5mm) #er(D.q10)],
    part("a", m: 1)[Two lines between the same two boxes. Read both, beginning with one job. #lines(2, gap: 6.4mm)])
  #table-part("b", m: 2, grid(columns: (60mm, 1fr), column-gutter: 5mm, align: top,
    [Job 12 goes from Tamil into Malay. Write its rows in plan B. #v(0.5mm) #ruled((18mm, 21mm, 18mm), (mono("job_id"), mono("lang"), mono("side")), empty(6), row-h: 6mm)],
    [What would nobody know without #mono("side")? #lines(2, gap: 7mm)]))
  #part("c", m: 1)[A guidebook goes from English into five languages, as one job. \ Which plan can take it? #h(2mm) #pick[plan A] #h(4mm) #pick[plan B]]
  #part("d", m: 1)[No job without a language to start from: which plan promises this by itself, and why? #ln(1)]
]

#land(4)
#Q(11, parts: true)[
  Archaeologists dig at an old harbour. The place is divided into trenches. Each find, such as a coin or a piece of a bowl, comes from one trench, and from some trenches nothing has come yet. Each find is cleaned by one digger. A new digger has not cleaned any. Each photo shows one or more finds. Some finds are on several photos, others on none.
  #part("a", m: 6)[Construct an ER diagram with these four entities. Show cardinality and modality at both ends of each relationship.
    #v(2mm)
    #align(center, er(D.q11))
    #v(1mm)]
  #part("b", m: 3)[Explain why #mono("Find") and #mono("Photo") need another table between them, and state its columns. #lines(3, gap: 6.4mm)]
  #part("c", m: 2)[A new rule says: all finds on one photo come from the same trench. Explain whether your diagram shows this rule. #lines(2, gap: 6.4mm)]
  #part("d", m: 1)[State one reason for drawing the diagram before the tables are made. #ln(1)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same lines look different from each flat. Knock on at least two doors.])
#K(2)[You make the five tables of your book one after the other. A table with a foreign key can be made only when the table that the key points at is there. \
  (a) Which two can come first? #blank(w: 60mm) \
  (b) Write an order for all five. #blank(w: 100mm) \
  (c) In which order do you take them away again? #blank(w: 72mm)]
#K(6)[A register of voters has this line: #box(baseline: 35%, er(D.door6)) \
  (a) Who cannot be in this register? #blank(w: 90mm) \
  (b) Change one sign so that they can. Which one, into what? #blank(w: 46mm) \
  (c) In Britain they may name a place where they spend much of their time. \
  #h(5mm) So what does the box #mono("Address") mean there? #blank(w: 72mm)]
#K(7)[In 1976 our house had one telephone, in the hall, for all seven of us. Today each of us has a number, and some have two. Draw the signs: (a) at the left for 1976, (b) at the right for today. \
  #grid(columns: (auto, auto), column-gutter: 6mm, er(D.door7), er(D.door7))
  (c) In which table does the foreign key stand? #h(2mm) In 1976: #blank(w: 22mm) #h(2mm) Today: #blank(w: 22mm)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([The sign stands where my sentence begins.], [If it is so in every row today, it is a rule.], [Two lines between two boxes are a mistake.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B3.1.2")[What stands in the third part of a class that no box of an ER diagram has? #blank(w: 34mm)]
    M("B2.2.2")[#mono("Want") has #D.want.rows rows, for #D.want.people people and #D.want.cards cards. As a 2D list, people by cards, it has #blank(w: 10mm) cells, #blank(w: 10mm) of them False.]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 69mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- Say the sentence before you draw: at least, at most.
     - “Construct” wants boxes, verbs, and a sign at each end.
     - Toes at both ends? The tables need one more.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[*Paati:* Which sign am I? #h(3pt) *You:* The ring. \
      *Paati:* A ring means none. \ *You:* It means that you can come anyway.]
  })

#v(1fr)
#next-door-line[The boxes are drawn. What may go into a column?]
]

#let key = keyplan(
  doors-note: [The other seven are in this block.],
  side: {
    kp([Time], [two lessons and one homework])[
      + First lesson: the guess, the example, questions 1 to 6.
      + Second lesson: the string, questions 7 to 10.
      + Homework: two doors, and question 11 in 14 minutes.
    ]
    kp([Jio a friend], [two boxes and a string])[Two learners hold a string, and each of them is a box. One finger is a bar, a fist is a ring, three fingers are the toes. The class calls out a pair, such as a reader and a library book, or a passport and its owner. Each of the two shows the sign for their end, and the class reads it back.]
    kp([Also can], [more than one right answer])[*Question 7:* books and papers use both ways. In the exam, draw one and stay with it. Some books add a double line, or (0, N), for what our ring says. \ *Question 8(b):* any name for the table, with both numbers and two days. *9(b):* one or many beside Film, if the learner says that every film has somebody in it. *11(a):* a diagram that has the fifth table in it gets all six marks. *Door 7:* a ring, with a reason.]
    kp([Two speeds], [same flat])[*More time:* say the sentences first, and let a friend draw. \ *Flying:* draw question 11 with the new rule of (c) built in. What can still go wrong?]
  },
  foot: text(size: 8pt)[*Sources for the facts:* #F.map.facts.map(x => x.source).dedup().join([ #h(1pt)·#h(1pt) ])])
