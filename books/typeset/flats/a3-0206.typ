// Blk 3 #02-06: Normalizing a real database to 3NF. Its plan is blueprint/maps/a3-0206.json. Its tables come from
// code/make_a3_0206_data.py, which takes them from the log of the first Saturday (code/first_saturday.py).
// Places to write are left empty here, and answers are not kept here.
#import "../tables.typ": *
#import "../flat.typ": *   // after the kit for tables, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.2.6", compact: true)
#let D = json("../gen/a3-0206.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// a ruled table for answers, with a line under each row
#let ruled(cols, heads, rows, row-h: 7.4mm, first: left, others: center, size: 9.3pt, pairs: false) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x > 0 { if pairs and calc.even(x) { 1.3pt + c.deep } else { 0.5pt + rule-grey } } else { none }),
  ..thead(..heads), ..rows) }
// a schema in one line, which hangs when it needs a second one. A column that moves out in the next step stands on a tint: "~time"
#let moving(s) = { let t = s.slice(1); let star = t.ends-with("*"); box(fill: c.tint, outset: (x: 0.7pt, y: 2pt), radius: 1pt, stroke: 0.4pt + c.deep, mono(size: 8.4pt, t)) }
#let line-of(name, ..cols) = block(above: 0.62em, below: 0.62em, par(hanging-indent: 7mm, leading: 0.62em, rel(name, size: 8.4pt, ..cols.pos().map(x => if x.starts-with("~") { moving(x) } else { x }))))
#let badge(n) = box(fill: ink, radius: 50%, width: 5.4mm, height: 5.4mm, align(center + horizon, text(weight: 700, size: 9pt, fill: white, str(n))))
// one step of the worked example: its number, what is done and why, and what comes out
#let take(n, form, title, why, out) = grid(columns: (9.4mm, 63mm, 1fr), column-gutter: (0mm, 4mm), align: left + top,
  { set block(spacing: 1.2mm); box(width: 7.4mm, align(center, badge(n))); parbreak(); box(width: 7.4mm, fill: c.deep, radius: 1.6pt, inset: (x: 0pt, y: 2.2pt), align(center, cond(form, weight: 700, size: 7.2pt, fill: white, track: 0.03em))) },
  { set text(size: 9.3pt); set par(leading: 0.5em); [*#title* #why] },
  block(width: 100%, stroke: (left: 2pt + c.deep), inset: (left: 3mm, top: 0.3mm, bottom: 0.3mm), out))

// a row of the table of question 5 is a part of its own: its letter and its marks stand beside it
#let row-part(l, m, label, heads: false) = block(above: if heads { 0.7em } else { 0pt }, below: if heads { 0pt } else { 0.5em }, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + bottom, left + top, right + bottom),
  move(dy: -2.2mm)[(#l)],
  { plan((t: "m", m: m))
    set text(size: 9.3pt)
    table(columns: (25mm, 18mm, 1fr, 1fr, 1fr, 1fr, 1fr, 1.1fr, 20mm), rows: if heads { (auto, 7.4mm) } else { (7.4mm,) }, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
      fill: (x, y) => if x in (1, 8) { c.tint }, stroke: (x, y) => (bottom: 0.6pt + if heads and y == 0 { ink } else { rule-grey }, top: 0.6pt + if heads and y == 0 { ink } else { rule-grey }, left: if x > 0 { 0.5pt + rule-grey }),
      ..if heads { thead([], [the log], [Swap], [Moved], [Copy], [Card], [Series], [Collector], [all six]) }, label, ..([],) * 8) },
  move(dx: 9mm, dy: -1.6mm, box(width: 9mm, align(right, marks(m))))))

// ---------- question 4: three people in a ring ----------
#let ring-of-three = box(width: 44mm, height: 27mm, {
  let who(x, y, name) = place(top + left, dx: x, dy: y, box(width: 15mm, height: 6mm, radius: 3mm, fill: white, stroke: 1pt + ink, align(center + horizon, text(size: 8.6pt, weight: 600, name))))
  let way(a, b, tip, dir) = {
    place(top + left, line(start: a, end: b, stroke: (paint: c.deep, thickness: 1.3pt)))
    place(top + left, dx: tip.at(0), dy: tip.at(1), rotate(dir, origin: top + left, polygon(fill: c.deep, (0mm, 0mm), (-2.6mm, -1.3mm), (-2.6mm, 1.3mm))))
  }
  way((9mm, 19.6mm), (17.2mm, 7.6mm), (18mm, 6.5mm), -56deg)
  way((26.4mm, 6.6mm), (34.2mm, 18.2mm), (35mm, 19.3mm), 56deg)
  way((28.6mm, 23mm), (17.2mm, 23mm), (15.6mm, 23mm), 180deg)
  who(14.5mm, 0mm)[Paati]
  who(0mm, 20mm)[Kakak]
  who(29mm, 20mm)[Ah Boy]
})

