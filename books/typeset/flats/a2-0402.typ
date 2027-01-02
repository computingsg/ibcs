// Blk 2 #04-02: common network vulnerabilities. Its plan is blueprint/maps/a2-0402.json. The flat has no code.
// The cards, the lock, the slip and the days are worked out by code/spoilers.py, and code/make_a2_0402_data.py writes what the
// pages print. An attack is told by what people see and what goes wrong. No page shows how one is made.
// Places to write are left empty here, and answers are not kept here.
#import "../network.typ": *
#import "../flat.typ": *     // after the kit for networks, whose `part` leaves no record of the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.4.2", compact: true)
#let D = json("../gen/a2-0402.json")
#let c = F.colour

// a table with a ruled head, for lists and answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, words: (), size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else if x in words { left } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let in-network(body) = block(width: 100%, above: 0.8em, below: 0.3em, inset: (left: 6pt), stroke: (left: 2pt + c.main), { set text(size: 9.6pt); set par(leading: 0.55em); body })
#let thousands(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))

// ---------- three evenings in three small pictures: a card that is read, a card that is changed, a pile of empty cards ----------
#let pic = box.with(width: 29mm, height: 12.6mm)
#let paper(x, y, w, h, body: none, fill: white, turn: 0deg) = at(x, y, rotate(turn, box(width: w, height: h, radius: 0.6mm, fill: fill, stroke: 0.9pt + ink, align(center + horizon, body))))
#let eye = box(width: 9mm, height: 6mm, {
  place(top + left, curve(fill: white, stroke: 1pt + ink, curve.move((0mm, 3mm)), curve.quad((4.5mm, -1.6mm), (9mm, 3mm)), curve.quad((4.5mm, 7.6mm), (0mm, 3mm)), curve.close()))
  at(3mm, 1.5mm, circle(radius: 1.5mm, fill: c.deep, stroke: none))
  at(3.9mm, 2.1mm, circle(radius: 0.45mm, fill: white, stroke: none))
})
#let pictures = (
  Monday: pic({
    paper(0.8mm, 2.4mm, 16.4mm, 9.4mm, body: hand(size: 10pt)[shelf 8], turn: -4deg)
    at(18.4mm, 1.4mm, eye)
  }),
  Tuesday: pic({
    paper(0.8mm, 2mm, 10mm, 9.4mm, body: hand(size: 15pt)[8], turn: -3deg)
    seg((12.6mm, 6.7mm), (16mm, 6.7mm), thick: 1.3pt)
    place(top + left, polygon(fill: ink, (15.6mm, 5.2mm), (18mm, 6.7mm), (15.6mm, 8.2mm)))
    paper(18.9mm, 2mm, 9.6mm, 9.4mm, body: hand(size: 15pt)[9], turn: 3deg, fill: c.tint)
  }),
  Wednesday: pic({
    for (x, y, a) in ((1mm, 6.6mm, -8deg), (6mm, 7mm, 5deg), (11.4mm, 6.8mm, -3deg), (16.8mm, 6.6mm, 7deg), (2.4mm, 3.4mm, 6deg), (15.6mm, 3.2mm, -7deg), (4.6mm, 0.9mm, -5deg), (12.6mm, 0.6mm, 4deg)) { paper(x, y, 11mm, 5mm, turn: a) }
    paper(8mm, 3.3mm, 13mm, 5.4mm, body: hand(size: 8pt)[for you], turn: -4deg, fill: c.tint)
    for (x, y, a) in ((2.2mm, 5.6mm, 9deg), (18mm, 1.6mm, 12deg)) { paper(x, y, 8.6mm, 4.6mm, turn: a) }
  }),
)

