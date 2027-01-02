// Blk 2 #03-01: IP addresses. Its plan is blueprint/maps/a2-0301.json. The flat has no code.
// The letters are played by code/one_postbox.py, and code/make_a2_0301_data.py writes what the pages print.
// Places to write are left empty here, and answers are not kept here.
// network.typ comes first: it also brings the theme, and the kit of a flat has its own `part`
#import "../network.typ": *
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.3.1", compact: true)
#let D = json("../gen/a2-0301.json")
#let c = F.colour
#let W = D.worked

#let ha(x) = hand(size: 9.8pt, if type(x) == content { x } else { str(x) })
#let adr(x, size: 8.4pt, weight: 400) = box(mono(x, size: size, weight: weight))   // an address, never cut at the end of a line
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let beside(picture, parts, gap: 5mm) = block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (auto, 1fr), column-gutter: gap, align: left + top, picture, parts))
#let caption(body) = block(below: 0.4em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let pick(body) = box[#tick-box #h(1.2mm)#body]
#let either(a, b, w: 22mm) = box(width: 2 * w, grid(columns: (w, w), align: left + horizon, pick(a), pick(b)))

#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))

// ---------- a letter that came by post ----------
#let complaint(w: 62mm) = box(width: w, {
  rect(width: 100%, radius: 1mm, fill: white, stroke: 0.9pt + ink, inset: (x: 3mm, top: 2.4mm, bottom: 2.8mm), {
    grid(columns: (1fr, auto), align: (left + top, right + top), cond([TO POSTBOX 203], weight: 700, size: 7.4pt, track: 0.05em), box(stroke: (paint: c.deep, thickness: 0.9pt), radius: 50%, inset: (x: 1.6mm, y: 1mm), cond([FRI 7.12 PM], weight: 700, size: 6.4pt, fill: c.deep, track: 0.04em)))
    v(-0.6mm)
    set par(leading: 0.42em)
    hand(size: 9.2pt)[Somebody of Postbox 203 sent us a rude note. From today on we throw away everything that comes from Postbox 203.]
  })
})

// ---------- a boat at the jetty of the sailing club, and the camera over it ----------
#let jetty = box(width: 34mm, height: 27mm, {
  let wave(y, from, to) = { let n = calc.floor((to - from) / 3mm); for i in range(n) { place(top + left, curve(stroke: 0.9pt + c.main, curve.move((from + i * 3mm, y)), curve.quad((from + i * 3mm + 1.5mm, y - 1.3mm), (from + i * 3mm + 3mm, y)))) } }
  // the boat
  place(top + left, polygon(fill: white, stroke: 0.9pt + ink, (20.4mm, 3mm), (20.4mm, 17mm), (30.4mm, 17mm)))
  place(top + left, polygon(fill: c.tint, stroke: 0.9pt + ink, (18.8mm, 6mm), (18.8mm, 17mm), (13.2mm, 17mm)))
  seg((19.6mm, 1.4mm), (19.6mm, 19.4mm), thick: 1.3pt)
  place(top + left, polygon(fill: c.main, stroke: 0.9pt + ink, (12mm, 19.2mm), (31.4mm, 19.2mm), (28.4mm, 23.2mm), (15mm, 23.2mm)))
  // the jetty, and the camera on its post
  seg((0mm, 18.6mm), (9.4mm, 18.6mm), thick: 2pt)
  for x in (2mm, 7.6mm) { seg((x, 18.6mm), (x, 25.4mm), thick: 1.3pt) }
  seg((4.8mm, 18.4mm), (4.8mm, 8.6mm), thick: 1.3pt)
  place(top + left, dx: 2.2mm, dy: 5.2mm, rotate(14deg, rect(width: 6.2mm, height: 3.4mm, radius: 0.6mm, fill: white, stroke: 0.9pt + ink)))
  place(top + left, dx: 8.2mm, dy: 6.7mm, rotate(14deg, rect(width: 1.5mm, height: 2mm, fill: ink)))
  wave(25mm, 9.4mm, 33.4mm)
  wave(26.8mm, 0.6mm, 30.6mm)
})

