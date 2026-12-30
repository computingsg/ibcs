// Blk B2 #03-02: selection. Its plan is blueprint/maps/b2-0302.json, and its listings, its chains of tests and
// its tables come from code/make_b2_0302_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.3.2", compact: true)
#let D = json("../gen/b2-0302.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ha(x) = hand(size: 9.6pt, str(x))
#let pupil(p) = [a #p.at(0) of #p.at(1)]

// ---------- the pictures ----------
// The table as a ruler: every count from 29 to 45 with its band. The worked count has a thick edge.
#let band-runs = {
  let runs = ()
  let grade = none
  let n = 0
  for cell in D.ruler {
    if cell.grade == grade { n += 1 } else {
      if grade != none { runs.push((grade, n)) }
      grade = cell.grade
      n = 1
    }
  }
  runs.push((grade, n))
  runs
}
#let ruler = block(width: 100%, above: 0.7em, below: 0.6em, breakable: false,
  grid(columns: (1fr,) * D.ruler.len(), rows: (4.4mm, 6.2mm), column-gutter: 0.5mm,
    ..band-runs.map(((g, n)) => grid.cell(colspan: n, align: center + bottom, inset: (bottom: 1.4pt),
      if g == D.other { text(size: 7.4pt, fill: soft-ink)[no grade] } else { cond([GRADE #g], weight: 700, size: 7.4pt, fill: c.deep, track: 0.06em) })),
    ..D.ruler.map(cell => grid.cell(align: center + horizon,
      fill: if cell.grade == D.other { pale } else if cell.grade in ("A", "C", "E") { c.tint } else { white },
      stroke: if cell.n == D.count { 1.6pt + c.deep } else { 0.5pt + rule-grey },
      text(font: "Fira Mono", size: 8.2pt, weight: if cell.n == D.count { 700 } else { 400 }, str(cell.n))))))

// A chain as a row of gates: each gate shows its test and the grade behind it. A count walks from the left and takes
// the first gate that opens. With a film, each gate says what happened to the worked count.
#let gate(test, grade, state: none, size: 7.6pt) = block(width: 100%, radius: 2.4pt, inset: (x: 2pt, top: 3.2pt, bottom: 3pt),
  stroke: if state == "true" { 1.4pt + c.deep } else { 0.7pt + if state == "skip" { rule-grey } else { ink } },
  fill: if state == "true" { c.tint } else { white },
  align(center, {
    set par(leading: 0.42em)
    text(font: "Fira Mono", size: size, fill: if state == "skip" { concrete } else { ink }, test)
    linebreak()
    text(font: "Fira Sans", weight: 700, size: 9.6pt, fill: if state == "skip" { concrete } else { ink }, grade)
  }))
#let gates(chain, other, name: "situps", film: none, size: 7.6pt) = block(width: 100%, above: 0.5em, below: 0.4em, breakable: false, {
  let state(i) = if film == none { none } else if not film.at(i).asked { "skip" } else if film.at(i).at("true") { "true" } else { "false" }
  let said(i) = if not film.at(i).asked { [not asked] } else if film.at(i).at("true") { [*true:* stop here] } else { [false: go on] }
  grid(columns: (1fr,) * chain.len() + (0.62fr,), column-gutter: 1.6mm, row-gutter: 1mm,
    ..chain.enumerate().map(((i, g)) => gate(name + " " + g.op + " " + g.n, g.grade, state: state(i), size: size)),
    gate("else", other, state: if film == none { none } else { "skip" }, size: size),
    ..if film == none { () } else {
      chain.enumerate().map(((i, g)) => align(center, text(size: 7.8pt, fill: if film.at(i).asked { ink } else { concrete }, said(i)))) + (align(center, text(size: 7.8pt, fill: concrete)[not reached]),)
    })
})
#let chain-label(body) = {
  set par(leading: 0.4em)
  cond(body, weight: 700, size: 7pt, fill: c.deep, track: 0.06em)
}

