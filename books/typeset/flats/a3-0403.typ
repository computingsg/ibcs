// Blk 3 #04-03: OLAP and data mining. Its plan is blueprint/maps/a3-0403.json. The flat has no program, and one query in SQL.
// The cube comes from code/swaps.json, read by code/swap_cube.py, and code/make_a3_0403_data.py writes what the pages print.
// Numbers that the learner has to find are left out of that file. Answers are not kept here.
#import "../tables.typ": *
#import "../cards.typ": *
#import "../fields.typ": field
#import "../flat.typ": *   // after the kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.4.3", compact: true)
#let D = json("../gen/a3-0403.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// a table with a ruled head, for numbers, ticks and answers
#let ruled(cols, heads, rows, row-h: 5.8mm, lefts: (0,), size: 9.3pt, inset-y: 2.4pt) = { set text(size: size); set par(leading: 0.48em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }), align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: inset-y),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 6mm, above: 0.6em) = block(width: 100%, above: above, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
// a number that the rain has washed out
#let wet = box(width: 7.6mm, height: 4.4mm, radius: 1.6mm, baseline: 18%, fill: wall-dark, align(center + horizon, text(size: 8.4pt, weight: 700, fill: ink, [?])))
#let cell-of(v) = if v == none { wet } else { str(v) }
// how the answers are written down in a table: an empty box
#let gap-in = box(width: 11mm, height: 1mm)

#let S = D.sums
#assert(D.numbers == 27 and D.march == 9 and D.by_series == (Food: 33, Games: 29, Animals: 35) and S.rows.at(3) == ("all", 34, 33, 30, 97) and S.best == ("r1c2", "r2c3", "r3c4"), message: "page 1: the cube and its sums")
#assert(D.wet.july == ("Games", 4, none, 6, 21) and D.albums.len() == 10 and D.rule == ("007", "012") and D.new == ("007", "041") and D.names == ("007": "House gecko", "012": "Chapteh") and D.green == "green leaves", message: "questions 3 to 6")
#assert(D.jobs.len() == 6 and D.words.len() == 6 and D.teddy.all == (110, 30) and D.hands.len() == 12 and D.train.points.len() == 8 and D.train.stations == 8, message: "questions 7 to 10 and door 3")

#let pages = flat-pages[
#opener(
  before: (("A3.3.4", [sums by groups]), ("A3.4.2", [one store for years])),
  story: [On the site, lesson A3.4.3 sells durians and ice cream.],
  side: {
    v(5mm)
    notice([Relak one corner], turn: -0.7deg, fill: c.tint)[#set par(leading: 0.5em); The safest rule in the world: whoever has five cards also has four. It is always right, and nobody has learned anything.]
  },
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and three years later other estates do it too.

    Three estates have counted their swaps from January to March 2030, for three series of cards. That makes #D.numbers numbers, and everybody wants something else from them. One asks which series people like best, one only about estate B, and one only about March.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 1em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: (1fr, auto), row-gutter: 2.6mm, align: (left + bottom, right + bottom),
        [(a) Animals have #D.by_series.Animals swaps in all, Food #D.by_series.Food and Games #D.by_series.Games. \ Which series is swapped most in estate B?], blank(w: 20mm),
        [(b) How many of the #D.numbers numbers are about March?], blank(w: 20mm))
      v(0.8mm)
    })])

#sec([Like this], [one cube, looked at from two sides], note: [A swap counts once, under the card that somebody asked for.])
#block(width: 100%, above: 0.9em, below: 0.7em, grid(columns: (auto, 1fr), align: (left + horizon, right + top),
  cube(D.cube + (pull: ("month", "March"), size: 9)),
  {
    layers(D.cube, by: "month")
    v(1.6mm)
    ruled((27mm, 17.2mm, 17.2mm, 17.2mm, 17.2mm), ([Jan to March], ..S.cols.map(x => [#x])), S.rows.enumerate().map(((i, r)) => r.enumerate().map(((j, v)) => {
      let hit = ("r" + str(i + 1) + "c" + str(j + 1)) in S.best
      if hit { table.cell(fill: c.main.lighten(74%), strong(str(v))) } else if i == 3 or j == 4 { strong(str(v)) } else { str(v) }
    })).flatten(), row-h: 5.2mm)
  }))
