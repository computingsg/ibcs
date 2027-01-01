"""A walk with a blindfold, whistle by whistle: the games of flat A1.3.6, and a cabinet that works in the same way.

The court has nine lanes. Lane 1 is on the player's left and lane 9 on the player's right. The bell hangs over lane 5.
At every whistle these things happen, in this order:

  1  the caller reads the lane in which the player stands. The caller's eyes may be wrong by some lanes, or stuck
  2  the caller's rule turns the reading into a call: so many lanes to the left (-), to the right (+), or 0, straight on
  3  the player walks one mat forward, and to the side as the call says
  4  something may push the player to the side: a drift, or a gust of wind

With a runner between the caller and the player, a call arrives some whistles late. Until the first one arrives, the
player walks straight on. A player who walks by heart hears no calls at all.

python3 books/code/blind_walk.py draws the worked example."""

BELL, LANES = 5, 9


def side(number):
    return (number > 0) - (number < 0)


def one_lane(reading, before=0):
    """The caller's rule: more than 5, one lane to the left. Less than 5, one lane to the right. At 5, straight on."""
    return -side(reading - BELL)


def hoarse(band):
    """Say nothing until the player is `band` lanes off. Then call at every whistle, until the reading is 5."""
    def rule(reading, before=0):
        off = reading - BELL
        return -side(off) if before != 0 or abs(off) >= band else 0
    return rule


def by_table(lanes_for):
    """A rule as a small table: lanes off, and how many lanes to call."""
    return lambda reading, before=0: -side(reading - BELL) * (lanes_for[abs(reading - BELL)] if reading != BELL else 0)


def swapped(rule):
    """The same rule with left and right mixed up."""
    return lambda reading, before=0: -rule(reading, before)


def walk(rule=None, start=BELL, whistles=12, push=None, heart=None, wrong=0, stuck=None, late=0, legs=True):
    """One row for each whistle: what the caller reads and calls, what the player hears, the push, and the new lane.

    push    {whistle: lanes}      heart  {whistle: lanes}, the steps of a route learned by heart, in place of a caller
    wrong   lanes that the eyes add to every reading      stuck  the one reading that the eyes always give
    late    whistles that a call needs to reach the player      legs  False: the player never steps to the side
    """
    push, lane, before, said, rows = push or {}, start, 0, [], []
    for whistle in range(1, whistles + 1):
        reads = call = None
        if rule:
            reads = lane + wrong if stuck is None else stuck
            call = before = rule(reads, before)
            said.append(call)
            hears = said[whistle - 1 - late] if whistle > late else 0
        else:
            hears = (heart or {}).get(whistle, 0)
        lane += (hears if legs else 0) + push.get(whistle, 0)
        rows.append({'whistle': whistle, 'reads': reads, 'call': call, 'hears': hears, 'push': push.get(whistle, 0), 'lane': lane})
    return rows


def lanes(rows, start=BELL):
    """The lane at the start, and after every whistle."""
    return [start] + [r['lane'] for r in rows]


def calls(rows):
    return sum(1 for r in rows if r['call'])


def starts(rows):
    """How often the caller begins to call: a call after a whistle without one."""
    return sum(1 for a, b in zip([{'call': 0}] + rows, rows) if b['call'] and not a['call'])


def farthest(rows, start=BELL):
    return max(abs(n - BELL) for n in lanes(rows, start))


def cabinet(minutes, start, on_at, off_at, leak, dry, door=None, door_adds=0, plate=False):
    """The humidity in a dry cabinet, minute by minute, in per cent. The chip switches the cold plate on when the
    reading reaches `on_at`, and off when it is down to `off_at`. In between it leaves the plate as it is.
    Damp air that leaks in adds `leak` a minute. The plate takes `dry` away. At minute `door` somebody opens the door."""
    humidity, curve, plate_on = start, [], plate
    for minute in range(minutes + 1):
        if minute == door:
            humidity += door_adds
        if humidity >= on_at:
            plate_on = True
        elif humidity <= off_at:
            plate_on = False
        curve.append({'minute': minute, 'humidity': humidity, 'plate': plate_on})
        humidity += leak - (dry if plate_on else 0)
    return curve


if __name__ == '__main__':
    drift = {2: 1, 5: 1, 8: 1, 11: 1}
    for name, rule in (('nobody calls', None), ('a caller', one_lane)):
        rows = walk(rule, push=drift)
        print(f'{name}:')
        for lane in range(1, LANES + 1):
            print(f'  lane {lane}  ' + ' '.join('o' if n == lane else '.' for n in lanes(rows)) + ('   bell' if lane == BELL else ''))
        print('  calls:  ', ' '.join({None: '-', 0: '-', -1: 'L', 1: 'R'}[r['call']] for r in rows))
