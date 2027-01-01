// Blk A1 #01-04: primary memory. Its plan is blueprint/maps/a1-0104.json. The rounds of the game are played by
// code/pouch.py, and code/make_a1_0104_data.py writes what the pages print. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.1.4")
#let D = json("../gen/a1-0104.json")
#let c = F.colour

// ---------- the things of the game, each in a box of 7 by 6 mm ----------
#let pic-ball = { place(center + horizon, circle(radius: 2.5mm, fill: c.tint, stroke: 0.7pt + ink)); place(center + horizon, line(length: 5mm, stroke: 0.5pt + ink)); place(center + horizon, ellipse(width: 2.2mm, height: 5mm, stroke: 0.5pt + ink)) }
#let pic-cap = { place(top + left, dx: 3.9mm, dy: 4.5mm, rect(width: 3mm, height: 0.8mm, radius: 0.4mm, fill: ink)); place(top + left, dx: 0.3mm, dy: 2.1mm, curve(fill: c.deep, stroke: 0.7pt + ink, curve.move((0mm, 3.1mm)), curve.cubic((0mm, -1mm), (4.7mm, -1mm), (4.7mm, 3.1mm)), curve.close(mode: "straight"))); place(top + left, dx: 2.3mm, dy: 2.1mm, curve(stroke: 0.5pt + white, curve.move((0mm, 0.3mm)), curve.cubic((1mm, 0.8mm), (1.3mm, 2mm), (1.3mm, 2.8mm)))) }
#let pic-rope = { place(top + left, dx: 3.2mm, dy: 5.75mm, line(length: 3.5mm, stroke: 0.9pt + ink)); for r in (2.65mm, 1.95mm, 1.25mm) { place(center + horizon, dx: -0.2mm, dy: 0.1mm, circle(radius: r, fill: white, stroke: 0.8pt + ink)) } }
#let pic-spoon = { place(top + left, dx: 0.4mm, dy: 1.6mm, rotate(-18deg, { place(top + left, ellipse(width: 2.5mm, height: 1.9mm, fill: wall-dark, stroke: 0.7pt + ink)); place(top + left, dx: 2.5mm, dy: 0.95mm, line(length: 3.8mm, stroke: 1.1pt + ink)) })) }
#let pic-fan = { place(top + left, dx: 0.7mm, dy: 0.7mm, curve(fill: c.tint, stroke: 0.7pt + ink, curve.move((0mm, 2.7mm)), curve.cubic((1mm, -0.7mm), (4.6mm, -0.7mm), (5.6mm, 2.7mm)), curve.line((2.8mm, 5mm)), curve.close(mode: "straight"))); for a in (-55deg, -90deg, -125deg) { place(top + left, dx: 3.5mm, dy: 5.7mm, line(length: if a == -90deg { 4.7mm } else { 4.4mm }, angle: a, stroke: 0.4pt + ink)) } }
#let pics = (ball: pic-ball, cap: pic-cap, rope: pic-rope, spoon: pic-spoon, fan: pic-fan)
#let pic(name) = box(width: 7mm, height: 6mm, pics.at(name))

// a person of the game: a head, a shirt and two legs. x is the middle, the feet stand on the ground line
#let person(x, ground, shirt: white, arm: none, arm2: none) = {
  place(top + left, dx: x - 1.1mm, dy: ground - 7mm, line(length: 7mm, angle: 90deg, stroke: 1.1pt + ink))
  place(top + left, dx: x + 1.1mm, dy: ground - 7mm, line(length: 7mm, angle: 90deg, stroke: 1.1pt + ink))
  place(top + left, dx: x - 2.4mm, dy: ground - 15mm, rect(width: 4.8mm, height: 8.6mm, radius: (top: 1.6mm, bottom: 0.4mm), fill: shirt, stroke: 0.8pt + ink))
  place(top + left, dx: x - 1.9mm, dy: ground - 19.4mm, circle(radius: 1.9mm, fill: white, stroke: 0.8pt + ink))
  for a in (arm, arm2) { if a != none { place(top + left, line(start: (x + a.at(0), ground - 13.6mm), end: (x + a.at(1), ground + a.at(2)), stroke: 1.3pt + ink)) } }
}

