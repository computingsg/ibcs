// Blk 1 #01-07: secondary storage. Its plan is blueprint/maps/a1-0107.json, and its numbers come from
// code/make_a1_0107_data.py, which checks them against the model in code/film_store.py.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A1.1.7")
#let D = json("../gen/a1-0107.json")
#let c = F.colour

#let ha(x) = hand(size: 9.6pt, if type(x) in (int, float) { str(x) } else { x })
// ---------- the pictures: players who hold up a card, with their number on their head ----------
#let card(letter, w: 5mm) = box(width: w, height: w, radius: 0.7pt, stroke: (if letter == none { 0.6pt } else { 1pt }) + ink, fill: if letter == none { white } else { c.tint },
  align(center + horizon, if letter == none { none } else { xcond(letter, size: 12.4pt) }))
#let head-of(n, fill: ink) = circle(radius: 1.7mm, fill: fill, stroke: 0.6pt + ink, inset: 0pt, align(center + horizon, if n == none { none } else { cond(str(n), weight: 700, size: 6.6pt, fill: white, track: 0em) }))
// 6.4 mm wide and 8.2 mm high: a head, a card and two hands
#let player(n, letter) = box(width: 6.4mm, height: 8.2mm, {
  place(top + left, dx: 1.5mm, dy: 0mm, head-of(n))
  place(top + left, dx: 0.7mm, dy: 3.2mm, card(letter))
  for x in (0.15mm, 5.05mm) { place(top + left, dx: x, dy: 5.4mm, rect(width: 1.2mm, height: 1mm, radius: 0.5mm, fill: ink)) }
})
// shoulders for the reader, who holds no card
#let path-body = curve(fill: c.deep, stroke: 0.6pt + ink, curve.move((0mm, 3.4mm)), curve.cubic((0mm, 0.6mm), (1mm, 0mm), (2.9mm, 0mm)), curve.cubic((4.8mm, 0mm), (5.8mm, 0.6mm), (5.8mm, 3.4mm)), curve.close())
#let reader = box(width: 7mm, height: 7mm, {
  place(top + left, dx: 0.6mm, dy: 3.3mm, path-body)
  place(top + left, dx: 1.8mm, dy: 0mm, head-of(none, fill: c.deep))
})
// who holds which letter, as a list of eight
#let holders(players) = range(1, D.worked.size + 1).map(n => { let i = players.position(x => x == n); if i == none { none } else { D.worked.word.at(i) } })
// the ring at whistle 1. Player 1 is at the gate, and the ring turns so that player 2 comes next
#let ring-pic(players) = {
  let (w, h, r) = (37mm, 43mm, 14.6mm)
  let (mx, my) = (w / 2, 24.1mm)
  box(width: w, height: h, {
    // the gate, behind player 1
    place(top + left, dx: mx - 5.4mm, dy: 1.5mm, rect(width: 10.8mm, height: 13mm, fill: c.tint, stroke: none))
    for x in (-5.4mm, 4.4mm) { place(top + left, dx: mx + x, dy: 1.5mm, rect(width: 1mm, height: 13mm, fill: c.deep)) }
    place(top + left, dx: mx - 5.4mm, dy: 1.5mm, box(width: 10.8mm, height: 3.2mm, fill: c.deep, radius: (top: 1pt), align(center + horizon, cond([GATE], weight: 700, size: 6.4pt, fill: white, track: 0.14em))))
    for (i, letter) in holders(players).enumerate() {
      let a = -90deg + 45deg * i
      place(top + left, dx: mx + r * calc.cos(a) - 3.2mm, dy: my + r * calc.sin(a) - 4.1mm, player(i + 1, letter))
    }
    // the reader, who sees the card at the gate and no other
    place(top + left, line(start: (7.6mm, 4.4mm), end: (mx - 3.4mm, 11.2mm), stroke: (paint: c.deep, thickness: 0.8pt, dash: (2pt, 1.6pt))))
    place(top + left, dx: 0.4mm, dy: 0.6mm, reader)
    // the way in which the ring turns
    let arc(d) = { let a = -50deg - d; (mx + 6mm * calc.cos(a), my + 6mm * calc.sin(a)) }
    place(top + left, curve(stroke: 1.2pt + c.deep, curve.move(arc(0deg)), ..range(1, 26).map(k => curve.line(arc(k * 10deg)))))
    let (x, y) = arc(256deg)
    place(top + left, dx: x - 1.5mm, dy: y - 1.5mm, rotate(-50deg - 256deg - 90deg, origin: center + horizon, box(width: 3mm, height: 3mm, place(center + horizon, polygon(fill: c.deep, (0mm, 0mm), (3mm, 1.5mm), (0mm, 3mm))))))
    place(top + left, dx: mx - 6mm, dy: my - 3mm, box(width: 12mm, height: 6mm, align(center + horizon, { set par(leading: 0.25em); cond([one place \ a whistle], weight: 600, size: 6pt, fill: c.deep, track: 0em) })))
  })
}
// the row: everybody stands still, and the reader in front may point at any card
#let row-pic(players, pitch: 9.6mm) = {
  let n = D.worked.size
  let (w, h) = (pitch * n, 23mm)
  box(width: w, height: h, {
    let eye = (w / 2, 16.2mm)
    for (i, letter) in holders(players).enumerate() {
      let x = pitch * (i + 0.5)
      if letter != none { place(top + left, line(start: (x, 9mm), end: (eye.at(0) + (x - eye.at(0)) * 0.1, eye.at(1) - 0.4mm), stroke: (paint: c.deep, thickness: 0.8pt, dash: (2pt, 1.6pt)))) }
      place(top + left, dx: x - 3.2mm, dy: 0mm, player(i + 1, letter))
    }
    place(top + left, dx: eye.at(0) - 3.5mm, dy: eye.at(1) - 1mm, reader)
    place(top + left, dx: eye.at(0) + 5mm, dy: eye.at(1) + 1.4mm, text(size: 8pt, fill: soft-ink)[the reader])
  })
}
#let small-number(n) = cond(str(n), weight: 700, size: 6.6pt, fill: soft-ink, track: 0em)
// whistles from left to right: who can be read, and the letter that was wanted
#let cell-w = 7.1mm
#let whistles(..cells, h: 7.2mm) = grid(columns: (cell-w,) * cells.pos().len(), rows: h, ..cells)
#let strip(name, what, players, read-at, gate, after: none) = {
  let last = read-at.last()
  grid(columns: (35.5mm, auto, 1fr), align: (left + horizon, left + horizon, left + horizon),
    { set par(leading: 0.4em); text(size: 9pt)[*#name* \ #text(size: 8pt, fill: soft-ink, what)] },
    whistles(..range(1, last + 1).map(w => {
      let i = read-at.position(x => x == w)
      let who = if gate { calc.rem(w - 1, D.worked.size) + 1 } else { players.at(w - 1) }
      box(width: cell-w, height: 7.2mm, fill: if i == none { white } else { c.tint }, stroke: 0.6pt + ink, {
        place(top + left, dx: 0.6mm, dy: 0.7mm, small-number(who))
        if i != none { place(center + horizon, dx: 0.7mm, dy: 0.5mm, xcond(D.worked.word.at(i), size: 13pt, fill: c.deep)) }
      })
    })),
    if after != none { pad(left: 3.5mm, text(size: 8.6pt, fill: soft-ink, after)) })
}
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, first: left) = table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ticks(n) = (tick-box,) * n
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// flash drives with a label that somebody wrote by hand
#let stick(label, turn: 0deg) = rotate(turn, reflow: false, box(width: 25mm, height: 7mm, {
  place(top + left, dy: 1.4mm, rect(width: 5mm, height: 4.2mm, fill: wall-dark, stroke: 0.7pt + ink))
  for y in (2.4mm, 3.9mm) { place(top + left, dx: 1.4mm, dy: y, rect(width: 1.4mm, height: 0.8mm, fill: ink)) }
  place(top + left, dx: 4.6mm, rect(width: 20mm, height: 7mm, radius: 1.4mm, fill: ink))
  place(top + left, dx: 5.9mm, dy: 1.2mm, box(width: 17.2mm, height: 4.6mm, fill: white, radius: 0.5mm, align(center + horizon, hand(size: if label.len() > 8 { 7pt } else { 8pt }, label))))
}))
#let sticks(labels) = grid(columns: (1fr, 1fr), row-gutter: 2mm, align: center + horizon,
  ..labels.zip((-2deg, 1.5deg, 2deg, -3deg)).map(((l, t)) => stick(l, turn: t)))