#assert(D.count == 38 and D.shown == "38 C", message: "the worked count is 38, and the page says that both programs print 38 C")
#assert(D.pupils == (("girl", 16), ("boy", 14), ("boy", 15), ("boy", 17), ("girl", 14)), message: "question 6 and the third guess name these pupils")
#assert(D.cases == (("boy", 14), ("girl", 16)), message: "question 7 names these pupils")
#assert(D.six == ("A", "A", "B", "B", "C", "D"), message: "question 11 names these six grades")
#let pages = flat-pages[
#opener(
  before: (("B2.1.1", [variables]), ("B2.3.1", [sequence])),
  story: [The site prices cinema tickets by age, card and day, in lesson B2.3.2.],
  agak: [Once a year, pupils take a fitness test with six stations. One station is sit-ups: as many as you can in one minute. A table turns the count into a grade from A to E. Each age has its own table, and so have girls and boys. This flat uses the table for boys aged 16.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 6.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) A boy does 31 sit-ups. How many tests does the program below ask before it knows his grade?], blank(w: 14mm),
        [(b) The gecko changes one word in four places. What grade does the best pupil in the school get now?], blank(w: 14mm),
        [(c) Boys aged 15 and above do pull-ups. Of a girl of 16, a boy of 14 and a boy of 15, how many go to the pull-up bar?], blank(w: 14mm))
    })])

#sec([Like this], [one count, five tests], note: [The thick box is the count of the worked example.])
A boy does #D.count sit-ups. The table is a ruler with five cuts, and the program asks one test for each cut, from the top.
#ruler
#grid(columns: (62mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py_situps, lang: "python", title: "Python", size: 7.2pt, tags: ("2": 1, "4": 2, "12": 3)),
  listing(D.jv_situps, lang: "java", title: "Java", size: 7.2pt, tags: ("3": 1, "5": 2, "13": 3)))
#v(-1.6mm)
#small-note[Both print #k(D.shown). Java's lines are not numbered like Python's, so this flat names a test by its words and never by its line. Each test is a gate. The count walks along the gates and takes the first one that opens:]
#gates(D.chain, D.other, film: D.film)
#tint-note([Your turn])[Another boy does 36 sit-ups. The program asks #blank(w: 9mm) tests, and prints #blank(w: 9mm) #blank(w: 9mm).]

