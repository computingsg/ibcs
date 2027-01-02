// B4.1.4, binary search trees. Its plan is blueprint/maps/b4-0104.json, and its listings and trees come from
// code/make_b4_0104_data.py, which runs the printed code in both languages. typeset/trees.typ draws the trees.
#import "../flat.typ": *
#import "../trees.typ": small-tree, tree, tree-area
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B4.1.4")
#let D = json("../gen/b4-0104.json")
#let c = F.colour
#let W = D.worked

#let k(s) = box(raw(s))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a list of keys as a line of text
#let keys(list) = list.map(str).join(", ")
#let keys-and(list) = list.map(str).join(", ", last: " and ")
// a table with a ruled head. With m, every row that the learner fills earns m marks, and they stand in the margin
#let ruled(cols, heads, rows, row-h: 5.8mm, lefts: (0,), m: none, size: 9.4pt) = block(width: 100%, above: 0.55em, below: 0.35em, breakable: false, {
  set text(size: size)
  set par(leading: 0.5em)
  table(columns: cols, rows: (auto,) + if type(row-h) == array { row-h } else { (row-h,) * rows.len() }, align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead(..heads),
    ..rows.map(row => row.enumerate().map(((j, cell)) => if m != none and j == row.len() - 1 {
      [#plan((t: "m", m: m))#cell#place(right + horizon, dx: 9mm + 3.4pt, marks(m))]
    } else { cell })).flatten())
})
// the letter of a part that is a row of a table
#let row(l, body) = grid(columns: (6mm, 1fr), [(#l)], body)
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
#let way-name(name) = cond(upper(name), weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
// wrong sentences to cross out, each with room for the true one beside it
#let chute-rows(..sentences) = block(width: 100%, above: 0.4em, below: 0.4em, grid(columns: (8mm, auto, 1fr), rows: 7.2mm, column-gutter: (0mm, 4mm), align: left + horizon,
  ..sentences.pos().map(x => (
    box(width: 5.2mm, height: 5.2mm, stroke: 0.8pt + ink, radius: 1pt, align(center + horizon, polygon(fill: ink, (0mm, 0mm), (3mm, 0mm), (2.2mm, 2.6mm), (0.8mm, 2.6mm)))),
    text(weight: 500, x),
    align(bottom, line(length: 100%, stroke: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt)))))).flatten()))
// a fact of the three that must be known
#let fact(h, a, b) = block(width: 100%, height: h, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]

#assert(W.first == (38, 24, 65, 30, 50, 81) and W.comes == 57 and W.way == (38, 65, 50) and W.height == 3, message: "the worked example: 57 comes in, after three nodes")
#assert((W.leaf.key, W.one.key, W.two.key) == (81, 50, 38) and W.one.moved == (57,) and W.two.moved == (50, 57), message: "the worked example: 81, 50 and 38 go out, and 57 moves up twice")
#assert(D.q1.order == (65, 50, 81, 24, 57, 38, 30) and D.q3.len() == 7 and D.q5.len() == 9 and D.q9.order == (20, 35, 46, 52, 64, 77, 90), message: "the keys of questions 1, 3, 5 and 9")
#assert(D.q6.first().key == 52 and D.q6.len() == 6 and D.q8.walk.len() == 6 and D.q13.len() == 4 and D.q14.order == (18, 7, 26, 11, 22, 3, 24), message: "the keys of questions 6, 8, 13 and 14")

#let pages = flat-pages[
#opener(
  before: (("B2.4.2", [linear and binary search]), ("B2.4.5", [tracing recursive algorithms]), ("B4.1.3", [linked lists])),
  story: [The site has a lab for search trees, in lesson B4.1.4.],
  agak: [The Design and Technology workshop of a school keeps its leftover strips of wood in a rack. A program holds the length of each strip in a *tree*. It looks at one strip, goes left or right, and looks at the next one below. Suppose that the rack holds 1,000 strips, all of different lengths.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      way-name([Your guesses])
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 9.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 2.8mm, align: (left + bottom, right + bottom),
        [(a) Strips that one search looks at, at most, in the best tree], blank(w: 16mm),
        [(b) The same, in the worst tree], blank(w: 16mm),
        grid.cell(colspan: 2)[(c) The tree is good or bad because of #box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))])
    })])

