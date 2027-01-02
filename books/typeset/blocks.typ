// The words that every booklet of a block shares: its page, with the question, what the block is for and its class time.
// A booklet adds its own lift notice, or a notice from somebody else. Blk 1, Blk 2, Blk 3, Blk 5 and Blk 6 have booklets so far.
#import "front.typ": *

#let hours = json("/blueprint/hours.json").blocks
// the class time of a block, from the hours of its topics: the sentence of the kicker stands or falls with it
#let kicker-of(no, theme) = {
  let b = block-no(no)
  let of(key) = b.topics.map(t => hours.at(t).at(key)).sum()
  let n = flat-list.filter(f => b.topics.contains(f.block)).len()
  ([THEME #theme], [#(b.levels.len() + 1) LEVELS], [#n FLATS], [ABOUT #of("sl") HOURS OF CLASS TIME AT SL, #of("hl") AT HL]).join([ #h(4pt)·#h(4pt) ])
}
#let block-words = (
  "1": (theme: "A",
    question: [What happens inside a computer when it runs a program?],
    what-for: [Blk 1 is the machine itself: its parts, how 0s and 1s hold everything, how many programs share it, and how code becomes something that a CPU can run.],
    level-columns: (1.6fr, 1.14fr, 1.1fr, 0.76fr), small-gap: 1mm),
  "2": (theme: "A",
    question: [How does a message reach the right device, whole and unread, through the networks of strangers?],
    what-for: [Blk 2 is how computers talk to each other: the devices between them and the rules that they keep, the plan of a network, the way of a message from stop to stop, and how to keep strangers out.],
    level-columns: (1.15fr, 1.26fr, 1.26fr, 1fr)),
  "3": (theme: "A",
    question: [How do you keep thousands of facts so that many people can use them, change them and still trust them?],
    what-for: [Blk 3 is where facts are kept, in tables that point at each other. First you draw the plan. Then you ask and change in SQL. For HL, Level 4 shows databases that are built in other ways.],
    level-columns: (28fr, 51fr, 38fr, 41fr)),
  "5": (theme: "B",
    question: [How do you write a program that works, and that somebody else can still read, test and change?],
    what-for: [Blk 5 is where you write programs. You store data, make decisions, repeat steps, and split a big job into small functions. You write in Python or in Java, and you learn to read both.]),
  "6": (theme: "B",
    question: [How do you build a program from parts that each look after their own data?],
    what-for: [Blk 6 is where a program becomes a set of objects. Each keeps its own data and does its own jobs. On Level 1 you draw a class, write it, and decide what it hides. For HL, Level 2 builds one class on another, and Level 3 builds lists, trees and sets.],
    title-size: 24pt),
)
#assert(flat-list.filter(f => f.block == "B3" and f.floor == 1).all(f => not f.hl) and flat-list.filter(f => f.block in ("B3", "B4") and not (f.block == "B3" and f.floor == 1)).all(f => f.hl), message: "the page of Blk 6 says: Level 1 is for SL and HL, Level 2 and Level 3 for HL")
// more: lift-title, lift-by and lift-wide, for a third notice that does not come from the management
#let block-page(no, lift: none, here: none, done: (), gecko: none, small: none, ..more) = {
  let (theme, ..words) = block-words.at(str(no))
  block-opener(no, kicker: kicker-of(no, theme), lift: lift, here: here, done: done, gecko: gecko, small: small, ..words, ..more.named())
}

// Blk 3 on the guide page: what its worked examples do
#let cards-first = [First with the cards, then in the database.]

// ---------- Blk 3: the notice of the organizer, the same in its four booklets ----------
// One estate swaps picture cards through the whole block. The notice says what the game is, who you are in it and its rules,
// and its calendar says on which day each level plays.
// now: the level in hand. What is over is struck out, as on a calendar on the wall. To be used as
//   #block-page(3, ..swap-notice(2), here: here, gecko: (4, 5, 95deg), small: small)
#let swap-days = (([First Saturday], [one sheet for everybody]), ([The week after], [the plan]), ([Second Saturday], [the tables are open]), ([Three years later], [other estates, other cities]))
#let swap-notice(now) = (lift-title: [Notice from the card tables], lift-by: [The organizer], lift-wide: true, lift: {
  let c = blocks.A3
  set enum(numbering: n => text(weight: 700, fill: c.deep, str(n)))
  grid(columns: (72mm, 1fr, 1fr), column-gutter: 5mm, align: left + top,
    [This estate turns fifty. Every home found five *picture cards* in its letterbox, and on Saturdays people swap them. You are one of the two helpers who keep the book.],
    enum([One card for one card. No card is for sale.], [Nobody gives a name. Uncle or Kakak will do.]),
    enum(start: 3, [The book has your block, but not your flat number.], [The gecko on the wall is not a card.]))
  v(-0.6mm)
  grid(columns: (1fr,) * swap-days.len(), column-gutter: 1.6mm, ..swap-days.enumerate(start: 1).map(((level, (day, what))) => box(width: 100%, height: 7.8mm, radius: 1pt, clip: true, fill: if level == now { lit } else { white }, stroke: (if level == now { 1.4pt } else { 0.7pt }) + ink, {
    place(center + horizon, { set par(leading: 0.36em); cond([LEVEL #level#sep#day], weight: if level == now { 700 } else { 600 }, size: 7.4pt, track: 0.02em); linebreak(); text(size: 7.6pt, fill: if level == now { ink } else { soft-ink }, what) })
    if level < now { place(top + left, line(start: (1.2mm, 6.8mm), end: (39.4mm, 1mm), stroke: 0.9pt + pen)) }
  })))
  v(-0.4mm)
})
