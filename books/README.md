# Books

A workbook series that goes with this site, and the pages on the site that mark it. Its title is
**Same Same But Different**. The idea: each of the 112 understandings of the course is one unit of a housing
estate, a flat in a block or a place in the playground, and a learner practises it by changing one thing at a
time and by looking at it from other people's points of view.

**What exists today:** the whole course. There is a blueprint of its 112 units, the design of the pages, the booklets of
the six blocks and of the playground with their 25 problem sets, one typeset sample, and a page on the site for each unit
and each problem set that marks it. Every unit has fresh questions on the site as well, in 3 to 13 kinds, and 38 units
have a lab: a learner changes one thing, says what will happen, runs it and compares.

**Blk 1: Computer fundamentals (A1)**

- [Level 1: Hardware](booklets/same-same-but-different-blk-1-level-1.pdf): 51 pages. Nine units: A1.1.1 the CPU, A1.1.2 the GPU,
  A1.1.3 CPU against GPU (HL), A1.1.4 primary memory, A1.1.5 the fetch, decode and execute cycle, A1.1.7 secondary
  storage, A1.1.8 compression and A1.1.9 cloud services in four pages each, and A1.1.6 pipelining (HL) in six. No page
  of this level prints code. Its home is a telematch, a morning of team games in which every game is a part of a
  computer, played by people. Each game is a small model in `code/` (such as `court_cpu.py`, the computer of the hard
  court), and the numbers on the pages come from running it.
- [Level 2: Data and logic](booklets/same-same-but-different-blk-1-level-2.pdf): 35 pages. Five units: A1.2.1 binary and hexadecimal,
  A1.2.2 how binary stores text, images, sound and video and A1.2.4 truth tables and simplifying logic in six pages
  each, A1.2.3 logic gates and A1.2.5 logic diagrams in four. This level prints no program. Its tables, Karnaugh maps
  and circuits are drawn from data, and `code/logic_model.py` works them out. Its pages on the site draw the circuits
  and the maps, and they take every rule that gives the right truth table.
- [Level 3: Operating systems](booklets/same-same-but-different-blk-1-level-3.pdf): 45 pages. Seven units: A1.3.1 what an operating
  system is, A1.3.2 what it does, A1.3.3 scheduling, A1.3.4 polling or interrupts, and for HL A1.3.5 multitasking and
  deadlock, A1.3.6 control systems and A1.3.7 control systems in real life.
- [Level 4: Translation](booklets/same-same-but-different-blk-1-level-4.pdf): 11 pages. One unit, A1.4.1: interpreters, compilers, JIT
  and bytecode (HL).
- [Level 5: Problems](booklets/same-same-but-different-blk-1-level-5.pdf): 14 pages. Four problem sets: one each for Levels 1, 2 and 3.
  Level 4 has one unit and so nothing to mix, and its set is the mixed review of the whole block.

**Blk 2: Networks (A2)**

- [Level 1: Fundamentals](booklets/same-same-but-different-blk-2-level-1.pdf): 35 pages. Five units: A2.1.1 LAN, WAN, PAN and VPN
  and A2.1.2 modern digital infrastructure in four pages each, A2.1.3 network devices, A2.1.4 protocols and A2.1.5 the
  TCP/IP model (HL) in six. No page of this level prints code. Its home is a month of Angel and Mortal, a game of secret
  notes and small gifts, in a youth club of 32: the learner runs the table that the notes go over, and the helpers do
  the work of switches, routers and firewalls. `code/club.py` holds the players, each game is a small model beside it
  (such as `six_helpers.py`), and the numbers on the pages come from running it. `typeset/network.typ` draws the maps,
  the ladders of messages and the wrappers from data, and `site/network.js` draws them from the same data on the site.
- [Level 2: Architecture](booklets/same-same-but-different-blk-2-level-2.pdf): 28 pages. Four units: A2.2.1 topologies and
  A2.2.3 client-server and peer-to-peer in four pages each, A2.2.2 servers (HL) and A2.2.4 network segmentation in six.
  The game goes on: three plans for the walks between eight blocks, a helper who asks once and keeps the answer on a
  slip, a sheet of clues that is copied by hand, and a wall of letterboxes with numbers of six bits. Each of them is a
  model in `code/` (`three_plans.py`, `servers.py`, `hand_it_on.py` and `first_bits.py`).
- [Level 3: Transmission](booklets/same-same-but-different-blk-2-level-3.pdf): 30 pages. Four units: A2.3.1 IP addresses, A2.3.3
  packet switching and A2.3.4 static and dynamic routing (HL) in six pages each, A2.3.2 transmission media in four. One
  postbox for 31 players stands for network address translation, a long letter on seven cards for packets, and the lists
  of six tables in six estates for the tables of routers (`one_postbox.py`, `long_letter.py` and `six_tables.py`).
- [Level 4: Security](booklets/same-same-but-different-blk-2-level-4.pdf): 32 pages. Four units of six pages: A2.4.1 firewalls
  and NAT, for HL A2.4.2 common network vulnerabilities and A2.4.3 countermeasures, and A2.4.4 encryption and digital
  certificates. In the last week of the game somebody reads the notes. A guard with a list stands for a firewall, a table
  full of empty cards for a flood of requests, two checks in a row for defence in depth, and two numbers that undo each
  other for a pair of keys (`first_fit.py`, `spoilers.py`, `two_checks.py` and `two_keys.py`). An attack is told by what
  people see and what they lose, and no page gives a tool or a command for one.
- [Level 5: Problems](booklets/same-same-but-different-blk-2-level-5.pdf): 14 pages. Four problem sets, one each for Levels 1 to 4.

**Blk 3: Databases (A3)**

