// Blk 3 #02-01: Schemas: conceptual, logical and physical. Its plan is blueprint/maps/a3-0201.json. The three pages of the
// worked example, the drawing of question 1 and the cases of the questions come from code/make_a3_0201_data.py, which reads
// the tables of the cards (code/cards.json) and checks that the pages say the same.
#import "../tables.typ": *
#import "../flat.typ": *     // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.2.1")
#let D = json("../gen/a3-0201.json")
#let c = F.colour

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
#let ticks(n) = (tick-box,) * n
// a sentence of the data, with the names of tables and columns in the letters of a program
#let mono(x) = box(text(font: "Fira Mono", size: 0.9em, x))
#let said(s) = s.split("`").enumerate().map(((i, t)) => if calc.odd(i) { mono(t) } else { t }).join()
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 5mm, lefts: (0,)) = {
  set text(size: 9.3pt)
  table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
    align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead(..heads), ..rows)
}
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// one of the three sheets of paper: who writes it, what it answers, and how the exam calls it
#let sheet(who, asks, body, exam) = block(width: 100%, height: 100%, stroke: 0.8pt + ink, radius: 1.5pt, inset: (x: 6pt, top: 5pt, bottom: 5pt), breakable: false)[
  #set text(size: 9.2pt)
  #set par(leading: 0.5em)
  #cond(who, weight: 700, size: 9.4pt) #h(3pt) #text(fill: soft-ink)[#asks] #h(1fr) *#exam*
  #v(1mm)
  #body]
#let fact(a, b) = block(width: 100%, height: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.52em); *#a* #b]

#let pages = flat-pages[
#opener(
  before: (("A3.1.1", [why more than one table?]),),
  story: [On the site, lesson A3.2.1 sorts what people say about a library.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    Last Saturday the book was one big sheet. Now it gets a plan on three pages: one by the organizer, one by you, one by the friend who looks after the laptop. On Thursday the friend puts in a faster disk.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  [Which pages must be written again? #h(1fr) #pick[the organizer’s] #h(4mm) #pick[yours] #h(4mm) #pick[the friend’s]]
})

