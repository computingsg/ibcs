// B4.1.2, evaluating linked lists. Its plan is blueprint/maps/b4-0102.json, and its listings, pictures, events and
// tables come from code/make_b4_0102_data.py, which runs the printed code in both languages.
#import "../flat.typ": *
#import "../lists.typ": linked, slots
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B4.1.2", compact: true)
#let D = json("../gen/b4-0102.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// 4000 becomes 4,000
#let num(n) = if n < 1000 { str(n) } else { str(calc.quo(n, 1000)) + "," + ("000" + str(calc.rem(n, 1000))).slice(-3) }
#let ha(x) = hand(size: 9.6pt, if type(x) == content { x } else { str(x) })
// a table with a ruled head. With m, every row that the learner fills earns m marks, and they stand in the margin.
// cells: thin lines between the columns, for a table with cells to write in
#let ruled(cols, heads, rows, row-h: 5.8mm, lefts: (0,), m: none, given: 0, size: 9.4pt, cells: false, inset-y: 2.4pt) = block(width: 100%, above: 0.55em, below: 0.35em, breakable: false, {
  set text(size: size)
  table(columns: cols, rows: (auto,) + (row-h,) * rows.len(), align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: inset-y),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if cells and x > 0 and y > 0 { 0.5pt + rule-grey } else { none }),
    ..thead(..heads),
    ..rows.enumerate().map(((i, row)) => row.enumerate().map(((j, cell)) => if m != none and i >= given and j == row.len() - 1 {
      [#plan((t: "m", m: m))#cell#place(right + horizon, dx: 9mm + 3.4pt, marks(m))]
    } else { cell })).flatten())
})
// the letter of a part that is a row of a table
#let row(l, body) = [(#l) #h(1.5pt) #body]
// a part whose mark stands at the end of its own line, for a part that does not reach the margin
#let part-in(l, m, body) = block(above: 0.75em, below: 0.5em, width: 100%, inset: (left: 6mm))[#plan((t: "m", m: m))#h(-6mm)#box(width: 6mm)[(#l)]#body #h(1fr) #marks(m)]
// a picture with a line of words under it
#let shown(pic, words) = stack(spacing: 1.7mm, pic, text(size: 8.2pt, fill: soft-ink, words))
#let way(name) = cond(upper(name), weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
// the sign of a barber's shop: a pole with stripes
#let pole(h: 25mm, w: 6.4mm) = box(width: w, height: h, {
  place(top + center, rect(width: w, height: 2.6mm, fill: ink, radius: (top: 2mm, bottom: 0.4mm)))
  place(bottom + center, rect(width: w, height: 2.6mm, fill: ink, radius: (top: 0.4mm, bottom: 2mm)))
  place(top + center, dy: 2.6mm, box(width: w - 1.2mm, height: h - 5.2mm, clip: true, stroke: 0.7pt + ink, fill: white, {
    for i in range(-1, 7) { place(top + left, dy: i * 5.2mm, polygon(fill: if calc.even(i) { c.deep } else { ink }, (0mm, 4mm), (w, 0mm), (w, 1.9mm), (0mm, 5.9mm))) }
  }))
})

#assert(D.worked.names == ("bag", "cap", "ball", "fan", "flute") and D.worked.place == 3 and D.worked.gone == "ball" and D.worked.chairs_after == ("bag", "cap", "fan", "flute", ""), message: "the worked example: five wait, and the ball at place 3 goes home")
#assert(D.worked.counts == (moved: (2, 0), asked: (0, 2), changed: (0, 1)), message: "the words of the worked example: two move, two are asked, one memory changes")
#assert(D.chairs.move == 2 and D.after.ask == 5 and D.chairs.tags == ("2": 3) and D.after.tags_py == ("5": 2, "6": 1) and D.after.tags_jv == ("5": 2, "7": 1), message: "the page names line 2 of the chairs and line 5 of after me")
#assert(D.turn == (place: 2, who: "cap") and D.q1.heads.len() == 7 and D.q1.events.len() == 4 and D.q1.out == "x", message: "your turn, and the seven columns and four events of question 1")
#assert(D.q3.row == ("bag", "cap", "fan", "flute") and D.q3.before == "cap" and D.q3.guest == "stick" and D.q3.py.len() == 2, message: "the words of question 3")
#assert(D.q4 == (people: 10, places: (2, 5, 9)) and D.q5 == (people: 10, ask: 6, leaves: 10) and D.q6 == (bookings: 15, find: 15, looks: 4, place: 8, steps: 7), message: "the words of questions 4, 5 and 6")
#assert(D.q8.start == 5 and D.q8.entries.len() == 10 and D.q8.fourth == 4, message: "the words of question 8")
#assert(D.q11.from == 3 and D.q11.to == 40 and D.q11.join == 2 and D.q11.new == "B88", message: "the words of question 11")

