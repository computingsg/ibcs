// Blk 2 #02-01: topologies. Its plan is blueprint/maps/a2-0201.json. Its pictures and numbers come from
// code/make_a2_0201_data.py, which checks them against the model in code/three_plans.py.
#import "../network.typ": *
#import "../flat.typ": *     // after network.typ, which brings the plain `part` of the theme along
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.2.1")
#let D = json("../gen/a2-0201.json")
#let c = F.colour
#let T = D.table

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
#let ha(x) = hand(size: 9.6pt, if type(x) == int { num(x) } else { x })
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
#let ticks(n) = (tick-box,) * n
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,)) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// ---------- the worked example: each plan stands over its own column ----------
#let three-plans = {
  let word(a) = cond(a, weight: 700, size: 9.4pt, track: 0.02em)
  set text(size: 9.2pt)
  set par(leading: 0.46em)
  block(width: 100%, above: 0.6em, below: 0.6em, table(columns: (29mm, 1fr, 1fr, 61mm), align: (x, y) => (if x == 0 { left } else { center }) + (if y == 1 { top } else { horizon }),
    inset: (x, y) => (x: if x == 0 { 2pt } else { 3.6pt }, y: if y == 1 { 3.8pt } else { 3.7pt }),
    fill: (x, y) => if y == 0 { pale } else { none },
    stroke: (x, y) => (bottom: if y == 0 { none } else { 0.6pt + rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    [], word[One table], word[No table], word[Two tables],
    [A circle is a block, and a line is a path that helpers walk.], net(D.plans.one, u: 0.97mm), net(D.plans.none, u: 0.97mm), align(horizon, net(D.plans.two, u: 0.87mm)),
    [paths in all], ha(T.paths.one), ha(T.paths.none), ha(T.paths.two),
    [paths from 12 to 17], ha(T.way.one), ha(T.way.none), ha(T.way.two),
    [the last path on this way closes], [Blk 17 is cut off], [nobody: the note goes round by another block], [Blk 17 is cut off],
    [a table closes], [no block reaches another], [there is no table], [its four blocks are cut off; the other four still reach each other],
    [*in a network*], [a *star*], [a *full mesh*], [a *hybrid*: two stars, joined]))
}
#let fact(a, b) = block(width: 100%, height: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.52em); *#a* #b]
// the number of a drawing, which stands at its corner
#let numbered(n, body) = box[#body#place(top + left, dx: -6.6mm, dy: -0.6mm, nk-letter(str(n)))]

#let pages = flat-pages[
#opener(
  before: (("A2.1.3", [which helper reads what?]),),
  story: [The site rewires a school, in lesson A2.2.1.],
  agak: [*Angel and Mortal* is a game for a month. Each player is the secret angel of another player, the mortal, and sends notes under a pen name. Helpers carry the notes between eight blocks, and you run the table in the middle.

    This week a pipe is being mended, and the path from Blk 12 to your table is closed. A note for Blk 17 is stuck. One helper says: “Every block needs a path to every other.” Another says: “Two tables are enough.”])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  [(a) Every block gets a path of its own to every other block. How many paths is that? Your guess: #blank(w: 14mm)]
  v(-1.6mm)
  [(b) One path or table closes. In which plan is nobody cut off? #h(1fr) #pick[one table] #h(2.4mm) #pick[no table] #h(2.4mm) #pick[two tables]]
})

#sec([Like this], [eight blocks, three plans])
#three-plans
#tint-note([Your turn])[How many paths end at Blk 12 in each plan? #blank(w: 8mm) #blank(w: 8mm) #blank(w: 8mm) And at each of two tables? #blank(w: 8mm)]

