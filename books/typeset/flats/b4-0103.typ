// Blk 6 #03-03: singly, doubly and circular linked lists. Its plan is blueprint/maps/b4-0103.json. Its listings, the
// numbers beside their lines and its drawings come from code/make_b4_0103_data.py, which runs the printed code.
#import "../flat.typ": *
#import "../lists.typ": linked
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B4.1.3")
#let D = json("../gen/b4-0103.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// the end of a table row that earns a mark: the mark, with a record for the build
#let row-mark(n) = [#plan((t: "m", m: n))#marks(n)]
// a table with a ruled head, for answers. A letter in front of a row belongs to its first cell
#let ruled(cols, heads, rows, row-h: 5.8mm, aligns: auto) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()),
  align: (x, y) => (if aligns != auto { aligns.at(x) } else if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// the same listing in the two languages, side by side
#let pair(name, title, python: none, java: none, size: 7.6pt, widths: (1fr, 1fr), gap: 4mm) = block(width: 100%, above: 0.7em, below: 0.6em, breakable: false,
  grid(columns: widths, column-gutter: gap, align: (left + top, left + top),
    { listing(D.py.at(name), lang: "python", title: "Python: " + title, size: size, tags: D.tags.py.at(name, default: (:))); python },
    { listing(D.jv.at(name), lang: "java", title: "Java: " + title, size: size, tags: D.tags.jv.at(name, default: (:))); java }))
// lined paper for code, with numbers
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
// a part with its lined paper beside it: the letter, the words, the paper, and the mark in the margin
#let part-beside(l, m, width, body, paper) = block(above: 0.75em, below: 0.5em, width: 100%, breakable: false,
  grid(columns: (6mm, 1fr, width, 0pt), column-gutter: (0mm, 4mm, 0mm), align: (left + top, left + top, left + top, right + bottom),
    [(#l)], [#plan((t: "m", m: m))#body], paper, move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// one kind of list in the worked example: what it is on the left, its drawing on the right. In the drawing, between Canberra
// and the right edge, stands the count of references that are different
#let kind-row(name, pic, body) = block(width: 100%, above: 1.05em, below: 1.05em, breakable: false,
  grid(columns: (43mm, 1fr), column-gutter: 3mm, align: (left + horizon, right + horizon),
    {
      set par(leading: 0.5em)
      set text(size: 9.1pt)
      block(below: 1.1mm, cond(upper(name), weight: 700, size: 8pt, fill: c.deep, track: 0.06em))
      body
    },
    box({
      linked(pic)
      place(top + left, dx: 74mm, dy: 14.9mm, grid(columns: 2, column-gutter: 1.6mm, align: horizon,
        text(size: 17pt, weight: 700, fill: c.deep)[#pic.changed],
        { set par(leading: 0.34em); text(size: 8pt)[references \ are different] }))
    })))

#let pages = flat-pages[
#opener(
  before: (("B4.1.2", [what a linked list costs]), ("B3.1.4", [classes and objects]), ("B2.3.3", [loops])),
  story: [The site has an image viewer and a shared telescope, in lesson B4.1.3.],
  agak: [On 2 November 2019 Canberra station opened between Sembawang and Yishun, on a line that was already running. Suppose that every platform has one sign, with the name of the next station. Trains run both ways, so a station has two platforms.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after the three facts.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 2.2mm, align: (left + bottom, right + bottom),
        [(a) Signs on the whole line that are new or changed that day:], blank(w: 14mm),
        [(b) The same, if trains ran one way only:], blank(w: 14mm),
        grid.cell(colspan: 2, align: left + bottom)[(c) On a ring line you have seen every station when #blank(w: 34mm)])
    })])

#sec([Like this], [one new station, three kinds of list], note: [The nodes are the stations, and not the trains.])
A train line is a linked list: each station knows the next one, and perhaps the one before. Our line is Sembawang, Yishun, Khatib. Then Canberra goes in after Sembawang. The arrows with numbers are new.
#kind-row([Singly linked], D.worked.singly)[Each node has `next`. A walk goes one way, from `head` to #k("None"). (Java says #k("null").)]
#kind-row([Doubly linked], D.worked.doubly)[Each node has `next`, and `prev` for the node before. A walk can go both ways, from `head` or from `tail`. Arrows 1 and 4 are `prev`.]
#kind-row([Circular, a ring], D.worked.ring)[The last node leads to the first. This ring is singly linked, and the track from Khatib back is made up. A real ring comes in question 6.]
*How to count.* Count every reference that is different afterwards: `next`, `prev`, `head` and `tail`. A new node arrives with #k("None") in its own references. From here on, a reference that holds #k("None") is not drawn.

*Your turn.* Sembawang was NS11 and Yishun NS13 already, so the number 12 was free. Suppose that it had not been free, as in an array with no gaps. Then every station from Yishun (NS13) to the end of the line (NS28) would have moved up by one: #blank(w: 12mm) stations. A linked list has no such numbers: only neighbours change.

#page-end()
#sec([Like this], [the same insert in code], note: [The numbers are those of the new arrows.])
A list is an object too, and these methods stand in its class. A singly linked list has `head`, and sometimes `tail`. A doubly linked list and a ring have both. In an empty list they hold #k("None"). Java writes `insertAfter` for `insert_after`, and #k("null") for #k("None").
#pair("node", "a node", python: {
  v(-1mm)
  set text(size: 9.4pt)
  [One class `Node` serves all three. A ring may be singly or doubly linked. Ours is singly linked, and does not use `prev`.]
})
#pair("insert_singly", "insert, singly linked")
#pair("insert_doubly", "insert, doubly linked")
#pair("walk", "a walk that prints every node")
This walk is for lists that end. A search is the same walk, and looks at #k("here.data") at each node. A ring inserts like the singly linked list. If a list has `tail`, it moves when the new node is the last.

