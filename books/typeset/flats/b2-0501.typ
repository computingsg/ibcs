// Blk 5 #05-01: reading and writing files. Its plan is blueprint/maps/b2-0501.json, and its listings, its files
// and the picture of the worked example come from code/make_b2_0501_data.py, which runs the printed code.
#import "../flat.typ": *
#let (F, opener, land, Q, K, M, can-table, next-door-line, flat-pages, keyplan, kp) = kit("B2.5.1", compact: true)
#let D = json("../gen/b2-0501.json")
#let c = F.colour

#let k(s) = box(raw(s))
// what a file holds, written as code writes it: a line end shows as \n
#let held(s) = k(s.replace("\n", "\\n"))
#let small-note(body) = {
  set par(leading: 0.5em)
  text(size: 8.6pt, fill: soft-ink, body)
}
// a table with a ruled head, for answers
#let ruled(cols, heads, rows, row-h: 5.8mm, first: left) = table(columns: cols, rows: (auto,) + (row-h,) * calc.quo(rows.len(), cols.len()), align: (x, y) => (if x == 0 { first } else { center }) + horizon, inset: (x: 3.4pt, y: 2.4pt),
  stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
  ..thead(..heads), ..rows)
#let ha(x) = hand(size: 9.6pt, str(x))

// ---------- the pictures ----------
// A file as a row of characters: one box for each character. A line end has a tinted box that shows \n.
// The place mark is a small triangle under the row, in front of the character that would be read next.
#let strip(s, mark: none, w: 5.6mm, tall: 5.8mm, size: 9.2pt, none-w: 17mm) = {
  let cs = s.clusters()
  let n = cs.len()
  let wide = if n == 0 { none-w } else { n * w }
  box(width: wide + 2.4mm, height: tall + 3.4mm, {
    if n == 0 {
      place(top + left, dx: 1.2mm, rect(width: none-w, height: tall, radius: 1pt, stroke: (paint: concrete, thickness: 0.7pt, dash: "dashed")))
      place(top + left, dx: 1.2mm, box(width: none-w, height: tall, align(center + horizon, text(size: 7.6pt, fill: soft-ink)[empty])))
    } else {
      place(top + left, dx: 1.2mm, grid(columns: (w,) * n, rows: (tall,),
        ..cs.map(ch => grid.cell(align: center + horizon, stroke: 0.6pt + ink, fill: if ch == "\n" { c.tint } else { white },
          mono(if ch == "\n" { "\\n" } else { ch }, size: if ch == "\n" { size - 1.6pt } else { size }, weight: 500)))))
    }
    if mark != none {
      place(top + left, dx: 1.2mm + mark * w - 1.2mm, dy: tall + 0.6mm, polygon(fill: c.deep, (0mm, 2.3mm), (1.2mm, 0mm), (2.4mm, 2.3mm)))
    }
  })
}
#let mark-sign = box(baseline: -8%, polygon(fill: c.deep, (0mm, 2mm), (1.05mm, 0mm), (2.1mm, 2mm)))
#let film-says = (
  [The place mark #mark-sign is at the start of the file.],
  [It takes every character up to the line end, and with it.],
  [The file is empty at once, before anything is written.],
  [Five new characters go in. Closing finishes the job.],
)
#let film = block(width: 100%, above: 0.8em, below: 0.7em, breakable: false,
  grid(columns: (1fr,) * 4, column-gutter: 3.4mm, row-gutter: 1.5mm, align: left + top,
    ..D.film.map(f => [#goal(f.step)#h(3pt)#cond(upper(f.does), weight: 700, size: 7.6pt, fill: c.deep, track: 0.06em)]),
    ..D.film.map(f => strip(f.file, mark: f.mark)),
    ..film-says.map(s => { set par(leading: 0.45em); text(size: 8.4pt, fill: soft-ink, s) })))

#assert(D.count.before == "1402\n" and D.count.after == "1403\n" and D.count.says == "Good morning number 1403", message: "the worked example goes from 1402 to 1403")
#assert(D.count.your_turn == "99\n" and D.count.start == "9\n", message: "Your turn starts from 99, and question 1 from 9")
#assert(D.note.before == "ok\n" and D.note.writes == "hi\n", message: "question 2: the note holds ok, and two programs write hi")
#assert(D.chat.len() == 4 and D.chat.at(1) == "" and D.first_row.count == 1, message: "question 4: four lines, the second one blank")
#assert(D.packets.lines == ("10", "8", "$20", "", "ten", "6") and D.packets.total == 24 and D.packets.skipped == 3, message: "question 8 names the boy's six lines and what flat B2.1.3 shows for them")
#assert(D.grow.chars == 5 and D.grow.more == 6, message: "question 9: five characters, then six")
#assert(D.late.count == 2 and D.late.limit == 10 and D.late.at("class") == "4A" and D.late.file.len() == 5, message: "question 11 names the class, the limit and what the code outputs for the file shown")
#assert(D.no_close.python == D.count.after and D.no_close.java == "", message: "question 5 says what each file holds without the close")
#assert(D.seek == 4000, message: "door 7 names line 4,000")
#let pages = flat-pages[
#opener(
  before: (("B2.1.2", [strings]), ("B2.1.3", [exceptions]), ("B2.3.3", [loops])),
  story: [The site saves a game's high scores in a file, in lesson B2.5.1.],
  agak: [Blk 16’s chat has a bot: a small program on the block's laptop. At 06:00 every morning the auntie of \#09-04 greets the block, and the bot answers with its count: #k("Good morning number 1402"). Last night the laptop restarted. This morning the bot said #k("Good morning number 1"). A variable is gone when its program stops. A file stays.

    #block(width: 100%, fill: c.tint, radius: 3pt, inset: (x: 8pt, top: 5pt, bottom: 6pt), above: 0.8em, {
      set text(size: 9.4pt)
      cond([YOUR GUESSES], weight: 700, size: 7.6pt, fill: c.deep, track: 0.08em)
      h(3mm)
      text(size: 8.2pt, fill: soft-ink)[Come back after question 6.]
      v(1.6mm)
      grid(columns: (1fr, auto), row-gutter: 3.2mm, align: (left + bottom, right + bottom),
        [(a) The count now lives in a file, which holds `1402`. The bot opens the file to write the new count. An error stops it before it writes. What does the file hold now?], blank(w: 16mm),
        [(b) The bot calls `write` three times, each time with the two letters `ok`. How many lines does the file have?], blank(w: 16mm),
        [(c) A file has 5 lines. The bot reads it line by line and stops at its end. How many times does it ask for a line?], blank(w: 16mm))
    })])

