// The problem set of Level 3 in Blk 3 (A3.3): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a3-03.json. The rows, the SQL on the pages and the numbers in the sentences come from
// code/make_a3_03_party_data.py (model: code/book_the_hour.py, rows: code/buskers.json).
// A booklet imports this file and places `pages` and `key`.
#import "../tables.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A3.3")
#let D = json("../gen/a3-03-party.json")
#let c = P.colour
#let (bubbles, shoes) = (D.watched.at("Bubble Bureau"), D.watched.at("The Left Shoes"))
// what the sentences of the pages say in words
#assert(D.rain == 20 and D.late == 19 and D.hours == 3 and D.kind == "music" and D.busy.rows.len() == 2 and D.free == (2, 21) and bubbles.last() == 0 and shoes.last() == none, message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
// both pages are full, so the parts stand a little closer together than in a flat
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
#let tick = count-box.with(w: 13mm, h: 5.4mm)

// ---------- three tables for one evening ----------
#let T(d, ..more) = d + (size: 7.6, pad: 1.2) + more.named()
#let half = calc.quo(D.slot.rows.len(), 2)

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 52mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*On Saturday evening, buskers play in this town.* They book a place for an hour at a time. Three tables hold the evening, and hour 18 means from 18:00 to 19:00. Town, acts and rules are invented. The questions come from Level 3.],
  notice([At the underpass], turn: -1deg)[Next slot: now. \ Next free slot: not now.])
#v(1mm)
#grid(columns: (auto, auto, auto, auto), column-gutter: 1fr, align: top, table-of(T(D.act)), table-of(T(D.spot)),
  table-of(T(D.slot, rows: D.slot.rows.slice(0, half))), table-of(T(D.slot, name: "Slot, the rest", rows: D.slot.rows.slice(half))))

#Q(1)[
  #near("a", m: 4)[Write the lost query behind this list: all acts with more than two slots, from A to Z.
    #grid(columns: (1fr, 42mm), column-gutter: 8mm, align: (left + top, right + top),
      sql-lines((("SELECT Act.stage_name, COUNT(*) AS slots",), ("FROM Slot JOIN Act ON", none), "GROUP BY", "HAVING", "ORDER BY"), gap: 6.2mm, end: true),
      table-of(D.busy + (size: 8)))]
  #near("b", m: 1)[A helper first put “more than two” after #sq("WHERE"). The database turns it down. Why? #linebreak() #dotted()]
]

#Q(2)[
  At noon, the forecast says: rain from 20:00. So the slots at places without a roof must go, from 20:00 on. The gecko types this, and the database does it.
  #pad(left: 6mm, grid(columns: (96mm, 1fr), column-gutter: 4mm, align: (left + horizon, left + horizon),
    sql(D.gecko.join("\n"), size: 8pt),
    near("a", m: 1)[#tick(w: 11mm) slots should go, and #tick(w: 11mm) are gone.]))
  #near("b", m: 1)[Which acts have lost an hour for nothing, and where? #dotted()]
  #near("c", m: 2)[How does the database read line 2? Write the line as the gecko meant it. #linebreak() #dotted() #linebreak() #dotted()]
  #near("d", m: 1)[What should the gecko do before every #sq("DELETE")? #dotted()]
]

#Q(3, parts: false)[
  With which word does the statement for each wish begin? Is it DDL, DML, DCL or TCL?
  #block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: (1fr, 25mm, 20mm), rows: (auto,) + (6.5mm,) * 4, align: left + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
    ..thead([the wish], [first word], [language]),
    [Slow Magic want 21:00 at the Market steps, not 19:00.], [], [],
    [The table of places must also hold a limit for the sound.], [], [],
    [The new helper may look at the slots, but change nothing.], [], [],
    [Who plays at the Station hall?], [], [])))
]
#page-end()
#let near(l, body, m: none) = block(above: 0.46em, below: 0.36em, width: 100%, part(l, body, m: m))

#Q(4)[
  #near("a", m: 2)[Write what this query shows, in the right order. You may not need every line.]
  #pad(left: 6mm, grid(columns: (1fr, 46mm), column-gutter: 5mm, align: top,
    sql(D.trace.join("\n"), size: 8pt),
    table(columns: (13mm, 1fr), rows: (auto,) + (4.5mm,) * D.lines, align: left + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..thead([hour], [stage_name]), ..([],) * (2 * D.lines))))
  #near("b", m: 1)[Line 2 alone gives #tick() rows. Our database runs it without #sq("ON") as well, and gives #tick()#h(1pt).]
  #near("c", m: 1)[Line 2 gives no row for Nobody’s Choir. Why? #dotted()]
]

