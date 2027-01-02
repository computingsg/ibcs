// Blk 2 #01-01: LAN, WAN, PAN and VPN. Its plan is blueprint/maps/a2-0101.json. Its pictures, cases and prices come from
// code/make_a2_0101_data.py, which checks them against the model in code/four_ways.py.
#import "../network.typ": *
#import "../flat.typ": *   // after network.typ, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.1.1")
#let D = json("../gen/a2-0101.json")
#let c = F.colour
#let O = D.offers

#let num(n) = if n >= 1000 { str(calc.quo(n, 1000)) + "," + ("00" + str(calc.rem(n, 1000))).slice(-3) } else { str(n) }
// the number of a way or of a part, as the pictures have it
#let dot(n) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(n))))
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a ruled table with a line under each row
#let ruled(cols, heads, rows, row-h: 6mm, head-h: auto, lefts: (0,)) = table(columns: cols, rows: (head-h,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ticks(n) = (tick-box,) * n
// a part that is a table: its letter stands beside the head of the table, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))

#assert(D.to.number == "17-45" and D.to.name == "Third Umbrella", message: "the pen name of the first page is the one of 17-45")

#let pages = flat-pages[
#opener(
  before: (),
  story: [This is the first door of Blk 2. \ On the site, lesson A2.1.1 follows a watch, a phone, a school and a tunnel home.],
  agak: [A youth club plays *Angel and Mortal*. For a month, each player is the secret angel of another player, the mortal, and sends notes and small gifts under a pen name, such as “#D.to.name”. On the last evening everybody finds out.

    *You run the table* at the void deck of Blk 14. Notes come to you there, and you send them on, so that nobody sees who writes to whom. Tonight there are four notes, and they go four ways.])
#block(width: 100%, above: 0.9em, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5.4pt), {
  set text(size: 9.6pt)
  cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
  h(3mm)
  [Note 4 goes by post to a player who is in Japan this month, in a locked pouch. Only you and that player have a key. What can the post still find out? #h(1fr) #pick[nothing at all] #h(3mm) #pick[where it goes] #h(3mm) #pick[what it says]]
})

#sec([Like this], [four notes, four kinds of network], note: [Ask of each way: whose is it?])
#align(center, net(D.ways, u: 0.88mm))
#v(0.6mm)
#{
  set text(size: 9.1pt)
  set par(leading: 0.48em)
  table(columns: (8mm, 37mm, 23.5mm, 28mm, 1fr), align: left + horizon, inset: (x: 3.4pt, y: 3pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([note], [its way], [whose way is it?], [who can read it?], [in a network]),
    dot(1), [from your hand to the player beside you], [yours], [you two], [*PAN*, personal area network: the devices close to one person, such as a laptop and its Bluetooth mouse],
    dot(2), [with the club’s helpers, to Blk 17], [the club’s], [the helpers], [*LAN*, local area network: the cables and the Wi-Fi of one owner, in a home, a school or an office],
    dot(3), [with the post, to Japan], [the post’s, and you pay], [the people of the post], [*WAN*, wide area network: it joins LANs that lie far apart, over the lines of a provider],
    dot(4), [with the same post, in a locked pouch], [the post’s, as before], [only you and that player], [*VPN*, virtual private network: a *tunnel* (the pouch) through somebody else’s network, and it is *encrypted* (the lock). The far end is as good as inside your LAN.])
}
#v(0.4mm)
#text(size: 9.6pt)[What decides is *whose way it is* and what it is for, not the distance alone. And your guess? The post cannot read note 4. It still sees a pouch go from your table to one house in Japan, evening after evening.]
#tint-note([Your turn])[Next week a player stays with a grandmother in Ipoh. You send the notes there by post, in a locked pouch. The way belongs to #blank(w: 24mm). The notes can be read by #blank(w: 40mm).]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([A network is there to share:], [data, a printer, or one way to the internet, for all its devices.]),
    ([The internet is a WAN too.], [It is a network of networks: each has an owner, and the whole has none.]),
    ([A VPN is virtual and private.], [It has no cables of its own, and its owner decides who gets in.]),
  ).map(((a, b)) => block(width: 100%, height: 13.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); *#a* #b]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  You speak a birthday wish into your headset, and a player in Japan hears it.
  #v(0.5mm)
  #align(center, net(D.wish))
  #part("a", m: 2)[Write PAN, LAN or WAN for each part of the way. \
    #range(1, 6).map(n => box[#dot(n) #blank(w: 19mm)]).join(h(1fr))]
  #part("b", m: 1)[A part breaks. Who can mend it? #h(1fr) #box[#dot(3) #blank(w: 42mm)] #h(1fr) #box[#dot(4) #blank(w: 42mm)]]
]
#Q(2, parts: true)[
  Two pairs of buildings. In each pair, #D.apart m lie between them.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 33mm, 14mm, 23mm), ([the two buildings], [the way between them belongs to], [one LAN], [two LANs, joined by a WAN]), (
      [*Two towers of a condominium*, on a cable of its own. One guardhouse watches the cameras of both.], [], ..ticks(2),
      [*Two halls of a judo club*, in two malls, on a provider’s line. Both front desks use one list of members.], [], ..ticks(2)), row-h: 10.2mm)
  })
  #part("b", m: 1)[The condominium adds Wi-Fi in both towers and joins it to the cable. Now a guard sees the cameras on a tablet. How many LANs are there? #h(2mm) #pick[one] #h(2mm) #pick[two], because #ln(1)]
]

