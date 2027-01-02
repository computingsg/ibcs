// Blk 3 #03-01: SQL’s languages: DDL, DML, DCL and TCL. Its plan is blueprint/maps/a3-0301.json. Its statements, and the
// numbers of the worked example, come from code/make_a3_0301_data.py, which runs every one of them.
#import "../tables.typ": *
#import "../flat.typ": *   // after the kit for tables, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.3.1")
#let D = json("../gen/a3-0301.json")
#let c = F.colour
#let B = D.book

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// the letter of a case, as the tables of the questions have it
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(l))))
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, lefts: (0,), fill: none) = table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// SQL in a cell of a table: one line, or several under each other
#let code-cell(lines, size: 8pt) = { set par(leading: 0.42em); for (i, l) in (if type(lines) == array { lines } else { (lines,) }).enumerate() { if i > 0 { linebreak() }; box(sq(l, size: size)) } }
#let words(list) = list.map(w => box(sq(w))).join([#h(1.5mm) ])

#let pages = flat-pages[
#opener(
  before: (("A3.1.1", [tables and keys]),),
  story: [On the site, lesson A3.3.1 sorts the statements of a school library into four boxes.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    The book now lives in five tables on a laptop. Whoever wants something from it writes a slip: one *statement* in *SQL*, the language of databases. Some slips change what stands in a table, some the table itself.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5.4pt, bottom: 5.6pt), {
  set text(size: 9.6pt)
  set par(leading: 0.56em)
  cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  [For one evening there is a sixth table, `Idea(title, votes)`, in which people propose new cards. A test row stands in it and has to go. After which statement can the first real idea be written down at once? #v(0.3mm)
   #pick(sq(D.example.at(3).sql.first())) #h(7mm) #pick(sq(D.example.at(4).sql.first())) #h(7mm) #pick[after both] #v(0.2mm)
   The notice board gets the right to read the table Card. How many rows of the book does this change? #blank(w: 12mm)]
})

