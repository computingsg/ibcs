// Blk 4 #02-01: Data cleaning. Its plan is blueprint/maps/a4-0201.json. The log, the known sounds and every number on the
// pages come from code/make_a4_0201_data.py, which reads the rows of Blk 4 (code/knocks.json) with code/clean_log.py.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.2.1", compact: true)
#let D = json("../gen/a4-0201.json")
#let c = F.colour

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the letter or the number of a case
#let dot(l) = box(width: 4.4mm, height: 4.4mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(l))))
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// ---------- the sheet from the lift lobby: printed heads, and nine lines in people's own way ----------
#let sheet(w: 86mm, row-h: 5.9mm) = block(width: w, fill: white, stroke: 0.7pt + rule-grey, radius: 1.5pt, inset: (x: 3mm, top: 3.6mm, bottom: 2mm), {
  place(top + center, dy: -5mm, circle(radius: 2.3pt, fill: ink))
  block(below: 1.6mm, cond([HEARD A KNOCK? WRITE IT DOWN.], weight: 700, size: 8.6pt, track: 0.05em))
  table(columns: (6mm, 8.5mm, 17.4mm, 1fr, 11mm, 9.4mm), rows: (auto,) + (row-h,) * D.log.len(), inset: (x: 2pt, y: 1.6pt),
    align: (x, y) => (if x in (2, 3) { left } else { center }) + horizon,
    stroke: (x, y) => (bottom: 0.5pt + if y == 0 { ink } else { rule-grey }),
    ..([], [floor], [night], [time], [knocks], [gap (s)]).map(x => cond(x, weight: 700, size: 7.6pt)),
    ..D.log.map(r => (text(size: 9.2pt, weight: 700, fill: c.deep, r.at(0)), ..r.slice(1).map(v => hand(size: 9.6pt, str(v))))).flatten())
})
// one repair beside the sheet: the line that it is about, what is wrong, and after the arrow what you do and what it costs
#let repair(l, wrong, doing) = block(width: 100%, above: 0pt, below: 3.1mm, breakable: false, grid(columns: (7mm, 1fr), align: left + top,
  box(width: 5mm, height: 5mm, radius: 1pt, fill: c.deep, align(center + horizon, text(fill: white, weight: 700, size: 9.4pt, l))),
  { set text(size: 9.6pt); set par(leading: 0.52em); wrong; block(above: 0.52em, below: 0pt, grid(columns: (4.6mm, 1fr), text(fill: c.deep, weight: 700)[→], doing)) }))

// ---------- two scales on one line: the values of the column above it, what the rule makes of them below ----------
#let two-scales(lo, hi, marks-on, at, over, under, w: 54) = {
  let x(v) = (v - lo) / (hi - lo) * w * 1mm
  let word(v, body, dy, bold: false, fill: ink) = place(top + left, dx: x(v) - 8mm, dy: dy, box(width: 16mm, height: 3mm, align(center + horizon, text(size: 8.4pt, weight: if bold { 700 } else { 400 }, fill: fill, body))))
  box(width: w * 1mm + 8mm, height: 9.6mm, inset: (x: 4mm), {
    place(top + left, dy: 4.8mm, line(length: w * 1mm, stroke: 1pt + ink))
    for (v, a, b) in marks-on {
      place(top + left, dx: x(v), dy: 3.8mm, line(angle: 90deg, length: 2mm, stroke: 1pt + ink))
      word(v, a, 0.4mm); word(v, b, 6.3mm, fill: c.deep)
    }
    place(top + left, dx: x(at) - 1.1mm, dy: 3.7mm, circle(radius: 1.1mm, fill: c.deep))
    word(at, over, 0.4mm, bold: true); word(at, under, 6.3mm, bold: true, fill: c.deep)
  })
}

// the cut through Blk 31 on the morning after: light where somebody wrote a line, and only the ghost is off the list
#let on-the-list = (lit: (3, 4, 5, 7, 9, 10, 12), suspects: ("auntie", "child", "ghost", "pipe", "pump", "lift", "chair", "mortar"), out: ("ghost",))

