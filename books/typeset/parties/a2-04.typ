// The problem set of Level 4 in Blk 2 (A2.4): two pages for the learner and a key plan for the teacher. Its plan is
// blueprint/parties/a2-04.json, and the numbers come from code/make_a2_04_party_data.py (model: code/one_evening.py).
// The false message is told, never shown: no words of it, no address, no name of a bank.
// A booklet imports this file and places `pages` and `key`.
#import "../network.typ": *
#import "../flat.typ": *
#let (P, title-block, Q, party-pages, windows, qr, next-floor, key, kp) = party("A2.4")
#let D = json("../gen/a2-04-party.json")
#let c = P.colour
// what the sentences of the page say in words
#assert(D.log.len() == 6 and D.noticed.len() == 2 and D.gone == 10 and D.many == 20, message: "a number that a sentence spells out has changed")
#let in-words = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")
#let boxes(key) = P.questions.fold(0, (n, x) => n + x.boxes.at(key))
#let num(n) = { let s = str(n); if s.len() > 3 { s.slice(0, -3) + "," + s.slice(-3) } else { s } }
#let dotted(w: 1fr) = box(width: w, height: 4.1mm, baseline: 24%, stroke: (bottom: (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))))
#let grey-lines = (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none })
#let num-box = count-box(w: 15mm, h: 5.5mm)
// both pages are full, so the parts stand a little closer together than in a flat
#let near(l, body, m: none) = block(above: 0.54em, below: 0.42em, width: 100%, part(l, body, m: m))

// ---------- the evening: a block with the same message in every lit window, and one of the phones ----------
#let at(x, y, body) = place(top + left, dx: x * 1mm, dy: y * 1mm, body)
#let bubble(x, y) = {
  at(x, y, rect(width: 3.4mm, height: 2.2mm, radius: 0.5mm, fill: white, stroke: 0.4pt + ink))
  at(x + 0.6, y + 2.1, polygon(fill: white, stroke: 0.4pt + ink, (0mm, 0mm), (0mm, 1mm), (1.1mm, 0mm)))
  at(x + 0.75, y + 1.9, line(length: 0.9mm, stroke: 0.7pt + white))
  for (k, l) in (2.1, 1.4).enumerate() { at(x + 0.65, y + 0.7 + k * 0.75, line(length: l * 1mm, stroke: 0.5pt + ink)) }
}
#let evening(w: 66, h: 36.6) = box(width: w * 1mm, height: h * 1mm, clip: true, radius: 2pt, fill: ink, {
  // the block: an end wall with its number, five storeys of windows and the void deck
  let (x, top, n, storey) = (3, 3.6, 4, 5.9)
  at(x, top, rect(width: 31mm, height: (h - top) * 1mm, fill: wall))
  at(x, top, rect(width: 6.6mm, height: (h - top) * 1mm, fill: c.main))
  at(x, top + 1.4, box(width: 6.6mm, align(center, cond([14], weight: 700, size: 10pt, track: 0em, fill: ink))))
  for row in range(5) {
    let y = top + 1.5 + row * storey
    for i in range(n) {
      let on = not (2, 7, 12, 17).contains(row * n + i)
      at(x + 7.9 + i * 5.8, y, rect(width: 4.6mm, height: 3.6mm, fill: if on { lit } else { soft-ink }, stroke: 0.4pt + ink))
      if on { bubble(x + 8.5 + i * 5.8, y + 0.4) }
    }
    at(x + 6.6, y + 4.1, line(length: 24.4mm, stroke: 0.6pt + concrete))
  }
  at(x + 6.6, top + 1.5 + 5 * storey - 1.2, rect(width: 24.4mm, height: 8mm, fill: ink))
  for i in range(n + 1) { at(x + 7.2 + i * 5.8, top + 1.5 + 5 * storey - 1.2, rect(width: 0.9mm, height: 8mm, fill: concrete)) }
  // the phone: the thread of the bank, without a word of it
  let (px, py, pw) = (37, 2.2, 26)
  at(px, py, rect(width: pw * 1mm, height: 50mm, radius: 3mm, fill: ink, stroke: 1pt + wall))
  at(px + 1.2, py + 1.3, rect(width: (pw - 2.4) * 1mm, height: 50mm, radius: 2mm, fill: white))
  at(px + 1.2, py + 1.3, rect(width: (pw - 2.4) * 1mm, height: 5.4mm, radius: (top: 2mm), fill: c.tint))
  at(px + 1.2, py + 1.3, box(width: (pw - 2.4) * 1mm, height: 5.4mm, align(center + horizon, cond([the bank], weight: 700, size: 8.6pt, track: 0em))))
  for (i, (day, long)) in ((("Mon 9:12", (15, 9)), ("Wed 18:40", (14, 11)), ("Thu 20:00", (15, 10)))).enumerate() {
    let y = py + 7.3 + i * 9.1
    at(px + 2.8, y, cond(day, weight: 500, size: 6.8pt, fill: soft-ink, track: 0em))
    at(px + 2.8, y + 2.7, rect(width: 19.4mm, height: 5.4mm, radius: 1.1mm, fill: pale, stroke: 0.6pt + ink))
    for (k, l) in long.enumerate() { at(px + 4.4, y + 4.4 + k * 1.9, line(length: l * 1mm, stroke: 1pt + concrete)) }
  }
})

