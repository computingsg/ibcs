// Blk 4 #04-01: Ethics of machine learning. Its plan is blueprint/maps/a4-0401.json. The month, the pictures and the essays
// come from code/make_a4_0401_data.py. SL readers come here from Level 1, so nothing leans on Levels 2 and 3: plain counts,
// and no measure by name.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.4.1", compact: true)
#let D = json("../gen/a4-0401.json")
#let c = F.colour

#let num(n) = { let s = str(n); if n >= 1000 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the same at the end of a door, where the kit puts its marks after a gap of one fraction
#let last = box(width: 60fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// the letter or the number of a case
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(l))))
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

// ---------- a sheet of paper with a fold, for the two letters ----------
#let sheet(body, h: auto, turn: 0deg, fold: 50%) = rotate(turn, block(width: 100%, height: h, fill: white, stroke: 0.8pt + ink, radius: 0.6mm, clip: true, {
  // the fold shows at the two edges only, so that it strikes out no line
  place(top + left, dy: fold, line(length: 3.4mm, stroke: 0.6pt + concrete))
  place(top + right, dy: fold, line(length: 3.4mm, stroke: 0.6pt + concrete))
  block(width: 100%, inset: (x: 5mm, top: 3mm, bottom: 2.6mm), body)
}))
// ---------- one of the three words: its name on black, what it means under it ----------
#let word(name, body) = box(width: 100%, height: 24mm, radius: 3pt, stroke: 0.9pt + ink, clip: true, {
  place(top + left, box(width: 100%, height: 6mm, fill: ink, inset: (x: 3mm), align(left + horizon, text(fill: white, weight: 700, size: 9.8pt, name))))
  place(top + left, dy: 6mm, block(width: 100%, inset: (x: 3mm, top: 2mm), { set text(size: 9.2pt); set par(leading: 0.5em); body }))
})
// ---------- a post in the chat ----------
#let post(n, body, seen) = grid(columns: (5.4mm, auto, auto), column-gutter: (1mm, 2.4mm), align: horizon, dot(n),
  box(fill: if seen { white } else { wall }, stroke: 0.7pt + ink, radius: (top-left: 0.6mm, top-right: 2.4mm, bottom: 2.4mm), inset: (x: 2.6mm, y: 1.5mm), text(size: 9.3pt, body)),
  cond(if seen { [stays] } else { [hidden] }, weight: 700, size: 7.6pt, fill: if seen { soft-ink } else { c.deep }, track: 0.05em))

// ---------- what the box says when somebody asks why ----------
#let answer(n, body) = box(width: 100%, height: 12.6mm, stroke: 0.7pt + ink, radius: 2.4mm, inset: (x: 3mm, y: 2mm), { set text(size: 9.3pt); set par(leading: 0.5em); grid(columns: (auto, 1fr), column-gutter: 2mm, dot(n), body) })

// ---------- what stands on the screen of a till ----------
#let screen(body) = box(fill: ink, radius: 0.7mm, inset: (x: 2mm, y: 0.9mm), baseline: 24%, mono(size: 8.2pt, weight: 700, fill: lit, body))
// ---------- a signboard with a bowl of noodles, as a machine may draw it: count the chopsticks ----------
#let signboard = {
  let pen(t, p: ink) = (paint: p, thickness: t, cap: "round", join: "round")
  let mm(x, y) = (x * 1mm, y * 1mm)
  let put(it) = place(top + left, it)
  box(width: 42mm, height: 25.6mm, {
    for x in (5, 37) { put(line(start: mm(x, 0), end: mm(x, 2.2), stroke: 1.1pt + ink)) }
    place(top + left, dy: 2.2mm, rect(width: 42mm, height: 23.4mm, radius: 1.4mm, fill: c.tint, stroke: 1.1pt + ink))
    place(top + left, dy: 3.4mm, box(width: 42mm, align(center, cond([NOODLES], weight: 700, size: 8.6pt, fill: c.deep, track: 0.22em))))
    for (a, b) in ((mm(23, 15), mm(36.6, 8.4)), (mm(24, 15.4), mm(37.8, 10.6)), (mm(25, 15.8), mm(38.4, 13))) { put(line(start: a, end: b, stroke: pen(1.5pt))) }
    for x in (11.4, 15.4, 19.4) { put(curve(stroke: pen(0.8pt, p: concrete), curve.move(mm(x, 11.9)), curve.cubic(mm(x - 1.6, 10.4), mm(x + 1.6, 9.4), mm(x, 7.9)))) }
    for i in range(7) { place(top + left, dx: (7.4 + i * 2.9) * 1mm, dy: 12.4mm, circle(radius: 1.9mm, fill: lit, stroke: 0.7pt + ink)) }
    for i in range(6) { place(top + left, dx: (8.9 + i * 2.9) * 1mm, dy: 13.5mm, circle(radius: 1.7mm, fill: lit, stroke: 0.7pt + ink)) }
    place(top + left, dx: 18.8mm, dy: 11.8mm, ellipse(width: 6.4mm, height: 4.6mm, fill: white, stroke: 0.8pt + ink))
    place(top + left, dx: 20.8mm, dy: 12.9mm, circle(radius: 1.2mm, fill: lit, stroke: 0.6pt + ink))
    put(curve(fill: white, stroke: pen(0.9pt), curve.move(mm(5, 15.6)), curve.line(mm(32, 15.6)), curve.cubic(mm(31, 20.4), mm(27, 22.8), mm(23, 23.4)), curve.line(mm(14, 23.4)), curve.cubic(mm(10, 22.8), mm(6, 20.4), mm(5, 15.6)), curve.close(mode: "straight")))
    for x in (9, 14, 19, 24) { put(line(start: mm(x, 19.4), end: mm(x + 2, 17.8), stroke: pen(0.7pt, p: c.deep))); put(line(start: mm(x + 2, 17.8), end: mm(x + 4, 19.4), stroke: pen(0.7pt, p: c.deep))) }
  })
}

