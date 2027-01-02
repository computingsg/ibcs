// Blk 5 #02-04: queues. Its plan is blueprint/maps/b2-0204.json, and its listings, the line of its worked example
// and its numbers come from code/make_b2_0204_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.2.4", compact: true)
#let D = json("../gen/b2-0204.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a team's name as a program gets it, between its quote marks
#let q(s) = box(raw("\"" + s + "\""))
#let as-list(v) = "[" + v.map(x => if type(x) == str { "\"" + x + "\"" } else { str(x) }).join(", ") + "]"
#let in-words(v) = v.slice(0, -1).join(", ") + " and " + v.last()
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

// ---------- the pictures ----------
// one team as its bib, with the first letter of its colour
#let bib(label, w: 11mm, ht: 11mm, fill: white, size: 8.6pt) = box(width: w, height: ht, {
  place(polygon(fill: fill, stroke: 0.6pt + ink,
    (0.27 * w, 0mm), (0.4 * w, 0mm), (0.5 * w, 0.11 * ht), (0.6 * w, 0mm), (0.73 * w, 0mm), (w, 0.24 * ht), (0.87 * w, 0.43 * ht),
    (0.78 * w, 0.36 * ht), (0.78 * w, ht), (0.22 * w, ht), (0.22 * w, 0.36 * ht), (0.13 * w, 0.43 * ht), (0mm, 0.24 * ht)))
  place(center + horizon, dy: 0.1 * ht, mono(label.first(), size: size, weight: 700))
})
// a line of teams on the ground, front first. Only the front team is tinted: it is the only one that can come on court
#let row(items, w: 11mm, ht: 11mm, gap: 0.6mm, room: none, ..args) = {
  let places = if room == none { calc.max(items.len(), 1) } else { room }
  box(width: places * (w + gap), height: ht + 0.9mm, {
    place(bottom + left, line(length: places * (w + gap), stroke: 0.8pt + ink))
    for (i, x) in items.enumerate() {
      place(bottom + left, dx: gap / 2 + i * (w + gap), dy: -0.9mm, bib(x, w: w, ht: ht, fill: if i == 0 { c.tint } else { white }, ..args))
    }
  })
}
// the line of the worked example with its two ends named, for the side of the first page
#let named-line = box(width: 100%, {
  set par(leading: 0.42em)
  row(D.film.at(3).queue, w: 11.4mm, ht: 11.4mm, gap: 1.2mm, size: 8.8pt)
  v(-1.2mm)
  grid(columns: (1fr, 1fr), column-gutter: 3mm, align: (left + top, right + top),
    hand(size: 9pt)[the front: next on court],
    align(right, hand(size: 9pt)[the back: a new team joins here]))
})
// the worked example as a strip of pictures: one frame for each call. Its heads use the numbers beside the listings,
// because the line numbers differ between Python and Java
#let film = {
  let frames = D.film
  let said(f) = cond(upper(f.call), weight: 700, size: 7pt, track: 0.05em)
  let gives(f) = text(size: 8.4pt, if f.call == "enqueue" [#mono(f.item, size: 8.2pt, weight: 700) joins] else [gives #mono(f.item, size: 8.2pt, weight: 700)])
  let over(body) = block(width: 100%, inset: (x: 1.2mm, bottom: 1.3mm), stroke: (bottom: 0.6pt + c.deep), align(center, text(size: 7.8pt, fill: c.deep, weight: 600, body)))
  block(width: 100%, above: 0.7em, below: 0.9em, grid(columns: (1fr,) * frames.len(), row-gutter: 1.5mm, column-gutter: 1.2mm, align: center + bottom,
    grid.cell(colspan: 4, over[#num(1) once for each team]), over[#num(2) once], grid.cell(colspan: 4, over[#num(3) #num(4) until the queue is empty]),
    ..frames.map(said),
    ..frames.map(f => align(left, row(f.queue, w: 4.2mm, ht: 6mm, gap: 0.3mm, room: 4, size: 5.8pt))),
    ..frames.map(gives)))
}
// one more row of a table of orders, with two boxes to tick
#let order-row(o) = (text(font: "Fira Mono", size: 8.6pt, weight: 600, o.join(", ")), tick-box, tick-box)

#let pages = flat-pages[
#opener(
  before: (("B2.2.3", [stacks]), ("B2.3.3", [loops])),
  story: [The site lines up print jobs and sorts stacks from queues, in lesson B2.2.4.],
  side: { v(2.6mm); named-line },
  agak: [It is 5 pm at the street soccer court beside the block. Two teams play, and the other teams wait in a line by the gate. The rules of the court: the winner stays on, and the loser joins the back of the line.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 9, and see the last page.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) Six teams take turns, and a match lasts #D.minutes minutes. How many minutes does a team that has just lost wait before it plays again?], blank(w: 14mm),
        [(b) Three stools on a stack could come home in 5 orders. Three teams join one line. In how many orders can they come on court?], blank(w: 14mm),
        [(c) A Python list holds #D.many teams, and the front one is taken out. How many teams must move?], blank(w: 14mm))
    })])

