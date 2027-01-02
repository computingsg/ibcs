// Blk 1 #01-01: the CPU crew. Its plan is blueprint/maps/a1-0101.json, and its states and numbers come from
// code/make_a1_0101_data.py, which runs the cards of the game on code/court_cpu.py.
#import "../flat.typ": *
#import "../cpu.typ": court, cpu, board, photo, chip, player, at, tiny
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.1.1")
#let D = json("../gen/a1-0101.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let caption(t) = cond(upper(t), weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em)
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let cards = D.q3.cards
#let fetch = ("PC>MAR": 1, "address": 2, "control": 2, "data in": 3, "MDR>IR": 4, "PC": 5)
// the value of a board in the worked table: the one that has just changed is in pen
#let shown(row, b) = {
  let v = row.at(b)
  if v == none { [] } else if row.changed.contains(b) { hand(size: 9.4pt, str(v)) } else { mono(str(v), size: 8pt) }
}
// four runners side by side, seen from above, each with a flag that is up or down
#let flags(bits, w: 34mm) = box(width: w, height: 23.6mm, {
  place(top + left, rect(width: w, height: 23.6mm, radius: 1mm, fill: pale, stroke: 0.7pt + concrete))
  for (i, b) in bits.enumerate() {
    let x = 5.2 + i * 7.9
    player(x, 12.4, shirt: lit, reach: 0)
    at(x + 2.6, if b == 1 { 3.4 } else { 12.4 }, line(length: if b == 1 { 8mm } else { 5mm }, angle: 90deg, stroke: 0.8pt + ink))
    at(x + 2.6, if b == 1 { 3.4 } else { 14.6 }, polygon(fill: if b == 1 { c.main } else { white }, stroke: 0.6pt + ink, (0mm, 0mm), (-3.4mm, 1.3mm), (0mm, 2.6mm)))
    at(x - 1.3, 19, text(font: "Fira Mono", size: 8.4pt, weight: 700, str(b)))
  }
})

#let pages = flat-pages[
#opener(
  before: (),
  story: [This is the first door of Blk 1. On the site, lesson A1.1.1 takes you inside a laptop.],
  agak: [It is the morning of the telematch, the estate's day of silly team games. One game on the hard court is a computer played by people. A caller reads cards out through a loudhailer, and a calculator does the sums. Five players each hold a board with room for one thing. Runners carry slips to and from 16 numbered pails. The first card is in pail #D.start. The crew fetches it for the caller and gets ready for the next one.

    #v(-1mm)
    (a) Boards that will change, of five: #blank(w: 9mm) #h(3mm) (b) Slips carried: #blank(w: 9mm)])

#sec([Like this], [one card is fetched], note: [The numbers 1 to 5 mean the same in both pictures and in the table.])
The cards count the eggs of an egg and spoon race. Pail 12 holds the number of eggs before the race, #D.eggs. Pail~13 holds the number broken in the race, #D.broken. A slip is a copy, so a pail that is read keeps what it holds.
#v(-0.6mm)
#grid(columns: (96mm, 1fr), row-gutter: 1mm, align: (left + top, right + top),
  caption[The game, from above], align(left, h(3mm) + caption[The same parts in a computer]),
  court(boards: D.worked.start, pails: D.pails, steps: fetch),
  cpu(boards: D.worked.start, memory: (..range(4, 8).map(i => (i, D.pails.at(i))), none, (12, D.pails.at(12)), (13, D.pails.at(13))), steps: fetch))
