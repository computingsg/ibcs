// Blk 3 #02-05: Normal forms. Its plan is blueprint/maps/a3-0205.json. Its tables and cases come from
// code/make_a3_0205_data.py, which takes the log of the first Saturday (code/first_saturday.py) and checks it.
// Places to write are left empty here, and answers are not kept here.
#import "../tables.typ": *
#import "../cards.typ": *
#import "../flat.typ": *   // after the two kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.2.5", compact: true)
#let D = json("../gen/a3-0205.json")
#let c = F.colour

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the letter of a case, as the tables of the questions have it
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(l))))
// a rule with its arrow, in the letters of the columns: series → border
#let rule(s, size: 8.8pt) = box(mono(size: size, s))
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// the name that books give to a trouble: one line after the answers
#let name-it(body) = block(above: 0.8em, below: 0.3em, width: 100%, inset: (left: 7pt, y: 1.2pt), stroke: (left: 2.4pt + c.deep), body)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// ---------- the three forms as steps: each one stands on the one before ----------
#let steps(w: 116mm, first: 14.2mm, h: 5.4mm) = {
  let u = w / 3
  let said = (
    ([1NF], [one value in each cell, and a primary key]),
    ([2NF], [no other column depends on only a part of the key]),
    ([3NF], [no other column depends on a column that is no key]))
  box(width: w, height: first + 2 * h, {
    for (i, (name, body)) in said.enumerate() {
      let y = (2 - i) * h
      place(top + left, dx: i * u, dy: y, block(width: u, height: first + i * h, fill: c.tint, stroke: (top: 2.2pt + c.deep, left: if i > 0 { 2.2pt + c.deep } else { none }), {
        place(top + left, dx: 2.2mm, dy: 1.9mm, box(width: u - 3.4mm, { set text(size: 9.1pt); set par(leading: 0.46em); [*#name:* #body] }))
        for k in range(i) { place(top + left, dx: 2.2mm, dy: first + k * h - 0.4mm, box(width: u - 3.4mm, height: h, align(left + horizon, text(size: 8.4pt, fill: soft-ink)[and all of #(if k == 0 { said.at(i - 1).at(0) } else { said.at(0).at(0) })]))) }
      }))
    }
  })
}
#let fact(body, h: 12mm) = block(width: 100%, height: h, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep), { set text(size: 9.1pt); set par(leading: 0.5em); body })

#let pages = flat-pages[
#opener(
  before: (("A3.2.4", [a key of two columns]),),
  story: [On the site, lesson A3.2.5 takes a list of orders apart.],
  side: {
    v(3.4mm)
    align(center, grid(columns: (auto, auto), column-gutter: 4mm, row-gutter: 1.4mm, align: center + top,
      estate-card("007", w: 16mm, name: none, turn: -1.5deg), estate-card("041", w: 16mm, name: none, turn: 1.2deg),
      grid.cell(colspan: 2, text(size: 8pt, fill: soft-ink)[two cards of the series Animals, \ with one border: green leaves])))
  },
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    The log of last Saturday holds everything in one table. Now the organizer wants another border for the Animals cards. What happens if the other helper misses a cell?
    #block(width: 100%, above: 0.8em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 4pt, bottom: 5pt), {
      set text(size: 9.6pt)
      grid(columns: (auto, 1fr), column-gutter: 3mm, row-gutter: 0.8mm, align: left + bottom,
        pad(bottom: 1.2mm, cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)), [(a) Cells of the log with the border of Animals: #h(1fr) #blank(w: 11mm)],
        [], [(b) Cells that would be enough for this border: #h(1fr) #blank(w: 11mm)])
    })])

#sec([Like this], [what depends on what?], note: [One row for each copy that changed hands.])
#grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  table-of(D.log + (row: 4.5)),
  {
    set text(size: 9.1pt)
    set par(leading: 0.5em)
    [In swap 1, copy 101 went from collector 3 to collector 1, and copy 113 came back: one swap, two rows. And a copy may be swapped again later. So the key needs *two* columns: `swap` with `copy_id`.]
  })
#v(0.4mm)
#grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  depends(D.lanes + (gap: 4.7)),
  {
    set text(size: 9.1pt)
    set par(leading: 0.5em)
    [*Lane d:* two rows with the same `series` must have the same `border`, because the organizer prints one border for each series. We say that `border` *depends on* `series`, and write #rule("series → border"). Books call this a *functional dependency*.

    So the border of Animals stands in *#D.border.log cells*. In a table #box(rel("Series", "_series", "border")) it would stand in *one*.]
  })
#block(above: 0.9em, below: 0.7em, ruled((73mm, 1fr, 17mm), ([ask three questions], [the log], [form]), (
  [One value in each cell, and a primary key?], [Yes. The key is `swap` with `copy_id`.], [*1NF*],
  [Does every other column need the whole key?], [No: `time` needs only `swap`, a *partial-key dependency*.], [not *2NF*],
  [Do the other columns leave each other alone?], [No: `border` depends on `series`, a *transitive dependency*.], [not *3NF*]), row-h: 5.8mm, lefts: (0, 1, 2)))
#tint-note([Your turn])[Look at `title`. It depends on #blank(w: 22mm). That column is #h(1fr) #pick[the whole key] #h(1fr) #pick[a part of it] #h(1fr) #pick[neither].]

#page-end()
#sec([Die die must know], [three facts])
#grid(columns: (1fr, 116mm), column-gutter: 5mm, align: (left + top, left + top),
  grid(columns: 1fr, rows: (11.4mm, 11.4mm), row-gutter: 2.2mm,
    fact(h: 11.4mm)[*B depends on A:* the same A must have the same B. You write #rule("A → B").],
    fact(h: 11.4mm)[*A table in 3NF is in 2NF and in 1NF too.* So you name the highest step.]),
  steps())

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Here are four small tables of the week. The lanes of the log are right for them too.
  #block(width: 100%, above: 0.8em, below: 0.7em, grid(columns: (auto, 1fr, auto, 1fr, auto), align: left + top,
    table-of(D.four.at(0)), [], table-of(D.four.at(1)), [], table-of(D.four.at(2))))
  #grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    table-of(D.four.at(3)),
    ruled((12mm, 15mm, 12mm, 12mm, 12mm, 1fr), ([table], [none yet], [1NF], [2NF], [3NF], [(b) what stops the next form]), ("A", "B", "C", "D").map(l => (strong(l), tick-box, tick-box, tick-box, tick-box, [])).flatten(), row-h: 5.6mm, lefts: ()))
  #part("a", m: 2)[Tick the highest form that each table has reached.]
  #part("b", m: 2)[Write the column that stops the next form. If nothing stops it, write “none”.]
]
#Q(2, parts: true)[
  *Swap 2 is taken back*, and the other helper deletes rows 3 and 4. There is no other table.
  #table-part("a", m: 3, {
    [Can the log still tell you these things?]
    v(-0.4mm)
    let one(i) = (dot("PQRSTU".at(i)), [#D.back.facts.at(i)], pick[yes], pick[no])
    block(above: 0.6em, below: 0.3em, grid(columns: (6mm, 1fr, 12mm, 12mm, 6mm, 6mm, 1fr, 12mm, 12mm), row-gutter: 2mm, align: left + horizon,
      ..range(3).map(i => (..one(i), [], ..one(i + 3))).flatten()))
  })
  #part("b", m: 1)[Which of the lost facts have nothing to do with the swap itself? Write their letters. #rest]
  #name-it[To lose a fact together with another one is called a *deletion anomaly*.]
]