#let pages = party-pages[
#title-block()
#v(0.4mm)
#grid(columns: (1fr, 66mm), column-gutter: 6mm, align: (left + horizon, right + horizon),
  [*On Thursday at eight in the evening, thousands of phones get the same text message.* Where the sender’s number usually stands, it shows the name of a bank. On each phone it stands right under the bank’s real messages. It says that there is a problem with the account, and its link opens a page that looks like the bank’s. Some people type in their password there. The bank, the telephone company and all numbers are made up. The questions come from Level 4.],
  evening())

#Q(1)[
  #near("a", m: 2)[Your phone puts the false message under the bank’s real ones. What does it go by, and why is that no proof of who sent it? #dotted() #linebreak() #dotted()]
  #near("b", m: 1)[Suppose that the bank signs each of its messages. The key that makes the signature is #blank(w: 38mm) and the key that checks it is #blank(w: 38mm)#h(1pt).]
  #near("c", m: 1)[Strangers can sign as well, with keys of their own. A phone checks their message as if it came from the bank. What comes out, and why? #dotted()]
]

#Q(2)[
  After this evening, the telephone company checks every text message by a list of rules, from the top. A register says which name belongs to whom. The bank is on it, and a small bakery is not.
  #near("a", m: 3)[For each message, write the number of the rule that decides, and what happens.]
  #block(above: 0.8em, below: 0.7em, { set text(size: 9.2pt); set par(leading: 0.42em); grid(columns: (69mm, 1fr), column-gutter: 4mm, align: left + top,
    table(columns: (8mm, 1fr, 20mm), rows: (4.9mm,) + (8.5mm,) * 4, align: (x, y) => (if x == 0 { center } else { left }) + horizon, inset: (x: 3pt, y: 1.6pt), stroke: grey-lines,
      ..thead([rule], [the message shows], [the company]),
      [*1*], [a registered name, sent by its owner], [delivers it],
      [*2*], [a name in place \ of a number], [delivers it, and warns],
      [*3*], [a number with #D.many or more reports today], [stops it],
      [*4*], [anything else], [delivers it]),
    table(columns: (6mm, 1fr, 11mm, 20mm), rows: (4.9mm,) + (6.8mm,) * 5, align: (x, y) => (if x == 2 { center } else { left }) + horizon, inset: (x: 3pt, y: 1.6pt), stroke: grey-lines,
      ..thead([], [the message shows], [rule], [what happens]),
      [*A*], [“the bank”, sent by the bank], count-box(w: 9mm, h: 5.2mm), [],
      [*B*], [“the bank”, sent by a stranger], count-box(w: 9mm, h: 5.2mm), [],
      [*C*], [“the bakery”, sent by the bakery], count-box(w: 9mm, h: 5.2mm), [],
      [*D*], [a number with #D.reports reports today], count-box(w: 9mm, h: 5.2mm), [],
      [*E*], [a friend’s number: “Supper?”], count-box(w: 9mm, h: 5.2mm), [])) })
  #near("b", m: 1)[Which honest sender does the list hurt, and what can this sender do? #dotted()]
  #near("c", m: 1)[A stranger sends to #num(D.phones) phones at once, from a new number. What does the list do, and why? #linebreak() #dotted()]
]

