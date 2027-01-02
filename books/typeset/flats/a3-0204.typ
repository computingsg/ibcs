// Blk 3 #02-04: Building tables with keys. Its plan is blueprint/maps/a3-0204.json. The plans of the tables, the rows that
// knock at them and the cases come from code/make_a3_0204_data.py, which runs them in SQLite (code/rows_that_knock.py).
#import "../tables.typ": *
#import "../cards.typ": *
#import "../flat.typ": *   // after the two kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.2.4", compact: true)
#let D = json("../gen/a3-0204.json")
#let c = F.colour

#let num(n) = if n >= 1000 { num(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the letter of a case, as the tables of the questions have it
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(l))))
// a ruled table with a line under each row. write: the columns to write in, which get lines at their sides too
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, lefts: (0,), write: (), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if y > 0 and x in write { 0.6pt + rule-grey } else { none }, right: if y > 0 and x in write { 0.6pt + rule-grey } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#if m != none { plan((t: "m", m: m)) }#body], if m != none { move(dx: 9mm, box(width: 9mm, align(right, marks(m)))) }))
// NULL in a cell, as the kit of the tables has it
#let null = mono(size: 7.4pt, fill: soft-ink)[NULL]
#let cell(v) = if v == none { null } else { [#v] }
// a wrong sentence to cross out, with a line for the true one, as the chute of the kit has it, in a third of the page
#let away(body) = block(breakable: false, grid(columns: (7mm, 1fr), align: left + top,
  box(width: 5.2mm, height: 5.2mm, stroke: 0.8pt + ink, radius: 1pt, align(center + horizon, polygon(fill: ink, (0mm, 0mm), (3mm, 0mm), (2.2mm, 2.6mm), (0.8mm, 2.6mm)))),
  { set par(leading: 0.5em); v(0.5mm); text(weight: 500, size: 9.8pt, body) }))
// one row in a sentence: 3, 104, 5, 1
#let row-of(r) = box(mono(size: 8.8pt, r.map(str).join(", ")))

#let pages = flat-pages[
#opener(
  before: (("A3.1.1", [linked tables]), ("A3.2.2", [boxes and lines])),
  story: [On the site, lesson A3.2.4 makes the tables of a school library.],
  agak-note: [1 minute. No marks.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    Last Saturday a line in the book said: Uncle gives House gecko to Uncle. Both have one now, and nobody can say who gave one to whom. This week you plan tables in which no two rows can be mixed up.])
#block(width: 100%, above: 0.65em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 4pt, bottom: 4.6pt), {
  set text(size: 9.6pt)
  grid(columns: (auto, 1fr), column-gutter: 4mm, row-gutter: 1.3mm, align: left + horizon,
    cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em),
    [Do `called` and `block` together tell the six people below apart? #h(1fr) #pick[yes] #h(4mm) #pick[no]],
    [], [Will they still do so when the estate has a hundred collectors? #h(1fr) #pick[surely] #h(4mm) #pick[perhaps not]])
})

#sec([Like this], [which columns can be the key?])
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  table-of(D.collector + (keys: false)),
  {
    ruled((31mm, 49mm, 1fr), ([the columns], [do they tell all six apart?], [and next year?]), D.candidates.map(r => (tx(r.at(0)), r.at(1), r.at(2))).flatten(), row-h: (5.2mm, 5.2mm, 8.4mm, 8.4mm), lefts: (0, 1, 2), size: 9.1pt)
    v(-1.2mm)
    set text(size: 9.3pt)
    set par(leading: 0.5em)
    [A column, or a group of columns, that will *always* tell every row from every other is a *candidate key*. No column of it can be left out.]
  })
#block(above: 0.6em, below: 0.5em)[#set text(size: 9.3pt); #set par(leading: 0.5em); A table may have several candidates. You choose one, and that is the *primary key*. Here there is only one to choose, `collector_id`. The number says nothing about the person, so nothing that happens to the person can change it.]