- [Level 1: Fundamentals](booklets/same-same-but-different-blk-3-level-1.pdf): 9 pages. One unit, A3.1.1: relational
  databases, their features, benefits and limits. Its home is an estate that turns fifty and prints picture cards of things
  that everybody there knows. People swap them on Saturdays, and the learner is one of the two helpers who keep the book.
  The rows are in `code/cards.json` (4 series, 8 cards, 6 people, 14 copies and 7 wishes), and the whole block works on
  them. `typeset/cards.typ` draws the cards, and `typeset/tables.typ` draws tables, schemas, joins and diagrams from data.
  `site/tables.js` draws them from the same data on the site.
- [Level 2: Design](booklets/same-same-but-different-blk-3-level-2.pdf): 47 pages. Seven units: A3.2.1 conceptual, logical
  and physical schemas, A3.2.3 data types and A3.2.7 when to denormalize in four pages each, A3.2.2 entity relationship
  diagrams, A3.2.4 building tables with keys, A3.2.5 normal forms and A3.2.6 normalizing to 3NF in six. In the week after
  the first Saturday the book gets its plan. `rows_that_knock.py` sends rows to a table in SQLite and says which line of the
  plan turns one down, `normal_forms.py` tries every set of columns for a key, and `first_saturday.py` cuts a log into
  tables and joins them again. `column_types.py` is a small model of the types of MySQL, compared with MySQL 8.0 value by
  value.
- [Level 3: Programming](booklets/same-same-but-different-blk-3-level-3.pdf): 42 pages. Six units: A3.3.1 the languages of
  SQL in four pages, A3.3.2 querying two tables and A3.3.3 updating data in six each, and for HL A3.3.4 aggregate functions
  and A3.3.6 transactions and ACID in six and A3.3.5 database views in four. A query on a page is run in SQLite and worked
  out once more in plain Python. On the site a learner types SQL, and the page marks it by running it on two sets of rows
  (`site/sql.js`, `tools/make-db.py`).
- [Level 4: Other databases](booklets/same-same-but-different-blk-3-level-4.pdf): 30 pages, all HL. Four units: A3.4.1
  NoSQL, cloud, spatial and in-memory databases, A3.4.3 OLAP and data mining and A3.4.4 distributed databases in six pages
  each, A3.4.2 data warehouses in four. Three years later other estates and other cities swap cards too: `three_estates.py`
  reads their lists, `swap_cube.py` adds up a cube of swaps, and `three_cities.py` shares the copies out over three machines.
- [Level 5: Problems](booklets/same-same-but-different-blk-3-level-5.pdf): 14 pages. Four problem sets: one each for Levels 2
  and 3, and for HL one for Level 4. Level 1 has one unit and so nothing to mix, and its set is the mixed review of the
  whole block.

**Blk 4: Machine learning (A4)**

- [Level 1: Fundamentals](booklets/same-same-but-different-blk-4-level-1.pdf): 16 pages. Two units: A4.1.1 types of machine
  learning in six pages and A4.1.2 hardware for machine learning in four. The home of the block is a sound that many people
  in Singapore know: at ten past twelve it is as if somebody upstairs had dropped a marble. The learner and the Auntie from
  the floor above hang a small box on the ceiling, which counts knocks, keeps numbers and never a sound. The rows are in
  `code/knocks.json`. They are made for the book and not measured, and the whole block works on them. No page of Levels 1
  and 2 prints a program: `three_jobs.py` and `which_machine.py` work out what the pages show.
- [Level 2: Preprocessing](booklets/same-same-but-different-blk-4-level-2.pdf): 23 pages, all HL. Three units: A4.2.1 data
  cleaning and A4.2.2 feature selection in six pages each, A4.2.3 dimensionality reduction in four. `clean_log.py` takes a
  log of nine lines through the steps in any order, `choose_columns.py` tries every cut and every set of columns, and
  `fewer_columns.py` counts the squares of a field.
- [Level 3: Approaches](booklets/same-same-but-different-blk-4-level-3.pdf): 74 pages, all HL. Ten units of six pages: A4.3.1
  linear regression, A4.3.2 k-NN and decision trees, A4.3.3 evaluation and tuning, A4.3.4 clustering, A4.3.5 association
  rules, A4.3.6 reinforcement learning, A4.3.7 genetic algorithms, A4.3.8 artificial neural networks, A4.3.9 convolutional
  neural networks and A4.3.10 choosing a model. Each of them is worked out by hand first, and a small model in `code/` does
  the same in plain Python, without a library: `straight_line.py`, `neighbours.py`, `cuts.py`, `four_counts.py`,
  `groups.py`, `twelve_nights.py`, `marble_tray.py`, `breed_a_night.py`, `one_small_sum.py`, `window_of_nine.py` and
  `three_boxes.py`. `typeset/learning.typ` and `typeset/neurons.typ` draw the fields of points, trees, curves, matrices and
  networks from data, and `site/learning.js` and `site/neurons.js` draw them from the same data on the site.
- [Level 4: Ethics](booklets/same-same-but-different-blk-4-level-4.pdf): 16 pages. Two units: A4.4.1 ethics of machine learning
  in six pages and A4.4.2 living with everyday technology in four. The box may now write letters to people, and the learner
  works out whom its mistakes hit (`month_of_letters.py`) and what a water meter tells about a flat (`meter_hours.py`).
- [Level 5: Problems](booklets/same-same-but-different-blk-4-level-5.pdf): 14 pages. Four problem sets: one each for Levels 1
  and 4, and for HL one each for Levels 2 and 3.

**The playground: Computational thinking (B1)**