#let pages = flat-pages[
#opener(
  before: (("A3.2.5", [the three forms]),),
  story: [On the site, lesson A3.2.6 takes the record of a school library apart.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    The other helper typed three lines last Saturday, one for each swap, with two people and two copies in each. It was quick, and everything is in it. But who can count the House geckos in such lines? This week the sheet becomes tables.])
#block(width: 100%, above: 0.8em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  [(a) How many tables will that be? #blank(w: 10mm) #h(1fr) (b) How many cells will say “House gecko”? #blank(w: 10mm)]
})

#sec([Like this], [three steps from the sheet to the tables], note: [In a box: what moves out in the next step.])
#grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  table-of(D.sheet),
  { set text(size: 9.3pt); set par(leading: 0.52em)
    [One line is one swap. `one` and `other` hold three facts each, a number, a word and a block. `gives` and `gives_back` hold two each.] })
#v(1.6mm)
#take(1, [1NF], [One value in each cell, one row for each copy that moves.], [Two people and two copies in one line were a *repeating group*. The log has #D.size.rows rows, #D.size.columns columns and a key of two: `swap` with `copy_id`, since a copy may move again.],
  line-of("Log", "_swap", "_copy_id", "~time", "~place", "~card_no", "~title", "~series", "~border", "giver", "g_called", "g_block", "taker", "t_called", "t_block"))
#v(1.2mm)
#take(2, [2NF], [What needs only a part of the key moves out.], [The time depends on `swap` alone: two rows with the same swap must have the same time. So `swap` becomes the key of a new table, and stays in the old one too.],
  { line-of("Swap", "_swap", "time", "place"); line-of("Copy", "_copy_id", "card_no", "~title", "~series", "~border"); line-of("Moved", "_swap*", "_copy_id*", "giver", "~g_called", "~g_block", "taker", "~t_called", "~t_block") })
#v(1.2mm)
#take(3, [3NF], [What depends on a column that is no key moves out.], [That column becomes the key of a new table, and it stays behind as a foreign key. Givers and takers are the same people: one table Collector is enough, and two columns point at it.],
  { line-of("Swap", "_swap", "time", "place"); line-of("Moved", "_swap*", "_copy_id*", "giver*", "taker*"); line-of("Copy", "_copy_id", "card_no*"); line-of("Card", "_card_no", "title", "series*"); line-of("Series", "_series", "border"); line-of("Collector", "_collector_id", "called", "block") })
#block(above: 0.9em, below: 0.8em)[So there are six tables, and “House gecko” stands in one cell, in Card. To cut a table into smaller ones like this is called *decomposition*.]
#tint-note([Your turn])[In step 3 `card_no` stays in Copy. Suppose that it moves out with the title. \ What can nobody find out any more? #rest]