#grid(columns: (1fr, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  [The lower table adds the three months up. *Read its last column:* all estates together, and the three series are nearly level.],
  [*Read its columns A, B and C:* each estate has a favourite of its own, and the last column hides it.])
#block(width: 100%, above: 1em, below: 0.8em, {
  set text(size: 9.1pt)
  set par(leading: 0.48em)
  grid(columns: (1fr,) * 5, column-gutter: 3mm, ..(
    ([Roll-up], [adds up along one side: three months become a quarter.]),
    ([Drill-down], [is the way back: from the quarter to its months.]),
    ([Slice], [takes one layer only, such as March: #D.march numbers.]),
    ([Dice], [cuts a smaller cube out of the large one.]),
    ([Pivot], [turns the table: the estates become the rows.]),
  ).map(((a, b)) => block(width: 100%, height: 17.2mm, fill: c.tint, radius: 3pt, inset: (x: 6pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[*#a* #b]))
})
Working with numbers in this way is called *OLAP*, online analytical processing.
#tint-note([Your turn])[How many swaps were there in estate B in February, all series together? #h(1fr) #blank(w: 20mm)]

#page-end()
#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A cube has one number for each choice], [of its sides: 3 × 3 × 3 = #D.numbers.]),
    ([Roll-up goes from the parts to the sum,], [drill-down from the sum to its parts.]),
    ([Data mining looks for patterns], [that nobody has asked for by name. A pattern is a reason to look closer. It is not a proof.]),
  ).map(((a, b)) => block(width: 100%, height: 17.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #part("a", m: 3)[Now add up the three estates, and keep the months.]
  #beside(ruled((27mm, 21mm, 21mm, 21mm), ([all estates], ..D.months.map(x => [#x])), D.cube.dims.at(0).vals.map(s => (s, [], [], [])).flatten(), row-h: 7.8mm), [
    #part("b", m: 1)[Only Food and Games, only February and March, only estates A and B: how many swaps are these? \ #blank(w: 1fr) = #blank(w: 14mm)]
  ])
]
#Q(2, parts: true)[
  #part("a", m: 2)[Which of the five moves answers which wish?]
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((7mm, 1fr, 34mm), ([], [the wish], [the move]), D.wishes.enumerate().map(((i, w)) => ([#(i + 1)], [“#w”], [])).flatten(), lefts: (1,), row-h: 7.2mm))
  #part("b", m: 2)[The cube is a table as well: #rel(D.swaps.name, ..D.swaps.cols), with #D.swaps.rows rows. The months are 1, 2 and 3. Write the query that gives your nine numbers of question 1(a).]
  #pad(left: 6mm, sql-lines(("SELECT", "FROM", "GROUP BY"), gap: 8.2mm, end: true))
  #part("c", m: 1)[Wish 1 needs one line more. Which line, and where does it stand? #ln(1)]
]
#Q(3, parts: true)[
  Rain has got at two reports.
  #part("a", m: 1)[July to September, Games: #D.wet.july.at(1) in A, #wet in B, #D.wet.july.at(3) in C, and #D.wet.july.at(4) in all. What stood at B? #h(1fr) #blank(w: 16mm)]
  #part("b", m: 2)[April to June: four numbers are gone. Write two different sets of four that both fit every sum.]
  #beside(ruled((24mm, 12mm, 12mm, 12mm, 12mm), ([April to June], ..D.wet.cols.map(x => [#x])), D.wet.april.map(r => r.map(cell-of)).flatten(), row-h: 5.8mm),
    ruled((17mm, 1fr, 1fr, 1fr, 1fr), ([], [Food, A], [Food, B], [Games, A], [Games, B]), ([one set], [], [], [], [], [another], [], [], [], []), row-h: 10.4mm))
  #part("c", m: 1)[How many of the four do you have to ask for, until you know all of them? #h(1fr) #blank(w: 16mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  #beside(er(star-schema(D.star.name, D.star.fields, D.star.round, gap: 12)), [
    #set par(leading: 0.55em)
    In the warehouse, the swaps stand in these tables. In the middle is the *fact table* with the numbers, and round it are its *dimensions*. This is a *star schema*. Where a dimension is split into more tables, people call it a *snowflake schema*.
    #part("a", m: 1)[Somebody wants the swaps by series and month. Which tables do you join? \ #blank(w: 1fr)]
  ], above: 0em)
  #part("b", m: 2)[In the daily book, the border of a series stood in a table of its own. In Card, “#D.green” stands beside every animal. Why does this do no harm here, and what does it save? #lines(2, gap: 7.1mm)]
  #part("c", m: 1)[Count the joins for “swaps by border”. Here: #blank(w: 10mm) #h(1fr) If the series had a table of its own: #blank(w: 10mm)]
]
#Q(5, parts: true)[
  #beside(ruled((7mm, 26mm, 7mm, 26mm), ([], [cards], [], [cards]), range(5).map(i => ([#(i + 1)], D.albums.at(i).join(", "), [#(i + 6)], D.albums.at(i + 5).join(", "))).flatten(), lefts: (1, 3), row-h: 5mm), [
    #set par(leading: 0.55em)
    Ten people have shown you their albums. The program proposes a rule: *who has #D.rule.at(0), also has #D.rule.at(1)*.

    Such a rule is an *association rule*. Its *support* says how many of all albums have both cards. Its *confidence* says how many of the albums with the first card also have the second.
  ], above: 0em)
  #part("a", m: 2)[Support: #blank(w: 9mm) of #blank(w: 9mm) albums = #blank(w: 11mm) % #h(1fr) Confidence: #blank(w: 9mm) of #blank(w: 9mm) albums = #blank(w: 11mm) %]
  #part("b", m: 1)[An eleventh album comes, with #D.new.at(0) and #D.new.at(1). Confidence: #h(1fr) #blank(w: 9mm) of #blank(w: 9mm) albums = #blank(w: 11mm) %]
  #part("c", m: 1)[Who has #D.other.at(0), also has #D.other.at(1): confidence 100%. Why do you not print this rule on a poster yet? #lines(1, gap: 7.1mm)]
]
#Q(6, parts: true)[
  #grid(columns: (1fr, 64mm), column-gutter: 7mm, align: (left + top, right + top),
    [The gecko prints a poster about the ten albums. Card #D.rule.at(0) is the #D.names.at("007"), and card #D.rule.at(1) is #D.names.at("012"). The number in the box is your confidence of question 5(a).],
    move(dy: -3mm, notice([For the lift], turn: -1deg, fill: c.tint)[#align(center, text(size: 11pt, weight: 700)[Whoever has the #D.names.at("007") \ wants #D.names.at("012"): #box(width: 11mm, height: 5.4mm, baseline: 22%, stroke: 0.9pt + ink, radius: 1pt, fill: white) %!])]))
  #v(-2mm)
  #part("a", m: 1)[How many of all ten albums have #D.names.at("012")? #h(1fr) #blank(w: 9mm) of #blank(w: 9mm) albums = #blank(w: 11mm) %]
  #part("b", m: 1)[So how much does it help to know that an album has the #D.names.at("007")? #lines(1, gap: 7.1mm)]
  #part("c", m: 1)[Which word on the poster does not fit what you have counted, and why? #lines(1, gap: 7.1mm)]
  #part("d", m: 1)[Write a sentence for the poster that is true. #lines(1, gap: 7.1mm)]
]
#page-end()
#land(3)
#Q(7, parts: false)[
  #block(width: 100%, above: 0.3em, below: 0.7em, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), {
    set text(size: 9.1pt)
    grid(columns: (1fr, 1fr), column-gutter: 3mm, row-gutter: 2mm, ..D.words.map(((a, b)) => [*#a* #b]))
  })
  Somebody has chosen one for each job. Can it do this job? If not, write the one that can.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((1fr, 33mm, 9mm, 38mm), ([the job], [the choice], [can], [cannot, but this one can:]), D.jobs.map(((a, b)) => (a, b, tick-box, [])).flatten(), lefts: (0, 1, 3), row-h: D.jobs.map(((a, b)) => if a.len() > 60 { 8.8mm } else { 6.4mm }), size: 9.3pt))
]
#Q(8, parts: true)[
  #beside(ruled((15mm, 30mm, 18mm), ([], [phones with the app], [reports]), D.roads.map(r => (r.at(0), str(r.at(1)), str(r.at(2)))).flatten(), row-h: 5.6mm), [
    A city wants to mend its roads. People start an app on their phone and lay it in the car. When the car goes through a hole, the phone feels it and reports the place. These are the numbers of one month (made up).
  ], above: 0em)
  #part("a", m: 2)[Work out the reports for each 100 phones. #h(1fr) North: #blank(w: 16mm) #h(4mm) South: #blank(w: 16mm)]
  #part("b", m: 1)[Where do the workers go first, by the reports alone? #blank(w: 18mm) #h(1fr) By your numbers? #blank(w: 18mm)]
  #part("c", m: 1)[Which holes does neither of the two find? #blank(w: 1fr)]
]
#Q(9, parts: true)[
  #beside(ruled((20mm, 15mm, 30mm), ([team], [people], [think of leaving]), D.teddy.rows.map(((a, b, d)) => (a, str(b), if d == none { text(size: 8.6pt, fill: soft-ink)[hidden] } else { str(d) })).flatten() + ([*all*], [*#D.teddy.all.at(0)*], [*#D.teddy.all.at(1)*]), row-h: 5mm), [
    A maker of teddy bears has asked its #D.teddy.all.at(0) people if they think of leaving (made up, too). No name is in the report, and the number of a team with fewer than five people is hidden.
    #part("a", m: 1)[Which number was to stay hidden? #blank(w: 12mm) \ How do you find it all the same? #lines(1, gap: 6.4mm)]
  ], above: 0em)
  #part("b", m: 1)[Nobody’s name stands there. Who can be hurt by this number, and how? #lines(1, gap: 6.4mm)]
  #part("c", m: 2)[The firm hides the number of Packing as well. What can one still work out, and what not? #lines(2, gap: 6.4mm)]
  #part("d", m: 1)[Zhng it in another way, without any hidden number. #lines(1, gap: 6.4mm)]
]

