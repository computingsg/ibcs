// Blk 6 #03-01: what makes an ADT? Its plan is blueprint/maps/b4-0101.json, and its listings, what each class holds
// after them, the first row of question 2 and the gecko's lines come from code/make_b4_0101_data.py, which runs the code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B4.1.1")
#let D = json("../gen/b4-0101.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
#let ha(x) = hand(size: 9.6pt, str(x))
#let tt(s, size: 6.8pt, weight: 400, fill: ink) = text(font: "Fira Mono", size: size, weight: weight, fill: fill, s)
#let gap(w) = box(width: w, height: 4.6mm, baseline: 18%, stroke: (bottom: 0.7pt + ink))
#let label(body) = cond(body, weight: 700, size: 7.2pt, fill: c.deep, track: 0.05em)
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a labelled line to write on
#let said(what) = block(above: 0.2em, below: 0.2em, grid(columns: (auto, 1fr), column-gutter: 2mm, align: (left + bottom, left + bottom),
  text(size: 9pt, fill: soft-ink, what), box(width: 100%, height: 6.4mm, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))))
#let minus(n) = if n < 0 { "\u{2212}" + str(-n) } else { str(n) }

// ---------- the pictures ----------
// The promise: a card with the operations on the left and the rules on the right.
#let rule-line(letter, body) = (box(width: 4.4mm, height: 4.4mm, radius: 1pt, stroke: 0.7pt + ink, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 7.6pt, letter))), body)
#let promise = block(width: 100%, breakable: false, stroke: 1.1pt + ink, radius: 3pt, clip: true, above: 0.5em, below: 0.7em, {
  block(width: 100%, fill: c.tint, inset: (x: 7pt, y: 3.4pt), below: 0pt, stroke: (bottom: 0.7pt + ink), grid(columns: (1fr, auto), align: (left + horizon, right + horizon),
    [#cond([THE PROMISE: AN ADT CALLED], weight: 700, size: 7.6pt, track: 0.07em) #h(1mm) #tt("CreditBook", size: 7.8pt, weight: 700) #h(4mm) #text(size: 8.6pt)[Amounts are whole dollars, 1 or more.]], goal(1)))
  block(width: 100%, above: 0pt, inset: (x: 7pt, top: 3.5pt, bottom: 5pt), {
    set text(size: 9.4pt)
    set par(leading: 0.5em)
    table(columns: (48mm, 1fr, 56mm), align: left + horizon, inset: (x: 3pt, y: 3.6pt),
      stroke: (x, y) => (bottom: if y < 4 { 0.5pt + rule-grey }),
      ..thead([the operation], [what it is for], [what it gives back]),
      k("buy(name, dollars)"), [goods are taken now, to be paid for later], [nothing],
      k("pay(name, dollars)"), [money comes in], [true if taken, false if refused],
      k("owes(name)"), [a question: the book stays as it is], [a number of dollars])
    v(1.9mm, weak: true)
    grid(columns: (auto, 1fr), column-gutter: 2mm, row-gutter: 1mm, align: (left + horizon, left + horizon),
      ..rule-line("A", [A customer owes the sum of what they bought, less the payments that were taken.]),
      ..rule-line("B", [A customer who never bought anything owes 0.]),
      ..rule-line("C", [A payment up to the debt is taken. A larger one is refused, and the book stays as it is.]))
  })
})
// What one class holds after the program: a small table with a name on top.
#let holds(name, what, how, heads, widths, rows) = {
  set par(leading: 0.42em)
  [#tt(name, size: 7.2pt, weight: 700)#h(1.2mm)#text(size: 7.8pt, fill: soft-ink)[#what: \ #how]]
  v(1.1mm, weak: true)
  table(columns: widths, rows: 3.9mm, align: left + horizon, inset: (x: 2.6pt, y: 0.8pt), stroke: 0.5pt + rule-grey,
    fill: (x, y) => if y == 0 { pale } else { none },
    ..heads.map(h => cond(h, weight: 700, size: 6.8pt, track: 0.03em)),
    ..rows.flatten().map(x => tt(x, size: 6.8pt)))
}
#let row-of-ticks(heads, widths, rows, h: 6.2mm) = table(columns: widths, rows: (auto,) + (h,) * rows.len(), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink }),
  ..thead(..heads), ..rows.flatten())

