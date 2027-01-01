// Blk A1 #01-05: the fetch, decode and execute cycle. Its plan is blueprint/maps/a1-0105.json, and its states and
// numbers come from code/make_a1_0105_data.py, which runs the cards of every question on code/court_cpu.py.
#import "../flat.typ": *
#import "../cpu.typ": court, cpu, tiny, number-dot, at, mid, route
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.1.5")
#let D = json("../gen/a1-0105.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let caption(t) = cond(upper(t), weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em)
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let kg(n) = { let s = str(n); if s.len() > 3 { s.slice(0, s.len() - 3) + "," + s.slice(s.len() - 3) } else { s } }
#let num(v) = mono(str(v), size: 8.4pt)
#let pen(v) = hand(size: 9.6pt, str(v))
#let W = D.worked
#let dot(n) = box(width: 3.8mm, height: 2.4mm, place(top + left, dy: -0.65mm, number-dot(n, size: 3.8mm)))

// the five steps of the execute stage of SUB, in both pictures
#let sub-steps = ("IR>MAR": 1, "address": 2, "control": 2, "data in": 3, "MDR>ALU": 4, "ALU>AC": 5)
#let says = (
  [copy the number in pail 8 to AC],
  [take the number in pail 9 away from AC],
  [add the number in pail 10 to AC],
  [copy the number on AC to pail 11],
  [stop])

// the stages as three blocks, with an arrow from each to the next
#let stage(w, title, body) = block(width: w, height: 21.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#title* #body]
#let arrow = align(center + horizon, box(width: 4mm, height: 4mm, { place(top + left, dx: 0.4mm, dy: 2mm, line(length: 2.2mm, stroke: 1.3pt + c.deep)); place(top + left, dx: 2mm, dy: 1mm, polygon(fill: c.deep, (0mm, 0mm), (1.8mm, 1mm), (0mm, 2mm))) }))

// the bytes of an instruction: one for the opcode, and one or two for the operand, with a tick between two bytes
#let bytes(n) = box(width: 13mm * (n + 1), height: 4.6mm, {
  place(top + left, rect(width: 13mm, height: 4.6mm, fill: c.tint, stroke: 0.8pt + ink, inset: 0pt, align(center + horizon, tiny(size: 7pt)[opcode])))
  place(top + left, dx: 13mm, rect(width: 13mm * n, height: 4.6mm, fill: white, stroke: 0.8pt + ink, inset: 0pt, align(center + horizon, tiny(size: 7pt)[operand])))
  for i in range(1, n) { for y in (0mm, 3.9mm) { place(top + left, dx: 13mm * (i + 1), dy: y, line(length: 0.7mm, angle: 90deg, stroke: 0.8pt + ink)) } }
})

// a piece of memory, and a text that is too long for its place: its end lands on the address that the PC gets next
#let overrun = box(width: 160mm, height: 16.4mm, {
  let cell(x, w, f, t) = { at(x, 6.2, rect(width: w * 1mm, height: 6mm, fill: f, stroke: 0.8pt + ink)); mid(x + w / 2, 9.2, w, 6, tiny(size: 7.4pt, t)) }
  at(0, 7.4, tiny(size: 7.4pt, fill: soft-ink)[memory])
  cell(14, 40, c.tint)[instructions of the service]
  cell(54, 56, white)[room for the text]
  cell(110, 32, pale)[next address for the PC]
  at(142, 6.2, line(length: 8mm, stroke: 0.8pt + ink))
  at(142, 12.2, line(length: 8mm, stroke: 0.8pt + ink))
  at(0, 1.6, tiny(size: 7.4pt, fill: soft-ink)[the text])
  at(54, 0.4, rect(width: 88mm, height: 4.6mm, fill: lit, stroke: 0.8pt + ink))
  mid(98, 2.7, 86, 4.6, tiny(size: 7.4pt)[machine instructions, and at the end the address where they begin])
  route(((126, 12.2), (126, 15), (57, 15), (57, 12.4)), colour: c.deep)
  mid(91, 15, 10, 3, box(fill: white, inset: (x: 2pt), tiny(size: 7.4pt, fill: c.deep)[PC]))
})

// an answer of a student, as on an exam paper, with a box for the marks
#let script(title, body) = block(width: 100%, height: 33mm, stroke: 0.7pt + concrete, fill: white, radius: 1mm, inset: (x: 7pt, y: 5pt))[#caption(title) #h(1fr) #text(size: 8.8pt)[marks: #blank(w: 8mm) of 4] #v(-1mm) #set par(leading: 0.56em); #hand(size: 9.4pt, body)]

