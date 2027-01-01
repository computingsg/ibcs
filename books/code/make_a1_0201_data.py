"""Writes typeset/gen/a1-0201.json: what the pages of flat A1.2.1, binary and hexadecimal, print.
Every row of hands and every sign comes from hands.py. This file checks that the numbers of each question do what the
question needs, and states no answers.   python3 books/code/make_a1_0201_data.py"""
import json
import pathlib

import hands as h

books = pathlib.Path(__file__).resolve().parent.parent

# The guess: a team called by three helpers. The worked example: a score shown by eight. Your turn: a row to read.
GUESS, SCORE, TURN = 3, 214, '01011010'
# Question 1: the picture, and three rows that a guard sees from behind. Question 2: three rows that get a fourth helper.
SEEN, BEHIND, JOINED = 3, ('100', '110', '010'), (5, 3, 6)
# Question 3: a rally from 6 points to 11. Question 4: helpers, teams and children.
RALLY, WIDTHS, TEAMS, CHILDREN = (6, 11), (3, 4, 5, 7, 8), 12, 100
# Question 5: seven helpers. Question 6: a score on the board, and the second sign of a score whose first one is washed off.
SEVEN, BOARD, LEFT, UP, BETWEEN = '1011011', '9D', 'C', 3, (50, 100)
# Question 7: one number in each line, given in one of three ways.
LINES = (('denary', 94), ('binary', '10100011'), ('signs', '7C'), ('signs', '25'))
# Question 9: a code in the remote, and the codes of the two fans next door. Question 10: the number of a card.
REMOTE, NEXT_DOOR, FAN_CODES = '1011', ('F', '6'), 32
CARD = '2E6F03D8'
# Question 11: the tide gauge. Door 3: weeks. Door 4: a code of a lamp, read out wrongly. Door 7: katis and tahils. Letter 3: pixels.
TIDE = {'most': 390, 'height': 178, 'log': '13A', 'year': 1974}
WEEK, WEEK_BITS = 1023, 10
LAMP = ('5C', '8A', 'I4', 'BO', '7D', 'E3')
KATIS, TAHILS, KATI = 2, 11, 16
PIXELS = 1000


def spaced(row, by=1):
    return ' '.join(row[i:i + by] for i in range(0, len(row), by))


# ---------- the worked example ----------
row, taken = h.steps(SCORE, 8)
assert h.number(row) == SCORE and h.signs(row)[0] in 'ABCDEF' and h.signs(row)[1] in '0123456789', 'one sign of each kind'
assert h.helpers_for(256) == 8 and h.biggest(8) == 255 and len(TURN) == 8 and set(h.signs(TURN)) & set('ABCDEF')
assert all(h.number(h.row(GUESS, 3)) != h.number(h.from_behind(h.row(GUESS, 3))) for _ in '1'), 'the guess is not the same from behind'

# ---------- landing 1 ----------
front = [h.row(SEEN, 3)] + list(BEHIND)
back = [h.number(h.from_behind(r)) for r in front]
assert sum(a != h.number(r) for a, r in zip(back, front)) == 3, 'three of the four rows change for the guard, and one does not'
assert sum(h.from_behind(h.row(n, 3)) == h.row(n, 3) for n in range(8)) == 4, 'four of the eight teams are called right from both sides'
for n in JOINED:
    r = h.row(n, 3)
    assert h.number('0' + r) == n and h.number(r + '0') == 2 * n and h.number(r + '1') == 2 * n + 1
count = list(range(RALLY[0], RALLY[1] + 1))
changes = [h.moves(h.row(a, 4), h.row(b, 4)) for a, b in zip(count, count[1:])]
assert changes.count(4) == 1 and max(changes) == 4, 'all four helpers move at one step only'
assert any(h.SIGNS[n] in 'ABCDEF' for n in count) and h.biggest(4) == 15

# ---------- landing 2 ----------
assert h.rows(h.helpers_for(TEAMS)) > TEAMS and h.rows(h.helpers_for(CHILDREN)) > CHILDREN, 'rows are left over, so the count is not a power of two'
assert len(SEVEN) == 7 and SEVEN[0] == '1' and h.from_signs(h.signs(SEVEN, 'left')) > h.number(SEVEN), 'the cut from the left shows too much'
assert all(h.signs(h.row(n, 8), 'left') == h.signs(h.row(n, 8)) for n in range(256)), 'with eight helpers both cuts agree'
fits = [n for n in range(256) if h.signs(h.row(n, 8))[1] == LEFT and h.row(n, 8).count('1') == UP]
assert len(fits) == 4 and sum(BETWEEN[0] < n < BETWEEN[1] for n in fits) == 1, 'the number of hands leaves four scores, and the limits leave one'
lines = []
for kind, given in LINES:
    lines.append({'denary': None, 'binary': None, 'signs': None} | {kind: spaced(given, 4) if kind == 'binary' else str(given)})
