# Takes what unit A3.3.4 prints from the rows of the cards (cards.json) and of three small databases (corals.json,
# cameras.json, lamps.json), checks it, and writes it to books/typeset/gen/a3-0304.json.
#
#   python3 books/code/make_a3_0304_data.py
#
# Only what is printed on the pages goes into that file: the tables, the queries, and the answers of the worked example.
# Every query is asked in SQLite here, so none of them has a slip in it, and the worked example is counted again in plain
# Python (nobody_has_six.py). Answers to the questions are not made here. They are checked by a separate file that is kept
# out of this repository.
import json, pathlib
import nobody_has_six as n6

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0304.json'

people, copies, cards = (n6.rows('cards', t) for t in ('Collector', 'Copy', 'Card'))
small = dict(size=7.6, row=3.75)


def lines_of(sql):
    return sql.strip('\n').split('\n')


def table(name, rows, cols, **more):
    """A table as typeset/tables.typ and site/tables.js take it. cols: names, with _ for a primary and * for a foreign key."""
    plain = [c.strip('_*') for c in cols]
    return dict(name=name, cols=list(cols), rows=[[r[c] for c in plain] for r in rows], **more)


def runs(name, sql):
    """The heads and the rows that SQLite gives, so a query with a slip stops the script."""
    cur = (n6.database(name) if isinstance(name, str) else name).execute('\n'.join(sql))
    return [d[0] for d in cur.description], [list(r) for r in cur.fetchall()]


# ---- the worked example: whose are the six?
COLLECTOR, COPY = ['_collector_id', 'called', 'block'], ['_copy_id', 'card_no*', 'owner*', 'state']
six = lines_of('''
SELECT called, COUNT(*)
FROM Collector
JOIN Copy ON owner = collector_id
GROUP BY called;''')
BY_PERSON = 'GROUP BY collector_id, called;'
pairs = n6.beside(people, copies, ('collector_id', 'owner'))
by_word = n6.same('cards', '\n'.join(six), [(k, len(g)) for k, g in n6.groups(pairs, 'called').items()])
by_person = n6.same('cards', '\n'.join(six[:3] + [BY_PERSON]), [(k[1], len(g)) for k, g in n6.groups(pairs, 'collector_id', 'called').items()])
MOST = max(by_word, key=lambda r: r[1])[0]                                       # the word that the organizer calls out
assert len(people) == 6 and max(n for _, n in by_person) < max(n for _, n in by_word)  # nobody has six


def answer(rows, cols, on=()):
    return dict(cols=[dict(id=cols[0], align='left')] + list(cols[1:]), rows=[list(r) for r in rows], keys=False, on=list(on), **small)


worked = dict(sql=six, by_person=BY_PERSON, left=answer(by_word, ['called', 'COUNT(*)'], [f'r{i + 1}' for i, r in enumerate(by_word) if r[0] == MOST]),
              right=answer(by_person, ['called', 'COUNT(*)'], [f'r{i + 1}' for i, r in enumerate(by_person) if r[0] == MOST]))

# ---- the five functions on the print runs
five_sql = lines_of('''
SELECT series, COUNT(*), SUM(print_run),
       AVG(print_run), MIN(print_run), MAX(print_run)
FROM Card
GROUP BY series;''')
made = {s: n6.five([c['print_run'] for c in g]) for s, g in sorted(n6.groups(cards, 'series').items())}
n6.same('cards', '\n'.join(five_sql), [(s, f['rows'], f['sum'], f['avg'], f['min'], f['max']) for s, f in made.items()])
assert all(f['avg'] == int(f['avg']) for f in made.values())
five = [[s, ', '.join(f"{c['card_no']}: {c['print_run']}" for c in cards if c['series'] == s), f['rows'], f['sum'], int(f['avg']), f['min'], f['max']] for s, f in made.items()]

