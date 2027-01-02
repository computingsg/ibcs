"""The answers to the fresh questions of unit A3.3.1 (site/fresh/a3-0301.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order of
the blanks (see tools/fresh_answers.py). Every statement of a question runs on real tables, on the laptop of code/slips.py,
the model that the unit's pages were made from, and the tables are counted or looked at afterwards. What a wish in words asks
for is written down here once more, sentence by sentence, and the statement beside it has to do just that."""
import re
import sqlite3
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import slips as S  # noqa: E402


def kind_of(v):
    return 'INTEGER' if isinstance(v, int) else 'VARCHAR(40)'


def laptop(tables, numbered=()):
    """tables: [name, columns, rows, or how many rows]. numbered: the tables whose first column gets its number from the database."""
    db = sqlite3.connect(':memory:')
    for name, cols, rows in tables:
        if isinstance(rows, int):
            rows = [[i + 1] * len(cols) for i in range(rows)]
        types = [kind_of(v) for v in rows[0]] if rows else ['INTEGER'] * len(cols)
        if name in numbered:
            types[0] = 'INTEGER PRIMARY KEY AUTOINCREMENT'
        db.execute(f"CREATE TABLE {name} ({', '.join(f'{c} {t}' for c, t in zip(cols, types))})")
        db.executemany(f"INSERT INTO {name} VALUES ({', '.join('?' * len(cols))})", rows)
    return S.Laptop(db)


def picture(a):
    """Everything that stands in the database: each table with its columns and its rows."""
    return {t: ([c[1] for c in a.db.execute(f'PRAGMA table_info({t})')], a.db.execute(f'SELECT * FROM {t} ORDER BY rowid').fetchall()) for t in a.tables()}


