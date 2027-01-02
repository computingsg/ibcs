"""The answers to the fresh questions of unit A3.3.2 (site/fresh/a3-0302.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order of
the blanks (see tools/fresh_answers.py). The rows of a question go into SQLite and the queries run there. Where the learner
predicts, the answer is counted a second time without any SQL. For typed SQL the query is written here once more, and
tools/sql_rows.py runs it on both sets of rows and compares it with the same rows found by loops."""
import collections
import sqlite3
import sys

import printed

sys.path.insert(0, str(printed.books / 'tools'))
from sql_rows import rows  # noqa: E402


def base(**tables):
    """A database in memory: each table with its columns and its rows."""
    con = sqlite3.connect(':memory:')
    for name, (cols, data) in tables.items():
        con.execute(f"CREATE TABLE {name} ({', '.join(cols.split())})")
        con.executemany(f"INSERT INTO {name} VALUES ({', '.join('?' * len(cols.split()))})", data)
    return con


def last(s):
    con = base(Bottle=('bottle_no language year beach_id', s['bottles']), Beach=('beach_id coast', s['beaches']))
    out, coast_of = [], dict(s['beaches'])
    for line in s['lines']:
        got = con.execute(f'SELECT Beach.beach_id, Beach.coast FROM Bottle JOIN Beach ON Bottle.beach_id = Beach.beach_id {line}').fetchall()
        col, sign, value = line.split(None, 3)[1:]
        value = value.strip("'")
        fits = {'Bottle.language': lambda b: b[1] == value, 'Beach.coast': lambda b: coast_of[b[3]] == value,
                'Bottle.year': lambda b: {'<': b[2] < int(value), '<=': b[2] <= int(value), '>': b[2] > int(value), '>=': b[2] >= int(value)}[sign] if value.isdigit() else None}[col]
        assert sorted(x[0] for x in got) == sorted(b[3] for b in s['bottles'] if fits(b))
        out.append({'set': sorted(str(x[0]) for x in got)})
    there = [b for b, c in s['beaches'] if c == s['coast']]
    found = {b[3] for b in s['bottles']}
    assert 2 <= len(there) <= 3
    return out + [sum(b in found for b in there)]


def without(s):
    con = base(Sighting=('sighting_no whale_id minutes', s['seen']), Whale=('whale_id metres', s['whales']))
    one = lambda q: con.execute(q).fetchone()[0]
    wild, tame = 'SELECT COUNT(*) FROM Sighting JOIN Whale', 'SELECT COUNT(*) FROM Sighting JOIN Whale ON Sighting.whale_id = Whale.whale_id'
    end = f" WHERE Sighting.minutes > {s['long']}"
    long = [x for x in s['seen'] if x[2] > s['long']]
    out = [one(wild), one(tame), one(wild + end), one(f"{wild}{end} AND Whale.whale_id = {s['whale']}"), one(f'{wild}{end} AND Sighting.whale_id = Whale.whale_id')]
    assert out == [len(s['seen']) * len(s['whales']), sum(x[1] is not None for x in s['seen']), len(long) * len(s['whales']), len(long), sum(x[1] is not None for x in long)]
    return out


# ---------- question 3 ----------
# what line 3 finds, in the words of the page, and the same as a test on a wish w = (member, part) and an offer o = (offer, part, member, price)
FINDS = {
    'offers': {'every offer that this member makes': lambda w, o: o[2] == w[0], 'the offer with the same number as the part': lambda w, o: o[0] == w[1],
               'every offer of the part with the same number as this member': lambda w, o: o[1] == w[0], 'every offer of the member with the same number as the part': lambda w, o: o[2] == w[1],
               'every offer of the part that this member looks for': lambda w, o: o[1] == w[1]},
    'wishes': {'the wish of the member who makes the offer': lambda w, o: w[0] == o[2], 'every wish for the part with the same number as the offer': lambda w, o: w[1] == o[0],
               'the wish of the member with the same number as the offer': lambda w, o: w[0] == o[0], 'the wish of the member with the same number as the part': lambda w, o: w[0] == o[1],
               'every wish for the part with the same number as the member': lambda w, o: w[1] == o[2], 'every wish for the part of this offer': lambda w, o: w[1] == o[1]}}


