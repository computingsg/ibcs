// Blk 4 #03-09: Convolutional neural networks. Its plan is blueprint/maps/a4-0309.json. Every picture of dots, its window and its
// empty sheets come from code/make_a4_0309_data.py, which works them out with code/window_of_nine.py.
#import "../learning.typ": *
#import "../neurons.typ": *
#import "../flat.typ": *   // after the kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.9", compact: true)
#let D = json("../gen/a4-0309.json")
#let c = F.colour

// a number with a true minus sign, and a row of numbers with room between them
#let num(n) = if n < 0 { "−" + str(-n) } else { str(n) }
#let row-of(xs, gap: 2.6mm) = box(xs.map(x => num(x)).join(h(gap)))
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// a part whose answer is written into a drawing: its letter and its words above, its marks at the right of them
#let drawn-part(l, body, m: none) = { plan((t: "m", m: m)); [(#l) #body #h(1fr) #marks(m)] }
// the lines of an exam answer
#let ex(n) = lines(n, gap: 6.4mm)

// the photo of one note: dark dots, drawn as level pieces
#let photo(d, w: 24) = {
  let u = w / d.side
  box(width: w * 1mm, height: w * 1mm, stroke: 0.9pt + ink, fill: white, clip: true, for (x, y, n) in d.runs { place(top + left, dx: x * u * 1mm, dy: y * u * 1mm, rect(width: n * u * 1mm, height: u * 1mm + 0.15pt, fill: ink)) })
}

#let pages = flat-pages[
#opener(
  before: (("A4.3.8", [weights that are learned]), ("A1.2.2", [a picture as numbers])),
  story: none,
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    Tonight a low hum comes with the knocks. Kaypoh turns half a second of sound into a small picture: time runs to the right, pitch goes up. It looks, writes down one word, knock or hum, and throws the picture away. But how does a machine look?
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      grid(columns: (1fr, auto), column-gutter: 3mm, align: (left + horizon, right + horizon),
        [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) Two pictures of 5 by 5 dots. Which one is the knock? \ #pick[A] #h(3mm) #pick[B] \ How many of the 25 dots does Kaypoh look at, at one time? \ #pick[1] #h(3mm) #pick[9] #h(3mm) #pick[25]],
        grid(columns: 2, column-gutter: 2mm, ..D.guess.map(nn-item)))
    })],
  side: {
    v(3.5mm)
    cut-of((heard: (3, 4), suspects: ("pump", "pipe", "child", "lift", "chair", "mortar")))
  })
#sec([Like this], [a window with nine numbers])
A knock is over in a moment, and it has low and high pitches at once: an upright line. A hum stays on one pitch and goes on: a level line. Kaypoh lays a small window over the picture. It is called a *filter* or a *kernel*, and it holds nine numbers. A black dot counts 1 and a white one 0.
#grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + horizon, left + horizon), nn-item(D.slide),
  [Each dot is multiplied by the number that lies on it, and the nine results are added up. The sum goes into the *feature map*. Then the window moves on by one dot, and all begins again. The length of this step is the *stride*.])
