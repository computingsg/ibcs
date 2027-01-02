// B4.1.5, sets. Its plan is blueprint/maps/b4-0105.json, and its listings and sets come from code/make_b4_0105_data.py,
// which runs the printed code in both languages. typeset/circles.typ draws the two circles and has the signs for sets.
#import "../flat.typ": *
#import "../circles.typ": circles, set-of, with-signs
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B4.1.5", compact: true)
#let D = json("../gen/b4-0105.json")
#let L = D.listings
#let c = F.colour

#let k(s) = box(raw(s))
// the address of another flat, as it is read from this one
#let to-flat(code) = box(address-of(code, from: F.code))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a set in brackets that stays in one piece
#let whole(items) = box(set-of(items))
// empty brackets to fill in
#let gap-set(w) = box[{#blank(w: w)}]
// a table with a ruled head. With m, every row that the learner fills earns m marks, and they stand in the margin.
// cells: thin lines between the columns, for a table with cells to write in
#let ruled(cols, heads, rows, row-h: 5.8mm, lefts: (0,), m: none, size: 9.4pt, cells: false, inset-y: 2.4pt) = block(width: 100%, above: 0.6em, below: 0.4em, breakable: false, {
  set text(size: size)
  set par(leading: 0.5em)
  table(columns: cols, rows: (auto,) + (row-h,) * rows.len(), align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: inset-y),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }, left: if cells and x > 0 and y > 0 { 0.5pt + rule-grey } else { none }),
    ..thead(..heads),
    ..rows.map(row => row.enumerate().map(((j, cell)) => if m != none and j == row.len() - 1 {
      [#plan((t: "m", m: m))#cell#place(right + horizon, dx: 9mm + 3.4pt, marks(m))]
    } else { cell })).flatten())
})
// the letter of a part that is a row of a table
#let row(l, body) = [(#l) #h(1.5pt) #body]
// a part of a question, closer to its neighbours than in the theme: lines with a blank stand 7.5 mm apart
#let part(l, m: none, body) = block(above: 0.42em, below: 0.42em, width: 100%, grid(columns: (1fr, 0pt), align: (left + top, right + bottom),
  block(inset: (left: 6mm), width: 100%)[#h(-6mm)#box(width: 6mm)[(#l)]#if m != none { plan((t: "m", m: m)) }#body],
  if m != none { move(dx: 9mm, box(width: 9mm, align(right, marks(m)))) }))
// a part whose words stand at the left of the paper to write on
#let part-beside(l, w, m: none, body, beside) = block(above: 0.55em, below: 0.55em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 5mm, w, 0pt), align: (left + top, left + top, left, left + top, right + bottom),
  [(#l)], { if m != none { plan((t: "m", m: m)) }; body }, [], beside,
  if m != none { move(dx: 9mm, box(width: 9mm, align(right, marks(m)))) }))
// a line to write on that takes the rest of its row
#let rest = box(width: 40fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
// lined paper for code, with numbers
#let code-rows(rows, gap: 6.2mm) = block(width: 100%, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  for i in range(rows) {
    block(width: 100%, height: gap, above: 0pt, below: 0pt, stroke: (bottom: if i < rows - 1 { 0.45pt + rule-grey } else { none }), {
      place(left + horizon, dx: 1.6mm, text(font: "Fira Mono", size: 6.6pt, fill: concrete, str(i + 1)))
      place(left + top, dx: 6mm, line(length: gap, angle: 90deg, stroke: 0.6pt + rule-grey))
      for j in range(1, 5) { place(left + top, dx: 6mm + j * 8mm, line(length: gap, angle: 90deg, stroke: (paint: rule-grey, thickness: 0.45pt, dash: (0.8pt, 2pt)))) }
    })
  }
})
// wrong sentences to cross out, each with room for the true one beside it
#let chute-rows(..sentences) = block(width: 100%, above: 0.4em, below: 0.4em, grid(columns: (8mm, auto, 1fr), rows: 6.4mm, column-gutter: (0mm, 4mm), align: left + horizon,
  ..sentences.pos().map(x => (
    box(width: 5.2mm, height: 5.2mm, stroke: 0.8pt + ink, radius: 1pt, align(center + horizon, polygon(fill: ink, (0mm, 0mm), (3mm, 0mm), (2.2mm, 2.6mm), (0.8mm, 2.6mm)))),
    text(weight: 500, x),
    align(bottom, line(length: 100%, stroke: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt)))))).flatten()))
