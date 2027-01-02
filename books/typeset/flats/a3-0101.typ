// Blk 3 #01-01: Relational databases: features, benefits and limits. Its plan is blueprint/maps/a3-0101.json. Its tables,
// counts and cases come from code/make_a3_0101_data.py, which reads the rows of the cards (code/cards.json) and checks them.
#import "../tables.typ": *
#import "../cards.typ": *
#import "../flat.typ": *   // after the two kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.1.1")
#let D = json("../gen/a3-0101.json")
#let c = F.colour
#let N = D.counts

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// the letter of a case, as the tables of the questions have it
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(l))))
// the same in front of a sentence. On the first line of the sentence it stands in the middle
#let after-dot(l, body, w: 6mm) = grid(columns: (w, 1fr), align: (left + top, left + top), move(dy: -0.75mm, dot(l)), body)
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, lefts: (0,)) = table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// Three tables side by side. From rows of the middle one, lines lead to the row of a neighbour that they point at.
// lines: (left: (rows: (1, 2), to: 2), right: ...), rows counted from 1. below-left and below-right fill the room under the
// two outer tables
#let linked(A, B, C, lines: (:), w: 178, below-left: none, below-right: none) = context {
  let (PA, PB, PC) = (tb-plan(A), tb-plan(B), tb-plan(C))
  let gap = (w - PA.w - PB.w - PC.w) / 2
  assert(gap >= 9, message: "three tables and the lines between them need more than " + str(w) + " mm")
  let (xb, xc) = (PA.w + gap, PA.w + PB.w + 2 * gap)
  let high = calc.max(PA.h, PB.h, PC.h)
  let middle(P, r) = P.ys.at(r - 1) + P.heights.at(r - 1) / 2
  let way(x0, y0, x1, y1) = {
    let pull = (x1 - x0) * 0.55
    place(top + left, curve(stroke: (paint: c.deep, thickness: 1.1pt, cap: "round"), curve.move((x0 * 1mm, y0 * 1mm)), curve.cubic(((x0 + pull) * 1mm, y0 * 1mm), ((x1 - pull) * 1mm, y1 * 1mm), (x1 * 1mm, y1 * 1mm))))
    db-at(x0 - 0.65, y0 - 0.65, circle(radius: 0.65mm, fill: c.deep))
  }
  // the head of the arrow: dir is 1 to the right and -1 to the left
  let tip(x, y, dir) = place(top + left, polygon(fill: c.deep, (x * 1mm, y * 1mm), ((x - dir * 2.4) * 1mm, (y - 1.25) * 1mm), ((x - dir * 2.4) * 1mm, (y + 1.25) * 1mm)))
  box(width: w * 1mm, height: high * 1mm, {
    for (x, d, P) in ((0, A, PA), (xb, B, PB), (xc, C, PC)) { db-at(x, 0, box(width: P.w * 1mm, height: P.h * 1mm, tb-draw(d, P, c))) }
    let l = lines.at("left", default: none)
    if l != none { let y = middle(PA, l.to); for r in l.rows { way(xb, middle(PB, r), PA.w + 2, y) }; tip(PA.w + 0.3, y, -1) }
    let l = lines.at("right", default: none)
    if l != none { let y = middle(PC, l.to); for r in l.rows { way(xb + PB.w, middle(PB, r), xc - 2, y) }; tip(xc - 0.3, y, 1) }
    if below-left != none { db-at(0, PA.h + 2.6, box(width: (PA.w + 1) * 1mm, height: (high - PA.h - 2.6) * 1mm, below-left)) }
    if below-right != none { db-at(xc, PC.h + 2.6, box(width: PC.w * 1mm, height: (high - PC.h - 2.6) * 1mm, below-right)) }
  })
}

#let pages = flat-pages[
#opener(
  before: (),
  story: [This is the first door of Blk 3. \ On the site, lesson A3.1.1 puts a school library in order.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    On the first Saturday the book is *one sheet*, with a row for every copy. On Sunday the other helper writes the same facts again, as *three tables* that point at each other. What is that good for?])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  [Which has more cells to fill in? #h(1fr) #pick[the one sheet] #h(4mm) #pick[the three tables] #h(4mm) #pick[both the same]]
})

