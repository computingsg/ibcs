"""The answers to the fresh questions of unit A3.2.6 (site/fresh/a3-0206.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order of
the blanks (see tools/fresh_answers.py). The printed rows are typed into real tables in SQLite, cut there, and put together
again by a JOIN, so that every row that comes out is counted and every cell that has to change is found. For the wishes, the
prices and the lists, the rules are read from the sentences, and code/normal_forms.py tries every set of columns."""
import re
import sqlite3
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import normal_forms as NF  # noqa: E402


def table(db, name, cols, rows, key=None):
    db.execute(f'CREATE TABLE {name} (' + ', '.join(cols) + (f", PRIMARY KEY ({', '.join(key)})" if key else '') + ')')
    db.executemany(f"INSERT INTO {name} VALUES ({', '.join('?' * len(cols))})", rows)


def one(db, query, *values):
    return db.execute(query, values).fetchone()[0]


# ---------- question 1: the log is typed in, cut into its four tables, and then the next trip goes in ----------
FOUR = {'Trip': ('trip', 'day'), 'Visit': ('trip', 'buoy'), 'Buoy': ('buoy', 'channel'), 'Channel': ('channel', 'depth_m')}


def rows(spec):
    db = sqlite3.connect(':memory:')
    table(db, 'Log', ('trip', 'day', 'buoy', 'channel', 'depth_m'), spec['log'], ('trip', 'buoy'))
    for name, cols in FOUR.items():
        db.execute(f"CREATE TABLE {name} ({', '.join(cols)}, PRIMARY KEY ({'trip, buoy' if name == 'Visit' else cols[0]}))")
        db.execute(f"INSERT INTO {name} SELECT DISTINCT {', '.join(cols)} FROM Log")      # stops when a key comes twice: then the log breaks a rule of the page
    back = db.execute('SELECT trip, day, buoy, channel, depth_m FROM Trip NATURAL JOIN Visit NATURAL JOIN Buoy NATURAL JOIN Channel ORDER BY trip, buoy').fetchall()
    assert back == [tuple(r) for r in spec['log']]

    def sizes():
        return [one(db, f'SELECT COUNT(*) FROM {name}') for name in FOUR]
    before, columns = sizes(), sum(len(db.execute(f'PRAGMA table_info({name})').fetchall()) for name in FOUR)
    new, channel = spec['next'], dict(spec['next']['news'])
    db.execute('INSERT INTO Trip VALUES (?, ?)', (new['trip'], 'later'))
    for buoy in new['buoys']:
        if not one(db, 'SELECT COUNT(*) FROM Buoy WHERE buoy = ?', buoy):
            if not one(db, 'SELECT COUNT(*) FROM Channel WHERE channel = ?', channel[buoy]):
                db.execute('INSERT INTO Channel VALUES (?, ?)', (channel.get(buoy), None))
            db.execute('INSERT INTO Buoy VALUES (?, ?)', (buoy, channel.pop(buoy)))
        db.execute('INSERT INTO Visit VALUES (?, ?)', (new['trip'], buoy))
    assert not channel                                                                   # each buoy that the page calls new was new
    after = sizes()
    longest = one(db, 'SELECT MAX(n) FROM (SELECT COUNT(*) AS n FROM Log GROUP BY trip)')
    assert longest == spec['wide']
    now = one(db, 'SELECT MAX(n) FROM (SELECT COUNT(*) AS n FROM Visit GROUP BY trip)')
    return before + [b - a for a, b in zip(before, after)] + [now - longest, sum(len(db.execute(f'PRAGMA table_info({name})').fetchall()) for name in FOUR) - columns]