*In the exam* a ring is a *circular linked list*, a walk is a *traversal*, taking a node out is a *deletion*, and a reference is also called a *pointer*.

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Only neighbours change.], [An insert or a removal changes the nodes beside that place, and no others. At an end, look at `head` and `tail` as well.]),
    ([Fill in the new node first.], [Set the references of the new node before you change the old ones. If not, you can lose the rest of the list.]),
    ([Know where to stop.], [In a list that ends, a walk stops at #k("None"). In a ring no `next` is #k("None"): the walk stops when it is back at `head`.]),
  ).map(((a, b)) => block(width: 100%, height: 23.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))
*Back to your guesses.* A sign is a reference to the next station. Of my three guesses, #blank(w: 8mm) were right.

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing changes a little more. A mark needs every blank of its row or part.])
#land(1)
#Q(1, parts: true)[
  A new station is planned on this line: NS6, between Yew Tee (NS5) and Kranji (NS7). Our list is Yew Tee, Kranji, Marsiling. The call is #k("insert_after(before, \"NS6\")"). Here `before` is Yew Tee.
  #part("a", m: 1)[Only #k("node = Node(\"NS6\")") has run. A walk prints #blank(w: 72mm)]
  Now the other lines run. Write what each one sets. An example: #k("node.prev = before") sets `prev` of NS6, which then holds the node of Yew Tee.
  #block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 42mm, 42mm, 9mm), ([the line], [it sets], [which then holds the node of], []),
      (([(b)], [singly:], "node.next = before.next"), ([(c)], [singly:], "before.next = node"), ([(d)], [doubly:], "after.prev = node")).map(((l, kind, row)) =>
        ([#l #h(1mm) #kind #k(row)], [], [], row-mark(1))).flatten(), row-h: 6.3mm)
  })
  #part("e", m: 1)[A new node arrives with #k("None") in its references. New nodes made: #h(1mm) singly #blank(w: 9mm) #h(1mm) doubly #blank(w: 9mm) \ References that are different afterwards: #h(1mm) singly #blank(w: 9mm) #h(1mm) doubly #blank(w: 9mm)]
]
#Q(2, parts: true)[
  The list is Admiralty, Sembawang, Canberra, Yishun, Khatib. Yishun must be taken out. The program holds a reference to the node of Yishun and nothing else, not even `head`. It first has to reach the node before Yishun. Can it? If so, how many references does it follow to get there?
  #block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 34mm, 54mm, 9mm), ([the list], [yes or no], [references followed (or none)], []),
      ([(a) #h(1mm) singly linked], [(b) #h(1mm) doubly linked], [(c) #h(1mm) a ring, singly linked]).map(x => (x, [], [], row-mark(1))).flatten(), row-h: 6.3mm)
  })
  #part("d", m: 1)[Now the program has `head` as well. It takes Yishun out of the doubly linked list, and two references are different: `next` of #blank(w: 24mm) now holds the node of #blank(w: 24mm), and `prev` of #blank(w: 24mm) holds the node of #blank(w: 24mm).]
]
#Q(3, parts: true)[
  The gecko has written an insert for the doubly linked list of Sembawang, Yishun and Khatib. It puts Canberra in after Sembawang.
  #block(width: 100%, above: 0.6em, below: 0.6em, breakable: false,
    grid(columns: (47mm, 59mm, 1fr), column-gutter: (3mm, 4mm), align: left + top,
      listing(D.py.gecko, lang: "python", title: "Python: the body", size: 7.2pt),
      listing(D.jv.gecko, lang: "java", title: "Java: the body", size: 7.2pt),
      {
        set par(leading: 0.55em)
        text(size: 9.4pt)[Write S, C, Y and K for the four stations.]
        part("a", m: 1)[A walk from `head` along `next` prints #blank(w: 27mm)]
        part("b", m: 1)[A walk from `tail` along `prev` prints #blank(w: 27mm)]
      }))
  #grid(columns: (1fr, 74mm), column-gutter: 4mm, align: (left + top, left + horizon),
    {
      part("c")[Write the lines that the gecko left out: two in Python, or three in Java. #h(1fr) #row-mark(1)]
      part("d")[In one case the gecko’s code is right: a new station after the #blank(w: 20mm) one. #h(1fr) #row-mark(1)]
    },
    { v(1mm); code-rows(3) })
]

#page-end()
#land(2)
#Q(4, parts: true)[
  Now every insert is right. Count every reference that is different afterwards, `head` and `tail` too. The singly linked list keeps no `tail`. A new node arrives with #k("None") in its own references.
  #block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 34mm, 34mm, 9mm), ([where it goes], [singly linked], [doubly linked], []),
      ([(a) #h(1mm) at the front of a list of three], [(b) #h(1mm) between two stations], [(c) #h(1mm) at the end of a list of three], [(d) #h(1mm) into an empty list]).map(x => (x, [], [], row-mark(1))).flatten(), row-h: 6.3mm)
  })
]
#Q(5, parts: true)[
  This body finds a station in a singly linked list, and does nothing with it. Turn it into #k("remove(data)"), which takes the station out. The list keeps `head` only.
  #pair("find", "the body of the method", size: 7.2pt)
  #part("a", m: 1)[The one line for place (a): #blank(w: 60mm)]
  #part-beside("b", 2, 88mm)[Write the lines for place (b). They must work for every station, and change one reference each time.][#code-rows(5)]
  #part("c", m: 1)[The list is Sembawang, Canberra, Yishun, and `gone` is the node of Canberra. After #k("remove(\"Canberra\")"), #k("gone.data") is #blank(w: 24mm) and #k("gone.next") is #blank(w: 30mm)]
]
#Q(6, parts: true)[
  Since #D.q6.day the Circle Line has been a ring: three new stations closed the gap between HarbourFront and Marina Bay. Our model keeps six stations, and leaves out the others and the branch. Before that day it is a singly linked list of three, which starts at Marina Bay.
  #align(center, block(above: 0.8em, below: 0.7em, linked(D.q6.pic)))
  #part("a", m: 1)[After HarbourFront come Keppel, Cantonment and Prince Edward Road. Draw the new `next` arrows.]
  #part("b", m: 1)[`next` references that are different, if a new node arrives with #k("None"): #blank(w: 12mm)]
  #part("c", m: 1)[If the list is doubly linked before and after, `next` and `prev` together: #blank(w: 12mm)]
]