#sec([Like this], [one rule on three pages])
The rule: *every copy has one owner.* A bar at the end of a line means one, and toes mean many.
#grid(columns: (103mm, 1fr), rows: (50mm, 25mm), column-gutter: 3mm, row-gutter: 3mm,
  sheet([the organizer’s page], [What is there?], [
    #align(center, er(D.organizer))
    #v(1fr)
    Read *owns* from both ends. One copy has one collector: the bar at #mono("Collector"). One collector can have many copies: the toes at #mono("Copy").], [conceptual schema]),
  sheet([your page], [Which tables?], [
    #v(0.5mm)
    #stack(spacing: 2.1mm, ..D.yours.map(t => rel(t.name, ..t.cols, size: 7.8pt)))
    #v(1fr)
    The line *owns* is the column #mono("owner") now. #linebreak()
    #text(fill: soft-ink)[Underlined: primary key. Star: foreign key.]], [logical schema]),
  grid.cell(colspan: 2, sheet([the friend’s page], [Which types, which indexes, which files?], [
    #v(0.4mm)
    #grid(columns: (74mm, 1fr, 41mm), column-gutter: 5mm,
      D.friend.types.map(t => [#mono(t.column + " " + t.type): \ #t.says.]).join(linebreak()),
      [An index on #mono(D.friend.index): a sorted list, so that the laptop finds the copies of one person fast.],
      [Each table is a file on the laptop’s old disk.])], [physical schema])))
#v(-1mm)
On Thursday the files move to the new disk. That changes the friend’s page, and nothing on the other two.
#tint-note([Your turn])[From next week #mono("called") may have 30 letters. Which page must be written again? #blank(w: 34mm)]

#sec([Die die must know], [the words for it])
#grid(columns: (1fr, 1fr, 1fr, 1fr), rows: 20.5mm, column-gutter: 3mm,
  fact([Schema:], [the plan of a database. It says what may stand there, and it holds no rows.]),
  fact([Conceptual:], [things, and how they belong together. No columns, no computer.]),
  fact([Logical:], [tables, columns and keys, for any DBMS and any machine.]),
  fact([Physical:], [types, indexes and files, for one DBMS on one machine.]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Another rule: every card belongs to one series, and a series has many cards.
  #table-part("a", m: 1, grid(columns: (1fr, 74mm), column-gutter: 4mm, align: (left + top, left + top), [On the organizer’s page, the line for this rule still needs its two signs. Draw them.], er(D.q1)))
  #part("b", m: 1)[On your page this rule stands in the column #blank(w: 24mm) of the table #blank(w: 24mm).]
  #part("c", m: 1)[On the friend’s page stands #mono(D.text.column + " " + D.text.type): a text of at most #D.text.most letters, never empty. Describe a card that the laptop turns away now. #ln(1)]
]
#Q(2, parts: true)[
  Compare the organizer’s page in the worked example with yours.
  #part("a", m: 1)[Count them. #h(2mm) boxes: #blank(w: 10mm) #h(2mm) lines: #blank(w: 10mm) #h(2mm) tables: #blank(w: 10mm) #h(2mm) stars: #blank(w: 10mm)]
  #part("b", m: 1)[Three lines have become one column each. Which line has become a whole table, and what do you see at its ends? #ln(1)]
  #part("c", m: 1)[“#mono("Collector") could simply get a column #mono("wants")”, says the other helper. Paati wants the gecko and the chapteh. What goes wrong? #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  Four things are decided this week. For each one, tick every page that must be written again.
  #table-part("a", m: 2, ruled((1fr, 22mm, 18mm, 18mm), ([what is decided], [organizer], [you], [friend]), D.decided.map(s => (said(s), ..ticks(3))).flatten()))
  #part("b", m: 1)[Lay the organizer’s page at the top and the friend’s at the bottom. As a rule, a change on one page also means work on the pages #blank(w: 20mm) it, and no work on the pages #blank(w: 20mm) it.]
]
#Q(4, parts: true)[
  The friend writes #mono("owner INT NOT NULL UNIQUE"). #mono("UNIQUE") means: no value twice in this column. The friend wants to help: no copy may have two owners.
  #part("a", m: 1)[The Uncle in Blk 21 is number 1 and has the copies 101, 102 and 104. You type them in this order. Which of them does the laptop take? #blank(w: 30mm)]
  #part("b", m: 1)[Which sign on the organizer’s page does this word break, and what does the sign say? #ln(1)]
  #part("c", m: 1)[What on your page already takes care that a copy has one owner only? #ln(1)]
]

#page-end()
#Q(5, parts: true)[
  People send in photos of the real things, such as a house gecko. The friend has already made a table for them, and nobody else knows about it.
  #grid(columns: (69mm, 1fr), column-gutter: 3.5mm,
    box(stroke: 0.8pt + ink, inset: (x: 5pt, y: 6pt), radius: 1.5pt, width: 100%)[
      #set text(size: 8.7pt)
      *#mono(D.note.name)*
      #v(-1.2mm)
      #grid(columns: (4mm, 1fr), row-gutter: 1.75mm, ..D.note.lines.enumerate().map(((i, l)) => (
        text(fill: soft-ink, size: 8pt, str(i + 1)),
        [#if l.code != "" { mono(l.code) }#if l.code != "" and l.says != "" [, ]#said(l.says)])).flatten())],
    [#part("a", m: 1)[Write #mono(D.note.name) as on your page, with its keys. #ln(1)]
     #part("b", m: 1)[Photos per card: #h(2mm) #pick[one] #h(4mm) #pick[many] \ Cards per photo: #h(1.6mm) #pick[one] #h(4mm) #pick[many]]
    ])
  #v(-2.8mm)
  #part("c", m: 1)[Which two lines of the note never show on the other two pages? #blank(w: 10mm) and #blank(w: 10mm)]
]

#land(3)
#Q(6, parts: true)[
  At a debating competition an app shows who speaks where. It asks the database by name for #D.app.columns.map(mono).join([, ], last: [ and ]) of the table #mono(D.app.table). Does the app still work as it is?
  #table-part("a", m: 3, ruled((1fr, 16mm, 16mm), ([what happens at noon], [yes], [no]), D.noon.map(s => (said(s), ..ticks(2))).flatten()))
  #part("b", m: 1)[Which two of the five belong to the physical schema? What do they have in common? #ln(1)]
]
#Q(7, parts: true)[
  A museum has the same two tables, #mono("Picture") and #mono("Loan"), in three places: on a laptop, on a big computer with an index on #mono("title"), and on a tablet with the pictures of one hall only.
  #part("a", m: 2)[How many schemas are there? #h(1mm) conceptual: #blank(w: 12mm) #h(1mm) logical: #blank(w: 12mm) #h(1mm) physical: #blank(w: 12mm)]
  #part("b", m: 2)[“Three places, so every decision is made three times.” The museum wants a column for the width of the frame. What is decided once, and what is done three times? \
    once: #blank(w: 60mm) #h(1fr) three times: #blank(w: 60mm)]
]

#land(4)
#Q(8, parts: true)[
  A centre puts small rings with numbers on the legs of shorebirds. People report where they see such a bird. Each report is about one bird, and one bird can have many reports.
  #part("a", m: 2)[Describe the conceptual schema of this centre. #lines(1, gap: 6.4mm)]
  #part("b", m: 3)[Construct the logical schema: two tables with their keys, each with three columns or more. #lines(2, gap: 6.4mm)]
  #part("c", m: 3)[All reports from before 2000 move to a slower and cheaper disk. Explain which of the three schemas changes, and why the programs of the centre need no change. #lines(3, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same plan looks different from each flat. Knock on at least one door.])
#K(1)[In April 2018 a British bank moved its 5.2 million customers to new machines in one weekend. Every balance arrived, to the penny, but branches, telephone and app failed at once. The machines stood in two data centres. They had been set up in different ways, and only one of them had been tested. \
  On which of the three pages would you look for this mistake? #blank(w: 40mm) \
  Why could nobody find it in the logical schema? #blank(w: 76mm) \
  “We have compared every balance.” What did this test leave out? #ln(1)]
#K(9)[The organizer’s drawing says: every copy has one owner. In an old list, copy 105 stands twice, once with Kakak and once with Auntie. \
  “So the drawing is wrong.” Is that proved? #blank(w: 80mm) \
  Whom do you ask, and what? #blank(w: 104mm) \
  The organizer says: one owner only. How do you make sure that no list can say it again? #ln(1)]
#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([A schema holds the rows.], [The physical schema is the computer.], [The conceptual schema is a first sketch, to throw away later.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B1.1.2")[The organizer’s page leaves out the columns, and yours leaves out the types. Which of the four big ideas is this? #blank(w: 26mm) \ How does this help you? #ln(1)]
    M("A1.3.1")[Your program opens #mono("cards.db") by its name, and never asks where on the disk it lies. Who knows that? #blank(w: 34mm)]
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
    [- “Describe a schema”: say what stands in it, and then one thing that does not.
     - A logical schema without its keys is only half done.
     - “Explain which schema changes”: say what changes in it, and why the other two can stay.]
  },
  {
    v(2.5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Heard on Thursday night.
      #v(0.6mm)
      *Friend:* I have moved everything. \
      *You:* I have noticed nothing. \
      *Friend:* That is the nicest thing you have ever said.]
  })

#v(1fr)
#next-door-line[Paati has no card yet. May she stand in the book?]
]

#let key = keyplan(
  doors-note: [The other eight: in the next flats.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 35 minutes: the guess, the worked example, “Jio a friend” (see below), questions 1 to 4.
      + Homework: questions 5 to 7 and one door, on the site.
      + Next lesson, 12 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [three sheets and an eraser])[Lay three sheets one under the other: organizer, you, friend. One of the pair says a wish for the book: “We also want to know who drew a card!” The other one puts an eraser on the sheet where this is decided, and pushes it over every sheet that must be written again.]
    kp([Also can], [more than one right answer])[Some books put the types into the logical schema. A learner who says so, with this reason, gets the mark. In question 1(c) one reason is enough. In question 2(c) any answer is right that sees two values for one place. In question 8(b) other columns are fine, as long as the star stands in the table of the reports.]
    kp([Two speeds], [same flat])[*More time:* mark on all three pages of the worked example what belongs to the line *owns*. \ *Flying:* find a change of the conceptual schema that no program would notice. Some papers call the idea of question 6(b) physical data independence.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