#sec([Like this], [the shortest strip that is long enough], note: [Each node is a strip. The tree is in the program, not in the rack.])
For every job the program finds the shortest strip that is long enough. It is cut, and the rest goes back with its new length, so the keys come and go all day. A *key* is a length in whole centimetres, and no two are equal.
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    v(1mm)
    tree(W.tree, rise: 10mm, way: W.way, new: (W.comes,), words: W.words)
  },
  {
    set text(size: 9.8pt)
    set par(leading: 0.56em)
    [*The rule.* Every key in the left part of a node is smaller than the key of the node. Every key in its right part is larger.

    #way-name([One comes in]) #h(2pt) The strips came in as #keys(W.first). Now #W.comes comes in. The program starts at the root. It goes left if #W.comes is smaller, and right if #W.comes is larger. Where there is no child on that side, #W.comes goes in. *The program looks at 3 nodes: #keys-and(W.way).*]
  })
#v(-0.5mm)
#way-name([One goes out]) #h(2pt) #text(size: 8.6pt, fill: soft-ink)[Each time from the tree with #W.comes. The first two drawings show it from #W.part.first().key down.]
#v(-1mm)
#{
  set text(size: 9.6pt)
  set par(leading: 0.53em)
  grid(columns: (45mm, 42mm, 1fr), column-gutter: 7mm, align: left + top,
    {
      box(height: 21mm, tree(W.leaf.tree, step: 9.5mm, rise: 7.6mm, h: 5.8mm, size: 8.4pt, gone: (W.leaf.key,)))
      [\ *A leaf* (#W.leaf.key) has no child. It just goes.]
    },
    {
      box(height: 21mm, tree(W.one.tree, step: 9.5mm, rise: 7.6mm, h: 5.8mm, size: 8.4pt, new: W.one.moved))
      [\ *One child* (#W.one.key): the child, #W.one.moved.first(), moves up into its place.]
    },
    {
      box(height: 21mm, tree(W.two.tree, step: 9.5mm, rise: 7.6mm, h: 5.8mm, size: 8.4pt, new: W.two.moved))
      [\ *Two children* (#W.two.key): the smallest key in its right part, here #W.two.heir, takes its place. The old node of #W.two.heir goes out, so #W.one.moved.first() moves up.]
    })
}
#grid(columns: (1fr, 1fr), column-gutter: 7mm, align: left + top,
  [#set text(size: 9.6pt); #set par(leading: 0.53em); #way-name([Three walks]) #h(2pt) A walk *in order* goes through the left part of a node, prints the key of the node, and goes through its right part. A *pre-order* walk prints the key before both parts, a *post-order* walk after both. The code is in question 4.],
  [#set text(size: 9.6pt); #set par(leading: 0.53em); #way-name([Words]) #h(2pt) The *root* is the node at the top. A *leaf* has no child. *Height* is the number of links on the longest way down: #W.height in the tree with #W.comes. A search counts every node that it looks at, the root included. A low tree has a small height.])
#tint-note([Your turn])[Now 20 comes into the tree with #W.comes. It goes in as the #blank(w: 13mm) child of #blank(w: 9mm), and the program looks at #blank(w: 8mm) nodes on the way.]

#page-end()
#sec([Like this], [the same tree in code], note: [Search and insert go one way down, with a loop.])
These methods stand in the class `Tree`. It holds one reference, #k("root"), and an empty tree holds #k("None") there.
#let side-note(body) = block(above: 1.6mm, below: 0mm, inset: (x: 1mm), small-note(body))
#grid(columns: (1fr, 1fr), column-gutter: 5mm, row-gutter: 5mm, align: left + top,
  {
    listing(D.py.node, lang: "python", title: "Python: a node", size: 7.6pt)
    side-note[A node holds #k("None") on a side with no child. Java says #k("null"), and sets it by itself.]
  },
  listing(D.jv.node, lang: "java", title: "Java: a node", size: 7.6pt),
  {
    listing(D.py.search, lang: "python", title: "Python: search", size: 7.6pt)
    side-note[*In the exam* a walk in order is an *in-order traversal*, a left part is a *left subtree*, and taking a node out is a *deletion*. A tree is *balanced* if the two parts of every node have nearly the same height.]
  },
  listing(D.jv.search, lang: "java", title: "Java: search", size: 7.6pt),
  {
    listing(D.py.insert, lang: "python", title: "Python: insert", size: 7.6pt, tags: ("5": 1, "11": 2))
    side-note(grid(columns: (5mm, 1fr), row-gutter: 1.2mm, align: left + top,
      goal(1), [#k("parent") stays one step behind #k("here").],
      goal(2), [The place is found: #k("here") is #k("None"). The new node goes below #k("parent"), or it is the root of a tree that was empty.]))
  },
  listing(D.jv.insert, lang: "java", title: "Java: insert", size: 7.6pt, tags: ("5": 1, "13": 2)))

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  fact(22mm)[The rule is for the whole part.][Not only the left child: every key in the left part is smaller than the key of the node.],
  fact(22mm)[One way down.][Search and insert look at no more than one node on each row, and never come back up.],
  fact(22mm)[Two children?][The smallest key in the right part takes the place of the node that goes.])

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing changes a little more. A mark needs every blank of its row or part.])
#land(1)
#Q(1, parts: true)[
  The seven strips of the worked example now go into an empty tree as #keys(D.q1.order).
  #part("a", m: 2)[Draw the tree. Each dotted line is a row: you need not fill them all. One mark for 50, 81 and 24, one for 57, 38 and 30.]
  #grid(columns: (92mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    tree-area(6, root: D.q1.order.first(), rise: 7.4mm),
    {
      part("b", m: 1)[30 comes in. Write the nodes that the program looks at, the first one first: \ #blank(w: 50mm)]
      part("c", m: 1)[Height (links on the longest way down): it was #W.height in the worked example. Here it is #blank(w: 10mm)]
    })
]
#Q(2, parts: true)[
  Both trees hold the strips 20, 35, 44, 58 and 70. How many nodes does each search look at? Count the root, and the node that it finds.
  #block(above: 0.8em, below: 0em, width: 100%, grid(columns: (auto, auto, 1fr), column-gutter: 5mm, align: (left + top, left + top, left + top),
    { way-name([Tree A]); v(-1.6mm); tree(D.q2.a, step: 8.4mm, rise: 8mm, h: 6mm, size: 8.6pt) },
    { way-name([Tree B]); v(-1.6mm); tree(D.q2.b, step: 8.4mm, rise: 8mm, h: 6mm, size: 8.6pt) },
    ruled((1fr, 14mm, 14mm), ([the search], [in tree A], [in tree B]), m: 1, row-h: 8.4mm,
      ((row("a")[for 44], [], []), (row("b")[for 70], [], []), (row("c")[for 50, which is not in the tree], [], [])))))
]
#Q(3, parts: true)[
  The gecko has put one strip into this tree by hand, without #k("insert"). Every left child is smaller than its parent, and every right child is larger. Yet there is one strip that #k("search") cannot find.
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    { v(1mm); tree(D.q3, step: 10mm) },
    {
      part("a", m: 1)[The strip that cannot be found: #blank(w: 14mm)]
      part("b", m: 1)[The nodes that the search for it looks at, the first one first: #blank(w: 40mm)]
    }))
  #part("c", m: 1)[By hand the strip is taken out. Then it comes in again with #k("insert"). \ Now it is the #blank(w: 16mm) child of #blank(w: 12mm)]
  #part("d", m: 1)[The gecko compares each child with its parent only. In the tree as it is drawn, with which other node should it compare this strip, and why? #lines(1, gap: 6.6mm)]
]
#sec([Lobang], [exam tips])
- Draw the keys one by one. A new node is always a leaf: move nothing that is already there.
- If a node with two children goes out, write down which key takes its place.
- “It is faster” earns nothing. Say how many nodes a search looks at, and in which tree.

#page-end()
#land(2)
#Q(4, parts: true)[
  The line #k("print(here.key)"), in Java #k("System.out.println(here.key);"), goes into this method once: at place 1, 2 or 3. The walk starts at the root. What does it print?
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (59mm, 53mm, 1fr), column-gutter: 2.5mm, align: (left + top, left + top, center + horizon),
    listing(D.py.walk, lang: "python", title: "Python", size: 7.2pt),
    listing(D.jv.walk, lang: "java", title: "Java", size: 7.2pt),
    tree(D.q4, step: 7.2mm, rise: 8.8mm, h: 6mm, size: 8.4pt)))
  #part("a", m: 1)[The line stands at place 2: #blank(w: 78mm)]
  #part("b", m: 1)[The line stands at place 1: #blank(w: 78mm)]
  #part("c", m: 1)[The line stands at place 3: #blank(w: 78mm)]
]
#Q(5, parts: true)[
  Each time, one strip goes out by the rules of the worked example. Then start again from the tree as it is drawn here. Write “none” for a side with no child.
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    { v(3mm); tree(D.q5, step: 8.6mm, rise: 11mm) },
    {
      part("a", m: 1)[19 goes out. The children of 27 are now: \ left #blank(w: 14mm) right #blank(w: 14mm)]
      part("b", m: 1)[68 goes out. In its place now stands #blank(w: 10mm), \ with the children: left #blank(w: 12mm) right #blank(w: 12mm)]
      part("c", m: 1)[27 goes out. In its place now stands #blank(w: 10mm), \ with the children: left #blank(w: 12mm) right #blank(w: 12mm)]
      part("d", m: 1)[50 goes out. In its place now stands #blank(w: 10mm), \ with the children: left #blank(w: 12mm) right #blank(w: 12mm)]
    }))
]
#Q(6, parts: true)[
  A job needs 60 cm. The program takes out the shortest strip that is long enough. The strip is cut, and the rest comes in again as a new strip. Ignore the width of the saw cut.
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    { v(2mm); tree(D.q6, step: 7.8mm, rise: 8.8mm, h: 6mm, size: 8.4pt) },
    {
      part("a", m: 1)[The strip is #blank(w: 12mm) cm long, and the rest is #blank(w: 12mm) cm.]
      part("b", m: 1)[The strip goes out. In its place in the tree now stands #blank(w: 12mm)]
      part("c", m: 1)[The rest comes in as the #blank(w: 16mm) child of #blank(w: 12mm)]
      part("d", m: 1)[Then a walk in order prints #blank(w: 54mm)]
    }))
]
#sec([Relak one corner], [a joke])
#block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 6pt), [Found in the workshop: a tree with its root at the top and its leaves at the bottom. Will the computing class please collect it.])

#page-end()
#Q(7, parts: true)[
  #k("search") wants the exact length. A job wants the shortest strip that is long enough. Finish #k("long_enough(need)"), which returns the node of that strip. (Java: #k("longEnough").) In #k("best") it keeps the best node so far.
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (1fr, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.py.long_enough, lang: "python", title: "Python: the body of the method", size: 7.2pt),
    listing(D.jv.long_enough, lang: "java", title: "Java: the body of the method", size: 7.2pt)))
  #part("a", m: 1)[The one line for place (a): #blank(w: 60mm)]
  #part("b", m: 1)[The two lines for place (b), in the right order: #block(width: 96mm, above: 0.6em, code-rows(2, gap: 6.6mm))]
  #v(1.4mm)
  #grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    { v(2.4mm); tree(D.q6, step: 7.4mm, rise: 7.6mm, h: 5.6mm, size: 8pt) },
    {
      part("c", m: 1)[The tree of question 6, before the job, is drawn here again. The call is #k("long_enough(36)"). First #k("best") holds #k("None"), then the node of #blank(w: 12mm), and then the node of #blank(w: 12mm)]
      part("d", m: 1)[In the same tree #k("long_enough(98)") returns #blank(w: 16mm). For the workshop this means: #blank(w: 50mm)]
    })
]
#Q(8, parts: true)[
  A pre-order walk of a search tree prints #keys(D.q8.walk).
  #part("a", m: 2)[Draw the tree. There are more rows than you need. One mark for the left part of the root, one for the right part.]
  #grid(columns: (84mm, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    tree-area(6, rise: 7.2mm),
    {
      v(1mm)
      [Now the same six strips are inserted into an empty tree, in the order given. Is it the same tree as in part (a)? Write yes or no.]
      part("b", m: 1)[#keys(D.q8.orders.at(0)): #blank(w: 14mm)]
      part("c", m: 1)[#keys(D.q8.orders.at(1)): #blank(w: 14mm)]
    })
]
#Q(9, parts: true)[
  One afternoon somebody sorts the rack. Then the strips go into an empty tree from the shortest to the longest: #keys(D.q9.order). Height counts links. A search counts the nodes that it looks at, the root included.
  #grid(columns: (1fr, 1fr), column-gutter: 15mm,
    part("a", m: 1)[The height of this tree: #blank(w: 12mm)],
    part("b", m: 1)[A search for 90 looks at #blank(w: 12mm) nodes.])
  #part("c", m: 1)[The same seven strips may come in any order. The smallest height that is possible: #blank(w: 12mm)]
  #part("d", m: 1)[Write one order of the seven strips that gives the height of part (c): #blank(w: 72mm)]
]
#page-end()
#land(3)
#Q(10, parts: true)[
  The shoe counter of a bowling alley keeps the sizes that are on its shelf in a `TreeSet`. This is a search tree that comes with Java.
  #part("a", m: 1)[In the morning the sizes 36, 37, 38 and so on, up to 46, go in from the smallest to the largest. In our `Tree` the height would be #blank(w: 12mm). Java’s manual promises that #k("add"), #k("remove") and #k("contains") need a time that grows only like log _n_, where _n_ is the number of items, whatever the order is. What must Java’s tree do after some inserts, to stay low, that ours never does? #lines(1, gap: 6.4mm)]
  #part("b", m: 1)[Later the set holds 37, 39, 40, 43 and 46. #k("first()") gives the smallest item. #k("ceiling(x)") gives the smallest item that is #k("x") or larger, and #k("null") if there is none. \ #k("first()") returns #blank(w: 14mm), #k("ceiling(41)") returns #blank(w: 14mm) and #k("ceiling(47)") returns #blank(w: 14mm)]
  #part("c", m: 1)[Python’s own library has no search tree. Its module #k("bisect") works on a sorted list: #k("insort") finds the place of a new number by halving, and then puts it in there. A list holds 100,000 numbers, and a new one is smaller than all of them. #blank(w: 22mm) numbers have to move along.]
]
#Q(11, parts: true)[
  You may use a queue, a sorted array with binary search, or a low search tree. Start at the left. Tick the first one that does the whole job without moving items along, and without looking at all of them. Putting items in and taking them out is part of the job. If none of the three can, tick “none”.
  #ruled((1fr, 11mm, 17.4mm, 16.4mm, 9mm), ([the job], [queue], [sorted array], [search tree], [none]), m: 1, size: 9.2pt, row-h: (5.8mm, 12.8mm, 9.2mm, 9.2mm),
    ((row("a")[Knives are sharpened in the order in which people hand them in.],) + (tick-box,) * 4,
     (row("b")[Kayaks go out and come back all day, each for as long as people like. The key is the minute when one is due, and no two are equal. Which is due next?],) + (tick-box,) * 4,
     (row("c")[Perfumes are kept by the number on the bottle. Which of them smell of orange?],) + (tick-box,) * 4,
     (row("d")[A spelling checker has 80,000 words, which never change. Is this word one of them?],) + (tick-box,) * 4))
]
#Q(12, parts: true)[
  A theatre keeps its wigs in a search tree, by number. This method gives the height of the tree that starts at #k("here"). Fill in the two gaps, (a) and (b), in the Java.
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (1fr, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    {
      listing(D.py.height, lang: "python", title: "Python", size: 7.2pt)
    },
    {
      listing(D.jv.height, lang: "java", title: "Java, with two gaps", size: 7.2pt, tags: ("1": "a", "7": "b"))
      // the marks of the two gaps, in the margin beside their lines
      for (i, n) in (1, 7).enumerate() { place(top + right, dx: 9mm, dy: 6.3mm + 3.6mm * (n - 1), [#plan((t: "m", m: 1))#marks(1)]) }
    }))
  #part("c", m: 1)[For a tree of one node the method returns #blank(w: 9mm). With #k("return 0") in line 3 it would return #blank(w: 9mm)]
]

#sec([Down the chute], [ideas to throw away], note: [Each sounds right and is wrong. Write a true one beside it.])
#chute-rows([The same keys always make the same tree.], [Our `Tree` stays low by itself.], [If a node goes out, all the nodes below it go too.])

#page-end()
#Q(13, parts: true)[
  A map keeps its lighthouses in this search tree, by number. The walk in order starts at the root. Count every call of #k("walk"), the first one and those with #k("None") (Java: #k("null")) too.
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (57.4mm, 69.2mm, 1fr), column-gutter: 2.4mm, align: (left + top, left + top, center + horizon),
    listing(D.py.in_order, lang: "python", title: "Python", size: 6.9pt),
    listing(D.jv.in_order, lang: "java", title: "Java", size: 6.9pt),
    tree(D.q13, step: 7.1mm, rise: 9.6mm, h: 6mm, size: 8.4pt)))
  #part("a", m: 1)[The walk makes #blank(w: 12mm) calls of #k("walk") in all.]
  #part("b", m: 1)[The first number that it prints is #blank(w: 11mm), and #blank(w: 11mm) calls of #k("walk") have started by then.]
  #part("c", m: 1)[While 35 is printed, some calls of #k("walk") are unfinished: they have started and not yet ended. Write the nodes of all of them: #blank(w: 50mm)]
]
#land(4)
#Q(14, parts: true)[
  Drivers report things that lie on an expressway. A program keeps each report in a binary search tree. The key is the distance from the start of the expressway, in whole kilometres, and no two are equal. Cars drive towards the larger numbers.
  #grid(columns: (1fr, 1fr), column-gutter: 14mm, align: (left + top, left + top),
    part("a", m: 2)[Reports come in at 18, 7, 26, 11, 22, 3 and 24 km, in this order. Sketch the tree. One mark for the left subtree of the root, one for the right subtree.],
    part("b", m: 1)[The report at 18 km is cleared. The smallest key in its right subtree takes its place. Sketch the new tree. One mark for the whole tree.])
  #v(-1.6mm)
  #grid(columns: (1fr, 1fr), column-gutter: 14mm, tree-area(5, rise: 7.2mm), tree-area(5, rise: 7.2mm))
  #grid(columns: (1fr, 84mm), column-gutter: 5mm, align: (left + top, left + top),
    part("c")[A driver’s screen lists the reports ahead. Construct, in Python or Java, the body of #k("print_ahead(here, km)"), a method of the tree. (Java: #k("printAhead").) It calls itself. It prints every key larger than #k("km"), the nearest first. It does not go into a subtree if all its keys must be smaller than #k("km").],
    with-marks(4, { v(1mm); code-rows(8, gap: 4.9mm) }))
  #part("d", m: 3)[There are never more than 40 reports at a time. The team thinks of a sorted array in place of the tree. Evaluate this plan: a reason for it, one against it and your judgement. One mark each. #lines(4, gap: 6.6mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same trees look different from each door. Knock on at least two doors.])