#land(2)
#Q(3, parts: true)[
  The gecko has been at the pouch. The lock looks shut, but it does not close any more.
  #part("a", m: 1)[What will you and the player in Japan notice in the first week? Say why. #ln(1)]
  #part("b", m: 1)[What can the post do now that it could not do before? \ #pick[see to which house the notes go] #h(8mm) #pick[read the notes] #h(8mm) #pick[lose a note]]
  #part("c", m: 1)[Correct this advertisement for a VPN: “All your data goes through a tunnel, so it is secret.” #ln(1)]
]
#Q(4, parts: true)[
  The player in Japan has a question for a library in town, and the library has no key. So the note comes to you in the pouch. You open the pouch, and you send the note on by post.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 31mm, 31mm, 44mm), ([the two parts of the way], [who carries it?], [can they read it?], [the sender, on the outside]), (
      [from Japan to your table], [], [], hand(size: 9.6pt)[Japan],
      [from your table to the library], [], [], []), row-h: 7.2mm)
  })
  #part("b", m: 1)[Now you are a VPN firm, and the library is a website. A student in a café opens it through your firm. Who can see that somebody opens this site? Tick all that fit. \ #pick[the café] #h(8mm) #pick[the VPN firm] #h(8mm) #pick[the website itself]]
]

#page-end()
#Q(5)[
  Where is the game like a network, and where is it not? Tick all that fit.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 24mm, 24mm), ([what somebody says], [the game], [a network]), (
      [Somebody has to walk with the message.], ..ticks(2),
      [Whoever carries the message can see where it is going.], ..ticks(2),
      [A stranger behind a wall can catch a copy, and nobody misses anything.], ..ticks(2),
      [Whoever owns the way can close it.], ..ticks(2)), row-h: 5.3mm)
  })
]

#land(3)
#Q(6, parts: true)[
  An animation studio keeps its drawings on a server of its own. The server answers only to devices in the studio’s LAN. Four people who may see the drawings ask for one. There is no VPN yet.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((1fr, 24mm, 24mm), ([where the person is], [it answers], [it does not]), D.people.map(p => (p, ..ticks(2))).flatten(), row-h: 5.3mm)
  })
  #part("b", m: 1)[Choose one who gets no answer. What does a VPN to the studio change for this person? #ln(1)]
]
#Q(7, parts: true)[
  One home, four evenings. Each evening, one network has failed: PAN, LAN, WAN or VPN.
  #table-part("a", m: 2, {
    set text(size: 9.3pt)
    ruled((7mm, 1fr, 22mm), ([], [what the family sees], [which one?]), D.evenings.enumerate().map(((i, e)) => (dot(i + 1), e, [])).flatten(), row-h: 5.7mm, lefts: (1,))
  })
  #part("b", m: 1)[On which evening do you call the provider, and what shows that your own network works? #ln(1)]
]