#page-end()
#Q(7, parts: true)[
  A walk through the ring of question 6, with its six stations. `head` is Marina Bay and `tail` is Prince Edward Road. The test of the loop is covered.
  #pair("ring_walk", "a walk through a ring", size: 7.2pt)
  How many lines does it print with each of these tests? Write a number, or “no end”.
  #block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 50mm, 34mm, 9mm), ([the test in Python], [the test in Java], [lines printed], []),
      D.q7.tests.enumerate().map(((i, (p, j))) => ([(#("a", "b", "c").at(i)) #h(1mm) #k(p)], k(j), [], row-mark(1))).flatten(), row-h: 6.3mm, aligns: (left, left, center, center))
  })
  #part("d", m: 1)[A classmate takes line 1 out, starts with #k("here = self.head"), and keeps test (c). \ Now it prints #blank(w: 10mm) lines. Why? #blank(w: 102mm)]
]
#Q(8, parts: true)[
  A new ring line opens one station at a time. At first its list is empty.
  #pair("add_end", "add at the end of a ring", size: 7.2pt)
  #part("a", m: 1)[#k("add_end(\"Bishan\")") runs. Now `next` of Bishan holds the node of #blank(w: 30mm)]
  #part("b", m: 1)[Then #k("add_end(\"Keppel\")") runs. Count every reference that is different from the end of part (a), `head` and `tail` too. A new node arrives with #k("None"). #blank(w: 12mm)]
  #part("c", m: 1)[Go back to the end of part (a), and take the only station out. \ Now `head` holds #blank(w: 24mm) and `tail` holds #blank(w: 24mm)]
]
#Q(9, parts: true)[
  In this doubly linked list one reference is wrong. The boxes stand in the right order. A walk from `head` along `next` prints #D.q9.walks.next.join([, ]). A walk from `tail` along `prev` prints #D.q9.walks.prev.join([, ]).
  #align(center, block(above: 0.5em, below: 0.4em, linked(D.q9.pic)))
  #part("a", m: 1)[Above the boxes, draw every `next` arrow that the first walk follows.]
  #part("b", m: 1)[Below the boxes, draw every `prev` arrow that the second walk follows.]
  #part("c", m: 1)[The wrong reference is `next` of #blank(w: 26mm). \ Neither walk shows what `next` of #blank(w: 26mm) holds.]
]