#let pages = flat-pages[
#opener(
  before: (("A4.1.1", [twelve sounds, and who made them]),),
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    For four nights people all over the block wrote down what they heard. This morning you take their sheet from the lift lobby, a log of nine lines. Everybody writes the time in their own way, and Kaypoh cannot learn from it like this.
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) Two floors could not count the knocks. Floor 12 wrote #D.many, floor 9 left the box empty. Which does more harm if nobody cleans up? \ #pick[the #D.many] #h(8mm) #pick[the empty box]]
    })],
  side: {
    v(3.5mm)
    cut-of(on-the-list)
  })
#sec([Like this], [three lines, three repairs])
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    v(2.2mm)
    sheet()
    block(width: 86mm, above: 1.6mm, { set text(size: 8.4pt, fill: soft-ink); set par(leading: 0.46em); [*Night:* the evening on which the night began. *Gap:* seconds between the first two knocks, tapped along on a phone.] })
  },
  {
    v(1.2mm)
    repair("B", [“12 midnight 10” is 00:10. So line B says what line A says. Somebody handed in one line twice: a *duplicate*.], [Write all times in one way, and keep one of the two lines. That costs nothing.])
    repair("C", [Nobody counts #D.many knocks. You ask, and floor 12 says: “It would not stop. I gave up counting.” So #D.many means “many”.], [Empty the box, and write a note beside it. That costs a number: it is a *missing value* now.])
    repair("F", [400 seconds are nearly seven minutes. You ask, and the phone on floor 9 shows milliseconds.], [400 ÷ 1,000 = 0.4 s. That costs nothing.])
    set text(size: 9.6pt)
    set par(leading: 0.56em)
    [To find and repair such things is *data cleaning*. A value far away from all the others is an *outlier*. The #D.many and the 400 were two, and each needed its own repair. So look at an outlier before you do anything with it.]
  })
*And your guess?* The #D.many does more harm. A program that works out a mean skips the empty box in line E, but it takes the #D.many in line C for a number. That is more than all the other lines have together: #D.rest.
#tint-note([Your turn])[Line D says 25:10. Which boxes of this line can you use as they are? #rest \ What do you do about the time? #rest]

#page-end()
#sec([Like this], [two ways to one scale])
Of twelve sounds you know the maker. Their knocks go from #D.known.knocks.at(0) to #D.known.knocks.at(1). Their loudness has a mean of #D.known.loud.at(0) decibels and a standard deviation of #D.known.loud.at(1). A machine that compares sounds needs all columns on one scale.
#block(above: 0.8em, below: 0.9em, {
  set text(size: 9.6pt); set par(leading: 0.5em)
  table(columns: (1fr, 44mm, 64mm), align: (left + horizon, left + horizon, center + horizon), inset: (x: 2.6mm, y: 1mm),
    stroke: (x, y) => (bottom: 0.6pt + rule-grey, top: if y == 0 { 0.9pt + ink } else { none }), fill: (x, y) => if x == 0 { c.tint } else { white },
    [*Normalization* (min-max) \ (value − smallest) ÷ (largest − smallest)], [#D.shown.knocks.at(0) knocks: \ (8 − 2) ÷ (12 − 2) = *#D.shown.knocks.at(1)*], two-scales(2, 12, ((2, [2], [0]), (12, [12], [1])), 8, [8], [0.6]),
    [*Standardization* (z-score) \ (value − mean) ÷ standard deviation], [a loudness of #D.shown.loud.at(0): \ (57 − 50) ÷ 5 = *#D.shown.loud.at(1)*], two-scales(40, 62, ((45, [45], [−1]), (50, [50], [0]), (55, [55], [1])), 57, [57], [1.4]))
})

#sec([Die die must know], [three facts])
#block(width: 100%, { set text(size: 9.3pt); set par(leading: 0.5em)
  grid(columns: (1fr, 1fr, 1fr), column-gutter: 3.6mm,
    ..([A repair needs a reason. What you cannot repair you ask about, leave out or fill in, and you write down what you did.],
       [*Imputation* fills a gap: with the mean, with the median, or with a value worked out from other columns. A filled number was never measured.],
       [Normalization sets the smallest value to 0 and the largest to 1. Standardization sets the mean to 0 and counts in standard deviations.]).enumerate().map(((i, x)) => block(width: 100%, height: 21.6mm, fill: c.tint, radius: 3pt, inset: (x: 2.6mm, y: 1.9mm))[*#(i + 1)* #h(1mm) #x])) })

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Kaypoh wants every time as hours and minutes on a 24-hour clock, such as 00:10.
  #part("a", m: 1)[Write three times like this. Line C #blank(w: 20mm) #h(3mm) line E #blank(w: 20mm) #h(3mm) line H #blank(w: 20mm)]
  #part("b", m: 2)[A night runs over midnight. So you count the whole hours after ten in the evening, and 23:40 gets a 1. Which number do these two get? #h(2mm) 00:10 #blank(w: 16mm) #h(3mm) 02:30 #blank(w: 16mm)]
  #part("c", m: 1)[Somebody hears knocks at 23:40, and again half an hour later, at 00:10. How far apart are the two if you take the hour of the clock, 23 and 0? #blank(w: 14mm) #h(2mm) And on the scale of (b)? #blank(w: 14mm)]
]
#Q(2, parts: true)[
  A friend’s program has written all times in one way. Now it shows you A with B, and G with H.
  #part("a", m: 2)[“Delete line B?” #h(2mm) #pick[yes] #h(3mm) #pick[no] #h(4mm) Give a reason. #ln(1)]
  #part("b", m: 2)[“Delete line H?” #h(2mm) #pick[yes] #h(3mm) #pick[no] #h(4mm) Give a reason. #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  Two of the twelve sounds on one scale (see above). All gaps go from #D.known.gap.at(0) to #D.known.gap.at(1) tenths of a second.
  #table-part("a", m: 3, ruled((1fr, 16mm, 13mm, 18mm, 27mm, 27mm, 27mm), ([], [knocks], [gap], [loudness], [knocks, min-max], [gap, min-max], [loudness, z-score]),
    D.two.enumerate().map(((i, (n, k, g, l))) => ([number #n], [#k], [#g], [#l], if i == 0 [#D.first] else [], [], [])).flatten(), row-h: 7mm))
  #part("b", m: 1)[Another sound has a 0 in the last column. How loud was it? #blank(w: 22mm)]
  #part("c", m: 1)[A new sound has #D.one_day knocks. What does min-max make of it? #blank(w: 16mm) \ Did anybody make a mistake? Say why, or why not. #rest]
]

#page-end()
#let N = D.nearest
#Q(4, parts: true)[
  A new sound comes in: #N.new.at(0) knocks, with a gap of #N.new.at(1) seconds. For each known sound a program squares the difference in knocks, squares the difference in the gap, and adds the two. The known sound with the smaller sum gives the maker.
  #table-part("a", m: 2, ruled((1fr, 18mm, 18mm, 37mm, 37mm), ([], [knocks], [gap], [sum, gap in seconds], [sum, gap in milliseconds]),
    N.known.enumerate().map(((i, (n, who, k, g))) => ([number #n, #if who == "pipe" [the pipe] else [a person]], [#k], [#g s], if i == 0 [] else [#N.given], if i == 0 [] else [#N.given])).flatten(), row-h: 7.4mm))
  #part("b", m: 1)[Which maker does the program name? With seconds #blank(w: 18mm) #h(1mm) with milliseconds #blank(w: 18mm)]
  #part("c", m: 1)[Nobody has written a wrong number. What decides in milliseconds, and why? #ln(1)]
  #part("d", m: 1)[After min-max the new sound is (#N.scaled.at(0).join(", ")), number 6 is (#N.scaled.at(1).join(", ")) and number 11 is (#N.scaled.at(2).join(", ")). The sums are now #N.sums.at(0) and #N.sums.at(1). Which maker is it? #blank(w: 24mm) \ Does it still matter in which unit the gap came? Why? #rest]
]

#let order-of(list) = { let chip(n) = box(width: 5.6mm, height: 5.6mm, radius: 1pt, fill: white, stroke: 0.9pt + ink, align(center + horizon, text(weight: 700, size: 9.4pt, str(n))))
  grid(columns: 2 * list.len() - 1, column-gutter: 1.4mm, align: center + horizon, ..list.map(chip).intersperse(text(fill: c.deep, weight: 700)[→])) }
#Q(5, parts: true)[
  You have a plan for the log, in four steps.
  #block(above: 0.5em, below: 0.6em, { set text(size: 9.6pt); set par(leading: 0.5em); grid(columns: (6mm, 1fr, 6mm, 1.25fr), row-gutter: 1.6mm,
    strong[1], [Write all times in one way.], strong[2], [Take out lines that stand there twice.],
    strong[3], [Empty every box with #D.many knocks.], strong[4], [Fill every empty box under knocks with their mean.]) })
  At night the gecko runs over the paper and changes the order. Try it on lines A to E.
  #block(above: 0.5em, below: 0.7em, width: 100%, { set text(size: 9.6pt); grid(columns: (auto, auto, 1fr, auto, auto), column-gutter: 2.4mm, align: left + horizon, [your plan], order-of((1, 2, 3, 4)), [], [after the gecko], order-of(D.order)) })
  #part("a", m: 2)[Step 2 takes out nothing now. Which line should it take out, and why does it not find it? #ln(1)]
  #part("b", m: 2)[What does step 4 write into line E? #blank(w: 16mm) #h(1mm) And in the order of your plan? #blank(w: 16mm)]
  #part("c", m: 1)[What stands under knocks in line C in the end? #rest]
]

#Q(6, parts: true)[
  In question 5 your own plan writes one and the same number into line C and into line E.
  #part("a", m: 2)[For which of the two lines is it the worse guess, and why? #ln(2)]
  #part("b", m: 1)[“Filling is guessing,” says a friend. “Delete every line in which something is missing or wrong, and the second copy of a line.” How many of the lines A to F are left? #blank(w: 16mm)]
  #part("c", m: 1)[Name one thing that nobody can learn from what is left. #rest]
]

#sec([Letterbox], [mail from other flats])
#grid(columns: (1fr, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  {
    M("B2.1.3")[`int("twelve")` stops a program. Which word begins the block that runs when something inside `try` goes wrong? #blank(w: 24mm)]
  },
  {
    M("A3.3.2")[The log stands in a table `Log`. How many rows does `SELECT DISTINCT floor FROM Log;` give? #blank(w: 20mm)]
  })
#M("A3.2.5")[A table says “Ang Mo Kio” in 40 rows, and two of them have it spelled wrongly. How often does the name stand in the database once the towns have a table of their own? #blank(w: 20mm)]
#page-end()
#land(3)
#let slip(x, turn) = rotate(turn, box(fill: white, stroke: 0.7pt + rule-grey, radius: 0.6mm, inset: (x: 2.2mm, y: 1.5mm), hand(size: 9.8pt, x)))
#Q(7, parts: true)[
  A ukulele group takes members from four towns: #D.towns.map(t => t.replace(" ", "\u{a0}")).join(", ", last: " and "). It wants to meet where most of them live. Ten members have typed their town:
  #block(above: 0.7em, below: 0.7em, width: 100%, { let t = (-0.8deg, 0.6deg, -0.4deg, 0.9deg, -0.6deg, 0.5deg, -0.9deg, 0.4deg, 0.8deg, -0.5deg)
    for row in (range(0, 5), range(5, 10)) { block(above: 0pt, below: 1.6mm, grid(columns: 5, column-gutter: 1fr, align: horizon, ..row.map(i => slip(D.typed.at(i), t.at(i))))) } })
  #part("a", m: 1)[A program counts how often each text comes. What does it find? #rest]
  #part("b", m: 2)[Repair what you can, and count. Ang Mo Kio #blank(w: 11mm) #h(1mm) Choa Chu Kang #blank(w: 11mm) #h(1mm) Toa Payoh #blank(w: 11mm)]
  #part("c", m: 1)[Which answer can you not repair, and what do you do about it? #rest]
  #part("d", m: 1)[Change the form, so that nobody has to clean the next answers. #rest]
]

#Q(8, parts: true)[
  A climbing hall gives away five old ropes and posts each in a parcel. A parcel may weigh up to #D.ropes.limit kg. The scales broke before the last rope was weighed.
  #block(above: 0.6em, below: 0.6em, ruled((34mm,) + (1fr,) * 5, ([length in m], ..D.ropes.m.map(x => text(size: 9.3pt, weight: 400)[#x])), ([weight in kg], ..D.ropes.kg.map(x => [#x]), []), row-h: 6.4mm))
  #part("a", m: 1)[Fill the gap with the mean of the four weights. #blank(w: 20mm) kg]
  #part("b", m: 1)[One metre of rope weighs about #D.ropes.metre kg. Fill the gap from the length. #blank(w: 20mm) kg]
  #part("c", m: 1)[“Then take the median in place of the mean.” Like that also can? Work it out. #blank(w: 20mm) kg \ Is it a better guess? Say why, or why not. #rest]
  #part("d", m: 1)[Which guess do you trust most? Why does somebody have to weigh the rope all the same? #ln(1)]
]

#Q(9)[
  Ozone high above us holds back sunlight that burns the skin. In 1983 a satellite measured it every day. Nobody had ever found less than 200 units, and a program marked every value under 180. In October 1983 it marked many values over Antarctica. A station at the South Pole reported about 300. Can or not? Give a reason each time.
  #block(above: 0.6em, below: 0.3em, ruled((6mm, 62mm, 10mm, 12mm, 1fr), ([], [somebody says], [can], [cannot], [because]),
    ([“So little is impossible. Delete the marked values.”], [“Keep them with their mark, and look for a second instrument that measured on the same days.”], [“The station says 300, so the satellite is wrong.”], [“Leave them out of the mean for now, and say so beside the mean.”]).enumerate().map(((i, x)) => (strong(str(i + 1)), x, tick-box, tick-box, [])).flatten(), lefts: (1,), row-h: 15mm, size: 9.2pt))
]

