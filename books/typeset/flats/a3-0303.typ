// Blk 3 #03-03: Updating data with SQL. Its plan is blueprint/maps/a3-0303.json. Its tables and statements come from
// code/make_a3_0303_data.py, which sends the changes of the worked example with code/change_rows.py.
// Places to write are left empty here, and answers are not kept here.
#import "../tables.typ": *
#import "../cards.typ": *
#import "../flat.typ": *   // after the two kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.3.3", compact: true)
#let D = json("../gen/a3-0303.json")
#let c = F.colour

#let num(n) = { let (s, out) = (str(n), ""); while s.len() > 3 { out = "," + s.slice(-3) + out; s = s.slice(0, s.len() - 3) }; s + out }
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let caption(body) = block(above: 0pt, below: 0.45em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
// a listing in one line, for a sentence
#let line-of(list) = sq(list.map(x => x.trim()).join(" "))
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
#let beside(..bodies, gap: 6mm, cols: (auto, 1fr)) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: cols, column-gutter: gap, align: left + top, ..bodies.pos()))

#let pages = flat-pages[
#opener(
  before: (("A3.3.2", [WHERE in a query]), ("A3.2.4", [foreign keys])),
  story: [On the site, lesson A3.3.3 spends a morning in a library.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    Ten past seven on the second Saturday. The Uncle from Blk 23 gives Paati a Rice dumpling, copy 110. The book has no card for Paati so far, and it does not know of this one yet. What do you type?])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  [Paati is number 6. Another helper is in a hurry, and types only this: \ #sq("UPDATE Copy SET owner = 6;") \ How many of the #D.noon.copy.rows.len() rows change? #blank(w: 12mm) #h(1fr) Does the database ask first if you are sure? #h(2mm) #pick[yes] #h(3mm) #pick[no]]
})

#sec([Like this], [look, change, look again], note: [Each example and each question starts from the rows at noon.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 5mm, ..D.steps.enumerate().map(((i, s)) => {
  caption[#(i + 1) #h(1mm) #s.word]
  sql(s.sql, numbers: false)
  v(-1mm)
  text(size: 8.6pt, fill: soft-ink)[It says: #h(1mm)]
  mono(s.says, size: 8.6pt, weight: 700)
}))
#v(0.5mm)
#grid(columns: (auto, 1fr, auto), column-gutter: 5mm, align: left + top,
  table-of(D.moved),
  {
    set text(size: 9.3pt)
    set par(leading: 0.5em)
    [*Without the last line* it says “#D.everybody rows changed”. It does not ask first. Every copy is Paati’s now, and the book cannot say who had which.

    *One row more.* Paati would like a Dragon playground too. After #sq("VALUES") comes one value for each column, in their order.]
    sql(D.more, numbers: false)
    [*One row less.* Ah Boy wants no Ice ball any more.]
    sql(D.less, numbers: false)
  },
  table-of(D.want))

#sec([Die die must know], [three facts])
#grid(columns: (1.15fr, 0.85fr, 1fr), column-gutter: 4mm,
  ..(
    ([Three words change rows.], [*INSERT* INTO adds one. *UPDATE* … SET writes new values into rows that are there. *DELETE* FROM takes rows out.]),
    ([WHERE picks the rows], [that an UPDATE or a DELETE *meets*, as in a query. Without it, that is every row.]),
    ([The answer is a number of rows.], [So look first, with the same WHERE in a SELECT, and compare.]),
  ).map(((a, b)) => block(width: 100%, height: 17.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))
#tint-note([Your turn])[The Uncle from Blk 21 gives copy 104 to Kakak, who is number 4. Write the change. \ #sq("UPDATE") #blank(w: 34mm) #sq("SET") #blank(w: 42mm) #sq("WHERE") #rest #sq(";")]

