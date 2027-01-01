# Works out what the block party of A1.3 (floor 03 of Blk A1) prints, from the model last_hour.py.
#
#   python3 books/code/make_a1_03_party_data.py
#
# It writes books/typeset/gen/a1-03-party.json: three processes and what they need, the looks at two buttons, two races,
# and the readings of a thermometer. Answers to the questions are not written to that file, and this file does not state
# them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib

import last_hour as h

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-03-party.json'

NAMES = {'N': 'names', 'S': 'score', 'M': 'music'}
NEEDS, LEFT = {'N': 80, 'S': 30, 'M': 10}, 40             # question 2: ms of the core, and ms of music in the sound chip
ROUND = 'MSN'                                            # question 3: the three that take turns between two looks
RACES = [(37, 58), (50, 71)]                             # the ms at which lane 1 and lane 2 press
FINAL = 5                                                # ms between the first two of the 100 metres for men in 2024
READINGS, LOST = [6, 7, 8, 7, 5, 4, 5, 7, 8], -127       # question 6: every five minutes from 11.00, in degrees Celsius
ON_AT, OFF_AT, PULLED = 8, 4, '11.42'

# three plans for one core: they differ in what the listeners hear, and the last one takes more from one process
rows = h.plans(NEEDS, 'M')
assert len({h.silence(r, 'M', LEFT) for r in rows.values()}) == 3 == len({''.join(r) for r in rows.values()})
assert all(len(r) * h.CELL == sum(NEEDS.values()) for r in rows.values())
assert h.done(rows['turns'], 'N') > h.done(rows['first come'], 'N')

# two races with one gap between the presses, and the board does not say the same of both
every = len(ROUND) * h.CELL
gap = RACES[0][1] - RACES[0][0]
assert gap == RACES[1][1] - RACES[1][0] < h.always_right(every)
assert len({h.verdict({1: a, 2: b}, every) for a, b in RACES}) == 2 and FINAL < gap

# a button whose metal bounces for a few ms: the numbers of the page hold for every place of the looks
BOUNCE = [0, 1, 2, 3, 4]
assert h.calls(BOUNCE) == h.counted(BOUNCE) > max(h.by_looking(BOUNCE, every)) == min(h.by_looking(BOUNCE, every))

# one hour of readings, in steps of 1 or 2 degrees, until the plug is out
times = [f'11.{m:02d}' for m in range(0, 60, 5)]
after = [t for t in times if t > PULLED]
readings = READINGS + [LOST] * len(after)
assert len(readings) == len(times) and times[len(READINGS)] == after[0]
assert all(0 < abs(a - b) <= 2 for a, b in zip(READINGS, READINGS[1:])) and OFF_AT <= min(READINGS) and max(READINGS) <= ON_AT
states = h.cooler(readings, ON_AT, OFF_AT)
# the first readings lie in between and change nothing, so the page has to say how the hour begins
assert not states[0] and h.cooler(readings, ON_AT, OFF_AT, True) != states
assert 0 < sum(states) < len(states) / 2 and len({s for s, r in zip(states, readings) if r == 7}) == 2

data = {
    'processes': [[n, NAMES[n], ms] for n, ms in NEEDS.items()], 'left': LEFT, 'cell': h.CELL, 'cells': sum(NEEDS.values()) // h.CELL,
    'round': [[n, NAMES[n]] for n in ROUND], 'every': every, 'races': RACES, 'gap': gap, 'final': FINAL, 'times_counted': h.calls(BOUNCE),
    'times': times, 'readings': readings, 'lost': LOST, 'on_at': ON_AT, 'off_at': OFF_AT, 'begins': 'off', 'pulled': PULLED,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print(f'block party A1.3: one core, {len(data["processes"])} processes, {len(RACES)} races and {len(times)} readings agree with the model; wrote {out_file.name}')