// ---------- a sign of the museum, with a code (a pattern only: nothing can read it) ----------
#let sign = box(width: 35mm, height: 37mm, {
  for x in (8mm, 27mm) { seg((x, 26mm), (x, 36.4mm), thick: 1.6pt) }
  seg((2mm, 36.4mm), (33mm, 36.4mm), thick: 1.1pt)
  at(0.5mm, 0.8mm, rect(width: 34mm, height: 25.4mm, radius: 1mm, fill: white, stroke: 1.1pt + ink))
  at(0.5mm, 2.4mm, box(width: 34mm, align(center, cond([THE WINDMILL], weight: 700, size: 7.4pt, track: 0.06em))))
  // the mill: its tower, its cap and its four sails
  place(top + left, polygon(fill: c.tint, stroke: 0.9pt + ink, (7.4mm, 23.6mm), (8.7mm, 13.6mm), (12.1mm, 13.6mm), (13.4mm, 23.6mm)))
  place(top + left, curve(fill: c.main, stroke: 0.9pt + ink, curve.move((8.4mm, 13.6mm)), curve.quad((10.4mm, 10.4mm), (12.4mm, 13.6mm)), curve.close()))
  at(9.5mm, 20.6mm, rect(width: 1.8mm, height: 3mm, stroke: 0.8pt + ink, fill: white))
  for (x, y) in ((1, 1), (-1, 1), (1, -1), (-1, -1)) {
    let (dx, dy) = (x * 4.9mm, y * 4.9mm)
    let (nx, ny) = (-y * 1.1mm, x * 1.1mm)
    seg((10.4mm, 13.4mm), (10.4mm + dx, 13.4mm + dy), thick: 0.9pt)
    place(top + left, polygon(fill: white, stroke: 0.6pt + ink, (10.4mm + 0.3 * dx, 13.4mm + 0.3 * dy), (10.4mm + dx, 13.4mm + dy), (10.4mm + dx + nx, 13.4mm + dy + ny), (10.4mm + 0.3 * dx + nx, 13.4mm + 0.3 * dy + ny)))
  }
  // the code
  let rows = ("1110111", "1010101", "1110111", "0101010", "1110011", "1011010", "1110101")
  at(19mm, 9.4mm, box(width: 13.4mm, height: 13.4mm, stroke: 0.8pt + ink, fill: white, {
    for (r, line) in rows.enumerate() { for (k, v) in line.clusters().enumerate() { if v == "1" { at(0.65mm + k * 1.73mm, 0.65mm + r * 1.73mm, rect(width: 1.74mm, height: 1.74mm, fill: ink)) } } }
  }))
})

#assert(D.players == 31 and D.ours == (name: "Postbox 203", address: "203.0.113.14") and W.who == "12-08" and W.club == "Postbox 198", message: "the worked example: 12-08 writes to Postbox 198")
#assert(W.steps.at(0) == ("from": "12-08", "to": "Postbox 198", source: "192.168.12.8", destination: "198.51.100.7") and W.steps.at(3).destination == "192.168.12.8", message: "the worked example: its table")
#assert(D.yours == (who: "15-23", "to": "Postbox 192", address: "192.0.2.33"), message: "your turn: 15-23 writes to Postbox 192")
#assert(D.sample == (short: "2001:db8::12:8", full: "2001:0db8:0000:0000:0000:0000:0012:0008"), message: "the sample address of version 6")
#assert(D.q1 == (letters: (("12-08", "Postbox 198"), ("15-23", "Postbox 192")), first_back: "Postbox 192") and D.q2 == (line: ("15-23", "Postbox 192"), A: "Postbox 192", B: "Postbox 198", clues: "14-11", moves: 18), message: "questions 1 and 2: the notebook")
#assert(D.q3.both == ("12-08", "15-23") and D.q3.club == "Postbox 198" and D.q5.twice == "2001:db8::12::8", message: "questions 3 and 5")
#assert(D.q6.rows.len() == 4 and D.q6.time == "7.12 pm" and D.q6.club == "Postbox 198" and D.q6.home == (address: "203.0.113.58", people: 5), message: "question 6: the notebook of Friday")
#assert(D.q9.sign == "10.0.6.40" and D.q10.times == 10 and D.q10.more == 96 and D.door == "192.168.1.7", message: "questions 9 and 10, and the doors")

