# Takes what unit A3.3.3 prints from the rows of the cards (cards.json) and from three small databases, sends the changes of
# the worked example with change_rows.py, and writes the page's tables to books/typeset/gen/a3-0303.json.
#
#   python3 books/code/make_a3_0303_data.py
#
# Only what is printed on the pages goes into that file: tables, statements and the numbers of the stories. Answers to the
# questions are not made here. They are checked by a separate file that is kept out of this repository.
import json
import pathlib

import change_rows as cr

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0303.json'
book = cr.read('cards')
COPY, CARD, PEOPLE, WANT = (book['print'][t] for t in ('Copy', 'Card', 'Collector', 'Want'))
small = dict(size=7.6, row=3.5)

# ---- the rows at noon. Every question of Landings 1 and 2 starts again from them
noon = dict(
    copy=dict(name='Copy', cols=['_copy_id', 'card_no*', 'owner*', 'state'], rows=COPY, **small),
    card=dict(name='Card', sub='2 of 4 columns', cols=['_card_no', 'title'], rows=[r[:2] for r in CARD], **small),
    collector=dict(name='Collector', cols=['_collector_id', 'called', 'block'], rows=PEOPLE, **small),
    want=dict(name='Want', cols=['_collector_id*', '_card_no*'], rows=WANT, **small))

# ---- the worked example: copy 110 goes to Paati
paati = next(p[0] for p in PEOPLE if p[1] == 'Paati')
LOOK = ['SELECT *', 'FROM Copy', 'WHERE copy_id = 110;']
CHANGE = ['UPDATE Copy', f'SET owner = {paati}', 'WHERE copy_id = 110;']
db = cr.fresh()
before = db.execute(' '.join(LOOK)).fetchall()
one = cr.send(db, ' '.join(CHANGE), {'Copy': lambda r: {**r, 'owner': paati} if r['copy_id'] == 110 else False})
after = db.execute(' '.join(LOOK)).fetchall()
assert len(before) == len(after) == one[0] == 1 and not any(r[2] == paati for r in COPY)     # no card before, and this one now
everybody = cr.send(cr.fresh(), ' '.join(CHANGE[:2]), {'Copy': lambda r: {**r, 'owner': paati}})
assert everybody == (len(COPY), len(COPY))
say = lambda row: ', '.join(str(v) for v in row)
steps = [dict(word='look', sql=LOOK, says=say(before[0])), dict(word='change', sql=CHANGE, says=f'{one[0]} row changed'), dict(word='look again', sql=LOOK, says=say(after[0]))]
SHOWN = range(108, 113)
part_of_copy = [list(r) for r in cr.table(db, 'Copy') if r[0] in SHOWN]
at = [r[0] for r in part_of_copy].index(110) + 1

# ---- one row more, one row less
MORE, LESS = [f"INSERT INTO Want VALUES ({paati}, '019');"], ['DELETE FROM Want', 'WHERE collector_id = 5', "  AND card_no = '003';"]
db = cr.fresh()
assert cr.send(db, MORE[0], {'Want': [(paati, '019')]})[0] == 1 and len(cr.table(db, 'Want')) == len(WANT) + 1
assert cr.send(db, ' '.join(LESS), {'Want': lambda r: None if (r['collector_id'], r['card_no']) == (5, '003') else False})[0] == 1
gone = WANT.index([5, '003']) + 1
want_after = dict(name='Want', sub='after both', cols=['_collector_id*', '_card_no*'], rows=WANT + [[paati, '019']], new=[f'r{len(WANT) + 1}'], gone=[f'r{gone}'], size=7.6, row=4.1)

# ---- questions 1 and 2: statements that start from the rows at noon
ONE = dict(a=['UPDATE Copy', "SET state = 'worn'", "WHERE card_no = '003';"], b=['DELETE FROM Want', "WHERE card_no = '007';"], c=['DELETE FROM Want', 'WHERE collector_id = 3', "  AND card_no = '007';"])
MOVE = ['UPDATE Collector', "SET block = '28'", "WHERE called = 'Uncle';"]
found = cr.fresh().execute(' '.join(MOVE))
assert found.rowcount == 2                  # the answer of the database that the question prints

# ---- question 3: what has happened, the table and the line with WHERE, and how many rows it should be
LOOKS = [('Kakak’s copies all got wet', 'Copy', 'owner = 4', 3), ('the new Ice ball is worn now', 'Copy', "card_no = '003'", 1),
         ('Paati wants no Chapteh now', 'Want', 'collector_id = 6', 1), ('copy 113 has got a fold', 'Copy', 'copy_id = 131', 1)]
title = {c[0]: c[1] for c in CARD}
assert (title['003'], title['012']) == ('Ice ball', 'Chapteh') and [paati, '012'] in WANT and next(p[0] for p in PEOPLE if p[1] == 'Kakak') == 4
assert sum(c[1] == '003' and c[3] == 'new' for c in COPY) == 1 and any(c[0] == 113 for c in COPY)

# ---- question 4: forty more of every card with fewer than 200. The two columns to fill in are empty here
AGAIN = ['UPDATE Card', 'SET print_run = print_run + 40', 'WHERE print_run < 200;']
short = [c for c in CARD if c[3] < 200]
again = dict(name='print_run', cols=[dict(id='card_no'), dict(id='at noon'), dict(id='sent once'), dict(id='sent twice')],
             rows=[[c[0], c[3], None, None] for c in short], ask=['c3', 'c4'], keys=False, size=8)