# ---- question 1: three queries with the same COUNT(*)
q1 = dict(a=lines_of('''
SELECT state, COUNT(*)
FROM Copy
GROUP BY state;'''), b=lines_of('''
SELECT block, COUNT(*)
FROM Collector
JOIN Copy ON owner = collector_id
GROUP BY block;'''), c=lines_of('''
SELECT block, COUNT(*)
FROM Collector
GROUP BY block;'''))

# ---- question 2: a limit for rows and a limit for groups
q2 = lines_of('''
SELECT card_no, COUNT(*)
FROM Copy
WHERE state <> 'worn'
GROUP BY card_no
HAVING COUNT(*) > 1;''')

# ---- question 3: the tally of last Saturday. None is a cell in which nothing is written
TALLY = ['seen_at', 'place', 'people']
tally = [('19:00', 1, 4), ('19:30', 1, 9), ('19:30', 2, 6), ('20:00', 1, None), ('20:00', 2, None), ('20:30', 1, 11), ('20:30', 2, 0)]
q3 = lines_of('''
SELECT place, COUNT(*), COUNT(people),
       SUM(people), AVG(people), MIN(people)
FROM Tally
GROUP BY place;''')
tally_db = n6.of_rows('Tally', TALLY, tally)
whole = n6.same(tally_db, 'SELECT AVG(people) FROM Tally', [n6.five([p for _, _, p in tally])['avg']])[0][0]
each = [n6.five([p for _, at, p in tally if at == place])['avg'] for place in (1, 2)]
half = sum(each) / 2
assert whole == int(whole) and half != whole                                       # the page prints both of them

# ---- question 4: one word more
q4 = lines_of('''
SELECT collector_id, called, COUNT(*)
FROM Collector
LEFT JOIN Copy ON owner = collector_id
GROUP BY collector_id, called;''')
without = [p for p in people if p['collector_id'] not in {c['owner'] for c in copies}]
assert len(without) == 1
her = without[0]

# ---- question 5: two queries for one question
q5 = dict(A=lines_of('''
SELECT state, COUNT(*)
FROM Copy
WHERE state <> 'worn'
GROUP BY state;'''), B=lines_of('''
SELECT state, COUNT(*)
FROM Copy
GROUP BY state
HAVING COUNT(*) > 3;'''), C="HAVING state <> 'worn';", crease=108)
assert [c['title'] for c in cards if c['card_no'] == next(x for x in copies if x['copy_id'] == q5['crease'])['card_no']] == ['Five stones']

# ---- question 6: a sum after a join
q6 = lines_of('''
SELECT series, COUNT(*), SUM(print_run)
FROM Card
JOIN Copy ON Copy.card_no = Card.card_no
GROUP BY series;''')
beside_copies = n6.groups(n6.beside(cards, copies, ('card_no', 'card_no')), 'series')
q6_rows = n6.same('cards', '\n'.join(q6), [(s, len(g), sum(r['print_run'] for r in g)) for s, g in sorted(beside_copies.items())])

# ---- question 7: three swimming pools for dogs, one line from each: visits, minutes in all, shortest, longest, average, dogs
POOLS = [('A', 12, 360, 10, 55, 30, 11), ('B', 8, 160, 5, 40, 20, 8), ('C', 20, 880, 15, 90, 44, 17)]
for _, visits, minutes, shortest, longest, average, dogs in POOLS:
    assert minutes == visits * average and shortest <= average <= longest and dogs <= visits
    assert shortest + longest + (visits - 2) * shortest <= minutes <= shortest + longest + (visits - 2) * longest      # such visits exist

# ---- question 8: the board of a school. Grades are whole numbers from 1 to 7
BOARD = [('History', 14, '5.0'), ('Physics', 9, '5.0'), ('Latin', 2, '5.5'), ('Music', 1, '6.0')]
for _, students, average in BOARD:
    total = students * float(average)
    assert total == int(total) and students <= total <= 7 * students
tuesday = (8, '5.25')
assert tuesday[0] * float(tuesday[1]) % 1 == 0 and tuesday[0] == BOARD[1][1] - 1

