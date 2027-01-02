// Blk 4 #01-02: Hardware for machine learning. Its plan is blueprint/maps/a4-0102.json. The bytes of a night, the looks of a
// network, the speeds of three machines and the numbers of the questions come from code/make_a4_0102_data.py, which works
// them out with code/which_machine.py and checks them.
#import "../learning.typ": *
#import "../flat.typ": *   // after the kit, so that its own part() stands, which counts the marks
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A4.1.2")
#let D = json("../gen/a4-0102.json")
#let c = F.colour

// a number with a comma at the thousands
#let num(n) = { let s = str(n); let out = ""; for (i, d) in s.clusters().enumerate() { if i > 0 and calc.rem(s.len() - i, 3) == 0 { out += "," }; out += d }; out }
#let amount(l) = l.map(((n, w)) => str(n) + " " + w).join(" and ")
// a choice to tick, which never breaks over a line
#let pick(body) = box[#tick-box #h(1.5pt) #body]
// a place to write, and a line to write on as far as the line of text goes: a little lower than in the theme, for a full page
#let blank(w: 16mm) = box(width: w, height: 5mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let rest = blank(w: 1fr)
// the number of a step
#let dot(l) = box(width: 4.2mm, height: 4.2mm, radius: 50%, fill: white, stroke: 0.9pt + ink, baseline: 20%, align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: 7.8pt, str(l))))
// a ruled table with a line under each row; lefts names the columns that stand at the left
#let ruled(cols, heads, rows, row-h: 6mm, lefts: (0,), size: 9.3pt) = { set text(size: size); set par(leading: 0.46em); table(columns: cols, rows: (auto,) + (if type(row-h) == array { row-h } else { (row-h,) * calc.quo(rows.len(), cols.len()) }),
  align: (x, y) => (if x in lefts { left } else { center }) + horizon, inset: (x: 3.2pt, y: 2.2pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
// a part that is a table or a list: its letter stands beside the head, its marks beside the last row
#let table-part(l, body, m: none) = block(above: 0.62em, below: 0.5em, width: 100%, breakable: false, grid(columns: (6mm, 1fr, 0pt), align: (left + top, left + top, right + bottom),
  [(#l)], [#plan((t: "m", m: m))#body], move(dx: 9mm, box(width: 9mm, align(right, marks(m))))))
// one step of the worked example: its number in a ring, and its text
#let step(n, body) = block(above: 0.95em, below: 0.95em, grid(columns: (6.5mm, 1fr), dot(n), body))
// the three machines of this flat, in the order of their speed
#let machines = ([the chip in Kaypoh], [your laptop], [a rented GPU])

// the cut through Blk 31: two floors hear it, and the list is the one of the flat before
#let on-the-list = (heard: (3, 4), box: 3, suspects: ("auntie", "child", "ghost", "pipe", "pump", "lift", "chair", "mortar"), out: ("ghost",))

#let pages = flat-pages[
#opener(
  before: (([A4.1.1], [five kinds of learning]),).map(((k, n)) => (k.text, n)),
  story: none,
  agak: [*At ten past twelve it sounds as if somebody upstairs dropped a marble.* Everybody who lives in a block of flats here knows it. You and the Auntie from the floor above hang a small box on your ceiling. It counts knocks and keeps only numbers, never a sound. You call it *Kaypoh*.

    To count knocks, Kaypoh has to listen all night. You would like to send every sound to a big rented computer, because big computers are clever. “All night?” asks the Auntie. “How much is that?”
    #block(width: 100%, above: 1em, below: 0pt, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 6pt, bottom: 7pt), {
      set text(size: 9.6pt)
      set par(leading: 0.62em)
      [#cond([YOUR GUESS], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em) #h(2mm) From 10 pm to 6 am the microphone gives #num(D.night.numbers) numbers a second, each of #D.night.each bytes. Kaypoh keeps #D.night.rows rows of #D.night.row bytes. How many times as many bytes does the sound have, about? \ #D.guess.map(g => pick[#num(g) times]).join(h(7mm))]
    })],
  side: { v(3.5mm); cut-of(on-the-list) })
#sec([Like this], [three jobs, three machines])
#step(1)[*How much comes in, and how much is kept?* 8 hours are #num(D.night.seconds) seconds. #num(D.night.seconds) × #num(D.night.numbers) × #D.night.each bytes = #num(D.night.comes) bytes of sound. #D.night.rows × #D.night.row bytes = #D.night.kept bytes of rows. So the sound has #num(D.night.times) times as many.]
#step(2)[*How often does the network look?* When a network goes through one example once, we call that a *look*. To decide about one burst of knocks, it looks once. To learn, it looks at every example again and again, because it gets only a little better each time. A university lends you #num(D.example.pictures) pictures of sounds, each with its maker. With #D.example.rounds looks at each, that makes #num(D.example.looks) looks.]
#step(3)[*Which machine is enough?* Pictures need a large network. With it your laptop makes #D.example.large.at(0) looks a second: #num(D.example.looks) ÷ #D.example.large.at(0) = #num(D.example.laptop_s) seconds, or #amount(D.example.laptop). A rented GPU makes #num(D.example.large.at(1)) a second and needs #amount(D.example.gpu). You rent it for an hour.
  #v(0.5mm)
  #ruled((1fr, 34mm, 40mm, 40mm), ([the job], [looks], [how soon?], [this machine is enough]), (
    [decide about one burst], [1], [before the next burst], [the chip in Kaypoh],
    [a first try with 12 rows], [12 × #D.example.rounds = #D.example.tries], [while you drink your tea], [your laptop],
    [learn from the #num(D.example.pictures) pictures], [#num(D.example.looks)], [before you go to bed], [a rented GPU]), row-h: 5.4mm)
  #v(-1mm)
  #text(size: 8.4pt, fill: soft-ink)[The speeds in this flat are our own numbers, made for the book.]]

#tint-note([Your turn])[#D.turn.rows more rows come in, each with its maker. The small network for rows looks at each one #D.turn.rounds times. Your laptop makes #num(D.turn.speed) such looks a second, so it needs #blank(w: 14mm) seconds. Do you rent a machine? #h(1mm) #pick[yes] #h(2mm) #pick[no]]

#sec([Die die must know], [three facts])
#grid(columns: (1.15fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    [Learning (*training*) goes through the same examples again and again. Deciding (*inference*) goes through one new example, once.],
    [The sums of a network can be done side by side. A *GPU* does thousands of them at once.],
    [An *edge device* decides on the spot, where its data come from. Kaypoh is one.],
  ).map(x => block(width: 100%, height: 17.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.1pt); #set par(leading: 0.5em); #x]))

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The small network for rows can run on three machines.
  #block(above: 0.55em, below: 0.5em, ruled((40mm, 1fr, 1fr, 1fr), ([], ..machines), ([looks a second], ..D.q1.speeds.map(x => [#num(x)])), row-h: 5.4mm))
  #part("a", m: 1)[One burst of knocks comes in. How long does the chip need to decide? #blank(w: 34mm)]
  #part("b", m: 2)[Before that, the network had to learn from #num(D.q1.rows) rows, with #D.q1.rounds looks at each. How long does that take on the chip? #blank(w: 32mm) #h(1mm) On the laptop? #blank(w: 32mm)]
  #part("c", m: 1)[“The chip is far too slow for this network,” says your friend. For which of the two jobs is that true? Give the number that shows it. #rest]
]
#Q(2, parts: true)[
  Your family said yes to the box because you promised that no sound leaves the flat. Here is the plan for a night. The gecko has changed it, and it still looks clever.
  #block(above: 0.6em, below: 0.6em, inset: (left: 2mm), { set text(size: 9.4pt); grid(columns: (6mm, 1fr), row-gutter: 1.5mm, ..D.q2.plan.enumerate().map(((i, x)) => (strong(str(i + 1)), tx(x))).flatten()) })
  #part("a", m: 1)[Which line breaks the promise? What goes out of the flat with the knocks? #lines(1, gap: 6mm)]
  #part("b", m: 1)[From 1 am to 3 am the line to the rented machine is down. Rows from these two hours: #blank(w: 12mm)]
  #part("c", m: 1)[“It can’t work anyway,” says your friend. “So many bytes never get through the line.” The line carries #num(D.q2.line) bytes a second, and one second of sound has #num(D.q2.second). Is your friend right? #lines(1, gap: 6mm)]
]

#land(2)
#Q(3, parts: true)[
  The large network, the one for pictures, needs #D.q3.times times as many sums for one look. So your laptop makes only #D.q3.large.at(1) looks a second with it, and the rented GPU #num(D.q3.large.at(2)).
  #part("a", m: 1)[Looks a second on the chip: #blank(w: 20mm) #h(3mm) So one look takes the chip #blank(w: 30mm) .]
  #part("b", m: 1)[After #D.q3.pause seconds there may be another burst. Can the chip keep up? #rest]
  #part("c", m: 1)[The large network makes fewer mistakes than the small one, so you still want it on your ceiling. Name one thing that you could change. #rest]
]
#Q(4, parts: true)[
  Learning is done once. Kaypoh works #D.q4.hours hours every night. 1 watt for 1 hour is 1 watt-hour (Wh).
  #part("a", m: 1)[The learning took #D.q4.watts.at(0) watts for #D.q4.minutes minutes: #blank(w: 18mm) Wh.]
  #part("b", m: 1)[A night takes #blank(w: 13mm) Wh with your laptop (#D.q4.watts.at(1) watts), #blank(w: 13mm) Wh with the chip (half a watt).]
  #part("c", m: 1)[Go backwards: after how many nights has the chip used as much as the learning? #blank(w: 16mm)]
  #part("d", m: 1)[“Most of the electricity goes into the learning.” When is that true here, and when is it not? #lines(1, gap: 6mm)]
]

