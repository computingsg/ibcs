// B4.1.6, hash tables. Its plan is blueprint/maps/b4-0106.json, and its listings and tables come from
// code/make_b4_0106_data.py, which runs the printed code in both languages. typeset/slots.typ draws the tables.
#import "../flat.typ": *
#import "../slots.typ": slots
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B4.1.6")
#let D = json("../gen/b4-0106.json")
#let c = F.colour
#let W = D.worked

#let k(s) = box(raw(s))
// a list of keys as a line of text
#let keys(list) = list.map(str).join(", ")
#let keys-and(list) = list.map(str).join(", ", last: " and ")
#let way-name(name) = cond(upper(name), weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
// a table with a ruled head. With m, every row that the learner fills earns m marks, and they stand in the margin
#let ruled(cols, heads, rows, row-h: 5.8mm, lefts: (0,), m: none, size: 9.4pt) = block(width: 100%, above: 0.55em, below: 0.35em, breakable: false, {
  set text(size: size)
  set par(leading: 0.5em)
  table(columns: cols, rows: (auto,) + if type(row-h) == array { row-h } else { (row-h,) * rows.len() }, align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead(..heads),
    ..rows.map(row => row.enumerate().map(((j, cell)) => if m != none and j == row.len() - 1 {
      [#plan((t: "m", m: m))#cell#place(right + horizon, dx: 9mm + 3.4pt, marks(m))]
    } else { cell })).flatten())
})
// the letter of a part that is a row of a table
#let row(l, body) = grid(columns: (6mm, 1fr), [(#l)], body)
// lined paper for code, with numbers
#let code-rows(rows, first: 1, gap: 6.2mm) = block(width: 100%, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  for i in range(rows) {
    block(width: 100%, height: gap, above: 0pt, below: 0pt, stroke: (bottom: if i < rows - 1 { 0.45pt + rule-grey } else { none }), {
      place(left + horizon, dx: 1.6mm, text(font: "Fira Mono", size: 6.6pt, fill: concrete, if first + i < 10 { " " } + str(first + i)))
      place(left + top, dx: 8mm, line(length: gap, angle: 90deg, stroke: 0.6pt + rule-grey))
      for j in range(1, 5) {
        place(left + top, dx: 8mm + j * 9mm, line(length: gap, angle: 90deg, stroke: (paint: rule-grey, thickness: 0.45pt, dash: (0.8pt, 2pt))))
      }
    })
  }
})
// a part with its listing at the right, and the marks in the margin
#let part-beside(l, m, width, body, paper) = block(above: 0.75em, below: 0.5em, width: 100%, breakable: false,
  grid(columns: (6mm, 1fr, width, 0pt), column-gutter: (0mm, 5mm, 0mm), align: (left + top, left + top, left + top, right + bottom),
    [(#l)], [#plan((t: "m", m: m))#body], paper, move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// wrong sentences to cross out, each with room for the true one beside it
#let chute-rows(..sentences) = block(width: 100%, above: 0.4em, below: 0.4em, grid(columns: (8mm, auto, 1fr), rows: 7.2mm, column-gutter: (0mm, 4mm), align: left + horizon,
  ..sentences.pos().map(x => (
    box(width: 5.2mm, height: 5.2mm, stroke: 0.8pt + ink, radius: 1pt, align(center + horizon, polygon(fill: ink, (0mm, 0mm), (3mm, 0mm), (2.2mm, 2.6mm), (0.8mm, 2.6mm)))),
    text(weight: 500, x),
    align(bottom, line(length: 100%, stroke: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt)))))).flatten()))
// a fact of the three that must be known
#let fact(h, a, b) = block(width: 100%, height: h, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]
// a step of the worked example: the words on the left, the table on the right
#let shown(body, pic) = block(width: 100%, above: 1.15em, below: 1.15em, breakable: false,
  grid(columns: (1fr, auto), column-gutter: 6mm, align: (left + horizon, left + horizon), { set par(leading: 0.58em); body }, pic))