#let pages = flat-pages[
#opener(
  before: (("B4.1.1", [promises and how they are kept]), ("B2.2.1", [static or dynamic]), ("B2.4.2", [binary search])),
  story: [The site has a list of stars to observe, in lesson B4.1.2.],
  agak: [Tomorrow school reopens, and today the barber’s shop downstairs is full. There are no queue numbers. The shop can keep its queue in two ways.

    *Way 1, numbered chairs.* You sit in order. When somebody leaves, everyone behind moves up one chair.

    *Way 2, after me.* You sit anywhere, and you remember only who comes next after you. Nobody moves.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Way 1 or way 2? Come back after the second “Like this”.]
      v(1.2mm)
      grid(columns: (1fr, auto), row-gutter: 2.4mm, align: (left + bottom, right + bottom),
        [(a) Somebody in the middle goes home. Less trouble in], blank(w: 20mm),
        [(b) Who is seventh in the queue? You know sooner in], blank(w: 20mm),
        [(c) A program keeps 1,000 small numbers. Fewer bytes in], blank(w: 20mm))
    })],
  side: {
    v(1mm)
    grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + horizon, left + horizon),
      pole(),
      notice(none, turn: -1.2deg, fill: c.tint)[#set text(size: 8.8pt); #cond([ON THE DOOR], weight: 700, size: 7.6pt, track: 0.07em) \ Back to school tomorrow. \ Haircuts until late. \ No queue numbers.])
  })

#sec([Like this], [one queue, two ways], note: [Each person is called by what they carry.])
Five wait: a boy with a school *bag*, a man in a *cap*, a girl with a *ball*, a woman with a *fan* and a boy with a *flute*. Then the girl with the ball, at place 3, goes home.
#v(0.4mm)
#grid(columns: (84mm, 84mm), column-gutter: 10mm, row-gutter: (2.4mm, 4mm, 2.4mm), align: (left + bottom, left + bottom),
  way([Way 1: numbered chairs]), [],
  shown(slots(D.worked.chairs_before, start: 1, w: 16), [Five wait, and the ball is at place 3.]),
  shown(slots(D.worked.chairs_after, start: 1, w: 16, moves: ((3, 2), (4, 3))), [The fan and the flute each move up one chair.]),
  way([Way 2: after me]), [],
  shown(linked(D.worked.before), [Each arrow is a memory.]),
  shown(linked(D.worked.after), [The ball has gone home. The thick arrow is new.]))
