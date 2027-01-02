# Takes what unit A3.3.2 prints from the rows of the cards (cards.json, read by picture_cards.py) and from two small databases
# (recall.json and toilets.json), joins and heaps them with two_tables.py, and writes it to books/typeset/gen/a3-0302.json.
#
#   python3 books/code/make_a3_0302_data.py
#
# Only what is printed on the pages goes into that file: the tables, the queries of the worked examples and of the questions,
# and the two lists that a question gives. Answers to the questions are not made here. They are checked by a separate file
# that is kept out of this repository.
import json
import pathlib
import sqlite3

import picture_cards as pc
import two_tables as tt

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0302.json'
tt.check()

CARD, COPY, PEOPLE, WANT = (pc.rows(t) for t in ('Card', 'Copy', 'Collector', 'Want'))
small = dict(size=7.6, row=3.6)


def cells(rows, cols):
    return [[r[c] for c in cols] for r in rows]


def query(*lines):
    """The lines of a listing. The last one ends with a semicolon."""
    return [*lines[:-1], lines[-1] + ';']


def text(lines):
    return ' '.join(l.strip() for l in lines)


# ---- the worked example: who has a gecko?
GECKO = '007'
FROM_TO_ON = ['FROM Copy', 'JOIN Collector ON Copy.owner = Collector.collector_id']
who = query('SELECT Collector.called, Collector.block', *FROM_TO_ON, f"WHERE Copy.card_no = '{GECKO}'")
pairs = tt.beside(COPY, PEOPLE, ('owner', 'collector_id'))
kept = [(a, b) for a, b in pairs if a['card_no'] == GECKO]
rows = tt.agree(text(who), [(b['called'], b['block']) for a, b in kept])
steps = [len(COPY), len(pairs), len(kept), len(rows)]
assert pc.find('Card', card_no=GECKO)[0]['title'] == 'House gecko' and rows.count(('Uncle', '21')) == 2     # the page says so under the drawing
copy_cols = ['_copy_id', 'card_no*', 'owner*', 'state']
gecko = dict(
    query=who, steps=steps, columns=len(pc.columns('Copy')) + len(pc.columns('Collector')),
    join=dict(left=dict(name='Copy', sub=f'{len(kept)} of {len(COPY)} rows', cols=copy_cols[:3], rows=cells([a for a, _ in kept], ('copy_id', 'card_no', 'owner')), **small),
              right=dict(name='Collector', cols=['_collector_id', 'called', 'block'], rows=cells(PEOPLE, pc.columns('Collector')), **small),
              on=['owner', 'collector_id'], lines=True, result=['called', 'block']))

# ---- the book at noon: four tables, and of the wishes only the row that question 3 needs
ASKS = 5
want = pc.find('Want', collector_id=ASKS)
assert len(want) == 1 and pc.called(ASKS) == 'Ah Boy'
book = dict(copy=dict(name='Copy', cols=copy_cols, rows=cells(COPY, pc.columns('Copy')), **small),
            card=dict(name='Card', cols=['_card_no', 'title', 'series*', 'print_run'], rows=cells(CARD, pc.columns('Card')), **small),
            collector=dict(name='Collector', cols=['_collector_id', 'called', 'block'], rows=cells(PEOPLE, pc.columns('Collector')), **small),
            want=dict(name='Want', sub=f'{len(want)} of {len(WANT)} rows', cols=['_collector_id*', '_card_no*'], rows=cells(want, pc.columns('Want')), **small))

# ---- question 1: three other last lines. Question 2: a query without ON
q1 = ["WHERE Copy.card_no = '003';", "WHERE Copy.state = 'worn';", "WHERE Collector.block = '26';"]
for line in q1:
    assert pc.run(text([*who[:-1], line]))
q2 = dict(all='SELECT * FROM Copy JOIN Card;', on='ON Copy.card_no = Card.card_no')

