// Blk A1 #03-04: polling or interrupts? Its plan is blueprint/maps/a1-0304.json. The numbers come from
// gen/a1-0304.json, which code/make_a1_0304_data.py writes after checking them against code/doorbell_model.py.
// The sample pages in ../sample-a1.typ hold the same questions. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.3.4")
#let D = json("../gen/a1-0304.json")
#let c = F.colour

// an hour as a strip: one tick for each minute. A ring is a trip to the door, a filled ring is the trip
// (or the ring of the bell) that finds the friend, the triangle is the friend, and the dark part of the
// bar is the time that the friend stands outside.
#let strip(trips: (), found: none, arrive: none, bar-to: none, say: none, w: 166mm, mins: 60) = {
  let u = w / mins
  let y0 = 6mm
  let bh = 4.2mm
  box(width: w + 6mm, height: y0 + bh + 4.6mm, {
    if bar-to != none {
      place(top + left, dy: y0, rect(width: bar-to * u, height: bh, fill: c.tint, stroke: 0.7pt + c.deep))
      if arrive != none and found != none and found > arrive {
        place(top + left, dx: arrive * u, dy: y0, rect(width: (found - arrive) * u, height: bh, fill: c.deep))
      }
    } else {
      place(top + left, dy: y0, rect(width: w, height: bh, fill: white, stroke: (paint: concrete, thickness: 0.5pt, dash: (1pt, 1.6pt))))
    }
    for t in trips {
      if bar-to != none and t < bar-to { place(top + left, dx: t * u - 0.45mm, dy: y0 - 0.5pt, rect(width: 0.9mm, height: bh + 1pt, fill: white)) }
      place(top + left, dx: t * u - 1.15mm, dy: y0 - 3mm, circle(radius: 1.15mm, fill: if t == found { c.deep } else { white }, stroke: 0.7pt + c.deep))
    }
    if arrive != none {
      place(top + left, dx: arrive * u - 1.3mm, dy: y0 - 5.9mm, polygon(fill: ink, (0mm, 0mm), (2.6mm, 0mm), (1.3mm, 2.3mm)))
    }
    place(top + left, dy: y0 + bh, line(length: w, stroke: 0.6pt + ink))
    for m in range(0, mins + 1) {
      let big = calc.rem(m, 5) == 0
      place(top + left, dx: m * u, dy: y0 + bh, line(length: if big { 1.5mm } else { 0.8mm }, angle: 90deg, stroke: (if big { 0.6pt } else { 0.35pt }) + ink))
      if big { place(top + left, dx: m * u - 4mm, dy: y0 + bh + 2mm, box(width: 8mm, align(center, text(font: "Fira Mono", size: 5.6pt, fill: soft-ink, str(m))))) }
    }
    if say != none and bar-to != none {
      place(top + left, dx: (bar-to + 2.2) * u, dy: 0.9mm, box(width: w - (bar-to + 2.2) * u, { set par(leading: 0.34em); hand(size: 9.2pt, say) }))
    }
  })
}
#let strip-name(t) = block(above: 0.75em, below: 0.2em, sticky: true, cond(upper(t), weight: 700, size: 7.4pt, fill: c.deep, track: 0.08em))
#let ring(full: false) = box(baseline: 10%, circle(radius: 1.15mm, fill: if full { c.deep } else { white }, stroke: 0.7pt + c.deep))


