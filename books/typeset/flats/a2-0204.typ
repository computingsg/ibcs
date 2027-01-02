// Blk 2 #02-04: network segmentation. Its plan is blueprint/maps/a2-0204.json. The flat has no code.
// Parts of a nest and of a network come from code/first_bits.py, and code/make_a2_0204_data.py writes what the pages print.
// Cells that the learner fills in are left empty here. Answers are not kept here.
// network.typ comes first: it also brings the theme, and the kit of a flat has its own `part`
#import "../network.typ": *
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.2.4", compact: true)
#let D = json("../gen/a2-0204.json")
#let c = F.colour
#let W = D.worked

#let ha(x) = hand(size: 9.8pt, str(x))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm, lie: top) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + lie, picture, parts))
#let caption(body) = block(above: 0.9em, below: 0.5em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
#let comma(n) = str(n).replace(regex("(\d)(\d{3})$"), m => m.captures.join(",")).replace(regex("^(\d+)(\d{3}),"), m => m.captures.join(",") + ",")
// an address, never broken at the end of a line
#let ip(s) = box(mono(size: 8.9pt, s))
#let slash(w: 9mm) = [#mono(size: 9.6pt, weight: 700, "/")#blank(w: w)]

#assert((W.box, W.bits, W.sign, W.first, W.last, W.size) == (45, "101101", "10", 32, 47, 16), message: "the worked example: box 45")
#assert((W.address, W.prefix, W.network, W.broadcast, W.devices, W.from, W.to, W.mask) == ("192.0.2.77", 26, "192.0.2.64", "192.0.2.127", 62, ".65", ".126", "255.255.255.192"), message: "the worked example: 192.0.2.77/26")
#assert(D.q1 == (boxes: (23, 58, 6), sign: "0") and D.q2.box == 27 and D.q3.parts == (1, 4, 8), message: "questions 1 to 3")
#assert(D.q4.address == "203.0.113.140" and D.q4.prefixes == (26, 28, 29) and D.q5.write == (20, 31, 32, 35) and D.q5.small == 8, message: "questions 4 and 5")
#assert(D.q8.groups.map(g => g.at(1)) == (6, 14, 15, 60) and D.q9.calls == (7, 2) and D.q9.wants == (6, 2), message: "questions 8 and 9")
#assert(D.q10.all == 180 and D.q10.parts == (machines: 60, "office computers": 80, "phones of guests": 40), message: "question 10")
#assert(D.q11 == (net: "192.0.2.0/24", groups: (("guests", 100), ("cameras", 24), ("office computers", 12))), message: "question 11")
#assert(D.door2 == (net: "198.51.100.0/24", devices: (6, 20, 50), first: "198.51.100.0/29") and D.door7 == (devices: 300, sizes: (254, 65534, 16777214)) and D.door8 == (28, 24), message: "the doors")

#let pages = flat-pages[
#opener(
  before: (("A2.1.3", [switches and routers]), ("A1.2.1", [binary numbers])),
  story: [The site splits a slow school network, in lesson A2.2.4.],
  side: {
    v(0.6mm)
    notice([To the neighbours], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      Sorry, it will be loud behind Blk 17 on Friday, from 7 to 10. \
      _The youth club_
      #v(1mm)
      #line(length: 100%, stroke: 0.6pt + rule-grey)
      #v(-1mm)
      #text(size: 8.4pt)[On the back, for the helper: \ *Boxes that begin with #W.sign.*]
    ]
  },
  agak: [In *Angel and Mortal*, each player is the secret angel of another one, and sends notes. You run the table at Blk 14. On Friday there will be music behind Blk 17, and the flats on that side should get a slip that says so. The block has #D.boxes letterboxes, 0 to #(D.boxes - 1).

    Nobody wants to carry a list. So a helper writes each number with six bits, from 000000 to 111111, and sees that one line is enough: “Boxes that begin with #W.sign.” The neighbours do not play. They only get a slip.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: (1fr, auto), row-gutter: 0.3mm, align: (left + bottom, right + bottom),
        [(a) How many of the #D.boxes boxes get a slip?], blank(w: 13mm),
        [(b) Which is the first of them, and which is the last?], [#blank(w: 13mm) #h(1mm) #blank(w: 13mm)])
      v(0.8mm)
    })])

