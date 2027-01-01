// Blk B2, floor 02: the block party, the mixed review of the floor (syllabus B2.2.1 to B2.2.4).
// The fridge, the listings and the lists come from ../gen/b2-02-party.json, which
// ../../code/make_b2_02_party_data.py writes by running the code. Answers are not kept here.
// No question says which flat it comes from: the door numbers of this floor stand only beside the windows.
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("B2.2")
#let D = json("../gen/b2-02-party.json")
#let c = P.colour
#let size = 7.2pt
#let k(s) = box(raw(s))
#let as-list(v) = "[" + v.map(str).join(", ") + "]"
#let soft(body) = text(size: 8.6pt, fill: soft-ink, body)
#let boxes = P.questions.fold(0, (n, x) => n + x.boxes.sl)
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let small(body) = text(font: "Fira Sans", stretch: 75%, size: 7.6pt, fill: soft-ink, body)

// ---------- the fridge of the first page: a list of shelves, drawn from the list that the program holds ----------
#let fridge-box() = block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, breakable: false, {
  block(width: 100%, fill: ink, inset: (x: 6pt, y: 3.2pt), below: 0pt, cond([THE FRIDGE#sep;#D.shelves SHELVES OF #D.places], weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  block(width: 100%, inset: (x: 5pt, top: 4pt, bottom: 4.5pt), above: 0pt, {
    let cell(day) = if day == 0 {
      box(width: 100%, height: 7.8mm, radius: 1.3mm, stroke: (paint: concrete, thickness: 0.6pt, dash: (1.2pt, 1.6pt)))
    } else {
      box(width: 100%, height: 7.8mm, radius: 1.3mm, fill: c.tint, stroke: 0.7pt + ink, align(center + horizon, text(font: "Fira Mono", weight: 700, size: 9.4pt, str(day))))
    }
    grid(columns: (9.5mm,) + (1fr,) * D.places, column-gutter: 1.1mm, row-gutter: 1.1mm, align: center + horizon,
      align(left, small[place]), ..range(D.places).map(p => small[#p]),
      ..D.grid.enumerate().map(((s, shelf)) => (align(left, small[shelf #s]), ..shelf.map(cell))).flatten())
    v(-0.6mm)
    set par(leading: 0.45em)
    text(size: 8.6pt)[A number is the day of this month by which a pack must be used. An empty place is #k("0").]
  })
})

// ---------- question 2: what the volunteer finds in the place for milk ----------
#let carton(n) = box(width: 6.2mm, height: 9mm, {
  place(top + left, polygon(fill: white, stroke: 0.6pt + ink, (0mm, 2.3mm), (3.1mm, 0mm), (6.2mm, 2.3mm), (6.2mm, 9mm), (0mm, 9mm)))
  place(top + left, dy: 2.3mm, line(length: 6.2mm, stroke: 0.4pt + ink))
  place(center + bottom, dy: -1.3mm, text(font: "Fira Mono", weight: 700, size: 8.4pt, str(n)))
})
#let found = box(stroke: 0.7pt + ink, radius: 2pt, inset: (x: 2.4mm, top: 1.4mm, bottom: 1.2mm), {
  grid(columns: 4, column-gutter: 1.6mm, align: (right + bottom, center + bottom, center + bottom, left + bottom),
    small[front, \ at the door], ..D.milk.left.sorted().rev().map(carton), small[back])
})

#let pages = party-pages[
#title-block()
#grid(columns: (1fr, 58mm), column-gutter: 7mm, align: (left + top, left + horizon),
  [*The community fridge at the void deck is open to everyone: take what you need, leave what you can. Each evening a volunteer checks every shelf, with a short program to help.* The Singapore Food Agency asks groups that give out food for charity to store it by two rules: first in, first out, and first expiry, first out. The questions come from all the flats of this floor, in no order, and none of them says which flat it is from. Working that out is part of the question.],
  notice([On the door of the fridge], turn: -1deg)[Take what you need. Leave what you can. Half-eaten food is not a gift.])
#v(-0.4mm)
#grid(columns: (47mm, 57mm, 1fr), column-gutter: 3.6mm, align: (left + top, left + top, left + top),
  fridge-box(),
  listing(D.py_fridge, lang: "python", title: "the program in Python", size: size),
  listing(D.jv_fridge, lang: "java", title: "in Java", size: size))
#v(-1.8mm)
#soft[Lines 1 to 8 do the same jobs in both listings. Line 9 of the Python is line 12 of the Java.]

#Q(1)[
  The program goes through every place of the fridge.
  #part("a", m: 1)[Predict what line 9 prints. #h(1mm) #count-box()]
  #part("b", m: 1)[State #k("fridge[2][1]") #h(1mm) #count-box() #h(3mm) and #k("fridge[1][2]") #h(1mm) #count-box()]
  #part("c", m: 1)[State #k("len(fridge)") #blank(w: 10mm) and #k("len(fridge[1])") #blank(w: 10mm). #h(2mm) #soft[Java: #k("fridge.length"), #k("fridge[1].length")]]
  #part("d", m: 1)[The middle shelf holds two packs, and still #k("len(fridge[1])") is not 2. Why? #lines(1, gap: 6.4mm)]
]

