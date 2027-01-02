// The problem set of Level 1 in Blk 4 (A4.1, SL and HL): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a4-01.json, and its games, bills and speeds come from code/make_a4_01_party_data.py (model:
// code/ten_seconds.py). Question 5 is real. The characters on the pieces are outlines (typeset/art/chess-pieces.json).
// A booklet imports this file and places `pages` and `key`.
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A4.1")
#let D = json("../gen/a4-01-party.json")
#let c = P.colour
// what the sentences of the pages say in words
#assert(D.games.len() == 6 and D.games.at(5) == (6, "cannon", "elephant", "black") and D.wait == 10 and D.larger == 4 and D.start == 5, message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
#let num(n) = { let s = str(n); if s.len() > 3 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
#let dotted(w: 1fr, h: 5.8mm) = box(width: w, height: h, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))
#let tick = count-box.with(w: 13mm, h: 5.4mm)

// ---------- red's half of the board before a game, with four first moves. A point is (lines from the left, lines from the foot) ----------
#let signs = json("../art/chess-pieces.json").pieces
#let red = rgb("#a8201a")
#let half-board(u: 6.3) = {
  let (w, h) = (8 * u + 7, 4 * u + 9.6)
  let X(x) = 3.5 + x * u
  let Y(y) = 4.2 + (4 - y) * u
  let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
  let seg(a, b, s) = place(top + left, line(start: (X(a.at(0)) * 1mm, Y(a.at(1)) * 1mm), end: (X(b.at(0)) * 1mm, Y(b.at(1)) * 1mm), stroke: s))
  let wood = 0.6pt + rgb("#8a6b45")
  let piece(kind, x, y) = at(X(x) - 0.43 * u, Y(y) - 0.43 * u, circle(radius: 0.43 * u * 1mm, fill: white, stroke: 0.9pt + red, inset: 0pt, align(center + horizon,
    image(bytes("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path fill='#a8201a' d='" + signs.at(kind).d + "'/></svg>"), format: "svg", width: 0.56 * u * 1mm))))
  // an arrow from one point to another, which begins at the rim of the piece and ends just before the point
  let arrow(a, b) = {
    let (p, q) = ((X(a.at(0)), Y(a.at(1))), (X(b.at(0)), Y(b.at(1))))
    let (dx, dy) = (q.at(0) - p.at(0), q.at(1) - p.at(1))
    let l = calc.sqrt(dx * dx + dy * dy)
    let (ex, ey) = (dx / l, dy / l)
    let (s, e) = ((p.at(0) + ex * 0.47 * u, p.at(1) + ey * 0.47 * u), (q.at(0) - ex * 0.9, q.at(1) - ey * 0.9))
    let tip(k) = ((e.at(0) - ex * 1.9 + k * ey * 0.95) * 1mm, (e.at(1) - ey * 1.9 - k * ex * 0.95) * 1mm)
    place(top + left, line(start: (s.at(0) * 1mm, s.at(1) * 1mm), end: ((e.at(0) - ex * 1.2) * 1mm, (e.at(1) - ey * 1.2) * 1mm), stroke: 1.2pt + ink))
    place(top + left, polygon(fill: ink, stroke: none, (e.at(0) * 1mm, e.at(1) * 1mm), tip(1), tip(-1)))
  }
  let name(body, x, y) = at(X(x) - 8, Y(y) - 1.6, box(width: 16mm, height: 3.2mm, align(center + horizon, box(fill: rgb("#f3e6cf"), inset: (x: 0.6mm, y: 0.35mm), cond(body, weight: 700, size: 7.4pt)))))
  box(width: w * 1mm, height: h * 1mm, {
    at(0, 0, rect(width: w * 1mm, height: h * 1mm, fill: rgb("#f3e6cf"), stroke: 0.9pt + rgb("#8a6b45"), radius: 1mm))
    for y in range(5) { seg((0, y), (8, y), wood) }
    for x in range(9) { seg((x, 0), (x, 4), wood) }
    seg((3, 0), (5, 2), wood); seg((5, 0), (3, 2), wood)
    at(0, 0.5, box(width: w * 1mm, align(center, cond([RED’S HALF OF THE BOARD, AND FOUR FIRST MOVES], weight: 700, size: 6.6pt, fill: rgb("#6b4f2e"), track: 0.05em))))
    arrow((7, 2), (4, 2)); arrow((1, 0), (2, 2)); arrow((2, 0), (4, 2)); arrow((6, 3), (6, 4))
    name([horse], 0.72, 1); name([elephant], 4.1, 0.95); name([cannon], 5.5, 1.56); name([soldier], 6.98, 3.5)
    for (i, k) in ("chariot", "horse", "elephant", "advisor", "general", "advisor", "elephant", "horse", "chariot").enumerate() { piece(k, i, 0) }
    piece("cannon", 1, 2); piece("cannon", 7, 2)
    for x in (0, 2, 4, 6, 8) { piece("soldier", x, 3) }
  })
}
#let bill(k) = box(width: 57mm, height: 10.6mm, fill: white, stroke: 0.8pt + ink, radius: 1mm, inset: (x: 2.4mm), align(horizon, {
  set par(leading: 0.5em)
  grid(columns: (1fr, auto), align: (left + horizon, right + horizon), text(font: "Fira Mono", size: 7.6pt)[1 GPU, #num(D.gpu) looks a second \ *rented for #D.bills.at(k)*], text(weight: 700, size: 13pt, fill: c.deep, k))
}))

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + horizon, right + top),
  [*After dinner, Ah Gong gets out his Chinese chess set, but his old partner has moved away.* So you put a program on your old phone. All that you need to know of the game: each side has 16 pieces, and whoever traps the other side’s general wins. To choose a move, the network of your program looks at #D.boards boards that could come next. The phone makes #D.phone looks a second, and Ah Gong waits ten seconds for a move, not longer. The program and its numbers are invented. The questions come from Level 1.],
  half-board())

