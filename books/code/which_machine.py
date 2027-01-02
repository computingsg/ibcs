# Where the sums of a network are done: on the chip in a small box, on a laptop, or on a machine that is rented by the hour.
# Used by flat A4.1.2.
#
#   python3 books/code/which_machine.py
#
# When a network goes through one example once, that is a look. A job is a number of looks, a machine makes so many looks a
# second, and the rest is division. The speeds, the watts and the prices were made for the book and not measured.
import math

MACHINES = ('chip', 'laptop', 'gpu')
SMALL = {'chip': 10, 'laptop': 1_000, 'gpu': 100_000}       # looks a second with the small network, which reads rows
AS_LARGE = 100                                              # the large network, which reads pictures, needs so many times the sums
WATTS = {'chip': 0.5, 'laptop': 40, 'gpu': 600}             # the gpu with the machine around it


def speed(machine, large=False):
    """Looks a second."""
    return SMALL[machine] / AS_LARGE if large else SMALL[machine]


def looks(examples, rounds=1):
    """Learning goes through all examples again and again. Deciding goes through one example once."""
    return examples * rounds


def seconds(how_many, machine, large=False):
    return how_many / speed(machine, large)


def clock(s):
    """Seconds in hours, minutes and seconds, as a person would say it. Stops when a part of a second is left."""
    assert s == int(s), f'{s} seconds are not whole'
    h, rest = divmod(int(s), 3600)
    m, rest = divmod(rest, 60)
    return [(n, w) for n, w in ((h, 'hours'), (m, 'minutes'), (rest, 'seconds')) if n]


def watt_hours(machine, s):
    return WATTS[machine] * s / 3600


def how_many(jobs, each):
    """So many machines are needed when one of them does 'each' of the jobs in the same time."""
    return math.ceil(jobs / each)


def sound(s, numbers_a_second=16_000, bytes_each=2):
    """Bytes of sound that a microphone gives in s seconds."""
    return s * numbers_a_second * bytes_each


if __name__ == '__main__':
    night = 8 * 3600
    print('a night of sound:', f'{sound(night):,}', 'bytes')
    print('the small network, looks a second:', {m: speed(m) for m in MACHINES})
    job = looks(10_000, 60)
    print(f'{job:,} looks of the large network:', {m: clock(seconds(job, m, True)) for m in ('laptop', 'gpu')})
