// Sample pages: the whole of flat #03-04 in Blk A1 (syllabus A1.3.4) and its key plan.
// A flat of four pages with no code. The numbers come from gen/a1-0304.json, which
// ../code/make_a1_0304_data.py writes after checking them against ../code/doorbell_model.py.
// gen/estate.json comes from ../tools/check.js. Answers are not kept here.
#import "theme.typ": *
#import "theme.typ" as th
#import "flat.typ": plan, plan-here, page-end, part

#let D = json("gen/a1-0304.json")
#let code = "A1.3.4"
#let map = json("/blueprint/maps/a1-0304.json")
// as in flat.typ: each landing, question, door and letter leaves a record for tools/check-pages.js
#let landing(n, ..rest) = [#plan((t: "land", n: n))#th.landing(n, ..rest)]
#let q(n, body, m: none, ..rest) = th.q([#plan((t: "q", flat: code, q: n, marks: map.questions.at(n - 1).marks, own: m != none))#body], m: m, ..rest)
#let door-here(n) = plan((t: "door", flat: code, door: n, marks: map.doors.find(d => d.door == n).marks))
#let letter-here(from) = plan((t: "letter", flat: code, from: from, marks: map.letters.find(l => l.from == from).marks))
#let E = json("gen/estate.json")
#let A1 = E.find(b => b.id == "A1")
#let c = blocks.A1
#let book = "Same Same But Different"
#let floor-names = ("A1.1": "Hardware", "A1.2": "Data and logic", "A1.3": "Operating systems", "A1.4": "Translation")
#let flat-head = (tile: [BLK A1], left: [COMPUTER FUNDAMENTALS #h(4pt)·#h(4pt) FLOOR 03 #h(4pt)·#h(4pt) OPERATING SYSTEMS], code: [\#03-04], title: [Polling or interrupts?], tab: true)
#let hd = state("hd-a1", flat-head)
#blk.update("A1")

#set document(title: book + ": sample pages, Blk A1 #03-04", author: "computing.sg")
#set text(font: "Fira Sans", size: 10.2pt, fill: ink, lang: "en", region: "SG", hyphenate: false)
#set par(leading: 0.62em, spacing: 0.82em, justify: false)
#set raw(theme: "estate.tmTheme")
#show raw: set text(font: "Fira Mono", ligatures: false, size: 1.06em)
#set list(marker: text(fill: c.deep, weight: 700, "›"), indent: 0pt, body-indent: 5pt, spacing: 0.55em)
#set enum(indent: 0pt, body-indent: 5pt, spacing: 0.55em)
#set table(stroke: 0.6pt + ink, inset: (x: 5pt, y: 4pt))