# ---- question 3: the gecko has been at line 3
q3 = query('SELECT Copy.copy_id, Copy.card_no, Copy.owner', 'FROM Want', 'JOIN Copy ON Want.collector_id = Copy.owner', f'WHERE Want.collector_id = {ASKS}')
wrong = [a for w, a in tt.beside(WANT, COPY, ('collector_id', 'owner')) if w['collector_id'] == ASKS]
tt.agree(text(q3), cells(wrong, ('copy_id', 'card_no', 'owner')))

# ---- Copy beside Card, after ON: the table of Landing 2
both = [(a, b) for a, b in tt.beside(COPY, CARD, ('card_no', 'card_no'))]
tt.agree('SELECT copy_id, owner, state, Card.card_no, title, series, print_run FROM Copy JOIN Card ON Copy.card_no = Card.card_no',
         [(a['copy_id'], a['owner'], a['state'], *b.values()) for a, b in both])
beside = dict(name='Copy beside Card', cols=[dict(id=c) for c in ('copy_id', 'owner', 'state', 'card_no', 'title', 'series', 'print_run')],
              rows=[[a['copy_id'], a['owner'], a['state'], *b.values()] for a, b in both], groups=[['Copy', 1, 3], ['Card', 4, 7]], keys=False, **small)
beside['cols'][1]['align'] = 'left'
WORDS = [('BETWEEN 40 AND 120', 'from 40 to 120, both of them too'), ("LIKE 'Ice%'", 'begins with Ice. The sign % stands for any letters, or for none'),
         ('SELECT DISTINCT ...', 'rows that look the same are shown once'), ('ORDER BY block DESC', 'from large to small. Without DESC: from small to large')]
for where in ('Card.print_run BETWEEN 40 AND 120', "Card.title LIKE 'Ice%'"):
    assert pc.run(f'SELECT copy_id FROM Copy JOIN Card ON Copy.card_no = Card.card_no WHERE {where}')

# ---- question 4: three first lines for the query of the geckos
q4 = ['SELECT Collector.called', 'SELECT DISTINCT Collector.called', 'SELECT DISTINCT Collector.collector_id, Collector.called']
for first in q4:
    assert pc.run(text([first, *who[1:]]))

# ---- question 5: what Nenek says, typed just like that
COPY_CARD = ['FROM Copy', 'JOIN Card ON Copy.card_no = Card.card_no']
q5 = query('SELECT Copy.copy_id, Card.title, Copy.state', *COPY_CARD, "WHERE Card.title = 'House gecko' OR Card.title = 'Chapteh'", "      AND Copy.state = 'new'")
out_come = tt.agree(text(q5), [(a['copy_id'], b['title'], a['state']) for a, b in both if b['title'] == 'House gecko' or (b['title'] == 'Chapteh' and a['state'] == 'new')])
assert sorted(r[0] for r in out_come) == [101, 102, 103, 112] and {r[1] for r in out_come} == {'House gecko'}        # the page names them
assert sum(r[2] != 'new' for r in out_come) > len(out_come) / 2

# ---- question 6: an answer without its query
found = [(a, b) for a, b in both if a['copy_id'] in (105, 113)]
q6 = dict(table=dict(name='the answer', cols=[dict(id='title'), dict(id='copy_id')], rows=[[b['title'], a['copy_id']] for a, b in found], keys=False, **small))

# ---- the second worked example: the copies in heaps by series. Question 7 goes on from there
in_heaps = tt.heaps([{**a, **b} for a, b in both], 'series')
count = query('SELECT Card.series, COUNT(*)', *COPY_CARD, 'GROUP BY Card.series')
tt.agree(text(count), [(s, len(h)) for s, h in in_heaps.items()])
few = tt.agree(text(count).replace(';', ' HAVING COUNT(*) < 3;'), [(s, len(h)) for s, h in in_heaps.items() if len(h) < 3])
assert [s for s, _ in few] == ['Places']
heaps = dict(query=count, having='HAVING COUNT(*) < 3', stays=few[0][0],
             table=dict(name='in heaps', cols=[dict(id='series'), dict(id='copies in the heap'), dict(id='COUNT(*)')], rows=[[s, '  '.join(str(r['copy_id']) for r in h), len(h)] for s, h in in_heaps.items()],
                        keys=False, size=7.6, row=4))