# ---- questions 9 to 11: other databases
frame, coral, camera, lamp, fault = (n6.rows(*x) for x in (('corals', 'Frame'), ('corals', 'Coral'), ('cameras', 'Camera'), ('lamps', 'Lamp'), ('lamps', 'Fault')))
q10 = dict(P='SELECT MAX(price) FROM Camera;', Q='SELECT name, MAX(price) FROM Camera;', R='SELECT name, MAX(price) FROM Camera GROUP BY name;')
TWO = 'FROM Lamp JOIN Fault ON Fault.lamp_id = Lamp.lamp_id'
d10 = dict(P=['SELECT street, MAX(days)', 'FROM Lamp', 'JOIN Fault ON Fault.lamp_id = Lamp.lamp_id;'],
           Q=['SELECT MAX(days)', 'FROM Lamp', 'JOIN Fault ON Fault.lamp_id = Lamp.lamp_id', 'GROUP BY street;'])

# every query of the pages runs. Its rows are not kept here
for name, queries in (('cards', [*q1.values(), q2, q4, q5['A'], q5['B'], q5['B'][:3] + [q5['C']]]), (tally_db, [q3]), ('cameras', [[q] for q in q10.values()]), ('lamps', [*d10.values()])):
    for q in queries:
        runs(name, q)

# ---- the doors: a power cut, and two averages in a newsletter
cut = dict(homes=1_500_000, dark=10_000, minutes=30)
assert cut['dark'] * cut['minutes'] * 60 == 12 * cut['homes']                      # the report says 12 seconds
owners = {c['owner'] for c in copies}
letter = dict(copies=len(copies), organizer=f'{len(copies) / len(owners):.1f}', helper=f'{len(copies) / len(people):.2f}')

out = dict(
    collector=table('Collector', people, COLLECTOR, sub='6 rows', **small),
    copy1=table('Copy', copies[:7], COPY, sub='rows 1 to 7', **small), copy2=table('Copy', copies[7:], COPY, sub='rows 8 to 14', **small),
    worked=worked, called_out=MOST, five=dict(sql=five_sql, rows=five),
    q1=q1, q2=q2,
    q3=dict(sql=q3, whole=int(whole), half=half, tally=dict(name='Tally', cols=TALLY, rows=[list(r) for r in tally], keys=False, size=7.8, row=4.1),
            blank=dict(cols=['place', 'COUNT(*)', 'COUNT(people)', 'SUM(people)', 'AVG(people)', 'MIN(people)'], rows=[[1, '', '', '', '', ''], [2, '', '', '', '', '']], keys=False,
                       ask=[f'r{r}c{c}' for r in (1, 2) for c in range(2, 7)], size=7.8)),
    q4=dict(sql=q4, all=len(pairs), row=dict(cols=COLLECTOR + COPY, rows=[[her[c] for c in ('collector_id', 'called', 'block')] + [''] * 4], ask=[f'r1c{i}' for i in range(4, 8)],
                                             groups=[['Collector', 1, 3], ['Copy', 4, 7]], keys=False, size=8)),
    q5=q5,
    q6=dict(sql=q6, answer=answer(q6_rows, ['series', 'COUNT(*)', 'SUM(print_run)'])),
    q7=[list(p) for p in POOLS],
    q8=dict(rows=[list(r) for r in BOARD], tuesday=list(tuesday)),
    q9=dict(frame=table('Frame', frame, ['_frame_id', 'reef'], **small), coral=table('Coral', coral, ['_coral_id', 'frame_id*', 'kind', 'cm'], **small)),
    q10=dict(sql=q10, camera=table('Camera', camera, ['_camera_id', 'name', 'price'], **small)),
    q11=dict(lamp=table('Lamp', lamp, ['_lamp_id', 'street'], **small), fault=table('Fault', fault, ['_fault_id', 'lamp_id*', 'reported', 'days'], **small)),
    d6=cut, d9=letter, d10=d10)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.3.4: {len(copies)} copies, {len(people)} people, the worked example counted in SQL and by hand, and {sum(map(len, (q1, q10, d10))) + 7} queries that run; wrote {out_file.name}')