# ---------- question 2: the old sheet comes back by a JOIN ----------
def back(spec):
    db = sqlite3.connect(':memory:')
    table(db, 'Flight', ('flight_no', 'minutes', 'balloon_no'), spec['flight'], ('flight_no',))
    table(db, 'Balloon', ('balloon_no', 'seats', 'shape'), spec['balloon'], ('balloon_no',))
    table(db, 'Shape', ('shape', 'height_m'), spec['shape'], ('shape',))
    db.execute('CREATE TABLE Sheet AS SELECT * FROM Flight NATURAL JOIN Balloon NATURAL JOIN Shape')
    assert one(db, 'SELECT COUNT(*) FROM Sheet') == len(spec['flight'])
    line = db.execute('SELECT minutes, seats, shape, height_m FROM Sheet WHERE flight_no = ?', (spec['ask'],)).fetchone()
    beside = [f for f, in db.execute('SELECT flight_no FROM Sheet WHERE shape = ?', (spec['beside'],))]
    changed = [db.execute(f'UPDATE {name} SET height_m = height_m + 1 WHERE shape = ?', (spec['wrong'],)).rowcount for name in ('Sheet', 'Shape')]
    return list(line) + [{'set': beside}] + changed


# ---------- question 3: whose fact is it? The sentence says it ----------
def owner(say):
    for table_, sign in (('Breed', r'\bbreed\b'), ('Call', r'\bthe call\b|\bsearch(ed)?\b|called for help'), ('Handler', r'\bhandler\b'), ('Dog', r'\bdog\b')):
        if re.search(sign, say):
            return table_
    raise AssertionError(say)


def same(spec):
    places = [[owner(say) for say in sentences] for _, *sentences in spec['words']]
    assert all(a != b for a, b in places) and sorted(places[0]) == ['Call', 'Dog']
    # the first word becomes a column of two tables: each call writes one value into Call, and the value in Dog is written over
    db = sqlite3.connect(':memory:')
    table(db, 'Dog', ('dog_no', 'word'), [(d, 'today') for d in sorted({r[2] for r in spec['call']})], ('dog_no',))
    table(db, 'Call', ('call_no', 'dog_no', 'word'), [(r[0], r[2], 'then') for r in spec['call']], ('call_no',))
    for n in range(spec['more']):
        db.execute('UPDATE Dog SET word = ? WHERE dog_no = ?', (f'new {n}', spec['dog']))
        db.execute('INSERT INTO Call SELECT MAX(call_no) + 1, ?, ? FROM Call', (spec['dog'], f'new {n}'))
    return [t for pair in places for t in pair] + [one(db, f'SELECT COUNT(word) FROM {t} WHERE dog_no = ?', spec['dog']) for t in places[0]]


# ---------- question 5: the tables are filled, and every cell is counted ----------
def cells(spec):
    job, plane, truck = ['job_no', *spec['own'], 'type', 'truck_no'], ['type', *spec['plane']], ['truck_no', *spec['truck']]
    whole = NF.reach(job, [(('type',), spec['plane']), (('truck_no',), spec['truck'])])
    assert len(whole) == len(job) + len(spec['plane']) + len(spec['truck'])
    out, words = [], []

    def filled(sizes):
        jobs = [{c: (i % sizes[1] if c == 'type' else i % sizes[2] if c == 'truck_no' else i) for c in job} for i in range(sizes[0])]
        big = [dict(j, **{c: j['type'] for c in spec['plane']}, **{c: j['truck_no'] for c in spec['truck']}) for j in jobs]
        small = [[{c: r[c] for c in names} for r in {tuple(r[c] for c in names): r for r in big}.values()] for names in (job, plane, truck)]
        assert [len(t) for t in small] == list(sizes)
        return sum(len(r) for r in big), sum(len(r) for t in small for r in t)
    for sizes in spec['days']:
        a, b = filled(sizes)
        out += [a, b]
        words.append('the list' if a < b else 'the three tables' if b < a else 'both the same')
    jobs, types, trucks = spec['days'][1]
    a, b = filled((jobs, types, trucks))
    c, d = filled((jobs + 1, types, trucks))
    return out + words + [c - a, d - b]


