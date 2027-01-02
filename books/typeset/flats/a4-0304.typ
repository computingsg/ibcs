// Blk 4 #03-04: Clustering. Its plan is blueprint/maps/a4-0304.json. The sounds, the distances, the rounds, the curve and all
// pictures come from code/make_a4_0304_data.py, which moves the centres with code/groups.py.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.4", compact: true)
#let D = json("../gen/a4-0304.json")
#let c = F.colour

// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// two numbers, such as a place in the field; a place to write
#let pair(p) = box[(#p.at(0), #p.at(1))]
#let place-to-write(w: 9mm) = box[( #blank(w: w) , #blank(w: w) )]
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// text at the left, a drawing at the right edge of the page
#let beside(w, body, drawing, gap: 13mm) = grid(columns: (1fr, w), column-gutter: gap, align: (left + top, right + top), body, move(dx: 9mm, drawing))
// three facts side by side
#let facts-row(..items) = grid(columns: (1fr,) * items.pos().len(), column-gutter: 4mm,
  ..items.pos().map(x => block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.2pt); #set par(leading: 0.5em); #x]))
#let cells(row) = row.map(v => if v == none { [] } else [#v])

#let pages = flat-pages[
#opener(
  before: (("A4.1.1", "Kinds of learning"), ("A4.3.2", "Classification")),
  story: [On the site, the lab of lesson A4.3.4 moves the centres step by step.],
  side: { v(3mm); cut-of((heard: (3, 4), suspects: ("pipe", "marble", "child", "pump", "washer", "lift", "chair", "mortar"))) },
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    Eight sounds of its first night, A to H, have no maker: nobody has climbed the stairs yet to ask. Can Kaypoh still see which of them belong together?
    #block(width: 100%, above: 0.8em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5.5pt, bottom: 6.5pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) Kaypoh puts one centre on A and one on D, close together. Each pulls in sounds near it and moves to their middle, again and again. \ In the end the two are #h(2mm) #pick[still close together] #h(3mm) #pick[far apart], \ and they rest after #h(2mm) #pick[1 round] #h(3mm) #pick[3 rounds] #h(3mm) #pick[10 rounds]]
    })
    #sec([Like this], [two centres look for their sounds])
    A round has two steps. *1* Every sound joins the nearest *centre*. *2* Every centre moves to the mean of its sounds. Then comes the next round, until nothing changes. Which centre is nearer? Compare the distance squared: from B to D it is 2² + 0² = 4. The gap is in tenths of a second.])
#grid(columns: (121mm, 1fr), column-gutter: 7mm, align: left + top,
  ruled((31mm,) + (1fr,) * 8, ([round 1],) + D.names, (
    [knocks, gap], ..D.sounds.map(s => [#s.at(0), #s.at(1)]),
    ..D.example.to.enumerate().map(((i, t)) => ([to centre #(i + 1) #pair(t.centre)], ..cells(t.far))).flatten(),
    [joins], ..cells(D.example.joins)), row-h: 5.3mm, size: 9.1pt),
  {
    set text(size: 9.1pt); set par(leading: 0.5em)
    let (n, a, b) = D.sums
    [Centre 1 has only A, so it stays. Centre 2 moves to the mean of the other seven: #a ÷ #n = #calc.quo(a, n) knocks, and #b ÷ #n = #calc.quo(b, n) for the gap. After round 3 nothing changes.]
  })
#v(0.6mm)
#grid(columns: (1fr, 1fr, 1fr), align: center + top, ..(1, 2, 3).map(i => dots-of(D.pictures.at("round" + str(i)))))
#block(above: 0.3em, below: 0.35em, grid(columns: (1fr, 1fr, 1fr), align: center, ..(1, 2, 3).map(i => {
  let (p, q) = D.pictures.at("round" + str(i)).centres.map(x => x.at)
  text(size: 8.6pt)[round #i: to #pair(p) and #pair(q)]
})))
#align(center, text(size: 8.4pt, fill: soft-ink)[#ln-said("one", "joined centre 1", c, weight: 500, size: 8pt) #h(4mm) #ln-said("two", "joined centre 2", c, weight: 500, size: 8pt) #h(4mm) dotted line: where the centre came from])
#tint-note([Your turn])[Kaypoh prints *group 1: A B C D E, group 2: F G H*. Which two sounds change groups in round 3? #box[#blank(w: 8mm) #blank(w: 8mm)] \ Check one of them. Its distance squared to (11, 4): #blank(w: 11mm) #h(2mm) to (7, 7): #blank(w: 11mm)]

#page-end()
#sec([Die die must know], [three facts])
#facts-row([*Clustering* puts rows that are alike into groups. There are no labels, so nobody tells it what is right. It is *unsupervised learning*.],
  [A group is a *cluster*, and its centre is the *centroid*: the mean of its rows, column by column. The way with the rounds is called *k-means*.],
  [People choose the columns, the number of groups and the first places. Then the rounds run until nothing changes.])
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  #beside(51mm, [
  This time the centres start on B and H.
  #table-part("a", m: 2)[Fill in the three empty columns.
    #v(-1.4mm)
    #ruled((24mm,) + (1fr,) * 8, ([to centre],) + D.names, (
      ..D.one.to.enumerate().map(((i, t)) => ([#(i + 1) #pair(t.centre)], ..cells(t.far))).flatten(),
      [joins], ..cells(D.one.joins)), row-h: 6.4mm, size: 9.1pt)]
  #part("b", m: 2)[Work out where the two centres go. Draw an arrow for each one that moves. \ centre 1: #place-to-write(w: 10mm) #h(1fr) centre 2: #place-to-write(w: 10mm)]
  #part("c", m: 1)[In round 2 nothing changes. Why is this start quicker than the one on A and D? #ln(1)]],
  dots-of(D.pictures.start))
]
#Q(2, parts: true)[
  In #miniplate[\#03-02] Kaypoh asked the nearest neighbours. Here it moves centres.
  #table-part("a", m: 3, ruled((1fr, 22mm, 22mm), ([Tick what is true for each way.], [neighbours], [centres]),
    ([Somebody has to climb the stairs and ask before it can begin.], [It compares distances.], [It can answer “person”.], [It goes round after round until nothing changes.]).map(x => (x, tick-box, tick-box)).flatten(), row-h: 5.6mm))
  #part("b", m: 1)[One of the two ways is supervised learning. Which one, and what does it have that the other way lacks? #ln(1)]
]
#sec([Knock next door], [the first of three doors], note: [Knock on at least two. The others come on the last two pages.])
#K(3)[“Nobody tests the first places. So I put them where it hurts.” \
  Both centres start at (10, 4). What happens when A looks for the nearest one? #rest \
  They start at (8, 6) and (13, 13), and every sound is nearer to the first. Which of the two steps fails now, and why? #rest \
  Give a rule for the first places so that neither can happen: #rest]
