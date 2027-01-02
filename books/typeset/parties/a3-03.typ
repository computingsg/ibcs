// DRAFT (w152) of the two learner pages of the problem set of Level 3 in Blk 3 (A3.3). It states no answers.
#import "../tables.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A3.3")
#let c = P.colour
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
#let rows(columns: (), rows: (), align: left + horizon, ..cells) = block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: columns, rows: rows, align: align, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..cells)))
#let tick = count-box.with(w: 13mm, h: 5.4mm)

// ---------- three tables for one evening ----------
#let D = json("/code/buskers.json")
#let T-act = (name: "Act", size: 7.6, pad: 1.2, cols: ("_act_id", "stage_name", "kind"), rows: D.print.Act)
#let T-spot = (name: "Spot", size: 7.6, pad: 1.2, cols: ("_spot_id", "place", "roof"), rows: D.print.Spot)
#let slots = D.print.Slot
#let T-slot(name, rows) = (name: name, size: 7.6, pad: 1.2, cols: ("_spot_id*", "_hour", "act_id*"), rows: rows)

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 52mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*On Saturday evening, buskers play in this town.* They book a place for an hour at a time. Three tables hold the evening, and hour 18 means from 18:00 to 19:00. Town, acts and rules are invented. The questions come from Level 3.],
  notice([At the underpass], turn: -1deg)[Next slot: now. \ Next free slot: not now.])
#v(1mm)
#grid(columns: (auto, auto, auto, auto), column-gutter: 1fr, align: top, table-of(T-act), table-of(T-spot), table-of(T-slot("Slot", slots.slice(0, 5))), table-of(T-slot("Slot, the rest", slots.slice(5))))

#Q(1)[
  #near("a", m: 4)[The query behind this list is lost. It shows all acts with more than two slots. Write it again.]
  #pad(left: 6mm, grid(columns: (1fr, 42mm), column-gutter: 8mm, align: (left + top, right + top),
    sql-lines((("SELECT Act.stage_name, COUNT(*) AS slots",), ("FROM Slot JOIN Act ON", none), "GROUP BY", "HAVING", "ORDER BY"), gap: 6.2mm, end: true),
    table-of((name: none, size: 8, cols: ("stage_name", "slots"), rows: (("Bubble Bureau", 3), ("The Left Shoes", 3))))))
  #near("b", m: 1)[A helper first tried #sq("WHERE COUNT(*) > 2"). The database turns it down. Why? #linebreak() #dotted()]
]

#Q(2)[
  At noon, the forecast says: rain from 20:00. So the slots at places without a roof must go, from 20:00 on. The gecko types this, and the database does it.
  #pad(left: 6mm, grid(columns: (96mm, 1fr), column-gutter: 4mm, align: (left + horizon, left + horizon),
    sql("DELETE FROM Slot\nWHERE spot_id = 2 OR spot_id = 3 AND hour >= 20;", size: 8pt),
    near("a", m: 1)[#tick(w: 11mm) slots should go, and #tick(w: 11mm) are gone.]))
  #near("b", m: 1)[Which acts have lost an hour for nothing, and where? #dotted()]
  #near("c", m: 2)[How does the database read line 2? Write the line as the gecko meant it. #linebreak() #dotted() #linebreak() #dotted()]
  #near("d", m: 1)[What should the gecko do before every #sq("DELETE")? #dotted()]
]

#Q(3, parts: false)[
  With which word does the statement for each wish begin? Is it DDL, DML, DCL or TCL?
  #rows(columns: (1fr, 25mm, 20mm), rows: (auto,) + (6.5mm,) * 4,
    ..thead([the wish], [first word], [language]),
    [The Left Shoes want 21:00 at the Market steps, not 20:00.], [], [],
    [The table of places must also hold a limit for the sound.], [], [],
    [The new helper may look at the slots, but change nothing.], [], [],
    [Who plays at the Station hall?], [], [])
]
#page-end()
// the second page is full, so its parts stand a little closer together
#let near(l, body, m: none) = block(above: 0.46em, below: 0.36em, width: 100%, part(l, body, m: m))