#sec([Die die must know], [the words for it])
#grid(columns: (1fr, 1fr, 1fr), rows: (15mm, 15mm), column-gutter: 4mm, row-gutter: 2.4mm,
  ..(
    ([Topology:], [who is linked to whom. Here a block is a computer, and a path is a link.]),
    ([Star:], [every device has one link, to the middle. In a LAN the middle is a switch.]),
    ([Mesh:], [a *full mesh* has a link for every pair, a *partial mesh* for some pairs only.]),
    ([Hybrid:], [shapes joined into one network. Each brings its own weak spot along.]),
    ([Single point of failure:], [a part that cuts others off when it fails. A second way is *redundancy*.]),
    ([Scalability:], [a topology scales well if it costs little to add one more device.]),
  ).map(((a, b)) => fact(a, b)))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #part("a", m: 1)[Blk 19 joins. With two tables, it belongs to the second one. How many paths are new? \ with one table: #blank(w: 14mm) #h(8mm) with no table: #blank(w: 14mm) #h(8mm) with two tables: #blank(w: 14mm)]
  #part("b", m: 2)[“At each of #D.twenty blocks, #(D.twenty - 1) paths end. So a club of #D.twenty blocks and no table has #D.twenty × #(D.twenty - 1) = #(D.twenty * (D.twenty - 1)) paths.” What is wrong, and how many paths are there? #ln(1)]
]
#Q(2)[
  Here are three drawings of six stops and their links. Two of them show the same topology. Which two? What did you count or compare to be sure?
  #v(-0.6mm)
  #pad(x: 9mm, grid(columns: (auto,) * 3, column-gutter: 1fr, align: top, ..D.stops.enumerate().map(((i, d)) => numbered(i + 1, net(d, u: 0.94mm)))))
  #v(-2.2mm)
  #ln(1)
]

#land(2)
#Q(3, parts: true)[
  Now there are two tables: the first for Blk 11 to 14, the second for Blk 15 to 18.
  #table-part("a", m: 2, grid(columns: (1fr, auto), column-gutter: 7mm, align: (left + top, right + horizon), {
      set text(size: 9.3pt)
      ruled((1fr, 33mm), ([each evening, one thing is closed], [how many other blocks \ Blk 11 still reaches]), (
        [the path from Blk 12 to its table], [], [the path between the tables], [],
        [the second table], [], [the first table], []), row-h: 5.3mm)
    }, net(D.two, u: 0.82mm)))
  #part("b", m: 1)[One evening, Blk 11 gets an answer from Blk 13, but none from Blk 15 to 18. Which of these four things can be closed? You phone Blk 16. What do you ask to find out which it is? #ln(1)]
]
#Q(4, parts: true)[
  One more path opens, from the first table to Blk 15. Blk 15 now passes notes on, too.
  #part("a", m: 1)[The path between the tables is closed. Who is cut off now? #blank(w: 46mm)]
  #part("b", m: 1)[The first table is closed instead. Which of Blk 11 to 14 does the new path help, and why? #ln(1)]
  #part("c", m: 1)[Now every block gets a path to both tables. The path between the tables stays. How many paths is that? #blank(w: 12mm) One table closes. Who is cut off? #blank(w: 34mm)]
]
#Q(5)[
  #block(width: 100%, above: 0.2em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 24mm, 24mm), ([is it true there? tick all that fit], [the club], [a wired network]), (
      [A way that nobody uses costs nothing.], ..ticks(2),
      [With a way to each of seven others, you need seven sockets.], ..ticks(2),
      [Before a second way helps, the break in the first must be noticed.], ..ticks(2)), row-h: 5.2mm)
  })
]

#page-end()
#land(3)
#Q(6, parts: true)[
  At a quiz night, eight teams mark each other’s sheets. Each team has a laptop, and sends a photo of its sheet to another team. If the way is free, a photo takes 1 second, also through a switch.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 29mm, 27mm, 27mm), ([all photos start together: seconds \ until the last one has arrived], [A: one radio channel for all, who take turns], [B: a cable from each laptop to a switch], [C: a cable for every pair of laptops]), (
      [team 1 to 2, 3 to 4, 5 to 6 and 7 to 8], [], [], [],
      [teams 1 to 7, all to team 8], [], [], []), row-h: 5.8mm)
  })
  #part("b", m: 1)[Explain your number for plan B in the second row. #ln(1)]
  #part("c", m: 1)[In a *collision*, two signals are on one way at the same moment, and nobody can read either. It can happen in plan #blank(w: 10mm). Why not in the other two? #ln(1)]
]
#Q(7, parts: true)[
  In the City of London, about 12,000 lights pass messages on by radio, to 10 bases. In this park, a base and nine lamps stand in a row, #D.lamp.apart m apart. A radio reaches #D.lamp.reach m.
  #v(0.5mm)
  #align(center, net(D.lamps, u: 0.92mm))
  #part("a", m: 1)[Over how many links, at the fewest, does a message from lamp 9 reach the base? #blank(w: 14mm)]
  #table-part("b", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 27mm, 27mm, 27mm), ([out of order (one tick in each column):], [lamp 4], [lamps 4 and 6], [lamps 4 and 5]), (
      [Lamp 9 still reaches the base.], ..ticks(3), [Lamp 9 does not reach the base.], ..ticks(3)), row-h: 5.4mm)
  })
  #part("c", m: 1)[“Give every lamp a cable of its own to the base.” How many metres of cable is that? #blank(w: 14mm) \ What can still stop all nine lamps at once? #blank(w: 50mm)]
]

