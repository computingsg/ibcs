"""The answers to the fresh questions of unit A3.3.4 (site/fresh/a3-0304.js), worked out again.

Nothing here reads the script, which counts in lists. Each function gets the spec of a question, puts its rows into tables of
SQLite and asks them with SQL: a line of the page's query is a query of its own here. Where the question gives only totals, the
numbers behind them are looked for among all that could be: an answer is a number when one is possible, and "cannot" when two are.
The typed queries are written here once more, and counted again without SQL (tools/sql_rows.py)."""
import collections
import operator
import sqlite3
import sys

import printed

sys.path.insert(0, str(printed.books / 'tools'))
from sql_rows import open_db, rows  # noqa: E402

SIGN = {'>': operator.gt, '>=': operator.ge, '<': operator.lt, '<=': operator.le, '=': operator.eq}


def table(con, name, cols, lines):
    con.execute(f'CREATE TABLE {name} ({", ".join(cols)})')
    con.executemany(f'INSERT INTO {name} VALUES ({", ".join("?" * len(cols))})', lines)


def asked(con, query, *values):
    return con.execute(query, values).fetchall()


def one(con, query, *values):
    (row,) = asked(con, query, *values)
    return round(row[0], 2) if isinstance(row[0], float) else row[0]


def words(values):
    return [str(v) for v in values]


# ---------- question 2: what WHERE takes out, and what HAVING takes out ----------
def stations(spec):
    con, by, good = sqlite3.connect(':memory:'), spec['by'], f"state <> '{spec['out']}'"
    table(con, spec['table'], ['id INTEGER PRIMARY KEY', f'{by} TEXT', 'state TEXT'], spec['rows'])
    sign, n = spec['limit']
    shown = dict(asked(con, f"SELECT {by}, COUNT(*) FROM {spec['table']} WHERE {good} GROUP BY {by} HAVING COUNT(*) {sign} {n}"))

    def happens(group):
        before, after = (one(con, f"SELECT COUNT(*) FROM {spec['table']} WHERE {by} = ? AND {test}", group) for test in ('1 = 1', good))
        if group in shown:
            return 'it stands in the answer'
        return 'line 3 takes out all its rows' if not after else f"line 3 takes out {'some rows' if after < before else 'no row'}, and line 5 the group"
    order = [g for g in spec['order'] if g in shown]
    return [one(con, f"SELECT COUNT(*) FROM {spec['table']}"), one(con, f"SELECT COUNT(*) FROM {spec['table']} WHERE {good}"), one(con, f"SELECT COUNT(DISTINCT {by}) FROM {spec['table']} WHERE {good}"), len(shown),
            order, words(shown[g] for g in order), *map(happens, spec['ask'])]


# ---------- question 3: nobody knows, or nobody was there ----------
def empty(spec):
    con, place, x = sqlite3.connect(':memory:'), spec['place'], spec['col']
    table(con, spec['table'], [f"{spec['at']} INTEGER", f'{place} INTEGER', f'{x} INTEGER'], spec['rows'])
    query = f"SELECT COUNT(*), COUNT({x}), AVG({x}), {spec['last']}({x}) FROM {spec['table']} GROUP BY {place} HAVING {place} = ?"

    def line(p):
        (got,) = asked(con, query, p)
        return [round(v, 2) for v in got]
    first = line(1) + line(2)
    whole = one(con, f"SELECT AVG({x}) FROM {spec['table']}")
    half = one(con, f"SELECT AVG(a) FROM (SELECT AVG({x}) AS a FROM {spec['table']} GROUP BY {place})")
    con.execute(f"UPDATE {spec['table']} SET {x} = 0 WHERE {x} IS NULL")
    return first + line(spec['zeros'])[1:] + [whole, half]