#Q(5)[
  #near("a", m: 4)[*Construct* a query that shows the stage names of all acts of the kind #D.kind that play at #D.late:00 or later. Each name comes once, in the order of the alphabet. #sql-lines((none, none, none, none), gap: 5.8mm)]
  #near("b", m: 4)[All day long, helpers look up the slots of an act. Most bookings come in one hour, twice a month. Somebody wants an index on #mono(size: 9pt)[act_id] in Slot. *Evaluate* this wish. #lines(4, gap: 5.8mm)]
]

#Q(6)[
  Next Saturday, each act counts its crowd, in a new column: #mono(size: 9pt)[watched]. In the last hour it rains, and nobody is out. Bubble Bureau write #bubbles.at(0), #bubbles.at(1) and 0. The Left Shoes write #shoes.at(0), #shoes.at(1) and nothing: #sq("NULL").
  #near("a", m: 2)[#box(width: 100%, baseline: 100% - 4mm, grid(columns: (1fr, auto, auto, auto), column-gutter: 4mm, row-gutter: 1.4mm, align: (left + horizon, right + horizon, right + horizon, right + horizon),
    grid.cell(colspan: 2, align: left + horizon)[#sq("GROUP BY act_id") gives, for Bubble Bureau,], [#sq("COUNT(watched)") #tick(w: 11mm)], [#sq("AVG(watched)") #tick(w: 11mm)#h(4pt)],
    [and for The Left Shoes], [#sq("COUNT(*)") #tick(w: 11mm)], [#sq("COUNT(watched)") #tick(w: 11mm)], [#sq("AVG(watched)") #tick(w: 11mm)#h(1pt).]))]
  #near("b", m: 2)[If The Left Shoes write 0 as well, their average is #tick()#h(1pt). What does #sq("AVG") do with #sq("NULL")? Write a rule for all acts that makes the averages fair. #dotted() #linebreak() #dotted()]
]

#Q(7)[
  The Market steps are free at 21:00. Nobody’s Choir may still book #D.hours hours this week, as a new column of Act says. Their booking is two statements. Kopi and Saw are quicker and get the slot.
  #pad(left: 6mm, grid(columns: (82mm, 1fr), column-gutter: 4mm, align: (left + horizon, left + horizon),
    sql(D.booking.join("\n"), size: 8pt),
    near("a", m: 1)[Line 3 is turned down. Why? #dotted() #linebreak() #dotted()]))
  #near("b", m: 1)[Hours left for the choir: #tick() without a transaction, #tick() with one, after #sq("ROLLBACK").]
  #near("c", m: 1)[The board at the underpass is a view of Slot. Who keeps it up to date, and how? #dotted()]
]

#sec([Double confirm], [check yourself], note: [Colour a flat’s window when its questions are right.])
#grid(columns: (1fr, auto, auto), column-gutter: (3mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL: all #in-words.at(boxes("sl")) make *#P.box_totals.sl*. HL: all #in-words.at(boxes("sl") + boxes("hl")) make *#P.box_totals.all*.],
  windows(w: 10.6mm, h: 7mm, gap: 1.2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[SL: go on to #number-of("A3.1").]
]

#let key = key(
  intro: [The mixed review of Level 3. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.1fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [after Level 3])[
      + The pages of Level 3 stay closed.
      + Learners add up their boxes before any marking.
      + On the site, each query also runs on a second evening, which the page does not show.
    ],
    kp([For real], [in Singapore])[More than 500 buskers have a licence, and they play at over 90 places. They book by the hour. At the busy places, a ballot decides.],
    kp([New here], [Q4 to Q6])[Question 4: MySQL and SQLite take a #sq("JOIN", size: 8pt) without #sq("ON", size: 8pt). Some databases refuse it. \ Question 5(b): MySQL makes an index for each foreign key by itself. To say so is a good point. \ Before question 6, let the class vote: which of the two acts had the larger crowds? Then ask how they know.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ])] }),
)