#let pages = flat-pages[
#opener(
  before: (("A1.1.4", [primary memory]),),
  story: [The site's film club has \$400 for storage, in lesson A1.1.7.],
  agak: [Every telematch since 1998 was filmed. The films lie in a cupboard, on whatever was cheap that year. Where will this year's film go?

    The game masters turn the question into a game. Eight players in a ring hold up cards, and the ring turns. Player~1 is at the gate at whistle 1, player~2 at whistle 2, and so on. At each whistle the reader sees one card, the one at the gate, and must read F, I, L, M in that order.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      v(-1.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.7mm, align: (left + bottom, right + bottom),
        [(a) Players 2, 3, 4 and 5 hold F, I, L and M. Done at whistle], blank(w: 14mm),
        [(b) Players 6, 2, 7 and 4 hold F, I, L and M. Done at whistle], blank(w: 14mm),
        [(c) The ring stands still. Any card can be read. Done at whistle], blank(w: 14mm))
    })])

#sec([Like this], [the game and the machine], note: [Each player has a number. Here players 6, 2, 7 and 4 hold F, I, L and M.])
#let panel(name, body) = block(width: 100%, height: 49.5mm, stroke: 0.7pt + rule-grey, radius: 3pt, inset: (x: 7pt, top: 5pt, bottom: 4pt), {
  cond(name, weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  v(-2.2mm)
  set text(size: 9.1pt)
  set par(leading: 0.5em)
  body
})
#grid(columns: (1fr, 1fr), column-gutter: 5mm,
  panel([THE RING], grid(columns: (37mm, 1fr), column-gutter: 4mm, align: (left + top, left + horizon), ring-pic(D.worked.pieces.players),
    [Inside the computer, this is an *HDD*, a hard disk drive. Magnetic platters spin, in a laptop about 90 times a second. An arm moves the read/write head over them, and the data comes round to it.])),
  panel([THE ROW], {
    v(1.4mm)
    row-pic(D.worked.row.players)
    v(1mm)
    [Inside the computer, this is an *SSD*, a solid state drive. Flash memory chips hold the data. No part moves, and every piece comes after about the same short time.]
  }))
