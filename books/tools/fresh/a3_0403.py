"""The answers to the fresh questions of unit A3.4.3 (site/fresh/a3-0403.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). A cube is a table of SQLite, and its sums come from GROUP BY. Each line of SQL
that is offered is put into a query at each place that is offered, and the query is run: one line at one place may give
the right rows, and no other. A rule is counted over sets of pools, and one more pool is laid beside them to see which one
breaks it. The receipts of a shop are written out one by one, and each sentence about them is counted. A hidden number is
found by trying every number that the team could have."""
import itertools
import re
import sqlite3
from fractions import Fraction


def near(top, of):
    """A percentage: the whole number, or else every number from the one that is cut off to the one that is rounded."""
    exact = Fraction(100 * top, of)
    low = int(exact)
    return low if exact == low else {'range': [low, low + 1 if exact - low >= Fraction(1, 2) else low + 0.5]}


def one(found):
    assert len(found) == 1, found
    return found[0]


# ---------- question 1: one side of a small cube is added up ----------
def roll(spec):
    kinds = ['folding', 'long', 'golf']
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Sold (month TEXT, kind TEXT, city TEXT, boxes INTEGER)')
    for month, page in zip(spec['months'], spec['cell']):
        for kind, row in zip(kinds, page):
            db.executemany('INSERT INTO Sold VALUES (?, ?, ?, ?)', [(month, kind, city, n) for city, n in zip(spec['cities'], row)])
    values = {'kind': kinds, 'city': spec['cities'], 'month': spec['months']}
    down, across = {'city': ('kind', 'month'), 'month': ('kind', 'city'), 'kind': ('city', 'month')}[spec['away']]
    sums = {(a, b): n for a, b, n in db.execute(f'SELECT {down}, {across}, SUM(boxes) FROM Sold GROUP BY {down}, {across}')}
    out = [sums[a, b] for a in values[down] for b in values[across]]
    if 'best' in spec['ask']:
        first, second = db.execute('SELECT kind, SUM(boxes) FROM Sold WHERE city = ? GROUP BY kind ORDER BY 2 DESC LIMIT 2', [spec['ask']['best']])
        assert first[1] > second[1]
        return out + [first[0]]
    cut = spec['ask']['cut']
    marks = [', '.join('?' * len(part)) for part in cut]
    return out + [db.execute('SELECT SUM(boxes) FROM Sold WHERE kind IN ({}) AND city IN ({}) AND month IN ({})'.format(*marks), sum(cut, [])).fetchone()[0]]


# ---------- question 2: wishes, moves, and lines of SQL ----------
def move(wish, sides):
    """Which move grants a wish. A wish that asks for less names values: of one side, or of all three."""
    words = set(re.findall(r'\w+', wish))
    named = [col for col, values in sides if words & set(values)]
    if 'how many of them' in wish:
        return 'drill-down'
    if 'rows' in words or 'down the side' in wish:
        return 'pivot'
    if 'whole' in words:
        return 'roll-up'
    return {1: 'slice', 3: 'dice'}[len(named)]


