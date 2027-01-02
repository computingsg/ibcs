// Blk 3 #04-01: Beyond relational. Its plan is blueprint/maps/a3-0401.json. The backs of the cards, the promises, the arrows,
// the squares and the rings come from code/store_shapes.py, and code/make_a3_0401_data.py writes what the pages print.
// Lines and arrows that the learner fills in are left out here. Answers are not kept here.
#import "../network.typ": *
#import "../tables.typ": *
#import "../fields.typ": squares
#import "../flat.typ": *     // after the kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.4.1", compact: true)
#let D = json("../gen/a3-0401.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
#let pick(body) = box[#tick-box #h(1.5pt) #body]
#let ruled(cols, heads, rows, row-h: 5.8mm, lefts: (0,), size: 9.3pt, inset-y: 2.4pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: inset-y),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(a, b, cols: (1fr, auto), gap: 6mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: cols, column-gutter: gap, align: left + top, a, b))
// one row of a store, with its key and its groups of columns
#let row-bar(r) = {
  let cell(body, fill: none, ..x) = box(height: 6mm, fill: fill, inset: (x: 2mm), stroke: (right: 0.5pt + rule-grey), ..x, align(horizon, body))
  box(stroke: 0.9pt + ink, radius: 0.9mm, clip: true, stack(dir: ltr,
    cell(mono(size: 8pt, weight: 700, r.key), fill: pale, stroke: (right: 0.9pt + ink)),
    ..r.groups.map(((name, cols)) => (cell(cond(name, weight: 700, size: 8pt, fill: c.deep), fill: c.tint), ..cols.map(((k, v)) => cell[#cond(k, weight: 500, size: 8pt, fill: soft-ink) #h(1mm) #cond(v, weight: 600, size: 8.4pt)]))).flatten()))
}
// what a question was about, in the words of the exam
#let named(body) = block(above: 0.8em, below: 0.4em, width: 100%, inset: (left: 7pt, y: 1pt), stroke: (left: 2.4pt + c.deep), { set text(size: 9.5pt); set par(leading: 0.52em); body })

#let W = D.worked
#assert((W.cells, W.filled, W.empty, W.columns) == (40, 16, 24, 10), message: "the worked example: its cells")
#assert(D.fifth.film == "gecko on a lamp" and D.fifth.seconds == 20 and D.fifth.card_no == "007", message: "question 1: the fifth card")
#assert(D.geckos.map(g => g.at(0)) == (101, 102, 103, 112), message: "question 2: the copies of card 007")
#assert(D.promises.now == "11:18" and D.promises.cut == "11:20" and D.promises.after == "11:22" and D.promises.minutes == 10, message: "question 5: the minutes")
#assert(D.escalators.many == 3000 and D.escalators.machines == 10 and D.dance == (many: 8, days: 365) and D.door5 == (machines: 10, times: 3), message: "questions 9 and 10 and door 5: the machines")

#let pages = flat-pages[
#opener(
  before: (("A3.1.1", [one sheet, or tables]), ("A3.3.2", [tables joined again]), ("A3.3.6", [all of a swap, or none])),
  story: [On the site, a food app runs on four databases, in lesson A3.4.1.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and three years later they still do. You keep the book.

    Now the organizer prints a new set, and each card has a back of its own: rules, the floors of a lift, the call of a bird. A table has the same columns for every card. Where do you write the backs?])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  text(size: 8.4pt, fill: soft-ink)[The worked example settles them.]
  v(-0.8mm)
  grid(columns: (1fr, auto), row-gutter: 2.4mm, align: (left + bottom, right + bottom),
    [(a) One table for four such cards needs #W.columns columns. How many of its #W.cells cells stay empty?], blank(w: 15mm),
    [(b) Can a database keep the four backs without any table?], [#pick[yes] #h(4mm) #pick[no]])
})

#sec([Like this], [one table, or four documents], note: [Four cards of the new set, with their backs.])
#table-of(W.back + (w: 178))
#block(width: 100%, above: 0.9em, below: 0.7em, grid(columns: (107mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  listing(W.documents, lang: "json", title: "the same four as documents", size: 7.9pt),
  {
    set text(size: 9.4pt)
    set par(leading: 0.52em, spacing: 0.7em)
    [*The table* has #W.columns columns for 4 cards. #W.filled cells are filled, and #W.empty stay empty. Two cells hold a list. A column is made for one value, so for the database a list is only a text.

    *A document* names its own fields. Nothing is empty, and a list is a value like any other.]
  }))
#block(above: 0.5em, below: 0.5em, text(size: 8.4pt, fill: soft-ink)[Our tables are small, so that you can hold them in your eye. A real one has millions of rows.])
#named[A database that keeps each thing as such a text of names and values is a *document store*. It is one of the four kinds of *NoSQL* database. They do not keep their data in linked tables. You meet the other three on the next pages.]
#tint-note([Your turn])[Look up the `seconds` of card 019. In the table: #blank(w: 1fr) In the document: #blank(w: 34mm)]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([First the question, then the store.], [Ask which question will come most often. Then choose.]),
    ([Each document has its own fields.], [In a table, all rows have the same columns.]),
    ([Quick at one thing.], [A store that is made for one kind of question is slow or helpless at others.]),
  ).map(((a, b)) => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The fifth card of the set is #D.fifth.card_no, #D.fifth.title. Its back has a film, “#D.fifth.film”, of #D.fifth.seconds seconds.
  #part("a", m: 2)[The table gets a fifth row. Now it has #blank(w: 16mm) cells, and #blank(w: 16mm) of them are empty.]
  #part("b", m: 1)[Write the document of card 007. #ln(2)]
  #part("c", m: 1)[How many of the four old rows get a new cell? #blank(w: 12mm) \ How many of the four old documents change? #blank(w: 12mm)]
]
#Q(2, parts: true)[
  The app shows a page for each person. This is the page of the Uncle in Blk 23, as one document.
  #block(above: 0.6em, below: 0.5em, listing(D.page, lang: "json", width: 157mm, size: 8.2pt))
  #part("a", m: 1)[How many rows of Collector, Copy and Card does it take to build the same page? #h(1fr) #blank(w: 16mm)]
  #part("b", m: 1)[The organizer mends the title of card 007. In the tables, that is one row. But now the pages are documents. Copies 101 and 102 of this card belong to the Uncle in Blk 21, copy 103 to the Uncle in Blk 23, and copy 112 to Ah Boy. \ The title changes in #blank(w: 14mm) documents, and in #blank(w: 14mm) places.]
  #part("c", m: 2)[People open #num(D.q2.opened) pages every Saturday. A title is mended once a year. Which way fits this better, and what do you give up for it? #ln(2)]
]
#Q(3, parts: true)[
  The gecko types the backs of two cards again. Then the app asks the store for all documents in which `seconds` is more than #D.again.limit.
  #block(above: 0.6em, below: 0.5em, listing(D.again.lines, lang: "json", width: 110mm, size: 8.2pt))
  #part("a", m: 1)[Which cards does the store give? #blank(w: 40mm)]
  #part("b", m: 1)[Which word in the listing is the reason? #blank(w: 40mm)]
  #part("c", m: 1)[Does anybody notice it on this day? Say why, or why not. #ln(1)]
  #part("d", m: 1)[In a table, the gecko would get an error message at once. Who has to check here, and when? #ln(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  #beside(cols: (auto, 1fr), gap: 5mm, table-of(D.extra), [
    The other helper wants to stay with tables and brings this one. It takes every back that the organizer can think of. The titles stay in Card.
    #part("a", m: 1)[The four backs take #blank(w: 9mm) rows, with #blank(w: 9mm) empty cells.]
    #part("b", m: 2)[Like that also can. But name two things that get worse. #lines(2, gap: 6.4mm)]
  ])
]
#Q(5, parts: true)[
  #beside([
    “Keep that one for me, I run home and fetch mine!” A promise holds for ten minutes. The app puts it into a store of its own: a key, a value, and the time at which the store throws both away. This store lies in RAM only. Card, Copy and Collector are on a disk, as before.
  ], ruled((19mm, 27mm, 14mm), ([key], [value], [ends at]), D.promises.rows.flatten().map(x => [#x]), row-h: 5.4mm, lefts: (0, 1), size: 9pt))
  #part("a", m: 1)[It is #D.promises.now. Which copies are promised to somebody? #blank(w: 40mm)]
  #part("b", m: 2)[At #D.promises.cut the power goes for a minute. It is #D.promises.after. What does this store say about copy 107? And what do the tables on the disk still know about it? #lines(2, gap: 6.4mm)]
  #part("c", m: 1)[Why may the promises lie in RAM only, and the list of owners not? #lines(1, gap: 6.4mm)]
  #named[A store that gives you the value for a key, and that you can ask in no other way, is a *key-value store*. A database that keeps its data in RAM is an *in-memory database*. Many also write a copy to a disk.]
]
#Q(6, parts: true)[
  An arrow goes from a person to everybody who has a card that this person wants. Nobody wants a card that they have.
  #block(width: 100%, above: 0.8em, below: 0.6em, align(center, net(D.wishes, u: 0.82mm)))
  #part("a", m: 2)[Person 3 wants one card: #blank(w: 16mm) #h(6mm) Person 5 wants one card, too: #blank(w: 16mm)]
  #part("b", m: 1)[Who can swap two and two? Name every pair. #blank(w: 60mm)]
  #part("c", m: 1)[Find a ring of three people with person 3 in it: everybody gives one card and gets one. \ #blank(w: 10mm) gets from #blank(w: 10mm), who gets from #blank(w: 10mm), who gets from the first one.]
  #part("d", m: 1)[Paati has no card to give yet. Paati’s arrows would go to 1, 3 and 5. Why does this not tell you what Paati wants? What would you write on each arrow? #lines(1, gap: 6.4mm)]
  #named[A *graph database* keeps things and the arrows between them, and it follows the arrows.]
]

#page-end()
#Q(7, parts: true)[
  #beside(cols: (auto, 1fr), gap: 4mm, squares(D.squares + (cell: 8.4mm)), [
    Each dot is a table where people swap. The app looks for tables within 100 metres of you, without working out all distances. First it takes your square and the eight round it. Then it measures only what lies in these nine.
    #part("a", m: 1)[For how many of the 12 tables does it measure? #h(1fr) #blank(w: 12mm)]
    #part("b", m: 1)[You stand in C3. Why does it not stop after C3? #lines(1, gap: 6.4mm)]
    #part("c", m: 1)[It has the nine squares. Why does it still measure? #lines(1, gap: 6.4mm)]
  ])
  #part("d", m: 1)[A whole city has 50,000 such tables. Why does the answer still come at once? #lines(1, gap: 6.4mm)]
  #named[A *spatial database* knows points, lines and areas, and what is near. The squares are its index.]
]
#land(3)
#Q(8, parts: true)[
  A person can live with one kidney and give the other one away. Five patients each have a willing donor, but the two do not fit. So a donor helps the patient of another pair, and in return somebody helps their own. Pairs that help each other all round, two or more, are a ring.
  #beside(cols: (auto, 1fr), gap: 6mm, net(D.pairs.picture, u: 0.84mm), [
    #ruled((33mm,) + (1fr,) * 5, ([the donor of pair], ..D.pairs.fits.map(f => f.at(0))), ([fits the patient of], ..D.pairs.fits.map(f => [#f.at(1)])), row-h: 5.2mm, size: 9pt)
    #part("a", m: 2)[Draw the missing arrows, from the pair that gives to the pair that gets. Two are there.]
    #part("b", m: 2)[No pair is in two rings. Which rings help the most patients? How many is that? #lines(1, gap: 6.4mm)]
  ])
  #part("c", m: 1)[The operations of one ring usually take place at the same time. Why? #lines(1, gap: 6.4mm)]
]
#Q(9, parts: true)[
  A firm looks after #num(D.escalators.many) escalators, and each of them sends a reading every second. The store spreads the rows over ten machines. It keeps them in the order of their key, and each machine has one stretch of that order. The first key was the time, then the number of the escalator:
  #block(above: 0.7em, below: 0.5em, row-bar(D.escalators.reading))
  #part("a", m: 2)[It is 19:00. To which machines do the readings of this minute go, and why? #lines(1, gap: 6.4mm)]
  #part("b", m: 2)[Write a better key for the same reading: #blank(w: 1fr) \ To which machines do the readings of this minute go now? #blank(w: 1fr)]
  #part("c", m: 2)[Two questions: escalator 0471 in the last hour, and all escalators at 19:00:10. Which of them is quick with your key, and why not the other? #lines(2, gap: 6.4mm)]
  #named[Columns stand in groups, and each row may have its own: a *column-family* or *wide-column store*.]
]

