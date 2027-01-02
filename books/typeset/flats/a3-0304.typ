// Blk 3 #03-04: Aggregate functions. Its plan is blueprint/maps/a3-0304.json. Its tables and queries come from
// code/make_a3_0304_data.py, which reads the rows of the cards and of three small databases and asks every query in SQLite.
// Places to write are left empty here, and answers are not kept here.
#import "../tables.typ": *
#import "../flat.typ": *   // after the kit for tables, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.3.4", compact: true)
#let D = json("../gen/a3-0304.json")
#let c = F.colour

#let num(n) = if n >= 1000 { let t = str(calc.rem(n, 1000)); num(calc.quo(n, 1000)) + "," + "0" * (3 - t.len()) + t } else { str(n) }
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 5.8mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let low = box(width: 1fr, height: 5mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))   // on the fullest page
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.2mm)#body]
#let caption(body) = block(below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
// a part whose answer stands in a picture: its letter beside the head of the picture, its marks beside the foot
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// the letter of a query, in a ring
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, l)))
#let beside(a, b, gap: 5mm, cols: (auto, 1fr)) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: cols, column-gutter: gap, align: left + top, a, b))
// a table with a ruled head, for answers. Places to write are empty; split: thin lines between the columns
#let ruled(cols, heads, rows, row-h: 6mm, size: 9.2pt, lefts: (0,), head-h: auto, split: false) = { set text(size: size); table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if split and x > 0 and y > 0 { 0.5pt + rule-grey } else { none }),
  ..thead(..heads), ..rows) }
// the empty answer of a query: its columns, and more rows than it needs
#let empty(..cols, rows: 4, w: 36, write: 5) = table-of((cols: cols.pos(), rows: ((("",) * cols.pos().len()),) * rows, ask: ("rows",), keys: false, size: 7.8, write: write, w: w))
// a query with its letter at the left
#let lettered(l, code, w) = grid(columns: (5.6mm, w), align: (left + top, left + top), move(dy: 1.1mm, dot(l)), sql(code.join("\n"), numbers: false, width: w))

// what the sentences of the pages say about the rows, read from the data. The build stops if one of them no longer holds
#let copies = D.copy1.rows + D.copy2.rows
#assert(D.collector.rows.len() == 6 and copies.len() == 14 and D.called_out == "Uncle" and D.worked.left.rows.last() == ("Uncle", 6) and D.worked.right.rows.len() == 5, message: "the worked example: six people, fourteen copies, Uncle with 6, five rows at the right")
#assert(D.worked.sql.len() == 4 and D.five.sql.len() == 4 and D.q2.len() == 5 and D.q4.sql.len() == 4 and D.q6.sql.len() == 4, message: "the numbers of the lines that the texts name")
#assert(D.q3.tally.rows.len() == 7 and D.q3.whole == 6 and D.q3.half == 5.5 and D.q4.all == 14 and D.q5.crease == 108, message: "questions 3 to 5")
#assert(D.d6 == (homes: 1500000, dark: 10000, minutes: 30) and (D.d9.copies, D.d9.organizer, D.d9.helper) == (14, "2.8", "2.33"), message: "doors 6 and 9")

#let pages = flat-pages[
#opener(
  before: (("A3.3.2", [groups, HAVING]), ("A3.2.1", [foreign keys])),
  story: [On the site: lesson A3.3.4.],
  side: { v(3mm); align(right, table-of(D.collector)) },
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    The organizer wants to thank whoever has the most cards in the book. The other helper asks the database, and the answer says: *#D.called_out, 6*. So the organizer calls for the Uncle with six cards. Nobody at the tables has six.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      [(a) Nobody has six. So whose cards are these six? #rest \ (b) Six people are in the book. How many rows has the right answer? #h(1fr) #blank(w: 11mm)]
      v(0.6mm)
    })])

