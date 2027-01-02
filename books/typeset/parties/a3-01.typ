// DRAFT (w152) of the two learner pages of the problem set of Level 1 in Blk 3 (A3.1): the mixed review of the whole block.
// It states no answers.
#import "../tables.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A3.1")
#let c = P.colour
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
// both pages are full, so the parts stand closer together than in a flat
#let near(l, body, m: none) = block(above: 0.46em, below: 0.36em, width: 100%, part(l, body, m: m))
#let rows(columns: (), rows: (), align: left + horizon, ..cells) = block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: columns, rows: rows, align: align, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..cells)))
#let tick = count-box.with(w: 12mm, h: 5.4mm)

// ---------- the three tables of the estate ----------
#let D = json("/code/trees.json")
#let T-kind = (name: "Kind", size: 7.6, pad: 1.1, row: 4.1, cols: ("_kind_id", "common", "latin"), rows: D.print.Kind)
#let T-tree = (name: "Tree", size: 7.6, pad: 1.1, row: 4.1, cols: ("_tree_id", "kind_id*", "place", "planted"), rows: D.print.Tree)
#let T-visit = (name: "Visit", size: 7.6, pad: 1.1, row: 4.1, cols: ("_tree_id*", "_visited_on", "girth_cm", "lean_deg"), rows: D.print.Visit)

#let pages = party-pages[
#title-block()
#v(0.2mm)
*This set looks back at the whole block, so do it last.* In this estate, every tree has a number. Once a year, a helper visits it and measures the girth, round the trunk, and how far it leans. The old sheet had one line for each visit, with all about the tree written out again. Now there are three tables. The estate is invented.
#v(0.4mm)
#grid(columns: (auto, auto, auto), column-gutter: 1fr, align: top,
  [#table-of(T-kind)#v(0.4mm)#notice([On tree 15], turn: -1deg, w: 50mm)[I have grown 6 cm since last year. Have you?]],
  table-of(T-tree), table-of(T-visit))

#Q(1, parts: false)[
  On the old sheet, tree 14 was planted in 1995 on one line, and in 1996 on another.
  #rows(columns: (66mm, 9mm, 13mm, 1fr), rows: (auto,) + (7.2mm,) * 3, align: (x, y) => (if x in (1, 2) { center } else { left }) + horizon,
    ..thead([is this possible?], [can], [cannot], [because]),
    [two years for tree 14 in the tables], tick-box, tick-box, [],
    [a wrong year for tree 14 in the tables], tick-box, tick-box, [],
    [a line for the saga on the old sheet], tick-box, tick-box, [])
]

#Q(2)[
  #grid(columns: (65mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    sql("CREATE TABLE Visit (\n  tree_id INTEGER NOT NULL,\n  visited_on DATE NOT NULL,\n  girth_cm VARCHAR(5) NOT NULL,\n  lean_deg INTEGER NOT NULL,\n  PRIMARY KEY (tree_id),\n  FOREIGN KEY (tree_id)\n    REFERENCES Tree(tree_id)\n);", size: 8pt),
    [The gecko made the table Visit like this. The five rows of 2026 went in.
     #near("a", m: 2)[Of the three rows of 2027, #tick() got in. Why? Write line 6 as it should be. #dotted() #linebreak() #dotted()]])
  #near("b", m: 3)[A list of these five rows should begin with the thickest tree: #sq("ORDER BY girth_cm DESC"). It begins with tree #tick()#h(1pt). Why? Write line 4 as it should be. #dotted() #linebreak() #dotted()]
]

#Q(3)[
  On 13 March 2027, a storm throws tree 12 onto the empty car park. A helper types #sq("DELETE FROM Tree WHERE tree_id = 12;") and the database turns it down.
  #near("a", m: 1)[Why? #dotted()]
  #near("b", m: 1)[The helper takes out its visits first, and then the tree. Now #tick() rows are gone. What can nobody look up any more? #dotted()]
  #near("c", m: 2)[Better: keep the tree, and store the day of its fall. Write the two statements. DDL or DML? #linebreak() #dotted() #linebreak() #dotted()]
]
#page-end()

#Q(4)[
  #grid(columns: (97mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    sql("SELECT Kind.common, COUNT(*) AS trees\nFROM Kind JOIN Tree ON Kind.kind_id = Tree.kind_id\nWHERE Tree.planted < 2000\nGROUP BY Kind.common\nHAVING COUNT(*) > 1;", size: 8pt),
    near("a", m: 2)[How many are left? \ rows after line 2 #tick(w: 9mm) 3 #tick(w: 9mm) \ groups after 4 #tick(w: 9mm) 5 #tick(w: 9mm)])
  #near("b", m: 1)[Write what the query shows. #dotted()]
  #near("c", m: 1)[The estate has two tembusus. Why does the query not show the tembusu? #dotted()]
]

#Q(5)[
  #near("a", m: 4)[*Construct* an ER diagram for Kind, Tree and Visit: names, lines, and the signs at both ends. #v(17mm)]
  #near("b", m: 4)[A map on the phone shows every tree with its last girth. Somebody wants to copy this number into Tree, so that the map needs no join. *Discuss* this idea. #lines(4, gap: 6.1mm)]
]

#Q(6)[
  This view should list the trees that are due for a visit in 2027.
  #pad(left: 6mm, grid(columns: (100mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    sql("CREATE VIEW Due AS\nSELECT Tree.tree_id, MAX(Visit.visited_on) AS last\nFROM Tree JOIN Visit ON Tree.tree_id = Visit.tree_id\nGROUP BY Tree.tree_id\nHAVING MAX(Visit.visited_on) < '2027-01-01';", size: 8pt),
    near("a", m: 1)[Which trees does it show? #linebreak() #dotted()]))
  #near("b", m: 1)[Tree 18 gets its visit, and a new row in Visit. What does the view show now? #dotted()]
  #near("c", m: 1)[Tree 21 has never been visited. Which line leaves it out, and why? #dotted()]
  #near("d", m: 2)[With #sq("LEFT JOIN") in line 3, it is still missing. Why? Write the end of line 5. #linebreak() #dotted() #h(3pt) #sq("OR") #dotted(w: 62mm)]
]

#Q(7)[
  Four towns put their trees on one map, on four machines. The rows of Tree are shared by town, one for each machine, or by number in turn: 1 to the first machine, 2 to the second, and so on.
  #near("a", m: 2)[“Which trees stand within 100 m of me?” In the middle of a town, this asks #tick(w: 10mm) machine if the rows are shared by town, and #tick(w: 10mm) machines if they are shared by number.]
  #near("b", m: 2)[When is it better to share by town, and when by number? One case for each. #linebreak() #dotted() #linebreak() #dotted()]
]

#sec([Double confirm], [check yourself], note: [Colour a level’s window when its questions are right.])
#grid(columns: (60mm, 1fr, auto), column-gutter: (4mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL: all seven make *#P.box_totals.sl*. HL: all nine make *#P.box_totals.all*.],
  windows(w: 17mm, h: 8.4mm, gap: 1.2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)] },
    rect(width: 13.5mm, height: 13.5mm, stroke: 0.5pt + concrete, text(size: 6pt)[QR])))
#v(1fr)
#next-floor(slim: true)[There, a machine learns from rows.]
]
