// Blk 3 #02-03: Data types: what a column keeps, changes or refuses. Its plan is blueprint/maps/a3-0203.json. What it prints
// of values and types comes from code/make_a3_0203_data.py, which asks a small model of MySQL's types (code/column_types.py).
#import "../tables.typ": *
#import "../flat.typ": *   // after the kit for tables, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.2.3")
#let D = json("../gen/a3-0203.json")
#let c = F.colour

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
#let ticks(n) = (tick-box,) * n
// a type, a column or a table, as the database writes it
#let mono(x) = box(text(font: "Fira Mono", size: 8.6pt, x))
// what somebody types, in a row: it stands out, and each piece stays whole
#let typed(..xs) = xs.pos().map(x => box[*#x*]).join([ · ])
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 5mm, lefts: (0,)) = {
  set text(size: 9.3pt)
  table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead(..heads), ..rows)
}
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// half of the list of types: groups of (name, rows), each row a type and what it does
#let types(..groups) = {
  set text(size: 9.3pt)
  table(columns: (26mm, 1fr), inset: (x: 4pt, y: 3.3pt), align: left + horizon,
    stroke: (x, y) => (bottom: 0.5pt + rule-grey),
    ..groups.pos().map(((name, rows)) => (table.cell(colspan: 2, fill: c.tint, stroke: (bottom: 0.5pt + c.deep), text(weight: 700, name)), ..rows.map(((t, say)) => (mono(t), say)).flatten())).flatten())
}

#let pages = flat-pages[
#opener(
  before: (("A3.1.1", [what is a row, and what is a column?]),),
  story: [The site chooses types for a school, in lesson A3.2.3.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    This week every column gets a *data type*, which says what may stand in it. A card number is a number, you think, and you choose a type for whole numbers. Then you type 007, the house gecko. Beside it the other helper types gd, short for good.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  grid(columns: (auto, 1fr), column-gutter: 3mm, align: left + top,
    v(3.1mm) + cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em),
    [(a) What stands in the cell after you have typed 007? #blank(w: 16mm) \
      (b) The column #mono("state") takes only new, good and worn. What happens to gd? \ #h(5mm) #pick[it stands there as gd] #h(6mm) #pick[it turns into good] #h(6mm) #pick[it is refused]])
})

