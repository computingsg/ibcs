// Blk 3 #04-04: Distributed databases. Its plan is blueprint/maps/a3-0404.json. Its rows, drawings, timetables and cases
// come from code/make_a3_0404_data.py, which takes them from code/three_cities.py and the rows of the cards, and checks them.
// Places to write are left empty here, and answers are not kept here.
#import "../network.typ": *
#import "../tables.typ": *
#import "../flat.typ": *     // after the two kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A3.4.4", compact: true)
#let D = json("../gen/a3-0404.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt, inset-y: 2.2pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: inset-y),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
// one and two lines to write on, a little closer than in a short flat
#let w1 = lines(1, gap: 6.4mm)
#let w2 = lines(2, gap: 6.4mm)
// the rest of a line to write on
#let rest = box(width: 1fr, height: 5.6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// a sentence under a question: the word of the exam for what has just been done
#let word(body) = block(above: 0.55em, below: 0em, text(size: 9.6pt, body))

// twelve slots as a strip: the machines in their order, four slots side by side on each
#let strip(s, w: 6.6mm, gap: 3mm) = {
  let cell(k, on) = box(width: w, height: 6mm, stroke: 0.8pt + ink, fill: if on { c.tint } else { white }, align(center + horizon, text(font: "Fira Mono", size: 8pt, weight: if on { 700 } else { 400 }, str(k))))
  let machine(name, slots, on) = block({
    block(below: 1.2mm, cond(name, weight: 700, size: 8pt, track: 0em))
    grid(columns: slots.len(), column-gutter: -0.8pt, ..slots.map(k => cell(k, on(k))))
  })
  grid(columns: 5, column-gutter: gap, align: left + horizon,
    ..s.homes.enumerate().map(((m, slots)) => machine("machine " + str(m), slots, k => k in s.given)),
    pad(top: 4mm, text(size: 11pt, fill: c.deep, sym.arrow.r)),
    machine("machine 3", s.given, k => true))
}

#assert(D.looked_for == 105 and D.by_copy.at(0).rows.map(r => r.at(0)) == (102, 105, 108, 111, 114) and D.by_card.map(m => m.rows.len()) == (9, 3, 2) and D.by_copy.map(m => m.rows.len()) == (5, 4, 5), message: "the worked example")
#assert(D.ranges == (("003", "012"), ("019", "028"), ("034", "041")), message: "the ranges of rule 1")
#assert(D.four.all == 14 and D.four.move == 11 and D.slots.n == 12 and D.slots.given == (3, 7, 11), message: "question 3")
#assert(D.ladder.steps.len() == 8 and D.swap == (giver: 108, taker: 640), message: "question 4")
#assert(D.price.old == 30 and D.price.new == 34 and D.price.at("at") == "10:00" and D.room == (architects: 30, rooms: 4000, room: 214, version: 5) and D.post == (city: 20, room: 0.1), message: "questions 8 and 10, door 3")

#let pages = flat-pages[
#opener(
  before: (("A2.1.4", [lost messages]), ("A3.3.6", [the letters of ACID])),
  story: [On the site, lesson A3.4.4 follows a messaging app in three countries.],
  agak: [*An estate turns fifty and prints picture cards* of things that everybody there knows, such as the house gecko. Every home finds five in its letterbox, and no card is for sale. On Saturdays people swap them, and three years later two other cities do it too.

    Singapore, Penang and Surabaya swap by post. One machine is too small and too far away for everybody, so the book lies on three. But nobody should have to know which machine has a card. Which rows go where?
    #block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
      set text(size: 9.4pt)
      set par(leading: 0.5em)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      grid(columns: (5.5mm, 1fr), row-gutter: 2.2mm, align: left + top,
        [(a)], [14 copies go on three machines. Which rule spreads them more evenly? \ #pick[by the number of the card] #h(5mm) #pick[by the number of the copy]],
        [(b)], [Somebody asks for copy #D.looked_for. You know the rule, but not the rows. Can one machine be enough? #h(1fr) #pick[yes] #h(4mm) #pick[no]])
    })],
  side: { v(2mm); align(center, net(D.cities, u: 0.9mm)) })

