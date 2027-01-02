// Blk 3 #03-06: Transactions and ACID. Its plan is blueprint/maps/a3-0306.json. Its listings, its log and its cases come from
// code/make_a3_0306_data.py, which types the lines into a real file, pulls the plug (code/half_a_swap.py) and checks what is printed.
// Lines that the learner fills in are left empty here. Answers are not kept here.
#import "../tables.typ": *
#import "../cards.typ": *
#import "../flat.typ": *   // after the two kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.3.6", compact: true)
#let D = json("../gen/a3-0306.json")
#let c = F.colour

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.45em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// a picture at the left, and what is asked about it at its right
#let beside(picture, parts, gap: 5mm, cols: (auto, 1fr)) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: cols, column-gutter: gap, align: left + top, picture, parts))
#let small(body) = text(size: 8.2pt, fill: soft-ink, body)
// a line to write on, a little closer than ln() has it: these pages are full
#let li(n) = lines(n, gap: 6.3mm)

// ---------- the swap as it is at the table: two cards change hands ----------
#let the-swap = {
  let (a, b) = D.swap.cards
  let arrow(dir) = box(width: 8mm, height: 2.6mm, {
    place(left + horizon, dx: if dir == 1 { 0mm } else { 1.5mm }, line(length: 6.5mm, stroke: 1.2pt + c.deep))
    if dir == 1 { place(right + horizon, polygon(fill: c.deep, (0mm, 0mm), (2.4mm, 1.3mm), (0mm, 2.6mm))) } else { place(left + horizon, polygon(fill: c.deep, (2.4mm, 0mm), (0mm, 1.3mm), (2.4mm, 2.6mm))) }
  })
  let held(k, turn) = estate-card(k.card, w: 18.4mm, copy: k.copy, name: none, turn: turn)
  align(center, grid(columns: (auto, 8mm, auto), column-gutter: 1.7mm, align: center + horizon, held(a, -3deg), stack(dir: ttb, spacing: 2.2mm, arrow(1), arrow(-1)), held(b, 3deg)))
}

// ---------- the guesses, in the column of the story ----------
#let guesses = block(width: 100%, above: 1em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  [(a) The laptop is charged and on again. Whose are the two cards now, in the book?]
  v(-0.8mm)
  grid(columns: (1fr, auto, auto), column-gutter: 4mm, row-gutter: 2mm, align: left + horizon,
    [The gecko:], pick[the Uncle’s], pick[Auntie’s], [The dragon playground:], pick[the Uncle’s], pick[Auntie’s],
    grid.cell(colspan: 3)[(b) Would it have helped to type the other line first? #h(1fr) #pick[yes] #h(3mm) #pick[no]])
})

// ---------- question 1: three ways to type it. B, g, p and C stand for the four lines ----------
#let typed-line(x) = (B: sq("BEGIN TRANSACTION;", size: 7.8pt), C: sq("COMMIT;", size: 7.8pt),
  g: text(size: 9.2pt)[gecko to Auntie], p: text(size: 9.2pt)[playground to the Uncle]).at(x)
