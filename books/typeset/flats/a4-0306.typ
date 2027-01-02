// Blk 4 #03-06: Reinforcement learning. Its plan is blueprint/maps/a4-0306.json. The tray, its ways and numbers, the three runs,
// the twelve nights and the two towels come from code/make_a4_0306_data.py.
#import "../learning.typ": *
#import "../neurons.typ": *
#import "../flat.typ": *   // after the kits, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.3.6", compact: true)
#let D = json("../gen/a4-0306.json")
#let c = F.colour

#let num(n) = { let s = str(calc.abs(n)); (if n < 0 { "−" } else { "" }) + if calc.abs(n) >= 1000 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes, and nearly as far as the marks where they stand at its end
#let rest = box(width: 9fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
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
  ..items.pos().map(x => block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); #x]))
// a number in a frame: one of the first nights
#let framed(n) = box(stroke: 0.9pt + c.deep, radius: 1.5pt, inset: (x: 3.4pt, y: 1.6pt), baseline: 18%, strong(str(n)))

// the cut through Blk 31: a marble on the fourth floor, and what made it bounce is new on the list
#let on-the-list = (heard: (3, 4), marble: 4, suspects: ("robot", "pipe", "marble", "child", "pump", "lift", "chair", "mortar"), new: ("robot",))
#let R = D.runs

#let pages = flat-pages[
#opener(
  before: (("A4.1.1", "Kinds of learning"),),
  story: [On the site, lesson A4.3.6 lets a robot look for its battery.],
  side: { v(3mm); cut-of(on-the-list) },
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    Tonight it is a real marble. Somebody on the fourth floor has built a robot that learns a game: two knobs tilt a tray, and a marble has to roll past the holes to the goal. Nobody shows it how. It gets points, and it practises at night.
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) Three tilts lead to the goal, and only the last one brings points. \ After one run, how many of the three count as good? #h(1fr) #pick[one] #h(3mm) #pick[all three] \ After which run does the first one count as good? #h(1fr) #pick[1] #h(3mm) #pick[3] #h(3mm) #pick[10]]
    })])
#sec([Like this], [six words for one robot, and how the points walk back])
#grid(columns: (49mm, 1fr), column-gutter: 5mm, align: left + horizon,
  {
    nn-item(D.way)
    v(-1.2mm)
    text(size: 8.4pt, fill: soft-ink)[The line is the *marked way*.]
  },
  ruled((27mm, 1fr), ([word], [in the marble game]), (
    [*agent*], [the program that turns the two knobs],
    [*environment*], [the tray with its holes and its wall, and the marble],
    [*state*], [the square in which the marble lies],
    [*action*], [one tilt: up, right, down or left],
    [*reward*], [#D.goal points for the tilt into the goal, 0 for every other tilt],
    [*policy*], [what to do in every state: for each square one tilt]), lefts: (0, 1), row-h: 5.3mm, size: 9.2pt))