#sec([Knock next door], [the first of three doors], note: [Knock on at least two. The others come after Landing 3.])
#K(8)[The new kid met the three forms yesterday, and says: \
  “My table has one value in each cell, and a key of one column. So it is in 2NF.” Is this right, and why? #rest \
  “And so it is in 3NF too.” Which table of question 1 shows that this is wrong? #blank(w: 14mm) \
  “Normal form means the form that most tables have.” What does it mean?][#ln(1)]

#page-end()
#land(2)
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  table-of(D.log + (sub: "last Saturday, for questions 3 to 6")),
  notice([Relak one corner], turn: 0.8deg, fill: c.tint)[#set text(size: 8.8pt); The border of Animals is green leaves, green leaves and green leaves. The gecko says that it likes to be sure.])
#v(1mm)
#Q(3, parts: true)[
  The series #D.gecko.series gets a new border: *#D.gecko.border*. The gecko is in a hurry. It writes the new border into row #D.gecko.row of the log, and runs off. The log is still the only table.
  #part("a", m: 2)[Somebody asks for the border of Animals. Which answers stand in the log, and in which rows? #ln(1)]
  #part("b", m: 1)[Which of these rules, set for the columns of the log, would have stopped the gecko? \ #pick[NOT NULL] #h(5mm) #pick[PRIMARY KEY] #h(5mm) #pick[FOREIGN KEY] #h(5mm) #pick[none of them]]
  #part("c", m: 1)[A month later nobody remembers the gecko. Can the log show which answer is right? Say why. #ln(1)]
  #name-it[One fact, two answers: this is an *update anomaly*.]
]
#Q(4, parts: true)[
  The fifth series is ready: *#D.fifth.series*, with #D.fifth.border as its border. No card of it has been swapped yet. The other helper wants to write this into the log.
  #part("a", m: 1)[How many of the #(if D.columns == 9 [nine]) cells of the new row stay empty? #blank(w: 14mm)]
  #part("b", m: 1)[Which rule of the log refuses this row? #rest]
  #part("c", m: 1)[“Then I write swap 0 and copy 0, just to fill the cells.” Why is this a bad idea? #ln(1)]
  #part("d", m: 1)[A table #box(rel("Series", "_series", "border")) takes the new fact at once. Why? #ln(1)]
  #name-it[One fact has to wait for another one: this is an *insertion anomaly*.]
]
#Q(5, parts: true)[
  Two rows with the same A and a different B break the rule #rule("A → B").
  #table-part("a", m: 3, {
    [Find two rows of the log that break the rule, and write their numbers, or “none”.]
    let one(i) = [#box(width: 36mm, rule(D.statements.at(i)))#blank(w: 10mm) and #blank(w: 10mm)]
    block(above: 0.5em, below: 0.2em, grid(columns: (1fr, 1fr), row-gutter: 1mm, ..range(4).map(one)))
  })
  #part("b", m: 2)[A rule that no row breaks may still be luck. Find such a rule in (a), and say what could happen next Saturday to break it. #ln(2)]
]