#v(-1mm)
#block(width: 100%, {
  grid(columns: (35.5mm, auto), align: (left + horizon, left + horizon), cond([whistle], weight: 600, size: 7.6pt, fill: soft-ink),
    whistles(h: 4.2mm, ..range(1, D.worked.pieces.read_at.last() + 1).map(w => align(center + horizon, cond(str(w), weight: 500, size: 7pt, fill: soft-ink, track: 0em)))))
  v(-2.8mm)
  strip([The ring, one run], [players 2, 3, 4, 5], D.worked.run.players, D.worked.run.read_at, true, after: [One wait, then a letter at every whistle.])
  v(-2.4mm)
  strip([The ring, in pieces], [players 6, 2, 7, 4], D.worked.pieces.players, D.worked.pieces.read_at, true)
  v(-2.4mm)
  strip([The row, in pieces], [players 6, 2, 7, 4], D.worked.row.players, D.worked.row.read_at, false, after: [A letter at every whistle, wherever it is.])
})
#v(-1mm)
#tint-note([Your turn])[Players 3, 8, 1 and 6 hold F, I, L and M. The ring is done at whistle #blank(w: 10mm), the row at whistle #blank(w: 10mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Non-volatile: it keeps data with no power.], [Secondary storage has more room than RAM and costs less for each GB, but it is slower.]),
    ([Three ways to keep a bit.], [Magnetic spots on a platter: HDD. Charge in flash memory: SSD, eMMC, flash drive, memory card. Pits and lands that a laser reads: CD, DVD, Blu-ray.]),
    ([Inside or outside.], [Internal: HDD, SSD, eMMC (flash soldered to the main board). External: a drive in a case, a disc, a flash drive, a card, a NAS (disks on a network).]),
  ).map(((a, b)) => block(width: 100%, height: 24.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Two laptops do the same two jobs. Each place costs one wait, and then the data comes.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    let sums = [#blank(w: 9mm) + #blank(w: 9mm) = #blank(w: 11mm) s]
    ruled((1fr, 13mm, 45mm, 45mm), ([fill in the sums: waiting + reading], [places], [HDD: #D.jobs.hdd.wait s a place, \ then #D.jobs.hdd.speed MB a second], [SSD: #D.jobs.ssd.wait s a place, \ then #D.jobs.ssd.speed MB a second]), (
      [a film, #D.jobs.film.mb MB in one run], ha(D.jobs.film.places), ha[#D.jobs.hdd.wait + #D.jobs.film.hdd.at(0) = #D.jobs.film.hdd.at(1) s], ha[#D.jobs.ssd.wait + #D.jobs.film.ssd.at(0) = #D.jobs.film.ssd.at(1) s],
      [a program, #D.jobs.program.mb MB in small files], [#D.jobs.program.places], sums, sums), row-h: 6.8mm)
  })
  #part("b", m: 1)[The SSD is #D.jobs.times_as_fast times as fast with the film, and #blank(w: 10mm) times with the program. Why so different? #ln(1)]
]
#Q(2, parts: true)[
  The film goes home in one bag: on a portable HDD, on a portable SSD, or on one of each.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 16mm, 16mm, 22mm), ([tick every case in which the film is likely to be lost], [the HDD], [the SSD], [one of each]), (
      [Everything falls off the table while the film is playing.], ..ticks(3),
      [The bag lies in the cupboard for a month with no power.], ..ticks(3),
      [The bag is left behind on a bus.], ..ticks(3),
      [Everything is plugged in when a virus scrambles every file.], ..ticks(3)), row-h: 5.4mm)
  })
  #part("b", m: 1)[The film is safe in all four rows if the second copy is kept #blank(w: 50mm).]
]

