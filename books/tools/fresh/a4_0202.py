"""The answers to the fresh questions of unit A4.2.2 (site/fresh/a4-0202.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Counts are turned back into single cases, and every mistake is counted case by
case. A wrapper is followed through the printed table of sets. The sets of a program that tries them all are listed, not
worked out with a power of two. The logs are read line by line, as a learner reads them."""
import collections
import itertools
import re
from decimal import Decimal


def mistakes(cases):
    """cases: (what the rule sees, what it was). Each group gets its most frequent word; the others are mistakes."""
    groups = collections.defaultdict(list)
    for seen, was in cases:
        groups[seen].append(was)
    return sum(len(g) - collections.Counter(g).most_common(1)[0][1] for g in groups.values())


# ---------- question 1: the best cut through two columns ----------
def cut(spec):
    out, found = [], dict((name, n) for name, n in spec['others'])
    for table in spec['tables']:
        cases = [(v, word) for word, row in zip(spec['two'], table['rows']) for v, n in zip(table['values'], row) for _ in range(n)]
        assert {v for v, _ in cases} == set(table['values']), table      # each value has a case, so two cuts are never the same
        tried = {c: mistakes([(v >= c, w) for v, w in cases]) for c in table['values'][1:]}
        low = min(tried.values())
        best = [c for c, n in tried.items() if n == low]
        assert len(best) == 1, tried
        says = [collections.Counter(w for v, w in cases if (v >= best[0]) == side).most_common() for side in (False, True)]
        assert all(len(s) == 2 and s[0][1] > s[1][1] for s in says) and says[0][0][0] != says[1][0][0], says      # two sides, two words, and no side is half and half
        out += [best[0], low]
        found[table['id']] = low
    order = sorted(found.values())
    assert set(found) == set(spec['cols']) and order[1] < order[2], found
    pair = ' and '.join(c for c in spec['cols'] if found[c] <= order[1])
    assert pair in spec['options'] and len(set(spec['options'])) == 5, spec['options']
    return out + [pair]


# ---------- question 2: a wrapper, followed through the printed table ----------
def rounds(spec):
    table = {frozenset(name): int(n) for line in spec['table'] for name, n in re.findall(r'([A-D]+) (\d+)', line)}
    assert len(table) == 15
    have, now, path, models = frozenset(), None, [], 0
    for number in itertools.count(1):
        tries = {c: table[have | {c}] for c in sorted(set('ABCD') - have)}
        models += len(tries)
        take = min(tries, key=lambda c: (tries[c], c))
        path.append((take, tries[take]))
        if now is not None and tries[take] >= now:
            break
        have, now = have | {take}, tries[take]
        assert len(have) < 4, path      # the last round always shows that nothing gets better
    return [path[0][0], path[1][1], number, {'set': sorted(have)}, models]


# ---------- question 4: which new column can come in. What is known at the moment, read from the words once more ----------
KNOWN = {
    'when the swimmer gets into the water': ['age of the swimmer', 'wind at the start', 'swims that this person has done before'],
    'when the twig goes into the glass': ['month of the cut', 'thickness of the twig', 'warmth of the room'],
    'when the pot goes on': ['warmth of the air', 'width of the mirror', 'sky with clouds'],
    'in the evening, when the trap is set': ['in the last seven nights', 'outside in this evening', 'since the trap came'],
    'when the person begins to wait': ['people who wait together', 'counted last year', 'bags beside the road'],
    'in the morning, when the knot is tied': ['on the plan for this day', 'rain outside', 'pairs of holes'],
    'on the day when the string goes on': ['what the string is made of', 'age of the cello', 'that broke last year'],
    'when only one piece is left': ['kind of cake', 'hour of the day', 'since the cake was cut'],
    'when they are put there': ['pages of newspaper', 'window of the room', 'what the shoes are made of'],
    'when the rain stops': ['warmth of the road', 'wind in km/h', 'what the road is made of'],
}
LATER = ['had on the way', 'on the other side', 'rests on the way', 'until the first root came', 'after a month', 'that fell off', 'began to boil', 'was burnt', 'began to eat', 'mice in it', 'left in the morning',
         'the first mouse came', 'car that stopped', 'before one stopped', 'the driver said', 'until the knot came open', 'when it came open', 'tied again on this day', 'when it broke', 'next new string', 'was used in',
         'in the end', 'somebody said', 'on the next morning', 'after one hour', 'when they were dry', 'put them on again', 'before it was gone', 'the road was dry', 'one hour later']
WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']


UNITS = {'kilometres': ('length', 1000000), 'metres': ('length', 1000), 'centimetres': ('length', 10), 'cm': ('length', 10), 'mm': ('length', 1), 'kilograms': ('weight', 1000), 'grams': ('weight', 1),
         'weeks': ('time', 10080), 'days': ('time', 1440), 'hours': ('time', 60), 'minutes': ('time', 1), 'dollars': ('money', 100), 'cents': ('money', 1)}


def same_thing(name, new, base, old):
    """Does the new column really hold the same thing in another unit, as its words say: 7 kilometres and 7,000 metres?"""
    if 'day of the week' in base:
        return 'number of the day' in name and [WEEK.index(v) + 1 for v in old] == new
    a, b = [Decimal(str(v)) for v in old], [Decimal(str(v)) for v in new]
    if 'hour of the day' in base:
        return 'until midnight' in name and all(x + y == 24 for x, y in zip(a, b))
    (word, (kind, many)), (word2, (kind2, many2)) = [next((w, UNITS[w]) for w in re.findall('[a-z]+', text) if w in UNITS) for text in (base, name)]
    return kind == kind2 and base.replace(word, '') == name.replace(word2, '') and all(x * many == y * many2 for x, y in zip(a, b))


def told_by(new, old):
    """Can each value of the new column be worked out from the old one: times one number, or 24 less, or the number of the day?"""
    if all(isinstance(v, str) for v in old):
        return [WEEK.index(v) + 1 if v in WEEK else None for v in old] == new
    if any(isinstance(v, str) for v in new):
        return False
    a, b = [Decimal(str(v)) for v in old], [Decimal(str(v)) for v in new]
    return all(x * b[0] == y * a[0] for x, y in zip(a, b)) or all(x + y == 24 for x, y in zip(a, b))


def more(spec):
    out = []
    for _, old in spec['base']:
        assert len(set(old)) > 1, old
    for name, rows in spec['four']:
        now = [w for w in KNOWN[spec['when']] if w in name]
        later = [w for w in LATER if w in name]
        same = len(set(rows)) == 1
        by = [(words, old) for words, old in spec['base'] if told_by(rows, old)]
        told = bool(by)
        assert not by or (len(by) == 1 and same_thing(name, rows, *by[0])), (name, rows, by)
        assert len(rows) == 3 and [bool(now), bool(later), same, told].count(True) == 1, (name, rows, now, later, same, told)
        out.append('can' if now else 'cannot: known too late' if later else 'cannot: the same in every row' if same else 'cannot: another column says it')
    assert out.count('can') >= 1 and len({name for name, _ in spec['four']}) == 4
    return out


# ---------- question 6: a bill, and back to the columns ----------
def sets_of(columns):
    return sum(1 for size in range(1, columns + 1) for _ in itertools.combinations(range(columns), size))


def back(spec):
    first, out = spec['first'], []
    built = re.search(r'built (\d+) models', first)
    price = re.search(r'cost \$(\d+\.\d\d), at (\d+) cents', first)
    models = int(built.group(1)) if built else Decimal(price.group(1)) * 100 / int(price.group(2))
    assert models == int(models)
    given = re.search(r'choose from (\d+) columns', first), re.search(r'after round (\d+)', first)
    fits = []
    for columns in range(1, 40):
        left, done = columns, 0
        for number in range(1, columns + 1):
            done, left = done + left, left - 1
            if done == models and (not given[0] or int(given[0].group(1)) == columns) and (not given[1] or int(given[1].group(1)) == number):
                fits.append((columns, number))
    assert len(fits) == 1 and fits[0][1] < fits[0][0], (first, fits)
    out = [fits[0][1 if given[0] else 0], fits[0][1] - 1]
    second = [c for c in range(1, 11) if sets_of(c) == spec['second']]
    assert len(second) == 1
    return out + [sets_of(second[0] + 1) if spec['more'] else second[0]]


