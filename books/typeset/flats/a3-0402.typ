// Blk 3 #04-02: Data warehouses. Its plan is blueprint/maps/a3-0402.json. The lines of the three estates, the tables and
// the sizes of the rooms come from code/make_a3_0402_data.py, which reads them from code/three_estates.py and checks them.
#import "../tables.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.4.2")
#let D = json("../gen/a3-0402.json")
#let c = F.colour

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// the letter of an estate, as it stands on each of its lines
#let est(l) = box(width: 4.2mm, height: 2.3mm, place(left + horizon, block(width: 4.2mm, height: 4.2mm, radius: 1pt, fill: c.deep, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 8pt, fill: white, top-edge: "cap-height", bottom-edge: "baseline", l)))))
#let no-of(n) = text(font: "Fira Sans", stretch: 75%, weight: 600, size: 9.6pt, str(n))
#let stars(n) = box(text(size: 8.6pt, range(n).map(_ => sym.star.filled).join()))
// a line to write on, a little closer than in the flats with more pages, and closest where the page is full
#let ln(n, gap: 6.6mm) = lines(n, gap: gap)
// what somebody typed, and a row as the store has it
#let typed(body) = text(font: "Fira Mono", size: 8.4pt, body)
#let stored(row) = text(font: "Fira Sans", stretch: 75%, weight: 600, size: 9.4pt, row.join([ #h(1.2mm)·#h(1.2mm) ]))
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), x: 3.4pt) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: x, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// the lines as they came, each with room for what becomes of it. lines: (estate, number, card, day, state, what becomes of it)
#let came(lines, w: (17mm, 13mm, 25mm, 13mm, 1fr), row-h: 7.4mm, last: [what goes into the store]) = ruled(w, ([line], [card], [day], [state], last),
  lines.map(((e, n, card, day, state, out)) => ([#est(e)#h(1.4mm)#no-of(n)], typed(card), typed(day), typed(state), out)).flatten(), row-h: row-h, lefts: (0, 1, 2, 3, 4), x: 2.6pt)

// one of the three steps into the store: an arrow with a word and what it means
#let step-arrow(w, h, word, body, first: false) = box(width: w, height: h, {
  let n = 4.4mm
  place(top + left, polygon(fill: c.tint, (0mm, 0mm), (w - n, 0mm), (w, h / 2), (w - n, h), (0mm, h), ..if first { () } else { ((n, h / 2),) }))
  place(top + left, dx: if first { 3mm } else { n + 2.6mm }, dy: 2mm, box(width: w - n - if first { 3.4mm } else { n + 3mm }, {
    set text(size: 9pt)
    set par(leading: 0.48em)
    [*#word* \ #body]
  }))
})

// a short report as bars that lie: a year, a bar and its number
#let bars(title, rows, full: 30mm, w: 52mm) = box(width: w, {
  cond(title, weight: 700, size: 7.6pt)
  v(-1.4mm)
  let most = calc.max(..rows.map(r => r.at(1)))
  grid(columns: (9mm, 1fr), row-gutter: 1.1mm, align: (left + horizon, left + horizon), ..rows.map(((year, n)) => (text(size: 8.6pt, str(year)),
    [#box(width: full * n / most, height: 3.4mm, baseline: 0.55mm, fill: c.deep) #h(1mm) #text(weight: 700, size: 9pt, str(n))])).flatten())
})

#let pages = flat-pages[
#opener(
  before: (("A3.1.1", [tables and their keys]), ("A3.2.5", [each fact in one place])),
  story: [On the site, lesson A3.4.2 goes to a chain of supermarkets on a rainy day.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and three years later other estates do it too.

    At the end of March 2030 three estates send you the swaps of the month, for *one store* that will answer questions for years. Each helper writes a day in another way, and each has another word for a good card. What goes into the store?])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  grid(columns: (21mm, 1fr, auto), row-gutter: 2.2mm, align: (left + horizon, left + horizon, right + horizon),
    cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em), [Estate B writes *03/09/2030*. Which day is that?], [#pick[9 March] #h(4mm) #pick[3 September]],
    [], [Estate A writes *31/2/30*. Which day goes into the store?], [#pick[28 February] #h(4mm) #pick[3 March] #h(4mm) #pick[none]])
})

#sec([Like this], [three lists, one form])
The store wants every row in one form: the number of the card with three digits, the day as year-month-day, the state as new, good or worn, and the letter of the estate.
#v(-0.6mm)
#grid(columns: (61mm, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  {
    ruled((6.5mm, 1fr, 8.6mm, 8.6mm, 8.6mm), ([], [writes a day as], [new], [good], [worn]),
      D.habits.map(((e, day, ..words)) => (est(e), typed(day), ..words.map(typed))).flatten(), row-h: 6mm, lefts: (0, 1), x: 1.6pt)
    v(0.2mm)
    table-of(D.store)
  },
  came(D.worked.enumerate().map(((i, w)) => (..w.line, if w.store != none { stored(w.store) } else {
    set text(size: 9pt)
    set par(leading: 0.42em)
    if i == 2 [*nothing:* February has no 31st day. \ Estate A has to look again.] else [*nothing:* the list has this line twice, \ and it is there already.]
  })), w: (15mm, 10mm, 21mm, 10mm, 1fr), row-h: 9.7mm))

A store that brings rows from many places into one form, and keeps them for years of questions, is a *data warehouse*. The way into it has three steps, for short *ETL*:
#v(-1mm)
#grid(columns: (47mm, 94mm, 41mm), column-gutter: -2mm,
  step-arrow(47mm, 23mm, [Extract], [Get the new lines from every place.], first: true),
  step-arrow(94mm, 23mm, [Transform], grid(columns: (19.5mm, 1fr), row-gutter: 1.5mm,
    [standardize], [bring every line into one form], [cleanse], [mend small slips: “worm” is “worn”], [filter], [leave out what nobody needs], [validate], [check if a line can be true])),
  step-arrow(41mm, 23mm, [Load], [Add the rows to the store.]))