#M("A1.1.2")[A million rows, three centres: three million distances, and none needs the result of another. Why does a GPU finish them so much sooner than a CPU?][#ln(1)]

#page-end()
#land(2)
#Q(3, parts: true)[
  Now there are three centres. They start on A, B and H, and after one round they rest.
  #part("a", m: 2)[Which sounds join which centre? All the distances stand in the example and in question 1. \ A: #blank(w: 26mm) #h(4mm) B: #blank(w: 26mm) #h(4mm) H: #blank(w: 26mm)]
  #part("b", m: 1)[From A, D and H they rest after one round, too. Which sound is in another group then? #blank(w: 9mm)]
  #beside(52mm, [
  #part("c", m: 2)[With two centres, every start that we tried ends in the same two groups. Add up the squared distances of all sounds to the centre of their own group: that is what is *left inside*. The curve shows the least that is possible. Which number of groups would you take? Give one reason from the curve and one from (b). #ln(3)]
  #part("d", m: 1)[Eight groups leave nothing inside. Why is that no help? #ln(1)]],
  curves-of(D.pictures.inside))
]
#Q(4, parts: true)[
  The gecko has eaten the last line, #raw("3 do this again until nothing changes"). Two lines are left:
  #block(above: 0.5em, below: 0.5em, inset: (left: 6mm), mono(size: 8.4pt)[1 every sound joins the nearest centre \ 2 every centre moves to the mean of its sounds])
  #part("a", m: 1)[Which two groups does it print when it starts on A and D? #rest]
  #part("b", m: 1)[And when it starts on B and H? #rest]
  #part("c", m: 2)[A friend has tested it with B and H only. What does the friend believe now? Name a start, other than A and D, that would have shown the fault. #ln(2)]
]
#Q(5, parts: true)[
  The centres rest at (10, 4) and (6, 9). Now Kaypoh hears a ninth sound, J: #D.far.at.at(0) knocks, and #D.far.at.at(1) tenths of a second between them. It joins group 2.
  #part("a", m: 1)[Where does centre 2 go? #place-to-write(w: 12mm)]
  #part("b", m: 1)[In the next round F, G and H look again. Which centre is nearer to them now? #blank(w: 14mm)]
  #part("c", m: 1)[Which sounds are in each group when nothing moves any more? #rest]
  #part("d", m: 1)[J is no mistake: somebody really waited nine seconds. You want to see two groups among the other sounds again. What do you do? #ln(1)]
]
#M("B2.3.3")[The rounds go on until nothing changes, and nobody knows beforehand how many there will be. Which loop of Python fits, `for` or `while`? #blank(w: 18mm)]

