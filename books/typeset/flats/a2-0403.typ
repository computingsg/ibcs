// Blk 2 #04-03: countermeasures. Its plan is blueprint/maps/a2-0403.json. The flat has no code.
// The numbers come from code/two_checks.py, and code/make_a2_0403_data.py writes what the pages print.
// Lines that the learner fills in are left empty here. Answers are not kept here.
#import "../network.typ": *
#import "../flat.typ": *     // after the kit for networks, whose `part` leaves no record of the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.4.3", compact: true)
#let D = json("../gen/a2-0403.json")
#let c = F.colour

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// a table with a ruled head, for numbers, ticks and answers
#let ruled(cols, heads, rows, row-h: 5.8mm, lefts: (0,), size: 9.3pt, inset-y: 2.4pt) = { set text(size: size); set par(leading: 0.48em); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: inset-y),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let chip(s) = box(stroke: 0.7pt + ink, radius: 2pt, inset: (x: 5pt, y: 3pt), baseline: 22%, text(size: 9pt, weight: 600, s))

#let (one, two-) = (D.rules.at(0), D.rules.at(1))
#let W = D.worked
#assert(one.false == (9, 10) and one.honest == (2, 100) and two-.false == (4, 5) and two-.honest == (5, 100) and (one.seconds, two-.seconds) == (2, 30), message: "the rules of the two checks")
#assert(W.table.at(0) == ("come in", 100, 1000) and W.table.at(2) == ("go on", 10, 980) and W.table.at(4) == ("get through", 2, 931) and W.held == 69, message: "the worked example: its table")
#assert(D.q1.again == (100, 1000) and D.q1.flood == (1000, 100) and D.q2 == (odd: 40, "false": 4) and D.q3 == (stopped: 110, few: (10, 1000)), message: "landing 1")
#assert(D.q4.old == ("Umbrella1!", "Umbrella2!", "Umbrella3!") and D.q4.signs.map(s => (s.signs, s.length, s.power)) == ((64, 8, 6), (32, 12, 5)), message: "question 4")
#assert(D.q10.machines == 1000 and D.q10.first == 50 and D.q10.rest == 950 and D.q10.day == 3 and D.q10.at("a day") == 19 and D.q10.report == (50, 57), message: "question 10")
#assert(D.door5 == (people: 600, "a minute": 3, reports: (50, 4)) and D.letter == (stopped: 50, "false": 40), message: "door 5 and the letter")

#let pages = flat-pages[
#opener(
  before: (("A2.4.1", [rules, in their order]), ("A2.4.2", [what goes wrong])),
  story: [On the site, you spend a defence budget, in lesson A2.4.3.],
  side: {
    v(3.5mm)
    notice([Your two checks], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      *Check 1: is the pen name on the club’s list?* Stops 9 of 10 false notes. Also stops 2 of 100 honest ones: nobody can read the writing.
      #v(0.8mm)
      *Check 2: the organizer asks the writer, “Is this yours?”* Stops 4 of 5 false notes. Also stops 5 of 100 honest ones: the writer is not at home.
    ]
  },
  agak: [*Angel and Mortal* is a game for a month: each player is the secret angel of somebody, the mortal, and sends notes and small gifts under a pen name. In the last week everybody writes to everybody. 1,000 honest notes come to your table, and 100 false ones, which strangers have signed with a pen name. So two checks now stand there in a row, and every note has to pass both. The organizer, who knows all pen names, is the second one.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 1em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: (1fr, auto), row-gutter: 2.6mm, align: (left + bottom, right + bottom),
        [(a) How many of the 100 false notes get past both checks?], blank(w: 15mm),
        [(b) How many of the 1,000 honest notes are held back?], blank(w: 15mm))
      v(0.8mm)
    })
    #v(3mm)
    #notice([Relak one corner], turn: -0.5deg)[
      #set text(size: 9.4pt)
      #set par(leading: 0.5em)
      A proposal from 2003 makes every check easy. Each packet with evil intent sets its _evil bit_ to 1, and all other packets leave it at 0. Then a firewall reads one bit, and nothing else. Look at the date of the proposal: 1 April.
    ]])

#sec([Like this], [what gets past two checks], note: [The striped band is the false notes, the plain one the honest notes.])
#block(width: 100%, above: 0.9em, below: 0.9em, align(center, checks(W.picture)))
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + top, left + top),
  ruled((26mm, 17mm, 17mm), ([], [false], [honest]), W.table.enumerate().map(((i, r)) => {
    let say(x) = if calc.even(i) { strong(x) } else { x }
    (say(r.at(0)), say(num(r.at(1))), say(num(r.at(2))))
  }).flatten(), row-h: 5.6mm),
  [#set par(leading: 0.55em, spacing: 0.7em)
  *1 False notes.* Check 2 sees only what check 1 has let pass. So 1 of 10 is left, and of these 1 of 5. Together that is 1 of 50.

  *2 Honest notes.* They pay as well. 20 + 49 = #W.held of them are held back, and somebody has to sort that out.

  *3 In a network.* No single measure stops everything. So several of them stand in a row, and what gets past one meets the next: *defence in depth*.])