#let pages = flat-pages[
#opener(
  before: (("B2.2.3", [stacks]), ("B3.1.5", [encapsulation]), ("B3.2.3", [interfaces])),
  story: [Lesson B4.1.1 on the site has a queue of requests for a telescope.],
  agak: [In the past, customers of provision shops (small shops for daily needs) could take goods now and pay once a month. Some shops kept count in a 555 book, a small pocket notebook. Now a program takes over.
  #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
    set text(size: 9.4pt)
    cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em); h(3mm); text(size: 8.2pt, fill: soft-ink)[Come back after the three facts.]
    v(-1.6mm)
    let guess(body, w) = block(above: 0.7mm, below: 0pt, grid(columns: (1fr, auto), align: (left + bottom, right + bottom), body, blank(w: w)))
    guess([(a) Debts are stored in a new way. Must the whole program change?], 12mm)
    guess([(b) Somebody who owes \$4 pays \$10. What then?], 29mm)
    guess([(c) Which could be an ADT: the notebook, or its promise?], 29mm)
  })])

#sec([Like this], [one promise, two implementations], note: [An implementation is stored data and code that keep a promise.])
#promise
#grid(columns: (134mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  {
    grid(columns: (55mm, 1fr), column-gutter: 3mm,
      listing(D.py, lang: "python", title: "A program, Python", size: 7.2pt, tags: ("1": 2, "2": 3)),
      listing(D.jv, lang: "java", title: "The same in Java, inside main", size: 7.2pt, tags: ("1": 2, "2": 3)))
    block(above: 0.6em, below: 0pt, small-note[Line 6 prints #D.prints. With #k("EntryBook()") in line 1, it prints #D.prints as well. In Java, #k("CreditBook") is an interface: the three headings and no code. In Python no line names the promise. A class keeps it when it has the three methods and follows the rules. The two classes are not printed here.])
  },
  {
    holds("TotalBook", [after line 6], [one number for each customer], ([customer], [total]), (1fr, 1fr), D.after.total.map(((who, n)) => (who, minus(n))))
    v(2mm, weak: true)
    holds("EntryBook", [after line 6], [one entry for each purchase and payment], ([entry], [customer], [dollars]), (8mm, 1fr, 1fr), D.after.entries.enumerate().map(((i, e)) => (str(i + 1), e.at(0), minus(e.at(1)))))
  })
#tint-note([Your turn])[Line 3 becomes #k("book.buy(\"driver\", 6)"). Now #k("TotalBook") holds #gap(11mm) for the driver, #k("EntryBook") holds #gap(11mm) entries, and line 6 prints #gap(11mm).]

