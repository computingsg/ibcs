// Blk 3 #03-02: Querying two tables. Its plan is blueprint/maps/a3-0302.json. Its tables, queries and lists come from
// code/make_a3_0302_data.py, which reads the rows of the cards (code/cards.json) and runs every query that is printed here.
#import "../tables.typ": *
#import "../flat.typ": *   // after the kit of the tables, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.3.2")
#let D = json("../gen/a3-0302.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a piece of SQL in a sentence, in one piece
#let sb(s, size: 8.8pt) = box(sq(s, size: size))
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, lefts: (0,), pad-y: 2.2pt) = table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: pad-y),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// a part that stands beside others: its letter, its first line, and under that a list to fill, with the marks beside its foot
#let beside-part(l, first, body, m: none, w: auto) = box(width: w, grid(columns: (6mm, if w == auto { auto } else { 1fr }, 5mm), row-gutter: 1.4mm, align: (left + top, left + top, right + bottom),
  [(#l)], grid.cell(colspan: 2, first), [], body, [#plan((t: "m", m: m))#marks(m)]))
// text at the left and a table at the right, which reaches into the margin of the marks
#let wide(left-body, right-body, gutter: 12mm) = pad(right: -9mm, grid(columns: (1fr, auto), column-gutter: gutter, align: (left + top, right + top), left-body, right-body))
// an empty list to write a result into
#let result-of(cols, n, w: none) = table-of((name: none, cols: cols.map(x => (id: x)), rows: ((none,) * cols.len(),) * n, ask: ("rows",), write: 5.5, size: 7.6) + if w != none { (w: w) } else { (:) })

#let pages = flat-pages[
#opener(
  before: (("A3.1.1", [Tables that point]), ("A3.2.4", [Keys in SQL]), ("A1.2.4", [AND, OR, NOT])),
  story: [On the site, lesson A3.3.2 looks for a library’s missing book.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    “Who has a gecko?” asks a child. The copies stand in one table, each with the number of its owner. What the owners are called stands in another. So the answer has to come out of two tables at once.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  [The gecko is card 007. How many rows will the answer have? #h(1fr) #pick[4] #h(3mm) #pick[3] #h(3mm) #pick[1] \ The Uncle from Blk 21 has two geckos. How often is this Uncle in the answer? #blank(w: 12mm) #h(1fr) #text(size: 8.8pt, fill: soft-ink)[See the facing page.]]
})

#sec([Like this], [four clauses, four steps])
#grid(columns: (104mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  {
    sql(D.gecko.query, title: "Who has a gecko?")
    v(1mm)
    set text(size: 9.3pt)
    set par(leading: 0.5em)
    [SELECT stands at the top of the query, and its work comes last. The Uncle from Blk 21 comes out twice, once for each copy.]
    v(-1mm)
    text(size: 8.6pt, fill: soft-ink)[In the exam a row is also called a _record_, and a column a _field_.]
  },
  {
    set text(size: 9pt)
    set par(leading: 0.42em)
    let s = D.gecko.steps
    ruled((15mm, 1fr, 9mm), ([], [what the database does], [rows]), (
      sq("FROM"), [takes the table Copy], [#s.at(0)],
      [#sq("JOIN") \ #sq("ON")], [puts its owner beside each copy], [#s.at(1)],
      sq("WHERE"), [keeps the rows with card 007], [#s.at(2)],
      sq("SELECT"), [shows 2 of the #D.gecko.columns columns], [#s.at(3)]), row-h: (5.4mm, 8.4mm, 5.4mm, 5.4mm), lefts: (0, 1))
  })
#align(center, join-of(D.gecko.join))

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([JOIN puts rows side by side:], [every row of one table beside every row of the other. ON keeps the pairs that belong together, mostly a foreign key and its primary key.]),
    ([WHERE chooses rows, SELECT columns.], [WHERE looks at one row after the other, and keeps those for which it is true.]),
    ([Every row that fits comes out,], [even if it looks like another one. Without ORDER BY, no order is promised.]),
  ).map(((a, b)) => block(width: 100%, height: 21mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))
#tint-note([Your turn])[Who has the *Dragon playground*, card 019? Change one line: #blank(w: 1fr) \ What comes out? #blank(w: 1fr)]

#page-end()
#sec([The book at noon], [four tables], note: [The tables open in the evening, so nobody has swapped yet.])
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  table-of(D.book.copy),
  {
    grid(columns: (auto, 1fr), align: (left + top, right + top), table-of(D.book.card), table-of(D.book.collector))
    v(1.6mm)
    grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + horizon), table-of(D.book.want),
      { set text(size: 9.1pt); set par(leading: 0.5em); [Who would like which card. Of the #D.book.want.sub.split(" ").at(2) wishes, only Ah Boy’s stands here.] })
  })

#land(1)
#Q(1, parts: true)[
  Only line 4 of the query of the geckos changes. Write the rows that come out, in any order.
  #grid(columns: (auto, auto, auto), column-gutter: 1fr, align: left + top,
    ..("a", "b", "c").zip(D.q1, (51mm, 51mm, 56mm)).map(((l, q, w)) => beside-part(l, w: w, sb(q, size: 7.8pt), result-of(("called", "block"), 4, w: 38), m: 1)))
  #part("d", m: 1)[Two people live in Blk 26. How many of the two stand in your answer to (c), and why? #lines(1, gap: 6.4mm)]
]
#Q(2, parts: true)[
  The other helper is in a hurry and leaves ON out. Some databases refuse this. Ours does not.
  #part("a", m: 2)[How many rows come out of #sb(D.q2.all)? #blank(w: 16mm) \ How many, when #sb(D.q2.on) is added? #blank(w: 16mm)]
  #part("b", m: 1)[Now the query of the geckos, where line 3 is only #sb("JOIN Collector"). \ Rows that come out: #blank(w: 16mm) #h(6mm) Rows that say Paati: #blank(w: 16mm)]
  #part("c", m: 1)[Each of these rows is a copy beside a person. In how many is this person the owner? #blank(w: 1fr)]
]
#Q(3, parts: true)[
  Ah Boy, number 5, asks: “Somebody here has the card that I want. Which copies are there, and who has them?” The query runs, and copies 111 and 112 come out.
  #v(-0.6mm)
  #grid(columns: (92mm, 1fr), column-gutter: 5mm, align: (left + horizon, left + horizon),
    sql(D.q3),
    {
      part("a", m: 1)[Whose copies are 111 and 112? \ #blank(w: 1fr)]
      part("b", m: 1)[Which copies should come out? \ #blank(w: 1fr)]
    })
  #part("c", m: 1)[Say line 3 in words: “It puts each wish beside a copy that #blank(w: 1fr)”]
  #part("d", m: 1)[Write line 3 so that it says what Ah Boy asks. #blank(w: 1fr)]
]

#page-end()
#land(2)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  table-of(D.beside),
  {
    sec([More words], [for the query])
    set text(size: 9.1pt)
    set par(leading: 0.45em)
    ruled((34mm, 1fr), ([you write], [it means]), D.words.map(((a, b)) => (sq(a, size: 8pt), b)).flatten(), row-h: auto, pad-y: 3.4pt, lefts: (0, 1))
    v(1mm)
    [On the left, every copy stands beside its card. Questions 5 to 7 begin with this table.]
  })
#Q(4, parts: true)[
  Everybody who has a gecko is invited to the photo, and the organizer needs a list. In the query of the geckos, only the first line changes.
  #table-part("a", m: 3, {
    ruled((8mm, 1fr, 34mm), ([], [first line], [how many rows?]), D.q4.enumerate().map(((i, l)) => ([*#"ABC".at(i)*], sq(l), [])).flatten(), row-h: 6.4mm, lefts: (1,))
  })
  #part("b", m: 1)[The organizer puts out one chair for each row of list B. Is that enough? Say why. #lines(1, gap: 6.4mm)]
]
#Q(5, parts: true)[
  Nenek says: “I would like a House gecko or a Chapteh, and it must be new.” The other helper types it just like that. Copies 101, 102, 103 and 112 come out: four geckos, and most of them are not new.
  #v(-0.6mm)
  #grid(columns: (116mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    sql(D.q5),
    part("a", m: 1)[What did the database put together first? \ #pick[the OR] #h(3mm) #pick[the AND]])
  #part("b", m: 1)[So which cards did it look for? Say it in words. #lines(1, gap: 6.4mm)]
  #part("c", m: 1)[Put one pair of brackets into lines 4 and 5, so that it understands Nenek.]
  #part("d", m: 1)[Which copies come out now? #blank(w: 1fr)]
]
#Q(6, parts: true)[
  Here is an answer without its query. Somebody had asked Copy beside Card.
  #wide(part("a", m: 2)[Write two WHERE lines that give just these two rows. They look at different columns. #sql-lines(("WHERE", "WHERE"), gap: 6.8mm)],
    move(dy: 1mm, table-of(D.q6.table)))
  #part("b", m: 1)[Can you tell from the two rows which of your lines it was? Say why. #blank(w: 1fr)]
  #part("c", m: 1)[Invent a new card whose copies only one of your lines finds. #blank(w: 1fr)]
]