# ---------- question 6: the cut, and the JOIN that should bring the list back ----------
def forgot(spec):
    def cut(clean):
        db = sqlite3.connect(':memory:')
        table(db, 'List', ('tray', 'load', 'oven', 'starts'), clean, ('tray',))
        db.execute('CREATE TABLE Loads AS SELECT DISTINCT load, oven, starts FROM List')
        db.execute(f"CREATE TABLE Trays AS SELECT DISTINCT tray, {spec['on']} AS way FROM List")
        assert one(db, 'SELECT COUNT(*) FROM Loads') == one(db, 'SELECT COUNT(DISTINCT load) FROM List') == one(db, "SELECT COUNT(DISTINCT oven || ' ' || starts) FROM List")      # an oven takes one load at a time
        db.execute(f"CREATE TABLE Out AS SELECT tray, load, oven, starts FROM Loads JOIN Trays ON Loads.{spec['on']} = Trays.way")
        never = one(db, 'SELECT COUNT(*) FROM (SELECT * FROM Out EXCEPT SELECT * FROM List)')
        assert one(db, 'SELECT COUNT(*) FROM (SELECT * FROM List EXCEPT SELECT * FROM Out)') == 0      # nothing of the list is missing
        return db, one(db, 'SELECT COUNT(*) FROM Out'), never
    db, out, never = cut(spec['clean'])
    called, real = (one(db, f'SELECT COUNT(*) FROM {t} WHERE load = ?', spec['cold']) for t in ('Out', 'List'))
    _, then, wrong = cut(spec['clean'] + spec['late'])
    # when does it hold? Two loads that agree in this column and in nothing else are made up, and the JOIN is tried on them
    a, b = [1, 1, 'A', '7:30'], [2, 2, 'B', '9:00']
    b[['tray', 'load', 'oven', 'starts'].index(spec['on'])] = a[['tray', 'load', 'oven', 'starts'].index(spec['on'])]
    if spec['on'] == 'load':      # two rows with one load agree in everything else as well
        b = [2, 1, 'A', '7:30']
    strangers = cut([a, b])[2]
    when = {'oven': 'only while no oven has a second load', 'starts': 'only while no two loads start at the same time'}[spec['on']] if strangers else 'on every day'
    return [out, never, called, real, then, wrong, when]


# ---------- question 7: what was paid, and what the shop asks today ----------
def once(spec):
    db = sqlite3.connect(':memory:')
    table(db, 'Wood', ('wood_no', 'kind', 'price'), spec['wood'], ('wood_no',))
    cols = [c for c in spec['cols']]
    table(db, 'Line', [f'"{c}"' for c in cols], spec['line'], ('order_no', 'wood_no'))
    paid = one(db, 'SELECT SUM(baskets * price) FROM Line WHERE order_no = ?', spec['order'])
    today = one(db, 'SELECT SUM(baskets * Wood.price) FROM Line JOIN Wood ON Line.wood_no = Wood.wood_no WHERE order_no = ?', spec['order'])
    db.execute('UPDATE Wood SET price = ? WHERE kind = ?', (spec['later'], spec['kind']))
    refund = one(db, 'SELECT Line.price FROM Line JOIN Wood ON Line.wood_no = Wood.wood_no WHERE order_no = ? AND Wood.kind = ?', spec['order'], spec['kind'])
    rules = [(('order_no', 'wood_no'), ('baskets', 'price')), (('order_no',), ('day',)), (('wood_no',), ('kind',)), (('baskets', 'price'), ('sum',))]
    rules = [(a, tuple(x for x in b if x in cols)) for a, b in rules]
    for a, b in rules:      # the printed rows do not speak against a rule, and the price does speak against the wrong idea
        assert not b or not NF.breaks([dict(zip(cols, r)) for r in spec['line']], a, b)
    wood = {k: p for k, _, p in spec['wood']}
    assert any(r[cols.index('price')] != wood[r[cols.index('wood_no')]] for r in spec['line'])
    keys = NF.keys(cols, rules)
    assert keys == [('order_no', 'wood_no')]
    n, why = NF.form(cols, rules)
    leave = list(why[1]) if why else ['none']
    assert len(leave) == 1
    return [refund, paid, today, f'{n}NF', leave[0]]