#page-end()
#Q(6, parts: true)[
  The other helper cuts the log into two tables: \
  #D.cut.map(t => box(rel(t.name, ..t.cols))).join(h(5mm))
  #table-part("a", m: 3, {
    [How many cells have to be changed for each correction?]
    block(above: 0.6em, below: 0.2em, ruled((7mm, 1fr, 20mm, 20mm), ([], [correction], [in the log], [after the cut]), D.corrections.enumerate().map(((i, x)) => (dot("KLMN".at(i)), [#x], [], [])).flatten(), row-h: 6.2mm, lefts: (1,)))
  })
  #part("b", m: 1)[In the log, `giver` holds the number 1 in two rows. Is this one fact that stands twice? Say why. #ln(1)]
]

#land(3)
#Q(7, parts: true)[
  A removal firm says: “Every move has a number and takes place on one day. One crew does the whole move, and a crew may do two moves on one day. Every crew has one phone. In each move the boxes are numbered 1, 2, 3 and so on, and each box goes into one room of the new flat.” All of this stands in one table: #box(rel(D.firm.name, ..D.firm.cols, keys: false))
  #table-part("a", m: 3, {
    [What does each column depend on directly? Write one column in front of the arrow, or more.]
    block(above: 0.4em, below: 0.2em, grid(columns: (1fr, 1fr), column-gutter: 8mm, row-gutter: 0.8mm, ..D.firm.decided.map(x => [#rest #rule("→ " + x)#h(if x.len() == 3 { 3.8mm } else if x.len() == 4 { 1.9mm } else { 0mm })])))
  })
  #part("b", m: 1)[Which columns make the primary key? #rest]
  #part("c", m: 2)[Which two columns depend directly on a part of the key? #blank(w: 20mm) and #blank(w: 20mm) \ Which column depends on a column that is no key? #blank(w: 20mm)]
]
#Q(8, parts: false)[
  A value that nobody has to cut apart is called *atomic*. It depends on what the table is asked. Can the cell stay as it is? If not, say how the table should hold it.
  #block(above: 0.7em, below: 0.2em, ruled((7mm, 56mm, 52mm, 1fr), ([], [the cell], [somebody asks], [can or cannot, and then how]),
    D.cells.enumerate().map(((i, x)) => (dot("VWXYZ".at(i)), [#raw(x.cell) #if x.of.starts-with("at") [#x.of] else [of #x.of]: \ *#x.holds*], [#x.ask], [])).flatten(), row-h: 10.2mm, lefts: (1, 2, 3)))
]
#sec([Down the chute], [ideas to throw away], note: [Each sounds right and is wrong. Write a true one under it.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 6mm, align: left + top,
  chute([3NF means that there are three tables.]), chute([A long table cannot be in 3NF.]), chute([A partial-key dependency holds in some rows only.]))

#page-end()
#Q(9)[
  An escape room keeps its bookings in #box(rel(D.room.name, ..D.room.cols)). The table is in 3NF. `customer` is a number, and a customer may book two rooms for the same hour. Now somebody wants one more column. Each of these is tried alone. Which is the first form that it breaks?
  #block(above: 0.7em, below: 0.2em, ruled((24mm, 1fr, 14mm, 14mm, 14mm, 14mm), ([new column], [what it holds], [1NF], [2NF], [3NF], [none]),
    D.room.more.map(((a, b)) => (raw(a), [#b], tick-box, tick-box, tick-box, tick-box)).flatten(), row-h: 5.7mm, lefts: (0, 1)))
]
#Q(10, parts: true)[
  In a nature reserve, guide #D.guide.no leads three walks (#D.guide.walks.join(", ")) and speaks two languages (#D.guide.languages.join(", ")). Each of these walks can be booked in each of these languages. The table is #box(rel(D.guide.name, ..D.guide.cols)).
  #part("a", m: 1)[How many rows does guide #D.guide.no need? #blank(w: 14mm)]
  #part("b", m: 1)[Guide #D.guide.no learns #D.guide.learns. How many new rows does this table need, and how many would two tables need, one for the walks and one for the languages? #blank(w: 12mm) and #blank(w: 12mm)]
  #part("c", m: 2)[In which of the three forms is the table with three columns? #blank(w: 16mm) \ Does it hold a fact more than once? If so, name one. #rest]
  #part("d", m: 1)[When would one table with three columns be right? #ln(1)]
  #name-it[Each walk with each language, all in one table: books call this a *multi-valued dependency*.]
]

#sec([Knock next door], [two more doors], note: [Who pays when one fact stands in many places?])
#K(7)[“I repaired radios,” says grandfather. “One card for each repair, and on every card the customer’s name and address. One customer came 12 times, and then moved.” \
  How many cards did he have to correct? #blank(w: 12mm) \
  He missed one. What could go wrong the next time? #rest \
  Then he had a better idea, and it needed a second drawer. What stood on the cards in the new drawer, and what stood on a repair card from then on?][#ln(1)]
#v(2mm)
#K(10)[“The table #box(rel(D.shops.name, ..D.shops.cols)) is in 2NF. Explain why it is not in 3NF. [2]” A student writes: “*1* The third normal form is the best form for every table. *2* `shop_city` depends on `shop`. *3* `shop` is not a key of this table.” \
  Which two sentences earn the marks? #blank(w: 16mm) They describe a #blank(w: 30mm) dependency. \
  Why does the other sentence earn nothing? #rest]
#sec([Lobang], [exam tips])
- Write the key down first. Without it nobody can say what a part of the key is.
- The name of a dependency is not enough. The mark is for the columns: which one depends on which.
- For an anomaly, tell a case: who changes what, and what does the table say then?

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    [Research ships fill bottles with sea water at several depths. On each voyage the bottles are numbered 1, 2, 3 and so on. A voyage is made with one ship, each bottle goes to one laboratory, and each laboratory has one telephone.],
    table-of(D.sample))
  #part("a", m: 2)[Outline what is meant by a functional dependency. Use an example from this table. #lines(2, gap: 6.6mm)]
  #part("b", m: 1)[State the primary key of the table. #rest]
  #part("c", m: 2)[The table is in 1NF and not in 2NF. Explain why. #lines(2, gap: 6.6mm)]
  #part("d", m: 2)[The telephone number of Salt changes. Explain how the table can then give two answers. #lines(2, gap: 6.6mm)]
  #part("e", m: 2)[Voyage 10 is planned with the Kingfisher, and no bottle has been filled yet. Explain why this cannot be written into the table. #lines(2, gap: 6.6mm)]
  #part("f", m: 3)[Two columns have to leave this table before it is in 3NF. Identify each of them, and the column that goes with it into a new table. Then write down what stays in Sample. #lines(3, gap: 6.6mm)]
]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.9pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(0.6mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 9mm),
      text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site, \ code #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code) \ Date #blank(w: 20mm)])
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.4")[The same four lines stand in a program three times, with the same mistake in them. Places to mend: #blank(w: 9mm) And if they stand once, in a function: #blank(w: 9mm)]
    M("B2.1.2")[A cell of table A in question 1, as a text in Python: #box(raw("cell = \"101, 113\"")). What is #box(raw("cell[0:3]"))? #blank(w: 14mm)]
    M("A3.2.4")[What do you call a key that is made of two columns? #blank(w: 28mm)]
  })
#v(1fr)
#next-door-line[One log, and a pair of scissors.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the guesses, the worked example, Landing 1.
      + Lesson 2: Landing 2. Keep its log on the board.
      + Homework: Landing 3 and one door, on the site.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 5])[Name two columns of a list at school. Your friend says “depends” or “does not depend”, and for “does not” invents two rows that break the rule. Change roles after five.]
    kp([Two speeds], [same flat])[*More time:* cover all columns of the log but two, and look at those two only. \ *Flying:* look for a table of two columns that is in 1NF and not in 3NF. Is there one?]
    kp([Also can], [more than one right answer])[In question 5(a) any two rows that break the rule will do. In questions 5(b) and 10(d) any case that could happen earns the mark.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