#let pages = flat-pages[
#opener(
  agak: [
    A friend may drop by in the next hour. Your doorbell is broken, so every #D.worked.every minutes you leave your homework and go to the door to look.
    #v(-0.8mm)
    (a) The longest wait outside, if your friend does come: #blank(w: 11mm) minutes
    #v(-0.8mm)
    (b) The tiny computer in a doorbell checks the button #D.bell.per_second times a second, all day. With #D.bell.visitors visitors, how many checks find no new visitor? #blank(w: 19mm)
  ],
  before: (("A1.1.1", [the CPU’s registers]), ("A1.3.1", [the operating system])),
  story: [This flat carries on from the doorbell story on the site, in lesson A1.3.4.],
)
#sec([Like this], [a worked example], note: [Your friend arrives at minute #D.worked.arrival. Cover the second strip and predict it.])
#strip-name[No bell: a trip to the door every #D.worked.every minutes]
#strip(trips: range(D.worked.every, D.worked.seen + 1, step: D.worked.every), found: D.worked.seen, arrive: D.worked.arrival, bar-to: D.worked.seen,
  say: [seen at minute #D.worked.seen, after #D.worked.wait minutes outside. \ #D.worked.trips trips to the door, #D.worked.empty of them for nobody])
#strip-name[A bell that works]
#strip(trips: (D.worked.arrival,), found: D.worked.arrival, arrive: D.worked.arrival, bar-to: D.worked.arrival,
  say: [seen at minute #D.worked.arrival, with no wait. \ No trips to the door, only one ring])
#v(-1.5mm)
#text(size: 8.4pt, fill: soft-ink)[#ring() a trip to the door #h(8pt) #ring(full: true) the trip, or the ring, that finds your friend #h(8pt) #box(baseline: 4%, polygon(fill: ink, (0mm, 0mm), (2.6mm, 0mm), (1.3mm, 2.3mm))) your friend arrives #h(8pt) #box(baseline: 12%, rect(width: 5mm, height: 2.6mm, fill: c.deep)) your friend waits]

A computer has the same choice. The CPU is you, its program is your homework, and a device such as a keyboard is the door. *Polling* is the trips: at fixed times the CPU stops and asks the device for news. An *interrupt* is the bell, and it has four steps.
#v(0.2mm)
#block(width: 100%, breakable: false, {
  set text(size: 9.5pt)
  set par(leading: 0.5em)
  table(columns: (8mm, 58mm, 1fr), align: (center + horizon, left + horizon, left + horizon), inset: (x: 5pt, y: 2.8pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([step], [at home], [inside the computer]),
    goal(1), [The bell rings.], [The device sends the CPU a signal: an *interrupt request*.],
    goal(2), [You finish your sentence and put a finger on the line.], [The CPU finishes its instruction and *saves its place*: the program counter and the other registers.],
    goal(3), [You open the door.], [The CPU runs a short program for that device: the *interrupt service routine* (ISR), also called the handler.],
    goal(4), [You go back to the line under your finger.], [The CPU loads the saved values back and *carries on* from where it stopped.])
})

*Your turn.* The bell is broken again and your friend arrives at minute #D.turn.arrival. Draw the trips, and shade the wait.
#v(-1.6mm)
#strip(arrive: D.turn.arrival)
#v(-2.4mm)
Seen at minute #blank(w: 11mm) #h(1fr) Minutes outside #blank(w: 11mm) #h(1fr) Trips so far #blank(w: 11mm) #h(1fr) Trips for nobody #blank(w: 11mm)

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Polling.], [The CPU asks the device at fixed times. Most checks find nothing, and an event may wait for a whole gap.]),
    ([An interrupt.], [The device signals the CPU, which saves its place, runs the handler and carries on. Each one costs time.]),
    ([Neither always wins.], [Six factors decide: how often, how predictable, the CPU's work, the power, the longest wait, and security.]),
  ).map(((a, b)) => block(width: 100%, height: 21mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()

// ---------- page 2
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
A doorbell is a small computer, here on a wall plug. *Version P* polls: its CPU checks the button #D.bell.per_second times a second and chimes at the first check that finds a new press. *Version I* uses an interrupt: the press itself signals the CPU, which answers at once. An ordinary press holds the button down for at least #D.bell.press seconds.
#Q(1)[
  On an ordinary day #D.bell.visitors visitors press the button. Fill in the table.
  #block(width: 100%, above: 0.7em, below: 0.3em, table(columns: (1fr, 37mm, 37mm), rows: (auto, 5.7mm, 5.7mm, 5.7mm, auto), align: (left + horizon, center + horizon, center + horizon),
    ..thead([], [version P: polling], [version I: interrupt]),
    [Times that the CPU attends to the button in a day], hand[#D.bell.checks_day], [],
    [How many of these find nothing new], [], [],
    [Longest wait from an ordinary press to the chime], [], [],
    [CPU time spent on the button in each second \ #text(size: 8.4pt, fill: soft-ink)[One check takes #D.bell.check_us millionths of a second.]], [], hand[almost none]))
]
#Q(2, parts: true)[
  Sabo each version with a press that it was not built for.
  #part("a", m: 1)[A visitor taps the button for only #D.bell.tap seconds. How can version P miss this visitor altogether? #ln(1)]
  #part("b", m: 2)[A worn button sends #D.bell.worn signals a second. One interrupt takes #D.bell.interrupt_us millionths of a second, so version I has #blank(w: 16mm) of each second left for anything else. Version #blank(w: 8mm) does not notice.]
]

#land(2)
#Q(3)[
  Version P can check more often, or less often. Fill in the rest.
  #block(width: 100%, above: 0.7em, below: 0.7em, table(columns: (72mm, 1fr, 1fr, 1fr, 1fr), rows: (auto, 5.7mm, 5.7mm, 5.7mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon),
    ..thead([a check every], ..D.gaps.map(g => [#g s])),
    [checks in a day], [], hand[#D.bell.checks_day], [], [],
    [longest wait, if the button is held down], [], hand[#D.bell.gap s], [], [],
    [can it miss a press of #D.bell.press s?], [], hand[no], [], []))
  A longer gap means #blank(w: 16mm) checks and a #blank(w: 16mm) wait. The designer picks the gap, and no press that is found has waited longer than one gap: this is *controlled latency*.
]
#Q(4, parts: true)[
  The doorbell now hangs on a gate with no plug. Its coin cell has energy for #D.cell.checks checks.
  #part("a", m: 1)[Version P must wake up for every check. The cell lasts #blank(w: 14mm) days.]
  #part("b", m: 1)[Version I sleeps until a press wakes it. An interrupt costs as much energy as #D.cell.interrupt_energy checks. Count the interrupts of #D.bell.visitors visitors a day and nothing else: the cell has energy for #blank(w: 24mm) days.]
  #part("c", m: 1)[Can the cell really last that long? Name one use of energy that (b) leaves out. #ln(1)]
]
#Q(5)[
  Keep the coin cell. At a housewarming, #D.cell.guests guests press the button in one day, and version I uses as much energy as #blank(w: 12mm) checks. Gostan: how many presses in a day would make the two versions cost the same? #blank(w: 19mm) #h(1mm) That is #blank(w: 8mm) every second, day and night.
]

#page-end()

// ---------- page 3
#land(3)
#Q(6, parts: true)[
  A game draws #D.game.frames frames a second. Just before it draws each frame, it reads the controller once: which buttons are down?
  #part("a", m: 1)[Polling or interrupt? #blank(w: 20mm) #h(2mm) A press waits at most #blank(w: 10mm) thousandths of a second.]
  #part("b", m: 1)[The game could take an interrupt for every press instead. Why does one read a frame suit it better? #ln(1)]
]
#Q(7, parts: true)[
  The network card of a web server interrupts the CPU once for every packet that arrives. One interrupt takes #D.server.interrupt_us millionths of a second.
  #part("a", m: 1)[On an ordinary day #D.server.ordinary packets arrive each second. Interrupts take #blank(w: 15mm) millionths of every second, which is #blank(w: 9mm) %.]
  #part("b", m: 1)[An attacker sends #D.server.flood packets a second. Can or not: can the CPU still do its real work? Show the sum. #ln(1)]
  #part("c", m: 1)[Suppose the CPU checks the card every thousandth of a second instead. Which cost can an attacker no longer raise, and which cost can an attacker still raise? #ln(1)]
]
#tint-note([Like that also can])[Linux uses both. A network card begins with interrupts. When packets pour in, Linux turns the card's interrupt off and polls the card, taking many packets on each visit. When the rush is over, it goes back to interrupts. #text(size: 7.4pt, fill: soft-ink)[Source: Linux kernel documentation, NAPI.]]

#land(4)
#Q(8, parts: true)[
  The digital lock on the gate of a flat runs on four AA batteries. The family uses its keypad about #D.lock.uses times a day, at no fixed times. Between uses the CPU sleeps, and a key press sends it an interrupt.
  #part("a", m: 2)[Outline what the CPU does when it receives the interrupt from the keypad. #ln(3)]
  #part("b", m: 4)[Another maker's lock uses no interrupts. Its CPU polls the keypad #D.lock.per_second times a second. Evaluate this design for the lock. #ln(7)]
]

#page-end()

// ---------- page 4
#sec([Knock next door], [other points of view], note: [The same choice looks different from each flat. Knock on at least one door.])
#K(5)[A company sells #D.boss.bells coin-cell doorbells. Version P’s cells last as in question 4(a), version I’s for years. In #D.boss.span days, how many cells do they use in all? \
  Version P #blank(w: 17mm) #h(3mm) Version I #blank(w: 17mm) #h(6mm) A cost of version P that is not money: #box(width: 30fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink)) #h(2mm)]
#K(8)[The karung guni man, who buys old newspapers, sounds his horn as he walks through the estate. Nobody goes downstairs every ten minutes to look for him. Find a pair in your own day: one thing that you poll, and one thing that interrupts you.][#ln(2)]
#K(9)[Textbooks say that a mouse interrupts the CPU. Yet a USB mouse never speaks first: the computer’s USB controller asks it for news, about 125 times a second. Both are true. Who does the asking, and who is told only when there is news?][#ln(2)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute(gap: 0.6em, after: 0.2em, col: 7.4mm, line-gap: 7mm,
      [Interrupts are always better than polling.], [With polling, no event is ever missed.], [After an interrupt, the program starts again from the top.])
    sec([Double confirm], [check before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A1.3.2")[A program asks the disk for a file, and the disk takes 5 thousandths of a second. What does the operating system do with the CPU meanwhile, and how does it learn that the file is ready?][#ln(2)]
    M("B2.3.3")["For ever: if the button is down, ring. Then sleep for 0.1 seconds." Which version of the doorbell is this loop, and which part of it sets the longest wait?][#ln(1)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon), window(F.no, w: 15mm, h: 12.5mm), chop(F.door, r: 9.6mm), text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
  })

#grid(columns: (1fr, 66mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- *Evaluate* asks for both sides and then your judgement. Good points for one side only are half an answer.
     - Use the facts of the device in the question. "Interrupts are efficient" says little. "The lock sleeps between uses, so its batteries last" says why.]
  },
  {
    v(4mm)
    notice([Relak one corner], turn: 0.8deg, fill: c.tint)[
      A child in the back seat asks "Reach already?" every two minutes, and gets no sleep. That is polling. The child who sleeps until someone says "We have reached" is using an interrupt.
    ]
  })