#let way(name) = cond(upper(name), weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
// two listings side by side, Python at the left
#let both(what, size: 7.4pt, widths: (1fr, 1fr), gutter: 5mm, tags: (:), ..more) = grid(columns: widths, column-gutter: gutter, align: left + top,
  listing(L.at(what).py, lang: "python", title: "Python", size: size, tags: tags),
  listing(L.at(what).jv, lang: "java", title: "Java", size: size, tags: tags))

#assert(D.worked == (names: ("phone", "backup"), first: (12, 31, 58), both: (25, 47, 63), second: (70, 84)), message: "the worked example: three photos only on the phone, three in both, two only in the back-up")
#assert(D.guess == (phone: 300, backup: 500) and D.q1.photo_a == 65 and D.q1.photo_b == 71 and D.q2.phone.len() == 6, message: "the numbers of the guesses and of questions 1 and 2")
#assert(D.q6.all.len() == 6 and D.q8.block.len() == 7 and D.q9.early.len() == 4 and D.q9.late.len() == 3 and D.q11.seats == 400, message: "the words of questions 6, 8, 9 and 11")

#let pages = flat-pages[
#show: with-signs
// the word stays in one piece at the end of a line
#show "back-up": it => box(it)
#opener(
  before: (("B2.2.2", [arrays and lists]), ("B2.4.1", [Big O]), ("B4.1.1", [promises and how they are kept])),
  story: [The site has a lab with two circles, in its lesson on sets.],
  agak: [It is the evening before a class trip, and a phone is full. Its app keeps copies of some photos in a back-up on a server. Each photo has a number that never changes, and it is the same in both places. Suppose that the phone holds #D.guess.phone photos and the back-up holds #D.guess.backup.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.7em, {
      set text(size: 9.4pt)
      way([Your guesses])
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 6.]
      v(1.4mm)
      grid(columns: (1fr, auto), row-gutter: 2.4mm, align: (left + bottom, right + bottom),
        [(a) Different photos in all, at most], blank(w: 20mm),
        [(b) Different photos in all, at least], blank(w: 20mm),
        grid.cell(colspan: 2)[(c) The phone may be emptied if #rest])
    })],
  side: {
    v(3mm)
    notice([Relak one corner], turn: -0.9deg, fill: c.tint)[#set text(size: 9.2pt); #set par(leading: 0.53em); On the door of the computer lab: “Sets workshop at 3 p.m. If you signed up twice, please come once.”]
  })

#sec([Like this], [which photos may go?], note: [“May go” means: may be deleted from the phone.])
#grid(columns: (auto, 1fr), column-gutter: 7mm, align: (left + horizon, left + horizon),
  circles(D.worked, r: 19),
  {
    set text(size: 9.8pt)
    set par(leading: 0.56em, spacing: 0.9em)
    [A *set* holds *items*. An item is in it, or it is not. That is all that a set keeps: no order, and no repeats. A photo that a friend sends twice is in the set once.

    The phone holds #whole(D.phone). The back-up holds #whole(D.backup). In these brackets the order means nothing: #whole((12, 25)) and #whole((25, 12)) are the same set. In signs and in code, the back-up is written #k("backup").

    In this app, deleting a photo on the phone changes nothing in the back-up. Some real services delete it in both places, so read the help page first.]
  })