#let E = D.example
#let pages = flat-pages[
#opener(
  before: (("A4.1.1", [how Kaypoh learns]),),
  story: [On the site, lesson A4.4.1 begins with a program that reads applications for a job.],
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    By now Kaypoh can tell pipes from people, and it is right #E.right times in 10. So why not let it write letters? The first one is for the flat above, and that is the Auntie’s. “I was asleep,” she says.
    #block(width: 100%, above: 1em, below: 1em, inset: (x: 8mm), sheet(turn: -0.5deg, { set text(font: "Fira Mono", size: 8.4pt); set par(leading: 0.62em, spacing: 0.8em)
      [To the flat above

      On Friday at 12:10 am you made a noise. It was you: our program is sure. It is right #E.right times in 10. Stop it at once, or else.

      Kaypoh] }))
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) In one month Kaypoh hears #num(E.heard) sounds: #E.pipes from pipes and #E.people from people. Each time it says “person”, a letter goes out. Of every ten letters, how many blame somebody for a noise of the pipe? #blank(w: 12mm)]
    })],
  side: {
    v(3.5mm)
    align(center, cut-of((heard: (3, 4))))
    v(1.2mm)
    text(size: 8.4pt, fill: soft-ink)[Kaypoh hangs in your own flat and keeps numbers.]
  })