def want(s):
    wish, offer, m, offers = s['shown']['Wish'], s['shown']['Offer'], s['member'], s['ask'] == 'offers'
    con = base(Wish=('member_no part_no', wish), Offer=('offer_no part_no member_no price', offer))
    query = lambda on: (f'SELECT Offer.offer_no, Offer.price FROM Wish JOIN Offer ON {on} WHERE Wish.member_no = {m}' if offers
                        else f'SELECT Wish.member_no, Wish.part_no FROM Offer JOIN Wish ON {on} WHERE Offer.member_no = {m}')
    run = lambda on: sorted(str(x[0]) for x in con.execute(query(on)))

    def found(test):
        """Without SQL: for the one who asks, every row that the test puts beside it."""
        if offers:
            return sorted(str(o[0]) for w in wish for o in offer if w[0] == m and test(w, o))
        return sorted(str(w[0]) for w in wish for o in offer if o[2] == m and test(w, o))
    # the sentence that fits line 3: it finds the same rows for everybody, and not only for the one who asks
    everybody = lambda test: [(tuple(w), tuple(o)) for w in wish for o in offer if test(w, o)]
    a, b = s['line'].split(' = ')
    at = {'Wish.member_no': lambda w, o: w[0], 'Wish.part_no': lambda w, o: w[1], 'Offer.offer_no': lambda w, o: o[0], 'Offer.part_no': lambda w, o: o[1], 'Offer.member_no': lambda w, o: o[2]}
    words = [x for x, t in FINDS[s['ask']].items() if everybody(t) == everybody(lambda w, o: at[a](w, o) == at[b](w, o))]
    assert len(words) == 1
    same_part = lambda w, o: w[1] == o[1]
    now, should = run(s['line']), run('Wish.part_no = Offer.part_no')
    assert now == found(FINDS[s['ask']][words[0]]) and should == found(same_part) and now != should

    def count(t):
        if offers:
            return [(o.offer_no, o.price) for w in t['Wish'] for o in t['Offer'] if w.member_no == m and o.part_no == w.part_no]
        return [(w.member_no, w.part_no) for o in t['Offer'] for w in t['Wish'] if o.member_no == m and w.part_no == o.part_no]
    return [{'set': now}, {'set': should}, words[0], rows('scooters', query('Offer.part_no = Wish.part_no'), count)]


def once(s):
    con = base(Shoot=('shoot_no film_id street', s['shoots']), Film=('film_id title year', s['films']))
    there = [x for x in s['shoots'] if x[2] == s['street']]
    title = {f[0]: f[1] for f in s['films']}
    by_hand = {'SELECT Film.title': len(there), 'SELECT DISTINCT Film.title': len({title[x[1]] for x in there}), 'SELECT DISTINCT Film.film_id, Film.title': len({x[1] for x in there}),
               'SELECT DISTINCT Shoot.shoot_no, Film.title': len({x[0] for x in there})}
    counts = [len(con.execute(f"{line} FROM Shoot JOIN Film ON Shoot.film_id = Film.film_id WHERE Shoot.street = '{s['street']}'").fetchall()) for line in s['lines']]
    assert counts == [by_hand[line] for line in s['lines']]
    letters, films = counts['ABC'.index(s['list'])], len({x[1] for x in there})
    return counts + ['one for each film' if letters == films else 'too few: one film gets no letter' if letters < films else 'too many: a film gets two or more']


# ---------- question 5 ----------
LONG = dict(Mon='Monday', Tue='Tuesday', Wed='Wednesday', Thu='Thursday', Fri='Friday', Sat='Saturday', Sun='Sunday')


