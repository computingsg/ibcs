// Blk B2, floor 05: the block party. The floor has one flat, so this party is the mixed review of the whole
// block (syllabus B2.1 to B2.5). The capsule's lines and the listings come from ../gen/b2-05-party.json, which
// ../../code/make_b2_05_party_data.py writes by running the code. Answers are not kept here.
// No question says which flat it comes from: the floors of the block stand only beside the windows.
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("B2.5")
#let D = json("../gen/b2-05-party.json")
#let size = 7pt
#let k(s) = box(raw(s))
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let boxes-sl = P.questions.fold(0, (n, x) => n + x.boxes.sl)
#let boxes-all = boxes-sl + P.questions.fold(0, (n, x) => n + x.boxes.hl)
// 130816 is printed as 130,816
#let num(n) = {
  let digits = str(n).clusters()
  digits.enumerate().map(((i, d)) => if i > 0 and calc.rem(digits.len() - i, 3) == 0 { "," + d } else { d }).join()
}

// ---------- tables to fill in ----------
#let ask(body) = table.cell(fill: pale, align: left + horizon, inset: (x: 5pt, y: 3pt), { set par(leading: 0.4em); text(font: "Fira Sans", stretch: 75%, weight: 600, size: 8.8pt, body) })
#let given(body) = table.cell(align: left + horizon, text(font: "Fira Sans", stretch: 75%, size: 9.8pt, body))
#let ul(w) = box(width: w, height: 4.8mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let mk(m) = table.cell(stroke: none, inset: 0pt, align: right + bottom, move(dx: 9mm, dy: -1.2mm, box(width: 9mm, align(right, [#plan((t: "m", m: m))#marks(m)]))))
#let nomk = table.cell(stroke: none, inset: 0pt)[]
#let file-line(s) = table.cell(align: left + horizon, text(font: "Fira Mono", size: 7.4pt, s))
#let cell(body) = table.cell(align: center + horizon, body)
#let two-boxes = [#count-box(w: 9mm) #h(0.6mm) #count-box(w: 9mm)]
#let dotted(w: 1fr) = box(width: w, height: 5.6mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))

#let pages = party-pages[
#title-block()
#grid(columns: (1fr, 58mm), column-gutter: 7mm, align: (left + horizon, left + horizon),
  block(above: 1.4em, below: 0.4em)[*The block is 25, and its time capsule is a file.* Each household may add one line to `capsule.txt`. No one may read a message until the block is 50. The questions come from all five floors of Blk B2, in no order, and none says which flat it is from.],
  notice([Beside the lift], turn: -1deg)[One household, one line. A line ends at Enter, not when you run out of things to say.])

#Q(1)[
  The program counts the lines from each of the block's #D.floors floors, and it reads no message.
  #v(0.5mm)
  #grid(columns: (68mm, 84mm), column-gutter: 1fr,
    listing(D.py_main, lang: "python", title: "Python", size: size),
    listing(D.jv_main, lang: "java", title: "Java", size: size))
  #v(-1mm)
  #part("a", m: 2)[The file holds six lines so far. Complete the table.]
  #v(0.4mm)
  #pad(left: 6mm, grid(columns: (86mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    {
      set text(size: 9pt)
      table(columns: (1fr, 15mm, 15mm), rows: (auto,) + (5.1mm,) * D.capsule.len(), inset: (x: 4pt, y: 2pt),
        ..thead([`capsule.txt`, line by line], [`cut`], [`index`]),
        file-line(D.capsule.at(0)), cell(hand(size: 9.6pt, "\"" + D.first_row.cut + "\"")), cell(hand(size: 9.6pt, str(D.first_row.index))),
        ..D.capsule.slice(1).map(s => (file-line(s), [], [])).flatten())
    },
    {
      v(-2.6mm)
      part("b", m: 1)[The program outputs #h(1mm) #two-boxes]
      part("c", m: 1)[It asks for a line #count-box(w: 9mm) times.]
      part("d", m: 1)[The gecko deletes #k("- 1"). The line of one door now stops the program. #h(1fr) #box[Door #ul(17mm)] #linebreak() Why? #dotted()]
    }))
]

#Q(2)[
  The rule is one line for each household. The function #k("has(door)") reads `capsule.txt`. It *returns* true if a line of the file begins with `door`, and false if no line does.
  #part("a", m: 1)[With the six lines above, #k("has(\"" + D.asked.at(0) + "\")") returns #ul(14mm) and #k("has(\"" + D.asked.at(1) + "\")") returns #ul(14mm).]
  #part("b", m: 5)[Construct `has`. #h(1fr) #text(size: 8.2pt, fill: soft-ink)[Java: write under this line. #h(1mm) #text(size: 6.6pt, fill: ink, raw("static boolean has(String door) throws IOException {"))]]
  #v(-0.6mm)
  #pad(left: 6mm, code-paper(rows: 13, gap: 5.4mm))
]

