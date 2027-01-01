"""Writes typeset/gen/a1-0303.json: what the pages of flat A1.3.3, scheduling, print.
The rows of the game master's minutes, and the schedules of an e-reader's core, are played by briefings.py. This file
checks that they are what the questions say, and states no answers.   python3 books/code/make_a1_0303_data.py"""
import json
import pathlib
from string import ascii_lowercase

import briefings as b

books = pathlib.Path(__file__).resolve().parent.parent
text = lambda x: int(x) if float(x).is_integer() else round(x, 1)
cells = lambda row: ''.join(row)

# ---------- the worked example: five teams, first come first served, and turns of two minutes ----------
GAMES = (('C', "captain\u2019s ball", 6), ('S', 'sack race', 1), ('T', 'tug of war', 3), ('W', 'water relay', 4), ('E', 'egg and spoon', 2))
NEEDS, TURN = ' '.join(f'{t}{m}' for t, _, m in GAMES), 2
five = b.teams(NEEDS)
by_line, by_turns = b.first_come(five), b.round_robin(five, TURN)
ALL = sum(t.needs for t in five)
assert len(by_line) == len(by_turns) == ALL
told = lambda row, jobs: {'row': cells(row), 'first': [b.response(row, t) for t in jobs], 'waits': [b.waiting(row, t) for t in jobs],
                          'done': [b.done(row, t.name) for t in jobs], 'first_mean': text(b.average(b.response, row, jobs)), 'mean': text(b.average(b.waiting, row, jobs))}
line, turns = told(by_line, five), told(by_turns, five)
assert turns['first_mean'] < line['first_mean'] / 2 and 0 < turns['mean'] - line['mean'] < 0.3, 'a first word comes sooner, and the average wait stays nearly the same'
T = next(t for t in five if t.name == 'T')
pieces = b.spans(by_turns, T)
assert [p[0] for p in pieces] == ['waits', 'turn', 'waits', 'turn'], 'team T waits twice and has two turns'
# Your turn: the third team comes at the very minute at which the first turn ends, and the rule for that moment matters
YOURS = b.teams('T3 W4 S1', comes={'S': 2})
yours = b.round_robin(YOURS, TURN)
late = b.round_robin(b.teams('T3 W4 S1', comes={'S': 3}), TURN)
assert cells(yours) != cells(late) and YOURS[2].comes == TURN, 'the rule for a team that comes as a turn ends decides this row'

# ---------- landing 1 ----------
second = b.teams('S1 T3 W4 E2 C6')
q1 = b.first_come(second)
less = {t.name: b.waiting(by_line, t) - b.waiting(q1, t) for t in five}
assert len({less[n] for n in 'STWE'}) == 1 and less['S'] > 0 > less['C'] and len(q1) == ALL, 'every short team gains the same'
LENGTHS = (1, 2, 4, 6)
q2 = {n: b.round_robin(five, n) for n in LENGTHS}
last_word = lambda row, jobs: max(b.first_turn(row, t.name) for t in jobs)
assert cells(q2[6]) == cells(by_line) != cells(q2[4]), 'turns of six are as good as no turns'
assert [b.changes(q2[n]) for n in LENGTHS] == sorted((b.changes(q2[n]) for n in LENGTHS), reverse=True)
assert [last_word(q2[n], five) for n in LENGTHS] == sorted(last_word(q2[n], five) for n in LENGTHS)
walk = b.round_robin(five, TURN, walk=1)
GIVEN = 8                                             # so many minutes of the row with changes are printed
assert cells(walk)[:GIVEN] == 'CC.S.TT.' and len(walk) - ALL == b.changes(q2[TURN]), 'every change costs one minute'
assert all(len(b.round_robin(five, n, walk=1)) - ALL == b.changes(q2[n]) for n in LENGTHS)

# ---------- landing 2 ----------
NUMBERS, LATE = {'C': 3, 'S': 4, 'T': 2, 'W': 5, 'E': 1}, 4
q4 = b.teams(NEEDS, comes={'E': LATE}, numbers=NUMBERS)
E = next(t for t in q4 if t.name == 'E')
whole, cut = b.by_number(q4), b.by_number(q4, cut=True)
assert sorted(NUMBERS.values()) == [1, 2, 3, 4, 5] and b.waiting(whole, E) != b.waiting(cut, E), 'it matters to the most urgent team whether a briefing can be cut short'
SEMI, AGE, LOOKS, AFTER = 4, 5, (4, 8, 12, 16), 20
S = b.Team('S', 1, 0, 4)
semis = [b.Team(x, SEMI, SEMI * i, 1) for i, x in enumerate(ascii_lowercase[:12])]
stuck, aged = b.by_number([S, *semis]), b.by_number([S, *semis], age=AGE)
seen = [b.number_now(S, m, AGE) for m in LOOKS]
assert all(x - y == 1 for x, y in zip(seen, seen[1:])) and b.first_turn(aged, 'S') in LOOKS and b.first_turn(stuck, 'S') > AFTER, 'the number falls by one at each look, and that decides the round'
four = b.teams('T3 W4 C6 S1')
q6 = [b.first_come(four), b.round_robin(four, 2), b.round_robin(four, 4)]
every_rule = {'line': cells(b.first_come(four)), **{n: cells(b.round_robin(four, n)) for n in range(1, 7)}}
assert [sum(cells(r) == other for other in every_rule.values()) for r in q6] == [2, 1, 1], 'the second and the third row have one length of turn each; the first also fits turns that nobody uses up'
asked = [b.Team(n, 1, 0, 1, 1) for n in '123']
main = lambda queue: b.teams('C6 W4 T3', queues={'C': 2, 'W': 2, 'T': queue})
q7 = {q: b.two_queues(main(q) + asked, 1) for q in (1, 2)}
one_line = b.first_come(main(1) + asked)
assert all(len(r) == ALL for r in q7.values()) and b.first_turn(one_line, '1') == 13
more = b.two_queues(main(2) + [b.Team(x, 1, i, 1, 1) for i, x in enumerate(ascii_lowercase)], 1)
assert cells(more).startswith(ascii_lowercase), 'while a question comes every minute, queue 2 gets nothing'