#sec([Like this], [a count that stays], note: [The numbers in circles are the steps of the picture.])
The count lives in `count.txt`, a file of one line. Each morning the bot reads that line, adds 1 and writes the new count back. A file is a row of characters, and the line end is one of them. Code writes it as #k("\\n").
#film
#grid(columns: (68mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
  listing(D.py_count, lang: "python", title: "Python", size: 7.2pt, tags: D.tags_py),
  listing(D.jv_count, lang: "java", title: "Java", size: 7.2pt, tags: D.tags_jv))
#v(-1.6mm)
#small-note[Both print #k(D.count.says). The Java stands in a `main` whose header ends with #k("throws IOException"), in a file that begins with #k("import java.io.*;"). In Python, `text` holds the line end too: five characters. Java's `readLine` leaves the line end out: four.]
#tint-note([Your turn])[The file holds `99` and a line end. After the bot has run, the file holds #blank(w: 9mm) characters, and the screen shows #k("Good morning number") #blank(w: 12mm).]

#page-end()
#sec([Die die must know], [three facts and the lines to know], note: [`name` stands for the name of a file, such as #k("\"chat.txt\"").])
#grid(columns: (1fr, 1fr, 1fr), column-gutter: 4mm,
  ..(
    (1, [A text file is a row of characters.], [In this flat a line end is one of them, #k("\\n"). `write` adds none by itself.]),
    (2, [The mode is chosen at `open`.], [#k("\"r\"") reads from the start. #k("\"w\"") empties the file first. #k("\"a\"") writes after the end.]),
    (3, [Reading moves a place mark.], [After the last line, Python's `readline` gives #k("\"\"") and Java's `readLine` gives `null`.]),
  ).map(((n, a, b)) => block(width: 100%, height: 18.8mm, fill: c.tint, radius: 3pt, inset: (x: 7pt, y: 5pt), stroke: (left: 2.4pt + c.deep))[#set text(size: 9.5pt); #set par(leading: 0.53em); #box(width: 4.5mm, height: 0pt, place(left + bottom, dy: 0.8mm, goal(n)))*#a* #b]))
#block(width: 100%, above: 0.8em, below: 0.7em, {
  set text(size: 9.2pt)
  table(columns: (44mm, 53mm, 1fr), align: left + horizon, inset: (x: 4pt, y: 2.6pt),
    stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
    ..thead([to say], [Python], [Java]),
    [open a file to read it], k("reader = open(name, \"r\")"), k("new BufferedReader(new FileReader(name))"),
    [open to write: it is emptied], k("writer = open(name, \"w\")"), k("new FileWriter(name)"),
    [open to add at the end], k("writer = open(name, \"a\")"), k("new FileWriter(name, true)"),
    [read the next line], k("line = reader.readline()"), k("line = reader.readLine();"),
    [read all that is left], k("text = reader.read()"), [a loop of `readLine`],
    [write text, then close], [#k("writer.write(\"ok\\n\")") #h(1.5mm) #k("writer.close()")], [the same two calls, with semicolons],
    [or let it close by itself], text(size: 0.94em, k("with open(name, \"w\") as writer:")), text(size: 0.94em, k("try (FileWriter writer = new FileWriter(name)) {")))
})

#sec([Same same but different], [the stairs], note: [Each landing keeps most things the same and changes a little more.])
#land(1)
#Q(1, parts: true)[
  On a new laptop, `count.txt` holds `9` and a line end. The worked program runs on two mornings.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((31mm, 1fr, 40mm, 30mm), ([], [the screen shows], [the file holds], [characters in the file]),
      ([at the start], [], held(D.count.start), ha(D.count.start.len()),
       [after morning 1], [#k("Good morning number") #blank(w: 12mm)], [], [],
       [after morning 2], [#k("Good morning number") #blank(w: 12mm)], [], []), row-h: 5.9mm)
  })
  #part("a", m: 2)[Fill in the two rows. Write #k("\\n") for a line end, as in the first row.]
  #part("b", m: 1)[On morning 2, how many characters does `text` hold? #h(2mm) In Python #blank(w: 9mm) #h(3mm) In Java #blank(w: 9mm)]
]
#Q(2, parts: true)[
  `note.txt` holds `ok` and a line end. Four programs each start from this file. Each one opens the file, writes or does not write, and closes it.
  #block(width: 100%, above: 0.6em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((22mm, 28mm, 34mm, 1fr), ([program], [it opens with], [then it writes], [the file holds, afterwards]),
      ([1], k("\"w\""), held(D.note.writes), [],
       [2], k("\"a\""), held(D.note.writes), [],
       [3], k("\"w\""), [nothing], [],
       [4], k("\"a\""), [nothing], []), row-h: 5.7mm, first: center)
  })
  #part("a", m: 2)[Fill in the last column. Write #k("\\n") for a line end, and “empty” for a file with no characters.]
  #part("b", m: 1)[After program 2, a fifth program adds `hi` three times, with no line end. Lines in the file: #blank(w: 9mm)]
]
#Q(3, parts: true)[
  The gecko changes one letter of the worked program: the #k("\"w\"") becomes #k("\"a\""). In Java it adds #k(", true") after the file's name. The file holds `1402` and a line end, and the bot runs on three mornings.
  #part("a", m: 2)[After the three mornings the file has #blank(w: 9mm) lines: the first is #blank(w: 14mm) and the last is #blank(w: 14mm).]
  #part("b", m: 1)[On the third morning the screen shows #k("Good morning number") #blank(w: 14mm).]
  #part("c", m: 1)[Which line of the file does the bot read every morning? Why is it never the newest count? #ln(1)]
]

#page-end()
#land(2)
#Q(4, parts: true)[
  `chat.txt` keeps the chat, one message on a line. This program counts the lines with a greeting. Each row of the table is one call of `readline`, which Java spells `readLine`.
  #block(width: 100%, above: 0.5em, below: 0.4em, breakable: false, grid(columns: (64mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.py_mornings, lang: "python", title: "Python", size: 7.2pt),
    listing(D.jv_mornings, lang: "java", title: "Java", size: 7.2pt)))
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((12mm, 1fr, 27mm, 31mm), ([call], [what it meets in the file], [the loop's test], [`count`, afterwards]),
      ([#D.first_row.call], text(size: 8.6pt, k(D.chat.at(0))), ha(D.first_row.test), ha(D.first_row.count),
       [2], [a blank line], [], [],
       [3], text(size: 8.6pt, k(D.chat.at(2))), [], [],
       [4], text(size: 8.6pt, k(D.chat.at(3))), [], [],
       [5], [no line is left], [], []), row-h: 5.6mm, first: center)
  })
  #part("a", m: 2)[Fill in the four empty rows: true or false, and the count.]
  #part("b", m: 1)[What `line` holds, in your language: #h(1mm) at the blank line #blank(w: 16mm) #h(2mm) after the last line #blank(w: 16mm)]
  #part("c", m: 1)[The body of the loop runs #blank(w: 9mm) times, and the program asks for a line #blank(w: 9mm) times.]
]
#Q(5, parts: true)[
  The gecko deletes one line of the worked program: #k("writer.close()"). Both languages still print #k(D.count.says). Afterwards Python's file holds #held(D.no_close.python). Java's file is empty.
  #part("a", m: 1)[No line of the program deletes anything. Which step of the picture emptied Java's file? #blank(w: 9mm)]
  #part("b", m: 1)[Where was the new count when the Java program ended? #blank(w: 50mm)]
  #part("c", m: 1)[What does the Java program do on the next morning, and why? #ln(1)]
  #v(0.4mm)
  #small-note[On this laptop Python's count reached the file. You cannot rely on that without a close, says Python's own tutorial.]
]
#Q(6, parts: true)[
  Each row is one step of a program. Python and Java agree on every row.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, {
    set text(size: 9.4pt)
    ruled((1fr, 22mm, 34mm), ([the step], [it runs], [it stops with an error]),
      ([opening, to read, a file that is not there], tick-box, tick-box,
       [opening, to add, a file that is not there], tick-box, tick-box,
       [reading a line when the place mark is at the end of the file], tick-box, tick-box,
       [reading a line from a reader that has been closed], tick-box, tick-box,
       [opening, with #k("\"w\""), a file that holds a year of chat], tick-box, tick-box), row-h: 5.5mm)
  })
  #part("a", m: 2)[Tick one box in each row.]
  #part("b", m: 1)[After the last step, how many lines of the year's chat are left? #blank(w: 9mm)]
  #part("c", m: 1)[Name the exception for a file that is not there, in your language. #blank(w: 46mm)]
]

#page-end()
#land(3)
#Q(7, parts: true)[
  Two more ways to visit every line. Python's `for` takes the next line by itself. Java's `Scanner`, from #k("java.util"), asks first whether a line is left. Each program then closes the reader and prints `lines`.
  #block(width: 100%, above: 0.5em, below: 0.3em, breakable: false, grid(columns: (62mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.for_top.python, lang: "python", title: "Python", size: 7.2pt),
    listing(D.for_top.java, lang: "java", title: "Java", size: 7.2pt)))
  #part("a", m: 1)[For the `chat.txt` of question 4, each of them prints #blank(w: 9mm).]
  #part("b", m: 1)[Question 4 loses the reading line inside its loop. Now the loop #blank(w: 46mm).]
  #part("c", m: 1)[Which of the three loops has no such line to lose? #blank(w: 40mm)]
]
#Q(8, parts: true)[
  A boy types what was in each of his red packets into a file, `packet.txt`: `10`, `8`, `$20`, a blank line, `ten` and `6`. The program prints #k(str(D.packets.total) + " " + str(D.packets.skipped)): its total, and the number of lines skipped.
  #block(width: 100%, above: 0.5em, below: 0.2em, breakable: false, grid(columns: (64mm, 1fr), column-gutter: 4mm, align: (left + top, left + top),
    listing(D.packets_loop.python, lang: "python", title: "Python: the loop, with three gaps", size: 7.2pt, start: D.packets_loop.python_from),
    listing(D.packets_loop.java, lang: "java", title: "Java: the loop, with three gaps", size: 7.2pt, start: D.packets_loop.java_from)))
  #small-note[Before the loop the program opens the file and sets `total` and `skipped` to 0. After it, it closes the file and prints.]
  #part("a", m: 3)[Write what stands in each gap, in your language. \ A #blank(w: 36mm) #h(3mm) B #blank(w: 46mm) #h(3mm) C #blank(w: 38mm)]
  #part("b", m: 1)[Which three lines of the file does the program skip? #blank(w: 62mm)]
]
#Q(9, parts: true)[
  `1402` and a line end are #D.grow.chars characters. Many mornings later the file holds #D.grow.more for the first time.
  #part("a", m: 1)[The count in the file is now #blank(w: 16mm).]
  #part("b", m: 1)[Starting from the file with `1402`, the bot has run on #blank(w: 16mm) mornings.]
  #part("c", m: 1)[At one greeting a day, is that nearer to 2 years, 20 years or 200 years? #blank(w: 16mm)]
]
#Q(10)[
  Write one line of code for each, in your language. `reader`, `writer`, `line` and `count` are in use.
  #block(width: 100%, above: 0.6em, below: 0.2em, breakable: false, {
    set text(size: 9.4pt)
    table(columns: (62mm, 1fr), rows: (auto,) + (6.1mm,) * 3, align: left + horizon, inset: (x: 3.4pt, y: 2.4pt),
      stroke: (x, y) => (bottom: 0.6pt + if y == 0 { ink } else { rule-grey }, top: if y == 0 { 0.6pt + ink } else { none }),
      ..thead([in words], [one line of code]),
      [Open `chat.txt` to add at its end.], [],
      [Read the next line into `line`.], [],
      [Write `count` and a line end.], [])
  })
]