#sec([Like this], [who gave what to whom? One row for each copy that moves])
#two(sql(D.moved_plan), {
  set text(size: 9.2pt)
  set par(leading: 0.48em)
  let note(l, body) = block(above: 0pt, below: 0.66em, grid(columns: (11.5mm, 1fr), align: left + top, cond(l, weight: 700, size: 8.8pt, fill: c.deep), body))
  note("4, 5", [An empty cell is called NULL. Here no cell may be empty.])
  note("6", [A *composite key* is made of two or more columns. In one swap, a copy moves only once.])
  note("7 to 10", [Each of these numbers has to stand in the other table already.])
  note("11", [Nobody swaps with themselves.])
})
#block(above: 0.6em, below: 0.6em)[#set text(size: 9.6pt); Lines 4 to 11 are *constraints*. A row that breaks one is turned down, and the table stays as it was.]
#tint-note([Your turn])[The row #row-of(D.twice) is sent twice. Which line turns the second one down? #blank(w: 12mm) \ What would the table say about copy 104 without this line? #rest]

#page-end()
#sec([Die die must know], [three facts about keys])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A primary key tells one row from every other,], [now and later. It is never empty, and it never comes twice.]),
    ([A composite key works as a whole.], [Its columns tell the rows apart together, and not one by one.]),
    ([A foreign key holds the primary key of a row in another table.], [That row has to be there: this is *referential integrity*.]),
  ).map(((a, b)) => block(width: 100%, height: 17.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.3pt); #set par(leading: 0.5em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  During the week, people may offer a copy to somebody: “It is yours if you come within so many minutes.” Each offer is a row of this table. There are copies #D.copies.at(0) to #D.copies.at(1), and collectors #D.people.at(0) to #D.people.at(1).
  #block(above: 0.7em, below: 0.5em, grid(columns: (119mm, 1fr), column-gutter: 2mm, align: (left + top, center + horizon),
    sql(D.offer_plan, size: 8pt),
    {
      estate-card("007", w: 14.5mm, name: none, turn: -4deg)
      v(-2.2mm)
      set par(leading: 0.4em)
      hand(size: 9pt)[101, for Auntie, \ within 10 minutes]
    }))
  #part("a", m: 4)[The table is empty, and eight rows arrive, from A to H. Tick the ones that get in. For each of the others, write the number of the line that turns it down.]
  #block(above: 0.5em, below: 0.5em, pad(left: 6mm, grid(columns: (1fr, 1fr), column-gutter: 6mm,
    ..(D.offers.slice(0, 4), D.offers.slice(4)).map(half => ruled((7mm, 13.5mm, 19mm, 14mm, 1fr, 1fr), ([], [copy_id], [collector_id], [minutes], [in], [line]), half.map(r => (dot(r.at(0)), ..r.slice(1).map(cell), tick-box, [])).flatten(), row-h: 6.1mm, lefts: (), write: (5,))))))
  #part("b", m: 1)[How many offers stand in the table at the end? #blank(w: 14mm)]
]
#Q(2, parts: true)[
  The helpers have three ideas for line 5. Each time the table is empty, and the rows A, B and C of question 1 arrive again.
  #table-part("a", m: 2, ruled((8mm, 1fr, 11mm, 11mm, 11mm), ([idea], [the key. Tick the rows that get in], [A], [B], [C]), (
    dot(1), sq("PRIMARY KEY (copy_id, collector_id)"), tick-box, tick-box, tick-box,
    dot(2), sq("PRIMARY KEY (copy_id)"), tick-box, tick-box, tick-box,
    dot(3), [#sq("PRIMARY KEY (offer_no)"), one more column: 1, 2, 3 and so on], tick-box, tick-box, tick-box), lefts: (1,), row-h: 5.8mm))
  #table-part("b", m: 2, ruled((1fr, 16mm), ([what it means for the estate], [1, 2 or 3]), ([“A copy can be offered to one person only.”], [], [“The same copy can be offered to the same person twice.”], [], [“A copy can be offered to several people, and once to each.”], []), row-h: 6mm, write: (1,)))
]
#grid(columns: (1fr, 66mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    set text(size: 9.4pt)
    list(
      [Name the table too: the key of Moved is `swap` with `copy_id`.],
      [A foreign key has three parts: its column, the table that it points at, and the column there.],
      [“It makes the rows unique” is half an answer. Say which two rows could not be told apart without it.],
      [`UNIQUE (a, b)` is a rule as well: each pair a, b may come only once.])
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A3.2.2")[One collector has many copies. In which of the two tables does the foreign key stand? #rest]
  })

