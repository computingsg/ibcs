// DRAFT (w152) of the two learner pages of the problem set of Level 2 in Blk 3 (A3.2). It states no answers.
#import "../tables.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A3.2")
#let c = P.colour
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
#let rows(columns: (), rows: (), align: left + horizon, ..cells) = block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: columns, rows: rows, align: align, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..cells)))
#let tick = count-box.with(w: 13mm, h: 5.4mm)
#let box-gap() = box(width: 6.4mm, height: 5.4mm, baseline: 24%, stroke: 0.8pt + ink, radius: 1mm)

// ---------- six real lines of the file ----------
#let heads = ("flat_type", "block", "street_name", "storey_range", "floor_area_sqm", "flat_model", "lease_commence_date", "remaining_lease", "resale_price")
#let sales = (
  ("2 ROOM", "406", "ANG MO KIO AVE 10", "10 TO 12", "44", "Improved", "1979", "61 years 04 months", "232000"),
  ("3 ROOM", "602", "ANG MO KIO AVE 5", "01 TO 03", "67", "New Generation", "1980", "62 years 05 months", "262000"),
  ("3 ROOM", "465", "ANG MO KIO AVE 10", "04 TO 06", "68", "New Generation", "1980", "62 years 01 month", "265000"),
  ("3 ROOM", "150", "ANG MO KIO AVE 5", "01 TO 03", "68", "New Generation", "1981", "63 years", "275000"),
  ("3 ROOM", "447", "ANG MO KIO AVE 10", "04 TO 06", "68", "New Generation", "1979", "61 years 06 months", "280000"),
  ("3 ROOM", "447", "ANG MO KIO AVE 10", "04 TO 06", "68", "New Generation", "1979", "61 years 06 months", "285000"),
)
#let file = {
  set par(leading: 0.38em)
  block(above: 0.7em, below: 0.3em, table(columns: (5mm, 14mm, 11mm, 29mm, 17mm, 15mm, 23mm, 20.5mm, 1fr, 15mm), align: (x, y) => (if x == 0 { center } else if y > 0 and x in (5, 9) { right } else { left }) + horizon, inset: (x: 3.4pt, y: 2.1pt),
    stroke: (x, y) => if x == 0 { none } else { 0.5pt + concrete }, fill: (x, y) => if y == 0 and x > 0 { pale } else { none },
    [], ..heads.map(h => mono(size: 7pt, weight: 700, h.replace("_", "_\u{200b}"))),
    ..sales.enumerate().map(((i, r)) => (db-letter(("A", "B", "C", "D", "E", "F").at(i), c, r: 1.7),) + r.map(v => cond(v, weight: 500, size: 8pt, track: 0em))).flatten()))
}

// ---------- a lease of 99 years, and the day of the sale ----------
#let lease = box(width: 148mm, height: 11.4mm, {
  let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
  let small(t) = cond(t, weight: 700, size: 7.6pt, fill: soft-ink, track: 0.03em)
  at(0, 4, rect(width: 56mm, height: 3.6mm, fill: concrete.lighten(40%), stroke: 0.7pt + ink))
  at(56, 4, rect(width: 92mm, height: 3.6mm, fill: c.tint, stroke: 0.7pt + ink))
  at(0, 0, small([THE LEASE BEGINS]))
  at(56, 2.2, line(angle: 90deg, length: 7.2mm, stroke: 1.4pt + ink))
  at(57.4, 0, small([SOLD IN JANUARY 2017]))
  at(0, 0, box(width: 148mm, align(right, small([99 YEARS ARE OVER]))))
  at(0, 8.4, box(width: 56mm, align(center, small([how long?]))))
  at(56, 8.4, box(width: 92mm, align(center, small([remaining lease]))))
})

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 50mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*When somebody sells an HDB flat in Singapore, the sale usually becomes one line of a public file.* Anybody may download it: about 248,000 lines since January 2017. Two friends want to build a database from it. These six lines are real. In all of them, the column #mono(size: 9pt)[month] holds 2017-01, and #mono(size: 9pt)[town] holds ANG MO KIO. The questions come from Level 2.],
  notice([Next to the printer], turn: -1deg)[This file has 248,000 lines. Please don’t.])
#file
#text(size: 6.9pt, fill: soft-ink)[Contains information from “Resale flat prices based on registration date from Jan-2017 onwards”, accessed on 2 January 2027 from data.gov.sg (Housing & Development Board), which is made available under the terms of the Singapore Open Data Licence version 1.0 (https://data.gov.sg/open-data-licence).]