#page-end()
#Q(6)[
  Kaypoh prints: group 1: A B C D E, group 2: F G H. Somebody wants to write a sentence under it. Write can or cannot. Behind “cannot”, say why.
  #block(above: 0.5em, below: 0.3em, ruled((76mm, 16mm, 1fr), ([the sentence], [can?], [why not]), (
    [“F is more like G than like A.”], [], [],
    [“Group 1 is the pipe.”], [], [],
    [“Group 2 is worse than group 1.”], [], [],
    [“We asked about G, and it was a person. So F and H were persons, too.”], [], []), row-h: (7.4mm, 7.4mm, 7.4mm, 9.4mm)))
]
#land(3)
#Q(7, parts: true)[
  A box holds old keys, and nobody knows any more which doors they open. The caretaker measures each key, its length in cm and the number of its teeth, and lets two centres come to rest. Then the slip of key 3 gets lost.
  #let key-at(n, p) = [key #n #if p == none { place-to-write(w: 8mm) } else { pair(p) }]
  #block(above: 0.5em, below: 0.4em, ruled((1fr, 1fr), D.keys.centres.enumerate().map(((i, p)) => [group #(i + 1), centre #pair(p)]), D.keys.rows.enumerate().map(((i, r)) => r.enumerate().map(((j, p)) => key-at(3 * i + j + 1, p)).join(h(3.5mm))), lefts: (0, 1), row-h: 7.4mm))
  #part("a", m: 2)[How long is key 3, and how many teeth does it have? Write it into the table.]
  #part("b", m: 2)[A seventh key turns up: #D.keys.new.at(0) cm, #D.keys.new.at(1) teeth. Which group does it join, and where does the centre of this group go? \ group #blank(w: 10mm) #h(6mm) centre #place-to-write(w: 10mm)]
  #part("c", m: 1)[“Somewhere in the box lies a key of 11 cm with 3 teeth.” Is that right? Give the reason. #ln(1)]
]
#Q(8, parts: true)[
  #beside(55mm, [
  A school has two water coolers for the four classrooms P, Q, R and S, which lie round a courtyard. Every class walks to the nearest cooler. Then each cooler is moved to the mean place of its classes, and so on.
  #part("a", m: 1)[At first the coolers stand in front of P and Q. Where do they stand after one round? \ #place-to-write() and #place-to-write()]],
  dots-of(D.pictures.yard))
  #part("b", m: 1)[Why does the next round move nothing? #ln(1)]
  #part("c", m: 2)[Each class now walks #blank(w: 12mm) metres. Find two places so that each walks only 10 metres. \ #place-to-write() and #place-to-write()]
  #part("d", m: 1)[“They rest, so these are the best places.” What would you do before you believe it? #ln(1)]
]
#grid(columns: (1fr, 1fr), column-gutter: 7mm, align: left + top,
  M("A3.3.4")[The table `Sound` has a new column `grp` with the number of the group. Write the missing clause, so that each group gets one row. \ `SELECT grp, AVG(knocks) FROM Sound` #blank(w: 24mm) `;`],
  notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Kaypoh prints: group 1, group 2. \ “Not very kaypoh,” says the Auntie. “I would want names, floors, and what they had for dinner.”])