#let helper-box(t) = stack(dir: ttb, spacing: 1.6mm,
  block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
    block(width: 100%, fill: ink, inset: (x: 6pt, y: 3pt), below: 0pt, cond([HELPER #t.by], weight: 700, size: 7.6pt, fill: white, track: 0.09em))
    block(width: 100%, inset: (x: 5pt, top: 4pt, bottom: 4.4pt), above: 0pt, grid(columns: (4.6mm, 1fr), row-gutter: 1.5mm, align: (left + horizon, left + horizon),
      ..t.lines.enumerate().map(((i, x)) => (text(font: "Fira Mono", size: 7pt, fill: soft-ink, str(i + 1)), box(height: 3.6mm, align(horizon, typed-line(x))))).flatten()))
  }),
  align(center, text(size: 9.4pt)[#pick[yes] #h(5mm) #pick[no]]))

// ---------- question 4: an order of four steps, and a box behind it ----------
#let step-box(s) = box(width: 10.6mm, height: 6.3mm, radius: 1.2mm, stroke: 0.8pt + ink, fill: if s == none { white } else { pale }, align(center + horizon, if s != none { mono(size: 8.6pt, weight: 700, s) }))
#let order-row(n, steps) = grid(columns: (6mm, auto, auto), column-gutter: (0mm, 2.2mm), align: horizon, text(size: 8.6pt, fill: soft-ink, str(n)), grid(columns: 4, column-gutter: 1.1mm, ..steps.map(step-box)), tick-box)

// ---------- question 5: the steps of one way. On the grey ground the row is locked ----------
#let way(title, steps) = {
  let on = steps.map(s => s.at(1) == 1)
  block(width: 46mm, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
    block(width: 100%, fill: ink, inset: (x: 6pt, y: 3pt), below: 0pt, cond(upper(title), weight: 700, size: 7.6pt, fill: white, track: 0.09em))
    grid(columns: (1fr,), rows: 5.3mm, ..steps.map(((s, locked)) => grid.cell(fill: if locked == 1 { luma(214) } else { white }, stroke: (left: if locked == 1 { 3pt + ink } else { none }), inset: (x: 7pt), align(left + horizon,
      if s in ("BEGIN", "COMMIT") { sq(s, size: 8.2pt) } else { text(size: 9pt, weight: if s.starts-with("ask") { 700 } else { 400 }, s) }))))
  })
}

// ---------- question 6: the log, and the moment at which it goes dark ----------
#let dark-log = stack(dir: ttb, spacing: 0mm, table-of(D.log),
  context box(width: tb-plan(D.log).w * 1mm, height: 5.4mm, fill: ink, radius: (bottom: 1.5mm), align(center + horizon, cond([DARK], weight: 700, size: 8pt, fill: white, track: 0.5em))))

#assert(D.cuts.map(x => x.owners) == ((2, 2), (1, 1), (1, 2)), message: "the worked example: the swap is cut in three ways")
#assert(D.evening.len() == 12 and D.orders == 6 and D.vote.votes == 120, message: "questions 3, 4 and 11")

#let pages = flat-pages[
#opener(
  before: (("A3.3.1", [SQL’s languages]), ("A3.3.3", [changing rows]), ("A1.3.5", [deadlock])),
  story: [On the site, lesson A3.3.6 pays a fine, and the computer crashes halfway.],
  side: { v(1mm); the-swap },
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and you keep the book.

    The Uncle of Blk 21 gives Auntie a gecko, and she gives him the dragon playground. At the table that is one handshake. In the book it is two lines. You have typed the first one when the laptop goes dark: its battery is empty.

    #guesses])
#sec([Like this], [two lines that belong together], note: [1 is the Uncle of Blk 21, and 2 is Auntie.])
#grid(columns: (92mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    sql(D.swap.lines, title: "one swap, one transaction")
    v(-1mm)
    small[MySQL writes START TRANSACTION for line 1. Our site does not.]
  },
  {
    set text(size: 9.4pt)
    set par(leading: 0.54em)
    [Lines 2 and 3 are one *transaction*: both of them count, or none. *COMMIT* says: now it counts, and it stays. *ROLLBACK* says: forget everything since BEGIN. If the power goes before COMMIT, the database does this ROLLBACK by itself as soon as it starts again.]
  })
