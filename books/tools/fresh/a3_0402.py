"""The answers to the fresh questions of unit A3.4.2 (site/fresh/a3-0402.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Days are read and tried out with Python's own calendar. A list is cleaned as
code/three_estates.py cleans one, with a habit for each team, and the store is a table of SQLite that turns a row away
when it has it. The visits are counted with SQL. The mornings of a warehouse go by one after another, and the eels are
measured with each of the three rulers until one of them fits."""
import datetime
import re
import sqlite3
from fractions import Fraction

WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
MONTHS = {name: n for n, name in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(), 1)}
SKY = ['dry', 'damp', 'wet']


def read(say, written):
    """A day as it is written, with what each of its numbers stands for, such as month/day/year. None when there is no such day."""
    part = dict(zip(re.split(r'\W', say), map(int, re.split(r'\W', written))))
    try:
        return datetime.date(part['year'] + (2000 if part['year'] < 100 else 0), part['month'], part['day'])
    except ValueError:
        return None


def typed(word):
    return {'text': [word]}


# ---------- question 1: three teams and five lines ----------
def clean(spec):
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Night (bucket TEXT NOT NULL CHECK (bucket <> ""), day TEXT NOT NULL, weather TEXT NOT NULL, team TEXT NOT NULL, UNIQUE (bucket, day, weather, team))'.replace('""', "''"))
    db.executemany('INSERT INTO Night VALUES (?, ?, ?, ?)', spec['store'])
    habit, out = {h[0]: h for h in spec['habits']}, []
    for team, bucket, day, said in spec['lines']:
        when, sky = read(habit[team][1], day), SKY[habit[team][2:].index(said)]
        if when is None:
            assert bucket
            out += [typed('out'), 'no such day']
            continue
        assert when.year == spec['year']
        try:
            db.execute('INSERT INTO Night VALUES (?, ?, ?, ?)', (bucket, when.isoformat(), sky, team))
            out += [typed(when.isoformat()), sky]
        except sqlite3.IntegrityError as e:
            out += [typed('out'), 'there already' if 'UNIQUE' in str(e) else 'no number']
    return out


# ---------- question 2: days that are read the wrong way round ----------
def turned(spec):
    does, wrong = [], []
    for line in spec['lines']:
        meant, got = read(spec['north'], line), read(spec['reads'], line)
        assert meant and meant.isoformat() < spec['came']
        does.append('the line stays out' if got is None else 'the right day goes in' if got == meant else 'a wrong day goes in')
        wrong += [got] if got and got != meant else []
    return does + [typed(read(spec['reads'], spec['more']).isoformat()), sum(d.isoformat() > spec['came'] for d in wrong)]


# ---------- question 3: four posts ----------
def look(line):
    """What one line of a post shows: how its day is written, the day of the week if there is one, day and month, the depth and its unit."""
    day, depth = line.split(' · ')
    number, unit = depth.split()
    name = re.fullmatch(r'(?:([A-Z][a-z]{2}) )?(\d+) ([A-Z][a-z]{2})', day)
    return day, name, Fraction(number), unit


def centimetres(number, unit):
    return number * {'cm': 1, 'm': 100, 'mm': Fraction(1, 10), 'in': Fraction(5, 2)}[unit]


def fourth(spec):
    came, new = datetime.date.fromisoformat(spec['came']), look(spec['lines'][3])
    _, name, number, unit = new

    def before(name):
        """The last such day before the list came."""
        day = came - datetime.timedelta(1)
        while (day.day, day.month) != (int(name[2]), MONTHS[name[3]]):
            day -= datetime.timedelta(1)
        return day
    first = before(name)
    assert WEEK[first.weekday()][:3] == name[1]
    depth = centimetres(number, unit)
    assert depth.denominator == 1

    def needs(line):
        day, name, _, unit = look(line)
        if 'depth' in spec['rule']:
            return {'by 100': 'm', 'by 10': 'mm', 'by 2.5': 'in'}[re.search(r'by [\d.]+(?<!\.)', spec['rule'])[0]] == unit
        if spec['rule'] in ('Add the year.', 'Put a number for the name of the month.'):
            return bool(name)
        assert spec['rule'] == 'Read the first number of the day as the month.'
        return not name and read('year-month-day', day) is None if '-' in day else not name and read('month/day/year', day) is not None
    for line in spec['lines'][:3]:
        day, other, *_ = look(line)
        ways = [] if other else [w for w in ('day/month/year', 'month/day/year') if '-' not in day and read(w, day)]
        assert other or '-' in day or len(ways) == 1, 'a day that can be read in two ways'
    letters = [l for l, line in zip('ABCD', spec['lines']) if needs(line)]
    second = look(spec['second'])[1]
    real = WEEK[before(second).weekday()]
    return [typed(first.isoformat()), int(depth), {'set': letters}, real, 'goes in' if real[:3] == second[1] else 'stays out, and the post is asked']


