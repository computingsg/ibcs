// Blk 1 #03-02: what an operating system does all day. Its plan is blueprint/maps/a1-0302.json. What the pages print
// (the log, the turns on the mats, the store's list, the rights, the battery page) comes from
// code/make_a1_0302_data.py, which checks it against the model in code/desk_log.py. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.3.2")
#let D = json("../gen/a1-0302.json")
#let c = F.colour

// a team's name by hand: a little wider, so that the bar of the A does not run into the number
#let ha(x) = { set text(tracking: 0.7pt); hand(size: 10.2pt, x) }
// words between backticks in the data are the exam's words: they are set in bold
#let bolded(s) = s.split("`").enumerate().map(((i, p)) => if calc.odd(i) { strong(p) } else { curly(p) }).join()
#let ruled(cols, heads, rows, row-h: 5.6mm, first: left, others: center) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ticks(n) = (tick-box,) * n
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let small-cap(s, fill: soft-ink, size: 6.8pt) = cond(upper(s), weight: 700, size: size, fill: fill, track: 0.07em)

// ---------- the page of the log: a ruled page on the left, print on the right ----------
#let log-table = {
  set text(size: 9.1pt)
  set par(leading: 0.46em)
  let paper = rgb("#fffdf4")
  table(columns: (11.5mm, 69.5mm, 20mm, 1fr), align: (right + horizon, left + horizon, center + horizon, left + horizon),
    inset: (x, y) => if y == 0 { (x: 4pt, y: 3pt) } else { (x: 4pt, y: 2.9pt) },
    fill: (x, y) => if y == 0 { pale } else if x < 2 { paper } else { none },
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else if x < 2 { rgb("#a9bfe0") } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none },
      left: if x == 1 and y > 0 { 0.9pt + c.main } else { none }),
    ..([], [the desk’s log], [who asked], [the same job inside a computer]).map(x => cond(x, weight: 700, size: 7.6pt, track: 0.03em)),
    ..D.log.map(r => (
      hand(size: 8.8pt, r.time), hand(size: 9.2pt, curly(r.line)), text(size: 8.6pt, fill: if r.asked == "nobody" { soft-ink } else { ink }, r.asked),
      [*#r.function* #bolded(r.does)])).flatten())
}

// ---------- mats and bags ----------
#let bag(team, w: 9.4mm, ghost: false) = box(width: w, height: 8mm, {
  place(top + center, dy: 0.3mm, box(width: 4mm, height: 3.4mm, radius: (top: 2mm), stroke: 1.1pt + (if ghost { concrete } else { ink })))
  place(bottom + left, box(width: w, height: 5.6mm, radius: 1.3mm, fill: if ghost { white } else { c.main }, stroke: 0.9pt + (if ghost { concrete } else { ink }),
    align(center + horizon, cond(team, weight: 700, size: 9pt, fill: if ghost { concrete } else { white }, track: 0em))))
})
#let shade-pic = box(width: 64mm, height: 23mm, {
  // the tent: a roof, two poles, and three mats under it
  at(0, 0, polygon(fill: c.tint, stroke: 1pt + ink, (0mm, 5.4mm), (18.5mm, 0mm), (37mm, 5.4mm)))
  for x in (1.2, 35.8) { at(x, 5.4, line(length: 14.2mm, angle: 90deg, stroke: 1.4pt + ink)) }
  for (i, t) in D.mats.teams.slice(0, 3).enumerate() {
    at(3.2 + i * 10.7, 17.7, rect(width: 9.8mm, height: 1.9mm, radius: 0.5mm, fill: lit, stroke: 0.7pt + ink))
    at(3.4 + i * 10.7, 9.8, bag(t))
  }
  at(0, 20.4, box(width: 37mm, align(center, small-cap([three mats in the shade]))))
  // the void deck: pillars and a low ceiling
  at(44, 3.2, rect(width: 20mm, height: 2.2mm, fill: concrete, stroke: 0.8pt + ink))
  for x in (45, 60.6) { at(x, 5.4, rect(width: 2.4mm, height: 14.2mm, fill: wall-dark, stroke: 0.8pt + ink)) }
  at(49.3, 11.6, bag(D.mats.teams.at(3)))
  at(42, 20.4, box(width: 24mm, align(center, small-cap([the void deck]))))
})

