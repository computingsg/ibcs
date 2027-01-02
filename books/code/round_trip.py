"""Where should the bot think? The time of an answer from near and from far (unit A2.1.2).

An answer takes three parts of time: the way there and back, the sending of the picture, and the work itself.
- Light needs 5 microseconds for a kilometre of glass fibre, so 200 km take 1 ms.
- The machines on the way add 10 ms to the way there and back, near or far. (Our number.)
- The line of the club carries 20 megabits in a second. (Our number.)
A computer that stands at the table needs no way and sends nothing.

All times are in whole microseconds, so nothing is rounded before it is printed.

python3 code/round_trip.py prints the worked example of the unit.
"""

LIGHT = 5               # microseconds for a kilometre of glass fibre
MACHINES = 10_000       # microseconds that the machines on the way add, there and back
LINE = 20               # megabits in a second: so many bits in each microsecond

# where the bot can think: kilometres of cable, and the work for a code and for a photo in microseconds
PLACES = {
    'cupboard':  dict(km=0,      code=120_000, photo=6_000_000),
    'singapore': dict(km=30,     code=5_000,   photo=40_000),
    'far':       dict(km=16_000, code=5_000,   photo=40_000),
}
SIZE = dict(code=12_500, photo=1_000_000)       # bytes of a small grey picture of a code, and of a photo


def way(km):
    """Microseconds for the way there and back."""
    return 2 * km * LIGHT + MACHINES if km else 0


def sending(size, km):
    """Microseconds until the last bit of the picture is on the line."""
    return size * 8 // LINE if km else 0


def answer(km, work, size):
    """The three parts and their sum, in microseconds."""
    parts = dict(way=way(km), send=sending(size, km), work=work)
    return dict(parts, all=sum(parts.values()))


def ms(us):
    """Microseconds as whole milliseconds."""
    return (us + 500) // 1000


def table(job):
    """One row for each place, in ms."""
    return {name: {k: ms(v) for k, v in answer(p['km'], p[job], SIZE[job]).items()} for name, p in PLACES.items()}


def in_a_second(work_ms):
    """Pieces of work that one computer does in a second."""
    return 1000 // work_ms


def left_over(each_second, computers, work_ms):
    """Pieces of work that are left over in each second."""
    return max(0, each_second - computers * in_a_second(work_ms))


def enough(each_second, work_ms):
    """The smallest number of computers that leaves nothing over."""
    n = 1
    while left_over(each_second, n, work_ms) > 0:
        n += 1
    return n


if __name__ == '__main__':
    for name, row in table('code').items():
        print(f"{name:10} way {row['way']:4}  sending {row['send']:4}  work {row['work']:5}  together {row['all']:5} ms")