- [The playground](booklets/same-same-but-different-playground.pdf): 37 pages. Four units (B1.1.1 writing a problem specification, B1.1.2 the
  four big ideas of computational thinking and B1.1.3 computational thinking in action in six pages each, B1.1.4
  tracing flowcharts in eight), then the problem set that mixes them, on one paper for SL and HL. No page prints code:
  the counts, tables and traces come from models in `code/`, and the flowcharts are drawn from charts written as data.
  The fresh questions of B1.1.4 change a chart or what is fed to it, and the page draws each chart from the same kind
  of data as the book.

**Blk 5: Programming (B2)**

- [Level 1: Fundamentals](booklets/same-same-but-different-blk-5-level-1.pdf): 32 pages. Four units of six pages: B2.1.1 variables, data
  types and scope, B2.1.2 strings, B2.1.3 exceptions and B2.1.4 debugging.
- [Level 2: Data structures](booklets/same-same-but-different-blk-5-level-2.pdf): 32 pages. Four units: B2.2.1 static vs dynamic data
  structures in four pages, B2.2.2 arrays and lists in eight, B2.2.3 stacks and B2.2.4 queues in six each.
- [Level 3: Constructs](booklets/same-same-but-different-blk-5-level-3.pdf): 34 pages. Four units: B2.3.1 sequence in four pages, B2.3.2
  selection in six, B2.3.3 loops and B2.3.4 functions and modularization in eight each.
- [Level 4: Algorithms](booklets/same-same-but-different-blk-5-level-4.pdf): 43 pages. Five units: B2.4.1 Big O, B2.4.2 linear and binary
  search, B2.4.3 bubble sort and selection sort, and for HL B2.4.4 recursion and B2.4.5 tracing recursive algorithms.
- [Level 5: Files](booklets/same-same-but-different-blk-5-level-5.pdf): 11 pages. One unit of six pages, B2.5.1 reading and writing files.
- [Level 6: Problems](booklets/same-same-but-different-blk-5-level-6.pdf): 17 pages. Five problem sets: one each for Levels 1 to 4, and the
  set of Level 5, which is the mixed review of the whole block: its questions draw on all five levels, with 19 marks
  for SL and HL and 6 more for HL.

**Blk 6: Objects and abstract data types (B3 and B4)**

- [Level 1: One class](booklets/same-same-but-different-blk-6-level-1.pdf): 39 pages. Five units: B3.1.1 why objects in four pages, B3.1.2
  class diagrams, B3.1.3 static and instance members and B3.1.5 encapsulation in six each, B3.1.4 classes and objects
  in eight. Every class is printed in Python and in Java, and its class box is read off the printed code by
  `code/uml_model.py`. The pages on the site draw the class boxes and read a typed line of one (`site/uml.js`).
- [Level 2: Many classes](booklets/same-same-but-different-blk-6-level-2.pdf): 43 pages, all HL. Five units: B3.2.1 inheritance and B3.2.5
  design patterns in eight pages each, B3.2.2 polymorphism, B3.2.3 abstract classes and B3.2.4 composition and
  aggregation in six each. The pages print each class in Python, and in Java the lines that differ.
  `code/b3_02_classes.py` holds all of them in both languages, and the answers come from running them.
- [Level 3: Abstract data types](booklets/same-same-but-different-blk-6-level-3.pdf): 50 pages, all HL. Six units: B4.1.1 what makes an
  ADT in four pages, B4.1.2 evaluating linked lists and B4.1.5 sets in six each, B4.1.3 singly, doubly and circular
  linked lists, B4.1.4 binary search trees and B4.1.6 hash tables in eight each. The pages print the code in Python and
  in Java. Lists, trees, hash tables and sets are drawn from data, in the book (`typeset/lists.typ`, `trees.typ`,
  `slots.typ` and `circles.typ`) and on the site (`site/adt.js`). `code/tree_model.py` and `code/slots_model.py` build the
  trees and the hash tables of the pages a second time, without the printed code.
- [Level 4: Problems](booklets/same-same-but-different-blk-6-level-4.pdf): 11 pages. Three problem sets: one for Level 1, and for HL one
  each for Levels 2 and 3.

**Sample**

- [Linear and binary search](sample/same-same-but-different-sample-pages.pdf) (B2.4.2): twelve pages. A unit of
  eight pages with code in Python and Java, the opener of its block, a guide to the estate and the teacher's key plan.

Every booklet opens with a cover and closes with a key plan for the teacher for each unit or problem set in it, and a
page on how it was made. It is set for printing on both sides: every unit starts on a left-hand page.