#page-end()
#Q(10, parts: true)[
  Until 2020 pupils got a T-score in each subject of the Primary School Leaving Examination.
  #block(above: 0.6em, below: 0.6em, width: 100%, fill: pale, radius: 3pt, inset: (x: 4mm, y: 2.2mm), align(center)[T = 50 + 10 × (mark − mean) ÷ standard deviation])
  #table-part("a", m: 2, ruled((1fr, 24mm, 32mm, 24mm, 34mm), ([one subject], [mean], [standard deviation], [mark], [T-score]),
    (([one year], D.t.a), ([the year after], D.t.c)).map(((y, (m, sd, x))) => (y, [#m], [#sd], [#x], [])).flatten(), row-h: 7.4mm))
  #part("b", m: 2)[Another subject has a mean of #D.t.b.at(0) and a standard deviation of #D.t.b.at(1). A pupil has a T-score of #D.t.b.at(2). Which mark was it? #h(2mm) working #blank(w: 54mm) #h(2mm) mark #blank(w: 20mm)]
  #part("c", m: 1)[Two pupils of two different years have the same T-score. What do you know about the two, and what do you not know? #ln(1)]
]

#land(4)
#Q(11, parts: true)[
  People aged 50 or more measure their blood sugar at home before breakfast and send it in by phone. A model is to learn from it who should see a doctor soon. Blood sugar is given in mmol/L. Some meters show mg/dL, and 1 mmol/L is #D.unit mg/dL.
  #block(above: 0.6em, below: 0.6em, ruled((10mm, 1fr, 1fr, 1fr, 1.15fr, 1.15fr, 1.5fr), ([row], [person], [date], [age], [hours slept], [blood sugar], [colour of the phone]),
    D.sugar.enumerate().map(((i, r)) => (strong(str(i + 1)), ..r.map(x => [#x]))).flatten(), lefts: (), row-h: 4.9mm))
  #part("a", m: 2)[Identify the row that is a duplicate, and the column that no doctor would ask for. #ln(1)]
  #part("b", m: 1)[The blood sugar in row 2 is in mg/dL. Calculate it in mmol/L. #blank(w: 24mm)]
  #part("c", m: 2)[Row 3 says 65 hours. Suggest what was meant, and state what to do before you change it. #lines(2, gap: 7mm)]
  #part("d", m: 2)[14.2 is an outlier, so a program wants to delete row 6. Explain why that is wrong here. #lines(2, gap: 7mm)]
  #part("e", m: 2)[Describe one way to fill the gap in row 4, and state one disadvantage of it. #lines(2, gap: 7mm)]
  #part("f", m: 3)[The ages go from 50 to 75. Calculate the min-max value of 62, and explain why age and blood sugar should be on one scale for a machine that compares people. #lines(3, gap: 7mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [Knock on at least two doors.])
#K(3)[A program checks each new line before it goes into the log: a time from 00:00 to 23:59, #D.limits.knocks.at(0) to #D.limits.knocks.at(1) knocks, a gap of #D.limits.gap.at(0) to #D.limits.gap.at(1) seconds. \ A wrong line that gets through: somebody heard #rest and wrote #rest \ A true line that is turned away: #rest \ “It got through, so it is true.” Correct the sentence. #blank(w: 64mm)]
#K(7)[A grandfather was born in December #D.age.born. In the week after Lunar New Year #D.age.now he writes #D.age.writes into a form, and by the date on his identity card he is #D.age.card. In the old way a baby is one at birth, and everybody gets a year older at Lunar New Year. \ Show that #D.age.writes is right in his way of counting. #rest \ In one column some people count like him and some do not. \ Why can no program repair it? #rest \ What should the form ask in place of the age? #blank(w: 64mm)]
#K(10)[In #D.empty.rows of #D.empty.of rows the income is missing. “Explain one disadvantage of deleting these rows. [2]” \ *A* #h(1mm) “Data is lost, and less data is always bad.” \ *B* #h(1mm) “People with a very low income may leave it empty more often. Then the model learns mostly about the others.” \ How many marks does each answer get? #h(1mm) A #blank(w: 12mm) #h(2mm) B #blank(w: 12mm) \ What does A have to add? #rest \ When does it do little harm to delete the #D.empty.rows rows? #blank(w: 72mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([A filled number is as good as a measured one.], [An empty box and a 0 say the same.], [Clean data is true data.], line-gap: 7.4mm, gap: 1.5em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Name the value and what you do with it: “400 is in milliseconds, so divide it by 1,000.”],
      [Write the formula with its numbers before you work it out. That line alone can earn a mark.],
      [Give the unit with every repaired value: 0.4 s, not 0.4.])
    v(2mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      The Auntie looks at the #D.many. \ “A polite way to say: enough.”
    ]
  })
#sec([Double confirm], [before you move on])
#grid(columns: (1fr, auto), column-gutter: 8mm, align: (left + top, center + top),
  {
    can-table(inset-y: 2.6pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.2mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 24mm)]
  },
  grid(columns: (auto, auto, auto), column-gutter: 4mm, align: (center + horizon, center + horizon, left + horizon),
    window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
    text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))

#v(1fr)
#next-door-line[Which of its numbers does Kaypoh need at all?]
]

#let key = keyplan(
  doors-note: [The other seven open on this level and on Level 3.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the guess, the three repairs, Landing 1. Let pairs argue about question 2.
      + Lesson 2: the two scales, Landing 2.
      + Homework: questions 7 to 10, and one door.
      + Next lesson, 25 minutes: Landing 4.
    ]
    kp([Jio a friend], [five lines, five mistakes])[Write five lines about your week: when you got up, how far you walked, how long you slept. Put one mistake into each, and swap. Your friend says: repair it, ask, or leave it out. Who finds a mistake that nobody planned?]
    kp([Also can], [more than one right answer])[Questions 2 and 9: a good reason counts more than the tick. Questions 6(c) and 11(e) and door 3: many answers are right. Question 7(d): any form that leaves one way of writing.]
    kp([Two speeds], [same flat])[*More time:* before question 1, pairs go through the log and put a dot on every box that they would ask about. \ *Flying:* a 99 stands in a column of ages. Is it a repair, a question, or a grandmother?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
