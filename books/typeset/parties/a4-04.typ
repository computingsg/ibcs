// The problem set of Level 4 in Blk 4 (A4.4, for SL and HL): two pages for the learner and a key plan for the teacher. Its plan
// is blueprint/parties/a4-04.json, and the sentence and the numbers come from code/make_a4_04_party_data.py (model:
// code/glasses_that_write.py). Nobody's way of speaking is wrong: where a word is lost, the glasses lost it, and never a guest.
// A booklet imports this file and places `pages` and `key`.
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A4.4")
#let D = json("../gen/a4-04-party.json")
#let c = P.colour
#assert(D.guests.len() == 3 and D.lunches.len() == 3 and D.written == "CAN" and D.order.map(x => x.first()) == ("No", "prawns", "for", "me"), message: "something that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
#let dotted(w: 1fr) = box(width: w, height: 5.8mm, baseline: 22%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let near(l, body, m: none) = block(above: 0.56em, below: 0.44em, width: 100%, part(l, body, m: m))
#let tick = count-box.with(w: 13mm, h: 5.4mm)

// ---------- what Grandfather sees: a pair of glasses, three guests, and the word that the glasses write under each ----------
#let guest(x, name, hair) = {
  let at(dx, dy, body) = place(top + left, dx: (x + dx) * 1mm, dy: dy * 1mm, body)
  // shoulders, then hair behind the face: it tells the three apart, also without colour. All mouths are alike, so that no face tells an answer
  at(-8, 17.6, block(width: 16mm, height: 10.4mm, clip: true, rect(width: 16mm, height: 20mm, radius: 6.4mm, fill: c.tint, stroke: 0.9pt + ink)))
  if hair == "bun" { at(-2, 1.9, circle(radius: 2mm, fill: ink)); at(-4.9, 5, circle(radius: 4.9mm, fill: ink)) }
  if hair == "short" { at(-4.5, 4.9, rect(width: 9mm, height: 7.4mm, radius: (top: 4.4mm, bottom: 0.8mm), fill: ink)) }
  if hair == "curls" { for a in ((-5.4, 9), (-5.6, 6.6), (-4.4, 4.4), (-2.3, 3.2), (-0.2, 3.1), (1.7, 4.4), (2.9, 6.6), (2.7, 9)) { at(a.at(0), a.at(1), circle(radius: 1.4mm, fill: ink)) } }
  at(-3.9, 7.2, ellipse(width: 7.8mm, height: 9.4mm, fill: white, stroke: 0.9pt + ink))
  at(-1.9, 11, circle(radius: 0.42mm, fill: ink)); at(1.06, 11, circle(radius: 0.42mm, fill: ink))
  at(-1.3, 13.6, curve(stroke: 0.7pt + ink, curve.move((0mm, 0mm)), curve.quad((1.3mm, 0.5mm), (2.6mm, 0mm))))
  // the word, as in a film
  at(-8, 22.4, box(width: 16mm, height: 5.4mm, fill: ink, radius: 0.6mm, align(center + horizon, mono(size: 10pt, weight: 700, fill: white, D.written))))
  at(-12, 29, box(width: 24mm, align(center, text(size: 8pt, fill: ink, name))))
}
#let view = {
  let lens(x) = place(top + left, dx: x * 1mm, dy: 0mm, rect(width: 46mm, height: 34mm, radius: (top: 5mm, bottom: 11mm), fill: white, stroke: 2.4pt + ink))
  box(width: 108mm, height: 35mm, {
    place(top + left, dx: 0.2mm, dy: 4.6mm, line(length: 5.4mm, angle: 14deg, stroke: 2.4pt + ink))
    place(top + left, dx: 107.8mm, dy: 4.6mm, line(length: 5.4mm, angle: 166deg, stroke: 2.4pt + ink))
    place(top + left, dx: 51mm, dy: 10mm, curve(stroke: 2.4pt + ink, curve.move((0mm, 2mm)), curve.quad((3mm, -3mm), (6mm, 2mm))))
    lens(5); lens(57)
    let names = D.guests.map(g => g.first())
    guest(17.6, names.at(0), "bun"); guest(38.4, names.at(1), "short"); guest(69.6, names.at(2), "curls")
    // on the table: a pot of soup that steams
    place(top + left, dx: 84mm, dy: 17.6mm, {
      for i in range(3) { place(top + left, dx: (1.6 + i * 3.4) * 1mm, dy: -6mm, curve(stroke: 0.8pt + soft-ink, curve.move((0mm, 5mm)), curve.cubic((1.6mm, 3.6mm), (-1.6mm, 1.8mm), (0mm, 0mm)))) }
      place(top + left, dx: -1mm, dy: 0mm, rect(width: 12mm, height: 1.5mm, radius: 0.7mm, fill: ink))
      place(top + left, dx: 0mm, dy: 1.5mm, rect(width: 10mm, height: 6.4mm, radius: (bottom: 3mm), fill: c.main, stroke: 0.9pt + ink))
    })
    place(top + left, dx: 80mm, dy: 25.6mm, line(length: 18.6mm, stroke: 0.9pt + ink))
  })
}

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 52mm), column-gutter: 5mm, align: (left + horizon, left + horizon),
  [*Your grandfather is hard of hearing.* His new glasses listen, and show him what people say as words across the view, like the subtitles of a film. They learned this from people who read the news aloud. Such glasses exist. These ones, the family and all numbers are invented. The questions come from Level 4.],
  notice([At Grandfather’s place], turn: -1deg)[One at a time, please. \ I am still reading your sister.])