#let pages = flat-pages[
#opener(
  before: (("A1.1.1", [the crew and its boards]),),
  story: [In lesson A1.1.5 on the site, a CPU plays a program of four cards.],
  agak: [At the telematch, the estate's morning of silly team games, a crew plays the part of a computer: a caller, a calculator, five players with boards, and runners to and from 16 pails. Team A3 has won #D.won points. It loses #D.lost for coming late and gets #D.cheer for the best cheer. Five cards tell the crew how to work out the score.

    #v(-0.6mm)
    Each trip carries one card or one number. Trips needed: #blank(w: 11mm)])

#sec([Like this], [the crew works out the score], note: [One row of the table is one card.])
Pail 8 holds the points won, pail 9 the points lost and pail 10 those for the cheer. The score goes to pail 11.
#v(-0.8mm)
#grid(columns: (96mm, 1fr), row-gutter: 1mm, align: (left + top, right + top),
  caption("On the court: the crew carries out " + W.cards.at(1)), align(left, h(3mm) + caption("In a computer: the CPU executes " + W.cards.at(1))),
  court(boards: W.boards, pails: W.pails, steps: sub-steps),
  cpu(boards: W.boards, memory: (..range(3, 12).map(i => (i, W.pails.at(i)))), steps: sub-steps))
#v(-1.2mm)
#text(size: 9.4pt)[#dot(1) The #W.boards.MAR on the card is copied to MAR. #dot(2) Two runners go, one with the #W.boards.MAR and one with the word "read". #dot(3) A copy of the #D.lost comes back to MDR. #dot(4) The calculator takes #D.lost away from the #W.before on AC. #dot(5) The result goes on AC.]
#v(-1mm)
#block(width: 100%, breakable: false, {
  set text(size: 9.4pt)
  let group = (x, y) => (bottom: 0.6pt + if y <= 1 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x in (3, 4, 7) { 0.6pt + ink } else { none })
  let head(n, body) = table.cell(colspan: n, fill: pale, cond(body, weight: 700, size: 7.6pt, track: 0.08em, fill: c.deep))
  table(columns: (12mm, 21mm, 12mm, 1fr, 12mm, 13mm, 13mm, 17mm), align: (x, y) => (if x == 3 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.9pt), stroke: group,
    head(3)[FETCH], head(1)[DECODE], head(3)[EXECUTE], table.cell(rowspan: 2, fill: pale, cond([trips so far], weight: 700, size: 7.6pt)),
    ..thead([MAR], [MDR, IR], [PC], [the caller says], [MAR], [MDR], [AC]),
    ..W.rows.enumerate().map(((i, r)) => (
      pen(r.fetch.MAR), pen(r.fetch.IR), pen(r.fetch.PC), says.at(i),
      ..("MAR", "MDR", "AC").map(b => if r.touched.contains(b) { pen(r.execute.at(b)) } else if b == "AC" { num(r.execute.AC) } else { [·] }),
      num(r.trips))).flatten())
})
#v(-1.2mm)
#text(size: 9.4pt)[So the crew needs *nine* trips: five for the cards and four for the numbers.]
#v(-1.4mm)
#tint-note([Your turn])[Which two boards change twice for each of the first four cards? #blank(w: 12mm) and #blank(w: 12mm)]

#sec([Die die must know], [one cycle, three stages])
#grid(columns: (82mm, 4mm, 42mm, 4mm, 1fr), column-gutter: 0.5mm, align: horizon,
  stage(100%)[Fetch.][The address in the PC is copied to the MAR. It goes out on the *address bus*, with a read signal on the *control bus*. The instruction comes back on the *data bus* to the MDR, and is copied to the IR. The PC is *incremented*.],
  arrow,
  stage(100%)[Decode.][The control unit finds the *opcode*, what to do, and the *operand*, what to do it with.],
  arrow,
  stage(100%)[Execute.][Data are loaded, the ALU calculates, or a result is written back to memory.])
