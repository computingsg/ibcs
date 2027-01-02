// Blk 2 #02-02: servers. Its plan is blueprint/maps/a2-0202.json. The flat has no code.
// The slips, the names and the tags are played by code/servers.py, and code/make_a2_0202_data.py writes what the pages print.
// Places to write are left empty here, and answers are not kept here.
#import "../network.typ": *
#import "../flat.typ": *     // after the kit for networks, whose `part` leaves no record of the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.2.2", compact: true)
#let D = json("../gen/a2-0202.json")
#let c = F.colour

#let ha(x) = hand(size: 9.8pt, str(x))
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let caption(body) = block(below: 0.4em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let seg(p, q, thick: 1.1pt, dash: none, paint: ink) = place(top + left, line(start: p, end: q, stroke: (paint: paint, thickness: thick, cap: "round", dash: dash)))
#let tickable(..words) = words.pos().map(w => box[#tick-box #h(1.5pt) #w]).join(h(4mm))

// ---------- the slip, and the list that it was copied from ----------
#let slip = rotate(-2deg, reflow: true, box(width: 45mm, height: 21mm, {
  at(0mm, 0mm, rect(width: 45mm, height: 21mm, radius: 1mm, fill: white, stroke: (paint: c.deep, thickness: 1pt, dash: (2.4pt, 1.6pt))))
  at(3mm, 2.4mm, hand(size: 10pt, D.pen))
  at(3mm, 7.6mm, hand(size: 14pt, D.old))
  at(3mm, 15.2mm, hand(size: 9pt)[good for #D.keep evenings])
}))
#let the-list = grid(columns: (1fr, auto), row-gutter: 1.7mm, align: (left + horizon, right + horizon), ..D.list.map(((pen, no)) => (text(size: 9pt, pen), mono(size: 8.6pt, no))).flatten())

// ---------- six small pictures for the six jobs ----------
#let job-box = box.with(width: 12mm, height: 8.6mm)
#let jobs = (
  list: job-box({
    at(1.2mm, 0.3mm, rect(width: 9.6mm, height: 8mm, radius: 0.6mm, fill: white, stroke: 0.9pt + ink))
    for i in range(3) { let y = 2.3mm + i * 2mm; if i == 1 { at(1.9mm, y - 0.95mm, rect(width: 8.2mm, height: 1.9mm, fill: c.tint)) }; seg((2.6mm, y), (6mm, y), thick: 0.9pt); seg((7.6mm, y), (9.4mm, y), thick: 0.9pt, paint: c.deep) }
  }),
  tag: job-box({
    place(top + left, polygon(fill: c.tint, stroke: (paint: ink, thickness: 0.9pt, join: "round"), (0.6mm, 1.4mm), (8.2mm, 1.4mm), (11.2mm, 4.3mm), (8.2mm, 7.2mm), (0.6mm, 7.2mm)))
    at(8.1mm, 3.6mm, circle(radius: 0.7mm, fill: white, stroke: 0.7pt + ink))
    at(1.4mm, 1.4mm, box(width: 5.6mm, height: 5.8mm, align(center + horizon, cond([7], weight: 700, size: 11pt))))
  }),
  album: job-box({
    at(0.9mm, 0.4mm, rect(width: 10.2mm, height: 7.8mm, radius: 0.5mm, fill: c.main, stroke: 0.9pt + ink))
    at(2.7mm, 1.5mm, rect(width: 7.2mm, height: 5.4mm, fill: white, stroke: 0.7pt + ink))
    place(top + left, polygon(fill: c.tint, stroke: 0.6pt + ink, (2.7mm, 6.9mm), (5.2mm, 3.7mm), (6.8mm, 5.5mm), (7.9mm, 4.5mm), (9.9mm, 6.9mm)))
    at(7.6mm, 2.1mm, circle(radius: 0.6mm, fill: ink))
  }),
  envelope: job-box(align(center + horizon, net-icon("envelope", u: 1.1mm))),
  helper: job-box(align(center + horizon, net-icon("helper", u: 0.84mm))),
  board: job-box({
    for x in (2.6mm, 9.4mm) { seg((x, 5.6mm), (x, 8.4mm), thick: 1.3pt) }
    at(0.7mm, 0.3mm, rect(width: 10.6mm, height: 5.8mm, radius: 0.4mm, fill: c.tint, stroke: 0.9pt + ink))
    for (x, y, h) in ((1.9mm, 1.4mm, 3.4mm), (5mm, 1mm, 2.6mm), (8.1mm, 1.5mm, 3.2mm)) { at(x, y, rect(width: 2.1mm, height: h, fill: white, stroke: 0.6pt + ink)) }
  }),
)

