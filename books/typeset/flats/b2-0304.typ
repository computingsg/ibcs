// Blk 5 #03-04: functions and modularization. Its plan is blueprint/maps/b2-0304.json, and its listings, the pile
// of calls and what Python says come from code/make_b2_0304_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door, flat-pages, keyplan, kp) = kit("B2.3.4")
#let D = json("../gen/b2-0304.json")
#let c = F.colour

#let k(s) = box(raw(s))
// a number as beside a listing, set in a line of text without making the line taller
#let num(n) = box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ha(x) = hand(size: 9.6pt, str(x))
#let tt(s, size: 6.6pt, weight: 400, fill: ink) = text(font: "Fira Mono", size: size, weight: weight, fill: fill, s)
// a value as a program writes it: text in quotes, a number bare
#let val(x) = if type(x) == str { "\"" + x + "\"" } else { str(x) }
// the numbers beside the two listings of the first page: the same three jobs in both languages
#let tags-py = ((str(D.at.header), 1), (str(D.at.first_return), 2), (str(D.at.call), 3)).to-dict()
#let tags-jv = ((str(D.at_java.header), 1), (str(D.at_java.first_return), 2), (str(D.at_java.call), 3)).to-dict()

// ---------- the pictures ----------
#let arrow(w: 6mm) = box(width: w, height: 2.2mm, {
  place(left + horizon, line(length: w - 1.5mm, stroke: 0.9pt + c.deep))
  place(right + horizon, polygon(fill: c.deep, stroke: none, (0mm, 0mm), (1.9mm, 1.1mm), (0mm, 2.2mm)))
})
// One call in three steps: the arguments, the parameters that get them, and the value that comes back.
// The values are those of the second moment of the film: the first call of plural.
#let one-call = {
  let made = D.film.at(1)
  let came = D.film.at(2)
  let step(title, body) = block(width: 100%, height: 17.6mm, radius: 2.4pt, stroke: 0.7pt + ink, inset: (x: 5pt, top: 3.6pt, bottom: 3pt), {
    set par(leading: 0.5em)
    set text(size: 8.9pt)
    block(below: 1.6mm, cond(title, weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
    body
  })
  block(width: 100%, above: 0.6em, below: 0.5em, breakable: false,
    grid(columns: (1fr, 6mm, 1fr, 6mm, 1.12fr), align: (left + top, center + horizon, left + top, center + horizon, left + top),
      step([THE CALL, AT #h(1pt)#num(3)])[#k("plural(lifts, \"lift\")") \ `lifts` is #made.names.n, so the *arguments* are #k(val(made.names.n)) and #k(val(made.names.word)).],
      arrow(),
      step([THE PARAMETERS, AT #h(1pt)#num(1)])[#k("n = " + val(made.names.n)) #h(2mm) #k("word = " + val(made.names.word)) \ First to first, second to second. The *parameters* are local names.],
      arrow(),
      step([THE RETURN, AT #h(1pt)#num(2)])[#k("n == 1") is true, so this line hands back #k(val(came.back)). The *return value* takes the place of the call.]))
}
// The pile of calls: the main program at the bottom, and the call that runs on top.
#let pile-pic(pile, w: 16mm, ch: 3.9mm, rows: 3) = box(width: w, height: rows * (ch + 0.6mm) - 0.6mm, {
  for (i, name) in (("main",) + pile).enumerate() {
    let running = i == pile.len()
    place(bottom + left, dy: -i * (ch + 0.6mm), rect(width: w, height: ch, radius: 0.9mm, inset: 0pt,
      fill: if running { c.deep } else { c.tint }, stroke: 0.5pt + c.deep,
      align(center + horizon, tt(name, size: 6.4pt, weight: if running { 700 } else { 400 }, fill: if running { white } else { ink }))))
  }
})
// The film of one line of the main program: a frame for every call and every return.
#let film-strip = block(width: 100%, above: 0.55em, below: 0.5em, breakable: false,
  grid(columns: (1fr,) * D.film.len(), column-gutter: 2.2mm,
    ..D.film.enumerate().map(((i, s)) => {
      let is-call = s.event == "call"
      let names = s.names.pairs()
      block(width: 100%, height: 41.5mm, radius: 2.4pt, inset: (x: 2pt, top: 3.2pt, bottom: 3pt),
        stroke: if is-call { 0.7pt + ink } else { 1.4pt + c.deep },
        align(center, {
          set par(leading: 0.46em)
          block(below: 1.4mm, cond([#(i + 1) #h(1.5pt) #if is-call [CALL] else [RETURN]], weight: 700, size: 7.2pt, fill: c.deep, track: 0.08em))
          block(above: 0pt, below: 1.6mm, pile-pic(s.pile))
          if is-call {
            block(above: 0pt, below: 1.5mm, tt(s.name + "(" + s.names.values().map(val).join(", ") + ")", weight: 700))
          } else {
            block(above: 0pt, below: 1mm, text(size: 7.8pt)[#tt(s.name, size: 6.8pt) hands back])
            block(above: 0pt, below: 1.5mm, tt(val(s.back), weight: 700))
          }
          if names.len() > 0 {
            block(above: 0pt, below: 0pt, {
              set par(leading: 0.4em)
              names.enumerate().map(((j, p)) => tt(p.at(0) + " = " + val(p.at(1)), size: 6.3pt,
                weight: if not is-call and j == names.len() - 1 { 700 } else { 400 },
                fill: if not is-call and j < names.len() - 1 { soft-ink } else { ink })).join(linebreak())
            })
          } else {
            block(above: 0pt, below: 0pt, text(size: 7.8pt)[The main program prints it.])
          }
        }))
    })))
// Three programs and one file of words. Each program imports the same four lines.
#let module-pic = box(width: 66mm, height: 20mm, {
  for (i, name) in ("notices.py", "painting.py", "bulky.py").enumerate() {
    place(left + top, dy: i * 7.4mm, box(width: 21mm, height: 5.2mm, radius: 1.2pt, stroke: 0.7pt + ink, align(center + horizon, tt(name, size: 6.6pt))))
    place(left + top, dx: 21mm, dy: i * 7.4mm + 2.6mm, line(start: (0mm, 0mm), end: (15.5mm, (1 - i) * 7.4mm), stroke: 0.8pt + c.deep))
  }
  place(left + top, dx: 36.5mm, dy: 3.2mm, box(width: 29.5mm, height: 13.6mm, radius: 1.6pt, fill: c.tint, stroke: 1pt + c.deep, align(center + horizon, {
    set par(leading: 0.45em)
    tt("words.py", size: 7.2pt, weight: 700)
    linebreak()
    tt(D.py_notices.at(0), size: 5.8pt)
    linebreak()
    text(size: 6.8pt, fill: soft-ink)[and its three lines]
  })))
})
// What Python says when a program stops, as the screen shows it.
#let screen(rows, w: 100%) = block(width: w, fill: pale, radius: 2pt, inset: (x: 5pt, y: 4.5pt), breakable: false, {
  set par(leading: 0.5em)
  rows.map(r => box(text(size: 7.2pt / 0.848, raw(r)))).join(linebreak())
})
// A line of code at the size of a listing, for listings with gaps.
#let cl(s) = box(text(size: 7.6pt / 0.848, raw(s, lang: "python")))
#let gap(w) = box(width: w, height: 4.6mm, baseline: 18%, stroke: (bottom: 0.7pt + ink))
#let gap-listing(rows, w: 100%, title: none) = block(width: w, breakable: false, stroke: 0.8pt + ink, radius: 3pt, clip: true, {
  if title != none {
    block(width: 100%, fill: ink, inset: (x: 7pt, y: 3.2pt), below: 0pt, cond(upper(title), weight: 700, size: 7.6pt, fill: white, track: 0.09em))
  }
  block(width: 100%, inset: (x: 5pt, top: 4.5pt, bottom: 5pt), above: 0pt,
    grid(columns: (6.2mm, 1fr), rows: (5.5mm,) * rows.len(), align: (right + horizon, left + horizon),
      ..rows.enumerate().map(((i, r)) => (pad(right: 5pt, text(font: "Fira Mono", size: 6.4pt, fill: concrete, str(i + 1))), r)).flatten()))
})
#let indent(n) = h(n * 18.24pt)
// The pile of question 13, to fill in: the call that runs on top, and the main program that waits in its loop.
#let pile-form = {
  let card(body, fill: white) = block(width: 100%, height: 8.4mm, radius: 1.6pt, stroke: 0.8pt + c.deep, fill: fill, inset: (x: 6pt, y: 0pt), above: 0pt, below: 1mm, align(left + horizon, body))
  set text(size: 9.2pt)
  block(width: 100%, above: 0.6em, below: 0em, breakable: false, {
    card(fill: c.tint)[*On top:* the function #blank(w: 12mm), at line #blank(w: 8mm) #h(3mm) `block` = #blank(w: 9mm) #h(2mm) `text` = #blank(w: 40mm)]
    card[*At the bottom:* the main program, which waits at line #blank(w: 8mm) #h(3mm) `block` = #blank(w: 9mm)]
  })
}

#let pages = flat-pages[
#opener(
  before: (("B2.1.1", [scope]), ("B2.3.2", [selection]), ("B2.3.3", [loops])),
  story: [The site cuts a game into functions and builds a grade calculator, in lesson B2.3.4.],
  agak: [The estate office prints a notice whenever a lift is serviced. Last month a notice at Blk 14 said “1 lifts closed for 2 hours”. By the evening, an uncle had circled the “s” with a red pen. The office wants the rule for that “s” written once, and used by every notice. A function does that.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 11.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) A cousin writes `print` for both `return` words below. How many lines does #k("print(plural(1, \"lift\"))") show then?], blank(w: 14mm),
        [(b) The office puts the block number in front of every notice. How many lines of `plural` must change?], blank(w: 14mm),
        [(c) A function prints a list of 3 notices and takes each one off the list as it goes. It is called twice. How many lines does it print in all?], blank(w: 14mm))
    })])

#sec([Like this], [one rule, written once], note: [The rule for the “s” now lives in one place.])
The top lines of each listing make a function, `plural`. Reading them does not run them: the lines get a name, and wait. They run each time the function is called. The function `notice` calls `plural` twice, and the main program calls `notice` twice.
#v(-0.4mm)
#grid(columns: (82mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  {
    listing(D.py_notices, lang: "python", title: "Python", size: 7.6pt, tags: tags-py)
    v(-1.2mm)
    small-note[Both programs print two lines: \ #k(D.shown.at(0)) \ #k(D.shown.at(1))]
  },
  listing(D.jv_notices, lang: "java", title: "Java", size: 7.6pt, tags: tags-jv))
