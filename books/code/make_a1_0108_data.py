"""Writes typeset/gen/a1-0108.json: the rows, the ropes and the given numbers of flat A1.1.8, compression.
Everything is worked out by shout.py. This file checks that the questions ask what they should, and states no answers.
    python3 books/code/make_a1_0108_data.py"""
import json
import pathlib

import shout

out_file = pathlib.Path(__file__).resolve().parent.parent / 'typeset' / 'gen' / 'a1-0108.json'
KEEP = 2                                   # round 2: a step is called when it is 2 or more

# ---- the worked example: twelve caps, then a rope
ROW = 'RRRRWWWWWBBB'
ROPE = [9, 7, 8, 2, 3, 1, 2, 2]
assert shout.set_out(shout.call(ROW)) == ROW and shout.shouts(shout.call(ROW)) < len(ROW)
worked = shout.rope_call(ROPE, KEEP)
assert worked['off'] == 1 and worked['shouts'] < len(ROPE) and len(worked['called']) == 1
assert min(worked['steps']) >= 0                         # in every pair of the worked rope, the first hand is not the lower one
TURN_ROW, TURN_HANDS = 'WBBBBBBR', [9, 5]
assert shout.set_out(shout.call(TURN_ROW)) == TURN_ROW and shout.pairs(TURN_HANDS)[0][1] > 0

# ---- question 1: the same twelve caps in three orders
ORDERS = ['RRRRRRWWWWWW', 'RRRWWWRRRWWW', 'RWRWRWRWRWRW']
assert all(sorted(r) == sorted(ORDERS[0]) for r in ORDERS)
spent = [shout.shouts(shout.call(r)) for r in ORDERS]
assert spent[0] < spent[1] < len(ORDERS[0]) < spent[2]                     # one of the three grows
assert all(max(n for n, _ in shout.runs(r)) <= shout.MOST for r in ORDERS)

# ---- question 2: one cap is swapped in a run of eight, in two places
RED = 'R' * 8
SWAPPED = [RED[:2] + 'W' + RED[3:], RED[:7] + 'W']
assert all(len(r) == 8 and r.count('W') == 1 for r in SWAPPED)
assert len({shout.shouts(shout.call(r)) for r in SWAPPED}) == 2            # the place of the cap matters

# ---- question 3: runs of one colour, from 1 to 24, and a count of one byte
LENGTHS, SHOWN = [1, 2, 3, 9, 12, 24], 3
BYTE, LONG = 255, 600
assert shout.shouts(shout.call('W')) > 1                                   # a run of 1 costs more than the cap
assert any(n > shout.MOST for n in LENGTHS) and len(shout.runs('W' * LONG, BYTE)) > 1

# ---- question 4: another rope, with three rules for the steps
ROPE_4 = [5, 5, 6, 4, 9, 1, 4, 2]
rules = [shout.rope_call(ROPE_4, keep) for keep in (1, KEEP, None)]
assert rules[0]['off'] == 0 and rules[0]['shouts'] > len(ROPE_4) > rules[1]['shouts'] > rules[2]['shouts']
assert rules[1]['off'] < KEEP < rules[2]['off']

# ---- question 5: a call, and the ropes that it may have come from
HEARD = dict(averages=[6, 6, 2, 7], called=[[2, 3]])
assert all(0 <= m <= 9 for m in shout.far_rope(HEARD['averages'], [tuple(x) for x in HEARD['called']]))
assert len(shout.ropes_with_call(HEARD['averages'][0], KEEP)) == 3

# ---- question 6: a pixel in full colour, 3 bytes, with a count of 1 byte
COUNT, COLOUR, PIXELS, MIXED = 1, 3, [1, 2, 3], 900
saves = lambda n, count, value: shout.cost('W' * n, count, value, BYTE)[1] < n * value
assert [saves(n, 1, 1) for n in PIXELS] != [saves(n, COUNT, COLOUR) for n in PIXELS]   # the court and the picture differ

# ---- the thinker's door: files of 4 bits. The letters: a call in a string, and a photo on a link
BITS = 4
assert sum(shout.files_of(b) for b in range(1, BITS)) < shout.files_of(BITS)
PHOTO_MB, JPEG_MB, LINK = 6, 0.6, 24
assert PHOTO_MB * 8 % LINK == 0

out = {
    'keep': KEEP,
    'worked': dict(row=ROW, call=shout.call(ROW), runs=[f'{n}{v}' for n, v in shout.runs(ROW)], lengths=[n for n, _ in shout.runs(ROW)], one_by_one=len(ROW), shouts=shout.shouts(shout.call(ROW)),
                   rope=ROPE, averages=worked['averages'], steps=worked['steps'], called=worked['called'], rope_shouts=worked['shouts'], far=worked['far'], off=worked['off']),
    'turn': dict(row=TURN_ROW, hands=TURN_HANDS),
    'q1': dict(rows=ORDERS, one_by_one=len(ORDERS[0]), shown=dict(runs=len(shout.runs(ORDERS[0])), shouts=spent[0], fewer=len(ORDERS[0]) - spent[0])),
    'q2': dict(rows=SWAPPED, run=shout.call(RED), shouts=shout.shouts(shout.call(RED))),
    'q3': dict(lengths=LENGTHS, shown=SHOWN, shown_shouts=shout.shouts(shout.call('W' * SHOWN)), most=shout.MOST, byte=BYTE, long=LONG),
    'q4': dict(rope=ROPE_4, one_by_one=len(ROPE_4)),
    'q5': HEARD,
    'q6': dict(count=COUNT, colour=COLOUR, lengths=PIXELS, mixed=MIXED),
    'bits': dict(bits=BITS, files=shout.files_of(BITS)),
    'letters': dict(call=shout.call(ROW), photo=PHOTO_MB, jpeg=JPEG_MB, link=LINK),
}
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote typeset/gen/a1-0108.json')