#v(-1.4mm)
#block(width: 100%, breakable: false, {
  set text(size: 9.4pt)
  let say = (
    [The holder of MAR copies the #D.start from PC.],
    [Two runners go: one with the #D.start, one with the word "read".],
    [A runner brings a copy of the card in pail #D.start to MDR.],
    [The holder of IR copies the card. Now the caller can read it.],
    [The holder of PC counts up: the next card is in pail #D.worked.rows.last().PC.])
  table(columns: (8mm, 1fr, 11mm, 11mm, 19mm, 19mm), align: (center + horizon, left + horizon, center + horizon, center + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 2.3pt), stroke: grey-lines,
    ..thead([], [what happens], [PC], [MAR], [MDR], [IR]),
    ..D.worked.rows.map(r => (goal(r.n), say.at(r.n - 1), shown(r, "PC"), shown(r, "MAR"), shown(r, "MDR"), shown(r, "IR"))).flatten())
})
#v(-1.4mm)
#text(size: 9.4pt)[So #{ ("no", "one", "two", "three", "four", "five").at(D.worked.changed) } boards changed, and #{ ("no", "one", "two", "three", "four", "five").at(D.worked.slips) } slips were carried.]
#v(-1.2mm)
#tint-note([Your turn])[The caller reads #k(cards.at(0)): put the number in pail 12 on AC. The 12 goes to MAR, and the runners go again. When the number is on AC, MAR shows #blank(w: 11mm), MDR shows #blank(w: 11mm) and AC shows #blank(w: 11mm).]

#sec([Die die must know], [two, five and three])
#grid(columns: (1fr, 1.08fr, 1fr), column-gutter: 4mm,
  ..(
    ([Two that work.], [The *control unit* (CU) decodes each instruction and signals to the other parts. The *ALU* calculates and compares.]),
    ([Five registers.], [*PC*: the address of the next instruction. *MAR*: the address in use. *MDR*: what comes or goes. *IR*: the instruction. *AC*: the result.]),
    ([Three buses.], [*Address*: one way, to memory. *Data*: both ways, for instructions and numbers. *Control*: read, write and the clock.]),
  ).map(((a, b)) => block(width: 100%, height: 20.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  The crew fetches #k(cards.at(1)) from pail 5 and takes the number in pail 13 away from the number on AC. Here are photos of some boards at three moments. Fill in the empty boards in photos 2 and 3.
  #v(0.4mm)
  #grid(columns: 3, column-gutter: 1fr,
    photo([1. PC has been copied to MAR.], (("PC", D.q1.photo1.PC), ("MAR", D.q1.photo1.MAR)), words: 12pt, w: 50mm),
    photo([2. The card has been fetched.], D.q1.photo2.map(b => (b, none)), write: D.q1.photo2, words: 12pt, w: 50mm, bw: 18mm),
    photo([3. #k(cards.at(1)) is done.], D.q1.photo3.map(b => (b, none)), write: D.q1.photo3, words: 12pt, w: 60mm, bw: 16.4mm))
]
#Q(2, parts: true)[
  #part("a", m: 1)[Two runners pass, and both slips say #D.slips.either. What does the #D.slips.either mean? \ In the address lane: #blank(w: 38mm) #h(1fr) In the data lane: #blank(w: 38mm) #h(2mm)]
  #part("b", m: 1)[A third slip says #D.slips.one, and you cannot see the lane. Which lane is it, and how do you know? #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  #k(cards.at(2)) copies the number on AC to pail 12, and #k(cards.at(3)) ends the game.
  #part("a", m: 2)[One player goes off to buy a drink. Tick every card the others can still fetch and carry out.]
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (1fr, 26mm, 26mm, 26mm, 26mm), rows: (auto, 6mm, 6mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.4pt), stroke: grey-lines,
      ..thead([who is gone], ..cards),
      [the calculator], ..cards.map(_ => tick-box),
      [the holder of MDR], ..cards.map(_ => tick-box))
  })
  #part("b", m: 1)[Later somebody else is gone. Every card can be fetched, but only #k(cards.at(3)) can be carried out. Who is gone, and how do you know? #ln(1)]
]
#Q(4, parts: true)[
  A game master hangs two signs on the wrong lanes. Addresses now run in the lane that goes both ways. The slips for MDR, and from it, run in the lane that goes only to the pails.
  #part("a", m: 1)[Can each trip still be made? Write yes or no. \ #D.trips.at(0) #blank(w: 10mm) #h(1fr) #D.trips.at(1) #blank(w: 10mm) #h(1fr) #D.trips.at(2) #blank(w: 10mm) #h(3mm)]
  #part("b", m: 1)[The signs stay wrong in a new game. How many of the four cards will be carried out? Why? #ln(1)]
]

#Q(5)[
  Where does the game stop being like the machine? Tick all that each of them can do.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    set par(leading: 0.45em)
    let half(rows) = table(columns: (1fr, 11mm, 11mm), rows: (auto,) + (9mm,) * 3, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt), stroke: grey-lines,
      ..thead([can it], [crew], [CPU]), ..rows.map(r => (r, tick-box, tick-box)).flatten())
    grid(columns: (1fr, 1fr), column-gutter: 7mm,
      half(([wonder whether an instruction makes sense], [send a whole number at once, each bit on a wire of its own], [read a pail or an address without emptying it])),
      half(([keep instructions and numbers in the same memory], [remember the old number after a board has changed], [start more than a billion steps in one second])))
  })
]

