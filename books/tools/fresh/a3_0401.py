"""The fresh questions of unit A3.4.1, other stores than linked tables, answered a second time. site/fresh/a3-0401.js makes them.

Nothing here knows how the JavaScript works an answer out. Documents are read as JSON and put into a real table, whose empty
cells are counted there. The store in RAM is followed minute by minute, with its copy and its power cut. The arrows are
followed along every way. Each bench looks for its own square, each tractor and each day for its own machine, and the year
of the shop goes by day by day.

  python3 tools/fresh-answers.py all A3.4.1      what fresh-answers.py gets for its own questions
"""
import difflib
import itertools
import json
import math
import re
import sqlite3


# ---------- question 1: one more thing to keep ----------
def more(spec):
    old, late = [json.loads(x) for x in spec['old']], json.loads(spec['late'])
    before = json.dumps(old)
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE things (sheet INTEGER)')             # one column of our own, which does not count

    def columns():
        return [c[1] for c in db.execute('PRAGMA table_info(things)')][1:]

    def put(doc):
        added = [name for name in doc if name not in columns()]
        for name in added:
            db.execute(f'ALTER TABLE things ADD COLUMN "{name}"')
        names = ', '.join(f'"{n}"' for n in doc)
        db.execute(f'INSERT INTO things (sheet, {names}) VALUES (1{", ?" * len(doc)})', list(doc.values()))
        return added

    for doc in old:
        put(doc)
    first, rows_before = len(columns()), db.execute('SELECT COUNT(*) FROM things').fetchone()[0]
    added = put(late)
    rows = db.execute('SELECT COUNT(*) FROM things').fetchone()[0]
    empty = sum(db.execute(f'SELECT COUNT(*) FROM things WHERE "{c}" IS NULL').fetchone()[0] for c in columns())
    store = old + [late]
    changed = sum(a != b for a, b in zip(json.loads(before), store))
    return [first, rows * len(columns()), empty, rows_before if added else 0, changed]


# ---------- question 3: who types the documents ----------
FIELDS = ['no', 'height_m', 'walk_min', 'drops', 'swim']


def typed(spec):
    docs = [json.loads(x) for x in spec['lines']]
    ask, limit = spec['ask'], spec['limit']

    def given(all_docs):
        out = []
        for d in all_docs:
            v = d.get(ask)
            if type(v) is int and (v > limit if spec['more'] else v < limit):
                out.append(str(d['no']))
        return out

    faults = []
    for d in docs:
        for name, v in d.items():
            if name not in FIELDS:
                faults.append((d, name, 'the name of a field'))
            elif name != 'swim' and isinstance(v, str):
                faults.append((d, name, 'a text where a number belongs'))
            elif name == 'height_m' and v > 90 or name == 'walk_min' and v < 5:
                faults.append((d, name, 'the unit of a number'))
    assert len(faults) == 1, faults
    bad, name, what = faults[0]
    good = dict(bad)
    if what.startswith('the name'):
        near = difflib.get_close_matches(name, [f for f in FIELDS if f not in bad], 1, 0.3)[0]
        good[near] = good.pop(name)
    elif what.startswith('a text'):
        good[name] = int(re.match(r'\d+', bad[name]).group())
    else:
        good[name] = bad[name] // 100 if name == 'height_m' else bad[name] * 60
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE falls (' + ', '.join(f'{f} {"TEXT" if f == "swim" else f"INTEGER CHECK ({f} IS NULL OR typeof({f}) = {chr(39)}integer{chr(39)})"}' for f in FIELDS) + ')')
    try:
        db.execute(f'INSERT INTO falls ({", ".join(bad)}) VALUES ({", ".join("?" * len(bad))})', list(bad.values()))
        then = 'the row goes in, and no message comes'
    except sqlite3.Error:
        then = 'an error message comes at once'
    return [{'set': given(docs)}, bad['no'], what, {'set': given([good if d is bad else d for d in docs])}, then]


# ---------- question 5: the time, and then a power cut ----------
def minute(t):
    h, m = t.split(':')
    return int(h) * 60 + int(m)


def kept(spec):
    first, cut, after = minute(spec['first']), minute(spec['cut']), minute(spec['after'])
    saved = None if spec['saved'] is None else minute(spec['saved'])
    asked = {}
    for board, code, end in spec['rows']:
        start = minute(end)
        for _ in range(spec['lasts']):                            # back from the end, one minute after the other
            start -= 1
        asked.setdefault(start, []).append((board, code, minute(end)))
    ram, disk, seen, wanted = {}, None, None, None
    for now in range(min(asked), after + 1):
        for board, code, end in asked.get(now, []):
            ram[board] = end
            if code == spec['pass']:
                wanted = now
        ram = {b: e for b, e in ram.items() if e > now}
        if now == saved:
            disk = dict(ram)
        if now == first:
            seen = sorted(ram)
        if now == cut:
            ram = {}                                              # no power
        if now == after:
            ram = {b: e for b, e in (disk or {}).items() if e > now}
    facts = []
    for f in spec['facts']:
        m = re.fullmatch(r'for whom board (\d+) is kept', f)
        facts.append(('yes' if int(m.group(1)) in ram else 'no') if m else 'yes')   # the other facts stand in Board or in Loan, and a disk keeps them
    h, m = divmod(wanted, 60)
    return [{'set': [str(b) for b in seen]}, {'text': [f'{h}:{m:02}', f'{h}.{m:02}', f'{h}{m:02}']}, len(ram)] + facts