# ---------- question 1: what a wish asks for, and the statement that does it ----------
DAYS = [[f'2027-0{m}-{d:02d}', 'somewhere'] for m in (5, 6) for d in range(1, 29)]
SCENES = [
    ([['Tool', ['tool_no', 'kind', 'shelf'], [[i, 'ladder' if i % 2 else 'saw', 12] for i in range(1, 91)]], ['Loan', ['loan_no', 'tool_no', 'due'], 7], ['Member', ['member_no', 'street'], 9]], 'Loan'),
    ([['Boat', ['boat_no', 'shape', 'seats'], [[i, 'swan', 2 if i < 91 else i - 90] for i in range(1, 100)]], ['Trip', ['trip_no', 'boat_no', 'minutes'], 12], ['Jetty', ['jetty_no', 'side'], 3]], 'Trip'),
    ([['Horn', ['horn_no', 'kind', 'made'], [[i, 'tuba', 1926] for i in range(1, 91)]], ['Concert', ['day', 'town'], DAYS], ['Uniform', ['uniform_no', 'size'], 30], ['Loan', ['loan_no', 'horn_no', 'player_no'], 8]], 'Loan'),
    ([['Figure', ['figure_no', 'room', 'height_cm'], [[i, 'kings', 110 + i] for i in range(1, 91)]], ['Repair', ['repair_no', 'figure_no', 'part'], [[i, i, 'hand'] for i in range(20, 25)]], ['Lamp', ['lamp_no', 'colour'], 14]], 'Repair'),
    ([['Alpaca', ['alpaca_no', 'colour', 'age'], [[i, 'white', 12] for i in range(1, 91)]], ['Walk', ['walk_no', 'day', 'guests'], [[i, '2027-01-02', 5] for i in range(1, 91)]], ['Path', ['path_no', 'km'], 4]], 'Walk'),
]
ASKS = {
    'look': ['Which ladders do we have?', 'Which boats have # seats?', 'How many tubas are there?', 'Which figures are taller than # cm?', 'How old is alpaca #?'],
    'a row comes in': ['Somebody has given us one more saw. Put it on the list, on shelf #.', 'A new boat has come. It is a whale with # seats.', 'We play one more concert, on # May in the town of Sundal.',
                       'The nose of figure # has melted. Write it down as repair #.', 'One more walk on # March, please, for # guests.'],
    'a cell changes': ['Drill # lies on shelf # now.', 'We have put one more seat into boat #, so it has # now.', 'Horn # is from #, and not from #.', 'Last night we carried figure # into the room of the singers.',
                       'It is the birthday of alpaca #. It is # years old now.'],
    'a row goes': ['Ladder # is broken. Take it off the list.', 'Boat # has sunk. It should not be on the list any more.', 'The concert of # June will not take place.',
                   'Figure # stood too close to a heater. There is nothing left of it, so take it off the list.', 'There will be a storm on Saturday. Walk # will not take place.'],
    'a table is made': ['Nobody writes down the repairs. From now on there should be a list of them.', 'We have life jackets now, and no list for them. Make one.', 'Our sheet music has no list at all. It should get one.',
                        'Each figure has several costumes now. The costumes need a list of their own.', 'We begin to sell wool, and nothing in the database has to do with wool yet.'],
    'a column comes in': ['How heavy is each tool? There is no place to write that down yet. Make one.', 'The list should also say what colour each boat has. So far it cannot.',
                          'For each concert we have to know when the bus leaves. So far the list has only the day and the town.', 'The list does not say who made a figure. From now on it should, for each of them.',
                          'Some alpacas spit. For each one the list should say if it does, and there is no room for that yet.'],
    'a column goes': ['The shelves are gone. So take the shelf out of the list, for every tool.', 'Every trip is # minutes long now. The minutes can leave the list of trips.',
                      'Nobody is sure when our horns were made. Take the year out, for all of them.', 'Nobody asks how tall a figure is. That number can go, for all of them.',
                      'We do not count the guests any more. Their number can leave the list of walks altogether.'],
    'a table goes': ['The members are kept somewhere else now. Nobody needs their list here, not even empty.', 'There is only one jetty left. We do not need a list of jetties any more, not even an empty one.',
                     'We have given the old uniforms away. Their list is of no use, not even empty.', 'Another firm looks after the lamps now. We do not need a list of them, not even an empty one.',
                     'We only use one path now. The list of paths has no use, not even empty.'],
    'empty, and from 1 again': ['The year is over. Empty the list of loans, and let its numbers begin at # again.', 'A new summer begins. No old trip stays on the list, and the first new one gets the number #.',
                                'The trial with the loans is over. Tomorrow the same list starts empty, with loan number #.', 'All repairs are done. Clear their list, and give the next repair the number #.',
                                'A new season begins. All old walks go, and the count of the walks starts at # again.'],
    'a login gets a right': ['From today the login counter may look at the loans.', 'The login kiosk should be able to type in new trips.', 'The login conductor should be able to read the list of concerts.',
                             'The workshop has a login of its own now. It should be able to read the repairs.', 'The login tourist_office may look at our walks from now on.'],
    'a login loses a right': ['The login helper# is not in use any more. It should not see the loans.', 'It is autumn, and the kiosk is closed. Its login should not type in trips any more.',
                              'The login guest should no longer see who has which horn.', 'The login guard has changed rooms by mistake. From now on it should only read them.',
                              'The login tourist_office has typed in walks that do not exist. It may still read them, and no longer add any.'],
    'what was typed counts': ['I have read through all that I typed today. It is right, so it should count.', 'A storm is coming, and the power may fail. What I typed so far must not get lost.',
                              'All the new dates are right. They should stay, whatever happens next.', 'I have checked every new room. Now all these changes should count for good.',
                              'That is the plan for March. From now on nobody should be able to take it back.'],
    'what was typed is undone': ['The last three lines that I typed are wrong. Go back to where the last COMMIT was.', 'I had the wrong day in front of me. Forget all that I typed since the last COMMIT.',
                                 'Those were the dates of last year. Undo everything since the last COMMIT.', 'I have mixed up two rooms, in ten lines. It should be as it was at the last COMMIT.',
                                 'That was the plan for May, and we have March. Undo it all, up to the last COMMIT.'],
}
WANTS = {sentence: what for what, sentences in ASKS.items() for sentence in sentences}
FIRST = {'look': 'SELECT', 'a row comes in': 'INSERT', 'a cell changes': 'UPDATE', 'a row goes': 'DELETE', 'a table is made': 'CREATE', 'a column comes in': 'ALTER', 'a column goes': 'ALTER', 'a table goes': 'DROP',
         'empty, and from 1 again': 'TRUNCATE', 'a login gets a right': 'GRANT', 'a login loses a right': 'REVOKE', 'what was typed counts': 'COMMIT', 'what was typed is undone': 'ROLLBACK'}
MAY = {'look': 'SELECT', 'see': 'SELECT', 'read': 'SELECT', 'type in': 'INSERT', 'changed': 'UPDATE', 'add any': 'INSERT'}


