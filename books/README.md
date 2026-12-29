# Books

Plans and sample pages for a workbook series that goes with this site. The working title is
**Same Same But Different**. The idea: each of the 112 understandings of the course is a flat in a housing
estate, and a learner practises it by changing one thing at a time and by looking at it from other people's
points of view.

**What exists today:** a blueprint of all 112 flats, the design of the pages, two typeset samples, and the
first flats of the first booklet.

- [Linear and binary search](sample/same-same-but-different-sample-pages.pdf) (B2.4.2): twelve pages. A flat of
  eight pages with code in Python and Java, the opener of its block, a guide to the estate and the teacher's key plan.
- [Polling or interrupts?](sample/same-same-but-different-sample-flat-a1-0304.pdf) (A1.3.4): five pages. A flat of
  four pages with no code, and its key plan.

The first booklet is Blk B2 floor 04, algorithms: five flats and a mixed review, 36 pages. Its flats are
written one by one in `typeset/flats/`: B2.4.1 (Big O), B2.4.2 (linear and binary search), B2.4.3 (bubble
sort and selection sort), B2.4.4 (recursion, HL) and B2.4.5 (tracing recursive algorithms, HL) are done, and
so is the block party in `typeset/parties/`: the mixed review of the floor. The booklet joins the samples next.