#let pages = flat-pages[
#show "Wi-Fi": it => box(it)
#opener(
  before: (("A2.1.3", [the table, a router]), ("A2.1.4", [a number for a week]), ("A1.2.1", [bits and hex])),
  story: [The site sorts addresses into bins, in lesson A2.3.1.],
  side: {
    v(3.5mm)
    notice([Rules of the post], turn: -0.7deg, fill: c.tint)[
      #set par(leading: 0.5em)
      1 An envelope says from whom and to whom. \
      2 A postbox belongs to a club, not to a player. \
      3 The post reads the envelope, and nothing else. \
      4 Nothing private on a note. \
      5 The gecko has no postbox.
    ]
  },
  agak: [*Angel and Mortal* is a game for a month: each player is the secret angel of somebody, the *mortal*, and sends notes and gifts under a pen name.
    #v(0.4mm)
    In week 3, clubs in other estates play too, and letters go from club to club by post. Every club numbers its players by block and letterbox, so another club may have a #W.who as well. In the post only the *postbox* of a club counts, and no postbox exists twice. Yours is *#D.ours.name*. You run the table over which all letters go out and come in.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.4mm)
      grid(columns: 1fr, row-gutter: 1.1mm,
        [(a) #W.who writes to the club at #W.club. Which sender must stand on the envelope, so that an answer comes back? #h(1fr) #blank(w: 34mm)],
        [(b) All #D.players players write. How many senders does the post see? #h(1fr) #blank(w: 13mm)],
        [(c) How do you know for whom the answer is? #rest])
      v(0.8mm)
    })])

#sec([Like this], [a letter goes out, and its answer comes back], note: [Time runs down the page.])
#grid(columns: (auto, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  ladder(W.ladder), {
    let changed(x) = table.cell(fill: c.tint, x)
    let name(x) = box(text(size: 8.3pt, x))
    v(1mm)
    ruled((4.4mm, 1fr, 1fr, 22mm, 22mm), ([], [from], [to], [source address], [destination address]),
      W.steps.enumerate().map(((i, s)) => {
        let cells = (name(s.at("from")), name(s.at("to")), adr(s.source, size: 7.7pt), adr(s.destination, size: 7.7pt))
        (strong(str(i + 1)),) + cells.enumerate().map(((j, x)) => if (i == 1 and j in (0, 2)) or (i == 3 and j in (1, 3)) { changed(strong(x)) } else { x })
      }).flatten(), row-h: 5.6mm, others: left)
    v(1mm)
    set text(size: 9.3pt)
    set par(leading: 0.52em)
    [*On the way out* you cross out #W.who and write #D.ours.name. You also keep a line in your notebook: #ha[#W.who wrote to #W.club.]]
    parbreak()
    [*On the way back* you look for the line that fits, and write #W.who on the envelope.]
  })
#block(width: 100%, above: 0.9em, below: 0.6em)[In a network, the router does this with every packet that leaves and with every answer. That is *network address translation (NAT)*. #adr(W.steps.at(0).source) is a *private IP address*. It counts inside one network, and the next network may use it as well. Here its last two numbers are the block and the letterbox. #adr(D.ours.address) is a *public IP address*. It exists once on the whole internet.]
#text(size: 9.2pt)[#hl-tag #h(1mm) On a packet, the two IP addresses stay the same on the whole way, says A2.1.5. NAT is the exception.]
#tint-note([Your turn])[#D.yours.who writes to the club at #D.yours.at("to"), which has the address #adr(D.yours.address). Write the addresses. \ Step 1: from #blank(w: 31mm) to #blank(w: 31mm) #h(1fr) Step 2: from #blank(w: 31mm) to #blank(w: 31mm)]

#page-end()
#sec([Die die must know], [three pairs of words])
#grid(columns: (1.13fr, 0.9fr, 1.13fr), column-gutter: 4mm,
  ..(
    (1, [Private or public.], [A private address counts inside one network only. A public one counts on the whole internet, and exists once.]),
    (2, [Static or dynamic.], [A *static* address stays. A *dynamic* address is lent for a time, and may change.]),
    (3, [IPv4 or IPv6.], [*IPv4* has 32 bits, written as four numbers. *IPv6* has 128 bits, written as eight groups of four hexadecimal digits.]),
  ).map(((n, a, b)) => block(width: 100%, height: 18.8mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.8em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.58em)
  *Private, version 4:* #D.private.map(((a, b)) => box[#adr(a, size: 7.9pt) to #adr(b, size: 7.9pt)]).join([, ]). \
  *Version 6 the short way:* leave out the zeros at the front of each group, so 0012 is 12 and 0000 is 0. Then write :: once, for the longest run of groups that are 0. So #adr(D.sample.full, size: 8.2pt) is #adr(D.sample.short, size: 8.2pt).]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Your notebook is empty. 12-08 writes to Postbox 198, and then 15-23 writes to Postbox 192. The answer from Postbox 192 comes first.
  #part("a", m: 1)[Which sender stands on the two envelopes, out in the post? #blank(w: 22mm) and #blank(w: 22mm)]
  #part("b", m: 1)[Your notebook: #blank(w: 16mm) wrote to #blank(w: 24mm), and #blank(w: 16mm) wrote to #blank(w: 24mm).]
  #part("c", m: 1)[Which number do you write on the answer that comes first? #blank(w: 20mm)]
  #part("d", m: 1)[Somebody at the post office sees both envelopes and says: “One person wrote both.” Can the envelopes show that? Say why. #rest]
]
#Q(2, parts: true)[
  In another week, your notebook has one line only: #ha[15-23 wrote to Postbox 192.] Two letters come to Postbox 203: letter A from Postbox 192, and letter B from Postbox 198.
  #part("a", m: 1)[For whom is letter A, and how do you know? #rest]
  #part("b", m: 1)[Why can you give letter B to nobody? #rest]
  #part("c", m: 1)[Other clubs send clues all month, marked “clues”. The organizer, 14-11, collects them. Which line must the notebook have from the first day on? #rest]
  #part("d", m: 1)[Then the organizer sleeps at an aunt’s in Blk 18 for a week, and has a number there. What goes wrong with the clues? #rest]
]
#Q(3, parts: true)[
  12-08 and 15-23 both write to Postbox 198. From there, two answers come to Postbox 203.
  #part("a", m: 1)[How many lines of your notebook fit the first answer, and what does that mean for you? #ln(1)]
  #part("b", m: 1)[From now on you write a slip number on each letter that goes out: 1 for 12-08, and 2 for 15-23. The other club copies it onto its answer. An answer with slip 2 is for #blank(w: 20mm).]
  #part("c", m: 1)[In a network, the slip number is a *port number*. A router notes: #D.q3.ports.map(((a, n)) => [port~#n is for #adr(a)]).join([, and ]). A packet comes to #adr(D.q3.comes.at(0)), port~#D.q3.comes.at(1). The router sends it on to #blank(w: 34mm).]
  #part("d", m: 1)[Two phones behind one public address open the same page at the same moment. Do their answers get mixed up? Say why. #rest]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  A new helper at your table sends letters on as they are. 12-08 writes to Postbox 198, and the envelope goes out into the post with #ha[from 12-08] on it.
  #part("a", m: 1)[The other club writes an answer to 12-08. Who gets it? #rest]
  #part("b", m: 1)[In a network, a packet leaves a home with #adr(D.q4.source) as its source address. It may even reach the server. Why does no answer come back? #rest #ln(1)]
  #part("c", m: 1)[Mend the rule of the helper. Before a letter goes out, #rest #ln(1)]
  #part("d", m: 1)[Mend the sentence of the helper: “Two players have the number 12-08, so one is wrong.” #ln(1)]
]
#Q(5, parts: true)[
  Your club has addresses of version 6 as well. The owner of a network chooses the last groups. For a player, they are the block and the letterbox, digit by digit.
  #part("a", m: 1)[The printer: #adr(D.q5.long.printer). The short way: #rest]
  #part("b", m: 1)[The camera: #adr(D.q5.long.camera). The short way: #rest]
  #part("c", m: 1)[#D.q5.short.at(0): #adr(D.q5.short.at(1)). In full: #rest]
  #part("d", m: 1)[In #adr(D.q5.twice), #blank(w: 9mm) groups are missing. Share them out in two ways. \ First :: has #blank(w: 9mm) and second :: has #blank(w: 9mm), or first :: has #blank(w: 9mm) and second :: has #blank(w: 9mm).]
  #part("e", m: 1)[So why may :: stand only once in an address? #ln(1)]
]
#Q(6, parts: true)[
  On Saturday this letter comes from the club at Postbox 198. Beside it is your notebook of Friday. One player of yours wrote the rude note.
  #block(width: 100%, above: 0.6em, below: 0.3em, grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon), complaint(),
    ruled((22mm, 16mm, 24mm, 1fr), ([time], [slip], [player], [wrote to]), D.q6.rows.map(r => r.map(x => ha(x))).flatten(), row-h: 5.6mm)))
  #part("a", m: 1)[Who can have written it? #blank(w: 50mm)]
  #part("b", m: 1)[What else on the envelope would show who it was? #blank(w: 50mm)]
  #part("c", m: 1)[How many of your #D.players players are shut out, although they did not write it? #blank(w: 14mm)]
  #part("d", m: 2)[A website refuses the address #adr(D.q6.home.address) after a rude comment. It belongs to a home with five people, and the provider lends it for a week. Who is shut out, although they did nothing? \ Today: #blank(w: 56mm) #h(1fr) Next week: #blank(w: 56mm)]
]
#page-end()
#land(3)
#Q(7, parts: true)[
  Which devices of a foot clinic need an address that stays, and which may borrow one?
  #for (l, x) in ("a", "b", "c").zip(D.q7) [#part(l, m: 1)[#x #h(1fr) #either[static][dynamic]]]
  #part("d", m: 1)[Finish the rule. A device needs an address that stays if #rest]
  #part("e", m: 1)[Why not give every device a static address? #rest]
]
#Q(8, parts: true)[
  Now say it in the words of a network.
  #part("a", m: 2)[Postbox 203 is a #rest, and 12-08 is a #rest.]
  #part("b", m: 1)[“The table crosses out 12-08 and writes Postbox 203.” #rest #ln(1)]
  #part("c", m: 1)[Here a router is not like you. If you do not know for whom a letter is, you could open it and look for a pen name. What does a router do with such a packet? #rest]
]
#Q(9, parts: true)[
  An open-air museum has put codes on its signs. The code at the windmill opens #adr("http://" + D.q9.sign + "/mill"), a page on the museum’s own server. Who gets the page?
  #block(width: 100%, above: 0.7em, below: 0.5em, grid(columns: (auto, 1fr), align: (left + horizon, right + horizon), net(D.q9.map, u: 0.77mm), sign))
  #part("a", m: 1)[visitor 1, on the museum’s Wi-Fi #h(1fr) #either[gets it][does not]]
  #part("b", m: 1)[visitor 2, who stands beside visitor 1 and uses mobile data #h(1fr) #either[gets it][does not]]
  #part("c", m: 1)[somebody at home who has joined the museum’s network by VPN #h(1fr) #either[gets it][does not]]
  #part("d", m: 2)[Name *two* ways to make the signs work for both visitors. #ln(2)]
]
#sec([Jio a friend], [set your own question])
Write five IPv4 addresses: two private, two public, one impossible. Swap. Which is impossible, and why?
#jio-box(q-lines: 2, a-lines: 1)

