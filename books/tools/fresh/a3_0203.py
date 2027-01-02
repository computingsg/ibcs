"""The answers to the fresh questions of unit A3.2.3 (site/fresh/a3-0203.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). What a type does with a value comes from code/column_types.py, the model of
the unit's own pages, which was compared with a real MySQL 8.0. The colours are searched with SQL on real rows, the values
of a SET are written out one by one, the days come from Python's calendar, and the clock on the wall ticks minute by minute.
Where the computer knows the time zones of the world, the real night in the real town is asked as well."""
import datetime
import decimal
import difflib
import itertools
import re
import sqlite3
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import column_types as CT  # noqa: E402

LETTERS = 'ABCDEF'


def listed(name, words):
    return name + '(' + ', '.join("'" + w + "'" for w in words) + ')'


def holds(kind, typed):
    """The value is in the cell afterwards, just as somebody typed it."""
    return CT.store(kind, typed)[1] == CT.KEPT


# ---------- question 1: the places, value by value ----------
def room(spec):
    out, fewer = [], []
    for values, n in ((spec['names'], spec['n']), (spec['codes'], spec['c'])):
        assert len(values) == len(set(values)) and all(holds(f'CHAR({n})', v) for v in values)
        fixed, free = (sum(CT.places(f'{kind}({n})', v) for v in values) for kind in ('CHAR', 'VARCHAR'))
        out += [fixed, free]
        fewer.append('the same' if fixed == free else 'CHAR' if fixed < free else 'VARCHAR')
    return out + fewer


# ---------- question 2: a search in a free text, with SQL ----------
def found(spec):
    words = ['red', 'grey', 'black']
    assert all(difflib.get_close_matches(t.split()[-1], words, 1, 0) == [m] for t, m in zip(spec['typed'], spec['means']))      # every text says which colour it means
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Seen (no INTEGER PRIMARY KEY, colour VARCHAR(20), meant TEXT)')
    db.executemany('INSERT INTO Seen (colour, meant) VALUES (?, ?)', zip(spec['typed'], spec['means']))

    def ask(where, *values):
        return db.execute('SELECT COUNT(*) FROM Seen WHERE ' + where, values).fetchone()[0]
    assert ask('colour IN (?, ?, ?) AND colour <> meant', *words) == 0      # whoever types a word of the list means it
    back = ask('colour = ?', spec['ask'])
    never = ask('colour NOT IN (?, ?, ?)', *words)
    refused = [sum(CT.store(kind, t)[1] == CT.REFUSED for t in spec['typed']) for kind in (f"VARCHAR({spec['long']})", listed('ENUM', words))]
    return [back, ask('meant = ? AND colour <> ?', spec['ask'], spec['ask']), never] + refused


# ---------- question 3: every value that a cell can have ----------
def several(spec):
    words = spec['list']

    def cells(kind, some):
        """What the cells hold after somebody has typed every row of these words, one word or more or none."""
        typed = [','.join(row) for n in range(len(some) + 1) for row in itertools.permutations(some, n)]
        return {CT.store(listed(kind, some), t)[0] for t in typed} - {None}
    fits = []
    for kind in ('ENUM', 'SET'):
        good = [LETTERS[i] for i, car in enumerate(spec['cars']) if set((CT.store(listed(kind, words), ','.join(car))[0] or 'nothing').split(',')) == set(car)]
        fits.append({'set': good or ['none']})
    all_ = cells('SET', words)
    then = {'more': lambda: len(cells('SET', words + ['one more'])), 'pair': lambda: sum(c.count(',') == 1 for c in all_), 'one': lambda: len(cells('ENUM', words) & all_)}
    return fits + [len(all_), then[spec['then']]()]


# ---------- question 4: the same days as texts and as dates ----------
def sorted_(spec):
    front = re.match('with the (day|month|year) in front', spec['form'])[1]
    form = {'day': '%d/%m/%Y', 'month': '%m/%d/%Y', 'year': '%Y-%m-%d'}[front]
    assert ('two digits' not in spec['form']) or all(len(t) == 5 for t in spec['texts'])
    days = [datetime.datetime.strptime(t if front == 'year' else f"{t}/{spec['year']}", form) for t in spec['texts']]
    assert days == sorted(days) and len(set(days)) == 6 and {d.year for d in days} == {spec['year']}
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE T (day TEXT)')
    db.executemany('INSERT INTO T VALUES (?)', [(t,) for t in reversed(spec['texts'])])
    signs = [t for t, in db.execute('SELECT day FROM T ORDER BY day')]
    return [signs[0], signs[-1], sum(a != b for a, b in zip(signs, spec['texts'])), (days[spec['to']] - days[spec['from']]).days]


# ---------- question 5: which type does today's work and tomorrow's ----------
def digits(spec):
    def does(kind, today, tomorrow):
        """Can a column of this type do what the hall needs? The sentence about tomorrow says it."""
        letter, later = re.search(r'gets a letter: `(\w+)`', tomorrow), re.search(r'(\d+) minutes later', tomorrow)
        if letter or 'sign by sign' in tomorrow or 'printed' in tomorrow:      # every sign stays as it is
            values = [today] + ([letter[1]] if letter else [])
            return kind != 'TIME' and all(holds(f'CHAR({max(map(len, values))})' if kind == 'CHAR' else 'INT', v) for v in values)
        if 'one more' in tomorrow or 'added up' in tomorrow:                   # the laptop counts on
            return kind == 'INT' and holds('INT', today) and holds('INT', str(int(today) + 1))
        add = int(later[1])                                                    # so many minutes later it must still be a time: whole numbers fail here
        if kind != 'TIME':
            assert (int(today) + add) % 100 > 59
            return False
        at = datetime.datetime(2027, 1, 2, int(today[:2]), int(today[2:])) + datetime.timedelta(minutes=add)
        return at.day == 2
    types = {}
    for col in spec['cols']:
        fit = [kind for kind in ('INT', 'CHAR', 'TIME') if does(kind, col['today'], col['tomorrow'])]
        assert len(fit) == 1, (col, fit)
        types[col['name']] = fit[0]
    return [types[c['name']] for c in spec['cols']] + ['taken' if types[name] == kind else 'refused' for name, kind in spec['links']]