#v(-1.6mm)
#text(size: 9.2pt)[Then the next fetch begins. One memory holds both the instructions and the data: this is the *von Neumann* design.]

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  Team B1 has won #D.q1.won points (pail 8) and loses #D.q1.lost (pail 9). It plays its joker, so the points that it has won count twice. Fill in the boards as they are when each card has been carried out.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    table(columns: (38mm, 1fr, 1fr, 1fr, 1fr), rows: (auto,) + (6.2mm,) * 5, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.2pt), stroke: 0.7pt + ink,
      ..thead([the card], [PC], [MAR], [MDR], [AC]),
      ..D.q1.cards.enumerate().map(((i, card)) => ([pail #(D.start + i): #k(card)], ..("PC", "MAR", "MDR", "AC").map(b => if i == 0 { pen(D.q1.first.at(b)) } else { [] }))).flatten())
  })
]
#Q(2, parts: true)[
  A game master drops the cards of team A3, and puts them back in order P or in order Q.
  #part("a", m: 2)[Fill in the table. Pails 8, 9 and 10 still hold #D.won, #D.lost and #D.cheer.]
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (1fr, 27mm, 23mm, 27mm), rows: (auto, 6.2mm, 6.2mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.2pt), stroke: 0.7pt + ink,
      ..thead([pails 3 to 7], [AC after two cards], [AC at the end], [pail 11 at the end]),
      ..("P", "Q").map(n => ([*#n* #h(2pt) #D.q2.at(n).map(k).join([, ])], [], [], [])).flatten())
  })
  #part("b", m: 1)[The crew must not use order #blank(w: 9mm), because #blank(w: 72mm).]
]

#land(2)
#Q(3, parts: true)[
  After each fetch, PC goes up by 1. The gecko writes another rule on the back of the board.
  #part("a", m: 2)[The cards and the numbers of team A3 are in their right pails. What happens now?]
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (1fr, 34mm, 34mm, 40mm), rows: (auto, 6.2mm, 6.2mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.2pt), stroke: 0.7pt + ink,
      ..thead([the gecko's rule], [second card on IR], [AC after this card], [does the crew ever stop?]),
      ..D.q3.map(r => (["#r"], [], [], [])).flatten())
  })
  #part("b", m: 1)[The committee looks in pail 11 after ten minutes. What does it find in each game, and why? #ln(1)]
]
#Q(4)[
  A gust of wind empties some pails of team A3, and a boy of six fills them again. The crew plays until it is stuck. Say where: in the fetch, decode or execute stage.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (1fr, 24mm, 30mm, 20mm), rows: (auto, 6.2mm, 6.2mm, 6.2mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.2pt), stroke: 0.7pt + ink,
      ..thead([what has happened], [IR shows], [stuck in this stage], [in pail 11]),
      [The contents of pails #D.q4.swaps.A.at(0) and #D.q4.swaps.A.at(1) have changed places.], [], [], [],
      [The contents of pails #D.q4.swaps.B.at(0) and #D.q4.swaps.B.at(1) have changed places.], [], [], [],
      [#k("HALT") is lost. Pail 7 holds a lucky draw ticket: #D.q4.ticket.], [], [], [])
  })
]
#Q(5, parts: true)[
  When #k("SUB 9") is done, the committee calls the crew away. It runs another program in other pails, and then comes back to team A3. A CPU does this all the time when several apps are open.
  #part("a", m: 2)[Two boards must be written down first: #blank(w: 13mm) shows #blank(w: 10mm), and #blank(w: 13mm) shows #blank(w: 10mm).]
  #part("b", m: 1)[Why is nothing lost when the other three boards are wiped clean? #ln(1)]
]

#page-end()
#land(3)
#Q(6, parts: true)[
  A rubbish truck is weighed on a weighbridge, in kg, on its way in and on its way out. An engineer reads the registers of the CPU there after each instruction: a LOAD, ADD, SUB or STORE.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (1fr, 24mm, 24mm, 30mm, 30mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.6pt), stroke: grey-lines,
      ..thead([], [PC], [MAR], [MDR], [AC]),
      ..D.q6.enumerate().map(((i, r)) => (([before], [after the first instruction], [after the second instruction], [after the third instruction]).at(i), num(r.PC), num(r.MAR), num(r.MDR), num(r.AC))).flatten())
  })
  #part("a", m: 2)[Write the instructions at address 20 #blank(w: 26mm) and address 21 #blank(w: 26mm).]
  #part("b", m: 2)[The last row fits #k("STORE 42") and one other instruction: #blank(w: 26mm). \ The signal on the control bus: #blank(w: 20mm) for #k("STORE 42"), #blank(w: 20mm) for the other one.]
]
#Q(7, parts: true)[
  Some graphing calculators run on a CPU design of 1976. Each address of its memory holds one byte, and an instruction is one to four bytes long.
  #part("a", m: 2)[Fill in the table for these three instructions, which stand one after the other in memory.]
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (1fr, 46mm, 27mm, 27mm), rows: (auto, 6.4mm, 6.4mm, 6.4mm), align: (x, y) => (if x <= 1 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.2pt), stroke: 0.7pt + ink,
      ..thead([what it does], [its bytes], [begins at address], [PC after its fetch]),
      ..D.q7.map(r => ([#r.what], bytes(r.operand), if "at" in r { pen(r.at) }, if "next" in r { pen(r.next) })).flatten())
  })
  #part("b", m: 1)[On the court, PC goes up by 1. In this CPU, it must go up by #blank(w: 46mm).]
  #part("c", m: 1)[With the rule of the crew, what would this CPU decode after its first instruction? #ln(1)]
]

