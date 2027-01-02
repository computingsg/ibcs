// Blk 5 #01-02: slicing and dicing strings (syllabus B2.1.2).
// The listings, the lines of the chat and the values of the two worked examples come from ../gen/b2-0102.json,
// which ../../code/make_b2_0102_data.py writes by running the printed code. Answers are not kept here.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.1.2", compact: true)
#let D = json("../gen/b2-0102.json")
#let c = F.colour
// code inside a sentence, kept on one line
#let k(s) = box(raw(s))
// the mark that stands for a space, when a learner writes out a piece of text
#let sp = box(width: 2.4mm, height: 1.5mm, baseline: 10%, stroke: (left: 0.6pt + ink, bottom: 0.6pt + ink, right: 0.6pt + ink))
// a string on a ruler: one box for each character, with its position above the box. A space has a grey box.
// cuts: (start, end, label) draws a bracket under the boxes from start up to, and not with, end.
#let ruler(s, w: 6.2mm, tall: 6.2mm, size: 9.6pt, num: 6.2pt, cuts: (), lit: (), numbers: true, room: 3.2mm) = {
  let cs = s.clusters()
  let n = cs.len()
  block(breakable: false, above: 0.7em, below: 0.6em, {
    grid(columns: (w,) * n, rows: (room, tall),
      ..range(n).map(i => grid.cell(align: center + bottom, inset: (bottom: 0.7mm), if numbers { cond(str(i), size: num, fill: soft-ink) })),
      ..range(n).map(i => grid.cell(align: center + horizon, stroke: 0.6pt + ink,
        fill: if i in lit { c.tint } else if cs.at(i) == " " { wall } else { white },
        mono(cs.at(i), size: size, weight: 500))))
    if cuts.len() > 0 {
      box(width: n * w, height: 7.2mm, {
        for (a, b, label) in cuts {
          place(top + left, dx: a * w + 0.5mm, dy: 1.2mm, line(length: (b - a) * w - 1mm, stroke: 1.1pt + c.deep))
          place(top + left, dx: a * w + 0.5mm, dy: 0.3mm, line(angle: 90deg, length: 0.9mm, stroke: 1.1pt + c.deep))
          place(top + left, dx: b * w - 0.5mm, dy: 0.3mm, line(angle: 90deg, length: 0.9mm, stroke: 1.1pt + c.deep))
          place(top + left, dx: a * w, dy: 2.5mm, box(width: (b - a) * w, align(center, text(size: 8.2pt, label))))
        }
      })
    }
  })
}
// one line of the chat, as the neighbours see it
#let bubble(s) = box(fill: c.tint, radius: (top-left: 5pt, top-right: 5pt, bottom-right: 5pt, bottom-left: 0pt), inset: (x: 7pt, y: 4pt), mono(s, size: 9.4pt, weight: 500))
// a table of two halves, side by side
#let half(cols, heads, rows, h: 6mm) = table(columns: cols, rows: (auto,) + (h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { left } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)

#let pages = flat-pages[
#opener(
  before: (("B2.1.1", [data types]),),
  story: [The site cuts email addresses, in lesson B2.1.2.],
  agak: [Blk 16 has a group chat. A small program, the bot, reads every line of it. One line looks like this:

    #bubble(D.chat.a)

    The bot wants the unit, so it takes positions 6 to 11. The first position is 0.

    (a) Which character is at position 6? \ (b) How many characters has the whole line? Count the spaces too. \ (c) Next, \#10-123 writes. What will the bot take as the unit?],
  side: {
    v(3.5mm)
    block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, y: 7pt), {
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      v(-4pt)
      set text(size: 9.4pt)
      grid(columns: (auto, 1fr), row-gutter: 0.6mm, column-gutter: 2mm, align: (left + bottom, left + bottom),
        [(a)], blank(w: 13mm),
        [(b)], [#blank(w: 13mm) characters],
        [(c)], blank(w: 30mm))
      v(-1pt)
      text(size: 8.2pt, fill: soft-ink)[Come back when you reach the stairs.]
    })
  })