#sec([Like this], [one month in plain counts], note: [#num(E.heard) sounds, right #E.right times in 10])
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  matrix-of((yes: "person", no: "pipe", tp: E.found, fn: E.missed, fp: E.blamed, tn: E.left, sums: true, left: "it was", top: "Kaypoh says")),
  {
    step(1, [#E.people sounds come from people.])
    [Kaypoh is right with 9 of every 10. It finds #E.found and misses #E.missed.]
    step(2, [#E.pipes sounds come from pipes.])
    [It is wrong with 1 of every 10, and calls #E.blamed of them a person.]
    step(3, [Each “person” is a letter.])
    [#E.found + #E.blamed = *#E.letters letters*. Of these, #E.blamed blame somebody for the pipe. That is about #E.in_ten of every ten.]
  })
#v(0.5mm)
In this month “right #E.right times in 10” is true for the sounds, and not for the letters. So count the letters, too.
#block(width: 100%, above: 1.2em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 7pt), grid(columns: (1fr, auto), column-gutter: 8mm, align: (left + top, right + horizon),
  {
    cond([YOUR TURN], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
    h(2mm)
    [Kaypoh gets better: now it is right #D.better times in 100, and the month stays the same. Fill in the table.

      Letters that go out: #blank(w: 20mm) \
      Of these, for the pipe: #blank(w: 20mm) \
      Of every ten letters that is about #blank(w: 14mm)]
  },
  matrix-of((yes: "person", no: "pipe", tp: none, fn: none, fp: none, tn: none, sums: (rows: (E.people, E.pipes), cols: (none, none), all: E.heard), left: "it was", top: "Kaypoh says", plain: true))))

#page-end()
#sec([Die die must know], [three words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 3.6mm,
  word([Bias], [A program gets some people wrong more often than others. Often they are missing in its examples.]),
  word([Accountability], [A machine cannot answer for what it does. The people who build it, choose it and use it have to.]),
  word([Transparency], [People know that a machine was at work, what it looked at, and how they can object.]))
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Three months with #num(E.heard) sounds each. Kaypoh is right #E.right times in 10, with pipes and with people.
  #table-part("a", m: 3, ruled((1fr, 1fr, 1fr, 1fr, 1fr), ([sounds from people], [found], [pipes called a person], [letters], [letters for a pipe, of every ten]),
    (strong(str(D.months.at(0))), [], [], [], [], strong(str(D.months.at(1))), [#E.found], [#E.blamed], [#E.letters], [about #E.in_ten], strong(str(D.months.at(2))), [], [], [], []), lefts: (), row-h: (7.4mm, 5.6mm, 7.4mm)))
  #part("b", m: 1)[Nine of every ten letters are right in the month with #blank(w: 16mm) sounds from people.]
  #part("c", m: 1)[A firm writes on its box: “Right 9 times in 10.” What else do you have to know before you can say how good its letters will be? #ln(1)]
]
#Q(2, parts: true)[
  Two mistakes. *A:* Kaypoh says “person”, and it was a pipe. *B:* it says “pipe”, and it was a person.
  #part("a", m: 2)[Who is hurt by A? #rest \ Who is hurt by B? #rest]
  #part("b", m: 1)[You make Kaypoh more careful: it says “person” only when it is very sure. Then mistake #blank(w: 12mm) becomes rarer, and mistake #blank(w: 12mm) becomes more common.]
  #part("c", m: 1)[A box that always says “pipe” would be right #E.pipes times in #num(E.heard). Why does nobody want it? #ln(1)]
]
#Q(3, parts: true)[
  This was your plan for a letter. The gecko has struck out two steps, “because Kaypoh is so clever”.
  #block(above: 0.6em, below: 0.5em, { set text(size: 9.3pt); grid(columns: (6mm, 1fr), row-gutter: 1.7mm, ..(
    [Kaypoh hears a burst. If it says “pipe”, the plan stops here.],
    strike[The two of you look at the row together.],
    strike[One of you goes up in the daytime, greets, and asks.],
    [A letter goes out.]).enumerate().map(((i, x)) => (strong(str(i + 1)), x)).flatten()) })
  #part("a", m: 1)[Of the #E.blamed letters for a pipe, how many are stopped before somebody opens them? #blank(w: 16mm)]
  #part("b", m: 2)[“Then nobody is to blame,” says the gecko. “It was only the machine.” Who has to answer for such a letter all the same? Name two people, and say for what. #ln(2)]
  #part("c", m: 1)[You put both steps back. Which mistake of question 2 do they catch: A, B, or both? Why? #ln(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  “Why me?” asks the Auntie. Two versions of Kaypoh answer.
  #block(above: 0.6em, below: 0.6em, grid(columns: (46mm, 1fr), column-gutter: 4mm, answer("1", [I am 91% sure.]), answer("2", [There were 3 knocks with long gaps. Most sounds like that came from people. I cannot tell from which floor.])))
  #part("a", m: 1)[Which answer can she check for herself, and how? #ln(1)]
  #part("b", m: 1)[Which part of answer 2 shows that the letter should not go out? #rest]
  #part("c", m: 2)[What can somebody do with a reason, but not with “91% sure”? Name two things. #ln(2)]
]
#Q(5, parts: true)[
  A team in South Korea taught a program to name noises between two floors. It learned in three homes. These are the noises inside a home that it knows: *footsteps, dragged furniture, a vacuum cleaner, a hammer, something heavy that falls, a loudspeaker.* Tested with sounds of its own kinds, it was right about 95 times in 100. You hang it up in Blk 31, and it says: “A hammer.”
  #part("a", m: 2)[Go backwards. What may it have heard? \ a thing that it knows: #blank(w: 44mm) #h(2mm) one that it does not: #rest]
  #part("b", m: 1)[Name an answer that it can never give. #rest]
  #part("c", m: 1)[Its box says: “Right 95 times in 100.” Add a line, so that this is true in Blk 31, too. #ln(1)]
  #part("d", m: 1)[What has to be done before anybody in Blk 31 trusts it? #ln(1)]
]
#Q(6)[
  The Auntie was asleep, so it was not her. Now the two of you write to the fifth floor. You know this: three knocks, on Friday at 12:10 am, and Kaypoh is often wrong. Write a letter after which they still open the door to you. Each box is a mark.
  #block(above: 0.7em, below: 0.3em, grid(columns: (1fr, 51mm), column-gutter: 5mm,
    sheet(h: 70mm, turn: 0deg, { [Dear neighbours,]; lines(8, gap: 7.4mm) }),
    { set text(size: 9.6pt); set par(leading: 0.52em); v(1mm)
      for x in ([what was heard, and when], [that a box said so, and that it can be wrong], [what you do not know], [how they can answer, or object], [who wrote it, and a friendly word]) { block(above: 0pt, below: 0.95em, grid(columns: (5.4mm, 1fr), tick-box, x)) } }))
]

