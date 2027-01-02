// Blk 4 #04-02: Living with everyday technology, the last flat of Blk 4. Its plan is blueprint/maps/a4-0402.json. The litres,
// the three weeks and the counts come from code/make_a4_0402_data.py, which asks the meter of code/meter_hours.py.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.4.2")
#let D = json("../gen/a4-0402.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, l)))
// a table whose rows are the parts of a question: each row has its letter at the left and its mark in the margin
#let part-rows(cols, heads, rows, row-h: 9mm, size: 9.3pt) = block(above: 0.6em, below: 0.4em, width: 100%, {
  set text(size: size)
  set par(leading: 0.48em)
  table(columns: (6mm, ..cols, 0pt), rows: (auto,) + (row-h,) * rows.len(), align: (x, y) => { let w = cols.at(x - 1, default: 1fr); (if x > 1 and type(w) == length and w < 24mm { center } else { left }) + horizon },
    inset: (x, y) => if x == cols.len() + 1 { 0pt } else { (x: 3pt, y: 2.2pt) },
    stroke: (x, y) => if x == cols.len() + 1 { none } else { (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }) },
    ..thead([], ..heads), table.cell(fill: none, []),
    ..rows.enumerate().map(((i, r)) => ([(#"abcd".at(i))#plan((t: "m", m: 1))], ..r, box(width: 9mm, align(right, marks(1))))).flatten())
})

// ---------- the numbers of the meter: a bar for each hour ----------
// one day: the litres over each bar, the hours under it
#let day-of(litres, u: 5mm, h: 12.5mm) = {
  let most = calc.max(..litres)
  box(width: 24 * u, height: h + 7.4mm, {
    for (i, v) in litres.enumerate() {
      if v > 0 {
        place(top + left, dx: i * u + 0.6mm, dy: 3mm + h * (1 - v / most), rect(width: u - 1.2mm, height: h * v / most, fill: c.deep, stroke: none))
        place(top + left, dx: i * u, dy: 0.2mm + h * (1 - v / most), box(width: u, height: 2.6mm, align(center + bottom, cond(str(v), weight: 600, size: 7.2pt, track: 0em))))
      }
      place(top + left, dx: i * u, dy: 3.9mm + h, box(width: u, align(center, cond(str(i), weight: 500, size: 7.2pt, track: 0em, fill: soft-ink))))
    }
    place(top + left, dy: 3mm + h, line(length: 24 * u, stroke: 0.8pt + ink))
  })
}
// three weeks, one under the other: 168 bars each, a thin line between the days
#let weeks-of(weeks, u: 0.912mm, h: 7.8mm) = {
  let days = ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")
  let x0 = 7mm
  let step = h + 2.6mm
  box(width: x0 + 168 * u, height: 3.6mm + weeks.len() * step - 1.4mm, {
    for (k, d) in days.enumerate() { place(top + left, dx: x0 + k * 24 * u, box(width: 24 * u, align(center, cond(d, weight: 600, size: 7.4pt, fill: soft-ink)))) }
    for (i, (name, week)) in weeks.pairs().enumerate() {
      let y = 3.6mm + i * step
      place(top + left, dy: y + h - 4.6mm, dot(name))
      for k in range(0, 8) { place(top + left, dx: x0 + k * 24 * u, dy: y, line(length: h, angle: 90deg, stroke: 0.4pt + rule-grey)) }
      for (j, v) in week.flatten().enumerate() {
        if v > 0 { place(top + left, dx: x0 + j * u + 0.08mm, dy: y + h * (1 - v / D.top), rect(width: u - 0.16mm, height: h * v / D.top, fill: c.deep, stroke: none)) }
      }
      place(top + left, dx: x0, dy: y + h, line(length: 168 * u, stroke: 0.8pt + ink))
    }
  })
}

#let E = D.example
#assert(E.new == 1440 and E.empty == (9, 18))   // the words of step 2