#sec([Like this], [kept, changed or refused])
#let says = ([*changed*, and nobody is told], [*kept*], [kept, though there is no such state], [*refused*, with a message], [kept, though there is no such day], [refused, with a message])
#for (e, s) in D.example.zip(says) { assert(repr(s).contains(e.what), message: "row " + e.type + " says something else than the model") }
#ruled((8mm, 26mm, 56mm, 29mm, 1fr), ([], [you type], [the column is], [the cell holds], [so the value is]),
  D.example.zip(says).enumerate().map(((i, (e, s))) => ([#(i + 1)], e.typed, mono(e.type), e.holds, s)).flatten(), row-h: 5.5mm, lefts: (1, 2, 3, 4))
This is how MySQL answers. If it refuses one value, the whole row stays out. Other products differ: SQLite, which runs on the site, refuses almost nothing, not even 30 February. So the site asks for no SQL on this flat.
#tint-note([Your turn])[You type 019 into the #mono("INT"), and worn into the #mono("ENUM"). What does each cell hold? #h(1fr) #blank(w: 16mm) #h(2mm) #blank(w: 20mm)]

#sec([Die die must know], [thirteen types])
#grid(columns: (73mm, 1fr), column-gutter: 6mm, align: top,
  types(
    ([Text], (("CHAR(3)", [always takes 3 places]), ("VARCHAR(30)", [takes what it needs, up to 30]), ("TEXT", [for whole pages]))),
    ([Words from a list], (("ENUM", [holds one of them]), ("SET", [holds as many as you like]))),
    ([Yes or no], (("BOOL", [MySQL keeps it as 1 or 0]),))),
  types(
    ([Whole numbers], (("INT", [rounds to a whole number, and says nothing]),)),
    ([Numbers with a point], (("DECIMAL(6,2)", [exact: 6 digits, 2 of them after the point]), ("FLOAT", [nearly right]))),
    ([Days and times], (("DATE, TIME", [a day, a time of the day]), ("DATETIME", [both in one, by the clock on the wall]), ("TIMESTAMP", [one moment for the whole world])))))
#v(0.6mm)
*To choose a type*, think of two values: one that the column has to keep, and one that it has to refuse.

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The titles of our eight cards have #D.titles.letters letters and spaces. #mono("CHAR(30)") takes 30 places for each title, #mono("VARCHAR(30)") one for each letter or space and one more for the length. How many for all eight?
  #part("a", m: 1)[the titles: #h(2mm) as #mono("CHAR(30)") #blank(w: 16mm) #h(4mm) as #mono("VARCHAR(30)") #blank(w: 16mm)]
  #part("b", m: 1)[the card numbers, such as 007: #h(2mm) as #mono("CHAR(3)") #blank(w: 16mm) #h(4mm) as #mono("VARCHAR(3)") #blank(w: 16mm)]
  #part("c", m: 1)[When is #mono("CHAR") the better choice? #blank(w: 92mm)]
]
#Q(2, parts: true)[
  The gecko makes #mono("state") a #mono("VARCHAR(10)"): now everybody can type as they like. Two people type in six good copies: #typed(..D.states). You ask for all copies with the state good.
  #part("a", m: 1)[How many of the six come back? #blank(w: 14mm)]
  #part("b", m: 1)[Nobody got a message. Which type would have refused every wrong word? #blank(w: 32mm)]
  #part("c", m: 1)[With that type, who notices a wrong word, and why is that better? #ln(1)]
]
#land(2)
#Q(3, parts: true)[
  The organizer wants one more column. A copy can be #D.words.at(0) by the artist, #D.words.at(1), or #D.words.at(2) on the back. Some copies are two of these at once, or all three, or none.
  #part("a", m: 2)[Why is an #mono("ENUM") of these three words not enough, and which type is right? #lines(2, gap: 6.4mm)]
  #part("b", m: 1)[From empty to all three words: how many different values can a cell have? #blank(w: 12mm) \ And if the organizer adds a fourth word, *#D.later*? #blank(w: 12mm)]
]
#Q(4, parts: true)[
  The laptop sorts six Saturdays as texts, the day in front: #typed(..D.days).
  #part("a", m: 2)[First comes #blank(w: 14mm), last comes #blank(w: 14mm), because #blank(w: 66mm)]
  #part("b", m: 1)[As dates they stand in order, and the laptop can count. From #D.days.at(0) to #D.days.at(4) it is #blank(w: 12mm) days.]
]
#Q(5, parts: true)[
  Today these four columns hold digits only. For each, tick the type that still works tomorrow.
  #table-part("a", m: 2, ruled((21mm, 46mm, 1fr, 12mm, 16mm, 12mm), ([column], [today], [tomorrow], [INT], [CHAR(3)], [TIME]), D.digits.map(((n, t, m)) => (mono(n), t, m, ..ticks(3))).flatten(), row-h: 5mm, lefts: (0, 1, 2)))
  #part("b", m: 1)[In #mono("Copy"), #mono("card_no") is now an #mono("INT"). MySQL refuses the foreign key to #mono("Card"). Why is that good? #ln(1)]
]

#page-end()
#land(3)
#Q(6, parts: true)[
  The kiosk of a swimming pool sells stickers for \$#D.prices.at(0) and a cup of ice for \$#D.prices.at(1). There are three plans for the column #mono("price"): #h(1mm) A~#mono("FLOAT") #h(2mm) B~#mono("DECIMAL(6,2)") #h(2mm) C~#mono("INT"), in cents.
  #part("a", m: 1)[One plan says that both together cost #D.nearly. Which one, and why? #ln(1)]
  #part("b", m: 1)[Which plans are exact? #h(2mm) #pick[A] #h(4mm) #pick[B] #h(4mm) #pick[C]]
  #part("c", m: 1)[In December 2013 a city paid about 10,000 households a hundred times too much, such as 15,500 euros in place of 155. Its program had worked in cents. No type says whether a number means cents or euros, but a name can. Name the column of plan C: #blank(w: 40mm)]
  #part("d", m: 1)[What is the highest price that plan B can hold? #blank(w: 26mm)]
]
#Q(7, parts: true)[
  On 6 November 2016 the clocks in the east of the United States went back from 02:00 to 01:00. Twins were born that night: the first at #D.twins.first, before the change, the second #D.twins.later minutes later.
  #part("a", m: 1)[What did the clock on the wall show at the second birth? #blank(w: 20mm)]
  #part("b", m: 1)[In a #mono("DATETIME"), which twin looks older? #blank(w: 24mm) By how many minutes? #blank(w: 12mm)]
  #part("c", m: 1)[#mono("TIMESTAMP") keeps the moment in world time (UTC): first twin #D.twins.world, second twin #blank(w: 18mm).]
  #part("d", m: 1)[A concert next winter begins at 20:00 by the clock in the hall. Which type fits, and why? #ln(1)]
]
#land(4)
#Q(8, parts: true)[
  An office looks after bridges. For each bridge, the table #mono("Bridge") holds a code of four digits such as #D.bridge.code, a name, and #mono("clearance"): the height under the bridge in metres, such as #D.bridge.clearance. The table #mono("Inspection") holds the code of the bridge, the day, the result (safe, watch or closed) and a report of one or two pages.
  #part("a", m: 3)[State a suitable data type for the day, for the result and for the report. #lines(2, gap: 6.4mm)]
  #part("b", m: 2)[A programmer gives the code the type #mono("INT"). Explain one problem that this causes. #lines(2, gap: 7mm)]
  #part("c", m: 3)[In the first version #mono("clearance") was an #mono("INT"), and for one bridge somebody typed #D.bridge.typed. State what the table holds, and explain why this is dangerous. #lines(3, gap: 7mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same types look different from each flat. Knock on at least one door.])