#page-end()
#land(3)
#Q(7, parts: true)[
  From 2013 on, a tax office used a program to find wrong claims for child care money. It gave each claim a risk score, and whoever did not have the nationality of the country got a higher one. A clerk looked at each high score, but nobody told the clerk why it was high. Tens of thousands of parents were accused although they had done nothing wrong.
  #part("a", m: 2)[Two families make the same small mistake on the form. Only their nationality differs. What happens to them, and why is that unfair? #lines(2, gap: 6.4mm)]
  #part("b", m: 1)[“Take out the column nationality, and it is fair.” Can or not, if “language at home” stays? Why? #lines(1, gap: 6.4mm)]
  #part("c", m: 2)[A person looked at each high score, and it did not help. Why not? What would you change? #lines(2, gap: 6.4mm)]
]
#Q(8, parts: true)[
  #block(above: 0pt, below: 0.6em, grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, left + top),
    [In a chat people tell each other where to eat. A program hides posts that threaten or insult somebody, because *harassment* drives people away. It learned from posts that were written in another country.],
    { v(0.6mm); stack(spacing: 1.6mm, post("1", [Die die must try the satay there!], false), post("2", [This sambal will kill you. So good.], false), post("3", [You cook like that, better close shop.], true)); v(1.1mm); h(6.4mm); text(size: 8.2pt, fill: soft-ink)[Satay is meat on sticks. Sambal is ground chilli.] }))
  #part("a", m: 1)[Say post 1 in plain English, for somebody from far away. #rest]
  #part("b", m: 2)[Which post hurts a person? Why does the program not see it that way? #lines(2, gap: 6.4mm)]
  #part("c", m: 1)[What does the program do to people who write like post 1 every day? #lines(1, gap: 6.4mm)]
  #part("d", m: 1)[“Then switch it off.” That brings back the real threats. Name something better. #rest]
]
#Q(9, parts: true)[
  A photo shows a crocodile between the sandcastles of a beach. There was no crocodile. A machine drew the picture. *First* somebody puts it on a page without a name, to get many clicks. *Then* an uncle sends it to 60 relatives, because he is worried. *Then* the program of the site shows it to 40,000 people, because so many stop to look.
  #part("a", m: 1)[*Disinformation* is false, and whoever spreads it knows that. *Misinformation* is false, and whoever spreads it believes it. The first post: #blank(w: 36mm) #h(2mm) The uncle’s: #rest]
  #part("b", m: 2)[The program means no harm. Who decided what it looks for? What should it look for, too? #lines(2, gap: 6.4mm)]
  #part("c", m: 2)[To write without a name is *anonymity*. Give one good reason to allow it, and one harm. #lines(2, gap: 6.4mm)]
]

#page-end()
#Q(10, parts: true)[
  #block(above: 0pt, below: 0.3em, grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    [The uncle of a noodle stall wants a picture for his signboard. A machine draws a bowl of noodles for him, and he lets it try #D.picture.tries times until one looks right. It learned from photos that cooks and photographers had put on the web. One such picture takes about #D.picture.each watt-hours, a study found. To charge a phone takes about #D.picture.phone.],
    signboard))
  #part("a", m: 1)[How many times could he charge a phone instead? #rest]
  #part("b", m: 1)[A customer sees it and orders. What does she expect? What has the machine never seen? #ln(1)]
  #part("c", m: 1)[Nobody asked the photographers for their yes, their *consent*. In Singapore the law allows this if the access to the photos was lawful (as of 2 January 2027). What could a photographer say all the same? #ln(1)]
  #part("d", m: 1)[Find another way that costs less and is honest. #rest]
]