#page-end()
#sec([Like this], [the copies in heaps], note: [How many copies are there of each series?])
#grid(columns: (1fr, 68mm), column-gutter: 6mm, align: (left + top, left + top),
  {
    sql(D.heaps.query)
    set text(size: 9.3pt)
    set par(leading: 0.5em)
    [*GROUP BY* makes heaps: rows with the same series go together. Each heap becomes one row, and #sq("COUNT(*)") counts what lies in it. Beside #sq("COUNT(*)") you show only what GROUP BY names.]
  },
  {
    table-of(D.heaps.table + (w: 68))
    set text(size: 9.3pt)
    set par(leading: 0.5em)
    [*HAVING* looks at whole heaps: under line 4, #sb(D.heaps.having) keeps only #D.heaps.stays.]
  })
#Q(7, parts: true)[
  #wide({
      part("a", m: 2)[Now count only new copies. Write the line that is missing. \ #blank(w: 1fr) between lines #blank(w: 8mm) and #blank(w: 8mm)]
      part("c", m: 1)[Back to all #D.book.copy.rows.len() copies. Only series with more than 3 of them should stay. The database refuses #sb("WHERE COUNT(*) > 3"). Which line works? #blank(w: 1fr)]
    },
    beside-part("b", [What comes out of (a)?], result-of(("series", "COUNT(*)"), 4, w: 40), m: 1))
]