#sec([Like this], [the same facts, kept in two ways], note: [A card is a kind. A copy is a thing.])
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  table-of(D.sheet),
  {
    set text(size: 9.3pt)
    set par(leading: 0.52em)
    [*The sheet* has one row for each copy. The title of card 007 stands in *#N.title cells*. When it is wrong, all #N.title must be corrected. Miss one, and the same card has two titles.

    *The tables* fill #N.card + #N.copy + #N.collector = *#(N.card + N.copy + N.collector) cells*, as many as the sheet. So room is not the reason. Each fact about a card stands *once*, in Card. Copy has only the number 007, and the number leads to the title. To correct it, you change *one cell*.]
  })
#linked(D.card, D.copy, D.collector, lines: (left: D.lines.card, right: D.lines.owner),
  below-left: {
    set text(size: 9pt)
    set par(leading: 0.5em)
    [Tables that are linked like this are a *relational database*. The program that keeps them is a *DBMS*, a database management system.]
  },
  below-right: align(center, grid(columns: (auto, auto), column-gutter: 4mm, row-gutter: 1.2mm, align: center + top,
    estate-card("007", w: 15mm, name: none), card-back(w: 15mm, copy: 103),
    text(size: 7.6pt, fill: soft-ink)[card 007], text(size: 7.6pt, fill: soft-ink)[its copy 103])))
#tint-note([Your turn])[Kakak moves to Blk 28. Cells to change: #blank(w: 10mm) in the whole sheet, or #blank(w: 10mm) in the table #blank(w: 22mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A table holds one kind of thing.], [Each row (a *record*) is one of them, and each column (a *field*) one fact.]),
    ([A primary key (PK) names one row.], [If one column cannot do it, two together may: a *composite key*.]),
    ([A foreign key (FK) points at a row], [of another table: it holds the primary key of that row.]),
  ).map(((a, b)) => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Use the three tables of the first Saturday, and follow the numbers.
  #part("a", m: 2)[Copy 108: title #blank(w: 29mm), series #blank(w: 18mm), owner called #blank(w: 20mm), in Blk #blank(w: 11mm).]
  #part("b", m: 1)[Who has a *Rice dumpling*? Copy #blank(w: 16mm) belongs to #blank(w: 26mm) in Blk #blank(w: 14mm).]
]
#Q(2, parts: true)[
  After a year of Saturdays the book has #num(D.later.copies) copies of the same eight cards, and #D.later.people people.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((34mm, 1fr, 1fr, 1fr, 1fr, 34mm), ([], [the sheet], [Card], [Copy], [Collector], [the three tables together]), ([number of cells], [], [], [], [], []), row-h: 9mm)
  })
  #part("b", m: 1)[Auntie adds a copy of card 007. New cells: #blank(w: 16mm) in the sheet, #blank(w: 16mm) in the tables.]
  #part("c", m: 1)[What has to happen before Card gets a ninth row? #ln(1)]
]

#land(2)
#Q(3)[Six people came on the first Saturday. One of them came only to look, and stands nowhere in the sheet. Who is it, and why is there no row for this person? #ln(2)]
#Q(4, parts: true)[
  The gecko finds numbers rude. In `owner`, it writes what each person is called.
  #part("a", m: 1)[For how many of the #D.copy.rows.len() copies can nobody say any more whose they are? #blank(w: 16mm)]
  #part("b", m: 1)[Auntie’s copies are still clear. What may happen next Saturday, so that they are not? #ln(1)]
  #part("c", m: 1)[What must be true of the values in a column, if another table is to point at it? #ln(1)]
]
#Q(5, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 14mm, align: (left + top, right + top),
    [A fourth table says who would like which card.
      #part("a", m: 1)[Say the row `4, 007` in a sentence. #ln(1)]
      #part("b", m: 1)[The Uncle in Blk 21 would like an *Ice ball* too. \ Write the new row: #blank(w: 20mm) , #blank(w: 20mm)]
      #part("c", m: 1)[What is the primary key of Want, and why? \ #pick[`collector_id`] #h(4mm) #pick[`card_no`] #h(4mm) #pick[both together] #ln(1)]],
    move(dx: 9mm, table-of(D.want)))
]