#assert(W.first == (26, 45, 19) and W.comes == 34 and W.met.chaining == (26,) and W.met.probing == (26, 19) and W.load == 0.5, message: "the worked example: 34 comes, and meets 26 in the list, or 26 and 19 on its way")
#assert(D.q1.order == (42, 34, 45, 19, 26) and D.q3.order == (49, 74, 33, 90, 14) and D.q14.order == (125, 147, 130, 158, 164, 141), message: "the orders of questions 1, 3 and 14")
#assert(D.agak == (plants: 1000, slots: 2048, average: 1.2) and D.q5.old.keys.flatten() == (64, 25, 11, 51, 37, 93) and D.q6.keys.flatten().len() == 7, message: "the guess, and the tables of questions 5 and 6")

#let pages = flat-pages[
#opener(
  before: (("B4.1.1", [what makes an ADT]), ("B4.1.2", [linked lists]), ("B4.1.4", [binary search trees])),
  story: [The site has a lab for hash tables, in lesson B4.1.6.],
  agak: [While the members of a gardeners’ club travel, the club looks after their plants. A program finds a plant by the number of its member. Suppose that there are 1,000 plants. How many numbers does the program look at to find one plant?

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 8pt), above: 0.8em, {
      set text(size: 9.4pt)
      way-name([Your guesses])
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 6.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 2.8mm, align: (left + bottom, right + bottom),
        [(a) At most, in a list in no order], blank(w: 16mm),
        [(b) At most, in a sorted array, with binary search], blank(w: 16mm),
        [(c) On average, in a hash table with chaining and 2,048 slots], blank(w: 16mm))
    })])

#sec([Like this], [a place that you can work out], note: [A plant is an entry of the table. A place on the bench is a slot.])
The members have the numbers 10 to 99, and each leaves one plant at most. The bench has only 8 places, 0~to~7. An *entry* is a key with its value: here the key is the member’s number, and the value is the plant.
#shown([#way-name([One rule]) #h(2pt) The *hash function* turns a key into the number of a slot. Ours divides the key by the number of slots and keeps the remainder. 26 ÷ 8 is 3, remainder 2. So slot 2 is the *home slot* of 26. In code this is #k("26 % 8").],
  slots(W.before))
#shown([#way-name([A collision]) #h(2pt) Now #W.comes comes. Its home slot is 2 as well, and 26 is there. Two keys with the same home slot make a *collision*. Here are two ways to go on. \ *Chaining.* Each slot holds a list. #W.comes goes to the end of the list of slot 2. *The program compares #W.comes with 1 key: 26.*],
  slots(W.chaining))
#shown([#way-name([The other way]) #h(2pt) *Linear probing.* Only one entry fits into a slot. If the slot is taken, try the next one. After the last slot comes slot 0. Slots 2 and 3 are taken, so #W.comes goes into slot~4. *The program compares #W.comes with 2 keys: #keys-and(W.met.probing).*],
  slots(W.probing))
