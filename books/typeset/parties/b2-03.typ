// Blk 5, Level 3: the problem set, the mixed review of the level (syllabus B2.3.1 to B2.3.4).
// The ring, the listings and the lists come from ../gen/b2-03-party.json, which
// ../../code/make_b2_03_party_data.py writes by running the code. Answers are not kept here.
// No question says which flat it comes from: the numbers of the flats stand only beside the windows.
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("B2.3")
#let D = json("../gen/b2-03-party.json")
#let c = P.colour
#let size = 7pt
#let k(s) = box(raw(s))
#let as-list(v) = "[" + v.map(str).join(", ") + "]"
#let soft(body) = text(size: 8.6pt, fill: soft-ink, body)
#let boxes = P.questions.fold(0, (n, x) => n + x.boxes.sl)
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let small(body) = text(font: "Fira Sans", stretch: 75%, size: 7.6pt, fill: soft-ink, body)
#let ruled = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })

// ---------- the ring of the first page: the players at their positions, and the way the parcel goes ----------
// the parcel: a box tied with string
#let parcel(w: 5mm) = box(width: w, height: w, {
  place(top + left, rect(width: w, height: w, radius: 0.5mm, fill: c.tint, stroke: 0.7pt + ink))
  place(top + left, dx: w / 2, line(length: w, angle: 90deg, stroke: 0.6pt + c.deep))
  place(top + left, dy: w / 2, line(length: w, stroke: 0.6pt + c.deep))
})
#let ring-box() = block(width: 100%, stroke: 0.8pt + ink, radius: 3pt, clip: true, breakable: false, {
  block(width: 100%, fill: ink, inset: (x: 6pt, y: 3.2pt), below: 0pt, cond([THE RING#sep;#D.count PLAYERS], weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  block(width: 100%, inset: (x: 3pt, top: 3pt, bottom: 4pt), above: 0pt, {
    let n = D.ring.len()
    let wide = 35mm
    let mid-y = 19mm
    let far = 11.4mm                // from the middle of the ring to the middle of a player
    let r = 3.3mm
    align(center, box(width: wide, height: 38mm, {
      // the way round, drawn as a dashed circle with an arrow head where it goes down on the right
      place(top + left, dx: wide / 2 - 5.4mm, dy: mid-y - 5.4mm, circle(radius: 5.4mm, stroke: (paint: c.deep, thickness: 0.7pt, dash: (1.4pt, 1.6pt))))
      place(top + left, dx: wide / 2 + 5.4mm - 1.3mm, dy: mid-y - 0.6mm, polygon(fill: c.deep, stroke: none, (0mm, 0mm), (2.6mm, 0mm), (1.3mm, 2.2mm)))
      place(top + left, dx: wide / 2 - 2.5mm, dy: mid-y - 2.5mm, parcel())
      for (i, letter) in D.ring.enumerate() {
        let a = -90deg + i * 360deg / n
        let x = wide / 2 + far * calc.cos(a)
        let y = mid-y + far * calc.sin(a)
        place(top + left, dx: x - r, dy: y - r, circle(radius: r, fill: if i == 0 { c.tint } else { white }, stroke: (if i == 0 { 1.1pt } else { 0.7pt }) + ink,
          align(center + horizon, text(font: "Fira Sans", weight: 700, size: 9pt, letter))))
        let x2 = wide / 2 + (far + 5.7mm) * calc.cos(a)
        let y2 = mid-y + (far + 5.7mm) * calc.sin(a)
        place(top + left, dx: x2 - 2.5mm, dy: y2 - 1.5mm, box(width: 5mm, align(center, text(font: "Fira Mono", size: 6.8pt, fill: soft-ink, str(i)))))
      }
    }))
    v(-1.4mm)
    set par(leading: 0.45em)
    text(size: 8.6pt)[A letter is a player, and a number is a position. The parcel starts at 0.]
  })
})