# ---------- question 6: a column of the one side, added up after a join ----------
def twice(spec):
    con, P, C, key, g, x = sqlite3.connect(':memory:'), spec['parent'], spec['child'], spec['key'], spec['group'], spec['x']
    table(con, P, [f'{key} INTEGER PRIMARY KEY', f'{g} TEXT', f'{x} INTEGER'], spec['parents'])
    table(con, C, ['id INTEGER PRIMARY KEY', f'{key} INTEGER REFERENCES {P}'], spec['kids'])
    join = f'FROM {P} JOIN {C} ON {C}.{key} = {P}.{key} GROUP BY {g}'
    counts, sums, different = (dict(asked(con, f'SELECT {g}, {what} {join}')) for what in ('COUNT(*)', f'SUM({x})', f'SUM(DISTINCT {x})'))
    real, many, values = (dict(asked(con, f'SELECT {g}, {what} FROM {P} GROUP BY {g}')) for what in (f'SUM({x})', 'COUNT(*)', f'COUNT(DISTINCT {x})'))
    (right,) = [group for group in real if sums[group] == real[group]]
    a, all_a, k, all_k = spec['words']
    partners = [n for (n,) in asked(con, f'SELECT (SELECT COUNT(*) FROM {C} WHERE {C}.{key} = {P}.{key}) FROM {P} WHERE {g} = ?', right)]
    reasons = {f'each of its {all_a} has one {k}': set(partners) == {1}, f'it has only one {a} in the table': many[right] == 1, f'its {all_a} have equally many {x}': values[right] == 1,
               f'it has the fewest {all_k} of all': counts[right] == min(counts.values()), f'it has the most {all_a} of all': many[right] == max(many.values()), f'it has more {all_k} than {all_a}': counts[right] > many[right]}
    (why,) = [say for say in spec['reasons'] if reasons[say]]
    d = spec['distinct']
    return [spec['kid'], counts[spec['ask']], sums[spec['ask']], real[spec['ask']], right, why, different[d], 'right' if different[d] == real[d] else 'too low' if different[d] < real[d] else 'too high']


# ---------- question 7: three lines, and one line for the whole ----------
def whole(spec):
    x, who, shown = spec['x'], f"COUNT(DISTINCT {spec['who']})", dict(zip(spec['shown'], spec['lines']))
    n, s, a, lo, hi = 'COUNT(*)', f'SUM({x})', f'AVG({x})', f'MIN({x})', f'MAX({x})'

    def behind(line):
        """Every count and sum that fit what the line shows."""
        sees = {k: v[line] for k, v in shown.items()}
        if n in sees and s in sees:
            sums = {(sees[n], sees[s])}
        elif n in sees:
            sums = {(sees[n], t) for t in range(1, 40000)} if a not in sees else {(sees[n], sees[n] * sees[a])}
        else:
            sums = {(m, m * sees[a] if a in sees else sees[s]) for m in range(1, 200)}
        return [(m, t) for m, t in sums if sees.get(n, m) == m and sees.get(s, t) == t and (a not in sees or t == m * sees[a])]
    lines = [behind(i) for i in range(3)]

    def only(what):
        """The number for the whole, when every line leaves one possibility. Two are enough for "cannot"."""
        each = [{what(m, t) for m, t in line} for line in lines]
        return sum(min(e) for e in each) if all(len(e) == 1 for e in each) else None
    count, total = only(lambda m, t: m), only(lambda m, t: t)
    average = total / count if count and total else None
    got = {n: count, s: total, a: average, lo: min(shown[lo]) if lo in shown else None, hi: max(shown[hi]) if hi in shown else None}

    def typed(v):
        return {'text': ['cannot'] if v is None else sorted({f'{v:.0f}', f'{v:,.0f}'})}
    for v in got.values():
        assert v is None or v == int(v)
    out = [typed(got[k]) for k in (n, s, a, lo, hi)]
    if who in shown:
        con = sqlite3.connect(':memory:')
        for name, at in (('Same', lambda i: 0), ('Other', lambda i: 1000 * i)):   # the same people everywhere, or nobody in two places
            table(con, name, ['line INTEGER', 'person INTEGER'], [(i, at(i) + p) for i, d in enumerate(shown[who]) for p in range(d)])
        out += [one(con, 'SELECT COUNT(DISTINCT person) FROM Same'), one(con, 'SELECT COUNT(DISTINCT person) FROM Other')]
    if a in shown:
        helper = sum(shown[a]) / 3
        out += [round(helper, 2), 'nobody can say' if average is None else 'the right average' if helper == average else 'too low' if helper < average else 'too high']
    return out


# ---------- question 8: back from an average to one person ----------
def back(spec):
    con, by, x = sqlite3.connect(':memory:'), spec['by'], spec['x']
    table(con, 'Screen', [f'{by} TEXT', 'n INTEGER', 'average REAL'], spec['lines'])
    table(con, 'May', ['x INTEGER'], [(v,) for v in range(101)])
    ((alone, value),) = asked(con, f'SELECT {by}, average FROM Screen WHERE n = 1')
    other = one(con, f'SELECT x FROM May, Screen WHERE {by} = ? AND n = 2 AND ROUND((x + ?) / 2.0, 2) = average', spec['pair'], spec['known'])
    ((n, average),) = asked(con, f'SELECT n, average FROM Screen WHERE {by} = ?', spec['big'])
    now, then = spec['now']
    mover = one(con, 'SELECT x FROM May WHERE ABS((? + ? * x) / ? - ?) < 0.000001', n * average, now - n, float(now), then)
    left = one(con, 'SELECT COUNT(*) FROM Screen WHERE n >= ?', spec['min'])
    return [alone, value, other, mover, left, sum(size >= spec['min'] for size in (1, 2, min(n, now)))]