#sec([Lobang], [exam tips], note: [The exam question is on the next page.])
#{
  set text(size: 9.6pt)
  grid(columns: (1fr, 1fr), column-gutter: 5mm, row-gutter: 1.6mm,
    list([*Name the side:* “roll-up over the months”.]),
    list([*Interpret:* what does the number say, and what not?]),
    grid.cell(colspan: 2, list([*Justify a technique:* say what goes in, and what comes out. Is it a number, a class, a group?])))
}

#page-end()
#Q(10, parts: true)[
  #beside(field((x: (15, 23), y: (6, 11), size: (66mm, 31mm), names: ("length in cm", "width in cm"), points: D.hands)), [
    A maker of gloves has measured many hands. Here are twelve of them. The program has found three groups. Nobody told it a name or a size.
    #part("a", m: 1)[Draw a ring round each group.]
    #part("b", m: 1)[A new hand is 18 cm long and 8 cm wide. Which group does it get? #lines(1, gap: 6.4mm)]
  ], above: 0em)
  #part("c", m: 2)[A colleague wants four groups. Like that also can? What speaks for four, and what for three? #lines(2, gap: 6.4mm)]
]
#land(4)
#Q(11, parts: true)[
  #beside(ruled((15mm, 38mm, 16mm, 13mm), ([airport], [journey], [bags], [late]), D.bags.map(((a, b, n, l)) => (a, b, num(n), str(l))).flatten(), lefts: (1,), row-h: 5.1mm), [
    An airline keeps a data warehouse about bags that arrive late. This comes from its cube, for one month (the numbers are made up).
  ], above: 0em)
  #part("a", m: 2)[State what is meant by roll-up and by drill-down. #lines(2, gap: 6.1mm)]
  #part("b", m: 2)[Calculate for each airport how many of 1,000 bags are late, all journeys together. #lines(1, gap: 6.1mm)]
  #part("c", m: 3)[A manager says that airport X works worse. Evaluate this with the help of a drill-down. #lines(3, gap: 6.1mm)]
  #part("d", m: 2)[Identify a data mining technique that tells before a flight which bags may be late. Justify it. #lines(2, gap: 6.1mm)]
  #part("e", m: 4)[Discuss whether the staff should go by this prediction. #lines(4, gap: 6.1mm)]
]
#sec([Knock next door], [other points of view], note: [Knock on at least two doors. Three more are on the next page.])
#K(9)[“Blocks with more bicycles at the rail swap more cards. So bicycles make people swap.” Do they? \ Which third thing can bring both? #blank(w: 1fr) \ What would you compare, to leave this third thing out? #blank(w: 66mm)]

