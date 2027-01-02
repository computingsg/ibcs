# The morning after: the log of nine lines, one scale for all columns, and the known sound that a new one is most like.
# Used by flat A4.2.1.
#
#   python3 books/code/clean_log.py
#
# The rows are in knocks.json: the log, where every line stands as somebody wrote it down, and twelve sounds whose makers
# were found by a visit. They were made for the book and not measured. Nothing here says what is wrong with a line.
import json, pathlib, re
from fractions import Fraction as F

ROWS = json.loads((pathlib.Path(__file__).parent / 'knocks.json').read_text())
LOG = ROWS['log']
KNOWN = {r['no']: r for r in ROWS['labelled']}


# ---- times
def clock(text):
    """A time in any of the ways of the log as (hour, minute), or None when there is no such time."""
    t = text.lower()
    night, pm, am = 'midnight' in t, t.endswith('pm'), t.endswith('am')
    d = [int(x) for x in re.findall(r'\d+', t)]
    hour, minute = d if len(d) == 2 else divmod(d[0], 100)
    if (night or am) and hour == 12: hour = 0
    if pm and hour < 12: hour += 12
    return (hour, minute) if hour < 24 and minute < 60 else None


def hours_after_ten(hour):
    """How many whole hours after ten in the evening: a night runs over midnight, and so does this count."""
    return (hour - 22) % 24


# ---- one column
def mean(values): return F(sum(values), len(values))


def median(values):
    s, n = sorted(values), len(values)
    return F(s[(n - 1) // 2] + s[n // 2], 2)


def variance(values):
    """The square of the standard deviation, of all the values and not of a sample."""
    m = mean(values)
    return sum((v - m) ** 2 for v in values) / len(values)


# ---- one scale for all columns, and back again
def min_max(value, smallest, largest): return F(value - smallest) / (largest - smallest)


def z_score(value, mean_of_all, deviation): return F(value - mean_of_all) / deviation


def t_score(mark, mean_of_all, deviation): return 50 + 10 * z_score(mark, mean_of_all, deviation)


def mark_of(t, mean_of_all, deviation): return mean_of_all + F(t - 50, 10) * deviation


# ---- which known sound is a new one most like? The smaller sum of squares wins
def apart(a, b): return sum((x - y) ** 2 for x, y in zip(a, b))


def most_like(new, known):
    """known: {number: (knocks, gap)}. Gives back (sum, number), the smallest first, and stops at a tie."""
    found = sorted((apart(new, at), no) for no, at in known.items())
    assert found[0][0] < found[1][0], 'two known sounds are equally near'
    return found


# ---- the four steps of a plan for the log. Each takes a list of lines and gives back a new one
def one_way(lines): return [dict(r, time=clock(r['time'])) for r in lines]


def no_line_twice(lines):
    kept = []
    for r in lines:
        if not any(all(r[k] == s[k] for k in r if k != 'line') for s in kept): kept.append(r)
    return kept


def empty_the_99(lines): return [dict(r, knocks='' if r['knocks'] == '99' else r['knocks']) for r in lines]


def fill_with_mean(lines):
    m = mean([F(r['knocks']) for r in lines if r['knocks'] != ''])
    return [dict(r, knocks=m if r['knocks'] == '' else r['knocks']) for r in lines]


STEPS = {1: one_way, 2: no_line_twice, 3: empty_the_99, 4: fill_with_mean}


def run(lines, order):
    for s in order: lines = STEPS[s](lines)
    return lines


if __name__ == '__main__':
    for column in ('knocks', 'gap', 'loud'):
        v = [r[column] for r in KNOWN.values()]
        print(f'{column}: from {min(v)} to {max(v)}, mean {float(mean(v)):.2f}, standard deviation {float(variance(v)) ** 0.5:.2f}')