#sec([Like this], [cut by position], note: [Every character has a position. A space is a character too.])
The bot keeps the line in a variable called `line`. On the ruler, each character has a box, and its position is above the box. The box of a space is grey.
#ruler(D.chat.a, cuts: ((0, 5, [#k("line[0:5]") #h(2pt) the time]), (6, 12, [#k("line[6:12]") #h(2pt) the unit]), (14, 28, [#k("line[14:]") #h(2pt) the message])))
#v(-0.6mm)
#grid(columns: (74mm, 89mm), column-gutter: 3mm, align: (left + top, left + top),
  listing(D.py_place, lang: "python", title: "Python", size: 7.6pt, tags: ("3": 1, "4": 2, "5": 3)),
  listing(D.jv_place, lang: "java", title: "Java", size: 7.6pt, tags: ("3": 1, "4": 2, "5": 3)))
#v(-0.4mm)
#block(width: 100%, {
  set text(size: 9.4pt)
  set par(leading: 0.55em)
  [#goal(1) The slice starts at position 6 and stops *before* position 12. It takes 12 − 6 = 6 characters. \
   #goal(2) With no end, the slice runs to the end of the string. \
   #goal(3) One position gives one character. The last line prints #D.place.length, so the last position is #(D.place.length - 1).]
})

#sec([Your turn], [a new line], note: [Write the positions above the boxes first.])
#ruler(D.chat.turn, w: 6.4mm, numbers: false, room: 4.6mm)
#v(-0.4mm)
#grid(columns: (auto, auto, auto), column-gutter: 9mm, row-gutter: 1.4mm, align: left + bottom,
  [The unit is `line[`#blank(w: 16mm)`]`.], [#k("line[14:18]") is #blank(w: 16mm).], [#k("len(line)") is #blank(w: 11mm).])
#v(1fr)
#tint-note([Lift joke])[The notice on Lift B says OUT OF ORDER. Ask it to #k("find(\"O\")") and it says 0. It never gets to the other two.]

#page-end()
#sec([Like this], [cut by marker], note: [The line numbers are for the questions.])
At 07:06 the neighbour in \#10-123 answers. This unit has seven characters, so #k("line[6:12]") gives #k(D.mark.by_place), and the 3 is lost. The colon has moved, so the bot must look for it.
#grid(columns: (auto, 1fr), column-gutter: 5mm, align: (left + top, left + horizon),
  ruler(D.chat.b, lit: (13, 14), cuts: ((6, 13, k("line[6:cut]")), (15, 22, k("line[cut + 2:]")))),
  block(inset: (top: 2.6mm), text(size: 8.8pt)[The marker is a colon and a space. It starts at position #D.mark.cut.]))
#v(-0.6mm)
#grid(columns: (70mm, 1fr), column-gutter: 3mm, align: (left + top, left + top),
  listing(D.py_mark, lang: "python", title: "Python", size: 7.6pt, tags: ("2": 1, "3": 2, "7": 3)),
  listing(D.jv_mark, lang: "java", title: "Java", size: 7.6pt, tags: ("2": 1, "3": 2, "7": 3)))
#v(-0.8mm)
#block(width: 100%, fill: ink, radius: 2pt, inset: (x: 7pt, y: 4.4pt), grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + horizon, left + horizon),
  cond([BOTH PRINT], weight: 700, size: 7.2pt, fill: white, track: 0.08em),
  stack(spacing: 3pt, ..D.mark.prints.map(p => mono(p, size: 8.4pt, weight: 500, fill: white)))))
