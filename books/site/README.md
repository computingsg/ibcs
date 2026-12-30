# The workbook's pages on the site

`../index.html` is the only page. `boot.js` runs first and hides the landing page when the address has `?u=`.
`book.js` then draws either the landing page or the page of one flat or block party, from the files in `data/`.
`book.css` is the look of the book on a screen, and `sims.js` holds the printed sorts for rows that a learner
makes up. Nothing here is built: the files are served as they are.

## Files in `data/`

They are made by a step that is kept out of this repository (see the README one folder up). Do not edit them
by hand: `node books/tools/check-site.js` compares them with the plans.

`index.json` lists all 112 flats as `[code, door code, title, HL only (1 or 0), pages]`, the names of the
blocks, floors, landings, forms and doors, and what is open: `open` for flats and `parties` for block parties.

A flat, such as `b2-0402.json`:

| Key | What it holds |
| --- | --- |
| `code`, `door`, `block`, `floor`, `flat`, `title`, `level`, `pages` | Where the flat is, as in the blueprint |
| `goals`, `can` | The goals of the flat and its four "I can" lines |
| `marks` | The marks of the stairs, the doors and the letters, and their total |
| `agak`, `turn`, `chute`, `relak`, `bye` | Rooms with no marks: lists of parts |
| `stairs` | The questions: `q`, `land` (1 to 4), `form`, `tag` and `keeps` (what changes and what stays), `marks`, `page`, `can` (which "I can" lines it serves) and `parts` |
| `doors`, `letters` | Knock next door and Letterbox, each with `marks`, `page` and `parts` |
| `next` | The next flat, or the floor's block party after its last flat |

A block party, such as `b2-04.json`, has `questions` in place of the rooms. Each has `from` (the flats it draws
on) and `hl` when it is for HL only. `boxes` gives what the boxes with a thick edge add up to, as printed.

## A part and how it is marked

```
part   { p: "a", say: "what is asked, in a few words", m: 2, mk: [mark, ...], show: [block, ...], why: "working" }
mark   { f: [blank, ...], pt: "a point of the model answer", why: "working", src: ["B2.4.2"] }
```

- A mark is worth one mark. With blanks (`f`) it is won when every one of its blanks is right. With a point
  (`pt`) it is won when the learner ticks it. With both, it needs both.
- A part scores the marks that are won, up to `m`. A part may list more ways to win a mark than it has marks.
- `src` is used in a block party only: the flat or flats that the mark came from.
- `show` is drawn once the item is marked: `{t: "p"}`, `{t: "table"}`, `{t: "code"}`, `{t: "grid"}`, `{t: "ul"}`.

A blank has a kind `k`, a label `l` and an answer `a`:

| `k` | The answer `a` | Also |
| --- | --- | --- |
| `num` | A number | `lo` and `hi` for a range that is accepted, `u` for a unit, `d` for how to show it |
| `pick` | The indexes of the right options | `o`, the options |
| `text` | The spellings that are accepted | Spaces and capital letters are ignored |
| `seq` | A row of items, in order | Typed with spaces or commas between them |
| `own` | An example of a right row | The learner makes up a row. `sim` names a function in `sims.js`, which runs the printed code on it. `want` is what must come out, and `tell` is the sentence that reports it |

`t` lists traps: wrong answers that we expect, each with the hint that it brings up. `guess: true` marks a
guess before counting, which earns nothing. `box: true` is a box with a thick edge in a block party.

Text may use `` `code` `` and `**bold**`, and bold may hold code. Nothing else is read as markup: the page
builds every piece of text as a text node.

## What the browser keeps

`localStorage["ssbd.v1"]` holds `{ flats: { "<door code>": { items: { "<item>": { v, st, bad, last, checks, open, ticks, msg } }, done } } }`.
`v` is what was typed, `st` the state of each mark (`r` right at the first check, `f` right on a second look,
`s` shown, `g` a guess), `ticks` the points ticked and `done` the time when the stairs were all marked. The
computing.sg sites share one origin, so the key has its own prefix and holds nothing that names a person.

## Tests

```sh
node books/tools/check-site.js              # the data against the plans; sims.js against the printed Python
node books/tools/test-site.js               # every open page, the landing page and the keyboard, in a browser
node books/tools/test-site.js B2.4 keys     # only the block party and the keyboard test
```