#let pages = flat-pages[
#opener(
  before: (("A4.4.1", [a box that writes]),),
  story: [On the site: a day in 2035.],
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    Now it is quiet. A plumber has tightened a bracket on the pipe in your own kitchen. A notice hangs in the lift, and Kaypoh may come down. The Auntie looks round. “And what else in here counts things?”
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) The water meter does. A man used to come and read it: one number every two months. The new one writes down a number every hour. How many numbers is that in two months? \ #pick[about 60] #h(6mm) #pick[about 700] #h(6mm) #pick[about 1,400]]
    })],
  side: {
    v(2.5mm)
    align(center, cut-of((quiet: (3, 4), box: none, h: 43)))
  })
#two({
  sec([Like this], [one meter, one old rule])
  block(above: 0.2em, below: 0.35em, day-of(E.litres))
  text(size: 8.4pt, fill: soft-ink)[A day in a flat where two people live, in litres an hour. Made for this book, not measured.]
  [

    An office has an old rule: *“Anybody who asks at the counter may be told what a meter says.”* Is it still a good one? Ask four questions.]
  block(above: 0.7em, below: 0pt, {
    set text(size: 9.3pt)
    set par(leading: 0.5em)
    table(columns: (43mm, 1fr), inset: (x: 2.4mm, y: 1.5mm), align: left + horizon,
      stroke: (x, y) => (bottom: 0.6pt + rule-grey, top: if y == 0 { 0.9pt + ink } else { none }), fill: (x, y) => if x == 0 { c.tint } else { white },
      [*1* #h(0.6mm) What could the thing do when the rule was made?], [One number in two months: #num(E.old) litres. That says how much, and nothing about any one day.],
      [*2* #h(0.6mm) What can it do now?], [#E.days days × 24 hours = #num(E.new) numbers. Look at the day above: somebody showers at 1 am, they get up at 6 am, and from 9 am to 6 pm nobody uses water.],
      [*3* #h(0.6mm) Who gains from that, and who can be hurt?], [The people who live there see at once when a tap drips. A stranger can guess when nobody is at home.],
      [*4* #h(0.6mm) Keep the rule, change it, or drop it?], [Change it: “The office sees the sum for the bill. The hours belong to the people who live there.”])
  })
  tint-note([Your turn])[The logbook of the old lift said “Stopped on 3 May. Door mended.” Anybody could read it. The new lift writes down every ride: the hour, and from which floor to which. Ask the four questions, and write a new rule. #lines(2, gap: 6.4mm)]
}, {
  v(2mm)
  notice([To everybody in Blk 31], turn: 0.5deg)[
    #set text(size: 8.8pt)
    The marbles were a pipe. One bracket was loose, in the kitchen of one of us. Now it is tight. Nobody upstairs did anything. To all whom we blamed for it over the years: we are sorry. If you hear it again, please come to us. There is tea.

    #h(1fr) The two from floors 3 and 4]
  sec([Die die must know], [])
  for x in (
    [*Pervasive* means: built into so many things that we no longer notice it. More and more of them use AI.],
    [A rule is made for what a thing can do on that day. When it can do more, look at the rule again: *reassess* it.],
    [Ask of every thing that counts: what can it tell, whom does it tell, and who said yes?]) {
    block(width: 100%, above: 0.7em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 6pt), stroke: (left: 2.4pt + c.deep), { set text(size: 9.3pt); set par(leading: 0.52em); x })
  }
})

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  A stranger has the readings of the flat in the example. What can be answered with the one number of two months, and what with the numbers of every hour? Tick what fits. A row may stay empty.
  #part-rows((1fr, 19mm, 19mm), ([the stranger asks], [one number], [every hour]), (
    ([Was it more than in the two months before? (That number is there, too.)], tick-box, tick-box),
    ([Do they get up before six on most days?], tick-box, tick-box),
    ([Did anybody use water on 9 August?], tick-box, tick-box),
    ([Which of the two people who live there showers at 1 am?], tick-box, tick-box)), row-h: 5.6mm)
]
#Q(2, parts: true)[
  One week in three flats: the higher the bar, the more water. There is no name on the strips.
  #block(above: 0.7em, below: 0.7em, weeks-of(D.weeks))
  #part("a", m: 1)[Which flat was probably empty for days, and from when to when? #rest]
  #part("b", m: 1)[Where does something probably leak, and how can you see it? #rest]
  #part("c", m: 1)[“They are only numbers, so they tell nothing.” Who would like to know the answer to (a), and who should know the answer to (b)? #rest]
]

