"""Writes typeset/gen/a1-0401.json: what the pages of flat A1.4.1, interpreters, compilers, JIT and bytecode, print.
The strips of the four ways are played by rule_book.py. This file checks that they are what the questions say, and states
no answers.   python3 books/code/make_a1_0401_data.py"""
import json
import pathlib

import rule_book as r

books = pathlib.Path(__file__).resolve().parent.parent

# ---------- the page of the rule book: a program with a loop ----------
PAGE = (('Alle Teams stehen an der Linie.', 'All teams stand at the line.'),
        ('Hol eine Kartoffel mit dem L\u00f6ffel.', 'Fetch a potato with the spoon.'),
        ('Leg sie in den Korb.', 'Put it in the basket.'),
        ('Noch Kartoffeln da? Zur\u00fcck zu Zeile 2.', 'Potatoes left? Back to line 2.'),
        ('Setzt euch und ruft: Fertig!', 'Sit down and call: Done!'))
LINES, LOOP, POTATOES, PAGES = len(PAGE), (2, 4), 3, 12
assert LOOP[1] == 4 and str(LOOP[0]) in PAGE[3][0] and str(LOOP[0]) in PAGE[3][1], 'line 4 sends the players back to the top of the loop'
run = lambda potatoes: r.order(LINES, LOOP, potatoes)
strip = lambda way: [[s.kind, s.line, s.cells] for s in way.day]

# ---------- the worked example: three potatoes, four ways ----------
three = run(POTATOES)
ways = {'A': r.interpreter(three), 'B': r.translator(three, LINES), 'C': r.cards(three), 'D': r.drawings(three, LINES)}
worked = {k: {'before': w.before, 'day': strip(w), 'cells': r.cells(w)} for k, w in ways.items()}
assert worked['B']['before'] == worked['D']['before'] == LINES * r.WRITE and worked['A']['before'] == worked['C']['before'] == 0
assert sorted(worked, key=lambda k: worked[k]['cells']) == ['B', 'D', 'A', 'C'], 'with three potatoes the cards are not worth their time yet'
assert all(r.count(w, 'do') == len(three) for w in ways.values()), 'the players do the same lines in all four ways'

# ---------- landing 1 ----------
TEN = 10
ten = run(TEN)
assert r.cells(r.cards(ten)) < r.cells(r.interpreter(ten)), 'with ten potatoes the order of A and C changes'
GAMES = (1, 10, 20)
A, book, page = r.interpreter(three), r.translator(three, LINES * PAGES), r.translator(three, LINES)
assert book.before == 300 and r.total(A, GAMES[0]) < r.total(book, GAMES[0]) and GAMES[1] < r.first_game(A, book) < GAMES[2], 'the translation of the whole book pays between the second and the third column'

# ---------- landing 2 ----------
TRIES, TEAMS = 20, 50
assert r.total(page) - r.total(A) == 3, 'if only the changed page is written again, a try takes nearly as long as in way A'
SIX = 6
ONCE, OFTEN, AGAIN = 40, 3, 200                       # the long page: lines that come once, lines that come back, how often
LONG = [*range(1, ONCE + 1), *list(range(ONCE + 1, ONCE + OFTEN + 1)) * AGAIN]
bring = lambda done: [r.cells(r.interpreter(done), 'say')] + [r.cells(r.cards(done, at=k), 'say', 'write') for k in (1, 2)]
small, middle, large = bring(three), bring(run(SIX)), bring(LONG)
assert small.index(min(small)) != large.index(min(large)) and max(large) > 10 * min(large), 'which rule is best depends on the page'
assert all(x[2] <= 1.2 * min(x) for x in (small, middle, large)), 'the rule of way C is never far from the best of the three'

# ---------- landing 3: two versions of one program, with a mistake each in line 3 ----------
RIGHT = ['print("Breathe in")', 'print("Hold it")', 'print("Breathe out")', 'print("Again")']
VERSIONS = [RIGHT[:2] + [x] + RIGHT[3:] for x in ('print("Breathe out"', 'prnt("Breathe out")')]
assert all(sum(a != b for a, b in zip(v, RIGHT)) == 1 for v in VERSIONS), 'each version has one mistake'

# ---------- the doors ----------
BUILD = {'minutes': 6, 'programmers': 10, 'builds': 8, 'hour': 60, 'servers': 20, 'server': 15, 'times': 10}
assert BUILD['minutes'] * BUILD['programmers'] * BUILD['builds'] % 60 == 0, 'they wait for a whole number of hours'

out = {
    'page': [{'de': d, 'en': e} for d, e in PAGE], 'cost': {'seconds': r.SECONDS, 'say': r.SAY, 'write': r.WRITE, 'look': r.LOOK, 'do': r.DO},
    'potatoes': POTATOES, 'worked': worked, 'yours': {'potatoes': 2},
    'q1': {'potatoes': TEN, 'shown': {'done': len(three), 'said': r.count(ways['A'], 'say'), 'written': r.count(ways['A'], 'write'), 'cells': r.cells(ways['A'])}},
    'q2': {'pages': PAGES, 'book': book.before, 'games': GAMES, 'shown': [r.total(A, GAMES[0]), r.total(book, GAMES[0])]},
    'q4': {'tries': TRIES, 'book': book.before, 'one': r.total(page), 'teams': TEAMS},
    'q5': {'once': ONCE, 'often': OFTEN, 'again': AGAIN, 'three': small, 'six': middle},
    'q10': VERSIONS,
    'door5': BUILD,
    'letter': {'items': 1_000_000, 'compiled': 1, 'interpreted': 100},
}
(books / 'typeset/gen/a1-0401.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
print('a1-0401.json written: a page of', LINES, 'lines, four ways and', POTATOES, 'potatoes.')