#page-end()
#Q(9, parts: true)[
  #beside(65mm, [
  Two strings of lamps hang over a street, string 1 below in the picture and string 2 above. At night a camera on a roof sees twelve lights and no wires. The program knows only their places.
  #part("a", m: 2)[Two centres start on the first and the last lamp of string 1. Draw the line between the two groups. Where do the centres rest? \ #place-to-write(w: 8mm) and #place-to-write(w: 8mm)]],
  dots-of(D.pictures.lamps))
  #part("b", m: 1)[From another start one centre rests on each string, at (6, 1) and (6, 5). Left inside are then #D.lamps.strings, and in (a) only #D.lamps.ends. The program keeps the smaller number. Has it found the strings? #ln(1)]
  #part("c", m: 2)[Now a way without centres, *hierarchical clustering*. At first every lamp is a group of its own. Join the two groups that are nearest to each other, again and again, until two are left. Two groups are as far apart as their two nearest lamps. \ You join #blank(w: 10mm) times. Left are #blank(w: 50mm) and #blank(w: 30mm)]
]
#Q(10, parts: true)[
  #beside(50mm, [
  The meters of a water company count by the hour. The field shows one day of nine small homes, in tens of litres: by day to the right, by night upwards. Three centres start on A, D and G, and after one round they rest.
  #block(above: 0.55em, below: 0.5em, text(size: 9.1pt, grid(columns: (auto,) * 3, column-gutter: 7mm, row-gutter: 1.5mm, ..D.homes.map(((n, a, b)) => [#strong(n) #pair((a, b))]))))
  #table-part("a", m: 3, ruled((14mm, 1fr, 1fr), ([group], [homes], [its centre goes to]), (1, 2, 3).map(i => ([#i], [], [])).flatten(), row-h: 6.4mm))],
  dots-of(D.pictures.homes))
  #part("b", m: 2)[Describe each group in a few words about water, without a word about people. \ 1: #blank(w: 45mm) 2: #blank(w: 45mm) 3: #blank(w: 45mm)]
  #part("c", m: 1)[“In group 2 they sleep in the daytime.” Give another reason why the three dots lie there. #ln(1)]
]
#K(9)[Blk 31 has the floors 1 to 12. A program looks for the groups of floors that leave the least inside. \
  What does it print for two groups, and what for three? #rest \
  Are there two kinds of floors here, or three? #rest \
  What does it prove when a program prints three groups? How can you find out whether there is more behind it?][#ln(1)]
#tint-note([Lobang])[*The steps of k-means* need both steps and the end: every row joins the nearest centroid, every centroid moves to the mean of its rows, until nothing changes. *An example of clustering* needs its columns: customers by how often they come and what they buy. “Shops use it” is not enough.]

#page-end()
#land(4)
#Q(11, parts: true)[
  A hardware shop wants to write to its customers, but not the same letter to everybody. So it looks for groups of customers who buy alike. For six customers it has counted one year: bags of cement and packs of light bulbs. It uses k-means with k = 2. The centroids start on customers 1 and 2.
  #block(above: 0.5em, below: 0.4em, ruled((56mm,) + (1fr,) * 6, ([customer],) + range(1, 7).map(str), (
    [bags of cement], ..cells(D.shop.cement),
    [packs of light bulbs], ..cells(D.shop.bulbs),
    [squared distance to customer 1], ..cells(D.shop.to.at(0)),
    [squared distance to customer 2], ..cells(D.shop.to.at(1))), row-h: 5.3mm))
  #part("a", m: 2)[Distinguish between the k of k-means and the k of k-nearest neighbours. #lines(2, gap: 6.2mm)]
  #part("b", m: 3)[Calculate the four missing distances, and state the two groups after the first round. #lines(1, gap: 6.2mm)]
  #part("c", m: 2)[Calculate the two new centroids. #lines(1, gap: 6.2mm)]
  #part("d", m: 1)[State when the algorithm stops. #lines(1, gap: 6.2mm)]
  #part("e", m: 2)[In the end customers 1, 2 and 3 are in one group. The owner writes “builders” over it. Describe one thing that the group shows and one thing that it does not show. #lines(2, gap: 6.2mm)]
  #part("f", m: 2)[Suggest, with a reason, how the owner could find out whether two is a good number of groups. #lines(2, gap: 6.2mm)]
]
#K(4)[The water company of question 10 writes to you: “Your home is in group 3.” \
  What does this say about your home? #rest \
  Who would be glad to have the list of all homes in group 3? #rest \
  The company only needs to know how much water the whole block uses. How can it find out without a list of homes? #rest]
#grid(columns: (1fr, 1fr), column-gutter: 7mm, align: left + top,
  {
    sec([Down the chute], [ideas to throw away])
    block(above: 0pt, below: 0.3em, text(size: 8.8pt, fill: soft-ink)[Both are wrong. Write a true one under each.])
    for x in ([The computer has found two kinds of people.], [It has stopped, so these are the best groups.]) {
      chute(x, gap: 0.4em, after: 0pt)
      pad(left: 8mm, lines(1, gap: 6.6mm))     // a second line to write on
    }
  }, {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 1.9pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.8mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 4mm, align: horizon,
      window(F.no, w: 12mm, h: 10mm), chop(F.code, r: 8.8mm),
      { set text(size: 8.8pt); [#tick-box #h(2pt) Marked on the site]; linebreak(); v(0.6mm); [Date #blank(w: 24mm)] })
  })
#next-door-line[When somebody showers, does it knock?]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the guess, the worked example, questions 1 to 6.
      + Lesson 2: the two coins (below), questions 7 to 10.
      + Homework: question 11 and two doors.
    ]
    kp([Jio a friend], [two coins on squared paper])[Draw ten dots. Your friend lays two coins on the paper: the centres. Say for every dot which coin is nearer, then move both coins to the mean. How many rounds do you need? Can your friend find a start that needs more?]
    kp([Also can], [more than one right answer])[Question 3(c): two groups or three, if both reasons speak for the number. “Three, because less is left” earns nothing. Question 5(d): leave J out and look at it by itself, or ask for three groups. Question 8(d): measure the walk of every class from other places, too. Question 11(f): any way that tests the number.]
    kp([Two speeds], [same flat])[*More time:* in question 1 draw the lines from E, F and G to both centres before any sum. \ *Flying:* find two sounds to start on, so that a third is equally far from both. What should a program do then?]
  },
  foot: kp([Sources], [for the numbers])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