#land(3)
#Q(8, parts: true)[
  #wide(gutter: 11mm)[*There may be glass in the jars.* The maker takes back all chilli paste that was packed from 3 to 5 November 2026. The garlic paste is fine. Every shop that got such jars is phoned, once. The list of shops is in alphabetical order.
    #part("a", m: 5)[Write the query that makes the list.
      #sql-lines(("SELECT", "FROM", "JOIN", "ON", "WHERE", "AND", none, "ORDER BY"), gap: 6.5mm, end: true)]][
    #stack(dir: ttb, spacing: 2.6mm, table-of(D.q8.batch), table-of(D.q8.delivery))]
  #part("b", m: 1)[Which shops come out, in order? #blank(w: 1fr)]
  #part("c", m: 1)[The Corner shop has jars of 3 November. Is it phoned? Say why. #blank(w: 1fr)]
]
#Q(9)[
  At a film festival, films of medium length start at 8 p.m.: #sb(D.q9.line). Which lines choose the same films, whatever is in the table? If not, which length shows it?
  #ruled((8mm, 1fr, 30mm, 38mm), ([], [line], [the same films?], [if not: how many minutes?]), D.q9.others.enumerate().map(((i, l)) => ([(#"abcde".at(i))], sq(l), [#pick[yes] #h(2mm) #pick[no]], [])).flatten(), row-h: 5.7mm, lefts: (1,))
]

#page-end()
#Q(10, parts: true)[
  As a rule, a lift in Singapore is serviced at least once a month. A firm looks after six lifts, numbers 1 to #D.q10.lifts. #box(rel("Visit", "_visit_id", "lift_no*", "day")) holds the visits of a month. This is the list for November.
  #grid(columns: (85.5mm, auto, 1fr), column-gutter: 5mm, align: (left + top, left + top, left + horizon),
    sql(D.q10.query), table-of(D.q10.table), [“The smallest number is 1,” says the boss. “So every lift has had its visit.”])
  #part("a", m: 2)[Is the boss right? Say how you know. #ln(1)]
  #part("b", m: 1)[How does a lift without a visit show in such a list, and why? #ln(1)]
  #part("c", m: 1)[In December the boss has one second for the list. What is the quickest check that no lift was forgotten? #blank(w: 1fr)]
]