#v(0.4mm)
#one-call
#tint-note([Your turn])[The call #k("plural(" + str(D.turn.n) + ", \"" + D.turn.word + "\")"). #h(2mm) `n` gets #blank(w: 9mm) and `word` gets #blank(w: 14mm). #h(2mm) The test #k("n == 1") is #blank(w: 12mm). \ So the #blank(w: 14mm) `return` runs, and the call hands back #blank(w: 16mm).]

#page-end()
#sec([Like this], [a call inside a call], note: [Six moments of #k(D.py_notices.at(D.at.main - 1)).])
A call that has not finished waits on a pile, with its local names. The call on top is the one that runs. When it hands back, its card and its names are gone, and the call below goes on from where it stopped.
#film-strip
#v(-0.6mm)
#small-note[The card at the bottom is the main program: `main` in Java, and #k("<module>") in what Python says about errors. In frames 3 and 5, the names of `plural` are gone. What it handed back lives on in `what` and `period`.]
#tint-note([Your turn])[The next line of the main program, #k(D.py_notices.at(D.at.main)), makes six frames too. \ In its frame 2, the call on top is #blank(w: 30mm). #h(2mm) Its frame 3 adds the name `what` with the value #blank(w: 18mm).]

#sec([Like this], [a function that hands nothing back], note: [The office puts its chop on every notice.])
The new function `chop` prints, and has no `return`. Its call stands alone as a line. The argument of that call is another call: `notice(1, 2)` runs first, and what it hands back becomes `text`.
#v(-0.4mm)
#grid(columns: (78mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py_chop, lang: "python", title: "Python, in place of lines 11 and 12", size: 7.6pt, start: D.chop_from),
  listing(D.jv_chop, lang: "java", title: "Java, before main", size: 7.6pt, start: D.jv_chop_from))