#page-end()
#Q(3)[
  The lines below add a household's line. `door` and `words` hold text. The gecko tries two changes. After each one, the six households write again to an empty file, and no error message appears.
  #v(0.5mm)
  #grid(columns: (74mm, 80mm), column-gutter: 1fr,
    listing(D.py_add, lang: "python", title: "Python", size: size),
    listing(D.jv_add, lang: "java", title: "Java", size: size))
  #v(-1mm)
  #table(columns: (1fr, 32mm, 22mm, 30mm, 0pt), inset: (x: 5pt, y: 2.6pt),
    ask[The gecko's change], ask[first door in the file], ask[line ends in it], ask[question 1 outputs], nomk,
    given[(a) #h(1mm) #k("\"a\"") becomes #k("\"w\""). #h(1mm) #text(size: 8.6pt, fill: soft-ink)[Java: #k(", true") is deleted.]], cell(ul(19mm)), cell(count-box(w: 11mm, h: 5.4mm)), cell[#ul(9mm) #h(1mm) #ul(9mm)], mk(1),
    given[(b) #h(1mm) #k("+ \"\\n\"") is deleted.], cell(ul(19mm)), cell(count-box(w: 11mm, h: 5.4mm)), cell[#ul(9mm) #h(1mm) #ul(9mm)], mk(1))
  #part("c", m: 2)[After which change can a person still read all six messages in the file? #h(1fr) #box[change (#ul(8mm))] #linebreak() What is gone after the other change, and why? #dotted()]
]

#Q(4)[
  Ten years on, the whole estate shares one capsule of #D.estate.lines lines. Residents ask, one by one, "Is my door in the file?" A step is one line read from the file, or one list item read by a search.
  #v(0.2mm)
  #table(columns: (1fr, 22mm, 25mm, 25mm, 0pt), inset: (x: 5pt, y: 2.2pt),
    ask[(a) #h(1mm) At most, how many steps for the questions alone?], ask[1 question], ..D.estate.many.map(n => ask[#num(n) questions]), nomk,
    given[*Way 1.* Each time, read the file from the top, line by line.], cell(count-box(w: 15mm, h: 5.4mm)), cell(ul(19mm)), cell(ul(19mm)), mk(1),
    given[*Way 2.* Once, read the lines into a list and bubble sort it. Then use binary search each time.], cell(count-box(w: 15mm, h: 5.4mm)), cell(ul(19mm)), cell(ul(19mm)), mk(1))
  #part("b", m: 1)[Getting ready for way 2 takes #D.estate.lines + #num(D.estate.sort) = #num(D.estate.ready) steps. Count them too. Which way takes fewer steps in all? #h(1fr) #box[#D.estate.many.map(n => [#num(n) questions: way #ul(7mm)]).join(h(4mm))]]
  #part("c", m: 1)[As text, which sorts first, #k("#12-02") or #k("#9-04")? #ul(17mm) #h(1fr) So floor 9 writes its door as #ul(17mm).]
]

#Q(5)[
  A cousin counts the lines of a file without a loop, starting with a reader that was just opened.
  #part("a", m: 2)[A file holds #in-words.at(D.deep.short) lines. State what each call returns, and which call returns first.]
  #v(-0.6mm)
  #grid(columns: (58mm, 74mm, 1fr), column-gutter: (3mm, 4mm), align: (left + top, left + top, left + top),
    listing(D.py_count, lang: "python", title: "Python", size: size),
    listing(D.jv_count, lang: "java", title: "Java", size: size),
    {
      set par(leading: 0.42em)
      v(0.2mm)
      [call 1 #h(1fr) #ul(8mm) \ call 2 #h(1fr) #ul(8mm) \ call 3 #h(1fr) #ul(8mm) \ call 4 #h(1fr) #ul(8mm) \ first #h(1fr) #ul(8mm)]
    })
  #v(-1mm)
  #part("b", m: 1)[For the six lines of question 1: #h(2mm) calls in all #count-box(w: 9mm) #h(1fr) calls that wait while the last call runs #count-box(w: 9mm)]
  #part("c", m: 3)[A file of #num(D.deep.long) lines stops `count` in Python, with `RecursionError`. A much longer file stops it in Java too. Extra memory for a file of n lines: a loop that counts O(#ul(9mm)), `count` O(#ul(9mm)). So why does a long file stop `count`? #dotted()]
]

#sec([Double confirm], [check yourself], note: [Do this before you look at the answers.])
#grid(columns: (1fr, 78mm, 19mm), column-gutter: 5mm, align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. *SL:* #in-words.at(boxes-sl) boxes make *#P.box_totals.sl*. *HL:* #in-words.at(boxes-all) boxes make *#P.box_totals.all*. A different total means a bug in a box. Find it before the gecko does.],
  {
    windows(w: 9.6mm, h: 8.4mm, gap: 2mm)
    v(-1.2mm)
    set par(leading: 0.5em)
    text(size: 8.6pt, fill: soft-ink)[Then mark the rest on the site. Colour a floor's window when its questions are right.]
  },
  {
    qr(width: 15mm)
    v(-2mm)
    set par(leading: 0.45em)
    site-page(P.code, text(size: 8pt)[door code \ #text(font: "Fira Mono", weight: 700, size: 8.4pt, P.door)])
  })
#v(1fr)
#next-floor[There, data and its functions share a home.]
]

#let key = key(
  intro: [This floor has one flat, so its party is the mixed review of the whole block. The questions come from all five floors in no order, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.25fr, 1.25fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After flat \#05-01, with the pages of all five floors closed.
      + Learners add up their boxes before any marking. The total checks them without showing an answer.
    ],
    kp([Make one], [a class capsule])[Put an empty `capsule.txt` in a folder that the class shares. Each learner runs the lines of question 3 once, with a seat number as the door and one line for next year's class. Agree first on what stays out: names, and anything private. Open the file on the last day of the course.],
    kp([New here], [Q4 and Q5])[Question 4 has no flat of its own. Getting ready costs steps before the first search, and it pays only when enough searches follow. Ask where else this is true: the index at the back of a book, a list of contacts kept in order. For question 5, ask learners to draw the pile of calls before they write a number.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts on the pages.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