#page-end()
#Q(10, parts: true)[
  An old thermostat speaks version 4 only, a new lamp version 6 only, and a phone both. Two devices can talk directly only in a version that both of them speak. There are three sites: old.example speaks version 4, new.example version 6, and both.example speaks both.
  #part("a", m: 2)[The lamp cannot open #rest, and the thermostat cannot open #rest.]
  #part("b", m: 1)[A shop wants everybody as a customer. What should its server speak? #blank(w: 30mm)]
  #part("c", m: 1)[One more bit doubles the number of addresses. What is the smallest number of extra bits that gives at least #D.q10.times times as many? #blank(w: 12mm)]
  #part("d", m: 1)[Every device and every router had to learn the new version, whether it had a few more bits or #D.q10.more. What speaks for #D.q10.more? #rest]
  #part("e", m: 1)[In April 2011, the last large block of IPv4 addresses for Asia and the Pacific was opened. How can so many devices there still go online with version 4? #rest]
]
#v(1mm)
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 28mm), column-gutter: 5mm, align: (left + top, right + top),
    [A sailing club has an office with a computer and a printer. A camera stands on its jetty, and members look at its pictures from home to see how high the waves are. Visitors can use the free Wi-Fi. The provider has given the club one public IPv4 address.], scale(82%, reflow: true, jetty))
  #part("a", m: 2)[Distinguish between a public and a private IP address. #lines(2, gap: 6.9mm)]
  #part("b", m: 4)[The camera has a static IP address, the visitors’ phones dynamic ones. Justify both choices. #lines(4, gap: 6.9mm)]
  #part("c", m: 4)[A visitor’s phone, #adr(D.q11.phone), opens a page on the server #adr(D.q11.server). Describe what network address translation does on the way out and on the way back. #lines(4, gap: 6.9mm)]
  #part("d", m: 3)[The provider offers IPv6 as well. Explain *one* benefit for the club, and why the club should not give up IPv4. #lines(4, gap: 6.9mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [One address, three points of view. Knock on at least two doors.])
