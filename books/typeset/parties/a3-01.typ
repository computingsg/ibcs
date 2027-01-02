// The problem set of Level 1 in Blk 3 (A3.1): the mixed review of the whole block, two pages for the learner and a key plan
// for the teacher. Its plan is blueprint/parties/a3-01.json, and what it prints comes from code/make_a3_01_party_data.py
// (model: code/tree_book.py, rows: code/trees.json).
// A booklet imports this file and places `pages` and `key`.
#import "../tables.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A3.1")
#let D = json("../gen/a3-01-party.json")
#let c = P.colour
// what the sentences of the page say in words
#assert(D.visits == (5, 3) and D.towns == 4 and D.visit.rows.len() == 8, message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let code-of(key) = sql(D.at(key).join("\n"), size: 8pt)
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
// the same line on its own under a question: the break before it gives some of the height
#let under(w: 1fr) = box(width: w, height: 4.6mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
// both pages are full, so the parts stand closer together than in a flat
#let near(l, body, m: none) = block(above: 0.46em, below: 0.36em, width: 100%, part(l, body, m: m))
#let rows(columns: (), rows: (), align: left + horizon, ..cells) = block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: columns, rows: rows, align: align, inset: (x: 4pt, y: 2pt), stroke: grey-lines, ..cells)))
#let tick = count-box.with(w: 12mm, h: 5.4mm)

#let pages = party-pages[
#title-block()
#v(0.2mm)
*This set looks back at the whole block, so do it last.* In this estate, every tree has a number. Once a year, a helper visits it and measures the girth, round the trunk, and how far it leans. The old sheet had one line for each visit, with all about the tree written out again. Now there are three tables. The estate is invented.
#v(0.4mm)
#grid(columns: (auto, auto, auto), column-gutter: 1fr, align: top,
  [#table-of(D.kind)#v(0.4mm)#notice([On tree 12], turn: -1deg, w: 50mm)[I have grown 3 cm since last year. Have you?]],
  table-of(D.tree), table-of(D.visit))

#Q(1, parts: false)[
  On the old sheet, tree #D.tree_asked was planted in 1995 on one line, and in 1996 on another.
  #rows(columns: (74mm, 9mm, 13mm, 1fr), rows: (auto,) + (7.2mm,) * 3, align: (x, y) => (if x in (1, 2) { center } else { left }) + horizon,
    ..thead([is this possible?], [can], [cannot], [because]),
    [two different years for tree #D.tree_asked in the tables], tick-box, tick-box, [],
    [a wrong year for tree #D.tree_asked in the tables], tick-box, tick-box, [],
    [a line for the #D.kind_asked on the old sheet], tick-box, tick-box, [])
]

#Q(2)[
  #grid(columns: (65mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    code-of("gecko"),
    [The gecko made the table Visit like this. The #in-words.at(D.visits.at(0)) rows of #D.years.at(0) went in.
     #near("a", m: 2)[Of the #in-words.at(D.visits.at(1)) rows of #D.years.at(1), #tick() got in. Why? Write line 6 as it should be. #dotted() #linebreak() #dotted()]])
  #near("b", m: 3)[A list of the #in-words.at(D.visits.at(0)) rows of #D.years.at(0) should begin with the thickest tree: #sq(D.sort). It begins with tree #tick()#h(1pt). Why? Write line 4 as it should be. #dotted() #linebreak() #dotted()]
]

#Q(3)[
  On #D.storm, a storm throws tree #D.fell onto the empty car park. A helper types #sq(D.delete) and the database turns it down.
  #near("a", m: 1)[Why? #dotted()]
  #near("b", m: 1)[The helper deletes what is in the way, and then the tree. Now #tick() rows are gone. What can nobody look up any more? #dotted()]
  #near("c", m: 2)[Better: keep the tree and store the day it fell. Write two statements, each marked DDL or DML. #linebreak() #dotted() #linebreak() #dotted()]
]
#page-end()

#Q(4)[
  #grid(columns: (97mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    code-of("count"),
    near("a", m: 2)[How many are left after line
      #block(above: 0.6em, below: 0pt, grid(columns: 4, column-gutter: 3.4mm, row-gutter: (0.8mm, 1.2mm), align: center,
        [2], [3], [4], [5?], ..range(4).map(n => tick(w: 10mm)), ..([rows], [rows], [groups], [groups]).map(w => text(size: 9pt, w))))])
  #near("b", m: 1)[Write what the query shows. #dotted()]
  #near("c", m: 1)[Now write #D.later in place of #D.before. What does the query show then? #dotted()]
]

#Q(5)[
  #near("a", m: 4)[*Construct* an ER diagram for Kind, Tree and Visit: names, lines, and the signs at both ends. #v(17mm)]
  #near("b", m: 4)[A map on the phone shows every tree with its last girth. Somebody wants to copy this number into Tree, so that the map needs no join. *Discuss* this idea. #lines(4, gap: 6.1mm)]
]

#Q(6)[
  This view should list the trees that are due for a visit in #D.years.at(1).
  #pad(left: 6mm, grid(columns: (100mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    code-of("due"),
    near("a", m: 1)[Which trees does it show? #linebreak() #dotted()]))
  #near("b", m: 1)[One of them gets its visit, and Visit gets a new row. Does the view still show this tree? Why? #linebreak() #under()]
  #near("c", m: 1)[Tree #D.never has never been visited. Is it on the list? Why? #dotted()]
  #near("d", m: 2)[With #sq("LEFT JOIN") in line 3, tree #D.never is still missing. Why? Write the end of line 5. #linebreak() #under() #h(3pt) #sq("OR") #under(w: 62mm)]
]

#Q(7)[
  Four towns put their trees on one map. Four machines share the rows of Tree: by town, one town to each machine, or by number in turn, tree 1 to the first machine, tree 2 to the second, and so on.
  #near("a", m: 2)[“Which trees stand within #D.reach m of me?” Somebody asks this in the middle of a town. How many machines must answer? Shared by town: #tick(w: 10mm) #h(3mm) Shared by number: #tick(w: 10mm)]
  #near("b", m: 2)[When is it better to share by town, and when by number? One case for each. #linebreak() #under() #linebreak() #under()]
]

#sec([Double confirm], [check yourself], note: [Colour a level’s window when its questions are right.])
#grid(columns: (60mm, 1fr, auto), column-gutter: (4mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL: all #in-words.at(boxes("sl")) make *#P.box_totals.sl*. HL: all #in-words.at(boxes("sl") + boxes("hl")) make *#P.box_totals.all*.],
  windows(w: 17mm, h: 8.4mm, gap: 1.2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[There, a machine learns from rows.]
]

#let key = key(
  intro: [Level 1 has one flat, so this is the mixed review of the whole block. The questions come from Levels 1 to 4, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [at the very end])[
      + After Level 4, or for SL after Level 3, with all pages closed. It stands first in this booklet and is done last.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [500,000 trees])[A public map shows more than 500,000 trees of Singapore. Botanists have given the tembusu a new name, _Cyrtophyllum fragrans_. In the old sheet, that meant a correction on every line with a tembusu.],
    kp([New here], [Q6])[A list shows what somebody asked for, and nothing else. After question 6, ask the class which tree needs a visit most, and how the helper could hear of it.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ])] }),
)