# ---------- question 4: somebody who moves ----------
def moves(spec):
    db = sqlite3.connect(':memory:')
    db.executescript('CREATE TABLE Visit (day TEXT, midwife INTEGER, babies INTEGER, district TEXT); CREATE TABLE Midwife (midwife INTEGER PRIMARY KEY, district TEXT)')
    db.executemany('INSERT INTO Visit VALUES (?, ?, ?, ?)', spec['rows'])
    db.executemany('INSERT INTO Midwife VALUES (?, ?)', spec['now'])

    def both():
        daily = db.execute('SELECT SUM(babies) FROM Visit JOIN Midwife USING (midwife) WHERE Midwife.district = ?', (spec['ask'],)).fetchone()[0]
        store = db.execute('SELECT SUM(babies) FROM Visit WHERE district = ?', (spec['ask'],)).fetchone()[0]
        return [daily or 0, store or 0]
    # the table of today says for each midwife what the last row of visits says
    for midwife, district in spec['now']:
        assert db.execute('SELECT district FROM Visit WHERE midwife = ? ORDER BY day DESC', (midwife,)).fetchone()[0] == district
    out = both()
    assert db.execute('UPDATE Midwife SET district = ? WHERE midwife = ? AND district <> ?', (spec['then'][1], spec['then'][0], spec['then'][1])).rowcount == 1
    return out + both()


# ---------- question 5: the daily database or the warehouse ----------
LONG = ('all the years', 'every year', 'all the shops', 'small ones', 'year after year', 'in each town', 'of the 12 cities', 'first year', 'in which month', 'year by year', 'all the cities', 'all 16 cities', 'twelve years ago')
NOW = ('at the moment', 'now?', 'today', 'at the counter', 'on the telephone', 'for tomorrow', 'this afternoon', 'just fallen', 'does sander')


def ask(spec):
    out = []
    for question in spec['asks']:
        years, now = any(w in question for w in LONG), any(w in question for w in NOW)
        assert years != now, question
        out.append('the warehouse' if years else 'the daily database')
    nights = [d for d in WEEK if d in spec['load']] or WEEK          # every day, or the days that are named
    house, waiting = 0, 0
    for day, rows in spec['rows']:
        if day in nights:                                            # at two in the morning: what has waited goes in
            house, waiting = house + waiting, 0
        waiting += rows
    assert spec['rows'][-1][0] == spec['today'] and len(spec['rows']) == 7
    at = WEEK.index(spec['today']) + 1
    while WEEK[at % 7] not in nights:
        at += 1
    return out + [house, WEEK[at % 7]]


# ---------- question 7: one of three rulers ----------
def ruler(spec):
    traps = [[Fraction(x) for x in row] for row in spec['traps']]
    shown = [Fraction(y) for _, y in spec['report']]
    rows = [x for row in traps for x in row]
    assert abs(sum(rows) / len(rows) - shown[2]) < Fraction(1, 2)
    found = []
    for i, letter in enumerate('ABC'):
        for name, size in (('millimetres', Fraction(1, 10)), ('inches', Fraction(5, 2)), ('metres', Fraction(100))):
            real = [x * size if k == i else x for k, row in enumerate(traps) for x in row]
            if all(36 <= x <= 73 for x in real):
                found.append((letter, name, sum(real) / len(real), i))
    assert len(found) == 1, found
    letter, name, mean, i = found[0]
    assert all(abs(mean - y) < 7 for y in shown[:2])
    sees = {'Show every eel of more than 150 cm.': lambda x: x > 150, 'Show every eel of less than 30 cm.': lambda x: x < 30, 'Count the rows of each trap.': lambda x: False, 'Show every row without a length.': lambda x: False}
    right = [c for c in spec['checks'] if [sees[c](x) for row in traps for x in row] == [k == i for k, row in enumerate(traps) for _ in row]]
    assert len(right) == 1
    near = round(mean)
    return [letter, name, {'range': [near - 1, near + 1]}, right[0]]


KINDS = {'A3.4.2/clean': clean, 'A3.4.2/turned': turned, 'A3.4.2/fourth': fourth, 'A3.4.2/moves': moves, 'A3.4.2/ask': ask, 'A3.4.2/ruler': ruler}