// ---------- a lock with three wheels ----------
#let wheels = box(width: 27mm, height: 25mm, {
  place(top + left, curve(stroke: 2.2pt + ink, curve.move((7mm, 9mm)), curve.line((7mm, 6mm)), curve.cubic((7mm, -1mm), (20mm, -1mm), (20mm, 6mm)), curve.line((20mm, 9mm))))
  at(1mm, 8.6mm, rect(width: 25mm, height: 15.6mm, radius: 1.4mm, fill: c.main, stroke: 1pt + ink))
  for (i, (a, b, d)) in ((3, 4, 5), (8, 9, 0), (1, 2, 3)).enumerate() {
    at(3.3mm + i * 7.2mm, 10.4mm, box(width: 6mm, height: 12mm, radius: 0.8mm, clip: true, fill: white, stroke: 0.9pt + ink, {
      place(center + horizon, dy: -4.35mm, text(size: 7.6pt, fill: soft-ink, str(a)))
      place(center + horizon, rect(width: 6mm, height: 5.2mm, fill: c.tint, stroke: none))
      place(center + horizon, text(size: 11pt, weight: 700, str(b)))
      place(center + horizon, dy: 4.35mm, text(size: 7.6pt, fill: soft-ink, str(d)))
    }))
  }
})

// ---------- a slip: some words are printed, and the gap is filled in by hand ----------
#let slip = rotate(-0.8deg, reflow: true, box(fill: white, stroke: (paint: c.deep, thickness: 1pt, dash: (2.4pt, 1.6pt)), radius: 1mm, inset: (x: 4mm, top: 2.6mm, bottom: 3mm), {
  text(size: 10.6pt, weight: 500, D.q4.printed)
  h(2mm)
  box(stroke: (bottom: 0.8pt + ink), outset: (bottom: 1.6pt), inset: (x: 1.5mm), hand(size: 11.6pt, D.q4.gap))
  h(1mm)
  text(size: 10.6pt, weight: 500)[.]
}))

#assert(D.worked == (notes: 90, room: 120, empty: 270, hands: 54, all: 360, part: 3, out: 30, wait: 60), message: "the worked example: 270 empty cards among 90 notes, and a third gets done")
#assert(D.q1 == (empty: (30, 150, 630), many: 630, each: 2, hands: 315), message: "question 1")
#assert(D.q2 == (wheels: 3, digits: 10, each: 4, pause: 5, after: 3, likes: "111"), message: "question 2: the lock")
#assert(D.q3.ladder.steps.map(s => s.say) == ("clue: shelf 8", "clue: shelf 9", "thanks, shelf 9", "thanks, shelf 8"), message: "question 3: the ladder")
#assert(D.q4 == (printed: "Give me the notes for", gap: "Paper Crane and for everybody else") and D.q5.pens == 31, message: "questions 4 and 5")
#assert(D.q9.log.map(r => r.at(1)) == (60000,) * 3 and D.q9.log.map(r => r.at(2)) == (1, 15000, 12000), message: "question 9: the log")
#assert((D.q10.known, D.q10.update, D.q10.installed, D.q10.ahead) == (12, 20, 50, 13) and D.letter == (places: 5, cards: 12), message: "question 10 and the letter from Blk 5")

#let pages = flat-pages[
#opener(
  before: (("A2.1.4", [HTTP and HTTPS]), ("A2.4.1", [the guard and the list])),
  story: [On the site, lesson A2.4.2 shows a gallery of attacks.],
  side: {
    v(3mm)
    notice([Habits of the club], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 Notes go round on open cards.
      #v(0.4mm)
      2 The table takes every card that lies on it.
      #v(0.4mm)
      3 A card with a badge on it is believed.
    ]
  },
  agak: [*Angel and Mortal* is a game for a month: each player is the secret angel of somebody, the mortal, and sends notes and small gifts under a pen name. All notes go over one table, and helpers carry them on. Now the last evening is near, and everybody wants to know who is whose angel. Every evening something goes wrong, and nobody breaks a lock. Each time, somebody uses a habit of the club.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.9em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      [(a) On Wednesday #D.worked.empty empty cards lie on the table, among the notes. Nobody has read a note, and nobody has changed one. Has anything been spoiled? #blank(w: 1fr)]
      v(0.6mm)
      [(b) Somebody reads a note and puts it back. It is still there, word for word. What has its writer lost? #blank(w: 1fr)]
      v(0.8mm)
    })])

