// Blk 5 #02-01: static and dynamic data structures. Its plan is blueprint/maps/b2-0201.json, and its listings,
// its two pictures and its numbers come from code/make_b2_0201_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.2.1")
#let D = json("../gen/b2-0201.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
// a cage with a bird on its perch. A place with no bird is a cage in dashes.
#let cage(kind, w: 7.6mm, ht: 8mm) = box(width: w, height: ht, {
  let there = kind != none
  place(top + left, rect(width: w, height: ht, radius: (top: w / 2, bottom: 1pt),
    fill: if there { c.tint } else { none },
    stroke: if there { 0.8pt + ink } else { (paint: concrete, thickness: 0.6pt, dash: (1.2pt, 1.5pt)) }))
  if there {
    place(top + left, dx: w / 2 - 1.5mm, dy: ht * 0.44, ellipse(width: 3mm, height: 2.2mm, fill: ink))
    place(top + left, dx: w / 2 + 0.9mm, dy: ht * 0.44 + 0.5mm, polygon(fill: ink, (0mm, 0mm), (1.3mm, 0.45mm), (0mm, 0.9mm)))
    place(top + left, dx: 1.1mm, dy: ht * 0.44 + 2.2mm, line(length: w - 2.2mm, stroke: 0.6pt + ink))
    for i in (1, 2, 3) { place(top + left, dx: w * i / 4, dy: 1.5mm, line(length: ht - 1.5mm, angle: 90deg, stroke: 0.3pt + ink)) }
  }
})
#let kind-label(kind, w) = box(width: w, align(center, cond(kind, weight: 600, size: 6.6pt, track: 0.01em)))
// the row of poles: every pole has a number, and a pole with no cage is still there
#let pole-row(values, pitch: 12.8mm) = box(width: pitch * values.len(), height: 24.2mm, {
  let ground = 19mm
  place(top + left, dy: ground, line(length: pitch * values.len(), stroke: 0.8pt + ink))
  for (i, kind) in values.enumerate() {
    let x = pitch * i + pitch / 2
    if kind != none { place(top + left, dx: pitch * i, dy: 0mm, kind-label(kind, pitch)) }
    place(top + left, dx: x, dy: 11mm, line(length: ground - 11mm, angle: 90deg, stroke: 1.3pt + ink))
    place(top + left, dx: x - 3.8mm, dy: 3mm, cage(kind))
    place(top + left, dx: pitch * i, dy: ground + 1.2mm, box(width: pitch, align(center, mono(str(i), size: 7.6pt, weight: 700))))
  }
})
// the old tree: a cage hangs where there is room, and nothing is kept for a bird that is not there
#let tree-pic(values, w: 66mm) = box(width: w, height: 24.2mm, {
  let (ground, branch) = (19mm, 5.2mm)
  place(top + left, dy: ground, line(length: w, stroke: 0.8pt + ink))
  place(top + left, dx: 5mm, dy: branch, line(length: w - 8mm, stroke: 1.8pt + ink))
  for (j, turn) in (-32deg, 28deg, -24deg, 34deg, -30deg, 24deg).enumerate() {
    place(top + left, dx: 15mm + j * 8.4mm, dy: branch - 1.2mm + (if calc.odd(j) { 0.5mm } else { -1.3mm }), rotate(turn, ellipse(width: 3.4mm, height: 1.5mm, fill: c.tint, stroke: 0.5pt + ink)))
  }
  place(top + left, dx: 3.4mm, dy: 4mm, rect(width: 3.6mm, height: ground - 4mm, fill: wall-dark, stroke: 0.8pt + ink))
  for (dx, dy, r) in ((0mm, 2.6mm, 3.3mm), (4.6mm, 0mm, 3.6mm), (8.2mm, 3mm, 2.9mm), (3.4mm, 3.2mm, 3.4mm)) {
    place(top + left, dx: dx, dy: dy, circle(radius: r, fill: c.tint, stroke: 0.7pt + ink))
  }
  place(top + left, dx: 1.6mm, dy: 2.2mm, rect(width: 9.6mm, height: 4.6mm, fill: c.tint, radius: 2mm))
  for (i, kind) in values.enumerate() {
    let x = 19mm + i * 19mm
    let drop = (2.2mm, 4.6mm, 3mm).at(calc.rem(i, 3))
    place(top + left, dx: x + 3.8mm, dy: branch, line(length: drop, angle: 90deg, stroke: 0.6pt + ink))
    place(top + left, dx: x, dy: branch + drop, cage(kind))
    place(top + left, dx: x + 8.3mm, dy: branch + drop + 2.6mm, cond(kind, weight: 600, size: 6.6pt, track: 0.01em))
  }
})
// a table of two halves, side by side
#let half(cols, heads, rows, row-h: 5.8mm) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ha(x) = hand(size: 9.6pt, str(x))
// an answer line with a label in front of it
#let said(label) = block(above: 0.2em, below: 0.2em, grid(columns: (auto, 1fr), column-gutter: 2mm, align: (left + bottom, left + bottom),
  text(size: 9pt, fill: soft-ink, label), box(width: 100%, height: 6.4mm, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))))