#land(4)
#Q(11, parts: true)[
  A college buys a program that reads essays and says “written by a person” or “written by a machine”. The firm writes: “Right #D.essays.right times in 100, with both kinds.” In one term #D.essays.all essays come in, #D.essays.machine of them written by a machine. Whoever gets the answer “machine” loses the marks.
  #part("a", m: 3)[Calculate how many essays the program calls “machine”, and how many of these were written by a person. #lines(2, gap: 6.4mm)]
  #part("b", m: 2)[In a study of 2023 seven such programs read 91 essays that learners of English had written for a test. On average they called more than half of them “machine”. With essays by pupils in the United States they made almost no mistake. Explain how such a difference can arise. #lines(2, gap: 6.4mm)]
  #part("c", m: 2)[The college says: “It was the program that decided.” Explain why this is no excuse. #lines(2, gap: 6.4mm)]
  #part("d", m: 5)[Discuss whether the college should go on using the program. #lines(8, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [Three machines that meet people. Knock on at least two doors.])
#K(4)[At a till without a cashier a camera watches the bags. A boy puts his own water bottle into his bag. A red lamp goes on. The screen says: #screen[THEFT. WAIT.] \ What must he be able to do now? #rest \ What should the screen say? #last]
#K(5)[The chat helper of an airline told a passenger to ask for money back after the flight. The rules of the airline said no. And the airline said: we do not answer for the words of our helper. \ Can or not? Why? #rest \ What should the airline have done before it let the helper talk? #rest \ “Then we switch it off.” Give a rule with which it can stay. #last]
#K(10)[“Discuss whether a program should decide who gets a camp site. [4]” Each point needs a fact from the case. The last mark is for a judgement that follows. \ *Answer A:* “It is bad because of bias, privacy and transparency.” \ *Answer B:* “It reads 3,000 forms in a minute, a person in a week. But few people without a car are in its examples, so they get a low mark. I would let it sort, and a person looks at every no.” \ Marks for A: #blank(w: 10mm) #h(2mm) for B: #blank(w: 10mm) #h(4mm) In B the judgement is sentence number #blank(w: 10mm) \ Turn “transparency” in A into a point. #last]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([It is only a machine, so nobody is to blame.], [It is right 9 times in 10, so 9 of 10 letters are right.], [It keeps only numbers, so it can hurt nobody.], line-gap: 7mm, gap: 1.2em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Bias: say who is missing in the examples, and what happens to them.],
      [*Discuss* wants both sides, then a judgement.],
      [Ask of every case: who is missing, who sees it, who can object, who answers for it?])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      The Auntie pins the first letter to her fridge. “In forty years,” she says, “this is the first one with a signature.”
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B1.1.1")[Write one line for the specification of Kaypoh that says what it must never do. \ #blank(w: 72mm)]
    v(0.6mm)
    M("B2.1.3")[No example is like this sound. A program would raise an exception. What should Kaypoh write down? \ #blank(w: 72mm)]
    v(0.6mm)
    M("A2.4.4")[Kaypoh sends its rows to your phone by Wi-Fi. What keeps strangers from reading them? #blank(w: 17mm)]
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
#next-door-line[What else in your kitchen counts?]
]

#let key = keyplan(
  coverage: false,
  doors-note: [The next flat opens two more.],
  first: {
    kp([Before you begin], [this is close to home])[Quarrels about noise hurt people. Nobody in this flat is guilty. Do not ask a pupil about a neighbour. The month of 1,000 sounds is made up.]
    kp([A true case], [for a talk])[In Singapore officers hang up sensors for noise only if whoever lives there agrees. The sensors give direction, time and strength, and nobody can listen to a raw recording. Which of the three words above Landing 1 is that, and what else would you ask for?]
  },
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the letter, the guess, the worked example, Landing 1.
      + Lesson 2: Landing 2. Read two of the letters aloud.
      + Homework: questions 7 to 10, and one door.
      + Next lesson, 25 minutes: Landing 4.
    ]
    kp([Jio a friend], [a box with two words])[Your friend is a box that can say only “pipe” or “person”. Name ten sounds. When does the box have to say something wrong?]
    kp([Also can], [more than one right answer])[Question 1 as squares on squared paper, 1,000 for each month. Question 6 in pairs: one writes, the other opens the letter and says how it feels. From question 3 on, other reasons earn the mark if they use the case.]
    kp([Two speeds], [same flat])[*More time:* leave out questions 4, 9 and 10. \ *Flying:* how often must Kaypoh be right, so that nine of every ten letters are right in the month with 50 people? (About 994 times in 1,000.)]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt)[#F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]). The law in question 10(c) may change, so look again before you use it.]])