#sec([Like this], [six slips, and three numbers to watch], note: [Count the tables, all their columns and all their rows.])
#{
  set text(size: 9.2pt)
  let number(n, new) = if new { table.cell(fill: c.tint, text(weight: 700, str(n))) } else { [#n] }
  ruled((7mm, 1fr, 12.5mm, 14.5mm, 10.5mm, 63mm), ([], [slip], [tables], [columns], [rows], [what it touches]),
    ([], [_the book at noon_], [#B.tables], [#B.columns], [#B.rows], [])
    + D.example.enumerate().map(((i, s)) => (dot(i + 1), code-cell(s.sql), ..s.now.zip(s.new).map(((n, new)) => number(n, new)), [*#s.touches:* #s.says])).flatten(),
    row-h: (5.1mm, 8mm) + (5.6mm,) * 5, lefts: (1, 5))
}
#v(0.6mm)
#text(size: 9.6pt)[After slip 4 the next idea can be written down. After slip 5 the laptop answers “no such table”. Slip 6 moves none of the numbers: `board` is the *login* of the notice board, and it may now read one table. REVOKE takes such a right back.]

#sec([Die die must know], [the first word tells you the language])
#{
  set text(size: 9.2pt)
  ruled((11mm, 46mm, 46mm, 1fr), ([], [short for], [what it touches], [first words]),
    D.four.map(f => ([*#f.short*], f.long, f.touches, words(f.words))).flatten(), row-h: 5.4mm, lefts: (0, 1, 2, 3))
}
#v(0.8mm)
#grid(columns: (1fr, 1fr), column-gutter: 4mm,
  ..([*COMMIT* makes all changes so far count for good. *ROLLBACK* goes back to the last COMMIT.],
     [TRUNCATE throws a table away and builds it again, empty. In our database, as in many, DDL counts at once.]
  ).map(a => block(width: 100%, height: 11.2mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); #a]))
#tint-note([Your turn])[#sq(D.turn, size: 8.2pt) Now #blank(w: 8mm) tables, #blank(w: 8mm) columns, #blank(w: 8mm) rows. Language: #blank(w: 12mm)]

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  Six wishes. Write the first word of the slip that each of them needs, and its language.
  #{
    set text(size: 9.3pt)
    ruled((7mm, 1fr, 30mm, 20mm), ([], [who wants what], [first word], [language]), D.wishes.enumerate().map(((i, (who, what))) => (dot("abcdef".at(i)), [#who: “#what”], [], [])).flatten(), row-h: 6.3mm, lefts: (1,))
  }
]
#Q(2)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    {
      [It is noon again: #B.tables tables, #B.columns columns, #B.rows rows. Five new slips come in, one after the other. Write the three numbers after each of them.]
      set text(size: 9.2pt)
      ruled((7mm, 1fr, 14mm, 14mm, 14mm), ([], [slip], [tables], [columns], [rows]), D.trace.enumerate().map(((i, s)) => (dot("abcde".at(i)), code-cell(s), [], [], [])).flatten(), row-h: (6.4mm,) + (7.8mm,) * 4, lefts: (1,))
    },
    move(dx: 9mm, table-of(D.want)))
]

#land(2)
#Q(3)[
  #grid(columns: (86mm, 1fr), column-gutter: 7mm, align: (left + top, left + top),
    sql(D.moments.join("\n")),
    {
      [Only the table Want now. It has its #D.want.rows.len() rows again, and every line works. How many rows does it have]
      v(-1.2mm)
      for n in D.asked [after line #n? #h(6mm) #blank(w: 18mm) #linebreak()]
    })
]
#Q(4, parts: true)[
  #grid(columns: (1fr, 62mm), column-gutter: 6mm, align: (left + top, left + top),
    [After tonight’s swaps, Want is emptied, and everybody writes a new list next week. At noon the friend tries it out in our database: empty the table, look at it, take it back. Nobody should notice anything. Then the gecko changed one line.],
    sql(D.trial.join("\n")))
  #part("a", m: 2)[How many rows are shown by line 1? #blank(w: 13mm) by line 3? #blank(w: 13mm) by line 5? #blank(w: 13mm)]
  #part("b", m: 1)[Why does line 4 not help? #ln(1)]
  #part("c", m: 1)[Write the changed line as the friend had it: line #blank(w: 8mm), #blank(w: 58mm)]
]

#page-end()
#land(3)
#Q(5)[
  #grid(columns: (96mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    sql((D.rights + ("-- four o'clock: the judging ends", D.late)).join("\n")),
    {
      set par(leading: 0.5em)
      [A baking contest keeps its points in #rel("Score", "_" + D.score.at(0), "_" + D.score.at(1), D.score.at(2), size: 8pt). Each tablet has a login, which can do only what a slip has granted.]
    })
  #{
    set text(size: 9.2pt)
    ruled((18mm, 1fr, 25mm, 25mm), ([login], [Write _can_ or _not_ in each box.], [before four], [after four]), D.tries.map(((who, what)) => (raw(who), code-cell(what, size: 8.4pt), [], [])).flatten(), row-h: 5.3mm, lefts: (0, 1))
  }
]
#Q(6, parts: true)[
  Since 30 December 2022 prepacked drinks in Singapore get a grade from A to D. A firm has #D.drinks drinks in #rel("Drink", "_drink_no", "name", "sugar"), and no room for a grade. Two slips are ready: \
  #box(move(dy: -0.85mm, dot("P"))) #h(0.4mm) #box(sq(D.grade.at(0), size: 8pt)) #h(1fr) #box(move(dy: -0.85mm, dot("Q"))) #h(0.4mm) #box(sq(D.grade.at(1), size: 8pt))
  #part("a", m: 2)[First #blank(w: 9mm), in the language #blank(w: 15mm), then #blank(w: 9mm), in the language #blank(w: 15mm).]
  #part("b", m: 2)[After both: #blank(w: 10mm) columns, #blank(w: 10mm) rows. The next new drink needs only the language #blank(w: 13mm).]
]
#Q(7, parts: true)[
  An animal clinic numbers its X-rays. The database gives the next number, and the count lives as long as the table does. At the end of the year the last number is #D.last. The clinic copies all rows into an archive and empties the table, with #sq(D.empty.at(0), size: 8.4pt) or with #sq(D.empty.at(1), size: 8.4pt)
  #part("a", m: 2)[The first number of the new year is #blank(w: 14mm) after DELETE, and #blank(w: 14mm) after TRUNCATE.]
  #part("b", m: 1)[Which of the two is wrong for this clinic, and why? #ln(1)]
]

#land(4)
#Q(8, parts: true)[
  A thrift shop keeps the used clothes that it sells in the table #rel("Item", "_" + D.item.at(0), ..D.item.slice(1)).
  #part("a", m: 2)[Distinguish between data definition language (DDL) and data manipulation language (DML). #lines(2, gap: 6.2mm)]
  #part("b", m: 2)[State for each statement if it belongs to DDL or to DML. \
    #let four = D.statements.enumerate().map(((i, s)) => box[#text(size: 9pt)[(#("i", "ii", "iii", "iv").at(i))] #h(0.3mm) #sq(s, size: 8pt) #h(0.3mm) #blank(w: 11.5mm)])
    #four.at(0) #h(1fr) #four.at(1) \ #four.at(2) #h(1fr) #four.at(3)]
  #part("c", m: 2)[The coat with the number 208 is sold, and its row has to go. A volunteer writes #box(sq(D.wrong)) Describe what this statement does, and construct the one that is needed. #lines(2, gap: 6.2mm)]
  #part("d", m: 2)[Explain why the volunteers should have the right to use DML, but not DDL. #lines(2, gap: 6.2mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same laptop looks different from each flat. Knock on at least one door.])
#K(5)[You run a firm with nine pet sitters. They share one login, and it has every right on every table. It is simple: nobody ever has to ask you. On Monday morning the table `Visit` is gone. \
  (a) Can you find out who did it? Say why. \
  (b) From now on each has a login of their own. Sitters read their visits and mark them as done, and the office adds the new ones. Which rights do sitters need on #rel("Visit", "_" + D.visit.at(0), ..D.visit.slice(1), size: 8.4pt)? #h(3mm) #D.choice.map(w => pick(sq(w, size: 8.4pt))).join(h(3.4mm)) \
  (c) Name one thing that is slower for the sitters now, and say why you do it all the same.][#ln(3)]
#v(2mm)
#K(7)[“In 1974 two researchers showed this language,” says a grandfather. “Its words are English. It was meant for programmers, and for people who ask a database something only now and then.” \
  (a) Read aloud: #box(sq(D.read, size: 8.4pt)) What is wanted, where it stands, how to find it: which of the three is left out? \
  (b) You look up a bus in an app and see no SQL. Where may it be?][#ln(2)]
#v(2mm)

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([#sq("DELETE FROM Want;") takes the table away.], [Whoever may read a table may also change it.], [A ROLLBACK can undo a COMMIT.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A2.4.1")[A login can do only what a slip has granted. Which rule in a firewall’s list says the same?][#ln(1)]
    M("B2.2.2")[After `wants = []` in Python, you can append the next wish at once. Is this line like DELETE or like DROP, and why?][#ln(1)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 69mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- “Distinguish” wants both sides of the same point. Two facts about one side earn one mark.
     - Some books give SELECT a language of its own, called DQL. Here it counts as DML.
     - Write SQL’s own words in capitals. The database does not mind small ones, but a reader sees the clauses at once.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[The language was first called SEQUEL. Another company had the name already, so the vowels had to go. Many people still say “sequel”. The vowels were never found.]
  })

#v(1fr)
#next-door-line[Who has a gecko? No single table can tell.]
]

#let key = keyplan(
  doors-note: [The other eight open on the other levels of this block.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 40 minutes: the worked example, questions 1 to 4, then the thirteen slips in pairs (see below).
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 12 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [thirteen slips])[Write the thirteen first words on slips of paper, and the table Want on a sheet. Draw a slip, and do with the sheet what it says: read it aloud, add a line, cross one out, rule a new column, hand over the pen. Your friend names the language. Keep more paper ready: somebody will draw DROP.]
    kp([Also can], [more than one right answer])[In questions 4(b), 7(b) and 8, and at both doors, the marks are for the reason, in any words. Question 4 holds in MySQL 8.0, where we tried it. Some other databases do take a TRUNCATE back: that is why the page says “our database”.]
    kp([Two speeds], [same flat])[*More time:* before question 1, lay the thirteen slips in four heaps, one for each language. \ *Flying:* in question 3, move one line to another place. What is the smallest number of rows that Want can have at the end, and what is the largest?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