#Q(1)[
  #grid(columns: (1fr, 75mm), column-gutter: 6mm, align: (left + top, right + top),
    [The program plays against itself, and nobody shows it a good move. It keeps points for four first moves, #D.start each to begin with. After a game, the winner’s first move gets 1 more and the loser’s 1 less. A draw changes nothing. The more points, the more often the program takes this move.],
    table(columns: (11mm, 22mm, 26mm, 16mm), rows: (auto,) + (4.9mm,) * D.games.len(), align: (x, y) => (if x == 0 { center } else { left }) + horizon, inset: (x: 4pt, y: 1.6pt), stroke: grey-lines,
      ..thead([game], [red begins with], [black answers with], [who wins]), ..D.games.flatten().map(x => [#x])))
  #near("a", m: 2)[Points after the six games: cannon #tick(w: 11mm) #h(1.5mm) horse #tick(w: 11mm) #h(1.5mm) elephant #blank(w: 11mm) #h(1.5mm) soldier #blank(w: 11mm)]
  #near("b", m: 1)[Which first move does the program take most often now? #dotted()]
  #near("c", m: 1)[In game 6, red began well, and lost by a careless move near the end. The cannon lost a point for it. What does the program not find out? #dotted()]
]

#Q(2, parts: false)[
  Ah Gong does not want to type. So the camera must read the board, and a second network has to name its pieces: 14 kinds, carved in wood. Tick, and give the reason.
  #block(above: 0.5em, below: 0.3em, width: 100%, pad(left: 6mm, table(columns: (72mm, 11mm, 14mm, 1fr), rows: (auto,) + (9.2mm,) * 4, align: (x, y) => (if x in (1, 2) { center } else { left }) + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
    ..thead([is this possible?], [can], [cannot], [because]),
    ..([learn from photos without names, and say which heap is the general], [learn the names on a rented GPU, and name the pieces on the phone], [play in the park, where the phone has no internet], [take a network with four times as many sums in each look, and still move in time]).map(x => ({ set par(leading: 0.46em); text(size: 9.8pt, x) }, tick-box, tick-box, [])).flatten())))
]