#sec([Like this], [two rules for 14 copies], note: [A card is a kind. A copy is one thing, with a number of its own.])
#{
  let three(list) = grid(columns: (auto,) * 3, column-gutter: 2mm, align: left + top, ..list.map(table-of))
  let says(body) = { set text(size: 9.3pt); set par(leading: 0.5em); body }
  grid(columns: (auto, 1fr, auto), align: (left + top, center + top, left + top),
    box(width: 85.6mm, {
      says[*Rule 1, by the card.* 003 to 012 go on machine 0, 019 to 028 on machine 1, and 034 to 041 on machine 2.]
      v(-1mm)
      three(D.by_card)
      place(bottom + right, box(width: 55mm, align(left, says[*Where is copy #D.looked_for?* The rule wants to know the card, and you have only the number of the copy. You would need its card first.])))
    }),
    line(length: 54mm, angle: 90deg, stroke: 0.6pt + rule-grey),
    box(width: 85.6mm, {
      says[*Rule 2, by the copy.* Divide the number of the copy by 3. What is left over is the machine: #raw("copy_id mod 3").]
      v(-1mm)
      three(D.by_copy)
      v(1mm)
      says[*Where is copy #D.looked_for?* You work it out: #D.looked_for mod 3 = 0. So you ask machine 0.]
    }))
}
#block(above: 0.7em, text(size: 8.6pt, fill: soft-ink)[Our tables are small, so that you can see every row. A real one has millions of rows.])
#block(above: 0.9em, below: 0.6em)[*In the words of the exam.* A database that lies on several machines and looks like one is a *distributed database*. To share out its rows is *partitioning*: rule 1 goes by *range*, and rule 2 by *hash*. A third rule goes by a *list*, such as all owners from Penang on the machine in Penang. A fourth deals the rows out in turn, like cards: *round-robin*.]
#tint-note([Your turn])[Work it out, then look: copy 110 is a card 028. #h(1fr) By rule 1 on machine #blank(w: 9mm), by rule 2 on machine #blank(w: 9mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    [*One row in one place* is partitioning. One row in several places is *replication*.],
    [*Whoever asks need not know where a row lives.* This is *location transparency*.],
    [*A cut line does not say why it is silent.* The message may be lost, or the answer, or the machine.],
  ).map(b => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Three new copies come into the book.
  #table-part("a", m: 3, [
    On which machine does each of them go?
    #v(-1mm)
    #ruled((26mm, 26mm, 1fr, 1fr), ([new copy], [its card], [machine, by rule 1], [machine, by rule 2]), D.new.map(r => (str(r.at(0)), r.at(1), [], [])).flatten(), row-h: 7mm, lefts: ())
  ])
  #part("b", m: 1)[How many rows does each machine have now, in the order of machines 0, 1 and 2? \ By rule 1: #blank(w: 12mm) , #blank(w: 12mm) , #blank(w: 12mm) #h(12mm) By rule 2: #blank(w: 12mm) , #blank(w: 12mm) , #blank(w: 12mm)]
]
#Q(2, parts: true)[
  You know the rule, but not the rows. At worst, how many of the three machines must you ask?
  #table-part("a", m: 3, ruled((1fr, 42mm, 42mm), ([the question], [rule 1, by the card], [rule 2, by the copy]), ([Which card is copy #D.looked_for?], [], [], [Who has a card 007?], [], [], [How many copies are there in all?], [], []), row-h: 7mm))
  #part("b", m: 1)[On Saturdays people ask all day: who has this card? Which rule do you choose for that, and what is not so nice about it? #ln(2)]
]
#Q(3, parts: true)[
  The book grows, and a fourth machine joins: machine 3.
  #table-part("a", m: 2, [
    First idea: #raw("copy_id mod 4") in place of #raw("copy_id mod 3"). Tick the copies that have to move.
    #v(-1mm)
    #ruled((42mm,) + (1fr,) * 6, ([copy], ..D.four.copies.map(str)), ([machine now: mod 3], ..D.four.now.map(str), [machine then: mod 4], ..([],) * 6, [has to move], ..(tick-box,) * 6), row-h: (5.6mm, 7mm, 6.2mm))
  ])
  #part("b", m: 2)[Of all #D.four.all copies, #D.four.move have to move. Second idea: *#D.slots.n slots*. The slot of a copy is #raw("copy_id mod 12"), and the new machine gets one slot from each of the others.
    #block(above: 0.8em, below: 0.8em, strip(D.slots))
    Which of the #D.four.all copies move now? #rest]
  #part("c", m: 1)[Why do so few copies move? #ln(1)]
  #word[Large stores do the same with 16,384 slots.]
]
#v(2mm)
#notice([Relak one corner], turn: -0.3deg)[Two friends write to each other by post. “Saturday at eight?” “Yes!” “Good, I have your yes.” “And I have your good.” However long they go on, one of them never knows if the last letter has arrived.]