#v(1.5mm)
Now the marble lies three tilts before the goal: right, down, down. Each tilt has a *value*, the robot’s estimate of what it brings in the end. At first every value is 0. After a tilt the robot looks at what it brought. At the goal that is #D.goal. Anywhere else it is #D.later of the value that the next tilt has so far, because points that come later count less. Then the old value moves half of the way towards this number. The half is the *learning rate*.
#ruled((18mm, 1fr, 1fr, 1fr), ([], [tilt 1], [tilt 2], [tilt 3, into the goal]), (
  [at first], [0], [0], [0],
  [run 1], [0], [0], [from 0 half of the way to #D.goal: *#R.at(0).at(2)*],
  [run 2], [0], [#D.later of #R.at(0).at(2) is 40, half of the way: *#R.at(1).at(1)*], [from #R.at(0).at(2) half of the way to #D.goal: *#R.at(1).at(2)*],
  [run 3], [#D.later of #R.at(1).at(1) is 16, half of the way: *#R.at(2).at(0)*], [#D.later of #R.at(1).at(2) is 60, half of the way: *#R.at(2).at(1)*], [from #R.at(1).at(2) half of the way to #D.goal: *#R.at(2).at(2)*]), row-h: 5.8mm, size: 9.2pt)
#v(0.5mm)
Only the last tilt is ever paid. But in every run the news of it walks one tilt further back.
#tint-note([Your turn])[In run 3, #D.later of the value of tilt 2 was 16. Why does tilt 1 get #R.at(2).at(0) and not 16? \ #rest]

#page-end()
#sec([Die die must know], [three facts])
#facts-row([In *reinforcement learning* an agent acts, sees the new state and gets a reward, a number. Nobody shows it the right action.],
  [It looks for the policy with the largest *cumulative reward*: all the points of a run added up, and not only the next one.],
  [*Exploration* tries an action whose value is not well known yet. *Exploitation* takes the action that has been best so far.])
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  *A second robot goes the whole way.* It does everything as the first one does, but its learning rate is 1: a value moves the whole way and not half of it. Fill in its values.
  #table-part("a", m: 3, ruled((34mm, 1fr, 1fr, 1fr), ([the second robot], [tilt 1], [tilt 2], [tilt 3]), ([run 1], [0], [0], [], [run 2], [0], [], [], [run 3], [], [], []), row-h: (6.6mm, 7.4mm, 7.4mm)))
  #part("b", m: 1)[In run 4 a draught blows through the room. At the last tilt the marble drops into a hole: 0 points. What is tilt 3 worth after this run? First robot: #blank(w: 16mm) second robot: #blank(w: 16mm)]
  #part("c", m: 1)[Which robot would you take for a room with draughts? Give the reason. #ln(2)]
]
#Q(2, parts: true)[
  *Run 4 of the first robot,* without a draught. Before it the values are #R.at(2).map(x => [#x]).join([, ], last: [ and ]).
  #part("a", m: 3)[Work out the new values. #h(2mm) tilt 1: #blank(w: 20mm) #h(2mm) tilt 2: #blank(w: 20mm) #h(2mm) tilt 3: #blank(w: 20mm)]
  #part("b", m: 1)[The robot takes the whole marked way in every run, from the start on. Look at the tray of the worked example: after which run is the very first tilt worth more than 0? #blank(w: 16mm)]
]
#Q(3, parts: true)[
  #beside(73mm, gap: 12mm, [
  *A number in every square.* After very many runs the values hardly move any more. Each square shows what its best tilt is worth then, rounded. In the empty square of row 3 the robot has never been.
  #part("a", m: 2)[Write the three missing numbers into their boxes. Begin at the goal.]
  #part("b", m: 2)[The best tilt leads to the neighbour with the largest number. Draw the four arrows.]], nn-item(D.numbers))
  #part("c", m: 1)[The square in row 3, column 2 lies only three squares from the goal. Why does its arrow point the other way? #ln(2)]
  #part("d", m: 1)[What is the name for all the arrows together? #blank(w: 40mm)]
]
#page-end()
#land(2)
#Q(4, parts: true)[
  #beside(49mm, [
  *It hops.* Somebody wants the robot to hurry: every tilt costs 1 point now, and the robot adds up the points of a run. After many nights it always does the same. It tilts so hard that the marble hops over the wall. A hop is one tilt.
  #part("a", m: 2)[How many points does a run bring? \ The marked way: #blank(w: 14mm) the hop: #blank(w: 14mm)]], nn-item(D.hop))
  #part("b", m: 1)[Why does the robot hop? #ln(1)]
  #part("c", m: 1)[Now a hop costs a fine, in whole points. What is the smallest fine with which the marked way brings more? #blank(w: 14mm)]
  #part("d", m: 1)[Repair it without a fine. #ln(1)]
]
#Q(5, parts: true)[
  *The gecko has turned the minus into a plus.* Now every tilt *brings* 1 point, and the goal still brings #D.goal. A run ends at the goal, in a hole, or after #D.stop tilts.
  #part("a", m: 1)[How many points does the marked way bring? #blank(w: 16mm)]
  #part("b", m: 1)[After many nights the marble only rolls to and fro beside the start, until the run is stopped. How many points does this bring? #blank(w: 16mm)]
  #part("c", m: 2)[“It is too stupid for the game,” says the Auntie. Is she right? What is really wrong? #ln(2)]
]
#Q(6, parts: true)[
  *Where should Kaypoh hang?* You want the room where it counts the most knocks. But one box counts only in its own room, and never sees the whole table as you do. *Way 1:* one night in each room (in a frame), then always the room with the highest mean so far. *Way 2* does the same, but uses two nights to try another room: night 5 in the bathroom and night 9 in the bedroom.
  #block(above: 0.6em, below: 0.5em, ruled((24mm,) + (1fr,) * 12, ([night],) + range(1, 13).map(n => [#n]),
    D.nights.rooms.enumerate().map(((i, r)) => ([#r.at(0)],) + r.slice(1).enumerate().map(((n, x)) => if n == i { framed(x) } else { [#x] })).flatten(), row-h: 5.8mm))
  #part("a", m: 2)[Way 1. Night 4 is spent in the #blank(w: 26mm), and all twelve nights bring #blank(w: 14mm) knocks.]
  #part("b", m: 2)[Way 2. Night 5 brings #D.nights.brings knocks. Means now: hall #blank(w: 12mm) bathroom #blank(w: 12mm) bedroom #blank(w: 12mm) \ Where does the box hang on night 6? #blank(w: 26mm)]
  #part("c", m: 2)[In the end way 2 has #D.nights.second knocks. What did night 9 cost it, and why was it still a good idea to look into the bedroom once more? #ln(2)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  *A robot that pulls tea.* For teh tarik somebody pours the tea from a cup held high into a cup held low, again and again, until it has foam. A robot arm learns to do it. Which of the six words stands behind each line: agent, environment, state, action, reward or policy?
  #table-part("a", m: 3, ruled((1fr, 36mm), ([with the tea robot], [the word]), (
    [how high the upper cup is, and how much tea is still in it], [],
    [lift the cup, lower it, or tilt it more], [],
    [the cups, the tea, the air and the floor], [],
    [1 point for a millimetre of foam, 5 points off for a spoon of tea on the floor], [],
    [the program that moves the arm], [],
    [cup high and nearly empty: lower it; and a line like this for every other case], []), row-h: 6mm))
  #part("b", m: 1)[After 200 cups it always pours from a height of 80 cm. Now somebody lets it pour every tenth cup from another height. What is this called? #blank(w: 36mm)]
  #part("c", m: 1)[What may it bring, and what does it cost? #ln(1)]
]
#Q(8, parts: true)[
  *A cradle learns to rock.* It has five speeds and gets a point for every quiet minute. In its first #D.cradle.first nights it tries another speed every second night, after that only every tenth night.
  #part("a", m: 1)[In how many of the first #D.cradle.of nights does it try another speed? #blank(w: 16mm)]
  #part("b", m: 1)[Why so often at the beginning? #ln(1)]
  #part("c", m: 1)[Why does it not stop trying when one speed has been the best for weeks? #ln(1)]
  #part("d", m: 1)[Who pays for the tries? #blank(w: 60mm)]
]
#Q(9, parts: true)[
  *What was it paid for?* All three have happened. Find the reward behind each. One is left over.
  #table-part("a", m: 3, { ruled((1fr, 22mm), ([what it did], [its reward]), (
    [A boat in a computer race goes round in circles. It touches the same green blocks again and again and never reaches the finish.], [],
    [An arm should put a red brick on a blue one. It turns the red brick upside down and leaves it on the table.], [],
    [A hand should pick up a thing. It hovers between the camera and the thing.], []), row-h: (9.6mm, 9.6mm, 6.4mm))
    set text(size: 9.3pt)
    grid(columns: (1fr, 1fr), column-gutter: 5mm, row-gutter: 1.6mm,
      [*P* points when a person who watches through the camera says “now it has it”], [*Q* points for how high the underside of the red brick is],
      [*R* points for every green block that it touches], [*S* points for coming in first]) })
  #part("b", m: 2)[Choose one of the three. What would you pay for instead, and why does the trick bring nothing then? #ln(3)]
]