#page-end()
#land(3)
#Q(10, parts: true)[
  Java, Python and Linux each keep a doubly linked list inside.
  #part("a", m: 1)[Java’s `LinkedHashMap` finds an entry by its key, with no walk. A doubly linked list through all the entries keeps them in the order in which they came. Now an entry in the middle is taken out. Why is a doubly linked list a better choice here than a singly linked one? #lines(2, gap: 6.8mm)]
  #part("b", m: 1)[Python’s `OrderedDict` can move an entry to the end. Suppose that it holds a, b, c, d, e in a doubly linked list like ours. After #k("move_to_end(\"b\")") the order is #blank(w: 34mm), and #blank(w: 10mm) references are different, `head` and `tail` counted too.]
  #part("c", m: 1)[In Linux the list is a ring as well. One extra node, which holds no item, is always in it, between the last item and the first. From there the program follows one reference, its #blank(w: 18mm), to the last item. In an empty list, the `next` of the extra node holds #blank(w: 40mm)]
]
#Q(11, parts: true)[
  Tick one kind for each job: the one that has all the references the job needs, and no others. Every list keeps `head` and `tail`.
  #block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
    set text(size: 9.4pt)
    set par(leading: 0.5em)
    ruled((1fr, 14mm, 14mm, 17mm, 17mm, 9mm), ([the job], [singly linked], [doubly linked], [ring, singly linked], [ring, doubly linked], []),
      ([(a) A recipe has a first and a last page. The cook goes to the next page, or to the one before.],
       [(b) Quiz teams sit in a circle. The microphone always goes to the team on the left, round after round.],
       [(c) A kitchen cooks its orders in the order in which they came. New ones go in at the end.],
       [(d) The knob of a washing machine turns both ways without end, through 12 programmes.]).map(x => (x, tick-box, tick-box, tick-box, tick-box, row-mark(1))).flatten(), row-h: 9.6mm)
  })
]
#Q(12, parts: true)[
  A watchmaker asks at which place in the list a watch stands. Fill in the three gaps in the Java.
  #pair("place_of", "where does it stand?", size: 7.2pt)
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    table(columns: (0.8fr, 1.2fr, 1.7fr), rows: (auto, 8mm), align: (x, y) => (if y == 0 { left } else { right }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if x > 0 { 0.6pt + rule-grey } else { none }),
      ..thead([(a) the gap in line 1], [(b) the gap in line 4], [(c) the gap in line 5]), ..(row-mark(1),) * 3))
]