#sec([Die die must know], [three facts], note: [The numbers are the ones on the card and beside the listings.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [An ADT is a promise.], [It names the operations on some data, and states their rules.]),
    (2, [It leaves out the implementation.], [Any class that keeps every rule will do.]),
    (3, [A program uses the operations.], [It never looks at how the data is stored.]),
  ).map(((n, a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  Tick what each sentence is about: the promise, or one implementation only.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    let t = tick-box
    let side(rows) = row-of-ticks(([the sentence], [promise], [one only]), (1fr, 12.3mm, 12.3mm), rows.map(x => (x, t, t)), h: 6mm)
    grid(columns: (76.6mm, 1fr), column-gutter: 3mm,
      side(([(a) Buying adds to the debt.], [(b) The newest entry comes last.], [(c) Only a total is stored.])),
      side(([(d) Asking changes no debt.], [(e) A payment is a number below 0.], [(f) Paying lowers one debt only.])))
  })
]
#Q(2, parts: true)[
  The worked example goes on after line 6, with four more calls.
  #part("a", m: 3)[The first row is done. Fill in the other three.]
  #block(width: 100%, above: 0.5em, below: 0.5em, breakable: false, {
    set text(size: 9.4pt)
    let given = D.q2.row_1
    table(columns: (1fr, 30mm, 42mm, 36mm), rows: (auto,) + (6.2mm,) * 4, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink }, left: if x == 2 { 0.6pt + rule-grey }),
      ..thead([the call], [gives back], [the driver's number in TotalBook], [entries in EntryBook]),
      ..D.q2.calls.enumerate().map(((i, s)) => (text(size: 7.6pt / 0.848, raw(s, lang: "python")), ..if i == 0 { (ha("nothing"), ha(given.total), ha(given.entries)) } else { ([], [], []) })).flatten())
  })
  #part("b", m: 1)[Each implementation has its own column, but "gives back" has only one. Why is one enough? #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  The gecko copied #k("TotalBook") as #k("GeckoBook"), and changed one sign in #k("pay"). Its first lines now read:
  #block(width: 100%, above: 0.6em, below: 0.4em, breakable: false,
    grid(columns: (68mm, 86mm), column-gutter: 4mm, align: (left + top, left + top),
      listing(D.q3.py, lang: "python", title: "pay in GeckoBook, Python", size: 7.2pt),
      listing(D.q3.jv, lang: "java", title: "Java", size: 7.2pt)))
  #part("a", m: 2)[In each test, the tailor owes \$#D.q3.debt in a new book. Fill in what #k("pay") gives back: true or false.
    #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
      set text(size: 9.4pt)
      table(columns: (36mm,) + (36mm,) * 3, rows: (auto,) + (6.2mm,) * 2, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
        stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink }, left: if x > 1 { 0.5pt + rule-grey }),
        ..thead([according to]), ..D.q3.payments.map(p => table.cell(fill: pale, tt("pay(\"tailor\", " + str(p) + ")", size: 7.2pt, weight: 700))),
        [the promise], [], [], [], k("GeckoBook"), [], [], [])
    })]
  #part("b", m: 1)[After the test with 7, #k("owes(\"tailor\")") gives #gap(11mm) in #k("TotalBook") and #gap(11mm) in #k("GeckoBook").]
  #part("c", m: 2)[Java accepts #k("GeckoBook") as a #k("CreditBook"). #grid(columns: (1fr, 1fr), column-gutter: 5mm, said([it checked]), said([it did not check]))]
]
#Q(4, parts: true)[
  The tailor asks to see each purchase and payment. The new operation is #k("history(name)").
  #part("a", m: 2)[Which class already holds what this needs? #gap(40mm) \ What has the other one not kept? #gap(90mm)]
  #part("b", m: 1)[This is a change to: #h(1mm) #tick-box one implementation only #h(3mm) #tick-box the ADT #h(3mm) #tick-box every program that uses it]
  #part("c", m: 1)[A screen at the counter uses only #k("owes"). Must its program change? Say why. #ln(1)]
]

#page-end()
#Q(5, parts: true)[
  In #k("EntryBook"), #k("owes") goes through the list and adds up the entries that have the right name.
  #part("a", m: 1)[Of #D.q5.entries entries in an #k("EntryBook"), #D.q5.own are the tailor's. #k("owes(\"tailor\")") looks at #gap(14mm) entries.]
  #part("b", m: 1)[The shop asks #k("owes") once for each of its #D.q5.customers customers. Entries looked at in all: #gap(20mm)]
  #part("c", m: 2)[#k("TotalBook") looks up one number. So the promise fixes #gap(56mm) \ and leaves #gap(84mm) open.]
]

#land(3)
#Q(6, parts: true)[
  Swimmers share the kickboards in a rack beside the pool. Its notice says: "Take any one. Bring it back when you leave the water. Room for 20. None left? Please wait."
  #part("a", m: 2)[Fill in the four gaps.
    #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
      set text(size: 9.4pt)
      table(columns: (30mm, 38mm, 1fr), rows: (auto,) + (6mm,) * 3, align: left + horizon, inset: (x: 3.4pt, y: 2.2pt),
        stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink }),
        ..thead([the operation], [gives back], [the rule, from the notice]),
        k("take()"), [true or false], [refused when #gap(50mm)],
        k("give()"), gap(32mm), [refused when #gap(50mm)],
        k("count()"), gap(32mm), [counts the rack, and changes nothing])
    })]
  #part("b", m: 1)[Write the heading of #k("take") as a method, in Python or Java. #gap(52mm)]
  #part("c", m: 1)[State the least that an implementation must store. #gap(64mm)]
]
#Q(7)[
  Is each of these an ADT? Tick one box, and give the reason.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    let t = tick-box
    table(columns: (90mm, 9mm, 9mm, 1fr), rows: (auto,) + (6mm,) * 4, align: (x, y) => (if x == 0 or x == 3 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink }),
      ..thead([the description], [yes], [no], [because]),
      [(a) 20 boxes in a row, each marked full or empty], t, t, [],
      [(b) #k("take") and #k("give"): two names, nothing more], t, t, [],
      [(c) #k("push") and #k("pop"): last in, first out, and no #k("pop") when empty], t, t, [],
      [(d) a score, not yet coded: #k("add"), #k("total"), a rule for each], t, t, [])
  })
]