#v(-0.6mm)
#block(width: 100%, {
  set text(size: 9.4pt)
  set par(leading: 0.55em)
  [#goal(1) `find` gives the position where the marker starts: #D.mark.cut. When there is no match, it gives −1. \
   #goal(2) The slice ends at `cut`, wherever the colon is. Line 4 adds 2 to jump over the colon and the space. \
   #goal(3) `replace` and `upper` do not change `line` or `message`. Each one gives back a new string.]
})

#sec([Die die must know], [three facts])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    ([Count from 0.], [The first character is at position 0. The last one is at position #k("len(line) - 1").]),
    ([A slice stops early.], [#k("line[6:12]") takes positions 6 to 11. Its length is 12 − 6. Java says #k("substring(6, 12)").]),
    ([A string never changes.], [`upper`, `replace` and `+` make a new string. Keep it in a variable, or it is lost.]),
  ).map(((a, b)) => block(width: 100%, height: 17.2mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); *#a* #b]))

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
Questions 1 and 2 use the first ruler of this flat: the line of 07:05.
#Q(1)[
  Fill in what each slice gives. Where a space is taken, draw it like this: #sp #h(1fr) #text(size: 8.8pt, fill: soft-ink)[One mark for each letter.]
  #let row(letter, slice) = [#box(width: 6.5mm, letter)#k(slice)]
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1fr), column-gutter: 4mm,
      half((1fr, 30mm, 17mm), ([the slice], [it gives], [characters]), (row([], "line[6:12]"), hand(size: 9.6pt)[\#04-02], hand(size: 9.6pt)[6], row([(a)], "line[6:11]"), [], [], row([], "line[7:12]"), [], [])),
      half((1fr, 30mm, 17mm), ([the slice], [it gives], [characters]), (row([(b)], "line[14:22]"), [], [], row([], "line[23:]"), [], [], row([(c)], "line[12:14]"), [], [])))
  })
]
#Q(2, parts: true)[
  `find` looks for a piece of text, and gives the position where it starts.
  #v(-0.8mm)
  #grid(columns: (auto, 14mm, auto, 14mm, auto, 14mm), column-gutter: 2mm, row-gutter: 1mm, align: left + bottom,
    k("line.find(\"#\")"), blank(w: 12mm), k("line.find(\":\")"), blank(w: 12mm), k("line.find(\": \")"), blank(w: 12mm),
    k("line.find(\"S\")"), blank(w: 12mm), k("line.find(\"s\")"), blank(w: 12mm), k("line.find(\"?\")"), blank(w: 12mm))
  #part("a", m: 2)[Fill in the six positions.]
  #part("b", m: 1)[The bot must find where the unit ends. Compare #k("find(\":\")") and #k("find(\": \")"). Which one does the job? Why does the other one fail? #ln(1)]
]

#page-end()
#Q(3)[
  At 07:09 the neighbour in \#02-06 writes. Trace the eight lines of the worked example for this line.
  #ruler(D.chat.c, w: 5.5mm, tall: 5.6mm, size: 8.8pt, num: 5.8pt)
  #v(-0.6mm)
  #grid(columns: (auto, 1fr), column-gutter: 6mm, align: (left + top, left + top),
    table(columns: (8mm, 17mm, 21mm, 42mm), rows: (auto,) + (6.6mm,) * 5, align: (center + horizon, center + horizon, left + horizon, left + horizon), inset: (x: 4pt, y: 2.6pt),
      ..thead([], [after line], [the name], [its value]),
      [(a)], [2], [`cut`], [], [], [3], [`unit`], [], [(b)], [4], [`message`], [], [], [5], [`floor`], [], [], [6], [`label`], []),
    {
      v(1mm)
      [(c) Line 7 prints #linebreak() #blank(w: 60mm)]
      v(-0.4mm)
      [#hide[(c)] Line 8 prints #linebreak() #blank(w: 60mm)]
      v(0.6mm)
      text(size: 8.8pt, fill: soft-ink)[One mark for each letter.]
    })
]