#sec([Like this], [one line, call by call], note: [Only the tinted team can come on court.])
#in-words(D.teams) come to the court in that order, and each team joins the back of the line. A line like this is a *queue*. It has four calls: enqueue, front, dequeue and isEmpty.
#film
#grid(columns: (77mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
  listing(D.py_court, lang: "python", title: "Python", size: 7.2pt, tags: ("5": 1, "6": 2, "7": 3, "8": 4)),
  listing(D.jv_court, lang: "java", title: "Java", size: 7.2pt, tags: ("4": 1, "6": 2, "7": 3, "8": 4)))
#v(-1.6mm)
#small-note[Both print #k(D.out_court.at(0)): the team at the front, and how many teams wait. Then come four lines, from #k(D.out_court.at(1)) to #k(D.out_court.last()). Java needs #text(size: 7.6pt, k("import java.util.LinkedList;")) and #text(size: 7.6pt, k("import java.util.Queue;")) above its class.]
#tint-note([Your turn])[Another evening the teams come in the order #D.turn.join(", "). \ Line 6 prints #blank(w: 13mm) #blank(w: 8mm). #h(2mm) The order on court is #blank(w: 13mm), #blank(w: 13mm), #blank(w: 13mm), #blank(w: 13mm).]
#v(1fr)
#align(right, box(width: 96mm, align(left, notice([Court notice], turn: -1deg)[The team that has waited longest plays next. \ The team that shouts loudest does not.])))

