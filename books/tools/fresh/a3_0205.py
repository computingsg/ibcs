"""The answers to the fresh questions of unit A3.2.5 (site/fresh/a3-0205.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The forms are tested by their definitions: what depends on what is followed
through the arrows, or it is found in thousands of rows, which the computer makes up so that they obey the sentences of
the question and nothing else. Lost facts are asked from a real table in SQLite after the two rows are deleted, new rows
are really inserted beside a primary key, and for a correction the right tables are written again and compared with the
old ones, cell by cell."""
import itertools
import random
import re
import sqlite3


def named(cols):
    return [c.strip('_*') for c in cols]


def key_of(cols):
    return [c.strip('_*') for c in cols if c.startswith('_')]


# ---------- what depends on what, and the forms, by their definitions ----------
class ByRules:
    """Columns and arrows: X decides b when the arrows lead from X to b."""

    def __init__(self, cols, arrows):
        self.cols, self.arrows = cols, arrows

    def decides(self, left, right):
        got, size = set(left), 0
        while size < len(got):
            size = len(got)
            got |= {b for a, b in self.arrows if set(a) <= got}
        return right in got


class ByRows:
    """Columns and many rows: X decides b when no two rows with the same X have a different b."""

    def __init__(self, cols, rows):
        self.cols, self.rows, self.known = cols, rows, {}

    def decides(self, left, right):
        ask = (frozenset(left), right)
        if ask not in self.known:
            seen, at, to = {}, [self.cols.index(c) for c in left], self.cols.index(right)
            self.known[ask] = all(seen.setdefault(tuple(row[i] for i in at), row[to]) == row[to] for row in self.rows)
        return self.known[ask]


def sets(cols, least=1):
    return [list(x) for n in range(least, len(cols) + 1) for x in itertools.combinations(cols, n)]


def keys(table):
    """Every smallest set of columns that decides all the others."""
    found = []
    for some in sets(table.cols):
        if not any(set(k) <= set(some) for k in found) and all(table.decides(some, c) for c in table.cols):
            found.append(some)
    return found


def highest(table, lists=()):
    """The highest form, and the columns that stop the next one."""
    if lists:
        return 'none yet', list(lists)
    all_keys = keys(table)
    outside = [c for c in table.cols if not any(c in k for k in all_keys)]
    part = [c for c in outside if any(table.decides(some, c) for k in all_keys for some in sets(k) if len(some) < len(k))]
    if part:
        return '1NF', part
    whole = [c for c in outside for some in sets([x for x in table.cols if x != c]) if table.decides(some, c) and not all(table.decides(some, x) for x in table.cols)]
    return ('2NF', sorted(set(whole))) if whole else ('3NF', [])


# ---------- question 1: four small tables ----------
def steps(spec):
    arrows = []
    for rule in spec['rules']:
        left, right = rule.split(' → ')
        arrows.append((left.split(', '), right))
    forms, stops = [], []
    for t in spec['tables']:
        cols, rows = named(t['cols']), t['rows']
        lists = [c for i, c in enumerate(cols) if any(', ' in row[i] for row in rows)]
        at = [cols.index(k) for k in key_of(t['cols'])]
        assert len({tuple(row[i] for i in at) for row in rows}) == len(rows), t      # the key names every row
        table = ByRules(cols, arrows)
        if not lists:
            assert keys(table) == [key_of(t['cols'])], (t, keys(table))
            real = ByRows(cols, rows)
            assert all(real.decides(a, b) for a, b in arrows if {*a, b} <= set(cols)), t      # the rows obey the lanes
        form, stop = highest(table, lists)
        assert len(stop) == (form != '3NF'), (t, stop)
        forms.append(form)
        stops.append(stop[0] if stop else 'nothing')
    return forms + stops


# ---------- question 2: two rows are deleted ----------
LOST = {'Ride': ('ride', 'tram', [('starts', r'^when ride \d+ starts$'), ('built', r'^in which year tram \d+ was built$'), ('booked', r'^how many seats are booked in tram \d+ for ride \d+$')]),
        'Line': ('order', 'belt', [('day', r'^on which day order \d+ came$'), ('buckle', r'^what the buckle of belt \d+ is made of$'), ('pieces', r'^how many pieces of belt \d+ order \d+ asks for$')]),
        'Wash': ('round', 'shelter', [('day', r'^for which day round \d+ was planned$'), ('street', r'^in which street shelter \d+ stands$'), ('litres', r'^how many litres shelter \d+ gets in round \d+$')])}