#sec([Like this], [box #W.box and its part])
#beside({ nest(W.nest); v(-1.6mm); box(width: 73mm, grid(columns: (1fr,) * 4, align: center, ..("00", "01", "10", "11").map(x => mono(size: 8.8pt, weight: if x == W.sign { 700 } else { 400 }, x)))) }, gap: 6mm)[
  #bits(W.rows)
  #v(0.5mm)
  #W.box is #W.bits. Its first two bits are #W.sign, so box #W.box gets a slip. With four zeros after the #W.sign, you get the first box of this *part* of the block. With four ones, you get the last box.
]
#block(width: 100%, above: 0.8em, below: 0.6em)[So the slips go into #W.size boxes, #W.first to #W.last. Two bits make four parts, 00, 01, 10 and 11, of #W.size boxes each.]
#caption([The same in a network])
#block(width: 100%, below: 0.5em)[An IP address of version 4 has 32 bits. #ip(W.address + "/" + str(W.prefix)) says that the first #W.prefix bits name the network, and the last #W.free the device in it.]
#bits(W.row32)
#block(width: 100%, above: 0.5em, below: 0.6em)[The #W.free free bits make #W.all addresses, #ip(W.network) to #ip(W.broadcast). The first is the *network address*, which names the whole part. The last is the *broadcast address*: what goes there reaches every device in the part. No device gets one of these two, so #W.devices are left, #ip(W.from) to #ip(W.to).]
#tint-note([Your turn])[Boxes that begin with #D.yours.sign: #blank(w: 12mm) to #blank(w: 12mm) #h(1fr) Is box #D.yours.box one of them? #blank(w: 14mm) #h(6mm)]

#page-end()
#sec([Die die must know], [three facts and five words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [The first bits name the part.], [All its members share them, so nobody needs a list.]),
    (2, [Two addresses are not for devices.], [The first names the subnet. The last one calls everybody in it.]),
    (3, [From subnet to subnet, you need a router.], [A call to all stays in its own subnet.]),
  ).map(((n, a, b)) => block(width: 100%, height: 17.5mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.7em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *Prefix:* the first bits, which are fixed. #h(1mm) *CIDR notation* (classless inter-domain routing): an address, a slash and the length of the prefix, such as #ip(W.network + "/" + str(W.prefix)). #h(1mm) *Subnet mask:* this length in the form of an address, with a 1 for each bit of the prefix and a 0 for every other bit. For /#W.prefix it is #ip(W.mask). #h(1mm) *Subnet:* a part of a network whose addresses begin with the same bits. #h(1mm) *Network segmentation:* splitting one network into parts, for less congestion, better security and easier management. Subnets do it, and so do VLANs (question 9).]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Three more boxes of Blk 17, and the part of each.
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((18mm, 1fr, 1fr, 1fr, 1fr), ([box], [with six bits], [its first two bits], [first box of its part], [last box of its part]),
    D.q1.boxes.map(b => ([*#b*], [], [], [], [])).flatten(), row-h: 7.8mm, first: center))
  #part("a", m: 3)[Fill in a row for each box.]
  #part("b", m: 1)[Another slip is for boxes that begin with #D.q1.sign. Which of these three get it? #blank(w: 24mm)]
]
#Q(2, parts: true)[
  Box #D.q2.box is #D.q2.bits. A slip can name its part with one bit, or with more.
  #block(width: 100%, above: 0.6em, below: 0.3em, grid(columns: (1fr, auto), column-gutter: 7mm, align: (left + top, right + horizon),
    ruled((1.5fr, 1fr, 1fr, 1fr), ([the slip says], [first box], [last box], [how many boxes]),
      D.q2.lengths.map(n => ([“begins with #D.q2.bits.slice(0, n)”], ..if n == D.q2.shown.length { (ha(D.q2.shown.first), ha(D.q2.shown.last), ha(D.q2.shown.size)) } else { ([], [], []) })).flatten(), row-h: 7.2mm),
    nest((n: 64, high: 8, small: true, mark: (D.q2.box,)))))
  #part("a", m: 2)[Fill in the other three rows. It may help to draw each part into the small picture.]
  #part("b", m: 1)[What does each extra bit do to the part? #blank(w: 72mm)]
]

#land(2)
#Q(3, parts: true)[
  Each of the #D.boxes flats has something to ask. It writes one slip for every other box in its part. Devices do the same: “Who has #ip(W.address)?” goes to everybody in the subnet.
  #part("a", m: 2)[How many slips is that in all, if the block is \ one part? #blank(w: 17mm) #h(1fr) four equal parts? #blank(w: 17mm) #h(1fr) eight equal parts? #blank(w: 17mm) #h(4mm)]
  #part("b", m: 1)[Eight parts need far fewer slips. What gets harder for somebody who asks? #lines(2, gap: 7.2mm)]
]

#page-end()
#Q(4, parts: true)[
  One device has the address #ip(D.q4.address). Here is its last number in bits.
  #block(above: 0.6em, below: 0.4em, bits(D.q4.row))
  #part("a", m: 4)[The prefix can have one of these three lengths. Fill in the last number of each address.]
  #block(width: 100%, above: 0.5em, below: 0.3em, ruled((18mm, 1fr, 1fr, 1fr, 1fr), ([prefix], [network address], [first device], [last device], [broadcast address]),
    D.q4.prefixes.map(p => (text(weight: 700, "/" + str(p)), [], [], [], [])).flatten(), row-h: 7.8mm, first: center))
  #part("b", m: 1)[For /#D.q4.mask.shown.at(0) the subnet mask is #ip(D.q4.mask.shown.at(1)). And for /#D.q4.mask.ask? #h(1mm) #ip("255.255.255.")#blank(w: 14mm)]
]
#Q(5, parts: true)[
  Somebody wants one slip for the #D.q5.size boxes from #D.q5.from to #D.q5.to.
  #beside(nest((n: D.boxes, high: 8, small: true, mark: range(D.q5.from, D.q5.to + 1))))[
    #part("a", m: 1)[Write these four boxes with six bits. \ #D.q5.write.map(b => [#b #blank(w: 17mm)]).join(h(1fr)) #h(2mm)]
    #part("b", m: 1)[Why is there no beginning that names these #D.q5.size boxes, and no others? #lines(2, gap: 7mm)]
  ]
  #part("c", m: 1)[Now a part has #D.q5.small boxes. Tick each box that can be the first one of such a part. \ #D.q5.tries.map(b => [#tick-box #h(1pt) #b]).join(h(1fr)) #h(40mm)]
]
#Q(6, parts: true)[
  Two devices in #ip(D.q6.in) reach each other without a router, so both are in one subnet. What is the longest prefix that this subnet can have?
  #for (l, pair) in ("a", "b", "c").zip(D.q6.pairs) { part(l, m: 1)[#box(baseline: 50% - 0.35em, inset: (y: 0.9mm), grid(columns: (11mm, auto), row-gutter: 1.5mm, ..pair.map(((n, b)) => (ip("." + str(n)), mono(size: 10pt, b.clusters().join(h(1.3mm))))).flatten())) #h(12mm) the longest prefix: #slash(w: 15mm)] }
]