#page-end()
#Q(10, parts: true)[
  A dance competition has a site with names, times and marks. On 364 days one machine is enough. On the evening of the final it takes eight.
  #part("a", m: 2)[Way 1: the club buys eight machines, and they stand there all year. Way 2: it rents one machine on 364 days, and eight on one day. For how many days of a machine does each way pay? \ Way 1: #blank(w: 24mm) #h(8mm) Way 2: #blank(w: 24mm)]
  #part("b", m: 3)[A firm in the cloud now runs the club’s database. Can, or cannot? Give a short reason.]
  #ruled((82mm, 10mm, 14mm, 1fr), ([after the move], [can], [cannot], [because]), (
    [The club need not install updates of the database any more.], tick-box, tick-box, [],
    [The club need not decide any more who may read the dancers’ addresses.], tick-box, tick-box, [],
    [A helper deletes the list of dancers by mistake. The other copies of the database bring it back.], tick-box, tick-box, []), row-h: 9mm)
  #named[A *cloud database* runs on rented machines, and somebody else looks after it for you.]
]
#land(4)
#Q(11, parts: true)[
  A firm carries what nobody else likes to carry: bees, paintings, blades of wind turbines. 200,000 things are on their way at any time, and it has planes of its own. \
  *Jobs.* Each kind of thing needs other details: bees how cold and how warm it may get, a painting its frame and how damp the air may be, a blade its length and the bends on the road. \
  *Places.* Day and night, clients ask where a thing was seen last, and when. It has to be quick.
  #block(width: 100%, above: 0.66em, below: 0.4em, grid(columns: (1fr, auto), column-gutter: 4mm, align: (left + top, left + top),
    [*Planes.* Who flies from where to where. There is not always a way straight back. \ *Invoices and payments.* They are in tables so far.], net(D.planes, u: 0.64mm)))
  #part("a", m: 2)[Outline why a document store suits the jobs. #lines(2, gap: 6.4mm)]
  #part("b", m: 3)[Identify the kind of store that suits the places, and state its key and its value. #lines(2, gap: 6.4mm)]
  #part("c", m: 3)[No plane flies from Cebu to Oslo. State the way with the fewest planes, and explain why a graph database suits this question better than tables. #lines(3, gap: 6.4mm)]
  #part("d", m: 5)[The firm wants its invoices and payments in the document store, too. Discuss this plan. #lines(5, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [Knock on at least two doors.])