#page-end()
#land(3)
#Q(6, parts: true)[
  In 2023 the space probe Voyager 1, 24 billion km away, began to send nonsense: a memory chip with part of its code had failed. In 2024 engineers moved that code to other places in the memory.
  #part("a", m: 1)[To fetch the moved code, which register must show new numbers: PC, IR or AC? #blank(w: 12mm)]
  #part("b", m: 2)[Some instructions on good chips had to be changed too. Which ones, and why? #ln(2)]
]
#Q(7, parts: true)[
  #grid(columns: (1fr, 56mm), column-gutter: 5mm, align: (left + top, right + top),
    [A *core* is a whole crew: all that a CPU needs to run instructions. A *single-core* chip has one. This phone chip is *multi-core*. Its GPU (for graphics) and its neural engine (for AI) are *co-processors*: each takes over one kind of job.],
    chip(w: 56mm, h: 20mm))
  #part("a", m: 1)[Which does each core have for itself (E), and which do all eight share (S)? Write E or S. \ control unit #blank(w: 9mm) #h(1fr) PC #blank(w: 9mm) #h(1fr) ALU #blank(w: 9mm) #h(1fr) main memory (RAM) #blank(w: 9mm) #h(8mm)]
  #part("b", m: 1)[Which part suits each job best? Drawing the next picture of a game: #blank(w: 27mm) \ Finding a face in a photo: #blank(w: 27mm) #h(2mm) Adding up a bill: #blank(w: 27mm)]
  #part("c", m: 2)[An app works out one long sum. Each step needs the answer of the step before. Will eight cores finish it sooner than one core of the same speed? Explain. #ln(2)]
]

#land(4)
#Q(8, parts: true)[
  #grid(columns: (1fr, 67mm), column-gutter: 10mm, align: (left + top, right + top),
    [A taxi meter adds to the fare as the taxi goes. Here are its single-core CPU and its primary memory. The IR holds an instruction that has just been decoded, and the AC holds the fare so far, in cents.
      #part("a", m: 3)[Identify the parts labelled A, B and C. \ A #blank(w: 31mm) #h(1fr) B #blank(w: 31mm) \ C #blank(w: 31mm)]],
    cpu(zoom: 0.84, names: false, boards: D.meter.boards, memory: ((D.meter.at, D.meter.instruction), (D.meter.at + 1, D.meter.next), none, (D.meter.fare_at, D.meter.fare), (D.meter.step_at, D.meter.step)), letters: (CU: "A", ALU: "B", data: "C")))
  #part("b", m: 3)[Describe how the CPU carries out the instruction in the IR. #ln(3)]
  #part("c", m: 2)[Outline the role of the control bus while this instruction is carried out. #ln(2)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same crew looks different from each flat. Knock on at least one door.])
#K(1)[
  #grid(columns: (1fr, 34mm), column-gutter: 5mm, align: (left + top, right + top),
    [A bus is a row of wires, side by side. Suppose that four runners run side by side in the address lane. Each has a flag that is up (1) or down (0), and together the four flags name one pail. Four flags can name #D.pails.len() pails. With #D.door1.pails pails, the crew needs #blank(w: 10mm) runners, and with #{ let n = str(D.door1.more); n.slice(0, 1) + "," + n.slice(1) } pails #blank(w: 10mm). Many home computers around 1980 had #D.door1.wires address wires, so they could reach #blank(w: 20mm) places in memory.],
    flags(D.door1.flags))]
#K(7)[In 1935, five women became the first team of computers at a laboratory for aircraft in the United States. "Computer" was the name of their job. Each worked with a calculating machine and a worksheet. Which part of a CPU does the work of each of these? \
  The calculating machine: #blank(w: 50mm) \ The result so far, on her worksheet: #blank(w: 50mm) \ The woman, who reads the next step and gets it done: #blank(w: 50mm)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([The program counter holds the next instruction.], [The control unit does the sums.], [With eight cores, every job takes an eighth of the time.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.1.1")[In a program, #k("eggs = eggs - 9") takes three cards: LOAD, SUB and STORE. \ The variable #k("eggs") has its new value after the card #blank(w: 18mm). Just before that card, the new value is only in the #blank(w: 26mm).]
    M("A1.1.4")[The number is in memory already. Why does a CPU copy it to a register before it works on it? #ln(1)]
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
    [- For a register, say what it holds. "The MAR holds the address that the CPU is using" earns the mark. "The MAR deals with memory" does not.
     - For a bus, say what it carries and which way.
     - Name the job that a co-processor takes over. "It makes the phone faster" earns nothing.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[It is 33 °C on the hard court. A runner begs: "Can someone switch on the AC?" The player with the AC board: "I have been on since 8 a.m."]
  })

#v(1fr)
#next-door-line[Many hands, one small job.]
]

#let key = keyplan(
  doors-note: [The other eight open on this level, in \#01-02 to \#01-09.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landings 1 and 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [play it, before question 1])[You need ten pupils, 16 numbered envelopes, slips of paper and a whistle. One pupil is the caller, one the calculator, five hold mini whiteboards named PC, MAR, MDR, IR and AC, and three run in the lanes. Put the four cards and the two numbers in the envelopes. One small step for each whistle, and nobody moves without a slip or a call. Then send one player out and play again.]
    kp([Two speeds], [same flat])[*More time:* play the four cards once more, and let pupils write the boards on a strip after each whistle. \ *Flying:* write cards that add the numbers in three pails. How many slips cross the court?]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