#land(4)
#Q(8, parts: true)[
  A community club lends its members the keys of its 30 rooms. A designer first specifies an abstract data type, #k("KeyCabinet"), with #k("lend(room, member)") and #k("take_back(room)"), in Java #k("takeBack").
  #part("a", m: 2)[Define the term abstract data type. #lines(2, gap: 6.4mm)]
  #part("b", m: 2)[State one more operation that #k("KeyCabinet") needs, and one rule that #k("lend") must keep. #lines(1, gap: 6.4mm)]
  #part("c", m: 3)[One implementation is an array with a place for each room. Another is a list of the keys that are out. Explain why the rest of the program can be written before one of them is chosen. #lines(3, gap: 6.4mm)]
  #part("d", m: 2)[Two or three keys are out on most days. Suggest, with a reason, which one finds them faster. #lines(1, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same promise looks different from each flat. Knock on at least one door.])
#K(7)[In 1974, Barbara Liskov and Stephen Zilles described a kind of data by its operations, and not by how it is stored. The programmer who uses it is told less. Give two ways in which that helps the programmer.][#said([one]) #said([two])]
#v(1.2mm)
#K(8)[Your bedroom's light switch worked with the old bulb. It works with the LED lamp that took its place, too. Compare a light switch with an ADT.][#said([how the two are alike]) #said([where the likeness stops])]
#v(1.2mm)
#K(9)[A tester makes the same 1,000 calls on a new class and on #k("TotalBook"). Every answer agrees. Does this prove that the new class keeps the promise? #blank(w: 16mm)][#said([because]) #said([the three tests of question 3 show])]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([Nobody needs to know how the implementation works.], [A class may leave out a hard operation.], [A program may read the stored data to save time.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B3.1.5")[The number in #k("TotalBook") is kept private. Which rule of the promise could a write from outside break? Say how. #ln(1)]
    M("A3.3.2")[An SQL query says which rows are wanted. What does it leave out, as an ADT does? #ln(1)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 62mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- "Suggest, with a reason" has two marks: one for the choice, one for a reason from the scenario.
     - "Explain" for 3 marks asks for three linked points, not one point three times.
     - Name the operations of the scenario. "It is easier to maintain" fits any program, so it earns little.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[On the wall of the shop: "We promise to remember what you owe. We do not promise how. Please stop shaking the abacus."]
  })

#v(1fr)
#next-door-line[Next door: a list in which each one only knows who comes next.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#03-02 and \#03-03. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the worked example, Landing 1 and question 3, with its tests on a screen.
      + Next lesson: questions 4 and 5, Jio a friend, Landing 3 in pairs, and Landing 4 against the clock.
      + Homework: one door or more, the letters and the chute, marked on the site.
    ]
    kp([Jio a friend], [act it out, after question 5])[Two pupils are the two books, each behind a folder that stands on the table. One keeps a single number for each customer. The other writes every entry. A third pupil makes ten calls of #k("buy"), #k("pay") and #k("owes"), and both books answer on paper. A fourth pupil sees the answers only, and tries to say which book is which. Then the third pupil may ask for one more operation that would tell them apart.]
    kp([Two speeds], [same flat])[*More time:* say each rule aloud with the tailor and a number in it, before question 1. \ *Flying:* write a third implementation of #k("CreditBook"), with one list of entries for each customer, and say how many entries one #k("owes") looks at then.]
    kp([Sources], [for the facts])[National Heritage Board: Traditional Provision Shops, and Chinese provision shop (Roots). The Star, Malaysia: Buku 555, 2026. Blog To Express, 2014. B. Liskov and S. Zilles: Programming with Abstract Data Types, 1974, as quoted by A. Colyer, 2016.]
  })