# ---------- landing 3 ----------
OTHERS, SWITCH, SLICES, KEY = 20, 0.004, (40, 4, 0.4, 0.004), 100
percent = [100 * b.lost(s, SWITCH) for s in SLICES]
assert all(abs(p - float(f'{p:.1g}')) < 0.02 * p for p in percent), 'each share is close to a round number'
waits = [b.longest_wait(OTHERS, s) for s in SLICES]
assert min(waits) < KEY < max(waits) and all(abs(w - KEY) > 10 for w in waits), 'some of these slices keep the promise, and none is a close call'
JOBS = (('level', 1, 4), ('film', 3, 20), ('lamp', 1, 1000))
in_a_second = [work * 1000 // every for _, work, every in JOBS]
assert all(1000 % every == 0 for _, _, every in JOBS) and sum(in_a_second) < 1000, 'there is time for all three'
LONG = 30
assert LONG % JOBS[0][2], 'the long piece of work does not end at the moment at which the drone must be kept level'

# ---------- landing 4: an e-reader, one cell for 50 ms ----------
CELL = 50
READER = (('I', 'builds a search index for the book', 0, 7), ('D', 'stores a book that is downloading', 1, 3), ('P', 'draws the next page after a touch', 4, 2))
reader = [b.Team(n, needs, comes) for n, _, comes, needs in READER]
turned, served = b.round_robin(reader, TURN), b.first_come(reader)
mean = [b.average(b.waiting, r, reader) * CELL for r in (turned, served)]
assert all(float(m).is_integer() for m in mean) and b.waiting(turned, reader[2]) < b.waiting(served, reader[2]), 'the averages are whole, and the reader notices the difference'
assert turned[READER[2][2]] != turned[READER[2][2] - 1], 'the touch comes exactly when a slice ends'

# ---------- the doors ----------
LINE, KEY_MINUTES, WHEEL = 'HCHCHC', 2, 3             # H: house key, C: car key
shop = lambda order: [(k, i * KEY_MINUTES + WHEEL * sum(x != y for x, y in zip(order[:i + 1], order[1:i + 1])) + KEY_MINUTES) for i, k in enumerate(order)]
mixed, sorted_line = shop(LINE), shop(sorted(LINE, reverse=True))
assert sorted_line[-1][1] != mixed[-1][1] and next(t for k, t in sorted_line if k == 'C') != next(t for k, t in mixed if k == 'C'), 'the order matters to the shop and to a customer'

out = {
    'note': 'Made by code/make_a1_0303_data.py. It holds what the pages print, and no answers.',
    'games': [{'team': t, 'game': g, 'needs': m} for t, g, m in GAMES], 'all': ALL,
    'worked': {'turn': TURN, 'line': line, 'turns': turns, 'team': 'T', 'pieces': pieces},
    'yours': {'teams': [[t.name, t.needs, t.comes] for t in YOURS], 'n': len(yours)},
    'q1': {'order': [t.name for t in second], 'n': ALL, 'first_court': line['mean']},
    'q2': {'lengths': LENGTHS, 'n': ALL, 'shown': {'length': TURN, 'last_word': last_word(q2[TURN], five), 'changes': b.changes(q2[TURN])}},
    'q3': {'turn': TURN, 'given': cells(walk)[:GIVEN], 'n': len(walk)},
    'q4': {'numbers': NUMBERS, 'late': LATE, 'n': ALL},
    'q5': {'semi': SEMI, 'age': AGE, 'looks': LOOKS, 'after': AFTER, 'number': S.number},
    'q6': {'teams': [[t.name, t.needs] for t in four], 'rows': [cells(r) for r in q6]},
    'q7': {'teams': [[t.name, t.needs] for t in main(1)], 'n': ALL, 'one_line': b.first_turn(one_line, '1')},
    'q9': {'others': OTHERS, 'switch': SWITCH, 'slices': SLICES, 'key': KEY, 'shown': {'wait': waits[0], 'lost': '0.01'}},
    'q10': {'jobs': JOBS, 'long': LONG},
    'q11': {'cell': CELL, 'slice': TURN * CELL, 'jobs': [[n, d, c * CELL, m * CELL] for n, d, c, m in READER], 'n': len(turned),
            'given': cells(turned)[:TURN], 'line': {'waits': [b.waiting(served, t) * CELL for t in reader], 'mean': text(mean[1]), 'turnaround': b.turnaround(served, reader[2]) * CELL}},
    'door5': {'line': LINE, 'key': KEY_MINUTES, 'wheel': WHEEL, 'mixed': mixed[-1][1], 'first_car': next(t for k, t in mixed if k == 'C')},
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a1-0303.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote typeset/gen/a1-0303.json')
