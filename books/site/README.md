# The workbook's pages on the site

`../index.html` is the only page. `boot.js` runs first and hides the landing page when the address has `?u=`.
`book.js` then draws either the landing page or the page of one unit or problem set, from the files in `data/`.
`places.js` knows where each of them stands in the estate (`P.address('A1.3.4')` is `Blk 1 #03-04`), what it is called,
and what a learner means who types a code or an address (`P.find('1-0304')` is `{ go: 'A1.3.4' }`).
`book.css` is the look of the book on a screen. `sims.js` follows the printed sorts, searches and recursive
functions step by step, and loads the trolley of B1.1.2 by the steps on its page, `chart.js` walks a flowchart and draws it, `uml.js` draws the class boxes of Blk 6 and reads a typed line of one, `gates.js` draws circuits, truth tables and Karnaugh maps and judges a typed expression of logic, `network.js` draws maps of networks, ladders of messages, labels inside labels, bits with a prefix, the letterboxes of a block, strips of minutes, rounds, the front of a switch, checks in a row and a medium with its signals, and judges a typed address of a network and the letterboxes that a learner chooses, `adt.js` draws linked lists, arrays, trees, hash tables and sets as circles, `neurons.js` draws a neuron with its two halves, networks, sheets of numbers with a window, a filter and a map, and trays with holes, `tables.js` draws the tables of a database with their keys, schemas, joins, diagrams of entities and what hangs on what, `learning.js` draws the fields of dots, trees of questions, matrices, curves and the cut through Blk 31 of Blk 4, `sql.js` runs typed SQL in a worker (`sql-worker.js`), where SQLite answers and `sql-judge.js` marks, `fresh.js` and the scripts in `fresh/` make the fresh questions, and `labkit.js` and the scripts in `labs/` are the labs. Nothing here is
built: the files are served as they are.

The landing page loads `boot.js`, `places.js`, `book.js` and `data/index.json`, and no other script. What a page needs beyond those is named
in the index under `uses`, with a list for each view: `{ "book": ["network"], "fresh": ["network", "chart"], "lab": ["sims", "fresh"] }`.
`book.js` loads those scripts together with the page's data and then draws. A script counts as needed when it draws a picture on that
page, when it judges a typed answer there (`gates.js` for `bool`, `network.js` for `v4`, `v6` and `nest`, `uml.js` for `uml`,
`sql.js` for `sql`, `sims.js` for `own`), or when a unit's fresh questions or its lab name it. Nobody types these lists:
`node books/tools/uses.js write` works them out from the data, from every fresh question and from the labs, and `check-site.js` fails
when one is out of date. So run it after every change of them, and after the private step has written the data. When a script does not
come, the page marks the book without it, and says where a picture is missing.

A unit's page has up to three views, as tabs under its title: `?u=B2.4.2` marks the book, `?u=B2.4.2&do=fresh`
has the fresh questions, and `?u=B2.4.2&do=lab` has the unit's lab if it has one. The QR codes in the book open
the first, and that link does not change. A problem set has the code of its section: `?u=B2.4`. After `?u=` an old door
code (`B2-0402`) or an address (`Blk 5 #04-02`) is sent on to the same page. `./#blk-5` and `./#playground` open the
landing page at that part of the estate.

In the files the old words stay: a unit is a flat (`kind: "flat"`, `flats`), a problem set is a party (`kind: "party"`,
`parties`), a section of the syllabus is a floor (`floors`), and the door codes of the first booklets, such as `b2-0402`
for B2.4.2 and `b2-04` for the problem set B2.4, are the names of the files and the keys of the kept marks. No page shows
them.

## Files in `data/`

They are made by a step that is kept out of this repository (see the README one folder up). Do not edit them
by hand: `node books/tools/check-site.js` compares them with the plans.

`index.json` lists all 112 units as `[code, old door code, title, HL only (1 or 0), pages]`, the names of the
sections (`floors`), landings, forms and doors, and what is open: `open` for units and `parties` for problem sets.
`places` is the table of `blueprint/places.json`, without its note: the six blocks with their levels, the playground, and
the address of every unit and every problem set. `booklets` gives the PDFs to print, each under its name
(`blk-1-level-3`): its `file`, its number of `pages`, its `date`, and the sections whose `units` and whose `problems` it
holds. The problem sets of a block have a booklet of their own, and the playground has one for both.

A unit, such as `b2-0402.json`:

| Key | What it holds |
| --- | --- |
| `code`, `door`, `title`, `level`, `pages` | As in the blueprint. `level` says who learns it: SL and HL, or HL only |
| `block`, `floor`, `flat` | The three parts of the syllabus code: B2, 4 and 2 for B2.4.2. Where the unit stands is in `places` of the index |
| `goals`, `can` | The goals of the unit and its four "I can" lines |
| `at` | The first and the last page of the unit in its booklet, as printed at the foot of the page |
| `marks` | The marks of the stairs, the doors and the letters, and their total |
| `agak`, `turn`, `chute`, `relak`, `bye` | Rooms with no marks: lists of parts |
| `stairs` | The questions: `q`, `land` (1 to 4), `form`, `tag` and `keeps` (what changes and what stays), `marks`, `page` (in the booklet), `can` (which "I can" lines it tests) and `parts`. When the question tests more than one line, each part has a `can` of its own, and the marks of a part count only for the lines that it tests |
| `doors`, `letters` | Knock next door and Letterbox, each with `marks`, `page` and `parts` |
| `next` | The next unit of the level, or the problem set of the level after its last unit |
| `sl` | On the last unit that SL learns, when units for HL only follow it: the problem set where SL goes next (`code`), and the questions there that are for SL (`from` and `to`) |

