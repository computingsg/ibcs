// Blk B3 #02-04: composition and aggregation. Its plan is blueprint/maps/b3-0204.json, and its listings, its class
// diagrams and the lines of its runs come from code/make_b3_0204_data.py, which runs the printed code.
#import "../flat.typ": *
#import "../uml.typ": class-box, class-diagram, object-box, link-sample
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B3.2.4", compact: true)
#let D = json("../gen/b3-0204.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// lined paper for code
#let code-rows(rows, first: 1, gap: 6.2mm) = block(width: 100%, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  for i in range(rows) {
    block(width: 100%, height: gap, above: 0pt, below: 0pt, stroke: (bottom: if i < rows - 1 { 0.45pt + rule-grey } else { none }), {
      place(left + horizon, dx: 1.6mm, text(font: "Fira Mono", size: 6.6pt, fill: concrete, if first + i < 10 { " " } + str(first + i)))
      place(left + top, dx: 8mm, line(length: gap, angle: 90deg, stroke: 0.6pt + rule-grey))
      for j in range(1, 5) {
        place(left + top, dx: 8mm + j * 9mm, line(length: gap, angle: 90deg, stroke: (paint: rule-grey, thickness: 0.45pt, dash: (0.8pt, 2pt))))
      }
    })
  }
})
// statements with numbers, as a run prints them
#let run(lines, size: 6.9pt, width: 100%, title: "The run", mark: ()) = listing(lines, lang: "python", title: title, size: size, width: width, mark: mark)
// what the screen shows: white on dark
#let screen(rows, size: 7.4pt, w: 100%, label: none) = block(width: w, fill: ink, radius: 2pt, inset: (x: 7pt, y: 5pt), breakable: false, {
  if label != none { cond(label, weight: 700, size: 6.8pt, fill: rgb("#cfcfcf"), track: 0.08em); v(-5.4pt) }
  stack(spacing: 3.2pt, ..rows.map(row => text(size: size / 0.848, weight: 500, fill: white, raw(row))))
})
// a class box with its name only
#let bare(name) = (name: name, abstract: false, attrs: (), ops: (), bare: true)
#let filled = link-sample("composition", width: 11mm)
#let hollow = link-sample("aggregation", width: 11mm)

// ---------- the picture ----------
// A paper chatterbox seen from above, opened flat: one square sheet, eight flaps round the middle, a number on each.
#let chatterbox = box(width: 19mm, height: 19mm, {
  let s = 19
  let m = s / 2
  let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
  at(0, 0, rect(width: s * 1mm, height: s * 1mm, fill: white, stroke: 0.9pt + ink))
  // the eight flaps, two tints in turn
  let rim = ((m, 0), (s, 0), (s, m), (s, s), (m, s), (0, s), (0, m), (0, 0), (m, 0))
  for i in range(8) {
    let (p, q) = (rim.at(i), rim.at(i + 1))
    place(top + left, polygon(fill: if calc.even(i) { c.tint } else { white }, stroke: 0.6pt + ink, (m * 1mm, m * 1mm), (p.at(0) * 1mm, p.at(1) * 1mm), (q.at(0) * 1mm, q.at(1) * 1mm)))
    let (x, y) = ((m + p.at(0) + q.at(0)) / 3, (m + p.at(1) + q.at(1)) / 3)
    at(x - 2, y - 1.3, box(width: 4mm, align(center, text(font: "Fira Mono", size: 5.8pt, weight: 700, str(i + 1)))))
  }
  at(m - 1.1, m - 1.1, circle(radius: 1.1mm, fill: c.deep))
})

#let pages = flat-pages[
#opener(
  before: (("B3.2.1", [families of classes]), ("B3.1.4", [objects and names]), ("B3.1.2", [class boxes])),
  story: [The site builds a school, in lesson B3.2.4.],
  agak: [This week the worn-out claw machine outside the mama shop goes to the scrap dealer, and the rocket ride moves to another shop’s row. What goes with a machine, and what stays behind? In the technician’s program a row *has* machines and every machine *has* a coin box: two kinds of “has”.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after the third “Like this”.]
      v(1.2mm)
      grid(columns: (1fr, auto), row-gutter: 2.4mm, align: (left + bottom, right + bottom),
        [(a) The claw goes to the scrap dealer. Does its coin box go with it?], blank(w: 14mm),
        [(b) The shop gives up its row. Do the machines go with the row?], blank(w: 14mm))
    })],
  side: {
    v(-1mm)
    notice(none, turn: -1.2deg, fill: c.tint)[#set text(size: 8.8pt); #cond([ON THE CLAW], weight: 700, size: 7.6pt, track: 0.07em) #h(2pt) Out of order. Please do not feed it.]
  })