#page-end()
#Q(5)[
  The time between a question and its answer is called *latency*. Three wishes, still with the small network: can or not? Write down the number that decides.
  #block(above: 0.5em, below: 0.3em, ruled((1fr, 10mm, 12mm, 38mm), ([the wish], [can], [cannot], [the number that decides]), (
    [“I read the list of the night at breakfast. Let a rented machine make it from the rows at 6 am. That takes a minute.”],
    [“If it was only a pipe, a green lamp lights up at once. The rented machine can decide that, too.” The way there and back takes #D.q5.good seconds on a good night, and #D.q5.bad on a bad one.],
    [“Kaypoh has nothing to do from 6 am to 10 pm. Let its chip do the learning of question 1 in that time.”]).map(x => (x, tick-box, tick-box, [])).flatten(), row-h: (8.8mm, 12.6mm, 8.8mm), size: 9pt))
]
#sec([Like this], [eight names for a machine])
#{
  let name(short, long: none) = [#text(weight: 700, fill: c.deep, short)#if long != none [ #text(size: 7.9pt, long)]]
  set text(size: 8.9pt)
  set par(leading: 0.46em)
  table(columns: (57mm, 1fr, 43mm), align: left + horizon, inset: (x: 3.2pt, y: 2.7pt), stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([name], [good at], [but]),
    name([laptop]), [trying things out with little data], [slow with a large network],
    name([GPU], long: [graphics processing unit]), [thousands of equal sums at once], [takes much power],
    name([ASIC], long: [application-specific integrated circuit]), [one job only: fast, little power, cheap by the million], [never learns another job],
    name([TPU], long: [tensor processing unit]), [the sums of large networks: it is an ASIC for them], [little use for anything else],
    name([FPGA], long: [field-programmable gate array]), [a chip that can be wired again after it is built in], [costly in large numbers],
    name([edge device]), [deciding on the spot: Kaypoh, a phone, a camera], [little memory, little power],
    name([cloud]), [as many machines as you need, when you need them], [you pay by the hour],
    name([HPC centre], long: [high-performance computing]), [one huge job, shared by thousands of machines], [you wait for your turn])
}