#page-end()
#land(4)
#Q(11, parts: true)[
  #grid(columns: (1fr, 34mm), column-gutter: 6mm, align: (left + top, left + top),
    [A school's late-coming book is a file, `late.txt`. Each line holds a class of two characters, a space, and the minutes that a pupil was late.
     #part("a", m: 2)[A line is added to the file for each pupil who comes late. State the mode in which the file is opened to do this, and explain what the other mode for writing would do to the book. #ln(2)]],
    listing(D.late.file, lang: none, title: "late.txt", size: 7.6pt))
  #part("b", m: 5)[Construct code that reads `late.txt` and outputs the number of pupils of class #D.late.at("class") who were more than #D.late.limit minutes late. For the file shown, it outputs #D.late.count. #v(0.6mm) #code-paper(rows: 12, gap: 6mm)]
  #part("c", m: 1)[State what your code outputs when `late.txt` is empty. #blank(w: 30mm)]
]

#sec([Jio a friend], [set your own question])
Write a `chat.txt` of three lines for a friend, with one trap: a blank line, a greeting with a small g, or a line that greets twice. Your friend says what the program of question 4 prints. Check it call by call.
#jio-box(q-lines: 3, a-lines: 2)

#sec([Knock next door], [other points of view], note: [The same file looks different from each flat. Knock on at least two doors.])
#K(3)[Break the program of question 4. For an empty `chat.txt` it prints #blank(w: 9mm). For one line, `Good morning`, with no line end, it prints #blank(w: 9mm). Name one more file worth a test, and what it tests.][#ln(1)]