#Q(4)[
  #near("a", m: 2)[Write what this query shows, in the right order. You may not need every line.]
  #pad(left: 6mm, grid(columns: (1fr, 46mm), column-gutter: 5mm, align: top,
    sql("SELECT Slot.hour, Act.stage_name\nFROM Slot JOIN Act ON Slot.act_id = Act.act_id\nWHERE Slot.spot_id = 1 AND Slot.hour BETWEEN 19 AND 21\nORDER BY Slot.hour DESC;", size: 8pt),
    table(columns: (13mm, 1fr), rows: (auto,) + (5mm,) * 4, align: left + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..thead([hour], [stage_name]), ..([],) * 8)))
  #near("b", m: 1)[Line 2 alone gives #tick() rows. Without #sq("ON") and the words behind it, it gives #tick()#h(1pt).]
  #near("c", m: 1)[Nobody’s Choir is in none of these rows from line 2. Why? #dotted()]
]

#Q(5)[
  #near("a", m: 4)[*Construct* a query that shows the stage names of all acts of the kind music that play at 19:00 or later. Each name comes once, in the order of the alphabet. #sql-lines((none, none, none, none), gap: 5.9mm)]
  #near("b", m: 4)[All day long, helpers look up the slots of an act. Most bookings come in one hour, twice a month. Somebody wants an index on #mono(size: 9pt)[act_id] in Slot. *Evaluate* this wish. #lines(4, gap: 5.9mm)]
]

#Q(6)[
  Another Saturday, a new column, #mono(size: 9pt)[watched], counts the people. In the last hour it rains, and nobody is out. Bubble Bureau write 20, 100 and 0. The Left Shoes write 60, 60 and nothing: #sq("NULL").
  #near("a", m: 2)[What does #sq("GROUP BY act_id") give for the two acts?]
  #pad(left: 6mm, grid(columns: (34mm, 1fr, 1fr, 1fr), row-gutter: 1.4mm, align: left + horizon,
    [Bubble Bureau:], [], [#sq("COUNT(watched)") #tick(w: 11mm)], [#sq("AVG(watched)") #tick(w: 11mm)],
    [The Left Shoes:], [#sq("COUNT(*)") #tick(w: 11mm)], [#sq("COUNT(watched)") #tick(w: 11mm)], [#sq("AVG(watched)") #tick(w: 11mm)]))
  #near("b", m: 2)[If The Left Shoes write 0 as well, their average is #tick()#h(1pt). What does #sq("AVG") do with #sq("NULL")? Write a rule for all acts that makes the averages fair. #dotted()]
]

#Q(7)[
  One slot is free: Market steps, 21:00. The Left Shoes have 3 hours left this week, in a new column of Act. Their booking is two statements. Kopi and Saw book the same slot, and they are quicker.
  #pad(left: 6mm, grid(columns: (82mm, 1fr), column-gutter: 4mm, align: (left + horizon, left + horizon),
    sql("UPDATE Act SET hours_left = hours_left - 1\nWHERE act_id = 11;\nINSERT INTO Slot VALUES (2, 21, 11);", size: 8pt),
    near("a", m: 1)[Line 3 is turned down. Why? #dotted() #linebreak() #dotted()]))
  #near("b", m: 1)[Hours left for The Left Shoes: #tick() without a transaction, #tick() with one, after #sq("ROLLBACK").]
  #near("c", m: 1)[The board at the underpass is a view of Slot. Who must bring it up to date, and why? #dotted()]
]

#sec([Double confirm], [check yourself], note: [Colour a flat’s window when its questions are right.])
#grid(columns: (56mm, 1fr, auto), column-gutter: (4mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL: all four make *#P.box_totals.sl*. HL: all twelve make *#P.box_totals.all*.],
  windows(w: 12mm, h: 8.4mm, gap: 1.6mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)] },
    rect(width: 13.5mm, height: 13.5mm, stroke: 0.5pt + concrete, text(size: 6pt)[QR])))
#v(1fr)
#next-floor(slim: true)[Maps, and more.]
]