def does(scene, statement):
    """What a statement does to the database of its scene, seen from outside."""
    tables, numbered = SCENES[scene]
    a = laptop(tables, [numbered])
    word = S.first_word(statement)
    if word in ('COMMIT', 'ROLLBACK'):
        quiet = picture(a)
        a.do(f'INSERT INTO {numbered} VALUES (500, 1, 1)')
        typed = picture(a)
        a.do(statement)
        now = picture(a)
        a.do('ROLLBACK')
        assert quiet != typed
        return {(True, True): 'what was typed counts', (False, False): 'what was typed is undone'}[now == typed, picture(a) == typed]
    if word in ('GRANT', 'REVOKE'):
        login, table = re.search(r'(?:TO|FROM) (\w+);', statement)[1], S.table_of(re.sub('.* ON', 'ON', statement))
        if word == 'REVOKE':
            a.do(f'GRANT SELECT, INSERT, UPDATE, DELETE ON {table} TO {login}')
        before = set(a.rights.get((login, table), set()))
        a.do(statement)
        after = a.rights[login, table]
        assert before != after and len(before ^ after) == 1
        return ('a login gets a right' if before < after else 'a login loses a right'), (before ^ after).pop()
    if word == 'INSERT':                                          # the number of the new row is free
        table, number = S.table_of(statement), re.search(r'VALUES \((\d+),', statement)
        if number:
            a.db.execute(f"DELETE FROM {table} WHERE {picture(a)[table][0][0]} = {number[1]}")
    before = picture(a)
    seen = a.do(statement)
    after = picture(a)
    if before == after:
        assert seen, statement
        return 'look'
    gone, come = set(before) - set(after), set(after) - set(before)
    if gone or come:
        assert len(gone | come) == 1
        return 'a table goes' if gone else 'a table is made'
    (name,) = [t for t in before if before[t] != after[t]]
    (cols, rows), (cols2, rows2) = before[name], after[name]
    if cols != cols2:
        assert abs(len(cols) - len(cols2)) == 1 and len(rows) == len(rows2)
        return 'a column comes in' if len(cols2) > len(cols) else 'a column goes'
    if len(rows) != len(rows2):
        if rows2:
            assert abs(len(rows) - len(rows2)) == 1, statement
            return 'a row comes in' if len(rows2) > len(rows) else 'a row goes'
        a.db.execute(f"INSERT INTO {name} ({cols[1]}) VALUES (1)")
        assert a.db.execute(f'SELECT {cols[0]} FROM {name}').fetchall() == [(1,)], 'the count goes on'
        return 'empty, and from 1 again'
    assert sum(x != y for x, y in zip(rows, rows2)) == 1, statement
    return 'a cell changes'


def word(spec):
    out = []
    for wish, statement in zip(spec['wishes'], spec['does']):
        want, got = WANTS[re.sub(r'\d+', '#', wish)], does(spec['scene'], statement)
        if isinstance(got, tuple):
            got, right = got
            assert any(k in wish and v == right for k, v in MAY.items()), (wish, right)
        assert got == want, (wish, statement, got)
        numbers = set(re.findall(r'\d+', re.sub(r'\b1\b(?=( again)?\.$)', '', wish))) - {'1926'}
        assert want in ('a column goes', 'empty, and from 1 again') or all(n in statement for n in numbers), (wish, statement)
        out += [FIRST[want], S.language(FIRST[want])]
    return out


# ---------- question 2: three numbers after each slip ----------
def three(spec):
    a, out = laptop(spec['tables']), []
    for slip in spec['slips']:
        a.do(slip)
        out += a.count()
    return out


# ---------- question 3: COMMIT and ROLLBACK ----------
def moment(spec):
    a, after = laptop([[spec['table'], spec['cols'], spec['rows']]]), []
    for line in spec['lines']:
        a.do(line)
        after.append(a.rows(spec['table']))
    return [after[n - 1] for n in spec['asks']]


# ---------- question 4: the trial ----------
def looks(spec, lines):
    """What the three looks of a trial show."""
    a = laptop([[spec['table'], spec['cols'], spec['rows']]])
    return [shown for line in lines for shown in [a.do(line)] if S.first_word(line) == 'SELECT'], a


def trial(spec):
    name, col, lines, back, late, good, _ = spec['table'], spec['cols'][1], spec['lines'], *spec['options']
    seen, _ = looks(spec, lines)
    start = [tuple(r) for r in spec['rows']]
    goes = re.fullmatch(rf"takes out every row with `{col} = '(\w+)'`", spec['wish'])     # what the sentence on the page says that the friend wants
    assert goes or spec['wish'] == 'empties the table'
    left = [r for r in start if r[1] != goes[1]] if goes else []
    if seen[2] == start:
        four = back
    else:
        other = lines[:3] + ['ROLLBACK;'] + lines[4:]                # would the right word have helped in line 4?
        four = good if looks(spec, other)[0][2] == start else late
    # the one line that has to be another one, so that the trial shows what the friend wanted to see, and leaves everything as it was
    every = ['DELETE FROM ' + name, 'ROLLBACK', 'COMMIT', 'SELECT * FROM ' + name] + [f"DELETE FROM {name} WHERE {col} = '{x}'" for x in sorted({r[1] for r in start})]
    works = [(n, x) for n in range(5) for x in every if x + ';' != lines[n] and looks(spec, lines[:n] + [x + ';'] + lines[n + 1:])[0] == [start, left, start]]
    assert len(works) == 1, works
    (n, x), = works
    forms = [x, x.replace("'", '"')] if "'" in x else [x]
    return [len(s) for s in seen] + [four, n + 1, {'text': [f + e for f in forms for e in (';', '')]}]