#v(1fr)
#next-door-line[At SL, the block party comes next.]
]

// ---------- the key plan: one page for the teacher, without answers ----------
#let key = keyplan(
  doors-note: [The other seven open in the other flats of this floor. The floor shows all ten.],
  side: {
    kp([Six factors], [where each is asked])[How often events come 1, 5, 7 · the work for the CPU 1, 2, 7 · battery or mains 4, 8, door 5 · how predictable events are 6, 8 · how long an event may wait 3, 6, 8 · security 2, 7. \ *And five settings:* embedded systems 1 to 5 and 8 · keyboards and other input 6, door 9 · networks 7 · disks, the letter from \#03-02 · real-time systems 6.]
    kp([Time], [28 minutes of class, one homework])[
      + Class: the guess and the worked example (8 minutes), Jio a friend (5), Landing 1 in pairs (10), one door together (5).
      + Homework, about half an hour: Landings 2 and 3, then Landing 4 against the clock in 9 minutes. Marked on the site.
    ]
    kp([Jio a friend], [play it out, before question 1])[One pupil is the CPU and copies a paragraph from the board. A partner is the button and picks a secret moment to "press". Round 1: the CPU looks up after every line. Round 2: the CPU never looks up, and the button taps the desk. Count the lines copied in two minutes each way, and how long the press waited.]
  },
  foot: grid(columns: (1fr, 1.6fr), column-gutter: 8mm, align: (left + top, left + top),
    kp([Two speeds], [same flat])[*More time:* stay on Landing 1 and change the number of visitors. \ *Flying:* door 9, then find the two rates of pressing at which version I loses: on energy, and on time.],
    kp([Sources], [for the facts])[#text(size: 8.2pt)[#F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]). The doorbell, the lock and the server are invented.]]))
