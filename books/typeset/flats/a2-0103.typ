// Blk 2 #01-03: network devices. Its plan is blueprint/maps/a2-0103.json. The flat has no code.
// The notes of the club are played by code/six_helpers.py, and code/make_a2_0103_data.py writes what the pages print.
// Cells that the learner fills in are left empty here. Answers are not kept here.
// network.typ comes first: it also brings the theme, and the kit of a flat has its own `part`
#import "../network.typ": *
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.1.3", compact: true)
#let D = json("../gen/a2-0103.json")
#let c = F.colour
#let W = D.worked

#let ha(x) = hand(size: 9.8pt, str(x))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let caption(body) = block(below: 0.4em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))

// ---------- a badge, and the way of one note from stop to stop ----------
#let badge(b) = box(fill: c.tint, stroke: 0.7pt + ink, radius: 1mm, inset: (x: 1.5mm, y: 0.75mm), baseline: 16%, cond(b, weight: 700, size: 8pt, track: 0em))
#let stop(name, does) = box(fill: white, stroke: 0.8pt + ink, radius: 1.2mm, inset: (x: 1.8mm, y: 1.15mm), align(center, { set par(leading: 0.36em); cond(name, weight: 700, size: 8.3pt, track: 0em); linebreak(); text(size: 7.9pt, does) }))
#let hop(b) = box(height: 7.6mm, width: 100%, align(top + left, layout(size => {
  let w = size.width
  nk-line((0.6mm, 3.8mm), (w - 1.8mm, 3.8mm), 1.2pt + ink)
  nk-head(w - 0.4mm, 3.8mm, 1, 0)
  if b != none { place(top + left, box(width: w - 1.6mm, height: 7.6mm, align(center + horizon, badge(b)))) }
})))
#let way(..items) = { let it = items.pos(); grid(columns: range(it.len()).map(i => if calc.even(i) { auto } else { 1fr }), align: horizon, ..it) }
// a lamp on a box: lit, or dark with a cross
#let lamp(on) = box(width: 4.4mm, height: 4.4mm, baseline: 22%, {
  place(top + left, circle(radius: 2.1mm, fill: if on { lit } else { white }, stroke: 0.9pt + ink))
  if not on { nk-cross(2.1mm, 2.1mm, r: 1mm, thick: 1pt) } else { place(top + left, dx: 1.5mm, dy: 1.5mm, circle(radius: 0.6mm, fill: ink)) }
})

#assert((W.from, W.badge, W.to, W.to_badge, W.table, W.edge) == ("12-08", "M2", "17-45", "K7", "V2", "G4"), message: "the worked example: two notes of 12-08")
#assert((D.yours.from, D.yours.from_badge, D.yours.to, D.yours.to_badge) == ("16-34", "S4", "13-19", "E5"), message: "your turn: from 16-34 to 13-19")
#assert(D.q1 == (from: "12-21", from_badge: "T7", to: (("12-55", "R3"), ("15-23", "J8"))), message: "question 1: two notes of 12-21")
#assert(D.q2.others == 4 and D.q2.notes.len() == 6 and D.q3 == (laptops: 24, film: 100, notes: 6), message: "questions 2 and 3: six notes and 24 laptops")
#assert(D.q4.stuck == (("12-08", "12-30"), ("12-21", "17-45"), ("18-15", "12-55")), message: "question 4: three notes at Blk 12")
#assert(D.q5.guests == ("J8", "S4") and D.q7.comes.map(x => x.at(0)) == ("12-08", "17-45", "14-00", "14-11"), message: "questions 5 and 7")
#assert(D.q10.half == 24 and D.q10.phones == 40000000, message: "question 10: the two halves of a MAC address")