#v(-1.6mm)
#small-note[Now the program prints #k(D.chop_shown). In Java, the header says `void`: nothing comes back, and the call in `main` is the same line with a semicolon. In Python, a call of `chop` hands back #k("None"), a value that means “nothing here”.]

#sec([Like this], [one file for the whole office], note: [A file of functions is a module.])
#grid(columns: (66mm, 1fr), column-gutter: 6mm, align: (left + horizon, left + top),
  module-pic,
  [The painting program needs the rule too. A copy would be a second rule to keep right. So the lines of `plural` move to a file of their own, #k("words.py"), and every program that needs them starts with one line.
   #v(-0.6mm)
   #grid(columns: (56mm, 1fr), column-gutter: 4mm, align: (left + top, left + horizon),
     listing(D.py_use, lang: "python", size: 7.6pt),
     small-note[This prints #k(D.use_shown). In Java the file is a class, `Words`, and a call names it: #k("Words.plural(2, \"block\")").])])

#sec([Die die must know], [three facts and four words], note: [The numbers are the ones beside the listings.])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [Arguments go in by position.], [First to first, whatever the names are.]),
    (2, [`return` hands back, and ends.], [No later line of the function runs.]),
    (3, [A call waits.], [`notice` stops there until `plural` has handed back.]),
  ).map(((n, a, b)) => block(width: 100%, height: 15.4mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #num(n)*#a* #b]))
#block(width: 100%, above: 0.8em, below: 0.4em, {
  set text(size: 9.4pt)
  table(columns: (30mm, 1fr, 52mm), align: left + horizon, inset: (x: 4pt, y: 3.1pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([the word], [what it means], [in the first listing]),
    [parameter], [a name in the header, which waits for a value], [#k("n") #h(1.5mm) #k("word") #h(1.5mm) #k("lifts") #h(1.5mm) #k("hours")],
    [argument], [a value in a call, worked out before the call starts], [#k("1") and #k("2") in #k("notice(1, 2)")],
    [return value], [what a call hands back to the line that made it], [#k(val(D.film.at(2).back)) #h(1.5mm) #k(val(D.film.at(4).back))],
    [local variable], [a name made inside a function. A parameter is local too.], [#k("what") #h(1.5mm) #k("period")])
})
#small-note[A header in Java also gives the type of every parameter and, in front, the type that comes back: #k("String"), #k("int"), or #k("void") for nothing.]

#page-end()
#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#grid(columns: (70mm, 78mm, 1fr), column-gutter: 4mm, align: (left + top, left + top, left + horizon),
  listing(D.py_notices.slice(0, D.at.last_return), lang: "python", title: "Python, lines 1 to " + str(D.at.last_return), size: 7.2pt),
  listing(D.py_notices.slice(D.at.call - 2, D.at.hands_back), lang: "python", title: "Python, lines " + str(D.at.call - 1) + " to " + str(D.at.hands_back), size: 7.2pt, start: D.at.call - 1),
  small-note[The two functions again, for this page and the next.])
#v(-2.4mm)
#land(1)
#Q(1, parts: true)[
  #part("a", m: 2)[The office prints a third notice: #k("print(notice(" + str(D.third.lifts) + ", " + str(D.third.hours) + "))"). Fill in the table of its three calls.
    #block(width: 100%, above: 0.6em, below: 0em, breakable: false, {
      set text(size: 9.4pt)
      ruled((40mm, 1fr, 58mm), ([the call], [its parameters get], [it hands back]),
        (k("notice(" + str(D.third.lifts) + ", " + str(D.third.hours) + ")"), [`lifts` = #blank(w: 9mm) #h(3mm) `hours` = #blank(w: 9mm)], [],
         k("plural(lifts, \"lift\")"), [`n` = #blank(w: 9mm) #h(3mm) `word` = #blank(w: 16mm)], [],
         k("plural(hours, \"hour\")"), [`n` = #blank(w: 9mm) #h(3mm) `word` = #blank(w: 16mm)], []), row-h: 6.8mm)
    })]
  #part("b", m: 1)[Line #D.at.first_return runs in only one of the two calls of `plural`: the call that hands back #blank(w: 22mm).]
]
#Q(2, parts: true)[
  A cousin writes `print` for `return`, twice. In Python, line #D.at.first_return is now #k(D.py_says.at(D.at.first_return - 1).trim()) and line #D.at.last_return is #k(D.py_says.at(D.at.last_return - 1).trim()). The main program is one line, #k(D.py_says.last()).
  #part("a", m: 2)[This version shows #blank(w: 9mm) lines. The second is #blank(w: 20mm) and the last is #blank(w: 16mm).]
  #part("b", m: 1)[Only `return` hands the value to the place of the #blank(w: 14mm), and #blank(w: 14mm) the function.]
  #small-note[In Java this version has a `void` header, and its main line does not compile: there is no value to print.]
]
#Q(3, parts: true)[
  Two cousins rewrite the body of `plural`, under the same header. Like that also can?
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, grid(columns: (62mm, 77mm), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.py_cousin_1.slice(1), lang: "python", title: "Cousin 1, lines 2 to 5", size: 7.2pt, start: 2),
    listing(D.py_cousin_2.slice(1), lang: "python", title: "Cousin 2, lines 2 to 4", size: 7.2pt, start: 2)))
  #part("a", m: 1)[#k("plural(0, \"lift\")") hands back: #h(1mm) the office #blank(w: 16mm) #h(2mm) cousin 1 #blank(w: 16mm) #h(2mm) cousin 2 #blank(w: 16mm)]
  #part("b", m: 1)[Cousin #blank(w: 8mm) hands back the office's text for every `n`. The other differs when `n` is #blank(w: 9mm).]
  #part("c", m: 1)[With cousin 1’s body, #blank(w: 8mm) lines of `notice` change: the #blank(w: 15mm) of `plural` is the same.]
]
#land(2)
#Q(4)[
  An argument can be any expression. It is worked out first. What does each call hand back?
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    ruled((82mm, 1fr), ([the call], [it hands back]),
      D.calls.map(x => (align(left, k(x.text)), if "back" in x { hand(size: 9.6pt, x.back) } else { [] })).flatten(), row-h: 6.4mm)
  })
  #small-note[In Java, the second row is #k("plural(\"lift\".length(), \"letter\")").]
]