#land(4)
#Q(8, parts: true)[
  A family makes soya sauce. The jars stand in the north of the island, the shop is in town, and the store is in the west. Each place has computers, a printer and cameras on one LAN. All three use one list of stock over the internet. The list lies on a computer in the shop.
  #part("a", m: 2)[Distinguish between a LAN and a WAN, with reference to this firm. #lines(2, gap: 6.4mm)]
  #part("b", m: 3)[Explain how a VPN lets the people in the north use the list over the internet, and keeps it from everybody else. #lines(3, gap: 6.4mm)]
  #part("c", m: 1)[State *one* danger to the list against which the VPN does not help. #lines(1, gap: 6.4mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same networks look different from each flat. Knock on at least one door.])
#K(4)[You are in the lift, and a song from the web plays on your earbuds. The doors close. The song goes on for half a minute and stops. Then your phone’s alarm rings in your ears. \ Which network has stopped: #blank(w: 34mm) Which one has not: #blank(w: 34mm) \ Why did the song go on at first?][#ln(1)]
#v(3mm)
#K(5)[Your firm opens a second office for twelve people. You get two offers (prices made up): \ *A line for you alone*, from a provider: \$#num(O.line) a month, #O.speed Mbps at every hour. \ *A VPN* over the internet lines that both offices have: \$#O.vpn a month, as fast as the hour allows. \ In a year the line costs \$#blank(w: 22mm) more. Who should pay that, who should not, and why?][#ln(2)]
#v(3mm)

#grid(columns: (1fr, 1fr), column-gutter: 8mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away])
    text(size: 8.6pt, fill: soft-ink)[Each sounds right and is wrong. Write a true one under it.]
    chute([At home there is no LAN, only the internet.], [Every network of less than ten metres is a PAN.], [With a VPN, nobody knows who I am.])
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  },
  {
    sec([Letterbox], [mail from other flats])
    M("A1.1.9")[The club rents a computer from a cloud company, and your phone sends a note to it. Who looks after \ the club’s Wi-Fi: #blank(w: 40mm) \ the line out of the building: #blank(w: 28mm) \ the rented computer: #blank(w: 30mm)]
    M("A2.4.4")[The player in Japan still needs a key for the pouch. Why not send it by the same post, in an envelope?][#ln(1)]
    v(1.5mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 13.5mm, h: 11mm), chop(F.code, r: 8.8mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(1mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#grid(columns: (1fr, 69mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- "Distinguish" wants one point and its two sides. Join them with "while".
     - "With reference to this firm" means: use its places and its things.
     - Three marks for "explain" want three steps, and each step follows from the one before.]
  },
  {
    v(5mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Heard at the table, 7.55 p.m.
      #v(0.6mm)
      *You:* Did you lock the pouch? \
      *Helper:* Lock already. Check twice. \
      *You:* Good. Where is the key? \
      *Helper:* Inside. So it cannot get lost.]
  })

#v(1fr)
#next-door-line[Next door: where should the club’s bot think?]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this level.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 35 minutes: act out the four ways, the worked example, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 12 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [act it out, before the guess])[Send four notes from your desk: to your neighbour by hand, to the back row with pupils of your row, out of the door with somebody from another class, and the same way again in a pencil case with a knot in its string. After each ask: whose way was it, and who could have read the note? Then tie no knot, tell nobody, and see who notices.]
    kp([Also can], [more than one right answer])[In questions 3(a), 6(b) and 8 and at door 5, the marks are for the reason. In question 8(c), take any danger that is still there while the tunnel works.]
    kp([Two speeds], [same flat])[*More time:* print the picture of question 1 large, and give each owner a colour before any name is written. \ *Flying:* three offices are joined by tunnels, one for each pair. How many tunnels is that, and how many for ten offices? When would you lead them all through one office?]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))])
