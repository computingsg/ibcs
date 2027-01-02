"""The answers to the fresh questions of unit A4.4.1 (site/fresh/a4-0401.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Every thing that comes in goes past the machine one by one, and every tenth of
each sort gets the wrong word. What people tell is read with the help of a list that stands only here. For a yes, one number
after the other is tried. The lines for a box are put to the test one after the other, and one alone may pass."""
import re
from collections import Counter
from fractions import Fraction
from itertools import combinations


# ---------- question 1: each thing goes past the machine ----------
def rare(spec):
    def day(how_many, real):
        said = Counter()
        for i in range(1, how_many + 1):
            is_one = i <= real
            place = i if is_one else i - real                                                # counted within its own sort
            right = place % 10 != 0
            said['called' if is_one == right else 'not called', is_one] += 1
        return said['called', True], said['called', False]

    def of_ten(good, bad):
        share = Fraction(10 * bad, good + bad)
        nearest = min(range(11), key=lambda k: abs(k - share))
        assert abs(share - nearest) < Fraction(1, 3), 'this answer hangs on a rounding'
        return nearest
    days = [day(spec['all'], real) for real in spec['real']]
    third = day(spec['all'], {'none': 0, 'half': spec['all'] // 2, 'all': spec['all']}[spec['third']])
    last = day(spec['tenfold'], spec['real'][spec['like']])
    assert spec['tenfold'] == 10 * spec['all'] and spec['real'][spec['like']] == min(spec['real'])
    return [x for good, bad in days for x in (good, bad, good + bad)] + [of_ten(*d) for d in days] + [sum(third), of_ten(*third)] + list(last)


# ---------- question 2: what was said, and what was so ----------
# the machine has two words, 0 and 1. For each thing that people tell: which word it must have said, and which was true
TOLD = {
    'would have held a lorry': (0, 1), 'A class has to stay at school': (0, 1), 'as he is allowed to, and it breaks': (1, 0), 'Two skaters start at nine': (1, 0),
    'At noon it breaks by itself': (0, 0), 'full of skaters all day': (1, 1),
    'comes to seat 4': (0, 1), 'Thirty people wait': (0, 1), 'holds on to her father': (1, 0), 'rides through the loop': (1, 0), 'closes the belt at seat 9': (0, 0), 'All the way each belt is closed': (1, 1),
    'two nurses come late': (0, 1), 'A bus waits for an hour': (0, 1), 'a van drives into a stone': (1, 0), 'A woman on a motorbike': (1, 0), 'workers take six stones away': (0, 0), 'It was a windy night': (1, 1),
    'hot coffee runs over': (0, 1), 'A car brakes for a bush': (0, 1), 'a deer runs into its door': (1, 0), 'pulls the wheel round': (1, 0), 'a deer walks across': (0, 0), 'drives past a bush and does not brake': (1, 1),
    'A cook throws a whole basket away': (0, 1), 'leaves the best mushrooms': (0, 1), 'brought to hospital': (1, 0), 'is ill for a week': (1, 0), 'does not take a mushroom': (0, 0), 'fry their mushrooms': (1, 1),
    'A piece without one bone': (0, 1), 'have gone to the cats': (0, 1), 'a bone in his throat': (1, 0), 'A cook finds a bone': (1, 0), 'A piece with two bones': (0, 0), 'finds no bone': (1, 1),
    'Four hundred people sit': (0, 1), 'for a plastic bag': (0, 1), 'hits a car on the rails': (1, 0), 'leaps out of her car': (1, 0), 'a tractor pulls a car': (0, 0), 'The rails are free': (1, 1),
    'all night for nobody': (0, 1), 'A guard has to drive': (0, 1), 'in the cold until the morning': (1, 0), 'Behind him the door locks itself': (1, 0), 'a little later a worker comes out': (0, 0), 'Everybody has gone home': (1, 1),
}


def mistake(said, true):
    return 'no mistake' if said == true else 'mistake A' if said == 0 else 'mistake B'


def hurt(spec):
    out = []
    for told in spec['rows']:
        known = [pair for words, pair in TOLD.items() if words in told]
        assert len(known) == 1, told
        out.append(mistake(*known[0]))
    assert 'mistake A' in out and 'mistake B' in out
    # ten things of each sort, with what the machine feels: from 1, surely the second word, to 10, surely the first. It says the first from a limit on
    feels = [(true, f) for true, run in ((0, range(4, 11)), (1, range(1, 8))) for f in run]
    count = lambda limit: Counter(mistake(0 if f >= limit else 1, true) for true, f in feels)
    before, after = count(6), count({'careful': 8, 'eager': 4}[spec['more']])
    rarer = [m for m in ('mistake A', 'mistake B') if after[m] < before[m]]
    commoner = [m for m in ('mistake A', 'mistake B') if after[m] > before[m]]
    assert len(rarer) == len(commoner) == 1
    word = spec['says'].index(spec['box'])
    year = Counter(mistake(word, 0 if i < spec['few'] else 1) for i in range(spec['n']))
    return out + rarer + commoner + [year['no mistake'], year['mistake A'], year['mistake B']]


# ---------- question 4: the lines of a reason ----------
def why(spec):
    each = [Fraction(p, n) for p, n in zip(spec['points'], spec['has'])]
    theirs = [Fraction(p, n) for p, n in zip(spec['otherPoints'], spec['other'])]
    assert all(x.denominator == 1 for x in each + theirs)
    wrong = [i for i, (a, b) in enumerate(zip(spec['has'], spec['papers'])) if a != b]
    unlike = [i for i, (a, b) in enumerate(zip(each, theirs)) if a != b]
    assert len(wrong) == len(unlike) == 1 and sum(spec['points']) < spec['yes'] <= sum(spec['otherPoints'])
    points = lambda have: int(sum(a * b for a, b in zip(have, each)))
    line, n = spec['lines'].index(spec['more']), 0
    while points([n if i == line else x for i, x in enumerate(spec['papers'])]) < spec['yes']:
        n += 1
    now = points(spec['papers'])
    return ['answer %d' % (3 - spec['bare']), spec['lines'][wrong[0]], now, 'yes' if now >= spec['yes'] else 'no', n, spec['lines'][unlike[0]]]


# ---------- question 5: a week, one thing after the other ----------
def learned(spec):
    week = [(kind, word) for kind, row in zip(spec['kinds'], spec['rows']) for word, n in zip(spec['words'], row) for _ in range(n)]
    right = lambda things: sum(kind == word for kind, word in things)
    of = lambda kind: [x for x in week if x[0] == kind]
    for word in spec['words']:
        assert 100 * right(of(word)) == 95 * len(of(word))
    strange = [kind for kind in spec['kinds'] if kind not in spec['words']]

    def holds(line):
        """Is this line for the box true?"""
        m = re.fullmatch(r'Right fewer than (\d+) times in 100, .*', line)
        if m:
            return 100 * right(week) < int(m[1]) * len(week)
        m = re.fullmatch(r'Right 95 times in 100, with (.*)\.', line)
        if m:
            return all(100 * right(of(kind)) >= 95 * len(of(kind)) for kind in re.split(r', | and ', m[1]))
        m = re.fullmatch(r'Wrong every time with (.*) and (.*)\.', line)
        if m:
            return right(of(m[1])) + right(of(m[2])) == 0
        if re.fullmatch(r'Right 95 times in 100, (at|in) this \w+\.', line):
            return 100 * right(week) >= 95 * len(week)
        m = re.fullmatch(r'When it says “(.*)”, it is right 95 times in 100\.', line)
        if m:
            said = [x for x in week if x[1] == m[1]]
            return 100 * right(said) >= 95 * len(said)
        m = re.fullmatch(r'Right every second time with (.*)\.', line)
        if m:
            return 2 * right(of(m[1])) == len(of(m[1]))
        m = re.fullmatch(r'Right every time with (.*)\.', line)
        assert m, line
        return right(of(m[1])) == len(of(m[1]))
    true = [i for i, line in enumerate(spec['lines']) if holds(line)]
    never = [word for word in spec['can'] if all(said != word for _, said in week)]
    assert len(true) == len(never) == 1 and never[0] in strange
    said = [x for x in week if x[1] == spec['ask']]
    more = [(kind, kind if kind == spec['more'] and i % 20 else 'another word') if kind == spec['more'] else (kind, word)
            for i, (kind, word) in enumerate([x for x in week if x[0] == spec['more']] + [x for x in week if x[0] != spec['more']])]
    return [len(said), len(said) - right(said), never[0], sum(kind in strange for kind, _ in week), right(week), len(week), 'line %d' % (true[0] + 1), right(more)]


# ---------- question 7: eight customers and a rule ----------
def column(spec):
    each, extra, limit = spec['rule']
    first = spec['first']
    people = {i: dict(zip(spec['heads'], row)) for i, row in enumerate(spec['rows'], 1)}
    group = spec['heads'][1]
    late = {i: sum(each for _ in range(p['late'])) for i, p in people.items()}
    score = {i: late[i] + (extra if p[group] == first[0] else 0) for i, p in people.items()}
    a, b = spec['twins']
    assert people[a]['late'] == people[b]['late'] and people[a][group] != people[b][group] and (score[a] >= limit) != (score[b] >= limit)
    c, d = spec['equal']
    assert score[c] == score[d] >= limit and late[c] != late[d]
    fits = [sum((p[head] == word) == (p[group] == first[0]) for p in people.values()) for head, word in zip(spec['heads'][2:], first[1:])]
    assert max(fits) >= 7 and 3 <= min(fits) <= 5
    return [score[a], score[b], {'set': [i for i in people if score[i] >= limit]}] + fits + [spec['heads'][2 + fits.index(max(fits))], late[c], late[d], {'set': [i for i in people if late[i] >= limit]}]


# ---------- question 9: does this person know better, and is it shown as real? ----------
def spread(spec):
    knows = ('let the machine make it', 'has read that it is false', 'who made it', 'knows that nothing of it is true', 'knows that it is false')
    believes = ('believes', 'takes it for real', 'thinks that it is real')
    honest = ('“This is false.”', 'as an example of what a machine can make up', '“I was there. It is not true.”', '“Please do not believe this.”')
    names, out = ('disinformation', 'misinformation', 'neither'), []
    for row in spec['rows']:
        sort = [name for name, words in zip(names, (knows, believes, honest)) if any(w in row for w in words)]
        assert len(sort) == 1, row
        assert sort[0] != 'disinformation' or ' real' in row, row
        out += sort
    seen = [sum(n for n, sort in zip(spec['seen'], out) if sort == name) for name in names]

    def longest(posts):
        """The two posts that no other post of the list beats, found by trying every pair."""
        for pair in combinations(posts, 2):
            if all(spec['feed'][i][2] > spec['feed'][j][2] for i in pair for j in posts if j not in pair):
                return {'set': [i + 1 for i in pair]}
    every = range(len(spec['feed']))
    return out + seen[:2] + [longest(every), longest([i for i in every if spec['feed'][i][1] != 'false'])]


# ---------- question 10: pictures, phones, a lamp and photos ----------
def watt(spec):
    used = 0
    for pictures in spec['tries']:
        for _ in range(pictures):
            used += spec['each']
    charges, hours = divmod(used, spec['phone']), divmod(used, spec['lamp'])
    assert charges[1] == hours[1] == 0
    photos = list(zip(spec['photos'], spec['yes'], spec['law']))
    assert all(law for _, yes, law in photos if yes)
    fails = {'goes on until': 'takes more pictures', 'copies': 'nobody was asked', 'more beautiful than the real': 'not the real thing'}
    good = [i for i, way in enumerate(spec['ways'], 1) if not any(w in way for w in fails)]
    assert len(good) == 1 and all(sum(w in way for way in spec['ways']) == 1 for w in fails)
    return [used, charges[0], hours[0], sum(n for n, yes, _ in photos if not yes), sum(n for n, yes, law in photos if law and not yes), 'way %d' % good[0]]


KINDS = {'A4.4.1/rare': rare, 'A4.4.1/hurt': hurt, 'A4.4.1/why': why, 'A4.4.1/learned': learned, 'A4.4.1/column': column, 'A4.4.1/spread': spread, 'A4.4.1/watt': watt}
