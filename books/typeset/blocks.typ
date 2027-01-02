// The words that every booklet of a block shares: its page, with the question, what the block is for and its class time.
// A booklet adds its own lift notice, or a notice from somebody else. Blk 1, Blk 2, Blk 5 and Blk 6 have booklets so far.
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