#page-end()
#K(3)[#beside(field((x: (1, D.train.stations), y: (0, 30), every: (1, 10), pad: (0.5, 2), size: (62mm, 33mm), down: true, names: ("station", none), y-words: ("18:00", "18:10", "18:20", "18:30"), points: D.train.points)), [
    In 2016, trains on a line in Singapore stopped again and again, all over the line, and nobody knew why. Then somebody drew every case as a point. (These eight are made up.) \
    Six points lie on a straight line. What does this tell you? #lines(1, gap: 6.4mm)
  ], above: 0em)
  How would the points lie, if the fault were at station 4? #blank(w: 1fr) \
  How could you test your idea within one day? #blank(w: 80mm)]
#K(6)[“The town’s map says that in our block only 3 of 10 homes sort their rubbish. Now everybody looks at me. But I do sort it!” \ What can this number tell about the block? #blank(w: 1fr) \ What can it not tell? #blank(w: 114mm)]
#K(10)[“Outline what OLAP is used for. [2]” *P* writes: “OLAP is online analytical processing. It is used for analysing data online.” *Q* writes: “It adds up many rows from several sides, such as late bags by airport and by month, so that a manager can go from a sum to its parts.” \ P earns no mark. Why? #blank(w: 1fr) \ Where does Q earn its two? #blank(w: 106mm)]

