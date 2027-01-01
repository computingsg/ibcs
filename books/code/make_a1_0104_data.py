"""Writes typeset/gen/a1-0104.json: what the pages of flat A1.1.4, primary memory, print.
The rounds of the game "Fetch it!" are played by pouch.py. This file checks that they are what the questions say,
and states no answers.   python3 books/code/make_a1_0104_data.py"""
import json
import pathlib

import pouch

books = pathlib.Path(__file__).resolve().parent.parent
THINGS = ['ball', 'cap', 'rope', 'spoon', 'fan']      # they lie on the table, and each begins with its own letter
POCKETS = 3

# The worked example: six calls with a pouch that is empty at the start, and a seventh call for "Your turn".
WORKED, TURN = ['ball', 'cap', 'ball', 'rope', 'spoon', 'ball'], 'cap'

# Question 1: the same eight calls in two orders. The pages fill in the first two columns of both.
ROUND_1 = ['cap', 'rope', 'cap', 'rope', 'ball', 'fan', 'ball', 'fan']
ROUND_2 = ['cap', 'rope', 'ball', 'fan', 'cap', 'rope', 'ball', 'fan']
SHOWN = 2

# Question 3: round 2 again, with other pouches. A look through the big bag takes longer.
POUCHES, BAG_LOOK = [0, 2, 3, 4, 5], 4

# Question 6: two laptops, in gigabytes. Question 7: a chip of eight cores, in round numbers.
LAPTOP = {'ram': 8, 'more': 8, 'essays': 5, 'videos': 13}
LEVELS = [{'name': 'L1', 'size': '32 KB for each core', 'ns': 1, 'of_100': 90},
          {'name': 'L2', 'size': '1 MB for each core', 'ns': 3, 'of_100': 6},
          {'name': 'L3', 'size': '32 MB, shared by the cores', 'ns': 10, 'of_100': 3},
          {'name': 'RAM', 'size': '16 GB', 'ns': 80, 'of_100': 1}]

# Door 2: a list of marks. The letter from B2.2.2: a square array, and a cache with room for one of its rows.
LIST = {'marks': 1000, 'cache': 100}
SQUARE = 4

assert len({t[0] for t in THINGS}) == len(THINGS), 'one letter must be enough for each thing'
for calls in (WORKED + [TURN], ROUND_1, ROUND_2):
    assert set(calls) <= set(THINGS)
worked = pouch.play(WORKED, POCKETS)
assert sum(row['back'] is not None for row in worked) == 1, 'the worked example shows one thing that goes back'
assert sorted(ROUND_1) == sorted(ROUND_2) and ROUND_1[:SHOWN] == ROUND_2[:SHOWN], 'the same calls, and the same two at the start'
assert pouch.seconds(ROUND_2, max(POUCHES)) == pouch.seconds(ROUND_2, len(set(ROUND_2))), 'the largest pouch has room for the whole round'
assert sum(level['of_100'] for level in LEVELS) == 100
assert all(a['ns'] < b['ns'] for a, b in zip(LEVELS, LEVELS[1:]))
assert LAPTOP['essays'] < LAPTOP['ram'] < LAPTOP['videos'] <= LAPTOP['ram'] + LAPTOP['more']
assert LIST['cache'] < LIST['marks']

out = {
    'note': 'Made by code/make_a1_0104_data.py. It holds what the pages print, and no answers.',
    'things': THINGS, 'pockets': POCKETS, 'look': pouch.LOOK, 'run': pouch.RUN,
    'worked': {'calls': WORKED, 'rows': worked, 'seconds': pouch.seconds(WORKED, POCKETS), 'without': pouch.seconds(WORKED, 0), 'turn': TURN},
    'round_1': {'calls': ROUND_1, 'shown': pouch.play(ROUND_1, POCKETS)[:SHOWN]},
    'round_2': {'calls': ROUND_2, 'shown': pouch.play(ROUND_2, POCKETS)[:SHOWN]},
    'pouches': POUCHES, 'bag_look': BAG_LOOK,
    'laptop': LAPTOP, 'levels': LEVELS, 'list': LIST, 'square': SQUARE,
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a1-0104.json').write_text(json.dumps(out, indent=1) + '\n')
print('Wrote typeset/gen/a1-0104.json')
