// Blk 2 #04-04: encryption and digital certificates. Its plan is blueprint/maps/a2-0404.json. The flat has no code.
// The numbers that close and open come from code/two_keys.py, and code/make_a2_0404_data.py writes what the pages print.
// Places to write are left empty here, and answers are not kept here.
// network.typ comes first: it also brings the theme, and the kit of a flat has its own `part`
#import "../network.typ": *
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("A2.4.4", compact: true)
#let D = json("../gen/a2-0404.json")
#let c = F.colour
#let W = D.worked

#let ha(x) = hand(size: 9.8pt, if type(x) == content { x } else { str(x) })
#let site(x, size: 8.4pt) = box(text(size: size, x))          // the address of a site, never cut at the end of a line
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left, others: center, size: 9.3pt, rule: none) = { set text(size: size); table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { others }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows) }
#let caption(body) = block(below: 0.4em, cond(upper(body), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em))
// a line to write on, as far as the line of text goes
#let rest = box(width: 1fr, height: 6mm, baseline: 22%, stroke: (bottom: 0.7pt + ink))
#let pick(body) = box[#tick-box #h(1.2mm)#body]
#let either(a, b, w: 22mm) = box(width: 2 * w, grid(columns: (w, w), align: left + horizon, pick(a), pick(b)))
#let cell(w: 12mm) = box(width: w, height: 6mm, stroke: 0.7pt + ink, radius: 1.2pt, fill: white)   // a box for one number