#page-end()
#Q(5, parts: true)[
  The gecko has two tries at the Python program. *Try 1.* In line #D.at.call it swaps the two arguments: #k(D.try_1). Python stops, and says this.
  #v(0.3mm)
  #grid(columns: (88mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    {
      screen(D.trace)
      v(-1.6mm)
      small-note[The lines of code that Python also shows are left out.]
    },
    [#part("a", m: 1)[It stopped in line #blank(w: 8mm), \ inside the function #blank(w: 16mm).]
     #part("b", m: 1)[The line to mend is line #blank(w: 8mm). \ In line #D.at.last_return, #blank(w: 14mm) holds a number.]])
  *Try 2.* It mends that line, and takes the word `return` out of line #D.at.hands_back: #k(D.try_2).
  #part("c", m: 2)[The program runs to its end. Each of its two `print` lines now shows #blank(w: 16mm). Explain why. #ln(1)]
  #small-note[Java refuses both tries before the program starts.]
]
#Q(6, parts: true)[
  The office wants the block in front: #k("Blk 14: " + D.shown.at(0)). Zhng `notice` with a third parameter, `block`, in front of the other two.
  #part("a", m: 1)[The new header, in Python or in Java: #blank(w: 76mm)]
  #part("b", m: 1)[Its last line now starts with #k("return") #blank(w: 56mm) #k("+ what")]
  #part("c", m: 1)[The call for the notice above: #blank(w: 36mm) #h(3mm) Lines of `plural` that change: #blank(w: 9mm)]
]
#Q(7, parts: true)[
  One lift is closed for two hours. Each row is another end for the Python program, in place of lines #D.at.main and #(D.at.main + 1).
  #block(width: 100%, above: 0.6em, below: 0.5em, breakable: false, {
    set text(size: 9.4pt)
    ruled((8mm, 1fr, 21mm, 21mm, 21mm), ([row], [the last lines of the program], [the right notice], [a wrong notice], [it stops]),
      D.rows.enumerate().map(((i, r)) => ([#(i + 1)], align(left, r.map(x => k(x)).join(h(3.5mm))), tick-box, tick-box, tick-box)).flatten(), row-h: 5.7mm, first: center)
  })
  #part("a", m: 2)[Tick one box in each row.]
  #part("b", m: 1)[One row is how the office's notice went wrong: the number came from a form, as text. It is row #blank(w: 8mm), and in it the test #k("n == 1") is #blank(w: 14mm).]
  #small-note[In Java, a call with too few arguments, or with text where a number is expected, does not compile.]
]
#Q(8, parts: true)[
  #grid(columns: (48mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.added, lang: "python", title: "Three more lines", size: 7.6pt, start: D.added_from),
    [These lines are added at the end of the Python program.
     #part("a", m: 1)[Line #(D.added_from + 1) prints #blank(w: 56mm).]
     #part("b", m: 1)[Inside `notice`, the name `hours` is a #blank(w: 22mm), and the call gives it the value #blank(w: 8mm). So the 5 stays outside.]])
  #part("c", m: 1)[Line #(D.added_from + 2) stops the program with a #k("NameError"). In Java it does not compile. Why? #ln(1)]
]

#page-end()
#land(3)
#Q(9)[
  Write each Python header in Java. Every number here is a whole number.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (38mm, 49mm, 1fr), rows: (auto,) + (6.1mm,) * 4, align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([Python], [what goes in and comes back], [Java]),
      k(D.py_notices.at(0)), [number and text in, text back], hand(size: 9.2pt, D.jv_notices.at(0)),
      k("def minutes(hours):"), [number in, number back], [],
      k("def label(block):"), [number in, text back], [],
      k("def warn(block):"), [number in, nothing back], [])
  })
]
#Q(10, parts: true)[
  #grid(columns: (86mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    gap-listing(title: "Python, with two gaps", (
      cl("def dry(first, last):"),
      [#indent(1)#cl("text = \"No water at Blk \" + str(first)")],
      [#indent(1)#cl("if ")#gap(30mm)#cl(":")],
      [#indent(2)#cl("return text")],
      [#indent(1)#cl("return text + ")#gap(34mm)])),
    [A pipe is mended, and some blocks have no water.
     #block(above: 0.5em, below: 0.5em, {
       set text(size: 9.2pt)
       table(columns: (auto, auto), align: left + horizon, inset: (x: 3pt, y: 2.3pt),
         stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
         ..thead([the call], [must hand back]),
         k("dry(12, 12)"), k("No water at Blk 12"),
         k("dry(12, 14)"), k("No water at Blk 12 to 14"))
     })
     #part("a", m: 2)[Fill in the two gaps.]
     #small-note[In Java, the second gap needs no #k("str( )").]])
  #part("b", m: 1)[Gostan. One call handed back #k("No water at Blk 3 to 1"). The call was #blank(w: 26mm). \ Does `dry` check the order of its two arguments? #blank(w: 12mm)]
]
#Q(11, parts: true)[
  #grid(columns: (86mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_post, lang: "python", title: "Python", size: 7.2pt),
    [`post` prints every notice on the board. The main program calls it twice.
     #part("a", m: 1)[The program prints #blank(w: 9mm) lines.]
     The gecko rewrites the body of `post`: \ #k(D.gecko.at(0)) \ #h(8mm)#k(D.gecko.at(1).trim())])
  #small-note[#k("pop(0)") takes the first item off a list and hands it back. It is the same in Java, with an #k("ArrayList") and #k("remove(0)").]
  #part("b", m: 1)[Now the program prints #blank(w: 9mm) lines in all, and at the end #k("len(board)") is #blank(w: 9mm).]
  #part("c", m: 1)[A call does not copy a list. `notices` and `board` are two names for #blank(w: 22mm) list.]
]
#Q(12, parts: true)[
  Before fogging, a notice goes up at every block. Programs A and B print the same three notices.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, grid(columns: (80mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
    listing(D.py_fog_typed, lang: "python", title: "Program A", size: 7.2pt),
    listing(D.py_fog_once, lang: "python", title: "Program B", size: 7.2pt)))
  #part("a", m: 1)[“Close windows.” must become “Close all windows.” #h(2mm) Lines to change: in A #blank(w: 9mm), in B #blank(w: 9mm).]
  #part("b", m: 1)[The estate has #D.estate_blocks blocks. #h(2mm) Lines that start with `print`: in A #blank(w: 9mm), in B #blank(w: 9mm).]
  #part("c", m: 1)[Another program needs `fog` too, so `fog` moves to a file of its own, #k("fogging.py"). \ The line that lets a Python program use it: #blank(w: 62mm)]
]

#page-end()
#Q(13, parts: true)[
  #part("a", m: 2)[Program B of question 12 runs. Freeze it at the moment when `fog` is about to hand back the notice for Blk #D.fog_blocks.at(1). Fill in the pile of calls.
    #pile-form]
  #part("b", m: 2)[The gecko adds a first line to `fog`: #k("block = block + 1"). The first notice is now for Blk #blank(w: 9mm). \ The loop still takes #D.fog_blocks.map(str).join(", ", last: " and "): the `block` of `fog` is a #blank(w: 18mm) name.]
]
#land(4)
#Q(14, parts: true)[
  The estate office takes away bulky items. Each flat may put out #D.free_items items a month without charge. In this estate, every item above #D.free_items costs \$#D.extra_fee. The list `month` holds the items of four flats in one month.
  #v(0.4mm)
  #grid(columns: (60mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_bulky, lang: "python", size: 7.6pt),
    [#part("a", m: 1)[State the output of this program. #blank(w: 14mm)]
     #part("b", m: 2)[Identify one parameter and one argument. \ parameter #blank(w: 18mm) #h(3mm) argument #blank(w: 18mm)]
     #part("c", m: 2)[Next year the office raises the limit from #D.free_items items to 4. Explain one benefit of having the rule in a function. #ln(2)]])
  #part("d", m: 3)[Construct a function #k("free(items)") that returns the number of items taken away without charge: 2 for 2 items, and #D.free_items for 7 items. #v(0.6mm) #code-paper(rows: 7, gap: 6.8mm)]
  #part("e", m: 2)[State two calls of the printed `fee` that test the edge of its rule, and what each must return. \ #k("fee(") #blank(w: 9mm) #k(")") must return #blank(w: 12mm) #h(6mm) #k("fee(") #blank(w: 9mm) #k(")") must return #blank(w: 12mm)]
]

