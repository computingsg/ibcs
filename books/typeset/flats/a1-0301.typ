// Blk 1 #03-01: the role of the operating system. Its plan is blueprint/maps/a1-0301.json, and its numbers come from
// code/make_a1_0301_data.py, which checks them against the model in code/ask_desk.py.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.3.1")
#let D = json("../gen/a1-0301.json")
#let c = F.colour
#let (S, W) = (D.store, D.worked)

#let ha(x) = hand(size: 9.6pt, if type(x) in (int, float) { str(x) } else { x })
#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
#let water = rgb("#d9e8f5")
// ---------- the picture: one request goes from left to right, on the court and in a phone ----------
#let seg(x1, y1, x2, y2, paint: ink, thick: 0.8pt) = place(top + left, line(start: (x1, y1), end: (x2, y2), stroke: (paint: paint, thickness: thick, cap: "round")))
#let person(x, ground, shirt: white, legs: true, arm: none, arm2: none) = {
  if legs { for s in (-1.1mm, 1.1mm) { seg(x + s, ground - 7mm, x + s, ground, thick: 1.1pt) } }
  place(top + left, dx: x - 2.3mm, dy: ground - 14.6mm, rect(width: 4.6mm, height: 8.2mm, radius: (top: 1.5mm, bottom: 0.4mm), fill: shirt, stroke: 0.8pt + ink))
  place(top + left, dx: x - 1.85mm, dy: ground - 18.8mm, circle(radius: 1.85mm, fill: white, stroke: 0.8pt + ink))
  for a in (arm, arm2) { if a != none { seg(x + a.at(0), ground - 13.2mm, x + a.at(1), ground + a.at(2), thick: 1.3pt) } }
}
#let bucket(x, y, leaks: false) = {
  if leaks { place(top + left, dx: x - 2.9mm, dy: y - 0.9mm, ellipse(width: 5.8mm, height: 1.5mm, fill: water, stroke: 0.5pt + ink)) }
  place(top + left, dx: x - 2.4mm, dy: y - 6.1mm, curve(stroke: 0.7pt + ink, curve.move((0.3mm, 1.6mm)), curve.cubic((0.7mm, -0.5mm), (4.1mm, -0.5mm), (4.5mm, 1.6mm))))
  place(top + left, dx: x - 2.4mm, dy: y - 4.5mm, polygon(fill: if leaks { white } else { water }, stroke: 0.8pt + ink, (0mm, 0mm), (4.8mm, 0mm), (4mm, 4.5mm), (0.8mm, 4.5mm)))
  if leaks { place(top + left, dx: x - 0.9mm, dy: y - 3.5mm, curve(stroke: 0.8pt + c.deep, curve.move((1.3mm, 0mm)), curve.line((0.3mm, 1.1mm)), curve.line((1.5mm, 1.9mm)), curve.line((0.7mm, 3.3mm)))) }
}
#let pic-w = 39mm
#let pic-h = 21.5mm
#let ground = 20.6mm
#let floor-line = place(top + left, dy: ground, line(length: pic-w, stroke: 0.8pt + ink))
#let captain-pic = box(width: pic-w, height: pic-h, {
  floor-line
  person(5mm, ground, shirt: c.main, arm: (1.8mm, 5.6mm, -9.4mm))
  // the bubble, with its tail at the captain's mouth
  place(top + left, dx: 10.4mm, dy: 0.2mm, rect(width: 26mm, height: 9mm, radius: 1.6mm, fill: white, stroke: 0.8pt + ink, inset: 0pt, align(center + horizon, { set par(leading: 0.35em); hand(size: 8.6pt)[Six buckets to \ lane 3, please.] })))
  place(top + left, dx: 7.6mm, dy: 3.4mm, polygon(fill: white, stroke: none, (3.3mm, 0mm), (3.3mm, 2.6mm), (0mm, 1.8mm)))
  seg(10.4mm, 3.4mm, 7.6mm, 5.2mm)
  seg(10.4mm, 6mm, 7.6mm, 5.2mm)
})
#let desk-pic = box(width: pic-w, height: pic-h, {
  floor-line
  person(18.5mm, ground - 1mm, legs: false, shirt: c.tint, arm: (1.8mm, 6.4mm, -7.6mm), arm2: (-1.8mm, -5.4mm, -7.4mm))
  // the table, with its name on the front
  place(top + left, dx: 5mm, dy: ground - 8.6mm, rect(width: 27mm, height: 8.6mm, fill: c.deep, stroke: 0.8pt + ink, inset: 0pt, align(center + horizon, cond([THE DESK], weight: 700, size: 8.4pt, fill: white, track: 0.12em))))
  place(top + left, dx: 3.6mm, dy: ground - 9.6mm, rect(width: 29.8mm, height: 1.4mm, fill: white, stroke: 0.8pt + ink))
  // the list, held up
  place(top + left, dx: 23.4mm, dy: ground - 18.6mm, rect(width: 7.4mm, height: 8.4mm, radius: 0.4mm, fill: white, stroke: 0.8pt + ink, inset: 1mm, { for i in range(4) { place(top + left, dy: 0.3mm + i * 1.6mm, line(length: if i == 3 { 2.6mm } else { 5.2mm }, stroke: 0.6pt + soft-ink)) } }))
})
#let keeper-pic = box(width: pic-w, height: pic-h, {
  floor-line
  // the keeper, with the key
  person(8mm, ground, shirt: c.tint, arm: (1.8mm, 5.4mm, -9.4mm))
  place(top + left, dx: 12.4mm, dy: ground - 11.2mm, circle(radius: 1.2mm, fill: white, stroke: 1pt + ink))
  seg(14.8mm, ground - 10mm, 17.6mm, ground - 10mm, thick: 1.1pt)
  seg(17mm, ground - 10mm, 17mm, ground - 8.9mm, thick: 1.1pt)
  // what only the keeper knows
  place(top + left, dx: 20.4mm, dy: 1.2mm, rotate(1.5deg, rect(width: 17.6mm, height: 14.6mm, radius: 0.5mm, fill: white, stroke: 0.8pt + ink, inset: 0pt, align(center + horizon, { set par(leading: 0.4em); hand(size: 8.6pt)[Turn left, \ then kick. \ Two leak!] }))))
  place(top + left, dx: 28.5mm, dy: 0.7mm, circle(radius: 0.6mm, fill: ink))
})
#let cupboard-pic = box(width: pic-w, height: pic-h, {
  floor-line
  place(top + left, dx: 0.8mm, dy: ground - 19.6mm, rect(width: 22.6mm, height: 19.6mm, fill: white, stroke: 0.9pt + ink))
  for y in (13mm, 6.5mm) { seg(0.8mm, ground - y, 23.4mm, ground - y) }
  let xs = (4mm, 9.4mm, 14.8mm, 20.2mm)
  for x in xs { bucket(x, ground - 13.1mm); bucket(x, ground - 6.6mm) }
  for x in xs.slice(0, W.leak) { bucket(x, ground - 0.2mm, leaks: true) }
  // the flag of lane 3
  seg(27.5mm, ground, 27.5mm, ground - 19mm, thick: 1.2pt)
  place(top + left, dx: 27.5mm, dy: ground - 19mm, polygon(fill: c.main, stroke: 0.8pt + ink, (0mm, 0mm), (10mm, 3.8mm), (0mm, 7.6mm)))
  place(top + left, dx: 29mm, dy: ground - 17.5mm, cond([3], weight: 700, size: 12pt, fill: white))
})
// a part of the phone: a box as wide as the picture above it
#let layer(name, fill: white, paint: ink) = rect(width: pic-w, height: 7mm, radius: 1.2mm, fill: fill, stroke: 0.9pt + ink, inset: 0pt, align(center + horizon, cond(upper(name), weight: 700, size: 8.4pt, fill: paint, track: 0.06em)))
#let arrow = box(width: 7mm, height: 3mm, { seg(0.6mm, 1.5mm, 5mm, 1.5mm, paint: c.deep, thick: 1.5pt); place(top + left, dx: 4.3mm, dy: 0.1mm, polygon(fill: c.deep, (0mm, 0mm), (2.3mm, 1.4mm), (0mm, 2.8mm))) })
#let request = {
  let says(body) = { set par(leading: 0.48em); text(size: 8.9pt, body) }
  let label(body) = cond(body, weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  let columns = (pic-w, 7mm, pic-w, 7mm, pic-w, 7mm, 1fr)
  let all = block(width: 178mm, inset: (y: 1.6mm), grid(columns: columns, align: (x, y) => if calc.odd(x) { center + horizon } else { left + top }, row-gutter: (1.4mm, 1.4mm, 2.8mm, 1.4mm),
    label([THE ONE WHO ASKS]), [], grid.cell(colspan: 5, label([HIDDEN FROM THE CAPTAIN, AND FROM THE APP])),
    captain-pic, arrow, desk-pic, arrow, keeper-pic, arrow, cupboard-pic,
    says[*The captain* knows what is needed, and asks.], [], says[*The desk* looks at its list: ten buckets, two leak, none is out. It writes: #hand(size: 9pt)[A3, six].], [], says[*The bucket keeper* knows the lock, the shelf, and which two leak.], [], says[*The cupboard* gives six good buckets for lane 3.],
    layer([an app]), arrow, layer([operating system], fill: c.deep, paint: white), arrow, layer([driver]), arrow, layer([hardware]),
    says[asks: #hand(size: 9pt)[Save this photo.]], [], says[finds free space, and notes where the photo lies.], [], says[is software that speaks to this make of storage chip.], [], says[The chip keeps the bits.]))
  // everything behind the one who asks stands on a panel
  context block(width: 100%, above: 0.4em, below: 0.5em, {
    place(top + left, dx: pic-w + 3.5mm, rect(width: 178mm - pic-w - 3.5mm, height: measure(all).height, fill: c.tint, radius: 3pt))
    all
  })
}
// ---------- question 4: three ways to share, one box for each minute ----------
#let who-fill = (A: white, B: color.mix((c.tint, 50%), (c.main, 50%)), C: c.deep)
#let minute(name, w: 5mm, h: 5mm) = box(width: w, height: h, fill: who-fill.at(name), stroke: 0.6pt + ink, align(center + horizon, cond(name, weight: 700, size: 8pt, fill: if name == "C" { white } else { ink })))
// the tent from above, cut by two ropes
#let tent = box(width: 45mm, height: 5mm, stroke: 0.9pt + ink, fill: white, {
  for (i, x) in ("A", "B", "C").enumerate() { place(top + left, dx: i * 15mm, box(width: 15mm, height: 5mm, fill: who-fill.at(x), align(center + horizon, cond(x, weight: 700, size: 8pt, fill: if x == "C" { white } else { ink })))) }
  for x in (15mm, 30mm) { place(top + left, line(start: (x, -1mm), end: (x, 6mm), stroke: (paint: ink, thickness: 1.2pt, dash: (1.6pt, 1.2pt)))) }
})
#let way(name, what, body) = block(width: 100%, { align(center, body); v(-1.4mm); align(center, { set par(leading: 0.45em); text(size: 9pt)[*#name* \ #text(size: 8.4pt, fill: soft-ink, what)] }) })
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, first: left, lefts: ()) = table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ticks(n) = (tick-box,) * n
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

#assert(S.teams == 8 and S.n == 5 and S.alone == 40 and S.desk == 13, message: "the worked example: eight captains, five cupboards, 40 lessons or 13")
#assert(W.buckets == 8 + W.leak, message: "the picture of the cupboard shows eight good buckets and the ones that leak")
#assert(W.buckets == 10 and W.leak == 2 and W.team == "A3" and W.asks == 6, message: "the worked example: ten buckets, two leak, A3 asks for six")
#assert(D.turn.team == "B1" and D.turn.asks == 3, message: "your turn: B1 asks for three")

#let pages = flat-pages[
#opener(
  before: (("A1.1.1", [the processor and main memory]), ("A1.1.7", [storage])),
  story: [On the site it is a stage manager: nobody sees it, and the show needs it. That is lesson A1.3.1.],
  agak: [The store of the telematch has five cupboards: buckets, ropes, cones, balls and loudhailers. Each has its own lock and its own rules, and eight team captains need things from all five.

    This year there is *the desk*, one table beside the court. Whoever needs something asks there, and the desk does the rest: it knows the store, keeps the list, and decides who gets what. Five storekeepers sit at it, one for each cupboard.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.4pt)
  cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  text(size: 8.8pt, fill: soft-ink)[One lesson teaches one person one cupboard, or how to ask at the desk.]
  v(-1.6mm)
  grid(columns: (1fr, auto), rows: 5.3mm, align: (left + bottom, right + bottom),
    [(a) No desk: each of the eight captains learns all five cupboards. Lessons:], blank(w: 16mm),
    [(b) With the desk: each storekeeper learns one cupboard, and each captain learns how to ask. Lessons:], blank(w: 16mm),
    [(c) The bucket cupboard gets a new lock. With the desk, this many people must learn it:], blank(w: 16mm))
})