#let pages = flat-pages[
#show "Wi-Fi": it => box(it)
#opener(
  before: (("A2.1.1", [networks of your own, and others]), ("A1.2.1", [hexadecimal digits])),
  story: [The site follows a cat video to a phone, in lesson A2.1.3.],
  side: {
    v(3.5mm)
    notice([Rules of the club], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 Only the club plays, and the organizer knows every pair. \
      2 Nothing private on a note. \
      3 Gifts go over the table, and nobody meets alone. \
      4 The gecko is nobody’s mortal.
    ]
  },
  agak: [In *Angel and Mortal*, each player is the secret angel of another one, and sends notes. Helpers carry them, and you run the table at Blk 14. A *number* (#W.to) says where a note goes in the end, and a *badge* (#W.to_badge) who gets it next. Tonight #W.from writes to #W.to, and to a player abroad.
    #block(above: 0.8em, below: 0.6em, net(W.map, u: 0.97mm))
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.7em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.3mm, align: (left + bottom, right + bottom),
        [(a) To #W.to: how many helpers have to read the note itself?], blank(w: 13mm),
        [(b) Which part of #W.to does the table need?], blank(w: 13mm),
        [(c) How often does the note get a new badge on the way there?], blank(w: 13mm))
      v(0.8mm)
    })])