def sql_table(name, cols, rows, key='', typed=''):
    db = sqlite3.connect(':memory:')
    db.execute(f'CREATE TABLE "{name}" (' + ', '.join(f'"{c}" {typed}' for c in cols) + key + ')')
    db.executemany(f'INSERT INTO "{name}" VALUES (' + ', '.join('?' * len(cols)) + ')', rows)
    return db


def lost(spec):
    event, thing, asked = LOST[spec['table']]
    cols = named(spec['cols'])
    db = sql_table(spec['table'], cols, spec['rows'], f', PRIMARY KEY ("{event}", "{thing}")')

    def answers(fact):
        col = [c for c, words in asked if re.match(words, fact)]
        where = {w: int(n) for w, n in re.findall(rf'({event}|{thing}) (\d+)', fact)}
        assert len(col) == 1 and where, fact
        sql = f'SELECT DISTINCT "{col[0]}" FROM "{spec["table"]}" WHERE ' + ' AND '.join(f'"{w}" = {n}' for w, n in where.items())
        return [x for x, in db.execute(sql)]
    assert all(len(answers(f)) == 1 for f in spec['facts'])      # before, the table answers each question with one value
    off = int(re.search(rf'{event} (\d+)', spec['off'], re.I).group(1))
    assert db.execute(f'DELETE FROM "{spec["table"]}" WHERE "{event}" = ?', (off,)).rowcount == 2
    still = [len(answers(f)) == 1 for f in spec['facts']]
    letters = [l for l, f, s in zip('PQRSTU', spec['facts'], still) if not s and not re.search(rf'{event} {off}\b', f)]
    return ['yes' if s else 'no' for s in still] + [letters or ['none']]


# ---------- question 5: from the rows back to the rules ----------
def rules(spec):
    cols = ['no'] + spec['cols']
    rows = [[i + 1] + row for i, row in enumerate(spec['rows'])]

    def fresh():
        return sql_table('T', cols, rows, ', PRIMARY KEY (no)', 'NOT NULL')

    def broken(db, rule):
        a, b = rule.split(' → ')
        return [list(x) for x in db.execute(f'SELECT p.no, q.no FROM T p JOIN T q ON p."{a}" = q."{a}" AND p."{b}" <> q."{b}" AND p.no < q.no ORDER BY 1, 2')]
    out = []
    for rule in spec['rules']:
        pairs = broken(fresh(), rule)
        assert len(pairs) < 2, (spec, rule)
        out.append([str(n) for n in pairs[0]] if pairs else ['none'])
    hold = [rule for rule in spec['rules'] if not broken(fresh(), rule)]
    assert hold
    for row in spec['tried']:
        db = fresh()
        try:
            db.execute('INSERT INTO T VALUES (?, ?, ?, ?)', row)
            out.append('at least one of them breaks' if any(broken(db, rule) for rule in hold) else 'they still hold')
        except sqlite3.IntegrityError:
            out.append('the key stops the row')
    return out


# ---------- question 6: the tables are written again after each correction, and compared ----------
def cut(spec):
    """What is true: which group each row has, its number, and the word of each group. A correction changes what is true."""
    def truth():
        return {no: [g, v] for no, g, _, v in spec['rows']}, {g: h for _, g, h, _ in spec['rows']}, {}

    def written(rows, group, words):
        say = {g: words.get(h, h) for g, h in group.items()}
        one = [[no, g, say[g], v] for no, (g, v) in rows.items()]
        return one, [[no, g, v] for no, (g, v) in rows.items()], [[g, say[g]] for g in sorted(say)]

    def cells(old, new):
        assert len(old) == len(new)
        return sum(a != b for x, y in zip(old, new) for a, b in zip(x, y))
    before, out = written(*truth()), []
    assert before[0] == spec['rows']
    for text in spec['corrections']:
        rows, group, words = truth()
        n = [int(x) for x in re.findall(r'\d+', text)]
        word = re.match(r'The (?:village|town) (.+) is written (.+), in two words\.$|What the table calls (.+) must be called (.+)\.$', text)
        home = re.match(r'(?:Farmer|Band|Chair) \d+ (?:lives in|comes from|has a seat of) (.+), not (?:in|from|of) (.+)\.$', text)
        if word:
            old, new = [x for x in word.groups() if x]
            assert old in group.values()
            words[old] = new
        elif home:
            assert group[n[0]] == home.group(2)
            group[n[0]] = home.group(1)
        elif re.search(r'(farmer|band|chair) \d+, not', text):
            assert rows[n[0]][0] == n[2] and n[1] in group
            rows[n[0]][0] = n[1]
        else:
            assert re.search(r'(sacks|minutes|pieces), not', text) and rows[n[0]][1] == n[2], text
            rows[n[0]][1] = n[1]
        after = written(rows, group, words)
        out += [cells(before[0], after[0]), cells(before[1], after[1]) + cells(before[2], after[2])]
    return out