#page-end()
#land(2)
#Q(3, parts: true)[
  Ah Boy’s House gecko is the fourth one in the book. The helpers have three ideas for its key.
  #block(above: 0.7em, below: 0.4em, ruled((8mm, 56mm, 1fr, 17mm, 17mm), ([way], [what stands in the table Copy], [what the key is], [(a) columns], [(c) rows]), (
    dot(1), [two columns: `card_no` 007, `nth` #D.gecko.nth], [a composite key], [], [],
    dot(2), [one column: 007-#D.gecko.nth], [two parts joined into one text], [], [],
    dot(3), [one column: #D.gecko.copy, and `card_no` 007 beside it, outside the key], [a number that says nothing], [], []), lefts: (1, 2), write: (3, 4), row-h: (6mm, 6mm, 9mm)))
  Some books say *concatenated key* for way 1, others for way 2.
  #part("a", m: 1)[Moved points at copies. How many columns does it need for this, in each way?]
  #part("b", m: 1)[Find all copies of card 007: in which way must the machine take a text apart? #h(1fr) #blank(w: 9mm)]
  #part("c", m: 1)[#(if D.gecko.moved == 2 [Two]) of the six copies that moved last Saturday are House geckos. Now this card gets a new number, 050 in place of 007. How many rows of Moved have to change, in each way?]
  #part("d", m: 2)[What can people read from 007-4 that they cannot read from 112? Which way do you choose, and why? #ln(2)]
]
#Q(4, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 7mm, align: (left + top, right + top),
    [The gecko has eaten half of line 6. Now the plan of Moved says #sq("PRIMARY KEY (swap)"). The table is empty, and the six rows of last Saturday come in again, from the top.
      #part("a", m: 1)[Which rows are turned down? #rest]
      #part("b", m: 1)[What does the table say about swap 1 after that? #ln(2)]
      #part("c", m: 1)[In these six rows, no copy comes twice. Would #sq("PRIMARY KEY (copy_id)") be enough? Give a reason. #ln(1)]],
    move(dx: 9mm, table-of(D.moved + (keys: false))))
]
#Q(5)[
  The organizer has five more wishes for Offer. Which kind of rule takes care of each?
  #block(above: 0.7em, below: 0.2em, ruled((8mm, 1fr, 14mm, 12mm, 13mm, 16mm, 14mm), ([], [the wish. Tick one kind of rule for each], ..D.rules), D.wishes.enumerate().map(((i, w)) => (dot("abcde".at(i)), w, ..(tick-box,) * 5)).flatten(), lefts: (1,), row-h: (5.8mm, 5.8mm, 5.8mm, 5.8mm, 9mm)))
]

#grid(columns: (1fr, 62mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    v(1mm)
    M("B2.4.2")[So that a key is found fast, a database can keep all keys in order. Among 1,000,000 keys, how many looks does a binary search need at most? #blank(w: 20mm)]
  },
  {
    v(3mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[Auntie asks why she is only number 2. “It is a key,” you say, “not a race.” “Then I can be number 1,” says Auntie.]
  })

#page-end()
#Q(6, parts: true)[
  A friend has made a table Duty. It says which helper sits at which card table, on which Saturday. You do not see its plan. Its only rule is the primary key. Five rows arrive, from the top.
  #block(above: 0.7em, below: 0.4em, ruled((10mm, 24mm, 24mm, 30mm, 1fr), ([row], [saturday], [place], [helper], [what happens]), D.duty.enumerate().map(((i, r)) => (dot(i + 1), [#r.at(0)], [#r.at(1)], r.at(2), if r.at(3) [gets in] else [*is turned down*])).flatten(), lefts: (3, 4), row-h: 5.4mm))
  #part("a", m: 1)[Which columns make the primary key? #h(4mm) #pick[`saturday`] #h(4mm) #pick[`place`] #h(4mm) #pick[`helper`]]
  #part("b", m: 2)[No column can be the key alone. Which two rows show it, for each column? \ `saturday`: #blank(w: 11mm) and #blank(w: 11mm) #h(1fr) `place`: #blank(w: 11mm) and #blank(w: 11mm) #h(1fr) `helper`: #blank(w: 11mm) and #blank(w: 11mm)]
  #part("c", m: 2)[On a real Saturday, each helper has one card table. Which row breaks this, and got in? #blank(w: 12mm) \ Write the line of SQL that would have turned it down. #rest]
]