# ---------- question 6: backwards, from the arrows to the languages ----------
def teach(spec):
    can = {i + 1: set(c) for i, c in enumerate(spec['can'])}
    arrows = set()
    for a, b, way in spec['links']:
        arrows.add((int(a), int(b)))
        if way == 'both':
            arrows.add((int(b), int(a)))
    tongues = set().union(*can.values())
    wants = {}
    for p in can:
        fits = [t for t in tongues if t not in can[p] and {q for q in can if t in can[q]} == {b for a, b in arrows if a == p}]
        assert len(fits) == 1, (p, fits)
        wants[p] = fits[0]
    p = spec['person']
    pair = any((p, q) in arrows and (q, p) in arrows for q in can)
    rings = [r for r in itertools.permutations(can, 3) if {(r[0], r[1]), (r[1], r[2]), (r[2], r[0])} <= arrows]
    ring = any(p in r for r in rings)
    way = {(True, True): 'in both', (True, False): 'only in a pair', (False, True): 'only in a ring', (False, False): 'in neither'}[pair, ring]
    chains = [r for r in rings if r[0] == spec['one']]
    assert len(chains) == 1, chains
    learner = spec['learner']
    assert wants[learner] == spec['tongue']
    can[learner].add(spec['tongue'])
    now = {(a, b) for a in can if a != learner for b in can if a != b and wants[a] in can[b]}
    return [wants[q] for q in spec['two']] + [way, [str(q) for q in chains[0][1:]], sum(b == learner for a, b in now - arrows)]


# ---------- question 7: nine squares, not the whole map ----------
def near(spec):
    def square(x, y):
        return [n for n in range(6) if n * 100 < x < n * 100 + 100][0], [n for n in range(5) if n * 100 < y < n * 100 + 100][0]

    me = square(*spec['you'])
    round_me = {(me[0] + i, me[1] + j) for i in (-1, 0, 1) for j in (-1, 0, 1)}
    measured = [b for b in spec['benches'] if square(*b[1:]) in round_me]
    far = {b[0]: math.hypot(b[1] - spec['you'][0], b[2] - spec['you'][1]) for b in measured}
    a, b = spec['two']
    shown = {(True, True): 'both', (True, False): f'only bench {a}', (False, True): f'only bench {b}', (False, False): 'neither'}[far[a] <= 100, far[b] <= 100]
    best = min(far, key=far.get)
    towns = []
    for side in (20, 200):                                        # 400 squares and 40,000: go through all of them
        mid = side // 2
        towns.append(sum(spec['each'] for x in range(side) for y in range(side) if abs(x - mid) < 2 and abs(y - mid) < 2))
    return [len(measured), shown, best, 'yes' if square(*next(b[1:] for b in spec['benches'] if b[0] == best)) == me else 'no'] + towns


# ---------- question 9: the key of each row ----------
def stretch(spec):
    by_day, by_number = {}, {}
    for where, cuts in ((by_day, spec['days']), (by_number, spec['numbers'])):
        for machine, (low, high) in enumerate(cuts, 1):
            for x in range(low, high + 1):
                assert x not in where
                where[x] = machine

    def asked(tractors, days):                                    # the machines on which rows of these tractors and days stand, for each key
        rows = [(d, t) for d in days for t in tractors]
        return len({by_day[d] for d, t in rows}), len({by_number[t] for d, t in rows})

    low, high, since, today = spec['send']
    one, day = spec['row']
    a1, a2, d1, d2 = spec['A']
    e1, e2 = spec['B']
    return [*asked(range(low, high + 1), range(since, today + 1)), by_day[day], by_number[one],
            *asked(range(a1, a2 + 1), range(d1, d2 + 1)), *asked(sorted(by_number), range(e1, e2 + 1))]


# ---------- question 10: who does the work, and what it costs ----------
# what is true after the move, and why
TRUE = {
    'need not install updates of the database': True,             # the firm in the cloud does it
    'need not decide any more who may read': False,               # only the shop knows who works there, and for what
    'The other copies of the database bring it back': False,      # the copies delete the list as well
    'another one with a copy can take over': True,                # this is what copies are for
    'can rent more machines before its busy days': True,
    'even when its own line to the internet is down': False,      # the database is somewhere else now
    'need not buy new disks': True,
    'A weak password of a helper does no harm': False,
    'The law on personal data no longer concerns': False,         # the customers are still its own
    'kept in another place, can bring back a list': True,         # a back-up does not follow what happens afterwards
    'pays the same for every month': False,                       # it pays for the machines that it rents
    'notices when a wrong price was typed in': False,             # only the shop knows the right one
}


def rent(spec):
    buy = hire = cost = 0
    for day in range(365):
        needed = spec['machines'] if day < spec['busy'] else 1
        buy += spec['machines']
        hire += needed
        cost += needed * spec['times']
    truth = []
    for s in spec['sentences']:
        found = [v for k, v in TRUE.items() if k in s]
        assert len(found) == 1, s
        truth.append('right' if found[0] else 'wrong')
    assert cost != buy
    return [buy, hire, cost, 'way 2' if cost < buy else 'way 1'] + truth


KINDS = {'A3.4.1/more': more, 'A3.4.1/typed': typed, 'A3.4.1/kept': kept, 'A3.4.1/teach': teach, 'A3.4.1/near': near, 'A3.4.1/stretch': stretch, 'A3.4.1/rent': rent}