#sec([Like this], [one request, on the court and in a phone], note: [Follow the arrows.])
#request
#v(0.8mm)
#grid(columns: (1fr, 1fr), column-gutter: 6mm,
  [#set text(size: 9.6pt); *It hides the details.* The captain meets no lock, no shelf and no leak. This is *abstraction*. It costs 5 + 8 = 13 lessons, and not 8 × 5 = 40. The new lock is one lesson, for one keeper.],
  [#set text(size: 9.6pt); *It shares one set of things.* The desk knows who has what, and who gets it next. This is *resource management*. In a computer, it is about processor time, main memory, storage and devices.])
#tint-note([Your turn])[B1 asks for three buckets while A3 still has its six. Good ones left: #blank(w: 9mm). The desk says: #blank(w: 17mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([It is software.], [It is loaded when the computer starts, and it works until the computer is shut down. The screen with its icons is only the part that you see.]),
    ([It has two jobs.], [It hides how the hardware works: abstraction. It shares the hardware among the programs: resource management.]),
    ([Nobody goes round it.], [In a phone or a laptop, an app asks the operating system. If it tries to reach the hardware by itself, the processor stops it.]),
  ).map(((a, b)) => block(width: 100%, height: 20.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Lane 3 needs six buckets again. What must the captain know?
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 24mm, 24mm), ([tick what the captain must know], [fetches alone], [asks the desk]), (
      [how many buckets, and for which lane], ..ticks(2),
      [how the lock of the bucket cupboard opens], ..ticks(2),
      [how to ask at the desk], ..ticks(2),
      [who still has buckets, when the cupboard is empty], ..ticks(2)), row-h: 5.4mm)
  })
  #part("b", m: 1)[A firm builds its next phone with another make of storage chip. What must be new, so that the photo app can still save? #h(1fr) #tick-box #h(1.5pt) the photo app #h(3mm) #tick-box #h(1.5pt) the driver #h(3mm) #tick-box #h(1.5pt) the photo]
]
#let R = D.morning.rows
#Q(2, parts: true)[
  The next day, eight good buckets are in the cupboard. At #R.at(2).at, the captain of #R.at(2).who is in a hurry, opens it with a copied key, and tells nobody. Fill in the table.
  #table-part("a", m: 1, {
    set text(size: 9.3pt)
    ruled((14mm, 1fr, 34mm, 34mm), ([time], [what happens], [free, says the desk’s list], [really in the cupboard]), (
      [#R.at(1).at], [#R.at(1).who asks for three, and gets them.], ha(R.at(1).now.at(0)), ha(R.at(1).now.at(1)),
      [#R.at(2).at], [The captain of #R.at(2).who takes two.], [], [],
      [#R.at(3).at], [#R.at(3).who asks for two, and gets them.], [], []), row-h: 5.4mm, lefts: (1,))
  })
  #part("b", m: 1)[At #D.morning.last.at, #D.morning.last.who asks for three. The desk says #blank(w: 12mm), and #D.morning.last.who gets this many: #blank(w: 10mm).]
  #part("c", m: 1)[The same in a computer: why may an app not just take a part of main memory that looks free? #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  Count the lessons again. An app counts as a captain, and a driver as a storekeeper.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    let X = D.scale.rows
    ruled((1fr, 34mm, 34mm), ([who asks, and for what], [lessons with no desk], [lessons with a desk]), (
      [#X.at(0).askers teams, #X.at(0).kinds kinds of things], ha(S.alone), ha(S.desk),
      [#X.at(1).askers teams, #X.at(1).kinds kinds of things], [], [],
      [#X.at(2).askers team, #X.at(2).kinds kinds of things], [], [],
      [#X.at(3).askers apps, #X.at(3).kinds kinds of devices], [], []), row-h: 5.6mm)
  })
  #part("b", m: 1)[In one row, there are more lessons with the desk than without it. Why? #ln(1)]
]
#Q(4, parts: true)[
  A, B and C want the same thing: A for four minutes, B for three, C for two. Three ways to share it:
  #v(0.6mm)
  #grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
    way([in turns], [the court: one minute each], box(D.share.turns.clusters().map(x => minute(x)).join())),
    way([in a queue], [the loudhailer: one by one], box(D.share.queue.clusters().map(x => minute(x)).join())),
    way([in parts], [a long tent: all side by side], tent))
  #part("a", m: 2)[Three programs need the same hardware. Which way does the operating system share it? \ The processor: #blank(w: 22mm) #h(1fr) main memory: #blank(w: 22mm) #h(1fr) a printer: #blank(w: 22mm)]
  #part("b", m: 1)[Choose one of the three. What goes wrong if it is shared in another way? #ln(1)]
]

#page-end()
#Q(5)[
  What is true of the desk, and what is true of a laptop’s operating system? Tick all that fit.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 18mm, 34mm), ([what somebody says], [the desk], [operating system]), (
      [It may say no.], ..ticks(2),
      [A team or a program can take things without asking it.], ..ticks(2),
      [It needs some of what it shares out for its own work.], ..ticks(2),
      [When it stops, nobody can go on with anything.], ..ticks(2)), row-h: 5.4mm)
  })
]