#sec([Jio a friend], [set your own question])
Write a rule from home or school as a function with one parameter and a `return`: pocket money for chores, or marks lost for a late hand-in. Your friend writes two calls, and what each one hands back.
#jio-box(q-lines: 2, a-lines: 1)

#page-end()
#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(2)[
  A painting notice needs the same words as the water notice of question 10: “Blk 12 to 14”, or “Blk 12” alone. A builder cuts those lines out of `dry`, and gives them a name of their own: #k("blocks(first, last)"). Then `dry` and the painting function both call it.
][The header of the new function, in Python or Java: #blank(w: 62mm) \ #k("blocks(7, 9)") hands back #blank(w: 22mm). #h(2mm) Functions that now share one rule: #blank(w: 9mm)]
#K(3)[
  A tester calls a function with values that its writer never thought of: #k("plural(2, \"box\")"), #k("plural(0, \"lift\")") and #k("plural(-1, \"lift\")"). To watch a call line by line, a debugger steps into it. To run the call in one go, it steps over it.
][The three calls hand back #blank(w: 18mm), #blank(w: 18mm) and #blank(w: 18mm). \ A fault of the rule itself shows in #blank(w: 16mm). To watch it happen, step #blank(w: 14mm) the call.]
#K(5)[
  The estate has #D.estate_blocks blocks, and each block gets 3 notices a month. The office wants the word “closed” to read “not in use” on all of them.
][Lines to change when every notice is typed by hand: #blank(w: 10mm) #h(3mm) With `notice`: #blank(w: 10mm) \ One fault in `notice` now spoils #blank(w: 10mm) notices a month. A reason to type them by hand again? #ln(1)]
#K(8)[
  The orange juice machine of \#03-01 is like a function. A coin goes into the slot, the work is hidden, and a cup comes out.
][In the words of this flat: #h(2mm) slot #blank(w: 22mm) #h(2mm) coin #blank(w: 20mm) #h(2mm) cup #blank(w: 24mm) \ The machine can run out of oranges. Can `plural` hand back two different texts for the same two arguments? #blank(w: 12mm)]
#K(10)[
  A question asks: “Explain two benefits of using functions in a program.” It has four marks: one for each benefit, and one for each reason. One candidate writes: “It is easier, and the code is better.” That earns no marks.
][Write one benefit with its reason, for two of the marks. #ln(2)]

#v(1fr)
#sec([Relak one corner], [the red pen])
#grid(columns: (78mm, 1fr), column-gutter: 8mm, align: (left + horizon, left + horizon),
  notice([Lift lobby notice], turn: -1deg)[Lift B will rest on Monday from 10 a.m., for 2 hours. Lift A will work alone. Please be kind to Lift A.],
  {
    set text(size: 9.3pt)
    set par(leading: 0.56em)
    [The uncle with the red pen has read every notice in this flat. \ Find one that still needs his pen. What would he write beside it?]
  })