#page-end()
#Q(10)[
  *May it learn here?* Each program learns by trying things out, and at first most tries go wrong. Write can or cannot. Behind “cannot”, say what a wrong try may do.
  #v(-1mm)
  #ruled((84mm, 16mm, 1fr), ([what it learns by trying], [can?], [what a wrong try may do]), (
    [noughts and crosses, by playing against itself], [], [],
    [how to overtake, on a road with traffic], [], [],
    [how much of a medicine is best, on patients], [], [],
    [how to pick up wooden blocks, behind a fence], [], [],
    [how to land an aeroplane, with passengers on board], [], []), row-h: 9mm)
]
#land(4)
#Q(11, parts: true)[
  A laundry folds 3,000 towels a day. A robot arm with a camera learns to do it by reinforcement learning. In the picture a towel is crumpled, flat, folded once or folded twice. The arm can shake it or fold it. A towel that is folded twice brings #D.towels.pays points, and every movement costs #D.towels.costs point.
  #ruled((16mm, 1fr), ([run], [what the camera saw, and what the arm did]), D.towels.runs.enumerate().map(((i, r)) => ([#(i + 1)], r.enumerate().map(((k, x)) => if calc.odd(k) { strong(x) } else { x }).join([ → ]))).flatten(), lefts: (0, 1), row-h: (6.4mm, 10mm))
  #part("a", m: 4)[Identify the agent, one state, one action and the reward in this system. #lines(4, gap: 6.4mm)]
  #part("b", m: 2)[Calculate the cumulative reward of each run. #lines(1, gap: 6.4mm)]
  #part("c", m: 2)[State what is meant by a policy, and give the part of it that run 1 shows for a crumpled towel. #lines(2, gap: 6.4mm)]
  #part("d", m: 3)[From now on the arm always does what has brought the most points so far. Explain why it should still try other movements now and then, and state one disadvantage of trying. #lines(3, gap: 6.4mm)]
  #part("e", m: 1)[Somebody suggests 10 points for a towel that takes up as little room as possible. Suggest what the arm may learn. #lines(1, gap: 6.4mm)]
]
#tint-note([Lobang])[*Name the six parts with things from the case:* “the square of the marble”, and not “the situation”. *Exploration and exploitation* belong together: say what each of them brings and what it costs. *“Explain” wants a reason* behind every step: because, so, therefore.]

