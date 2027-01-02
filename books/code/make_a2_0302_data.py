# Checks the numbers that flat A2.3.2 prints against the model in media.py, and writes them to
# books/typeset/gen/a2-0302.json.
#
#   python3 books/code/make_a2_0302_data.py
#
# Only what is printed on the pages goes into that file: the three offers, the worked example, the small map and the numbers
# of the questions. Answers to the questions are not made here. They are checked by a separate file that is kept out of this
# repository.
import json, math, pathlib
from club import MEMBERS, TABLE_BLOCK
from media import CAMERA, GLASS, OFFERS, SPACE, each, left, price, struck_out

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a2-0302.json'

assert len(MEMBERS) == 32 and TABLE_BLOCK == 14

# ---- the worked example: 60 m without a socket. One offer is struck out, two are left, and one of them brings power
WAY = 60
assert [len(v) for v in struck_out(WAY).values()] == [1] and list(struck_out(WAY)) == ['radio']
rest = left(WAY)
assert [(n, missing) for n, _, missing in rest] == [('copper', False), ('fibre', True)]
assert rest[0][1] < rest[1][1]                                                       # the one with power is the cheaper one too
assert all(each(n, 1) >= 30 * CAMERA or n == 'radio' for n in OFFERS)                # the load strikes nothing out here

# ---- your turn: 30 m beside a socket. All three can do it, and no two cost the same
TURN = 30
costs = [dollars for _, dollars, _ in left(TURN, socket=True)]
assert not struck_out(TURN) and len(set(costs)) == 3

# ---- question 1: 150 m, still without a socket. Two offers are struck out, both by the same row
FAR = 150
assert list(struck_out(FAR).values()) == [['reach'], ['reach']] and len(left(FAR)) == 1

# ---- question 2: twenty cameras on one radio, or on copper lines of their own
CAMERAS, NEAR = 20, 30
assert OFFERS['radio']['mbit'] % CAMERAS == 0 and OFFERS['radio']['mbit'] % CAMERA == 0
assert list(struck_out(NEAR, devices=CAMERAS)) == ['radio'] and OFFERS['radio']['reach'] >= NEAR

# ---- question 4: the pictures of a month by copper, or in the hand of a helper
CARD = dict(gigabytes=64, minutes=1)
assert OFFERS['copper']['mbit'] == 1000

# ---- question 6: from Singapore to Tokyo, over the ground, and up to a satellite and down again
def ground(a, b, radius=6371):
    """Kilometres between two places, straight along the ground."""
    (la, lo), (lb, lp) = [[math.radians(x) for x in p] for p in (a, b)]
    h = math.sin((lb - la) / 2) ** 2 + math.cos(la) * math.cos(lb) * math.sin((lp - lo) / 2) ** 2
    return 2 * radius * math.asin(math.sqrt(h))


TOKYO, SATELLITE = 5300, 35_786
assert abs(ground((1.29, 103.85), (35.68, 139.69)) - TOKYO) < 50
assert 1_000_000 // GLASS == 5                                                       # the page says 5 microseconds for a kilometre

# ---- question 7: three jobs, and one where the chosen line cannot do it
JOBS = [dict(medium='copper', metres=90), dict(medium='copper', metres=900), dict(medium='fibre', metres=70)]
assert sum(OFFERS[j['medium']]['reach'] < j['metres'] for j in JOBS) == 1

# ---- question 8, door 1, door 6 and the letters
PARK = dict(films=400, gate=40)
assert list(struck_out(PARK['films'])) == ['copper', 'radio'] and 'copper' not in struck_out(PARK['gate'])
WALL = 130
assert OFFERS['copper']['reach'] < WALL < 2 * OFFERS['copper']['reach']              # one place in between is enough
FLATS, CHANNELS = 12, 3
assert FLATS % CHANNELS == 0
PHOTO, SOUND = dict(megabytes=8, smaller=2, mbit=16), dict(samples=44_100, bits=16, ears=2)
assert PHOTO['megabytes'] * 8 % PHOTO['mbit'] == PHOTO['smaller'] * 8 % PHOTO['mbit'] == 0

out = {
    'offers': OFFERS,
    'example': dict(metres=WAY, camera=CAMERA, rest=[dict(medium=n, dollars=d, socket_missing=m) for n, d, m in rest]),
    # the small map over the offers. The site draws it from the same data
    'line': {'nodes': {'s': dict(at=(10, 12), kind='switch', name='the club’s room', sub='Blk 16'),
                       'c': dict(at=(82, 12), kind='camera', name='the cupboard at the table', sub='Blk 14')},
             'links': [dict(a='s', b='c', say=f'{WAY} m')]},
    'turn': dict(metres=TURN),
    'far': dict(metres=FAR),
    'cameras': dict(many=CAMERAS, metres=NEAR),
    'card': CARD,
    'tokyo': dict(km=TOKYO, satellite=SATELLITE),
    'jobs': JOBS,
    'park': PARK,
    'wall': dict(metres=WALL),
    'flats': dict(many=FLATS, channels=CHANNELS),
    'photo': PHOTO,
    'sound': SOUND,
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'flat A2.3.2: three offers over {WAY}, {TURN} and {FAR} m, {CAMERAS} cameras and {len(JOBS)} jobs agree with the model; wrote {out_file.name}')