A problem set, such as `b2-04.json`, has `questions` in place of the rooms. Each has `from` (the units it draws
on) and `hl` when it is for HL only. `boxes` gives what the boxes with a thick edge add up to, as printed.
`flats` lists the units that the set mixes: the units of its level. A level may have one unit and nothing to mix.
Its set then mixes the whole block (`b2-05.json`): it has `whole: true`, `flats` lists every unit of the block,
and the page draws a window for each level in place of one for each unit.
`zero: true` sets a zero with a stroke in code, in the boxes and in the answers, for pages where the letter O
and the zero meet. It comes from `slashed_zero` in the plan of the set, which the printed pages read as well.

`db-<name>.json` is a small database for typed SQL: `create` (its tables), `cols` (their columns), and its rows twice.
`print` holds the rows in the book and `second` another set, on which an answer is tried once more.
`python3 books/tools/make-db.py` makes each of them from `code/<name>.json`, where `"from": "cards"` starts from another
database and adds tables or rows to it.

## A part and how it is marked

```
part   { p: "a", say: "what is asked, in a few words", m: 2, mk: [mark, ...], show: [block, ...], why: "working" }
mark   { f: [blank, ...], pt: "a point of the model answer", why: "working", src: ["B2.4.2"], by: 0 }
```

- A mark is worth one mark. With blanks (`f`) it is won when every one of its blanks is right. With a point
  (`pt`) it is won when the learner ticks it. With both, it needs both.
- A part scores the marks that are won, up to `m`. A part may list more ways to win a mark than it has marks.
- `src` is used in a problem set only: the unit or units that the mark came from.
- `show` is drawn once the item is marked: `{t: "p"}`, `{t: "table"}`, `{t: "code"}`, `{t: "grid"}`, `{t: "ul"}`,
  and `{t: "row"}` for a row of doors, pairs or items with the index below each.

A blank has a kind `k`, a label `l` and an answer `a`:

| `k` | The answer `a` | Also |
| --- | --- | --- |
| `num` | A number | `lo` and `hi` for a range that is accepted, `also` for more ranges, `u` for a unit, `d` for how to show it. Every number box has one width, so that a longer box does not say that its answer is a long one: an answer has at most 8 characters. A range says which of its numbers are right: `step: 1` takes whole numbers only, another `step` comes with `stepsay`, the hint for a number between two steps, and `about: true` is for an estimate, where every number of the range is right. A comma counts only where it stands before three digits |
| `pick` | The indexes of the right options | `o`, the options |
| `text` | The spellings that are accepted | Spaces and capital letters are ignored, unless `exact: true`: then both count, and an answer that differs only in them brings up a hint. `code: true` is for a line of code, which is compared token by token (`codeForm` in `book.js`): capital letters count, and a space counts only between two words, inside quotes and inside a sign such as `!=`. The answers and traps are stored in that form, with a space only where two tokens would run together. A line that differs only in its capital letters brings up a hint, one that differs only in its spaces brings up another, and a trap is also met without its capital letters and spaces. `site/fresh.js` holds the same lines of code as `book.js` for this, and `tools/check-site.js` fails if the two differ, or if a stored line has two words run together. With `uml: true` as well, the line is a line of a class box: a minus sign of any kind is read as the keyboard's, the two hints speak of a class box, a typed line that is not in the notation at all brings up a hint that says how a line reads (`parse` in `uml.js`), every stored answer must be a line that `parse` reads, and the box has the width `w: "line"`, one width for every line. The box is as wide as the longest answer that is expected, right or wrong. `w` (`long` or `wide`) sets the width where the boxes of one question would still differ with their answers, and so give something away. With `bool: { vars: "ABC", most: 2, only: ["NAND"] }` the line is an expression of logic in the words of the exam, and `judgeTyped` in `gates.js` takes every expression with the same truth table: `a` holds one such expression in words, `vars` its inputs, `most` the largest number of gates that earns the mark, `only` the gates that may be used. Small letters and the signs of algebra (`·`, `+`, `¬`, `⊕`, an overline typed as `'`) are read too. A trap is met by its truth table, so one trap stands for every way to write it. Without a trap the hint names a row to test, says that it can be done with fewer gates, or says where the expression cannot be read. Every such box has the width `w: "wide"`. With `v6: true` the blank takes an address of version 6 in every right form, and with `v4` one of version 4: `judgeTyped` in `network.js` compares them by their value and says what is wrong with a form that is not right. `v6: "short"` asks for the shortest way to write it, and `v6: "full"` for eight groups of four digits. `v4: true` takes one address. `v4: { in: "192.0.2.64/26", host: true, not: ["192.0.2.65"] }` takes every address of that network, or of a list of networks: with `host` not the first and not the last one, which no device may have, and never one of `not`, which other devices have. `a` holds one address, `d` says which others are right, and the page sets the width. A trap is met by its value, and beside `in` it may be a whole network. Every address is one that is set aside for examples, or a private one |
| `seq` | A row of items, in order | Typed with spaces or commas between them. Capital letters are ignored, and so are brackets round the row and quotes round an item, so `["red", "blue"]` is read as `red blue`. With `set: true` the order does not count. `or` holds other rows that are right too, for a question whose own code may be written in more than one way, and then `d` says in words when each is right. `bits: true` is for a column of a truth table, from the top row down: the digits may be typed in one go, as in `10111011`, and the hint counts the rows that are not right without naming them. `set: true` with `nest: { p: "nest", n: 64, high: 8 }` is for letterboxes to choose: `a` holds the numbers of the right ones and `d` says them (`32 to 47`). The learner taps boxes, moves over them with the arrow keys and the space bar, or types `32 to 47`, and a hint says how many do not belong, never which |
| `own` | An example of a right row | The learner makes up a row. `sim` names a function in `sims.js`, which runs the printed code on it. `want` is what must come out, and `tell` is the sentence that reports it |

Typed SQL is a part of its own. Its first mark holds the one blank, of kind `sql`, and every mark is a clause of the model:
`pt` is the clause in code with a reason, and `by: 0` ties it to the SQL of the first mark. The blank:

| Key | What it holds |
| --- | --- |
| `db` | The name of its rows: `cards` for `data/db-cards.json` |
| `kind` | `query` shows rows, `change` changes them, `whole` does so together or not at all, `view` keeps a question, and `table` makes a table |
| `lines` | The model, one clause to a line |
| `order` | The columns, counted from 0, whose order of rows counts. Only with a model that sorts |
| `start` | What stands in the box at the start, for SQL to mend |
| `before` | Statements that run first, such as a view that the question asks |
| `then`, `ask` | Of a view: `ask` is the query that asks it, and after each statement of `then` it is asked again |
| `tries` | Of a table: `[a statement, may it go in, what it is in words]` |
| `bad` | `[a wrong answer, the code that it gets, a hint]`, the hint only where there is one. It shows for every answer that gives the same rows |

"Run" shows what the learner's own SQL does with the rows in the book, as often as they like. "Check" compares it with the
model on both sets of rows (`sql-judge.js`, whose head lists the codes). The names of the columns do not count, and another
order of the columns is forgiven with a note. A right answer earns all marks of its part, less one for each check at which it
was wrong, and those come back on the second look. SQL that does not run is no wrong answer, nor is the same text checked
again. After two checks the learner may ask for the model and tick its clauses, one mark each.

SQLite comes from `../lib/sqljs/` at the first "Run" or "Check", and not before. It runs in a worker from this address,
because the page's own policy allows no WebAssembly, and that policy stays as it is. What runs for more than 3 seconds is
stopped. Where there is no worker, no WebAssembly or no connection, the page says so in one sentence and offers the model and
its clauses to tick. SQLite takes some things lightly that other databases refuse (types, `GRANT`, `TRUNCATE`, a column that
`GROUP BY` does not name): ask about those with choices.

`t` lists traps: wrong answers that we expect, each with the hint that it brings up. `guess: true` marks a
guess before counting, which earns nothing. `box: true` is a box with a thick edge in a problem set.

Text may use `` `code` `` and `**bold**`, and bold may hold code. Nothing else is read as markup: the page
builds every piece of text as a text node. An option of a `pick` is plain text, so it may not hold a backtick.

Some questions leave gaps in one program that a learner may write in Python or in Java. Such gaps carry
`prog`, a name for the program, and `in`, which says for each accepted form whether it is Python (`p`), Java
(`j`) or both (`b`). The gaps of one `prog` must be in one language: the one of the gaps that already have
their mark, or else the one that most of the right gaps are in. A gap in the other language loses its mark
and brings up a hint that says so, which `mix` may put in other words. A gap that takes both languages and
stands alone says `alone: true`. `tools/check-site.js` fails when a question has two or more gaps that take
both languages and do not say which of the two they are.

A `table` block with `stack: true` stands each row as a small card on a narrow screen, cell under cell, with
the column's head above each cell. Ask for it when a cell holds code that a narrow column would cut inside a
word.

## Fresh questions

`fresh.js` is the kit, and every unit has a script of its own, `fresh/<door>.js`, such as `fresh/b3-0101.js`. The index
marks the unit with `fresh: true`, and `book.js` loads the kit and that one script only when the fresh questions are opened
(`&do=fresh`), or for a lab that works with the printed listings. The page of the book links to them with the help of `kinds` in the
unit's data: the name of each kind, its question and its part, which `tools/uses.js` writes there. If the script does not load,
the page says so and marks the book. Such a script is a
function of the kit that `fresh.js` gives out (`FRESH.kit`): `kit.kind(code, kind)` adds a kind, and
`kit.listings(code, python, java)` takes the listings that the kinds show and gives back `CODE(name, more)`. Each
listing has the name of the page data in `typeset/gen/<door>.json`: `class` is `py_class` and `jv_class`, `q8` is the `py`
and the `jv` of `q8`, `Ride` is `Ride` of its `py` and `jv`, and `b3-01-party/cart` is a listing of another page. A listing with
another name there is named in a fourth value, as in `{ py: { highest: 'py_zero' } }`.
`check-site.js` compares them with print. A typed line of code counts there as on the stairs: a line of Java with or
without its semicolon, and a head with or without its brace or colon (`kit.typedCode`). `tools/fresh-all.js` loads
every script for the checks. The second answers stand in `tools/fresh/b3_0101.py`, and those of the playground and of Blk 5 in
`tools/fresh_answers.py`.

The questions have no data file. `FRESH.kinds(code)` lists a unit's kinds, each with the question of the stairs
that it follows (`q`, and `p` when it follows one part), its landing, form, `tag` and `keeps`, and how many
questions it has (`of`). `FRESH.make(code, id, n)` makes question `n` of a kind: `{ n, of, spec, stem, parts }`.

- `stem` is a list of blocks, drawn before the parts. A code block may carry `fold` (the listing is folded
  away until it is asked for), `java` (the same listing in Java, behind a switch) and `from` (the number of
  its first line, for a piece of a longer listing). A code block with `lang: "text"` is what a screen shows,
  such as an error message: it has no line numbers. One with `lang: "file"` is what a file holds: the numbers are
  those of its lines, and a long line goes on in the next line. A table cell may hold lines of code one under the other,
  with a line break between them. A `row` block draws its
  `cells` in boxes: `what` is `doors`, `items` (a list with the index under each item, in narrower boxes when it
  has more than 18 items), `chars` (a string on a ruler: one character in each box, a grey
  box for a space, and the position under each box), `letters` (the same with no positions) or `hours` (24 whole
  numbers below 100, one for each hour of a day: each with a bar and its hour under it, where `top` is the number of
  the highest bar, so that several rows have one scale).
- A `chart` block draws one to three flowcharts side by side: `charts` is a list of `{ d, cap, numbers }`.
  `cap` names the chart (each needs a name when two or three stand together), and `numbers: false` leaves
  the numbers off its boxes. `d` is the chart as data, in the form that `typeset/flowchart.typ` draws for the
  book: `n` gives each box by its number as `[column, row, kind, words]`, where the kind is `end`, `box`,
  `io`, `ask` or `dot` (a circle that joins the flow), `e` lists the arrows as `[from, to, label, way]` with
  the label `yes` or `no` out of a diamond, and `run` may hold what a box does when its words on the page are
  shorter. `chart.js` places the boxes, routes the arrows, and writes the same chart in words under the
  picture. Its `walk(chart, inputs, calls, limit)` follows the arrows and returns each step, what was
  written, and why it stopped. A picture is drawn in millimetres as on paper, at 5.2 px to the millimetre
  where there is room (`scale`). It shrinks to fit a narrower place, down to 3.65 px to the millimetre
  (`floor`, words of 9 px), and below that its frame scrolls sideways. Every chart that a stem draws must
  also be in the question's `spec`, as a value or in a list.
- A `uml` block draws one to three pictures side by side, in a model answer (`show`) or in a stem: `items` is
  a list, and `uml.js` draws each as text that a screen reader can read. `{ k: "class", d, letters, hide, mark }`
  is a class box: `d` is the box that `code/uml_model.py` reads off the printed code (`name`, `attrs`, `ops`,
  each member as `{ sign, text, static }`; a part may be a number of lines to write on, and `name` may be
  `null`), `letters: true` puts A, B, C beside the members, `hide: ["a2", "o1"]` leaves the second attribute
  and the first method out as lines to write on, and `mark` tints members named in the same way.
  `{ k: "object", name, cls, rows, mark }` is one object: each row is `[attribute, value]`, with `null` for a
  blank. `{ k: "names", names, objects, to }` puts names on the left and objects on the right, with an arrow
  from each name to the object at the place `to` gives it (`null`: no arrow). `{ k: "line", m }` sets one
  member alone. Any picture may have a `cap`, a short label above it. A sign is shown as `+`, `−` or `#`, and
  a screen reader hears plus, minus or hash: the mark, not its meaning, which some questions ask for. A static
  member is underlined, and the word "underlined" follows it for a screen reader. The arrows are also given
  in sentences. The words are 13.4 px, and 12.8 px on a phone. In a narrow place a long line of a class box
  goes on in the next line, after a comma or before the colon of its return type, and a picture that is
  still too wide slides sideways in its frame.
