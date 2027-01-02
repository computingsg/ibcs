// Blk 3 #03-05: Database views. Its plan is blueprint/maps/a3-0305.json. Its boards, changes and cases come from
// code/make_a3_0305_data.py, which asks the rows of the cards through the view in code/wall_board.py and checks them.
#import "../tables.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.3.5")
#let D = json("../gen/a3-0305.json")
#let c = F.colour
#let S = D.screens

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// the number of a case, as the tables of the questions have it
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(l))))
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, lefts: (0,)) = table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// a screen on the wall: a table in a dark frame, with a foot
#let screen(body) = align(center, {
  box(fill: ink, radius: 1.8mm, inset: 1.4mm, box(fill: white, radius: 0.9mm, clip: true, body))
  v(-2.9mm)
  polygon(fill: ink, (1.5mm, 0mm), (12.5mm, 0mm), (14mm, 2mm), (0mm, 2mm))
})
// the schemas of a place, in one line that breaks between two tables
#let line-of(t) = rel(t.at(0), ..t.slice(1))
#let schemas(..t) = t.pos().map(x => box(line-of(x))).join(h(5mm) + sym.zws)

#let pages = flat-pages[
#opener(
  before: (([A3.3.2], [two tables, one query]), ([A3.3.3], [UPDATE and DELETE]), ([A3.3.4], [COUNT and groups])).map(((k, n)) => (k.text, n)),
  story: none,
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    A screen hangs on the wall. It should show who is here, and how many copies each person has. Everybody wants to find their own line. Collector also knows who lives in which block, and that must not hang on a wall.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  set par(leading: 0.62em)
  [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(3mm) At 19:10 the Uncle of Blk 23 gives Paati one of his cards, and you change one row of Copy. \
    What do you have to do with the screen? #h(1fr) #pick[nothing] #h(4mm) #pick[type two lines] #h(4mm) #pick[start it again] \
    How many lines of the board does the database store? #h(1fr) #pick[none] #h(4mm) #pick[five] #h(4mm) #pick[six]]
})

#sec([Like this], [a question with a name])
#grid(columns: (96mm, 1fr), column-gutter: 6mm, align: (left + top, left + horizon),
  sql(D.view.join("\n"), width: 100%),
  {
    set text(size: 9.4pt)
    set par(leading: 0.52em)
    [A *view* is a question with a name. Line 1 gives the name, and the other lines are the question. From now on the screen asks only this: \ #sq("SELECT * FROM Board;")]
  })
#block(above: 0.7em, below: 0.8em)[#set text(size: 9.4pt); *At 19:10* the Uncle of Blk 23 gives Paati copy #D.give.copy. You type #sq(D.change)]
#grid(columns: (auto, 1fr, auto, 1fr, auto), align: (left + top, center, left + top, center, left + top),
  screen(table-of(D.boards.early)), [], screen(table-of(D.boards.late)), [],
  notice([printed at 19:00], turn: 0.8deg, w: 54mm, align(center, table-of(D.boards.paper))))
#grid(columns: (1fr, 54mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    set text(size: 9.3pt)
    set par(leading: 0.52em)
    [*The database has not stored the lines of the board.* It has stored the question, and it asks it again each time somebody reads Board. That is a *virtual view*. Line 2 does not name the block, so nobody can read it off the board.]
  },
  {
    set text(size: 9.3pt)
    set par(leading: 0.52em)
    [*The list on paper is an answer that was kept.* Some products can keep one too: a *materialized view*, or *snapshot*. It is quick to read, and stays as it is until the next *refresh*.]
  })
#tint-note([Your turn])[The Uncle of Blk 21 has lost copy #D.lost, and you delete its row. Line #blank(w: 10mm) of the board now says #blank(w: 10mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A view is a question with a name.], [It is asked again whenever somebody reads the view.]),
    ([A materialized view keeps the answer], [as well, as it was at the last refresh.]),
    ([Who reads a view gets what its question gives,], [and no other row or column of the tables.]),
  ).map(((a, b)) => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  Somebody sees only the board on the wall. Can they notice what has happened? If they can, write the lines that change, as they look afterwards. Begin each time again with the board of 19:00.
  #v(-0.6mm)
  #{
    set text(size: 9.4pt)
    ruled((7mm, 1fr, 10mm, 10mm, 42mm), ([], [what happens], [no], [yes], [the lines that change]), D.events.enumerate().map(((i, e)) => (dot(i + 1), tx(e), tick-box, tick-box, [])).flatten(), row-h: 6.8mm, lefts: (1,))
  }
]
#Q(2, parts: true)[
  *Screen A* reads the view Board. *Screen B* reads a kept answer that is refreshed at 19:00 and 20:00. The Uncle of Blk 23 has three copies. He gives Paati one at 19:20, and one more at 20:40.
  #table-part("a", m: 2, {
    set text(size: 9.4pt)
    ruled((52mm, 1fr, 1fr, 1fr, 1fr), ([copies in his line at], ..S.times.map(t => [#t])), ([screen A, the view], [], [], [], [], [screen B, the kept answer], [], [], [], []), row-h: 6.2mm)
  })
  #part("b", m: 1)[For how many minutes from 19:00 to 21:00 is his line on screen B wrong? #blank(w: 14mm)]
  #part("c", m: 2)[Each time, the question reads #S.people rows of Collector and #S.copies of Copy. Screen A asks it six times a minute, for two hours: #blank(w: 16mm) rows. For the two refreshes of screen B: #blank(w: 12mm) rows.]
]

#land(2)
#Q(3, parts: true)[
  The view Worn shows all worn copies. In many products you can change a table through a view. Begin each time again with these three rows.
  #block(above: 0.6em, below: 0.5em, grid(columns: (1fr, auto), column-gutter: 14mm, align: (left + top, right + top),
    [#sql(D.through.join("\n"), width: 100%)
      #part("a", m: 2)[The database refuses one of these lines. Which one, and why? #ln(1)]],
    move(dx: 9mm, table-of(D.worn))))
  #part("b", m: 1)[What is missing after line 2, and in which table? #blank(w: 1fr)]
  #part("c", m: 1)[After line 4 the view has one row less. Where is copy 114 now? #blank(w: 1fr)]
  Worn is *updatable*, Board is *read-only*. SQLite, on our site, changes nothing through a view.
]
#Q(4, parts: true)[
  Three boards, grouped by what they show. Everybody knows their own number. Tick what is true.
  #table-part("a", m: 3, {
    set text(size: 9.3pt)
    ruled((1fr, 28mm, 32mm, 32mm), ([the board shows], [each Uncle finds his own line today], [and also when one more Uncle comes from Blk 21], [nobody can read where somebody lives]),
      D.three.map(t => (sq(t), tick-box, tick-box, tick-box)).flatten(), row-h: 5.4mm)
  })
  #part("b", m: 1)[What does the board with the block tell a thief tonight? #blank(w: 1fr)]
]