#grid(columns: (1fr, 1fr), column-gutter: 7mm, align: left + top,
  [#set par(leading: 0.58em); #way-name([Find it again]) #h(2pt) A search goes the same way. It starts at the home slot and compares key after key. The key is not there if the list ends or, with linear probing, if the search comes to an empty slot.],
  [#set par(leading: 0.58em); #way-name([Words]) #h(2pt) The *load factor* is the number of entries ÷ the number of slots: here 4 ÷ 8 = #W.load. We count the keys that a search compares with the key that it wants. An empty slot has no key, so it does not count.])
#tint-note([Your turn])[Now 42 comes. Its home slot is #blank(w: 9mm). With chaining it is compared with #blank(w: 9mm) keys and goes to the end of the list. With linear probing it is compared with #blank(w: 9mm) keys and goes into slot #blank(w: 9mm)]

#page-end()
#sec([Like this], [the same table in code], note: [This is linear probing. The search with chaining is in question 12.])
In the class #k("Table") an empty slot holds #k("None"). (Java says #k("null"), and sets it by itself.) #k("%") gives the remainder.
#grid(columns: (1fr, 1fr), column-gutter: 5mm, row-gutter: 3.8mm, align: left + top,
  listing(D.py.entry, lang: "python", title: "Python: an entry", size: 7.6pt),
  listing(D.jv.entry, lang: "java", title: "Java: an entry", size: 7.6pt),
  listing(D.py.table, lang: "python", title: "Python: Table", size: 7.6pt),
  listing(D.jv.table, lang: "java", title: "Java: Table", size: 7.6pt),
  listing(D.py.put, lang: "python", title: "Python: put", size: 7.6pt),
  listing(D.jv.put, lang: "java", title: "Java: put", size: 7.6pt),
  listing(D.py.get, lang: "python", title: "Python: get", size: 7.6pt),
  listing(D.jv.get, lang: "java", title: "Java: get", size: 7.6pt))
*In the exam* the ADT with #k("put"), #k("get") and #k("remove") is called a *map* or a *dictionary*. A hash table is one way to build it. A slot is also a *bucket*, and linear probing is a kind of *open addressing*. If a table grows and its entries are put in again, this is *rehashing*. “Key mod 8” is #k("key % 8"), for keys that are not negative.

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  fact(22mm)[The same rule, in and out.][#k("get") follows the path of #k("put"). If something breaks this path, entries get lost.],
  fact(22mm)[Free slots save time.][They cost memory, and on average they keep a search short: memory is traded for time.],
  fact(22mm)[First the promise.][Choose an ADT by its operations, and then the implementation by what they cost, on average and at worst.])

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing changes a little more. A mark needs every blank of its row or part.])
#land(1)
#Q(1, parts: true)[
  The five plants of the worked example and of Your turn come again, into an empty table: #keys(D.q1.order), in this order.
  #part("a", m: 2)[Linear probing: write the keys into their slots. One mark for 42, 34 and 45, one for 19 and 26.]
  #block(inset: (left: 6mm), above: 0.4em, below: 0.6em, slots(D.q1.area, h: 8))
  #part("b", m: 1)[The slots that #k("get(26)") reads in this table, in order: #blank(w: 50mm)]
  #part("c", m: 1)[With chaining, in the same order: the list of slot 2, from its start: #blank(w: 33mm)]
]
#Q(2, parts: true)[
  Six plants came into both tables, in the same order. How many keys does each search compare with the key that it wants? If it finds the key, count that one too. An empty slot has no key.
  #grid(columns: (1fr, 1fr), column-gutter: 5mm, align: left + top,
    [#way-name([Table A: chaining]) #v(-1.6mm) #slots(D.q2.a)], [#way-name([Table B: linear probing]) #v(-1.6mm) #slots(D.q2.b)])
  #ruled((1fr, 34mm, 34mm), ([the search], [in table A], [in table B]), m: 1, row-h: 6.4mm,
    ((row("a")[for 77], [], []), (row("b")[for 57, which is not in the table], [], []), (row("c")[for 24, which is not in the table], [], [])))
]
#Q(3, parts: true)[
  The gecko has written #k("remove(key)") for linear probing. It finds the entry as #k("get") does, and sets its slot to #k("None"). The plants came in the order #keys(D.q3.order). Now member 74 is back, and #k("remove(74)") runs. The table is drawn as it was before this call.
  #block(inset: (left: 6mm), above: 0.6em, below: 0.6em, slots(D.q3.table))
  #part("a", m: 1)[Every key that is still in the table, but that #k("get") can no longer find: #blank(w: 40mm)]
  #part("b", m: 1)[#k("get") looks for such a key and gives up. The slot at which it stops: #blank(w: 12mm)]
  #part("c", m: 1)[A helper now puts such a plant in again with #k("put"). It goes into slot #blank(w: 12mm). \ The number of slots that then hold its key: #blank(w: 12mm)]
  #part("d", m: 1)[Repair this. What should #k("remove") write into the slot in place of #k("None"), and what must #k("get") do when it meets it? #lines(2, gap: 7.2mm)]
]