#page-end()
#land(2)
#Q(4, parts: true)[
  From now on each city keeps the rows of its own people. Kakak in Singapore and Nenek in Penang swap by post: copy #D.swap.giver against copy #D.swap.taker. Both machines have to change a row, or neither of them.
  #beside(ladder(D.ladder, u: 0.84mm), gap: 5mm, [
    So a program, *the desk*, asks both first. Whoever says yes writes it down, and keeps the copy for this swap.
    #part("a", m: 1)[Messages on this good day: #blank(w: 11mm) \ If three cities take part: #blank(w: 11mm)]
  ])
  #part("b", m: 1)[Penang does not answer “ready?”. What does the desk tell Singapore? #rest \ Who has which copy at the end? #rest]
  #part("c", m: 2)[On another day Singapore has said yes, and then hears nothing for an hour. \ What may have happened in Penang by now? #rest \ So may Singapore give copy #D.swap.giver to somebody else? #rest]
  #part("d", m: 1)[The desk has said “do it”, and Penang is silent. What does the desk do now? #rest]
  #word[First ask, then decide for all: this *two-phase commit* keeps a swap all or nothing on several machines.]
]
#Q(5, parts: true)[
  Every city has the whole list of promises, and sends each change to the others. The gecko’s rule for a cut line: every city goes on as before, and when the line is back, the later change counts.
  #beside(ruled((11mm, 64mm), ([time], [what happens]), D.cut.flatten(), row-h: 5.4mm, lefts: (0, 1), size: 9.1pt), gap: 5mm, [
    #part("a", m: 1)[It is 14:10. To whom is copy 107 promised? \ In Singapore: #rest #h(2mm) In Penang: #rest]
    #part("b", m: 1)[Whose promise counts after 14:20, and to whom is that unfair? #rest]
  ])
  #part("c", m: 1)[Copy 107 itself lies in Singapore. Write a better rule for the time when the line is cut. #w1]
  #part("d", m: 2)[Each rule has a price. What does yours cost? #rest \ And what does the gecko’s cost? #rest]
]
#Q(6, parts: true)[
  Now every row stands on all three machines. *The rule of two:* a change counts as soon as two machines have it. Whoever reads asks two, and takes the row with the higher version number.
  #part("a", m: 1)[The machine in Surabaya is off while copy 103 gets version 8, and comes back with version 7. You ask two machines. Surabaya says #blank(w: 9mm), and Penang says #blank(w: 9mm). Version #blank(w: 9mm) counts.]
  #part("b", m: 1)[Why does a reader always meet the newest version, whichever two are asked? #w1]
  #part("c", m: 1)[“One is enough for a change, and one for a question.” What can happen? #rest]
  #part("d", m: 1)[One machine breaks down and never comes back. What can people still do? #rest]
  #word[To go on although a part is broken is *fault tolerance*. But as long as a line is cut, no store can do both: answer everybody at once, and be right everywhere.]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  A school trains guide dogs in three countries. The people who train them stand in one table: \
  #rel(D.trainer.name, ..D.trainer.cols)
  #table-part("a", m: 2, [
    For each wish a table is cut by rows, cut by columns, or copied. Write which.
    #v(-1mm)
    #ruled((6mm, 1fr, 36mm), ([], [the wish], [what to do with the table]), D.wishes.enumerate().map(((i, w)) => (str(i + 1), w, [])).flatten(), row-h: 6.4mm, lefts: (0, 1), size: 9.1pt)
  ])
  #part("b", m: 1)[After wish 2 there are two tables. Which column has to stand in both, and why? #w1]
  #part("c", m: 1)[The new table is called Pay. Write the line with JOIN that puts names and pay side by side. #sql-lines((("JOIN", 24mm, "ON", none),))]
  #part("d", m: 1)[Somebody breaks into the machine of a country where the head office is not. What can they read after wishes 1 and 2, and what can they not read? #w1]
  #word[Pieces cut by rows are *horizontal fragments*, and pieces cut by columns are *vertical fragments*.]
]
#Q(8, parts: true)[
  A site for hostels has a copy of its prices in three cities. At #D.price.at("at") a bed goes from #D.price.old to #D.price.new dollars, in the copy in Oslo. Here is what five people saw.
  #beside(ruled((13mm, 20mm, 14mm), ([time], [the copy in], [shows]), D.price.seen.map(r => r.map(str)).flatten(), row-h: 5mm, lefts: (0, 1), inset-y: 1.6pt), gap: 7mm, [
    #part("a", m: 2)[Between which two times did the change arrive? \ In Lima: between #blank(w: 15mm) and #blank(w: 15mm) \ In Perth: between #blank(w: 15mm) and #blank(w: 15mm)]
  ])
  #v(1.2mm)
  #grid(columns: (62mm, 1fr), column-gutter: 5mm, align: left + top,
    block(width: 100%, above: 0.6em, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 6pt))[#set text(size: 9.2pt); #set par(leading: 0.5em, spacing: 0.7em)
      Three promises about copies:

      *Strong consistency:* whoever reads sees the last change.

      *Causal consistency:* nobody sees an answer before its question.

      *Eventual consistency:* every copy gets the change in the end, and nobody promises when.],
    {
      part("b", m: 1)[Which promise has this site not made? #rest \ The row that shows it: #rest]
      table-part("c", m: 2, [
        Which promise is enough, and no more than needed?
        #v(-1mm)
        #ruled((1fr, 28mm), ([on the site], [the promise]), ([the last free bed], [], [questions, and their answers], [], [how many people looked today], []), row-h: 6mm, size: 9.1pt)
      ])
    })
]
#Q(9)[
  Every machine has a copy of all rows. Can, or cannot? Give the reason in a few words.
  #ruled((62mm, 9mm, 12mm, 1fr), ([], [can], [cannot], [because]), D.says.map(s => (s, tick-box, tick-box, [])).flatten(), row-h: 9mm, size: 9.1pt)
  #word[With different products a system is *heterogeneous*, and with one product it is homogeneous.]
]