#page-end()
#land(3)
#Q(5)[
  A theatre keeps its props in boxes on shelves. Three programs read #line-of(D.props.old). When a box moves, many rows change, so the table is split into #line-of(D.props.item) and #line-of(D.props.box). Write a view that gives the programs back what they know.
  #sql-lines((("CREATE VIEW", 26mm, "AS SELECT", none), ("FROM", 30mm, "JOIN", 30mm, "ON", none)), w: 158mm, end: true)
  The tables have changed, and the programs do not notice. This is called *independence*.
]
#Q(6, parts: true)[
  The judges of an essay contest need the number, the title and the pages of each essay, and the age group of its writer. Who wrote it must not reach them. \ #schemas(D.essays.essay, D.essays.writer)
  #part("a", m: 1)[#sq("CREATE VIEW ForJudges AS SELECT") #blank(w: 1fr)]
  #part("b", m: 1)[“Add `writer_id` to it. A number is no name.” What can a judge find out all the same? #ln(1)]
  #part("c", m: 1)[The judges’ account may still read the table Writer. What is missing? #ln(1)]
]
#Q(7)[
  A container terminal works out all its answers once a night, at 3 o’clock, and gives nobody a newer one. Tick the *three* readers whose work goes wrong by noon.
  #v(-0.4mm)
  #{
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 4mm, row-gutter: 2.4mm, ..D.readers.map(((who, what)) => [#tick-box #h(2pt) *#who:* #what]))
  }
]

#land(4)
#Q(8, parts: true)[
  A nature group collects sightings of rare birds. Everybody may know how often each species was seen. The places stay inside the group, so that nobody robs a nest. \ #schemas(D.birds.species, D.birds.sighting)
  #part("a", m: 2)[Outline what a view is. #lines(2, gap: 6mm)]
  #part("b", m: 4)[Construct the view OpenList: the name of each species, and the number of its sightings. #lines(4, gap: 6mm)]
  #part("c", m: 3)[The group’s report adds up the sightings of twelve years, and is opened 300 times a day. Explain *one* advantage and *one* disadvantage of a materialized view for this report. #lines(3, gap: 6mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same board looks different from each flat. Knock on at least one door.])
#K(4)[You want to tap line 3 of a list. In this moment a new line moves in above it, and your finger hits somebody else. Nobody has touched your screen: why did the list move? Name *two* ways to keep the list new and the finger safe.][#ln(3)]
#v(2mm)
#K(6)[From 9 to 13 December 2024, the search page of Singapore’s company register showed everybody full identity card numbers. Before that, it had shown only a part of each number. The numbers in the table were right. So what was wrong? What could a view have done here, and what not? #ln(2) In these five days there were more than 500,000 searches. On a usual day there are 2,000 to 3,000. On each of the five days there were about #blank(w: 14mm) times as many.]
#v(2mm)

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([A view is a copy of the table.], [Who deletes a line in a view deletes only the line.], [A view makes every question faster.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11mm, 11mm, 17.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B3.1.5")[A class keeps an attribute private, and gives a part of it away through a method. Which one is like the view, and which like the table?][#ln(1)]
    M("A3.3.2")[Board promises no order of its lines. Write the query that reads Board, with the most copies at the top.][#ln(2)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 62mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- “Describe a view” wants what is stored, the question, and what is not stored, the rows.
     - “Distinguish” a virtual view from a materialized one on the same point: what is kept, or how old it can be.
     - “Construct a view” wants CREATE VIEW, a name, AS, and then a whole query.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[At 19:00 the board says: \ *Uncle 3, Uncle 3.* \ Both of them nod.]
  })

#v(1fr)
#next-door-line[The laptop goes dark in the middle of a swap.]
]

#let key = keyplan(
  doors-note: [The other eight open on the other flats of this block.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 40 minutes: the pens on the desk (see below), the worked example, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 15 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [count, or look it up])[Six people lay some pens in front of them. One helper writes down once how many each person has. The other writes nothing, and counts again each time somebody asks. Pass pens round for two minutes, then ask both helpers. Who is right, and who has more work?]
    kp([Also can], [more than one right answer])[In questions 3(a), 6(b), 6(c) and 8(c), and at both doors, the marks are for the reason. In question 5, a column that stands in both tables may go without the name of its table: that costs nothing on paper, and the site asks for it. In question 8(b) a name for the number is welcome and earns nothing.]
    kp([Two speeds], [same flat])[*More time:* lay six strips with the people beside the fourteen copies, and read the board off the desk. \ *Flying:* write the view for a board that shows everybody who has come, also those without a copy.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