#tint-note([Your turn])[Next month #D.yours false notes come. #blank(w: 14mm) get past check 1, and #blank(w: 14mm) get past both checks.]

#page-end()
#sec([Die die must know], [the toolbox], note: [Each measure in one line. More come in the questions.])
#{
  set text(size: 9.5pt)
  set par(leading: 0.5em)
  table(columns: (46mm, 1fr), align: left + horizon, inset: (x: 5pt, y: 3.3pt),
    stroke: (x, y) => (bottom: 0.6pt + rule-grey, top: if y == 0 { 0.6pt + ink } else { none }),
    fill: (x, y) => if x == 0 { c.tint } else { none },
    ..(
      ([email filter], [compares each mail with known false ones, and keeps back what looks like them]),
      ([input validation], [takes from a form only what fits the field: a date, or a name from a list]),
      ([content security policy], [the site tells the browser from which addresses scripts may come]),
      ([DDoS mitigation], [sorts a flood of requests, or spreads it, before it reaches the server]),
      ([updates], [the maker closes a hole in a program, and everybody installs the new version]),
      ([HTTPS and VPN], [nobody on the way can read a message, or change it unnoticed]),
      ([penetration test], [somebody is paid to break in, and then reports how they got in]),
      ([training], [people learn to notice what is false, and to report it]),
    ).map(((a, b)) => (strong(a), b)).flatten())
}

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The club plays every month, with the same two checks.
  #part("a", m: 1)[In May the helper of check 1 is ill, so only check 2 is there. Again 100 false and 1,000 honest notes come. \ False ones that get through: #blank(w: 14mm) #h(6mm) Honest ones that are held back: #blank(w: 14mm)]
  #part("b", m: 1)[In June both are there, but check 2 stands in front of check 1. The same number of notes comes. \ False ones that get through: #blank(w: 14mm) #h(6mm) Honest ones that get through: #blank(w: 14mm)]
  #part("c", m: 2)[Check 1 takes #one.seconds seconds for a note, and check 2 takes #two-.seconds. In July a flood comes: 1,000 false notes and 100 honest ones. How many seconds do the two checks work in all? \ Check 1 first: #blank(w: 1fr) = #blank(w: 20mm) s \ Check 2 first: #blank(w: 1fr) = #blank(w: 20mm) s]
  #part("d", m: 1)[So what does the order of these checks change, and what does it not change? #ln(1)]
]
#Q(2, parts: true)[
  A new helper does not look at single notes. This helper looks at how they come: many from one hand, or at an odd hour. On Friday #D.q2.odd notes look odd, and #D.q2.false of them are false. \
  *Plan A:* the helper tells the organizer, and the notes go on. \
  *Plan B:* the helper keeps the notes back, and the organizer looks at them in the evening.
  #part("a", m: 2)[Fill in the table for Friday.]
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((24mm, 1fr, 1fr), ([], [false notes that reach a player], [honest notes that come late]), ([Plan A], [], [], [Plan B], [], []), row-h: 6.4mm))
  #part("b", m: 1)[On the last day, at noon, the organizer sends the same note to all 31 others: “It will rain. Come to the void deck of Blk 14, not to the garden.” That looks very odd. What happens to it under each plan? #lines(2, gap: 6.4mm)]
  #part("c", m: 1)[Plan A is worth nothing without one thing. What is it? #ln(1)]
  Plan A is an *intrusion detection system (IDS)*, plan B an *intrusion prevention system (IPS)*.
]