#assert(D.names == 1000, message: "the letter from #04-02 prints 1,000 names")
#let pages = flat-pages[
#opener(
  before: (("B2.1.1", [variables]),),
  story: [The site sells 120 cinema seats, in lesson B2.2.1.],
  agak: [In the 1970s, three owners of zebra doves hung their cages on trees in Ang Mo Kio. More owners came. In 1987 the founders of their club asked to put up poles. Today the field has room for more than 1,000 cages.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after Landing 1.]
      v(-1.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.7mm, align: (left + bottom, right + bottom),
        [(a) Three friends, three cages: trees or poles?], blank(w: 22mm),
        [(b) A judge must find bird 217: trees or poles?], blank(w: 22mm),
        [(c) Six poles, six cages. Cage 7 comes. What now?], blank(w: 36mm))
    })])

#sec([Like this], [one morning, two records], note: [Lines 1 to 10 do the same jobs in both languages.])
On a Sunday morning a dove comes, a shama comes, the shama goes home, and a white-eye comes. All are songbirds. The program keeps two records: `poles` for a row of six poles, and `tree` for the old tree.
#v(-0.4mm)
#grid(columns: (62mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py_poles, lang: "python", title: "Python", size: 7.6pt, tags: ("1": 1, "4": 2, "7": 3)),
  listing(D.jv_poles, lang: "java", title: "Java", size: 7.6pt, tags: ("1": 1, "4": 2, "7": 3)))
#v(-1.6mm)
#{
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink)[A Python list is always dynamic: `poles` keeps six places only because this program never appends to it. Java needs #text(size: 7.6pt, k("import java.util.ArrayList;")) above its class. Its keyword #text(size: 7.6pt, k("static")) means something else.]
}
#v(-0.6mm)
#block(width: 100%, stroke: 0.7pt + rule-grey, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 1pt), grid(columns: (auto, 1fr), column-gutter: 10mm, align: (left + top, left + top),
  {
    [#cond([AFTER LINE 10], weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em) #h(2mm) #text(size: 9pt)[#k("poles") has *#D.after.poles.len() places* and #D.after.poles.filter(x => x != none).len() birds.]]
    v(-0.6mm)
    pole-row(D.after.poles)
  },
  {
    text(size: 9pt)[#k("tree") has *#D.after.tree.len() places* and #D.after.tree.len() birds.]
    v(-0.6mm)
    tree-pic(D.after.tree)
  }))
#v(-0.6mm)
#tint-note([Your turn])[Leave out lines 7 and 8. Now #k("len(poles)") is #blank(w: 8mm), #k("len(tree)") is #blank(w: 8mm) and #k("tree[1]") is #blank(w: 19mm).]