# ---- question 8: the recall
keys = dict(Batch=['_batch_no', 'product', 'packed_on'], Delivery=['_delivery_id', 'batch_no*', 'shop', 'jars'], Event=['event_no', 'name', 'day', 'guests'], Toilet=['toilet_no', 'kind', 'event_no'])


def drawn(name, t, tags=True):
    """A table of a small database. tags=False leaves its keys out, because the question asks for them."""
    d = tt.read(name)
    assert [c.strip('_*') for c in keys[t]] == d['cols'][t]
    return dict(name=t, cols=keys[t], rows=d['print'][t], **small) if tags else dict(name=t, cols=[dict(id=c, align='left') if c.endswith('_no') else c for c in d['cols'][t]], rows=d['print'][t], keys=False, **small)


q8 = dict(batch=drawn('recall', 'Batch'), delivery=drawn('recall', 'Delivery'))

# ---- question 9: one line, and five others
q9 = dict(line='WHERE minutes BETWEEN 60 AND 90',
          others=['WHERE minutes >= 60 AND minutes <= 90', 'WHERE minutes > 60 AND minutes < 90', 'WHERE minutes >= 60 OR minutes <= 90', 'WHERE NOT (minutes < 60 OR minutes > 90)', 'WHERE minutes BETWEEN 90 AND 60'])

# ---- question 10: a firm writes down each visit to a lift, and counts them for each lift
LIFTS = 6
VISITS = [(1, 5, 3), (2, 2, 4), (3, 1, 9), (4, 5, 12), (5, 4, 17), (6, 2, 23), (7, 5, 27)]      # number of the visit, number of the lift, day in November

firm = sqlite3.connect(':memory:')
firm.execute('CREATE TABLE Lift (lift_no INTEGER PRIMARY KEY)')
firm.execute('CREATE TABLE Visit (visit_id INTEGER PRIMARY KEY, lift_no INTEGER NOT NULL REFERENCES Lift(lift_no), day INTEGER NOT NULL)')
firm.executemany('INSERT INTO Lift VALUES (?)', [(n + 1,) for n in range(LIFTS)])
firm.executemany('INSERT INTO Visit VALUES (?, ?, ?)', VISITS)
november = query('SELECT Lift.lift_no, COUNT(*)', 'FROM Lift', 'JOIN Visit ON Lift.lift_no = Visit.lift_no', 'GROUP BY Lift.lift_no')
visits = tt.heaps([dict(lift=l) for _, l, _ in VISITS], 'lift')
listed = pc.same(text(november), [(l, len(v)) for l, v in visits.items()], db=firm)
q10 = dict(lifts=LIFTS, query=november, table=dict(name='November', cols=[dict(id='lift_no', align='left'), dict(id='COUNT(*)')], rows=[list(r) for r in sorted(listed)], keys=False, size=7.6, row=4.4))

# ---- question 11: portable toilets
q11 = dict(event=drawn('toilets', 'Event', tags=False), toilet=drawn('toilets', 'Toilet', tags=False),
           query=query('SELECT Event.name, COUNT(*)', 'FROM Event', 'JOIN Toilet ON Event.event_no = Toilet.event_no', 'GROUP BY Event.name', 'HAVING COUNT(*) >= 2'))
tt.small('toilets').execute(text(q11['query']))

# ---- the doors: an archive, and a search
doors = dict(archive=dict(recordings=9214, languages=310, later=9100),
             search=dict(line="WHERE title LIKE 'origami%'", finds='origami for beginners', others=['paper and origami', 'folding letters', 'easy origami', 'origin of our streets']))

out = dict(gecko=gecko, book=book, q1=q1, q2=q2, q3=q3, beside=beside, words=[list(w) for w in WORDS], q4=q4, q5=q5, q6=q6, heaps=heaps, q8=q8, q9=q9, q10=q10, q11=q11, doors=doors)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.3.2: {len(pairs)} copies beside their owners, {len(both)} beside their cards, {len(in_heaps)} heaps, and every query of the pages runs; wrote {out_file.name}')