assert any(x['signs'] and x['signs'].isdigit() for x in lines), 'one line looks like a denary number and is not one'

# ---------- landing 3 ----------
apart = [n for n in range(16) if all(h.moves(h.row(n, 4), h.hands(m)) >= 2 for m in NEXT_DOOR)]
assert all(sum(h.row(n, 4)[0] == up for n in apart) > 1 for up in '01') and h.number(REMOTE) not in apart and h.signs('1111') in NEXT_DOOR, 'with switch 1 up and with switch 1 down, more than one code is far enough from both fans, and the code of the remote is not one of them'
assert h.rows(h.helpers_for(FAN_CODES)) == FAN_CODES
gym = h.other_end(CARD)
assert gym != CARD and h.other_end(gym) == CARD and len(h.hands(CARD)) == 32

# ---------- landing 4, the doors and the letters ----------
need = h.helpers_for(TIDE['most'] + 1)
assert h.biggest(need) >= TIDE['most'] > h.biggest(need - 1), 'one bit fewer is not enough'
assert h.row(TIDE['height'], need)[0] == '0' and h.row(TIDE['most'], need)[0] == '1', 'without its first bit, one of the two heights stays as it is'
assert h.from_signs(TIDE['log']) not in (TIDE['height'], TIDE['most']), 'no later part may show the height that (c) asks for'
assert len(TIDE['log']) == 3 and any(s in 'ABCDEF' for s in TIDE['log']) and h.from_signs(TIDE['log']) < TIDE['most']
assert WEEK == h.biggest(WEEK_BITS)
assert sum(s not in h.SIGNS for pair in LAMP for s in pair) == 2, 'two signs cannot be hexadecimal'
halves, left = 0, KATI
while left % 2 == 0:
    halves, left = halves + 1, left // 2
assert left == 1 and TAHILS > 9, 'sixteen can be halved until one is left, and the tahils need a letter'
assert PIXELS > h.biggest(8) and PIXELS % h.biggest(8)

out = {
    'note': 'Made by code/make_a1_0201_data.py. It holds what the pages print, and no answers.',
    'guess': {'row': h.row(GUESS, 3), 'n': GUESS, 'parts': [w if b == '1' else 0 for w, b in zip(h.worths(3), h.row(GUESS, 3))]},
    'worked': {'n': SCORE, 'row': row, 'worths': h.worths(8), 'up': [w for _, w, _ in taken], 'steps': taken, 'fours': h.fours(row), 'values': [h.number(g) for g in h.fours(row)], 'signs': h.signs(row)},
    'turn': {'row': TURN},
    'signs': [[n, h.SIGNS[n]] for n in range(16)],
    'q1': {'seen': front[0], 'n': SEEN, 'guard': h.from_behind(front[0]), 'guard_n': back[0], 'rows': front[1:]},
    'q2': {'rows': [[h.row(n, 3), n] for n in JOINED]},
    'q3': {'points': count, 'first': [h.row(count[0], 4), h.SIGNS[count[0]]], 'full': h.biggest(4)},
    'q4': {'helpers': WIDTHS, 'first': [h.rows(WIDTHS[0]), h.biggest(WIDTHS[0])], 'teams': TEAMS, 'children': CHILDREN},
    'q5': {'row': SEVEN, 'cut': h.fours(SEVEN, 'left'), 'board': h.signs(SEVEN, 'left')},
    'q6': {'board': BOARD, 'second': LEFT, 'up': UP, 'between': BETWEEN},
    'q7': {'lines': lines},
    'q9': {'row': REMOTE, 'next_door': NEXT_DOOR, 'other': FAN_CODES},
    'q10': {'gate': [spaced(CARD, 2), f'{h.from_signs(CARD):,}'.replace(',', ' ')], 'gym': [spaced(gym, 2), f'{h.from_signs(gym):,}'.replace(',', ' ')]},
    'q11': {'most': TIDE['most'], 'year': TIDE['year'], 'height': TIDE['height'], 'log': TIDE['log']},
    'door3': {'week': WEEK, 'bits': WEEK_BITS, 'weeks': h.rows(WEEK_BITS)},
    'door4': LAMP,
    'door7': {'katis': KATIS, 'tahils': TAHILS, 'kati': KATI},
    'pixels': PIXELS,
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a1-0201.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote typeset/gen/a1-0201.json')