#page-end()
#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([A function runs when the program reaches its header.], [`print` and `return` do the same job.], [The arguments of a call go to the parameters that have the same names.], [A name made inside a function can still be used after the call.], line-gap: 7mm)

#sec([Letterbox], [mail from other flats], note: [The same idea turns up all over the estate.])
#M("A1.1.1")[A call is a jump that remembers where to come back. The register that holds the address of the next instruction is the #blank(w: 34mm).]
#M("B1.1.2")[Two of the four big ideas are at work in this flat. Cutting the job into `plural` and `notice` is one, and calling `plural` without reading its body is the other: #blank(w: 30mm) and #blank(w: 26mm).]
#M("B2.2.3")[The pile of calls is a stack. The main program calls `notice`, and `notice` calls `plural`. Last in, first out: the first of the three to finish is #blank(w: 18mm).]
#M("B2.4.4")[In that flat, #k("lunch(2)") calls #k("lunch(1)"), which calls #k("lunch(0)"): at the deepest point #blank(w: 9mm) calls of `lunch` are on the pile. Program B of question 12 calls `fog` three times too, but only #blank(w: 9mm) of them is on the pile at a time.]

#sec([Double confirm], [check before you move on])
#grid(columns: (1fr, 80mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    set list(marker: tick-box, body-indent: 6pt, spacing: 0.75em)
    [- I marked the stairs with the answers on the site, code #text(font: "Fira Mono", size: 8.6pt, weight: 700, F.code).
     - I played one call with a friend: one of us was `plural`.
     - My three guesses were off by #blank(w: 8mm), #blank(w: 8mm) and #blank(w: 8mm).]
    v(1.6mm)
    grid(columns: (auto, auto, 1fr), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 18mm, h: 15mm), chop(F.code, r: 11.6mm),
      text(size: 9pt)[*Colour your window*, here and on the block at the front. Then get the chop. \ Date #blank(w: 24mm)])
  },
  {
    can-table()
    v(-1mm)
    text(size: 9pt)[When all four ticks are in the last column, the flat is yours.]
  })