#land(2)
#Q(3, parts: true)[
  When the meter was put in, the people in the flat said yes to two things: the bill, and a warning when something leaks. Such a yes is called *consent*. Now four wishes for the numbers come in. Can it be done, or must the people be asked first? Say why in a few words.
  #part-rows((77mm, 10mm, 15mm, 1fr), ([the wish], [can], [ask first], [because]), (
    [The water company wants to write: “Your tap has been running all night.”],
    [A shop wants to send an advertisement for a new shower head to everybody who showers long.],
    [The planners want one number for the block, the sum of its 100 flats, to choose a new pipe.],
    [The clinic wants to see who gets up many times in the night, because it could help them.]).map(x => (x, tick-box, tick-box, [])), row-h: 9.8mm)
]
#sec([Knock next door], [other points of view], note: [Two doors, this one and \#06. Knock on at least one.])
#K(7)[Last time a man with a torch came every two months and read the meter. What did people notice then that they do not notice now? #rest \ One number in two months also protected people. How? #blank(w: 60mm)]

#page-end()
#Q(4)[
  The Auntie’s mother, 82, lives alone. A message when she uses no water by noon could save her life. “All three children said yes,” says the Auntie. “I did not,” says her mother. “And when I sleep at my sister’s, do you send an ambulance?” Write three rules that let her say yes.
  #block(above: 0.3em, below: 0.2em, { set par(leading: 0.42em); [Who decides: #rest \ Who gets the message first: #rest \ When she is away: #rest] })
]
#Q(5, parts: true)[
  Kaypoh comes down. A family in Blk 36 hears marbles too and wants it. The gecko packs it up as it is: with the rows of three months, the password of your Wi-Fi, and all that it has learned.
  #part("a", m: 2)[Name two things that the family could find out, and about whom. \ 1 #blank(w: 70mm) #h(1fr) 2 #blank(w: 70mm)]
  #part("b", m: 1)[The rows and the password are deleted. Kaypoh still knows the pipes of Blk 31. What has to happen before it may say “person” in Blk 36? #rest]
]

