"""The fresh questions of unit A4.4.2, living with everyday technology, answered a second time. site/fresh/a4-0402.js makes them.

Nothing here knows how the JavaScript works an answer out. Whether a list settles a question is found with worlds: many worlds
are made up that give the very same list, and if they do not all agree, the list does not settle it. Every strip is held against
every sentence, in every order. A wish is tried against all that the yes allows, and then with one thing changed. The evening
at sea goes by minute by minute, the hire car is followed hour by hour, the signs are read as words, and the files are
made, copied, locked and opened year by year.

  python3 tools/fresh-answers.py all A4.4.2      what fresh-answers.py gets for its own questions
"""
import datetime
import itertools
import random
import re

ZERO = datetime.datetime(2027, 1, 1)
MINUTE, DAY = datetime.timedelta(minutes=1), datetime.timedelta(days=1)


# ---------- question 1: how often it counts ----------
def piece(moment, each):
    """The stretch of time in a list to which a moment belongs."""
    return {'month': (moment.month,), 'day': (moment.month, moment.day), 'hour': (moment.month, moment.day, moment.hour),
            'quarter of an hour': (moment.month, moment.day, moment.hour, moment.minute // 15)}[each]


def ends(moment, each):
    """The first and the last minute of this stretch."""
    day = moment.replace(hour=0, minute=0)
    if each == 'month':
        first = day.replace(day=1)
        return first, (first + 32 * DAY).replace(day=1) - MINUTE
    if each == 'day':
        return day, day + DAY - MINUTE
    first = moment.replace(minute=0 if each == 'hour' else moment.minute // 15 * 15)
    return first, first + (59 if each == 'hour' else 14) * MINUTE


def said(world, ask, first, last):
    """What somebody who saw everything would answer. world: (moment, person) for each visit."""
    seen = [(m, who) for m, who in world if first <= m < last]
    if ask == 'sum':
        return len(seen)
    if ask == 'who':
        people = [who for _, who in seen]
        return len(people) != len(set(people))
    count = {}
    for m, _ in seen:
        k = piece(m, 'day' if ask == 'top day' else 'hour')
        count[k] = count.get(k, 0) + 1
    return sorted(k for k in count if count[k] == max(count.values()))


def settles(each, begin, end, question, dice):
    """Worlds with the same list: does each of them give the same answer?"""
    ask, a, b, start, stop = question
    first, last = ZERO + a * DAY + start * MINUTE, ZERO + b * DAY + stop * MINUTE
    left, right = ZERO + begin * DAY, ZERO + (end + 1) * DAY        # the list speaks of this time only
    wide = max(1, int((last - first) / MINUTE))
    for _ in range(12):
        near = [first + dice.randrange(-wide, 2 * wide) * MINUTE for _ in range(14)] + [first + dice.randrange(-1440, 2880) * MINUTE for _ in range(14)]
        true = [(m, i) for i, m in enumerate(near)]
        answer = said(true, ask, first, last)
        for _ in range(12):
            other = []
            for m, _ in true:
                if left <= m < right:                                 # the list would show another number if this visit moved out of its stretch
                    lo, hi = ends(m, each)
                    other.append((lo + dice.randrange(int((hi - lo) / MINUTE) + 1) * MINUTE, dice.randrange(3)))
                elif dice.random() < 0.5:                             # nobody has counted this one
                    other.append((m + dice.randrange(-300, 300) * MINUTE, dice.randrange(3)))
            other = [(m, who) for (m, who), (old, _) in zip(other, other)]
            inside = sorted(piece(m, each) for m, _ in true if left <= m < right)
            if sorted(piece(m, each) for m, _ in other if left <= m < right) != inside:
                continue                                              # a visit from outside has moved into the list: another list, so this world does not count
            if said(other, ask, first, last) != answer:
                return False
    return True


def often(spec):
    dice, out = random.Random(4402), []
    for question in spec['asks']:
        a, b = settles(*spec['a'], question, dice), settles(*spec['b'], question, dice)
        out.append('both lists' if a and b else 'only list A' if a else 'only list B' if b else 'neither list')
    return out


# ---------- question 2: three strips without a name ----------
def strip(spec):
    strips, name = spec['strips'], lambda i: f'{spec["one"]} {"PQR"[i]}'
    drips = [i for i, x in enumerate(strips) if all(x)]
    assert len(drips) == 1
    lost = 0
    for hour in range(24):                                            # the tap is never seen alone for longer than in the driest hour
        lost += sorted(strips[drips[0]])[0]
    used = [[v - sorted(x)[0] for v in x] for x in strips]

    def true(fact, x):
        what, a, b = fact
        if what == 'out':
            return sum(x[a:b]) == 0
        if what == 'tub':
            return sorted(range(24), key=lambda h: x[h])[-1] == a and x.count(x[a]) == 1
        if what == 'early':
            return [h for h in range(24) if x[h]][0] == a
        return 0 not in x[a:b]                                        # late, long: water in every one of these hours

    orders = [o for o in itertools.permutations(range(3)) if all(true(f, used[i]) for f, i in zip(spec['facts'], o))]
    assert len(orders) == 1, orders
    signs, best = ''.join('.' if v == 0 else '#' for v in strips[spec['empty']]), None
    for m in re.finditer(r'\.+', signs[:22]):
        if m.end() > 6 and (best is None or m.end() - max(6, m.start()) > best[1] - best[0]):
            best = (max(6, m.start()), m.end())
    return [best[0], best[1], name(drips[0]), lost] + ['PQR'[i] for i in orders[0]]


# ---------- question 3: one yes and four wishes ----------
def cover(spec):
    yes, out = spec['yes'], []
    allowed = {(month, yes['who'], data, to) for month in range(yes['from'], yes['until'] + 1) for data in yes['data'] for to in yes['to']}
    for w in spec['wishes']:
        wish = (w['month'], w['who'], w['data'], w['to'])
        if re.search(r'^how many .*(added up|on average)$|on average$', w['data']):
            out.append('can: it shows no single person')
        elif wish in allowed:
            out.append('can: the yes covers it')
        else:                                                         # which one thing has to change until the yes covers the wish?
            change = [k for k in range(4) if any(all(x == y for j, (x, y) in enumerate(zip(wish, ok)) if j != k) for ok in allowed)]
            assert len(change) == 1, (wish, change)
            out.append('ask first: ' + ['the yes has run out', 'somebody else wants them', 'other data', 'a new purpose'][change[0]])
    return out


# ---------- question 4: an evening at sea ----------
def alarm(spec):
    at, wait = spec['at'], spec['wait']
    fine, harbour, boats_out, rings, friends, heard = set(), set(), [], [], [], None
    for now in range(0, at + wait + 1):                               # minute by minute
        for letter, (button, when, answer, well) in zip('ABCDE', spec['boats']):
            if when == now:
                (fine if button == 'all is well' else harbour).add(letter)
            if now == at and letter not in fine:
                boats_out.append((letter, well))
                if letter not in harbour:
                    rings.append(letter)
            if now == at + wait and letter in rings and not 0 <= answer <= wait:
                friends.append(letter)
                if not well:
                    heard = now

    def clock(m):
        return {'text': [f'{m // 60}:{m % 60:02}', f'{m // 60}.{m % 60:02}', f'{m // 60}{m % 60:02}', f'{m // 60 - 12}:{m % 60:02}pm', f'{m // 60 - 12}.{m % 60:02}pm', f'{m // 60 - 12}:{m % 60:02}', f'{m // 60 - 12}.{m % 60:02}']}
    return [len(boats_out), sum(well for _, well in boats_out), len(rings), {'set': friends}, clock(at), clock(heard)]


# ---------- question 5: a hire car and its rides ----------
def rides(spec):
    week, full = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], dict(Mon='Monday', Tue='Tuesday', Wed='Wednesday', Thu='Thursday', Fri='Friday')
    moves = sorted((week.index(d) * 1440 + b, week.index(d) * 1440 + a, where) for d, a, b, where in spec['rides'])

    def stands(rides, t):                                             # where the car is at a minute of the week
        place = None
        for came, went, where in rides:
            if went <= t < came:
                return 'on the road'
            if came <= t:
                place = where
        return place
    days = max(m[0] for m in moves) // 1440 + 1
    nights = [stands(moves, d * 1440 + 1439) for d in range(days)]
    home = max(set(nights), key=nights.count)
    assert nights.count(home) * 2 > days
    evenings = []
    for d in range(days):
        seen = [stands(moves, d * 1440 + m) for m in range(900, 1440)]
        first = seen.index(home) if home in seen else None
        if first is not None and any(x != home for x in seen[first:]):
            back = max(i for i, x in enumerate(seen) if x != home) + 1
            evenings.append((d, 900 + back))
    assert len(evenings) == 1
    d, t = evenings[0]
    gone = []
    for cut in spec['cuts']:                                          # what is left on the screen after this?
        m = re.fullmatch(r'all rides (to|of) (.+) are deleted', cut)
        left = [r for r in spec['rides'] if not m or (r[3] != m[2] if m[1] == 'to' else full[r[0]] != m[2])]
        if home not in [r[3] for r in left]:
            gone.append(cut)
    assert len(gone) == 1, gone
    return [home, full[week[d]], {'text': [f'{t // 60}:{t % 60:02}', f'{t // 60}.{t % 60:02}', f'{t // 60}{t % 60:02}', f'{t // 60 - 12}:{t % 60:02}pm', f'{t // 60 - 12}.{t % 60:02}pm', f'{t // 60 - 12}:{t % 60:02}', f'{t // 60 - 12}.{t % 60:02}']}, gone[0]]


# ---------- question 6: a sign and its reason, read as words ----------
NAMES = {'NO SWEETS': r'\bsweet\b', 'NO HIGH HEELS': r'\bhigh heels\b', 'NO RADIOS': r'\bradio\b', 'NO GLASS BOTTLES': r'\bglass bottle\b', 'NO CANDLES': r'\bcandle\b'}
HARM = {'NO SWEETS': r'\bcrackles\b', 'NO HIGH HEELS': r'\bsteel points?\b|\bthin as a pencil\b', 'NO RADIOS': r'\bfor everybody\b|\bbarks\b', 'NO GLASS BOTTLES': r'\bglass\b|\bchina\b', 'NO CANDLES': r'\bflame\b|\bburn'}
WORDS = {  # what each new sign keeps out, as words in the name of a thing
    'Nothing to eat': r'\bcrisps\b|\bsweet\b|\bbanana\b', 'No sweets and no crisps': r'\bsweet\b|\bcrisps\b', 'No sweets and no coats': r'\bsweet\b|\b\w*coat\b',
    'Nothing for the feet': r'\bshoes\b', 'No high heels and no sticks': r'\bhigh heels\b|\bstick\b', 'No high heels and no bags': r'\bhigh heels\b|\bbag\b',
    'Nothing that plays songs': r'\bplays songs\b', 'No radios and no toys': r'\bradio\b|\btoy\b', 'No radios and no books': r'\bradio\b|\bbook\b',
    'Nothing that is made of glass': r'\bglass\b', 'No glass bottles and no glass jars': r'\bglass (bottle|jar)\b', 'No bottles, no cups and no plates': r'\b(bottle|cup|plate)\b',
    'Nothing that runs on gas': r'\bgas\b', 'No candles and no lamps': r'\bcandle\b|\blamp\b', 'No candles and no sticks': r'\bcandle\b|\bstick\b',
    'Nothing that crackles': HARM['NO SWEETS'], 'Nothing with small hard points': HARM['NO HIGH HEELS'], 'Nothing that others can hear': HARM['NO RADIOS'],
    'Nothing that breaks into sharp bits': HARM['NO GLASS BOTTLES'], 'Nothing with a flame': HARM['NO CANDLES']}


def sign(spec):
    out, harm = [], []
    for thing in spec['things']:
        harm.append(bool(re.search(HARM[spec['sign']], thing)))
        out += ['no' if re.search(NAMES[spec['sign']], thing) else 'yes', 'no' if harm[-1] else 'yes']
    right = [s for s in spec['signs'] if [bool(re.search(WORDS[s], t)) for t in spec['things']] == harm]
    assert len(right) == 1, (spec, right)
    return out + right


# ---------- question 7: copies with an old lock ----------
def secret(spec):
    now, opens = spec['now'], spec['opens']

    def read_too_early(made, known, lock_holds=False):                # year by year: in how many years can the copy be read while it is still secret?
        return sum(1 for year in range(made, known) if year >= opens and not lock_holds)
    early = [read_too_early(now, k) if isinstance(k, int) else 0 for k in spec['known']]
    danger = [x for x, n in zip('ABCD', early) if n]
    first = next(y for y in itertools.count(now) if read_too_early(y, y + spec['years']))
    lists = sum(1 for y in range(now, opens + 50) if read_too_early(y, y + spec['years'], y >= spec['lock']))
    return [{'set': danger}, max(early), first, lists]


KINDS = {'A4.4.2/often': often, 'A4.4.2/strip': strip, 'A4.4.2/cover': cover, 'A4.4.2/alarm': alarm, 'A4.4.2/rides': rides, 'A4.4.2/sign': sign, 'A4.4.2/secret': secret}