#land(4)
#Q(8, parts: true)[
  An archive of life stories moves into a house with three floors. Each floor gets #D.archive.desks computers and one switch. The server with the recordings is in the basement, on a fourth switch.
  #part("a", m: 2)[Describe the star topology of one floor. #lines(2, gap: 6.4mm)]
  #part("b", m: 4)[The four switches can form a star round the switch in the basement, or a full mesh. Compare the two for cost and for reliability. #lines(4, gap: 6.4mm)]
  #part("c", m: 1)[The switches form a full mesh. State the topology of the whole house. #blank(w: 30mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same shapes look different from each flat. Knock on at least one door.])
#K(1)[#grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + horizon), [In #D.fire.year, a fire in a telephone exchange in Singapore cut off close to #num(D.fire.lost) connections. Its fibre runs in rings, so that messages can go round either way. But for a time, #D.fire.together of the #D.fire.rings rings had both ends in one opening, O.], net(D.cable, u: 0.74mm))
  A digger cuts such a ring in the street. Who is cut off? #blank(w: 52mm) \
  A fire burns in the opening. Who is cut off? #blank(w: 52mm) \
  “A second way helps only if #blank(w: 92mm) .”]
#v(2mm)
#K(5)[Your firm rents out tents. All #D.firm.computers computers are connected to one switch. In five years it failed twice, for three hours each time, and an hour without the network costs \$#D.firm.hour. A second switch costs \$#D.firm.switch, and its cable to each computer \$#D.firm.cable. (All prices are made up.) \ The second way costs \$#blank(w: 18mm). The two failures cost \$#blank(w: 18mm). \ Would you buy it? Use both numbers, and name one thing that would change your mind.][#ln(2)]
#v(2mm)

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([More links always make a network safer.], [In a star, messages collide in the middle.], [In a mesh, all are linked to all.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.4.1")[A full mesh grows from #D.mesh.before computers to #D.mesh.after. \ That makes about #blank(w: 12mm) times the links. \ In Big O, the links are #blank(w: 18mm)]
    M("B2.2.2")[A star of nine stops as a 2D list: 1 for a link between two stops, 0 for none. \ How many 1s are in the list? #blank(w: 14mm)]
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
    [- “Describe” a topology: say who is linked to whom, and which way a message takes.
     - Count the links before you write “cheaper”.
     - Say which part fails before you write “reliable”.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Heard at the table, 7.40 p.m.
      #v(0.6mm)
      *You:* Why must the table be in the middle? \
      *Helper:* So that everybody can complain from the same distance.]
  })

#v(1fr)
#next-door-line[SL: go on to \#02-03.]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this level.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 40 minutes: act out the three plans, the worked example, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 15 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [act it out, before the guess])[Eight learners stand in a ring, each with a ball of string. First everybody holds one string to you in the middle. Then everybody holds a string to everybody: count the strings before you let go. Cut one string, or step out of the middle yourself, and ask who can still pass a note on.]
    kp([Also can], [more than one right answer])[In questions 3(b), 4(b), 6 and 8 and at the doors, the marks are for the reason. In question 2, any count or comparison of the links will do. At door 5 a firm may also keep one spare switch in the cupboard.]
    kp([Two speeds], [same flat])[*More time:* print the three plans large, and lay a coin on each thing that is closed. \ *Flying:* three tables, and every pair of tables has a path. Each block has a path to one table. What has to close before two blocks on different tables lose each other?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
