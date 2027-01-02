# Takes what the problem set of A4.1 prints from a program that plays Chinese chess: the mixed review of A4.1.1 and A4.1.2.
# The model is ten_seconds.py.
#
#   python3 books/code/make_a4_01_party_data.py
#
# It writes books/typeset/gen/a4-01-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib

import ten_seconds as w

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-01-party.json'

# question 1: one first move has the most points, and counting how often a move was played leads to another one
have = w.points()
assert sorted(have.values())[-1] > sorted(have.values())[-2]
often = {m: sum((red, black).count(m) for red, black, _ in w.GAMES) for m in w.FIRST}
assert max(often, key=often.get) != max(have, key=have.get)
assert all(red != black for red, black, _ in w.GAMES) and sum(1 for g in w.GAMES if not g[2]) == 1

# question 2: a move comes in time on the phone, and the other network is clearly on one side of the limit
time = w.seconds(w.BOARDS, w.PHONE)
assert time < w.WAIT and abs(time * w.LARGER - w.WAIT) >= w.WAIT / 2

# question 3: whole numbers of millions, one bill that fits the notebook exactly, and a whole number of games on the other one,
# which is not the number of seconds on that bill
million = {k: w.looks(s) / 1e6 for k, s in w.BILLS.items()}
assert all(m == int(m) for m in million.values())
assert sum(1 for s in w.BILLS.values() if w.looks(s) == w.study(*w.NOTEBOOK)) == 1
rest = max(w.looks(s) for s in w.BILLS.values())
assert rest % (w.ALONE[0] * w.ALONE[1]) == 0 and w.ALONE[1] == w.BOARDS and w.played(rest, *w.ALONE) not in w.BILLS.values()

data = {
    'first': w.FIRST, 'start': w.START, 'games': [[i + 1, red, black, winner or 'a draw'] for i, (red, black, winner) in enumerate(w.GAMES)],
    'boards': w.BOARDS, 'phone': w.PHONE, 'wait': w.WAIT, 'larger': w.LARGER, 'gpu': w.GPU,
    'bills': {k: f'{s // 3600} hours' if s >= 3600 else f'{s} seconds' for k, s in w.BILLS.items()}, 'notebook': w.NOTEBOOK, 'alone': w.ALONE,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'problem set A4.1: {len(w.GAMES)} games, {len(w.BILLS)} bills and a move in time agree with the model; wrote {out_file.name}')