# ---------- question 7: four signs ----------
def pair(spec):
    rows = spec['rows']
    yes = {i for i, (_, was) in enumerate(rows) if was}
    there = {c: {i for i, (signs, _) in enumerate(rows) if signs['ABCD'.index(c)]} for c in 'ABCD'}
    bad = {cs: len(set().union(*(there[c] for c in cs)) ^ yes) for n in (1, 2) for cs in itertools.combinations('ABCD', n)}
    one = [bad[c, ] for c in 'ABCD']
    rank = sorted('ABCD', key=lambda c: one['ABCD'.index(c)])
    assert one['ABCD'.index(rank[1])] < one['ABCD'.index(rank[2])], one
    a, b = sorted(rank[:2])
    pairs = {cs: n for cs, n in bad.items() if len(cs) == 2}
    low = [cs for cs, n in pairs.items() if n == min(pairs.values())]
    assert len(low) == 1, pairs
    truth = [there[a] <= there[b] or there[b] <= there[a], bool((there[a] - there[b]) & yes) and bool((there[b] - there[a]) & yes), bool((there[a] & there[b]) - yes)]
    assert truth.count(True) == 1 and truth[0] == (low[0] != (a, b)), (truth, pairs)
    first = [re.match(r, s) for r, s in zip(('One of them is there only', 'Each of them is there in a row with “yes”', 'Both of them are there in a row with “no”'), spec['statements'])]
    assert all(first)
    return one + [f'{a} and {b}', pairs[a, b], ' and '.join(low[0]), pairs[low[0]], spec['statements'][truth.index(True)]]


# ---------- question 8: three logs ----------
def log(spec):
    way, models, can_go = [], [], None
    for name, lines in spec['logs']:
        words = [re.split(r'[\s,+]+', line.strip()) for line in lines]
        learns = [w for w in words if w[0] == 'learn']
        columns = [w[1] for w in words if w[0] == 'score'] or [w[2] for w in words if w[0] in ('weight', 'question')]
        if words[0][0] == 'score':
            way.append('filter')
            keep = [w for w in words if w[0] == 'keep'][0][1:]
            score = {w[1]: float(w[2]) for w in words if w[0] == 'score'}
            assert min(score[c] for c in keep) > max([v for c, v in score.items() if c not in keep] or [0]) and learns == [['learn', *keep]], lines
        elif len(learns) > 1:
            way.append('wrapper')
            keep = [w for w in words if w[0] == 'keep'][0][1:]
            made = {frozenset(w[1:-1]): int(w[-1]) for w in learns}
            columns = list(dict.fromkeys(c for w in learns for c in w[1:-1]))
            have, now = frozenset(), None      # the log really is one of a wrapper that goes round by round
            tried = 0
            while len(have) < len(columns):
                tries = {c: made[have | {c}] for c in columns if c not in have}
                tried += len(tries)
                take = min(tries, key=tries.get)
                assert list(tries.values()).count(tries[take]) == 1
                if now is not None and tries[take] >= now:
                    break
                have, now = have | {take}, tries[take]
            assert have == set(keep) and tried == len(learns) == len(made), lines
        else:
            way.append('embedded')
            if words[1][0] == 'weight':
                assert words[0] == ['learn', 'all', 'four', 'columns'] and len(columns) == 4, lines
                keep = [w[2] for w in words[1:] if float(w[3]) != 0]
            else:      # a tree: the first line names all its columns, and its questions ask about some of them
                keep, columns = list(dict.fromkeys(columns)), words[0][1:]
                assert len(columns) == 4 and set(keep) < set(columns), lines
        models.append(len(learns))
        if name == spec['target']:
            can_go = [c for c in columns if c not in keep]
    return way + models + [{'set': can_go}]


# ---------- question 9: two columns, or one new one ----------
def together(spec):
    cases = [(a, b, was) for a, b, yes, no in spec['rows'] for was, n in (('yes', yes), ('no', no)) for _ in range(n)]
    alone = [mistakes([(c[i], c[2]) for c in cases]) for i in (0, 1)]
    third, left = spec['third']
    scores = dict(zip(spec['cols'] + [third], alone + [left]))
    assert sorted(scores.values())[0] < sorted(scores.values())[1], scores
    new = ['yes' if a == b else 'no' for a, b, _, _ in spec['rows']]
    return [alone[0], alone[1], min(scores, key=scores.get)] + new + [mistakes([(c[0] == c[1], c[2]) for c in cases])]


KINDS = {'A4.2.2/cut': cut, 'A4.2.2/rounds': rounds, 'A4.2.2/more': more, 'A4.2.2/back': back, 'A4.2.2/pair': pair, 'A4.2.2/log': log, 'A4.2.2/together': together}
