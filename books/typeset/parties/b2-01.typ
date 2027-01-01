// Blk B2, floor 01: the block party, the mixed review of the floor (syllabus B2.1.1 to B2.1.4).
// The house rules, the listings and the calls come from ../gen/b2-01-party.json, which
// ../../code/make_b2_01_party_data.py writes by running the code. Answers are not kept here.
// No question says which flat it comes from: the door numbers of this floor stand only beside the windows.
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("B2.1")
#let D = json("../gen/b2-01-party.json")
#let c = P.colour
#let size = 7.6pt
#let k(s) = box(raw(s))
// a call as the program gets it, between its quote marks
#let call(s) = box(raw("check(\"" + s + "\")"))
#let soft(body) = text(size: 8.6pt, fill: soft-ink, body)
#let boxes = P.questions.fold(0, (n, x) => n + x.boxes.sl)
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")

// ---------- the house rules: five columns and their balls ----------
#let rules() = block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, breakable: false, {
  block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond([HOUSE RULES#sep;#D.balls BALLS], weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  block(width: 100%, inset: (x: 7pt, top: 5pt, bottom: 4.5pt), above: 0pt, {
    grid(columns: (1fr,) * 5, column-gutter: 1.6mm, row-gutter: 1.1mm, align: center + horizon,
      ..D.columns.map(x => box(width: 100%, height: 8.6mm, radius: 1.6mm, fill: c.deep, align(center + horizon, text(font: "Fira Sans", weight: 800, size: 16pt, fill: white, x.letter)))),
      ..D.columns.map(x => text(font: "Fira Sans", stretch: 75%, size: 8pt)[#x.low to #x.high]))
    v(-0.8mm)
    set par(leading: 0.45em)
    text(size: 8.8pt)[The number of a ball gives its letter. A call is the letter, then the number, with no space: #k("N34")]
  })
})

// ---------- question 1: a call, and the same call with one character changed ----------
#let pair(p) = {
  align(center, [#text(fill: soft-ink, k(p.at(0))) #h(0.6mm) #text(size: 8pt, fill: concrete, sym.arrow.r) #h(0.6mm) #text(weight: 700, k(p.at(1)))])
  v(-2.2mm)
  align(center, box(width: 25mm, height: 6mm, stroke: (bottom: 0.7pt + ink)))
}
#let stop-row(which) = grid(columns: (19mm, auto, auto, 1fr), column-gutter: 1.6mm, align: (left + bottom, left + bottom, left + bottom, left + bottom),
  soft[the #which:], [line], count-box(w: 10mm), box(width: 100%, height: 6.6mm, stroke: (bottom: 0.7pt + ink)))

// On these two pages the letter O and the zero must not be taken for each other: a zero in code has a stroke.
// The plan says so (slashed_zero), and the page on the site reads the same line of the plan.
#let pages = party-pages[
#show raw: set text(features: if P.at("slashed_zero", default: false) { ("zero",) } else { () })
#title-block()
#grid(columns: (1fr, 71mm), column-gutter: 7mm, align: (left + horizon, left + top),
  [*Bingo night at the void deck. Uncle calls each ball, the typist at the block's laptop types what she hears, and auntie plays six cards at once.* The questions come from all the flats of this floor, in no order, and none of them says which flat it is from. Working that out is part of the question.],
  rules())
#v(-1.2mm)
#grid(columns: (75mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  listing(D.py_bingo, lang: "python", title: "the laptop's program in Python", size: 7.4pt),
  listing(D.jv_bingo, lang: "java", title: "in Java", size: 7.4pt))

#Q(1)[
  For each call on the left, `check` gives `True`: the letter fits the number. On the right, one character is different. In the fourth pair it is the letter O. On these pages a zero has a stroke: #k("0")
  #part("a", m: 2)[Write what `check` gives for the call on the right: `True`, `False`, or _stops_ for an exception.]
  #v(0.8mm)
  #block(breakable: false, above: 0pt, below: 0.5em, pad(left: 6mm, grid(columns: (1fr,) * 5, column-gutter: 2mm, ..D.pairs.map(pair))))
  #part("b", m: 2)[Two of the five stop the program. For each, in the order of the row above, write the line where the program stops and say what that line cannot do. The line has the same number in Java.
    #v(-1.6mm)
    #stop-row("first")
    #v(-1.4mm)
    #stop-row("second")]
]

#Q(2)[
  The gecko changed line 2 before the party. A test of balls #D.tests.slice(0, -1).map(str).join(", ") and #D.tests.last() gave three right letters.
  #block(above: 0.55em, below: 0.6em, pad(left: 6mm)[#soft[Python, line 2] #h(1.5mm) #k(D.gecko_py) #h(7mm) #soft[Java, line 2] #h(1.5mm) #k(D.gecko_jv)])
  #part("a", m: 1)[The first ball that gets a wrong letter is #count-box() #h(3mm) The program says #blank(w: 9mm) #h(1mm) The rules say #blank(w: 9mm)]
  #part("b", m: 1)[How many of the #D.balls balls get a wrong letter with no error message? #h(2mm) #count-box()]
  #part("c", m: 1)[One ball stops the program: ball #count-box() #h(3mm) #k("\"BINGO\"") has no character at position #blank(w: 9mm)]
  #part("d", m: 1)[Why did the test not catch the gecko's line? Name one ball that would have caught it. #lines(1, gap: 6.4mm)]
]

#Q(3)[
  The two listings do the same jobs, and still the two languages do not treat them alike.
  #part("a", m: 2)[Line 2 has two slashes in Python and one in Java. For ball #D.slash_ball, state what #k("(" + str(D.slash_ball) + " - 1) / 15") gives in Java #blank(w: 12mm) and in Python #blank(w: 12mm) \ With one slash, Python's line 2 gives no letter. State what it does, and why. #lines(1, gap: 6.4mm)]
  #part("b", m: 1)[#call(D.space_call) has a space after its letter. It gives in Python #blank(w: 18mm) and in Java #blank(w: 18mm)]
]