#page-end()
#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Find the key first.], [Then ask of each other column: on what does it depend?]),
    ([What a column depends on], [goes with it into the new table, and also stays behind, as a foreign key.]),
    ([You are done when every fact], [stands in one cell, and every old row can be put together again.]),
  ).map(((a, b)) => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#table-of(D.log)
#Q(1, parts: true)[
  The log of last Saturday becomes six tables, as in the worked example. Say how many rows each one gets, before you fill anything in.
  #part("a", m: 3)[Last Saturday. One mark for each pair: Swap and Moved, Copy and Card, Series and Collector.
    #ruled((1fr,) * 6, ([Swap], [Moved], [Copy], [Card], [Series], [Collector]), ([],) * 6, first: center, pairs: true)]
  #part("b", m: 2)[Next Saturday two people of this log swap two of these six copies again. How many *new* rows does each table get? Write 0 where there are none.
    #ruled((1fr,) * 6, ([Swap], [Moved], [Copy], [Card], [Series], [Collector]), ([],) * 6, first: center)]
]
#Q(2)[
  Some weeks later the tables hold swap 11. Write its line for the typed sheet.
  #v(1mm)
  #grid(columns: 3, column-gutter: 6mm, row-gutter: 3mm, align: left + top, ..("swap", "moved", "copy").map(t => table-of(D.back.at(t))))
  #v(1.4mm)
  #grid(columns: 2, column-gutter: 6mm, align: left + top, ..("card", "collector").map(t => table-of(D.back.at(t))))
  #v(1.4mm)
  #table-of((name: "Sheet", cols: D.sheet.cols, rows: ((11, "", "", "", "", "", ""),), ask: range(2, 8).map(i => "r1c" + str(i)), write: 8.4, widths: (none, 12.5, 11, 29.5, 33.5, 29.5, 33.5)))
]

#page-end()
#land(2)
#Q(3, parts: true)[
  Auntie says: “I want to see how good each copy is today: new, good or worn.” \
  Ah Boy says: “I want to see how good copy 112 was when I got it.”
  #part("a", m: 2)[Which of the six tables gets Auntie’s column? #blank(w: 23mm) And Ah Boy’s? #blank(w: 23mm)]
  #part("b", m: 1)[In the next weeks copy 112 changes hands three more times. How many values do the two columns hold for this copy then? Auntie’s #blank(w: 12mm) #h(3mm) Ah Boy’s #blank(w: 12mm)]
  #part("c", m: 1)[Both columns could be called `state`. Why is this no fact that stands twice? #ln(1)]
]
#Q(4, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 8mm, align: (left + top, right + top),
    [Kakak gives a copy to Paati, Paati gives one to Ah Boy, and Ah Boy gives one to Kakak. All of it is one swap.
      #part("a", m: 1)[New rows that it needs: in Swap #blank(w: 11mm) , in Moved #blank(w: 11mm)]
      #part("b", m: 1)[New columns that the six tables need: #blank(w: 11mm)]],
    move(dx: 9mm, ring-of-three))
  #part("c", m: 1)[What would the typed sheet need for this one line? #rest]
  #part("d", m: 1)[Say in one sentence what one row of Moved stands for, so that this works. #ln(1)]
]
#Q(5, parts: true)[
  “Six tables need far more room,” says the other helper. Count the cells, rows times columns, without the heads. After a year there are #D.year.swaps swaps of two copies each, #D.year.copies copies, #D.year.cards cards, #D.year.series series and #D.year.people people. The marks are for the two columns on a tint.
  #row-part("a", 2, [last Saturday], heads: true)
  #row-part("b", 2, [after a year])
  #part("c", m: 1)[Was room the reason for cutting the log of last Saturday? Use your numbers. #ln(1)]
]

