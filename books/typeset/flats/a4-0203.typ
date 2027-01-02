// Blk 4 #02-03: Dimensionality reduction. Its plan is blueprint/maps/a4-0203.json. The field, the two boxes, the rows of
// chance and the swan come from code/make_a4_0203_data.py, which reads the rows of Blk 4 (code/knocks.json).
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.2.3")
#let D = json("../gen/a4-0203.json")
#let c = F.colour

#let num(n) = if calc.abs(n) >= 1000 { let s = str(n); let k = calc.rem(s.len(), 3); ((if k > 0 { (s.slice(0, k),) } else { () }) + range(k, s.len(), step: 3).map(i => s.slice(i, i + 3))).join(",") } else { str(n) }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// a line to write on, a little closer than in the flats with more pages
#let ln(n, gap: 6.4mm) = lines(n, gap: gap)
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }

// ---------- the field of the worked example: the twelve sounds in two columns, and under it the same sounds in one ----------
#let field(u: 3.5) = {
  let w = u * 10
  let left-of = 5.4
  let faint = 0.5pt + rule-grey
  let sound(x, y, r: 0.95) = place(top + left, dx: (x - r) * 1mm, dy: (y - r) * 1mm, circle(radius: r * 1mm, fill: ink))
  let word(x, y, body, at: center) = place(top + left, dx: (x - 20) * 1mm, dy: y * 1mm, box(width: 40mm, height: 3mm, align(at + horizon, body)))
  let small(t) = text(font: "Fira Sans", stretch: 75%, weight: 600, size: 7.6pt, top-edge: "cap-height", bottom-edge: "baseline", t)
  let squares(rows) = {
    for i in range(1, 10) { place(top + left, dx: i * u * 1mm, line(angle: 90deg, length: rows * u * 1mm, stroke: faint)) }
    for i in range(1, rows) { place(top + left, dy: i * u * 1mm, line(length: w * 1mm, stroke: faint)) }
  }
  box(width: (left-of + w + 0.4) * 1mm, height: (w + 4.6 + u + 0.4) * 1mm, {
    place(top + left, dx: left-of * 1mm, box(width: w * 1mm, height: w * 1mm, {
      for (x, y) in D.field { place(top + left, dx: x * u * 1mm, dy: (9 - y) * u * 1mm, rect(width: u * 1mm, height: u * 1mm, fill: c.tint)) }
      squares(10)
      for (x, y) in D.field { sound((x + 0.5) * u, (9.5 - y) * u) }
      place(top + left, rect(width: w * 1mm, height: w * 1mm, stroke: 0.9pt + ink))
    }))
    // the gap at the left: its least and its largest value, and what it is
    place(top + left, dx: 0mm, dy: (w - 3) * 1mm, box(width: (left-of - 1) * 1mm, height: 3mm, align(right + horizon, small[#D.ends.gap.at(0)])))
    place(top + left, dx: 0mm, dy: 0mm, box(width: (left-of - 1) * 1mm, height: 3mm, align(right + horizon, small[#D.ends.gap.at(1)])))
    place(top + left, dx: 0.6mm, dy: (w / 2 - 15) * 1mm, box(width: 3.6mm, height: 30mm, align(center + horizon, rotate(-90deg, reflow: true, small[gap, in ten steps →]))))
    // the knocks between the field and the strip
    place(top + left, dx: left-of * 1mm, dy: (w + 0.8) * 1mm, box(width: w * 1mm, height: 3mm, {
      place(left + horizon, small[#D.ends.knocks.at(0)])
      place(center + horizon, small[knocks, in ten steps →])
      place(right + horizon, small[#D.ends.knocks.at(1)])
    }))
    place(top + left, dx: left-of * 1mm, dy: (w + 4.6) * 1mm, box(width: w * 1mm, height: u * 1mm, {
      for (i, n) in D.strip.enumerate() { if n > 0 { place(top + left, dx: i * u * 1mm, rect(width: u * 1mm, height: u * 1mm, fill: c.tint)) } }
      squares(1)
      for (i, n) in D.strip.enumerate() {
        let at = ((), ((0.5, 0.5),), ((0.28, 0.28), (0.72, 0.72)), ((0.24, 0.24), (0.5, 0.5), (0.76, 0.76))).at(n)
        for (a, b) in at { sound((i + a) * u, b * u, r: if n == 1 { 0.95 } else { 0.62 }) }
      }
      place(top + left, rect(width: w * 1mm, height: u * 1mm, stroke: 0.9pt + ink))
    }))
  })
}

// ---------- a cell of a table with its head, and the two ways to fewer columns ----------
#let cell(head, v, gone: false, new: false) = box(width: 12mm, height: 10.4mm, {
  place(top + left, box(width: 12mm, height: 4.4mm, fill: if new { c.deep } else { pale }, stroke: 0.7pt + ink, align(center + horizon, cond(head, weight: 700, size: 7.4pt, fill: if new { white } else { ink }))))
  place(top + left, dy: 4.4mm, box(width: 12mm, height: 6mm, fill: white, stroke: 0.7pt + ink, align(center + horizon, text(weight: 600, size: 9.8pt, v))))
  if gone { place(top + left, line(start: (1mm, 9.6mm), end: (11mm, 0.8mm), stroke: 1.3pt + c.deep)) }
})
#let way(before, after, body, turn: false) = block(width: 100%, height: 24.4mm, radius: 3pt, fill: if turn { c.tint } else { white }, stroke: if turn { none } else { 0.9pt + ink }, inset: (x: 3mm, top: 2.2mm, bottom: 1.4mm), {
  grid(columns: (1fr, auto), align: (left + horizon, right + horizon),
    grid(columns: 6, align: horizon, ..before, h(1.2mm), text(size: 11pt, fill: c.deep)[→], h(1.2mm), after),
    if turn { box(width: 9mm, align(right, cond([YOUR \ TURN], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em))) })
  v(-1.6mm)
  set text(size: 9.3pt)
  set par(leading: 0.5em)
  body
})
#let (box-1, box-2) = D.two.rows

#let pages = flat-pages[
#opener(
  before: (("A4.2.2", [choosing columns]),),
  story: [On the site, lesson A4.2.3 looks for a lost friend.],
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    For each sound it could keep forty numbers, so forty columns in its table: the hour, the rain, the lift, the day of the week. “Give it everything,” says the Auntie, “then it must know.” But you two have climbed the stairs only twelve times, so you know the maker of only twelve sounds.
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) Cut the knocks into ten steps and the gap into ten steps. That makes a field of 100 squares. How many squares are there with six columns, each in ten steps? \ #pick[300] #h(9mm) #pick[10,000] #h(9mm) #pick[#num(D.squares)]]
    })],
  side: {
    v(1mm)
    cut-of((h: 42, lit: (3, 4, 5, 7, 9, 10, 12), suspects: ("auntie", "child", "ghost", "pipe", "pump", "lift", "chair", "mortar"), out: ("ghost",)))
  })
#sec([Like this], [one column more], note: [Each dot is a sound. The strip at the foot shows the knocks alone.])
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  field(),
  {
    ruled((31mm, 1fr, 30mm), ([columns], [squares], [squares with a sound]),
      ([*1:* knocks], [10], [#D.filled.one], [*2:* knocks and gap], [10 × 10 = 100], [#D.filled.two], [*6*], [10 × 10 × 10 × 10 × 10 × 10 = #num(D.squares)], [at most 12]), row-h: 5.6mm, size: 9.6pt)
    v(0.6mm)
    [Each column is one *dimension* of the field. Each new one makes the field ten times as large, and the twelve sounds stay twelve.

    With six columns nearly every square is empty: the data are *sparse*. Hardly any known sound lies near a new one. This is the *curse of dimensionality*.]
  })
#sec([Like this], [one column less])
A second box hangs beside Kaypoh. Both measure how loud a sound is. For the first sound they say #box-1.at(0) and #box-2.at(0), nearly the same. Making columns fewer is called *dimensionality reduction*. There are two ways:
#v(-0.8mm)
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  way((cell([box 1], str(box-1.at(0))), cell([box 2], str(box-2.at(0)), gone: true)), cell([box 1], str(box-1.at(0))), [*Leave one out.* Keep box 1, and delete the other column.]),
  way((cell([box 1], str(box-1.at(0))), cell([box 2], str(box-2.at(0)))), cell([joined], str(D.two.first), new: true), [*Join them.* The new column is the middle of both.]),
  way((cell([box 1], str(box-1.at(1))), cell([box 2], str(box-2.at(1)))), cell([joined], [], new: true), [What can it no longer tell? \ #box(width: 1fr, height: 4.7mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))], turn: true))

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1.24fr, 0.96fr), column-gutter: 4mm,
  ..(
    ([Each new column makes the field many times larger.], [It then takes many times as many rows to fill it as before.]),
    ([With too many columns], [a model learns chance by heart (overfitting), distances say less, work and memory grow, and nobody can draw the field.]),
    ([To make columns fewer,], [leave some out, or join some into a new one. Either way something can be lost.]),
  ).map(((a, b)) => block(width: 100%, height: 17.8mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 4.6pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9pt); #set par(leading: 0.48em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Kaypoh gets a third column, also in ten steps: how loud a sound is.
  #part("a", m: 1)[How many squares does the field have now? They are small cubes now. #blank(w: 22mm)]
  #part("b", m: 1)[In the worked example twelve sounds fill 12 of 100 squares. At least how many sounds do you need to fill the same share now? #blank(w: 15mm)]
  #part("c", m: 1)[Each of these sounds needs a visit of 15 minutes. How many hours is that? #blank(w: 15mm)]
  #part("d", m: 1)[“Write only loud or not loud,” says the Auntie. How many squares are there then? #blank(w: 13mm)]
]
#Q(2, parts: true)[
  #place(top + right, dx: 9mm, dy: 1mm, block(width: 62mm, ruled((16mm, 1fr, 1fr, 1.2fr), ([sound], [box 1], [box 2], [joined]),
    ("1st", "2nd", "3rd", "4th", "5th").enumerate().map(((i, n)) => (n, [#box-1.at(i)], [#box-2.at(i)], if i == 0 { [#D.two.first] } else { [] })).flatten(), lefts: (), row-h: 6mm, size: 9.6pt)))
  #block(width: 100% - 66mm)[
    Both boxes measure the same five sounds. The joined column is the middle of both.
    #part("a", m: 1)[Fill the last column.]
    #part("b", m: 1)[Keep box 1, and use its number for box 2 as well. By how much is that wrong at most? #blank(w: 13mm)]
    #part("c", m: 1)[Keep the joined number, and use it for both boxes. By how much is that wrong at most? #blank(w: 13mm)]
  ]
  #part("d", m: 1)[How far is each number from #D.two.mean, the mean of its column? Square this, and add up. This *spread* is #D.two.spread for each box. For the joined column it is #blank(w: 13mm), and that is #blank(w: 13mm) % of #D.two.spread.]
]

#land(2)
#Q(3, parts: true)[
  The columns of both boxes are deleted. Only the joined one is left, and for one sound it says 51.
  #part("a", m: 1)[Two different pairs that the boxes may have said: #blank(w: 10mm) and #blank(w: 10mm), or #blank(w: 10mm) and #blank(w: 10mm)]
  #part("b", m: 1)[To work out both boxes again, you must keep one more number: #rest]
  #part("c", m: 1)[How many columns have you saved then? #blank(w: 16mm)]
]
#Q(4, parts: true)[
  A program fills twelve rows and a new one with numbers by chance. Then it measures how far the new one is from each of the twelve, as on a map with one direction for each column.
  #block(above: 0.6em, below: 0.6em, ruled((1fr,) + (15mm,) * 4, ([columns], ..D.chance.map(x => num(x.at(0)))), ([The farthest row is so many times as far away as the nearest:], ..D.chance.map(x => [#x.at(1)])), row-h: 6mm, size: 9.6pt))
  #part("a", m: 1)[What does the last number say about the twelve rows? #ln(1)]
  #part("b", m: 1)[Kaypoh gives a new sound the maker of the nearest one that it knows. Why is this a bad idea with 1,000 such columns? #ln(1)]
  #part("c", m: 1)[“Put in 98 columns of chance. They do no harm.” What do they do to knocks and gap? #ln(1)]
]

#page-end()
#land(3)
#Q(5, parts: true)[
  In a year group of 320 pupils, everybody fills in the same sheet of questions, each with yes or no. Whoever gives the same answers as you is your twin.
  #part("a", m: 1)[Five questions: #blank(w: 13mm) ways to fill in the sheet, and on average #blank(w: 13mm) pupils for each way.]
  #part("b", m: 1)[Ten questions: #blank(w: 13mm) ways, and at least #blank(w: 13mm) of them that nobody uses.]
  #part("c", m: 1)[An app wants to guess from your twins what you like. What goes wrong with twenty questions? #ln(1)]
]
#Q(6, parts: true)[
  #place(top + right, dx: 9mm, dy: 0mm, block(width: 80mm, ruled((1fr, 1.2fr, 1fr, 1fr), ([minutes], [water in the tray \ in litres], [ice left \ in kg], [photos \ taken]),
    range(5).map(i => ("minutes", "water", "ice", "photos").map(k => [#D.swan.at(k).at(i)])).flatten(), lefts: (), row-h: 5mm, size: 9.6pt)))
  #block(width: 100% - 76mm)[A swan of ice stands on a buffet and melts. Every half hour somebody notes four numbers.

    Take two columns at a time. Can one of them go, because the other one tells it? Give a reason.]
  #v(8.7mm)
  #let row(l, a, b) = part(l, m: 1)[#box(width: 42mm)[#a and #b] #pick[can] #h(3mm) #pick[cannot] #h(3mm) because #rest]
  #row("a", [minutes], [water])
  #row("b", [water], [ice left])
  #row("c", [water], [photos])
]
#Q(7, parts: true)[
  Somebody has measured 200 fonts: how thick, how wide, how round, and so on, twelve numbers for each. A program joins the twelve columns into two new ones. With these two it draws a map, and fonts that look alike lie close together.
  #part("a", m: 1)[Why does the program make two columns, and not three or four? #ln(1)]
  #part("b", m: 2)[“Just keep thick and wide, and leave out the other ten.” Like that also can? Name one thing that gets better, and one that gets worse. #ln(2)]
]
#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    chute([Six columns are three times as much as two.], [One column more costs a little memory, and that is all.], [Joined columns lose nothing.])
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.2.2")[A 2D array holds 12 sounds with 40 numbers each. What is the index of its last number, in Python or Java?][ #ln(1)]
    M("A1.1.8")[A file is packed, and later every bit comes back as it was. Which kind of compression is this? Is a joined column like that?][#ln(1)]
  })
#v(1.5mm)
#notice([Relak one corner], turn: 0.3deg, fill: c.tint)[“Forty columns for one knock,” says the Auntie. “My curry has two: enough, and not enough.”]

#page-end()
#land(4)
#Q(8, parts: true)[
  A dancer wears twenty white dots. At the highest point of a jump, cameras record three numbers for each dot: left and right, forward and back, up and down. This makes one row of a table. A model is to learn six kinds of jump from forty jumps.
  #part("a", m: 1)[Calculate the number of columns, without the one for the kind of jump. #blank(w: 20mm)]
  #part("b", m: 4)[Explain *two* problems of so many columns with forty rows. #ln(4)]
  #part("c", m: 2)[One dot is on the left wrist, and one on the back of the left hand. Describe *two* ways to get fewer columns from these two dots. #ln(2)]
  #part("d", m: 2)[A program makes five new columns from the whole table, and they keep 92% of the spread. A trainer wants to tell the dancer what to do better. Evaluate whether the five columns help. #ln(2)]
]
#sec([Knock next door], [other points of view], note: [Knock on at least one door.])
#K(1)[#block(width: 100%, above: 0pt, below: 0.5em, grid(columns: (1fr, 76mm), column-gutter: 6mm, align: (left + top, left + top),
  [A chip has 1,200 bytes for sounds. Each number takes one byte, and so does the maker. To compare a new sound with all of these, it works out one difference for each number.],
  ruled((1fr, 25mm, 25mm), ([], [sounds that fit], [differences]), ([2 columns], [], [], [39 columns], [], []), row-h: 6.2mm, size: 9.6pt)))
  Which of the two tables do you choose, and why? #box(width: 76mm, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))]