#ruled((1fr, 27mm, 27mm, 40mm), ([The power goes after the first UPDATE. How was the swap typed?], [owner of 102], [owner of 105], [so the book says]),
  D.cuts.map(x => ([#x.how], str(x.owners.at(0)), str(x.owners.at(1)), if x.so.contains("both") { strong(x.so) } else { x.so })).flatten(), row-h: 6.3mm, lefts: (0, 3))
#block(above: 0.9em, below: 0.5em)[A good database promises four things about a transaction. Their first letters are *ACID*.]
#{
  set text(size: 9.3pt)
  table(columns: (26mm, 66mm, 1fr), rows: 6.8mm, align: left + horizon, inset: (x: 3.4pt, y: 2pt), stroke: (x, y) => (bottom: 0.6pt + rule-grey, top: if y == 0 { 0.6pt + ink } else { none }),
    ..D.acid.map(((a, b, h)) => ([#text(weight: 800, size: 11pt, fill: c.deep, a.first())#strong(a.slice(1))], [#b], text(fill: soft-ink, h))).flatten())
}
#tint-note([Your turn])[This time the power goes after line 3: both changes are typed, and COMMIT is not. \
  Then 102 belongs to #blank(w: 9mm) and 105 to #blank(w: 9mm). #h(1fr) Without lines 1 and 4: 102 to #blank(w: 9mm) and 105 to #blank(w: 9mm).]

#page-end()
#sec([Die die must know], [three facts])
#grid(columns: (1.25fr, 1fr, 1.08fr), column-gutter: 4mm,
  ..(
    ([Together, or not at all.], [What belongs together stands between #sq("BEGIN TRANSACTION", size: 8pt) and #sq("COMMIT", size: 8pt). One statement alone is a transaction too.]),
    ([COMMIT is the line that counts.], [Before it, everything can be taken back. After it, it stays.]),
    ([A, C, I, D.], [All or nothing, the rules hold, nobody sees it half done, and it is never lost.]),
  ).map(((a, b)) => block(width: 100%, height: 17mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.3pt); #set par(leading: 0.52em); *#a* \ #b]))

#sec([Same same but different], [the stairs], note: [Every question begins with the book as it was before this evening.])
#land(1)
#Q(1, parts: true)[
  Three helpers type the same swap. A change that stands outside a transaction counts at once.
  #part("a", m: 2)[Can a power cut leave half a swap in the book? Tick under each helper.
    #block(above: 0.7em, below: 0.2em, grid(columns: (1fr, 1fr, 1fr), column-gutter: 2.4mm, ..D.three.map(helper-box)))]
  #part("b", m: 1)[For each yes, name one line after which the power has to go. #h(1fr) #blank(w: 52mm)]
  #part("c", m: 1)[B has the two changes the other way round. Does that matter, and why? #li(1)]
]
#Q(2, parts: true)[
  Then the Uncle gives his chapteh, copy 104, for an ice ball, and Auntie keeps her ice ball after all. \ A *savepoint* marks a place inside a transaction, and #sq("ROLLBACK TO") goes back to it.
  #beside(cols: (84mm, 1fr), gap: 4mm, sql(D.place, size: 7.6pt), {
    set text(size: 9.6pt)
    part("a", m: 3)[Whose are the three copies then?
      #ruled((1fr, 9mm, 9mm, 9mm), ([], [102], [105], [104]), ([after line 7], [], [], [], [line 6 is only #sq("ROLLBACK;", size: 8pt)], [], [], [], [dark after line 6], [], [], []), row-h: 6.8mm, size: 9.2pt)]
  })
  #part("b", m: 1)[What does the word _savepoint_ seem to promise, and does not do? #li(1)]
]
#Q(3, parts: true)[
  Three swaps of this evening. At the second one, Ah Boy has changed his mind.
  #beside(cols: (84mm, 1fr), gap: 4mm, sql(D.evening, size: 7.6pt), {
    part("a", m: 2)[It goes dark after one of these lines. Which of the three swaps count?
      #ruled((1fr, 10mm, 10mm, 10mm, 10mm), ([dark after line], [3], [7], [11], [12]), ([swaps], [], [], [], []), row-h: 6.8mm)]
    part("b", m: 1)[Somebody puts all six UPDATEs into one transaction, “to be safe”. It goes dark just before COMMIT. What is left? #li(1)]
  })
  #part("c", m: 1)[So how long should a transaction be: one UPDATE, one swap or one evening? Why? #li(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  The Uncle of Blk 23 gives his new gecko, copy 103, to whoever asks first. In the same minute, Auntie asks helper A, and Kakak asks helper B. A helper does two steps: *look* whether the gecko is still free and, if it is, *write* down who gets it.
  #part("a", m: 2)[AL: helper A looks. AW: helper A writes. Nobody knows whose step comes first, so there are six possible orders. The first one is given. Write the other five.]
  #beside(cols: (auto, 1fr), gap: 5mm, grid(columns: 1, row-gutter: 1.5mm, ..range(6).map(i => order-row(i + 1, if i == 0 { D.first_order } else { (none,) * 4 }))), {
    part("b", m: 1)[Tick the orders in which the gecko is promised twice. What do they have in common? #li(1)]
    part("c", m: 1)[Now a helper who looks puts a *lock* on the row: until the COMMIT of this helper, nobody else may look at it in order to change it. Which orders are left? #li(1)]
    part("d", m: 1)[The other helper has to wait. What does the row say when this one may look at last? #li(1)]
  })
]
#Q(5, parts: true)[
  Before anything is written down, a helper asks the Uncle, and he thinks about it for three minutes. \ While a step stands on grey, the row is locked. In way 2 the grey steps take two seconds.
  #beside(cols: (auto, 1fr), gap: 5mm, grid(columns: 2, column-gutter: 3mm, align: top, way([way 1], D.ways.at(0)), way([way 2], D.ways.at(1))), {
    part("a", m: 2)[One minute after the first step, another helper needs this row. How long is the wait? \ way 1 #blank(w: 15mm) #h(1fr) way 2 #blank(w: 15mm)]
    part("b", m: 1)[In way 2 the helper looks twice. Why? #li(1)]
  })
  #part("c", m: 1)[Twenty people ask, one by one. Time locked in all: #h(1fr) way 1 #blank(w: 20mm) #h(3mm) way 2 #blank(w: 20mm)]
  #part("d", m: 1)[Finish the sentence: While a transaction is open, nobody #blank(w: 50mm).]
]
#Q(6, parts: true)[
  The database writes each change into its log first. It goes dark while two swaps are under way. \ When the machine runs again, the database reads this log and puts the book right.
  #beside(cols: (auto, 1fr), gap: 5mm, dark-log, {
    part("a", m: 2)[Whose are these copies then? \ 102 #blank(w: 8mm) #h(1fr) 105 #blank(w: 8mm) #h(1fr) 112 #blank(w: 8mm) #h(1fr) 114 #blank(w: 8mm)]
    part("b", m: 1)[Which column does it need for a change that has to go, and which one for a change that has to stay? \ #blank(w: 27mm) #h(2mm) #blank(w: 27mm)]
    part("c", m: 1)[Why does the line in the log come before the change, and not after it? #li(1)]
  })
  #part("d", m: 1)[Right after a COMMIT, the changed rows may still be in memory only. Why is that no danger? #li(1)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  A relief organization has #D.beds.north camp beds in its north store and #D.beds.south in its south store. For a drill, #D.beds.moved of them go south, and a program changes the two numbers. At the same time another program reads one number, then the other, and adds them up. In three such drills it says 100, 130 and 70.
  #part("a", m: 2)[It had read: #h(1fr) 130 = #blank(w: 8mm) + #blank(w: 8mm) #h(1fr) 70 = #blank(w: 8mm) + #blank(w: 8mm) #h(1fr) 100 = #blank(w: 8mm) + #blank(w: 8mm) or #blank(w: 8mm) + #blank(w: 8mm)]
  #part("b", m: 1)[Each program is right by itself. Which promise of ACID is missing between them? #h(1fr) #blank(w: 22mm)]
  #part("c", m: 1)[Some databases let a sum see all rows as they were when it began. What does the sum say then, and which of the two programs has to wait? #li(1)]
]
#Q(8, parts: true)[
  In a pharmacy, at least one pharmacist has to be on duty. Whoever goes home signs off on a tablet. Its program first counts who is on duty (C). If that is more than one, it writes: off duty (O). When one person taps, this works. At 17:58, A and B are on duty, and both tap.
  #part("a", m: 1)[Write an order of AC, AO, BC and BO after which nobody is left. #h(1fr) #range(4).map(i => step-box(none)).join(h(1.1mm))]
  #part("b", m: 2)[Proposal 1: lock the row that the program changes. Proposal 2: lock all the rows that it has counted. Why does 1 not help, and why does 2? #li(2)]
  #part("c", m: 1)[One tester had tried the program for weeks. Why was the mistake not found? #li(1)]
]
#Q(9, parts: true)[
  An online shop for vinyl records has four jobs for its database.
  #beside(cols: (97mm, 1fr), gap: 3mm, {
    plan((t: "m", m: 2))
    grid(columns: (1fr, 7mm), align: (left + top, right + bottom),
      ruled((7mm, 1fr, 9mm, 9mm), ([(a)], [Does this job need BEGIN and COMMIT?], [yes], [no]), D.jobs.enumerate().map(((i, (a, b))) => (strong(str(i + 1)), [#a \ #text(size: 8.4pt, fill: soft-ink, b)], tick-box, tick-box)).flatten(), row-h: 8.2mm, lefts: (0, 1), size: 9.2pt), marks(2))
  }, {
    part("b", m: 1)[In the middle of job 1 the power goes. How many of the 3,000 prices are new? #blank(w: 20mm)]
    part("c", m: 1)[Job 4 is cut off after its first UPDATE. What does the top ten look like? #li(1)]
  })
]
#Q(10, parts: true)[
  A music school hires out practice rooms. Which promise was broken each time, A, C, I or D?
  #table-part("a", m: 3, ruled((6mm, 1fr, 13mm), ([], [the report], [letter]), D.reports.enumerate().map(((i, r)) => (strong(str(i + 1)), r, [])).flatten(), row-h: 5.7mm, lefts: (0, 1), size: 9.2pt))
  #part("b", m: 1)[In reports 1 and 2 a machine stopped. How far had the work got each time? #li(1)]
  #part("c", m: 1)[How can a database turn down a booking like the one in report 4? #li(1)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  A school votes for its student council on tablets. Each student has one vote. The vote is secret, so the database notes only whether somebody has voted, and counts the votes of each candidate: \
  #D.vote.tables.map(t => box(rel(..t))).join(h(9mm)) #h(1fr) #small[#sq("has_voted") is TRUE or FALSE.]
  #part("a", m: 4)[Student 212 votes for candidate 3. Construct the transaction. #sql-lines((none,) * 6, numbers: true, gap: 6.6mm)]
  #part("b", m: 2)[After the first UPDATE the power fails. Describe what stands in the two tables when the server runs again, and what student 212 can do. #lines(2, gap: 6.6mm)]
  #part("c", m: 3)[An older program reads the number of votes, adds 1 and writes the result back. Candidate 3 has #D.vote.votes votes, and two students vote for 3 at the same moment. Explain why the table can say #(D.vote.votes + 1) afterwards. #lines(3, gap: 6.6mm)]
  #part("d", m: 3)[“Thank you, your vote counts,” says the tablet. Explain, with reference to durability, after which statement this sentence may appear. #lines(3, gap: 6.6mm)]
]

#sec([Knock next door], [other points of view], note: [The same idea, seen by four people. Knock on at least two doors.])
#K(1)[You type 1,000 index cards into a new database, one INSERT for each. Its old turning disk manages 50 COMMITs a second. \ The COMMITs take #blank(w: 16mm) if every INSERT is a transaction of its own, and #blank(w: 16mm) if all are one. \ Why does a COMMIT take so long, and an INSERT not? #blank(w: 74mm) \ A COMMIT every 100 cards: they take #blank(w: 16mm), and a power cut costs at most #blank(w: 13mm) cards.]
#K(10)[“Explain what isolation means for a transaction. [2]” Mark the two answers, and say why. \ P: “Isolation means that transactions are isolated from each other.” #h(3mm) #blank(w: 9mm) out of 2 \ Q: “Nobody sees a transaction half done. Whoever looks at the book in the middle of a swap still finds both cards where they were.” #h(3mm) #blank(w: 9mm) out of 2][#li(1)]

#page-end()
#K(3)[In an online game you give a friend your sword. That is two statements: the sword goes into your friend’s bag, and then it goes out of yours. There is no BEGIN and no COMMIT. \ The server stops after the first one. Swords now: #blank(w: 11mm) With the two the other way round: #blank(w: 11mm) \ You test it. Which number do you write down before the test, and compare with afterwards?][#li(1)]
#K(9)[British post offices kept their books on one computer system. On 2 March 2010 it crashed while £4,000 were on the way from one till of a post office into the main one. The printer gave two receipts for £4,000. In the main till all was right, and in the other one £4,000 were missing. Because of gaps in the books of this system, thousands of people had to pay, and hundreds were found guilty in court. By 15 September 2026, a law of 2024 had taken back verdicts against 620 people in England and Wales. \ Which promise of ACID was broken on that day? #blank(w: 34mm) \ What could a log of every step have shown? #blank(w: 90mm) \ A number from a computer stands against the word of a person. Name a question that has to be asked first.][#li(1)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([When every line is typed, the change is safe.], [A savepoint saves what has been done so far.], [Two programs that are each right are right together.], line-gap: 7mm, gap: 1em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.4pt)
    set par(leading: 0.54em)
    list(
      [Trace a power cut: name the line, say what the database does, and write what stands in the rows.],
      [“They are isolated” earns nothing. Say what somebody else sees, and what not.],
      [*Construct* a transaction: BEGIN, each UPDATE with its own WHERE, COMMIT.])
    v(1.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[Half a swap has a name too: a present.]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.3.5")[One helper has locked copy 102 and needs 105. The other one has locked 105 and needs 102. What happens now, and which rule prevents it?][#li(1)]
    M("A2.1.4")[The tablet has sent a vote, and no answer comes. Was the vote counted? What does the tablet do now?][#li(1)]
    M("A3.2.7")[Somebody copies the title of a card into Copy. Card 007 has four copies. A new title changes #blank(w: 9mm) rows. Why in one transaction?][#li(1)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.2pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(0.6mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 14mm, h: 11.5mm), chop(F.code, r: 9mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[One evening of buskers, and all six flats at once.]
]

#let key = keyplan(
  doors-note: [The other six open along this level.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: Agak-agak, the worked example, Landing 1.
      + Lesson 2: Landing 2. Play question 4 first: two helpers, and a sheet of paper that says “103: free”.
      + Homework: Landing 3 and one door, on the site.
      + Next lesson, 18 minutes: question 11, against the clock.
    ]
    kp([Jio a friend], [pull the plug, after question 3])[One writes eight lines like those of question 3 and reads them aloud. The other one says “dark!” at any moment. Both write down who has which copy, and compare.]
    kp([Also can], [more than one right answer])[In question 8(a), four orders are right. In question 11(a), the two UPDATEs may stand in any order. In question 5(d): waits for a person, thinks, asks, goes for coffee.]
    kp([Two speeds], [same flat])[*More time:* in question 3, write the owners of the six copies beside every line. \ *Flying:* how many orders do three helpers have in question 4?]
    kp([Sources], [for the facts])[#text(size: 8.2pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
