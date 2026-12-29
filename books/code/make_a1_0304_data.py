# Checks the numbers that flat A1.3.4 prints against the model in doorbell_model.py, and writes them
# to books/typeset/gen/a1-0304.json.
#
#   python3 books/code/make_a1_0304_data.py
#
# Only what is printed on the pages goes into that file: the settings of each question and the worked
# example. Answers to the questions are not made here. They are checked by a separate file that is
# kept out of this repository.
import json, pathlib
from doorbell_model import SECOND, DAY, trips_to_the_door, polled, can_miss, interrupted

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-0304.json'


def commas(n):
    return f'{n:,}'


def seconds(us):
    """0.1 for 100,000 microseconds, 10 for 10,000,000."""
    return f'{us / SECOND:g}'


# ---- the worked example: an hour of homework, a broken bell, a trip to the door every 5 minutes
EVERY, HOUR = 5, 60
worked = trips_to_the_door(23, EVERY, HOUR)
assert worked == {'seen': 25, 'wait': 2, 'trips': 5, 'empty': 4}
nobody = trips_to_the_door(HOUR + 1, EVERY, HOUR)           # the friend does not come at all
assert nobody['trips'] == 12 and nobody['empty'] == 12
turn_arrival = 41
assert trips_to_the_door(turn_arrival, EVERY, HOUR)['seen'] is not None

# ---- the doorbell of questions 1 to 5
GAP = SECOND // 10                  # version P checks 10 times a second
CHECK, INTERRUPT = 25, 50           # microseconds of CPU time for one check, and for one interrupt
PRESS = 3 * SECOND // 10            # an ordinary press holds the button down for 0.3 seconds
TAP = 4 * SECOND // 100             # the lightest tap: 0.04 seconds
WORN = 20_000                       # signals a second from a worn button
at = lambda h, m, s, us=0: ((h * 60 + m) * 60 + s) * SECOND + us
visitors = [(at(8, 15, 20, 370_000), PRESS), (at(10, 2, 41, 120_000), PRESS), (at(13, 30, 5, 500_000), PRESS),
            (at(16, 45, 59, 930_000), PRESS), (at(19, 20, 10, 10_000), PRESS), (at(21, 5, 33, 700_000), PRESS)]
day = polled(visitors, GAP)
assert day['checks'] == 864_000 and day['seen'] == 6 and day['missed'] == 0
assert max(day['waits']) < GAP                                  # nobody waits a whole gap
assert interrupted(visitors)['attends'] == 6
assert can_miss(TAP, GAP) and not can_miss(PRESS, GAP)          # the tap can fall between two checks
assert WORN * INTERRUPT == SECOND                               # a worn button takes the whole second

gaps = [SECOND // 100, GAP, SECOND, 10 * SECOND]                # question 3
assert [DAY // g for g in gaps][1] == 864_000

CELL = 86_400_000                   # the coin cell, counted in checks
INTERRUPT_ENERGY = 2                # an interrupt costs as much energy as 2 checks
GUESTS = 150
assert CELL % day['checks'] == 0 and CELL % (len(visitors) * INTERRUPT_ENERGY) == 0   # whole days

# ---- somewhere else
FRAMES = 60
SERVER_INTERRUPT, ORDINARY, FLOOD = 2, 5_000, 600_000
assert ORDINARY * SERVER_INTERRUPT < SECOND < FLOOD * SERVER_INTERRUPT
LOCK_USES, LOCK_PER_SECOND = 20, 10
BELLS, SPAN = 20_000, 1_000

out = {
    'worked': dict(every=EVERY, hour=HOUR, arrival=23, hour_trips=nobody['trips'], **worked),
    'turn': dict(arrival=turn_arrival),
    'bell': dict(per_second=SECOND // GAP, gap=seconds(GAP), checks_day=commas(day['checks']), visitors=len(visitors),
                 check_us=CHECK, interrupt_us=INTERRUPT, press=seconds(PRESS), tap=seconds(TAP), worn=commas(WORN)),
    'gaps': [seconds(g) for g in gaps],
    'cell': dict(checks=commas(CELL), interrupt_energy=INTERRUPT_ENERGY, guests=GUESTS),
    'game': dict(frames=FRAMES),
    'server': dict(interrupt_us=SERVER_INTERRUPT, ordinary=commas(ORDINARY), flood=commas(FLOOD)),
    'lock': dict(uses=LOCK_USES, per_second=LOCK_PER_SECOND),
    'boss': dict(bells=commas(BELLS), span=commas(SPAN)),
}
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