#tint-note([Your turn])[Line #est(D.turn.at(0))#h(1mm)#no-of(D.turn.at(1)) says #typed(D.turn.slice(2).join(" · ")). In the store: #blank(w: 13mm) · #blank(w: 25mm) · #blank(w: 14mm) · #blank(w: 8mm)]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A warehouse is integrated.], [Rows from many places stand there in one form.]),
    ([It is there for questions,], [not for the daily work. New rows come at set times, for example every night.]),
    ([It is append-only.], [New rows are added, and old ones stay as they are. The exam says *non-volatile*.]),
  ).map(((a, b)) => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[Clean the other five lines. Write the row for the store, or why the line stays out.
  #came(D.five.map(l => (..l, [])), last: [what goes into the store, or why the line stays out], row-h: 7.2mm)]
#Q(2, parts: true)[
  #block(above: 0.5em, below: 0.6em, width: 100%, stroke: 0.9pt + ink, radius: 2.5pt, inset: (x: 7pt, top: 4.4pt, bottom: 4.8pt), {
    set text(size: 9.6pt)
    cond([THE RULES OF THE PROGRAM, WRITTEN BY THE GECKO], weight: 700, size: 7.2pt, track: 0.05em)
    v(-1.5mm)
    grid(columns: (5mm, 1fr), row-gutter: 1.8mm, align: (left + horizon, left + horizon), ..D.rules.enumerate().map(((i, r)) => (text(font: "Fira Mono", size: 8pt, fill: soft-ink, str(i + 1)), r)).flatten())
  })
  #table-part("a", m: 2, came(D.b_lines.map(l => (..l, [])), last: [what does this program do with it?], row-h: 6.8mm))
  #part("b", m: 1)[Which of the two is worse for the store, and why? #ln(1)]
  #part("c", m: 1)[People swap on Saturdays only. Write a rule 4 that would have caught it. #ln(1)]
]

#land(2)
#let (d1, d2) = D.fourth
#let said(l) = [#est(l.at(0))#h(1mm)#no-of(l.at(1)) says #typed(l.at(2)) · #typed(l.at(3)) · #stars(l.at(4))]
#Q(3, parts: true)[
  Estate D joins in. Its list came on 1 April 2030. Three stars are best, and #D.titles.at("House gecko") is the House gecko.
  #part("a", m: 1)[#said(d1). In the store: #blank(w: 13mm) · #blank(w: 24mm) · #blank(w: 13mm) · #blank(w: 8mm)]
  #part("b", m: 1)[Name two rules that only this estate needs. #ln(2)]
  #part("c", m: 1)[#said(d2). Why can this not be right? What should happen to it? #ln(1)]
]
#v(1mm)
#Q(4, parts: true)[
  #place(top + right, dx: 9mm, dy: -2.6mm, table-of(D.taken))
  #box(width: 100% - 56mm)[On 17 March 2030 Kakak moves from Blk 21 to Blk 27. The daily book has one row for Kakak, now #D.mover, Kakak, Blk 27. In the store each row has a day and a block of its own: it is *time-variant*.]
  #part("a", m: 2)[How many of the three cards went to Blk 21? The daily book says #blank(w: 11mm), and the store #blank(w: 11mm).]
  #part("b", m: 1)[Somebody wants to write 27 into the two old rows as well. Why are they right as they stand? #ln(1)]
]