#sec([Like this], [one note, six helpers, one label each])
A note for the same block leaves with the badge of its receiver. All others leave with yours: #h(0.6mm) #badge(W.table)
#block(width: 100%, above: 0.7em, below: 1em, {
  way(stop([#W.from], [writes]), hop(W.table), stop([Blk 12’s helper], [reads the badge]), hop(W.table), stop([the table], [reads #W.to]), hop(W.to_badge), stop([Blk 17’s helper], [reads the badge]), hop(W.to_badge), stop([#W.to], [“My badge!”]))
  v(1.8mm)
  way(stop([#W.from], [writes]), hop(W.table), stop([Blk 12’s helper], [reads the badge]), hop(W.table), stop([the table], [reads “abroad”]), hop(W.edge), stop([the guard], [checks]), hop(none), stop([the scanner], [reads nothing]), hop(none), stop([the bot], [carries]))
})
#let icon(k) = net-icon(k, u: 0.5mm)
#ruled((10mm, 34mm, 40mm, 35mm, 1fr), ([], [in the club], [in a network], [it looks at], [what it does]), (
  icon("nic"), [the writer’s own hand], [*network interface card*], [its own badge], [labels what goes out, takes only its own],
  icon("switch"), [the block helper], [*switch*], [the badge], [hands on one copy, the right way],
  icon("ap"), [the open window], [*wireless access point*], [the badge], [calls it out, no letterbox needed],
  icon("router"), [the table], [*router*], [the number], [chooses the next stop and its badge],
  icon("firewall"), [the guard], [*hardware firewall*], [from whom, for whom], [lets it pass, or not],
  icon("modem"), [the scanner], [*modem*], [nothing], [turns paper into signals, and back],
  icon("gateway"), [the interpreter], [*gateway*], [the whole note], [writes it again in another club’s way]), row-h: 4.8mm, size: 8.8pt, first: center, others: left)
#block(width: 100%, above: 0.6em, below: 0.6em)[To #W.to, nobody had to read the note itself. The table needed only the 17, and the badge changed once.]
#tint-note([Your turn])[#D.yours.from (#D.yours.from_badge) writes to #D.yours.to (#D.yours.to_badge). The badge when the note leaves: #blank(w: 12mm) and when it arrives: #blank(w: 12mm) \ Who carries it, in order? #blank(w: 118mm)]

#page-end()
#sec([Die die must know], [three facts and four words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [A switch works inside one network.], [It reads the MAC address, and sends one copy out to the right device.]),
    (2, [A router works between networks.], [It reads the IP address, and chooses the way to the next network.]),
    (3, [The other five join, guard or translate.], [Ask of each one: what does it read, what does it decide, and what does it change?]),
  ).map(((n, a, b)) => block(width: 100%, height: 21mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.7em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *MAC address:* the badge. 48 bits in a network interface card, written as twelve hexadecimal digits. It says which card, and not where. #h(1mm) *IP address:* the number. It says in which network a device is, and which one it is there. #h(1mm) *Protocol:* the rules by which two devices talk. #h(1mm) A hardware firewall is a box that guards a network. A *software firewall* is a program, and guards the one computer on which it runs.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The player at #D.q1.from, with badge #D.q1.from_badge, writes two notes.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((8mm, 34mm, 27mm, 1fr, 27mm), ([note], [for], [badge when it leaves], [who carries it, in order], [badge when it arrives]),
    D.q1.to.enumerate().map(((i, (n, b))) => ([*#("A", "B").at(i)*], [#n, badge #b], [], [], [])).flatten(), row-h: 7mm))
  #part("a", m: 3)[Fill in the table.]
  #part("b", m: 1)[You never see note A at the table. Why not? #blank(w: 72mm)]
]
#Q(2, parts: true)[
  Blk 12 gets a new helper, and the list is still empty. There are five ways out: four letterboxes, and the path to your table (#D.q2.notes.at(4).at(0)). The helper has two rules: \
  *1* Write down the badge of the *sender*, and the way from which the note came. \
  *2* Is the badge of the receiver on the list? One copy goes out, that way. If not, one goes out on each of the other four ways.
  #block(width: 100%, above: 0.7em, below: 0.3em, grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    ruled((11mm, 1fr, 1fr, 1fr, 1.4fr), ([note], [from], [to], [copies], [new on the list]),
      D.q2.notes.enumerate().map(((i, (a, b))) => ([#(i + 1)], [#a], [#b], if i == 0 { ha(D.q2.shown.copies) } else { [] }, if i == 0 { ha(D.q2.shown.new) } else { [] })).flatten(), row-h: 5.8mm, first: center),
    net(D.q2.map, u: 0.88mm)))
  #part("a", m: 3)[Fill in the table. If nothing is new, write “none”.]
  #part("b", m: 1)[After which note is the list complete? #blank(w: 14mm)]
]
#Q(3, parts: true)[
  A *hub* is an older kind of box. It keeps no list, and always copies everything to all the others.
  #part("a", m: 2)[The same six notes: a hub makes #blank(w: 11mm) copies, a helper with a complete list #blank(w: 11mm).]
  #part("b", m: 2)[One of #D.q3.laptops laptops on a box sends another a film of #D.q3.film MB. How much leaves the box? \ A hub: #blank(w: 18mm) MB #h(6mm) A switch that knows them all: #blank(w: 18mm) MB]
  #part("c", m: 1)[One teacher sends another a report about a pupil. Why is a hub a bad idea, even if it is fast? #ln(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  Today a friend stands in for you, and reads the *badge* of each note, not the number.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((24mm,) + (1fr,) * 4, ([the note], ..D.q4.notes.map(((a, b)) => [#a to #b])), ([its badge], [], [], [], []), row-h: 6.4mm))
  #part("a", m: 2)[Fill in the badges. What do they tell your friend about the way of each note? #blank(w: 26mm)]
  #part("b", m: 2)[Tomorrow Blk 12’s helper reads the *number*, and has a list of the letterboxes of Blk 12. Notes come in for #D.q4.stuck.map(x => x.at(1)).join([, ], last: [ and ]). Which one gets stuck, and what is missing on the list? #ln(1)]
]
#Q(5, parts: true)[
  #place(top + right, dy: 1mm, net(D.q5.map))
  #block(width: 110mm, below: 0.6em)[#D.q5.guests.at(0) and #D.q5.guests.at(1) visit Blk 14, and sit on the grass. A helper at an open window calls each note out: first the badge, then the words.]
  #part("a", m: 2)[Tick all that is still as it was. \
    #tick-box #h(1pt) The badge says who gets the note next. \ #tick-box #h(1pt) Only the player with this badge gets to hear the note. \ #tick-box #h(1pt) A note for another block goes to you, at the table.]
  #part("b", m: 1)[How does #D.q5.guests.at(0) know which notes to write down? #blank(w: 64mm)]
  #part("c", m: 1)[Both call an answer to the window at once. What goes wrong, and what should they do? #ln(1)]
]
#Q(6, parts: true)[
  #part("a", m: 3)[Here is one line from the book of each helper, and nobody has signed. Who wrote it?]
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((1fr, 36mm, 42mm), ([a line from the book], [helper in the club], [device in a network]), (
    [“Badge B9? Letterbox 30. One copy, done.”], [], [],
    [“In: a card with a crease. Out: beeps.”], [], [],
    [“For 16-13? Blk 16. New badge on, and off.”], [], [],
    [“From outside, and nobody asked for it. Back.”], [], [],
    [“They put the letterbox first. I wrote it again.”], [], [],
    [“Called it out twice. A cyclist rang a bell.”], [], []), row-h: 6.1mm, others: left, size: 9pt))
  #part("b", m: 1)[Who changes the form of a note, and need not know what it means? #blank(w: 36mm)]
]
#Q(7, parts: true)[
  #part("a", m: 2)[The guard decides what comes in from outside. The first rule that fits counts. Fill in the table.]
  #block(width: 100%, above: 0.5em, below: 0.3em, grid(columns: (62mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    block(width: 100%, fill: pale, radius: 3pt, inset: (x: 7pt, y: 6pt), { set text(size: 9.2pt); grid(columns: (4mm, 1fr, auto), column-gutter: (0mm, 3mm), row-gutter: 2.6mm, ..D.q7.rules.enumerate().map(((i, (r, ok))) => ([*#(i + 1)*], [#r], [*#if ok [in] else [back]*])).flatten()) }),
    ruled((1fr, 11mm, 18mm, 14mm), ([a note], [for], [in or back?], [by rule]), D.q7.comes.map(((n, why)) => ([#why], [#n], [], [])).flatten(), row-h: 5.7mm, size: 8.8pt)))
  #part("b", m: 1)[The organizer, 14-11, wants mail from outside too. Write a rule for it, and its place. #ln(1)]
  #part("c", m: 1)[A note comes in by rule 1, and it is nasty. Why did the guard not stop it? #ln(1)]
]

#page-end()
#land(3)
#Q(8, parts: true)[
  A network is like the club, but not in everything. Where is it true? Tick one box or both.
  #let boxes = [#h(1fr) #tick-box #h(1pt) in the club #h(4mm) #tick-box #h(1pt) in a network]
  #part("a", m: 1)[Each stop reads only what its job needs. #boxes]
  #part("b", m: 1)[A helper who cannot read a label asks what was meant. #boxes]
  #part("c", m: 1)[A million messages can pass in one second. #boxes]
  #part("d", m: 2)[Put this into the words of a network: “Blk 12’s helper finds badge V2 on the list, and hands the note to the table.” #lines(2, gap: 6.6mm)]
]
#Q(9, parts: true)[
  A flat with fibre. The box by the door does the work of four devices, P to S.
  #block(above: 0.7em, below: 0.5em, net(D.q9.map, u: 0.95mm))
  #block(width: 100%, above: 0.5em, below: 0.3em, grid(columns: (1fr, 1fr), column-gutter: 7mm,
    ruled((1fr, 13mm), ([what happens], [letter]), ([a page goes from laptop to printer], [], [the tablet joins without a cable], [], [light becomes electrical signals], []), row-h: 6.2mm, size: 9pt),
    ruled((1fr, 13mm), ([what happens], [letter]), ([a stranger from outside is sent back], [], [a question finds the way to a website], [], [the laptop’s data get a MAC address], []), row-h: 6.2mm, size: 9pt)))
  #part("a", m: 3)[Write the letter of the part that does it, P to U. Each letter is used once.]
  #part("b", m: 2)[A provider sells P to S as one box. A large school buys them one by one. Give a good reason for each of the two. #lines(2, gap: 6.8mm)]
]
#Q(10, parts: true)[
  The maker of a network interface card gives it a MAC address. The first 24 of its 48 bits stand for the maker. The other 24 are different for each card.
  #part("a", m: 2)[One first half is enough for #blank(w: 27mm) cards. A firm makes 40 million phones in a year, so it needs at least #blank(w: 11mm) first halves.]
  #part("b", m: 1)[You read the MAC address of an old printer. Tick all that it can tell you. \ #tick-box who made its card #h(6mm) #tick-box in which town it stands #h(6mm) #tick-box whose it is]
  #part("c", m: 1)[Most phones now show each network another MAC address, which they have made up. Its second digit is then 2, 6, A or E. Tick the made-up ones. \ #D.q10.macs.map(m => [#tick-box #h(1pt) #mono(size: 8.4pt, m)]).join(h(1fr))]
  #part("d", m: 1)[Two malls used to compare the lists of phones that their access points had heard. What could they find out, and why does that fail now? #ln(1)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  The network of a small theatre. The provider’s line ends at i, and ii keeps out what nobody asked for. The stage lights understand only the protocol DMX. The crew works them from tablets.
  #block(above: 0.6em, below: 0.6em, net(D.q11.map, u: 0.95mm))
  #part("a", m: 4)[Identify the devices. #h(3mm) i #blank(w: 48mm) #h(1fr) ii #blank(w: 48mm) \ iii #blank(w: 67mm) #h(1fr) iv #blank(w: 67mm)]
  #part("b", m: 2)[Distinguish between the roles of the router and the switch in this network. #lines(2, gap: 6.4mm)]
  #part("c", m: 2)[Explain why the stage lights need device iv, although they are connected by cable. #lines(2, gap: 6.4mm)]
  #part("d", m: 2)[Describe the role of the network interface card in the computer of the ticket office. #lines(2, gap: 6.4mm)]
  #part("e", m: 2)[Suggest why the phones of the audience should not join device iii. #lines(2, gap: 6.4mm)]
]