#sec([Relak one corner], [a joke])
On the platform of a ring line: “Last station: see first station. First station: see last station.”

#page-end()
#Q(13, parts: true)[
  The watchmaker keeps the watches to mend in a singly linked list with `head` and `tail`. A new one goes in at the end, and `take_front` takes the first one out. The list is empty before T5, the watch with tag 5, goes in. What do `head` and `tail` hold after each event, from top to bottom?
  #block(width: 100%, above: 0.6em, below: 0em, breakable: false,
    grid(columns: (54mm, 51mm, 1fr), column-gutter: (2.6mm, 3.4mm), align: left + top,
      listing(D.py.take_front, lang: "python", title: "Python", size: 7.2pt),
      listing(D.jv.take_front, lang: "java", title: "Java", size: 7.2pt),
      {
        set text(size: 9pt)
        ruled((1fr, 9.5mm, 9.5mm, 6.4mm), ([the event], [`head`], [`tail`], []),
          ([T5 goes in], [T5], [T5], [],
           [(a) T2 goes in], [], [], row-mark(1),
           [(b) #k("take_front")], [], [], row-mark(1),
           [(c) #k("take_front")], [], [], row-mark(1)), row-h: 7.2mm)
      }))
]
#land(4)
#Q(14, parts: true)[
  The audio guide of a museum keeps its exhibits in a doubly linked list with `head` and `tail`, in the order of the tour. `data` is the label of an exhibit. Visitors press “next” or “back”.
  #align(center, block(above: 0.9em, below: 0.9em, linked(D.q14.pic)))
  #part("a", m: 1)[Suppose that no node had `prev`, and that the program held only `head` and the present node. State how it would find the exhibit for “back”. #lines(1)]
  #part("b", m: 2)[For one month exhibit 90 is shown between 14 and 17. Change the diagram: cross out the arrows that are no longer right, and draw the new ones. One mark for `next`, one for `prev`.]
  #part("c", m: 4)[After the month, exhibit 90 leaves. Construct, in Python or Java, the body of #k("remove(node)") for this list. The node that leaves can stand anywhere.
    #v(0.5mm)
    #grid(columns: (1fr, 1fr), column-gutter: 3mm, code-rows(5), code-rows(5, first: 6))]
  #part("d", m: 3)[The museum thinks of making the list circular: “next” leads from the last exhibit to the first, and “back” from the first to the last. Evaluate this plan, with a reason for it, a reason against it and your judgement. #lines(4, gap: 6.8mm)]
]

#sec([Lobang], [exam tips])
- Draw before you write: the boxes first, then every arrow that changes.
- Name the node and the reference: “the `next` of the new node”. “The pointer changes” earns nothing.
- With a ring, always say how the walk stops.

#page-end()
#sec([Knock next door], [other points of view], note: [The same lists look different from each flat. Knock on at least two doors.])
#K(2, gap: 0mm)[
  For our doubly linked list, #k("insert_before(node, data)") is one line that calls `insert_after`.
][Write the line: #blank(w: 100mm) \ The node for which this line fails, and why: #blank(w: 64mm)]
#K(3, gap: 0.4mm)[
  Your `remove` of question 5 works for a station in the middle. Find three other kinds of case to test.
][#ruled((9mm, 1fr, 34mm, 42mm), ([], [a small list], [take out], [a walk prints]), ([1], [], [], [], [2], [], [], [], [3], [], [], []), row-h: 5.8mm)]
#K(5, gap: 0mm)[
  A list has 1,000,000 nodes, and a reference takes 8 bytes. The program holds the last node, and wants the one before it.
][Bytes for `prev`, in all nodes together: #blank(w: 40mm) \ References followed: along `prev` #blank(w: 14mm), or from the first node along `next` #blank(w: 24mm)]
#K(10, gap: 0mm)[
  “Describe how to insert a node between two nodes of a doubly linked list. [4]” Each reference set right earns one mark. An answer: “Set `next` of the new node to the node after it, and its `prev` to the node before it. Then set `next` of the node before it to the new node.”
][Marks that this answer earns: #blank(w: 10mm) #h(2mm) Missing, if anything: #blank(w: 50mm)]

#sec([Letterbox], [mail from other flats])
#M("B2.3.3")[In a ring of n nodes, `here` starts at `head`. A loop runs n times: print #k("here.data"), then follow `next`. Each node is printed #blank(w: 12mm) time(s), and `here` ends at the #blank(w: 26mm) node.]
#M("B3.1.4")[A walk runs #k("here = here.next") five times. References inside the nodes that it changes: #blank(w: 10mm)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Write a true one under it.])
#chute([A doubly linked list is made of two lists.], [In a ring, the last node holds no reference.], [Taking a node out empties it.], gap: 0.5em, after: 0.1em, line-gap: 6.2mm)

#sec([Double confirm], [before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm, align: (left + horizon, left + horizon),
  grid(columns: (auto, auto, 1fr), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
    window(F.no, w: 18mm, h: 13mm), chop(F.code, r: 11mm),
    text(size: 9pt)[#tick-box #h(0.6mm) Marked on the site. \ *Colour your window*, then get the chop. \ Date #blank(w: 24mm)]),
  can-table(inset-y: 2.3pt))
#v(1fr)
#next-door-line[Bring a list that forks.]
]

#let key = keyplan(
  doors-note: [The other six open along this level.],
  // fourteen questions and ten wrong ideas leave no room for the table of forms: the lesson plan stands in its place
  coverage: false,
  first: kp([Time], [four lessons and one homework])[
    + Lesson 1: the guesses, Play it out, both examples and the facts. Then question 1, line by line on the board.
    + Lesson 2: questions 2 to 5. The learners run their `remove`.
    + Lesson 3: questions 6 to 9, door \#02 and Jio a friend.
    + Lesson 4: questions 10 to 13 in pairs, 14 against the clock.
    + Homework: three doors, the letters and the chute, marked on the site.
  ],
  side: {
    kp([Play it out], [before the worked example])[Four pupils are stations, and each points with the right hand at the next one. A fifth opens as a new station: the class counts the hands that move. Then each points back with the left hand too. At the end the last one points at the first, a pupil walks along the hands, and the class calls out when to stop.]
    kp([Jio a friend], [set your own question])[In the exercise book: draw a doubly linked list of four or five stations, and leave one reference wrong. Write down what a walk prints each way. Your friend draws the arrows from the two walks, and finds the wrong one.]
    kp([Two speeds], [same flat])[*More time:* in question 4, draw the list before and after for each row. \ *Flying:* write `remove` for the ring of question 8, and test it on a ring of one station.]
  },
  foot: text(size: 8pt)[*Sources for the facts:* Ministry of Transport (Canberra, 1 November 2019) #h(1pt)·#h(1pt) Land Transport Authority (Canberra, 2019; station NS6, January 2025; Circle Line, 2026) #h(1pt)·#h(1pt) Land Transport Guru, North South Line #h(1pt)·#h(1pt) Java SE 21 API, `LinkedHashMap` #h(1pt)·#h(1pt) Python documentation, collections #h(1pt)·#h(1pt) CPython source, `odictobject.c` #h(1pt)·#h(1pt) Linux kernel documentation, Linked Lists])
