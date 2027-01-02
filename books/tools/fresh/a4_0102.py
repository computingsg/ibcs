"""The answers to the fresh questions of flat A4.1.2 (site/fresh/a4-0102.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The script divides; here the belt runs, the days are added up one by one,
GPUs are rented until there are enough, and the plans and the small ads are read sentence by sentence."""
import re
from fractions import Fraction


def exact(x):
    """A number as it is printed: 0.1 is one tenth."""
    return Fraction(str(x))


def plain(x):
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def steps(whole, one, most=10 ** 6):
    """How often one fits into whole, by adding it up. It has to come out even."""
    n, have = 0, Fraction(0)
    while have < whole:
        have += one
        n += 1
        assert n < most
    assert have == whole, 'it does not come out even'
    return n


# ---------- question 1 ----------
def times(spec):
    chip, laptop, gpu = spec['looks']
    assert chip < laptop < gpu
    one = Fraction(1, chip)
    # the learning, round by round: every round looks at each row once
    hour, minute = steps(spec['rounds'] * Fraction(spec['rows'], chip), 3600), steps(spec['rounds'] * Fraction(spec['rows'], laptop), 60)
    decides, learns = one < exact(spec['gap']), hour < spec['night']
    assert one != exact(spec['gap']) and hour != spec['night']
    says = {(True, True): 'deciding and learning', (True, False): 'deciding, not learning', (False, True): 'learning, not deciding', (False, False): 'neither of the two'}
    return [plain(one), hour, minute, says[decides, learns]]


# ---------- question 2 ----------
def where(spec):
    """Follows the pictures through the plan, and lets the day run hour by hour."""
    outside, counted_outside, breaks = False, None, []
    for i, line in enumerate(spec['plan'], 1):
        goes = re.search(r'to a rented machine|the head office can look at them|with one picture beside|sends 500 of the pictures to the maker', line) is not None
        assert not (re.search(r'numbers of the day to the head office\.$', line) and goes)
        if goes: breaks.append(i)
        if re.search(r'to a rented machine', line): outside = True
        if 'the network counts' in line:
            assert counted_outside is None, 'the network counts once'
            counted_outside = outside
    assert len(breaks) == 1 and counted_outside is not None
    assert re.search(r'^At 11 pm it sends the numbers of the day', spec['plan'][4]) and spec['down'][1] < 23
    lost = sum(counted_outside for hour in range(24) if spec['down'][0] <= hour < spec['down'][1])
    second = sum(spec['each'] for _ in range(spec['a_second']))
    assert second != spec['line']
    return [breaks[0], lost, second, 'yes' if second < spec['line'] else 'no']


# ---------- question 3 ----------
def large(spec):
    look = Fraction(spec['times'], spec['c'])         # one small look takes 1/c, and the large one that many times as long
    free, seen = Fraction(0), 0
    for i in range(60):                               # the belt runs: the chip takes a thing when it is free as the thing comes by
        comes = i * spec['pause']
        assert comes == 0 or comes != free, 'the chip is ready at the very moment when a thing comes'
        if comes >= free:
            seen += 1
            free = comes + look
    assert Fraction(1, spec['c']) < spec['pause'], 'the small network keeps up'
    small, better = Fraction(spec['small']), Fraction(spec['better']) * seen / 60
    assert abs(small - better) > 5
    return [plain(1 / look), plain(look), seen, 'the small one' if small > better else 'the large one']


# ---------- question 4 ----------
def power(spec):
    learn, box, chip = [exact(w) for w in spec['watts']]
    learning = sum(learn / 60 for _ in range(spec['minutes']))
    box_day, chip_day = [sum(w for _ in range(spec['hours'])) for w in (box, chip)]
    after = [sum(day for _ in range(spec['days'])) for day in (box_day, chip_day)]
    assert learning not in after
    return [plain(learning), plain(box_day), plain(chip_day), steps(learning, chip_day)] + [f"the {spec['days']} days" if x > learning else 'the learning' for x in after]


# ---------- question 5 ----------
def soon(spec):
    out = []
    for w in spec['wishes']:
        if w['w'] == 'line': needs, has = exact(spec['bad']), exact(w['limit'])
        if w['w'] == 'chip': needs, has = Fraction(1, spec['c']), exact(w['limit'])
        if w['w'] == 'list': needs, has = Fraction(w['need']), Fraction(w['limit'])
        if w['w'] == 'send': needs, has = Fraction(steps(Fraction(w['rows'] * w['each'], 60), w['line'])) / 60, Fraction(w['limit'])
        if w['w'] == 'learn':
            clock, has = w['from'] + 12, Fraction(0)
            while clock % 24 != w['to']: clock, has = clock + 1, has + 1
            needs = Fraction(steps(w['rows'] * w['rounds'], spec['c'] * 60)) / 60
        assert needs != has
        out += ['can' if needs < has else 'cannot', plain(needs)]
    return out


# ---------- question 6 ----------
def many(spec):
    def enough(photos):
        n = 0
        while n * spec['each'] < photos: n += 1
        return n

    usual, special = [enough(p) for p in spec['photos']]
    extra = special - usual
    rent = sum(spec['rent'] for _ in range(extra) for _ in range(spec['hours']))
    phone, big = [Fraction(w * spec['photos'][1], 100) for w in spec['wrong']]
    return [usual, special, extra, rent, plain(phone - big)]


# ---------- question 7 ----------
def reads(ad):
    """The name that an ad asks for, from its words alone."""
    many_machines = [int(x.replace(',', '')) for x in re.findall(r'([\d,]+) machines', ad)]
    found = {
        'HPC centre': bool(many_machines and many_machines[0] >= 1000 and re.search(r'share', ad) and re.search(r'numbers|one another', ad)),
        'FPGA': bool(re.search(r'\b(?:A|the same) (?:fast )?chip\b', ad) and re.search(r'another job\.|something else, and nobody|in another way|has to follow', ad) and 'never' not in ad),
        'ASIC': bool(re.search(r'million (?:alarms|equal chips|pairs|phones|bells)', ad) and re.search(r'never|nothing else|only this|one job for ever', ad)),
        'laptop': bool(re.search(r'tomorrow|weekend|evening|afternoon|tonight|own boat', ad) and re.search(r'no money|nothing|before anybody pays|nobody wants to pay', ad)),
        'cloud': bool(re.search(r'rest of the year|only for what it uses|buy nothing|in between|no machines any more', ad)),
    }
    names = [name for name, yes in found.items() if yes]
    assert len(names) == 1, f'{names}: {ad}'
    return names[0]


def ads(spec):
    names = [reads(ad) for ad in spec['ads']]
    assert len(set(names)) == len(names) == 4
    return names + [{'set': [str(i) for i, name in enumerate(names, 1) if name in ('ASIC', 'FPGA')]}]


KINDS = {'A4.1.2/' + kind.__name__: kind for kind in (times, where, large, power, soon, many, ads)}