#land(3)
#Q(7)[
  Can this number be the primary key? If not, say what goes wrong.
  #block(above: 0.7em, below: 0.2em, ruled((8mm, 44mm, 47mm, 1fr), ([], [the number], [one row for each], [can, or cannot because]), D.numbers.enumerate().map(((i, r)) => (dot("abcde".at(i)), r.at(0), r.at(1), [])).flatten(), lefts: (1, 2, 3), write: (3,), row-h: 7.4mm))
]
#Q(8, parts: true)[
  A school laboratory says: “Every chemical has a name of its own and a hazard sign. Every bottle has a number of its own, holds one chemical, and has the day when it was opened. Once a day we note how many ml were taken from a bottle.” The first table is #box(rel(D.lab.name, ..D.lab.cols)).
  #part("a", m: 4)[Write the other two. Underline primary keys, and put a star behind foreign keys. \ #box(rel("Bottle", 34mm, 34mm, "opened_on")) #h(1fr) #box(rel("Taken", 34mm, 34mm, "ml"))]
  #part("b", m: 2)[Write the two lines that make the primary key and the foreign key of Taken in SQL. #ln(2)]
]
#sec([Down the chute], [ideas to throw away], note: [Each sounds right and is wrong. Write a true one under it.])
#grid(columns: (1fr, 1fr, 1.1fr), column-gutter: 5mm,
  ..([A primary key has to be a number.], [A foreign key may come only once.], [No two rows are the same today, so I have found the key.]).map(away))
#v(-1mm)
#grid(columns: (1fr, 1fr, 1.1fr), column-gutter: 5mm, ..([#lines(2, gap: 6.6mm)],) * 3)

#page-end()
#Q(9, parts: true)[
  A walk of #D.walk.km km has ten posts. At each post, a machine reads the chip on the walker’s wrist. Every walker passes every post once. The table is #box(rel("Stamp", "walker", "post", "time")), and there are two plans. \
  Plan A: #sq("PRIMARY KEY (walker, post)"). \
  Plan B: one more column, `stamp_no`, with #sq("PRIMARY KEY (stamp_no)") and #sq("UNIQUE (walker, post)").
  #part("a", m: 1)[Walker #D.walk.walker stands still at post #D.walk.post, and the machine reads the chip twice. What happens to the second row in plan A, and what in plan B? #rest]
  #part("b", m: 1)[Somebody takes UNIQUE out of plan B. What does the table hold then? #ln(1)]
  #part("c", m: 1)[Another table has photos, and each points at one stamp. How many columns does this take? \ Plan A: #blank(w: 12mm) #h(6mm) Plan B: #blank(w: 12mm)]
  #part("d", m: 1)[“So plan A is wrong.” Do you agree? Give a reason. #ln(1)]
]
#Q(10, parts: true)[
  The tag on a suitcase has ten digits: one for the kind of tag, three for the airline, and six that count its bags. The count begins on day 1 with 000000, and after 999999 it begins again.
  #part("a", m: 1)[How many numbers do six digits give? #blank(w: 26mm)]
  #part("b", m: 1)[The airline uses #num(D.tags.a_day) a day. On which day does the first number come back? #h(1fr) #blank(w: 18mm)]
  #part("c", m: 1)[A table keeps every tag of a year, one row for each. Which column has to stand in the key beside the number? #rest]
  #part("d", m: 1)[Three digits name the airline. Why does this help when many airlines hand out tags? #ln(1)]
]
#sec([Knock next door], [other points of view], note: [Knock on at least two of the three doors. The last one is on the next page.])
#K(3)[In one widely used database product, foreign keys count only after somebody has switched them on. A friend has made the table Offer of question 1 there, and you send it rows. \
  Write a row that is turned down if the foreign keys are switched on, and only then. #rest \
  Your row gets in. What do you tell the friend? #rest \
  On another machine your row is turned down. Now you send a row with nothing wrong in it. What do you find out from that one? #rest]