#land(3)
#Q(6, parts: true)[
  A public bath put up a sign when phones got cameras: *NO PHONES*. Now a guest walks in with glasses for *augmented reality* (AR): they write names over what you see, and can film.
  #part("a", m: 2)[May the guest keep them on? \ By the words of the sign: #blank(w: 42mm) #h(1fr) By its reason: #blank(w: 42mm)]
  #part("b", m: 1)[Write the sign again, so that it also holds for things that nobody has invented yet. #ln(1)]
  #part("c", m: 1)[“They only look. They record nothing.” In December 2026 South Korea’s office for data protection said: tell the people nearby even then. Why? #rest]
]
#Q(7, parts: true)[
  Somebody copies three locked files, cannot open them, and waits. A large *quantum computer*, which works in another way than ours, could open such locks. Some experts expect one within ten years. Let us say it takes ten. *The lunch order* is public after one o’clock today, *the plan for a road* in four years. *The papers of an adoption* must stay secret for 70 years.
  #part("a", m: 2)[For which file is the copy a danger? #blank(w: 44mm) Why not for the other two? #ln(1)]
  #part("b", m: 1)[Next year all files get a new kind of lock. Does that help with the three copies? Why? #ln(1)]
  #part("c", m: 1)[When is the right time to change the locks: now, or when such a computer stands there? Why? #ln(1)]
]
#sec([Letterbox], [mail from other flats])
#grid(columns: (1fr, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  M("A2.1.1")[A robot talks to a lamp through your router, and sends a map of your home to its maker. What leaves the LAN? #blank(w: 30mm)],
  M("A1.3.4")[A speaker listens to a piece of sound, asks “was that my name?”, and starts again. Polling, or an interrupt? #blank(w: 36mm)])

#page-end()
#land(4)
#Q(8, parts: true)[
  A day centre for old people has borrowed four headsets for *virtual reality* (VR). With one on, you stand in a market street of the 1960s. Many talk about it for hours. The firm that lends the headsets keeps what they measure: head and eyes, 90 times a second. Now it wants to find out from this who is losing their memory. The centre’s rules of 2016 speak of photos and paper files.
  #part("a", m: 2)[Distinguish between virtual reality and augmented reality. #lines(2, gap: 6.2mm)]
  #part("b", m: 2)[Outline one risk for the safety of the visitors and one risk for their privacy. #lines(2, gap: 6.2mm)]
  #part("c", m: 5)[Discuss how the centre should change its rules for this, and recommend what it should do. #lines(6, gap: 6.2mm)]
]
#sec([Knock next door], [the other door])
#K(6)[Until 2023 a camera that looks at the corridor needed permission. Since then a camera inside your own flat needs none, as long as it does not face the door or the windows of another flat. By then such cameras were small, cheap and common. Why may that be a reason to change a rule? \ #rest \ Yours sees a neighbour come home. Name two things that you can do to be fair to them.][#ln(1)]
#v(2mm)
#grid(columns: (1fr, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    chute(gap: 0.5em, after: 0.2em, line-gap: 7mm, [I have nothing to hide, so it does not matter.], [It was allowed before, so it is allowed now.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.2pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
  },
  {
    sec([Lobang], [exam tips])
    [- For “privacy”, say who learns what about whom.
     - Name what a rule protects, not the thing.
     - “Recommend”: one clear thing to do, and why.]
    v(2.6mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[You ask the speaker in the kitchen whether it is listening. “No,” it says.]
    v(2.6mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 4mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13mm, h: 10.5mm), chop(F.code, r: 9mm),
      text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. \ Date #blank(w: 24mm)])
  })
#v(1fr)
#next-door-line[Two flats, and glasses that write down what people say.]
#block(above: 0.9em, below: 0pt, width: 100%, grid(columns: (auto, 1fr), column-gutter: 3mm, align: horizon, ln-face("mortar", c, s: 8), [*On Saturday the Auntie brings a small jar down the stairs: chilli, pounded by hand in a stone mortar.* Six slow knocks. So that was sound #D.last.no. It tastes very good.]))
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this block.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 35 minutes: guess, example, questions 1 to 4.
      + Homework on the site: questions 5 to 7 and one door.
      + Next lesson, 15 minutes: question 8, against the clock.
    ]
    kp([Before you begin], [nobody has to tell])[Ask about “a flat”, never about “your flat”. The rules here are made up for the book. They are no advice on the law.]
    kp([Jio a friend], [a thing at home, then and now])[Your friend names a thing that many homes have. You say what it could do when your grandmother was young, and what it can tell about people now.]
    kp([Also can], [more than one right answer])[Question 3: each corner of the room is a wish. Walk to the one that you would allow first, and say why. Question 6(b): who writes the shortest sign that still holds?]
    kp([Two speeds], [same flat])[*Short:* questions 1, 3, 4, 6 and 8. \ *Flying:* draw a strip that a stranger would read wrongly.]
    kp([For a talk], [the same listening elsewhere])[Singapore’s water agency hung 120 sensors on 70 km of large pipes. They listen, and find a leak to within 3 metres. What is different in a kitchen?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