#page-end()
#Q(10, parts: true)[
  #D.room.architects architects work on one plan of a hospital with #num(D.room.rooms) rooms. Each room is a row with a version number, and room #D.room.room has version #D.room.version. Two of them open it. The first makes the window wider and saves, “if it is still version #D.room.version”. Then the second saves a different window, also “if it is still version #D.room.version”.
  #part("a", m: 2)[Which version does room #D.room.room have now? #blank(w: 12mm) What happens to the second change? #w1]
  #part("b", m: 1)[Like that also can: whoever opens a room shuts it for everybody else, until they are done. What would the second person have found then? #rest]
  #part("c", m: 1)[On this plan two people open the same room about once a month. Which of the two ways do you choose, and why? #w1]
  #word[To shut a row is a *lock*. To check at the end whether somebody was quicker is called *optimistic*. Both keep two people from spoiling each other’s work: concurrency control.]
]
#land(4)
#Q(11, parts: true)[
  A firm hires out cars in 12 countries, and has a data centre in each of them. A car can be picked up in one country and given back in another. The firm has one distributed database, with the tables Car, Customer, Booking and Price.
  #part("a", m: 2)[Outline what is meant by location transparency. #lines(2, gap: 6.5mm)]
  #part("b", m: 4)[The rows of Booking lie in the country where the car is picked up. Explain *one* advantage and *one* disadvantage of this. #lines(4, gap: 6.5mm)]
  #part("c", m: 3)[A car is picked up in France and given back in Spain, so two data centres have to change a row. Describe how a two-phase commit keeps these two rows consistent. #lines(3, gap: 6.5mm)]
  #part("d", m: 4)[Price is copied to all 12 countries, and a copy may be some minutes old. Evaluate this decision. #lines(4, gap: 6.5mm)]
]
#sec([Lobang], [exam tips])
#{
  set text(size: 9.6pt)
  list(
    [*Partitioning or replication?* Say which. “The data are distributed” can mean both.],
    [*Two-phase commit:* each of the two phases earns a mark, and so does what happens after a no.],
    [*How right must an answer be?* Say first whom an old value harms, and how much. Then judge.])
}