#Q(3)[
  The false page has a valid certificate for its own name: the bank’s name and one more word.
  #near("a", m: 2)[#h(-1.05mm)#box(width: 100%, baseline: 100% - 3.4mm, table(columns: (1fr, 15mm, 17mm), rows: (4.9mm,) + (5.5mm,) * 5, align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3pt, y: 1.6pt), stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }),
    [Can this happen on that evening?], cond([can], weight: 700, size: 8.4pt, track: 0em), cond([cannot], weight: 700, size: 8.4pt, track: 0em),
    [Somebody on the same Wi-Fi reads what you type into the page.], tick-box, tick-box,
    [The people behind the page read what you type into it.], tick-box, tick-box,
    [Your browser sees from the certificate that this is not your bank.], tick-box, tick-box,
    [A firewall that goes by addresses and ports notices that the page is false.], tick-box, tick-box,
    [The authority that signed the certificate has kept to all its rules.], tick-box, tick-box))]
  #near("b", m: 2)[The browser shows a lock. What does it promise, and what not? #dotted() #linebreak() #dotted()]
]
// help stands at the foot of the page, across from the line that leads on
#v(1fr)
#block(width: 100%, above: 0.3em, below: 0pt, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 9pt, y: 2.9pt))[#cond([IF THIS HAPPENS TO YOU], weight: 700, size: 7.6pt, track: 0.07em) #h(5pt) #text(size: 9.4pt)[Call your bank at once. In Singapore, the helpline 1799 is open day and night.]]
#page-end()

#Q(4)[
  Browsers keep a block list of false pages. The false page gets onto it #D.listed hours after the first message. In each hour #D.rate people follow the link, and after #D.hours hours nobody does any more.
  #near("a", m: 1)[How many people reach the page? #num-box #h(4mm) How many does the list save? #num-box]
  #near("b", m: 1)[Next time, the page gets a new name every #D.change hours, and the old name leads nowhere. Each name needs #D.listed hours to get onto the list. How many people does the list save now? #num-box]
  #near("c", m: 1)[What would an allow list for all pages mean for you? #dotted()]
  #near("d", m: 1)[For your bank alone, an allow list with one line works well. How do you open its page then? #linebreak() #dotted()]
]

#Q(5)[
  The bank’s app talks to its server over HTTPS. A firewall stands in front of the server.
  #near("a", m: 2)[*Explain* why this firewall could not stop the false messages. #dotted() #linebreak() #dotted()]
  #near("b", m: 3)[*Describe* how HTTPS makes sure that only the bank’s server can read the password. #dotted() #linebreak() #dotted() #linebreak() #dotted()]
  #near("c", m: 3)[From now on, no message of the bank has a link in it. *Evaluate* this decision. #dotted() #linebreak() #dotted() #linebreak() #dotted()]
]