#land(3)
#Q(7, parts: true)[
  Parts of a block and parts of a network differ. Where is each line true? Tick one or both.
  #let boxes = [#h(1fr) #tick-box #h(1pt) letterboxes #h(4mm) #tick-box #h(1pt) devices]
  #part("a", m: 1)[The members of one part always stand side by side. #boxes]
  #part("b", m: 1)[The first and the last number of a part belong to nobody. #boxes]
  #part("c", m: 1)[A number and a prefix are enough to find the part. #boxes]
]
#Q(8, parts: true)[
  A big board game café gives each group of devices its own subnet. (Do not count the router.)
  #part("a", m: 3)[Which is the longest prefix that still has an address for each device? \ #D.q8.groups.map(((g, n)) => [#n #g #slash(w: 11mm)]).join(h(1fr)) #h(2mm)]
  #part("b", m: 1)[Now each group gets one more device. Which groups need another prefix? \ #blank(w: 72mm)]
]

#page-end()
#Q(9, parts: true)[
  A kindergarten has one switch. It is set up as two *VLANs* (virtual LANs). Each VLAN is a network of its own, although all the cables end at the same switch.
  #block(above: 0.7em, below: 0.5em, ports(D.q9.ports))
  #part("a", m: 1)[The laptop at port #D.q9.calls.at(0) sends a call to all. How many other devices hear it? #blank(w: 14mm)]
  #part("b", m: 1)[The camera at port #D.q9.calls.at(1) sends a call to all. How many other devices hear it? #blank(w: 14mm)]
  #part("c", m: 2)[The laptop at port #D.q9.wants.at(0) wants the picture of the camera at port #D.q9.wants.at(1). The switch does not pass the request on. What is missing, and why is it needed? #lines(2, gap: 7.4mm)]
  #part("d", m: 1)[Two small switches, one for the cameras and one for the office, would do the same job. Give one reason for one switch with two VLANs. #lines(2, gap: 7.4mm)]
]
#Q(10, parts: true)[
  A paint factory has #D.q10.all devices in one network. An old filling machine breaks, and sends calls to all without stopping.
  #part("a", m: 1)[How many other devices have to listen? #blank(w: 16mm)]
  #part("b", m: 1)[Later the factory has three subnets. The machine breaks again. How many other devices have to listen now? #blank(w: 16mm)]
  #block(above: 0.6em, below: 0.5em, net(D.q10.map))
  #part("c", m: 1)[In October 2024 two firewalls of a provider ran as two programs on one machine. One guarded its fixed phone lines, and the other a system for routers at home. The second one got far too much traffic, and the memory of the machine was full. For more than four hours, calls dropped again and again, and about 500,000 users were affected. Two firewalls with two jobs: why did one pull down the other? #lines(2, gap: 7.4mm)]
  #part("d", m: 1)[The factory has three subnets. Name two things in the picture that all three still share. #ln(1)]
]