#Q(6, parts: true)[
  The gecko cuts the log into Swap and Gone. “The place is in both,” it says, “so they go together again.” Put every row of Swap beside every row of Gone that has the same place.
  #grid(columns: (auto, 1fr), column-gutter: 5mm, align: left + top,
    { v(1mm); join-of(D.cut + (gap: 15)) },
    { part("a", m: 1)[How many rows come out? #blank(w: 12mm)]
      part("b", m: 2)[Some of these moves never happened. How many? #blank(w: 12mm) \ One is swap #blank(w: 9mm) , copy #blank(w: 12mm)] })
  #part("c", m: 1)[Which question about copy 112 can nobody answer any more? #rest]
  #part("d", m: 1)[Which column did the gecko forget, and in which table? #rest]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  An online shop for teapots keeps #box(rel("Product", "_product_no", "name", "price")) and #box(rel("Line", "_order_no*", "_product_no*", "quantity", "price")). “The price stands twice,” says a new helper.
  #part("a", m: 1)[Teapot 30 costs \$42 in January and \$48 from March on. What does `price` in the line of a January order say in June? \$#blank(w: 14mm)]
  #part("b", m: 1)[On what does the `price` in Line depend? #h(3mm) #pick[`order_no`] #h(4mm) #pick[`product_no`] #h(4mm) #pick[both together]]
  #part("c", m: 1)[The helper takes `price` out of Line and looks it up in Product. What goes wrong with the order from January? #ln(1)]
  #part("d", m: 1)[Which is the highest form that Line has reached? #h(3mm) #pick[1NF] #h(4mm) #pick[2NF] #h(4mm) #pick[3NF]]
]
#Q(8, parts: true)[
  An evening school has teachers and learners. Some teachers take courses themselves. \
  Plan A: #box(rel("Teacher", "_teacher_no", "called", "phone")) #h(3mm) #box(rel("Learner", "_learner_no", "called", "phone")) \
  Plan B: #box(rel("Person", "_person_no", "called", "phone")) #h(3mm) #box(rel("Teaches", "_person_no*", "since"))
  #part("a", m: 1)[Look at each table of plan A alone. Which is the highest form that it has reached? #blank(w: 16mm)]
  #part("b", m: 1)[A teacher who takes a course gets a new phone number. Cells to change: in A #blank(w: 9mm) , in B #blank(w: 9mm)]
  #part("c", m: 1)[“Normalize every table, and every fact stands once.” Is this right? Give a reason. #ln(1)]
  #part("d", m: 1)[For which school would plan A be just as good? #rest]
]

#Q(9, parts: false)[
  The props of a theatre stand in one list. Each play has a name and opens on one day. Each prop has a name and lies on one shelf. Each shelf stands in one room. The list also says in which scene of a play a prop comes on first.
  #block(above: 0.8em, below: 0.7em, table-of(D.props))
  Bring the list into 3NF. Underline the primary keys, and put a star behind the foreign keys. Four marks are for the tables, two for the keys and stars.
  #for t in ("Play", "Prop", "Shelf", "Uses") { block(above: 0.5em, below: 0.3em, [#box(width: 13mm, mono(weight: 700, size: 9pt, t))#mono(size: 9pt, "(")#box(width: 1fr, height: 7mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))#mono(size: 9pt, ")")]) }
]

#sec([Jio a friend], [what nobody ate])
One of you lists ten meals at a food centre in one table: who, dish, stall, and on which floor the stall is. The other takes it apart in three steps. Put it together again, and look for meals that nobody ate.

#page-end()
#Q(10, parts: true)[
  Follow the advice, or not? One mark for each, and only with a reason.
  #let case(l, what, advice) = part(l, m: 1)[#what #text(weight: 600)[“#advice”] \ #pick[follow it] #h(3mm) #pick[do not follow it] #h(3mm) because #rest]
  #case("a", [A singing circle keeps `phone_1`, `phone_2` and `phone_3`.], [Make three tables, one for each.])
  #case("b", [A cashier has #box(rel("Currency", "_code", "name")).], [One value in each cell: this is in 3NF. Leave it.])
  #case("c", [A home for tortoises keeps `born_on` and `age`.], [Take `age` out.])
  #case("d", [A cat café lists its first ten visits, with the names of the cats.], [Nothing repeats yet, so leave the table as it is.])
]
#land(4)
#Q(11, parts: true)[
  The police of a town keep reports on stolen bicycles in one table, one row for each thing that is missing. A report is written on one day, at one post, by one officer. An officer can work at several posts. Each post has one telephone, and each officer has one rank.
  #block(above: 0.8em, below: 0.6em, table-of(D.report))
  #part("a", m: 1)[State the primary key of this table. #rest]
  #part("b", m: 2)[Identify *one* column that depends on a part of the key only, and *one* column that depends on a column that is no key. #ln(1)]
  #part("c", m: 5)[Construct tables in 3NF for these data. Underline the primary keys and mark the foreign keys with a star. #lines(4, gap: 7.4mm)]
  #part("d", m: 2)[A new post opens next week. Explain why your tables can take its telephone at once, and the old table cannot. #lines(2, gap: 7mm)]
  #part("e", m: 2)[Explain how the rows of the old table can be put together again from your tables. #lines(3, gap: 7mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [Three people look at a table that is cut. Knock on at least two doors.])