# ---------- question 9: from the rules to the tables, step by step ----------
SPOKEN = {'rocket': r'rockets?|kind'}
# what somebody wants to find out: the key that is known, and the column that is asked for. None: who or what belongs together
ASKS = {
    'who was on which flight': None, 'who an astronaut works for': ('astronaut', 'agency'), 'which agency runs a flight': ('flight', 'agency'),
    'which kinds of rocket a show had': None, 'who makes a kind of rocket': ('rocket', 'maker'), 'who made the rockets of a show': ('show', 'maker'),
    'which animals were on a trip': None, 'to which zoo an animal belongs': ('animal', 'zoo'), 'to which zoo a trip went': ('trip', 'zoo'),
    'which texts were in an exam': None, 'which teacher found a text': ('text', 'teacher'), 'who is in charge of an exam': ('exam', 'teacher'),
    'which voices read a book': None, 'in which studio a voice works': ('voice', 'studio'), 'where a book was recorded': ('book', 'studio'),
    'which machines were at a site': None, 'to which firm a machine belongs': ('machine', 'firm'), 'which firm works at a site': ('site', 'firm'),
    'on which day a flight starts': ('flight', 'starts_on'), 'in which town an agency has its head office': ('agency', 'head_office'),
    'how high a kind of rocket climbs': ('rocket', 'height_m'), 'how high rockets may climb in a show': ('show', 'height_m'), 'what a maker asks for a rocket': ('maker', 'price'),
    'the telephone of a maker': ('maker', 'phone'), 'when an animal was born': ('animal', 'born_on'), 'the telephone of a zoo': ('zoo', 'phone'), 'the telephone on board of a trip': ('trip', 'phone'),
    'which vet went with a trip': ('trip', 'vet'), 'how long an exam lasts': ('exam', 'minutes'), 'how many points a text brings': ('text', 'points'),
    'how long a text is': ('text', 'words'), 'which language a teacher teaches': ('teacher', 'language'), 'the telephone of a teacher': ('teacher', 'phone'), 'when a book comes out': ('book', 'comes_out'), 'how long a book lasts': ('book', 'minutes'),
    'what a studio pays': ('studio', 'fee'), 'which microphones a studio has': ('studio', 'microphone'), 'when the work at a site begins': ('site', 'begins_on'),
    'how many days the work at a site takes': ('site', 'days'), 'the telephone of a firm': ('firm', 'phone'), 'which helmets a firm has': ('firm', 'helmet'), 'which helmets a site has': ('site', 'helmet'),
    'the telephone of a site': ('site', 'phone'), 'how heavy a machine is': ('machine', 'weight_t'), 'in which town a firm has its office': ('firm', 'town'),
}


def decides(rule, things, top):
    """Which keys does a value hang on, as its rule says it? things: the words for the two keys; top: the word for the third."""
    say = rule.lower()
    if re.match(rf'(each|an?) {top}\b', say):
        return (top,)
    say = re.sub(r'\b(on|for|at) (every|all its|all) \w+', '', say)      # "the same on every flight": the flight does not matter
    say = re.sub(r'\ball \w+', '', say)                                   # "all rockets of a show": which rocket it is does not matter
    return tuple(key for word, key in things if re.search(rf"\b({SPOKEN.get(word, word + 's?')})\b", say))