#page-end()
#land(4)
#Q(11, parts: true)[
  A conference centre has the addresses #ip(D.q11.net) for three groups: up to #D.q11.groups.at(0).at(1) devices of guests, #D.q11.groups.at(1).at(1) cameras and #D.q11.groups.at(2).at(1) office computers.
  #part("a", m: 2)[Outline what is meant by a subnet. #lines(2, gap: 7.4mm)]
  #part("b", m: 3)[Give each group the smallest subnet that fits. Place them one after the other, starting at the first address, the biggest group first. State each network address with its prefix. \ guests #blank(w: 36mm) #h(1fr) cameras #blank(w: 36mm) #h(1fr) office #blank(w: 36mm)]
  #part("c", m: 3)[Explain how the subnets protect the cameras when the phone of a guest carries a virus. #lines(4, gap: 7.4mm)]
  #part("d", m: 2)[Describe one cost or one limit of this segmentation. #lines(2, gap: 7.4mm)]
]

#sec([Jio a friend], [set your own question])
Take two addresses from one /24, as in question 6. A friend finds the longest prefix that still puts both into one subnet.
#jio-box(q-lines: 3, a-lines: 3)

#sec([Knock next door], [other points of view], note: [A subnet looks different from each flat. Knock on at least two doors.])
#K(2)[You cut #ip(D.door2.net) into subnets for #D.door2.devices.at(0), #D.door2.devices.at(1) and #D.door2.devices.at(2) devices, and begin with the smallest group: #ip(D.door2.first). \
  Where can the subnet for #D.door2.devices.at(1) devices begin at the earliest? #ip("198.51.100.")#blank(w: 12mm) \
  How many addresses stay empty before it? #blank(w: 14mm) \
  In question 11 the biggest group comes first. What is better about that? #lines(2, gap: 7.4mm)]

#page-end()
#K(7)[“In my time a network came in three sizes: for #comma(D.door7.sizes.at(0)), for #comma(D.door7.sizes.at(1)) or for #comma(D.door7.sizes.at(2)) devices.” A firm had #D.door7.devices devices. \
  Which size did it take, and how many places stayed empty? #blank(w: 20mm) #blank(w: 20mm) \
  Today, which is the longest prefix that fits, and how many places stay empty? #slash(w: 12mm) #blank(w: 18mm) \
  The middle size began to run out, although most of its places were empty. Why? #lines(2, gap: 7.4mm)]
#K(8)[“A /#D.door8.at(0) is bigger than a /#D.door8.at(1), because #D.door8.at(0) is more than #D.door8.at(1).” \
  How many addresses does a /#D.door8.at(0) have? #blank(w: 14mm) #h(3mm) And a /#D.door8.at(1)? #blank(w: 14mm) \
  What does the number after the slash count? #blank(w: 70mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([A longer prefix makes a bigger part.], [Any 16 numbers in a row are a part.], [Devices on one switch are always in one network.], line-gap: 8mm, gap: 0.9em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Write the bits first. Then read the numbers off them.],
      [A subnet has room for two devices fewer than it has addresses.],
      [State a network address with its prefix. Without it, nobody knows the size.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      Neighbour: Why did I get a slip? \
      Helper: Your box begins with 10. \
      Neighbour: My box is 45. \
      Helper: That is what I said.]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.2.1")[The address #ip(D.q4.address) again: write two of its numbers in hexadecimal. \ #D.letter.map(n => [#n #blank(w: 20mm)]).join(h(6mm))]
    v(0.6mm)
    M("B2.1.2")[#mono(size: 9pt, "box = \"101101\"") \ What is #mono(size: 9pt, "box[:2]")? #blank(w: 16mm) First bits like these are called the #blank(w: 22mm)]
    v(0.6mm)
    M("A2.2.1")[Look at the switch of question 9. How many stars do its cables make, and how many its two VLANs? \ cables: #blank(w: 15mm) #h(3mm) VLANs: #blank(w: 15mm)]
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
#tint-note([Like that also can])[A VLAN can also stretch over many switches. On the cable between two of them, each message carries the number of its VLAN. This number has 12 bits, so there is room for about 4,000 VLANs.]
#v(1fr)
#next-door-line[Bring your bits: the problem set mixes all four flats.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play it, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, marked on the site.
      + Next lesson, 15 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[One thinks of a box from 0 to 63, and writes it with six bits. The other one asks for one bit at a time, from the left, and says after each answer which boxes are left. Six questions are always enough, and nobody needs luck.]
    kp([Two speeds], [same flat])[*More time:* draw each part into the small picture with a pencil before you write its numbers. \ *Flying:* the café of question 8 gets 203.0.113.0/25 for its four groups. Does everything fit, and how many addresses are left?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