#page-end()
#sec([Die die must know], [four calls], note: [The numbers are the ones beside the listings.])
#block(width: 100%, above: 0.7em, below: 0.7em, {
  set text(size: 9.4pt)
  table(columns: (7mm, 17mm, 1fr, 32mm, 32mm), align: (center + horizon, left + horizon, left + horizon, left + horizon, left + horizon), inset: (x: 4pt, y: 3.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([], [the call], [what it does], [Python, on a deque], [Java, on a Queue]),
    goal(1), [*enqueue*], [puts an item at the back], k("queue.append(x)"), k("queue.add(x)"),
    goal(2), [*front*], [gives the front item, and leaves it there], k("queue[0]"), k("queue.peek()"),
    goal(3), [*isEmpty*], [asks whether the queue is empty, and changes nothing], k("len(queue) == 0"), k("queue.isEmpty()"),
    goal(4), [*dequeue*], [takes the front item off, and gives it back], k("queue.popleft()"), k("queue.poll()"))
})
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([First in, first out.], [The item that has waited longest leaves first. For short: FIFO.]),
    ([Two ends.], [Items join at the back and leave from the front. A stack has one open end.]),
    ([Underflow.], [A dequeue from an empty queue. Python stops the program. Java's #k("poll()") gives #k("null").]),
  ).map(((a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Teams come to the court while matches go on.
  #v(0.4mm)
  #grid(columns: (62mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_trace, lang: "python", size: 7.6pt),
    {
      set text(size: 9.4pt)
      table(columns: (17mm, 1fr, 20mm), rows: (auto,) + (6.3mm,) * 5, align: (x, y) => (if x == 1 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
        stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
        ..thead([after line], [the queue, front first], [printed]),
        [4], hand(size: 9.6pt)[Red, Blue], hand(size: 9.6pt)[nothing],
        [5], [], [], [7], [], [], [8], [], [], [9], [], [])
    })
  #part("a", m: 2)[Fill in the four empty rows. Write each queue with its front on the left.]
  #part("b", m: 1)[Line 10 prints #blank(w: 14mm). After it, #k("len(queue)") is #blank(w: 9mm).]
]
#Q(2, parts: true)[
  Two helpers run the same six calls: add #q("Red"), add #q("Blue"), take, add #q("Green"), take, take.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((16mm, 1fr, 27mm, 27mm, 27mm), ([helper], [keeps the teams in], [the first take], [the second], [the third]),
      ([A], align(left, [a list, and takes with #k("pop()")]), [], [], [],
       [B], align(left, [a deque, and takes with #k("popleft()")]), [], [], []), row-h: 6.2mm, first: center)
  })
  #part("a", m: 2)[Fill in the two rows.]
  #part("b", m: 1)[Which helper serves the team that has waited longest? #blank(w: 9mm) #h(3mm) Its rule, for short: #blank(w: 18mm)]
]
#Q(3, parts: true)[
  The gecko changes line 8 of the worked program to #k("team = queue.pop()").
  #part("a", m: 1)[It still prints #k(D.out_court.at(0)). Then the order on court is #blank(w: 13mm), #blank(w: 13mm), #blank(w: 13mm), #blank(w: 13mm).]
  #part("b", m: 1)[Python gives no error message. What has the queue become, and which team should complain? #ln(1)]
  #part("c", m: 1)[In Java, #k("queue.pop()") does not compile: a #k("Queue<String>") has no such call. Which helps the programmer more, Python's silence or Java's refusal? Say why. #ln(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  Now the loser joins the back of the line. `stays` is the team that stays on court, and `comes` is the team that comes on. Line 6 holds the winners of three matches.
  #v(0.4mm)
  #grid(columns: (81mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_round, lang: "python", size: 7.6pt),
    {
      part("a", m: 1)[Line 5 prints #k(D.round_first). Predict the next three lines.
        #v(-1.4mm)
        #stack(spacing: 0mm, ..range(3).map(i => box(width: 46mm, height: 6mm, stroke: (bottom: 0.7pt + ink))))]
      part("b", m: 1)[The queue after the loop, front first: \ #blank(w: 58mm)]
    })
  #part("c", m: 1)[Red lost match 1. It sits out #blank(w: 9mm) matches: at #D.minutes minutes a match, it waits #blank(w: 9mm) minutes.]
]
#Q(5, parts: true)[
  Work back from the matches. Another evening, five teams played by the same rules: #D.matches.map(m => m.join(" v ")).join(", "). The team that stayed on is named first.
  #part("a", m: 1)[The winners of matches 1 to 4: #h(1mm) #blank(w: 16mm), #blank(w: 16mm), #blank(w: 16mm), #blank(w: 16mm)]
  #part("b", m: 1)[At the start, three teams waited. Front first: #h(1mm) #blank(w: 16mm), #blank(w: 16mm), #blank(w: 16mm)]
  #part("c", m: 1)[After match 5, the team that comes on is #blank(w: 16mm), because it lost match #blank(w: 9mm).]
]
#Q(6, parts: true)[
  Three new teams join one line in the order #D.three.join(", "). Matches go on while they arrive. Can they come on court in each of these orders? Tick one box in each row.
  #part("a", m: 1)[#block(width: 100%, above: 0pt, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 8mm,
      ruled((1fr, 16mm, 16mm), ([the teams come on], [can], [cannot]), D.six.slice(0, 3).map(order-row).flatten()),
      ruled((1fr, 16mm, 16mm), ([the teams come on], [can], [cannot]), D.six.slice(3).map(order-row).flatten()))
  })]
  #part("b", m: 1)[Three stools on a stack could come home in five orders. Why can a queue give so few? #ln(1)]
  #part("c", m: 1)[#D.two_lines.at(1).first() moves to a second line at the other gate, and the next team may come from the front of either line. Now #blank(w: 9mm) orders can happen. One that still cannot: #blank(w: 38mm)]
]
#Q(7, parts: true)[
  Say it in the other language: fill in the three empty places. The table of the four calls will help.
  #part("a", m: 2)[#block(width: 100%, above: 0pt, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 1fr), ([Python], [Java]), (align(left, k("queue.append(\"Pink\")")), [], [], align(left, k("String team = queue.peek();")), [], align(left, k("String team = queue.poll();"))), row-h: 6.2mm, first: left)
  })]
  #part("b", m: 1)[On an empty queue, #k("popleft()") stops the program. Java's #k("poll()") gives #k("null") and goes on, and its #k("remove()") stops the program. The closer translation of #k("popleft()") is #blank(w: 22mm).]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  A video arrives in frames, which wait in a queue. At each tick the player shows one frame, or the video freezes. `arrive` holds the number of frames that come in at each tick.
  #v(0.4mm)
  #grid(columns: (63mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_buffer, lang: "python", size: 7.6pt),
    {
      part("a", m: 1)[The program prints #k("show"), #k("show"), and then \ #blank(w: 14mm), #blank(w: 14mm), #blank(w: 14mm), #blank(w: 14mm).]
      part("b", m: 1)[Which line keeps an empty queue from stopping the program? #blank(w: 9mm)]
      part("c", m: 1)[On a stack, in what order would the three frames of tick 4 be shown? Why must it be a queue? #ln(1)]
    })
  #part("d", m: 1)[Count the freezes. Above line 4: #blank(w: 26mm) #h(3mm) Under line 11: #blank(w: 40mm)]
]
#Q(9, parts: true)[
  A plain list can serve as a queue too. Take #k("teams = " + as-list(D.teams)), where #k("teams.pop(0)") takes out the front team.
  #part("a", m: 1)[After that call, #q("Blue") is at index #blank(w: 9mm), and #blank(w: 9mm) teams have moved one place.]
  #part("b", m: 1)[With #D.many teams, one #k("pop(0)") moves #blank(w: 12mm) teams. A deque's #k("popleft()") moves #blank(w: 12mm).]
  #part("c", m: 1)[To empty that list from the front, one team at a time, takes #D.all_moves moves in all. Why does the cost of #k("pop(0)") matter more on a busy evening than on a quiet one? #ln(1)]
]
#Q(10, parts: true)[
  Another way with a plain list: nobody moves. An index, `front`, moves along the list.
  #v(0.4mm)
  #grid(columns: (81mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_front, lang: "python", size: 7.6pt),
    {
      part("a", m: 1)[Line 7 prints #blank(w: 14mm) #blank(w: 9mm) #blank(w: 9mm)]
      part("b", m: 1)[Do the teams still leave in the order in which they came? #blank(w: 10mm)]
      part("c", m: 1)[Nothing moved. What has this way cost after an evening of 500 teams? #ln(1)]
    })
]

#sec([Jio a friend], [set your own question])
Write six calls for an empty queue: four enqueues and two dequeues, mixed as you like, with no dequeue from an empty queue. A friend writes what each dequeue gives back, and the queue at the end.
#jio-box(q-lines: 3, a-lines: 3)

#page-end()
#land(4)
#Q(11, parts: true)[
  Before the exams, students wait outside the staff room to ask a teacher their questions, first come, first served. A queue holds the minutes that each student needs, front first. Every part starts from this queue: #h(1mm) #k("needs = deque(" + as-list(D.needs) + ")")
  #part("a", m: 2)[State what #k("needs.popleft()") returns #blank(w: 12mm), and the value of #k("needs[0]") after that call #blank(w: 12mm).]
  #part("b", m: 2)[Outline why a queue is the right structure for this line. #ln(2)]
  #part("c", m: 4)[The teacher has `left` minutes. Construct code that takes students from the front for as long as the first one needs no more than the minutes that are left. It outputs the number of students that the teacher sees. The code must not fail when the queue becomes empty. #v(0.6mm) #code-paper(rows: 7)]
  #part("d", m: 2)[With #D.short minutes left, the code stops at the student who needs 7 minutes, and a student behind needs only 1. Describe what a rule of "shortest first" would change, and give one reason against it. #ln(2)]
]