#grid(columns: (82mm, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  ruled((1fr, 36mm, 13mm), ([the window lies on], [the black dots lie under], [sum]),
    D.example.under.enumerate().map(((i, u)) => ([columns #(i + 1) to #(i + 3)], u.map(num).join([, ]), strong(num(D.example.row.at(i))))).flatten(), row-h: 5.4mm),
  [One row further down, the picture looks the same. So every row of the map is #D.example.row.map(num).join([, ]). Then *ReLU* turns every number below 0 into 0. What is left is #D.example.after.map(num).join([, ]): here is an upright line.])
In a real network nobody writes the nine numbers. They are weights, and the network learns them.
#tint-note([Your turn])[The knock comes a little later, in column 4. Write one row of the map. #blank(w: 34mm)]

#page-end()
#sec([Die die must know], [three facts])
+ A filter does the same sum at every place: multiply, add up, write down.
+ A *convolutional layer* has many filters. Each of them makes a feature map of its own.
+ *Pooling* makes a map smaller. Max pooling keeps only the largest number of each square of 2 by 2.

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Kaypoh has a second filter, the first one turned. Its rows are −1 −1 −1, then 2 2 2, then −1 −1 −1. We call the first one upright and this one level. Lay both of them over the hum, and fill in the maps.
  #grid(columns: (1fr, 1fr), column-gutter: 6mm,
    [#drawn-part("a", m: 1)[the upright filter] #v(-1mm) #nn-item(D.one.a)],
    [#drawn-part("b", m: 2)[the level filter] #v(-1mm) #nn-item(D.one.b)])
  #part("c", m: 1)[What does the level filter write when it runs over the knock of the example? #rest]
  #part("d", m: 1)[In one sentence: what does each of the two find, and what does it miss? #ln(1)]
]
#Q(2, parts: true)[
  Two knocks and the hum, all in one picture. Fill in the three empty sheets, one after the other.
  #v(1mm)
  #nn-item(D.two)
  // each letter stands under its sheet
  #block(above: 1.2mm, grid(columns: (67mm, 37mm, 37.2mm, auto), ..(none, ("a", 2), ("b", 1), ("c", 2)).map(x => if x == none { [] } else { plan((t: "m", m: x.at(1))); [(#x.at(0)) #h(1.5mm) #marks(x.at(1))] })))
  #part("d", m: 1)[The picture has 36 dots. How many numbers go on to the next layer? #blank(w: 24mm)]
]
#Q(3, parts: true)[
  A picture of #D.three.dots by #D.three.dots dots holds one knock and nothing else. The filter is the upright one. All rows of the map are the same, so one row is enough.
  #table-part("a", m: 2, ruled((44mm, 1fr, 1fr), ([the knock stands in column], [one row of the map after ReLU], [one row after max pooling]),
    D.three.where.enumerate().map(((i, x)) => ([#x], if i == 0 { row-of(D.three.first.row, gap: 4mm) } else { [] }, if i == 0 { row-of(D.three.first.pooled, gap: 4mm) } else { [] })).flatten(), row-h: 5.8mm, lefts: ()))
  #part("b", m: 1)[The knock moves on by one column. For which of the three moves is the pooled row the same? #ln(1)]
  #part("c", m: 1)[Why is this good for finding knocks? #rest]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  The gecko has turned the picture on its side: rows are columns now, and columns are rows.
  #part("a", m: 1)[The knock of the example comes in. What does Kaypoh get to see? #rest]
  #part("b", m: 1)[Which of its two filters finds something, and which word does Kaypoh write down? #ln(1)]
  #part("c", m: 1)[Somebody who sorts photos of coins turns every photo in all directions, on purpose, and trains with all of them. Why is that good for coins? #ln(1)]
  #part("d", m: 1)[Why is it bad for pictures of sounds? #ln(1)]
]
#Q(5, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top),
    [Kaypoh saves its battery. The pictures have 7 by 7 dots now, and the filter moves on by two dots at a time, to the right and down: its stride is 2. Since then some of the knocks are missing.
      #part("a", m: 1)[How large is the map with a stride of 1, and how large with a stride of 2? \ stride 1: #blank(w: 24mm) #h(2mm) stride 2: #blank(w: 24mm)]],
    move(dx: 9mm, nn-item(D.five)))
  #part("b", m: 2)[Stride 2: write one row of the map for a knock in column 4, and one for a knock in column 3. \ column 4: #blank(w: 34mm) #h(4mm) column 3: #blank(w: 34mm)]
  #part("c", m: 1)[In which of the seven columns is a knock still found, and why only there? #ln(2)]
  #part("d", m: 1)[What does the longer step save? #rest]
]
#Q(6, parts: true)[
  The pictures are gone, and two maps are left. Both were made with the upright filter, before ReLU.
  #part("a", m: 1)[Map 1 has three equal rows: #row-of(D.six.one). What was in the picture, and where? #rest]
  #part("b", m: 2)[Here is map 2. Which of these pictures fit? Tick all that do.
    #v(1mm)
    #grid(columns: (auto, 1fr, auto, 1fr, auto, 1fr, auto, 1fr, auto), align: horizon + center,
      move(dy: -2mm, nn-item((p: "window", rows: D.six.two, names: (p: "map 2"), sizes: false))),
      ..D.six.pictures.map(p => ([], stack(dir: ttb, spacing: 1.5mm, nn-item(p), tick-box))).flatten())]
  #part("c", m: 1)[With the level filter as well, what would you know that map 2 does not tell? #ln(1)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  Two teams look for dark spots on photos of the Sun. Team A takes one filter of 5 by 5. Team B takes one of 3 by 3, and lays a second one of 3 by 3 over the map of the first. Each filter has one bias as well.
  #part("a", m: 2)[How many numbers does each team have to learn? #h(3mm) A: #blank(w: 24mm) #h(3mm) B: #blank(w: 24mm)]
  #part("b", m: 1)[How many dots of the photo does one number of team B’s second map depend on? #rest]
  #part("c", m: 1)[“A bigger filter sees more, so team A is better.” What do you say? #ln(1)]
]
#Q(8, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top),
    [An app reads sheet music. It gets the photo of one note. Somebody tells what happens then, without a technical word. Write the right name beside each sentence. One name comes twice.
      #block(above: 0.7em, below: 0.3em)[convolutional layer#sep;*fully connected layer*#sep;input layer \ output layer with *softmax*#sep;pooling layer#sep;ReLU]],
    move(dx: 9mm, photo(D.eight, w: 24)))
  #table-part("a", m: 4, ruled((6mm, 1fr, 48mm), ([], [what happens], [name]), (
    [The photo comes in, 32 by 32 dots.],
    [Sixteen small windows run over it. One looks for upright lines, one for the edge of something dark.],
    [Whatever is below 0 becomes 0.],
    [Of every four numbers only the largest stays.],
    [More windows run over the maps. One looks for an upright line that ends in a dark blob.],
    [Every number that is left counts for every kind of note, each time with another weight.],
    [Four numbers come out, one for each kind of note. Together they make 1.]).enumerate().map(((i, x)) => (strong(str(i + 1)), x, [])).flatten(),
    lefts: (1,), row-h: (5.8mm, 8.6mm, 5.8mm, 5.8mm, 8.6mm, 8.6mm, 8.6mm), size: 9.1pt))
  #part("b", m: 1)[Why must the windows of sentence 5 come after those of sentence 2? #ln(1)]
  #part("c", m: 1)[With ReLU at the end, a smudged note gives four zeros. What would softmax still tell? #ln(1)]
]
#Q(9)[
  A filter adds up numbers that stand side by side. That makes sense only if neighbours have something to do with each other. Can such a network work with these data? Say why.
  #block(above: 0.6em, below: 0.3em, ruled((6mm, 72mm, 20mm, 1fr), ([], [the data], [can or cannot], [why]), (
    [Ships on a photo of a port, taken from the air],
    [One row for each pupil: height, shoe size, postal code, age],
    [The beat of a heart, 250 numbers a second],
    [How often each of 5,000 words stands in a book, in the order of the alphabet],
    [The depth of the sea, one number for every square of 10 by 10 metres]).enumerate().map(((i, x)) => (strong(str(i + 1)), x, [], [])).flatten(), lefts: (1,), row-h: 9.6mm))
]