def wish(spec):
    names = [col for col, _ in spec['sides']]
    what, table = spec['sum'], spec['cube']
    db = sqlite3.connect(':memory:')
    db.execute(f"CREATE TABLE {table} ({', '.join(n + ' TEXT' for n in names)}, {what} INTEGER)")
    line = spec['line']
    # numbers that differ from row to row. Some single rows are larger than the limit, and some sums are smaller
    limit = line.get('more', 300)
    rows = [cell + ((i * 7 % 5) * limit // (3 if i % 11 else 1) + i,) for i, cell in enumerate(itertools.product(*[values for _, values in spec['sides']]))]
    if 'more' in line:    # one value of the side stays under the limit
        at, quiet = names.index(line['by']), dict(map(tuple, spec['sides']))[line['by']][0]
        rows = [row[:3] + (1 if row[at] == quiet else row[3],) for row in rows]
    db.executemany(f'INSERT INTO {table} VALUES (?, ?, ?, ?)', rows)
    count = len(db.execute(f"SELECT SUM({what}) FROM {table} GROUP BY {', '.join(spec['groups'])}").fetchall())

    def sums(by, which):
        return {v: sum(r[3] for r in rows if r[by] == v and which(r)) for v in {r[by] for r in rows if which(r)}}
    if 'more' in line:
        by = names.index(line['by'])
        aim = {v: n for v, n in sums(by, lambda r: True).items() if n > line['more']}
        assert 0 < len(aim) < len(sums(by, lambda r: True))
        offered = [f"HAVING SUM({what}) > {line['more']}", f"WHERE SUM({what}) > {line['more']}", f"WHERE {what} > {line['more']}", f"GROUP BY SUM({what}) > {line['more']}"]
    else:
        col, value = line['only']
        by = (names.index(col) + 1) % 3
        aim = sums(by, lambda r: r[names.index(col)] == value)
        offered = [f"WHERE {col} = '{value}'", f"WHERE {value} = '{col}'", f"SELECT {col} = '{value}'", f"GROUP BY {col} = '{value}'"]
    good = []
    for extra in offered:
        for place, under in enumerate(['SELECT', 'FROM', 'GROUP BY']):
            query = [f'SELECT {names[by]}, SUM({what})', f'FROM {table}', f'GROUP BY {names[by]}']
            query.insert(place + 1, extra)
            try:
                if dict(db.execute('\n'.join(query)).fetchall()) == aim:
                    good.append([extra, 'right under ' + under])
            except (sqlite3.Error, ValueError):
                pass
    return [move(w, spec['sides']) for w in spec['wishes']] + [{'set': spec['groups']}, count] + one(good)


# ---------- question 5: a rule from ten cases, and one case more ----------
def rule(spec):
    pools = [frozenset(p.split(', ')) for p in spec['pools']]

    def both_of(first, second, seen):
        have = [p for p in seen if first in p]
        return len([p for p in have if second in p]), len(have)
    x, y = spec['rule']
    u, v = spec['other']
    out = []
    both, have = both_of(x, y, pools)
    out += [both, len(pools), near(both, len(pools)), both, have, near(both, have)]
    both, have = both_of(x, y, pools + [frozenset(spec['more'].split(', '))])
    out += [both, have, near(both, have)]
    sure, all_u = both_of(u, v, pools)
    assert sure == all_u
    a = {n: ('an ' if n[0] in 'aeiou' else 'a ') + n for n in (u, v)}
    if spec['ask'] == 0:
        return out + [sure, f'so far, each pool with {a[u]} had {a[v]} too']
    if spec['ask'] == 1:
        new = {f'a pool with {a[u]} and no {v}': {u}, f'a pool with {a[v]} and no {u}': {v}, f'a pool with {a[u]} and {a[v]}': {u, v}, 'a pool with neither of them': set()}
        return out + [sure, one([say for say, pool in new.items() if Fraction(*both_of(u, v, pools + [pool])) < 1])]
    turned, all_v = both_of(v, u, pools)
    return out + [sure, all_v, turned]


# ---------- question 6: a sign, and what its number has to be compared with ----------
def base(spec):
    X, Y = spec['goods']
    receipts = [{X, Y}] * spec['both'] + [{X}] * (spec['x'] - spec['both']) + [{Y}] * (spec['y'] - spec['both'])
    receipts += [set()] * (spec['n'] - len(receipts))

    def share(what, among):
        return Fraction(100 * len([r for r in among if what <= r]), len(among))
    with_x = [r for r in receipts if X in r]
    said = int(re.search(r'(\d+)%', spec['sign']).group(1))
    usual, here = share({Y}, receipts), share({Y}, with_x)
    assert here == said and usual.denominator == 1
    how = 'as often as' if here == usual else 'more often than' if here > usual else 'less often than'
    true = {f'Of 100 receipts with {X}, {said} have {Y} too.': share({Y}, with_x) == said,
            f'Of 100 receipts with {Y}, {said} have {X} too.': share({X}, [r for r in receipts if Y in r]) == said,
            f'Of 100 receipts, {said} have {X} and {Y}.': share({X, Y}, receipts) == said,
            f'Of 100 receipts without {X}, {100 - said} have {Y}.': share({Y}, [r for r in receipts if X not in r]) == 100 - said}
    # a receipt knows no wish and no reason, and a share below 100 is not "always"
    return [int(usual), how + ' on all receipts', abs(int(here - usual)), one([w for w in ('want', 'make', 'always') if w in spec['sign'].split()]), one([say for say, ok in true.items() if ok])]


# ---------- question 7: six jobs, and the technique for each ----------
CUES = [
    ('classification', r'\bmark(ed)?\b'),                                                     # every old row has its mark
    ('anomaly detection', r'Which one\?$|not look like|is not like|did it not|fits? no other'),   # the one that is not like the rest
    ('regression', r'^(For how much|How) '),                                                   # a number
    ('clustering', r'[Nn]obody has|no book|no name|no such groups|\balike\b|other groups than'),   # groups without names
    ('sequential patterns', r'\bfirst\b|one after (the other|another)'),                         # an order
    ('association rules', r'\bsame\b|\btogether\b|^What else'),                                # no order
]


def job(spec):
    out = []
    for asked, chosen in spec['jobs']:
        right = next(way for way, cue in CUES if re.search(cue, asked))
        out.append('it can' if chosen == right else 'cannot: ' + right)
    return out


# ---------- question 8: reports from an app, and how many people have it ----------
def rate(spec):
    of100 = {name: Fraction(reports * 100, phones) for name, phones, reports in spec['rows']}
    most = max(spec['rows'], key=lambda row: row[2])[0]
    last = [
        'Nothing yet. Perhaps nobody there has the app.',
        'those where nobody with the app ' + {'nests': 'walks past', 'hares': 'is out at dusk', 'fallen trees': 'walks'}[spec['what']],
        'both of them',
        'more reports, and about the same number from 100 phones',
    ][spec['ask']]
    assert all(n.denominator == 1 for n in of100.values())
    return [int(n) for n in of100.values()] + [most, max(of100, key=of100.get), last]


# ---------- question 9: a number that is hidden, and what the sums still tell ----------
def hidden(spec):
    _, size = spec['small']
    people, yes = spec['all']
    teams = {n: (p, y) for n, p, y in spec['rows']}
    assert size + sum(p for p, _ in teams.values()) == people
    x = one([n for n in range(size + 1) if n + sum(y for _, y in teams.values()) == yes])
    # one person of the team, each way that the yeses can be shared out
    one_person = {who[0] for who in itertools.permutations([True] * x + [False] * (size - x))}
    tells = 'yes, for certain' if one_person == {True} else 'no, for certain' if one_person == {False} else 'it may be so, or not'
    # now two numbers are hidden: which pairs could they be?
    seen = sum(y for n, (_, y) in teams.items() if n != spec['second'])
    pairs = [(a, b) for a in range(size + 1) for b in range(teams[spec['second']][0] + 1) if a + b + seen == yes]
    small = [a for a, _ in pairs]
    friend = teams[spec['friend']]
    return [x, tells, one(list({a + b for a, b in pairs})), min(small), max(small), size + friend[0], x + friend[1]]


KINDS = {'A3.4.3/roll': roll, 'A3.4.3/wish': wish, 'A3.4.3/rule': rule, 'A3.4.3/base': base, 'A3.4.3/job': job, 'A3.4.3/rate': rate, 'A3.4.3/hidden': hidden}