#K(1)[A rice merchant who delivers has typed 2,000 orders. One home stands there as #box[“Blk 5 \#02-11”], #box[“BLK 5 02-11”] and #box[“Block 5, \#02-11”]. A program gives each different address a row in Customer. \
  How many rows does this home get? #blank(w: 14mm) \
  Even in 3NF the home stands there more than once. Why? #rest \
  What has to be done, and when? #rest]
#K(2)[“Every row of the log gets a number of its own, `line_no`, and that is the key. Now the key has no parts, and I am done.” \
  The time of swap 1 was wrong. In how many cells of the log does it have to be changed? #blank(w: 14mm) \
  The row of copy 101 in swap 1 is typed twice. Which key notices? #h(1fr) #pick[`swap` with `copy_id`] #h(3mm) #pick[`line_no`] \
  How do you get each time into one cell? #rest]
#K(10)[“Bring #box(rel("Member", "_member_no", "called", "trainer", "trainer_phone")) into 3NF. [2]” There is one mark for each right table. \
  The answer: #box(rel("Member", "_member_no", "called")) and #box(rel("Trainer", "_trainer", "trainer_phone")) \
  What can nobody find out from these two tables? #rest \
  What is missing, and in which table? #rest Marks: #blank(w: 12mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([Six tables are better than five.], [Start with the third form: that saves two steps.], [A giver and a taker need two tables, because they have two names.], line-gap: 7.4mm, gap: 1.1em)
    sec([Lobang], [exam tips])
    { set text(size: 9.6pt)
      list(
        [Write down the key of the first table before you cut. Every step asks for it.],
        [Give each table a name that says what one row is: Moved, not Table 2.],
        [Underline and star as you write, not at the end.]) }
    v(4mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[The typed sheet had three lines, and now there are six tables. “More seats for everybody,” says Uncle. Which Uncle? Number 3.]
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B1.1.2")[What do you call it when a problem is cut into parts that can be solved one by one? #blank(w: 40mm)]
    v(0.4mm)
    M("A1.1.8")[What do you call compression after which the whole file comes back, bit by bit? #blank(w: 40mm)]
    v(0.4mm)
    M("A3.2.5")[`time` depends on `swap`, and the key is `swap` with `copy_id`. Which form has the table not reached? #blank(w: 24mm)]
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.2pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 4mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13mm, h: 10.5mm), chop(F.code, r: 9mm),
      { set text(size: 8.6pt); set par(leading: 0.9em); [#tick-box #h(2pt) Marked on the site. \ Date #blank(w: 18mm)] })
  })

#v(1fr)
#next-door-line[“Six tables are slow to read,” says a friend. Are they?]
]

#let key = keyplan(
  doors-note: [All ten open on this level.],
  side: {
    kp([Time], [two lessons and two homeworks])[
      + Lesson 1: the guesses, the worked example aloud, questions 1 and 2.
      + Homework: questions 3 to 6.
      + Lesson 2: questions 7 and 8, then question 9 in pairs.
      + Homework: question 10 and two doors, marked on the site. Question 11 against the clock, 20 minutes.
    ]
    kp([Jio a friend], [play it, before question 6])[Two pairs swap something at the same desk, one after the other. The class writes down the desk and the things, but no number for the swap. Somebody from outside then has to say who swapped with whom.]
    kp([Also can], [more than one right answer])[In questions 3(c), 4(d), 8 and 10 and at the doors, the marks are for the reason. In question 6(b) every move that never happened counts. In question 11(c) other names for the tables are right.]
    kp([Two speeds], [same flat])[*More time:* cut a copy of the log into strips of columns that belong together, and lay equal pieces on each other. What is left is a table. \ *Flying:* every Saturday has its weather, and the book should know it. What is new, and what stays?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