#sec([Like this], [three evenings, three losses], note: [Ask twice: where is the weak spot, and what is lost?])
#block(width: 100%, above: 0.5em, below: 0.7em, {
  set text(size: 9.5pt)
  set par(leading: 0.5em)
  table(columns: (31mm, 22mm, 1fr, 38mm, 31mm), align: (x, y) => (if x == 0 { center } else { left }) + horizon, inset: (x: 3.6pt, y: 3.2pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([], [evening], [what the club sees], [the weak spot], [what is lost]),
    pictures.Monday, [*Monday*], [On the stairs, a helper talks about the clue that Paper Crane wrote down for Third Umbrella.], [Notes go round on open cards.], [*secret*: others know it now],
    pictures.Tuesday, [*Tuesday*], [Paper Crane wrote “the clue hangs at shelf 8”. Third Umbrella reads “shelf 9”.], [A card passes through other hands.], [*true*: the number is wrong],
    pictures.Wednesday, [*Wednesday*], [#D.worked.empty empty cards from #D.worked.hands hands lie among #D.worked.notes notes. The table handles #D.worked.room cards in an evening.], [The table takes whatever lies on it.], [*there*: not every note arrives])
})
*How many notes went out on Wednesday?* There are #D.worked.notes + #D.worked.empty = #D.worked.all cards, and the table handles #D.worked.room of them, one third. The cards lie well mixed, so it also handles one third of the notes: #D.worked.out notes go out, and #D.worked.wait wait.

#sec([Die die must know], [the three losses in a network])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Secret: confidentiality.], [An *insecure protocol* such as HTTP sends its text so that every device on the way can read it.]),
    (2, [True: integrity.], [A *man in the middle* passes on what two devices send each other, and can change it.]),
    (3, [There: availability.], [In a *distributed denial of service (DDoS)* many devices send at once, until the server has no time for anybody.]),
  ).map(((n, a, b)) => block(width: 100%, height: 22.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* \ #b]))
#tint-note([Your turn])[Somebody tears up the organizer’s list of all pairs. Which of the three is lost? #h(1fr) #blank(w: 22mm) \ Somebody else only takes a photo of it. Which of the three is lost now? #h(1fr) #blank(w: 22mm)]

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  On three other evenings there are #D.worked.notes notes again, and the table handles #D.worked.room cards.
  #beside(ruled((18mm, 18mm, 25mm, 23mm), ([empty cards], [cards in all], [the part that is handled], [notes that go out]), D.q1.empty.map(n => (str(n), [], [], [])).flatten(), row-h: 7.4mm, first: center), gap: 5mm, [
    #part("a", m: 3)[All cards lie well mixed. Fill in the table.]
    #part("b", m: 2)[On Friday one hand brings all #D.q1.many empty cards. On Saturday #D.q1.hands hands bring two each. One more rule for the guard at the entrance turns away one sender. On which evening does that help, and why not on the other?]
  ])
  #lines(2, gap: 6.4mm)
  In a network, such hands are devices whose owners know nothing of it: a *botnet*.
]
#Q(2, parts: true)[
  #beside(wheels, gap: 6mm, [
    The gift cupboard has a lock with three wheels of ten digits. Somebody stands in front of it and tries one code after another, #D.q2.each seconds for each.
    #part("a", m: 1)[After how long have they tried all codes? #h(1fr) about #blank(w: 14mm) minutes]
    #part("b", m: 1)[And with a fourth wheel? #h(1fr) about #blank(w: 14mm) hours]
  ])
  #part("c", m: 1)[Three wheels again, but now the lock rests for #D.q2.pause minutes after every third wrong code. How much longer does it take to try all codes? #h(1fr) #blank(w: 42mm)]
  #part("d", m: 1)[The pause helps more than the fourth wheel. Whom can it annoy, and how? #lines(1, gap: 6.4mm)]
  #part("e", m: 1)[The organizer picks #D.q2.likes, which is easy to remember. Why does the pause hardly help now? #lines(1, gap: 6.4mm)]
  The code shows who may open the cupboard: that is *authentication*. When others can guess, steal or copy the proof, it is *weak authentication*.
]
#Q(3, parts: true)[
  Here is Tuesday again, step by step. Somebody stands between the two players.
  #beside(ladder(D.q3.ladder, u: 0.74mm), gap: 5mm, [
    #part("a", m: 1)[What does each player believe now? #lines(2, gap: 6.2mm)]
    #part("b", m: 1)[Third Umbrella repeats the number, to be sure. Why does that not help? #lines(1, gap: 6.2mm)]
  ])
  #part("c", m: 1)[On Tuesday “true” was lost. What else is lost here, and how can you tell? #lines(1, gap: 6.4mm)]
  #part("d", m: 1)[On Monday somebody only read. Is that harder to notice than this, or easier? Why? #lines(1, gap: 6.4mm)]
  #part("e", m: 1)[How can the two players find out, without trusting this way again? #lines(1, gap: 6.4mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  The helper at the box of notes works through slips. They are printed, and a player writes a pen name into the gap. The helper does what the whole slip says. On Friday this slip lies on top:
  #block(width: 100%, above: 0.7em, below: 0.7em, align(center, slip))
  #part("a", m: 1)[What does the helper hand over? #blank(w: 1fr)]
  #part("b", m: 1)[What has the helper mixed up? #lines(1, gap: 6.4mm)]
  #part("c", m: 1)[Give the helper a better habit. #lines(1, gap: 6.4mm)]
  #part("d", m: 1)[The gap of another slip holds an order to tear up all notes. What is lost: “secret”, “true” or “there”? #h(1fr) by that slip: #blank(w: 22mm) #h(4mm) by Friday’s slip: #blank(w: 22mm)]
  In a network, the slip is a line in a program, the gap is a field of a form, and the helper is a database. This is *SQL injection*.
]
#Q(5, parts: true)[
  On the table lie #D.q5.pens free pens, one for each player. They write well, but each leaves a mark of its own, too small to see. You use yours for your notes, and to sign a list with your real name.
  #part("a", m: 1)[Your notes carry only your pen name. What can whoever left the pens find out now, and how? #lines(2, gap: 6.4mm)]
  #part("b", m: 1)[What does the pen do for you, and what for somebody else? #lines(1, gap: 6.4mm)]
  #part("c", m: 1)[Write a better habit for things that somebody leaves for the club. #lines(1, gap: 6.4mm)]
  #part("d", m: 1)[A program that hides a second job like this is a *Trojan horse*, one kind of *malware*. Three other kinds are *ransomware*, *spyware* and a *worm*. Which is which?
    #block(above: 0.8em, below: 0.2em, grid(columns: (1.2fr, 1fr, 1fr), column-gutter: 6mm, row-gutter: 1mm, align: left + bottom,
      align(top)[It copies itself from computer to computer, without any help.], align(top)[It locks your files and asks for money.], align(top)[It writes down what you type and sends it on.],
      blank(w: 100%), blank(w: 100%), blank(w: 100%)))]
]
#Q(6, parts: true)[
  This week you look after the gift cupboard, and your number hangs on its door. A card lies in your letterbox, with the badge of the organizer, P6. It asks for the code, by tonight.
  #part("a", m: 2)[Can this tell you that the organizer wrote the card? Tick one box in each row.]
  #block(width: 100%, above: 0.4em, below: 0.4em, ruled((1fr, 18mm, 18mm), ([], [can], [cannot]), (
    [The card carries the badge P6.], tick-box, tick-box,
    [You write to the address on the card, and a friendly answer comes back.], tick-box, tick-box,
    [You ask the organizer at the table.], tick-box, tick-box,
    [The card knows that you look after the cupboard.], tick-box, tick-box), row-h: 5.5mm))
  #part("b", m: 2)[Two things about this card are there to keep you from thinking. Which? #lines(1, gap: 6.4mm)]
  In a network this is *phishing*: a message borrows a name you trust, to get a password or money.
]