// ---------- a card on the board: a pen name, and the number that everybody may know ----------
#let card(n, turn: 0deg, w: 47mm) = rotate(turn, box(width: w, height: 27mm, {
  place(top + left, rect(width: w, height: 27mm, radius: 1mm, fill: white, stroke: 1pt + ink))
  place(top + left, dx: w / 2 - 1mm, dy: -1.1mm, circle(radius: 1mm, fill: ink))
  place(top + left, dy: 3.2mm, box(width: w, align(center, cond([THIRD UMBRELLA], weight: 700, size: 8.8pt, track: 0.07em))))
  place(top + left, dy: 8.6mm, box(width: w, align(center, hand(size: 9.2pt)[To write to me, take])))
  nk-shape("round-key", 11mm, 18.2mm, c, u: 1.15mm)
  place(top + left, dx: 18mm, dy: 14.2mm, box(width: w - 19mm, height: 8mm, align(left + horizon, text(size: 17pt, weight: 800, fill: c.deep)[times #n])))
}))
// ---------- a note on the board, with the organizer’s stamp or a stranger’s ----------
#let stamped(hour, mark) = box(width: 100%, height: 16mm, {
  place(top + left, rect(width: 100%, height: 16mm, radius: 1mm, fill: white, stroke: 0.9pt + ink))
  place(top + left, dx: 3mm, dy: 2.4mm, box(width: 32mm, { set par(leading: 0.5em); hand(size: 9.4pt)[The last evening begins at #hour.] }))
  place(top + right, dx: -2.6mm, dy: 1.5mm, circle(radius: 6.5mm, fill: c.tint, stroke: 1.3pt + c.deep))
  place(top + right, dx: -3.7mm, dy: 2.6mm, circle(radius: 5.4mm, stroke: (paint: c.deep, thickness: 0.7pt, dash: (1.6pt, 1.4pt))))
  place(top + right, dx: -2.6mm, dy: 1.5mm, box(width: 13mm, height: 13mm, align(center + horizon, text(size: 13pt, weight: 800, fill: ink, str(mark)))))
})

#assert(D.M == 31 and D.players == 31 and D.card == "Third Umbrella" and W.word.join() == "LIFT" and W.public == 7 and W.private == 9 and W.one == 5, message: "the worked example: LIFT, 5, and 7 and 9")
#assert(W.closed == (22, 1, 11, 16) and W.again == (30, 7, 15, 19) and D.yours == "HI", message: "the worked example: its numbers")
#assert(D.q1 == (who: "Paper Crane", public: 3, private: 21, close: "BUS", open: (29, 15, 11)) and D.q3 == (who: "Lost Left Slipper", public: 11, private: 17, closed: (8, 6, 4, 3)), message: "questions 1 and 3: two other pairs")
#assert(D.q4.bits == 64 and D.q4.speed == 40 and D.q4.rest == 24 and D.q4.more == 128 and D.q5 == (cards: 40, minutes: 1, seconds: 5), message: "questions 4 and 5")
#assert(D.q6.public == 5 and D.q6.private == 25 and D.q6.sample == (hour: 6, product: 150, stamp: 26, check: 130) and D.q6.notes.len() == 3 and D.q7.says == 4, message: "questions 6 and 7")
#assert(D.q8.today == "4 May 2027" and D.q8.rows.len() == 5 and D.q10 == (days: 60, every: (60, 30, 1), out: 45, lost: 20) and D.door.life == (398, 47), message: "questions 8 and 10, and door 1")

#let pages = flat-pages[
#opener(
  before: (("A2.1.4", [HTTPS]), ("A2.1.1", [a locked pouch]), ("A1.2.2", [ASCII])),
  story: [The site has a lab for ciphers, in lesson A2.4.4.],
  side: {
    v(7mm)
    align(center, card(W.public, turn: -1.2deg))
  },
  agak: [*Angel and Mortal* is a game for a month: each player is the secret angel of somebody, the *mortal*, and sends notes and gifts under a pen name.
    #v(0.4mm)
    In week 4, somebody reads the notes on the table. “Then we lock them,” says Paper Crane. “I add a secret number to each letter, and you take it away again.” But how do you tell your number to a player whom you have never met? A note with the number on it can be read like any other note. The next evening a card hangs on the board. Everybody can read it.
    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 5pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[The worked example settles them.]
      v(-0.4mm)
      grid(columns: 1fr, row-gutter: 1.1mm,
        [(a) Everybody can read the #W.public. Can everybody open the notes now? #rest],
        [(b) What has to stay secret, and who knows it? #rest])
      v(0.8mm)
    })])

#sec([Like this], [one word, closed with one key and with two])
#grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
  {
    let row(label, values, strong-row: false) = (label,) + values.map(v => if strong-row { text(weight: 800, str(v)) } else { str(v) })
    let shade(cells) = cells.map(x => table.cell(fill: c.tint, x))
    ruled((57mm,) + (12.6mm,) * 4, ([],) + W.word.map(x => text(size: 11pt, x)),
      row([the letters as numbers], W.plain)
      + row([*One key, #W.one.* Close: add #W.one], W.added) + row([Open: take #W.one away], W.plain)
      + row([*Two keys, #W.public and #W.private.* Close: times #W.public], W.product)
      + shade(row([#h(3mm) remainder after dividing by #D.M], W.closed, strong-row: true))
      + row([Open: times #W.private], W.back) + shade(row([#h(3mm) remainder after dividing by #D.M], W.plain, strong-row: true)), row-h: 5.5mm)
  },
  {
    set text(size: 9.4pt)
    set par(leading: 0.55em)
    [Each letter is a number: A is 1, and Z is 26. With two keys you divide by #D.M and keep only the remainder: #W.product.at(0) is 2 × #D.M and #W.closed.at(0) more, so #W.closed.at(0) stays.]
    parbreak()
    [*Why #W.private?* #W.public × #W.private = 63, and that is 2 × #D.M and 1 more. So one undoes what the other has done. Somebody who uses the #W.public again gets #W.again.slice(0, 3).map(str).join(", ") and #W.again.at(3), and that is no word.]
  })
#align(center, block(above: 1.1em, below: 0.4em, locks(("round-key", "square-key"), words: ("shuts it, and anybody may have it", "opens it, and only one has it"))))
#v(-2mm)
#block(width: 100%, above: 0.9em, below: 0.6em)[*The same in a network.* To close is to *encrypt*, and to open is to *decrypt*. The word is the *plaintext*, and what goes round is the *ciphertext*. With one key that closes and opens, it is *symmetric encryption*. With two keys that belong together, it is *asymmetric encryption*: the *public key* may hang on every board, and the *private key* never leaves its owner.]
#block(width: 100%, above: 1em, below: 0.6em)[Our lock is a toy, because a pencil finds the #W.private from the #W.public. Real pairs of keys use other sums and very long numbers, and nobody knows a way to get from the public key to the private key in a useful time.]
#tint-note([Your turn])[Close #D.yours for Third Umbrella: #h(1mm) #cell() #cell() #h(1fr) Open it again, as Third Umbrella does: #h(1mm) #cell() #cell() #h(1fr)]

#page-end()
#sec([Die die must know], [three sentences for the whole flat])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [A pair.], [What one key of a pair has closed, only the other one opens.]),
    (2, [One key for both.], [Before they can use it, two people need a safe way to share it.]),
    (3, [Two keys are slow.], [Sums with very long numbers take a computer much more time.]),
  ).map(((n, a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.9em, below: 0.7em, stroke: 0.8pt + ink, radius: 3pt, inset: (x: 6pt, top: 5pt, bottom: 4pt), {
  grid(columns: (1fr,) * 26, align: center + horizon, row-gutter: 1mm,
    ..range(26).map(i => text(size: 8.6pt, weight: 800, fill: c.deep, str.from-unicode(65 + i))), ..range(26).map(i => text(size: 8.4pt, str(i + 1))))
  v(-1.2mm)
  line(length: 100%, stroke: 0.5pt + rule-grey)
  v(-1.2mm)
  grid(columns: (1fr,) * 20, align: center + horizon, ..D.strip.map(x => text(size: 8.4pt, str(x))))
  v(-1.2mm)
  text(size: 8.6pt, fill: soft-ink)[The second line holds the multiples of #D.M. To get a remainder, take away the largest one that fits: #W.product.at(3) − 124 = #W.closed.at(3).]
})

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  The card of #D.q1.who says #D.q1.public. The number that belongs to it is #D.q1.private, and only #D.q1.who knows it.
  #let work(heads, rows) = { set text(size: 9.3pt); table(columns: (auto,) + (11.6mm,) * 3, rows: 6.4mm, align: (x, y) => (if x == 0 { right } else { center }) + horizon, inset: (x: 3.4pt, y: 1pt), stroke: (x, y) => if x > 0 { 0.7pt + ink } else { none },
    [], ..heads, ..rows.map(r => (r, [], [], [])).flatten()) }
  #grid(columns: (1fr, 1fr), column-gutter: 6mm, align: left + top,
    part("a", m: 2)[Close the word #D.q1.close for #D.q1.who.
      #work(D.q1.close.clusters().map(x => text(size: 11pt, weight: 800, x)), ([as a number], [times #D.q1.public], [the remainder]))],
    part("b", m: 2)[#D.q1.who gets a word. Open it.
      #work(D.q1.open.map(x => text(weight: 800, str(x))), ([times #D.q1.private], [the remainder], [the letter]))])
]
#Q(2, parts: true)[
  All #D.players players want to write to each other so that nobody else can read the notes. *Way 1:* a secret number for every two players. *Way 2:* a public and a private number for each player.
  #part("a", m: 2)[Way 1: how many numbers are there in all, and how many must each player keep secret? \ #blank(w: 20mm) in all, and each player keeps #blank(w: 20mm) secret.]
  #part("b", m: 1)[And way 2? #h(3mm) #blank(w: 20mm) in all, and each player keeps #blank(w: 20mm) secret.]
  #part("c", m: 1)[One more player joins. How many numbers must be handed over in secret? \ Way 1: #blank(w: 20mm) #h(10mm) Way 2: #blank(w: 20mm)]
]
#Q(3, parts: true)[
  #D.q3.who has a pair too: the public #D.q3.public and the private #D.q3.private. A note shall go to Third Umbrella. So #D.q3.who closes LIFT with the #D.q3.public, and #D.q3.closed.slice(0, 3).map(str).join(", ") and #D.q3.closed.at(3) come out.
  #part("a", m: 1)[Third Umbrella opens the note with the #W.private. What comes out, and is it a word? \ #range(4).map(_ => cell(w: 11mm)).join(h(1.2mm)) #h(3mm) #rest]
  #part("b", m: 1)[Which number opens this note, and who knows that number? #rest]
  #part("c", m: 1)[Mend the habit: to write to somebody in secret, close the note with #rest]
  #part("d", m: 1)[Why does #D.q3.who not simply ask Third Umbrella for the #W.private? #rest #ln(1)]
]
#sec([Jio a friend], [lock a word for somebody])
Each of you takes a pair: #D.jio.map(((a, b)) => [#a and #b]).join([, ], last: [ or ]). Say your public number aloud. Send each other a word of four letters, closed. Who reads it first? Then find the number that belongs to 10: #blank(w: 14mm)

#page-end()
#land(2)
#Q(4, parts: true)[
  Somebody has found a closed word, #W.closed.slice(0, 3).map(str).join(", ") and #W.closed.at(3), and knows how the club closes its notes. Only the private number is missing.
  #part("a", m: 1)[They try 1, then 2, then 3, and so on. What is the last number that is worth a try? #blank(w: 16mm)]
  #part("b", m: 2)[A key for symmetric encryption has #D.q4.bits bits, so there are 2#super[#D.q4.bits] such keys. Say a computer tries 2#super[#D.q4.speed] of them in a second. (2#super[#D.q4.rest] is about #D.q4.millions million, and a day has #D.q4.day seconds.) \ Days for all of them: #blank(w: 24mm) #h(8mm) Days for a key with one bit more: #blank(w: 24mm)]
  #part("c", m: 1)[“A key of #D.q4.more bits takes twice as long as a key of #D.q4.bits.” Is that so? Say why. #rest #ln(1)]
  #part("d", m: 1)[“Then let us keep secret how we close our notes.” Why is this a bad plan for a club? #rest #ln(1)]
]
#Q(5, parts: true)[
  Paper Crane has a long message for Third Umbrella, #D.q5.cards cards. The two have never met. To close a card by multiplying takes #D.q5.minutes minute, and to close it by adding takes #D.q5.seconds seconds.
  #part("a", m: 1)[How long does it take to close all #D.q5.cards cards with the #W.public? #blank(w: 30mm)]
  #part("b", m: 1)[An idea: think of a new secret number for this message. Close one more card, with this number on it, with the #W.public, and the #D.q5.cards cards by adding it. How long does it all take? #blank(w: 30mm)]
  #part("c", m: 1)[Put the steps of Third Umbrella in order. *A:* take the new number away from every letter of the #D.q5.cards cards. *B:* open one card with the #W.private. *C:* read the new number. #h(1fr) #range(3).map(_ => cell(w: 9mm)).join([ #h(0.4mm)then#h(0.4mm) ])]
  #part("d", m: 1)[Two keys are good here because #rest \ One key is good here because #rest]
  #part("e", m: 1)[Such a number for one talk is a *session key*. Why does every message get a new one? #rest]
  #block(above: 0.6em, below: 0.4em)[#set text(size: 9.4pt); HTTPS works in the same way: two keys at the start, and then one key for the pages.]
]
#Q(6, parts: true)[
  The organizer has the public number #D.q6.public and the private number #D.q6.private. On a note the organizer stamps the hour: times #D.q6.private, and of that the remainder, as before. For #D.q6.sample.hour that is #D.q6.sample.product, so the stamp says #D.q6.sample.stamp. Everybody can check it: #D.q6.sample.stamp × #D.q6.public = #D.q6.sample.check, and the remainder is #D.q6.sample.hour again. Three notes hang on the board.
  #block(above: 0.8em, below: 0.6em, grid(columns: (1fr, 1fr, 1fr), column-gutter: 5mm, ..D.q6.notes.map(((h, m)) => stamped(h, m))))
  #part("a", m: 2)[Which of them has the organizer stamped? The note with #h(3mm) #D.q6.notes.map(((h, m)) => pick[#h]).join(h(7mm))]
  #part("b", m: 1)[Why can nobody else make the right stamp for an hour? #rest]
  #part("c", m: 1)[Somebody finds a note of last week, with a right stamp, and hangs it up again. What else should the stamp cover, so that the players notice? #rest]
  #part("d", m: 1)[In a network, such a stamp is a *digital signature*. Does it hide the hour? What is it for? #rest #ln(1)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top), [
    The next day there are two cards on the board, with the same pen name.
    #part("a", m: 1)[You believe the second card and close your note with the #D.q7.says. Who can read it? #rest #ln(1)]
  ], box(width: 74mm, height: 23mm, { place(top + left, dy: 1mm, scale(74%, reflow: true, card(W.public, turn: -1deg))); place(top + right, dy: 1mm, scale(74%, reflow: true, card(D.q7.says, turn: 1.2deg))) }))
  #part("b", m: 1)[The organizer offers to put a stamp on cards. What must the stamp cover: the name, the number, or both together? Say why. #rest #ln(1)]
  #part("c", m: 2)[In a network, a *digital certificate* says: this public key belongs to this name. A *certificate authority (CA)* has signed it. Write the words of the network. \ #grid(columns: (1fr, 1fr), column-gutter: 6mm, row-gutter: 0.5mm, [the stamped card: #rest], [the organizer: #rest], [the #W.public: #rest], [the #W.private: #rest])]
  #part("d", m: 1)[You know your organizer. How does a browser know which authorities it may trust? #rest #ln(1)]
]
#Q(8, parts: true)[
  #grid(columns: (1fr, auto), column-gutter: 5mm, align: (left + top, right + top), [
    It is #D.q8.today. A browser opens five sites, and each site shows its certificate. The first certificate looks like this.

    An authority can also call a certificate back before its last day. The browser hears of it from the authority, because the certificate itself still looks the same. On #D.q8.called_back.at(1) this happened to #site(size: 10.2pt, D.q8.called_back.at(0)).
  ], certificate(D.q8.certificate, u: 0.86mm))
  #part("a", m: 3)[For each site: does the browser go on, or does it warn? If it warns, write why.
    #ruled((32mm, 32mm, 25mm, 32mm, 1fr), ([address in the bar], [name in the certificate], [valid], [signed by], [goes on, or warns: why?]),
      D.q8.rows.map(r => (site(size: 8.4pt, r.at(0)), site(size: 8.4pt, r.at(1)), text(size: 8.2pt)[#r.at(2) \ to #r.at(3)], site(size: 8.4pt, r.at(4)), [])).flatten(), row-h: 8.8mm, others: left, size: 8.6pt)]
  #part("b", m: 1)[One of the sites opened without a warning a week ago and warns today, although nobody has done anything. Which one is it, and what did its owner forget? #rest #ln(1)]
  #part("c", m: 1)[Give *one* reason why an authority calls back a certificate that looks perfect. #rest #ln(1)]
]

#page-end()
#Q(9, parts: true)[
  A shop for stamp collectors has a site with a valid certificate. Only its server has the private key.
  #part("a", m: 3)[Can this happen?
    #let asks = ([Anybody can encrypt a message so that only the shop can open it.], [With the public key, anybody can open what other customers send.], [Another server shows a copy of the certificate and passes for the shop.], [The authority that signed the certificate can read what customers send.], [Somebody gets a valid certificate for a name that looks almost the same.])
    #block(above: 0.5em, { set text(size: 9.3pt); table(columns: (5mm, 1fr, 38mm), rows: 5.3mm, align: left + horizon, inset: (x: 2pt, y: 1pt), stroke: (x, y) => (top: if y == 0 { 0.6pt + ink } else { none }, bottom: 0.6pt + if y == 4 { ink } else { rule-grey }),
      ..asks.enumerate().map(((i, x)) => (strong(str(i + 1)), x, either(w: 18mm)[can][cannot])).flatten()) })]
  #part("b", m: 2)[Say why. #h(2mm) *3:* #rest \ #h(15.4mm) *5:* #rest]
]
#Q(10, parts: true)[
  Every evening a pawnshop encrypts the list of who brought what, and keeps it in an online backup. After #D.q10.days days, #D.q10.days lists lie there. Then it turns out that the key of day #D.q10.out has got out.
  #part("a", m: 2)[How many lists can a stranger read now? If the shop has had one key for all #D.q10.days days: #blank(w: 12mm) \ A new key every #D.q10.every.at(1) days: #blank(w: 12mm) #h(8mm) A new key every day: #blank(w: 12mm)]
  #part("b", m: 1)[“I keep all #D.q10.days keys in the backup, beside the lists.” What is wrong? #rest]
  #part("c", m: 1)[The only copy of the key of day #D.q10.lost gets lost. What else is lost, and for whom? #rest]
  #part("d", m: 1)[Two rules for looking after keys: #h(1mm) 1 #rest #h(1mm) 2 #rest]
]
#land(4)
#Q(11, parts: true)[
  A laboratory tests the water of wells. People order a test and read the result on its HTTPS site.
  #part("a", m: 2)[Distinguish between symmetric and asymmetric encryption. #lines(2, gap: 6.6mm)]
  #part("b", m: 3)[Describe how a browser uses the certificate before it shows the page. #lines(3, gap: 6.6mm)]
  #part("c", m: 3)[Explain why HTTPS uses both kinds of encryption. #lines(3, gap: 6.6mm)]
  #part("d", m: 4)[Somebody has copied the private key of the laboratory. Describe what they can do now, and what the laboratory has to do. #lines(4, gap: 6.6mm)]
]

#page-end()
#sec([Knock next door], [other points of view], note: [Keys, seen by three neighbours. Knock on at least two doors.])
#K(1)[You look after the site of a mattress shop. Until March 2026 a certificate could last #D.door.life.at(0) days, and from March 2029 it may last #D.door.life.at(1) at most. How often a year does the shop need a new one? \ Before: about #blank(w: 20mm) #h(6mm) From 2029: about #blank(w: 20mm) \ What does this mean for your work? #rest \ What good does a short life do, if a private key gets out? #blank(w: 48mm)]
#K(7)[“My father had a seal of stone with his name in it. He pressed it on every letter.” \ Somebody has one of his letters. What can they do with the mark of the seal that they cannot do with a digital signature? #rest \ Why does a digital signature not fit on another letter? #blank(w: 56mm)]
#K(9)[Somebody got a nasty note that was closed with their own public number. “The organizer should have one number that opens every note,” says a friend. \ Name one thing that this would make better. #rest \ What happens if this one number gets out? #rest \ How else can the club help the one who got the note? #blank(w: 62mm)]

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Down the chute], [ideas to throw away], note: [Write a true one.])
    chute([I encrypt with my private key, so that only you can read it.], [The padlock shows that the shop is honest.], [A certificate keeps the private key of the site safe.], line-gap: 7.4mm, gap: 1.5em)
  },
  {
    sec([Lobang], [exam tips])
    set text(size: 9.6pt)
    list(
      [Always say *whose* key you mean. “The public key” alone earns nothing.],
      [*Describe* the check of a certificate step by step, as the browser does it.],
      [*Encrypted* and *signed* are two different things. Say which one you mean, and what it does.])
    v(2.5mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      In November 1976 the world first read how two strangers can agree on a secret while everybody listens. Until then a key went ahead by courier or by registered mail.
    ]
  })