#Q(1, parts: false)[
  The primary key must tell each line from all the others, next year too. Can this be the key? Tick, and give the reason.
  #rows(columns: (57mm, 11mm, 14mm, 1fr), rows: (auto,) + (10.4mm,) * 4, align: (x, y) => (if x in (1, 2) { center } else { left }) + horizon,
    ..thead([the key would be], [can], [cannot], [because]),
    [#mono(size: 8.8pt)[block] and #mono(size: 8.8pt)[street_name]], tick-box, tick-box, [],
    [all columns but #mono(size: 8.8pt)[resale_price]], tick-box, tick-box, [],
    [#mono(size: 8.8pt)[resale_price]], tick-box, tick-box, [],
    [a new column that numbers the lines], tick-box, tick-box, [])
]

#Q(2)[
  Each of these leases began with 99 years. The six sales are from January 2017, and the file says what was left then.
  #pad(left: 6mm, lease)
  #near("a", m: 2)[Work back to the month in which the lease began. Write the month as a number.]
  #pad(left: 6mm)[Block 406 (line A): month #tick() of 1979. #h(6mm) Block 447 (line E): month #tick() of 1979.]
  #near("b", m: 1)[The file keeps only the year of the start. Somebody who works out the remaining lease from this year alone can be wrong by up to #tick() months.]
  #near("c", m: 2)[For your database, one column about the lease is enough. What does it hold for block 406, and which data type has it? Why is #mono(size: 9pt)[remaining_lease] not needed? #dotted() #linebreak() #dotted() #linebreak() #dotted()]
]
#page-end()

#Q(3)[
  In your database, each fact stands in one place only. In the file, it does not.
  #near("a", m: 2)[Suppose block 447 has 300 lines in the file, and its lease really began a year later than they say. How many cells must change? In the file: #tick(w: 16mm)#h(1pt). In your database: #tick()#h(1pt).]
  #near("b", m: 1)[A new block is finished, and none of its flats has been sold again yet. Why is its lease nowhere in the file? #dotted()]
  #near("c", m: 1)[The only sale of a block was entered by mistake, and its line is deleted. What else is lost? #linebreak() #dotted()]
]

#Q(4)[
  Many buyers ask about schools. At most primary schools, when places are short, it counts whether a child lives within 1 km. So the database must know how far each block is from the schools around it.
  #near("a", m: 3)[Complete the drawing: a name and the columns for the table in the middle, with its key, and the signs at all four ends.]
  #pad(left: 6mm, er((boxes: (Block: (at: (0, 0)), Near: (at: (66, 0), name: none, w: 52, h: 24), School: (at: (132, 0))),
    links: ((a: "Block", b: "Near"), (a: "Near", b: "School")), ask: ("l1a", "l1b", "l2a", "l2b"))))
  #near("b", m: 2)[Where does each change begin? Write C for the conceptual, L for the logical and P for the physical schema.]
  #pad(left: 6mm, grid(columns: (1fr, 1fr), column-gutter: 6mm, row-gutter: 2mm,
    [#box-gap() an index on the price], [#box-gap() the schools, and how far away they are],
    [#box-gap() the key of Block becomes a number], [#box-gap() a faster disk for the same tables]))
]

#Q(5)[
  #near("a", m: 4)[*Construct* a schema in third normal form for the sales in the file. The storeys must become numbers. Nothing may be lost: when the tables are joined, every line comes out again. Write each table as Name(#underline[key], other columns), with a star behind each foreign key. #lines(4, gap: 6.4mm)]
  #near("b", m: 4)[The office that publishes the sales could offer the tables of (a). It offers one file instead. *Evaluate* this decision. #lines(5, gap: 6.4mm)]
]

#sec([Double confirm], [check yourself], note: [Colour a flat’s window when its questions are right.])
#grid(columns: (38mm, 1fr, auto), column-gutter: (4mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL and HL: all five make *#P.box_totals.sl*.],
  windows(w: 11mm, h: 9mm, gap: 1.6mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)] },
    rect(width: 13.5mm, height: 13.5mm, stroke: 0.5pt + concrete, text(size: 6pt)[QR])))
#v(1fr)
#next-floor(slim: true)[There, the database answers questions.]
]