#K(4)[Your phone at home has the address #adr(D.door). Two floors up, your friend’s phone has it too. \ Do the two get in each other’s way? Say why. #rest \ Then your phone joins your friend’s Wi-Fi. What happens to its address? #rest]
#K(7)[On 1 March 2002, home and office phone numbers in Singapore got a 6 in front: 7 digits became 8. \ One more digit gives #blank(w: 12mm) times as many numbers. \ IPv6 was written down in the 1990s, and the change to it is still going on. Why could the telephone change on one day? #rest #ln(1)]
#K(8)[A classmate says: “I tell nobody that my address is #adr(D.door), or they will find our home.” \ But #adr(D.door) is like the number of a flat without #rest. \ Which address does a website see when they visit it? #rest]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([An IP address tells you who sat at the device.], [A static address is better than a dynamic one.], [Since IPv6 came, IPv4 is no longer used.], line-gap: 7.4mm, gap: 1.5em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [*Distinguish:* say the same point about both sides, in one sentence for each.],
      [*NAT* has two halves, the way out and the way back. Describe both.],
      [Never write that an address is private because it is secret.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      What happened to version 5? It was an experiment for live voice and video, so its number was taken when the next version needed one.
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.2.1")[Write the last number of #adr(D.letter.a) with 8 bits. \ #blank(w: 50mm)]
    v(0.6mm)
    M("B2.1.2")[`a = "192.168.17.45"` #h(1mm) Cut out the block, `"17"`. \ `a[`#blank(w: 7mm)`:`#blank(w: 7mm)`]`, Java `a.substring(`#blank(w: 7mm)`, `#blank(w: 7mm)`)`]
    v(0.6mm)
    M("A2.2.4")[Do #adr(D.letter.a) and #adr(D.letter.other) have the same first #D.letter.bits bits? Say why. \ #blank(w: 70mm)]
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
#next-door-line[A cable, glass or radio?]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the letter, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, on the site.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[One student is the table of Postbox 203 and keeps the notebook on the board. Two are players behind the table. One is the club at Postbox 198, at the far end of the room, and sees the envelopes only. Play one letter and its answer. Before question 3, both players write to the same club.]
    kp([Two speeds], [same flat])[*More time:* in questions 1 to 3, write the notebook first, one line for each letter. \ *Flying:* a port number has 16 bits. How many lines with the same server can one public address keep at the same time?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