// the four places where a thing can be, and the four kinds of memory under them
#let col-w = 41.5mm
#let gut = 4mm
#let scene = box(width: 178mm, height: 25mm, {
  let g = 24mm
  let at(i) = i * (col-w + gut)
  place(top + left, dy: g, line(length: 178mm, stroke: 0.9pt + ink))
  // the caller, with the loudhailer
  person(4mm, g, arm: (1.8mm, 5.4mm, -16mm))
  place(top + left, dx: 6.6mm, dy: g - 20mm, polygon(fill: ink, (0mm, 1.6mm), (4mm, 0mm), (4mm, 5mm), (0mm, 3.4mm)))
  place(top + left, dx: 12.4mm, dy: 0.4mm, box(fill: white, stroke: 0.7pt + ink, radius: 2mm, inset: (x: 4pt, y: 3pt), hand(size: 10pt)[Ball!]))
  // the player: the ball in the hand, the pouch at the waist
  person(31mm, g, shirt: c.tint, arm: (1.8mm, 5mm, -19mm), arm2: (-2mm, -4mm, -9mm))
  place(top + left, dx: 33.6mm, dy: g - 24.4mm, pic("ball"))
  place(top + left, dx: 28.2mm, dy: g - 8.8mm, rect(width: 5.6mm, height: 2.9mm, radius: 0.8mm, fill: c.deep, stroke: 0.6pt + ink))
  // the pouch, large: the pockets one above the other, as in the table. The ball is in the hand, and its pocket waits
  for (y1, y2) in ((g - 8.8mm, 1.4mm), (g - 5.9mm, 22.6mm)) { place(top + left, line(start: (33.9mm, y1), end: (at(1) + 2.9mm, y2), stroke: (paint: concrete, thickness: 0.6pt, dash: (1.2pt, 1.5pt)))) }
  place(top + left, dx: at(1) + 1.4mm, dy: 4.4mm, line(length: 19.4mm, stroke: 1.8pt + c.deep))
  place(top + left, dx: at(1) + 3mm, dy: 1mm, rect(width: 16.2mm, height: 22mm, radius: 1.8mm, fill: c.tint, stroke: 1pt + c.deep))
  for (i, (n, where)) in (("ball", "top"), ("spoon", "middle"), ("rope", "bottom")).enumerate() {
    let y = 2.1mm + i * 6.75mm
    place(top + left, dx: at(1) + 4.3mm, dy: y, rect(width: 13.6mm, height: 6.2mm, radius: 0.9mm, fill: white, stroke: 0.6pt + c.deep))
    place(top + left, dx: at(1) + 7.6mm, dy: y + 0.1mm, if n == "ball" { box(width: 7mm, height: 6mm, place(center + horizon, circle(radius: 2.3mm, stroke: (paint: concrete, thickness: 0.6pt, dash: (1.4pt, 1.2pt))))) } else { pic(n) })
    place(top + left, dx: at(1) + 21.4mm, dy: y + 1.5mm, text(size: 8pt, fill: soft-ink, where))
  }
  // the run to the table
  place(top + left, line(start: (at(1) + 34mm, g - 3mm), end: (at(2) + 5mm, g - 3mm), stroke: (paint: c.deep, thickness: 1pt, dash: (2.4pt, 1.8pt))))
  place(top + left, dx: at(2) + 4.6mm, dy: g - 4mm, polygon(fill: c.deep, (0mm, 0mm), (2.2mm, 1mm), (0mm, 2mm)))
  place(top + left, dx: at(1) + 32mm, dy: g - 4mm, polygon(fill: c.deep, (2.2mm, 0mm), (0mm, 1mm), (2.2mm, 2mm)))
  place(top + left, dx: at(1) + 34.6mm, dy: g - 8.6mm, box(width: 14mm, align(center, cond([#D.run s], weight: 700, size: 8.6pt, fill: c.deep))))
  // the table
  place(top + left, dx: at(2) + 8mm, dy: g - 9.4mm, rect(width: 31mm, height: 1.5mm, fill: wall-dark, stroke: 0.8pt + ink))
  for x in (10mm, 36mm) { place(top + left, dx: at(2) + x, dy: g - 7.9mm, line(length: 7.9mm, angle: 90deg, stroke: 1.2pt + ink)) }
  for (i, n) in ("cap", "fan").enumerate() { place(top + left, dx: at(2) + 12mm + i * 11mm, dy: g - 15.4mm, pic(n)) }
  // the wall with its painted notice
  place(top + left, dx: at(3) + 1mm, dy: 0.8mm, rect(width: 40mm, height: g - 0.8mm, fill: wall, stroke: 0.8pt + concrete))
  place(top + left, dx: at(3) + 4mm, dy: 3mm, {
    set par(leading: 0.42em)
    box(width: 34mm, [#cond([HOW TO BEGIN], weight: 700, size: 6.7pt, fill: c.deep, track: 0.02em) \ #text(size: 8pt, weight: 500)[1 Open the store-room. \ 2 Fill the table. \ 3 Call the first player.]])
  })
})
#let place-name(a, b) = block(below: 0.4em, cond([#upper(a) #h(2pt)=#h(2pt) #upper(b)], weight: 700, size: 8pt, fill: c.deep, track: 0.05em))

// ---------- a round as a table: one column for each call ----------
// the three pockets are rows: the latest call on top. What falls off the bottom goes back
#let ha(x, s: 9.6pt) = hand(size: s, str(x))
#let side(body) = table.cell(align: left + horizon, text(size: 9pt, body))
#let line-of(y, heavy: ()) = (bottom: (if y in heavy { 0.6pt } else { 0.5pt }) + if y in heavy { ink } else { rule-grey })

#let pages = flat-pages[
#opener(
  before: (("A1.1.1", [the CPU and its registers]),),
  story: [The site bakes a kueh lapis from four places, near and far, in lesson A1.1.4.],
  agak: [At the telematch, the estate's morning of team games, a caller names a thing and you must hold it up. The things lie on a table. You can hold one at a time, and a run to the table and back takes #D.run seconds. The caller calls #D.worked.calls.slice(0, -1).map(x => [*#x*]).join([, ]) and *#D.worked.calls.last()*.

    (a) With nothing but your hands, the round takes #blank(w: 13mm) seconds.

    (b) With a waist pouch of three pockets, your guess: #blank(w: 13mm) seconds.])

#sec([Like this], [the same round, with a pouch], note: [A look through the pouch takes #D.look second.])
#scene
#v(-1.2mm)
#{
  set text(size: 9pt)
  set par(leading: 0.48em)
  grid(columns: (col-w,) * 4, column-gutter: gut, align: left + top,
    [#place-name([hand], [registers]) You can show only what is in your hand. The CPU can work only on a value in its *registers*.],
    [#place-name([pouch], [cache]) Small and close: you look here first. So does the CPU. Its *cache* keeps copies of what it used last.],
    [#place-name([table], [RAM]) Large and far. *RAM*, the main memory, holds the programs that are running, and their data.],
    [#place-name([painted wall], [ROM]) Always there. *ROM* holds the first instructions that run when the computer is switched on.])
}
#v(0.4mm)
In the pouch already? That is a *hit*, #D.look second. Not there? A *miss*, #(D.look + D.run) seconds: the look and the run. In a computer, they are a *cache hit* and a *cache miss*. All four places are *primary memory*.
#block(width: 100%, above: 0.7em, below: 0.5em, {
  let n = D.worked.calls.len()
  let rows = D.worked.rows
  let pouch(k) = rows.map(r => if r.pouch.len() > k { ha(r.pouch.at(k)) } else { [] })
  let wide(body) = table.cell(colspan: 2, align: left + horizon, text(size: 9pt, body))
  table(columns: (20mm, 19mm) + (1fr,) * n + (21mm,), rows: (6mm,) * 7, align: center + horizon, inset: (x: 3pt, y: 1.6pt),
    stroke: (x, y) => (bottom: if y in (0, 2, 5, 6) { 0.6pt + ink } else { 0.5pt + rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x == n + 2 { 1pt + c.deep } else { none }, right: if x == n + 2 { 1pt + c.deep } else { none }),
    table.cell(colspan: 2, fill: pale, align: left + horizon, cond([the call], weight: 700, size: 7.6pt)), ..D.worked.calls.map(x => table.cell(fill: pale, text(weight: 600, size: 9.4pt, x))), table.cell(fill: pale, text(weight: 600, size: 9.4pt, D.worked.turn)),
    wide[hit or miss], ..rows.map(r => ha(if r.hit { "hit" } else { "miss" })), [],
    wide[goes back to the table], ..rows.map(r => if r.back != none { ha(r.back) } else { text(fill: concrete)[·] }), [],
    table.cell(rowspan: 3, align: left + horizon, text(size: 9pt)[in the pouch after the call]), side[top], ..pouch(0), [],
    side[middle], ..pouch(1), [],
    side[bottom], ..pouch(2), [],
    wide[seconds], ..rows.map(r => ha(r.seconds)), [])
})
The latest call goes into the top pocket, and the others keep their order below it. When a fourth thing comes, the bottom one goes back: it has gone longest without a call. The round takes *#D.worked.seconds seconds*, not #D.worked.without.
#tint-note([Your turn])[The caller adds a seventh call, *#D.worked.turn*. Fill in the last column. Now the round takes #blank(w: 12mm) seconds.]

#sec([Die die must know], [three facts to keep])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Volatile.], [Registers, cache and RAM lose everything when the power goes.]),
    ([Non-volatile.], [ROM keeps its contents without power. Programs can only read it.]),
    ([Three levels of cache.], [L1 is the smallest and fastest, L3 the largest and slowest.]),
  ).map(((a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Two new rounds have the same eight calls, in two orders. The pouch is empty at the start.
  #block(width: 100%, above: 0.7em, below: 0.3em, {
    let round(name, r) = {
      let n = r.calls.len()
      let cell(k) = range(n).map(i => if i < r.shown.len() and r.shown.at(i).pouch.len() > k { ha(r.shown.at(i).pouch.at(k).first()) } else { [] })
      table(columns: (1fr,) + (6.6mm,) * n, rows: (6.9mm,) * 5, align: center + horizon, inset: (x: 2.4pt, y: 1.6pt),
        stroke: (x, y) => (bottom: if y in (0, 3, 4) { 0.6pt + ink } else { 0.5pt + rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x > 0 { 0.4pt + rule-grey } else { none }),
        table.cell(fill: pale, align: left + horizon, cond(name, weight: 700, size: 7.6pt)), ..r.calls.map(x => table.cell(fill: pale, text(weight: 700, size: 9.4pt, x.first()))),
        side[top], ..cell(0), side[middle], ..cell(1), side[bottom], ..cell(2),
        side[#strong[H]it or #strong[M]iss], ..range(n).map(i => if i < r.shown.len() { ha(if r.shown.at(i).hit { "H" } else { "M" }) } else { [] }))
    }
    grid(columns: (1fr, 1fr), column-gutter: 5mm, round([ROUND 1], D.round_1), round([ROUND 2], D.round_2))
  })
  #part("a", m: 2)[Fill in both tables. The first letter of each thing is enough: #D.round_2.calls.slice(0, 4).map(x => [*#x.first()*#x.slice(1)]).join([, ]).]
  #part("b", m: 2)[Round 1 takes #blank(w: 12mm) seconds, and round 2 takes #blank(w: 12mm) seconds. The calls are the same. What is it about their order that makes the difference? #ln(2)]
]
#Q(2)[
  A computer is switched off for the night, and on again in the morning. Fill in the table.
  #block(width: 100%, above: 0.6em, below: 0.2em, table(columns: (1fr, 37mm, 37mm), rows: (auto,) + (7mm,) * 3, align: (left + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 2.4pt),
    ..thead([], [RAM], [ROM]),
    [Can a running program write new data there?], [], [],
    [What is in it when the power comes on?], [], [],
    [Is this memory volatile or non-volatile?], [], []))
]

#land(2)
#Q(3, parts: true)[
  Play round 2 again: #D.round_2.calls.map(x => x.first()).join([, ]). Only the pouch changes, and it is empty at the start.
  #block(width: 100%, above: 0.6em, below: 0.2em, table(columns: (17mm,) + (1fr,) * 5 + (43mm,), rows: (auto,) + (7mm,) * 2, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2.4pt),
    ..thead([], [no pouch], [2 pockets], [3 pockets], [4 pockets], [5 pockets], [a bag for all, #D.bag_look seconds a look]),
    [hits], table.cell(fill: pale)[], [], [], [], [], [],
    [seconds], [], [], [], [], [], []))
  #part("a", m: 2)[Circle the one that you expect to be the fastest. Then fill in the table.]
  #part("b", m: 1)[Compare the seconds in the first three columns. Explain what you see. #ln(1)]
]
#Q(4, parts: true)[
  The gecko paints over the notice on the wall, and leaves its three steps on a card on the table. At noon, everything on the table is packed away.
  #part("a", m: 1)[What goes wrong at the next telematch? #ln(1)]
  #part("b", m: 1)[A computer keeps its first instructions in RAM, and nowhere else. What can its CPU do when the power comes on, and why? #ln(1)]
]

#page-end()
#Q(5)[
  A real cache does two things that the pouch does not: it takes a _copy_ of a value, and it also copies the value's neighbours in RAM. Tick one box in each row.
  #block(width: 100%, above: 0.6em, below: 0.2em, table(columns: (1fr, 21mm, 21mm, 21mm), rows: (auto,) + (5.8mm,) * 4, align: (left + horizon, center + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 2.4pt),
    ..thead([is true of], [the game only], [a cache only], [both]),
    [What was used a moment ago is close at hand.], tick-box, tick-box, tick-box,
    [While a thing is in the small place, its old place is empty.], tick-box, tick-box, tick-box,
    [The very first call for a thing can be a hit.], tick-box, tick-box, tick-box,
    [When the small place is full, something has to leave it.], tick-box, tick-box, tick-box))
]

#land(3)
#Q(6)[
  Two students have the same laptop with #D.laptop.ram GB of RAM, and each adds #D.laptop.more GB. What does not fit in RAM is kept on the SSD, which is far slower. Can the new RAM make the laptop faster?
  #block(width: 100%, above: 0.6em, below: 0.2em, table(columns: (62mm, 11mm, 14mm, 1fr), rows: (auto,) + (7.4mm,) * 2, align: (left + horizon, center + horizon, center + horizon, left + horizon), inset: (x: 4pt, y: 2.4pt),
    ..thead([the work, and what it needs in RAM], [can], [cannot], [because]),
    [essays and a few web pages: #D.laptop.essays GB], tick-box, tick-box, [],
    [editing videos: #D.laptop.videos GB], tick-box, tick-box, []))
]
#Q(7, parts: true)[
  An eight-core processor finds 100 values in these places. 1 ns is a billionth of a second.
  #block(width: 100%, above: 0.6em, below: 0.2em, table(columns: (16mm, 1fr, 31mm, 33mm, 33mm), rows: (auto,) + (5.8mm,) * 4, align: (left + horizon, left + horizon, center + horizon, center + horizon, center + horizon), inset: (x: 4pt, y: 2.4pt),
    ..thead([found in], [size], [time for one value], [how many of the 100], [time for all of these]),
    ..D.levels.map(l => ([*#l.name*], l.size, [#l.ns ns], str(l.of_100), [])).flatten()))
  #part("a", m: 2)[Fill in the last column. All 100 take #blank(w: 14mm) ns. If all came from RAM: #blank(w: 16mm) ns.]
  #part("b", m: 1)[Why does the chip have three levels of cache, and not one large L1? #ln(1)]
]

#land(4)
#Q(8, parts: true)[
  A digital piano has a processor, RAM and ROM. The recorded sounds of its ten instruments are in ROM. When a pupil records a tune, the tune is in RAM. While a key is held down, the processor plays the same short piece of a sound again and again.
  #part("a", m: 1)[State where the processor holds the value that it is working on at this moment. #box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))]
  #part("b", m: 2)[The pupil records a tune and switches the piano off. Describe what the pupil finds when it is switched on the next day, with reference to RAM and to ROM. #ln(2)]
  #part("c", m: 3)[Explain how cache memory helps the processor while a key is held down. Use the terms cache miss and cache hit. #ln(3)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same cache looks different from each flat. Knock on at least one door.])
#K(2)[You write a program for a list of 1,000 marks in RAM. It must find the total and the highest mark. The cache has room for #D.list.cache marks and keeps what was used last, as the pouch does. Plan A walks through the list for the total, then again for the highest. Plan B does both in one walk. \ Marks that come from RAM: in plan A #blank(w: 16mm), in plan B #blank(w: 16mm). \ If the cache had room for all 1,000 marks, plan A would bring #blank(w: 16mm) from RAM.]
#K(3)[You want to measure how slow RAM is, so no request may be a hit. The cache has room for three values, keeps what was used last, and is empty at the start. Write six requests that all miss, with as few different values as you can. \ #range(6).map(i => blank(w: 15mm)).join(h(4mm))]
#K(8)[Your home has caches that you can touch: small places close at hand, filled from a big place far away. Name one. What do you keep in it, and what has to go back when it is full?][#ln(2)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([The cache is where my files are saved.], [A bigger cache is always better.], [The CPU works on a value while it is in RAM.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.2.2")[An array of #D.square rows and #D.square columns lies in RAM, row after row. A miss brings a whole row, and the cache has room for one row. Program A reads the array along its rows, program B down its columns. \ Misses: A #blank(w: 12mm), B #blank(w: 12mm)]
    M("A2")[A web browser has a cache too, with copies of web pages. A hit there saves a trip to #blank(w: 28mm). A hit in the CPU's cache saves a trip to #blank(w: 18mm).]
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
    [- Say what each memory holds, not only its name. RAM: the running programs and their data. ROM: the first instructions.
     - Tell the story of a request in order: look in the cache, hit or miss, and then where the value comes from.
     - “Faster” alone earns nothing. Say faster than what, and why that matters to this device.]
  },
  {
    v(5mm)
    notice([Lost and found], turn: -0.6deg, fill: c.tint)[One cap. It went longest without a call, so it was sent back to the table. If it is yours, please call.]
  })

#v(1fr)
#next-door-line[Next door: the CPU, one card at a time.]
]

#let key = keyplan(
  doors-note: [The other eight open along this floor. The floor shows all ten.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landings 1 and 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [play it, before question 1])[Three envelopes are the pockets, and five things lie on a table across the room. Time a round with the pouch and without it. One calls, one plays, one counts the hits. Then swap.]
    kp([Two speeds], [same flat])[*More time:* play round 2 with real things, and say aloud what goes back. \ *Flying:* now what came in first goes back first. Play the worked example again. Which rule gives more hits?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).filter(x => x != "our own programs, on GitHub").dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