#page-end()
#sec([The book], [the rows at noon], note: [On the second Saturday, before anybody swaps. Each question starts again from here.])
#grid(columns: (auto, 1fr), column-gutter: 5mm, align: left + top,
  table-of(D.noon.copy),
  {
    stack(dir: ltr, spacing: 1fr, table-of(D.noon.card), table-of(D.noon.collector), table-of(D.noon.want))
    sec([Jio a friend], [whose WHERE breaks first?])
    text(size: 9.3pt)[One of you names a copy. The others each write a WHERE that meets this copy and no other, but not with `copy_id`. Then make up one more copy that breaks somebody else’s line. Whose line lasts longest?]
  })

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #part("a", m: 2)[#line-of(D.one.a) \ It meets #blank(w: 12mm) rows. Afterwards #blank(w: 12mm) of them look different.]
  #part("b", m: 1)[#line-of(D.one.b) #h(1fr) How many rows are left in Want? #blank(w: 12mm)]
  #part("c", m: 1)[#line-of(D.one.c) \ What does the database say? #h(3mm) #pick[an error] #h(5mm) #pick[a number of rows:] #blank(w: 12mm)]
]
#Q(2, parts: true)[
  The Uncle from Blk 23 moves to Blk 28. The gecko types this. The answer: 2 rows changed.
  #beside(box(width: 55mm, sql(D.move)), {
    part("a", m: 1)[Whose row is wrong now? #blank(w: 32mm) It says: #rest]
    part("b", m: 1)[Write line 3 so that it meets only the right row, today and on every Saturday to come. #rest]
  })
  #part("c", m: 1)[More people will join the swaps. Why will your line still meet only one row? #ln(1)]
  #part("d", m: 1)[A week later somebody notices. Can the book itself say what belongs in the wrong row? Why? #ln(1)]
]
#Q(3, parts: true)[
  Look first, with the same WHERE. If the number of rows is what it should be, go on. If not, stop.
  #table-part("a", m: 3, ruled((1fr, 12mm, 36mm, 15mm, 15mm, 25mm), ([what has happened], [table], [your line WHERE], [should be], [it shows], [go on, or stop?]),
    D.looks.map(x => (x.what, x.table, sq(x.where), [#x.should], [], [])).flatten(), row-h: 5.9mm, lefts: (0, 1, 2)))
  #part("b", m: 1)[A look shows 1 row, as it should, and still the wrong row is changed. How can that happen? #ln(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  #beside(cols: (1fr, auto), gap: 10mm, {
    [`print_run` says how many of a card were printed. Four cards are nearly gone. The printer makes 40 more of each, and the other helper types this. No answer comes, so the helper sends the same change again. And again.]
    sql(D.again)
  }, box(width: 72mm, table-part("a", m: 2, [Fill in the numbers. #v(-1mm) #table-of(D.runs)])))
  #part("b", m: 1)[How many rows does it meet the third time? #blank(w: 12mm)]
  #part("c", m: 1)[The helper goes on. The first time at which nothing changes is number #blank(w: 12mm).]
]
#Q(5, parts: true)[
  #beside(cols: (1fr, auto, auto), gap: 7mm, [Here is a part of Copy, before and after. Between the two pictures lie four statements, and each of them met one row.], ..D.pair.map(table-of))
  #part("a", m: 4)[Write the four statements. Name each copy by its number. #lines(4, gap: 9.4mm)]
  #part("b", m: 1)[Can you tell in which order they were sent? Say why. #ln(1)]
]
#Q(6, parts: true)[
  Ah Boy moves to another town and gives both cards to Paati. Three statements are ready. The database checks the foreign keys, so a row that another row still points to cannot go.
  #block(above: 0.9em, below: 0.9em, grid(columns: (7mm, 1fr), row-gutter: 3mm, ..D.leave.pairs().map(((k, s)) => (strong(k), sq(s))).flatten()))
  #part("a", m: 2)[Tick each order in which all three work. #h(1fr) #D.orders.map(o => pick(o.clusters().join(" "))).join(h(7mm))]
  #part("b", m: 1)[An order that fails: #blank(w: 18mm) A row that still points to Ah Boy when R comes: #rest]
  #part("c", m: 1)[After an order that works, Collector has #blank(w: 12mm) rows, Copy #blank(w: 12mm), and Want #blank(w: 12mm).]
  #part("d", m: 1)[Without foreign keys, R would work at once. Which rows would then belong to nobody? #ln(1)]
]

#page-end()
#sec([Like this], [a second list], note: [Kept in order, beside the table.])
#grid(columns: (1fr, auto), column-gutter: 7mm, align: left + top,
  [“Who has a House gecko?” To answer, the database looks at every row. Give it a second list:
    #block(above: 0.7em, below: 0.7em, line-of(D.make))
    An *index* holds the values of one column in order, and beside each value the place of its row. There you can halve, and halve again, as in a dictionary.],
  join-of(D.index))
Among #num(D.halving.rows) copies, at most #D.halving.looks looks find the first gecko, and the others stand right under it. Without the index it takes #num(D.halving.rows). *The price:* each new row is written into the table and, at its place, into the index.

#land(3)
#Q(7, parts: true)[
  #beside(cols: (1fr, auto), gap: 8mm,
    [On 1 January 2026 Bulgaria changed its money from the lev (BGN) to the euro (EUR). 1 euro is 1.95583 leva. A toy shop in Sofia has one price in euros already. \ #sq("ROUND(x, 2)") rounds x to two places after the point, and `price` takes no more than two.],
    table-of(D.toy))
  #part("a", m: 3)[Write *one* statement that turns every price in leva into euros, and the currency with it. #lines(3, gap: 7mm)]
  #part("b", m: 1)[What does the kite cost now? #blank(w: 20mm) euros]
  #part("c", m: 1)[On 2 January it is sent once more. Now #blank(w: 12mm) rows change, because #rest]
]
#Q(8, parts: true)[
  #beside(cols: (1fr, auto), gap: 5mm, {
    [A sunflower contest measures every week, and everybody asks who is above 200 cm. So `Flower` has an index on its height. Then four statements come in:]
    block(above: 0.8em, below: 0.8em, grid(columns: (6mm, 1fr), row-gutter: 2.2mm, ..D.comes.enumerate().map(((i, s)) => (strong(str(i + 1)), { set par(leading: 0.5em); s.split("\n").map(x => sq(x, size: 8.4pt)).join(linebreak()) })).flatten()))
    [(a) #h(1mm) After which of them must the index change too? \ #h(6mm) #plan((t: "m", m: 2))#range(1, 5).map(i => pick[after #i]).join(h(5mm)) #h(1fr) #marks(2)]
  }, box(width: 56mm, {
    grid(columns: (auto, auto), column-gutter: 1fr, align: left + top, table-of(D.by_height), table-of(D.to_write))
    part("b", m: 2)[Write the index after all four.]
  }))
]
#Q(9, parts: true)[
  Two tables with three indexes each, on one stormy day:
  #table-part("a", m: 2, ruled((1fr, 17mm, 16mm, 34mm, 25mm), ([the table of], [new rows], [searches], [places written, all in all], [without indexes]),
    D.day.rows.map(((w, n, s)) => (w, num(n), num(s), [], [])).flatten(), row-h: 5.9mm))
  #part("b", m: 2)[For which of the two are three indexes too many? Why may it still keep *one* of them? #lines(2, gap: 6.6mm)]
]