#land(2)
Questions 4 and 5 use the eight lines of the worked example.
#Q(4, parts: true)[
  At 07:10 the chat itself adds a line, and this line has no colon after the unit: #h(2mm) #bubble(D.chat.d)
  #part("a", m: 1)[`find` finds no #k("\": \""), so `cut` is #blank(w: 12mm).]
  #part("b", m: 1)[In a slice, Python takes this number as the last position, and a slice stops before its end. \ So `unit` is #blank(w: 56mm).]
  #part("c", m: 1)[Python goes on and prints #k(D.nomark.prints.at(0)). The Java stops at line 3 with an error. Which would you rather have, if you looked after the bot? Why? #ln(1)]
]
#Q(5, parts: true)[
  A helper changed one number in the Python. For the line from \#10-123, the bot now prints #h(1mm) #k("07:06 floor #10: Not me.") #h(1mm) and then #k("NOT ME.")
  #part("a", m: 1)[The helper changed line #blank(w: 10mm).]
  #part("b", m: 1)[The line now says #blank(w: 56mm)]
  #part("c", m: 1)[With the faulty line, the first line printed for #k("07:05 #04-02: Slippers gone!") is #blank(w: 58mm)]
]
#Q(6, parts: true)[
  Java does the same jobs with other words: #h(1.5mm) `charAt` #h(2.5mm) `contains` #h(2.5mm) `indexOf` #h(2.5mm) `substring`
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    grid(columns: (1fr, 1.12fr), column-gutter: 4mm,
      half((27mm, 1fr), ([Python], [Java]), (k("len(line)"), k("line.length()"), k("line[0]"), [`line.`#blank(w: 16mm)`(0)`], k("line[6:12]"), [`line.`#blank(w: 16mm)`(6, 12)`])),
      half((27mm, 1fr), ([Python], [Java]), (k("line.find(\"#\")"), [`line.`#blank(w: 16mm)`("#")`], k("\"lift\" in line"), [`line.`#blank(w: 16mm)`("lift")`], k("line[-1]"), [`line.charAt(`#blank(w: 24mm)`)`])))
  })
  #part("a", m: 2)[Fill in the five gaps.]
  #part("b", m: 1)[In Python, #k("line[6:99]") gives the rest of the line, and no error. What does #k("line.substring(6, 99)") do in Java? #ln(1)]
]

#page-end()
#Q(7, parts: true)[
  The bot wants to shout, and to speak for the whole block.
  #v(0.3mm)
  #grid(columns: (58mm, 1fr), column-gutter: 5mm, align: (left + top, left + top),
    listing(D.py_keep, lang: "python", size: 7.6pt),
    {
      part("a", m: 1)[The program prints #blank(w: 28mm).]
      part("b", m: 1)[Why like that? What happened to the two new strings? #ln(1)]
    })
  #part("c", m: 1)[Write line 2 again, with `upper`, so that `message` becomes `NOT ME.` #blank(w: 46mm)]
]

#land(3)
#Q(8, parts: true)[
  The QR code on the first page of this flat holds an address. Here it is on a ruler, as the string `url`.
  #ruler(D.url, w: 3.9mm, tall: 5.2mm, size: 7.4pt, num: 5pt)
  #part("a", m: 1)[#k("url.find(\"u\")") is #blank(w: 12mm) #h(1fr) and #k("url.find(\"u=\")") is #blank(w: 12mm). #h(1fr)]
  #part("b", m: 1)[With #k("mark = url.find(\"u=\")"), the slice #k("url[mark + 2:]") is #blank(w: 22mm).]
  #part("c", m: 1)[#k("url[8:20]") is #blank(w: 36mm).]
]
#Q(9, parts: true)[
  Inside the site, every flat also has a short name. For this flat, #k("code = \"B2.1.2\""), and the short name is `B2-0102`. Two pupils make it from the code.
  #v(0.2mm)
  #grid(columns: (auto, 1fr), column-gutter: 3mm, row-gutter: 1.6mm, align: (left + horizon, left + horizon),
    cond([WAY 1], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em), k("name = code[0:2] + \"-0\" + code[3] + \"0\" + code[5]"),
    cond([WAY 2], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em), [#k("r = code.replace(\".\", \"0\")") #h(3mm) then #h(3mm) #k("name = r[0:2] + \"-\" + r[2:]")])
  #part("a", m: 1)[In way 2, `r` is #blank(w: 24mm).]
  #part("b", m: 1)[Like that also can? For #k("\"A1.3.4\""), way 1 gives #blank(w: 24mm) and way 2 gives #blank(w: 24mm).]
  #part("c", m: 1)[Both ways go wrong for #k("\"B2.10.2\""), a flat of a tenth section. Why? #ln(1)]
]
#Q(10)[
  #grid(columns: (1fr, auto), column-gutter: 7mm, align: (left + top, left + top),
    [Gostan means reverse. Here #k("word = \"mooncake\""). Each slice gave the word beside it. Write the positions above the boxes, then fill in the numbers. One mark for each letter.],
    move(dy: -1.4mm, ruler(D.word, w: 6mm, tall: 6mm, numbers: false, room: 4.2mm)))
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (7mm, 1fr, 17mm, 1.5fr, 17mm), rows: (auto,) + (6mm,) * 3, align: (left + horizon, left + horizon, center + horizon, left + horizon, center + horizon), inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([], [the slice], [it gives], [the slice], [it gives]),
      [(a)], [`word[`#blank(w: 7mm)`:`#blank(w: 7mm)`]`], [`moon`], [`word[`#blank(w: 7mm)`:]`], [`cake`],
      [(b)], [`word[`#blank(w: 7mm)`:`#blank(w: 7mm)`]`], [`on`], [`word[`#blank(w: 7mm)`]`], [`k`],
      [(c)], [`word[0] + word[`#blank(w: 7mm)`:]`], [`make`], [`word[`#blank(w: 7mm)`] + word[1:3] + word[`#blank(w: 7mm)`]`], [`cook`])
  })
]
#sec([Jio a friend], [set your own question], note: [Work out the answer first. Then swap books and mark each other's answers.])
Turn the dial of question 10: choose a word of six letters or more that hides two smaller words. Write a slice for each, with its numbers missing.
#jio-box(q-lines: 2, a-lines: 1)

#page-end()
#land(4)
#Q(11, parts: true)[
  The bot gives every message a tag: its unit, and the number of characters in the message. The program is shown in Python and in Java, and the two print the same lines.
  #v(0.3mm)
  #pad(right: -9mm, grid(columns: (78mm, 1fr), column-gutter: 3mm,
    listing(D.py_tag, lang: "python", title: "The tags in Python", size: 7.2pt),
    listing(D.jv_tag, lang: "java", title: "The tags in Java", size: 7.2pt)))
  #part("a", m: 2)[During `tag(a)`, state the value of `cut` #blank(w: 14mm) and the value of #k("len(words)") #blank(w: 14mm)]
  #part("b", m: 2)[State the two lines that the program prints. #h(1fr) #blank(w: 34mm) #h(4mm) #blank(w: 34mm)]
  #part("c", m: 3)[The chat adds the line #k("c = \"07:10 #02-06 left the chat\""). In Python, `tag(c)` gives no error. State the value of `cut`, and explain why the tag that comes back is wrong. #ln(3)]
  #part("d", m: 2)[Outline a change to `tag`, so that a line with no #k("\": \"") gives the text #k("not a message"). #ln(2)]
]

