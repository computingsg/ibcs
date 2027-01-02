# Checks the numbers that flat A2.1.2 prints against the model in round_trip.py, and writes them
# to books/typeset/gen/a2-0102.json.
#
#   python3 books/code/make_a2_0102_data.py
#
# Only what is printed on the pages goes into that file: the worked example, the columns that are filled in and the
# numbers of the questions. Answers to the questions are not made here. They are checked by a separate file that is kept
# out of this repository.
import json, pathlib
from club import MEMBERS, TABLE_BLOCK
from round_trip import LIGHT, MACHINES, PLACES, answer, enough, in_a_second, left_over, ms, sending, table, way, SIZE

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a2-0102.json'

assert len(MEMBERS) == 32 and TABLE_BLOCK == 14
assert 1000 // LIGHT == 200 and MACHINES == 10_000          # the page says: 200 km in 1 ms, and 10 ms for the machines

# ---- the worked example: one code, three places. The nearest is not the first, and the limit decides nothing
LIMIT = dict(code=200, photo=2000)
code = table('code')
near, city, far = (code[n] for n in ('cupboard', 'singapore', 'far'))
assert city['all'] < near['all'] < far['all'] <= LIMIT['code']
assert near['way'] == near['send'] == 0
assert ms(way(PLACES['singapore']['km']) - MACHINES) == 0   # 30 km take less than half a millisecond there and back
assert far['way'] == 2 * (PLACES['far']['km'] // 200) + 10

# ---- your turn: one more place, with the same computer as in Singapore
JAPAN = 6000
turn = {k: ms(v) for k, v in answer(JAPAN, PLACES['far']['code'], SIZE['code']).items()}
assert city['all'] < turn['all'] < near['all'] and JAPAN % 200 == 0

# ---- question 1: the same places, a heavier job and another limit. One of the places is too slow for it
photo = table('photo')
late = [n for n, row in photo.items() if row['all'] > LIMIT['photo']]
assert len(late) == 1
assert [photo[n]['way'] for n in PLACES] == [code[n]['way'] for n in PLACES]      # the way has not changed
assert len({row['all'] for row in photo.values()}) == 3

# ---- question 3: 1,000 clubs, and one computer breaks down
CLUBS, EACH_SECOND = 1000, 500
work = photo['singapore']['work']
n = enough(EACH_SECOND, work)
assert 1000 % work == 0 and EACH_SECOND % in_a_second(work) == 0
assert left_over(EACH_SECOND, n, work) < left_over(EACH_SECOND, n - 1, work)      # not one computer too many

# ---- question 8: 30 photos a second under a train, and what the radio of the train can carry
RAIL = dict(each_second=30, megabytes=1, radio=50)
need = RAIL['each_second'] * RAIL['megabytes'] * 8
assert need > 4 * RAIL['radio']

# ---- letter A2.3.2: no cable makes the far place quicker than light
only_light = ms(way(PLACES['far']['km']) - MACHINES)
assert only_light == 160

show = lambda row, *keys: {k: row[k] for k in keys}
out = {
    'limit': LIMIT,
    'km': {name: p['km'] for name, p in PLACES.items()},
    'code': code,                                            # the worked example, in full
    'turn': dict(km=JAPAN, send=turn['send'], work=turn['work']),
    'photo': {name: show(row, 'send', 'work') for name, row in photo.items()},
    'scale': dict(clubs=CLUBS, each_second=EACH_SECOND, work=work),
    'crowd': dict(people=30000, van=2000, year=2014),
    'rail': RAIL,
    'light': dict(km=PLACES['far']['km'], ms=only_light),
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'flat A2.1.2: the times of {len(PLACES)} places and {len(SIZE)} jobs agree with the model; wrote {out_file.name}')