#page-end()
#sec([Knock next door], [two more doors])
#K(6)[Some chat apps can save a whole chat as a text file: every message, with its time and its sender. Name one thing that the times in the bot's `chat.txt` tell about a household, which nobody typed. Then write one rule for the keeper of this file.][#ln(2)]
#K(7)[Songs once came on a cassette: a long tape in a small case. To hear the fifth song, you wound the tape past the first four. A text file is read in the same way, from its start. The bot wants line #k("4000") of the chat. How many lines must it read first? #blank(w: 14mm) #h(1mm) Ask someone who used cassettes how they found a song in the middle of a tape.][#ln(1)]

#sec([Down the chute], [ideas to throw away], note: [Each sentence sounds right and is wrong. Cross it out and write a true one.])
#chute([Opening a file with #k("\"w\"") adds the new text after the old text.], [`write` starts a new line each time it is called.], [The text is in the file as soon as `write` has run.])

#grid(columns: (1fr, 78mm), column-gutter: 7mm, align: (left + top, left + top),
  {
    sec([Letterbox], [mail from other flats])
    M("A1.1.7")[The bot's variable `count` lives in RAM, and `count.txt` lives on the laptop's SSD. Which of the two keeps what it holds when the laptop restarts? #blank(w: 22mm)]
    v(1.2mm)
    M("B2.1.3")[A bad line raises an exception before #k("reader.close()") is reached. The close must run whatever happens. In which part does it stand: `try`, `except` (Java: `catch`) or `finally`? #blank(w: 18mm)]
    v(1.2mm)
    M("B2.4.2")[Binary search jumps to the middle. A file that is read line by line cannot jump. Where must the bot put the lines first? #blank(w: 22mm)]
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
      A notice in the lift: “To the neighbour who opened the chat's file with #k("\"w\""): four years of good mornings are gone. Auntie of \#09-04 has kindly offered to send every one of them again.”
    ]
  })

#sec([Lobang], [exam tips])
- Say the mode when you open a file, and close every file that you opened. Each can earn a mark.
- Read the next line inside the loop. A loop that forgets this never reaches the end of the file.
- A line from a file is text. Turn it into a number before you add it or compare it.

#v(1fr)
#next-door-line[Bring every trace. This problem set mixes the whole block.]
]

#let key = keyplan(
  doors-note: [This level has one flat. It knocks again on three of the ten doors that Levels 1 to 4 opened.],
  side: {
    kp([Time], [two lessons and one homework])[
      + Lesson: Agak-agak, the picture of the file, both listings, Landing 1.
      + Homework: Landing 2, marked on the site.
      + Lesson: Landing 3 in pairs, Landing 4 in 15 minutes, then two doors.
    ]
    kp([Play it out], [before the listings])[A strip of paper on the board is the file: `1402` and a line end, one character to a square. A pupil's finger is the place mark. For #k("\"w\""), take the strip down and put up an empty one before anyone writes. For #k("\"a\""), the writer starts at the right-hand end.]
    kp([Two speeds], [same flat])[*More time:* act question 4 with five cards: four lines of the chat, and one card that says “the end”. \ *Flying:* give `write` the number itself, with no text around it: #k("writer.write(count)"). Python stops. Java runs to its end. Open `count.txt` after each, and explain what is in it.]
    kp([Sources], [for the facts])[#text(size: 8.4pt, F.map.facts.map(x => x.source).dedup().join([ #h(2pt)·#h(2pt) ]))]
  })