#sec([Knock next door], [other points of view], note: [The same idea looks different from each flat. Knock on at least two doors.])
#K(1)[Inside the machine, every character is a number: `A` is 65, `U` is 85 and `a` is 97. The bot sorts `auntie`, `lift` and `Uncle` by these numbers, and `Uncle` comes first. Why like that? What should the bot do to each word before it compares?][#ln(2)]
#K(2)[Zhng the bot. It should greet each neighbour by floor, as in #k("Good morning, floor 10!") Write the lines that make this greeting from any line of the chat. Use Python or Java.][#ln(3)]
#v(1fr)
#align(right, text(size: 8.8pt, fill: soft-ink)[Meanwhile, in the chat: #h(2mm) #bubble(D.chat.later)])

#page-end()
#sec([Knock next door], [one more door])
#K(7)[Last time, one SMS held 160 characters at most, and every SMS cost money. A message of 173 characters must be cut. Can or not: does #k("message[0:160]") keep exactly what fits? How many characters are lost, and from which end?][#ln(2)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([The first character of a string is at position 1.], [#k("line[6:12]") gives the characters at positions 6 to 12.], [#k("message.upper()") changes `message` into capital letters.])

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.2.2")[Door \#07 says 160 characters. One SMS held 140 bytes. How many bits did each character get? Show your working.][#ln(1)]
    M("B2.1.1")[#k("len(words)") is an integer. Python refuses #k("\"x\" + 9"), and Java gives `x9`. What must Python do to the 9 first? #blank(w: 22mm)]
    M("B2.4.2")[For one character, `find` is a linear search: it looks at the characters one at a time, from the left. On the first ruler, how many characters does #k("line.find(\"#\")") look at? #blank(w: 12mm)]
    M("B2.2.2")[A string is a row of characters. In \#02-02 you will meet lists: rows of anything, counted from 0 in the same way.]
  },
  {
    sec([Double confirm], [before you move on])
    can-table(inset-y: 2.4pt, widths: (1fr, 11.5mm, 11.5mm, 18.5mm))
    v(-1.6mm)
    text(size: 8.8pt)[#tick-box #h(2pt) Marked on the site. #h(1fr) Date #blank(w: 20mm)]
    v(1mm)
    align(center, grid(columns: (auto, auto, auto), column-gutter: 5mm, align: (center + horizon, center + horizon, left + horizon),
      window(F.no, w: 15mm, h: 12.5mm), chop(F.code, r: 9.6mm),
      text(size: 8.4pt, fill: soft-ink)[Code \ #text(font: "Fira Mono", size: 8.4pt, weight: 700, fill: ink, F.code)]))
    v(3mm)
    notice([Relak one corner], turn: -0.8deg, fill: c.tint)[
      Gostan a string. In Python, #k("word[::-1]") gives a word backwards, so #k("\"gostan\"[::-1]") is `natsog`. Some words stay the same: noon, kayak and malam (night, in Malay). Malayalam, a language of south India, is one more, if it starts with a small m.
    ]
  })

#sec([Lobang], [exam tips])
- Before you slice, write the positions above the characters. Count from 0.
- In a slice, the end is not taken. The number of characters is the end minus the start.
- When a method gives back a new string, say where the new string is kept.

#v(1fr)
#next-door-line[A program meets a line that it cannot read.]
]

#let key = keyplan(
  doors-note: [The other seven open in \#01-01, \#01-03 and \#01-04. The level shows all ten.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the two worked examples, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, two doors, then Landing 4 in 14 minutes.
    ]
    kp([Play it out], [before question 1])[Seven pupils stand in a row. Each holds one character of `#10-123` on a card, and the class numbers them from 0. Call a slice, such as #k("[1:3]"): the pupils in it step forward, and the class reads them out. Call #k("[1:]"), #k("[:3]") and #k("[-1]"). Then call #k("find(\"1\")"): only the first `1` may raise a hand.]
    kp([Two speeds], [same flat])[*More time:* stay on the first ruler, with a finger on each box, and do question 1 aloud. \ *Flying:* a slice can take steps. #k("word[::2]") takes every second character: what is #k("\"mooncake\"[::2]")? Find a slice that gives `ekac`.]
    kp([Sources], [for the facts])[#F.map.facts.map(x => x.source).join([ \ ])]
  })
