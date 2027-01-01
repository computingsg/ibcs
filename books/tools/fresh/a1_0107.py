"""The answers to the fresh questions of flat A1.1.7 (site/fresh/a1-0107.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Times, prices and wear come from code/film_store.py, the model of the flat's
own pages."""
import itertools
import sys
from fractions import Fraction

import printed

sys.path.insert(0, str(printed.books / 'code'))
import film_store as STORE  # noqa: E402


def plain(x):
    """A sum of the model is a fraction. The page types it as a decimal number, so it must be one."""
    x = Fraction(x)
    assert Fraction(str(float(x))) == x, 'a number that a learner can type in full'
    return x.numerator if x.denominator == 1 else float(x)


# ---------- question 1 ----------
def files(spec):
    n, mb = spec['files'], spec['files'] * Fraction(spec['size'])
    hdd, ssd = [(Fraction(wait), speed) for wait, speed in (spec['hdd'], spec['ssd'])]
    assert ssd[0] * 20 < hdd[0] and ssd[1] > hdd[1], 'the SSD is the faster one in both ways'
    now, chips = STORE.seconds(mb, n, *hdd), STORE.seconds(mb, n, *ssd)
    half = STORE.seconds(mb, n, hdd[0] / 2, hdd[1])[2]
    twice = STORE.seconds(mb, n, hdd[0], hdd[1] * 2)[2]
    packed = STORE.seconds(mb, 1, *hdd)[2]
    return [*map(plain, [*now, *chips]), 'half the wait' if half < twice else 'twice the speed' if twice < half else 'both as much', plain(packed)]


# ---------- question 2: the plan is played through, copy by copy ----------
MOVES = {'a portable HDD': True, 'a portable SSD': False, 'a flash drive': False, 'an optical disc': False}   # has it parts that move?


class Copy:
    def __init__(self, on, at, plugged):
        self.on, self.at, self.plugged, self.works, self.true = on, at, plugged, True, True


def safe_after(accidents, plan, laptop):
    """What happens to each copy, one accident after the other. Gives the letters of the copies that still hold the film."""
    copies = {letter: Copy(*row) for letter, row in plan.items()}
    for accident, c in itertools.product(accidents, copies.values()):
        assert not c.plugged or c.at == laptop, 'only what is where the laptop is can be plugged in'
        if accident == 'fall' and c.plugged and MOVES[c.on]:
            c.works = False          # a head hits a platter that turns
        elif (accident, c.at) in (('bus', 'bag'), ('water', 'room'), ('theft', 'home')):
            c.works = False          # the thing itself is gone or broken
        elif accident == 'virus' and c.plugged:
            c.true = False           # the drive works, and what it holds is scrambled
        elif accident not in ('fall', 'bus', 'water', 'theft', 'virus', 'dark'):
            raise ValueError(accident)   # in the dark nothing is lost: all of this is non-volatile
    return [letter for letter, c in copies.items() if c.works and c.true]


WORDS = {0: 'none', 1: '{}', 2: '{} and {}', 3: 'all three'}


def copies(spec):
    plan, laptop, happens = spec['plan'], spec['laptop'], spec['happens']
    assert list(plan) == ['A', 'B', 'C'] and len(set(happens)) == 3
    safe = [safe_after([a], plan, laptop) for a in happens]
    assert safe_after(happens, plan, laptop) == [], 'after the bad month no copy is left'
    mends = []
    for change in spec['changes']:
        new = {letter: list(row) for letter, row in plan.items()}
        new[change['copy']] = change['to']
        assert change['to'] != plan[change['copy']]
        mends.append(safe_after(happens, new, laptop) != [])
    assert mends.count(True) == 1, 'one change saves a copy'
    return [WORDS[len(s)].format(*s) for s in safe] + [spec['changes'][mends.index(True)]['says']]


# ---------- question 3 ----------
def price(spec):
    gb = sum(spec['cameras'] * spec['rate'] for day in range(spec['days']) for hour in range(spec['hours']))
    cost, minutes = {}, {}
    for d in spec['shop']:
        cost[d['letter']] = STORE.how_many(gb, d['room']) * Fraction(d['cents'], 100)
        minutes[d['letter']] = STORE.minutes(gb, d['speed'])
    assert sorted(cost) == ['A', 'B', 'C', 'D'] and all(m != spec['limit'] for m in minutes.values())

    def best(letters):
        order = sorted(letters, key=cost.get)
        assert len(order) == 1 or cost[order[0]] < cost[order[1]], 'one device is the cheapest'
        return order[0]

    return [gb, *[plain(cost[x]) for x in 'ABCD'], best('ABCD'), best([x for x in 'ABCD' if minutes[x] <= spec['limit']])]