# ---------- question 7: sentences, and rows that obey them ----------
def obeying(spec, seed):
    """Many rows that obey the sentences. Values come from short lists, so that luck soon breaks whatever no sentence asks for."""
    rnd = random.Random(seed)
    cols, text = spec['cols'], spec['sentences']
    x, s = re.match(r'^Every (\w+)(?: of mustard)? has a number and (?:takes place [io]n|is made on) one (\w+)\.$', text[0]).groups()
    whole = re.match(r'^One (\w+) \w+ the whole (\w+), and an? \1 may \w+ many \w+\.$', text[1])
    several = re.match(r'^A (\w+) may \w+ several (\w+)s, and each (\w+) (?:is \w+ by|belongs to) one of them\.$', text[1])
    assert bool(whole) != bool(several), text[1]
    c = whole.group(1) if whole else several.group(2)
    assert (whole.group(2) if whole else several.group(1)) == x
    by_c = re.match(rf'^Every {c} (has one|has a|stands in one|wears a) ', text[2])
    by_x = re.match(rf'^(For each {x} there is one|Each {x} has a colour|Each {x} is filled in one)\b', text[2])
    assert bool(by_c) != bool(by_x), text[2]
    near = re.match(rf'^In each {x} the (\w+) are numbered 1, 2, 3 and so on, and ', text[3])
    far = re.match(rf'^Every (\w+) .*has a number that no other \1 has, and ', text[3])
    assert bool(near) != bool(far), text[3]
    y = far.group(1) if far else {'children': 'child', 'crates': 'crate', 'dances': 'dance'}[near.group(1)]
    each = re.search(rf'and each {y} (?:tries for|gets|goes to|has) ', text[3])
    alike = re.search(rf'and all \w+ of a {x} (?:try for|get|go to|have) ', text[3])
    assert bool(each) != bool(alike), text[3]
    t = [w for w in cols if re.search(rf'\b{w}\b', text[2]) and w not in (x, c)]
    r = [w for w in cols if re.search(rf'\b{w}\b', text[3]) and w not in (x, y)]
    assert len(t) == len(r) == 1 and sorted([x, y, s, c, t[0], r[0]]) == sorted(cols), (spec, t, r)
    t, r, rows, serial = t[0], r[0], [], itertools.count(1)
    of_c = {k: rnd.randrange(6) for k in range(40)}
    for one in range(1, 700):
        of = {s: rnd.randrange(9), c: rnd.randrange(40), t: rnd.randrange(6), r: rnd.randrange(7)}      # what is the same in the whole
        for piece in range(1, rnd.randint(3, 6)):
            row = {x: one, y: piece if near else next(serial), s: of[s], c: of[c] if whole else rnd.randrange(40)}
            row[t] = of_c[row[c]] if by_c else of[t]
            row[r] = rnd.randrange(7) if each else of[r]
            rows.append([row[k] for k in cols])
    return ByRows(cols, rows), x, y


def direct(table, col):
    """The smallest sets that decide a column, without those that reach it only by way of another set."""
    some = [a for a in sets([c for c in table.cols if c != col]) if len(a) < 3 and table.decides(a, col)]
    small = [a for a in some if not any(set(b) < set(a) for b in some)]

    def leads(a, b):
        return all(table.decides(a, c) for c in b)
    left = [a for a in small if not any(leads(a, b) and not leads(b, a) for b in small if b != a)]
    assert len(left) == 1, (col, small, left)
    return left[0]


def arrows(spec):
    table, x, y = obeying(spec, ' '.join(spec['sentences']))
    key, = keys(table)
    four = [c for c in order_of(spec) if c not in (x, y)]
    from_ = {c: direct(table, c) for c in four}
    part = sum(set(a) < set(key) for a in from_.values())
    over = sum(not set(a) <= set(key) for a in from_.values())
    return [' with '.join(from_[c]) for c in four] + [' with '.join(key), part, over, highest(table)[0]]