#land(4)
#Q(8, parts: true)[
  #grid(columns: (1fr, 67mm), column-gutter: 11mm, align: (left + top, right + top),
    [A docking station for shared bicycles counts its bicycles. It adds those that come back and takes away those that leave. Here are its CPU and its primary memory. The instruction at address 60 has just been carried out.
      #part("a", m: 2)[State what these registers hold when the next instruction has been fetched. \ PC #blank(w: 24mm) #h(4mm) IR #blank(w: 30mm)]],
    cpu(zoom: 0.84, names: false, boards: D.q8.boards, memory: (..D.q8.memory.slice(0, 4), none, ..D.q8.memory.slice(4))))
  #part("b", m: 3)[Later, the instruction at address 63 is executed. Describe how the result is written to memory. Refer to the address bus, the data bus and the control bus. #ln(3)]
  #part("c", m: 2)[Determine how often the CPU reads from memory, and how often it writes to memory, while the four instructions are fetched and executed. #h(4mm) reads: #blank(w: 12mm) #h(6mm) writes: #blank(w: 12mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same cycle looks different from each flat. Knock on at least one door.])
#K(3)[
  In November 1988 a program spread by itself to thousands of computers. One of its tricks was to send a service more text than the service had room for.
  #v(0.2mm)
  #overrun
  #v(-1mm)
  Why could the computer carry out a piece of text? #ln(1)
  Today memory can be marked "data only". A CPU checks the mark in the #blank(w: 18mm) stage.]
#K(10)[An exam asks: "Describe the fetch stage. [4]" One mark each, up to four: PC copied to MAR; address on the address bus; read signal on the control bus; instruction on the data bus to MDR; MDR copied to IR; PC incremented. Mark both answers. Then add a line that earns student 2 one more.][
  #v(-0.7mm)
  #grid(columns: (1fr, 1fr), column-gutter: 5mm,
    script([Student 1])[The CPU gets the instruction through the buses and puts it in the registers. This is very fast, and it happens billions of times a second. Then the CPU understands what it has to do.],
    script([Student 2])[The address in the PC is copied to the MAR. The instruction comes along the data bus to the MDR. It is copied to the IR. #text(font: "Fira Sans", fill: ink)[#lines(1, gap: 6.6mm)]])]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([The PC goes up after the execute stage.], [Each instruction needs one trip to memory.], [Instructions and data need two memories.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.3.3")[At the end of its body, a loop goes back to its first instruction. What happens to the PC? #ln(1)]
    M("B2.1.4")[There are five faults in questions 3 and 4. Name one that is like a logic error, and one that is like a runtime error. \ logic error: #blank(w: 42mm) \ runtime error: #blank(w: 38mm)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.door, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 62mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- For each move, say from where, to where and on which bus.
     - Write "copied to", not "moved to": nothing leaves the PC.
     - Say what is on the bus: an address, an instruction, a signal.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[A CPU of 3 GHz makes 3 billion ticks in a second. With one whistle every two seconds, our crew needs about #calc.round(D.years) years for them. Bring water.]
  })

#v(1fr)
#next-door-line[Next door: three cards at once.]
]

#let key = keyplan(
  doors-note: [The other eight open on this floor, in \#01-01 to \#01-09.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landings 1 and 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [play it, before question 1])[Use the crew of \#01-01: ten pupils, 16 numbered envelopes, mini whiteboards and a whistle. Put the five cards and the three numbers of team A3 in the envelopes. Play the first two cards slowly, one small step for each whistle. Then let the crew play on, while the class fills in the rows. For question 3, tell only the player with PC the new rule, and let the others find out what is wrong.]
    kp([Two speeds], [same flat])[*More time:* fill in PC for the whole table of question 1 first, and then one board after the other. \ *Flying:* write cards that leave twice the lost points in pail 11. Then change one number, so that the program writes over one of its own cards.]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