// ---------- a recipe card ----------
#let recipe(title, lines-of, w: 43mm) = box(width: w, height: 22.4mm, {
  at(0mm, 0mm, rect(width: w, height: 22.4mm, radius: 1mm, fill: white, stroke: 0.9pt + ink))
  at(0mm, 0mm, rect(width: w, height: 5.6mm, radius: (top: 1mm), fill: c.tint, stroke: 0.9pt + ink))
  at(0mm, 0mm, box(width: w, height: 5.6mm, align(center + horizon, cond(title, weight: 700, size: 8.2pt, track: 0em))))
  for (i, (what, how)) in lines-of.enumerate() { at(3.4mm, 5.9mm + i * 5.3mm, box(width: w - 6.8mm, height: 5.3mm, align(horizon, [#what #h(1fr) #if how == none { box(width: 11mm, height: 4.6mm, baseline: 20%, stroke: (bottom: 0.7pt + ink)) } else { str(how) } g]))) }
})

// ---------- a stall at the festival ----------
#let stall = box(width: 38mm, height: 29mm, {
  let g = 28.2mm
  seg((0mm, g), (38mm, g), thick: 0.9pt)
  for x in (4mm, 34mm) { seg((x, 9mm), (x, g), thick: 1.4pt) }
  // the roof, in stripes
  for i in range(7) { let (a, b) = (2mm + i * 4.86mm, 2mm + (i + 1) * 4.86mm); place(top + left, polygon(fill: if calc.even(i) { c.main } else { white }, stroke: 0.8pt + ink, (4mm + i * 4.3mm, 2mm), (4mm + (i + 1) * 4.3mm, 2mm), (b, 8.4mm), (a, 8.4mm))) }
  for i in range(7) { let a = 2mm + i * 4.86mm; place(top + left, curve(fill: if calc.even(i) { c.main } else { white }, stroke: 0.8pt + ink, curve.move((a, 8.4mm)), curve.quad((a + 2.43mm, 12.6mm), (a + 4.86mm, 8.4mm)), curve.close(mode: "straight"))) }
  // the counter, a pan with steam, and the tablet for the orders
  at(2.6mm, 20mm, rect(width: 32.8mm, height: g - 20mm, fill: c.tint, stroke: 0.9pt + ink))
  place(top + left, polygon(fill: wall-dark, stroke: 0.9pt + ink, (8mm, 17.4mm), (18mm, 17.4mm), (16.6mm, 20mm), (9.4mm, 20mm)))
  seg((18mm, 17.6mm), (21.4mm, 16.6mm), thick: 1.3pt)
  for x in (10.6mm, 13mm, 15.4mm) { place(top + left, curve(stroke: (paint: soft-ink, thickness: 0.8pt, cap: "round"), curve.move((x, 16.4mm)), curve.cubic((x - 1.2mm, 15.4mm), (x + 1.2mm, 14.6mm), (x, 13.4mm)))) }
  place(top + left, polygon(fill: white, stroke: 1pt + ink, (25mm, 20mm), (26.4mm, 14.6mm), (32.4mm, 14.6mm), (31mm, 20mm)))
  for i in range(3) { seg((27.2mm - i * 0.3mm, 16mm + i * 1.2mm), (30.6mm - i * 0.3mm, 16mm + i * 1.2mm), thick: 0.7pt, paint: c.deep) }
})

#assert(D.pen == "Third Umbrella" and (D.old, D.new) == ("17-45", "16-47") and D.keep == 3 and D.all == 20 and (D.asked, D.wrong) == (3, 7), message: "the worked example: twenty notes, three questions, seven notes in the wrong box")
#assert(D.week.map(e => e.old) == (false, false, false, false, true, true, false) and D.week.map(e => e.day) == ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"), message: "the worked example: the move is on Friday")
#assert(D.q1.keeps == (1, 2, 3, 7) and D.q1.given == 3 and D.q1.moved == ("Friday", "Saturday") and D.q1.rule == 2, message: "question 1")
#assert(D.q2.names.len() == 5 and D.q2.given == 3, message: "question 2: five names")
#assert(D.q3 == (sent: "21:10", every: 30, off: ("21:00", "07:00"), lid: "21:15"), message: "question 3: the times")
#assert(D.q4.wishes.len() == 6 and D.q4.tablets == 24 and D.q4.size == 3 and D.q5 == (tags: (1, 2, 3, 4), guests: 6), message: "questions 4 and 5")
#assert(D.q7.at == ("09:00", "09:10", "09:12", "09:15") and D.q7.changes == ((sugar: 280), (milk: 220)), message: "question 7: two changes")
#assert(D.q9 == (requests: 500, one: 120, hours: 1) and D.q11 == (days: 10, stalls: 40, every: 2, site: "www.supper.example"), message: "questions 9 and 11")
#assert(D.door3 == (places: 10, hours: 1) and D.door4 == (moved: "12:00", good: 24, look: "18:00"), message: "doors 3 and 4")

#let pages = flat-pages[
#opener(
  before: (("A2.1.3", [devices on the way]), ("A2.1.4", [packets, UDP, DHCP])),
  story: [On the site, lesson A2.2.2 puts one look-up in order.],
  side: {
    v(2.4mm)
    notice([The organizer’s list], turn: -0.7deg, fill: c.tint)[
      #v(0.4mm)
      #the-list
      #v(0.6mm)
      … and 27 more. Nobody else may see it.
    ]
  },
  agak: [*Angel and Mortal:* for a month, each player of the club is the secret angel of another player, and sends notes and small gifts under a pen name. All notes go over one table. You run it, with a helper.
    #block(width: 100%, above: 0.7em, below: 0.4em, grid(columns: (1fr, auto), column-gutter: 4mm, align: (left + top, right + top), [
      Whoever writes back knows only the pen name. The letterbox is on a list that only the organizer has. Last week the helper asked for every note. On Monday the organizer says: “Ask me *once*. This slip is good for #D.keep evenings.”], slip))
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.6em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.6mm)
      grid(columns: 1fr, row-gutter: 0.6mm,
        [(a) This week #D.all notes come for Third Umbrella, some on every evening. \ #h(4.4mm) How often does the helper ask? #blank(w: 13mm)],
        [(b) A slip is still good. What can go wrong with it? #blank(w: 1fr)])
      v(0.8mm)
    })])