#sec([Like this], [one line decides who is counted together])
#let small-print(body) = { set text(size: 9.4pt); set par(leading: 0.54em); body }
#grid(columns: (70mm, auto, auto), column-gutter: 1fr, align: top,
  {
    sql(D.worked.sql.join("\n"))
    v(1mm)
    small-print[Line 3 puts each copy beside its owner. Line 4 makes the groups (a heap, as in \#03-02), and the answer has one row for each group.]
  }, table-of(D.copy1), table-of(D.copy2))
#beside({
    grid(columns: (auto, auto), column-gutter: 4mm, align: top,
      { caption[Line 4 as typed]; table-of(D.worked.left) },
      { caption[Another line 4]; table-of(D.worked.right) })
  }, small-print[At the left, line 4 is as the helper typed it: the word decides who is counted together. At the right, it says #box(sq(D.worked.by_person, size: 8pt)) Now the number decides, and two rows say Uncle, with three cards each. Write `collector_id` into line 1 as well, and the answer also says which Uncle.

    Paati is in neither answer: she has no copy yet, so line 3 finds nothing to put beside her.], gap: 7mm)
#v(1mm)
#grid(columns: (110mm, 1fr), column-gutter: 5mm, align: top,
  {
    sql(D.five.sql.join("\n"))
    v(-0.5mm)
    ruled((14mm, 1fr, 14.6mm, 14.4mm, 12.4mm, 13mm, 12.4mm), ([series], [its cards, and \ the print run of each], [COUNT(\*) \ rows], [SUM \ added up], [AVG \ average], [MIN \ smallest], [MAX \ largest]),
      D.five.rows.map(r => r.map(x => [#x])).flatten(), row-h: 4.5mm, lefts: (0, 1), size: 8.8pt)
  }, {
    small-print[COUNT is one of five *aggregate functions*. Each of them makes one value out of many rows. The print run says how many of a card were printed. In words, AVG is also AVERAGE.]
    tint-note([Your turn])[#set text(size: 9.4pt); #set par(leading: 0.54em); Leave out line 4, and the word `series` in line 1. What is the answer now, and how many rows has it? #ln(1)]
  })

#page-end()
#sec([Die die must know], [three facts about groups])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [GROUP BY decides which rows are counted together.], [The answer has one row for each group.]),
    (2, [Without GROUP BY all rows are one group,], [and a function such as COUNT gives one row.]),
    (3, [WHERE looks at rows, HAVING at groups.], [WHERE comes before the groups are made, HAVING after.]),
  ).map(((n, a, b)) => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.3pt); #set par(leading: 0.52em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #part("a", m: 2)[Work out the answers of A, B and C by hand, from the rows of the worked example.]
  #block(width: 169mm, above: 0.5em, below: 0.4em, grid(columns: (auto, auto, auto), column-gutter: 1fr, align: bottom,
    ..(("A", 43.4mm, "state"), ("B", 63.4mm, "block"), ("C", 43.4mm, "block")).map(((l, w, head)) => { lettered(l, D.q1.at(lower(l)), w); v(-1mm); move(dx: 5.6mm, empty(head, "COUNT(*)", rows: 3, write: 4.8)) })))
  #part("b", m: 1)[What does the number beside Blk 26 count? In B #low In C #low]
  #part("c", m: 1)[The numbers of A and those of B have the same sum: #blank(w: 11mm). Why must they? \ #low]
]
#Q(2, parts: true)[
  Which cards have at least two copies that are not worn? The other helper types this.
  #block(width: 100%, above: 0.6em, below: 0.3em, grid(columns: (52.6mm, 59mm, 1fr), column-gutter: (3mm, 9mm), align: top,
    sql(D.q2.join("\n")),
    part("a", m: 2)[How many are left after … #v(-0.8mm) #ruled((1fr, 1fr, 1fr, 1fr), ([line 2? \ rows], [line 3? \ rows], [line 4? \ groups], [line 5? \ groups]), ([],) * 4, row-h: 7.4mm, lefts: (), split: true)],
    part("b", m: 1)[Write the answer. #v(-1.2mm) #empty("card_no", "COUNT(*)", rows: 3, w: 30, write: 4.8)]))
  #part("c", m: 2)[Card 012 has two copies in the book, 104 and 111. Why is it not in the answer? \ Line #blank(w: 8mm) takes away copy #blank(w: 12mm), because #low \ Line #blank(w: 8mm) takes away the card, because #low]
]
#Q(3, parts: true)[
  #block(width: 100%, above: 0.2em, below: 0.2em, grid(columns: (auto, 1fr), column-gutter: 4mm, align: top, table-of(D.q3.tally), {
    [Last Saturday the other helper wrote down every half hour how many people sat at tables 1 and 2. Table 2 opened at 19:15. At 20:00 nobody counted. At 20:30 table 2 was empty. *NULL* says: nothing is written here.]
    part("a", m: 2)[#sq("GROUP BY place") gives one row for each table. Fill them in. SUM, AVG, MIN and COUNT(people) leave out NULL. #v(-1mm) #table-of((..D.q3.blank, write: 5.4))]
  }))
  #part("b", m: 2)[Somebody types 0 in place of the two NULLs. Which three numbers in the first row change, and to what? #low]
  #part("c", m: 1)[For both tables together AVG(people) gives #D.q3.whole. The helper adds the two averages of (a), halves the sum and gets #D.q3.half. What is wrong with this? #low]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  Paati has no copy yet, but she shall be on the list, with a 0. The helper writes one word more.
  #beside(sql(D.q4.sql.join("\n"), width: 78mm), {
    [*LEFT JOIN* keeps every row of the table at its left, here Collector. Where the other table has no partner for a row, its columns get NULL.]
    part("a", m: 1)[JOIN gives #D.q4.all rows. How many does line 3 give now? #rest]
  })
  #table-part("b", m: 1, grid(columns: (1fr, auto), column-gutter: 4mm, align: top, [One of them is for Paati. Write what is missing in her row.], table-of(D.q4.row)))
  #part("c", m: 1)[Which number does COUNT(\*) print for Paati, and why? #rest]
  #part("d", m: 2)[Which of these, in place of COUNT(\*), give Paati a 0 and change nothing else? Tick them. \
    #v(0.6mm) #("copy_id", "called", "owner", "block").map(x => pick(sq("COUNT(" + x + ")"))).join(h(7mm))]
]
#Q(5, parts: true)[
  How many copies of each state are there, without the worn ones? You type A, the other helper B.
  #block(width: 100%, above: 0.7em, below: 0.3em, grid(columns: (auto, auto, 1fr), column-gutter: (4mm, 6mm), align: top,
    lettered("A", D.q5.A, 43.4mm), lettered("B", D.q5.B, 43.4mm),
    { set text(size: 9.2pt)
      table(columns: (12mm,) + (1fr,) * 4, rows: (4.8mm, 4.8mm, 6mm, 6mm, 6mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 2pt, y: 2pt),
        stroke: (x, y) => (bottom: 0.6pt + if y == 1 { ink } else if y == 0 { none } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x in (1, 3) and y > 0 { 0.6pt + rule-grey } else { none }),
        table.cell(fill: pale)[], table.cell(colspan: 2, fill: pale, cond([(a) at noon], weight: 700, size: 7.6pt)), table.cell(colspan: 2, fill: pale, cond([(b) at night], weight: 700, size: 7.6pt)),
        ..([state], [A], [B], [A], [B]).map(x => table.cell(fill: pale, cond(x, weight: 700, size: 7.6pt))),
        ..("good", "new", "worn").map(s => ([#s], [], [], [], [])).flatten()) }))
  #part("a", m: 1)[What do A and B answer at noon? Write “none” where an answer has no such row.]
  #part("b", m: 1)[During the evening copy #D.q5.crease gets a crease, so it is worn now. What do they answer at night?]
  #part("c", m: 1)[Say in words what B really asks. #rest]
  #part("d", m: 1)[C is B with the last line #sq(D.q5.C) Can C ever answer something else than A? Say why. #rest]
]
#Q(6, parts: true)[
  The query of \#03-02 that counts the copies of each series is right. Now the organizer also asks how many cards were printed for each series, and the helper adds SUM(print_run) to line 1.
  #beside(sql(D.q6.sql.join("\n"), width: 82mm), align(center, table-of(D.q6.answer)))
  #part("a", m: 1)[Animals had 320 in the worked example. Show where the 920 comes from. #rest]
  #part("b", m: 1)[Which series has the right sum all the same, and why? #rest]
  #part("c", m: 2)[The helper writes #sq("SUM(DISTINCT print_run)"), so each number is added only once. Which two series are right now? Why does this not mend the others? #ln(2)]
  #part("d", m: 1)[So two queries are needed. Which line goes out of the one for the print runs? #rest]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  A chain has three swimming pools for dogs. Every evening each pool sends the office one line.
  #v(0.6mm)
  #ruled((24mm, 1fr, 1fr, 1fr, 1fr, 1fr, 1fr), ([pool], [visits], [minutes in all], [shortest visit], [longest visit], [average visit], [different dogs]),
    D.q7.map(r => r.map(x => [#x])).flatten() + ([*all three*],) + ([],) * 6, row-h: (5mm, 5mm, 5mm, 7.4mm), split: true)
  #part("a", m: 3)[Fill in the last row for the whole chain. Write “cannot” where the three lines do not tell.]
  #part("b", m: 1)[Name a column that need not be sent, and say how the office gets it from two others. \ #rest]
  #part("c", m: 1)[What would the pools have to send, so that nobody needs to write “cannot”? \ #rest]
]
#Q(8, parts: true)[
  A school hangs up how its groups did: a query with #sq("GROUP BY subject") fills the board every day. Grades are whole numbers from 1 to 7, and no name stands there.
  #beside({ v(1mm); ruled((19mm, 17mm, 21mm), ([subject], [COUNT(\*)], [AVG(grade)]), D.q8.rows.map(r => r.map(x => [#x])).flatten(), row-h: 5.2mm) }, {
    part("a", m: 1)[Everybody can read the grade of one student off the board. Which grade is it? #rest]
    part("b", m: 1)[One of the two in Latin has a 4. What does this student find out, and how? #rest]
  })
  #part("c", m: 1)[On Tuesday somebody gives up Physics. Now the board says #D.q8.tuesday.at(0) and #D.q8.tuesday.at(1). Which grade did this student have? #rest]
  #part("d", m: 1)[From now on only groups of at least five stand there. Write the clause. #rest]
  #part("e", m: 1)[Which of (a), (b) and (c) is still possible with this clause? #rest]
]
#Q(9, parts: true)[
  #block(width: 100%, above: 0.2em, below: 0.2em, grid(columns: (auto, 1fr), column-gutter: 6mm, align: top, { table-of(D.q9.coral); v(2mm); table-of(D.q9.frame) }, {
    [A team grows corals on frames in the sea, and measures them once a year. A reef has one frame or more. Write a query for each wish.]
    part("a", m: 2)[For each kind: how many corals are there, and how long is the longest? #ln(2)]
    part("b", m: 4)[For each reef: how long are its corals on average? Only reefs where this is more than 12 cm. #ln(5)]
    small-print[Check (b) by hand: one reef only just gets in.]
  }))
]

#page-end()
#Q(10, parts: true)[
  A shop wants its dearest second-hand camera in the window. Three people type a query.
  #beside(table-of(D.q10.camera), {
    grid(columns: (6mm, 1fr), row-gutter: 2.2mm, align: left + horizon, ..("P", "Q", "R").map(l => (dot(l), sq(D.q10.sql.at(l), size: 8.4pt))).flatten())
    part("a", m: 1)[P answers #blank(w: 14mm), and #blank(w: 10mm) cameras have this price.]
    part("b", m: 1)[Most products refuse Q. Why can they not answer it? #ln(1)]
  })
  #part("c", m: 1)[How many rows does R give, and why does it not help the shop? \ #rest]
  #part("d", m: 1)[Write a query with the clauses of \#03-02 that puts the dearest cameras at the top. #ln(1)]
]
#land(4)
#Q(11, parts: true)[
  A town keeps a database of its street lamps. The column `days` says how many days it took until a lamp was mended. It is NULL as long as the lamp is dark. Today is 1 March 2027.
  #beside(grid(columns: 2, column-gutter: 4mm, table-of(D.q11.lamp), table-of(D.q11.fault)), {
    part("a", m: 2)[State what COUNT(\*) and COUNT(days) give for the whole table Fault. \ COUNT(\*) #blank(w: 12mm) #h(1fr) COUNT(days) #blank(w: 12mm)]
    grid(columns: (6mm, 1fr), align: left + top, [(b)], [Construct an SQL query that returns each street with its number of faults and the average number of days, for streets with more than two faults.])
  })
  #with-marks(5, ln(5))
  #part("c", m: 2)[Determine the rows that this query returns. #ln(2)]
  #part("d", m: 3)[The town writes: “Lamps are mended faster in Mill Lane than in Quay Road.” Explain why the two averages do not show this. #ln(4)]
]
#page-end()
#sec([Knock next door], [other points of view], note: [Who is counted looks different from each flat. Knock on at least two doors.])
#K(6)[A report: “On average a home had no power for 12 seconds last year.” In yours it was half an hour. \ Say there are #num(D.d6.homes) homes, and all year there was only your power cut: #num(D.d6.dark) homes for #D.d6.minutes minutes. Show that the report is right. #rest \ Which of the five functions should stand in the report beside AVG? #rest \ A table Cut has a row only for a home that had a power cut. What does AVG(minutes) say there, and who is missing? #rest]
#K(9)[The organizer writes: “On average a collector has #D.d9.organizer copies in the book.” The other helper has worked out #D.d9.helper. Both have divided #D.d9.copies. By what, and who makes the difference? #rest \ Which of the two answers the question “How many copies does somebody have who has any?” And what does the other one answer? #rest \ Every home found five cards. Why is neither of them 5? #rest]
#K(10)[“Construct an SQL query that returns each street with its longest repair in days. [3]” One mark is for SELECT, one for the two tables, one for the groups. Mark two answers. \ #sq(D.d10.P.join(" "), size: 7.6pt) \ It gets #blank(w: 9mm) of 3, because #rest \ #sq(D.d10.Q.join(" "), size: 7.6pt) \ It gets #blank(w: 9mm) of 3, because #rest]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([COUNT(\*) gives 0 for somebody who has no row.], [AVG counts an empty cell as 0.], [HAVING is a WHERE that stands at the end.], line-gap: 7mm, gap: 1em)
    sec([Letterbox], [mail from other flats])
    M("B2.3.3")[A loop adds up a list. What else does it need for AVG, and what must it check before it divides? \ #blank(w: 70mm)]
    v(0.6mm)
    M("B4.1.5")[On Copy, COUNT(DISTINCT state) gives 3. What has DISTINCT made of the 14 words? #blank(w: 24mm)]
    v(0.6mm)
    M("A3.3.2")[In the worked example somebody forgets ON in line 3, and groups by `collector_id`. Which number stands beside every name? #blank(w: 20mm)]
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Construct:* write the clauses in their order: SELECT, FROM, JOIN with ON, WHERE, GROUP BY, HAVING, ORDER BY.],
      [A column in SELECT that stands outside a function belongs in GROUP BY as well.],
      [*Explain* an average: who is in it, who is not?])
    v(2mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      The Uncle with six cards has not turned up yet. The organizer is keeping a chair for him.
    ]
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(0.6mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[A board hangs beside the tables. Who may read what on it?]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: Agak-agak, the worked example, Landing 1.
      + Lesson 2: Landing 2 and question 7.
      + Homework: questions 8 to 10, and two doors.
      + Next lesson, 20 minutes: question 11, against the clock.
    ]
    kp([Jio a friend], [guess my rows])[One writes down five whole numbers from 1 to 10. The other hears only COUNT, SUM, MIN and MAX, and writes down five numbers that fit. How many are the same? What would you still have to hear?]
    kp([Also can], [more than one right answer])[In question 7(b) more than one column is right, and in question 8(d) more than one clause. In questions 9 and 11 the two tables may change places.]
    kp([Two speeds], [same flat])[*More time:* write the fourteen rows of Copy on slips, and make the groups by hand, by word and by number. \ *Flying:* when is the average of the averages right after all? Find the rule.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