The QR code on a flat opens [computing.sg/ibcs/books/](https://computing.sg/ibcs/books/), which is `index.html`
in this folder. It lists the samples. The answers and practice for each flat are added there floor by floor,
and Blk B2 floor 04 comes first.

## The estate

| Book word | Course word | How many |
| --- | --- | --- |
| Block | Topic, A1 to B4 | 8 |
| Floor | Sub-topic, such as B2.4 | 25 |
| Flat | Understanding, such as B2.4.2 | 112, of which 44 are HL only |

Blk B2 #04-02 is B2.4.2, and its door code is `B2-0402`.

A flat has 4, 6 or 8 pages. The size comes from the idea, and is then cut to what the flat's share of class
time allows, using the hours that the IB gives each topic. That gives 712 pages in eight booklets, or 434 pages
for an SL build. Run `node books/tools/check.js` to see the table for each block.

## What is in this folder

| Path | What it holds |
| --- | --- |
| `blueprint/flats.json` | One entry for each flat: code, title, level, kind of idea, class minutes, pages |
| `blueprint/hours.json` | The class hours of each topic, and the rule that turns them into a limit on pages |
| `blueprint/floors.json` | A short name for each of the 25 floors, for running heads |
| `blueprint/registers.json` | The fixed parts of every flat: 12 rooms, 3 sizes, 4 landings, 11 forms of question, 10 doors, 7 kinds of idea with their dials, and the estate words |
| `blueprint/maps/` | The plan of a flat: what each question changes and what it keeps, the doors, the letters, the wrong ideas. One file for each flat that is written. The pages take every tag, mark and door from here |
| `blueprint/parties/` | The plan of a block party, the mixed review at the end of a floor: which flats each question draws on, its form, its marks for SL and for HL, and the wrong ideas that come back |
| `blueprint/settings.json` | The register of settings, so that no case from another computing.sg course is used again |
| `code/` | The listings that the pages print, in Python and Java, the model of the doorbell in flat A1.3.4, and one script for each flat that runs them (`run_java.py` runs the Java beside the Python) |
| `typeset/` | The page design (`theme.typ`), the builder that makes a flat's fixed parts from its plan (`flat.typ`), one file for each flat that is written (`flats/`) and for each block party (`parties/`), the two samples (`sample.typ` and `sample-a1.typ`), the booklet of a floor (`floor-b2-04.typ`), the art, and the generated data in `gen/` |
| `tools/` | `build.sh` builds everything, `check.js` checks the blueprint, `check-pages.js` checks the made pages against the plans, `add-settings.py` copies a plan's settings into the register, `make-qr.py` writes the QR codes, `get-fonts.sh` downloads the fonts, `keep-unchanged.py` puts back a PDF whose pages did not change |
| `sample/` | The built sample pages |
| `index.html` | The page that the QR codes open |

## Build

```sh
sh books/tools/build.sh
```

This needs Node, Python 3, a JDK, [Typst](https://typst.app) 0.15, curl and sha256sum. It does five things:

1. `node books/tools/check.js` compares `flats.json` with the site's own syllabus map in `content/modules.js`,
   works out each flat's class time and page limit, checks every flat map against the rules of a flat and
   every party plan against the rules of a party, and writes `typeset/gen/estate.json`.
2. `python3 books/code/make_sample_data.py` runs the printed Python and Java, makes sure that they agree,
   and writes `typeset/gen/b2-0402.json`. `python3 books/code/make_a1_0304_data.py` checks the numbers of
   flat A1.3.4 against a small model of its doorbell, and writes `typeset/gen/a1-0304.json`.
   `python3 books/code/make_b2_0401_data.py` counts the comparisons that the printed code of flat B2.4.1 makes.
   `python3 books/code/make_b2_0403_data.py` runs the two printed sorts of flat B2.4.3 on rows that count
   every comparison and every swap. `python3 books/code/make_b2_0404_data.py` runs the printed recursion of
   flat B2.4.4 inside a watcher that keeps the pile of calls, and tests the depth that Python allows.
   `python3 books/code/make_b2_0405_data.py` runs the printed functions of flat B2.4.5 inside a watcher that
   keeps every call with the value it returns, and asks the Java compiler about the sabotaged line.
   `python3 books/code/make_b2_04_party_data.py` runs the searches of the floor for the trails of the block
   party, and its two new listings.
3. `sh books/tools/get-fonts.sh` downloads the open fonts and checks each file.
4. Typst sets the pages. `typeset/flat.typ` reads a flat's plan and makes the opener, the tags and marks of
   every question, the doors, the letters and the whole key plan. The flat's own file in `typeset/flats/`
   holds only what was written for that flat.
5. `node books/tools/check-pages.js` reads back what Typst made and compares it with the plan: the number of
   pages, the order of the questions, their landings, the marks of every part, the doors and the letters,
   and the same for a block party. It also prints how many millimetres are left at the foot of each page.

The booklet of a floor that is not complete goes to `books/build/`, which git ignores. Typst writes the time
into every PDF, so run `python3 books/tools/keep-unchanged.py` after a build: it puts back each sample whose
pages look the same as before.

## Add a flat

1. Search for each setting first (see the rules below). Then write the flat's plan as
   `blueprint/maps/<door code>.json`, and run `python3 books/tools/add-settings.py` to record its settings.
2. Put its code in `code/`, with a script that runs it and writes the numbers to `typeset/gen/`.
3. Run `python3 books/tools/make-qr.py` for its QR code.
4. Write its pages as `typeset/flats/<door code>.typ`. Start from a flat of the same size, end each page with
   `#page-end()`, and add the flat to the booklet of its floor.
5. Build. The build fails if the pages and the plan differ.

## Add a block party

A floor ends with a block party: two pages of mixed questions. No question says which flat it comes from,
because choosing the method is part of the question.

1. Write the plan as `blueprint/parties/<block>-<floor>.json` once every flat of the floor has its map.
   `check.js` holds the rules: every flat of the floor is drawn on, most questions draw on two flats or more,
   no form is asked twice, one question is exam style, the questions for SL come first and draw on no flat
   that is HL only, and the time is 1.5 minutes a mark.
2. Give the key answers a box with a thick edge (`count-box`), and print the total of the boxes for SL and
   for HL. A learner adds up the boxes and checks the work without seeing an answer. The totals are checked
   outside this repository, with the answers.
3. Write the pages as `typeset/parties/<block>-<floor>.typ` with `party("B2.4")` from `flat.typ`, and add the
   party and its key plan to the booklet of the floor.

## Rules

- **Our own words.** Goals, questions and mark schemes are written from scratch. Syllabus codes are used as
  references only. Nothing is copied from the IB's guide, specimen papers or case study.
- **Not an IB publication.** This work has been developed independently from and is not endorsed by the
  International Baccalaureate (IB). The title of a book does not use the IB's name.
- **No answers here.** Answers, mark schemes and the scripts that check them are kept out of this repository.
  Teachers can ask for them.
- **Code that runs.** Every listing on a page is a file in `code/`, and every number on a page comes from running it.
- **New settings only.** Before a setting goes into a flat, search `blueprint/settings.json`, the other
  computing.sg sites and the H2, G3 and G0 books. A flat may build on its own lesson on this site, and says so.
- **Estate words are labels.** Questions are in standard English, and a plain label sits beside every estate word.
- **Addresses do not change.** Once a book is printed, the address of a flat on the site stays as it is.
- **Spelling.** As on the site: organize and recognize, with analyse, colour and centre.

## Licence

The text, pictures and code in this folder are under CC BY-NC-SA 4.0, like the rest of this repository.
See [LICENSE.md](../LICENSE.md). The fonts keep their own licence, the SIL Open Font License 1.1.