# ---------- question 7 ----------
def worn(spec):
    writes, starts = spec['writes'], spec['starts']

    def life(room, spread):
        """The days until some part of the card has been written as often as it can be. A date needs a few bytes, so with a new
        place for each one the dates wear out nothing."""
        hours, _, film = STORE.wear(room, spec['per_hour'], writes, spec['hours'])
        date = Fraction(writes, starts)
        return hours, film, date, film if spread else min(film, date)

    hours, film, date, now = life(spec['card'], False)
    room, spread = life(spec['card'] * 2, False)[3], life(spec['card'], True)[3]
    assert not (room > now and spread > now), 'at most one of the two changes helps'
    return [plain(hours), plain(film), plain(date),
            'a card with twice the room' if room > now else 'a new place for each date' if spread > now else 'neither of the two']


# ---------- question 6: what each clue says about a part that turns, a laser, and the way out ----------
# turns: something in it goes round. laser: light reads or writes it. fixed: it cannot leave its main board
SAYS = {
    'hum': ('turns',), 'arm': ('turns',), 'turns': ('turns',), 'spots': ('turns',), 'tidy': ('turns',), 'knock': ('turns',),
    'swap': (), 'drop': (), 'screw': (), 'shape': (), 'plug': (), 'places': (),
    'reader': ('fixed',), 'board': ('fixed',), 'bike': ('fixed',), 'label': ('fixed',), 'robot': ('fixed',), 'maps': ('fixed',),
    'scratch': ('turns', 'laser'), 'tray': ('turns', 'laser'), 'edge': ('turns', 'laser'), 'slot': ('turns', 'laser'),
    'covers': ('turns', 'laser'), 'button': ('turns', 'laser')}
IS = {('turns',): 'HDD (magnetic)', (): 'SSD (flash)', ('fixed',): 'eMMC (flash)', ('turns', 'laser'): 'optical disc'}


def clues(spec):
    assert len(set(spec['clues'])) == 4
    says = [SAYS[name] for name in spec['clues']]
    return [IS[x] for x in says] + [sum('turns' in x for x in says), sum('fixed' not in x for x in says)]


# ---------- question 4: each need is tried on each device ----------
TURNS = {'hard disk', 'disc', 'NAS'}          # a NAS holds hard disks, and the drive turns the disc
HAS_USB = {'hard disk', 'SSD', 'flash drive'}   # a disc needs a drive, and a NAS a network


def needs(spec):
    shop, gb = {d['letter']: d for d in spec['shop']}, spec['gb']
    assert sorted(shop) == list('ABCDE') and len({d['kind'] for d in shop.values()}) == 5

    def can(need, d):
        if need == 'room':
            return STORE.how_many(gb, d['room']) == 1
        if need == 'cost':
            return d['cents'] <= spec['cents']
        if need == 'time':
            return STORE.minutes(gb, d['speed']) <= spec['minutes']
        if need == 'still':
            return d['kind'] not in TURNS
        if need == 'socket':
            return d['kind'] in HAS_USB
        if need == 'share':
            return d['kind'] == 'NAS'
        if need == 'tray':
            return d['kind'] == 'disc'
        raise ValueError(need)

    def who(asked):
        return [x for x in sorted(shop) if all(can(n, shop[x]) for n in asked)]

    left = who(spec['needs'])
    assert len(left) == 1, 'one letter is left'
    now = who([n for i, n in enumerate(spec['needs']) if i != spec['gone']])
    assert len(now) > 1, 'without that need more letters can do the job'
    return [{'set': who([n])} for n in spec['needs']] + [left[0], {'set': now}]


KINDS = {'A1.1.7/files': files, 'A1.1.7/copies': copies, 'A1.1.7/price': price, 'A1.1.7/needs': needs, 'A1.1.7/worn': worn,
         'A1.1.7/clues': clues}