#sec([Lobang], [exam tips])
- To trace a call, write each parameter and its first value before you follow any line.
- When a question says “returns”, write `return`. Print only when the question asks for output.
- For a benefit of functions, give the benefit and then its reason. A benefit alone earns half.

#v(1fr)
#next-door[The problem set is next, up the lift, and it mixes all four flats. Before you go, name a function that you called today without ever reading its body.]
]

#let key = keyplan(
  doors-note: [Doors 1 and 7 open at \#03-03, and 4, 6 and 9 at \#03-02.],
  side: {
    kp([Time], [three lessons and one homework])[
      + Lesson: Agak-agak, the worked examples, Landing 1.
      + Lesson: Landing 2 in pairs. Homework: Landing 3.
      + Lesson: two doors, then Landing 4 in 20 minutes.
    ]
    kp([Play it out], [before the listings])[One pupil is `plural` and sits behind a screen, with the rule on a card. A caller passes two slips over the screen, a number and a word, and gets one slip back. The class never sees the card. They say what the rule must be.]
    kp([Two speeds], [same flat])[*More time:* play three more calls, then one with the two slips the wrong way round. \ *Flying:* make `plural` right for “box” and “bus”, by more rules inside or by a third parameter that holds the plural word. For each way, count the calls that must change.]
    kp([Sources], [for the facts])[#text(size: 8.6pt, F.map.facts.map(x => x.source).join([ #h(2pt)·#h(2pt) ]))]
  })