#Q(3)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    [You rented a GPU twice. One version of your program learned from Ah Gong’s notebook: #D.notebook.at(0) old games of #D.notebook.at(1) boards, and for every board the move that was played. The network looked at each of these boards #D.notebook.at(2) times. The other version played against itself. Now only the bills are left.],
    { v(1mm); rotate(-0.8deg, bill("P")); v(-1.6mm); rotate(0.7deg, bill("Q")) })
  #near("a", m: 2)[Go back from the bills. How many looks did they buy? #h(1mm) P: #tick() million #h(2mm) Q: #tick() million]
  #near("b", m: 2)[Which bill is for the notebook? Show the sum. Which kind of learning was it? #linebreak() #dotted()]
  #near("c", m: 1)[In the other version, a game was #D.alone.at(0) moves, with #D.alone.at(1) looks for each. How many games did it play against itself? (Leave out the looks for learning from them. There are few.) #tick(w: 18mm)]
]
#page-end()

#Q(4)[
  #grid(columns: (1fr, 50mm), column-gutter: 7mm, align: (left + top, left + top),
    {
      [After a month of games against itself, the program wins every evening. One Friday, the board stays in the cupboard.]
      near("a", m: none)[What does the program get its points for? What did you want it for?]
    },
    { v(1mm); notice([On the fridge], turn: 0.9deg)[“One more game” is not a number.] })
  #block(above: 0.2em, below: 0.42em, width: 100%, with-marks(1, pad(left: 6mm, dotted(h: 6.6mm))))
  #near("b", m: 2)[Write a better rule. The phone must be able to count what earns a point and what costs one. #linebreak() #dotted(h: 6.6mm) #linebreak() #dotted(h: 6.6mm)]
  #near("c", m: 1)[How could a program collect the points of your rule, and still be a bad partner? #linebreak() #dotted(h: 6.6mm)]
]

#Q(5)[
  This one is real. In 2017, a program learned Western chess from the rules alone, in nine hours and 44 million games against itself. 5,000 chips played these games, and 64 chips used them to change the network. Each move took 800 looks. Later, it played a match on just 4 chips.
  #near("a", m: 2)[Which kind of learning was it? Which chips did the training, and which did inference? #linebreak() #dotted(h: 6.6mm)]
  #near("b", m: 1)[Why did the playing need so many more chips than changing the network? #linebreak() #dotted(h: 6.6mm)]
  #near("c", m: 1)[Why were 4 chips enough in the match? #dotted()]
]

#Q(6)[
  A firm builds a table that plays Chinese chess, with a camera and a small screen. 80 community clubs want one each. In many of them, the Wi-Fi does not reach the corner where people play.
  #near("a", m: 2)[*Outline* how transfer learning saves the firm work when the table has to name the pieces. #lines(2, gap: 6.8mm)]
  #near("b", m: 2)[*Suggest* hardware for choosing the moves. Justify it with a fact from the case. #lines(2, gap: 6.8mm)]
  #near("c", m: 4)[At night, each table could go on learning from the games of the day. *Discuss* this idea. #lines(5, gap: 6.8mm)]
]

#sec([Double confirm], [check yourself], note: [Colour a flat’s window when its questions are right.])
#grid(columns: (72mm, 1fr, auto), column-gutter: (4mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL and HL: all #in-words.at(P.questions.fold(0, (n, x) => n + x.boxes.sl)) make *#num(P.box_totals.sl)*.],
  windows(w: 17mm, h: 9mm, gap: 4mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[SL: go on to \#04-01.]
]

#let key = key(
  intro: [One paper for SL and HL, with questions from both flats of Level 1. None says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After Level 1, with its pages closed.
      + Learners add up their boxes before any marking.
      + Somebody who plays Chinese chess can show the four first moves. Nobody needs the rules.
    ],
    kp([For real], [question 5])[The program is AlphaZero. It learned Western chess, Japanese chess (shogi) and Go in the same way. Its chips were TPUs: 5,000 of the first kind, 64 of the second. The later paper in _Science_ (2018) says 16 in place of 64, and the answers stay the same. What we call a look, the paper calls a simulation.],
    kp([New here], [Q1])[Some learners count how often a first move was played, and leave out who won. Ask them to write +1 and −1 beside each game, and then to add up.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ])] }),
)