#page-end()
#Q(10, parts: true)[
  #beside(cols: (1fr, auto, auto), gap: 5mm, {
    [Typhoons get their names from a list, in turn. A name that stands for great harm is replaced. In 2020 Krathon took the place of Mangkhut. A weather service keeps the names and the storms in two tables. A helper sends:]
    block(above: 0.7em, { set par(leading: 0.5em); sq(D.rename.slice(0, 2).join(" ")); linebreak(); sq(D.rename.at(2)) })
  }, table-of(D.name), table-of(D.storm))
  #part("a", m: 1)[How many rows change, and in which table? #rest]
  #part("b", m: 1)[The service prints its storms with their names. For 2013: #blank(w: 24mm) For 2018: #rest]
  #part("c", m: 2)[When would this UPDATE be right, and why is it wrong here? #ln(2)]
  #part("d", m: 1)[Write the statement that is right here. The next free number is 141. #ln(1)]
]
#land(4)
#Q(11, parts: true)[
  #beside(cols: (1fr, auto, auto), gap: 6mm, [A town keeps its playgrounds and their inspections in two tables.], table-of(D.ground), table-of(D.inspection))
  #part("a", m: 2)[Playground 1 passes on 9 December 2026. Construct the SQL statement for inspection 506. #lines(2, gap: 6.6mm)]
  #part("b", m: 3)[Playground 2 needs a repair. Construct the SQL statement that marks it as closed. #lines(3, gap: 6.6mm)]
  #part("c", m: 2)[Inspection 503 was entered by mistake, and somebody sends #sq("DELETE FROM Inspection;") Describe what this does, and state the statement that is needed. #lines(2, gap: 6.6mm)]
  #part("d", m: 4)[Years later Inspection has 50,000 rows. Each day 30 more come in, and hundreds of people look up one playground. Discuss whether Inspection should have an index on `ground_no`. #lines(4, gap: 6.6mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [One change, three points of view. Knock on at least two doors.])