#page-end()
#Q(4)[
  The typist often hits the letter O for a zero, and #call(D.slip) stops the program. Zhng `check` so that it reads #k(D.slip) as #k(D.slip_meant). Java has the same word, `replace`, and it does the same job.
  #part("a", m: 1)[A first try puts a new line before line 5: #h(1mm) #k(D.tries_py.at(0)) #h(1mm) The call still stops. Why? #lines(1, gap: 6.4mm)]
  #part("b", m: 2)[A second try: #h(1mm) #k(D.tries_py.at(1)) #h(1mm) Now #call(D.slip) gives `True`. \ But #count-box() of the #D.balls balls now get `False` when they are typed right. Which balls, and why? #lines(1, gap: 6.4mm)
    #v(-1.2mm)
    The typist tested this try with #k(D.slip) only. Name one call that her test needed as well. #blank(w: 18mm)]
  #part("c", m: 1)[Write line 5 again, with no new line before it, so that #k(D.slip) is read as ball #D.slip_meant.slice(1) and no call that is typed right gets `False`. #h(2mm) #box(width: 1fr, height: 6.6mm, stroke: (bottom: 0.7pt + ink))]
]

#Q(5)[
  At the end of the night, `count` says how many calls were good. It uses `check` from the first page.
  #v(0.5mm)
  #grid(columns: (69mm, 86mm), column-gutter: 1fr,
    listing(D.py_night, lang: "python", title: "the count in Python", size: 7.2pt),
    listing(D.jv_night, lang: "java", title: "the count in Java", size: 7.2pt))
  #v(-1.6mm)
  #soft[Lines 1 to 8 do the same jobs. In Java, `main` makes the call of the Python's line 13 and then prints `good`.]
  #part("a", m: 2)[Trace the call #k("count([" + D.calls.map(x => "\"" + x + "\"").join(", ") + "])") \ State what the screen shows during the call #blank(w: 26mm) and what `count` returns #h(1mm) #count-box()]
  #part("b", m: 2)[State what the last line of the program prints #blank(w: 12mm) #h(1mm) Explain why, with lines 1 and 4. #lines(2, gap: 6.4mm)]
  #part("c", m: 1)[The list now ends with #k("\"" + D.late_call + "\""). Explain why the program stops, although it has a handler. #lines(1, gap: 6.4mm)]
]

#sec([Double confirm], [check yourself], note: [Do this before you look at the answers.])
#grid(columns: (1fr, 85mm, 19mm), column-gutter: 5mm, align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. The #in-words.at(boxes) boxes make *#P.box_totals.sl*. A different total means a bug in a box. Find it before the gecko does.],
  {
    windows(w: 9.6mm, h: 8.4mm, gap: 2mm)
    v(-1.2mm)
    set par(leading: 0.5em)
    text(size: 8.6pt, fill: soft-ink)[Then mark the rest on the site. It says which flat each question came from. Colour a window when the questions from that flat are right.]
  },
  {
    qr(width: 15mm)
    v(-2mm)
    set par(leading: 0.45em)
    site-page(P.code, text(size: 8pt)[door code \ #text(font: "Fira Mono", weight: 700, size: 8.4pt, P.door)])
  })
#v(1fr)
#next-floor[One floor up, one name holds many values.]
]

#let key = key(
  intro: [The party is the mixed review of the floor. Its questions come in no order, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of the floor, with the flat pages closed. Choosing the idea is part of each question.
      + Learners add up their boxes with a thick edge before any marking. The total checks them without showing an answer.
    ],
    kp([Why mixed], [a larger trial])[In one trial, each of 54 Grade 7 mathematics classes was assigned at random to practise four kinds of problem mixed with other kinds, or in blocks. On a test one month later, not announced, the mean score was 61 per cent in the mixed classes and 38 per cent in the others. The trial was in mathematics.],
    kp([New here], [Q1 and Q4])[Question 1 asks where the program stops. Let learners run the call afterwards and read Python's message from its last line up. Question 4 asks for a test after an upgrade: what worked before, beside what is new. A story for afterwards: Base 32, a way of writing numbers with letters, has no I, L, O or U, and reads a typed O as a zero.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts on the pages.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