#sec([Die die must know], [three facts], note: [The numbers are the ones beside the listings.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Static: the size is fixed.], [Line 1 makes six places at once. An empty one still counts.]),
    (2, [Dynamic: the size changes.], [`tree` grows and shrinks while the program runs.]),
    (3, [A value is not the size.], [Line 7 changes what pole 1 holds. The row keeps six places.]),
  ).map(((n, a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The morning goes on after line 10. Three more things happen. The last two columns give the index of the white-eye in each record.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    half((1fr, 20mm, 21mm, 20mm, 25mm, 24mm), ([what happens], [`len(poles)`], [empty poles], [`len(tree)`], [white-eye in `poles`], [white-eye in `tree`]), (
      [A bulbul comes, to pole 2.], ha(D.row_a.len_poles), ha(D.row_a.empty), ha(D.row_a.len_tree), ha(D.row_a.at_poles), ha(D.row_a.at_tree),
      [The dove goes home.], [], [], [], [], [],
      [A shama comes, to pole 0.], [], [], [], [], []))
  })
  #part("a", m: 2)[Fill in the two empty rows. The first row is done.]
  #part("b", m: 1)[Compare the last two columns. When the dove left, what happened to the white-eye's place in each record? #ln(1)]
]
#Q(2, parts: true)[
  Now all six poles hold a cage, and `tree` holds the same six names. A seventh cage comes: one more dove.
  #part("a", m: 1)[#k("tree.append(\"dove\")") makes #k("len(tree)") #blank(w: 9mm). Then #k("poles[6] = \"dove\"") stops the program. \ In Java the message ends: #h(1mm) #k("Index") #blank(w: 9mm) #k("out of bounds for length") #blank(w: 9mm)]
  #part("b", m: 2)[The gecko changes that line of the Python to #k("poles.append(\"dove\")"), and Python runs it without a message. \ Now #k("len(poles)") is #blank(w: 9mm). Why is this worse than an error message? #ln(1)]
]

#land(2)
#Q(3)[
  A field has 30 poles. One program keeps the cages in `poles`, a static record of 30 places. Another keeps them in the dynamic list `tree`. Fill in the table for three mornings.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    half((1fr, 25mm, 32mm, 36mm, 30mm), ([the morning], [cages that come], [empty places in `poles`], [cages `poles` cannot take], [places in `tree`]), (
      [a wet Tuesday], [4], [], [], [],
      [a Sunday], [30], [], [], [],
      [a competition], [45], [], [], []))
  })
]
#Q(4, parts: true)[
  On competition day, a judge walks along the row with a sheet. The sheet has one line for each pole number, and the judge writes a bird's marks on the line of its pole. Halfway, the owner at pole 1 takes the bird home.
  #part("a", m: 1)[The bird that sang on pole 4 is now on pole #blank(w: 9mm). \ In a list like `tree`, the bird that was at index 4 is now at index #blank(w: 9mm).]
  #part("b", m: 2)[Why do the judges want numbered poles? Give two reasons. #ln(2)]
]

#page-end()
#Q(5, parts: true)[
  #k("String[] poles = new String[6];") makes a Java array, which is a static data structure. What can a program do with it?
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 6mm,
      half((1fr, 11mm, 14mm), ([the program wants to], [can], [cannot]), (
        [change the bird on pole 3], tick-box, tick-box,
        [add a seventh pole], tick-box, tick-box), row-h: 5.6mm),
      half((1fr, 11mm, 14mm), ([the program wants to], [can], [cannot]), (
        [empty pole 3], tick-box, tick-box,
        [take pole 0 away, to leave five], tick-box, tick-box), row-h: 5.6mm))
  })
  #part("a", m: 1)[Tick one box in each row.]
  #part("b", m: 1)[The rule: in a static structure the #blank(w: 24mm) can change, and the #blank(w: 24mm) cannot.]
]

#land(3)
#Q(6, parts: true)[
  A metal mould for kueh bahulu, which are small sponge cakes, has 12 hollows. The cakes that are done go on a plate, and nobody counts them first.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (46mm, 1fr), rows: (auto,) + (6.4mm,) * 2, align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([Python], [Java]),
      k("mould = [None] * 12"), [#k("String[] mould =") #blank(w: 42mm)#k(";")],
      k("plate = []"), [#k("ArrayList<String> plate =") #blank(w: 42mm)#k(";")])
  })
  #part("a", m: 2)[Fill in the two gaps.]
  #part("b", m: 1)[Four cakes are tipped out onto the plate. Now #k("len(mould)") is #blank(w: 9mm) and #k("len(plate)") is #blank(w: 9mm). \ In Java, these two are #k("mould.length") and #k("plate.size()").]
]
#Q(7, parts: true)[
  Work back from the fault to the kind of structure that the program used: static or dynamic.
  #part("a", m: 1)[A web page takes names for a fun walk. For five years, fewer than 300 walkers signed up each year. This year, walker 301 gets an error. \ The structure was #blank(w: 20mm). Its size was decided #blank(w: 60mm).]
  #part("b", m: 1)[A phone app keeps every photo of a block's chat in one list, and never takes one out. After three years it stops: out of memory. \ The structure was #blank(w: 20mm). It grew until #blank(w: 60mm).]
]