#page-end()
#land(3)
#Q(7, parts: true)[
  #("denial of service", "insecure protocol", "phishing", "SQL injection", "worm").map(w => strong(w)).join([ #h(1fr)·#h(1fr) ])
  #part("a", m: 2)[Which word belongs to which habit? One is left over.]
  #block(width: 100%, above: 0.4em, below: 0.4em, ruled((1fr, 62mm), ([the habit of the club], [the word in a network]), (
    [A helper believes the badge on a card.], [],
    [A helper obeys what somebody has written into a gap.], [],
    [The table takes whatever lies on it.], [],
    [Notes go round on open cards.], []), row-h: 6.2mm))
  #part("b", m: 1)[To put #D.q1.many cards on the table, #D.q1.hands people have to walk there. What is different in a network? #lines(1, gap: 6.4mm)]
  #part("c", m: 1)[A note that is taken is missed. Why may you never notice that a file of yours was copied? #lines(1, gap: 6.4mm)]
]
#Q(8, parts: true)[
  On a site for pen friends, somebody writes something in three places that does not belong there.
  #block(width: 100%, above: 0.7em, below: 0.6em, grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
    ..(
      ([A], [the search box], [In place of a name stands a piece of the language of the database.]),
      ([B], [the lines about people], [Everybody can write a few lines about themselves. Among the lines of one person stands a small script.]),
      ([C], [the letters], [An assistant sums up your letters. In one of them stands a sentence for the assistant, and not for you.]),
    ).map(((n, a, b)) => block(width: 100%, height: 22mm, radius: 3pt, stroke: 0.9pt + ink, inset: (x: 7pt, y: 5pt))[#set text(size: 9.4pt); #set par(leading: 0.52em); #text(fill: c.deep, weight: 700)[#n] #h(1mm) *#a* \ #b])))
  #part("a", m: 3)[Who does what the planted words say? \ A #blank(w: 42mm) #h(1fr) B #blank(w: 50mm) #h(1fr) C #blank(w: 42mm)]
  #part("b", m: 1)[In all three, something that came in as #blank(w: 28mm) was taken as #blank(w: 28mm).]
  #part("c", m: 1)[For A there is a clean way out: the program hands the database its question first, and what the visitor typed in a piece of its own. Why is that not so easy for C? #lines(1, gap: 6.4mm)]
  A is SQL injection, B is *cross-site scripting*, and C is prompt injection. You may not need this last word in the exam.
]
#Q(9, parts: true)[
  A mountain railway sells its tickets on a site. Here are three minutes from its log. One is a flood, one is somebody who guesses a password, and one is a good day for the railway.
  #block(width: 100%, above: 0.6em, below: 0.4em, ruled((31mm, 16mm, 19mm, 1fr, 22mm, 22mm), ([minute], [requests], [from so many addresses], [they ask for], [(a) from each address], [(b) what it is]),
    D.q9.log.map(((minute, n, addresses, page)) => ([#minute], [#thousands(n)], [#thousands(addresses)], page, [], [])).flatten(), row-h: 8.7mm, size: 9pt, words: (3,)))
  #part("a", m: 1)[How many requests come from each address, on average? Write them into the table.]
  #part("b", m: 2)[Write “flood”, “guess” or “good day” into each row.]
  #part("c", m: 1)[The numbers of Wednesday and Saturday look alike. What tells the two apart? #lines(1, gap: 6.4mm)]
  #part("d", m: 1)[On which of the three days would it be enough to shut out one address? #h(1fr) #blank(w: 30mm)]
]

#page-end()
#Q(10, parts: true)[
  Many diving schools use the same booking program. On day 0 somebody finds a hole in it, tells nobody and uses it. On day #D.q10.known the maker learns of it. On day #D.q10.update the update is out. One school installs it on day #D.q10.installed.
  #block(width: 100%, above: 0.8em, below: 0.7em, align(center, minutes(D.q10.strip)))
  #part("a", m: 1)[For how many days was there no update that could have helped? #h(1fr) #blank(w: 14mm) days]
  #part("b", m: 1)[For how many days was there an update that this school had not installed? #h(1fr) #blank(w: 14mm) days]
  #part("c", m: 1)[One of these two stretches is called a *zero-day*, the other *unpatched software*. \ #h(1fr) The stretch in (a): #blank(w: 36mm) #h(4mm) in (b): #blank(w: 36mm)]
  #part("d", m: 1)[After day #D.q10.update there are more break-ins than before, not fewer. Why? #ln(1)]
  #part("e", m: 1)[On day #D.q10.ahead the maker warns all schools. The update is a week away. What can the school do? #ln(1)]
  In 2026 Singapore heard of a zero-day that let somebody past a telephone company’s firewall.
]
#land(4)
#Q(11, parts: true)[
  An ice cream factory takes orders from shops on a web page. The page hands what a shop types to a database. In the office, 30 people work with email.
  #part("a", m: 3)[Describe how a distributed denial of service attack could stop the orders. #lines(3, gap: 6.8mm)]
  #part("b", m: 3)[Explain how the order form could be misused for SQL injection. #lines(3, gap: 6.8mm)]
  #part("c", m: 2)[Distinguish between unpatched software and a zero-day vulnerability. #lines(2, gap: 6.8mm)]
  #part("d", m: 4)[Describe *two* ways in which an attacker could get in through the people in the office. #lines(5, gap: 6.8mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [A phone, a camera and a toy whistle. Knock on at least two doors.])
#K(4)[Your phone works as ever. But since May its maker sends no more updates. \ Nothing looks different. What has changed? #blank(w: 1fr) \ Somebody gets into your mail. How can they get into your other accounts with it? #blank(w: 1fr) \ Tick what is still fine on this phone: #h(1fr) #tick-box #h(1.5pt) songs stored on it #h(1fr) #tick-box #h(1.5pt) the bank #h(1fr) #tick-box #h(1.5pt) mail]
#v(1mm)
#K(6)[The internet provider writes to your neighbour: the camera at the door took part in an attack on a page for ghost tours abroad. “But nobody wants anything from me,” says the neighbour. \ What did somebody want? #blank(w: 1fr) \ Which habit would have kept the camera out of it? #blank(w: 64mm)]
#v(1mm)
#K(7)[In the 1960s, telephone exchanges gave each other orders by tones, on the same line on which people talked. A toy whistle from a box of cereal made one of these tones. \ Somebody blew it into the telephone. What did the exchange do? #blank(w: 1fr) \ Name an attack from this flat that works by the same fault. #blank(w: 1fr) \ Today a whistle does nothing. What was changed? #blank(w: 66mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([A DDoS attack steals the data of customers.], [A zero-day is an attack on the day on which the update comes out.], [Only careless people fall for phishing.], line-gap: 7mm, gap: 1em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Describe an attack* in three steps: who does what, what the system does then, what is lost.],
      [*Distinguish* needs the same point twice, once for each side.],
      [In the exam write confidentiality, integrity and availability, not “secret”, “true” and “there”.])
    v(2mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      The safest computer is switched off and locked in a cupboard. Secret: yes. True: yes. There: no.
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A3.3.2")[A page for boat trips asks its database: #raw("SELECT price FROM trips WHERE place = 'Ubin'"). Which part did a visitor type? #blank(w: 20mm)]
    M("B2.1.3")[A program reads a number. Somebody types “two”, and no exception is caught. What happens to the program, and what is lost for everybody? \ #blank(w: 66mm)]
    M("B2.2.4")[A queue has #D.letter.places places. #D.letter.cards cards come before one is taken out. How many are refused? #blank(w: 12mm)]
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
#next-door-line[Bring these harms along: there each of them meets a check.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: the game, Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, on the site.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[Everybody writes one note. The teacher is the table and reads out four cards a minute. In round two, two students add empty cards. How many notes are read out?]
    kp([Two speeds], [same flat])[*More time:* act question 4 out, with one student as the helper. \ *Flying:* in question 1, how many empty cards leave only one of the 90 notes?]
    kp([Talk about it], [5 minutes])[Who was hurt in each story, and what would help that person? Nobody here was stupid.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