#K(1)[Tonight #num(D.night.rows) new place names go into the table of a map service. The table has four indexes. It takes #D.night.ms milliseconds to write one row, or one entry of an index. \ (a) How long does it take with the four indexes in place? #rest \ (b) And if you take them away first, and build them again at the end, one minute for each? #rest \ (c) Why would you not take them away at noon on a Monday? #rest]
#v(1mm)
#K(3)[A program changes the address of a member of a hiking club. Your test moves member 7 to 12 Lake Road, and then looks at row 7. It says 12 Lake Road, so the test passes. \ (a) Somebody leaves the WHERE out of the program. Does the test still pass? Why? #rest \ (b) Add *one* check that finds this mistake. #rest \ (c) How many members does the table of your test need at least? #blank(w: 14mm)]
#v(1mm)
#K(6)[Your neighbour moved from Blk 30 to Blk 33, and told the pharmacy in May. The medicine is still brought to the old door. “In our book it is right,” says the pharmacy. \ (a) Where may the old block still be written? #rest \ (b) What did the pharmacy forget in May? #rest \ (c) Two customers share a name. What must be sent with the new address? #rest]

#grid(columns: (1fr, 83mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([If UPDATE finds no row, it adds one.], [DELETE can empty one cell.], [More indexes make a database faster.], line-gap: 7mm, gap: 1.1em)
    sec([Lobang], [exam tips])
    {
      set text(size: 9.6pt)
      list(
        [Write the line with WHERE first, and then the rest.],
        [UPDATE has no FROM, and DELETE has no star.],
        [“Discuss an index”: name the gain and the price.])
    }
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.5.1")[A program says `open("book.txt", "w")`. What happens to the lines in the file? Which statement does the same to Want? \ #blank(w: 52mm)]
    M("B2.4.3")[An index is one sorted list with 1,000 lines. A new line belongs at the top. How many lines have to move down? #blank(w: 12mm)]
    M("A3.3.2")[Which line of an UPDATE can you copy into a SELECT, to see the rows before you change them? #blank(w: 22mm)]
    v(2mm)
    notice([Relak one corner], turn: -0.7deg, fill: c.tint)[
      On the list of typhoon names, Thailand’s place said Durian, then Mangkhut, the mangosteen, then Krathon, one more fruit. Now it says Burapha, the east. Somebody has finished the fruit.
    ]
    v(0.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[SL: take the lift to \#05-03.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the worked example, questions 1 to 4.
      + Homework: questions 5 and 6, and one door.
      + Lesson 2: the second list, questions 7 to 10.
      + Next lesson, 14 minutes: question 11.
    ]
    kp([Jio a friend], [beside the rows at noon])[One made-up copy with the same values breaks all.]
    kp([Also can], [more than one right answer])[Question 1(a): some databases count only rows that look different. 7(a): price and currency in any order. In 2(c), 3(b), 9(b), 10(c) and 11(d) the marks are for the reason. MySQL makes an index for each foreign key by itself. To say so is a good point in 11(d).]
    kp([Two speeds], [same flat])[*More time:* lay a strip of paper under each row of Copy and say “met” or “not met” aloud. \ *Flying:* write a change for question 4 that may be sent ten times and still adds 40 only once.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
