// Blk 4 #03-01: Linear regression. Its plan is blueprint/maps/a4-0301.json. The five nights, the lines and the fields of dots
// come from code/make_a4_0301_data.py, which reads the rows of Blk 4 (code/knocks.json) with code/straight_line.py.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.1", compact: true)
#let D = json("../gen/a4-0301.json")
#let c = F.colour

// a number as the page writes it, with a true minus sign
#let num(n) = (if n < 0 { "−" } else { "" }) + str(calc.abs(n))
// a line in the words of its case: knocks = 3 × flats + 2
#let rhs(x, line) = [#num(line.at(0)) × #x #(if line.at(1) < 0 { "−" } else { "+" }) #num(calc.abs(line.at(1)))]
#let eqn(y, x, line) = [#y = #rhs(x, line)]
// the same, set off from the sentence
#let eq(body) = box(fill: c.tint, radius: 2pt, outset: (y: 2.6pt), inset: (x: 4pt), text(weight: 600, body))
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the same at the end of a door, where the marks push from the right
#let long-rest = box(width: 40fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// a cell that stays empty
#let none-here = table.cell(fill: pale)[]
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a table that is read from left to right: the first line holds x, and every line has its name at the left
#let lanes(widths, ..rows, row-h: 6mm) = { set text(size: 9.3pt); table(columns: widths, rows: row-h, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }), fill: (x, y) => if y == 0 { pale }, ..rows.pos().flatten()) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// words at the left, a picture at the right, in the column of the marks
#let beside(field, body, gap: 5mm) = grid(columns: (1fr, auto), column-gutter: gap, align: (left + top, right + top), body, move(dx: 9mm, field))

// ---------- a pile of plastic chairs, seen from the side. Every further chair sits a little higher in the one below ----------
#let chair-pile(n, first: 80, more: 8, s: 0.2mm) = box(width: 52 * s, height: (first + more * (n - 1)) * s, {
  let h = first + more * (n - 1)
  let at(x, y, i) = (x * s, (h - y - i * more) * s)
  for i in range(n) {
    for (a, b) in (((8, 0), (11, 43)), ((47, 0), (41, 41))) { place(top + left, line(start: at(..a, i), end: at(..b, i), stroke: (paint: ink, thickness: 0.8pt, cap: "round"))) }
    place(top + left, curve(stroke: (paint: if i == n - 1 { c.deep } else { ink }, thickness: 1.5pt, cap: "round", join: "round"),
      curve.move(at(6, 45, i)), curve.line(at(38, 42, i)), curve.quad(at(43, 42, i), at(44, 48, i)), curve.line(at(50, first, i))))
  }
})
#let two-piles = {
  let one((n, high)) = align(center, {
    text(size: 8.4pt, weight: 600)[#high cm]
    v(-2.2mm)
    chair-pile(n)
    v(-2.4mm)
    text(size: 8.4pt, fill: soft-ink)[#n chairs]
  })
  grid(columns: (auto, auto), column-gutter: 4mm, align: center + bottom, one(D.piles.few), one(D.piles.many))
}

#let pages = flat-pages[
#opener(
  before: (("A4.1.1", [supervised learning]), ("A4.2.1", [the mean of a column])),
  story: [On the site, drag the dots.],
  side: { v(2mm); cut-of(D.pictures.cut) },
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    For five nights the water company tells you one more number: how many flats of the block used water between twelve and one. Not which flats, only how many. More water, more knocks, so it seems. How many knocks will a night with #D.guess flats bring?
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) Look at the five dots below. \ Knocks with #D.guess flats: #blank(w: 14mm) #h(1fr) Knocks when nobody uses water: #blank(w: 14mm)]
    })])

#sec([Like this], [one line for five nights], note: [The numbers are made for this book, not measured.])
#grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  dots-of(D.pictures.nights),
  {
    set text(size: 9.5pt)
    set par(leading: 0.54em, spacing: 0.8em)
    [Every dot is a night. What you know first is the *predictor* x, the flats with water. What you want to know is the *response* y, the knocks: a number on a scale, not a name. Books call this a *continuous outcome*. In maths x is the independent variable and y the dependent one.

    The computer looks for a straight line. For every dot it takes the *error*: what was counted minus what the line says. Books also say *residual*. It squares the errors and adds them up. The line with the smallest sum wins. This is *linear regression*. Here it finds #h(1mm) #eq(eqn([knocks], [flats], D.line))

    #D.line.at(0) is the *slope*: with each further flat that uses water the line says #D.line.at(0) knocks more. So for #D.guess flats it says #(D.line.at(0) * D.guess + D.line.at(1)). #D.line.at(1) is the *intercept*: with no flat at all the line still says #D.line.at(1) knocks.]
  })