# ---------- question 6: one weight, three plans ----------
def weight(spec):
    plan = f"DECIMAL({spec['p']},{spec['s']})"

    def kilos(grams):
        return f'{decimal.Decimal(grams) / 1000:.3f}'

    def text(value, scale=None):
        """Every way to write the number of the cell: as the cell shows it, as the scale does when nothing has changed, or short."""
        if value is None:
            return {'text': ['refused', 'it is refused']}
        forms = {str(value)} | ({scale} if scale and decimal.Decimal(scale) == value else set())
        forms |= {f.rstrip('0').rstrip('.') for f in forms if '.' in f}
        whole = {f.partition('.')[0] for f in forms}
        assert len(whole) == 1
        if int(min(whole)) > 999:                     # 1,050.5 and 1050.5, and the short form without its comma only
            forms |= {f'{int(f):,}' for f in forms if '.' not in f and f == str(value)} | {f'{int(f.partition(".")[0]):,}.' + f.partition('.')[2] for f in forms if f == scale}
        return {'text': sorted(forms)}
    (light, heavy), cells = spec['weights'], {}
    for g in (light, heavy):
        cells[g] = {'A': CT.store(plan, kilos(g))[0], 'B': CT.store('INT', str(g))[0], 'C': CT.store('INT', kilos(g))[0]}
    exact = [p for p in 'ABC' if all(cells[g][p] is not None and decimal.Decimal(cells[g][p]) == decimal.Decimal(g) / (1 if p == 'B' else 1000) for g in (light, heavy))]
    top, step = '9' * (spec['p'] - spec['s']) + '.' + '9' * spec['s'], decimal.Decimal(1).scaleb(-spec['s'])
    assert holds(plan, top) and CT.store(plan, str(decimal.Decimal(top) + step))[1] == CT.REFUSED
    return [text(cells[light]['A'], kilos(light)), text(cells[light]['C'], kilos(light)), text(cells[heavy]['A'], kilos(heavy)), text(cells[heavy]['B']), float(top), {'set': exact}]


# ---------- question 7: a clock on the wall, and the clock of the world ----------
ZONES = {'Berlin': 'Europe/Berlin', 'New York': 'America/New_York', 'Athens': 'Europe/Athens', 'Lisbon': 'Europe/Lisbon', 'Chicago': 'America/Chicago', 'Helsinki': 'Europe/Helsinki',
         'Madrid': 'Europe/Madrid', 'Los Angeles': 'America/Los_Angeles', 'Dublin': 'Europe/Dublin', 'Sydney': 'Australia/Sydney', 'Warsaw': 'Europe/Warsaw', 'Denver': 'America/Denver'}


def minutes(clock):
    hours, rest = clock.split(':')
    return int(hours) * 60 + int(rest)


def typed(m):
    m %= 1440
    forms = {f'{m // 60:02}:{m % 60:02}', f'{m // 60}:{m % 60:02}', f'{m // 60:02}.{m % 60:02}', f'{m // 60}.{m % 60:02}', f'{m // 60:02}{m % 60:02}'}
    return {'text': sorted(forms)}


def in_the_town(spec):
    """The same night as the computer's list of time zones has it: the clock at the going, and world time at both."""
    try:
        import zoneinfo
        zone = zoneinfo.ZoneInfo(ZONES[spec['town']])
    except Exception:       # this computer has no list of time zones
        return None
    came = datetime.datetime(*spec['day'], *divmod(minutes(spec['came']), 60), tzinfo=zone, fold=0 if spec['before'] else 1).astimezone(datetime.timezone.utc)
    went = came + datetime.timedelta(minutes=spec['stay'])
    at = went.astimezone(zone)
    return at.hour * 60 + at.minute, came.hour * 60 + came.minute, went.hour * 60 + went.minute


def fits(need):
    """A moment that has happened, or an hour that people read from a clock."""
    moment, hour = need.startswith('the moment '), re.search(r', at \d\d:\d\d by the (\w+ )?clock', need)
    assert moment != bool(hour), need
    return 'TIMESTAMP' if moment else 'DATETIME'


def night(spec):
    wall, gone_back = minutes(spec['came']), not spec['before']
    for _ in range(spec['stay']):
        wall += 1
        if wall == spec['back'] and not gone_back:
            wall, gone_back = wall - 60, True
    came, world = minutes(spec['came']), minutes(spec['utc']) + spec['stay']
    real = in_the_town(spec)
    assert real is None or real == (wall, minutes(spec['utc']), world % 1440), (spec, real, wall, world)
    first = 'neither' if wall == came else 'the coming' if came < wall else 'the going'
    return [typed(wall), first, abs(wall - came), typed(world)] + [fits(need) for need in spec['needs']]


KINDS = {'A3.2.3/room': room, 'A3.2.3/found': found, 'A3.2.3/several': several, 'A3.2.3/sorted': sorted_,
         'A3.2.3/digits': digits, 'A3.2.3/weight': weight, 'A3.2.3/night': night}