#page-end()
#sec([Die die must know], [three facts and five words], note: [The numbers are the ones beside the listings.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [The first true test wins.], [Its branch runs, and every test below it is skipped.]),
    (2, [A test leans on the tests above.], [#k("situps >= 40") is asked only when #k("situps > 42") was false.]),
    (3, [`else` has no test.], [It takes every count that is left: 30, and 0, and −7 too.]),
  ).map(((n, a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))
#block(width: 100%, above: 0.8em, below: 0.7em, {
  set text(size: 9.4pt)
  table(columns: (31mm, 19mm, 1fr, 6mm, 33mm, 19mm, 1fr), align: left + horizon, inset: (x: 4pt, y: 3.2pt),
    stroke: (x, y) => if x == 3 { none } else { (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }) },
    ..thead([to say], [Python], [Java]), [], ..thead([to say], [Python], [Java]),
    [one more test], k("elif"), k("else if"), [], [both must be true], k("a and b"), k("a && b"),
    [the opposite], k("not a"), k("!a"), [], [one is enough], k("a or b"), k("a || b"),
    [equal, not equal], [#k("==") #h(2mm) #k("!=")], [the same, for numbers], [], [at least, at most], [#k(">=") #h(2mm) #k("<=")], [the same])
})

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Four more boys take the test. For each count, follow the program from its first test.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((24mm, 30mm, 1fr, 34mm), ([sit-ups], [tests asked], [the first true test], [it prints]),
      ([#D.count], ha(D.film.filter(s => s.asked).len()), hand(size: 9.6pt)[situps >= 37], hand(size: 9.6pt, D.shown),
       [43], [], [], [], [42], [], [], [], [31], [], [], [], [30], [], [], []), row-h: 6.1mm, first: center)
  })
  #part("a", m: 2)[Fill in the four empty rows. Write the word “none” where no test is true.]
  #part("b", m: 1)[42 and 43 are one sit-up apart. Which test gives them different grades? #blank(w: 36mm)]
]
#Q(2, parts: true)[
  A is for more than 42 sit-ups, a whole number. Four pupils write the first test in four ways.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 24mm, 24mm, 52mm), ([the first test], [same grades], [not the same], [a count that gets the wrong grade]),
      (k("situps > 42"), hand(size: 9.6pt)[✓], [], hand(size: 9.6pt)[none],
       k("situps >= 43"), tick-box, tick-box, [],
       k("situps >= 42"), tick-box, tick-box, [],
       k("situps > 43"), tick-box, tick-box, []), row-h: 5.9mm)
  })
  #part("a", m: 2)[Tick one box in each row. Where the grades are not the same, write a count that shows it.]
  #part("b", m: 1)[A stopwatch shows hundredths of a second. Are #k("time > 10.2") and #k("time >= 10.3") the same test for its times? #blank(w: 12mm) #h(2mm) A time that shows it: #blank(w: 16mm)]
]
#Q(3, parts: true)[
  The gecko changes every `elif` to `if`, in four places. In Java it takes out each `else` that stands before an `if`. The last `else` stays where it is. The program still runs.
  #part("a", m: 2)[For the best in the school it prints #k("45") #blank(w: 12mm). It also prints #k("38") #blank(w: 12mm) and #k("30") #blank(w: 12mm).]
  #part("b", m: 1)[Now every `if` is asked. Which true test decides the grade, the first or the last? #blank(w: 18mm)]
  #part("c", m: 1)[For a count of 45, the printed program asks 1 test. The gecko's program asks #blank(w: 9mm).]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  Two tests change places, each with its branch. Nothing else changes.
  #gates(D.turned, D.other)
  #part("a", m: 2)[This program prints #k("38") #blank(w: 12mm), #k("35") #blank(w: 12mm) and #k("41") #blank(w: 12mm).]
  #part("b", m: 1)[Which grade can no boy ever get from this program? #blank(w: 9mm)]
]
#Q(5, parts: true)[
  #grid(columns: (76mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_long.slice(1), lang: "python", title: "Python, the first six lines of the chain", size: 7.2pt),
    [Another pupil writes both ends of every band into its test, down to grade E. The grades come out the same. \ Zhng it: make the chain shorter, and safer to change.])
  #part("a", m: 1)[In the test for B, which half is always true by the time the test is asked? #blank(w: 34mm)]
  #part("b", m: 1)[It is always true there, because the test #blank(w: 34mm) was false.]
  #part("c", m: 1)[Next year B starts at 41. This chain needs #blank(w: 9mm) changes, and the short chain needs #blank(w: 9mm).]
]
#Q(6, parts: true)[
  Boys aged 15 and above do pull-ups. Everyone else does inclined pull-ups, with the feet on the ground. A program holds `boy`, which is true or false, and `age`. Its test is #k("boy and age >= 15").
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 6mm, align: (left + top, left + top),
      ruled((1fr, 14mm, 16mm), ([to the pull-up bar?], [can], [cannot]), D.pupils.slice(0, 3).map(p => (pupil(p), tick-box, tick-box)).flatten(), row-h: 5.6mm),
      ruled((1fr, 14mm, 16mm), ([to the pull-up bar?], [can], [cannot]), D.pupils.slice(3).map(p => (pupil(p), tick-box, tick-box)).flatten(), row-h: 5.6mm))
  })
  #part("a", m: 2)[Tick one box for each of the five pupils.]
  #part("b", m: 1)[A classmate writes `or` in place of `and`. How many of the five go to the pull-up bar now? #blank(w: 9mm)]
  #part("c", m: 1)[The other bar's test is #k("not (boy and age >= 15)"). With no brackets: #k("not boy") #blank(w: 12mm) #k("age < 15")]
]
#Q(7, parts: true)[
  Two programs have the same five lines. In program 2, the last two lines are set in less.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, grid(columns: (55mm, 55mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + horizon),
    listing(D.py_nested_a, lang: "python", title: "Program 1", size: 7.2pt),
    listing(D.py_nested_b, lang: "python", title: "Program 2", size: 7.2pt),
    small-note[Write the word “nothing” where a program prints nothing. In Java, braces do the job of the spaces.]))
  #part("a", m: 2)[For #pupil(D.cases.at(0)), program 1 prints #blank(w: 22mm) and program 2 prints #blank(w: 22mm). \ For #pupil(D.cases.at(1)), program 1 prints #blank(w: 22mm) and program 2 prints #blank(w: 22mm).]
  #part("b", m: 1)[In Python, an `else` belongs to the `if` that it #blank(w: 40mm).]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  In the shuttle run a lower time is better: grade A is for less than 10.2 seconds. Two pupils write a chain for `time`. Their chains give the same grade for every time with one decimal place.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, grid(columns: (17mm, 1fr), row-gutter: 1.6mm, align: (left + horizon, left + horizon),
    chain-label([CHAIN 1 \ BEST FIRST]), gates(D.chain_p, D.other_p, name: "time", size: 7.2pt),
    chain-label([CHAIN 2 \ SLOWEST \ FIRST]), gates(D.chain_q, D.other_q, name: "time", size: 7.2pt)))
  #part("a", m: 1)[For a time of 10.4, chain 1 gives #blank(w: 12mm) and chain 2 gives #blank(w: 12mm).]
  #part("b", m: 1)[A stopwatch shows 10.35. Chain 1 gives #blank(w: 12mm) and chain 2 gives #blank(w: 12mm).]
  #part("c", m: 1)[The table has no row for 10.35. What should be done with such a time? #ln(1)]
]
#Q(9, parts: true)[
  In 2027, Labour Day falls on a Saturday and Youth Day on a Sunday. Each time, schools get the Monday after it off. A pupil's program for this rule prints #k("Monday off") for a Wednesday too.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, grid(columns: (68mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_monday, lang: "python", title: "Python", size: 7.6pt),
    [Python reads the test as \ #text(size: 8.6pt, k("(day == \"Saturday\") or \"Sunday\"")). \ A string that is not empty counts as true. Java refuses to compile a test like this.]))
  #part("a", m: 1)[Write the test as the pupil meant it. #blank(w: 78mm)]
  #part("b", m: 1)[The pupil's program gives a Monday off on #blank(w: 9mm) of the seven days. The mended one: #blank(w: 9mm)]
  #part("c", m: 1)[The pupil tested only Saturday and Sunday. What kind of test was missing? #ln(1)]
]
#Q(10)[
  Write each Python test in Java. Java compares two strings with #k(".equals()"): for example #k("day.equals(\"Sunday\")").
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (62mm, 1fr), rows: (auto,) + (6.1mm,) * 4, align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([Python], [Java]),
      k("boy and age >= 15"), hand(size: 9.6pt)[boy && age >= 15],
      k("not boy or age < 15"), [],
      k("40 <= situps <= 42"), [],
      k("grade != \"none\""), [])
  })
]