# ---- question 5: a part of Copy before and after. The statements between the two are not printed
NEW = 127                                   # a copy that no row of the book has, not even on the other Saturday
SEEN = (104, 108, 111, 112)
then = {c[0]: list(c) for c in COPY if c[0] in SEEN}
later = {k: list(v) for k, v in then.items()}
later[104][2], later[108][3], later[NEW] = 3, 'worn', [NEW, '041', 5, 'new']
del later[111]
cols = ['_copy_id', 'card_no*', 'owner*', 'state']
again_used = cr.read('cards-again')
assert all(r[0] != NEW for w in ('print', 'second') for r in again_used[w]['Copy'])
pair = [dict(name='Copy', sub=s, cols=cols, rows=list(rows.values()), size=8) for s, rows in (('before', then), ('after', later))]

# ---- question 6: three statements when somebody leaves the estate. ORDERS are the four that the page asks about
boy = next(p[0] for p in PEOPLE if p[1] == 'Ah Boy')
LEAVE = dict(P=f'UPDATE Copy SET owner = {paati} WHERE owner = {boy};', Q=f'DELETE FROM Want WHERE collector_id = {boy};', R=f'DELETE FROM Collector WHERE collector_id = {boy};')
ORDERS = ['PQR', 'QPR', 'RPQ', 'PRQ']
assert sum(c[2] == boy for c in COPY) == 2

# ---- the second worked example: an index on card_no, for the first six copies
six = [c for c in COPY if c[0] <= 106]
entries = [[k, i] for k, i in cr.index([dict(zip(('copy_id', 'card_no'), c)) for c in six], 'card_no', 'copy_id')]
index = dict(left=dict(name='by_card', cols=[dict(id='card_no'), dict(id='copy')], rows=entries, size=7.6, row=3.6),
             right=dict(name='Copy', sub=f'{len(six)} of {len(COPY)} rows', cols=cols, rows=six, size=7.6, row=3.6), on=['copy', 'copy_id'], lines=True, gap=26)
MANY = 1000
looks = cr.most_looks(MANY)
MAKE = ['CREATE INDEX by_card', 'ON Copy (card_no);']
db = cr.fresh()
db.execute(' '.join(MAKE))                   # SQLite takes it, and uses it for the question of the example
assert 'by_card' in str(db.execute("EXPLAIN QUERY PLAN SELECT copy_id FROM Copy WHERE card_no = '007'").fetchall())

# ---- question 7: a toy shop on the day of the euro
toys = cr.read('toys')['print']['Toy']
toy = dict(name='Toy', cols=['_toy_no', 'name', dict(id='price', align='right'), 'currency'], rows=[[n, w, f'{p:.2f}', c] for n, w, p, c in toys], size=8, row=4.4)

# ---- question 8: sunflowers, and an index on their height that somebody has to keep up
FLOWERS = [[1, 'school', 212], [2, 'bakery', 168], [3, 'fire station', 240], [4, 'library', 195]]
by_height = dict(name='by_height', sub='now', cols=[dict(id='height'), dict(id='flower')], rows=[[h, n] for h, n in cr.index([dict(no=n, height=h) for n, _, h in FLOWERS], 'height', 'no')], size=7.6, row=4.4)
COMES = ["INSERT INTO Flower VALUES (5, 'clinic', 201);", 'UPDATE Flower SET height = 250 WHERE flower_no = 2;', "UPDATE Flower SET grower = 'old bakery'\nWHERE flower_no = 2;", 'SELECT grower FROM Flower WHERE height > 200;']
to_write = dict(name='by_height', sub='then', cols=by_height['cols'], rows=[[None, None]] * (len(FLOWERS) + 1), ask=['rows'], size=7.6, write=5.8)

# ---- question 9: two tables on one stormy day, each with three indexes. Both pairs of numbers are made up
DAY = dict(indexes=3, rows=[['a service for flashes of lightning', 60000, 50], ['a page about the names of streets', 2, 30000]])

# ---- question 10: a name that is taken off the list of typhoon names
storms = cr.read('storms')['print']
RENAME = ['UPDATE Name', "SET name = 'Krathon'", 'WHERE name_no = 27;']
name = dict(name='Name', sub='1 of 140 rows', cols=['_name_no', 'name'], rows=storms['Name'], size=8)
storm = dict(name='Storm', sub='2 of many rows', cols=['_storm_id', 'year', 'name_no*'], rows=storms['Storm'], size=8)

# ---- question 11: the playgrounds of a town
town = cr.read('grounds')['print']
ground = dict(name='Playground', cols=['_ground_no', 'place', 'is_open'], rows=town['Playground'], size=7.6, row=4.2)
inspection = dict(name='Inspection', cols=['_inspection_id', 'ground_no*', 'day', 'result'], rows=town['Inspection'], size=7.6, row=4.2)

# ---- door 1: new place names for a map in one night
NIGHT = dict(rows=600000, indexes=4, ms=0.2, build=1)

out = dict(noon=noon, steps=steps, everybody=everybody[0],
           moved=dict(name='Copy', sub='after the change', cols=cols, rows=part_of_copy, on=[f'r{at}'], mark=[f'r{at}c3'], size=7.6, row=4.1),
           more=MORE, less=LESS, want=want_after, one=ONE, move=MOVE, looks=[dict(what=a, table=b, where=c, should=d) for a, b, c, d in LOOKS],
           again=AGAIN, runs=again, pair=pair, leave=LEAVE, orders=ORDERS, make=MAKE, index=index, halving=dict(rows=MANY, looks=looks),
           toy=toy, by_height=by_height, comes=COMES, to_write=to_write, day=DAY, rename=RENAME, name=name, storm=storm, ground=ground, inspection=inspection, night=NIGHT)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.3.3: copy 110 goes to Paati in one row, and in {everybody[0]} rows without WHERE; an index of {MANY:,} entries needs {looks} looks at most; wrote {out_file.name}')