#K(2)[“I made the store for the promises. The key is the copy, the value is the person. Now Ah Boy asks: what is promised to me? And the store cannot say.” \ Why can it not? #blank(w: 1fr) Add what is missing: #blank(w: 1fr) \ What do you have to do twice from now on? #blank(w: 85mm)]
#K(4)[“Your app said: the nearest table is 50 metres away. I walked 700. There is a canal in between!” \ What did the app measure? #blank(w: 1fr) \ What would it have to know to do better, and which store fits that? #blank(w: 46mm)]
#K(5)[“Our 3,000 escalators send day and night, all year. That takes ten machines. Now we should rent: pay only for what you use! For a day, a rented one costs three times as much as our own.” \ If one of our own costs 1 a day, ten cost #blank(w: 17mm) a year. Ten rented ones: #blank(w: 17mm) \ For the dancers, renting was the better way. Why not here? #blank(w: 1fr) \ One good reason to rent all the same: #blank(w: 70mm)]
#K(8)[“NoSQL means no SQL. So now I can forget SQL.” \ What does the name mean today? #blank(w: 1fr) \ One reason why a firm with such a store still needs SQL: #blank(w: 60mm)]
#grid(columns: (1fr, 84mm), column-gutter: 6mm, align: (left + top, left + top),
  {
    sec([Down the chute], [write a true one])
    chute([NoSQL is quicker than SQL.], [Without a schema there is nothing to plan.], [In the cloud, the firm there is responsible.], line-gap: 7mm, gap: 1em)
    sec([Letterbox], [mail from other flats])
    M("B4.1.6")[A store with 40 million keys finds one at once. How does it know where to look?][#ln(1)]
    M("A1.1.4")[RAM, ROM, SSD, cache: which two forget everything when the power goes?][#ln(1)]
    M("A3.3.2")[Write the clause that joins Copy with Card.][#ln(1)]
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.4pt)
    list(
      [Say it in two halves: the data need this, _therefore_ this kind of store.],
      [Name what is given up as well.],
      [For a key-value store, name the key and the value. “It is fast” alone earns nothing.])
    v(2mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      The first database with the name NoSQL came out in 1998. It kept its data in tables. Only the SQL was missing.
    ]
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 9mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[Three helpers, three habits.]
]

#let key = keyplan(
  intro: [What each question changes, what it keeps, and what the learner must do.],
  doors-note: [The other six open along this level.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the ring of favours, then up to question 3.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door.
      + Next lesson, 25 minutes: Landing 4.
    ]
    kp([Jio a friend], [a ring of favours])[Six of you each write down one thing that you could lend, and one that you would like to borrow. Draw the arrows. Who can swap two and two? Who needs a ring? Who gets nothing, and whose slip would change that?]
    kp([Also can], [more than one right answer])[In question 2(c), a learner may choose the tables: 7 rows are soon found, and the title stands once. What they give up is the one look for each page. In question 4(b), the two rules that stand in one cell again count as well. In question 11(d), the marks are for the reasons, not for the side.]
    kp([Two speeds], [same flat])[*More time:* lay the cards of question 6 on the desk, with a slip for each wish. \ *Flying:* in question 8, the donor of C falls ill. Who can still be helped?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