#land(3)
#Q(6, parts: true)[
  A games console of #D.console.old has no operating system. The game works the hardware itself.
  #part("a", m: 2)[Why was that good enough? Use the two jobs of an operating system. \ It ran one game at a time, so there was nothing to #blank(w: 30mm). \ Every console had the same parts, so there were no differences to #blank(w: 30mm).]
  #part("b", m: 2)[A console of #D.console.new has #D.console.memory GB of main memory, but its games were reported to be sure of only #D.console.games~GB. What takes the rest, and what does the player gain from it? #ln(1)]
]
#Q(7, parts: true)[
  A new app on a phone wants to use the camera for the first time.
  #part("a", m: 2)[Number the steps from 1 to 5.
    #v(0.2mm)
    #{
      set text(size: 9.4pt)
      let step-box = box(width: 7mm, height: 4.8mm, baseline: 22%, stroke: 0.8pt + ink, radius: 1pt)
      grid(columns: (1fr, 1fr), column-gutter: 6mm, row-gutter: 1.4mm,
        [#step-box #h(2pt) The driver starts the camera.], [#step-box #h(2pt) You tap "Allow".],
        [#step-box #h(2pt) The app asks the operating system.], [#step-box #h(2pt) The app gets its first picture.],
        [#step-box #h(2pt) The operating system asks you.], [])
    }]
  #part("b", m: 1)[Why is it the operating system that asks you, and not the app itself? #ln(1)]
]

#land(4)
#Q(8, parts: true)[
  An interactive whiteboard has a processor, main memory, storage, loudspeakers and a touch frame. In class, three programs run at once: a film, a pen that writes over it, and a timer.
  #part("a", m: 2)[Outline *two* ways in which the operating system shares the hardware among these programs. #lines(2, gap: 6.7mm)]
  #part("b", m: 2)[A new make of touch frame is fitted. Explain which software changes and which does not. #lines(2, gap: 6.7mm)]
  #part("c", m: 3)[A cheaper whiteboard has no operating system. It starts one pen program directly. Evaluate this whiteboard for the school. #lines(3, gap: 6.7mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same desk looks different from each flat. Knock on at least one door.])
#K(2)[Your app shows a runner's heartbeat. It was written for one make of watch, and now it must run on three. All three have the same operating system, and each has a sensor of its own. \ The one request that your app sends on all three: #blank(w: 76mm) \ What must still be written three times, and by whom?][#ln(2)]
#v(1.6mm)
#K(7)[In #D.printers.year, a word processor came with its own drivers for more than #D.printers.more_than printers. They worked for this one program, and your printer is not among them. \ You wait for a driver from: #blank(w: 104mm) \ Today a new printer brings one driver. Which programs can print with it, and why?][#ln(2)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([An operating system makes a computer faster.], [A driver is a part inside the printer.], [Every program brings an operating system of its own.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B3.1.5")[An operating system is like an object. \ Private in it: #blank(w: 46mm) \ One public method: #blank(w: 30mm)]
    M("B2.5.1")[Your program opens a file by its name. With no operating system, what else would it have to know? \ #blank(w: 60mm)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 69mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- "Describe the role" asks for both jobs: what it hides, and what it shares.
     - "It manages memory" earns little. Say how the memory is shared, and among whom.
     - Say who acts. The app asks, the operating system decides, the driver speaks to the device.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Heard at the desk, 11.50 a.m.
      #v(0.6mm)
      *Captain:* So hot. Can turn down the sun? \
      *Desk:* Sorry. We have no driver for that. \
      *Captain:* Then switch it off and on again? \
      *Desk:* Can. Tonight, seven plus.]
  })

#v(1fr)
#next-door-line[One page of the desk’s log.]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this level.],
  side: {
    kp([Time], [half a lesson and one homework])[
      + Lesson, 28 minutes: act out the desk, the worked example, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 10 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [act it out, before the guesses])[Put five kinds of things in five places, each with a rule of its own (the chalk is counted, the rulers hang by size). Round 1: four pupils each learn all five rules. Round 2: five pupils keep one rule each, and the four only ask. Count the lessons, then change one rule.]
    kp([Also can], [more than one right answer])[In questions 4(b), 6(b) and 8, the marks are for the reason. Take any effect that is true and belongs to the thing that was chosen.]
    kp([Two speeds], [same flat])[*More time:* let pupils put ten counters on a list and in a box, and play question 2 with them. \ *Flying:* for which numbers of teams and kinds does a desk save no lesson at all? Find them all.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