#land(2)
#Q(3, parts: true)[
  Three cameras film from 8 a.m. to noon, each at #D.shoot.per_hour GB an hour: #blank(w: 12mm) GB in all. The film may be split over devices, which are sold whole. First guess its cheapest home: #blank(w: 8mm).
  #table-part("a", m: 2, {
    set text(size: 9.2pt)
    let P = D.prices
    let no = table.cell(fill: pale, [])
    table(columns: (1fr, 14mm, 20mm, 14mm, 15mm, 15mm, 16mm, 19mm), rows: (4.4mm, auto) + (5.5mm,) * 5, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 1.8pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 1 { ink } else if y == 0 { none } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x in (4, 7) { 0.6pt + ink } else { none }),
      table.cell(colspan: 4, fill: pale, align: left + horizon, [#cond([THE PRICE LIST], weight: 700, size: 7.2pt, track: 0.08em) #h(2pt) #text(size: 7.8pt, fill: soft-ink)[invented; 1 TB = 1,000 GB, 1 GB = 1,000 MB]]),
      table.cell(colspan: 3, fill: pale, cond([TO COPY THIS YEAR’S FILM], weight: 700, size: 7.2pt, track: 0.04em)),
      table.cell(fill: pale, cond([TEN FILMS], weight: 700, size: 7.2pt, track: 0.08em)),
      ..thead([device], [room], [MB a second], [one costs], [how many], [minutes], [dollars], [dollars]),
      ..P.map(p => (
        [*#p.letter* #h(2pt) #if p.letter == "E" [NAS with two disks] else { p.name }], p.room, str(p.speed), p.price,
        ..if p.letter == "A" { (ha(D.done.how_many), ha(D.done.minutes), ha(D.done.price), []) } else if p.letter == "E" { (no, no, no, no) } else { ([], [], [], []) })).flatten())
  })
  #part("b", m: 2)[Cheapest for one film: #blank(w: 9mm). Cheapest for ten: #blank(w: 9mm). Why does the scale change the answer? #ln(1)]
]
#Q(4)[
  The committee thinks of A for everyone, and A would work. For each person, find another letter and say what is gained. More than one letter can be right: the mark is for the gain.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.3pt)
    table(columns: (80mm, 11mm, 1fr), rows: (auto,) + (6.3mm,) * 4, align: (x, y) => (if x == 1 { center } else { left }) + horizon, inset: (x: 3.4pt, y: 2pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([who, and for what], [letter], [the gain over A]),
      [The grandmother: 15 GB to play on her television], ha[C], ha[\$30, and 15 GB fits],
      [The editor: cuts the film on a laptop, often on a bus], [], [],
      [The treasurer: one film for ten years, little money], [], [],
      [Four members: cut the same film, each on a laptop], [], [])
  })
]

#page-end()
#Q(5)[
  Go back to the ring. What is true of it, and what is true of a hard disk? Tick all that fit.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 18mm, 22mm), ([what somebody says], [the ring], [a hard disk]), (
      [You may have to wait until the data comes round.], ..ticks(2),
      [Reading the data leaves it where it is.], ..ticks(2),
      [When everyone goes home, or the power goes off, the data is gone.], ..ticks(2),
      [One turn takes about a hundredth of a second.], ..ticks(2),
      [If it is knocked over while it turns, data may be lost.], ..ticks(2)), row-h: 5.4mm)
  })
]