// ---------- the battery page of a phone ----------
#let phone-pic = box(width: 62mm, stroke: 1.6pt + ink, radius: 3mm, inset: (x: 2.4mm, top: 2mm, bottom: 1.6mm), fill: white, {
  grid(columns: (1fr, auto), align: (left + horizon, right + horizon), cond([Battery, today], weight: 700, size: 8.4pt, track: 0em), cond([9.00 p.m.], weight: 500, size: 7.2pt, fill: soft-ink, track: 0em))
  v(-2.2mm)
  set text(size: 8.3pt)
  table(columns: (1fr, 16mm, 18mm, 9mm), rows: (auto,) + (4.8mm,) * D.battery.len(), align: (x, y) => (if x == 0 { left } else { right }) + horizon, inset: (x: 1.6pt, y: 1.4pt),
    stroke: (x, y) => (bottom: 0.5pt + if y == 0 { ink } else { rule-grey }),
    ..([app], [on screen], [in the background], [used]).map(x => cond(x, weight: 600, size: 6.8pt, fill: soft-ink, track: 0em)),
    ..D.battery.map(r => (r.app, r.on, r.behind, [*#r.share%*])).flatten())
})

#let pages = flat-pages[
#opener(
  before: (("A1.3.1", [the desk]),),
  story: [In lesson A1.3.2 on the site, Mira and Bit shadow an operating system for a day.],
  agak: [The desk beside the court is the operating system of the telematch: it looks after everything that the teams share. It keeps a log. One page of the log, from 8 a.m. to noon, has ten jobs on it.

    For how many of the ten did somebody come and ask? My guess: #blank(w: 12mm)])

#sec([Like this], [one page of the log], note: [On the court each team is a *process*: a program that is running.])
#log-table
#v(-0.6mm)
Four times somebody came and asked. The desk did the other six jobs by itself. A computer that nobody touches is busy in the same way.
#tint-note([Your turn])[Two more lines of the log. Which function is at work in each?
  #v(0.4mm)
  #grid(columns: (auto, 1fr, auto, 1fr), column-gutter: 2.4mm, align: bottom + left,
    hand(size: 9.2pt)[Loudhailer: A4 now, then B1.], blank(w: 100%), hand(size: 9.2pt)[#h(3mm)Threw out last year’s score sheets.], blank(w: 100%))]

#sec([Die die must know], [three terms])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Virtual memory.], [When RAM is full, the operating system moves parts of processes to the drive, and back when they are needed. The drive is far slower than RAM.]),
    ([A virtual machine.], [A computer made of software, with an operating system of its own. It uses a share of the real hardware.]),
    ([Rights.], [They say who may read a file and who may write to it. A process has the rights of the user who started it.]),
  ).map(((a, b)) => block(width: 100%, height: 23.4mm, breakable: false, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1)[
  Both lines of a pair are about the same thing, but two functions are at work. Name them.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.2pt)
    let pair(l, a, b) = ([(#l)], a, [], b, [])
    table(columns: (6mm, 1fr, 29mm, 1fr, 29mm), rows: (auto, 6mm, 6mm, 8.2mm), align: (x, y) => left + horizon, inset: (x: 3.2pt, y: 2pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x in (2, 4) { 0.5pt + rule-grey } else if x == 3 { 0.9pt + ink } else { none }),
      ..thead([], [one line], [function], [the other line], [function]),
      ..pair("a", [A game master goes to B2 next.], [B2 has had 35 minutes so far.]),
      ..pair("b", [The drum is on shelf 2.], [Only captains may take it.]),
      ..pair("c", [On a phone: a tap on a small picture opens the mail.], [On a phone: a lost piece of the mail is sent again.]))
  })
]
#Q(2)[
  On each computer one function has stopped, and all the others work. Which one is it?
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.3pt)
    ruled((1fr, 44mm), ([what the user sees], [the function that has stopped]), (
      [A drawing tablet is plugged in and lit, but no program can use it.], [],
      [While one program makes a film, even the pointer stands still.], [],
      [A game counts its points, and letters change in another program’s essay.], [],
      [All the photos are still on the drive, but the computer cannot say where.], [],
      [Old files that nobody needs fill the drive, and the last update is a year old.], []), row-h: 5.5mm)
  })
]