#page-end()
#sec([Knock next door], [other points of view], note: [Knock on at least two doors.])
#K(1)[“In October 2018 our main data centre on the east coast was cut off for 43 seconds. A program handed the writing over to the west coast. It took 24 hours until all was well again.” \ What did each coast have when the line was back? #rest \ Why did they not simply go on with the data of one coast? That is quicker. #w1 Write a rule that keeps 43 seconds from costing a day. #w1]
#K(3)[“My test of the swap by post runs in one room, and is quick as lightning.” Say a message takes #D.post.city~ms between cities, and #D.post.room~ms in the room (our numbers). The desk asks both cities at once. \ From the first “ready?” to the last “done”: #blank(w: 14mm) ms between cities, and #blank(w: 14mm) ms in the room. \ In between, both rows are locked. What does this test not show, and how would you change it? #w1]
#K(9)[“An old answer now, or the right one later?” A large web shop never refuses to put something into your basket, even when its machines cannot hear each other. Afterwards it puts the baskets together. Nothing that you added gets lost. Something that you took out can come back. \ Why does the shop do it this way? #rest \ Find a case for each answer, and say what would go wrong the other way round. #w2]

#grid(columns: (1fr, 84mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([With more copies every change gets quicker.], [The best rule spreads the rows evenly.], [Even when the line is cut, a good database gives everybody the right answer at once.], line-gap: 6.6mm, gap: 0.8em)
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.3pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A2.2.3")[A file lies on 31 players’ computers, or on one server. One computer is switched off. In which case do you still get the file for sure? #blank(w: 26mm)]
    M("A2.1.4")[In TCP a segment gets lost. How does the sender notice, and what does it do? #blank(w: 62mm)]
    M("A3.3.6")[Which letter of ACID says: all of it, or nothing? #blank(w: 28mm)]
    v(2mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[Two make a cluster.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: page one, then questions 1 to 3.
      + Lesson 2: the game below, questions 4 to 6.
      + Homework: Landing 3 and a door, marked on the site.
      + Next lesson, 20 minutes: question 11.
    ]
    kp([Jio a friend], [three cities, before question 4])[Three are machines, each with a slip that says who owns copy 103. A fourth, the desk, changes the owner by slips of paper only. One slip gets lost, and nobody knows which. Do all three agree? Find a way that works, whichever slip is lost.]
    kp([Also can], [more than one right answer])[In questions 2(b), 5(c), 5(d) and 10(c), and at all doors, the marks are for the reason. At door 9 a good case says who is hurt. In question 4(c) a real city also asks the desk again, which has written down what it decided.]
    kp([Two speeds], [same flat])[*More time:* lay the copies out as slips, once for each rule. \ *Flying:* in question 3 a fifth machine joins. Which slots does it get, so that few rows move?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
