# Checks the numbers that flat A2.2.3 prints against the model in hand_it_on.py, and writes them
# to books/typeset/gen/a2-0203.json.
#
#   python3 books/code/make_a2_0203_data.py
#
# Only what is printed on the pages goes into that file: the worked example, and the numbers that the questions give.
# Answers to the questions are not made here. They are checked by a separate file that is kept out of this repository.
import json, pathlib
from club import MEMBERS, TABLE_BLOCK, players
from hand_it_on import MINUTES, family, minutes, over_the_line, sheets, strips_alone, strips_together, with_slip

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a2-0203.json'

PLAYERS = len(players())
assert PLAYERS == 31 and len(MEMBERS) == 32 and TABLE_BLOCK == 14

# ---- the worked example: 31 players want a copy, so there must be 32 sheets
ALL = PLAYERS + 1
together = sheets(ALL)
ROUNDS = len(together) - 1
alone = sheets(ALL, alone=True)
assert together == [1, 2, 4, 8, 16, 32] and alone[:ROUNDS + 1] == [1, 2, 3, 4, 5, 6]
assert minutes(ALL, alone=True) == PLAYERS * MINUTES and minutes(ALL) == ROUNDS * MINUTES
assert len(family(ROUNDS)) == ALL
picture = dict(p='rounds', rounds=ROUNDS, every=MINUTES, labels='after {t} min')

# ---- your turn: the next round of both ways
TURN = (ROUNDS + 1) * MINUTES
assert len(sheets(2 * ALL)) - 1 == ROUNDS + 1

# ---- question 1: more sheets, the same two minutes. Each number makes both ways end on a whole round
WANTED = [16, 100, 1000]
assert all(minutes(n) < minutes(n, alone=True) for n in WANTED)

# ---- question 2: one slip of the pen in round 2
SLIP = dict(round=2, clue=61, slip=16)
assert list(with_slip(SLIP['round'], ROUNDS)) == [2, 3, 4, 5]

# ---- question 3: the sheet in strips. Handing on strips beats handing on whole sheets
STRIPS, SECONDS = 4, 30
assert STRIPS * SECONDS == MINUTES * 60
assert strips_together(STRIPS) * SECONDS < minutes(STRIPS + 1) * 60 < strips_alone(STRIPS, STRIPS) * SECONDS

# ---- question 5: an update for 200 computers, over one line
HOUSE = dict(computers=200, megabytes=600, speed=500)
gigabytes, seconds = over_the_line(HOUSE['computers'], HOUSE['megabytes'], HOUSE['speed'])
assert gigabytes == int(gigabytes) and seconds % 60 == 0
assert over_the_line(1, HOUSE['megabytes'], HOUSE['speed'])[1] < 10

# ---- door 9: a film in pieces of a quarter of a megabyte
FILM = dict(pieces=2000, strangers=40)
assert FILM['pieces'] * 0.25 == 500                         # megabytes: a film of a fair size

out = {
    'note': 'Made by code/make_a2_0203_data.py. It holds what the pages print, and no answers.',
    'players': PLAYERS,
    'minutes': MINUTES,
    'worked': {
        'alone': dict(picture, **{'one-by-one': True}),
        'together': dict(picture, legend=['there before', 'just written']),
        'last': dict(alone=minutes(ALL, alone=True), together=minutes(ALL)),
        'rounds': ROUNDS,
        'sheets': ALL,
    },
    'turn': TURN,
    'q1': WANTED,
    'q2': dict(SLIP, rounds=ROUNDS),
    'q3': dict(strips=STRIPS, seconds=SECONDS),
    'q5': HOUSE,
    'door9': FILM,
    'letter': dict(players=20, minutes=MINUTES),
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'flat A2.2.3: {ALL} sheets in two ways, a slip, strips and an update agree with the model; wrote {out_file.name}')
