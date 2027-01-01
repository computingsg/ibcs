// The block party of floor 04 in Blk A1 (A1.4). The floor has one flat, so this is the mixed review of the whole block:
// two pages for the learner and a key plan for the teacher. Its plan is blueprint/parties/a1-04.json. What the questions
// give comes from code/make_a1_04_party_data.py, which takes it from the model code/old_game.py.
// A floor file imports this file and places `pages` and `key`.
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A1.4")
#let D = json("../gen/a1-04-party.json")
#let c = P.colour
// 2000 is printed as 2,000, and 4100000 as 4,100,000
#let num(n) = { let s = str(n); let out = ""; while s.len() > 3 { out = "," + s.slice(-3) + out; s = s.slice(0, s.len() - 3) }; s + out }
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let code(s) = mono(s, size: 9.4pt, weight: 700)
#let kb(n) = str(calc.quo(n, 1024)) + " KB"
// the second page is full, so its parts stand a little closer together
#let near(l, body, m: none) = block(above: 0.56em, below: 0.42em, width: 100%, part(l, body, m: m))
#let count(w) = count-box(w: w, h: 5.5mm)
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })

// ---------- the two machines: the same room of the same game on both ----------
#let lcd = rgb("#d6deba")
#let screen(w) = box(width: w, height: w / 2, fill: lcd, clip: true, image("../art/a1-04-room.svg", width: w, height: w / 2, alt: "One room of the game: the outside of a block of flats, with a gecko, two moths, a cat, two pipes to climb and washing on bamboo poles"))
#let cross(s, fill: ink, stroke: none) = {
  let a = s / 3
  polygon(fill: fill, stroke: stroke, (a, 0mm), (2 * a, 0mm), (2 * a, a), (s, a), (s, 2 * a), (2 * a, 2 * a), (2 * a, s), (a, s), (a, 2 * a), (0mm, 2 * a), (0mm, a), (a, a))
}
#let dot(d, fill: ink, stroke: none) = circle(radius: d / 2, fill: fill, stroke: stroke)
#let at(x, y, body) = place(top + left, dx: x, dy: y, body)
#let handheld(w: 78mm, h: 27mm, up: 4.6mm) = box(width: w, height: h + up, {
  // the cartridge stands in its slot, and its label looks out
  at(w / 2 - 17mm, 0mm, rect(width: 34mm, height: up + 2mm, fill: concrete, stroke: 0.8pt + ink, radius: (top: 1mm)))
  at(w / 2 - 15mm, 0.9mm, box(width: 30mm, height: up - 1.5mm, fill: c.main, radius: 0.6mm, align(center + horizon, cond([GECKO GOES UP], weight: 700, size: 6.8pt, fill: white, track: 0.1em))))
  at(0mm, up, rect(width: w, height: h, fill: wall, stroke: 0.9pt + ink, radius: 3.4mm))
  at((w - 47mm) / 2, up + 1.6mm, rect(width: 47mm, height: h - 3.2mm, fill: soft-ink, radius: 1.4mm))
  at((w - 44mm) / 2, up + (h - 22mm) / 2, screen(44mm))
  at(2.4mm, up + (h - 11mm) / 2, cross(11mm))
  at(w - 13.4mm, up + 13.6mm, dot(5.4mm, fill: c.deep, stroke: 0.6pt + ink))
  at(w - 8mm, up + 9.4mm, dot(5.4mm, fill: c.deep, stroke: 0.6pt + ink))
  for (x, y) in ((w - 13.2mm, 22.6mm), (w - 7.6mm, 22.6mm)) { at(x, up + y, rect(width: 4.4mm, height: 1.7mm, fill: concrete, stroke: 0.5pt + ink, radius: 0.85mm)) }
  for k in range(4) { at(w - 12.6mm + k * 2mm, up + 3mm, line(start: (0mm, 0mm), end: (1mm, 3mm), stroke: 0.8pt + concrete)) }
})
#let phone(w: 82mm, h: 27mm, up: 4.6mm) = box(width: w, height: h + up, {
  let glass = 0.9pt + rgb("#b9b9c6")
  at(0mm, up, rect(width: w, height: h, fill: ink, radius: 4mm))
  at((w - 49mm) / 2, up + (h - 24.5mm) / 2, screen(49mm))
  at(1.6mm, up + h / 2 - 0.8mm, dot(1.6mm, fill: soft-ink))
  at(4.2mm, up + (h - 10mm) / 2, cross(10mm, fill: none, stroke: glass))
  at(w - 13mm, up + 13.6mm, dot(5.2mm, fill: none, stroke: glass))
  at(w - 7.8mm, up + 9.4mm, dot(5.2mm, fill: none, stroke: glass))
  for (x, y) in ((w - 12.8mm, 22.6mm), (w - 7.4mm, 22.6mm)) { at(x, up + y, rect(width: 4.2mm, height: 1.7mm, fill: none, stroke: 0.7pt + rgb("#b9b9c6"), radius: 0.85mm)) }
})
#let scene = {
  set text(size: 9pt)
  set par(leading: 0.5em)
  grid(columns: (78mm, 1fr, 82mm), align: (left + top, center + horizon, left + top),
    handheld(),
    { v(5mm); stack(spacing: 1mm, cond([A COPY], weight: 700, size: 7pt, fill: soft-ink, track: 0.08em), box(width: 13mm, height: 3.4mm, { place(left + horizon, line(length: 11mm, stroke: 1.1pt + ink)); place(right + horizon, polygon(fill: ink, (0mm, 0mm), (3mm, 1.7mm), (0mm, 3.4mm))) }), cond([OF #kb(D.rom)], weight: 700, size: 7pt, fill: soft-ink, track: 0.08em)) },
    phone())
  v(-1.2mm)
  grid(columns: (1fr, 1fr), column-gutter: 7mm, align: left + top,
    [*The handheld, 1989.* One core: a million ticks a second, four for an instruction. Registers of 8 bits: a ninth bit is lost. #kb(D.ram) of RAM. Eight buttons, four on a rubber cross.],
    [*The phone, today.* Eight cores, each with #num(calc.quo(D.phone, 1000000)) million instructions a second. Registers of 64 bits. 8 GB of RAM. Flash memory. Eight buttons, drawn on the glass.])
}

// ---------- nine bytes of the cartridge, with their places under them ----------
#let strip(w: 9.2mm, h: 6.6mm) = {
  let bytes = D.table + D.walk
  let cell(i) = box(width: w, height: h, fill: if i < D.table.len() { c.tint } else { white }, stroke: 0.7pt + ink, align(center + horizon, mono(bytes.at(i), size: 10pt, weight: 700)))
  let gap(i) = if i == D.table.len() or (i > D.table.len() and calc.even(i - D.table.len())) { 1.6mm } else { 0mm }
  let small(s) = cond(s, weight: 700, size: 7pt, fill: soft-ink, track: 0.06em)
  let x = ()
  let at-x = 0mm
  for i in range(bytes.len()) { at-x += gap(i); x.push(at-x); at-x += w }
  box(width: at-x, height: h + 7.4mm, {
    at(0mm, 0mm, small([THREE STEPS]))
    at(x.at(D.table.len()), 0mm, small([THREE INSTRUCTIONS, ONE AFTER ANOTHER]))
    for i in range(bytes.len()) {
      at(x.at(i), 3.6mm, cell(i))
      at(x.at(i), 3.6mm + h + 0.8mm, box(width: w, align(center, text(font: "Fira Sans", size: 7.4pt, fill: soft-ink, str(i)))))
    }
  })
}

#let pages = party-pages[
#title-block()
#v(1.6mm)
#grid(columns: (1fr, 42mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*Gecko Goes Up came out in 1989, and now it is back, as an app.* Its makers did not write it anew. The app holds a copy of the cartridge and an *emulator*: a program that takes the old instructions, one by one, and does what the old processor did. The questions come from all four floors.],
  notice([On the box, 1989], turn: -1deg)[#D.rooms rooms! No saving. \ Dinner must wait.])
#v(0.4mm)
#scene

#Q(1)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, left + top),
    [Three instructions of the cartridge move the gecko, here to the left. Each value is one byte, in hexadecimal.],
    strip())
  #part("a", m: 3)[Complete the trace. The place is the number of dots between the left edge and the gecko.]
  #v(-0.4mm)
  #pad(left: 6mm, table(columns: (22mm, 1fr, 20mm, 32mm, 32mm), rows: (auto,) + (6.3mm,) * 4, align: (x, y) => (if x < 2 { left } else { center }) + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
    ..thead([instruction], [what it does], [AC], [byte 40: the place], [byte 41: the step]),
    [], [at the start], code(D.start), code(D.place), code(D.step),
    code(D.walk.slice(0, 2).join(" ")), [copies byte 40 of RAM to AC], [], [], code(D.step),
    code(D.walk.slice(2, 4).join(" ")), [adds byte 41 of RAM to AC], [], [], code(D.step),
    code(D.walk.slice(4, 6).join(" ")), [copies AC to byte 40 of RAM], [], [], code(D.step)))
  #v(-0.4mm)
  #part("b", m: 1)[In denary, the place changes from #count(12mm) to #count(12mm)#h(1.2pt).]
  #part("c", m: 1)[In a register of the phone, the sum would be #count(13mm) in denary, far off the screen. \ So after each sum, the emulator must #dotted()]
]

#Q(2)[
  On glass, two thumbs can press left and right at once. Then the gecko flies through a wall. The program reads two bits, L and R, as a number from 0 to 3. The byte above this number is the step.
  #part("a", m: 2)[With L = 1 and R = 1, the step is the byte #blank(w: 11mm), and the gecko jumps #count(12mm) dots. Why does the CPU not notice that this byte is no step? #dotted()]
  #part("b", m: 1)[In 1989 nobody met this fault. Why not? #dotted()]
  #v(0.8mm)
  #grid(columns: (1fr, 62mm), column-gutter: 15mm, align: (left + top, left + top),
    {
      part("c", m: 2)[The app puts a rule in between: if both are pressed, neither counts. For the new L, a helper tries L NAND R. Fill in both columns, and circle each row where the helper is wrong.]
      part("d", m: 1)[A rule that is right in every row: \ new L = #dotted()]
    },
    { v(0.75em); table(columns: (9mm, 9mm, 1fr, 1fr), rows: (auto,) + (6mm,) * 4, align: center + horizon, inset: (x: 3pt, y: 2pt), stroke: grey-lines,
        ..thead([L], [R], [what we want], [L NAND R]),
        ..range(4).map(n => ([#calc.quo(n, 2)], [#calc.rem(n, 2)], [], [])).flatten()) })
]
#page-end()

#Q(3)[
  In the first test, nothing slows the app down. Each old instruction takes #D.each new ones, on one core.
  #near("a", m: 2)[The app carries out #count(13mm) million old instructions a second, #count(13mm) times the handheld’s.]
  #near("b", m: 1)[On the handheld, the cat catches a beginner after #D.round seconds. And in this test? #dotted()]
  #near("c", m: 1)[So what must the app do after each picture, and who gets the core then? #dotted() #linebreak() #dotted()]
]

#v(-0.8mm)
#Q(4)[
  The box says “No saving”. The app can save, even in mid jump: it copies the handheld into a file.
  #near("a", m: 3)[What must go into this file, so that the gecko lands where it should? Tick, and give the reason.]
  #v(0.5mm)
  #pad(left: 6mm, table(columns: (60mm, 14mm, 17mm, 1fr), rows: (auto,) + (6.5mm,) * 3, align: (x, y) => (if x in (1, 2) { center } else { left }) + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
    ..thead([part of the handheld], [must], [need not], [because]),
    [the RAM, #num(D.ram) bytes], tick-box, tick-box, [],
    [the ROM, #num(D.rom) bytes], tick-box, tick-box, [],
    [the registers, #D.registers bytes in all], tick-box, tick-box, []))
  #v(-0.4mm)
  #near("b", m: 2)[How many saved games take as much room as one photo of #num(D.photo) bytes? #count(15mm)]
  #near("c", m: 1)[The app could also compress the file. Should this be lossy or lossless, and why? #dotted() #linebreak() #dotted()]
]

#v(-0.8mm)
#Q(5, parts: false)[
  In mid jump, the phone rings: dinner. After the meal, the gecko is still in the air, at the same dot. Explain how the operating system of the phone makes this possible.
  #lines(4, gap: 6.3mm)
]

#v(-0.8mm)
#Q(6)[
  The game runs well, but the phone grows warm in the hand. Two ideas give its CPU less to do.
  #near("a", m: 2)[*The first idea.* Until now, an old instruction takes #D.each instructions of the phone every time. Translating it when it first comes takes #num(D.translate). The result is kept, and each run of it takes #D.again.]
  #v(0.5mm)
  #pad(left: 6mm, table(columns: (1fr, 42mm, 42mm), rows: (auto,) + (6.8mm,) * 2, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 1.6pt), stroke: grey-lines,
    ..thead([instructions of the phone for an old one that comes], [#if D.runs.at(0) == 1 [once]], [#num(D.runs.at(1)) times]),
    [worked out anew every time], count-box(w: 20mm, h: 5.4mm), count-box(w: 20mm, h: 5.4mm),
    [translated once, then kept], count-box(w: 20mm, h: 5.4mm), count-box(w: 20mm, h: 5.4mm)))
  #v(-0.4mm)
  #near("b", m: 1)[Translating is less work if the old instruction comes at least #count(12mm) times.]
  #near("c", m: 1)[One of the two ways is that of an interpreter. What is the other one called? #dotted()]
  #near("d", m: 2)[*The second idea.* Each picture of #D.dots.at(0) by #D.dots.at(1) dots must fill #num(D.large.at(0)) by #num(D.large.at(1)). Why is this a job for the GPU, and why are the old instructions not? #lines(2, gap: 6.3mm)]
]

#sec([Double confirm], [check yourself], note: [Colour a floor’s window when its questions are right.])
#grid(columns: (60mm, 1fr, auto), column-gutter: (4mm, 3mm), align: (left + top, left + top, left + top),
  [Add up the numbers in your boxes with a thick edge. SL: all #in-words.at(boxes("sl")) make *#num(P.box_totals.sl)*. HL: all #in-words.at(boxes("sl") + boxes("hl")) make *#num(P.box_totals.all)*.],
  windows(w: 17mm, h: 9mm, gap: 1.2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[door code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.door)]) },
    qr(width: 13.5mm)))
#v(1fr)
#next-floor(slim: true)[There, computers talk to each other.]
]

#let key = key(
  intro: [This floor has one flat, so its party is the mixed review of the whole block. The questions come from all four floors, and none says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [in one sitting])[
      + After flat \#04-01, with the pages of all four floors closed.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [Q2])[With an adapter, two thumbs can do this on an old console, too. Then the hero of one old adventure game dashes through its rooms, and even through locked doors. Makers do sell old games again with an emulator inside.],
    kp([New here], [Q1 and Q3])[An emulator must copy the limits of the old machine, too. After question 1, ask for the byte of a step of three dots to the left. Before question 3, let the class vote: is a faster chip better for an old game?]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ])] }),
)