#page-end()
#land(3)
#Q(6, parts: true)[
  A relational database gives you the six things on the right. Four places had to do without.
  #table-part("a", m: 2, grid(columns: (1fr, 60mm), column-gutter: 4mm, align: (left + top, left + top),
    {
      set text(size: 9.1pt)
      set par(leading: 0.46em)
      ruled((7mm, 1fr, 13mm), ([], [what happened], [letter]), D.scenes.enumerate().map(((i, s)) => (dot(i + 1), s, [])).flatten(), row-h: (12.4mm, 8.8mm, 12.4mm, 8.8mm), lefts: (1,))
    },
    {
      set text(size: 9.1pt)
      set par(leading: 0.4em)
      grid(columns: 1fr, row-gutter: 1.9mm, ..D.sees_to.enumerate().map(((i, (a, b))) => after-dot("ABCDEF".at(i))[*#a:* #b.]))
    }))
  #part("b", m: 1)[A ticket says customer 82 and means 28. Both exist. Will a DBMS notice? Say why. #ln(1)]
]
#Q(7, parts: true)[
  Can each of these be kept well in a relational database? Use every letter at least once.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 17mm), ([what is to be kept], [letter]), D.kinds.map(k => (k, [])).flatten(), row-h: 5.4mm)
    v(-0.8mm)
    v(0.6mm)
    grid(columns: (72mm, 1fr), row-gutter: 2.2mm, ..D.fits.enumerate().map(((i, f)) => after-dot("ABCD".at(i), f)))
  })
  #part("b", m: 1)[Choose one that is not an A. What becomes hard once it is in a table? #ln(1)]
]

#land(4)
#Q(8, parts: true)[
  Up to 80 potters fire their pots in one long wood kiln, a few times a year. Until now everything stood in one sheet. Now there are three tables: \
  #D.pot.map(t => box(rel(t.name, ..t.cols))).join(h(5mm))
  #part("a", m: 2)[Identify the primary key and the two foreign keys of Pot. #lines(1, gap: 6.4mm)]
  #part("b", m: 3)[A potter has a new phone number. Explain why the tables deal with it better than the sheet. #lines(3, gap: 6.4mm)]
  #part("c", m: 2)[The pottery wants to keep a photograph of each pot, and what its potter tells about it. Outline *one* limitation of a relational database for this. #lines(2, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same book looks different from each flat. Knock on at least one door.])
#K(5)[You tune pianos, and you work alone. Your 300 pianos stand in a free sheet, one row for each. A firm offers you a database, for \$1,500 in the first year (a price that we made up). \ What makes the sheet good enough today? Which change in your business would make you say yes, and what would go wrong in the sheet then?][#ln(3)]
#v(3mm)
#K(8)[“A relational database is a spreadsheet with three tabs.” Where does this picture hold, and where does it break?][#ln(2)]
#v(3mm)

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([007 stands four times in Copy, so nothing is gained.], [A primary key has to be a number.], [A foreign key may stand in one row only.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.5.1")[The sheet is a text file, with the names of the columns in line 1. A program looks for copy 110 from the top. It reads #blank(w: 16mm) lines. \ To correct one title, what does it do with the file?][#ln(1)]
    M("B3.1.4")[In a program, the object of the Uncle in Blk 21 has a list `copies`: 101, 102 and 104. Which column of Collector holds it? #blank(w: 24mm) \ How does the database know which copies belong to this Uncle?][#ln(1)]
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
    [- "Explain one benefit" wants the benefit, and what would go wrong without it in this case.
     - "Identify the foreign keys" wants names of columns. The name of a table earns nothing.
     - A limitation is not somebody’s mistake. Say which data, or which change, tables make hard.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Heard at the table, 6.55 p.m.
      #v(0.6mm)
      *You:* Uncle! Your gecko is here! \
      *Two voices:* Coming!]
  })

#v(1fr)
#next-door-line[One book, three plans. Which one is right?]
]

#let key = keyplan(
  doors-note: [The other eight open on Levels 2, 3 and 4 of this block.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 35 minutes: the cards on the desk (see below), the worked example, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 12 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [swap, before the guess])[Each pair makes ten cards out of scrap paper: two kinds, a number and a title on the front, and on every back a number of its own. Swap for three minutes. Then one of the two writes one sheet, and the other writes three tables. Call out: “The title of the first card was wrong!” Who is done first, and who has missed a cell?]
    kp([Also can], [more than one right answer])[In questions 4(b), 6(b), 7(b) and 8, and at both doors, the marks are for the reason. In question 7(b) any case that is not an A will do. A column that is “unique”, or “different in every row”, is right in question 4(c).]
    kp([Two speeds], [same flat])[*More time:* cut out the rows of Copy, and lay each one beside its row of Card. \ *Flying:* eight cards, six people, and a growing number of copies. From how many copies on does the one sheet have more cells than the three tables?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