#let pages = party-pages[
#title-block()
#grid(columns: (1fr, 52mm), column-gutter: 7mm, align: (left + top, left + horizon),
  [*At the block party, six neighbours stand in a ring and pass a parcel while the music plays. When the music stops, the player who holds the parcel is out.* The parcel starts at position 0 and moves on by one player every second. After each round the ring closes up. The players keep their order and are numbered from 0 again, and the parcel goes back to position 0. The last player in the ring keeps it. The questions mix the flats of Level 3, and none says which flat it is from.],
  notice([To all players], turn: -1deg)[The parcel is a 5 kg bag of rice. Pass it. Do not throw it.])
#v(-0.4mm)
#grid(columns: (39mm, 56.5mm, 1fr), column-gutter: 3mm, align: (left + top, left + top, left + top),
  ring-box(),
  listing(D.py_parcel, lang: "python", title: "the program in Python", size: size),
  listing(D.jv_parcel, lang: "java", title: "in Java", size: size))
#v(-1.8mm)
#soft[The list holds the seconds of music in each round. #k("%") gives the rest of a division: #k("13 % 5") is 3.]

#v(1fr)
#Q(1)[
  #grid(columns: (96mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    {
      set text(size: 9.2pt)
      table(columns: (10mm, 14.5mm, 12.5mm, 1fr, 25mm, 9mm), rows: (auto,) + (7mm,) * D.music.len(), align: center + horizon, inset: (x: 3pt, y: 2pt), stroke: ruled,
        ..thead([round], [`seconds`], [`count`], [the ring, from 0], [`pick` hands back], [out]),
        ..D.music.enumerate().map(((n, s)) => ([#(n + 1)], k(str(s)), [], if n == 0 { text(font: "Fira Mono", size: 8.6pt, tracking: 0.12em, D.ring.join("")) } else [], count-box(w: 10mm, h: 5.4mm), [])).flatten())
    },
    [Follow the program through its five rounds. Before each round, write the ring as letters, from position 0.
     #part("a", m: 3)[Fill in the table.]
     #part("b", m: 1)[Player #blank(w: 9mm) keeps the parcel. \ The last line prints #blank(w: 9mm) #k("left").]])
]

#v(1fr)
#Q(2)[
  The gecko has two tries at the Python program. Python shows no error message for either. \
  *Try 1.* It moves the line #k(D.step) up, so that it is the first line of the body of the loop.
  #part("a", m: 1)[Now the program prints the positions #blank(w: 8mm), #blank(w: 8mm), #blank(w: 8mm), #blank(w: 8mm) and #blank(w: 8mm).]
  #part("b", m: 1)[In round 1, player #blank(w: 9mm) can never be out, however long the music plays. Outline why. #lines(1, gap: 6.4mm)]
  *Try 2.* That line goes back, and the line #k(D.start) moves down: it is now the first line of the body.
  #part("c", m: 1)[Now it prints #blank(w: 8mm), #blank(w: 8mm), #blank(w: 8mm), #blank(w: 8mm) and #blank(w: 8mm), and its last line prints #h(1mm) #count-box(w: 10mm) #h(1mm) #k("left").]
  #part("d", m: 1)[The first round that names a position where nobody stands is round #h(1mm) #count-box(w: 10mm)#h(0.9mm): \ it names position #blank(w: 8mm), and only #blank(w: 8mm) players are in the ring.]
  #soft[In Java, try 2 does not compile: the last line cannot find #k("count").]
]

#page-end()
#Q(3)[
  #grid(columns: (58mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.py_while, lang: "python", title: "Python, from line " + str(D.while_from), size: size, start: D.while_from),
    [A cousin's loop ends the game when one player is left. For the printed music it prints the same lines.
     #part("a", m: 1)[The uncle at the speaker plays two rounds too many: #k("music = " + as-list(D.more)). The printed program stops in line 2, in Python and in Java, with `count` at #h(1mm) #count-box(w: 10mm) #h(1mm) in pass #h(1mm) #count-box(w: 10mm)#h(0.9mm).]])
  #part("b", m: 1)[Line 2 is not at fault. A pass should start only if #blank(w: 62mm).]
  #part("c", m: 1)[For #k("music = " + as-list(D.few)) the cousin's loop stops with an error at #k("music[n]"), with `n` at #blank(w: 8mm).]
  #part("d", m: 1)[Zhng its test for a list that runs out: #h(1mm) #k("while count > 1") #blank(w: 12mm) #k("n <") #blank(w: 26mm)#k(":")]
]

#Q(4)[
  Every player takes something home, by place: the first one out is 6th, and the winner is 1st.
  #part("a", m: 1)[Here are two versions of the rule. Fill in the table with what each call hands back.
    #block(width: 100%, above: 0.5em, below: 0em, breakable: false, grid(columns: (49.5mm, 49.5mm, 1fr), column-gutter: 3mm, align: (left + top, left + top, left + top),
      listing(D.py_prize_1, lang: "python", title: "Version 1", size: size),
      listing(D.py_prize_2, lang: "python", title: "Version 2", size: size),
      {
        set text(size: 9.2pt)
        table(columns: (1fr, 15.5mm, 15.5mm), rows: (auto,) + (6.2mm,) * D.places.len(), align: center + horizon, inset: (x: 2.6pt, y: 2.2pt), stroke: ruled,
          ..thead([the call], [version 1], [version 2]),
          ..D.places.map(p => (align(left, k("prize(" + str(p) + ")")), [], [])).flatten())
        v(-1.5mm)
        soft[Java writes #k("else if") for #k("elif").]
      }))]
  #part("b", m: 1)[In version 2, #k("place == 1") is asked only when #k("place <= 3") is #blank(w: 12mm), so line 5 can #blank(w: 12mm) run.]
  #part("c", m: 1)[Write `if` for `elif` in version 2. The winner still gets a #blank(w: 13mm), as `return` #blank(w: 11mm) the function.]
]