#page-end()
#land(3)
#Q(5, parts: true)[
  A firm rents out rooms in storage houses in 14 cities. Each house has a database for the daily work. At two in the night all new rows go into one warehouse, which has those of eight years.
  #table-part("a", m: 2, {
    set text(size: 9.6pt)
    ruled((1fr, 24mm, 20mm), ([which one do you ask?], [daily database], [warehouse]), D.asked.map(a => (a, tick-box, tick-box)).flatten(), row-h: 5.4mm)
  })
  #part("b", m: 2)[“Why not put every question to the daily databases, at noon?” Give two reasons. #ln(2, gap: 6mm)]
]
#Q(6, parts: true)[
  This warehouse is *subject-oriented*. Its one subject is how the rooms are used. Tick what goes in.
  #table-part("a", m: 2, grid(columns: (58mm, 49mm, 1fr), row-gutter: 2mm, ..D.keep.map(pick)))
  #part("b", m: 1)[There would be space for all six. Give one reason to leave something out all the same. #ln(1, gap: 6mm)]
]
#Q(7, parts: true)[
  #place(top + right, dx: 9mm, dy: -1.6mm, bars([REPORT: AVERAGE ROOM IN SQUARE METRES], D.report))
  #box(width: 100% - 46mm)[In 2030 the firm buys three houses in a country that measures in square feet: #D.feet of them make one square metre. To keep it short, 2030 has only six rooms here: #D.rooms.map(str).join(", ", last: " and ").]
  #part("a", m: 1)[About how large is the average room of 2030 really? #blank(w: 16mm) square metres]
  #part("b", m: 1)[In which step was something left out: extract, transform or load? What was it? #ln(1, gap: 6mm)]
  #part("c", m: 1)[No program showed an error. Write a check that would have found it in the first night. #ln(1, gap: 6mm)]
]

#land(4)
#Q(8, parts: true)[
  A maker of ovens has workshops in 12 countries. Each keeps its repairs in a database of its own. The maker wants to know which part breaks after how many years, and sets up a data warehouse.
  #part("a", m: 2)[State *two* ways in which a data warehouse differs from the database of one workshop. #ln(2, gap: 6mm)]
  #part("b", m: 3)[Describe how the repairs of the workshops get into the warehouse. #ln(3, gap: 6mm)]
  #part("c", m: 2)[In 2029 a part is renamed. Explain why old repairs keep the old name in the warehouse. #ln(2, gap: 6mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same store looks different from each flat. Knock on at least one door.])
#K(5)[You run the warehouse of a chain of toy shops. “On Saturday the shop in the north sold 412 toys. It says so itself. Your fine warehouse says 409. So who is lying?” How can both be right? What should the report say beside the 409? Who has to mend something, and where?][#ln(3)]
#v(2mm)
#K(7)[“An encyclopaedia of 1823 tells you what to do with a mistake in your account book: draw a light line through it, so that the old writing can still be read.” Why is that so important?][
  #ln(1)
  #grid(columns: (1fr, auto), column-gutter: 7mm, align: (left + top, right + top),
    [In your store nobody changes a row either, and this one is wrong: it was only 2 cards. Today is 5 April. Write the row that you add. \ On 1 April the store counted 6 cards for Blk 21 in March. What does it count now? #blank(w: 12mm)],
    table-of(D.count))
  Can you still find out what it counted on 1 April? #ln(1)]
#v(2mm)

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([A warehouse is a copy of all databases.], [In a warehouse you see what is true now.], [When a fact changes, so do the old rows.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.1.3")[In Python `date(2030, 2, 31)` stops the program with a ValueError. Which two words let it go on with the next line?][#ln(1)]
    M("A1.1.7")[Ten years of rows are read once a month, from the first to the last. Which is good enough and costs less, an SSD or a hard disk? Why?][#ln(1)]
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
    [- Four words: integrated, time-variant, #box[non-volatile], #box[subject-oriented]. Say what each of them means in the case.
     - For ETL, name what is done to the data of this case. “The data are cleaned” alone earns nothing.
     - A warehouse is for questions, and a back-up is for bad days.]
  },
  {
    v(4mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Since 1988 there has been a standard for days: year, month, day. Name your photos like that, and they stand in order for ever. Name them “new”, “new2” and “new final”, and they do not.]
  })

#v(1fr)
#next-door-line[The store is full. Now ask it something.]
]

#let key = keyplan(
  doors-note: [All ten are open on this level.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 35 minutes: the slips (see below), the worked example, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 12 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [slips, before the guess])[Everybody writes the day of last Saturday on a slip, and says nothing. Put all slips into a box. Two of you are the program: bring them into one form, and ask nobody. Which slips can be read in two ways? Who wrote no year?]
    kp([Also can], [more than one right answer])[In question 2(c), whoever mends one of the three rules in place of adding a fourth earns the mark too. 19 Saturdays of 2030 can be read with day and month in either order, and a good rule 4 stops every one. In questions 5(b), 6(b), 7(c) and 8, and at both doors, the marks are for the reason.]
    kp([Two speeds], [same flat])[*More time:* cut out the lines, and do one estate after the other. \ *Flying:* write the habits as a program. What does it do with 29/2/30, and what with 29/2/28? \ Our tables are small, so that you can hold them in your eye. A real one has millions of rows.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