#K(3)[In December 2004 a storm changed the plans of an airline again and again. Its program for the crews counted the changes of the month in 16 bits. At the end of those 16 bits it stopped, and about 1,100 flights did not go. \
  In MySQL the type with 16 bits ends at #D.limit. Which two numbers test this limit? #blank(w: 30mm) \
  One of them does not fit. What should happen? #blank(w: 72mm) \
  With what kind of month should the program have been tested? #blank(w: 46mm)]
#K(4)[I help for the first time, and type in “as new”. The screen says: \ #mono("Data too long for column 'state' at row 1") \
  Say in plain words what has happened. #blank(w: 82mm) \
  Write a better message. #blank(w: 104mm)]
#K(6)[I have one name, and nothing is missing from it. Your form has a box for the first name and one for the last name, and neither may stay empty. \
  What will people with one name type? #blank(w: 26mm) Which data type would refuse it? #blank(w: 16mm) \
  Plan better columns. #blank(w: 108mm)]
#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([Text takes everything, so text is safe.], [The table took it, so it is right.], [With more digits, FLOAT becomes exact.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A1.2.1")[#mono("TIMESTAMP") counts the seconds since 1 January 1970, in #D.seconds.bits bits. How many can it count, as a power of 2? #blank(w: 14mm) \ A year has about #D.seconds.year million seconds. \ In which year does the count end? #blank(w: 12mm)]
    M("B2.1.1")[What does Python make of this? \ #mono("str(int(\"007\"))") #blank(w: 20mm)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })
#grid(columns: (1fr, 69mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- Write the length too: VARCHAR(30), DECIMAL(6,2).
     - Justify a type with a value: one that it has to keep, or one that it has to refuse.
     - “Explain one problem” wants two steps: what happens to the value, and whom it hurts.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[*Helper:* It does not take the 30th of February. \
      *You:* Offer it the 31st. Maybe it bargains.]
  })
#v(1fr)
#next-door-line[Uncle swaps with Uncle. Who has the gecko now?]
]

#let key = keyplan(
  doors-note: [The others are on this level too.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 40 minutes: the slips, then questions 1 to 5.
      + Homework: questions 6, 7 and one door, on the site.
      + Next lesson, 12 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [the slips, after the guess])[Each pair writes ten values on slips of paper, and five types on cards. One lays a slip on a card. The other says “kept”, “changed” or “refused”, and what the cell holds.]
    kp([Also can], [more than one right answer])[Question 2(b): a VARCHAR with a list that the database checks. Question 5(a): a longer CHAR or a VARCHAR, if it stands beside the table. Question 6(c): any name that says cents. Question 8(a): a VARCHAR for the result.]
    kp([Other products], [and settings])[The answers are those of MySQL 8.0 in its strict setting. Type a time as 17:50, because 1750 means 17 minutes.]
    kp([Two speeds], [same flat])[*More time:* somebody plays the door of a column. \ *Flying:* #mono("DECIMAL(4,1)") gets 3.25, and #mono("INT") gets 3.5. What does each hold, and who is told?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source.replace("https://www.", "").replace("https://", "")).dedup().join([ #h(2pt)·#h(2pt) ]))])