def brackets(s):
    con = base(Lesson=('lesson_no day hour level', s['lessons']))
    pick = lambda where: sorted(str(x[0]) for x in con.execute(f'SELECT lesson_no FROM Lesson WHERE {where}'))
    hand = lambda test: sorted(str(x[0]) for x in s['lessons'] if test(*x[1:]))
    one, two, early, late, level = (s[k] for k in ('one', 'two', 'early', 'late', 'level'))
    a, b = LONG[one], LONG[two]
    # what the line looks for when AND goes first, in words and as a test
    said, means = [(f'every lesson on {a}, and the {level} ones on {b}', lambda d, h, l: d == one or (d == two and l == level)), (f'the {level} lessons on {a}, and every one on {b}', lambda d, h, l: d == two or (d == one and l == level)),
                   (f'the lessons on {a} at {early}, and every one at {late}', lambda d, h, l: h == late or (d == one and h == early)), (f'every lesson at {early}, and the ones on {a} at {late}', lambda d, h, l: h == early or (d == one and h == late))][s['shape']]
    an = 'an easy' if level == 'easy' else 'a hard'
    wishes = {f'I want {an} lesson, on {a} or on {b}.': lambda d, h, l: l == level and d in (one, two), f'I can only come on {a}, at {early} or at {late}.': lambda d, h, l: d == one and h in (early, late),
              f'On {a} every lesson is fine. On {b} I want {an} one.': lambda d, h, l: d == one or (d == two and l == level), f'On {a} I want {an} lesson. On {b} every lesson is fine.': lambda d, h, l: d == two or (d == one and l == level),
              f'At {early} I can only come on {a}. At {late} I can come on every day.': lambda d, h, l: h == late or (d == one and h == early), f'At {early} I can come on every day. At {late} I can only come on {a}.': lambda d, h, l: h == early or (d == one and h == late)}
    out, wanted = pick(s['where']), hand(wishes[s['wish']])
    assert out == hand(means)
    # brackets round each pair of conditions, and which of them gives what the person wants
    parts = s['where'].replace(' OR ', '|OR|').replace(' AND ', '|AND|').split('|')
    first, second = f'({parts[0]} {parts[1]} {parts[2]}) {parts[3]} {parts[4]}', f'{parts[0]} {parts[1]} ({parts[2]} {parts[3]} {parts[4]})'
    with_or, with_and = (first, second) if parts[1] == 'OR' else (second, first)
    assert pick(with_and) == out and (out == wanted) != (pick(with_or) == wanted)
    return [{'set': out}, said, {'set': wanted}, 'no' if out == wanted else 'yes, round the two with OR']


# ---------- question 7 ----------
HEAPS = {
    'foghorns': ('Foghorn', 'Station', 'station_id', 'coast', ['north', 'east', 'south', 'west'],
                 [("state = 'works'", lambda r: r.state == 'works'), ("state = 'broken'", lambda r: r.state == 'broken'), ("state = 'sold'", lambda r: r.state == 'sold'), ("state IN ('works', 'broken')", lambda r: r.state != 'sold'),
                  ('built < 1930', lambda r: r.built < 1930), ('built >= 1950', lambda r: r.built >= 1950), ('built >= 1920 AND built <= 1949', lambda r: 1920 <= r.built <= 1949)], 'horn_no station_id built state'),
    'chargers': ('Charger', 'Carpark', 'park_no', 'district', ['Centre', 'Harbour', 'Hill', 'Mill'],
                 [("state = 'free'", lambda r: r.state == 'free'), ("state = 'broken'", lambda r: r.state == 'broken'), ("state = 'taken'", lambda r: r.state == 'taken'), ("state IN ('free', 'taken')", lambda r: r.state != 'broken'),
                  ('kw >= 50', lambda r: r.kw >= 50), ('kw < 50', lambda r: r.kw < 50), ('kw >= 22 AND kw <= 50', lambda r: 22 <= r.kw <= 50)], 'charger_no park_no kw state')}
STAYS = {'>': lambda a, b: a > b, '>=': lambda a, b: a >= b, '<': lambda a, b: a < b}