#v(-1mm)
#sec([Like this], [a box inside every machine], note: [#goal(1) makes its own box #h(1mm) #goal(2) drops a coin in #h(1mm) #goal(3) asks the box])
#grid(columns: (56mm, 64mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + top),
  listing(D.py.CoinBox, lang: "python", title: "Python: the part", size: 7pt),
  {
    for (i, p) in D.machine_parts.enumerate() {
      if i > 0 { v(-1.6mm) }
      listing(p.lines, lang: "python", title: if i == 0 { "Python: three places in Machine" } else { none }, size: 7pt, start: p.start, tags: D.tags)
    }
  },
  {
    set text(size: 9.3pt)
    set par(leading: 0.56em)
    [#num(1) A machine makes its own coin box as it is made. Nobody hands it one.]
    parbreak()
    [#num(2) Every coin is counted by the meter, and one drops into the box.]
    parbreak()
    [#num(3) `collect()` asks the box to empty itself. No method hands the box out, so code outside never gets hold of it.]
    parbreak()
    small-note[Java makes the box where it declares the attribute: #k("private CoinBox box") #k("= new CoinBox();")]
  })

#v(-1mm)
#sec([Like this], [machines in a row], note: [#goal(4) is handed a machine #h(1mm) #goal(5) asks every machine])
#grid(columns: (75mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py.Row, lang: "python", title: "Python: the whole row", size: 6.9pt, tags: D.row_tags),
  {
    run(D.two.use, title: "The run")
    v(-1.2mm)
    screen(D.two.out, label: [THE SCREEN])
    v(-0.6mm)
    small-note[The second collection gets nothing, and the meters have not moved. \ Java: #k(D.in_java.at(2).at(1)) #h(1mm) #k(D.in_java.at(3).at(1))]
  })

#page-end()
#sec([Like this], [two diamonds], note: [A line for each “has”, with a diamond at the whole.])
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + horizon, left + horizon),
  class-diagram(D.diagram.rows, D.diagram.boxes, links: D.diagram.links, opts: (Row: (width: 15mm), Machine: (width: 23mm), CoinBox: (width: 19mm), Ride: (width: 15mm), Claw: (width: 15mm)), gap-x: 24mm, gap-y: 8mm, size: 7pt),
  [The *class diagram* draws a line for each “has”. The number at an end says how many objects of that class go with one object at the other end: `1` is exactly one, `0..1` is none or one, `0..*` is any number. The triangles of flat \#02-01 read “is a kind of”.])
#block(width: 100%, above: 0.8em, below: 0.6em, breakable: false, {
  set text(size: 9.3pt)
  ruled((38mm, 1fr, 1fr), ([ask about the part], [a machine’s coin box], [a row’s machines]),
    ([Who makes it?], [the machine itself, as it is made #num(1)], [somebody outside, who hands it in #num(4)],
     [Who else can reach it?], [nobody: no method hands it out], [whoever made it, by its name],
     [When the whole goes?], [it goes too], [they stay, and can join another row],
     [So the “has” is], [*composition* #h(1mm) #filled], [*aggregation* #h(1mm) #hollow]), row-h: 5.6mm, lefts: (1, 2))
})
#tint-note([Your turn])[A second claw, #k("Claw(\"M13\", 8)"), joins the row. The program now holds #blank(w: 9mm) coin boxes. The row’s list holds #blank(w: 9mm) of them.]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Has-a: an object keeps another object.], [It calls the other’s methods to get work done: `collect()` of a machine asks its box. Has-a comes in two kinds.]),
    ([Composition: made inside, kept inside.], [The whole makes the part and hands it to nobody. When the whole goes, the part goes. Filled diamond at the whole.]),
    ([Aggregation: handed in, free to leave.], [The part is made outside. Others can hold it too, and it stays when the whole goes. Hollow diamond at the whole.]),
  ).map(((a, b)) => block(width: 100%, height: 24.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Statements are in Python. Java writes #k("row.add(claw);") and so on.])
#land(1)
#Q(1, parts: true)[
  In flat \#02-01, #k("claw = Claw(\"M2\", 8)") made one object. Run it with the classes of this flat, and then run #k("row.add(claw)").
  #part("a", m: 1)[#k("claw = Claw(\"M2\", 8)") now makes #blank(w: 9mm) objects: a #blank(w: 22mm) and a #blank(w: 22mm).]
  #part("b", m: 1)[#k("row.add(claw)") makes #blank(w: 9mm) objects.]
  #part("c", m: 1)[The technician’s program holds the name `claw` for the claw. For the claw’s coin box it holds #blank(w: 30mm).]
]
#Q(2, parts: true)[
  The week of the story. A rocket and a claw stand in `row`, with two coins in the rocket and one in the claw, and nothing collected: the state after line #D.two.setup of the run. Lines #D.q2.lines.moves.at(0) and #D.q2.lines.moves.at(1): the rocket moves to the other shop. Line #D.q2.lines.goes: the claw leaves for the scrap dealer.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (72mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
      run(D.q2.use, title: "Python", mark: (..D.q2.lines.moves, D.q2.lines.goes)),
      {
        part("a", m: 2)[Lines #D.q2.lines.prints.at(0) and #D.q2.lines.prints.at(1) print #blank(w: 7mm) #blank(w: 7mm), then #blank(w: 7mm) #blank(w: 7mm)]
        part("b", m: 1)[Lines #D.q2.lines.prints.at(2) and #D.q2.lines.prints.at(3) print #blank(w: 7mm) #blank(w: 7mm), then #blank(w: 7mm) #blank(w: 7mm)]
        part("c", m: 1)[No statement moved a coin box. Why did the rocket’s coins go to the other shop? #ln(1)]
      }))
]

#page-end()
#land(2)
#Q(3, parts: true)[
  The claw stands where two shops meet, and each owner adds it to her own row.
  #block(width: 100%, above: 0.45em, below: 0em, breakable: false,
    grid(columns: (72mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
      run(D.q3.use, title: "Python", mark: (D.q3.gone,)),
      {
        part("a", m: 1)[Lines 1 to #D.q3.made make #blank(w: 7mm) #k("Claw") objects. \ Line #D.q3.prints.at(0) prints #blank(w: 7mm) #blank(w: 7mm)]
        part("b", m: 1)[Line #D.q3.prints.at(1) prints #blank(w: 7mm) #blank(w: 7mm)]
        part("c", m: 1)[Line #D.q3.gone: the first shop closes for good, and its row goes. (Java: #k(D.q3.jv)) \ Line #D.q3.prints.at(2) prints #blank(w: 7mm) #blank(w: 16mm)]
      }))
]
#Q(4, parts: true)[
  The shop owner wants to read her machines’ labels, so a classmate gives `Row` a getter. The gecko reads it and writes three lines of its own. The rocket and the claw stand in `row`.
  #block(width: 100%, above: 0.45em, below: 0em, breakable: false,
    grid(columns: (72mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
      {
        listing(D.q4.py, lang: "python", title: "Python: new in Row", size: 6.9pt)
        v(-2mm)
        run(D.q4.use, title: "Python: the gecko")
        v(-1.4mm)
        small-note[Java: #k(D.q4.jv.at(1)) and #k("ArrayList<Machine> mine"). #k("clear()") empties a list.]
      },
      {
        part("a", m: 1)[Line 3 prints #blank(w: 7mm) #blank(w: 14mm)]
        part("b", m: 1)[No line calls `remove()`. Line #blank(w: 7mm) emptied the row: `mine` is the row’s own #blank(w: 16mm).]
        part("c", m: 2)[What should a safe `labels()` hand out, and why can the gecko then do no harm? #lines(2, gap: 6.2mm)]
      }))
]
#Q(5, parts: true)[
  The collector wants to swap a full coin box for an empty one, so a classmate gives `Machine` a setter. The rocket and the claw are made as before. By a slip, lines #D.q5.lines.at(0) and #D.q5.lines.at(1) fit one box into both.
  #block(width: 100%, above: 0.45em, below: 0em, breakable: false,
    grid(columns: (72mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
      {
        listing(D.q5.py, lang: "python", title: "Python: new in Machine", size: 6.9pt)
        v(-2mm)
        run(D.q5.use, title: "Python", mark: D.q5.lines)
        v(-1.5mm)
        small-note[Java: #k(D.q5.jv.at(0).replace(" {", "").replace("public void ", "")) with #k(D.q5.jv.at(1))]
      },
      {
        part("a", m: 1)[Line #D.q5.use.len() prints #blank(w: 7mm) #blank(w: 7mm)]
        part("b", m: 1)[One statement can now take every coin and ask no machine: #blank(w: 34mm)]
        part("c", m: 1)[Between `Machine` and `CoinBox`, the diagram now needs a #h(1mm) #tick-box #h(1mm) filled #h(2mm) #tick-box #h(1mm) hollow #h(1mm) diamond.]
        part("d", m: 1)[Like that also can? One thing that the collector can do now and could not do before: #lines(1, gap: 6.4mm)]
      }))
]
#Q(6, parts: true)[
  A classmate has another plan: make `Machine` a child of `CoinBox`, and every machine gets `drop()`, `count()` and `empty()` from its parent. It runs, and a claw still counts and collects its coins.
  #part("a", m: 1)[The test of flat \#02-01: “A machine is a kind of #blank(w: 22mm).” #h(2mm) #tick-box #h(1mm) true #h(2mm) #tick-box #h(1mm) not true]
  #part("b", m: 1)[A player’s own lines call #k("claw.drop()") #if D.q6.drops == 3 [three] times, and no coin passes the slot. Then #k("claw.get_coins()") gives #blank(w: 7mm) and #k("claw.collect()") gives #blank(w: 7mm).]
  #part("c", m: 1)[Why like that? With the printed classes, the same lines stop the program (Java: they do not compile). What can `Machine` decide when it has a box, and not when it is a child of `CoinBox`? #lines(1, gap: 6.4mm)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  A paper chatterbox is folded from one square sheet, and a fortune is written under each of its #D.q7.flaps flaps. Its methods `write(number, fortune)` and `lift(number)` ask the flap with that number.
  #block(width: 100%, above: 0.5em, below: 0em, breakable: false,
    grid(columns: (72mm, 19mm, 1fr), column-gutter: (3mm, 4mm), align: (left + top, left + top, left + top),
      {
        listing(D.q7.py, lang: "python", title: "Python", size: 6.9pt)
        v(-1.4mm)
        small-note[Java: #k(D.q7.jv.at(1)) in a `for` loop.]
      },
      chatterbox,
      part("a", m: 2)[Translate the listing into a class diagram: draw the line, its diamond and a number at each end.
        #block(width: 100%, above: 0.9em, below: 0em, class-diagram(D.q7.diagram.rows, (Chatterbox: bare("Chatterbox"), Flap: bare("Flap")), links: D.q7.diagram.links, opts: (Chatterbox: (width: 21mm), Flap: (width: 11mm)), gap-x: 24mm, size: 7pt))]))
  #part("b", m: 1)[#k("toy = Chatterbox()") makes #blank(w: 7mm) `Flap` objects, and code outside has a name for #blank(w: 7mm) of them.]
  #part("c", m: 1)[A classmate says: “The flaps are in a list, like the machines of a row, so this is aggregation.” Line #blank(w: 7mm) of the listing settles it: the flaps are #blank(w: 38mm).]
]
#Q(8, parts: true)[
  For Deepavali, the festival of lights, a kolam is drawn in rice flour at the door, with oil lamps on it. `Kolam` is handed its lamps by #k("place(lamp)"), and #k("lit()") counts those that burn. Two of the lamps `a`, `b` and `c` were placed on #k("door = Kolam()"): flour has smudged those two statements.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (72mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
      {
        {
          set text(size: 9.4pt)
          ruled((11mm, 1fr, 32mm), ([step], [the statement], [#k("door.lit()") then gives]),
            D.q8.steps.enumerate().map(((i, s)) => ([#(i + 1)], k(s), [#D.q8.gives.at(i)])).flatten(), row-h: 5.2mm, first: center)
        }
        v(-0.6mm)
        pad(right: 9mm, part("a", m: 1)[On the kolam: #blank(w: 7mm) and #blank(w: 7mm)])
      },
      {
        part("b", m: 1)[Step 2 names a lamp and no kolam, and the kolam’s answer still changed. The kolam holds #h(1mm) #tick-box #h(1mm) the lamp itself #h(2mm) #tick-box #h(1mm) a copy.]
        part("c", m: 1)[The kolam is swept away: #k("del door") (Java: #k("door = null;")). Lamps that still burn: #blank(w: 7mm)]
      }))
]
#Q(9, parts: true)[
  The technician’s `KeyRing` is written like `Row`: it is handed its keys by #k("add(key)"), and #k("remove(key)") takes one off. Tick what a program can do with public methods alone.
  #with-marks(2, block(width: 100%, above: 0.6em, below: 0.4em, breakable: false, {
    set text(size: 9.4pt)
    ruled((9mm, 1fr, 22mm, 22mm), ([], [a program wants to], [it can], [it cannot]),
      ([A], [hang one `Key` object on two rings at the same time], tick-box, tick-box,
       [B], [keep a `Key` object that hangs on no ring], tick-box, tick-box,
       [C], [make a `Chatterbox` of question 7 with seven flaps], tick-box, tick-box), row-h: 5mm, first: center, lefts: (1,))
  }))
  #with-marks(1)[A real key hangs on one ring or none. On the diagram’s line: #h(1mm) at `KeyRing` #blank(w: 11mm) #h(1mm) at `Key` #blank(w: 11mm)]
]
#Q(10, parts: true)[
  In a study of 12 Singapore primary schools, about 3 in 10 pupils were short-sighted in 2017. An optician’s program builds spectacles. A customer keeps her frame and gets new lenses.
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (80mm, 1fr), column-gutter: 10mm, align: (left + top, left + top),
      {
        listing(D.q10.py, lang: "python", title: "Python: the first design", size: 6.9pt)
        v(-1.4mm)
        small-note[Java: #k(D.q10.jv) and so on.]
        part("a", m: 2)[Zhng it: hand the frame in. Write the two lines that change.
          #block(width: 100%, above: 0.5em, below: 0em, code-rows(2, gap: 5.6mm))]
      },
      {
        v(0.6mm)
        align(center, class-diagram(D.q10.diagram.rows, D.q10.diagram.boxes, links: D.q10.diagram.links, opts: (Frame: (width: 13mm), Spectacles: (width: 21mm), Lens: (width: 11mm)), gap-x: 13mm, size: 7pt))
        v(-0.4mm)
        part("b", m: 1)[Cross out the diamond that is now wrong. Draw the right one.]
        v(0.8mm)
        run(D.q10.use, title: "Python: one customer, two pairs")
        v(-1.2mm)
        part("c", m: 1)[With your constructor, these lines make #blank(w: 7mm) `Frame` and #blank(w: 7mm) `Lens` objects.]
      }))
]

#page-end()
#land(4)
#Q(11, parts: true)[
  A pencil case has #D.q11.compartments compartments, sewn in when the case was made. Pencils are put into a compartment and taken out again. Some are lent by classmates, who want them back. The diagram leaves out the members of `Pencil`, and the diamonds of both lines.
  #block(width: 100%, above: 0.7em, below: 0.3em, breakable: false,
    align(center, class-diagram(D.q11.diagram.rows, (PencilCase: D.q11.diagram.boxes.PencilCase, Compartment: D.q11.diagram.boxes.Compartment, Pencil: bare("Pencil")), links: D.q11.diagram.links, opts: (Pencil: (width: 14mm)), gap-x: 21mm, size: 6.8pt, fit: auto)))
  #part("a", m: 2)[Outline one difference between composition and aggregation, using this pencil case. #ln(2)]
  #part("b", m: 2)[Complete the class diagram: draw the correct diamond at the correct end of each line.]
  #v(0.8mm)
  #grid(columns: (1fr, 62mm), column-gutter: 5mm, align: (left + top, left + top),
    part("c", m: 3)[Construct code for the constructor of `PencilCase` and for its method `put`. Compartments are numbered from 1. Python or Java.
      #block(width: 100%, above: 0.5em, below: 0em, code-rows(8, gap: 5mm))],
    part("d", m: 1)[The case is thrown away: no name refers to the `PencilCase` object any more. State what happens to its compartments, and to a pencil that a classmate lent. #ln(2)])
]

#sec([Jio a friend], [set your own question])
Think of a thing at home with one part that was made with it, and one part that was put in later. Your friend draws the two lines of its class diagram, with the right diamond on each.
#jio-box(q-lines: 2, a-lines: 2)

#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(1)[
  An engineer opens both machines after this run: the rocket and the claw stand in `row`, two coins go into the rocket and one into the claw, #k("row.collect()") runs, and then one more coin goes into the rocket. Fill in the four values.
  #v(0.4mm)
  #grid(columns: (auto, auto, auto, 8mm, auto, auto, auto), column-gutter: 1.2mm, align: left + horizon,
    object-box("rocket", "Ride", (("coins", none),), blank: 8mm, size: 7pt), filled, object-box(none, "CoinBox", (("coins", none),), blank: 8mm, size: 7pt), [],
    object-box("claw", "Claw", (("coins", none),), blank: 8mm, size: 7pt), filled, object-box(none, "CoinBox", (("coins", none),), blank: 8mm, size: 7pt))
  #v(-0.6mm)
  One call of #k("row.collect()") ran lines of three classes, in this order: #blank(w: 14mm) #blank(w: 14mm) #blank(w: 14mm)]

#page-end()
#sec([Knock next door], [two more doors])
#K(5)[
  This week #D.d5.coins coins went into the worn-out claw, and the owner collected once, after coin #D.d5.before. On Friday the scrap dealer carries the claw off, and the last statement that names it is #k("row.remove(claw)"). Coins lost: #blank(w: 9mm) #h(2mm) One statement before that line would have saved them: #blank(w: 36mm)]
#v(0.8mm)
#K(9)[
  The filled diamond between `Machine` and `CoinBox` is a promise: every box belongs to one machine, and nothing else can reach it. Two things in the printed classes keep it: the box is made #blank(w: 34mm), and no method #blank(w: 30mm). A classmate adds #k("get_box()"), which returns the box. Python or Java complains: #h(1mm) #tick-box #h(1mm) yes #h(2mm) #tick-box #h(1mm) no. #h(1mm) So the promise is kept by #blank(w: 34mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([Every “has” is composition.], [The diamond is drawn at the part.], [A row keeps copies of its machines.], gap: 0.6em, after: 0.2em, line-gap: 7mm)
  },
  {
    sec([Lobang], [exam tips])
    [- Name the relation, then give the evidence: who makes the part, and what happens to it when the whole goes.
     - The diamond sits at the whole. Filled is composition, and hollow is aggregation.
     - In code, read the constructor. A part made there is composition. A part that comes in as a parameter is aggregation.]
  })

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B3.2.1")[Finish each sentence with *is a kind of* or *has a*. \ A claw #blank(w: 24mm) machine. \ A claw #blank(w: 24mm) coin box, although no line of `Claw` names one.]
    v(1.2mm)
    M("B3.1.4")[#k("spare = claw") runs, and then #k("row.add(spare)"). New `Claw` objects made: #blank(w: 9mm)]
    v(1.2mm)
    M("B2.2.2")[The row’s list holds the rocket, the claw and the chair, in that order. After #k("row.remove(claw)"), the chair is at index #blank(w: 9mm).]
    v(1.2mm)
    M("A3.2.2")[A database would say: one row has many machines, and each machine stands in one row. That is one-to-many. In question 3 the claw stood in two rows. Then it is #blank(w: 30mm).]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.door, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Door code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.door)]))
    v(3mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      A notice on the shutter of the mama shop: “Machines may leave the row. Coin boxes may not leave their machines. Coins may not leave without the owner. The gecko may leave at any time.”
    ]
  })

#v(1fr)
#next-door-line[Bring your hollow diamond.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#02-01 to \#02-05. The floor shows all ten.],
  side: {
    kp([Time], [three lessons and one homework])[
      + Lesson: Agak-agak, the three “Like this”, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs. Fold a real chatterbox first.
      + Lesson: Landing 4, the three doors, the letterbox.
    ]
    kp([Play it out], [before the listings])[Tape a paper cup to the wrist of two pupils: they are machines, and the cups are their coin boxes. A third pupil is the row and links arms with both. Paper clips are coins. One machine walks off to another row. Ask what went with it. Then ask the row to hand over a cup without its machine.]
    kp([Two speeds], [same flat])[*More time:* draw the objects of question 3 as boxes and arrows, and count the arrows that end at the claw. \ *Flying:* give #k("Row.add()") a rule of at most four machines. Does the getter of question 4 get round the rule?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