#K(2)[
  Until now no two strips were equal. Now many strips of 50 cm come in.
][As #k("insert") stands, does the second 50 go into the left or the right part of the first 50? #blank(w: 11mm) \ A way to keep all of them in one node: #blank(w: 76mm)]
#K(3)[
  Somebody has written a method that takes a key out. It passes the four tests of question 5. Find three other kinds of case. (New numbers alone do not make a new kind.)
][#v(-1mm)
  #ruled((9mm, 1fr, 22mm, 52mm), ([case], [the keys, in the order in which they came in], [take out], [what a walk in order prints afterwards]), row-h: 6.4mm,
    (([1], [], [], []), ([2], [], [], []), ([3], [], [], [])))]
#K(9)[
  Why does a walk in order print the smaller of two keys first? Here are two of the three cases.
][The smaller one is in the left part of the larger one: #blank(w: 60mm) \ One is in the left part of a node, and one in its right part: #blank(w: 50mm)]
#K(10)[
  “Describe how a key is inserted into a binary search tree. [4]” \ One mark for each: start at the root; go left if smaller, right if larger; do this again until there is no child on that side; put the new node there. \ An answer: “Compare the key with the middle key of the tree. Go left if it is smaller, and right if it is larger. Do this again until there is no child on that side.”
][Marks that this answer earns: #blank(w: 10mm) \ What is wrong in it, and what is missing: #blank(w: 70mm)]

#sec([Letterbox], [mail from other flats])
#M("B2.4.2")[A search tree holds 1,000,000 keys. If it is as low as it can be, a search looks at #blank(w: 14mm) nodes at most, as many as a binary search needs in a sorted array. If no node has a left child, it looks at #blank(w: 20mm) at most.]
#M("B2.4.5")[With its normal setting Python stops with an error at about 1,000 unfinished calls. The keys 1 to 5,000 went in from the smallest to the largest. Does our walk in order print all of them? #blank(w: 12mm) Why? #blank(w: 60mm)]

#sec([Double confirm], [before you move on])
#grid(columns: (1fr, 84mm), column-gutter: 7mm, align: (left + horizon, left + horizon),
  grid(columns: (auto, auto, 1fr), column-gutter: 4mm, align: (center + horizon, center + horizon, left + horizon),
    window(F.no, w: 18mm, h: 15mm), chop(F.code, r: 11.6mm),
    text(size: 9pt)[*Colour your window*, here and on the block at the front. Then get the chop. \ #tick-box #h(2pt) Marked on the site. \ Date #blank(w: 20mm)]),
  can-table())
#v(1fr)
#next-door-line[Bring two lists that share some items.]
]

#let key = keyplan(
  doors-note: [Six more on this level.],
  side: {
    kp([Time], [four lessons and one homework])[
      + Lesson 1: the guesses, Play it out, question 1.
      + Lesson 2: questions 2 to 6.
      + Lesson 3: questions 7 to 9, the guesses again, door 9.
      + Lesson 4: questions 10 to 14, the last one by the clock.
      + Homework: three doors, the letters and the chute.
    ]
    kp([Play it out], [before the first example])[Seven learners hold a card with a length. The first stands at the front and is the root. Each of the others meets one learner at a time, who says only “left” or “right”, until the place on that side is free. Then deal the cards again, from the shortest to the longest.]
    kp([Two speeds], [and a friend])[*More time:* in question 5, draw the whole tree each time. \ *Flying:* how many orders of the strips of question 9 give the smallest height? \ *Jio a friend:* put six strips into an empty tree and hide it. Your friend draws the tree from its pre-order walk.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