def order_of(spec):
    """The columns in the order in which the sentences speak of them."""
    text = ' '.join(spec['sentences'])
    return sorted(spec['cols'], key=lambda c: re.search(rf'\b{c}s?\b', text.replace('children', 'child')).start())


# ---------- question 9: one column more ----------
def column(spec):
    a, b = key_of(spec['cols'])
    third, = [c for c in named(spec['cols']) if c not in (a, b)]
    out = []
    for name, holds in spec['news']:
        if re.search(r'^all |^every |\ball\b.*, such as', holds):
            out.append('1NF')
            continue
        on = [c for c in (a, b, third) if re.search(rf'\b{c}\b', holds)]
        if re.search(r'\bthis start\b', holds):
            on = [a, b]
        rnd = random.Random(name + holds)
        helper = {(i, j): rnd.randrange(12) for i in range(40) for j in range(9)}
        value, rows = {}, []
        for (i, j), n in helper.items():
            row = {a: i, b: j, third: n}
            row[name] = value.setdefault(tuple(row[c] for c in on), rnd.randrange(8))
            rows.append([row[c] for c in (a, b, third, name)])
        table = ByRows([a, b, third, name], rows)
        assert on and keys(table) == [[a, b]], (name, holds, on, keys(table))
        out.append({'1NF': '2NF', '2NF': '3NF', '3NF': 'none'}[highest(table)[0]])      # the first form that it breaks comes after the highest that it has
    return out


# ---------- question 10: two lists of one thing ----------
def lists(spec):
    (first, second), (new1, new2) = spec['lists'], spec['more']

    def one(x, y):
        return {(spec['it'], p, q) for p in x for q in y}

    def two(x, y):
        rows = one(x, y)
        return {(i, p) for i, p, _ in rows} | {(i, q) for i, _, q in rows}
    old, now = one(first, second), one(first + new1, second + new2)
    rnd = random.Random(spec['it'])
    many = [[i, p, q] for i in range(60) for p in rnd.sample(range(8), rnd.randint(2, 5)) for q in rnd.sample(range(10, 18), rnd.randint(2, 5))]
    many = {(i, p, q) for i, p, q in many} | {(i, p, q) for i, p, _ in many for j, _, q in many if i == j}      # each of the one list with each of the other
    assert highest(ByRows(spec['cols'], [list(x) for x in many]))[0] == '3NF'      # as the question says
    out = [len(old), len(now - old), len(two(first + new1, second + new2) - two(first, second))]
    for fact in spec['facts']:
        told, = [v for v in first + new1 + second + new2 if fact.endswith(' ' + v)]
        out.append(sum(told in row for row in now))
    for rule in spec['rules']:
        pairs = set(itertools.product(first, second))
        if re.match(r'For each \w+ and each \w+ .*(writes down|counts) how ', rule):
            facts = {p: i for i, p in enumerate(sorted(pairs))}      # a number for each pair
        else:
            only = [v for v in first + second if re.search(rf'\b{v}\b', rule, re.I)]
            if re.search(r'\bonly\b', rule):
                mate, = [v for v in only if v in first]
                other, = [v for v in only if v in second]
                if re.match(rf'{mate}\b', rule, re.I):
                    pairs = {p for p in pairs if p[0] != mate or p[1] == other}      # this one of the first list stands with one of the second
                else:
                    pairs = {p for p in pairs if p[1] != other or p[0] == mate}
            elif re.match(r'Some of the .* (not|never) ', rule):
                pairs = set(sorted(pairs)[1:])
            else:
                assert re.search(r'\bany\b|the same|nothing to do|all of them', rule, re.I), rule
            facts = dict.fromkeys(pairs, 0)
        back = {p: facts.get(p) for p in itertools.product({p for p, _ in facts}, {q for _, q in facts})}      # what somebody makes of the two tables
        out.append('two tables' if back == facts and len(set(facts.values())) == 1 else 'one table')
    return out


KINDS = {'A3.2.5/steps': steps, 'A3.2.5/lost': lost, 'A3.2.5/rules': rules, 'A3.2.5/cut': cut,
         'A3.2.5/arrows': arrows, 'A3.2.5/column': column, 'A3.2.5/lists': lists}