#land(4)
#Q(8, parts: true)[
  The study corner at a void deck has 8 desks. Before the exams, students come all evening, and nobody knows how many. A program keeps two records: who sits at each desk, and who waits.
  #part("a", m: 2)[State which record should be a static data structure, and justify the choice. #ln(2)]
  #part("b", m: 2)[Outline one advantage and one disadvantage of a dynamic data structure for the other record. #ln(2)]
  #part("c", m: 1)[At 11 pm, three desks are free. Describe what the static record holds then. #ln(1)]
  #part("d", m: 1)[The town council adds two desks. State what must change in the program. #ln(1)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same choice looks different from each flat. Knock on at least one door.])
#K(5)[A full list moves house: it takes a bigger space and carries every item across. Nine cages come, one by one, to a list with room for 1. When full, plan A adds one place and plan B doubles its room. \ Cages carried: plan A #blank(w: 10mm), plan B #blank(w: 10mm). #h(4mm) Places empty at the end: A #blank(w: 10mm), B #blank(w: 10mm).]
#K(7)[Last time, each owner picked a place on a tree that morning. With poles, the number was fixed before any bird came. In a program, who or what decides the size, and when?][#said([of a static structure]) #said([of a dynamic structure])]
#v(1.4mm)
#K(9)[#k("sys.getsizeof(tree)") gave these bytes as nine doves were appended to `tree`, one at a time:
  #v(-1mm)
  #{
    set text(size: 8.8pt)
    table(columns: (17mm,) + (1fr,) * D.sizes.len(), rows: (4.8mm, 4.8mm), align: center + horizon, inset: (x: 2pt, y: 1.6pt), stroke: 0.5pt + rule-grey,
      table.cell(fill: pale, align: left + horizon, k("len(tree)")), ..D.sizes.map(s => table.cell(fill: pale, mono(str(s.at(0)), size: 8pt, weight: 700))),
      table.cell(align: left + horizon)[bytes], ..D.sizes.map(s => mono(str(s.at(1)), size: 8pt)))
  }
  #v(-1.4mm)
  An empty list takes #D.empty_list bytes and each place 8. The bytes went up at appends #blank(w: 7mm), #blank(w: 7mm) and #blank(w: 7mm).][ \ After the 5th append the list has room for #blank(w: 9mm) birds and holds #blank(w: 9mm). Your computer may differ.]

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([In a static data structure, the values cannot change.], [A dynamic data structure can grow for ever.], [An empty place in a static structure takes no memory.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("B2.4.2")[In 1,000 sorted names, binary search needs at most #D.looks looks. A new name belongs at the front, so every other name moves one place along. \ Names that move: #blank(w: 14mm) \ Costs more, search or insert: #blank(w: 15mm)]
    M("A1.1.4")[RAM is limited. Which kind of structure can use it all up while a program runs? #blank(w: 20mm)]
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
    [- Static or dynamic? Ask if the number of items is known before the data comes, and if it stays the same.
     - Take your reason from the scenario. For a timetable, "a week always has 7 days" earns the mark. "It is faster" does not.
     - Name the cost: empty places for a static structure, items that move and memory that fills for a dynamic one.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[A notice at the field: "Poles: 6. Birds today: 7. Bird number 7, please sing from the tree."]
  })

#v(1fr)
#next-door-line[A board game, kept in lists.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#02-02, \#02-03 and \#02-04. The level shows all ten.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landings 1 and 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 12 minutes: Landing 4, against the clock.
    ]
    kp([Jio a friend], [act it out, before question 1])[Six chairs in a row are the poles. Pupils with cards are the birds. Call out the four events of the worked example twice. The first time, a bird sits on the chair with its number, and a chair may stay empty. The second time, the birds stand in a line with no chairs, and the line closes up when one leaves. Each time, ask the white-eye for its place.]
    kp([Two speeds], [same flat])[*More time:* act out question 1 in the same way, before it is written. \ *Flying:* in Java, #k("new String[n]") can take `n` from the keyboard. Is that array static? And is a Python `tuple` static, or more than static?]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