#grid(columns: (1fr, 62mm), column-gutter: 7mm, align: (left + top, left + top),
  ruled((11mm, 13mm, 15mm, 17mm, 1fr, 1fr, 1fr), ([night], [flats x], [knocks y], [the line says], [error], [error squared], [from #D.mean, squared]),
    D.nights.map(r => r.map(v => num(v))).flatten().map(v => [#v]) + ([sum], [], [#D.sums.knocks], [], [], strong[#D.sums.squares], strong[#D.sums.mean]), row-h: 5.2mm, size: 9.2pt),
  {
    set text(size: 9.5pt)
    set par(leading: 0.54em)
    [*How good is the line?* Without a line you would say the mean every night: #D.mean knocks. Then the squares add up to #D.sums.mean. With the line only #D.sums.squares are left, a tenth. So *R²* = 1 − #D.sums.squares ÷ #D.sums.mean = #D.r2. Books call it the *coefficient of determination*.]
  })
#tint-note([Your turn])[Night 6: #D.new.flats flats use water, and Kaypoh counts #D.new.knocks knocks. The line says #blank(w: 12mm), and the error is #blank(w: 12mm).]

#page-end()
#sec([Die die must know], [three sentences for the whole flat])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([What the line says], [\ slope × predictor + intercept, \ in maths y = mx + c. \ *Error:* what was counted minus what the line says.]),
    ([The computer’s line], [\ has the smallest sum of squared errors. No other straight line gets below it.]),
    ([R²], [\ 1 − (squares with the line) ÷ (squares with the mean). It is 1 when every dot lies on the line, and 0 when the line is no better than the mean.]),
  ).map(((a, b)) => block(width: 100%, height: 24.8mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  “A good line goes through the dots,” says the Auntie. She lays a ruler on the picture, and hers goes through three of the five: #h(1mm) #eq(eqn([knocks], [flats], D.hers))
  #table-part("a", m: 2, lanes(row-h: 6.5mm, (36mm, 1fr, 1fr, 1fr, 1fr, 1fr, 18mm),
    ([flats], ..D.nights.map(r => [#r.at(1)]), [sum]), ([knocks], ..D.nights.map(r => [#r.at(2)]), none-here),
    ([her line says], [], [], [], [], [], none-here), ([error], [], [], [], [], [], none-here), ([error squared], [], [], [], [], [], [])))
  #table-part("b", m: 1, {
    [Add up in three ways, for both lines. The computer’s errors are #D.nights.map(r => num(r.at(4))).join(", ", last: " and ").]
    v(0.5mm)
    lanes(row-h: 6.5mm, (36mm, 1fr, 1fr, 1fr), ([the sum of], [the errors, with signs], [their sizes, no signs], [their squares]), ([her line], [], [], []), ([the computer’s line], [], [], []))
  })
  #part("c", m: 1)[Nobody chooses a line by the first of these sums. Why not? #ln(1)]
  #part("d", m: 1)[By which of the other two does her line win, and why does it lose by the other? #ln(2)]
]
#Q(2, parts: true)[
  Two more homes hang up a box for the same five nights. The computer finds a line for each home.
  #block(above: 0.7em, below: 0.6em, grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm, ..D.homes.map(((a, l)) => block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 7pt, y: 5pt))[#text(size: 9pt, a) \ *#eqn([knocks], [flats], l)*])))
  #part("a", m: 1)[One more flat uses water. How many knocks more? #h(1fr) A #blank(w: 12mm) B #blank(w: 12mm) C #blank(w: 12mm)]
  #part("b", m: 1)[The Auntie’s old fridge knocks too, with or without water. Which number shows it? #blank(w: 12mm)]
  #part("c", m: 1)[In two homes the water pipe runs right behind the wall. Which two, and how do you know? #ln(1)]
  #part("d", m: 1)[Say the line of C in one sentence, with both of its numbers. #ln(1)]
]
#M("B2.3.3")[A loop adds up the knocks #D.nights.map(r => str(r.at(2))).join(", ", last: " and "). By mistake `total = 0` is the first line inside the loop. What is `total` after the loop? #blank(w: 16mm)]

#page-end()
#Q(3, parts: true)[
  The computer’s line for the five nights has R² = #D.r2. May you say this? If not, say why.
  #for (l, s) in (("a", [“On nine of ten nights the line is right.”]), ("b", [“The line takes away nine tenths of the squares.”]), ("c", [“Nine of ten knocks come from water.”]), ("d", [“Any other straight line has a smaller R².”])) {
    table-part(l, m: 1, grid(columns: (81mm, 13mm, 18mm, 1fr), align: left + top, s, pick[can], pick[cannot:], rest))
  }
]
#land(2)
#Q(4, parts: true)[
  #beside(dots-of(D.pictures.wrong), {
    [The gecko types the five nights and gets one number wrong, by #D.by knocks. In version 1 the last night has #D.versions.at(0).typed in place of #D.versions.at(0).at("true"). In version 2 the night in the middle has #D.versions.at(1).typed in place of #D.versions.at(1).at("true"). Each time the computer finds a new line.]
    v(0.6mm)
    ruled((1fr, 40mm, 16mm), ([], [the computer’s line], [R²]), ([right], rhs([flats], D.line), [#D.r2]) + D.versions.enumerate(start: 1).map(((i, v)) => ([version #i], rhs([flats], v.line), [#v.r2])).flatten(), row-h: 5.3mm)
    part("a", m: 2)[Too large, too small or right? \ Version 1: slope #rest intercept #rest \ Version 2: slope #rest intercept #rest]
  })
  #part("b", m: 1)[Say the intercept of version 1 as a sentence. What do you notice? #ln(1)]
  #part("c", m: 1)[Why does a wrong dot at the edge do different harm from one in the middle? #ln(1)]
  #part("d", m: 1)[“Version 1 has the higher R², so we take its line,” says a neighbour. What do you answer? #ln(1)]
]
#Q(5, parts: true)[
  The water company counts #D.each litres for each flat. So the five nights have #D.litres.map(str).join(", ", last: " and ") litres, and as many knocks as before.
  #part("a", m: 2)[Write the computer’s line for litres: knocks = #blank(w: 18mm) × litres + #blank(w: 18mm)]
  #part("b", m: 1)[“What a small slope! So water hardly matters.” What do you answer? Use a night with #D.guess flats. #ln(1)]
  #part("c", m: 1)[What is R² now? #blank(w: 16mm) How do you know it without a calculation? #ln(1)]
]
#M("A3.3.4")[Kaypoh’s battery was empty on night #D.letters.gone, and its cell holds NULL. The other nights have #D.letters.left.map(str).join(", ", last: " and ") knocks. What does `AVG` give? #blank(w: 16mm)]

#page-end()
#Q(6, parts: true)[
  On Sunday all water is turned off from twelve to one, for a repair. Kaypoh counts #D.dry.knocks knocks.
  #part("a", m: 1)[The computer’s line says #blank(w: 14mm) for this night, and the error is #blank(w: 14mm).]
  #part("b", m: 1)[What do you know now that the five nights could not tell you? #ln(1)]
  #part("c", m: 2)[A week later there is a football final on television, and #D.dry.flats flats use water between twelve and one. What does the line say? #blank(w: 14mm) Why can you not rely on this number? #ln(1)]
]
#K(3)[
  #place(top + right, dx: 1.4mm, dy: -1.6mm, dots-of(D.pictures.sleep))
  #block(width: 100% - 43mm, below: 0.9em)[Somebody sleeps at #D.sleep.degrees.map(str).join(", ", last: " and ") degrees and wakes up #D.sleep.times.map(str).join(", ", last: " and ") times. The computer’s line has slope 0, and R² = 0. “So the temperature does not matter.” Draw the five dots. What do you see? \ #rest]
  Find five other numbers, not all the same, that give slope 0 as well: #long-rest]
#land(3)
#Q(7, parts: true)[
  #beside(two-piles, gap: 11mm, {
    [A hall keeps its plastic chairs in piles. A pile of #D.piles.few.at(0) chairs is #D.piles.few.at(1) cm high, a pile of #D.piles.many.at(0) is #D.piles.many.at(1) cm high. Each further chair adds the same height.]
    part("a", m: 1)[By how much? #blank(w: 18mm)]
    part("b", m: 1)[Write the line: height = #blank(w: 16mm) × chairs + #blank(w: 16mm)]
    part("c", m: 1)[How high is one chair by itself? #blank(w: 18mm)]
  })
  #part("d", m: 1)[What does the line say for no chairs at all? #blank(w: 16mm) Why does this number mean nothing? #ln(1)]
  #part("e", m: 1)[A pile has to fit through a door of #D.piles.door cm. How many chairs can it have at most? #blank(w: 16mm)]
]
#Q(8, parts: true)[
  Somebody weighs a bar of soap at the end of each week. The computer finds #h(1mm) #eq(eqn([grams], [weeks], D.soap.line)) #h(1mm) The mean of the five weights is #D.soap.mean.
  #table-part("a", m: 3, lanes((42mm, 1fr, 1fr, 1fr, 1fr, 1fr, 18mm),
    ([week], ..D.soap.weeks.map(v => [#v]), [sum]), ([grams], ..D.soap.grams.map(v => [#v]), [#D.soap.sum]), ([the line says], [], [], [], [], [], none-here), ([error], [], [], [], [], [], none-here), ([error squared], [], [], [], [], [], []), ([from the mean, squared], [], [], [], [], [], [])))
  #part("b", m: 1)[Work out R². #blank(w: 44mm) “It falls, so it is a weak line.” Is that right? #rest]
  #part("c", m: 1)[The line for week #D.soap.first: #blank(w: 14mm) For week #D.soap.last: #blank(w: 14mm) Which can be true, and why not the other? #ln(1)]
]

#page-end()
#Q(9, parts: true)[
  A driving school has a rule for the metres that a car needs to brake: take a tenth of the speed in km/h, and multiply it by itself. Somebody lays the computer’s line through five speeds: #h(1mm) #eq(eqn([metres], [speed], D.brake.line)) #h(1mm) It has R² = #D.brake.r2.
  #table-part("a", m: 1, lanes((46mm, 1fr, 1fr, 1fr, 1fr, 1fr),
    ([speed in km/h], ..D.brake.speeds.map(v => [#v])), ([metres, by the rule], ..D.brake.metres.map(v => [#v])), ([metres, says the line], ..D.brake.says.map(v => [#num(v)])), ([error], [], [], [], [], [])))
  #part("b", m: 1)[Read the signs of the errors from left to right. What shape do the dots have? #ln(1)]
  #part("c", m: 2)[At #D.brake.poster km/h the line says #blank(w: 13mm) metres, and the rule #blank(w: 13mm) metres. A poster uses the line. What can happen to drivers who trust it? #ln(1)]
  #part("d", m: 1)[R² = #D.brake.r2 looks fine. Why did it not warn you? #ln(1)]
]
#Q(10, parts: true)[
  #beside(dots-of(D.pictures.lifts), {
    [An office tower has two lifts. For #D.lifts.floors.map(str).join(", ", last: " and ") floors the old one takes #D.lifts.old.map(str).join(", ", last: " and ") seconds, the new one #D.lifts.new.map(str).join(", ", last: " and "). Somebody lays one line through all six rides: \ #eq(eqn([seconds], [floors], D.lifts.line)) #h(1mm) It has R² = #D.lifts.r2.]
    part("a", m: 1)[What is the same about the three errors of the old lift? And about those of the new one? #ln(1)]
    part("b", m: 2)[Zhng it: a line for each lift. \ Old: seconds = #blank(w: 13mm) × floors + #blank(w: 13mm) \ New: seconds = #blank(w: 13mm) × floors + #blank(w: 13mm)]
    part("c", m: 1)[New lift, #D.lifts.ride floors. Your line: #blank(w: 12mm) The one line: #blank(w: 12mm)]
  })
]

#sec([Knock next door], [other points of view], note: [Knock on at least two doors.])
#K(5)[“We put up a notice: *Please shower before midnight*,” says the boss of the town council. “On a usual night #D.notice.flats flats use water after twelve. If they all listen, we have #D.notice.fewer knocks fewer.” \ How does the boss get #D.notice.fewer? #rest \ Can the boss promise it? Give a reason. #long-rest]
#K(7)[“Regression means going back,” says grandfather. “What goes back here?” In #D.heights.year somebody compared about #D.heights.children grown children with their parents. In centimetres above or below the mean height the line was #h(1mm) #eq[child = ⅔ × parents] #h(1mm) Parents stands for the mean of father and mother. \ Parents #D.heights.tall cm above the mean: the line says #blank(w: 16mm) for their child. Parents #D.heights.small cm below: #blank(w: 16mm) \ “Then after ten generations everybody has the same height.” Why has this not happened? \ #long-rest]

#page-end()
#land(4)
#Q(11, parts: true)[
  Archaeologists find an old thigh bone. It is #D.bone.found cm long. How tall was this person? They take a line from a study, with both lengths in cm: #h(1mm) #eq(eqn([height], [bone], D.bone.line)) #h(1mm) The study measured #D.bone.men soldiers of one country, all of them men between 18 and 30. Their thigh bones were between #D.bone.short and #D.bone.long cm long. The line has R² = #D.bone.r2.
  #part("a", m: 2)[Identify the predictor and the response of this line. #lines(1, gap: 6.2mm)]
  #part("b", m: 1)[Calculate the height that the line predicts for this person. #lines(1, gap: 6.2mm)]
  #part("c", m: 2)[One of the soldiers had a thigh bone of #D.bone.one.at(0) cm and was #D.bone.one.at(1) cm tall. Calculate the error of the line for this man. #lines(1, gap: 6.2mm)]
  #part("d", m: 2)[Explain what the slope says, and why the intercept says nothing about a person. #lines(2, gap: 6.2mm)]
  #part("e", m: 2)[Explain what R² = #D.bone.r2 tells the archaeologists. #lines(2, gap: 6.2mm)]
  #part("f", m: 3)[Nobody knows whether the person was a man, a woman or a teenager. Evaluate the use of this line for the bone. #lines(4, gap: 6.2mm)]
]
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([R² = 0.9: the line is right nine times out of ten.], [The best line goes through the most dots.], [R² near 1 shows that x causes y.], line-gap: 7.2mm, gap: 1.2em)
    M("B2.1.1")[In Java: `int slope = 120 / 50;` \ In Python: `slope = 120 // 50` \ What does `slope` hold? #blank(w: 16mm)]
    v(1mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[“Two knocks belong to nobody,” you read out. \ “I know him,” says the Auntie. “He lives above me.”]
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.4pt)
    list(
      [“Explain the slope” wants the number, both columns and their units.],
      [How far can you rely on a line? Look first at the smallest and the largest x that were measured.],
      [R² compares with the mean. Say that word.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(0.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })
#v(1fr)
#next-door-line[One more sound tonight. Who made it?]
]

#let key = keyplan(
  intro: [What each question changes, what it keeps, and what the learner must do.],
  doors-note: [The other seven open along this level.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the guess, the worked example, Landing 1.
      + Lesson 2: Landing 2 and question 7.
      + Homework: questions 8 to 10, and one door.
      + Next lesson, 25 minutes: Landing 4.
    ]
    kp([Jio a friend], [a duel with rulers])[Put five dots on squared paper. Each of you lays a line and adds up its squared errors. The smaller sum wins. Then each moves one dot to spoil the other’s line.]
    kp([By hand], [where the #D.line.at(0) comes from])[Multiply each y by how far its x lies from the mean of x, add up, and divide by the sum of the squares of these distances. For the five nights they are −4, −2, 0, 2 and 4. The line goes through the point of the two means.]
    kp([Also can], [more than one right answer])[Many sets of five numbers are right at door 3. The site works out the slope of each. In question 11(f) the marks are for both sides and a judgement that follows.]
    kp([Two speeds], [same flat])[*More time:* in question 8, give the line “the line says”. \ *Flying:* a sixth night joins, and the computer’s line stays as it is. What do you know about its dot?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