The QR code on a unit opens that unit's page on the site, such as
[computing.sg/ibcs/books/?u=B2.4.2](https://computing.sg/ibcs/books/?u=B2.4.2). The learner types what is
written in the book, and the page marks it: see [The site](#the-site).
[computing.sg/ibcs/books/](https://computing.sg/ibcs/books/) takes a code or an address, shows the estate, and lists
every booklet.

## The estate

| Book word | Course word | How many |
| --- | --- | --- |
| Block | One topic, A1 to A4 and B2, or two in Blk 6: B3 and B4 | 6 |
| Playground | Topic B1, computational thinking | 1 |
| Level | Section of a topic, such as B2.4 | 24, and the playground is the 25th section |
| Top level | The problem sets of the block, one for each level below it | 1 in each block |
| Flat | Understanding, such as B2.4.2. In the playground it is called a unit | 112 with the playground, of which 44 are HL only |

| Place | Topic | Levels | Problem sets |
| --- | --- | --- | --- |
| Blk 1 | A1 Computer fundamentals | 4 | Level 5 |
| Blk 2 | A2 Networks | 4 | Level 5 |
| Blk 3 | A3 Databases | 4 | Level 5 |
| Blk 4 | A4 Machine learning | 4 | Level 5 |
| The playground | B1 Computational thinking | none | on its notice board |
| Blk 5 | B2 Programming | 5 | Level 6 |
| Blk 6 | B3 Object-oriented programming, then B4 Abstract data types | 3 | Level 4 |

**Blk 5 #04-02** is B2.4.2: Level 4 is B2.4, and the second flat there is its second unit. Its problem set, B2.4, is at
Blk 5 #06-04. B1.1.2 is **Playground 2**. `blueprint/places.json` holds the address of every unit and every problem set.
The pages, the site and the tools read addresses from there, and nothing works one out from a syllabus code. The
syllabus code is in every QR code and every link, and it does not change.

The first booklets had a block for each topic, and a door code such as `B2-0402` on every unit. Those codes still name
the files (`blueprint/maps/b2-0402.json`, `typeset/flats/b2-0402.typ`, `site/data/b2-0402.json`), the site still takes
them, and the marks that a browser keeps are stored under them. In the files a unit is called a flat (`flats.json`,
`flats/`), a problem set a party (`parties/`), and a section a floor (`floors.json`).

"Level" is always a storey of a block. For Standard Level and Higher Level the pages say SL and HL.

A unit has 4, 6 or 8 pages. The size comes from the idea, and is then cut to what the unit's share of class
time allows, using the hours that the IB gives each topic. That gives 712 pages in the whole series, or 434 pages
for an SL build. Run `node books/tools/check.js` to see the table for each topic.

## What is in this folder

| Path | What it holds |
| --- | --- |
| `blueprint/places.json` | Where every unit and every problem set stands: the six blocks with their levels, the playground, and the address of each unit and set |
| `blueprint/flats.json` | One entry for each unit: code, title, SL or HL, kind of idea, class minutes, pages |
| `blueprint/hours.json` | The class hours of each topic, and the rule that turns them into a limit on pages |
| `blueprint/floors.json` | A short name for each of the 25 sections, for covers, running heads and the names of the levels |
| `blueprint/registers.json` | The fixed parts of every unit: 12 rooms, 3 sizes, 4 landings, 11 forms of question, 10 doors, 7 kinds of idea with their dials, and the estate words |
| `blueprint/maps/` | The plan of a unit: what each question changes and what it keeps, the doors, the letters, the wrong ideas. One file for each unit that is written. The pages take every tag, mark and door from here |
| `blueprint/parties/` | The plan of a problem set, the mixed review of a level: which units each question draws on, its form, its marks for SL and for HL, and the wrong ideas that come back |
| `blueprint/settings.json` | The register of settings, so that no case from another computing.sg course is used again |
| `code/` | The listings that the pages print, in Python and Java, the model of the doorbell in A1.3.4, and one script for each unit that runs them (`run_java.py` runs the Java beside the Python) |
| `typeset/` | The page design (`theme.typ`), the builder that makes a unit's fixed parts from its plan (`flat.typ`), the drawing of a flowchart from a chart written as data (`flowchart.typ`, checked and walked by `code/flowchart_model.py`), the drawings of networks, of ladders of messages, of wrappers and of bits (`network.typ`), the drawings of lists, trees, hash tables and sets (`lists.typ`, `trees.typ`, `slots.typ` and `circles.typ`), the tables, schemas, joins and diagrams of a database (`tables.typ`), the picture cards of Blk 3, a cube of numbers and its layers (`cards.typ`), the fields of points, trees of questions, curves, matrices and the cut through the block of machine learning (`learning.typ`), neurons, networks, windows over a sheet of numbers and trays with holes (`neurons.typ`), the pages that the booklets share (`front.typ`: the cover, the page of a block, the guide to the estate, the page on how it was made; `blocks.typ` has the words on the page of each block), one file for each unit that is written (`flats/`) and for each problem set (`parties/`), one file for each booklet (such as `blk-5-level-4.typ`, `blk-5-level-6.typ` and `playground.typ`), the sample (`sample.typ`), the art, and the generated data in `gen/` |
| `tools/` | `build.sh` builds everything, `check.js` checks the blueprint, `check-pages.js` checks the made pages against the plans, `check-site.js` checks the site's marking data against the plans and its fresh questions against the printed code, `printed.py` and `fresh_answers.py` run the printed Python again for that check, `make-db.py` makes the rows that typed SQL runs on, `check-sql.js` runs every answer in SQL, `uses.js` works out which scripts each page of the site loads, `test-site.js` tests the site's pages in a browser, `add-settings.py` copies a plan's settings into the register, `make-qr.py` writes the QR codes, `make-cards.py` draws the picture cards of Blk 3, `get-fonts.sh` downloads the fonts, `make-web-fonts.py` cuts the fonts down for the site, `editions.py` puts back a PDF whose pages did not change and dates the others, `check-links.py` follows the links between the PDFs and the site, `check-booklets.py` checks the paper, the type and the small print of every PDF |
| `site/` | The pages on the site: `book.js` draws and marks a unit or a problem set, `places.js` knows where each one stands and reads what a learner types into the box, `book.css` is the look of the book on a screen, `sims.js` follows the printed code step by step, `chart.js` walks a flowchart written as data and draws it, `network.js` draws networks and messages from the data of the book, `adt.js` lists, trees, hash tables and sets, `neurons.js` neurons and networks, sheets of numbers with a window and trays with holes, `tables.js` the tables and diagrams of a database, `learning.js` the fields of dots, trees of questions, curves and matrices of machine learning, `sql.js` runs typed SQL, `fresh.js` and the scripts in `fresh/` make the fresh questions, `labkit.js` and the scripts in `labs/` are the labs, `data/` has one file of marking data for each open unit and problem set, and `fonts/` has the web fonts. [site/README.md](site/README.md) describes the data |
| `booklets/` | The built booklets: one for each level that is complete, one for the problem sets of a block, and one for the playground |
| `sample/` | The built sample pages |
| `index.html` | The one page of the site. With `?u=B2.4.2` it is the page of that unit, and with no code it is the landing page |

## Build

```sh
sh books/tools/build.sh
```

This needs Node, Python 3, a JDK, [Typst](https://typst.app) 0.15, curl and sha256sum. It does six things:

1. `node books/tools/check.js` compares `flats.json` with the site's own syllabus map in `content/modules.js`,
   works out each unit's class time and page limit, checks every plan of a unit and every plan of a problem set
   against the rules for it, and writes `typeset/gen/estate.json`.
2. `python3 books/code/make_sample_data.py` runs the printed Python and Java, makes sure that they agree,
   and writes `typeset/gen/b2-0402.json`. `python3 books/code/make_a1_0304_data.py` checks the numbers of
   A1.3.4 against a small model of its doorbell, and writes `typeset/gen/a1-0304.json`.
   `python3 books/code/make_b2_0401_data.py` counts the comparisons that the printed code of B2.4.1 makes.
   `python3 books/code/make_b2_0403_data.py` runs the two printed sorts of B2.4.3 on rows that count
   every comparison and every swap. `python3 books/code/make_b2_0404_data.py` runs the printed recursion of
   B2.4.4 inside a watcher that keeps the pile of calls, and tests the depth that Python allows.
   `python3 books/code/make_b2_0405_data.py` runs the printed functions of B2.4.5 inside a watcher that
   keeps every call with the value it returns, and asks the Java compiler about the sabotaged line.
   `python3 books/code/make_b2_04_party_data.py` runs the searches for the trails of the problem
   set B2.4, and its two new listings. `make_b2_0101_data.py` to `make_b2_0104_data.py` run the listings of the
   four units of B2.1 in Python and in Java: to their end, or to the message that stops them, and for
   B2.1.4 also step by step, as a debugger shows them. `make_b2_01_party_data.py` runs the listings of
   their problem set. `make_b2_0201_data.py` to `make_b2_0204_data.py` and `make_b2_02_party_data.py` do the
   same for B2.2, and `make_b2_0301_data.py` to `make_b2_0304_data.py` and `make_b2_03_party_data.py` for
   B2.3. `make_b1_0101_data.py` to `make_b1_0104_data.py` and `make_b1_01_party_data.py` work out what the
   pages of the playground print. They have no code, so each script asks a model in `code/`:
   `trolley_model.py`, `moving_model.py`, `report_page_model.py`, `flowchart_model.py` (it walks a chart box
   by box) and `movie_night_model.py`. None of these scripts states an answer: each checks only what the pages give, and
   that Java does what Python does.
3. `sh books/tools/get-fonts.sh` downloads the open fonts and checks each file.
4. Typst sets the pages. `typeset/flat.typ` reads a unit's plan and its place, and makes the opener, the tags and
   marks of every question, the doors, the letters and the whole key plan. The unit's own file in
   `typeset/flats/` holds only what was written for that unit.
5. `node books/tools/check-pages.js` reads back what Typst made and compares it with the plan: the number of
   pages, the order of the questions, their landings, the marks of every part, the doors and the letters,
   and the same for a problem set. It checks that every key plan takes one page, and prints how many
   millimetres are left at the foot of each page.
6. `node books/tools/check-site.js` compares the site's marking data with the plans, and runs `site/sims.js`
   against the printed Python, its trolley of B1.1.2 against `code/moving_model.py`, and `site/chart.js`
   against `code/flowchart_model.py`: both walk the same flowcharts and must agree at every step.

Every PDF carries its date, on its cover, in its small print and at the foot of each page. The dates are in
`booklets/editions.json`. The build ends with `python3 books/tools/editions.py`, which compares each PDF with the
one in the last commit: its pictures, its links and its bookmarks. A PDF that did not change is put back. One in
which only a link or a bookmark changed keeps its date, because a printed copy of it is still up to date. One in
which a page changed, and a new one, gets today's date in Singapore and is made again. The script then writes the
number of pages and the date of each booklet into the landing page and into the site's index.

Then comes `python3 books/tools/check-links.py`. It reads every PDF back and compares it with the site: the page
where each unit starts, its bookmark, the address on that page, the lines of the cover, and the date at the foot
of every page.

Last, `python3 books/tools/check-booklets.py` reads every PDF as a printer and a reader get it: every page is an upright
A4 page, every font is in the file and is one of ours, no long dash stands on a page, the sentence that the work is
independent of the IB is there and no title names the IB, and the file names its title and its language.

## The booklets

Each level of a block has a booklet, and so has its top level, where the problem sets are. The playground has one.
`typeset/blk-5-level-4.typ` puts a level together, and it is the model for the next one. `typeset/blk-5-level-6.typ` is
the model for the problem sets of a block: it has a cover (`problems-cover`), the sets, their key plans and the page
about the making. The name of the file is the name of the booklet in `booklets/editions.json` and of its PDF.

- **The cover** (`level-cover` in `front.typ`) draws one door for each unit of the level, with a small thing from
  that unit beside it. Its directory reads the page numbers from the pages themselves, so it cannot go out of date.
- **Both sides of the paper.** `pages-of` is called with `bound: true`. A left-hand page then has its page
  number and its thumb tab at the left edge. Give the front of a booklet an odd number of pages (the cover, the
  block and the guide), so that every unit starts on a left-hand page and its pages 1 and 2 face each other.
- **The third notice** on the page of the block is the lift notice, a joke with an address at its end. With `lift-title`,
  `lift-by` and `lift-wide` it comes from somebody else and goes across the page: in Blk 2 the youth club puts up the
  rules of its game there, and in Blk 3 the organizer of the card swaps puts up the rules and a calendar with a page for
  each level. In Blk 4 the Auntie leaves such a note under the learner's door. Both come from `calendar-notice` in
  `blocks.typ` (`swap-notice` and `kaypoh-notice`), which marks the level of the booklet.
- **The directory of the block** has one column for each level. A level with many units may take two of them: see
  `two-columns` of Blk 4 in `blocks.typ`.
- **The words of the level.** The guide page takes `floor-words`: the local words that the units of this level
  use and the estate's own list does not have. Add each one to `blueprint/registers.json` too. With `keep` it says how many
  facts stand under "Die die must know", for a level with a unit that has more than three. `like` and `moves` replace the
  lines on the worked example and on "Translate", for a block whose code is SQL or that has no code.
- **The key plans** come last but one, for the teacher. They hold no answers, and each takes one page.
- **A level with no unit for HL only** has a problem set that is one paper for SL and HL: its title line and its key
  plan then show one count of marks, not two.

## The site

The site does not repeat the book. A learner works on paper, then opens the unit's page with the QR code, the code
or the address, types what is in the book and presses Check.

- **The estate.** The landing page draws the six blocks and the playground. Each window is one unit, at the place that
  its address says. An open unit is a link, and its window lights when the learner has marked it. The list under the
  picture has the same units with their titles, their marks and their booklets, and a link leads the keyboard and a
  screen reader past the picture.
- **The box for a code or an address.** It takes what the book prints, `A1.3.4`, `Blk 1 #03-04` or `Playground 2`, and
  shorter ways of typing it: `1 #03-04`, `1-0304`, or `#03-04` alone while the page is open at that block. A problem set
  has a code and an address too: `A1.1` is `Blk 1 #05-01`. The door codes of the first booklets, such as `A1-0304`, still
  open their pages, in the box and in a link. When the box does not understand something, it says so and gives an
  example. When more than one place fits, it asks which one. `site/places.js` does the reading.
- **What the page marks.** A blank with one right answer (a number, a row of items, a choice, a short piece
  of code) is marked by the page. An answer in words is not: the page shows a model answer as points, and the
  learner ticks the points that the answer has. A wrong answer that we expected gets its own hint.
- **Capital letters, spaces, the letter O.** Where a question is about them, as in the unit on strings, they
  count in the answer, and an answer that differs only in them gets a hint that says so. Curly quote marks
  from a phone are read as straight ones. On the pages of a problem set where the letter O and the zero meet,
  a zero has a stroke, on the site as in print: one line of its plan (`slashed_zero`) sets both.
- **Answers come after an attempt.** "Show the answers" appears after the first Check. A mark won after a
  wrong first check is shown apart, as a mark "on a second look", and is not added to the total. This is a
  nudge and not a lock: the data files are public, and anyone can read them.
- **Double confirm.** The page adds up the marks by landing, and sets them against the unit's "I can" lines.
  The window of a unit lights when its stairs are marked. In the playground it is a lamp. A problem set says which
  unit each mark came from, and the window of a unit lights there only when every mark from that unit is won. A level
  may have one unit and nothing to mix (Level 5 of Blk 5, Level 4 of Blk 1, Level 1 of Blk 3). Its problem set then mixes the whole
  block: it has a window for each level in place of one for each unit, and a window lights when every mark from that
  level is won.
- **Fresh questions.** A unit's page has a second tab, "Fresh questions". Each kind follows one question of
  the stairs whose answer the page can mark: the same idea with new values, and the same landing, form and
  dial as in the plan. The page makes a question from its number alone, so No. 7 of a kind is the same
  question for everyone, and no answer is stored anywhere. Three right in a row at the first check is the
  sign to move on. B2.4 has 36 kinds and 1,934 questions, for 35 of the 61 questions on its five stairs.
  The other 26 stay in the book: most of them turn on an answer in words, and three would need a graph, a
  line of code or decimals. B2.1 has 22 kinds and 1,128 questions, for 22 of the 44 questions on its four
  stairs. Of the other 22, 16 turn on an answer in words, and six could get a kind later. B2.2 has 31
  kinds and 2,101 questions, for 31 of the 44 questions on its four stairs. Of the other 13, eight turn on an
  answer in words, four ask for a line of Java, which can be typed in several ways, and one could get a kind later. B2.3 has
  43 kinds and 2,177 questions, for 43 of the 47 questions on its four stairs. The other four are the
  exam-style questions of the four units. B2.5 has 10 kinds and 260 questions, for 10 of the 11 questions
  on its one stair. The other one is the exam-style question. One of its kinds asks for lines of code. Such a
  line is compared word by word, in Python and in Java: capital letters count, and so does a space between
  two words, inside quotes or inside a sign such as `!=`. Any other space does not.
  The playground has 29 kinds and 1,710 questions, for 29 of the 47 questions on its four stairs: nine
  in B1.1.1, three in B1.1.2, six in B1.1.3 and eleven in B1.1.4. These units print no code, so a kind holds
  a few lines that work out its answers, and the unit's model in `code/` works them out a second time. The
  other 18 questions stay in the book: four are exam style, and some of the rest could get a kind later.
  B3.1 has 35 kinds and 2,100 questions, 60 of each kind, for 35 of the 55 questions on its five
  stairs: six in B3.1.1, seven in B3.1.2, seven in B3.1.3, eight in B3.1.4 and seven in B3.1.5. They ask for
  values after a row of calls, for the object behind a name, for a line of code or of a class box, and for the
  place where a program stops. Where Python and Java differ, a question asks for each. One kind of B3.1.3 sends
  a third candy floss cart to the two carts of the level's problem set. B3.2 has 35 kinds and 2,100
  questions as well, seven kinds in each unit. They build new kinds of machine on the printed classes, and ask
  which class's method runs, which line makes a class abstract, who keeps a part when the whole is thrown
  away, and which pattern a program uses.
- **Flowcharts on the page.** Every fresh question of B1.1.4 turns on a flowchart: the chart of the
  book fed something new, the same chart with one box, one test or one arrow changed, or two or three charts
  side by side. A chart is data: a place, a shape and its words for each box, and the arrows between them.
  `site/chart.js` draws it as the book does, and walks it box by box to find what it writes, how often each
  box runs and what its trace table holds. Under each picture the same chart is given in words, one line for
  each shape, for a reader who cannot see the picture. A chart stands as large as its place allows, up to
  words near 13 px, and on a phone it takes the whole width of the question's card. It does not shrink below
  words of 9 px: a chart that still does not fit slides sideways in its frame, the keyboard can reach that
  frame, and a line under it says so. The widest chart of the book, 87 mm, is in view as a whole on a screen
  of 360 px. A chart of more than 96 mm is refused, because a phone would show too little of it at a time.
- **Labs.** 38 units have a lab (`?u=A1.3.3&do=lab`), and the landing page lists them all. In most of them a learner sets
  one thing with two to four controls, says what will happen, runs it and compares: how long team S waits if the turns get
  shorter, whether a letter still arrives when a way is closed, how many rows a join gives without its condition. Three to
  five things "to make happen" lead on, and the last question has no answer on the page. Every run is worked out in the
  browser, and a second program in Python (`tools/labs/`) has to agree with it. In two labs of Blk 5 a learner does what the
  printed code does, one step at a time: in "the corridor" (B2.4.2) the doors are closed, and the learner taps the door that
  the search reads, and in "rows of four" (B2.4.3) there is one tap for each look of a sort. A wrong tap is explained and
  the walk stays where it is. A lab keeps nothing.
- **SQL runs on the page.** A learner who types SQL sees what it does with the rows in the book, and "Check" tries it on
  other rows too. SQLite, from `lib/sqljs/` of this site, does that in the browser. It loads only when it is asked for.
- **Nothing to sign in to.** Answers and marks are kept in the browser (`localStorage`, key `ssbd.v1`) and
  are not sent anywhere. The landing page can save them to a file, load them on another device and clear them.
- **The same rules as the rest of the site.** A Content Security Policy with no inline script and no script
  from another site, the fonts of the book as web fonts from this folder, a light and a dark look, and pages
  that work from a phone to a desktop and with the keyboard alone.

`site/data/` is made by a step that is kept out of this repository, because it starts from the teacher's mark
schemes. That step runs the printed code again for every number, takes each question's tag, form and marks
from the plan and its page from the typeset pages, and refuses to write a file that disagrees with either.
What it writes can be checked here:

```sh
node books/tools/check-site.js          # the data against the plans; sims.js and the fresh questions against the printed Python
node books/tools/test-site.js           # every open page in a real browser (needs Playwright with Chromium)
node books/tools/test-site.js B2.4.3    # the marking page of one unit or problem set
node books/tools/test-site.js fresh     # the fresh questions of every unit ("fresh B2.4.3" for one)
node books/tools/check-labs.js            # every lab against its second program in Python ("check-labs.js A1.3.3" for one)
node books/tools/test-site.js labs      # every lab, run with guesses until all its goals are reached ("labs A1.3.3" for one)
node books/tools/test-site.js sql       # typed SQL, run and marked on a page
node books/tools/test-site.js phone     # every page at 320 and 390 px: nothing is wider than the screen
SSBD_LIVE=https://computing.sg/ibcs/books/ node books/tools/test-site.js fresh B2.2.2   # the same test on the live pages
```

The browser test types every stored answer into the real page and expects full marks, tries every trap and
expects its hint, answers everything wrong and expects no marks and no answer before it is asked for. It
types each row again as a program shows a list, with brackets and quotes, and expects it right. For a
problem set it also loses one mark from each unit in turn and expects only that unit's window to stay dark. What a page
must say of its place (the plate, the block, the level, the way on) the test reads from `blueprint/places.json`. At the
width of a phone (320 and 390 px), nothing may make a page wider than the screen: a row or a table that is
too wide scrolls inside its own box. Code in a table may not be cut inside a word either: a table of long
code is marked `stack`, and on a narrow screen each of its rows stands as a small card. What a screen shows,
such as an error message of Python, is a block of its own with no line numbers, and there a long line goes on
in the next line. A box for a number
asks a phone for its number pad. The number pad of an iPhone has no minus sign, so a question with a negative
number among its answers or its traps asks for the full keyboard in all its number boxes, and the test
checks which keyboard each box asks for.

No fresh question has a stored answer to compare with, so each is answered twice. The unit's script in `site/fresh/` works its
answer out in the browser: with `sims.js` in B2.4, with a few lines of JavaScript beside each kind
in most others, and by walking the chart with `chart.js` in B1.1.4. Each unit has one script, and a page loads only its own. `check-site.js` then makes every question of every kind and hands each to
`tools/fresh_answers.py` (outside the playground and Blk 5, to the unit's file in `tools/fresh/`), which knows nothing of the first way: it reads the printed listings from
`typeset/gen/`, changes the lines that the question changes, and runs them in Python. For a trace it reads
the variable from the listing as it runs, and for a question that works backwards from an output it runs the
listing with its lines in every order and finds the one order that prints that output. The listings of B2.1
and B2.2 are whole programs, so there it runs the program and reads what it prints, the line where it stops, and
what each name holds after each line. Where a question hides a changed line and shows only the screen, it
tries every change in a list of changes that a helper might make, and the changes that give that screen must
all be on one line. Three kinds of answer cannot be read from a run of the printed Python, and the second
way has its own route to each. What Java does where Python differs (the item that `remove(5)` takes out of a
list of numbers, the message when an index is past the end of an array, a negative index) follows Java's rule,
written again in Python. Whether a static structure allows an action is found by doing the action to a Python
list: it is allowed if the list keeps its length. A question told in words, such as a bird that goes home, is
turned into the two lines that the book prints for it, and those lines are run. The two must agree on every
blank. The check also compares the listings that the page
shows, in Python and in Java, with the printed ones, and each kind's landing, form and dial with the plan of
its question. It refuses a part whose text boxes differ in width, because a wider box would say which answer is
the long one: `sameWidth` in `fresh.js` gives them one width. Every number box has one width, whatever its answer. In the browser test, the answers of these scripts
must earn every mark, every trap must bring up its hint, and each lab is walked to the end by a script that
works out the steps for itself.

A flowchart is walked twice as well. `check-site.js` gives the printed charts of B1.1.4, copies of them
with an arrow or a box changed, and boxes written for the check to `site/chart.js` and to
`code/flowchart_model.py`, on the lists of the pages and on lists that it makes up. The two must agree step
for step: the box, the answer of a diamond, what is read, set and written, why the walk stopped (END, a
limit of steps, or nothing left to read), and the rows of the trace table. A box that one of them cannot
read, the other must refuse too. For a fresh question, `fresh_answers.py` is given the chart as data and
walks it with the model. A chart that the page draws must be a chart in the data that `fresh_answers.py` is
given, so the picture cannot show one chart while the answer comes from another. In the browser test every
chart of a question must be drawn with words of 9 px or more, in a frame no wider than its place, with as
many lines in words as it has shapes. At the width of a phone, a chart that does not fit must slide in its
frame, with the keyboard too, until its far edge is in view.

After a change to a script or a style sheet in `site/` or to the data, change the `?v=` stamp in `index.html`, in every place where it stands.
`python3 books/tools/make-web-fonts.py` makes `site/fonts/` again from the fonts of the book.

## Add a unit

1. Search for each setting first (see the rules below). Then write the unit's plan as
   `blueprint/maps/<old door code>.json`, such as `a2-0101.json` for A2.1.1, and run
   `python3 books/tools/add-settings.py` to record its settings. Its address is in `blueprint/places.json` already.
2. Put its code in `code/`, with a script that runs it and writes the numbers to `typeset/gen/`.
3. Run `python3 books/tools/make-qr.py` for its QR code.
4. Write its pages as `typeset/flats/<old door code>.typ`. Start from a unit of the same size, end each page with
   `#page-end()`, and add the unit to the booklet of its level.
5. Build. The build fails if the pages and the plan differ.
6. For the site, its marking data goes into `site/data/` and its line into `site/data/index.json` (see
   [The site](#the-site)). Its fresh questions are kinds in `site/fresh/<old door code>.js`, one for each question of the
   stairs that can be set again with new numbers, each with a function of the same name in
   `tools/fresh/<old door code>.py` that answers it from the printed code alone. While you write them,
   `node books/tools/check-site.js B3.1.1` checks that unit's questions in about two seconds. Then run `check-site.js` and
   `test-site.js`, and change the `?v=` stamp.

## Add a problem set

A level ends with a problem set on the top level of its block: two pages of mixed questions. No question says which
unit it comes from, because choosing the method is part of the question.

1. Write the plan as `blueprint/parties/<topic>-<section>.json`, such as `b2-04.json` for B2.4, once every unit of the
   level has its plan. `check.js` holds the rules: every unit of the level is drawn on, most questions draw on two units
   or more, no form is asked twice, one question is exam style, the questions for SL come first and draw on no unit
   that is HL only, and the time is 1.5 minutes a mark.
2. Give the key answers a box with a thick edge (`count-box`), and print the total of the boxes for SL and
   for HL. A learner adds up the boxes and checks the work without seeing an answer. Put the totals in the
   plan as `box_totals`: `check-site.js` adds up the boxes in the site's data and compares.
3. Write the pages as `typeset/parties/<topic>-<section>.typ` with `party("B2.4")` from `flat.typ`, and add the
   set and its key plan to the booklet of the top level, such as `typeset/blk-5-level-6.typ`.

## Rules

- **Our own words.** Goals, questions and mark schemes are written from scratch. Syllabus codes are used as
  references only. Nothing is copied from the IB's guide, specimen papers or case study.
- **Not an IB publication.** This work has been developed independently from and is not endorsed by the
  International Baccalaureate (IB). The title of a book does not use the IB's name.
- **Short answers only.** `site/data/` holds the short answer to each question and the points that earn its
  marks, because the page marks in the browser. The teacher's mark schemes, with the other answers to accept
  and the common errors, and the scripts that check them are kept out of this repository. Teachers can ask
  for them. The plans, the listings and the sources of the pages hold no answers.
- **Code that runs.** Every listing on a page is a file in `code/`, and every number on a page comes from running it.
- **New settings only.** Before a setting goes into a unit, search `blueprint/settings.json`, the other
  computing.sg sites and the H2, G3 and G0 books. A unit may build on its own lesson on this site, and says so.
- **Estate words are labels.** Questions are in standard English, and a plain label sits beside every estate word.
- **Links do not change.** Once a book is printed, the link of a unit on the site stays as it is: `?u=` and its
  syllabus code. Its place in the estate is in `blueprint/places.json` alone.
- **Spelling.** As on the site: organize and recognize, with analyse, colour and centre.

## Licence

The text, pictures and code in this folder are under CC BY-NC-SA 4.0, like the rest of this repository.
See [LICENSE.md](../LICENSE.md). The fonts keep their own licence, the SIL Open Font License 1.1.