#ruled((18mm, 36mm, 45mm, 35mm, 1fr), ([], [the question], [in words], [the operation], [the result]), (
  (circles(D.signs.both), [Which photos may go from the phone?], [on the phone *and* in the back-up], [*intersection* \ phone ∩ backup], [#set-of(D.worked.both)]),
  (circles(D.signs.difference), [Which photos have to be copied first?], [on the phone *and not* in the back-up], [*difference* \ phone − backup], [#set-of(D.worked.first)]),
  (circles(D.signs.union), [Which photos are there at all?], [on the phone *or* in the back-up, or in both], [*union* \ phone ∪ backup], [#set-of(D.union)]),
  (circles(D.signs.subset), [May the phone be emptied?], [is *every* photo on the phone in the back-up as well?], [*subset* \ phone ⊆ backup], [no: 12, 31 and 58 are not. (The drawing shows a yes.)])),
  row-h: auto, lefts: (1, 2, 3, 4), size: 9.2pt, inset-y: 2pt)
#tint-note([Your turn])[Now the other way round: backup − phone = #gap-set(26mm). In words, these photos are #blank(w: 36mm) and not #blank(w: 32mm).]

#page-end()
#sec([Like this], [the same in small steps], note: [These three steps are enough. The numbers at the right of the code show them.])
#grid(columns: (1fr, 83mm), column-gutter: 5mm, align: left + top,
  {
    listing(L.intersection.py, lang: "python", title: "Python: what is in both?", size: 7.4pt, tags: L.intersection.tags_py)
    v(-1.4mm)
    listing(L.is_subset.py, lang: "python", title: "Python: is every item there?", size: 7.4pt, tags: L.is_subset.tags_py)
    v(-0.8mm)
    set text(size: 9.2pt)
    set par(leading: 0.53em, spacing: 0.75em)
    [#goal(1) Walk through a set. #goal(2) Look an item up in the other set. #goal(3) Add it to a new set. The two sets stay as they are.

    A set promises what it does, and not how it is built. The tree of #to-flat("B4.1.4") is one way, and the table of #to-flat("B4.1.6") is another.

    It promises no order. So the programs print a set sorted (Java: as a #k("TreeSet")). You may write a set in any order.]
  },
  {
    listing(L.intersection.jv, lang: "java", title: "Java: what is in both?", size: 7.4pt, tags: L.intersection.tags_jv)
    v(-1.4mm)
    listing(L.is_subset.jv, lang: "java", title: "Java: is every item there?", size: 7.4pt, tags: L.is_subset.tags_jv)
  })
The *empty set*, #whole(()), holds nothing. A new one is #k("set()") in Python and #k("new HashSet<>()") in Java. A look-up in either takes about as long in a large set as in a small one.
#ruled((1fr, 31mm, 31mm, 51mm), ([in words], [in an exam], [Python], [Java]), (
  ([in the first or in the second, or in both], [first ∪ second], k("first | second"), [#k("first.addAll(second)") \*]),
  ([in the first and in the second], [first ∩ second], k("first & second"), [#k("first.retainAll(second)") \*]),
  ([in the first and not in the second], [first − second], k("first - second"), [#k("first.removeAll(second)") \*]),
  ([every item of the first is in the second], [first ⊆ second], k("first <= second"), k("second.containsAll(first)"))),
  lefts: (0, 1, 2, 3), row-h: 5.2mm, size: 9.2pt)
#small-note[\* These three change the set #k("first") itself. In Python, #k("|"), #k("&") and #k("-") make a new set.]

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([In it or not.], [A set keeps no order, no repeats and no count.]),
    ([Say a difference in words.], [“In the first and not in the second.” The other way round is another question.]),
    ([A subset needs every item.], [One item that is missing from the second set is enough for a no.]),
  ).map(((a, b)) => block(width: 100%, height: 17.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.4pt); #set par(leading: 0.53em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing changes a little more. A mark needs every blank of its row or part.])
#land(1)
#Q(1, parts: true)[
  Two phones use one back-up, #whole(D.q1.backup). Phone B has photo #D.q1.photo_b where phone A has #D.q1.photo_a.
  #ruled((33mm, 1fr, 1fr), ([], [phone A holds #whole(D.q1.a)], [phone B holds #whole(D.q1.b)]), (
    (row("a", [phone ∩ backup]), [], []),
    (row("b", [phone − backup]), [], []),
    (row("c", [backup − phone]), [], []),
    (row("d", [phone ∪ backup]), [], [])), m: 1, row-h: 8mm, cells: true)
  #part("e", m: 1)[A third phone, C, uses this back-up too. For phone C, phone − backup and backup − phone are the same set. Phone C holds #gap-set(46mm)]
]

#page-end()
#Q(2, parts: true)[
  The app should find the photos that may go, and delete them on the phone only. The gecko has changed one line. Here phone = #whole(D.q2.phone) and backup = #whole(D.q2.backup).
  #block(above: 0.7em, below: 0.6em, both("free_space", widths: (1fr, 82mm), gutter: 4mm))
  #part("a", m: 1)[The app prints #blank(w: 12mm) photos deleted, but only #blank(w: 12mm) photos really go from the phone.]
  #part("b", m: 1)[The photos that are lost for good, because there is no copy: #blank(w: 54mm)]
  #part("c", m: 1)[Write the right line in place of the gecko’s line: #blank(w: 74mm)]
  #part("d", m: 1)[With the right line #blank(w: 12mm) photos are deleted. The phone keeps #gap-set(40mm)]
]
#land(2)
#Q(3, parts: true)[
  A friend sends photos to an empty phone. Then one is deleted, and two come in. What is printed?
  #block(above: 0.7em, below: 0.6em, both("sent", widths: (1fr, 82mm), gutter: 4mm))
  #grid(columns: (31mm, 35mm, 1fr), column-gutter: 15mm,
    part("a", m: 1)[first: #rest],
    part("b", m: 1)[then: #rest],
    part("c", m: 1)[last: #rest])
  #part("d", m: 1)[Before photo 64 is deleted, can #k("phone") tell how often it came in? Write yes or no, and why. #lines(1, gap: 6.4mm)]
]
#Q(4, parts: true)[
  #k("difference") returns the items that are in the first set and not in the second. Apart from its name, one line of #k("intersection") changes. Here is the loop, without that line.
  #block(above: 0.7em, below: 0.6em, both("gap", widths: (1fr, 82mm), gutter: 4mm))
  #part("a", m: 1)[The missing line: #blank(w: 80mm)]
  #part-beside("b", 82mm, m: 2)[#k("union") starts with the same empty #k("result") and ends with the same #k("return"). Write the lines between, with loops and #k("add"). One mark for each set’s items. (Java: #k("}") may end a line.)][#code-rows(4, gap: 8mm)]
]

#page-end()
#Q(5, parts: true)[
  Here backup = #whole(D.q5.backup). The call is #k("is_subset(phone, backup)"), from the worked example. Suppose that the walk takes the photos in this order. Each run of the #k("if") is one look-up.
  #ruled((1fr, 34mm, 34mm), ([the photos on the phone], [look-ups], [the call returns]),
    D.q5.rows.enumerate().map(((i, r)) => (row("abcd".at(i), if r.len() == 0 [none: the phone is empty] else { r.map(str).join(", ") }), [], [])), m: 1, row-h: 6.2mm, cells: true)
  #part("e", m: 1)[Why is the value returned in row (d) right? Speak of the photos, not of the code. #lines(1, gap: 6.4mm)]
]
#Q(6, parts: true)[
  #grid(columns: (auto, 1fr), column-gutter: 8mm, align: (left + top, left + horizon),
    circles(D.q6.circles, r: 18),
    {
      grid(columns: (auto, 1fr), column-gutter: 2mm, row-gutter: 2mm,
        [phone ∩ backup], [\= #whole(D.q6.both)],
        [phone − backup], [\= #whole(D.q6.only)],
        [phone ∪ backup], [\= #whole(D.q6.all)])
      v(1.2mm)
      part("a", m: 1)[Write the six photos into the circles. There are more lines than you need.]
      part("b", m: 1)[phone = #gap-set(46mm) \ backup = #gap-set(44mm)]
    })
  #part("c", m: 1)[Suppose that you know only the intersection and the union. Then for some photos you cannot tell in which place they are. Which photos? #blank(w: 50mm)]
]
#land(3)
#Q(7, parts: true)[
  A red blood cell can carry any of the markers A, B and D, or none of them. The name of a blood group says which: the letters name A and B (O means neither), a plus means D, and a minus means no D. So AB+ carries all three, and O− carries none. Each of the eight groups #D.q7.groups.join(", ", last: " and ") is a set of markers. In most cases red cells suit a patient if they carry no marker that is new to this patient. A hospital tests more than this before it gives blood.
  #part("a", m: 1)[Write two groups as sets: #D.q7.examples.at(0) = #gap-set(20mm) #h(4mm) #D.q7.examples.at(1) = #gap-set(20mm)]
  #part("b", m: 1)[Write donor and patient: the cells suit the patient if #blank(w: 24mm) ⊆ #blank(w: 24mm)]
  #part("c", m: 1)[Cells of which groups suit a patient with the group #D.q7.patient? #blank(w: 50mm)]
  #part("d", m: 1)[By this rule the cells of one group suit everybody. Which group is it, and why? Use sets. #lines(2, gap: 6.4mm)]
]
#Q(8, parts: true)[
  Seven cats live at a block of flats. Two neighbours feed them, one in the morning and one in the evening. Each writes a list of the cats that came. block = #set-of(D.q8.block), morning = #set-of(D.q8.morning) and evening = #set-of(D.q8.evening).
  #part("a", m: 1)[The cats on both lists: #blank(w: 44mm) In signs: #blank(w: 48mm)]
  #part("b", m: 1)[The cats on neither list: #blank(w: 50mm)]
  #part("c", m: 1)[Complete part (b) in signs: #h(3pt) block − ( #blank(w: 48mm) )]
  #part("d", m: 1)[The set of part (b) again. Write the missing sign: (block − morning) #blank(w: 11mm) (block − evening)]
]

#page-end()
#Q(9, parts: true)[
  Two volunteers sit at the help desk of a hospital, one early and one late. The sets hold the languages of each: #k("early") = #set-of(D.q9.early) and #k("late") = #whole(D.q9.late). Somebody has translated the two lines of Python into four lines of Java.
  #block(above: 0.7em, below: 0.6em, both("help_desk", widths: (1fr, 82mm), gutter: 4mm))
  #grid(columns: (1fr, 1fr), column-gutter: 15mm,
    part("a", m: 1)[Python prints #blank(w: 11mm) and then #blank(w: 11mm)],
    part("b", m: 1)[Java prints #blank(w: 11mm) and then #blank(w: 11mm)])
  #part("c", m: 1)[After the four lines of Java, #k("early") holds #gap-set(70mm)]
  #part-beside("d", 82mm, m: 1)[Start again from the two sets above. In two lines of Java make #k("both"), the set of languages that they share. Leave #k("early") as it is. (#k("new HashSet<>(early)") makes a copy.)][#code-rows(2, gap: 8mm)]
]
#Q(10, parts: true)[
  A program keeps the items of each job in a set, and nothing else. Is the set enough for the question, or does it lose what the question needs: the order, or how often an item came? Tick one box in each row.
  #ruled((1fr, 17mm, 17mm, 17mm), ([the job], [a set is enough], [loses the order], [loses how often]), (
    (row("a", [The places of a marina that are taken. Is place 17 free?]), tick-box, tick-box, tick-box),
    (row("b", [The courses of a long dinner. What is served after the fish?]), tick-box, tick-box, tick-box),
    (row("c", [The weights of 30 pumpkins, in whole kg. What is the average?]), tick-box, tick-box, tick-box),
    (row("d", [The plants that are poisonous. Is the oleander one of them?]), tick-box, tick-box, tick-box)), m: 1, row-h: 6.6mm)
]
#land(4)
#Q(11, parts: true)[
  At an airport gate a program has three sets of passenger numbers: who has checked in, who has a bag in the hold (under the cabin) and who has boarded. This airline flies a bag only with its owner.
  #block(above: 0.7em, below: 0.7em, inset: (left: 6mm))[#k("checked_in") = #whole(D.q11.checked_in) \ #k("has_bag") = #whole(D.q11.has_bag) #h(3mm) and #h(3mm) #k("boarded") = #whole(D.q11.boarded)]
  #part("a", m: 1)[State the passengers who have checked in and are not on board: #rest]
  #part("b", m: 2)[Nobody else boards. Determine whose bags have to be taken off the plane. One mark for a set operation in signs, one for its result. #rest]
  #part-beside("c", 90mm, m: 3)[Construct, in Python or Java, the body of #k("leave_without") (#k("checked_in"), #k("has_bag"), #k("boarded")). In Java: #k("leaveWithout"), #k("checkedIn"), #k("hasBag"). It returns the passengers who have checked in, are not on board, and have no bag in the hold. Of the set operations use only look-ups and #k("add"). One mark each: the loop, the tests, the returned set.][#code-rows(8, gap: 6.8mm)]
]

#page-end()
#pad(right: 9mm, part("d", m: 3)[#text(size: 8.8pt, fill: soft-ink)[Question 11, going on.] For a plane with #D.q11.seats seats the programmers want to keep the passengers on board in a list, in the order in which they come, and not in a set. Evaluate this plan: a reason for it, a reason against it and your judgement. One mark for each. #lines(4, gap: 6.6mm)])

#sec([Knock next door], [other points of view], note: [Knock on at least two doors. One mark for each answer.])
#K(4)[“Free up space?” Which two facts about the back-up must the user know, to lose no photo?][
  #v(-1.4mm)
  #grid(columns: (auto, 1fr), column-gutter: 2mm, row-gutter: 0.8mm, align: (left + bottom, left + bottom),
    [fact 1:], rest, [fact 2:], rest)]