#page-end()
#Q(3, parts: true)[
  Check 1 still stops 9 of 10 false notes, and 2 of 100 honest ones.
  #part("a", m: 1)[In the worked example it stopped #D.q3.stopped notes. What part of them was honest? #h(1fr) #blank(w: 14mm) %]
  #part("b", m: 2)[In August the strangers have lost interest: 10 false notes come, and 1,000 honest ones. \ Check 1 stops #blank(w: 14mm) notes, and #blank(w: 14mm) % of them are honest.]
  #part("c", m: 1)[“Check 1 has become worse,” says somebody. Is that so, and why? #lines(1, gap: 6.4mm)]
  #part("d", m: 1)[After ten such months, nobody looks closely at the stopped notes. What can happen? #lines(1, gap: 6.4mm)]
]
#land(2)
#Q(4, parts: true)[
  The clues lie on a page behind a password. Its rule: “A new password every Monday, with a capital letter, a digit and a sign.” One player had #D.q4.old.map(s => mono(size: 0.94em, s)).join([, ], last: [ and ]).
  #part("a", m: 1)[A week later, a stranger finds the card with #mono(size: 0.94em, D.q4.old.at(2)). The stranger first tries #blank(w: 1fr) \ So how much does a new password every week help? #blank(w: 1fr)]
  #part("b", m: 1)[8 signs picked by chance out of 64 make 64#super[8] different passwords. 12 signs out of only 32 make 32#super[12]. How many times as many is that? (64 = 2#super[6], and 32 = 2#super[5].) #h(1fr) #blank(w: 20mm) times]
  #part("c", m: 2)[Write a better rule, in two sentences. #lines(2, gap: 6.4mm)]
]
#Q(5, parts: true)[
  A wedding planner keeps the guest lists of 200 couples behind a password, and wants a second proof. There are three kinds: something you _know_, something you _have_, something you _are_.
  #part("a", m: 2)[Are the two proofs of two different kinds? Tick.]
  #beside(ruled((66mm, 15mm, 15mm), ([the two proofs], [two kinds], [one kind]), D.q5.pairs.map(p => (curly(upper(p.first()) + p.slice(1)), tick-box, tick-box)).flatten(), row-h: 5.6mm, inset-y: 2pt), gap: 6mm, [
    #part("b", m: 1)[Why are two proofs of one kind hardly better than one? #lines(2, gap: 6.6mm)]
  ])
  #part("c", m: 1)[One of the staff keeps the password in the phone that also shows the codes. \ What does a thief need now? #blank(w: 1fr)]
  Two proofs of different kinds are called *multi-factor authentication (MFA)*.
]
#Q(6, parts: true)[
  A third helper also looks for the pen name on the club’s list, and is as careful as check 1.
  #part("a", m: 1)[Check 1 has let 10 false notes pass. How many of them does the third helper stop? #h(1fr) #blank(w: 14mm)]
  #part("b", m: 1)[Somebody goes on with the sum: 100, then 10, then 2, and now 0.2. When would that be right? #lines(1, gap: 6.4mm)]
  #part("c", m: 1)[What should the third helper look at? One idea: #blank(w: 1fr)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  #part("a", m: 2)[Which word does a firm use for what the club does? Two words are left over.]
  #block(width: 100%, above: 0.5em, below: 0.5em, D.q7.words.map(chip).join(h(2.2mm)))
  #ruled((1fr, 50mm), ([in the club], [in a firm]), D.q7.club.map(s => (curly(s), [])).flatten(), row-h: 6.2mm)
  #part("b", m: 1)[Before a penetration test begins, two things must be settled in writing. Which? #lines(1, gap: 6.4mm)]
  #part("c", m: 1)[Here the game is not like a network: a helper who meets something new asks you. What does a filter do with a mail that fits none of its rules? #blank(w: 1fr)]
]
#Q(8, parts: true)[
  #part("a", m: 3)[Each measure is in place. Can this still happen? Tick.]
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((56mm, 1fr, 11mm, 13mm), ([in place], [what somebody fears], [can], [cannot]), D.q8.rows.map(((a, b)) => (curly(a), curly(b), tick-box, tick-box)).flatten(), lefts: (0, 1), row-h: 6mm, size: 9.1pt))
  #part("b", m: 1)[Choose a row with “can”. Which second measure makes the harm smaller, and how? #lines(1, gap: 6.4mm)]
  #part("c", m: 2)[A form takes a family name only if it has 3 to 12 letters, and nothing but letters. Which honest customers does it keep out, and what would be better? #lines(2, gap: 6.4mm)]
]
#Q(9, parts: true)[
  In a hot pot restaurant, the guests and the till share one #box[Wi-Fi]. Three ideas: *A* a list of the MAC addresses that may join; *B* a long password and *WPA3*; *C* a network of its own for the guests.
  #part("a", m: 1)[Why does idea A not suit guests? #blank(w: 1fr)]
  #part("b", m: 1)[Every device sends its MAC address in the open. Whom does idea A not keep out, and why? #lines(1, gap: 6.4mm)]
  #part("c", m: 1)[With WPA2, somebody who has recorded how a phone joins can try passwords at home. With WPA3, every try needs the access point. For which passwords does this matter most, and why? #lines(1, gap: 6.4mm)]
  #part("d", m: 1)[What does idea C change for the till? #blank(w: 1fr)]
  #part("e", m: 1)[Idea C is in place. What does it leave open, so that the owner still needs idea B? #lines(1, gap: 6.4mm)]
]