#land(3)
#Q(6, parts: true)[
  You hold up your phone, and an app names the stars. Rented GPUs decide, and each answers #D.q6.each photos a minute. On most nights the app gets #D.q6.most photos a minute, and #num(D.q6.eclipse) in the night of an eclipse of the Moon. How well a system grows with the number of its users is called *scalability*.
  #part("a", m: 1)[GPUs that the app needs on most nights: #blank(w: 14mm) #h(2mm) in the night of the eclipse: #blank(w: 14mm)]
  #part("b", m: 1)[“Let us buy enough GPUs for the eclipse.” Give one reason against it. #rest]
  #part("c", m: 2)[Find two other ways that work, and say what each of them costs. #lines(2, gap: 6.4mm)]
]
// a small ad, cut out of a page, with a line for the name at its right
#let ad(l, who, body, name: none, h: 9mm) = block(width: 100%, height: h, above: 0.9mm, below: 0.9mm, fill: white, stroke: (paint: ink, thickness: 0.7pt, dash: "dashed"), inset: (x: 2mm),
  grid(columns: (6mm, 1fr, 31mm), rows: (100%,), align: (left + horizon, left + horizon, right + horizon), dot(l),
    { set text(size: 8.9pt); set par(leading: 0.44em); [#cond(upper(who), weight: 700, size: 8.4pt) #body] },
    box(width: 28mm, height: 5.6mm, stroke: (bottom: 0.7pt + ink), align(center + horizon, if name != none { hand(size: 10pt, name) }))))
#Q(7, parts: true)[
  Five small ads. Use each name once: *ASIC*, *cloud*, *FPGA*, *HPC centre*, *laptop*. The first one is done.
  #table-part("a", m: 4, {
    ad("E", [Student], [has 300 rows, one free evening and no money.], name: [laptop], h: 6.2mm)
    ad("A", [Toy maker], [needs four million equal chips. Each one listens for the word “meow”, and does nothing else, ever. Must cost less than the fur.])
    ad("B", [Weather office], [wants to teach a model with forty years of maps. Takes two thousand machines for six weeks, and they talk to each other all the time.])
    ad("C", [Small firm], [learns from 90,000 photos on two days of each month. Has no room for a big machine, and no work for it on the other days.])
    ad("D", [Maker of satellites], [seeks a fast chip that looks through pictures on board. Up in space it must be able to take on another job.])
  })
  #part("b", m: 1)[Two of these machines will decide on the spot, so they are edge devices. Which two? #rest]
]