#K(8)[Somebody who has just met sets complains: “I added photo 33 twice, and the set holds 1 item.” \ Why is that right? #rest \ “In Python, #k("album = {}"), then #k("album.add(33)"): an error!” The right first line: #rest]
#K(9)[You know how many items each of the two sets has, and how many they share. \ How to work out the number of items in the union: #rest \ Why this is right: #rest]

#sec([Down the chute], [ideas to throw away], note: [Each sounds right and is wrong. Write a true one beside it. No marks.])
#chute-rows([phone − backup is always the same as backup − phone.], [A set remembers which item came in first.], [If two sets share nothing, their intersection is an error.])

#sec([Letterbox], [mail from other flats])
#grid(columns: (1fr, 1.3fr), column-gutter: 5mm, align: left + top,
  M("B2.4.1")[Two lists hold _n_ photos each. A loop inside a loop finds those in both: O(#blank(w: 11mm)) in the worst case. Another program makes _n_ look-ups, each in the same time however large _n_ is: O(#blank(w: 11mm)).],
  M("A1.2.3")[Write AND, OR or AND NOT in each gap. \ Union: in the first #blank(w: 16mm) in the second. \ Intersection: in the first #blank(w: 16mm) in the second. \ first − second: in the first #blank(w: 16mm) in the second.])

#grid(columns: (1fr, 80mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    [- Say an operation in words, then write its sign.
    - Write each item once. Then count them.
    - In code, mark every “and” and every “not” first.]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 14mm, h: 11mm), chop(F.code, r: 10.2mm),
      text(size: 9pt)[#tick-box #h(2pt) Marked on the site. \ Date #blank(w: 20mm)]))
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 3pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
  })

