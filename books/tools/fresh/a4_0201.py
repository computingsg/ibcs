"""The answers to the fresh questions of unit A4.2.1 (site/fresh/a4-0201.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The times are read as people wrote them and set into a real night, and a clock
then runs hour by hour. Two lines of a list are turned into one form, box by box, before they are compared. The four steps
of a plan work on a table, one after the other, exactly in the order that is asked for. All scales are whole fractions, and
the way back from a scale is found by trying every weight."""
import datetime
import re
import statistics
from fractions import Fraction

WORDS = {w: i for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve'.split())}
EVENING, MORNING = datetime.date(2027, 1, 2), datetime.date(2027, 1, 3)


def frac(x):
    """A number of the spec, as a whole fraction: 0.35 is 35/100 and nothing else."""
    return Fraction(str(x))


def out(x):
    """A fraction as the number that stands in the blank. It has to end after a few places, so that nobody has to round."""
    x = Fraction(x)
    assert (x * 10 ** 5).denominator == 1, x
    return int(x) if x.denominator == 1 else float(x)


# ---------- question 1: a real night, and a clock that runs hour by hour ----------
def in_the_night(hour, minute, start):
    """The one moment from the evening to six in the morning at which a clock with twelve hours shows this."""
    fits = [datetime.datetime.combine(day, datetime.time(h, minute)) for day in (EVENING, MORNING) for h in range(24) if h % 12 == hour % 12]
    first, last = datetime.datetime.combine(EVENING, datetime.time(start)), datetime.datetime.combine(MORNING, datetime.time(6))
    fits = [t for t in fits if first <= t <= last]
    assert len(fits) == 1, (hour, minute, start, fits)
    return fits[0]


def read(said, start):
    if m := re.fullmatch(r'(\d+)\.(\d\d) (am|pm)', said):
        t = in_the_night(int(m[1]), int(m[2]), start)
        assert t.strftime('%p').lower() == m[3]
        return t
    if m := re.fullmatch(r'(\d\d)(\d\d)h', said):
        t = in_the_night(int(m[1]), int(m[2]), start)
        assert t.hour == int(m[1])
        return t
    if m := re.fullmatch(r'(quarter|half|\d+) (past|to) (\d+)', said):
        minutes = {'quarter': 15, 'half': 30}.get(m[1]) or int(m[1])
        full = in_the_night(int(m[3]), 0, start)
        return full + datetime.timedelta(minutes=minutes if m[2] == 'past' else -minutes)
    m = re.fullmatch(r'(\d+) min (before|after) midnight', said)
    return datetime.datetime.combine(MORNING, datetime.time()) + datetime.timedelta(minutes=int(m[1]) * (1 if m[2] == 'after' else -1))


def clock(spec):
    start = WORDS[spec['from']] + 12
    first = datetime.datetime.combine(EVENING, datetime.time(start))

    def moment(shown):
        h, m = map(int, shown.split(':'))
        return datetime.datetime.combine(EVENING if h >= 12 else MORNING, datetime.time(h, m))

    def whole_hours(t):
        n, ring = 0, first + datetime.timedelta(hours=1)
        while ring <= t:
            n, ring = n + 1, ring + datetime.timedelta(hours=1)
        return n
    lines = []
    for said in spec['lines']:
        t = read(said, start)
        lines.append({'text': sorted({t.strftime('%H:%M'), f'{t.hour}:{t.minute:02}'})})
    a, b = map(moment, spec['pair'])
    assert a < b
    return lines + [whole_hours(moment(x)) for x in spec['ask']] + [abs(a.hour - b.hour), whole_hours(b) - whole_hours(a)]


# ---------- question 2: both lines in one form, and then box by box ----------
def pairs(spec):
    def one_form(row):
        who, day, time, value = row
        at = datetime.datetime.strptime(time.replace('.', ':').upper(), '%I:%M %p' if time[-1] == 'm' else '%H:%M').time()
        if spec['col'] == 'size':
            number, unit = value.split()
            size = Fraction(number) * (10 if unit == 'cm' else 1)
        else:
            size = Fraction(WORDS.get(value, None) if value in WORDS else value)
        return who, day, at, size
    hail = spec['col'] == 'size'
    means = {'who': 'two people saw this hail' if hail else 'two people saw these lights', 'day': 'it hailed on two days' if hail else 'lights came on two days',
             'hour': 'it hailed twice on this day' if hail else 'lights came twice on this day'}
    answers, rows = [], spec['rows']
    for i, j in spec['pairs']:
        raw, same = (rows[i - 1], rows[j - 1]), (one_form(rows[i - 1]), one_form(rows[j - 1]))
        differ = [name for name, x, y in zip(('who', 'day', 'hour', 'size'), *same) if x != y]
        if not differ:
            answers += ['yes', 'every box says the same' if raw[0] == raw[1] else 'one report, written in two ways']
        else:
            assert len(differ) == 1 and differ[0] != 'size', differ
            answers += ['no', means[differ[0]]]
    # no other two lines of the list look alike: they differ in two boxes at least
    shown = {tuple(sorted(p)) for p in spec['pairs']}
    for i in range(len(rows)):
        for j in range(i):
            if (j + 1, i + 1) not in shown:
                assert sum(x != y for x, y in zip(one_form(rows[i]), one_form(rows[j]))) >= 2
    return answers


# ---------- question 3: whole fractions ----------
def scale(spec):
    lo, hi = spec['lengths']

    def along(v):
        return Fraction(v - lo, hi - lo)

    def steps(v):
        return Fraction(v - spec['mean'], spec['sd'])
    (la, ha), (lb, hb) = spec['bergs']
    assert all(lo <= x <= hi for x in (la, lb)) and min(ha, hb) < spec['mean'] < max(ha, hb)
    high = [h for h in range(1, 200) if steps(h) == spec['z']]
    n, new = spec['n'], spec['next']
    tells = f'it is longer than all {n} in the list' if new > hi else f'it is shorter than all {n} in the list' if new < lo else 'it lies between the shortest and the longest'
    assert len(high) == 1 and new not in (lo, hi)
    return [out(along(la)), out(along(lb)), out(steps(ha)), out(steps(hb)), high[0], out(along(new)), tells]


# ---------- question 4: three starfish as points, in metres, in the small unit, and on one scale ----------
def unit(spec):
    arms, wide, per = spec['arms'], [frac(x) for x in spec['metres']], spec['per']
    (al, ah), (wl, wh) = spec['from'][0], [frac(x) for x in spec['from'][1]]

    def sums(f, g):
        return [(f(arms[0]) - f(arms[k])) ** 2 + (g(wide[0]) - g(wide[k])) ** 2 for k in (1, 2)]

    def nearer(s):
        assert s[0] != s[1]
        return 'A' if s[0] < s[1] else 'B'
    metres, small = sums(Fraction, Fraction), sums(Fraction, lambda x: x * per)
    both = sums(lambda x: Fraction(x - al, ah - al), lambda x: (x - wl) / (wh - wl))
    assert [out(metres[1]), out(small[1])] == spec['other']
    assert al <= min(arms) and max(arms) <= ah and wl <= min(wide) and max(wide) <= wh
    return [out(metres[0]), out(small[0]), nearer(metres), nearer(small), out((wide[0] - wl) / (wh - wl)), out((wide[0] * per - wl * per) / (wh * per - wl * per)), out(both[0]), nearer(both)]


# ---------- question 5: the four steps, one after the other, on the table itself ----------
def order(spec):
    def run(steps):
        rows, gone, fill = [dict(no=i, boat=b, day=d, n=n) for i, (b, d, n) in enumerate(spec['rows'], 1)], None, None
        for step in steps:
            if step == 1:
                for row in rows:
                    row['boat'] = re.sub(r'[^a-z]', '', row['boat'].lower())
            elif step == 2:
                seen, left = [], []
                for row in rows:
                    key = (row['boat'], row['day'], row['n'])
                    if key not in seen:
                        seen.append(key)
                        left.append(row)
                gone, rows = len(rows) - len(left), left
            elif step == 3:
                for row in rows:
                    row['n'] = None if row['n'] == 999 else row['n']
            else:
                there = [Fraction(row['n']) for row in rows if row['n'] is not None]
                fill = sum(there) / len(there)
                for row in rows:
                    row['n'] = fill if row['n'] is None else row['n']
        return gone, fill, {row['no']: row['n'] for row in rows}
    (plan_gone, plan_fill, _), (gone, fill, left) = run([1, 2, 3, 4]), run(spec['order'])
    end = left[spec['line']]
    assert sorted(spec['order']) == [1, 2, 3, 4] and spec['rows'][spec['line'] - 1][2] == 999 and end != 999
    return [plan_gone, gone, out(plan_fill), out(fill), 'an empty box' if end is None else 'a 0' if end == 0 else 'a filled number']


# ---------- question 8: three ways to fill one gap ----------
def gap(spec):
    areas, kg, limit = [frac(x) for x in spec['areas']], [frac(x) for x in spec['kg']], spec['limit']
    assert all(a * spec['rate'] == w for a, w in zip(areas, kg)) and len(kg) == 4 and len(areas) == 5
    mean, by_area, median = statistics.mean(kg), areas[4] * spec['rate'], statistics.median(kg)

    def people(w):
        assert w != limit
        return 'two' if w > limit else 'one'
    return [out(mean), out(by_area), out(median), people(mean), people(by_area)]


# ---------- question 10: the way back, by trying every weight ----------
def back(spec):
    lo, hi = spec['ends']

    def z(w):
        return (Fraction(w) - spec['mean']) / spec['sd']

    def along(w):
        return (Fraction(w) - lo) / (hi - lo)

    def weight(rule, said):
        """The one weight, in tenths of a kilogram from 0 to 2 tonnes, for which the rule gives this number."""
        low, high = 0, 20_000                       # both rules grow with the weight
        while low < high:
            mid = (low + high) // 2
            low, high = (mid + 1, high) if rule(Fraction(mid, 10)) < said else (low, mid)
        assert rule(Fraction(low, 10)) == said, (rule.__name__, said)
        return Fraction(low, 10)
    first, second = weight(z, frac(spec['said'][0])), weight(along, frac(spec['said'][1]))
    p, q = weight(z, frac(spec['both'])), weight(along, frac(spec['both']))
    heavier = 'the first machine' if p > q else 'the second machine' if q > p else 'neither of them'
    return [out(z(spec['known'][0])), out(along(spec['known'][1])), out(first), out(second), heavier, out(abs(p - q))]


KINDS = {'A4.2.1/clock': clock, 'A4.2.1/pairs': pairs, 'A4.2.1/scale': scale, 'A4.2.1/unit': unit,
         'A4.2.1/order': order, 'A4.2.1/gap': gap, 'A4.2.1/back': back}