#page-end()
#Q(10, parts: true)[
  A camera runs along the steel rope of a cable car and looks for broken wires. On the photo such a wire is one or two dots wide. The network has one layer, its filters are #D.ten.window by #D.ten.window, and the stride is #D.ten.step. It misses most of the broken wires.
  #part("a", m: 2)[One piece of the photo has #D.ten.dots by #D.ten.dots dots. At how many places does a filter lie on it? And how many would it be with a stride of 1? (From its first place to its last one it moves on by #D.ten.way dots.) \ stride #D.ten.step: #blank(w: 34mm) #h(4mm) stride 1: #blank(w: 34mm)]
  #part("b", m: 2)[Somebody takes a stride of 1 and filters of 3 by 3. What gets better, and what does it cost? #ln(2)]
  #part("c", m: 1)[A broken wire has two ends with a gap between them. Why do three layers find this more easily than one? #ln(1)]
]

#land(4)
#Q(11, parts: true)[
  An app guides people who are blind through a station. The phone films the floor, where two kinds of tiles can lie. Long bars say “walk along here”. Small round bumps say “stop, take care”. A convolutional neural network puts each picture into one of three classes: bars, bumps, plain floor.
  #part("a", m: 1)[State the name of the small grid of weights that moves over a picture. #ex(1)]
  #table-part("b", m: 2, grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top), [A piece of a picture and a grid of weights are shown. The stride is 1. Calculate the feature map.], nn-item(D.eleven)))
  #part("c", m: 2)[Outline what max pooling does, and one reason for it. #ex(2)]
  #part("d", m: 3)[Describe how the network gets from the dots of a picture to the class “bumps”. #ex(3)]
  #part("e", m: 2)[In all the training pictures the bars run away from the camera. At a corner they lie across the picture, and the app says “bumps, 0.93”. Explain this mistake, and how to mend it. #ex(2)]
  #part("f", m: 2)[The loss function is *cross-entropy*. It looks only at the share that the right class gets. For one picture this share is 0.9, for another one 0.2. State which of them has the larger loss, and outline what the training does about it. #ex(2)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [Knock on at least two doors.])