- `{ k: "diagram", rows, boxes, links, opts, reading, cap }` in a `uml` block is a diagram of several classes,
  as `class-diagram` of `typeset/uml.typ` prints it, and it takes the page data as it stands. `boxes` holds
  each class box under a key, `rows` lists the keys row by row (one to four rows of one to five boxes), and
  `links` are the lines: `{ kind, from, to, label, mult, arrow, draw }`. The kinds are `inherits` (a hollow
  triangle at `to`, the parent), `implements` (the same on a dashed line), `composition` (a filled diamond at
  `from`, the whole), `aggregation` (a hollow diamond at `from`), `association` (a plain line, with an open
  arrowhead at `to` when `arrow: true`) and `uses` (a dashed line with an open arrowhead). `mult` is the
  number at each end, `[at from, at to]`, each a text such as `"1"` or `"0..*"`, or `null`. `label` is a
  word under the line. `draw: "line"` leaves the mark out, for a question that asks for it, and
  `draw: "none"` leaves the whole line out: nothing draws it or tells of it. A line joins neighbours in one
  row, or boxes of neighbouring rows. A box may be `abstract: true` (its name slanted, `{abstract}` under
  it), may carry `keyword: "interface"` (above its name), or may be `bare: true` (its name only: nothing is
  said about its members). A member may be `abstract: true` (slanted, `{abstract}` after it). `opts` gives
  `letters`, `hide` and `mark` to a box by its key.
  The boxes are text, in rows that get narrower with their place. The lines lie over them in an SVG that
  `uml.js` lays from where the boxes stand, on the routes of the printed page, and lays again whenever a
  box changes its size. A hollow mark is not filled, so it reads on any ground, in light and in dark. Under
  the picture a fold holds the same diagram in words, as a flowchart has it: one sentence for each row and
  one for each line, which names the mark and what it means ("A line runs from Claw to a hollow triangle at
  Machine: Claw is a kind of Machine."). `reading: false` keeps the meaning back, for a stem that asks for
  it. A sheet whose question asks the learner to draw a diagram marks it by points to tick, and shows the
  model diagram in `show` after the learner asks.
- A `gates` block draws logic, in a model answer (`show`) or in a stem: `items` is a list, and `gates.js` draws each
  from the data that `code/logic_model.py` gives. `{ p: "circuit", in, g, out }` is a circuit: `in` names the inputs,
  `g` holds each gate under its number as `["AND", "A", "1"]`, the kind and then the wires that lead in, and `out`
  says which wire each output takes. The script lays it out as the printed page does (`place`), so the data holds no
  positions. Its options go by the names of the wires, an inner wire having the number of its gate: `values` (a 0 or a 1
  on a wire), `live: true` (the wires that carry a 1 are thick), `ask` (a box to write in), `names` (a letter for an
  inner wire), `hide` (a letter, or `""` for an empty box, in place of a gate), `broken` (a wire that is stuck at 0 or
  1), `words` (what an input or an output stands for), `named: true` (the name inside each gate), `layout` (what
  `picture()` was told about columns and room) and `shapes: true`, which makes the words under the picture tell the
  shape of each gate and not its name, for a stem that asks for the name.
  `{ p: "gate", kind, ins, out, named, values }` is one gate. Its words tell the shape unless it is `named`.
  `{ p: "truth", in, cols, rows, blank, cells, mark, split, words }` is a truth table, and a screen reader reads it as a
  table: `blank` names columns to leave empty or is `"all"`, `cells` leaves single cells empty (`[row, head]`), `mark`
  tints rows, and `split: 2` sets 16 rows in two halves. `{ p: "map", side, top, rows, cols, cells, groups, blank,
  numbers }` is a Karnaugh map: each cell is `[row number, value]`, and each group lists its `cells` by row number, so
  the script works out the boxes and the open sides of a group that goes over an edge. `{ p: "players", row }` is a row
  of human gates: each has a `name`, a `flag` (1, 0 or `null` for a flag that is asked for), and a gate also `sees`, the
  names it watches, and a `card`. Any picture may have a `cap`.
  A circuit, a map, a gate or a row of players is an SVG with a name, and the same thing stands in words in a fold under
  it, where a learner asks for it and a screen reader finds it. Drawings follow the scale of the flowcharts: 5.2 px to
  the millimetre, no less than 3.65, and a picture that is still too wide slides sideways in its frame.
- A `network` block draws networks, in a model answer (`show`) or in a stem: `items` is a list, and `network.js` draws
  each from the same dictionary that `typeset/network.typ` takes, with its kind beside it. The head of that file is the
  manual for both, option by option; on a page `#net-item(it)` prints an item as it stands.
  `{ p: "net", nodes, links, zones }` is a map: every node has a place in millimetres, `at`, and a `kind`.
  `{ p: "ladder", who, steps }` is two to four lines with the messages between them, in the order of time.
  `{ p: "wrap", layers, style }` is a message with its labels, one inside the other (`"nest"`), side by side (`"bar"`) or
  one label more in every bar (`"steps"`). `{ p: "bits", n, prefix, rows }` is rows of 2 to 8 bits, or of 32, with the
  prefix shaded. `{ p: "nest", n, high, parts }` is the letterboxes of a block in parts. `{ p: "minutes", from, to, rows }`
  is bars, or cells with a number, over one scale of time. `{ p: "rounds", rounds, labels, wrong }` is who has a copy after
  each round. `{ p: "ports", n, groups, plugs }` is the front of a switch with its groups of ports, and `{ p: "medium", kind }`
  a strip for copper, fibre or radio. `{ p: "checks", start, gates }` is one to three checks in a row, with what each of
  them stops and what it holds back by mistake. It has two forms, one across the page and one upright, and `book.css` shows
  the one that fits the screen without sliding. Any picture may have a `cap`.
  The script refuses an option that it does not know, an answer that stands beside its own blank (`ask`), things that lie
  on each other and a line that runs through words, each in one sentence. `loose: true` lets a map, a ladder or labels pass
  that somebody has looked at. The words under a picture are made from its data and tell no answer: a blank is called a
  blank, and a device whose name is asked for is told by its shape ("a circle with four arrows").
  Both halves reckon with the same widths of words, so a picture has one size on paper and here.
  `tools/check-site.js` compares them on the pictures of `tools/network-samples.json`. A new shape goes into
  `typeset/art/network.json` and, line for line, into `SHAPES` in `network.js`.
- An `adt` block draws lists, arrays, trees, hash tables and sets, in a model answer (`show`) or in a stem: `items` is a
  list, and `adt.js` draws each from the dictionary that the printed drawing takes. The heads of `typeset/lists.typ`,
  `trees.typ`, `slots.typ` and `circles.typ` are the manual for both, option by option, and the head of `adt.js` says what
  is added: a length is a number of millimetres, and `null` is Typst's `none`.
  `{ p: "list", values, ... }` is a row of nodes with the options of `chain`, and `{ p: "list", size, boxes, arrows }` any
  picture of a list, as `linked` takes it, with `cells` and `places` beside them. `{ p: "array", values, ... }` is boxes side
  by side. `{ p: "tree", nodes, ... }` is a tree from its nodes, and `{ p: "tree", grow: [38, 24, 65] }` the search tree that
  grows from these keys. `{ p: "slots", keys, kind, ... }` is a hash table with linear probing or with chains, and
  `{ p: "circles", names, first, both, second, ... }` two sets. Any picture may have a `cap`.
  The script refuses an option that it does not know, a node, an arrow or a slot that is not there, an answer that stands
  beside its own blank (a node to fill in has a key such as `"x"`), and things that lie on each other or do not fit, each
  in one sentence. `loose: true` lets a picture pass that somebody has looked at. In words, a list is told from its head to
  its end only where its nodes already stand in that order. Any other picture is told box by box, as it is read, so that the
  words do not put the list in order. A tree has one line for each node.
  `tools/check-site.js` compares the sizes and the places with those of the printed half on `tools/adt-samples.json`.
- An `nn` block draws neurons and networks, sheets of numbers with a window, and trays with holes, in a model answer
  (`show`) or in a stem: `items` is a list of pictures, each with `p` and, if wanted, `cap`. The keys are those of
  `layers-of`, `window-of` and `tray-of` in `typeset/neurons.typ`, whose head says what each of them does, so a page and its
  marking draw one picture from one dictionary. Lengths are plain numbers of millimetres, and `null` is Typst's `none`.
  What can be worked out is worked out by the drawing (sums, outputs, maps, the squares of a way) and does not stand in the data.
  `layers`: `layers` (the inputs by name or how many, then for each layer how many neurons or the names of what they give out),
  `w` and `b` (one entry for each layer of neurons), `f` (`step`, `relu`, `sigmoid`, `tanh`, `line`), `inside` (a neuron as a
  capsule with its sum and its function, or as a circle), `at` (the values of the inputs), `print` (`sum`, `out`, `s2.1`,
  `o2.1`), `told` (a sum or an output by hand, compared with the data unless `check` is false), `heads`, `mark`, `drop` and `add` for a sketch with a fault, and `gap`, `dy`, `t` by hand.
  `window`: `rows`, `filter`, `step`, `window` (`row`, `col`, `of`, `size`; a second one has dashes), `products`, `relu`,
  `pool` (`size`, `step`, `by`), `dense`, `map` by hand, `look` (`numbers`, `dots`, `both`), `hide`, `ring`, `names`, `sizes`,
  `titles`, `x`, `y`, `index`, `u`, `write`, `gap`. `tray`: `rows` (`S` the start, `G` the goal, `o` a hole, `#` a wall, `.` a
  free square), `way` and `ways` (`N`, `E`, `S`, `W` and `J`, a hop over one wall), `values`, `arrows`, `mark`, `index`, `u`.
  `ask` names the places to fill in: `w1`, `b`, `sum`, `out`, `f`, `i1`, `h1` of one neuron, `w2.1.3`, `b2.1`, `o2.1`, `head2` of
  a network, `m.r1c2`, `m.r1`, `m` and `sum` of sheets, `r2c3` (a value) and `a2c3` (an arrow) of a tray. An answer that stands
  in the data, or beside its own place, is refused with a sentence, and so is a key that is not known. More than two sheets
  that are too wide for a phone stand two side by side there. A picture with `look` `dots` or `both` keeps its black and white
  in the dark look of the page, because questions speak of black cells. Each picture is given in words under it.
- A `db` block draws a database, in a model answer (`show`) or in a stem: `items` is a list, and `tables.js` draws each from
  the dictionary that the printed drawing takes. The head of each part of `typeset/tables.typ` is the manual for both, and
  `null` is Typst's `none`. `{ p: "table", name, cols, rows, ... }` is a table, `{ p: "rel", name, cols }` a schema in one
  line, `{ p: "join", left, right, on, result, ... }` two tables with a line between the rows that meet and the table that
  comes out, `{ p: "er", boxes, links, ... }` entities and their links with crow's feet or diamonds,
  `{ p: "star", name, fields, round, ... }` a table and those round it, and `{ p: "depends", name, cols, deps }` which
  columns decide which. A column is a word, as in print: `"_copy_id"` is in the primary key, `"card_no*"` is a foreign key.
  Any picture may have a `cap`.
  A table is a real table of the page: a screen reader reads it cell by cell, with the keys in words (`primary key`, `foreign
  key to Card`), and hears which row is new, gone or picked and which cell has a ring. So it has no second form in words. A
  join finds its pairs and its result itself, and the heights of its rows are fixed in `rem`, so the lines meet the rows at
  any size of letters. What only print needs in a table, a schema or a join (`size`, `w`, `row`, `write`, `gap`,
  `result-at`) changes nothing here.
  The script refuses an option that it does not know, a place or a column that is not there, a row with too few values, an
  answer that stands beside its own blank, a link or a lane for the learner to draw whose ends stand in the data, a foreign
  key that points at nothing, and a diagram in which things touch or a sign has no room, each in one sentence. `loose: true`
  lets a diagram pass that somebody has looked at. The words of a diagram tell the shape of a sign (a ring and a crow's
  foot) and not what it means, because a question may ask for that.
  `tools/check-site.js` compares the boxes, the lines, the lanes and the pairs with those of the printed half on
  `tools/db-samples.json`. After a change in `typeset/tables.typ` or in the samples, write `tools/db-sizes.json` again with
  the command at the head of `tools/db-sizes.typ`.
- An `ml` block draws machine learning, in a model answer (`show`) or in a stem: `items` is a list, and `learning.js` draws
  each from the dictionary that the printed drawing takes. The head of each part of `typeset/learning.typ` names the keys for
  both, and `null` is Typst's `none`. `{ p: "dots", x, y, dots, ... }` is a field of dots, with `line`, `lines`, `errors`,
  `cuts`, `areas`, `rings`, `centres` and `steps` on it, `{ p: "questions", ask, yes, no }` a tree in which yes always goes to
  the right, `{ p: "matrix", tp, fn, fp, tn, sums, ... }` the four numbers of what was found against what was said,
  `{ p: "curves", x, y, lines, ... }` one to three curves over the same steps, and `{ p: "cut", heard, suspects, out, ... }`
  the block with the floors that heard the knock and the list of who it may be. Any picture may have a `cap`.
  A maker is told by its shape (a full square, an empty circle), a curve by its dashes and its dots, and nothing by colour
  alone. A matrix is a real table of the page, so a screen reader hears "the box said: person" over its column and "to fill
  in" in an open cell, and it has no second form in words. The words of the other pictures tell what the eye sees: where a
  dot lies, where a line begins and ends, which dots a ring holds in the order of their numbers. They do not say what that
  means, because a question may ask for it. What only print needs in a matrix (`cw`) changes nothing here.
  The script finds the place of every word itself, as the page does, and refuses data in one sentence: a key or a kind that
  it does not know, a dot outside its field or on another one, a cut through a dot, a ring whose edge would run through two
  dots that are equally far, a number or a name without a free place, a sum that does not agree, and an answer that stands
  beside its own blank: what `ask` names is `null` or not there.
  `tools/check-site.js` compares the dots, lines, rings, boxes, points, floors and sums with those of the printed half on
  `tools/learning-samples.json`. After a change in `typeset/learning.typ` or in the samples, write `tools/learning-sizes.json`
  again with the command at the head of `tools/learning-sizes.typ`. The samples hold no numbers of a unit.
- `parts` are parts as above, with blanks only. A question that needs a point to be ticked stays in the book.
- `spec` is the question as plain data: the row, the target, the changed line. It is all that
  `tools/fresh_answers.py` is given when it answers the question again.
- A kind is either a list that is gone through in a fixed order, or 60 questions drawn with a seeded generator.
  Either way the same number always makes the same question.
- `K.SQL(label, lines, { order, bad, ... })` is a blank for typed SQL with one mark. In `tools/fresh/<unit>.py` its second answer
  comes from `tools/sql_rows.py`: `rows('cards', query, count)` runs a query that is written there once more, and `count`
  finds the same rows in plain Python, without SQL. The two must agree on both sets of rows, and `check-site.js` compares
  them with what the page's model gives.

## Labs

In a lab a learner changes one thing, says what will happen, runs it and compares. Each lab is a file of its own,
`labs/<old door code>.js`, such as `labs/a1-0106.js`, and the page loads it with `labkit.js` only when the lab is opened
(`?u=A1.1.6&do=lab`). The scripts that it draws with come first, as `uses` in the index names them. `data/index.json` holds the name of each lab, for the tab and for the landing page.

The head of `labkit.js` says what a lab hands over: its controls, a pure function `run(setting)`, the question before the
run, the picture before and after it, what happened in a sentence, a row for the table of tries, and three to five things
to make happen. The kit draws all that, in the same order in every lab. Three rules hold for each of them:

- It uses the world and the words of its unit, and no setting of its controls is a question that the book prints.
- `tools/labs/<door with _>.py` works out a setting in another way, with the book's own programs where there are some.
  `tools/check-labs.js` compares the two for every setting of `samples()`, for every value of every control, and for 100
  settings that luck puts together (`more 2000` tries 2,000). It also runs alone, and with `say` it prints what the lab says.
- A lab keeps nothing, and a goal says what it shows only after it was reached.

`tools/labs/kit_lab.js` is a lab that no learner sees. It has one of each control, with the odd values in them, and
`test-site.js labs kit` puts it on a page to try the kit itself: with the keyboard alone, with guesses that are no number,
with a dial that is pulled fast, on a phone, and with an ear on what a screen reader would be told.

The two labs of Blk 5, Level 4 draw themselves (`mount`): they follow a printed listing one step at a time. They take every
step from `sims.js` and every listing from the script of the unit's fresh questions, so they cannot do anything that the printed code does not.

## What the browser keeps

`localStorage["ssbd.v1"]` holds `{ flats: { "<old door code>": { items: { "<item>": { v, st, bad, last, checks, open, ticks, msg } }, done } } }`.
`v` is what was typed, `st` the state of each mark (`r` right at the first check, `f` right on a second look,
`s` shown, `g` a guess), `sql` what the judge said of typed SQL (never its rows), `off` the sentence that says why the database did not start, `ticks` the points ticked and `done` the time when the stairs, or the questions of a problem set, were all marked. A unit
also has `fresh: { "<kind>": { n, item, row, counted, total, right } }`: the number of the question in play,
what was typed, how many in a row were right at the first check, and how many were tried. `lang` at the top
is the language of the listings, Python or Java. The labs keep nothing. The door codes stay the keys, so that marks from
before the estate had its six blocks are still there. The
computing.sg sites share one origin, so the key has its own prefix and holds nothing that names a person.

## Tests

```sh
node books/tools/check-site.js              # the data against the plans; sims.js and the fresh questions against the printed Python; chart.js against the model of a flowchart; uml.js against the class boxes of the pages; gates.js against the model of logic; network.js against the sizes and flaws that typeset/network.typ gives, and its reading of addresses against Python's library; adt.js against the sizes and the places that the printed drawings of lists, trees, hash tables and circles give; neurons.js against the networks, sheets and trays of typeset/neurons.typ; tables.js against the boxes, lines, lanes and pairs that typeset/tables.typ gives; learning.js against the dots, lines, rings, boxes, points and floors that typeset/learning.typ gives
node books/tools/test-site.js               # every open page, the landing page and the keyboard, in a browser
node books/tools/test-site.js B2.4 keys     # only the problem set B2.4 and the keyboard test
node books/tools/test-site.js fresh labs    # only the fresh questions and the labs
node books/tools/test-site.js labs B4.1.6   # only the lab of that unit
node books/tools/test-site.js labs kit      # only the kit of the labs, with a lab that no learner sees
node books/tools/test-site.js uml           # the class boxes, objects, arrows and diagrams of several classes of uml.js, light and dark, at 900, 390, 360 and 320 px
node books/tools/test-site.js gates         # the circuits, gates, truth tables, Karnaugh maps and human gates of gates.js, in the same way, and expressions typed into a question
node books/tools/test-site.js network       # all pictures of network.js, in the same way, ten of them in a model answer, with addresses and letterboxes typed and tapped in a question
node books/tools/test-site.js adt           # the lists, arrays, trees, hash tables and circles of adt.js, in the same way, five of them in a model answer
node books/tools/test-site.js nn            # the neurons, networks, sheets and trays of neurons.js, in the same way, one of each kind in a model answer
node books/tools/test-site.js db            # the tables, schemas, joins, diagrams and lanes of tables.js, in the same way, as they are seen and as they are heard, one of each kind in a model answer
node books/tools/test-site.js ml            # the fields of dots, trees, matrices, curves and cuts of learning.js, in the same way: every place is worked out from the data once more, no two words lie on each other, one of each kind in a model answer
node books/tools/test-site.js sql           # typed SQL: the answers of tools/sql-samples.json on a page, a query without an end, a reload, a browser without a worker, files that do not come, the keyboard, light and dark at 900, 390 and 320 px
node books/tools/check-sql.js               # the same answers without a browser, in a second: each gets the code that the file names
python3 books/tools/make-db.py --check      # the rows for typed SQL against code/
node books/tools/test-site.js phone         # every page at the width of a phone, before any marking: nothing is wider than the screen
node books/tools/test-site.js cases         # the answers in tools/cases.json, typed one by one: each must be taken or turned down as the file says
node books/tools/test-site.js goals B2.4.2  # the "I can" rows when one blank of each question is right only at the second check, and when that is so in one question of three
SSBD_LIVE=https://computing.sg/ibcs/books/ node books/tools/test-site.js fresh B2.2.2   # the same test on the live pages
```

The test of a unit or a problem set types the stored answers and marks everything. With every answer, table
and model showing, it then measures the page at 320 and 390 px: nothing may be wider than the screen, and no
code in a table may be cut inside a word. The test `phone` opens pages that are not marked yet, so it cannot
see what a marked question shows.