#land(3)
#Q(6, parts: true)[
  Four machines in one flat use an HDD, an SSD, eMMC and an optical disc. Which is which?
  #table-part("a", m: 2, {
    set text(size: 9.4pt)
    ruled((1fr, 26mm), ([the clues], [what it uses]), (
      [The desktop computer hums. After a fall it clicked, and its files were gone.], [],
      [The karaoke player has a tray, and one scratch makes the song jump.], [],
      [The tablet has 64 GB inside, and no shop can swap it for a bigger one.], [],
      [The laptop is silent. One screw came out, and a bigger drive went in.], []), row-h: 5.9mm)
  })
  #part("b", m: 1)[The tablet is full of videos. Name something else that can hold them, and one disadvantage. #ln(1)]
]
#Q(7, parts: true)[
  A taxi's windscreen camera writes #D.card.per_hour GB an hour to a card of #D.card.gb GB. When the card is full, it writes over the oldest film. Each part of this card can be written about #D.card.writes times.
  #part("a", m: 1)[The card is full after #blank(w: 12mm) hours.]
  #part("b", m: 1)[The taxi is on the road #D.card.hours hours a day. The card wears out after #blank(w: 14mm) days.]
  #part("c", m: 1)[A hard disk can be written far more often. Why is it still a poor choice here? #ln(1)]
]

#land(4)
#Q(8, parts: true)[
  A recorder on the seabed off Sisters' Islands listens for the whistles of dolphins for #D.seabed.days days. It runs on a battery, stores #D.seabed.a_day GB a day, and cannot be reached until a diver brings it up.
  #part("a", m: 1)[Calculate the least capacity that the recorder needs. #h(1fr) #blank(w: 24mm) GB]
  #part("b", m: 3)[Identify a suitable type of secondary storage for the recorder. Justify your choice with two reasons from the scenario. #lines(3, gap: 6.7mm)]
  #part("c", m: 3)[The recordings of many years fill #D.seabed.archive TB. Three research teams use them, each from its own desks. Evaluate the use of a NAS with hard disks for this archive. #lines(3, gap: 6.7mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same choice looks different from each flat. Knock on at least one door.])
#K(4)[A volunteer films with a phone that has #D.phone.free GB free. One minute takes about #D.phone.k4 MB in 4K, or #D.phone.hd MB in full HD. There is room for #blank(w: 12mm) minutes of 4K or #blank(w: 12mm) minutes of full HD. The telematch lasts from 8 a.m. to noon. What should the volunteer do?][#ln(1)]
#v(1.6mm)
#K(5)[A firm films weddings, each as big as the film of question 3. Its editor earns \$#D.boss.wage an hour and can only wait while a film is copied. Take your minutes from question 3. One copy costs #box[\$#blank(w: 11mm)] in wages with A and #box[\$#blank(w: 11mm)] with B. B costs #D.boss.extra more, so it has paid for itself after #blank(w: 9mm) copies.]
#v(1.6mm)
#K(7)[The film of 1998 is on a compact disc, which holds #D.compact GB. This year's film would fill #blank(w: 13mm) of them. The old disc has no scratch, but none of the committee's laptops can read it. What should the committee do, and why not wait for ten more years?][#ln(2)]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([An SSD is always the better choice.], [Non-volatile means safe for ever.], [A NAS is a kind of disk.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.5.1")[A sign-up program keeps the names in a list and writes them to a file at noon. At 11.40 the power fails. \ What is lost? #blank(w: 42mm) \ Change one thing: #blank(w: 32mm)]
    M("A2")[A film comes over a network at 1,000 megabits a second, or off a hard disk at 125 megabytes a second. Which is faster? #blank(w: 24mm)]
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
    [- Describe storage in two steps: how it keeps the data, then what follows from that.
     - "It is faster" earns little. Say at what, and for whom.
     - A choice has more than one right answer. Name the need, then the fact that meets it.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Found in the cupboard. Please collect the wedding.
      #v(1mm)
      #sticks(("FINAL", "FINAL 2", "REAL FINAL", "wedding"))]
  })

#v(1fr)
#next-door-line[Make the film smaller first.]
]

#let key = keyplan(
  doors-note: [The other seven open in the other flats of this level.],
  side: {
    kp([Time], [half a lesson and one homework])[
      + Lesson, 28 minutes: act out the ring and the row, the worked example, questions 1 to 3.
      + Homework: questions 4 to 7 and one door, marked on the site.
      + Next lesson, 10 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [act it out, before question 1])[Eight pupils stand in a ring with cards, and one blows the whistle. Play the two placings of the worked example. Then each pair hides F, I, L and M with four players and tries to make the other pair wait as long as it can. The longest wait is 29 whistles.]
    kp([Also can], [more than one right answer])[In questions 4, 6(b) and 8(b), the marks are for the reasons. Take any choice whose gain is true and comes from the job.]
    kp([Two speeds], [same flat])[*More time:* give out a strip of 20 empty cells for "Your turn". \ *Flying:* over all placings of four letters, the ring needs 16.5 whistles on average. Where does this number come from?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