def four(spec):
    (one_, key1), (two, key2) = spec['three']
    both, top, cols = spec['both'], spec['top'], spec['list']
    fk, words = top.lower(), {key1.removesuffix('_no'): key1, key2.removesuffix('_no'): key2}
    rules = [(decides(rule, list(words.items()), fk), (c,)) for c, rule in spec['rules']]
    assert all(a for a, _ in rules), spec['rules']
    assert cols[:2] == [key1, key2] and sorted(cols[2:]) == sorted(c for c, _ in spec['rules'])
    assert [set(k) for k in NF.keys(cols, rules)] == [{key1, key2}] and NF.form(cols, rules)[0] == 1

    def form(names):
        return NF.form(names, [r for r in rules if set(r[0]) | set(r[1]) <= set(names)])
    # the step to 2NF: what a part of the key decides goes with that part
    after = {c: one_ if c in NF.reach((key1,), rules) else two if c in NF.reach((key2,), rules) else both for c, _ in spec['rules']}
    tables = {one_: [key1], two: [key2], both: [key1, key2]}
    for c, t in after.items():
        tables[t].append(c)
    home = after[fk]
    assert home != both and all(form(t)[0] == (2 if name == home else 3) for name, t in tables.items())
    # the step to 3NF: what a column that is no key decides goes with that column
    assert form(tables[home])[1][0] == (fk,)
    moves = [c for a, (c,) in rules if a == (fk,)]
    tables[home] = [c for c in tables[home] if c not in moves]
    tables[top] = [fk, *moves]
    assert all(form(t)[0] == 3 for t in tables.values())
    # a list is made up by the rules, cut into the four tables, and joined again
    rows_ = []
    for a in range(5):
        for b in range(4):
            if (a + b) % 3:
                row = {key1: a, key2: b}
                row[fk] = f'{fk} {(a if home == one_ else b) // 2}'
                for left, (c,) in rules:
                    if c != fk:
                        row[c] = ' '.join([c, *(str(row[x]) for x in left)])
                rows_.append(row)
    keyed = {one_: [key1], two: [key2], both: [key1, key2], top: [fk]}

    def joined(tables):
        db = sqlite3.connect(':memory:')
        table(db, 'List_', cols, [[r[c] for c in cols] for r in rows_], (key1, key2))
        for name, names in tables.items():
            whole = set(keyed[name]) <= set(names)
            db.execute(f"CREATE TABLE T{name} ({', '.join(names)}" + (f", PRIMARY KEY ({', '.join(keyed[name])})" if whole else '') + ')')
            db.execute(f"INSERT INTO T{name} SELECT DISTINCT {', '.join(names)} FROM List_")
        here = [c for c in cols if any(c in t for t in tables.values())]
        db.execute(f"CREATE TABLE Again AS SELECT {', '.join(here)} FROM " + ' NATURAL JOIN '.join(f'T{n}' for n in (both, one_, two, top)))
        return one(db, f"SELECT COUNT(*) FROM (SELECT {', '.join(here)} FROM Again EXCEPT SELECT {', '.join(here)} FROM List_)"), one(db, 'SELECT COUNT(*) FROM Again')
    assert joined(tables) == (0, len(rows_))
    # the friend's tables: what is asked for is looked up from key to key
    col, where = spec['gone']
    assert col in tables[where] and col in (key1, key2, fk)
    left = dict(tables, **{where: [c for c in tables[where] if c != col]})
    assert joined(left)[0] > 0                                       # rows come out that never were in the list

    def found(ask):
        if ask is None:
            return {key1, key2} <= set(left[both])
        start, goal = words.get(ask[0], ask[0]), ask[1]
        assert goal in cols and start in (key1, key2, fk), (ask, cols)
        have = {start}
        for _ in left:
            have |= set().union(*(set(left[t]) for t in left if set(keyed[t]) <= set(left[t]) and set(keyed[t]) <= have))
        return goal in have
    asks = []
    for say in spec['lost']:
        plain = re.fullmatch(r'the (\w+) of an? (?:kind of )?(\w+)', say)
        asks.append(ASKS[say] if say in ASKS else (plain[2], plain[1]))
    gone = [say for say, ask in zip(spec['lost'], asks) if not found(ask)]
    assert len(gone) == 1, (gone, spec)
    return [after[c] for c, _ in spec['rules']] + [f'moves to {top}' if c in moves else 'stays' for c in spec['asked']] + [f'{home} and {top}', gone[0]]


KINDS = {'A3.2.6/rows': rows, 'A3.2.6/back': back, 'A3.2.6/same': same, 'A3.2.6/cells': cells, 'A3.2.6/forgot': forgot,
         'A3.2.6/once': once, 'A3.2.6/four': four}