#sec([Relak one corner], [a joke])
#block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 6pt))[Seen on the bench: “Your place is taken? Try the next one. Taken too? Try the next one. \ Tired? Please buy us a longer bench.”]

#page-end()
#land(2)
#Q(4, parts: true)[
  These tables use chaining, and the hash function is still the remainder. How many keys are in the longest list?
  #ruled((1fr, 34mm), ([the keys, and the table], [the longest list]), m: 1, row-h: 6.4mm,
    ((row("a")[16, 24, 40, 56, 72, in 8 slots], []), (row("b")[17, 26, 35, 44, 53, in 8 slots], []), (row("c")[the five keys of row (a), in 11 slots], [])))
  #part("d", m: 1)[In another club every member has an even number. The table has 8 slots. \ The slots that can never be a home slot: #blank(w: 50mm)]
]
#Q(5, parts: true)[
  The school holidays begin. Before an entry goes in, the program works out the load factor as if this entry were in already. If the result is more than 0.75, the table grows first: it gets twice as many slots, and every old entry is put in again with the new number of slots. The program goes through the old slots in order, from slot 0 up. Both tables use linear probing.
  #block(inset: (left: 6mm), above: 0.6em, below: 0.6em, slots(D.q5.old))
  #part("a", m: 1)[The load factor now is #blank(w: 14mm). With one more entry in these 8 slots it would be #blank(w: 14mm)]
  #part("b", m: 2)[Member 80 brings a plant, so the table grows. Write the six old keys into their new slots. One mark for 64, 25 and 11, one for 51, 37 and 93.]
  #block(inset: (left: 6mm), above: 0.4em, below: 0.6em, slots(D.q5.area, h: 8))
  #part("c", m: 1)[Only now 80 goes in. Its home slot is #blank(w: 12mm), and it goes into slot #blank(w: 12mm)]
]
#Q(6, parts: true)[
  This table stays at 8 slots, and it never grows. It uses linear probing. Seven plants are in.
  #block(inset: (left: 6mm), above: 0.6em, below: 0.6em, slots(D.q6))
  #part("a", m: 1)[A search for a key that is not there compares at most #blank(w: 12mm) keys.]
  #part("b", m: 1)[Then #k("put(95, \"fern\")") runs, and after it #k("get(40)"). No plant has the key 40. Does #k("get(40)") come to an end? Write yes or no, and the reason. #lines(1, gap: 6.6mm)]
  #part("c", m: 1)[Another table has 8 slots and uses chaining. It holds 20 plants. Its load factor is #blank(w: 14mm). Does a search for a key that is not there come to an end? #blank(w: 14mm)]
]
*Back to your guesses.* With 1,000 plants in 2,048 slots, chaining compares #D.agak.average keys on average to find one.

#sec([Down the chute], [ideas to throw away], note: [Each sounds right and is wrong. Write a true one beside it.])
#chute-rows([The table looks the same in whatever order the keys come.], [If the table grows, the old entries keep their slots.], [Keys that are all different spread out well.])