#page-end()
#sec([Knock next door], [other points of view], note: [Who tries, who pays, and what a point is. Knock on at least two doors.])
#K(1)[In 2023 a robot learned the real marble game in about five hours. Its best run took less than 15 seconds, and no person on record had been as fast. \ How many runs of 15 seconds fit into five hours? #rest \ Inside a computer, a run on a made-up tray takes only a hundredth of a second. \ How many of these fit into five hours? #rest \ Then why practise with the real tray at all? #rest]
#K(4)[A map app knows two roads to your school. It sends people along the one that has been quicker so far. But one phone in fifty takes the other road. Today it is yours, and you come six minutes late. \ What does the app find out only in this way? #rest \ Who pays for it, and who gains from it? #rest \ Under which condition is that all right? #rest]
#K(8)[“The robot likes points the way my dog likes biscuits.” \ What is right about this? #rest \ What is wrong about it? #rest \ From today the goal of the marble game brings 0 points. The last tilt is worth #D.goal, and the learning rate is a half. What is it worth after one run, and after two? #rest]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([The arrow in a square points towards the goal.], [It has found a good way, so it can stop trying.], [It is only a machine, so nobody has made a mistake.], line-gap: 7.4mm, gap: 0.5em)
  },
  {
    v(8mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[Clack, clack, clack, tok. \ “Run #D.says,” says the Auntie in the dark. “It was nearly there.”]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B2.2.2")[`tray = [".....", ".o#o.", "S.#.G"]` \ What is `tray[1][2]`? #blank(w: 18mm)]
    v(0.6mm)
    M("B2.3.3")[1,000 runs of at most 100 tilts each: one loop inside another. How often does the inner part run at most? #blank(w: 24mm)]
    v(0.6mm)
    M("A1.3.6")[A control system measures what its action has done and uses this for the next action. What is this way back called? #blank(w: 28mm)]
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
#next-door-line[A night has eight hours, and the battery lasts for four.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the game (below), the guess, the worked example, Landing 1.
      + Lesson 2: Landing 2 and question 7.
      + Homework: questions 8 to 10, and one door.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before the guess])[One of you is the agent and looks away. The other one thinks of a small action, such as touching the left ear. The agent does something, and hears only a number from 0 to 10. How many tries does it take? Then change roles. Which numbers helped most?]
    kp([Also can], [more than one right answer])[Question 4(d): whatever takes the gain out of the hop. Question 9(b): any reward with which the trick brings less than the job. At the doors, the marks are for the reason.]
    kp([Two speeds], [same flat])[*More time:* play runs 1 to 3 on the desk, with three cups and a pile of counters, before question 1. \ *Flying:* in question 5, a robot that counts its tilts could collect even more. How? And why can this one not do it?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