#K(2)[“My lines are two dots wide.” The upright filter of Kaypoh writes #D.door.wide and #D.door.wide there, and not #D.door.thin. \ What does it write if the picture is black all over? #rest \ Why is it good that the three numbers in each of its rows add up to 0? #rest \ Write one row of a filter that is four numbers wide. A line of two dots must give more than a line of one dot, and a picture that is black all over must give 0. #rest]
#K(3)[“I always begin at the edge.” In a picture of 5 by 5 dots the knock stands in column 1. \ Write one row of the map after ReLU. #rest \ Is this knock found? Why? #rest \ Now a frame of white dots is laid around the picture. This is called *padding*. How large is the map now, and where does the first 6 stand? #rest]
#K(4)[An app names eight knots for climbers. It was trained with 2,000 photos of each. You hold the phone over a plate of noodles. It says: “figure eight, 0.62”. \ Why does it not say “this is no knot”? #rest \ What does 0.62 say, and what does it not say? #rest \ What would you change? #rest]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([The network knows what a knock is.], [An engineer writes the numbers in the filters.], [Pooling learns which numbers to keep.], line-gap: 7.4mm, gap: 1.5em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list([Count the places, not the dots. 6 dots, a filter of 3, a stride of 1: 4 places.],
      [“The network finds it” is too short. Say which layer, what goes in and what comes out.],
      [A number in a map is not yet an answer. Say what it means: “here is an upright line”.])
    v(2mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[“The hum is the pump on the roof,” you say. \ “I said so in March,” says the Auntie.]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.2.2")[A picture has 32 by 32 dots, and each dot takes one byte. How many bytes is that? #blank(w: 24mm)]
    v(0.6mm)
    M("B2.2.2")[#mono(size: 8.6pt, "pic") is a list of rows, and everything is counted from 0. Which dot is #mono(size: 8.6pt, "pic[3][0]")? #blank(w: 26mm)]
    v(0.6mm)
    M("A1.1.8")[Pooling throws numbers away, and nobody gets them back. What is a compression called that does the same? #blank(w: 24mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[Three models, one ceiling. Which one stays?]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the guess, the worked example, Landing 1.
      + Lesson 2: Landing 2 and question 8.
      + Homework: questions 7, 9 and 10, and one door.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [a picture through a window])[Draw a picture of 5 by 5 dots with one or two lines in it, and keep it secret. Show only the map of the upright filter. Can your friend draw your picture? Then show the map of the level one as well.]
    kp([Also can], [more than one right answer])[Question 10(b): any gain and any cost that come with a reason. At door 2 more than one row is right. At door 4 the marks are for the reason.]
    kp([Two speeds], [same flat])[*More time:* write the nine numbers on tracing paper, and slide it over the pictures. \ *Flying:* make a filter that finds the end of a line, and try it on a picture of your own.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