*Way 2, step by step.* The barber points to the first one, the bag. “Who comes after you?” The bag says “the cap”, and the cap says “the ball”. She is found, and two were asked. On her way out the ball tells the cap who comes next: the fan.
#v(0.8mm)
#ruled((17mm, 1fr, 14mm, 14mm), ([the count], [what is counted], [way 1], [way 2]), (
  ([*moved*], [people who go on waiting, and change chairs], ..D.worked.counts.moved.map(x => [#x])),
  ([*asked*], [people who are asked “Who comes after you?”, one after another from the first, until the answer is the person you look for], ..D.worked.counts.asked.map(x => [#x])),
  ([*changed*], [memories that are different afterwards: the barber’s, and those of the people who go on waiting or join. A newcomer arrives with “nobody” in memory.], ..D.worked.counts.changed.map(x => [#x]))),
  row-h: auto, lefts: (0, 1), size: 9.2pt, inset-y: 3pt)
#small-note[Asking the barber is not counted. To join, ask until the answer is the one now at that place, or “nobody” at the end.]

#page-end()
#sec([Like this], [the same queue in code], note: [The one at place k goes home. The round numbers are those of the three facts.])
The chairs are an *array*. Way 2 is a *linked list* of *nodes*: objects with `who` and `next`, a *reference* to the next node (`None` or `null` for nobody). The *head*, here `first`, is a reference to the first node: what the barber remembers. A node holds a reference beside its item. A place of an array holds the item alone.
#grid(columns: (61mm, 61mm, 1fr), column-gutter: 4mm, align: left + top,
  stack(spacing: 2.4mm,
    listing(D.chairs.py, lang: "python", title: "Python: numbered chairs", size: 7.2pt, tags: D.chairs.tags),
    listing(D.after.py, lang: "python", title: "Python: after me", size: 7.2pt, tags: D.after.tags_py)),
  stack(spacing: 2.4mm,
    listing(D.chairs.jv, lang: "java", title: "Java: numbered chairs", size: 7.2pt, tags: D.chairs.tags),
    listing(D.after.jv, lang: "java", title: "Java: after me", size: 7.2pt, tags: D.after.tags_jv)),
  {
    set text(size: 9.2pt)
    set par(leading: 0.55em, spacing: 0.9em)
    [Here n people wait, and k is 2 or more.

     Indexes start at 0, so place k is #k("chairs[k - 1]"), and only the first n chairs count.

     Line #D.chairs.move of the chairs runs once for each person who moves.

     Line #D.after.ask of “after me” runs once for each person who is asked.]
  })
#tint-note([Your turn])[Five wait again, and this time the #D.turn.who, at place #D.turn.place, goes home. Way 1: #blank(w: 9mm) move. Way 2: #blank(w: 9mm) asked, and now the #blank(w: 17mm) remembers the #blank(w: 17mm).]

#sec([Die die must know], [three facts], note: [They hold for arrays, and for nodes with one `next`.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [In a linked list, a change is cheap.], [To put a node in or take one out, one or two references change. No other node moves.]),
    (2, [In a linked list, finding a place takes steps.], [There is no jump to place k. You follow the references from the head, one by one.]),
    (3, [An array finds any place at once.], [But when one goes in or out, everyone behind has to move.]),
  ).map(((n, a, b)) => block(width: 100%, height: 21.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing changes a little more. A mark needs every blank of its row or part.])
#land(1)
#Q(1, parts: true)[
  Another queue, kept in way 2. Four events happen, one after another. After each event, write whom each one remembers. Write #ha(D.q1.out) for somebody who is not in the queue.
  #ruled((1fr,) + (14mm,) * 7, ([the event], ..D.q1.heads), (
    ([#h(1.5pt) before], ..D.q1.given.map(x => ha(x))),
    ..D.q1.events.enumerate().map(((i, e)) => (row("abcd".at(i), e.say), ..([],) * 7))), m: 1, given: 1, row-h: 6.4mm, cells: true)
]
#Q(2, parts: true)[
  The same events, one after another, now in both ways. Count as in the worked example.
  #ruled((1fr,) + (26mm,) * 3, ([the event], [way 1: moved], [way 2: asked], [way 2: changed]),
    D.q1.events.enumerate().map(((i, e)) => (row("abcd".at(i), e.say), [], [], [])), m: 1, row-h: 6.2mm, cells: true)
]

#page-end()
#Q(3, parts: true)[
  #grid(columns: (1fr, 86mm), column-gutter: 7mm, align: (left + top, left + top),
    [The bag, the cap, the fan and the flute wait, in this order. The stick joins behind the cap: `before` is the cap and `guest` is the stick. Two lines do it. The gecko has been at them.
     #block(above: 0.7em, below: 0pt, listing(D.q3.py, lang: "python", title: "Python (in Java, with semicolons)", size: 7.2pt))],
    {
      shown(linked(D.q3.picture), [Two arrows are missing in the picture.])
      part("a", m: 1)[After these two lines have run: draw the arrow of the cap and the arrow of the stick.]
    })
  #part("b", m: 1)[A walk from the head now prints bag, cap, and then #blank(w: 32mm) Does it end? #blank(w: 12mm)]
  #part("c", m: 1)[Which people still wait, but cannot be reached from the head? #blank(w: 44mm)]
  #part("d", m: 1)[Mend the two lines, so that nobody is lost. #v(0.6mm) #code-paper(rows: 2, gap: 6mm)]
]
#land(2)
#Q(4, parts: true)[
  #grid(columns: (92mm, 1fr), column-gutter: 15mm, align: (left + top, left + top),
    [Ten people wait, and one of them goes home.
     #ruled((1fr, 26mm, 26mm), ([who goes home], [way 1: moved], [way 2: asked]),
       D.q4.places.enumerate().map(((i, p)) => (row("abc".at(i), [the one at place #p]), [], [])), m: 1, row-h: 6.2mm, cells: true)],
    part("d", m: 1)[Now n people wait, and the one at place k goes home. \ #box(width: 13mm)[Moved:] #blank(w: 30mm) \ #box(width: 13mm)[Asked:] #blank(w: 30mm)])
]
#Q(5, parts: true)[
  Ten people wait, in way 2. Now the barber also remembers who is last, and tells anyone who asks. How many people are asked? Count as in the worked example.
  #ruled((1fr, 34mm, 34mm), ([what happens], [without the new memory], [with the new memory]), (
    (row("a", [A newcomer joins at the end.]), [], []),
    (row("b", [You want to know who is at place #D.q5.ask.]), [], []),
    (row("c", [The one at place #D.q5.leaves goes home.]), [], [])), m: 1, row-h: 6.2mm, cells: true)
  #part("d", m: 1)[Explain your two numbers in row (c). #ln(1)]
]
#Q(6, parts: true)[
  #grid(columns: (1fr, 74mm), column-gutter: 7mm, align: (left + top, left + top),
    [For tomorrow the shop has #D.q6.bookings bookings, in order of time, in a linked list. A binary search finds the one at 6 p.m. at place #D.q6.find. Here each look starts at the head, and following one `next` is one step.
     #part-in("a", 1)[Fill in the three places.]
     #part-in("b", 1)[Fill in the three numbers of steps.]],
    ruled((13mm, 1fr, 1fr), ([look], [place looked at], [steps to get there]), (
      ([1], ha(D.q6.place), ha(D.q6.steps)), ([2], [], []), ([3], [], []), ([4], [], [])), lefts: (), row-h: 6.2mm, cells: true))
  #part("c", m: 1)[Steps in all four looks: #blank(w: 14mm) #h(2mm) Steps of one plain walk from the head to place #D.q6.find: #blank(w: 14mm)]
  #part("d", m: 1)[What does a binary search save in a linked list, and what does it not save? #ln(1)]
]

#page-end()
#Q(7, parts: true)[
  A program keeps #num(D.q7.items) items, and a reference takes #D.q7.ref bytes. The array holds the items themselves, side by side, and an empty place takes as many bytes as a full one. Count the places or nodes, with one reference for each node, and nothing else.
  #ruled((1fr, 44mm, 44mm), ([one item takes], [array with #num(D.q7.items) places], [linked list]),
    D.q7.sizes.enumerate().map(((i, s)) => (row("ab".at(i), [#s bytes]), [], [])), m: 1, row-h: 6.2mm, cells: true)
  #part("c", m: 1)[The items of row (b) now stand in an array with #num(D.q7.places) places, and 1,000 places are empty. The array takes #blank(w: 24mm) bytes, so the #blank(w: 26mm) takes fewer.]
]
#land(3)
#Q(8, parts: true)[
  A camera writes a photo on its memory card in blocks, wherever a block is free. A table on the card has an entry for each block: the number of the block that comes next, or `end` if the photo ends there. The format is called FAT, and its official description calls this a linked list.
  #ruled((20mm,) + (1fr,) * 10, ([block], ..D.q8.entries.map(e => [#e.at(0)])), (([its entry], ..D.q8.entries.map(e => raw(str(e.at(1))))),))
  #part("a", m: 1)[One photo starts at block #D.q8.start. Draw its arrows, from block to block, as far as its last one.
    #block(above: 0.4em, below: 0pt, width: 100%, height: 23mm, align(center, pad(top: 8.5mm, slots(D.q8.entries.map(e => str(e.at(0))), start: none, w: 13, h: 6.5, gap: 2.2))))]
  #part("b", m: 1)[The camera knows where this photo starts. To find its fourth block, it reads #blank(w: 14mm) entries.]
  #part("c", m: 1)[To find the #(D.q8.find)st block of a photo with #D.q8.long blocks, it reads #blank(w: 18mm) entries.]
  #part("d", m: 1)[A classmate says: “The entry of block 5 is 3, so block 5 is part 3.” What does the 3 say? #ln(1)]
  #part("e", m: 1)[SD cards of more than 32 GB use the format exFAT. There, a flag can say that the blocks of a photo lie side by side, in order. Such a photo starts at block #D.q8.flag_start. Its #(D.q8.find)st block is #box[block #blank(w: 16mm)], and to find it the camera reads #blank(w: 14mm) entries.]
]
#Q(9, parts: true)[
  The manuals of Python and Java say how fast their own lists are. In short:
  #ruled((7mm, 1fr, 50mm, 50mm), ([], [], [arrays: `list`, `ArrayList`], [linked: `deque`, `LinkedList`]), (
    ([*X*], [get the item at index k], [at once], [slow in the middle]),
    ([*Y*], [put in or take out at the front], [all the others move], [at once]),
    ([*Z*], [put in at the end], [at once, on average], [at once])), lefts: (0, 1), row-h: 5.4mm)
  #v(1.2mm)
  Tick the better one for each job, and write the row that decides: X, Y or Z. Go by the table alone.
  #ruled((1fr, 15mm, 15mm, 15mm), ([the job], [array], [linked], [row]), (
    (row("a", [A quiz picks one of #num(D.q9.many) questions by its number, again and again.]), tick-box, tick-box, []),
    (row("b", [Each new notice goes in at the front. All are read in order.]), tick-box, tick-box, []),
    (row("c", [A binary search looks for one name among #num(D.q9.many) in order.]), tick-box, tick-box, []),
    (row("d", [A watch keeps #D.q9.beats heartbeats: one in at the end, one out at the front.]), tick-box, tick-box, [])), m: 1, cells: true)
  #part("e", m: 1)[Java’s `LinkedList` walks from the nearer end. It holds #num(D.q9.items) items, at the indexes 0 to #(D.q9.items - 1). From the last node to the item at index #D.q9.index it takes #blank(w: 14mm) steps.]
]

#page-end()
#Q(10, parts: true)[
  A class has made a film and writes its subtitles, the words at the foot of the picture: 900 lines, in order. All day the program puts lines in and takes lines out, always just behind a line that it has already reached. On the evening of the show, viewers jump to any minute of the film. Should the program keep the lines in an array or in a linked list? Both can be defended. The tick earns no mark, and the reasons do.
  #part("a", m: 1)[I choose #h(2mm) #tick-box an array #h(3mm) #tick-box a linked list, #h(2mm) because (use a fact from the story) #lines(2, gap: 6.6mm)]
  #part("b", m: 1)[What my choice will do badly here: #lines(2, gap: 6.6mm)]
  #part("c", m: 1)[One change to the story that would make me choose the other one: #lines(2, gap: 6.6mm)]
]
#land(4)
#Q(11, parts: true)[
  A repair van visits an estate for a day. Its program keeps the waiting bicycles in a linked list, in the order of repair. Each node holds the number of a bicycle and a reference to the next node. Between #D.q11.from and #D.q11.to bicycles wait. A bicycle that a delivery rider needs for work joins near the front. A screen beside the van shows the whole queue, from first to last. Now and then the mechanic asks which bicycle is at a given place, such as place #D.q11.place.
  #block(width: 100%, above: 1em, below: 0.9em, align(center, linked(D.q11.picture)))
  #part("a", m: 2)[State what `head` holds, and what the reference in the last node holds. #ln(2)]
  #part("b", m: 2)[Bicycle #D.q11.new belongs to a delivery rider and must be repaired second. Change the diagram to show the list after #D.q11.new has joined: cross out what no longer holds, and draw what is new.]
  #part("c", m: 1)[In another design, #D.q11.to bicycles wait in an array that has #D.q11.room places. A bicycle joins at place #D.q11.join. State the number of bicycles that have to be moved. #blank(w: 20mm)]
  #part("d", m: 4)[Evaluate the use of a linked list, rather than an array, for this program. #ln(6)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same list looks different from each flat. Knock on at least two doors.])
#K(1)[A program adds up #num(D.door1.numbers) numbers. Each time the CPU has to read RAM, #D.door1.together numbers that lie side by side come into the cache together. From an array, RAM is read #blank(w: 16mm) times. From a linked list whose nodes all lie far apart, RAM is read #blank(w: 16mm) times. One mark for each blank.]
#K(4)[How many people are before the girl at place #D.door4.place? In way 1 she reads #blank(w: 42mm) and takes away 1. In way 2 she knows only #blank(w: 40mm), so somebody asks along from the first one until the answer is “the girl”: #blank(w: 12mm) people. One mark for each way.]
#K(6)[In Cuba, whoever joins a queue calls out “¿El último?” (Who is last?) and remembers that person: the one before, and not the one after. As soon as the next one has come, the one before may walk away and come back. There is no line to be seen. One mark for each person, with a reason.][
  #v(0.6mm)
  #grid(columns: (auto, 1fr), column-gutter: 3mm, row-gutter: 1mm, align: (left + bottom, left + bottom),
    [one who gains, and why:], lines(1, gap: 6mm), [one who may lose, and why:], lines(1, gap: 6mm))]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([An insert into a linked list is always fast.], [Place 5 of a linked list can be reached at once.], [The next node always lies beside this one in RAM.], gap: 0.6em, after: 0.2em, line-gap: 6.2mm)
#v(1.4mm)

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.1.4")[The nodes of a linked list lie in RAM. The table of question 8 lies on the memory card. The power goes off. Which of the two is still there, and why?][#lines(2, gap: 6.4mm)]
    v(1.2mm)
    M("B2.2.1")[An array with #D.letter.places places is full, and one more item comes. The program makes #blank(w: 36mm) and copies the #blank(w: 9mm) old items into it. A linked list copies #blank(w: 9mm) old items.]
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
  })

#grid(columns: (1fr, 58mm), column-gutter: 8mm, align: (left + top, left + horizon),
  [
    #sec([Lobang], [exam tips])
    - Say where: at the front, in the middle or at the end. “Linked lists are faster” alone earns nothing.
    - Keep two costs apart: finding the place, and making the change.
    - “Evaluate” needs both sides, and then a judgement that rests on the facts of the scenario.
  ],
  notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
    On the door of the shop: “No queue numbers today. Please remember who comes after you. Anyone who falls asleep may wake up at the end of the queue.”
  ])

#v(1fr)
#next-door-line[Bring your arrows.]
]

#let key = keyplan(
  doors-note: [The other five open in flats of this level.],
  side: {
    kp([Time], [three lessons and one homework])[
      + Agak-agak, Play it out, both listings, questions 1 and 2.
      + Question 3 on the board, questions 4 to 7, door \#04.
      + Questions 8 to 10 in pairs, question 11 against the clock. Jio a friend: draw five boxes in a mess, join them with arrows, and swap. Each takes one out and counts.
      + At home, on the site: the other doors, the letters, the chute.
    ]
    kp([Play it out], [before the worked example])[Ten pupils are the queue, and one is the barber. First they sit in numbered chairs: the one at place 5 goes home, and the class counts who moves. Then they stand anywhere, and each learns only who comes next: the one at place 5 goes home, and the class counts who is asked.]
    kp([Two speeds], [same flat])[*More time:* draw the boxes of question 1 after each event, before filling in the row. \ *Flying:* in question 5, find what each person would have to remember as well, so that the last one could leave without anyone being asked.]
    kp([Sources], [for the facts])[#text(size: 8.2pt)[Microsoft: FAT, On-Disk Format (1999), exFAT file system specification #h(2pt)·#h(2pt) SD Association: Capacity #h(2pt)·#h(2pt) Python documentation: collections, Design and History FAQ #h(2pt)·#h(2pt) Java SE 21 API: LinkedList, ArrayList #h(2pt)·#h(2pt) The Washington Post in The Tico Times, 2 June 2015]]
  })
