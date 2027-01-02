// The problem set of Level 2 in Blk 3 (A3.2): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a3-02.json, and what it prints comes from code/make_a3_02_party_data.py (model: code/resale_lines.py).
// The six lines are real. The licence of the file asks for the notice under the table: keep it, with the day of the download.
// A booklet imports this file and places `pages` and `key`.
#import "../tables.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A3.2")
#let D = json("../gen/a3-02-party.json")
#let c = P.colour
// what the sentences of the page say in words, and what the drawing of the lease shows
#assert(D.lines.len() == 6 and D.same.month == "2017-01" and D.back.all(x => x.at(2) == 1979), message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
#let num(n) = { let s = str(n); if s.len() > 3 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
#let rows(columns: (), rows: (), align: left + horizon, ..cells) = block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: columns, rows: rows, align: align, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..cells)))
#let tick = count-box.with(w: 13mm, h: 5.4mm)
#let box-gap() = box(width: 6.4mm, height: 5.4mm, baseline: 24%, stroke: 0.8pt + ink, radius: 1mm)
#let col(name) = mono(size: 8.8pt, name)

// ---------- six real lines of the file ----------
#let file = {
  set par(leading: 0.38em)
  block(above: 0.7em, below: 0.3em, table(columns: (5mm, 14mm, 11mm, 29mm, 17mm, 15mm, 23mm, 20.5mm, 1fr, 15mm), align: (x, y) => (if x == 0 { center } else if y > 0 and x in (5, 9) { right } else { left }) + horizon, inset: (x: 3.4pt, y: 2.1pt),
    stroke: (x, y) => if x == 0 { none } else { 0.5pt + concrete }, fill: (x, y) => if y == 0 and x > 0 { pale } else { none },
    [], ..D.columns.map(h => mono(size: 7pt, weight: 700, h.replace("_", "_\u{200b}"))),
    ..D.lines.map(r => (db-letter(r.at(0), c, r: 1.7),) + r.slice(1).map(v => cond(v, weight: 500, size: 8pt, track: 0em))).flatten()))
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
  at(0, 0, box(width: 148mm, align(right, small([#D.lease YEARS ARE OVER]))))
  at(0, 8.4, box(width: 56mm, align(center, small([how long?]))))
  at(56, 8.4, box(width: 92mm, align(center, small([remaining lease]))))
})

// ---------- blocks and schools: the table in the middle is empty ----------
// An empty box of the kit has the line for its name at the foot. Here the name stands on top, as in every table, with room for the columns below
#let schools = {
  let (w, h, x) = (52, 26, 50.3)                    // the box in the middle, and its left side from the left end of the drawing
  box(width: 152.6mm, height: (h + 0.6) * 1mm, {
    place(top + left, er((boxes: (Block: (at: (0, 0)), Near: (at: (66, 0), name: none, w: w, h: h), School: (at: (132, 0))),
      links: ((a: "Block", b: "Near"), (a: "Near", b: "School")), ask: ("l1a", "l1b", "l2a", "l2b"))))
    place(top + left, dx: (x + 1) * 1mm, dy: (h - 3.4) * 1mm, rect(width: (w - 2) * 1mm, height: 2.4mm, fill: white))
    place(top + left, dx: (x + 2) * 1mm, dy: 5.7mm, line(length: (w - 4) * 1mm, stroke: db-dots))
    place(top + left, dx: x * 1mm, dy: 7mm, line(length: w * 1mm, stroke: 0.8pt + ink))
  })
}

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 50mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*When somebody sells an HDB flat in Singapore, the sale usually becomes one line of a public file.* Anybody may download it: more than #num(D.in_file) lines since January 2017. Two friends want to build a database from it. These six lines are real. In all of them, the column #col("month") holds #D.same.month, and #col("town") holds #D.same.town. What happens to them in the questions is made up. The questions come from Level 2.],
  notice([Next to the printer], turn: -1deg)[This file has more than #num(D.in_file) lines. Please don’t.])
#file
#text(size: 6.9pt, fill: soft-ink)[Contains information from “Resale flat prices based on registration date from Jan-2017 onwards”, accessed on 2 January 2027 from data.gov.sg (Housing & Development Board), which is made available under the terms of the Singapore Open Data Licence version 1.0 (https://data.gov.sg/open-data-licence).]

#Q(1, parts: false)[
  The primary key must tell each line from all the others, next year too. Can this be the key? Tick, and give the reason.
  #rows(columns: (64mm, 11mm, 14mm, 1fr), rows: (auto,) + (11.6mm,) * 4, align: (x, y) => (if x in (1, 2) { center } else { left }) + horizon,
    ..thead([the key would be], [can], [cannot], [because]),
    [#col("block") and #col("street_name")], tick-box, tick-box, [],
    [all columns but #col("resale_price")], tick-box, tick-box, [],
    [#col("resale_price")], tick-box, tick-box, [],
    [a new column that numbers the lines], tick-box, tick-box, [])
]

#Q(2)[
  Each of these leases began with #D.lease years. The six sales are from January 2017, and the file says what was left then.
  #pad(left: 6mm, lease)
  #near("a", m: 2)[Work back to the month in which the lease began, in whole months. Write it as a number. \ #D.back.map(x => [Block #x.at(0) (line #x.at(1)): month #tick() of #x.at(2).]).join(h(6mm))]
  #near("b", m: 1)[The file keeps only the year of the start. Somebody who works out the remaining lease from this year alone can be wrong by up to #tick() months.]
  #near("c", m: 2)[For your database, one column about the lease is enough. What does it hold for block #D.back.at(0).at(0), and what is its data type? Why is #col("remaining_lease") not needed? #dotted() #linebreak() #dotted() #linebreak() #dotted()]
]
#page-end()

#Q(3)[
  In your database, each fact stands in one place only. In the file, it does not.
  #near("a", m: 2)[Suppose block #D.block has #D.suppose lines in the file, and its lease really began a year later than they say. How many cells must change? In the file: #tick(w: 16mm)#h(1pt). In your database: #tick()#h(1pt).]
  #near("b", m: 1)[A new block is finished, and none of its flats has been sold again yet. Why is its lease nowhere in the file? #dotted()]
  #near("c", m: 1)[Suppose a block’s only sale was entered by mistake. Its line is deleted. What else is lost? #linebreak() #dotted()]
]

#Q(4)[
  Buyers ask about schools. When there are too few places, most primary schools ask whether a child lives within 1 km. So the database must know how far each block is from the schools near it.
  #near("a", m: 3)[Complete the drawing: a name and the columns for the table in the middle, with its key, and the signs at all four ends.]
  #pad(left: 6mm, schools)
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
  [Add up the numbers in your boxes with a thick edge. SL and HL: all #in-words.at(P.questions.fold(0, (n, x) => n + x.boxes.sl)) make *#P.box_totals.sl*.],
  windows(w: 11mm, h: 9mm, gap: 1.6mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[There, the database answers questions.]
]

#let key = key(
  intro: [One paper for SL and HL, with questions from all of Level 2. None says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After Level 2, with its pages closed.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [the whole file])[The file leaves out sales between relatives and sales of a part of a flat, because their prices may not be those of the market. New sales come in every day. Printed with 4.3 mm for each line, it is more than a kilometre long.],
    kp([New here], [Q2])[The six lines write what is left of a lease in three shapes: 61 years 04 months, 62 years 01 month, 63 years. Ask what a program has to do before it can count with them.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ])] }),
)