#Q(6)[
  #grid(columns: (68mm, 1fr), column-gutter: 5mm, align: left + top,
    { set text(size: 9.2pt); table(columns: (12mm, 1fr), rows: (4.9mm,) + (5.2mm,) * 6, align: left + horizon, inset: (x: 3pt, y: 1.6pt), stroke: grey-lines,
        table.cell(colspan: 2, fill: pale, cond([the bank’s log of one account on that evening], weight: 700, size: 7.6pt, track: 0.03em)),
        ..D.log.zip((
          [login, customer’s phone],
          [login abroad, password right at once],
          [code sent to the customer’s phone],
          [right code typed in abroad],
          [second phone added to the account],
          [\$#num(D.amount) leave the account])).map(((t, x)) => (mono(size: 8.4pt, t), x)).flatten()) },
    {
      near("a", m: 1)[Did somebody guess the password? Which line tells you? #dotted()]
      near("b", m: 1)[How did the code get abroad so quickly? #linebreak() #dotted()]
      near("c", m: 1)[Which two lines together should have warned the bank, and why? #dotted()]
    })
  #near("d", m: 1)[Name this attack. #blank(w: 21mm) Circle what was lost first: confidentiality, integrity, availability.]
]

#Q(7)[
  The bank thinks about three changes. Today a cheated customer’s money is gone in ten minutes.
  #v(-0.3em)
  #table(columns: (22mm, 1fr), rows: 5.3mm, align: left + horizon, inset: (x: 3pt, y: 1.6pt), stroke: (x, y) => (bottom: 0.6pt + rule-grey, top: if y == 0 { 0.6pt + rule-grey } else { none }),
    [*the wait*], [A new phone on an account can move money only after #D.noticed.at(1).at(0) hours.],
    [*the key*], [A key in the phone replaces the password, and answers only to the bank’s address.],
    [*the button*], [With it, customers lock their own account at once.])
  #near("a", m: 1)[Of #D.cheated cheated customers, #D.noticed.at(0).at(1) notice it within #D.noticed.at(0).at(0) hours and #D.noticed.at(1).at(1) within #D.noticed.at(1).at(0). How many can the wait and the button save together? #num-box And if the wait were only #D.noticed.at(0).at(0) hours? #num-box]
  #near("b", m: 1)[Which honest customers pay for the wait, and with what? #dotted()]
  #near("c", m: 1)[Which change makes the false page useless, and why? #dotted()]
  #near("d", m: 1)[With this change, does the bank still need the wait? Why? #dotted()]
]

#block(above: 0.9em, below: 0pt, grid(columns: (1fr, auto, auto), column-gutter: (5mm, 5mm), align: (left + top, left + bottom, left + bottom),
  {
    sec([Double confirm], [check yourself])
    [Add up the numbers in your boxes with a thick edge. SL: all #in-words.at(boxes("sl")) make *#P.box_totals.sl*. HL: all #in-words.at(boxes("sl") + boxes("hl")) make *#P.box_totals.all*.]
  },
  windows(w: 13mm, h: 6.8mm, gap: 1.2mm),
  grid(columns: (auto, 13.5mm), column-gutter: 2mm, align: (right + top, left + top),
    { set par(leading: 0.4em); site-page(P.code, text(size: 7.8pt)[code \ #text(font: "Fira Mono", weight: 700, size: 8.2pt, P.code)]) },
    qr(width: 13.5mm))))
#v(1fr)
#next-floor(slim: true)[There, every fact gets a home of its own.]
]

#let key = key(
  intro: [The mixed review of Level 4. No question says which flat it is from.],
  notes: grid(columns: (1fr, 1.2fr, 1.2fr), column-gutter: 7mm, align: left + top,
    kp([Run it], [with care])[
      + Say first: whoever was cheated is not stupid. Somebody in the room may know such an evening from home.
      + Learners add up their boxes before any marking.
    ],
    kp([For real], [December 2021])[False messages stood in the same thread as the real ones of a bank in Singapore, and 790 customers lost 13.7 million dollars. Since 31 January 2023, a name that is not on Singapore’s register of senders is shown as “Likely-SCAM”.],
    kp([New here], [Q2 and Q6])[A list names what is known. What is not on it is only unknown: who writes from a new number? And a code that came to the right phone is safe only until somebody types it into a page. Whose page is it?]),
  foot: block(width: 100%, above: 0pt, { set par(leading: 0.42em); text(size: 7.8pt, fill: soft-ink)[*Sources for the facts.* #P.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ])] }),
)