#land(2)
#Q(3, parts: true)[
  #grid(columns: (1fr, 64mm), column-gutter: 5mm, align: (left + top, right + top),
    [Four teams are left. They play in turn: A1, A2, A3, A4, A1 and so on. The team that plays needs its bag on a mat. Now the shade shrinks from four mats to three. If a bag is missing, a helper takes away the one that has rested longest and brings the other: one trip.],
    shade-pic)
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    let T = D.mats
    let n = T.turns.len()
    let cell(list, i) = if i < T.done { if list.at(i) == none { text(fill: soft-ink)[none] } else { ha(list.at(i)) } } else { [] }
    table(columns: (43mm,) + (1fr,) * n, rows: (4.6mm,) + (5.5mm,) * 3, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 1.8pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x == T.done + 1 { 0.9pt + ink } else { none }),
      ..thead([turn], ..range(1, n + 1).map(i => [#i])),
      [the team that plays], ..T.turns.map(t => [*#t*]),
      [the bag that is brought], ..range(n).map(i => cell(T.brought, i)),
      [the bag that is taken away], ..range(n).map(i => cell(T.away, i)))
  })
  #part("b", m: 1)[In #D.mats.long turns, three mats need #blank(w: 12mm) trips: at #D.mats.trip minutes each, #blank(w: 12mm) minutes of carrying.]
  #part("c", m: 2)[A laptop runs four programs in turn, but its RAM has room for three. The CPU has little to do, and yet every click takes seconds. This is *thrashing*. Explain what keeps the laptop busy. #lines(2, gap: 6.6mm)]
]
#Q(4, parts: true)[
  Every shelf of the store is full, and the store’s list has a line for each. Follow shelf #D.store.shelf.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    table(columns: (37mm, 16mm, 1fr, 1fr), rows: (auto, 5.6mm, 5.6mm), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x > 1 { 0.5pt + rule-grey } else { none }),
      ..thead([shelf #D.store.shelf], [at first], [then somebody strikes its line off the list, and touches nothing else], [then whistles come: the desk clears a shelf without a line and lists them there]),
      [what the list says], ha(D.store.struck), [], [],
      [what lies on the shelf], ha(D.store.struck), [], [])
  })
  #part("b", m: 2)[Why can a program often, but not always, bring back a photo deleted from a camera? #lines(2, gap: 6.6mm)]
]

#page-end()
#Q(5)[
  Tape splits one court in two, and software splits one server in two. Tick what is true of each.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.3pt)
    ruled((1fr, 30mm, 32mm), ([], [the two small courts], [the two virtual machines]), (
      [Each side works as if the whole place were its own.], ..ticks(2),
      [Together, the two have more room than there was before.], ..ticks(2),
      [If the real one below them stops, both stop.], ..ticks(2),
      [One side can be moved to another place without stopping.], ..ticks(2),
      [A mess on one side easily spills over to the other.], ..ticks(2)), row-h: 5.4mm)
  })
]

#land(3)
#Q(6, parts: true)[
  A school has three shared folders. *R* means “may read”, *W* “may write”. A nasty program hides inside a free game. Tick what it can do, depending on who starts the game.
  #table-part("a", m: 2, grid(columns: (62mm, 1fr), column-gutter: 4mm, align: top, {
      set text(size: 9.3pt)
      let show-right(r) = if r == "" { text(fill: soft-ink)[none] } else { strong(r.clusters().join([ ])) }
      ruled((1fr, 11.5mm, 13.5mm, 20mm), ([folder], [a pupil], [a teacher], [the technician]),
        D.rights.map(r => ([#r.folder], show-right(r.at("a pupil")), show-right(r.at("a teacher")), show-right(r.at("the technician")))).flatten(), row-h: 5.3mm)
    }, {
      set text(size: 9.3pt)
      ruled((1fr, 11.5mm, 13.5mm, 20mm), ([started by], [a pupil], [a teacher], [the technician]), (
        [change the timetable], ..ticks(3),
        [open work in “Hand in”], ..ticks(3),
        [add rubbish to “Hand in”], ..ticks(3),
        [change a mark], ..ticks(3)), row-h: 5.3mm)
    }))
  #part("b", m: 1)[The technician likes the same game. Which habit keeps the damage small? #ln(1)]
]
#Q(7, parts: true)[
  #grid(columns: (1fr, 62mm), column-gutter: 6mm, align: (left + top, right + top),
    [Nobody has opened the weather app today. Every two minutes it asks where the phone is, and then it fetches a new forecast. It never reports what it uses. And yet, in the evening, the phone shows this page.],
    phone-pic)
  #part("a", m: 1)[Which function of the operating system worked out the #D.battery.at(0).share%? #blank(w: 48mm)]
  #part("b", m: 2)[Name two more that serve the app while nobody looks at it. Say what each does for it. #lines(2, gap: 6.6mm)]
]