#sec([Like this], [one week of notes for Third Umbrella])
On Friday the player goes to stay at an aunt’s, letterbox #D.new and no longer #D.old. The organizer changes the list at once. A slip of Monday is good on Monday, Tuesday and Wednesday.
#grid(columns: (1fr, 62mm), column-gutter: 5mm, align: left + top,
  block(above: 0.5em, ruled((15mm, 12mm, 1fr, 32mm, 13mm), ([evening], [notes], [the helper], [the notes go to], [arrive]),
    D.week.map(e => ([#e.day], [#e.notes], if e.asks [*asks*: new slip] else [has the slip], if e.old [*#D.old*, the old one] else if e.day == "Sun" [#D.new] else [#D.old], if e.arrive == 0 [*none*] else [#e.arrive])).flatten(), row-h: 5mm, size: 9pt)),
  {
    block(above: 0.5em, width: 100%, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep), {
      set text(size: 9.2pt)
      set par(leading: 0.5em, spacing: 0.7em)
      [*#D.asked questions in place of #D.all. And #D.wrong notes lie in the wrong box.*]
      parbreak()
      [In a network, the organizer with the list is a *DNS server*. It gives the address for a name.]
      parbreak()
      [The helper’s slips are the answers in a *cache*.]
      parbreak()
      [“Good for #D.keep evenings” is the *time to live*, TTL. In DNS it is a number of seconds.]
    })
  })

#sec([Die die must know], [six jobs, six servers])
#block(width: 100%, above: 0.5em, below: 0.5em)[A *server* is a program that waits for questions and answers them. One machine can run several servers.]
#block(width: 100%, above: 0.4em, below: 0.3em, {
  set text(size: 9.4pt)
  let small(pic) = scale(77%, reflow: true, pic)
  table(columns: (12.6mm, 1fr, 54mm, 54.4mm), rows: (auto,) + (7.3mm,) * 6, align: (x, y) => (if x == 0 { center } else { left }) + horizon, inset: (x: 3.4pt, y: 0pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..([], [somebody asks], [in the club], [in a network]).map(x => table.cell(fill: pale, inset: (x: 3.4pt, y: 2.4pt), cond(x, weight: 700, size: 7.6pt, track: 0.03em))),
    small(jobs.list), [Which number has this name?], [the organizer’s list], [*DNS server*],
    small(jobs.tag), [May I have a number for a while?], [the helper who lends number tags], [*DHCP server*: the loan is a *lease*],
    small(jobs.album), [May I see the album, or add to it?], [the cupboard with the one album], [*file server*],
    small(jobs.envelope), [Is there anything for me?], [the shelf where notes wait], [*mail server*],
    small(jobs.helper), [Please fetch this for me.], [the helper who goes to the board], [*proxy server*],
    small(jobs.board), [Show me the page.], [the notice board itself], [*web server*])
})

#page-end()
#tint-note([Your turn])[A slip of Monday is good for 4 evenings. The helper asks again on #blank(w: 24mm). Somebody moves on Tuesday, and the slip of that Monday is still used on these evenings: #blank(w: 44mm).]
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The same week, and the same move on Friday. The helper asks on Monday, and again on the first evening on which the slip is no longer good.
  #let cells(i) = D.q1.keeps.map(k => if k == D.q1.given { ha(D.q1.row.at(i)) } else { [] })
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((1fr,) + (25mm,) * 4, ([a slip is good for], ..D.q1.keeps.map(k => [#k #if k == 1 [evening] else [evenings]])), (
    [questions to the organizer], ..cells(0), [notes in the wrong box], ..cells(1)), row-h: 6.8mm))
  #part("a", m: 2)[Fill in the table.]
  #part("b", m: 2)[Now the player moves on #D.q1.moved.at(1), not on #D.q1.moved.at(0). With slips for #D.q1.rule evenings, #blank(w: 11mm) notes go into the wrong box. Why can nobody pick the best slip from the table of (a) alone? #ln(2)]
]
#Q(2, parts: true)[
  You type www.tide.example. Your DNS server has an empty cache, so it asks its way to the address:
  #block(above: 0.6em, below: 0.4em, ladder(D.q2.ladder))
  It keeps every answer, and none runs out here. Then more names are typed, in this order:
  #block(width: 100%, above: 0.6em, below: 0.3em, ruled((1fr,) + (28.6mm,) * 5, ([], ..D.q2.names.map(n => box(mono(size: 7.2pt, weight: 500, n)))), ([questions], ha(D.q2.given), [], [], [], []), row-h: 6.8mm))
  #part("a", m: 2)[How many questions does your DNS server ask for each name?]
  #part("b", m: 1)[Without a cache, it would ask #blank(w: 11mm) questions for the five names.]
  #part("c", m: 1)[Which server was asked only once in the whole row? Why is that good for the internet? #ln(2)]
]
#notice([Relak one corner], turn: -0.3deg, fill: c.tint)[Heard at the table: “I know the number of Third Umbrella by heart.” “Since when?” “Since Monday.” “Today is Saturday.” “Still by heart, what.”]

#page-end()
#land(2)
#Q(3, parts: true)[
  A coin collector sends a mail to a coin dealer at #D.q3.sent. The dealer’s mail server is off from #D.q3.off.at(0) to #D.q3.off.at(1). The collector’s mail server tries at once, and then again every #D.q3.every minutes.
  #part("a", m: 1)[The mail arrives at the dealer’s server at #blank(w: 16mm).]
  #part("b", m: 1)[The collector shuts the laptop at #D.q3.lid. Does this change your answer? Say why. #ln(1)]
  #part("c", m: 1)[At #D.q3.sent the collector also opens the dealer’s web page. The web server is off for the same hours. What happens to this request, and how is the mail different? #ln(1)]
]
#Q(4, parts: true)[
  One helper goes to the notice board at the bus stop for everybody. Six players ask, one after the other: #D.q4.wishes.join(", ").
  #part("a", m: 1)[Now the helper writes every answer down and uses it again. Of the six walks, #blank(w: 11mm) are left.]
  #part("b", m: 2)[Somebody sits at the bus stop and watches who reads the board. What can they find out about the players? And what does the helper know? #lines(2, gap: 6.8mm)]
  #part("c", m: 1)[In a cooking school, #D.q4.tablets tablets open the same picture of #D.q4.size~MB in turn. Over the school’s line come #blank(w: 11mm)~MB without a proxy server, and #blank(w: 11mm)~MB with one that keeps a copy.]
]
#Q(5, parts: true)[
  At the club’s open evening, two helpers give a number tag to each guest, one helper at each gate. Notes find the guests by these numbers. *Both* helpers have the list #D.q5.tags.map(str).join(", ") and so on. Six guests come, by turns at the first and at the second gate.
  #part("a", m: 1)[In the order in which they come, the guests get #range(D.q5.guests).map(_ => blank(w: 9mm)).join([, ]).]
  #part("b", m: 1)[What goes wrong with the first note for number 2? #blank(w: 1fr)]
  #part("c", m: 1)[Write two lists without this problem. First gate: #blank(w: 1fr) Second gate: #blank(w: 1fr)]
  #part("d", m: 1)[Two DHCP servers work with your two lists, and one of them stops. Can a new device still get an address, and for how long does that go well? #lines(1, gap: 6.8mm)]
]
#Q(6, parts: true)[
  A network is like the club, but not in everything.
  #let row(words) = [#words #h(1fr) #tickable([the club], [a network])]
  #part("a", m: 2)[Where is it true? Tick one box or both in each row.
    #block(above: 0.5em, below: 0.3em, stack(spacing: 2.1mm,
      row[1 #h(1mm) One list has every name in it.],
      row[2 #h(1mm) Anybody may ask which number belongs to a name.],
      row[3 #h(1mm) An answer that was right on Monday can be wrong on Friday.],
      row[4 #h(1mm) One helper, or one machine, can do two of the six jobs.]))]
  #part("b", m: 2)[Say it in the words of a network: “The slip was still good, so the note went to the old box.” #lines(2, gap: 6.8mm)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  Two makers of chocolate share one recipe, a file on the file server. At #D.q7.at.at(0) both open it, and each gets a copy. At #D.q7.at.at(1) one of them saves the recipe with #D.q7.changes.at(0).sugar~g of sugar. At #D.q7.at.at(2) the other one saves it with #D.q7.changes.at(1).milk~g of milk.
  #let r = D.q7.recipe
  #block(above: 0.7em, below: 0.5em, grid(columns: (auto,) * 3, column-gutter: 7mm,
    recipe([the file at #D.q7.at.at(0)], (([cocoa], r.cocoa), ([sugar], r.sugar), ([milk], r.milk))),
    recipe([(a) the file at #D.q7.at.at(3)], (([cocoa], r.cocoa), ([sugar], none), ([milk], none))),
    recipe([(b) the file with a lock], (([cocoa], r.cocoa), ([sugar], none), ([milk], none)))))
  #part("a", m: 1)[What does the file say at #D.q7.at.at(3)?]
  #part("b", m: 1)[Next time, the server *locks* the file. Whoever opens it second can only read it until the first one has saved. Both still want to make their change. What does the file say in the end?]
  #part("c", m: 1)[An apprentice may read the recipe, but not change it. For this rule, the file server must know two things: 1 #blank(w: 1fr) 2 #blank(w: 1fr)]
]
#Q(8, parts: true)[
  In this firm, every web page from outside comes through the proxy server. Mail and file programs know their servers by IP address. Some of the six servers are out of order. Five reports come in:
  #block(width: 100%, above: 0.6em, below: 0.6em, fill: pale, radius: 3pt, inset: (x: 7pt, y: 6pt), grid(columns: (6.6mm, 1fr), row-gutter: 1.7mm, align: left + horizon, ..D.q8.reports.map(((l, t)) => (nk-letter(l), [“#t”])).flatten()))
  Tick one box in each row, and write which report shows it. A letter may be used twice.
  #v(-1mm)
  #for (i, s) in D.q8.rows.enumerate() { part("abcdef".at(i), m: 1)[#box(width: 31mm)[#s] #tickable([works], [out of order]) #h(8mm) shown by report #blank(w: 11mm)]; v(-3.1mm) }
  #v(3.1mm)
]
#Q(9, parts: true)[
  At ten o’clock, a maker of enamel pins puts a new set on sale. The site gets #D.q9.requests requests a second. One web server answers at most #D.q9.one requests a second.
  #part("a", m: 1)[At least #blank(w: 11mm) web servers are needed.]
  #part("b", m: 1)[One of them stops. Are the others enough? Show your calculation. #ln(1)]
  #part("c", m: 2)[The servers share one name. *Plan 1:* the DNS server gives out their addresses by turns, and an answer is good for one hour. *Plan 2:* one machine in front takes every request, and hands it to a server that is free. On a quiet afternoon, one server stops. What do the visitors notice? \ With plan 1: #blank(w: 1fr) \ With plan 2: #blank(w: 1fr)]
  #part("d", m: 1)[Plan 2 has a weak spot of its own. Which one? #blank(w: 1fr)]
]

#page-end()
#Q(10, parts: true)[
  You open a page. What could each server find out from its own job? Tick, and give a reason.
  #let row(words) = [#words #h(1fr) #tickable([yes], [no]) \ #v(-2mm) because #blank(w: 1fr)]
  #part("a", m: 1)[#row[The DNS server: the names of the sites that you open.]]
  #part("b", m: 1)[#row[The proxy server: which device opens which site.]]
  #part("c", m: 1)[#row[The DHCP server: which pages you read.]]
]
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + top, right + top),
    [A street food festival rents an empty hall for ten days. It has #D.q11.stalls stalls. Every two days other cooks take them over, and each cook brings a tablet for the orders. Visitors use the Wi-Fi of the hall. The menus are on #box(D.q11.site), which is on the web server of a provider.], scale(84%, reflow: true, stall))
  #part("a", m: 2)[Explain why the tablets get their IP addresses from a DHCP server and not by hand. #lines(2, gap: 7mm)]
  #part("b", m: 3)[Describe how the phone of a visitor finds the web server from the name #D.q11.site. #lines(3, gap: 6.8mm)]
  #part("c", m: 2)[Explain how a proxy server with a cache could help the internet line of the hall. #lines(2, gap: 6.8mm)]
  #part("d", m: 3)[One machine runs the DHCP server, the DNS server and the server for the orders. Discuss. #lines(4, gap: 6.8mm)]
]
#sec([Jio a friend], [set your own question])
Be a DNS server, with a sheet of paper as your cache. A friend asks for eight names, some of them twice. Count your questions. Then the friend changes one address in secret. Who notices, and when?
#jio-box(q-lines: 2, a-lines: 2)

#page-end()
#sec([Knock next door], [other points of view], note: [The same servers look different from each flat. Knock on at least two doors.])
#K(3)[A new DHCP server has #D.door3.places addresses, and lends each of them for one hour. It goes on duty on Monday. Write three tests for Sunday, and say what should happen in each. #lines(3, gap: 6.6mm)]
#K(4)[A hotel for cats moves its web page to a new server at #D.door4.moved, and changes the address in DNS in the same minute. The old server stays on. An answer from DNS is good for #D.door4.good hours. At #D.door4.look you still see the old page, and a friend sees the new one. Nothing is broken. \ Why do you two see different pages? #blank(w: 1fr) \ What should the hotel have changed in DNS some days before? #blank(w: 1fr) \ Too late now. Until when can the old page still show up? #blank(w: 1fr)]
#K(10)[“Explain how a proxy server can make pages open faster. [2]” A student writes: “A proxy server stands between the user and the internet, so the pages are faster.” That earns one mark. \ Which words only say the question again? #blank(w: 1fr) \ Write a second sentence that earns the other mark. #ln(1) Now write the second sentence for: “Explain how a proxy server can protect privacy. [2]” #ln(1)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([Every look-up starts at the root.], [A proxy server hides you from everybody.], [Two DHCP servers with the same list are safer.], line-gap: 7mm, gap: 1em)
    sec([Letterbox], [mail from other flats])
    M("A1.1.4")[A DNS server finds #D.letter.kept of #D.letter.looked names in its cache, in #D.letter.quick~ms each. The others take #D.letter.slow~ms each. \ Hit rate: #blank(w: 14mm) % #h(1fr) Mean time: #blank(w: 14mm) ms]
    v(0.6mm)
    M("A2.1.4")[A DNS question and its answer fit into one packet each. Why is UDP a good choice for them? \ #blank(w: 70mm)]
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Name the server, and say what it is asked for.],
      [“Faster” and “safer” are not reasons yet. Say what happens, step by step.],
      [*Discuss* wants both sides, and then your decision.])
    v(1mm)
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(2mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[One giver, or everybody who has it?]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the week, then pages 1 and 2.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[One student is the organizer with a list of pen names and seats. The helpers ask once, and write slips that are good for three rounds. In round five, a player changes seats, and the list changes without a word. Who finds out, and when?]
    kp([Two speeds], [same flat])[*More time:* in question 2, write under each name which servers are asked. \ *Flying:* in question 9, any two servers may stop at the same time. How many does the maker need?]
    kp([True story], [to tell after question 8])[In October 2016, home customers of one provider in Singapore had trouble with the internet for 130 minutes, and two days later for 55. Too many questions had come to its DNS servers.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
