# Takes what unit A3.2.6 prints from the log of the first Saturday (first_saturday.py), checks it, and writes it to
# books/typeset/gen/a3-0206.json.
#
#   python3 books/code/make_a3_0206_data.py
#
# Only what stands on the pages goes into that file: the typed sheet, the log, the tables of the questions and the
# numbers that the questions give. Answers are not made here. They are checked by a separate file that is kept out of
# this repository.
import json, pathlib
import first_saturday as fs
import picture_cards as pc

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0206.json'
values = lambda rows: [list(r.values()) for r in rows]

# ---- the worked example: three typed lines, then the log
sheet, log = fs.sheet(), fs.log()
assert len(log) == 2 * len(sheet)                                   # two copies in one typed line, a row for each in the log
typed = dict(name='Sheet', sub='typed last Saturday', pad=1.1, cols=['_swap', *fs.SHEET[1:]], rows=values(sheet))
KEY = ('swap', 'copy_id')
assert len(fs.part(log, KEY)) == len(log)                           # the key of the log: no two rows agree in both
plain = lambda name: dict(id=name, align='left')
wide = dict(name='Log', sub='last Saturday', pad=1.1, size=7.2, cols=['_' + n if n in KEY else plain(n) if n in ('place', 'giver', 'taker') else n for n in fs.LOG],
            groups=[['giver', 9, 11], ['taker', 12, 14]], rows=values(log))
assert fs.LOG[8:11] == ('giver', 'g_called', 'g_block') and fs.LOG[11:] == ('taker', 't_called', 't_block')

# ---- question 2: a later swap in five tables. The two people really have these copies on the second Saturday
later = [(11, 106, 2, 5), (11, 111, 5, 2)]
for swap, copy, giver, taker in later:
    assert pc.find('Copy', copy_id=copy)[0]['owner'] == giver
def some(table, key, wanted, names):
    return [[r[n] for n in names] for r in pc.rows(table) if r[key] in wanted]
back = dict(
    swap=dict(name='Swap', pad=1.3, cols=['_swap', 'time', plain('place')], rows=[[10, '19:05', 1], [11, '19:10', 2]]),
    moved=dict(name='Moved', pad=1.3, cols=['_swap*', '_copy_id*', 'giver*', 'taker*'], rows=[list(r) for r in later]),
    copy=dict(name='Copy', pad=1.3, cols=['_copy_id', 'card_no*'], rows=some('Copy', 'copy_id', (101, 106, 111), ('copy_id', 'card_no'))),
    card=dict(name='Card', pad=1.3, cols=['_card_no', 'title', 'series*'], rows=some('Card', 'card_no', ('003', '007', '012'), ('card_no', 'title', 'series'))),
    collector=dict(name='Collector', pad=1.3, cols=['_collector_id', 'called', 'block'], rows=some('Collector', 'collector_id', (1, 2, 5), ('collector_id', 'called', 'block'))))

# ---- question 5: the book after a year of Saturdays, as the question gives it
year = dict(swaps=100, copies=60, cards=8, series=4, people=40)

# ---- question 6: what the gecko cuts out of the log
GONE = ('copy_id', 'place', 'giver', 'taker')
cut = dict(left=dict(name='Swap', cols=['_swap', 'time', plain('place')], rows=values(fs.part(log, ('swap', 'time', 'place')))),
           right=dict(name='Gone', cols=[plain(n) for n in GONE], rows=values(fs.part(log, GONE))), on=['place', 'place'], lines=False)

# ---- question 9: the props of a theatre, one row for each prop of each play. The rows keep to the sentences of the question
PROPS = ('play_no', 'prop_no', 'play', 'opens_on', 'prop', 'shelf', 'room', 'scene')
uses = [(1, 14, 'The last tram', '2027-03-05', 'lantern', 'C2', 'cellar', 2), (1, 20, 'The last tram', '2027-03-05', 'suitcase', 'A1', 'loft', 1),
        (2, 14, 'Two umbrellas', '2027-04-09', 'lantern', 'C2', 'cellar', 4), (2, 31, 'Two umbrellas', '2027-04-09', 'telephone', 'C2', 'cellar', 1)]
U = [dict(zip(PROPS, r)) for r in uses]
one_each = lambda rows, a, b: len(fs.part(rows, (a,))) == len(fs.part(rows, (a, b)))
assert one_each(U, 'play_no', 'play') and one_each(U, 'play_no', 'opens_on') and one_each(U, 'prop_no', 'prop') and one_each(U, 'prop_no', 'shelf') and one_each(U, 'shelf', 'room')
props = dict(name='Uses', cols=['_play_no', '_prop_no', *PROPS[2:]], rows=[list(r) for r in uses])

# ---- question 11: reports on stolen bicycles, one row for each thing that is missing. Its keys are asked for, so they are not marked
REPORT = ('report_no', 'item_no', 'day', 'post', 'phone', 'officer', 'rank', 'item', 'colour')
reports = [(31, 1, '2027-01-04', 'East', 4410, 208, 'sergeant', 'bicycle', 'red'), (31, 2, '2027-01-04', 'East', 4410, 208, 'sergeant', 'helmet', 'white'),
           (32, 1, '2027-01-04', 'Harbour', 4425, 115, 'inspector', 'bicycle', 'black'), (33, 1, '2027-01-06', 'East', 4410, 115, 'inspector', 'bicycle', 'red')]
R = [dict(zip(REPORT, r)) for r in reports]
assert one_each(R, 'report_no', 'day') and one_each(R, 'post', 'phone') and one_each(R, 'officer', 'rank') and not one_each(R, 'officer', 'post')
report = dict(name='Report', keys=False, cols=[plain(n) if n in ('report_no', 'item_no', 'phone', 'officer') else n for n in REPORT], rows=[list(r) for r in reports])

out = dict(sheet=typed, log=wide, size=dict(rows=len(log), columns=len(fs.LOG)), back=back, year=year, cut=cut, props=props, report=report)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.2.6: a typed sheet of {len(sheet)} lines, a log of {len(log)} rows and {len(fs.LOG)} columns, and the tables of questions 2, 6, 9 and 11; wrote {out_file.name}')