#K(5)[“Everybody has an identity card number, and no two are the same,” says the boss of a swimming club. “That is our key.” What is right about this? #rest \
  In Singapore, a club may collect these numbers only where a law asks for it, or where it has to be sure beyond doubt who somebody is. Give another reason against the plan, one about tables. #ln(1)
  What do you suggest? #rest]
#M("B2.1.3")[A program turns bad input down too. In Python, `int("ten")` stops. Name the error. #rest]

#page-end()
#land(4)
#Q(11, parts: true)[
  A clinic weighs the babies of a town in their first year, and no baby twice on one day. Each baby gets a number at the first visit. The tables are #box(rel(D.child.name, ..D.child.cols)) and Weighing, still without its keys.
  #part("a", m: 1)[State why `born_on` together with `parent_phone` cannot be the primary key of Child. #ln(1)]
  #part("b", m: 2)[Identify the primary key of Weighing, and state what such a key is called. #ln(1)]
  #part("c", m: 4)[Construct the SQL statement that makes the table Weighing with all its keys. A weight may not be missing, and it has to be more than 0. #block(above: 0.5em, grid(columns: (1fr, auto), column-gutter: 7mm, align: (left + top, right + horizon), lines(7, gap: 6.3mm), table-of(D.weighing)))]
  #part("d", m: 2)[A nurse means child 1270 and types 1720, a number that no child has. Another time the nurse types 1207. Explain what the foreign key does in each case. #ln(2)]
  #part("e", m: 3)[A clerk suggests numbers that are made of the birthday and a running number, such as 270104-02. Evaluate this suggestion. #ln(3)]
]
#K(10)[“Explain why the key of the table #box(rel("Result", "swimmer", "race", "seconds")) has two columns.” [2] \
  Answer A: “Because two columns are safer than one, and the data stay correct.” \
  Answer B: “A swimmer stands in several rows, and so does a race. Only the pair comes once.” \
  How many marks does each get? #h(3mm) A: #blank(w: 12mm) #h(4mm) B: #blank(w: 12mm) \
  Where in B is the first mark, and where the second? #rest \
  Write one sentence that would earn A its first mark. #rest]
#sec([Double confirm], [before you move on], note: [#h(6mm) #tick-box #h(2pt) Marked on the site. #h(3mm) Date #blank(w: 22mm)])
#grid(columns: (1fr, auto), column-gutter: 7mm, align: (left + top, center + horizon),
  can-table(inset-y: 2pt, widths: (1fr, 12mm, 12mm, 19mm)),
  grid(columns: (auto, auto, auto), column-gutter: 4mm, align: (center + horizon, center + horizon, left + horizon),
    window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 9.4mm),
    text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))

#v(1fr)
#next-door-line[The key is right, and the table is not.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: guess, worked examples, Landing 1.
      + Lesson 2: Landing 2, and “Jio a friend”.
      + Homework: Landing 3 and two doors, on the site.
      + Next lesson, 15 minutes: Landing 4.
    ]
    kp([Jio a friend], [find the key of the class])[Find two columns that tell all pupils of your class apart. Your friend invents a new pupil who breaks it. Change roles after two minutes.]
    kp([Also can], [more than one right answer])[In question 3(d) any way is right if the reason fits it. In question 8(a) other names for the columns are right, and in questions 6(c), 8(b) and 11(c) other ways of writing that do the same. A rule may also stand behind its column.]
    kp([Two speeds], [same flat])[*More time:* write the rows A to H on slips, and hold each one against the lines. \ *Flying:* in how many orders can A to H arrive, and does the number of offers at the end depend on the order?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