#K(8)[“More data is always better.” Can or not, for Kaypoh and its twelve sounds?][ \ 200 more sounds with their makers: #rest \ 200 more columns for the twelve sounds: #rest \ Write the sentence again so that it is true. #rest]
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- Name the trouble, and say what it does in this case. “Curse of dimensionality” alone earns one mark.
     - “95% of the spread is left” does not mean “right 95 times in 100”.
     - *Evaluate* wants both sides: what helps, what does not.]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.2mm)
    grid(columns: (1fr, auto, auto), column-gutter: 3mm, align: (left + horizon, center + horizon, center + horizon),
      text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. \ #v(0.4mm) Date #blank(w: 20mm)],
      window(F.no, w: 12mm, h: 9.6mm), chop(F.code, r: 8.6mm))
  })
#v(1fr)
#next-door-line[A tailor’s tin of buttons, and the table that belongs to it.]
]

#let key = keyplan(
  doors-note: [The other eight open on this level and on Level 3.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 40 minutes: the twins (below), the guess, both examples, questions 1 to 4.
      + Homework: questions 5 to 7, and one door.
      + Next lesson, 15 minutes: question 8.
    ]
    kp([Jio a friend], [before the guess])[Ask the class five questions that everybody answers with yes or no, such as “Do you eat durian?” Who has given the same five answers as you? Then ask five more.]
    kp([Also can], [more than one right answer])[Questions 3(a), 3(b), 7(b) and 8(b). At the doors, the marks are for the reason.]
    kp([Two speeds], [same flat])[*More time:* lay twelve counters on a sheet of 10 × 10 squares. A third column means more such sheets. \ *Flying:* why does nobody take the middle of knocks and loudness? What has to happen to them first?]
    kp([A word on words], [“spread”])[Our spread is the variance times the number of values. For two columns like these, the method that most programs use finds the same new column as the middle, only on another scale.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
