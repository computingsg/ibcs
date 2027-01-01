# Checks the numbers that flat A1.1.7 prints against the model in film_store.py, and writes them
# to books/typeset/gen/a1-0107.json.
#
#   python3 books/code/make_a1_0107_data.py
#
# Only what is printed on the pages goes into that file: the worked example, the rows that are done and the settings
# of the questions. Answers to the questions are not made here. They are checked by a separate file that is kept out
# of this repository.
import json, pathlib
from fractions import Fraction
from film_store import SIZE, ring, row, seconds, how_many, minutes, wear

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-0107.json'


def commas(n):
    return f'{n:,}'


def plain(x):
    """A number as the pages print it: 32 for 32, 41.6 for 208/5, 0.0001 for 1/10000. Stops at a number that does not end."""
    for places in range(6):
        if x * 10 ** places == int(x * 10 ** places):
            return f'{float(x):,.{places}f}'
    raise SystemExit(f'{x} does not end within five places')


def money(x):
    return f'${int(x):,}' if x == int(x) else f'${float(x):,.2f}'


def whole(x):
    assert x == int(x), f'{x} is not a whole number'
    return int(x)


# ---- the worked example: one word, read from the ring and from the row
WORD = 'FILM'
RUN, PIECES, TURN = [2, 3, 4, 5], [6, 2, 7, 4], [3, 8, 1, 6]      # who holds F, I, L and M
for players in (RUN, PIECES, TURN):
    assert len(set(players)) == len(WORD) and max(players) <= SIZE
worked = {name: dict(players=players, read_at=ring(players)) for name, players in (('run', RUN), ('pieces', PIECES))}
worked['row'] = dict(players=PIECES, read_at=row(PIECES))
assert worked['run']['read_at'][-1] < worked['pieces']['read_at'][-1] <= 20       # the strips on the page have 20 whistles
assert len({tuple(ring(p)) for p in (RUN, PIECES, TURN)}) == 3

# ---- question 1: two jobs on two devices
HDD = dict(wait=Fraction(1, 100), speed=125)
SSD = dict(wait=Fraction(1, 10000), speed=500)
FILM, PROGRAM = dict(mb=4000, places=1), dict(mb=200, places=4000)
film = {name: seconds(FILM['mb'], FILM['places'], d['wait'], d['speed']) for name, d in (('hdd', HDD), ('ssd', SSD))}
for waiting, reading, total in film.values():
    assert waiting < Fraction(1, 20) and reading == int(reading)        # one wait does not show in whole seconds
times_as_fast = round(film['hdd'][2] / film['ssd'][2])
for d in (HDD, SSD):
    for part in seconds(PROGRAM['mb'], PROGRAM['places'], d['wait'], d['speed']):
        assert part * 10 == int(part * 10)                              # one decimal is enough

# ---- question 3: the price list, which is invented
CAMERAS, START, END, PER_HOUR = 3, 8, 12, 50                            # GB an hour for each camera
SHOT = CAMERAS * (END - START) * PER_HOUR
PRICES = [dict(letter='A', name='portable hard disk', room=2000, speed=125, price=Fraction(100)),
          dict(letter='B', name='portable SSD', room=1000, speed=500, price=Fraction(150)),
          dict(letter='C', name='flash drive', room=256, speed=100, price=Fraction(30)),
          dict(letter='D', name='Blu-ray disc', room=25, speed=25, price=Fraction(3, 2)),
          dict(letter='E', name='NAS', room=4000, speed=100, price=Fraction(600))]
FILMS = 10


def bill(device, films):
    n = how_many(SHOT * films, device['room'])
    return n, n * device['price']


for device in PRICES:
    whole(minutes(SHOT, device['speed']))
one, ten = ([bill(d, n)[1] for d in PRICES] for n in (1, FILMS))
assert all(sorted(costs)[0] < sorted(costs)[1] for costs in (one, ten))           # one cheapest way, never two
done = PRICES[0]

# ---- question 7: a card that is written again and again
CARD, CAMERA_HOUR, WRITES, HOURS_A_DAY = 128, 8, 1000, 20
for part in wear(CARD, CAMERA_HOUR, WRITES, HOURS_A_DAY):
    whole(part)

# ---- question 8: the recorder on the seabed
DAYS, A_DAY, ARCHIVE_TB, TEAMS = 60, 8, 30, 3

# ---- the doors and the letters
FREE, K4, HD = 24, 170, 60                          # GB free on the phone; MB for one minute in 4K and in full HD
assert FREE * 1000 / K4 < (END - START) * 60 < FREE * 1000 / HD
WAGE = 30                                           # dollars an hour
for device in PRICES[:2]:
    whole(minutes(SHOT, device['speed']) * WAGE / 60)
EXTRA = PRICES[1]['price'] - PRICES[0]['price']
COMPACT = Fraction(7, 10)                           # GB on a compact disc

out = {
    'worked': dict(size=SIZE, word=list(WORD), **worked),
    'turn': dict(players=TURN),
    'jobs': dict(hdd=dict(wait=plain(HDD['wait']), speed=HDD['speed']), ssd=dict(wait=plain(SSD['wait']), speed=SSD['speed']),
                 film=dict(mb=commas(FILM['mb']), places=FILM['places'], hdd=[plain(film['hdd'][1]), plain(film['hdd'][2])], ssd=[plain(film['ssd'][1]), plain(film['ssd'][2])]),
                 program=dict(mb=commas(PROGRAM['mb']), places=commas(PROGRAM['places'])), times_as_fast=times_as_fast),
    'shoot': dict(cameras=CAMERAS, start=START, end=END, per_hour=PER_HOUR, films=FILMS),
    'prices': [dict(letter=d['letter'], name=d['name'], room=f"{d['room'] // 1000} TB" if d['room'] >= 1000 else f"{d['room']} GB",
                    speed=d['speed'], price=money(d['price'])) for d in PRICES],
    'done': dict(letter=done['letter'], how_many=bill(done, 1)[0], price=money(bill(done, 1)[1]), minutes=whole(minutes(SHOT, done['speed']))),
    'card': dict(gb=CARD, per_hour=CAMERA_HOUR, writes=commas(WRITES), hours=HOURS_A_DAY),
    'seabed': dict(days=DAYS, a_day=A_DAY, archive=ARCHIVE_TB, teams=TEAMS),
    'phone': dict(free=FREE, k4=K4, hd=HD),
    'boss': dict(wage=WAGE, extra=money(EXTRA)),
    'compact': plain(COMPACT),
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'flat A1.1.7: the ring, the row and the price list agree with the model; wrote {out_file.name}')