#grid(columns: (1fr, 77mm), column-gutter: 6mm, align: (left + top, left + top),
  {
    sec([Lobang], [exam tips])
    set text(size: 9.1pt)
    set par(leading: 0.52em)
    list([“Use a GPU” is half an answer. Which fact asks for it?],
      [Name the stage. Learning and deciding can use two machines.],
      [“Faster” is a reason only when somebody waits.])
  },
  {
    v(2mm)
    notice([Relak one corner], turn: -0.6deg, fill: c.tint)[Ready after ten minutes, and paid for an hour. \ “Then let it do the washing-up,” says the Auntie.]
  })

#page-end()
#land(4)
#Q(8, parts: true)[
  A firm sells a system for badminton. A camera above each court takes #D.q8.pictures pictures a second. When the shuttlecock lands, the system has to say “in” or “out” within one second. The first hall has #D.q8.courts courts. Its line to the outside is slow, and breaks down now and then. The model learned from #num(D.q8.learned) pictures, each with the answer of a person, and it learns again once a year.
  #part("a", m: 2)[Distinguish between training and inference in this system. #lines(2, gap: 5.8mm)]
  #part("b", m: 4)[Suggest hardware for the training and hardware for the inference. Justify each choice with a fact from the case. #lines(4, gap: 5.8mm)]
  #part("c", m: 3)[The firm gets an order for #D.q8.more courts in #D.q8.halls halls. A manager suggests one strong computer at the head office that decides for all courts. Evaluate this suggestion. #lines(3, gap: 5.8mm)]
]
#sec([Knock next door], [other points of view], note: [Two people ask about a machine. Knock on at least one door.])
#K(1)[A chip listens for a few spoken words. In a study of 2017 it answered #D.door1.a_second times a second, and each answer took #D.door1.ms thousandths of a second. \ So it works #blank(w: 14mm) thousandths of each second. What can it do in the rest? #rest \ It could answer #D.door1.could times a second. Why does nobody want that? #blank(w: 46mm)]
#K(5)[Renting a GPU costs \$#D.door5.a_day a day. The learning takes one GPU #D.door5.days days, or #D.door5.days GPUs one day. \ The prices: \$#blank(w: 15mm) and \$#blank(w: 15mm) #h(2mm) What does the second way gain? #rest \ “Buy one for \$#num(D.door5.buy). After #D.door5.after days it pays.” Name two other costs: #blank(w: 38mm)]

#sec([Down the chute], [ideas to throw away], note: [Write a true one under each.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 5mm,
  ..([The strongest machine is always the right one.], [Kaypoh is small, so it cannot decide anything.], [What has learned in the cloud has to decide there.]).map(x => chute(x, line-gap: 6mm, gap: 0pt)))
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.1.2")[Which job does a GPU speed up: (i) to make a million dots brighter, or (ii) a sum in which each step needs the result of the one before? #blank(w: 10mm)]
    M("A1.1.9")[You rent a bare machine, and put everything on it yourself. Is that SaaS, PaaS or IaaS? #blank(w: 14mm)]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.2pt, widths: (1fr, 10.5mm, 10.5mm, 16.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
  })

#v(1fr)
#next-door-line[Quiet, please: Ah Gong plays chess against your phone.]
]

#let key = keyplan(
  doors-note: [The other eight open in the other flats of this block.],
  side: {
    kp([Time], [one lesson and one homework])[
      + Lesson, 45 minutes: the guess, the worked example, questions 1 to 4.
      + Homework: questions 5 to 7 and one door, marked on the site.
      + Next lesson, 15 minutes: question 8, against the clock.
    ]
    kp([Jio a friend], [who decides here?])[Your friend names a thing in the building that decides something by itself, such as a lift. You say where it decides, and where it could have learned. Change roles after each thing.]
    kp([Also can], [more than one right answer])[Questions 3(c) and 6(c) take every way that works, with its price. In question 5, the chip could make the list for breakfast too: nobody is waiting.]
    kp([Two speeds], [same flat])[*More time:* leave question 4 and the doors for another day. \ *Flying:* in truth a look takes about three times as many sums while a network learns. What does that change in question 1(b)?]
    kp([Numbers for a talk], [electricity])[Data centres used about 415 TWh in 2024, about 1.5% of the world’s electricity. The International Energy Agency expects about 945 TWh in 2030.]
  },
  foot: kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))])