#sec([Jio a friend], [set your own question])
Make a table of four bands for something your class can count in a minute: star jumps, words typed, lines read. Write its three cuts. A friend writes the chain, and you test it on both sides of every cut.
#jio-box(q-lines: 2, a-lines: 2)

#page-end()
#land(4)
#Q(11, parts: true)[
  A pupil gets a grade at each of the six stations. Each grade earns points. The award depends on the pupil's lowest grade and on the total of the six.
  #block(width: 100%, above: 0.6em, below: 0.4em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (auto, 1fr), column-gutter: 10mm, align: (left + top, left + top),
      table(columns: (18mm,) + (9mm,) * 5 + (17mm,), align: center + horizon, inset: (x: 3pt, y: 3.2pt),
        stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
        ..thead([grade], ..D.points.keys().map(g => [#g]), [no grade]),
        [points], ..D.points.values().map(p => [#p]), [0]),
      table(columns: (17mm, 1fr, 1fr), align: (left + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 3.2pt),
        stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
        ..thead([award], [every grade at least], [total at least]),
        ..D.awards.map(a => ([*#a.award*], [#a.lowest], [#a.total])).flatten()))
  })
  #part("a", m: 2)[One pupil's six grades are #D.six.slice(0, -1).join(", ") and #D.six.last(). State the total #blank(w: 12mm), the points of the lowest grade #blank(w: 9mm), and the award #blank(w: 22mm).]
  #part("b", m: 4)[`lowest` holds the points of a pupil's lowest grade, and `total` holds the total. Construct code that outputs the award: Gold, Silver, Bronze or none. #v(0.6mm) #code-paper(rows: 9)]
  #part("c", m: 1)[Explain why your chain must test for Gold before it tests for Silver. #ln(1)]
  #part("d", m: 2)[A pupil's lowest grade is C. State two values of `total` that test the edge of Gold best, and the award expected for each. #ln(1)]
]

#sec([Knock next door], [other points of view], note: [The same test looks different from each flat. Knock on at least two doors.])
#K(4)[A teacher types 400 for a boy who did 40. What does the program on the first page print? #blank(w: 16mm) #h(1mm) Nobody does 400 sit-ups in a minute. Write a first test that catches a count that cannot be right, and say what the screen should tell the teacher.][#ln(2)]
#K(6)[A girl of 16 gets an A for more than 30 sit-ups, and a boy of 16 for more than 42. Is a table for each age, for girls and for boys, fairer than one table for all? Give a reason. And a boy with his arm in a cast cannot do pull-ups: the program gives him “none” and 0 points. What should it give?][#ln(2)]

#page-end()
#sec([Knock next door], [one more door])
#K(9)[Nobody can test every count. Still, the chain can change its answer only at its five cuts. So a tester tries both sides of each cut: 30 and 31, 33 and 34, 36 and 37, 39 and 40, 42 and 43. \ The program should print #k("36") #blank(w: 9mm) and #k("37") #blank(w: 9mm). Why are these ten counts enough, when sit-ups are whole numbers?][#ln(1)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([In a chain of `if` and `elif`, every true test runs its branch.], [An `else` needs a test of its own.], [The tests of a chain can stand in any order.])

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.2.3")[An AND gate has two inputs: 1 for “is a boy” and 0 for “is 15 or older”. Its output is #blank(w: 9mm). An OR gate with the same inputs gives #blank(w: 9mm).]
    v(1.2mm)
    M("B1.1.4")[In a flowchart, each test is a diamond with two ways out. How many diamonds does the chain of the first page need? #blank(w: 9mm)]
    v(1.2mm)
    M("B2.1.4")[A tester tries 45, 35 and 12 on the program of question 4. All three grades come out right. Write one count that shows its fault. #blank(w: 12mm)]
    v(1.2mm)
    M("B2.2.2")[The five cuts can live in a list: #k("[43, 40, 37, 34, 31]"). When the table changes next year, which is edited: the code or the data? #blank(w: 18mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.door, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
    v(3mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      A notice in the hall: “Your partner counts your sit-ups. A partner who counts 43 for a friend who did 39 will hold the feet of the whole class next week.”
    ]
  })

#sec([Lobang], [exam tips])
- In a trace of a chain, write every test that is asked, with true or false. Stop at the first true one.
- At an edge, test the value on each side of it, and say which grade each one should get.
- “The first true test wins” earns the mark for why the order matters. Add which test would catch the value too early.

#v(1fr)
#next-door-line[Next door: love letters, one tin at a time.]
]

#let key = keyplan(
  doors-note: [Doors 1, 3 and 8 opened at \#03-01. The other four open at \#03-03 and \#03-04.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the ruler, the gates, both listings, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 15 minutes.
    ]
    kp([Play it out], [before the listings])[Five pupils stand in a row as the gates, with cards: more than 42, at least 40, 37, 34 and 31. A sixth is the else. A pupil with a count walks along and stops at the first gate that says yes. Then two gates change places, as in question 4: which grade can nobody get?]
    kp([Two speeds], [same flat])[*More time:* walk three counts through the gates of the first page before question 1. \ *Flying:* in the long chain of question 5, change every #k("elif") to #k("if"). A count of 41 passes the test for B, and yet the program prints #k("41 none"). Find the line that does it. Then write the points of question 11 with #k("match") in Python and #k("switch") in Java.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.6pt, F.map.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ]))])