#Q(5)[
  #grid(columns: (104mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    code-paper(rows: 10, gap: 5.9mm),
    [The player at position 0 says that position 0 is picked too often. The function #k("zeros(count, music)") plays a game as the printed program does and returns how many rounds pick position 0.
     #part("a", m: 1)[*State* what #k("zeros(" + str(D.test.count) + ", " + as-list(D.test.music) + ")") must return. #h(1mm) #count-box(w: 10mm)]
     #part("b", m: 4)[*Construct* the function on the lines. It must call `pick`.]])
]

#sec([Double confirm], [check yourself], note: [Do this before you look at the answers.])
#grid(columns: (1fr, 85mm, 19mm), column-gutter: 5mm, align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. The #in-words.at(boxes) boxes make *#P.box_totals.sl*. A different total means a bug in a box. Find it before the gecko does.],
  {
    windows(w: 9.6mm, h: 8.4mm, gap: 2mm)
    v(-1.2mm)
    set par(leading: 0.5em)
    text(size: 8.6pt, fill: soft-ink)[Then mark the rest on the site. It says which flat each question came from. Colour a window when the questions from that flat are right.]
  },
  {
    qr(width: 15mm)
    v(-2mm)
    set par(leading: 0.45em)
    site-page(P.code, text(size: 8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.4pt, P.code)])
  })
#v(1fr)
#next-floor[There, the same job is done fast or slowly.]
]

#let key = key(
  intro: [This is the mixed review of Level 3. Its questions come in no order, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After the last flat of Level 3, with the flat pages closed. Choosing the idea is part of each question.
      + Learners add up their boxes with a thick edge before any marking. The total checks them without showing an answer.
    ],
    kp([Play it], [before question 2])[Six learners stand in a ring and pass a pencil case, one player a second, while one learner counts the seconds aloud. Play the game as printed, then with the gecko's first try. Ask each player what was different.],
    kp([For real], [an old problem])[Counting out round a ring until one person is left is the Josephus problem, and the textbook Concrete Mathematics treats it in its first chapter. Flying: every second player is out, and the count goes on from where it stopped. Who of the six is left?]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Source for the fact on this page.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ]) #h(4pt) The game, the players and what they take home are invented.] }),
)
