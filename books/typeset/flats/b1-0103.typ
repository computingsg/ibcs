// Playground 3: computational thinking in action. Its plan is blueprint/maps/b1-0103.json. The unit has no code.
// Every number on its pages comes from code/make_b1_0103_data.py, which works it out from code/report_page_model.py.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B1.1.3", compact: true)
#let D = json("../gen/b1-0103.json")
#let c = F.colour

#let k(s) = box(raw(s))
// words from the data: a curled apostrophe, as in the words typed here
#let ap(s) = s.replace("'", "’")
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
// the same rules for a table whose rows are as high as their words
#let ruled-stroke = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let ha(x) = hand(size: 9.6pt, str(x))
// ---------- the pictures ----------
// A straight stroke and an arrow, both by the millimetres of the box that holds them.
#let seg(x1, y1, x2, y2, paint: ink, thick: 0.6pt, dash: none) = place(top + left, line(start: (x1, y1), end: (x2, y2), stroke: (paint: paint, thickness: thick, dash: dash)))
#let arrow(x1, y1, x2, y2, head: 2mm, half: 0.8mm) = {
  seg(x1, y1, x2, y2)
  let a = calc.atan2((x2 - x1) / 1mm, (y2 - y1) / 1mm)
  let bx = x2 - head * calc.cos(a)
  let by = y2 - head * calc.sin(a)
  place(top + left, polygon(fill: ink, (x2, y2), (bx - half * calc.sin(a), by + half * calc.cos(a)), (bx + half * calc.sin(a), by - half * calc.cos(a))))
}
// Steps with numbers.
#let steps(..items, size: 8.8pt, gap: 1.5mm) = {
  set text(size: size)
  set par(leading: 0.5em)
  grid(columns: (4.4mm, 1fr), row-gutter: gap, align: (left + top, left + top),
    ..items.pos().enumerate().map(((i, s)) => (mono(str(i + 1), size: size - 0.4pt, weight: 700, fill: c.deep), s)).flatten())
}
// The worked example: one row for each idea.
#let idea-name(name) = text(weight: 700, fill: c.deep, name)
// Question 4: the steps of the gate.
#let gate-steps = block(width: 100%, stroke: 0.8pt + ink, radius: 2pt, clip: true, {
  block(width: 100%, fill: ink, inset: (x: 6pt, y: 3.4pt), below: 0pt, cond([THE GATE #h(3pt)·#h(3pt) FOR EACH REPORT], weight: 700, size: 7.2pt, fill: white, track: 0.06em))
  block(width: 100%, inset: (x: 6pt, y: 5pt), steps(
    [Find _n_: the reports that this ticket has sent in the last #D.q4.minutes minutes, accepted or not, with this one.],
    [If _n_ is more than #D.q4.most, refuse the report.],
    [Otherwise accept it.]))
})
// Question 7: two streets, the shop, and this morning's count at each block.
#let street-pic = {
  let badge(n) = box(fill: c.deep, radius: 50%, width: 4.5mm, height: 4.5mm, baseline: 22%, align(center + horizon, text(fill: white, weight: 700, size: 8pt, str(n))))
  let cell(b) = box(width: 100%, height: 6.8mm, stroke: 0.6pt + ink, radius: 1.4pt, fill: white, inset: (x: 2mm),
    align(left + horizon, [#text(weight: if b.count > 0 { 700 } else { 400 }, fill: if b.count > 0 { ink } else { soft-ink }, size: 8.6pt, "Blk " + b.block) #h(1fr) #if b.count > 0 { badge(b.count) }]))
  let shop = box(width: 100%, height: 6.8mm, fill: ink, radius: 1.4pt, align(center + horizon, cond([THE SHOP], weight: 700, size: 7.4pt, fill: white, track: 0.07em)))
  let name(s) = align(left + horizon, cond(upper(s), weight: 700, size: 7.4pt, fill: soft-ink, track: 0.07em))
  let road(..cells) = block(width: 100%, above: 0pt, below: 0pt, stroke: (bottom: 1.8pt + rule-grey), inset: (bottom: 1.5mm, top: 1.5mm),
    grid(columns: (20mm, 19mm, 1fr, 1fr, 1fr, 1fr), column-gutter: 2.5mm, align: horizon, ..cells.pos()))
  stack(dir: ttb, spacing: 0.6mm,
    road(name(D.streets.at(0)), shop, ..D.q7.counts.slice(0, 4).map(cell)),
    road(name(D.streets.at(1)), align(center + horizon, text(size: 7pt, fill: soft-ink)[#set par(leading: 0.3em); #box(fill: c.deep, radius: 50%, width: 2.2mm, height: 2.2mm, baseline: 10%) this morning's \ count]), ..D.q7.counts.slice(4, 8).map(cell)))
}
// Question 9: the page in six parts, from the top down.
#let parts-pic = box(width: 41mm, height: 36.8mm, {
  let P = D.q9.parts
  let bh = 5.2mm
  let pitch = 7.9mm
  let nd(x, y, w, p) = place(top + left, dx: x, dy: y, box(width: w, height: bh, fill: white, stroke: 0.6pt + ink, radius: 1.6pt, inset: (x: 1.6mm), align(left + horizon, text(size: 8.4pt)[#text(weight: 700, fill: c.deep, p.letter) #h(1.5pt) #p.part])))
  for i in range(4) { nd(5.5mm, i * pitch, 30mm, P.at(i)) }
  nd(0mm, 4 * pitch, 19mm, P.at(4))
  nd(22mm, 4 * pitch, 19mm, P.at(5))
  for i in range(3) { arrow(20.5mm, i * pitch + bh, 20.5mm, (i + 1) * pitch, head: 1.5mm, half: 0.7mm) }
  arrow(9.5mm, 3 * pitch + bh, 9.5mm, 4 * pitch, head: 1.5mm, half: 0.7mm)
  arrow(31.5mm, 3 * pitch + bh, 31.5mm, 4 * pitch, head: 1.5mm, half: 0.7mm)
})

#assert(D.screens == ("Report", "List", "Chart") and D.blocks == 8 and D.first_morning == 23 and D.list_at == "06:00" and D.reports_2021 == "6,559", message: "the worked example and the opening: three screens, eight blocks, 23 reports, 06:00")
#assert(D.streets == ("Jalan Satu", "Jalan Dua") and D.q2.street == "Jalan Dua" and D.q2.rows.len() == 6 and D.q2.renamed == 200 and D.q2.street_blocks == 4, message: "question 2: six rows, and the street that is typed four ways")
#assert(D.q3.blocks.map(b => b.block) == ("15", "13") and D.q3.blocks.map(b => b.reports.len()) == (3, 3) and D.q3.found_at == "06:10" and D.q3.stale == (block: "17", count: 7, hours: 36), message: "question 3: two blocks with three reports each")
#assert(D.q4.most == 3 and D.q4.minutes == 10 and D.q4.script == "P4T8" and D.q4.log.len() == 8 and D.q4.log.filter(r => r.ticket == D.q4.script).len() == 5 and D.q4.shown.len() == 1 and D.trolleys == 60, message: "question 4: the gate, the log and the script's five reports")
#let P5 = D.q5.practice
#assert(P5.len() == 6 and D.q5.later.len() == 3 and P5.slice(0, 3).all(p => (p.wheels, p.basket, p.orange, p.label) == (4, "yes", "yes", "yes")) and D.q5.rules == (A: "four wheels", B: "a wire basket", C: "an orange handle"), message: "question 5: photos 1 to 3 are alike, and the three rules")
#assert(D.q6.total == 600 and D.q6.bands.len() == 6 and D.q6.evening == ("19:00", "23:00") and D.q6.dawn == ("04:00", "06:00") and D.q6.dawn_reports == 150 and D.q6.helper_hours == 2, message: "question 6: the bands")
#assert(D.q7.start == "06:00" and (D.q7.next_block, D.q7.change_street, D.q7.load) == (2, 6, 4) and D.q7.stops == 6 and D.q7.shop_street == D.streets.at(0) and D.q7.goal_block == "15" and D.q7.goal_time == "07:00" and D.q7.shown == (block: "15", at: "06:10"), message: "question 7: the van and the first stop of round 1")
#assert(D.q9.parts.map(p => p.letter) == ("A", "B", "C", "D", "E", "F") and D.q9.parts.at(2).part == "Gate" and D.q9.faults.len() == 5, message: "question 9: six parts and five faults")
#assert(D.q11 == (buses: 12, minutes: 5, weeks: 10), message: "question 11: the school buses")
#assert(D.door1.stored.len() == 3 and (D.door1.new.wheels, D.door1.new.basket, D.door1.new.orange) == (4, "yes", "no") and D.door3 == (first: "05:40", every: 3, blocks: 8, fakes: 100) and D.door6 == ("12": 3, "15": 64, year: 2015), message: "the doors")

#let pages = flat-pages[
#opener(
  before: (("B1.1.1", [the card for the trolleys of Blk 15]), ("B1.1.2", [the four ideas, one job])),
  story: [The site meets the same five kinds of work at a tech company, in lesson B1.1.3.],
  agak: [Blk 15 chose idea A of Playground 1: residents report trolleys in an app. One government app took #D.reports_2021 such reports in 2021. Three students build the report page in five weeks. Each week is a different kind of work.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Yes or no. Come back after question 7.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 2.4mm, align: (left + bottom, right + bottom),
        [(a) Three neighbours each report 5 trolleys downstairs. Are there 15?], blank(w: 12mm),
        [(b) A program gets all its practice photos right. And new photos too?], blank(w: 12mm),
        [(c) Many reports are sent around 05:00. Are many trolleys left then?], blank(w: 12mm))
    })])

#sec([Like this], [say what the idea did], note: [Week 1, software development: one page, four ideas.])
In week 1 the students build the page. A resident picks a block and types a count. At #D.list_at the page makes a list for the driver of the van, and on Mondays a chart for the shop.
#block(width: 100%, above: 0.7em, below: 0.6em, breakable: false, {
  set text(size: 9.3pt)
  set par(leading: 0.5em)
  table(columns: (33mm, 1fr, 1fr), align: left + horizon, inset: (x: 4pt, y: 2.7pt), stroke: ruled-stroke,
    ..thead([the idea], [what the students did with it], [what this made possible]),
    idea-name[Decomposition], [They cut the page into three screens: #D.screens.at(0), #D.screens.at(1) and #D.screens.at(2).], [Each student builds and tests one screen, all in the same week.],
    idea-name[Pattern recognition], [They saw that all three screens let the user pick a block.], [The picker is written once and used three times. A new block is added in one place.],
    idea-name[Abstraction], [The List shows one number for each block. It leaves out the time of each report.], [The driver reads #D.blocks lines, not #D.first_morning reports.],
    idea-name[Algorithmic design], [They wrote steps: add up each block's counts, then sort the blocks with the most first.], [The list is ready at #D.list_at with nobody awake.])
})
#block(width: 100%, above: 0.7em, below: 0.5em, breakable: false, stroke: (left: 2.4pt + c.deep), inset: (left: 8pt, y: 1.5pt))[
  #set par(leading: 0.58em)
  *An exam asks:* Explain how decomposition helped the students. #h(1fr) #marks(3) \
  “The students cut the page into parts #goal(1), the three screens Report, List and Chart #goal(2), so that each of them could build and test one screen in the same week #goal(3).” \
  #text(size: 8.8pt, fill: soft-ink)[#goal(1) the idea, in use #h(5mm) #goal(2) in this case #h(5mm) #goal(3) what it made possible]
]
#tint-note([Your turn])[Explain how pattern recognition helped the students, in the same three parts. \ The students #blank(w: 56mm) #goal(1), #blank(w: 64mm) #goal(2), \ so that #blank(w: 124mm) #goal(3).]

#sec([Die die must know], [three facts, and the work of five weeks])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Use the idea. Do not only name it.], [Say what was done with it in this case, and what that made possible: “so that …”.]),
    (2, [Every kind of work uses all four.], [The ideas are not steps to take once, in order. A team returns to each, week after week.]),
    (3, [An idea can be used badly.], [A model can leave out what matters. A pattern can come from how the data were collected.]),
  ).map(((n, a, b)) => block(width: 100%, height: 20.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.7em, below: 0pt)[#set text(size: 9.2pt); #set par(leading: 0.55em); *1 Software development:* building programs. #h(1mm) *2 Database design:* deciding how data are kept. #h(1mm) *3 Data analysis:* finding what data can tell. #h(1mm) *4 Network security:* keeping misuse out. #h(1mm) *5 Machine learning:* finding a rule from examples.]

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  An exam asks about week 1: “Explain how abstraction helped the driver.” Three students answer.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    set par(leading: 0.5em)
    table(columns: (7mm, 1fr, 21mm, 23mm), align: (x, y) => (if x == 1 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.8pt), stroke: ruled-stroke,
      ..thead([], [the answer], [#goal(2) #h(1pt) in this case], [#goal(3) #h(1pt) “so that …”]),
      [*A*], [“Abstraction means leaving out the details that are not needed.”], tick-box, tick-box,
      [*B*], [“The list shows one number for each block.”], tick-box, tick-box,
      [*C*], [“The list leaves out the time of each report and shows one number for each block, so that the driver can plan the round from eight lines.”], tick-box, tick-box)
  })
  #part("a", m: 1)[Tick what each answer has. The answer that would fit any program in the world: #blank(w: 10mm)]
  #part("b", m: 2)[Explain how algorithmic design helped the students, as fully as answer C does. Use the table of the worked example. #lines(2, gap: 7mm)]
]
#Q(2, parts: true)[
  Week 2 is database design. The first form asked for the street and a phone number, and the first table kept every answer. Jalan means “road” in Malay, and many people write Jln. Here are six of its rows, with the phone numbers masked.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, grid(columns: (89mm, 1fr), column-gutter: 4mm, align: left + top,
    {
      set text(size: 9.2pt)
      ruled((9.5mm, 19.8mm, 9.5mm, 19.8mm, 11.2mm, 19.2mm), (k("block"), k("street"), k("count"), k("date"), k("time"), k("phone")),
        D.q2.rows.map(r => r.map(x => mono(x, size: 8.2pt))).flatten(), row-h: 5.1mm, first: center)
    },
    {
      part("a", m: 1)[A program counts the rows whose \ street is exactly #k(D.q2.street): #h(1fr) #blank(w: 9mm) \ Reports from that street: #h(1fr) #blank(w: 9mm)]
      part("b", m: 1)[Rule 3 of the card: no personal data. \ Which column breaks it? #h(1fr) #blank(w: 18mm)]
    }))
  #part("c", m: 1)[The students cut the table in two, and the form stops asking for the street. Write the columns. \ #k("reports"): #blank(w: 62mm) #h(3mm) #k("blocks"): #blank(w: 44mm)]
  #part("d", m: 1)[A street of #D.q2.street_blocks blocks is renamed. The first table holds #D.q2.renamed reports from it. \ Rows to change in the first table: #blank(w: 11mm) #h(4mm) In the new tables: #blank(w: 11mm)]
]
#Q(3, parts: true)[
  Week 3 is data analysis. Before the list of 12 January, Blk 15 and Blk 13 were each reported three times. The first list used rule 1.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, grid(columns: (70mm, 1fr), column-gutter: 4mm, align: left + top,
    {
      set text(size: 9.3pt)
      ruled((1fr, 14.5mm, 14.5mm), ([], ..D.q3.blocks.map(b => [Blk #b.block])),
        ([the reports, in order], ..D.q3.blocks.map(b => [#b.reports.map(str).join(", ")]),
         [rule 1: add them up], [], [],
         [rule 2: take the largest], [], [],
         [rule 3: take the latest], [], [],
         [the driver found, at #D.q3.found_at], ..D.q3.blocks.map(b => [*#b.found*])), row-h: 5.5mm)
    },
    {
      part("a", m: 2)[Guess first: does rule 1 show more trolleys than \ the driver finds, fewer, or as many? #h(1fr) #blank(w: 18mm) \ Then fill in the table.]
      part("b", m: 1)[Which rule fits both blocks? #blank(w: 10mm) \ Rule 1 took every report to be of #h(1fr) #blank(w: 25mm)]
    }))
  #part("c", m: 1)[Blk #D.q3.stale.block was last reported #D.q3.stale.hours hours ago: #D.q3.stale.count trolleys. The van has cleared it since. \ The rule of part (b) still shows #blank(w: 9mm) #h(3mm) Add words to that rule to correct this. #lines(1, gap: 7mm)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  Week 4 is network security. The page keeps no names: each phone that opens it gets a ticket, a random code. One night a script, a small program, sends many reports. The students add a gate.
  #block(width: 100%, above: 0.45em, below: 0.2em, breakable: false, grid(columns: (1fr, 64mm), column-gutter: 4.5mm, align: (left + top, left + top),
    {
      set text(size: 9.2pt)
      ruled((11mm, 1fr, 13mm, 11mm, 11mm, 10mm, 17mm), ([report], [time], [ticket], [block], [count], [_n_], [accepted?]),
        D.q4.log.enumerate().map(((i, r)) => ([#(i + 1)], mono(r.time, size: 8.4pt), mono(r.ticket, size: 8.4pt), [#r.block], [#r.count],
          ..if i < D.q4.shown.len() { (ha(D.q4.shown.at(i).n), ha(if D.q4.shown.at(i).accepted { "yes" } else { "no" })) } else { ([], []) })).flatten(), row-h: 4.3mm, first: center)
    },
    {
      gate-steps
      part("a", m: 3)[Fill in _n_ and “yes” or “no” for each report.]
      block(above: 0.55em, below: 0pt, text(size: 9.2pt)[The shop owns *#D.trolleys* trolleys.])
    }))
  #part("b", m: 1)[Ticket #D.q4.script is a script. Give two signs in the log that no resident sent its reports. #lines(1, gap: 6.4mm)]
  #part("c", m: 1)[The gate accepted #blank(w: 9mm) of the script's five reports. Write one more step that refuses them all, and still accepts every report of the other two tickets. #lines(1, gap: 6.4mm)]
]
#Q(5, parts: true)[
  Week 5 is machine learning. The students do not write the rule that finds a trolley in a photo. A program looks for a rule that fits six practice photos, which the students have labelled. Three rules that it could find: #h(1mm) *A* #D.q5.rules.A #h(2mm) *B* #D.q5.rules.B #h(2mm) *C* #D.q5.rules.C
  #block(width: 100%, above: 0.45em, below: 0.3em, breakable: false, {
    set text(size: 9.2pt)
    set par(leading: 0.4em)
    let shade = table.cell(fill: pale)[]
    let row(no, p, last) = ([#no], [#ap(p.what)], [#p.wheels], [#p.basket], [#p.orange], [#p.label], ..last)
    table(columns: (12mm, 1fr, 11mm, 12mm, 13mm, 15mm, 13mm, 13mm), rows: (auto,) + (4.2mm,) * 4 + (auto,) + (4.2mm,) * 3,
      align: (x, y) => (if x == 1 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.2pt), stroke: ruled-stroke,
      ..thead([photo], [what it shows], [wheels], [wire basket], [orange handle], [the shop's trolley?], [rule B says], [rule C says]),
      ..row([1 to 3], (what: "three trolleys of the shop", wheels: P5.at(0).wheels, basket: P5.at(0).basket, orange: P5.at(0).orange, label: P5.at(0).label), (shade, shade)),
      ..P5.slice(3).enumerate().map(((i, p)) => row(i + 4, p, (shade, shade))).flatten(),
      table.cell(colspan: 8, fill: c.tint, align: left + horizon, inset: (x: 3.4pt, y: 1.2pt), cond([SENT LATER BY RESIDENTS], weight: 700, size: 7pt, fill: c.deep, track: 0.07em)),
      ..D.q5.later.enumerate().map(((i, p)) => row(i + 7, p, ([], []))).flatten())
  })
  #part("a", m: 1)[Tick the rules that give the right answer for all six practice photos: #h(2mm) #tick-box #h(1pt) A #h(3mm) #tick-box #h(1pt) B #h(3mm) #tick-box #h(1pt) C]
  #part("b", m: 2)[Residents send photos 7 to 9. Fill in what rules B and C say. Right out of 3: #h(1mm) B #blank(w: 9mm) #h(2mm) C #blank(w: 9mm)]
  #part("c", m: 1)[The program stops at a rule that fits all six. Could that be the worse rule of part (b)? Explain. #lines(1, gap: 6.4mm)]
]
#Q(6, parts: true)[
  Data analysis again: January's #D.q6.total reports, by hour. A day runs from one list to the next.
  #block(width: 100%, above: 0.4em, below: 0.2em, breakable: false, {
    set text(size: 9.2pt)
    table(columns: (22mm,) + (1fr,) * 6, align: center + horizon, inset: (x: 3pt, y: 1.9pt), stroke: 0.5pt + rule-grey,
      table.cell(fill: pale, align: left + horizon)[sent from], ..D.q6.bands.map(b => [#b.from to #b.to]),
      table.cell(fill: pale, align: left + horizon)[reports], ..D.q6.bands.map(b => [*#b.reports*]))
  })
  #part("a", m: 1)[Reports sent between #D.q6.evening.at(0) and #D.q6.evening.at(1): #blank(w: 12mm) out of #D.q6.total, or #blank(w: 10mm) %]
  #part("b", m: 1)[Few people wheel a trolley home between #D.q6.dawn.at(0) and #D.q6.dawn.at(1). Why were #D.q6.dawn_reports reports sent then? #lines(1, gap: 6.4mm)]
  #part("c", m: 2)[A helper can wheel trolleys back for #D.q6.helper_hours hours a day. A student proposes #D.q6.dawn.at(0) to #D.q6.dawn.at(1), “the second busiest hours”. Give a reason against, and choose better hours with a reason. #lines(2, gap: 6.4mm)]
]

#page-end()
#Q(7, parts: true)[
  Back to week 1. The students wrote “sort the blocks with the most first”. The driver asks for another order. The van leaves the shop at #D.q7.start. It takes #D.q7.next_block minutes to reach a block on the same street, #D.q7.change_street minutes to reach one on the other street, and #D.q7.load minutes to load at each block.
  #block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, street-pic)
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.2pt)
    set par(leading: 0.45em)
    let stops = ([1st stop], [2nd], [3rd], [4th], [5th], [6th])
    table(columns: (59mm, 19mm) + (1fr,) * 6, rows: (auto,) + (5.3mm,) * 4, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt), stroke: ruled-stroke,
      ..thead([the round], [], ..stops),
      table.cell(rowspan: 2)[*Round 1:* the most trolleys first], [block], ha(D.q7.shown.block), [], [], [], [], [],
      [cleared at], ha(D.q7.shown.at), [], [], [], [], [],
      table.cell(rowspan: 2)[*Round 2:* one street at a time, the shop's street first, and the most first on each street], [block], [], [], [], [], [], [],
      [cleared at], [], [], [], [], [], [])
  })
  #part("a", m: 3)[Fill in both rounds: the blocks in order, and the minute at which each is cleared.]
  #part("b", m: 1)[Both rounds clear Blk #D.q7.goal_block before #D.q7.goal_time, as the card asks. Name one thing that the students could measure to choose between them, and the round that it favours. #ln(1)]
]
#land(3)
#Q(8, parts: true)[
  The town council likes the page. It wants one for bicycles that nobody has moved for months, chained to the railings of the void decks.
  #part("a", m: 2)[Here are four pieces of the trolley page. Tick one box for each.]
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.3pt)
    ruled((7mm, 1fr, 22mm, 26mm), ([], [the piece], [as it is], [must change]),
      ([1], [the block picker], tick-box, tick-box,
       [2], [the gate], tick-box, tick-box,
       [3], [the list's rule for the number of a block], tick-box, tick-box,
       [4], [the photo check, which has learned what a trolley looks like], tick-box, tick-box), row-h: 5.3mm, first: center, lefts: (1,))
  })
  #part("b", m: 1)[Choose a piece that must change. What must it do for bicycles? #ln(1)]
  #part("c", m: 1)[The council saw a problem like one already solved. Which idea is this? #h(1fr) #blank(w: 36mm) \ What does the council save? #h(1fr) #blank(w: 104mm)]
]
#Q(9, parts: true)[
  In week 6 the page is in use, in six parts. Reports pass down the arrows. Five faults are reported.
  #part("a", m: 2)[Work backwards from each fault to the one part to open. Write its letter beside the fault.]
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, grid(columns: (1fr, 41mm), column-gutter: 4mm, align: (left + top, left + top),
    {
      set text(size: 9.3pt)
      ruled((7mm, 1fr, 15mm), ([], [the fault], [the part]),
        D.q9.faults.enumerate().map(((i, f)) => ([#(i + 1)], [#ap(f)], [])).flatten(), row-h: 6mm, first: center, lefts: (1,))
    },
    parts-pic))
  #part("b", m: 1)[Only the gate is opened and mended. Which idea allows this? #h(1fr) #blank(w: 36mm) \ What must stay the same about the gate? #h(1fr) #blank(w: 84mm)]
]

#page-end()
#Q(10, parts: true)[
  The town council washes the corridors of each block once a month. It wants a page that tells every household its washing day, in time to move shoes and plants indoors. An exam asks: “Explain how two of the four ideas could be applied to develop this page.” A student writes:
  #block(width: 100%, above: 0.6em, below: 0.6em, stroke: (left: 2.4pt + c.deep), inset: (left: 8pt, y: 1.2pt), text(size: 9.2pt)[“Decomposition is breaking a problem into smaller parts. Abstraction is removing unnecessary details.”])
  #part("a", m: 1)[Both sentences are true. What do they not do? #h(1fr) #blank(w: 72mm)]
  #part("b", m: 3)[Write the answer again so that it earns the marks. #lines(4, gap: 7mm)]
]
#land(4)
#Q(11, parts: true)[
  A company runs #D.q11.buses school buses. On each bus an attendant, the bus auntie, ticks a paper list as children board. The company wants a tracker on every bus, a tablet for the bus auntie, and a message to a parent's phone when the bus is about #D.q11.minutes minutes from the child's stop.
  #part("a", m: 2)[Describe how decomposition could be applied to develop this system. #lines(2, gap: 7mm)]
  #part("b", m: 3)[The system knows where every bus is and which children are on it. Describe what one parent's screen should show, and explain why it leaves the rest out. #lines(3, gap: 7mm)]
  #part("c", m: 2)[The trackers record every journey of a term of #D.q11.weeks weeks. Explain how pattern recognition in these records could make the message more accurate. #lines(2, gap: 7mm)]
  #part("d", m: 2)[Outline an algorithm that decides when to send the message for one stop. #lines(2, gap: 7mm)]
]

#sec([Jio a friend], [set your own question])
Your question: an app that you both use, and one thing that it does. Your answer: one of the four ideas at work in it, and what it makes possible. A friend answers too. Two different ideas can both be right.
#jio-box(q-lines: 2, a-lines: 2)

#page-end()
#sec([Knock next door], [other points of view], note: [The same page looks different from each flat. Knock on at least two doors.])
#K(1)[The program of question 5 can work another way: it keeps practice photos, counts the features in which a new photo is the same as each, and copies the label of the photo with the most. It has kept three. A new photo arrives: #D.door1.new.wheels wheels, a wire basket, a handle that is not orange.][#grid(columns: (81mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
  {
    set text(size: 9.2pt)
    ruled((1fr, 12mm, 13mm, 14mm, 11mm, 14mm), ([kept photo], [wheels], [wire basket], [orange handle], [label], [same]),
      D.door1.stored.map(p => ([#p.what.split(" ").slice(0, 2).join(" ")], [#p.wheels], [#p.basket], [#p.orange], [#p.label], [])).flatten(), row-h: 4.7mm)
  },
  [Fill in the last column. For this photo the program's steps do not say what to do. Why not, and what should they say? #lines(1, gap: 6.6mm)])]
#K(3)[*An honest sender:* a cleaner counts all #D.door3.blocks blocks, and sends a report every #D.door3.every minutes from #D.door3.first. The gate of question 4 refuses #blank(w: 9mm) of them. *A dishonest one:* any phone that opens the page gets a ticket. How can a script get #D.door3.fakes fake reports accepted in one minute?][#lines(1, gap: 6.6mm)]
#K(6)[In #D.door6.year a city gave its residents a new app for reporting street problems. In one district, where people are younger and use more technology, reports more than tripled. In the city as a whole they did not double. In Blk 12 most residents are over 70, and few use the estate's app. In January the page took #D.door6.at("12") reports of Blk 12 and #D.door6.at("15") of Blk 15, yet the driver finds about as many trolleys at each. \ What does the list say about Blk 12 on most mornings? #blank(w: 40mm) \ Write one change to the page or to the round that is fair to Blk 12.][#lines(1, gap: 6.6mm)]

#grid(columns: (1fr, 75mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([Machine learning needs only pattern recognition.], [A pattern in the reports is a pattern in the trolleys.], [To explain how an idea was used, define it.], line-gap: 6.4mm, gap: 0.6em)
    sec([Letterbox], [mail from the flats])
    M("A3.2.5")[Keeping each fact in one place is called normalization. Which idea noticed the fact typed again and again in question 2? #h(1fr) #blank(w: 32mm)]
    M("A2.4.1")[A firewall checks every packet against its rules: pass or drop. Which part of the page does the same with reports? #h(1fr) #blank(w: 26mm)]
    M("A4.1.1")[Learning from examples that carry labels is called supervised learning. What were the two labels of question 5? #h(1fr) #blank(w: 36mm)]
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [“Explain” asks for a reason. Write “so that” or “which means that”, and finish the sentence.],
      [Use the scenario's own nouns. A sentence that fits any scenario earns little.],
      [If a kind of work is named, use its things: a table, a log, labelled examples.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      On the notice board: “To whoever reported #D.count_high trolleys at 03:12: we went down to count. There were 2. Please sleep.”
    ]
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
#next-door-line[There, an algorithm is drawn as a flowchart and followed by hand.]
]

#let key = keyplan(
  doors-note: [Doors \#04, \#05 and \#07 opened at Playground 1, and \#02, \#08 and \#09 at Playground 2. The last, \#10, opens at Playground 4.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the worked example, Landing 1 and question 4.
      + Homework: the rest of Landing 2 and Landing 3, marked on the site.
      + Next lesson, 20 minutes: Landing 4 against the clock, then two doors.
    ]
    kp([Play it out], [before the method])[The class is the gate. One pupil keeps the gate and holds its three steps. Others hand in slips of paper with a ticket and a time: two as residents, one as a script. Then the script's sender tries to get past.]
    kp([Two speeds], [same unit])[*More time:* cut out the nine photos of question 5 as cards, and sort them by each rule in turn. \ *Flying:* find a third order for the round of question 7 that ends before 06:40, or show that none can.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
