// Playground 1: writing a problem specification. Its plan is blueprint/maps/b1-0101.json. The unit has no code.
// Every number on its pages comes from code/make_b1_0101_data.py, which works it out from code/trolley_model.py.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B1.1.1", compact: true)
#let D = json("../gen/b1-0101.json")
#let c = F.colour

#let k(s) = box(raw(s))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, lefts: ()) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x in lefts { left } else if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ha(x) = hand(size: 9.6pt, str(x))
#let money(n) = "$" + str(n)

// ---------- the pictures ----------
// A message in the block's chat. A small tag after a word says what is wrong with it.
#let bubble(body, w: 100%) = block(width: w, fill: white, stroke: 0.8pt + ink, radius: (top-left: 2.4mm, top-right: 2.4mm, bottom-right: 2.4mm, bottom-left: 0mm), inset: (x: 2.8mm, y: 2mm), above: 0.7em, below: 0.7em, {
  set par(leading: 0.55em)
  body
})
#let who(s) = text(font: "Fira Sans", stretch: 75%, weight: 500, size: 7.4pt, fill: soft-ink, s)
// The counts of the 14 mornings as bars, one week beside the other.
#let bars(days, unit: 1.75mm, w: 5.1mm, gap: 1.1mm) = {
  let week(ds, label) = stack(dir: ttb, spacing: 1mm,
    grid(columns: (w,) * ds.len(), column-gutter: gap, row-gutter: 0.8mm, align: center + bottom,
      ..ds.map(d => stack(dir: ttb, spacing: 0.7mm, box(width: w, align(center, text(size: 7.8pt, weight: 600, str(d.count)))), rect(width: w, height: d.count * unit, fill: c.main))),
      ..ds.map(d => text(size: 6.8pt, fill: soft-ink, d.day.first()))),
    box(width: ds.len() * w + (ds.len() - 1) * gap, align(center, text(size: 7.4pt, fill: soft-ink, label))))
  stack(dir: ttb, spacing: 2.6mm, week(days.slice(0, 7), [2 to 8 November 2026]), week(days.slice(7), [9 to 15 November 2026]))
}
#let count-chart = block(width: 100%, above: 0pt, {
  cond([COUNTED AT 07:00], weight: 700, size: 7pt, track: 0.07em)
  h(1fr)
  text(size: 7.6pt, fill: soft-ink)[trolleys, Blk 15]
  v(-1.2mm)
  line(length: 100%, stroke: 0.6pt + ink)
  v(-0.6mm)
  align(center, bars(D.days))
})
// The card: the six parts of a problem specification, each with the question that it answers.
#let asks = ([What is wrong, how much, and for whom?], [What must every solution obey? What will it not do?], [Which way, and how far by when?], [What goes in, exactly?], [What comes out, for whom, and when?], [How will anyone know that it worked?])
#let names = ([Problem statement], [Constraints and limitations], [Objectives and goals], [Input specification], [Output specification], [Evaluation criteria])
#let card(title, ..rows) = block(width: 100%, stroke: 0.9pt + ink, radius: 3pt, clip: true, above: 0.8em, below: 0.7em, breakable: false, {
  block(width: 100%, fill: ink, inset: (x: 8pt, y: 4pt), below: 0pt, cond(title, weight: 700, size: 7.8pt, fill: white, track: 0.08em))
  set text(size: 9.2pt)
  set par(leading: 0.5em)
  table(columns: (45mm, 1fr), align: (left + top, left + top), inset: (x: 7pt, y: 3.6pt),
    stroke: (x, y) => (top: if y > 0 { 0.5pt + rule-grey } else { none }),
    ..rows.pos().enumerate().map(((i, r)) => (grid(columns: (5.2mm, 1fr), align: (left + top, left + top), pad(top: 0.2mm, goal(i + 1)), [*#names.at(i)* \ #text(size: 8pt, fill: soft-ink, asks.at(i))]), r)).flatten())
})

#let W = D.worked
#assert(W.mornings == 14 and W.least == 3 and W.most == 9 and W.average == 6, message: "the card says 14 mornings, between 3 and 9, 6 on average")
#assert(D.limit_text == "$2,000" and D.goal == 2 and D.quick == 30 and D.count_low == 1 and D.count_high == 40, message: "the card's limit, goal, time and range")
#assert(D.blocks == ("11", "12", "13", "14", "15", "16", "17", "18"), message: "the card names the eight blocks")
#assert(D.turn.len() == 7 and D.q1.at("17").len() == 7 and D.q1.at("18").len() == 7 and D.q1.at("18").at(6) == 13, message: "a week of counts, and thirteen on Sunday")
#assert(D.ideas.len() == 6 and D.tight_text == "$200" and D.trolleys == 60, message: "question 4 has six ideas and a tighter limit")
#assert(D.overnight.len() == 5 and D.list_at == "06:00", message: "question 5: five reports, and a list at 06:00")
#assert(D.trial.len() == 7, message: "question 7: one week of the trial")
#assert(D.lift.persons == 13 and D.lift.limit == 885 and D.lift.sensor_most == 2000 and D.lift.a_second == 2, message: "question 8 names the plate and the sensor")
#assert(D.bill.food == "86.40" and D.bill.service == 10 and D.bill.gst == 9 and D.bill.people == 4, message: "question 9: the bill")
#assert(D.meeting.parents == 180 and D.meeting.waited == 23 and D.meeting.teachers_each == 4 and D.meeting.minutes == 10, message: "question 11: the meeting day")
#assert(D.chain.year == 2015 and D.chain_cost_text == "$150,000" and D.chain_trolleys_text == "1,000" and D.shop_loses == 12, message: "the opener and door 5 name the chain's loss")
#let pages = flat-pages[
#opener(
  before: (),
  story: [This is the first unit. The site follows a canteen's lunch queue, in lesson B1.1.1.],
  side: { v(3mm); count-chart },
  agak: [In #D.chain.year one supermarket chain in Singapore lost about #D.chain_trolleys_text trolleys. Replacing, repairing and fetching them cost more than #D.chain_cost_text. This morning, in the chat of Blk 15:
    #bubble[#who[06:41 #h(2pt) \#07-02] \ Trolleys EVERYWHERE again!! Some people are so inconsiderate. The shop should just chain them up.]
    A neighbour counted instead: the bars show #W.mornings mornings at 07:00.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Yes or no. Come back after question 9.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) Two blocks each average 2 trolleys a morning. Same problem?], blank(w: 13mm),
        [(b) “The reports of the last day”: can it be read in one way only?], blank(w: 13mm),
        [(c) Four friends share a bill, to the cent. Always possible?], blank(w: 13mm))
    })])