#v(1mm)
#grid(columns: (108mm, 1fr), column-gutter: 7mm, align: (left + bottom, left + horizon),
  [#cond([SUNDAY, AS GRANDFATHER SEES IT], weight: 700, size: 7.6pt, track: 0.05em)#v(-0.8mm)#view],
  table(columns: (19mm, 1fr), rows: (auto,) + (7.4mm,) * 3, align: left + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
    ..thead([at the table], [what it means]),
    [*can lah*], [yes, sure],
    [*can meh?*], [really? I doubt it],
    [*can lor*], [all right, if it has to be]))

#Q(1)[
  On Sunday Grandfather asks his three guests: “Lunch here on Saturday. Can?” The picture shows what he reads. So he cooks for all of them. This is Saturday:
  #block(above: 0.5em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: (24mm, 1fr, 40mm), rows: (auto,) + (6.4mm,) * 3, align: left + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
    ..thead([guest], [on Saturday], [said on Sunday]),
    ..D.guests.map(((who, what)) => ([#who], [#what], [can #dotted()])).flatten())))
  #near("a", m: 2)[Work back: complete what each of them said on Sunday.]
  #near("b", m: 1)[Why do the glasses leave these words out? #dotted()]
  #near("c", m: 2)[Whom do the missing words hurt? Name two people, and say how. #linebreak() #dotted() #linebreak() #dotted()]
]

#Q(2)[
  #grid(columns: (1fr, 78mm), column-gutter: 6mm, align: (left + top, right + horizon),
    [The glasses also work out how sure they are of each word. The gecko adds a rule, “so that Grandfather never reads a wrong word”. Then your aunt says: “No prawns for me.”],
    block(width: 100%, stroke: 0.9pt + ink, radius: 2.4pt, inset: (x: 7pt, y: 6pt), align(left)[*The gecko’s rule.* Less than #D.limit% sure: leave the word out.]))
  #block(above: 0.6em, below: 0.55em, width: 100%, pad(left: 6mm, table(columns: (44mm,) + (20mm,) * D.order.len(), rows: 5.6mm, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
    [your aunt says], ..D.order.map(x => [*#x.first()*]),
    [the glasses are sure, in %], ..D.order.map(x => [#x.last()]))))
  #near("a", m: 1)[What does Grandfather read now? #dotted()]
  #near("b", m: 1)[Why does he not ask her again? #dotted()]
  #near("c", m: 1)[Write the rule again, so that he asks at the right place. #linebreak() #dotted()]
  #near("d", m: 2)[“Fewer wrong words now,” says the gecko. Whose words go missing most often, and why? #linebreak() #dotted() #linebreak() #dotted()]
]
#page-end()

#Q(3)[
  #grid(columns: (1fr, 98mm), column-gutter: 6mm, align: (left + top, right + top),
    [A helper from the firm that makes the glasses sits at lunch and counts your grandmother’s words. In all these weeks nobody changes the program.],
    table(columns: (16mm, 26mm, 28mm, 28mm), rows: (auto,) + (6.8mm,) * 3, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 4pt, y: 2pt), stroke: grey-lines,
      ..thead([lunch], [words she says], [right on the glasses], [right in every 100]),
      ..D.lunches.map(((week, said, right)) => ([week #week], [#said], [#right], tick())).flatten()))
  #near("a", m: 2)[Fill in the last column.]
  #near("b", m: 1)[“The glasses get better and better,” says the firm. What has really changed? #linebreak() #dotted()]
  #near("c", m: 1)[In week #D.lunches.last().first(), Grandfather gets #tick() fewer right words from her than in week #D.lunches.first().first().]
  #near("d", m: 1)[Your grandmother, or the glasses: who should change? Give a reason. #linebreak() #dotted()]
]

#Q(4)[
  At the first lunch everybody said yes: the glasses may write what we say. They kept nothing. In May the firm writes: “NEW! Your glasses keep every word for a year. Ask them who said what.”
  #near("a", m: 2)[Suppose they had done so from the beginning. Which word would they have kept from your uncle on that Sunday? Why is this worse than nothing? #linebreak() #dotted() #linebreak() #dotted()]
  #near("b", m: 1)[Does the yes of the first lunch cover this, too? Why? #dotted()]
  #near("c", m: 2)[Grandfather likes it: he forgets what the doctor says. Help him in two ways that keep less. #linebreak() #dotted() #linebreak() #dotted()]
]

#Q(5)[
  From 2027, pupils of public schools in New South Wales, Australia, may not use smart glasses, because somebody could be recorded without knowing it. Your school has the same rule. A new pupil is hard of hearing and asks to wear glasses like Grandfather’s in class.
  #near("a", m: 2)[*Outline* one reason why the glasses may get more words wrong in class than at lunch. #linebreak() #dotted() #linebreak() #dotted()]
  #near("b", m: 6)[*Discuss* whether the school should allow them. End with a rule that you would write. #lines(7, gap: 6.4mm)]
]

#block(above: 1.15em, below: 0pt, grid(columns: (1fr, auto, auto), column-gutter: (6mm, 8mm), align: (left + top, left + bottom, left + bottom),
  {
    sec([Double confirm], [check yourself])
    [Add up the numbers in your boxes with a thick edge. \ SL and HL: all #in-words.at(P.questions.fold(0, (n, x) => n + x.boxes.sl)) make *#P.box_totals.all*.]
  },
  windows(w: 14mm, h: 7.4mm, gap: 3mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm))))
#v(1fr)
#next-floor(slim: true)[There, the thinking is yours.]
]

#let key = key(
  intro: [The mixed review of Level 4. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.3fr, 1.1fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [with care])[
      + Say the three answers aloud first, each with its tune. Nobody’s way of speaking is wrong.
      + Somebody in the room may be hard of hearing. They need not speak for others.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [here and far away])[A speech laboratory here built a program that writes down Singlish, with about 90% right. In a study in the United States, 28 of 30 people said that they speak differently with a voice program. Do you? New South Wales, in Australia, bans smart glasses at public schools from 2027, and decides one by one on pupils with a disability.],
    kp([New here], [Q2 and Q4])[Before question 2, let the class vote: is a text better when it has fewer wrong words? Vote again afterwards. \ In question 4, ask who would believe a word only because it is written down.]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ])] }),
)
