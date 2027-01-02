# Works out what the problem set of A2.3 prints: the mixed review of A2.3.1 to A2.3.4. The model is three_ships.py.
#
#   python3 books/code/make_a2_03_party_data.py
#
# It writes books/typeset/gen/a2-03-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib

import three_ships as s

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a2-03-party.json'

PAGES = 6
SHIPS = [                                                     # (name, the day it leaves, the days it needs, its pages in the order of its bag)
    ('barque', 1, 110, [1, 2, 3, 4]),
    ('clipper', 4, 95, [3, 4, 5, 6]),
    ('mail steamer', 15, 45, [5, 6, 1, 2]),
]
STEAMER = {'days': 45, 'words': 40000, 'dollars': 3}          # one bag
WIRE = {'words_a_day': 500, 'dollars_a_word': 2}
ORDER, ACCOUNTS = 'Sell all the tin, now. The price falls every day.', 40000
WORDS = len(ORDER.replace('.', '').replace(',', '').split())
PLANS = [                                                     # the pages on each of the three ships
    ('A', 'all six pages on one ship', [[1, 2, 3, 4, 5, 6], [], []]),
    ('B', 'two pages on each ship', [[1, 2], [3, 4], [5, 6]]),
    ('C', 'each page on two ships', [[1, 2, 3, 4], [3, 4, 5, 6], [5, 6, 1, 2]]),
]
SCAN = 90                                                     # MB
WAYS = {('S', 'G'): 9, ('G', 'A'): 11, ('A', 'L'): 25, ('G', 'C'): 30, ('S', 'C'): 35, ('C', 'L'): 45}
PORTS = {                                                     # (name, its middle on the map in mm, where the name stands)
    'S': ('Singapore', (77, 22), 'above'), 'G': ('Galle', (57, 16), 'above'), 'A': ('Aden', (38, 8), 'above'),
    'C': ('the Cape', (24, 37), 'left'), 'L': ('London', (6, 8), 'above'),
}
SHUT, LEAVES = ('A', 'L'), [10, 10, 25]                       # the way that closes on day 0, and the days on which the messengers leave

# question 3: no two ships arrive on one day, the first to leave is not the first to arrive, and every page travels twice
ships, loads = {n: (a, b) for n, a, b, _ in SHIPS}, {n: p for n, _, _, p in SHIPS}
there = s.arrivals(ships)
assert len(set(there.values())) == 3 and min(there, key=there.get) != SHIPS[0][0]
assert sorted(p for load in loads.values() for p in load) == sorted(2 * list(range(1, PAGES + 1)))
assert all(s.whole(ships, loads, [lost]) for lost in ships) and s.by(ships, loads, min(there.values())) != list(range(1, PAGES + 1))
assert {n: sorted(p) for n, p in loads.items()} == dict(zip(loads, map(sorted, PLANS[2][2]))), 'plan C is what the clerk did'

# question 4: the three plans end differently
assert len({sum(len(x) == PAGES for x in s.arrive_if(p, range(1, PAGES + 1)).values()) for _, _, p in PLANS}) == 3

# question 2: the bag carries more words a day, and the wire is there first
assert s.words_a_day(STEAMER['words'], STEAMER['days']) > WIRE['words_a_day'] and STEAMER['days'] > 1
assert WORDS == 10 and ACCOUNTS % WIRE['words_a_day'] == 0 and ACCOUNTS <= STEAMER['words']

# question 6: news travels by ship, like everything else
news = {'A': 0, 'G': WAYS['G', 'A'], 'S': WAYS['G', 'A'] + WAYS['S', 'G'], 'C': WAYS['G', 'A'] + WAYS['G', 'C']}
trips = [s.journey(WAYS, SHUT, news, 'S', 'L', LEAVES[0], orders=['G', 'A', 'L'])] + [s.journey(WAYS, SHUT, news, 'S', 'L', day) for day in LEAVES[1:]]
assert trips[0][-1][0] != 'L' == trips[1][-1][0] == trips[2][-1][0] and len({len(t) for t in trips}) > 1
assert LEAVES[1] < news['S'] < LEAVES[2] and len({tuple(p for p, _ in t) for t in trips}) == 3

data = {
    'pages': PAGES, 'ships': [{'name': n, 'leaves': a, 'days': b, 'pages': p} for n, a, b, p in SHIPS],
    'steamer': STEAMER, 'wire': WIRE, 'order': ORDER, 'order_words': WORDS, 'accounts': ACCOUNTS,
    'plans': [{'letter': a, 'says': b} for a, b, _ in PLANS], 'scan': SCAN,
    'map': {'nodes': {k: {'at': list(at), 'kind': 'dot', 'in': k, 'name': name, 'side': side} for k, (name, at, side) in PORTS.items()},
            'links': [{'a': a, 'b': b, 'say': str(n)} for (a, b), n in WAYS.items()]},
    'shut': list(SHUT), 'leaves': LEAVES, 'news': {p: news[p] for p in 'GS'},
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print(f'problem set A2.3: three ships, three plans and three messengers agree with the model; wrote {out_file.name}')