#set page(
  paper: "a4",
  margin: (top: 21mm, bottom: 20mm, x: 16mm),
  header: context {
    let h0 = hd.get()
    grid(columns: (1fr, auto), align: (left + bottom, right + bottom),
      [#box(fill: if h0.tab { c.deep } else { ink }, radius: 1.6pt, inset: (x: 4pt, y: 2pt), baseline: 18%, cond(h0.tile, weight: 700, size: 7.4pt, fill: white, track: 0.08em))#h(6pt)#cond(h0.left, weight: 500, size: 7.4pt, fill: soft-ink, track: 0.09em)],
      [#cond(h0.code, weight: 700, size: 7.8pt, track: 0.04em)#h(5pt)#cond(h0.title, weight: 500, size: 7.8pt, fill: soft-ink, track: 0.01em)])
    v(-6.5pt)
    line(length: 100%, stroke: 0.6pt + rule-grey)
  },
  footer: context {
    grid(columns: (1fr, auto), align: (left + horizon, right + horizon),
      cond([#book #h(4pt)·#h(4pt) sample pages #h(4pt)·#h(4pt) a flat of four pages, with no code #h(4pt)·#h(4pt) #dated("sample-flat-a1-0304")], weight: 500, size: 7.4pt, fill: soft-ink, track: 0.05em),
      lift(counter(page).display()))
  },
  background: context {
    if hd.get().tab {
      // the thumb tab: the first of the eight blocks, so it sits at the top of the page edge
      place(top + right, dy: 21mm, rect(width: 4.6mm, height: 23mm, fill: c.deep, radius: (left: 2pt),
        align(center + horizon, rotate(-90deg, reflow: true, cond([A1], weight: 700, size: 7.6pt, fill: white, track: 0.06em)))))
    }
  },
)

#let two(main, side) = grid(columns: (121mm, 1fr), column-gutter: 7mm, align: (left + top, left + top), main, side)
#let thead(..cells) = cells.pos().map(x => table.cell(fill: pale, cond(x, weight: 700, size: 7.6pt, track: 0.03em)))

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

#let ln(n) = lines(n, gap: 7mm)
#let strip-note(title, body) = block(width: 100%, above: 0.9em, below: 0.7em, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 5pt), breakable: false, {
  set text(size: 9.2pt)
  set par(leading: 0.5em)
  [#cond(upper(title), weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(5pt) #body]
})
// a door and a letter for a flat of four pages: the same parts as in the theme, a little smaller
#let cdoor(number, who, asks, body) = block(width: 100%, breakable: false, above: 0.62em, below: 0.62em,
  grid(columns: (11.5mm, 1fr), column-gutter: 4mm,
    box(width: 11.5mm, height: 19mm, {
      place(top + left, rect(width: 11.5mm, height: 19mm, fill: c.tint, stroke: 1pt + ink, radius: (top: 2pt)))
      place(top + left, dx: 1.3mm, dy: 1.3mm, rect(width: 8.9mm, height: 16.4mm, stroke: 0.5pt + c.deep, radius: 1pt))
      place(top + center, dy: 2.8mm, box(fill: white, stroke: 0.7pt + ink, radius: 1.2pt, inset: (x: 1.8pt, y: 1.1pt), text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7pt, number)))
      place(right + horizon, dx: -2.2mm, dy: 1.4mm, circle(radius: 0.7mm, fill: ink))
    }),
    {
      block(below: 0.42em)[#text(weight: 700, size: 10.4pt, who)#h(6pt)#text(size: 9.2pt, fill: c.deep, weight: 600, asks)]
      body
    }))
#let cletter(from, body) = block(width: 100%, breakable: false, above: 0.6em, below: 0.6em,
  grid(columns: (10.5mm, 1fr), column-gutter: 3.2mm,
    box(width: 10.5mm, height: 7.4mm, {
      place(top + left, rect(width: 10.5mm, height: 7.4mm, fill: white, stroke: 0.9pt + ink, radius: 1pt))
      place(top + left, polygon(stroke: 0.7pt + ink, fill: c.tint, (0mm, 0mm), (10.5mm, 0mm), (5.25mm, 3.9mm)))
    }),
    {
      block(below: 0.4em, cond(from, weight: 700, size: 8.2pt, fill: c.deep, track: 0.05em))
      set text(size: 9.6pt)
      body
    }))

// ---------------- flat, page 1
#bookmark(1, "#03-04 Polling or interrupts?")
#plan-here((t: "flat", code: code, pages: map.pages))
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  plate([\#03-04], size: 26pt),
  {
    cond([BLK A1 #h(4pt)·#h(4pt) FLOOR 03 #h(4pt)·#h(4pt) OPERATING SYSTEMS], weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
    v(-7pt)
    text(weight: 700, size: 23pt, tracking: -0.01em)[Polling or interrupts?]
    v(-10pt)
    [#miniplate[A1.3.4] #h(3pt) #cond([SL and HL #h(4pt)·#h(4pt) about half a lesson and one homework #h(4pt)·#h(4pt) no code], weight: 500, size: 8.4pt, fill: soft-ink, track: 0.02em)]
  })
#v(-1.5mm)
#line(length: 100%, stroke: 1.2pt + c.deep)
#v(-2mm)

#two({
  sec([After this flat], [you can])
  [- describe how a CPU polls a device, and how a device interrupts a CPU
   - count what each method costs in checks, in waiting and in battery
   - say which way each of six factors pushes the choice
   - evaluate the choice for a device that you have not seen before]

  sec([Agak-agak], [guess first], note: [2 minutes. No marks, no working.])
  [A friend may drop by in the next hour. Your doorbell is broken, so every #D.worked.every minutes you leave your homework and go to the door to look.]
  v(-0.8mm)
  [(a) The longest wait outside, if your friend does come: #blank(w: 11mm) minutes]
  v(-0.8mm)
  [(b) The tiny computer in a doorbell checks the button #D.bell.per_second times a second, all day. With #D.bell.visitors visitors, how many checks find no new visitor? #blank(w: 19mm)]
}, {
  v(4mm)
  site-page("A1.3.4", block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 7pt, y: 6pt), {
    cond([ANSWERS AND MORE PRACTICE], weight: 700, size: 7pt, track: 0.07em)
    v(-4pt)
    grid(columns: (auto, 1fr), column-gutter: 3.5mm, align: (left + horizon, left + horizon),
      image("art/qr-a1-0304.svg", width: 13.5mm, alt: "QR code that opens the answers and more practice for this flat"),
      {
        set par(leading: 0.45em)
        text(size: 8pt)[computing.sg/\ ibcs/books]
        linebreak()
        text(size: 8pt)[door code #text(font: "Fira Mono", weight: 700, size: 7.8pt)[A1-0304]]
      })
  }))
  v(4.5mm)
  notice([Before you knock], turn: 0.6deg)[
    #set par(leading: 0.5em)
    #miniplate[\#01-01] #h(2pt) the CPU's registers \
    #miniplate[\#03-01] #h(2pt) the operating system
    #v(1pt)
    This flat carries on from the doorbell story on the site, in lesson A1.3.4.
  ]
})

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
  ).map(((a, b)) => block(width: 100%, height: 19.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
// ---------------- page 2
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#landing(1, [Spot the difference], [two cases, one difference])
A doorbell is a small computer, here on a wall plug. *Version P* polls: its CPU checks the button #D.bell.per_second times a second and chimes at the first check that finds a new press. *Version I* uses an interrupt: the press itself signals the CPU, which answers at once. An ordinary press holds the button down for at least #D.bell.press seconds.
#q(1, f: "Compare", d: "the method", m: 3)[
  On an ordinary day #D.bell.visitors visitors press the button. Fill in the table.
  #block(width: 100%, above: 0.7em, below: 0.3em, table(columns: (1fr, 37mm, 37mm), rows: (auto, 5.7mm, 5.7mm, 5.7mm, auto), align: (left + horizon, center + horizon, center + horizon),
    ..thead([], [version P: polling], [version I: interrupt]),
    [Times that the CPU attends to the button in a day], hand[#D.bell.checks_day], [],
    [How many of these find nothing new], [], [],
    [Longest wait from an ordinary press to the chime], [], [],
    [CPU time spent on the button in each second \ #text(size: 8.4pt, fill: soft-ink)[One check takes #D.bell.check_us millionths of a second.]], [], hand[almost none]))
]
#q(2, f: "Sabo", d: "the press", bug: true)[
  Sabo each version with a press that it was not built for.
  #part("a", m: 1)[A visitor taps the button for only #D.bell.tap seconds. How can version P miss this visitor altogether? #ln(1)]
  #part("b", m: 2)[A worn button sends #D.bell.worn signals a second. One interrupt takes #D.bell.interrupt_us millionths of a second, so version I has #blank(w: 16mm) of each second left for anything else. Version #blank(w: 8mm) does not notice.]
]

#landing(2, [Change one thing], [one dial moves, the rest stay])
#q(3, f: "Agak-agak, then count", d: "the gap between checks", m: 3)[
  Version P can check more often, or less often. Fill in the rest.
  #block(width: 100%, above: 0.7em, below: 0.7em, table(columns: (72mm, 1fr, 1fr, 1fr, 1fr), rows: (auto, 5.7mm, 5.7mm, 5.7mm), align: (left + horizon, center + horizon, center + horizon, center + horizon, center + horizon),
    ..thead([a check every], ..D.gaps.map(g => [#g s])),
    [checks in a day], [], hand[#D.bell.checks_day], [], [],
    [longest wait, if the button is held down], [], hand[#D.bell.gap s], [], [],
    [can it miss a press of #D.bell.press s?], [], hand[no], [], []))
  A longer gap means #blank(w: 16mm) checks and a #blank(w: 16mm) wait. The designer picks the gap, and no press that is found has waited longer than one gap: this is *controlled latency*.
]
#q(4, f: "Can or not?", d: "the power source")[
  The doorbell now hangs on a gate with no plug. Its coin cell has energy for #D.cell.checks checks.
  #part("a", m: 1)[Version P must wake up for every check. The cell lasts #blank(w: 14mm) days.]
  #part("b", m: 1)[Version I sleeps until a press wakes it. An interrupt costs as much energy as #D.cell.interrupt_energy checks. Count the interrupts of #D.bell.visitors visitors a day and nothing else: the cell has energy for #blank(w: 24mm) days.]
  #part("c", m: 1)[Can the cell really last that long? Name one use of energy that (b) leaves out. #ln(1)]
]
#q(5, f: "Gostan", d: "how often the button is pressed", m: 2)[
  Keep the coin cell. At a housewarming, #D.cell.guests guests press the button in one day, and version I uses as much energy as #blank(w: 12mm) checks. Gostan: how many presses in a day would make the two versions cost the same? #blank(w: 19mm) #h(1mm) That is #blank(w: 8mm) every second, day and night.
]

#page-end()
// ---------------- page 3
#landing(3, [Somewhere else], [the same idea in a new place])
#q(6, f: "Why like that?", d: "how predictable the events are")[
  A game draws #D.game.frames frames a second. Just before it draws each frame, it reads the controller once: which buttons are down?
  #part("a", m: 1)[Polling or interrupt? #blank(w: 20mm) #h(2mm) A press waits at most #blank(w: 10mm) thousandths of a second.]
  #part("b", m: 1)[The game could take an interrupt for every press instead. Why does one read a frame suit it better? #ln(1)]
]
#q(7, f: "Can or not?", d: "who sends the events")[
  The network card of a web server interrupts the CPU once for every packet that arrives. One interrupt takes #D.server.interrupt_us millionths of a second.
  #part("a", m: 1)[On an ordinary day #D.server.ordinary packets arrive each second. Interrupts take #blank(w: 15mm) millionths of every second, which is #blank(w: 9mm) %.]
  #part("b", m: 1)[An attacker sends #D.server.flood packets a second. Can or not: can the CPU still do its real work? Show the sum. #ln(1)]
  #part("c", m: 1)[Suppose the CPU checks the card every thousandth of a second instead. Which cost can an attacker no longer raise, and which cost can an attacker still raise? #ln(1)]
]
#strip-note([Like that also can])[Linux uses both. A network card begins with interrupts. When packets pour in, Linux turns the card's interrupt off and polls the card, taking many packets on each visit. When the rush is over, it goes back to interrupts. #text(size: 7.4pt, fill: soft-ink)[Source: Linux kernel documentation, NAPI.]]

#landing(4, [All together now], [several things change at once, as in an exam])
#q(8, f: "Exam style")[
  The digital lock on the gate of a flat runs on four AA batteries. The family uses its keypad about #D.lock.uses times a day, at no fixed times. Between uses the CPU sleeps, and a key press sends it an interrupt.
  #part("a", m: 2)[Outline what the CPU does when it receives the interrupt from the keypad. #ln(3)]
  #part("b", m: 4)[Another maker's lock uses no interrupts. Its CPU polls the keypad #D.lock.per_second times a second. Evaluate this design for the lock. #ln(7)]
]

#page-end()
// ---------------- page 4
#sec([Knock next door], [other points of view], note: [The same choice looks different from each flat. Knock on at least one door.])
#cdoor([\#05], [The boss], [What does it cost?])[
  #door-here(5)A company sells #D.boss.bells coin-cell doorbells. Version P's cells last as in question 4(a), version I's for years. In #D.boss.span days, how many cells do they use in all? \
  Version P #blank(w: 17mm) #h(3mm) Version I #blank(w: 17mm) #h(6mm) A cost of version P that is not money: #box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink)) #h(2mm) #marks(2)
]
#cdoor([\#08], [The new kid], [What is it like that I know?])[
  #door-here(8)The karung guni man, who buys old newspapers, sounds his horn as he walks through the estate. Nobody goes downstairs every ten minutes to look for him. Find a pair in your own day: one thing that you poll, and one thing that interrupts you. #h(1fr) #marks(2)
  #ln(2)
]
#cdoor([\#09], [The thinker], [How do we know it is true?])[
  #door-here(9)Textbooks say that a mouse interrupts the CPU. Yet a USB mouse never speaks first: the computer's USB controller asks it for news, about 125 times a second. Both are true. Who does the asking, and who is told only when there is news? #h(1fr) #marks(2)
  #ln(2)
]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    for s in ([Interrupts are always better than polling.], [With polling, no event is ever missed.], [After an interrupt, the program starts again from the top.]) {
      block(above: 0.6em, below: 0.2em, breakable: false, grid(columns: (7.4mm, 1fr), align: (left + top, left + top),
        box(width: 5.2mm, height: 5.2mm, stroke: 0.8pt + ink, radius: 1pt, align(center + horizon, polygon(fill: ink, (0mm, 0mm), (3mm, 0mm), (2.2mm, 2.6mm), (0.8mm, 2.6mm)))),
        [#v(0.6mm)#text(weight: 500, s) #ln(1)]))
    }
    sec([Double confirm], [check before you move on])
    table(columns: (1fr, 11.5mm, 11.5mm, 18.5mm), align: (left + horizon, center + horizon, center + horizon, center + horizon), inset: (x: 3pt, y: 2.4pt),
      ..thead([I can], [not yet], [almost], [can teach it]),
      ..([describe both methods], [count what each one costs], [say how each factor pushes], [evaluate a choice]).map(x => (text(size: 9.2pt, x), tick-box, tick-box, tick-box)).flatten())
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  },
  {
    sec([Letterbox], [mail from other flats])
    cletter([FROM \#03-02 #h(3pt)·#h(3pt) WHAT AN OPERATING SYSTEM DOES ALL DAY])[
      #letter-here("A1.3.2")A program asks the disk for a file, and the disk takes 5 thousandths of a second. What does the operating system do with the CPU meanwhile, and how does it learn that the file is ready? #h(1fr) #marks(2)
      #ln(2)
    ]
    cletter([FROM BLK B2 \#03-03 #h(3pt)·#h(3pt) LOOPS])[
      #letter-here("B2.3.3")"For ever: if the button is down, ring. Then sleep for 0.1 seconds." Which version of the doorbell is this loop, and which part of it sets the longest wait? #h(1fr) #marks(1)
      #ln(1)
    ]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon), window([\#03-04], w: 15mm, h: 12.5mm), chop("A1-0304", r: 9.6mm), text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink)[A1-0304]]))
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
#block(width: 100%, above: 0.8em, fill: pale, radius: 3pt, inset: (x: 9pt, y: 5pt))[#cond([NEXT DOOR ALONG], weight: 700, size: 7.4pt, fill: soft-ink, track: 0.1em) #h(5pt) #miniplate[\#03-05] #h(3pt) #text(weight: 700, size: 9.6pt)[Multitasking, resource contention and deadlock] #h(2pt) #box(fill: ink, radius: 0.8pt, inset: (x: 1.8pt, y: 1pt), baseline: 10%, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 5.6pt, fill: white, "HL")) #h(1fr) #text(size: 9pt)[At SL, the block party comes next.]]

#context plan((t: "end", code: code, page: here().page(), y: calc.round(here().position().y / 1mm, digits: 1)))
#hd.update((tile: [BLK A1], left: [TEACHER'S GUIDE], code: [\#03-04], title: [Key plan], tab: true))
#pagebreak()
#key-bookmark("#03-04 Polling or interrupts?")
#plan-here((t: "key", code: code))
// ------------------------------------------------------------------ the key plan, from the teacher's guide
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  plate([KEY PLAN], size: 26pt),
  {
    cond([FOR TEACHERS #h(4pt)·#h(4pt) BLK A1 \#03-04 #h(4pt)·#h(4pt) POLLING OR INTERRUPTS?], weight: 600, size: 7.8pt, fill: c.deep, track: 0.1em)
    v(-7pt)
    text(weight: 700, size: 23pt, tracking: -0.01em)[What changes in each question]
    v(-10pt)
    text(size: 9.4pt, fill: soft-ink)[This flat has four pages and 28 minutes of class time. The key plan shows what every question changes and keeps, and a route through the flat that fits the time.]
  })
#v(-1.5mm)
#line(length: 100%, stroke: 1.2pt + c.deep)
#v(-1mm)

#let kp-land(n, name, why) = table.cell(colspan: 5, fill: c.tint, align: left + horizon, inset: (x: 5pt, y: 3.4pt))[#box(baseline: 6%, scale(62%, reflow: true, stairs(n)))#h(6pt)#cond([LANDING #n], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)#h(6pt)#text(weight: 700, size: 9.4pt, name)#h(7pt)#text(size: 8.4pt, fill: soft-ink, why)]
#{
  set text(size: 8.8pt)
  set par(leading: 0.45em)
  table(columns: (8mm, 38mm, 1fr, 0.74fr, 11mm), align: (center + horizon, left + horizon, left + horizon, left + horizon, center + horizon), inset: (x: 4pt, y: 3.2pt),
    stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
    ..thead([Q], [the learner must], [the one thing that changes], [what stays the same], [marks]),
    kp-land(1, [Spot the difference], [contrast: two cases with one difference]),
    [*1*], form("Compare"), [the method: polling or interrupt], [the doorbell, the day, the six visitors], [3],
    [*2*], form("Sabo"), [the press: too short, or far too many], [the doorbell and both versions], [3],
    kp-land(2, [Change one thing], [separation: one dial moves at a time]),
    [*3*], form("Agak-agak, then count"), [the gap between checks: 0.01 s up to 10 s], [the doorbell and the day], [3],
    [*4*], form("Can or not?"), [the power source: wall plug or coin cell], [the doorbell and the six visitors], [3],
    [*5*], form("Gostan"), [how often the button is pressed], [the coin cell and both versions], [2],
    kp-land(3, [Somewhere else], [generalization: a new setting for the same idea]),
    [*6*], form("Why like that?"), [how predictable the events are: a game], [the choice between the two methods], [2],
    [*7*], form("Can or not?"), [who sends the events: a web server], [one interrupt for every event], [3],
    kp-land(4, [All together now], [fusion: several dials at once]),
    [*8*], form("Exam style"), [device, power, events and task, all at once], [nothing: this is the exam], [6],
  )
}
#v(-1.5mm)
#align(right, text(size: 8.8pt)[The stairs *25* #h(5pt)·#h(5pt) the doors *6* #h(5pt)·#h(5pt) the letterbox *3* #h(5pt)·#h(5pt) the whole flat *34 marks*])

#grid(columns: (1.12fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([The six factors], [where the syllabus is covered])
    {
      set text(size: 8.6pt)
      set par(leading: 0.45em)
      table(columns: (1fr, 36mm), align: (left + horizon, left + horizon), inset: (x: 4pt, y: 2.7pt),
        stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
        ..thead([factor], [asked at]),
        [How often events come], [Q1, Q5, Q7],
        [The work for the CPU], [Q1, Q2, Q7],
        [Battery or mains], [Q4, Q8, door \#05],
        [How predictable events are], [Q6, Q8],
        [How long an event may wait], [Q3, Q6, Q8],
        [Security], [Q2, Q7])
    }
    v(-1.4mm)
    text(size: 8.2pt, fill: soft-ink)[Settings: embedded systems (Q1 to Q5, Q8), keyboards and other input (Q6, door \#09), networks (Q7), disks (the letter from \#03-02), real-time systems (Q6).]
    sec([Down the chute], [wrong ideas and their traps])
    {
      set text(size: 8.6pt)
      set par(leading: 0.45em)
      table(columns: (1fr, 36mm), align: (left + horizon, left + horizon), inset: (x: 4pt, y: 2.7pt),
        stroke: (x, y) => (bottom: 0.5pt + rule-grey, top: if y == 0 { 0.8pt + ink }),
        ..thead([the learner believes], [caught at]),
        [Interrupts are always better.], [Q2, Q5, Q7],
        [Polling never misses an event.], [Q2, Q3],
        [An interrupt costs nothing.], [Q2, Q4, Q7],
        [The program starts again after an interrupt.], [the worked example, Q8],
        [Polling is out of date.], [Q6, door \#09],
        [The more often you check, the better.], [Q3, Q4])
    }
  },
  {
    sec([Time], [28 minutes of class, one homework])
    {
      set text(size: 8.7pt)
      set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)), spacing: 0.5em)
      [+ Class: Agak-agak and Like this (8 minutes), Play it out (5), Landing 1 in pairs (10), one door together (5).
       + Homework, about half an hour: Landings 2 and 3, then Landing 4 against the clock in 9 minutes. Marked on the site.]
    }
    sec([Jio a friend], [play it out, before question 1])
    text(size: 8.7pt)[One pupil is the CPU and copies a paragraph from the board. A partner is the button and picks a secret moment to "press". Round 1: the CPU looks up after every line. Round 2: the CPU never looks up, and the button taps the desk. Count the lines copied in two minutes each way, and how long the press waited. In a flat of four pages this room is on the teacher's page.]
    sec([Two speeds], [same flat])
    text(size: 8.7pt)[*More time:* stay on Landing 1 and change the number of visitors. \ *Flying:* door \#09, then find the two rates of pressing at which version I loses: on energy, and on time.]
    sec([Knock next door], [doors opened here])
    text(size: 8.7pt)[#miniplate[\#05] #miniplate[\#08] #miniplate[\#09] #h(3pt) A flat of four pages opens two or three doors. The other seven open in the other six flats of this floor.]
    sec([The numbers], [real and invented])
    text(size: 8.7pt)[The doorbell, the lock and the server are invented. Each press counts once, and an interrupt starts with no delay. A model in the folder `code` checks every sum. Two facts are real, with sources in the flat's map: a USB mouse is polled, and Linux switches between the two methods.]
  })
#v(1fr)
#text(size: 6.4pt, fill: soft-ink)[Sample pages, #dated("sample-flat-a1-0304"). Written for the IB Diploma Programme computer science course, first assessment 2027. This work has been developed independently from and is not endorsed by the International Baccalaureate (IB). Text and pictures: CC BY-NC-SA 4.0, computing.sg. The devices and their numbers are invented.]
#plan-here((t: "key-end", code: code))
#metadata(none)<last-page>
