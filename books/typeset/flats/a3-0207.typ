// Blk 3 #02-07: When to denormalize. Its plan is blueprint/maps/a3-0207.json. The board, the counts and the cases come from
// code/make_a3_0207_data.py, which counts the rows with code/copied_title.py and checks them against the rows of the cards.
#import "../tables.typ": *
#import "../flat.typ": *   // after the kit of the tables, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.2.7")
#let D = json("../gen/a3-0207.json")
#let c = F.colour
#assert(D.hours == 3)   // the pages say "three hours"

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, lefts: (0,)) = table(columns: cols, rows: (head-h,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// a step of a trace: its number in a ring, and what happens
#let step-no(n) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(n))))

// The board on the wall: a line for each copy, the title of its card at the left and who has it at the right
#let wall-board(w: 60mm) = box(width: w, fill: ink, radius: 2.5pt, stroke: 2pt + concrete, inset: (x: 3.2mm, top: 2.6mm, bottom: 2.8mm), {
  set par(leading: 0pt, spacing: 0pt)
  grid(columns: (1fr, auto), align: (left + horizon, right + horizon), cond([WHO HAS WHICH CARD], weight: 700, size: 8pt, fill: lit, track: 0.07em), cond([Saturday], weight: 500, size: 7.4pt, fill: white))
  v(1.6mm)
  line(length: 100%, stroke: 0.6pt + concrete)
  v(1.7mm)
  grid(columns: (1fr, auto), row-gutter: 1.42mm, align: (left + horizon, right + horizon),
    ..D.board.map(((title, called, block)) => (cond(title, weight: 600, size: 8pt, fill: white, track: 0.01em), cond([#called, Blk #block], weight: 500, size: 8pt, fill: lit, track: 0.01em))).flatten())
})

#let pages = flat-pages[
#opener(
  before: (("A3.2.6", "a sheet taken apart"),),
  story: [The site copies a name into the loans of a library and holds a debate, in lesson A3.2.7.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    This Saturday a board on the wall will show who has which card. The machine asks the tables for it every two seconds, all evening. A friend wants to write the title of each card into Copy as well, because then each reading is shorter.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  let ask(q, ..choices) = [#q #h(1fr) #choices.pos().map(x => pick(x)).join(h(4mm))]
  cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  ask([About how often is the board read in three hours?], [500], [5,000], [50,000 times])
  linebreak()
  hide(cond([YOUR GUESS], weight: 700, size: 7.6pt, track: 0.08em))
  h(3mm)
  ask([How many rows does the copied title save in one reading?], [4], [14], [28])
})

#sec([Like this], [what does one reading cost?], note: [We count the rows that the machine looks at.])
#grid(columns: (1fr, 60mm), column-gutter: 6mm, align: (left + top, right + top),
  {
    set text(size: 9.4pt)
    set par(leading: 0.52em)
    [The board has #D.board.len() lines, one for each copy: the title of its card, and who has it. The tables are in 3NF:]
    block(above: 0.85em, below: 0.95em, {
      set par(leading: 0.58em)
      [#rel("Copy", "_copy_id", "card_no*", "owner*", "state") \ #rel("Card", "_card_no", "title", "series*", "print_run") \ #rel("Collector", "_collector_id", "called", "block")]
    })
    [For each row of Copy the machine finds one row of Card and one row of Collector, by their keys.]
    ruled((1fr, 10mm, 10mm, 15mm, 13mm, 21mm), ([], [Copy], [Card], [Collector], [one reading], [#num(D.times) readings]),
      D.plans.map(p => ([#p.name], ..p.rows.map(n => [#n]), [*#p.one*], [#num(p.evening)])).flatten(), row-h: 5.8mm)
  },
  wall-board())
#v(0.6mm)
#grid(columns: (1fr, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  [*What it saves.* Three hours are #num(D.seconds) seconds, so the board is read #num(D.times) times. The copied title saves #D.each rows each time, and *#num(D.saved) rows* in the evening.],
  [*What it costs.* The title of card #D.cost.card is corrected. In 3NF that is #D.cost.before row. With the friend’s plan #D.cost.copies copies carry the title as well: #D.cost.after rows. No key notices if one of them is forgotten.])
To keep a second copy of a fact on purpose, so that reading gets shorter, is called *denormalization*. The second copy is *redundant*: nothing would be lost without it.
#tint-note([Your turn])[Card #D.turn has one copy. Its title is corrected. Rows to write: #blank(w: 10mm) in 3NF, #blank(w: 10mm) with the friend’s plan.]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Normalize first.], [Denormalize later, when somebody has measured that reading is too slow.]),
    ([A copied fact has two sides.], [Each reading gets shorter, and each change gets longer.]),
    ([Denormalized is not “never normalized”.], [You know every copy, and why it is there.]),
  ).map(((a, b)) => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  “Then put `called` and `block` of the owner into Copy as well,” says the friend. Copy would be \
  #rel("Copy", "_copy_id", "card_no*", "owner*", "state", "title", "called", "block")
  #part("a", m: 2)[Rows looked at for one reading now: #blank(w: 14mm) #h(3mm) What fraction of the #D.plans.at(0).one is that? #blank(w: 20mm)]
  #part("b", m: 1)[All evening copies go from hand to hand. Which cells of Copy have to be written for each copy that moves? In 3NF: #blank(w: 26mm) #h(2mm) In the friend’s table: #blank(w: 50mm)]
]
#Q(2, parts: true)[
  A copy pays if it saves more rows than it costs. Count a written row like one that is looked at.
  #part("a", m: 1)[Each correction of card #D.cost.card writes #D.cost.copies rows more than in 3NF. How many corrections in one evening would use up the #num(D.saved) rows that it saves? #blank(w: 24mm)]
  #part("b", m: 1)[Would you copy the title for the board? Give a reason with a number. #ln(2)]
  #part("c", m: 1)[#D.moves.called, with #D.moves.copies copies, moves to Blk #D.moves.to. Rows to write with the plan of question 1: #blank(w: 14mm)]
]

#land(2)
#Q(3, parts: true)[
  “Copy nothing, and read the board every #D.slow seconds,” says the other helper.
  #part("a", m: 1)[How many rows does the machine look at in the evening? #blank(w: 24mm)]
  #part("b", m: 1)[Which looks at fewer rows? #h(3mm) #pick[this plan] #h(4mm) #pick[the copied title, read every #D.every seconds]]
  #part("c", m: 1)[What may the people in front of the board notice? #ln(1)]
]
#Q(4, parts: true)[
  The title stands in Card and in Copy. The board reads it from Copy. Five things happen, one by one:
  #grid(columns: (1fr, 62mm), column-gutter: 6mm, align: (left + top, left + top),
    {
      set text(size: 9.4pt)
      set par(leading: 0.48em)
      grid(columns: (6.4mm, 1fr), row-gutter: 1.7mm, align: (left + top, left + top),
        ..([The organizer corrects Card: *#D.trace.old* becomes #box[*#D.trace.new*].],
          [The board is read.],
          [A new copy of card #D.cost.card, number #D.trace.copy, is written in. Its title is taken from Card.],
          [The board is read.],
          [The friend writes all titles in Copy again from Card. Then the board is read.]).enumerate().map(((i, s)) => (move(dy: -0.7mm, step-no(i + 1)), s)).flatten())
    },
    table-part("a", m: 3, {
      set text(size: 9.2pt)
      [How many lines of the board say]
      ruled((1fr, 19mm, 19mm), ([], D.trace.old, D.trace.new), ((2, 4, 5).map(n => ([in step #n], [], []))).flatten(), row-h: 7.2mm)
    }))
  #part("b", m: 1)[Which step should come directly after step 1, so that the board is never wrong? Why? #ln(1)]
]
#sec([Letterbox], [mail from other flats])
#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  M("A1.1.4")[The processor finds a value in its cache and need not go to RAM. What is this called? #blank(w: 28mm)],
  M("B2.4.1")[A program looks at every row of a list once. The list grows from 1,000 to 2,000 rows. By what factor does the work grow? #blank(w: 12mm)])

#page-end()
#Q(5, parts: true)[
  The organizer allows the copied title, and wants two sentences in the plan: \
  “The title in Card is the *original*. Every night at 4:00 all titles in Copy are written again from Card.”
  #part("a", m: 1)[What is the first sentence good for? #ln(1)]
  #part("b", m: 1)[What is the second one good for? #ln(1)]
  #part("c", m: 1)[Card is corrected on Saturday at 19:00. For how many hours can Copy be wrong? #blank(w: 14mm)]
]

#land(3)
#Q(6, parts: true)[
  A copy, or a fact of its own? The first place changes. Must the second one change too?
  #block(above: 0.7em, width: 100%, {
    set text(size: 9.1pt)
    set par(leading: 0.46em)
    table(columns: (6mm, 47mm, 43mm, 13mm, 1fr, 0pt), rows: (auto,) + (13.8mm,) * 4, align: left + horizon, inset: (x, y) => if x == 5 { 0pt } else { (x: 3pt, y: 2.2pt) },
      stroke: (x, y) => if x == 5 { none } else { (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }) },
      ..thead([], [the first place, and its change], [the second place], [must it change?], [because]), table.cell(fill: none, []),
      ..D.places.enumerate().map(((i, (one, happens, two))) => (
        [(#"abcd".at(i))], [#plan((t: "m", m: 1))#one. \ *#happens*], [#two],
        { set par(leading: 0.75em); [#pick[yes] \ #pick[no]] },
        line(length: 100%, stroke: 0.5pt + rule-grey),
        box(width: 9mm, align(right, marks(1))))).flatten())
  })
]
#Q(7, parts: true)[
  Does the copy pay? Work out the rows for one day, and decide.
  #table-part("a", m: 2, {
    set text(size: 9.1pt)
    set par(leading: 0.46em)
    ruled((6mm, 44mm, 17mm, 14mm, 16mm, 16mm, 1fr, 1fr, 12mm), ([], [what is copied], [read], [rows saved, each time], [changed], [extra rows to write, each time], [saved in a day], [extra, on the day of a change], [pays?]),
      D.pays.enumerate().map(((i, p)) => (step-no(i + 1), p.what, p.read, p.saves, p.changed, p.writes, [], [], { set par(leading: 0.7em); set align(left); [#pick[yes] \ #pick[no]] })).flatten(), row-h: 13mm, lefts: (1,))
  })
  #part("b", m: 2)[Would you keep these copies as they are? Decide without a calculation, and give a reason.
    #grid(columns: (6.4mm, 1fr), row-gutter: 1.2mm, align: (left + top, left + top),
      move(dy: -0.6mm, step-no(3)), [Every night a hospital copies what each patient must not eat into its kitchen’s database. #ln(1)],
      move(dy: -0.6mm, step-no(4)), [A firm adds up its sales of last year, month by month, and keeps the twelve sums. #ln(1)])]
]
#grid(columns: (1fr, 60mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- “Evaluate” wants both sides and a judgement. Take the numbers from the case.
     - “The data become inconsistent” is a start. Say which two places differ, and what each of them says.
     - “Fewer joins” means what you counted here: each reading looks into fewer tables.]
  },
  {
    v(4mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[The board reads the tables #num(D.times) times in an evening. Auntie reads the board once, and then she asks you.]
  })

#page-end()
#land(4)
#Q(8, parts: true)[
  A league of #D.league.teams sepak takraw teams keeps #box(rel("Team", "_team_no", "name", "hall")) and \ #box(rel("Game", "_game_no", "day", "home*", "guest*", "sets_home", "sets_guest")). In a season every team plays every other team twice: #D.league.games games, which stand in Game from the first day on. The web page shows the name and the points of each team, and on the last Sunday it is opened #num(D.league.opened) times. The points can be counted from Game each time, or stored in a new column `points` of Team.
  #part("a", m: 1)[State what is meant by denormalization. #lines(1, gap: 6.4mm)]
  #part("b", m: 2)[Calculate how many rows of Game the stored points save on the last Sunday. #lines(1, gap: 6.4mm)]
  #part("c", m: 2)[The points are stored. After a protest the result of one game is changed in Game, and nowhere else. Explain what the web page shows now. #lines(2, gap: 6.4mm)]
  #part("d", m: 3)[Evaluate the idea of storing the points. #lines(4, gap: 6.4mm)]
]

#sec([Knock next door], [other points of view], note: [Knock on at least one door.])
#grid(columns: (1.08fr, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  K(5)[An app for maps copies the name of the country, 20 bytes, into each of its 3,000,000 places. How many megabytes is that? A country with 15,000 places takes a new name. How many rows have to be written, with the copies and without? The app shows 50 million places a day. Does the copy pay? Answer with a number.][#ln(2)],
  K(9)[The sign on the door of a shop says “open until 8 pm”. Its web page says “open until 9 pm”. It is 8:15 pm. Which one do you believe, and why? How can the shop keep the two alike? Name a copy from your own life that you keep although it can get old.][#ln(2)])

#grid(columns: (1fr, 99mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    chute(gap: 0.5em, after: 0.2em, [A table in 3NF is slow.], [A copy costs nothing: disks are cheap.], [Nobody ever corrects a title.])
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(2mm)
    grid(columns: (auto, auto, auto, 1fr), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon, right + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)],
      align(left, text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. \ Date #blank(w: 24mm)]))
  })

#v(1fr)
#next-door-line[Seven flats, one pot of questions.]
]

#let key = keyplan(
  doors-note: [The other eight open along this level.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 35 minutes: the guess, the worked example and questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 12 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [which one is the original?])[Find a fact that your school keeps in two places. Your friend says which of them is the original. Who would notice first if they differ?]
    kp([Also can], [more than one right answer])[In question 2(b) both answers can be right, if the number fits the reason. In questions 6 and 7(b) the mark is for the reason, and at door \#09 for a reason that asks which place is renewed.]
    kp([Two speeds], [same flat])[*More time:* act one reading out. One learner is the board and calls every row of Copy, two others hold Card and Collector, and a fourth counts the rows that somebody looks at. \ *Flying:* the tables stay in 3NF. How many seconds must lie between two readings, so that they need fewer rows than the copied title with a reading every #D.every seconds?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