#v(1fr)
#next-door-line[Ask there: what happens inside a look-up?]
]

#let key = with-signs(keyplan(
  doors-note: [Seven more on this level.],
  side: {
    kp([Time], [three lessons and one homework])[
      + Lesson 1: the guesses, Play it out, both worked examples, question 1. Each row in words first.
      + Lesson 2: questions 2 to 6, the guesses again, door 9.
      + Lesson 3: questions 7 to 10, question 11 by the clock.
      + Homework: two doors, the letters and the chute.
    ]
    kp([Play it out], [before the first example])[Two circles of rope overlap on the floor: the phone and the back-up. Every learner holds a number. The teacher reads out the numbers on the phone, then those in the back-up. All find their place, or stay outside. Then: “On the phone and not in the back-up, hands up!” One number is read out twice. Does anything change?]
    kp([Two speeds], [and a friend])[*More time:* draw the circles for phone A and for phone B before the table of question 1. \ *Flying:* in question 6 (c), how many pairs of sets fit? \ *Jio a friend:* write two sets of numbers that share some. Your friend finds them from the union and both differences.]
    kp([Sources], [for the facts])[#text(size: 8.4pt)[Health Sciences Authority: National Guidelines on Clinical Transfusion; Before blood transfusion #h(2pt)·#h(2pt) NHS: Blood groups #h(2pt)·#h(2pt) National Parks Board: Nerium oleander #h(2pt)·#h(2pt) help page of a photo app #h(2pt)·#h(2pt) Python documentation: Sets #h(2pt)·#h(2pt) Java SE 21 API: Set, HashSet]]
  }))