#sec([Jio a friend], [set your own question])
Write three lines for the helpers’ books, as in question 6. A friend names the helper and the device.
#jio-box(q-lines: 2, a-lines: 2)

#sec([Knock next door], [other points of view], note: [The network is down. Knock on at least two doors.])
#K(3)[Four lamps on a router box: power, internet, Wi-Fi, cable 1 (printer). What do you check first? \
  #grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm, ..D.door3.lamps.slice(0, 3).map(((home, l)) => [*#home* #h(1mm) #l.map(x => lamp(x == 1)).join(h(0.5mm)) #h(1mm) #blank(w: 24mm)]))
  In home D all four are on, and no page opens. What do they not show? #blank(w: 34mm)]

#page-end()
#K(4)[By the door stand a fibre box and a router box with Wi-Fi. An extra access point in your bedroom hangs on a cable from the router box. In the bedroom no page opens. In the living room, on the Wi-Fi of the router box, a film goes on. \ Which box do you restart? #blank(w: 56mm) \ One day the film stops too. Now you restart the fibre box first, and the router box after it. Why in this order? #lines(1, gap: 7.4mm)]
#K(8)[“Full bars! So the internet is fine.” In the club, that means: you hear the window well. \ What can be wrong all the same? #blank(w: 84mm) \ The line to the provider is dead. What still works at home over the Wi-Fi? #lines(1, gap: 7.4mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([Router and modem are two names for one box.], [A MAC address says where a device is.], [A switch finds the way to another network.], line-gap: 7.4mm, gap: 0.8em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [For each device, say what it reads, what it decides and what it passes on.],
      [Name the job, and not the box. One box can hold several devices.],
      [In the settings of a computer, _default gateway_ means its router. In the exam, a gateway is another device.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      *Modem* is made of two half words, *mo*\dulator and *dem*\odulator. One puts a message onto a signal, and the other one takes it off again.]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("B1.1.4")[Think of the block helper in question 2 as a flowchart. Which question stands in the diamond, and what happens on the No branch? #lines(2, gap: 7mm)]
    v(0.6mm)
    M("B2.4.2")[A list holds 1,000 badges, in order. At most how many looks does it take to find one? \ One by one: #blank(w: 15mm) #h(1mm) By halving: #blank(w: 13mm)]
    v(0.6mm)
    M("A2.3.1")[Here the first three numbers name the network. Which two of these talk without the router? 192.168.20.45, 192.168.31.45, 192.168.20.7 \ #blank(w: 72mm)]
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
#next-door-line[Next door: did the card arrive?]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play it, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2 and question 8.
      + Homework: questions 9 and 10 and one door.
      + Next lesson, 15 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[Three rows of desks are three blocks, and your desk is the table. Each player has a number and a badge. The helper of a row knows its badges. Send five notes, and then change one helper for a new one.]
    kp([Two speeds], [same flat])[*More time:* keep the table of the worked example open beside Landing 2. \ *Flying:* in question 2, player T7 moves to letterbox 30 and keeps the badge. What does the list say then, and what mends it?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