#land(4)
#Q(8, parts: true)[
  Behind every seat in a plane there is a screen with a small computer. Films come over a network from a server on the plane. A passenger can plug in headphones or a flash drive.
  #part("a", m: 2)[Outline the role of a driver when a passenger plugs in a flash drive. #lines(2, gap: 6.6mm)]
  #part("b", m: 3)[The captain makes an announcement. Every film stops, and later goes on from the same place. Explain how scheduling and memory management make this possible. #lines(3, gap: 6.6mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same day looks different from each flat. Knock on at least one door.])
#K(3)[On 19 July 2024 about 8.5 million computers stopped, and at Changi Airport some airlines had to check people in by hand. The cause was an update of one security program, a part of which runs inside the operating system itself. Why did the whole computer stop, and not only the program? #ln(2) It is the day before. Which test of the update do you ask for?][#ln(1)]
#v(1.6mm)
#K(4)[A grandmother makes the text on her phone larger, once. It grows in every app but one. Why is one setting enough for all the others? #ln(1) What must the maker of the last app change?][#ln(1)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([A deleted file is gone from the drive.], [Virtual memory makes a computer faster.], [An app has the same rights, whoever starts it.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B3.1.5")[Your attribute is `private`. Another *program* tries to read it in RAM. What stops that program, and how? #ln(2)]
    M("A1.1.4")[The pouch sends back what has gone longest without a call, and the shade does the same. Who does it in a computer? \ For the cache: #blank(w: 36mm) \ For RAM: #blank(w: 42mm)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#v(1fr)
#grid(columns: (1fr, 62mm), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- The name of a function earns little alone. Add what it does, and to what.
     - Scheduling shares out the CPU. It is not a calendar. Accounting counts use, not money.
     - "Explain" wants a reason: join two facts with "so".]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[The last line of the log:
      #v(0.6mm)
      #hand(size: 9.2pt)[12.05 #h(1mm) Loudhailer dead. Took the desk apart and put it up again. Now it works. Nobody knows why.]]
  })

#v(1fr)
#next-door-line[One game master, five teams in a hurry.]
]

// ---------- the key plan: one page for the teacher, without answers ----------
#let key = keyplan(
  doors-note: [The other eight open in the other flats of this level. The level shows all ten.],
  side: {
    kp([Ten functions], [where each is asked])[Memory management 2, 3, 8 · file system 1, 2, 4 · device management 2, 7, 8 · scheduling 1, 2, 7, 8 · security 1, 6, 7 · accounting 1, 7 · GUI 1, door 4 · virtualization 5 · networking 1, 7 · background operations 2.]
    kp([Time], [one lesson and one homework])[
      + Lesson, 42 minutes: the guess, the log, questions 1 to 4.
      + Homework: questions 5 to 7 and one door.
      + Next lesson, 10 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [act it out, before question 3])[Four pupils are the teams, each with a bag. Four chairs are the mats, and the corridor is the void deck. Play eight turns. Take a chair away, play again and count the trips.]
    kp([Also can], [more than one right answer])[In 7(b), 8(b) and at door 3 more than one answer earns the marks. Look for what the function does here.]
    kp([Two speeds], [same flat])[*More time:* cut the log into strips and sort them. \ *Flying:* in question 3, send away the bag that was used last. How many trips do 40 turns need now, and why is that rule no good for most programs?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