def heaps(s):
    child, parent, key, heap, names, asks, cols = HEAPS[s['db']]
    cond, test = asks[s['only']]
    con = base(**{child: (cols, s['shown'][0]), parent: (f'{key} {heap}', s['shown'][1])})
    head, tail = f'SELECT {heap}, COUNT(*) FROM {child} JOIN {parent} USING ({key})', f'GROUP BY {heap}'
    seen = dict(con.execute(f'{head} WHERE {cond} {tail}').fetchall())

    def count(only, limit):
        def rows_by_hand(t):
            home = {getattr(p, key): getattr(p, heap) for p in t[parent]}
            heap_of = collections.Counter(home[getattr(r, key)] for r in t[child] if not only or test(r))
            return [(h, n) for h, n in heap_of.items() if not limit or STAYS[s['sign']](n, s['limit'])]
        return rows_by_hand
    limit = f"HAVING COUNT(*) {s['sign']} {s['limit']}"
    return [str(seen[n]) if n in seen else 'no row' for n in names] + [
        rows(s['db'], f'{head} WHERE {cond} {tail}', count(True, False)), rows(s['db'], f"{head} {f'WHERE {cond}' if s['both'] else ''} {tail} {limit}", count(s['both'], True))]


# ---------- question 8 ----------
LETTERS = {
    'buses': ('Trip', 'Bus', 'bus_no', 'trip_no bus_no day line', 'bus_no kind garage', {'numbers': 'bus_no', 'garages': 'garage', 'trips': 'garage'},
              {'double': ("kind = 'double'", lambda r, p: p.kind == 'double'), 'single': ("kind = 'single'", lambda r, p: p.kind == 'single'), **{f'line{n}': (f'line = {n}', lambda r, p, n=n: r.line == n) for n in (5, 7, 9)}}),
    'pianos': ('Tuning', 'Piano', 'piano_no', 'tuning_no piano_no day minutes', 'piano_no town place', {'numbers': 'piano_no', 'towns': 'town', 'trips': 'town'},
               {**{x: (f"place = '{x}'", lambda r, p, x=x: p.place == x) for x in ('station', 'library', 'park')}, 'inside': ("place IN ('station', 'park')", lambda r, p: p.place in ('station', 'park')),
                'over60': ('minutes > 60', lambda r, p: r.minutes > 60), 'from75': ('minutes >= 75', lambda r, p: r.minutes >= 75), 'to60': ('minutes <= 60', lambda r, p: r.minutes <= 60)})}


def letter(s):
    child, parent, key, cols, others, shows, conds = LETTERS[s['db']]
    cond, test = conds[s['also']]
    days = [f'2027-05-{d:02d}' for d in range(s['from'], s['to'] + 1)]
    number, show = cols.split()[0], shows[s['want']]
    single = s['want'] == 'trips'
    what = f'{number}, {show}' if single else f'DISTINCT {show}'
    query = f"SELECT {what} FROM {child} JOIN {parent} USING ({key}) WHERE {cond} AND day >= '{days[0]}' AND day <= '{days[-1]}' ORDER BY {number + ' DESC' if single else show}"

    def fits(t):
        home = {getattr(p, key): p for p in t[parent]}
        return [(r, home[getattr(r, key)]) for r in t[child] if r.day in days and test(r, home[getattr(r, key)])]

    def count(t):
        if single:
            return sorted(((r[0], getattr(p, show)) for r, p in fits(t)), reverse=True)
        return [(x,) for x in sorted({getattr(p, show) for r, p in fits(t)})]
    plain = {n: [collections.namedtuple(n, c.split())(*r) for r in data] for n, c, data in ((child, cols, s['shown'][0]), (parent, others, s['shown'][1]))}
    con = base(**{child: (cols, s['shown'][0]), parent: (others, s['shown'][1])})
    out = con.execute(query).fetchall()
    assert out == count(plain)
    good = [r[0] for r, p in fits(plain)]
    listed = [x[0] for x in out]
    shown = [[str(x) for x in listed]] if s['want'] in ('numbers', 'trips') else [len(listed), listed[0], listed[-1]]
    return ['it fits' if n in good else 'it does not' for n in s['tries']] + shown + [rows(s['db'], query, count, order=[0])]


KINDS = {'A3.3.2/last': last, 'A3.3.2/without': without, 'A3.3.2/want': want, 'A3.3.2/once': once, 'A3.3.2/brackets': brackets, 'A3.3.2/heaps': heaps, 'A3.3.2/letter': letter}