#page-end()
#Q(10, parts: true)[
  The #num(D.q10.machines) parking machines of a city take cards. An update closes a hole in them, but it has a fault that nobody knows: a machine that gets it goes dark. *Plan A:* all #num(D.q10.machines) get it on day 0. *Plan B:* #D.q10.first get it on day 0, and the other #D.q10.rest on day #D.q10.day, if all is well. While they wait, #D.q10.at("a day") a day are broken into. \
  After three days the report says: #D.q10.report.at(0) machines dark, #D.q10.report.at(1) broken into.
  #part("a", m: 1)[Which plan was it? #blank(w: 14mm) How do you know? #blank(w: 1fr)]
  #part("b", m: 1)[Which of the two numbers comes from waiting, and how? #blank(w: 1fr)]
  #part("c", m: 1)[After the other plan, the report would say: #h(1fr) #blank(w: 13mm) machines dark, #blank(w: 13mm) broken into]
  #part("d", m: 1)[The next update has no fault. Broken into: #h(1fr) #blank(w: 13mm) under plan A, #blank(w: 13mm) under plan B]
  #part("e", m: 1)[So what should decide how long the first step lasts? #lines(1, gap: 6.4mm)]
]
#land(4)
#Q(11, parts: true)[
  A sleep clinic records the sleep of 12 people each night. Its server stands in the clinic. Patients read their results on a web page, and can leave a comment there. The staff work with email.
  #part("a", m: 2)[Distinguish between intrusion detection (IDS) and intrusion prevention (IPS). #lines(2, gap: 6.2mm)]
  #part("b", m: 2)[Explain why a filter against floods should stand at the provider and not in the clinic. #lines(2, gap: 6.2mm)]
  #part("c", m: 4)[Describe how input validation and a content security policy protect this web page. #lines(4, gap: 6.2mm)]
  #part("d", m: 4)[Recommend two measures against false mails to the staff. Justify each of them. #lines(4, gap: 6.2mm)]
]
#sec([Knock next door], [other points of view], note: [Knock on at least two doors. Two more are on the next page.])
#K(2)[You build a login without a password. The phone makes a pair of keys for each site: one for the site, and one that stays in the phone. At a login the phone proves that it has its key, but only to the site with exactly the right name. This is called a _passkey_. \ On a false page, one letter of the name is different. The phone #blank(w: 1fr) \ “Please read me your key,” says a caller. This trick fails, because #blank(w: 1fr) \ The phone falls into the sea. So you must have built #blank(w: 1fr)]

#page-end()
#K(5)[A firm of #D.door5.people people sends itself a false mail as a test. Every minute #D.door5.at("a minute") people press on it, until somebody reports it. Then it is taken out of all mailboxes at once. \ If the first report comes at minute #D.door5.reports.at(0), #blank(w: 13mm) have pressed. If it comes at minute #D.door5.reports.at(1), #blank(w: 13mm) have. \ Which should the firm watch: how many press, or how soon the first report comes? Why? #lines(1, gap: 6.6mm) “Whoever presses gets a letter of warning.” What will happen at the next false mail? #lines(1, gap: 6.6mm)]
#K(10)[“Explain how a firm can protect itself against phishing. [4]” A student writes: “It should use a firewall, antivirus, encryption and strong passwords.” \ How many marks does that earn, and why? #blank(w: 1fr) \ Write one sentence about phishing that earns two marks. #lines(2, gap: 7mm)]

#v(2mm)
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([An IPS is always better than an IDS.], [More checks always mean more safety.], [HTTPS stops phishing, because the page is encrypted.], line-gap: 8mm, gap: 1.5em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Recommend and justify:* name it, say how it works, and say why it fits this case.],
      [Say what your measure leaves open, and you have your next sentence.],
      [*Distinguish:* begin both halves with the same point, such as what happens to the traffic.])
    v(1mm)
    sec([Jio a friend], [ten seconds])
    text(size: 9.6pt)[One of you names a measure. The other has ten seconds to say who still gets past it. Then the first one names a measure against that, and so on. How long is your chain when a word comes twice?]
  })
#v(3mm)
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A4.3.3")[A filter has stopped #D.letter.stopped mails, and #D.letter.at("false") of them were false ones. What is its precision? #blank(w: 16mm)]
    v(1mm)
    M("B2.1.4")[A penetration test finds no hole. What does that prove? \ #blank(w: 72mm)]
    v(1mm)
    M("A2.4.2")[Secret, true, there: which of the three can no backup give back? \ #blank(w: 72mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 3.2pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[A secret for somebody you have never met.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the notes, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and a door, marked on the site.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[On ten slips, everybody signs with a pen name from a list on the board, and on one slip with a made-up one. Two students are the checks: one has the list, the other asks the writers. Count what gets through, then let the two change places. What stays the same, and who has more work?]
    kp([Two speeds], [same flat])[*More time:* in question 1, draw the table of the worked example for each month. \ *Flying:* beside 1,000 honest notes, about how many false ones must come, so that check 1 stops as many of each?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