# ---------- the two typed kinds ----------
SIDE = {'piano': ('tuners', 'Piano', 'piano_id', 'Piano.piano_id'), 'tuner': ('tuners', 'Tuner', 'tuner_id', 'Tuner.tuner_id'), 'square': ('tuners', 'Piano', 'piano_id', 'square'),
        'town': ('tuners', 'Tuner', 'tuner_id', 'town'), 'cave': ('caves', 'Cave', 'cave_id', 'Cave.cave_id'), 'valley': ('caves', 'Cave', 'cave_id', 'valley')}
CHILD = {'tuners': ('Tuning', 'tuning_id'), 'caves': ('Trip', 'trip_id')}


def side(name):
    db, P, key, by = SIDE[name]
    C, cid = CHILD[db]
    return db, P, key, by, C, cid, f'FROM {P} LEFT JOIN {C} ON {C}.{key} = {P}.{key}'


def after(con, statement, work):
    """What work finds once the statement has run. Then everything is put back."""
    con.execute('BEGIN')
    try:
        assert con.execute(statement).rowcount == 1
        return work()
    finally:
        con.execute('ROLLBACK')


# ---------- question 4: whoever has none gets a row, and a 0 ----------
def zero(spec):
    db, P, key, by, C, cid, join = side(spec['side'])
    con, n, form = open_db(db, 'print'), f'COUNT({C}.{cid})', spec['form']
    where = 'WHERE ' + ' '.join(map(str, spec['about'])) if spec['about'] else ''
    tail = {'none': f'HAVING {n} = 0', 'few': f"HAVING {n} < {spec['few']}", 'order': f'ORDER BY {n} DESC, {by}'}.get(form, '')
    query = f"SELECT {by}{'' if form == 'none' else ', ' + n} {join} {where} GROUP BY {by} {tail}"

    def count(t):
        name, found = by.split('.')[-1], collections.OrderedDict()
        for p in sorted(t[P], key=lambda p: getattr(p, name)):
            if spec['about'] and not SIGN[spec['about'][1]](getattr(p, spec['about'][0]), spec['about'][2]):
                continue
            found[getattr(p, name)] = found.get(getattr(p, name), 0) + sum(getattr(c, key) == getattr(p, key) for c in t[C])
        if form == 'none':
            return [(g,) for g, k in found.items() if k == 0]
        lines = [(g, k) for g, k in found.items() if form != 'few' or k < spec['few']]
        return sorted(lines, key=lambda line: -line[1]) if form == 'order' else lines
    size = lambda: one(con, f'SELECT COUNT(*) {join}')
    stars = one(con, f'SELECT COUNT(*) {join} {where} GROUP BY {by} HAVING {by} = ?', spec['ask'])
    return [size(), stars, rows(db, query, count, [1] if form == 'order' else None), *(after(con, line, size) for line in spec['lines'])]


# ---------- question 9: from a sentence to a query ----------
def wish(spec):
    db, P, key, by, C, cid, _ = side(spec['by'])
    what, sign, least = spec['limit']
    where = 'WHERE ' + ' AND '.join(' '.join(map(str, w)) for w in spec['where']) if spec['where'] else ''
    query = f"SELECT {by}, {spec['show']} FROM {C} JOIN {P} ON {P}.{key} = {C}.{key} {where} GROUP BY {by} HAVING {what} {sign} {least}"

    def worth(say, lines):
        if say == 'COUNT(*)':
            return len(lines)
        values = [line[say[4:-1]] for line in lines]
        return {'SUM': sum(values), 'AVG': sum(values) / len(values), 'MIN': min(values), 'MAX': max(values)}[say[:3]]

    def count(t):
        parents, groups = {getattr(p, key): p._asdict() for p in t[P]}, collections.defaultdict(list)
        for c in t[C]:
            line = {**parents[getattr(c, key)], **c._asdict()}
            if all(SIGN[s](line[col], v) for col, s, v in spec['where']):
                groups[line[by]].append(line)
        return [(g, worth(spec['show'], lines)) for g, lines in groups.items() if SIGN[sign](worth(what, lines), least)]
    con = open_db(db, 'print')
    now = after(con, f"INSERT INTO {C} VALUES ({', '.join(map(str, spec['row']))})", lambda: asked(con, f'{query} ORDER BY {by}'))
    return [rows(db, query, count), [g for g, _ in now], words(f'{v:.2f}'.rstrip('0').rstrip('.') if isinstance(v, float) else v for _, v in now)]


KINDS = {'A3.3.4/stations': stations, 'A3.3.4/empty': empty, 'A3.3.4/twice': twice, 'A3.3.4/whole': whole, 'A3.3.4/back': back, 'A3.3.4/zero': zero, 'A3.3.4/wish': wish}