#Q(2)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + horizon),
    [One place in the door holds cartons of milk, one behind another. A carton came each morning from day 1 to day #D.milk.days, and its number is the day on which it came. A carton keeps for #D.milk.keeps days: carton 1 must be used by day #(1 + D.milk.keeps). From day #D.milk.first_take, a neighbour took one carton each evening. On the evening of day #D.milk.days the volunteer finds cartons #D.milk.left.at(0) and #D.milk.left.at(1) still there, both past their day.],
    found)
  #part("a", m: 1)[Work back. The cartons taken on the evenings of days 3, 4, 5 and 6: #h(1mm) #blank(w: 9mm), #blank(w: 9mm), #blank(w: 9mm), #blank(w: 9mm)]
  #part("b", m: 1)[So each new carton went in at the #blank(w: 14mm) and each carton was taken from the #blank(w: 14mm). \ Name the structure that this place had become. #blank(w: 22mm)]
  #part("c", m: 2)[Now the volunteer puts each new carton in at the back. For the same six days, the cartons taken are #blank(w: 9mm), #blank(w: 9mm), #blank(w: 9mm) and #blank(w: 9mm). On the evening of day #D.milk.days, the number of cartons past their day is #h(1mm) #count-box() #h(2mm) and each carton taken was #h(1mm) #count-box() #h(1mm) days old.]
]

#page-end()
#Q(3)[
  A neighbour left a pack to be used by day #D.gecko_day. The gecko put it in the empty place of the top shelf, and in the program it ran one line: #h(1mm) #k(D.gecko)
  #part("a", m: 1)[Python gives no error message. Now #k("len(fridge[0])") is #h(1mm) #count-box() #h(2mm) and line 9 prints #h(1mm) #count-box() \ That is one more empty place than the fridge really has.]
  #part("b", m: 1)[Other programs read a shelf with #k(D.check) #h(1mm) They miss the pack at index #h(1mm) #count-box()]
  #part("c", m: 1)[Write the line that the gecko should have run, so that the data matches the shelf. \ #blank(w: 70mm)]
  #part("d", m: 1)[In Java, #k("fridge[0]") is an array. Explain why the gecko's line has no translation there. #lines(1, gap: 6.4mm)]
]

#Q(4)[
  For one shelf the volunteer keeps a queue of days, front first, in the order in which the packs came: #h(1mm) #k("line = deque(" + as-list(D.line) + ")") #h(1mm) Think of the two rules of the first page.
  #part("a", m: 1)[First in, first out takes day #h(1mm) #count-box() #h(4mm) First expiry, first out takes day #h(1mm) #count-box()]
  #part("b", m: 1)[So she keeps a list in order of days, #k(as-list(D.by_day)), and takes from the front. A new pack of day #D.new_day goes in behind the other #D.new_day: at index #blank(w: 9mm), and #blank(w: 9mm) packs move back.]
  #part("c", m: 1)[Like that also can? Less food is wasted this way. Is this list still a queue? Say why. #lines(1, gap: 6.4mm)]
]

#Q(5)[
  Each evening the volunteer throws away every pack whose day is before `today`. She adds its day to a list, `log`, and makes its place empty.
  #part("a", m: 1)[State the number of packs of the first page that she throws away when #k("today = " + str(D.today)) #h(2mm) #count-box()]
  #part("b", m: 3)[Construct code that does this job for the whole fridge. `log` starts as an empty list. #v(0.6mm) #code-paper(rows: 6)]
  #part("c", m: 1)[A first try had the loops of the first page, #k(D.py_try.at(0)) and #k(D.py_try.at(1).trim()), and emptied a place with #k(D.py_try.last().trim()). The log filled up, and the fridge stayed full. Explain why. #lines(1, gap: 6.4mm)]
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
#next-floor[One floor up, a program chooses and repeats.]
]

#let key = key(
  intro: [The party is the mixed review of the floor. Its questions come in no order, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of the floor, with the flat pages closed. Choosing the idea is part of each question.
      + Learners add up their boxes with a thick edge before any marking. The total checks them without showing an answer.
    ],
    kp([For real], [the two rules])[The Singapore Food Agency asks groups that give out food for charity to store it first in, first out, and first expiry, first out. In 2017 two donated fridges stood at a void deck in Tampines, and volunteers checked them for expired items. Ask which shelf at home works like question 2.],
    kp([New here], [Q3 and Q5])[In question 3 the program's fridge and the real fridge come apart, and nothing in Python says so. Ask what a program could check each evening. For question 5, let learners run the first try, print the fridge after it, and then change one line at a time.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts on the pages.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