# ---------- question 5: who may do what ----------
def rights(spec):
    a, now, out = S.Laptop(), [], []
    (pause,) = [i for i, line in enumerate(spec['lines']) if line.startswith('--')]
    for part in (spec['lines'][:pause], spec['lines'][pause + 1:]):
        for line in part:
            a.do(line)
        for words in a.rights.values():
            assert 'SELECT' in words or not words & {'UPDATE', 'DELETE'}, 'a WHERE reads'
        now.append(['can' if a.may(login, statement) else 'not' for login, statement in spec['asks']])
    return [x for pair in zip(*now) for x in pair]


# ---------- question 6: two slips, and the order that works ----------
NEXT = {
    'DML': ['One more banjo comes in.', 'Scope 12 was sold, so its row can go.', 'The chandelier with the number 3 hangs a metre lower now.', 'Which boats are longer than 15 metres?',
            'Box 7 has lost all its books in a storm. Write 0 for it.', 'A new model is made from Monday on.'],
    'DDL': ['The year in which a banjo was made should stand beside its price.', 'A list of the customers is needed as well, and there is none.', 'Nobody needs the height any more, for any of them.',
            'For each boat the list should say when it was painted. There is no place for that yet.', 'The list of gifts is not used by anybody. It can go, with everything in it.',
            'For each model the list should say if it squeaks. There is no place for that yet.'],
    'DCL': ['The new helper should be able to look at the banjos.', 'The shop next to the workshop should no longer see the list.', 'The electrician should be allowed to correct the list.',
            'The harbour office may read the list from now on.', 'The school should not change the list any more, only read it.', 'The login of a former partner should not see the models any more.'],
    'TCL': ['All that was typed today should count for good.', 'The last lines were typed by mistake. Undo them.', 'The list is right now. It should stay like that, whatever comes.',
            'Half of the lines were wrong. Go back to the last moment that counts.', 'These new numbers are checked. Make them count.', 'Somebody else needs the laptop now, and these changes should not be lost.'],
}


def order(spec):
    ends = []
    for first, second in (('P', 'Q'), ('Q', 'P')):
        a = laptop([[spec['table'], spec['cols'], spec['rows']]])
        try:
            a.do(spec[first])
            a.do(spec[second])
        except sqlite3.OperationalError:
            ends.append(None)
            continue
        cols, rows = picture(a)[spec['asks']]
        ends.append((len(cols), len(rows)))
    assert any(ends) and len({e for e in ends if e}) == 1
    way = 'either order' if all(ends) else 'only P, then Q' if ends[0] else 'only Q, then P'
    (need,) = [language for language, wishes in NEXT.items() if spec['next'] in wishes]
    return [way, S.language(spec['P']), S.language(spec['Q']), *next(e for e in ends if e), need]


# ---------- question 7: the next number ----------
def count(spec):
    name, (no, more), last, rows = spec['table'], spec['cols'], spec['last'], spec['rows']
    given = {}
    for statement in (f'DELETE FROM {name};', f'TRUNCATE TABLE {name};'):
        a = laptop([[name, [no, more], [[n, 'x'] for n in range(1, last + 1)]]], [name])
        a.do(f'DELETE FROM {name} WHERE {no} <= {last - rows}')            # these rows were taken out long ago
        assert a.rows(name) == rows
        a.do(statement)
        for _ in range(spec['more']):
            a.do(f"INSERT INTO {name} ({more}) VALUES ('new')")
        given[S.first_word(statement)] = [n for n, in a.do(f'SELECT {no} FROM {name} ORDER BY {no}')]
    say = spec['say']
    needs = {'archive': 'archive' in say, 'one': bool(re.search(r'number 1\b', say)), 'none': bool(re.search(r'[Nn]obody|never used', say))}
    assert sum(needs.values()) == 1, say
    fine = [w for w, numbers in given.items() if (not needs['archive'] or min(numbers) > last) and (not needs['one'] or numbers[0] == 1)]
    return [given['DELETE'][-1], given['TRUNCATE'][-1], fine[0] if len(fine) == 1 else 'both fit']


KINDS = {'A3.3.1/word': word, 'A3.3.1/three': three, 'A3.3.1/moment': moment, 'A3.3.1/trial': trial, 'A3.3.1/rights': rights, 'A3.3.1/order': order, 'A3.3.1/count': count}