#sec([Like this], [from a grumble to a card], note: [The numbers in circles are the six parts.])
A grumble is not a problem statement. This one has no number (“everywhere”), it blames (“inconsiderate”), and it has already chosen a solution (“chain them up”). The count gives part 1 of the card its numbers. A program cannot stop anyone from taking a trolley. It can tell the driver of the shop's van where the trolleys are. Parts 2 to 6 say what such a program must do, and how anyone will know that it worked. Nobody has designed anything yet.
#card([PROBLEM SPECIFICATION #h(4pt)·#h(4pt) TROLLEYS AT BLK 15],
  [At 07:00 on #W.mornings mornings in November 2026, between #W.least and #W.most trolleys, #W.average on average, stood at the void deck of Blk 15. They narrow the ramp until the shop's van comes at 08:00. The driver does not know which blocks have trolleys, so the van goes to all #D.blocks.len().],
  [Constraints: the shop pays at most #D.limit_text in the first year. A customer who returns a trolley has nothing extra to do. No personal data is kept. Limitation: it will not stop anyone from taking a trolley.],
  [Objective: trolleys go back sooner. Goal: by #D.goal_by, at most #D.goal trolleys at Blk 15 at 07:00, on average over 14 mornings.],
  [A report has four inputs. `block`: one of #D.blocks.join(", "). `count`: a whole number from #D.count_low to #D.count_high. `date`: a real day, #k("YYYY-MM-DD"). `time`: #k("HH:MM"), on the 24-hour clock.],
  [For the driver at 06:00: a list of the blocks with trolleys, the most trolleys first. For the shop on Mondays: a chart of last week's counts.],
  [Effective: the goal is met. Usable: a new user sends a report in under #D.quick seconds. Accurate: the list is right, give or take 1 trolley a block.])

#page-end()
#tint-note([Your turn])[The chat of Blk 16 says: “The shop NEVER fetches its trolleys. So lazy!” A resident counts at 07:00 for a week: #D.turn.map(str).join(", "). Finish the statement. “At 07:00 on #blank(w: 9mm) mornings, between #blank(w: 9mm) and #blank(w: 9mm) trolleys, #blank(w: 9mm) on average, stood at the void deck of Blk 16.” The word of blame in the grumble: #blank(w: 18mm)]

#sec([Die die must know], [three facts and five words])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Count before you write.], [A problem statement has a number that a stranger could check. It blames no one and names no solution.]),
    (2, [Every solution must obey the constraints.], [They are limits of money, time, equipment or law. A limitation is something that the solution will not do.]),
    (3, [What cannot be checked is a wish.], [A goal and a criterion each need a number, a unit, and a date or a way to measure.]),
  ).map(((n, a, b)) => block(width: 100%, height: 24.6mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.7em, below: 0.6em)[#set text(size: 9.2pt); #set par(leading: 0.55em); *Five words for part 6.* #h(1mm) *Effective:* the problem is solved. #h(1mm) *Efficient:* little time or money is wasted. #h(1mm) *Accurate:* the results are right. #h(1mm) *Usable:* people can work it without help. #h(1mm) *Maintainable:* it can be changed later.]

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  Two more blocks have the same grumble in their chats: “Trolleys everywhere!” A resident of each block counts at 07:00 for one week. The van clears every trolley at 08:00, so each count is what one day left behind.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((16mm,) + (7.6mm,) * 7 + (1fr, 1fr, 1.5fr, 1.5fr), ([], ..("M", "T", "W", "T", "F", "S", "S").map(d => [#d]), [total], [average], [most on one morning], [mornings with none]),
      ([Blk 17], ..D.q1.at("17").map(n => [#n]), [], [], [], [],
       [Blk 18], ..D.q1.at("18").map(n => [#n]), [], [], [], []), row-h: 6mm)
  })
  #part("a", m: 2)[Fill in the last four columns for each block.]
  #part("b", m: 1)[Finish the statement for Blk 18. “On #blank(w: 9mm) mornings out of 7, no trolley stood at the void deck. On Sunday morning there were #blank(w: 9mm).”]
  #part("c", m: 1)[The shop can send an early van on one morning a week. Which block does it help most, and on which morning? #blank(w: 44mm)]
]
#Q(2, parts: true)[
  The residents' committee adds five lines to the card. The gecko has bitten a piece off four of them: a number, a unit, a date or a reader. One line is whole.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((7mm, 23mm, 1fr, 30mm), ([], [part], [the line], [it has lost]),
      ([1], [Goal], [From 1 March 2027, most trolleys are fetched before 07:00.], [],
       [2], [Constraint], [The program must be ready soon.], [],
       [3], [Constraint], [The shop pays at most #D.limit_text in the first year.], [],
       [4], [Output], [Every Monday: a chart of last week's counts, block by block.], [],
       [5], [Criterion], [A new user sends a report in under #D.quick.], []), row-h: 5.6mm, first: center, others: left)
  })
  #part("a", m: 2)[Write what each line has lost: a number, a unit, a date or a reader. For the whole line, write “nothing”.]
  #part("b", m: 2)[Write lines 1 and 2 again so that each can be checked. #ln(2)]
]

#page-end()
#Q(3, parts: true)[
  Six reports reach the program. It accepts one only when all four inputs obey part 4 of the card.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((16mm, 1fr, 1fr, 1.4fr, 1.2fr, 20mm, 20mm), ([report], [`block`], [`count`], [`date`], [`time`], [accepted], [refused]),
      D.reports.enumerate().map(((i, r)) => ([#(i + 1)], ..r.map(x => mono(x, size: 8.8pt)), tick-box, tick-box)).flatten(), row-h: 5.7mm, first: center)
  })
  #part("a", m: 2)[Tick one box in each row. In each report that is refused, circle the input that breaks the card.]
  #part("b", m: 1)[A phone can fill in two of the four inputs by itself. Which two? #blank(w: 44mm)]
]
#land(2)
#Q(4, parts: true)[
  Here are six ideas for finding out where the trolleys are. Part 2 of the card has three rules that every idea must obey. *Rule 1:* the shop pays at most #D.limit_text in the first year. *Rule 2:* a customer who returns a trolley has nothing extra to do. *Rule 3:* no personal data is kept.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.2pt)
    set par(leading: 0.48em)
    table(columns: (7mm, 1fr, 19mm, 25mm, 22mm), align: (x, y) => (if x == 1 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 3.3pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([], [the idea], [first-year cost], [extra step for customers?], [keeps personal data?]),
      ..D.ideas.map(i => ([*#i.letter*], [#i.idea], [#i.cost_text], [#if i.extra_step [yes] else [no]], [#if i.personal_data [yes] else [no]])).flatten())
  })
  #part("a", m: 2)[Cross out ideas rule by rule. Number left after rule 1: #blank(w: 8mm) #h(1mm) rules 1 and 2: #blank(w: 8mm) #h(1mm) all three: #blank(w: 8mm)]
  #part("b", m: 1)[Do the rules say which of the ideas that are left is the best? Which part of the card will? #ln(1)]
  #part("c", m: 1)[The shop cuts rule 1 to #D.tight_text. Ideas left: #blank(w: 9mm) #h(1mm) What should the committee do next? #ln(1)]
]
#Q(5, parts: true)[
  An earlier card said: “The driver's list at #D.list_at shows the reports of the last day.” Three programmers read “the last day” in three ways. It is now #D.list_at on Monday, with five reports.
  #block(width: 100%, above: 0.5em, below: 0.4em, breakable: false, {
    set text(size: 9.2pt)
    table(columns: (24mm,) + (1fr,) * 5, align: center + horizon, inset: (x: 3pt, y: 2.6pt), stroke: 0.5pt + rule-grey,
      table.cell(fill: pale, align: left + horizon)[sent on], ..D.overnight.map(r => [#r.day #r.time]),
      table.cell(fill: pale, align: left + horizon)[trolleys], ..D.overnight.map(r => [#r.count]))
  })
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((24mm, 1fr, 34mm, 34mm), ([programmer], [reads “the last day” as], [reports on the list], [trolleys on the list]),
      ([1], [the last 24 hours], [], [],
       [2], [today's date], [], [],
       [3], [yesterday's date], [], []), row-h: 5.8mm, first: center, others: left)
  })
  #part("a", m: 2)[Fill in the table.]
  #part("b", m: 1)[Write the line again so that all three build the same program. #ln(1)]
]

#page-end()
#Q(6, parts: true)[
  The shop asks for four more outputs. Work backwards: which inputs of the card make each one?
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((7mm, 1fr, 17mm, 17mm, 17mm, 17mm), ([], [the shop wants], [`block`], [`count`], [`date`], [`time`]),
      ([1], [the total number of trolleys reported at each block], tick-box, tick-box, tick-box, tick-box,
       [2], [the trolleys reported on each day of the week], tick-box, tick-box, tick-box, tick-box,
       [3], [the hour of the day with the most reports], tick-box, tick-box, tick-box, tick-box,
       [4], [the branch of the shop that each trolley came from], tick-box, tick-box, tick-box, tick-box), row-h: 5.4mm, first: center, lefts: (1,))
  })
  #part("a", m: 2)[Tick every input that each output needs.]
  #part("b", m: 1)[One row has no tick. To make that output, the card needs #blank(w: 52mm)]
]
#Q(7, parts: true)[
  Idea A is tried for one week. The counts at Blk 15 at 07:00 are #D.trial.map(str).join(", "). Before the trial the average was #W.average. Five people have each written what “it worked” means.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((7mm, 1fr, 15mm, 19mm, 40mm), ([], [“It worked” means], [met], [not met], [the counts cannot tell]),
      ([1], [The average at 07:00 is at most 2.], tick-box, tick-box, tick-box,
       [2], [The average at 07:00 is under 2.], tick-box, tick-box, tick-box,
       [3], [No morning has more than 2 trolleys at 07:00.], tick-box, tick-box, tick-box,
       [4], [There are fewer trolleys than before.], tick-box, tick-box, tick-box,
       [5], [Residents are happier with their void deck.], tick-box, tick-box, tick-box), row-h: 5.4mm, first: center, lefts: (1,))
  })
  #part("a", m: 2)[The average of the week is #blank(w: 9mm). Tick one box in each row.]
  #part("b", m: 1)[With an average of 5, which line is still met? #blank(w: 9mm) #h(1mm) Why is it a poor criterion? #ln(1)]
]
#land(3)
#Q(8, parts: true)[
  The plate in the lift of Blk 15 says: #D.lift.persons persons, #D.lift.limit kg. Twice a second, a sensor under the floor sends the load: a whole number of kilograms from 0 to 2,000. Above #D.lift.limit kg, a buzzer sounds, a sign shows OVERLOAD and the doors stay open. Nobody types anything.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((22mm, 1fr, 1fr, 1.3fr, 1.3fr), ([input], [type], [unit], [range], [how often]),
      ([`load`], [], [], [], []), row-h: 6.4mm, first: center)
  })
  #part("a", m: 2)[Fill in the row of the input specification.]
  #part("b", m: 1)[Name the three outputs. #blank(w: 96mm)]
  #part("c", m: 1)[The load is exactly #D.lift.limit kg. Does the buzzer sound? #blank(w: 12mm) \ One day the sensor sends #k("-40"). The lift should #blank(w: 62mm)]
]
#Q(9, parts: true)[
  Four neighbours share a restaurant bill equally. A friend's program has this specification: “Input: the total, and the number of people. Output: each person's share.” The menu's prices end with ++: a #D.bill.service% service charge is added to the food, then #D.bill.gst% GST on both together. The food costs \$#D.bill.food.
  #part("a", m: 2)[Service charge \$#blank(w: 16mm) #h(3mm) GST, to the nearest cent \$#blank(w: 16mm) #h(3mm) Total \$#blank(w: 18mm)]
  #part("b", m: 1)[A share, to the nearest cent: \$#blank(w: 15mm) #h(1.5mm) Four shares: \$#blank(w: 16mm), or #blank(w: 8mm) cent too much.]
  #part("c", m: 1)[Improve the specification. Write the line that says what happens to the cents left over. #ln(1)]
]

#page-end()
#Q(10, parts: true)[
  A koel calls loudly beside Blk 15, from dawn. The bird is protected by law. Town councils can prune trees near homes, so that koels roost elsewhere. Three requests reach the chat.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((7mm, 1fr, 30mm, 30mm), ([], [the request], [a program can], [a program cannot]),
      ([1], [Make the koel stop calling.], tick-box, tick-box,
       [2], [Show the hours of the day with the most reports of its call.], tick-box, tick-box,
       [3], [Show which trees the reports come from.], tick-box, tick-box), row-h: 5.4mm, first: center, lefts: (1,))
  })
  #part("a", m: 2)[Tick a box in each row. Why can no program meet request 1? #ln(1)]
  #part("b", m: 1)[Write request 1 again as something that the town council needs to know. #ln(1)]
]
#land(4)
#Q(11, parts: true)[
  A school holds a meeting day for parents and teachers. Each parent may meet up to #D.meeting.teachers_each teachers, for #D.meeting.minutes minutes each, between #D.meeting.start and #D.meeting.end. Parents choose teachers on a paper form. A clerk draws up the timetable by hand in #D.meeting.days_by_hand days. Last year #D.meeting.waited of the #D.meeting.parents parents waited more than #D.meeting.waited_minutes minutes between two meetings. The school wants a program before the next meeting day, on #D.meeting.date. It has no money for new equipment, and some parents have no computer at home.
  #part("a", m: 2)[Construct a problem statement for the school. #ln(2)]
  #part("b", m: 2)[State two constraints on any solution. #ln(2)]
  #part("c", m: 2)[Outline the inputs of one parent's booking, with the type of each. #ln(2)]
  #part("d", m: 1)[State one output, and who reads it. #blank(w: 78mm)]
  #part("e", m: 2)[Construct two evaluation criteria that can be measured. #ln(2)]
]

#sec([Jio a friend], [set your own question])
Your question is a grumble about your school or your block, typed as in a chat. Your answer is its problem statement: cover it. Your friend writes one too. Compare the two: a number, a reason, no blame, no solution.
#jio-box(q-lines: 2, a-lines: 2)

#page-end()
#sec([Knock next door], [other points of view], note: [The same trolleys look different from each flat. Knock on at least two doors.])
#K(4)[An uncle with bad knees wheels 10 kg of rice home in a trolley and takes the trolley back the next morning. The card does not say whether he may. Write a constraint that keeps him in mind. Which idea of question 4 would treat him as if he had done wrong? #blank(w: 9mm)][#ln(1)]
#K(5)[The chain of #D.chain.year paid more than #D.chain_cost_text for about #D.chain_trolleys_text trolleys: more than \$#blank(w: 14mm) for each one. The shop of Blk 15 loses #D.shop_loses trolleys a year. At that price it loses more than \$#blank(w: 16mm) a year. Why might rule 1 of its card stop at #D.limit_text?][#ln(1)]
#K(7)[The chain of #D.chain.year gave up two inventions. Scanning a code before taking a trolley bothered the many customers who bring trolleys back. Wheels that lock at the edge of the shop had their sensors damaged. For each, write a line that its specification needed.][#ln(2)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([A problem statement says what the program should do.], [The constraints tell you which idea is the best.], [“Easy to use” is a good evaluation criterion.], line-gap: 7mm, gap: 0.7em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [To construct a specification, give each part a heading. Marks go to lines that fit the scenario.],
      [Put a number, a unit, and a date or a way to measure in every goal and criterion.],
      [Give each input its type and its range or format. Say who reads each output.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      A notice in the lift: “FOUND: one trolley, at the void deck. If it is yours, it is not yours. It belongs to the shop.”
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from the flats])
    M("B2.1.3")[The booking form there was told “10 pax”. Which part of a card says how a count must look? #box[Part #blank(w: 9mm)]]
    v(1.2mm)
    M("B2.3.4")[There, `plural` takes a count and a word, and returns text. Its parameters match part #blank(w: 9mm) of a card, and its return value part #blank(w: 9mm).]
    v(1.2mm)
    M("B2.4.1")[The sign-up app there was tested with 8 households, then used by a town. There it was very slow. Which of the five words was not tested at that size? #blank(w: 24mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
  })

#v(1fr)
#next-door-line[There, the problem is cut into pieces.]
]

#let key = keyplan(
  doors-note: [The other seven doors open at Playground 2, 3 and 4.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson: Agak-agak, the card and Landing 1.
      + Homework: Landings 2 and 3, marked on the site.
      + Next lesson, 20 minutes: Landing 4 against the clock, then two doors.
    ]
    kp([Play it out], [before the card])[A week before the lesson, the class counts one thing at school on five mornings: bags left in the corridor, or lights left on in empty rooms. The lesson starts from their own row of numbers and their own grumble.]
    kp([Two speeds], [same unit])[*More time:* fill in a blank card for the class's own count, one part at a time, in pairs. \ *Flying:* swap cards with another pair and play the gecko. Bite one piece off three lines, and let the owners find what each line has lost.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