#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.2.3")[Close #mono(D.letter.word) with the key #mono(D.letter.key), by XOR. Then use the same key again. \ First: #blank(w: 24mm) #h(4mm) Then: #blank(w: 24mm)]
    v(0.6mm)
    M("A1.2.2")[In ASCII, A is #D.letter.A. What is #D.letter.ask? #blank(w: 20mm)]
    v(0.6mm)
    M("A2.1.4")[For a page over HTTPS, which comes first: the greeting of TCP, or the certificate? Why? \ #blank(w: 70mm)]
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
#next-door-line[Bring your keys: the problem set mixes all four flats.]
]

#let key = keyplan(
  doors-note: [The other seven open along this level. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson 1: play the notes, then Agak-agak, the worked example and Landing 1.
      + Lesson 2: Landing 2.
      + Homework: Landing 3 and one door, on the site.
      + Next lesson, 20 minutes: Landing 4.
    ]
    kp([Jio a friend], [play it, before question 1])[Two students sit at opposite ends of the room and may only shout. Everybody else listens. Give one of them the pair 7 and 9 on a slip. How does a word of four letters get across, so that only this one can read it? Then the same with one key for both: who has read it?]
    kp([Two speeds], [same flat])[*More time:* a calculator for the products, and the numbers above question 1 for the rest. \ *Flying:* every number from 1 to 30 has a partner. Is that still so if you divide by 30 in place of 31?]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().map(tx).join([ #h(2pt)·#h(2pt) ]))]
  })