#sec([Down the chute], [ideas to throw away], note: [Each sounds right and is wrong. Write a true one under it.])
#grid(columns: (1fr,) * 3, column-gutter: 5mm, align: left + top, ..([A rule with a confidence of 100% is always true.], [Two things come together, so one brings the other.], [To hide the names is enough.]).map(s => {
  chute(s, col: 7mm, gap: 0.2em, after: 0em, line-gap: 7.2mm)
  pad(left: 7mm, lines(1, gap: 7.2mm))
}))
#grid(columns: (1fr, 87mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.2.2")[`swaps[series][month][estate]` holds the cube. Each of the three counts from 0. What is `swaps[1][2][1]`? #blank(w: 14mm)]
    M("B1.1.2")[Which of the four is at work when a program proposes rules from albums? \ #blank(w: 58mm)]
    M("A3.3.4")[Which line of SQL keeps only the series with more than 30 swaps? \ #blank(w: 58mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 17mm))
    v(0.6mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 4mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 9.2mm),
      text(size: 8.4pt, fill: soft-ink)[#tick-box #h(1pt) Marked on the site \ Date #blank(w: 16mm) \ Code #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)])
  })

#v(1fr)
#next-door-line[A line is cut, and two cities go on writing.]
]

#let key = keyplan(
  doors-note: [The other six open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the opener and Landing 1.
      + Lesson 2: Landing 2, then question 7.
      + Homework: questions 8 to 10 and two doors.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [four holes, after question 3])[One writes a table of three by three with all its sums, and covers four of the nine numbers. The other works them out. Which four can be found, and which cannot? Find a rule for the one who covers.]
    kp([Good to know], [for the talk in class])[Our cube has #D.numbers numbers, so that a class can see them all at once. A real one is made from millions of rows.]
    kp([Two speeds], [same flat])[*More time:* give out the three layers of the cube on paper, to lay on top of each other. \ *Flying:* in question 3(b), how many sets fit?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