#land(4)
#Q(11, parts: true)[
  #wide(gutter: 12mm)[A firm sets up portable toilets at weddings, races and concerts. It keeps them in two tables.
      #part("a", m: 2)[Identify the foreign key in these tables, and outline what it is for. #lines(2, gap: 6.4mm)]
      #part("b", m: 4)[Construct an SQL query that outputs the number and the kind of every toilet at an event on a Saturday, with the highest number first. #lines(5, gap: 6.8mm)]][
    #stack(dir: ttb, spacing: 3mm, table-of(D.q11.event), table-of(D.q11.toilet))]
  #grid(columns: (96mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    sql(D.q11.query),
    part("c", m: 2)[State the output of this query. #lines(3, gap: 6.4mm)])
  #part("d", m: 2)[Distinguish between WHERE and HAVING. #lines(2, gap: 6.4mm)]
  #part("e", m: 2)[The query of part (c) should count only toilets at events with 300 guests or more. State the line that has to be added, and where it stands. #lines(1, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same query looks different from each door. Knock on at least two doors.])
#K(2, gap: 0mm)[
  You are building an archive of lullabies, with #num(D.doors.archive.recordings) recordings in #D.doors.archive.languages languages. Each recording has the number of its language, and the names of the languages stand in a second table.
][Rows that the JOIN gives with the right ON: #blank(w: 24mm) #h(1fr) without ON: #blank(w: 32mm) \ Next day, the same query with ON gives #num(D.doors.archive.later) rows. No recording was deleted. Why are some missing? #ln(1)]
#K(4, gap: 0mm)[
  You type origami into the search of a page with evening courses. One course comes out: “#D.doors.search.finds”. The page asks with #sb(D.doors.search.line).
][Tick the titles that have your word in them but are missed: \ #D.doors.search.others.map(x => pick(x)).join(h(1fr)) \ Mend the line. #blank(w: 1fr)]
#K(8, gap: 0mm)[
  “Why do you need ON?” asks somebody who is new in class. “I lay the two tables side by side: the first row beside the first row, the second beside the second.”
][With copies 101 to 106 and the six collectors, how many copies meet their owner? #blank(w: 1fr) \ What is wrong with the idea? #blank(w: 1fr)]

#grid(columns: (1fr, 80mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([JOIN knows by itself which rows belong together.], [DISTINCT gives me each person once.], [#sq("WHERE COUNT(*) > 3") keeps the large heaps.], line-gap: 7mm, gap: 1em)
    sec([Letterbox], [mail from other flats])
    M("A1.2.4")[#sb("NOT (minutes < 60 OR minutes > 90)"): which one is equivalent to it? Try 45. \ #pick(sq("NOT minutes < 60 AND NOT minutes > 90", size: 8pt)) \ #pick(sq("NOT minutes < 60 OR NOT minutes > 90", size: 8pt))]
    M("B2.4.2")[A linear search looks for every gecko in the table Copy. At how many of its rows does it look? #blank(w: 12mm)]
    M("A3.2.4")[#sb(D.q2.on): on which side may the same value stand twice, and why? #blank(w: 1fr)]
  },
  {
    sec([Lobang], [exam tips])
    {
      set text(size: 9.4pt)
      list(
        [Each clause earns its own mark. Write the ones that you know.],
        [Learn their order by heart. A right line in the wrong place is refused.],
        [Texts and dates stand in single quotes, numbers do not.],
        [Does a column stand in both tables? Write the table in front: #sb("Copy.card_no").])
    }
    v(2.5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[
      *You:* Who has the Rice dumpling? \ *A voice:* Me! \ *You:* One row. And the laptop is still starting.]
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.3pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })
#v(1fr)
#next-door-line[A card changes hands, and the book has to hear of it.]
]

#let key = keyplan(
  doors-note: [The other seven open on this level.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the guess, the example and Landing 1.
      + Lesson 2: Landing 2. For the heaps, cut out the rows of Copy.
      + Homework: Landing 3 and two doors, on the site.
      + Next lesson, 20 minutes: question 11, against the clock.
    ]
    kp([Jio a friend], [guess my line, after question 6])[One of two thinks of a WHERE line for Copy beside Card, and says only which copies stay. The other writes a line that fits. Is it the same? If not, which copy would show it?]
    kp([Also can], [more than one right answer])[Without ORDER BY, rows may stand in any order. In question 6(a) any line that fits all 14 rows will do, and in 8(a) two comparisons are as good as BETWEEN. “Heap” is the word of this flat, “group” that of the exam.]
    kp([Two speeds], [same flat])[*More time:* in question 1, lay a ruler under each row of Copy. \ *Flying:* ask for the geckos with FROM Collector JOIN Copy. What changes?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