#page-end()
#Q(7, parts: true)[
  The method #k("grow") does what question 5 did by hand. Write the two lines that are missing. They use our #k("put") as it is.
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (1fr, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.py.grow, lang: "python", title: "Python", size: 7.2pt),
    listing(D.jv.grow, lang: "java", title: "Java", size: 7.2pt)))
  #part("a", m: 2)[The two lines for place (a). One mark for each. (In Java a closing bracket can follow.) #block(width: 110mm, above: 0.6em, code-rows(3, gap: 6.6mm))]
  #part("b", m: 1)[A table with 8 slots holds 6 entries, and #k("grow") runs. The loop goes round #blank(w: 12mm) times, and #blank(w: 12mm) entries go into the new slots.]
  #part("c", m: 1)[A new table has 8 slots. It follows the rule of question 5, and it has grown three times. Now it has #blank(w: 14mm) slots, and it can hold at most #blank(w: 14mm) entries before it grows again.]
]
#Q(8, parts: true)[
  Five plants came into an empty table with linear probing. Nothing was removed, and the table did not grow. Nobody wrote down the order in which they came.
  #block(inset: (left: 6mm), above: 0.6em, below: 0.6em, slots(D.q8))
  #part("a", m: 1)[The keys that do not stand in their home slot: #blank(w: 40mm)]
  #part("b", m: 1)[Of the four keys in slots 1 to 4, the one that came last: #blank(w: 14mm)]
  #part("c", m: 1)[Is it possible that 18 came before 50? Write yes or no, and the reason. #lines(1, gap: 6.6mm)]
]
#Q(9, parts: true)[
  A program for the bench uses only #k("put"), #k("get") and #k("remove"). They worked on a table with linear probing. Now somebody puts another implementation in its place, with the same entries: a table with chaining, or a search tree. Each one keeps the promise of the three operations, and none has a bug. What stays the same, and what may be different?
  #ruled((1fr, 24mm, 24mm), ([], [stays the same], [may be different]), m: 1, row-h: 6.4mm,
    ((row("a")[the plant that #k("get(34)") returns], tick-box, tick-box),
     (row("b")[the number of keys that #k("get(34)") compares], tick-box, tick-box),
     (row("c")[the lines of the program that call #k("put"), #k("get") and #k("remove")], tick-box, tick-box),
     (row("d")[the order of the keys, if somebody looks inside and reads them all], tick-box, tick-box)))
]
#sec([Lobang], [exam tips])
- Write down the home slot of every key first. Only then ask what is taken.
- Draw all the slots. The empty ones are a part of the answer too.
- “O(1)” alone is half an answer. Add “on average”, and say when it is not true.

#page-end()
#land(3)
#Q(10, parts: true)[
  People send in names for a new ferry, and a program counts how often each name comes. The key is the name, and the value is the count.
  #part("a", m: 1)[Java’s `HashMap` starts with 16 slots if you do not choose another size. It normally grows when the number of entries is more than 0.75 × the number of slots. Then it gets twice as many slots. So it first grows when entry number #blank(w: 12mm) has come in, and then it has #blank(w: 12mm) slots.]
  #part-beside("b", 1, 62mm)[Python’s `dict` is a hash table too. It keeps the order in which the keys came in. A new value does not move a key. What does this program print? (Here #k("list") gives the keys.) #lines(1, gap: 7.4mm)][#listing(D.py.counts, lang: "python", title: "Python", size: 7.2pt)]
  #part("c", m: 1)[Python refuses a list as a key, because a list can change. Suppose that it did not refuse. A list goes in as a key, and then somebody adds an item to this list. Why may #k("get"), with the changed list, no longer find the entry? #lines(2, gap: 6.6mm)]
]
#Q(11, parts: true)[
  You may use a hash table or a low (balanced) search tree. Which one can do the job, on average, without going through all the entries and without trying out keys? If both can, tick the hash table. If neither can, tick “neither”.
  #ruled((1fr, 17mm, 17mm, 14mm), ([the job], [hash table], [search tree], [neither]), m: 1, size: 9.2pt, row-h: 9.4mm,
    ((row("a")[A game has two million players. Each has a tag, which is the key. Somebody types a tag. Is this tag in use already?],) + (tick-box,) * 3,
     (row("b")[A website notes each visit. The key is the time, to a millisecond. Show all visits from 2.00 to 2.30 p.m.],) + (tick-box,) * 3,
     (row("c")[A museum keeps its sea shells by number. The number is the key. Which shells come from Japan?],) + (tick-box,) * 3,
     (row("d")[A crowd sends words to a screen. The word is the key. Each time a word comes in, its count goes up by 1.],) + (tick-box,) * 3))
]
#Q(12, parts: true)[
  A university keeps its fossils by number, with chaining. A slot holds the first node of its list, or #k("None"). A node has #k("key"), #k("value") and #k("next"). Fill in the two gaps, (a) and (b), in the Java.
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (1fr, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    {
      listing(D.py.list_get, lang: "python", title: "Python: get, with chaining", size: 7.2pt)
      // the two gaps are too small to write in, so each has a line of its own here
      block(above: 0mm, below: 0mm, width: 100%, grid(columns: (6mm, 1fr, 8mm), align: (left + bottom, left + bottom, right + bottom), rows: (8.6mm, 8mm),
        ..("a", "b").map(l => ([(#l)], blank(w: 60mm), [#plan((t: "m", m: 1))#marks(1)])).flatten()))
    },
    listing(D.jv.list_get, lang: "java", title: "Java: get, with two gaps", size: 7.2pt, tags: ("2": "a", "3": "b"))))
  #part("c", m: 1)[In another table the keys are names, so in Java #k("key") is a #k("String"). The test #k("here.key == key") is then wrong. Write a right one: #blank(w: 60mm)]
]

#page-end()
#Q(13, parts: true)[
  A soap maker keeps the scents by name, in a table with 11 slots. Each letter has a number, from a~=~1 to z~=~26. So lemon is 12, 5, 13, 15, 14. In the code #k("ord(c) - 96") or #k("c - 96") gives this number.
  #part("a", m: 1)[*Rule 1:* add the numbers of all letters, and keep the remainder of the sum ÷ 11. The home slot of lemon is #blank(w: 12mm), and the home slot of melon is #blank(w: 12mm)]
  #block(above: 0.7em, below: 0em, width: 100%, grid(columns: (1fr, 1.12fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.py.word_home, lang: "python", title: "Python: rule 2", size: 7.2pt),
    listing(D.jv.word_home, lang: "java", title: "Java: rule 2", size: 7.2pt)))
  #v(1mm)
  #grid(columns: (1fr, 76mm), column-gutter: 5mm, align: left + top,
    {
      part("b")[Rule 2 gives lemon slot 9. Trace it for melon. One mark for the rows m, e, l, one for o, n.]
      part("c")[Could a cleverer rule 3 give 12 different scents 12 different home slots in this table? Write yes or no, and the reason. #h(1fr) #plan((t: "m", m: 1))#marks(1) #lines(2, gap: 6.6mm)]
    },
    with-marks(2, ruled((8mm, 17mm, 1fr, 1fr), ([c], [number], [2 × h + number], [h after the round]), ("m", "e", "l", "o", "n").map(x => (k(x), [], [], [])), row-h: 6mm, lefts: (), size: 9.2pt)))
]
#land(4)
#Q(14, parts: true)[
  Sea turtles get tags with numbers. A hash table with 11 slots keeps them: the key is the number of the tag, and the value is the beach where the turtle got it. The hash function is key mod 11.
  #part("a", m: 2)[The tags 125, 147, 130, 158, 164 and 141 are inserted in this order, with linear probing. Show the table. One mark for the first three tags, one for the last three.]
  #block(inset: (left: 6mm), above: 0.4em, below: 0.6em, slots(D.q14.area, h: 8))
  #grid(columns: (1fr, 84mm), column-gutter: 5mm, align: (left + top, left + top), {
      part("b", m: none)[The program searches for tag 169, which is not in the table. State all the keys that it compares with 169: #linebreak() #blank(w: 46mm) #h(1fr) #plan((t: "m", m: 1))#marks(1)]
      part("c")[A new version uses chaining, as in question 12. Construct, in Python or Java, the body of the method #k("compared(key)"). It returns the number of keys that a search for #k("key") compares, whether it finds it or not.]
    },
    with-marks(4, { v(0.6mm); way-name([Part (c): the body of the method]); v(-1.9mm); code-rows(10, gap: 4.9mm) }))
  #part("d", m: 3)[All day people type in the number of one turtle. Once a month the team prints all turtles in order of their numbers. Somebody suggests a balanced binary search tree in place of the hash table. Evaluate this plan: a reason for it, one against it and your judgement. One mark each. #lines(4, gap: 6.6mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [The same table looks different from each door. Knock on at least two doors.])
#K(5, gap: 0mm)[
  The club joins a nationwide one. Together they have 5,000 members, each with a number of eight digits, from 00000000 to 99999999. All of them leave a plant.
][Slots, if every possible number gets a slot of its own: #blank(w: 34mm) \ Slots at the end, if the table starts with 8 and follows question 5: #blank(w: 24mm)]
#K(7, gap: 0mm)[
  Hospitals kept their records on paper. One way was to have 100 sections of shelves, 00 to 99. New patients got the next number in turn. The last two digits of the number gave the section.
][The section of record 208153: #blank(w: 14mm) \ The newest 50 are 346301 to 346350. Why not use the first two digits? #blank(w: 110mm)]
#K(9, gap: 0mm)[
  Linear probing, and nothing is ever removed. #k("get") stops at an empty slot and says “not there”. Suppose that the key is in a later slot after all.
][When that key came in, #k("put") went past this slot. Why? #blank(w: 60mm) \ Then it is impossible that this slot is empty today. Why? #blank(w: 56mm)]
#K(10, gap: 0mm)[
  “Describe how an entry is inserted into a hash table with linear probing. [4]” \ One mark for each: key mod the number of slots gives the home slot; if it is taken, try the next slot; after the last slot comes slot 0; the entry goes into the first empty slot. \ An answer: “Divide the key by the number of entries and keep the remainder. This is the slot. While the slot is taken, go to the next one. Put the entry into the first empty slot.”
][Marks that this answer earns: #blank(w: 10mm) \ What is wrong in it, and what is missing: #blank(w: 70mm)]

#sec([Letterbox], [mail from other flats])
#M("B2.4.1")[With a good hash function and enough slots, #k("get") takes O(1) on average. Now all _n_ keys have the same home slot. Then #k("get") takes O(#blank(w: 12mm)) in the worst case, because #blank(w: 70mm)]
#M("B4.1.5")[A set can be built on our #k("Table"): an item is the key, and every value is “yes”. The set holds 26 and 45, and 26 is added again with #k("put"). Now #blank(w: 9mm) slots are taken. Which fact about sets does this give us? #blank(w: 50mm)]

#sec([Double confirm], [before you move on])
#grid(columns: (1fr, 84mm), column-gutter: 7mm, align: (left + horizon, left + horizon),
  grid(columns: (auto, auto, 1fr), column-gutter: 4mm, align: (center + horizon, center + horizon, left + horizon),
    window(F.no, w: 18mm, h: 13mm), chop(F.code, r: 11mm),
    text(size: 9pt)[*Colour your window*, here and on the block at the front. Then get the chop. \ #tick-box #h(2pt) Marked on the site. \ Date #blank(w: 20mm)]),
  can-table(inset-y: 2.3pt))
#v(1fr)
#next-door-line[Lists, trees, sets and hash tables meet there.]
]

#let key = keyplan(
  doors-note: [Six more on this level.],
  coverage: false,
  first: kp([Time], [four lessons and one homework])[
    + Lesson 1: the guesses, Play it out, both examples and the facts, question 1 on the board.
    + Lesson 2: questions 2 to 6, then the guesses again.
    + Lesson 3: questions 7 to 9, door 9 and Jio a friend.
    + Lesson 4: questions 10 to 13 in pairs, 14 by the clock.
    + Homework: three doors, the letters and the chute, marked on the site.
  ],
  side: {
    kp([Play it out], [before the first example])[Eight chairs in a row, 0 to 7. Six learners each hold a card with a number from 10 to 99. One after the other they work out their chair, and take the next free one if it is taken. Somebody from outside gets one of the numbers and has to find the learner without asking. Then a learner in the middle leaves, and the class looks for the others again.]
    kp([Jio a friend], [set your own question])[Put five numbers from 10 to 99 into 8 slots with linear probing, so that at least two do not stand in their home slot. Show only the table. Your friend writes one order in which the five can have come.]
    kp([Two speeds], [same flat])[*More time:* in question 5, write the home slot under each key before you fill in the table. \ *Flying:* in question 5, somebody only makes the table longer and leaves each plant in the slot with its old number. Which plants can #k("get") still find?]
  },
  foot: text(size: 8pt)[*Sources for the facts:* #F.map.facts.map(x => x.source).dedup().join([ #h(1pt)·#h(1pt) ])])