#sec([Knock next door], [other points of view], note: [The same queue looks different from each flat. Knock on at least two doors.])
#K(4)[A supermarket has five cashiers and five lines, and you always seem to pick the slow one. A bank has one line that feeds all its counters. With five lines, can a shopper who came after you be served before you? #blank(w: 10mm) With one line? #blank(w: 10mm) Which works better for you, and what does it cost the shop?][#ln(1)]
#K(5)[On results day, #D.students students open the school's results page in the same second. The server answers #D.rate requests a second, and the rest wait in a queue. The last student waits #blank(w: 10mm) seconds. A second server makes that #blank(w: 10mm) seconds. It costs money all year, and the rush comes once a year. What would you do?][#ln(1)]

#page-end()
#sec([Knock next door], [one more door])
#K(6)[The line at the court is fair: no team passes another. Still, the best team has played for an hour, and a team of Primary 4 pupils gets five minutes each time. Which rule does that, the queue or "winner stays"? #blank(w: 24mm) Change one rule of the court so that the teams play more equally, and say what it costs the best team.][#ln(1)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([A dequeue gives back the item that joined last.], [front takes the first item out of the queue.], [A queue has one open end, like a stack.])

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.3.3")[Round robin is a queue that goes round. Three jobs wait, front first: P1 needs 3 ms, P2 needs 2 ms and P3 needs 4 ms. The job at the front runs for 2 ms. If it is not finished, it joins the back. Write the jobs in the order in which they finish.][#ln(1)]
    v(1.2mm)
    M("B2.2.3")[Two stacks can serve as one queue. Push every team onto stack A. Then pop each one from A and push it onto B. The team that went onto A first now comes off B #blank(w: 14mm).]
    v(1.2mm)
    M("B2.4.1")[A #k("popleft()") takes one step for 4 teams and for 4,000, so it is O(#blank(w: 9mm)). A #k("pop(0)") on a list of n teams moves n − 1 of them, so it is O(#blank(w: 9mm)).]
    v(1.2mm)
    M("B2.3.3")[A loop starts with #k("while len(queue) > 0:") and each pass takes one team from the front and puts one team at the back. Why does it never end?][#ln(1)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(3mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      Play winner stays with a coin. Two friends "play" and four wait in a line. Toss the coin for each match: the loser walks to the back. \
      A program played 200 evenings for each size.
      #v(-0.8mm)
      #grid(columns: (auto, auto, auto), column-gutter: 5mm, row-gutter: 1.2mm, align: (right, right, right),
        text(size: 7.4pt, fill: soft-ink)[teams], text(size: 7.4pt, fill: soft-ink)[a loser sits out], text(size: 7.4pt, fill: soft-ink)[and waits],
        ..D.relak.map(r => ([#r.teams], [*#r.sits_out* matches], [#r.minutes minutes])).flatten())
      #v(-0.8mm)
      With 12 teams, is it time for a second court?
    ]
  })

#sec([Lobang], [exam tips])
- In a trace, write the whole queue after every call, and say which end is the front.
- A definition needs both ends: items join at the back and leave from the front.
- "Fits the job" needs the job: say who must be served next, and why that is the one who has waited longest.

#v(1fr)
#next-door-line[Bring your traces. The problem set mixes all four flats.]
]

#let key = keyplan(
  doors-note: [Doors 4, 5 and 6 are open on this level already. Here they look at a queue.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the line call by call, both listings, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 15 minutes.
    ]
    kp([Play it out], [before the listings])[Six pupils are teams, and two of them stand "on court". Flip a coin for each match: the loser walks to the back of the line. After ten matches, ask who has sat out the most, and why nobody passed anybody.]
    kp([Two speeds], [same flat])[*More time:* act out question 2 with three pupils, once as helper A and once as helper B. \ *Flying:* on a computer, time #k("pop(0)") on a list against #k("popleft()") on a deque for 100,000 teams, and explain the two times with question 9.]
    kp([Sources], [for the facts])[#text(size: 8.6pt, F.map.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ]))]
  })
