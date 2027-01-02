# Takes what unit A3.1.1 prints from the rows of the cards (cards.json, read by picture_cards.py), checks it, and writes
# it to books/typeset/gen/a3-0101.json.
#
#   python3 books/code/make_a3_0101_data.py
#
# Only what is printed on the pages goes into that file: the one sheet, the tables, the counts of the worked example and
# the cases of the questions. Answers to the questions are not made here. They are checked by a separate file that is
# kept out of this repository.
import json, pathlib
import picture_cards as pc

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0101.json'

# ---- the one sheet of the first Saturday: a row for each copy, with what is known about its card and its owner
COLS = ('copy_id', 'card_no', 'title', 'series', 'called', 'block', 'state')
sheet = [{k: r[k] for k in COLS} for r in pc.one_sheet()]

# ---- the same facts in three tables. The border of a card and the number of prints do not stand in the sheet, so they stay out here too
LEFT_OUT = ('print_run',)
tables = {t: [{k: v for k, v in r.items() if k not in LEFT_OUT} for r in pc.rows(t)] for t in ('Card', 'Copy', 'Collector')}
in_sheet, in_tables = pc.cells(sheet), {t: pc.cells(r) for t, r in tables.items()}
assert in_sheet == len(COLS) * len(sheet) and in_sheet == sum(in_tables.values())      # the worked example says: the same number

# the three tables joined again give the sheet, by SQL and by hand, so no fact is lost on the way
pc.same('SELECT copy_id, Copy.card_no, title, series, called, block, state FROM Copy JOIN Card ON Copy.card_no = Card.card_no '
        'JOIN Collector ON Copy.owner = Collector.collector_id ORDER BY copy_id', [tuple(r.values()) for r in sheet], ordered=True)

# ---- the worked example: one title, and how often it stands there
WRONG = '007'
title = pc.find('Card', card_no=WRONG)[0]['title']
four = [i for i, r in enumerate(sheet) if r['title'] == title]
pc.same(f"SELECT COUNT(*) FROM Copy WHERE card_no = '{WRONG}'", [len(four)])
assert [r['card_no'] for r in tables['Card']].count(WRONG) == 1

# the page shows the first four rows of the sheet and the last three: all rings are in it
FIRST, LAST = 4, 3
shown = list(range(FIRST)) + [None] + list(range(len(sheet) - LAST, len(sheet)))
assert all(i in shown for i in four)
rows = [['…'] * len(COLS) if i is None else list(sheet[i].values()) for i in shown]
rings = [f'r{shown.index(i) + 1}c{COLS.index("title") + 1}' for i in four]


def rows_of(name):
    return [list(r.values()) for r in tables[name]]


def places(name, column, value):
    """The rows of a table in which a column has this value, counted from 1."""
    return [i + 1 for i, r in enumerate(tables[name]) if r[column] == value]


def says(name):
    r = tables[name]
    return f'{len(r)} × {len(r[0])} = {pc.cells(r)} cells'


small = dict(size=7.6, row=3.6)
card = dict(name='Card', sub=says('Card'), cols=['_card_no', 'title', 'series'], rows=rows_of('Card'), mark=[f'r{places("Card", "card_no", WRONG)[0]}c2'],
            on=[f'r{places("Card", "card_no", WRONG)[0]}c1'], **small)
copy = dict(name='Copy', sub=says('Copy'), cols=['_copy_id', 'card_no*', 'owner*', 'state'], rows=rows_of('Copy'),
            on=[f'r{i}c2' for i in places('Copy', 'card_no', WRONG)] + [f'r{i}c3' for i in places('Copy', 'owner', 1)], **small)
collector = dict(name='Collector', sub=says('Collector'), cols=['_collector_id', 'called', 'block'], rows=rows_of('Collector'), on=['r1c1'], **small)

# ---- the lines of the picture: from every copy of that card to the card, and from the copies of one person to that person
lines = dict(card=dict(rows=places('Copy', 'card_no', WRONG), to=places('Card', 'card_no', WRONG)[0]),
             owner=dict(rows=places('Copy', 'owner', 1), to=places('Collector', 'collector_id', 1)[0]))

# ---- question 2: the book at the end of the year. So many copies of these cards were printed
later = dict(copies=1000, people=100)
assert later['copies'] < sum(r['print_run'] for r in pc.rows('Card'))

# ---- question 3: one of the six has no copy
assert len({p['collector_id'] for p in pc.rows('Collector')} - {c['owner'] for c in pc.rows('Copy')}) == 1

# ---- question 5: the table of wishes, without its keys, because the question asks for them
want = dict(name='Want', cols=[dict(id='collector_id', align='left'), 'card_no'], rows=[list(r.values()) for r in pc.rows('Want')], keys=False, size=8)

# ---- question 6: what a database management system sees to, and four places that had to do without
SEES_TO = [('Concurrency', 'many people write at once, and nothing is lost'), ('Security', 'each person sees only what they may see'),
           ('Integrity', 'a row that points at nothing is turned down'), ('Scalability', 'it still works with a hundred times the data'),
           ('Transactions', 'a job is done as a whole, or not at all'), ('Less redundancy', 'each fact stands in one place')]
SCENES = ['Two helpers of a plant nursery have the same list of orders open. Whoever saves last wipes out what the other one typed.',
          'In a phone repair shop, a ticket belongs to customer 815. There is no customer 815.',
          'Ten rides go from a mother’s ferry pass to her son’s. The power fails: hers are gone, and he has none.',
          'In an aquarium shop, a new helper looks up one address, and sees what everybody earns.']

# ---- question 7: five kinds of data
KINDS = ['the readings of 80,000 water meters, one a day for each', 'how 300 couples met: an hour of sound from each of them', 'the answers to a form whose questions change every week',
         'a clan’s family book: who is whose child, over 23 generations', 'how many bats left a cave, evening by evening, with some evenings missing']
FITS = ['It sits well in a table.', 'There are no columns to split it into.', 'The columns would change all the time.', 'Each row leads to the next, many steps deep.']

# ---- question 8: a pottery with a long wood kiln. The sheet and the tables hold the same columns
POT = [('Potter', ['potter_id', 'called', 'phone']), ('Firing', ['firing_id', 'lit_on', 'opened_on']), ('Pot', ['pot_id', 'potter_id', 'firing_id', 'glaze'])]
assert len({c for _, cols in POT for c in cols}) == sum(len(cols) for _, cols in POT) - 2

out = dict(
    sheet=dict(name='Sheet', sub=f'{len(sheet)} rows × {len(COLS)} columns = {in_sheet} cells', cols=list(COLS), rows=rows, mark=rings, keys=False, size=7.6, row=3.7),
    card=card, copy=copy, collector=collector, want=want, lines=lines,
    counts=dict(sheet=in_sheet, card=in_tables['Card'], copy=in_tables['Copy'], collector=in_tables['Collector'], title=len(four)),
    later=later, sees_to=[list(x) for x in SEES_TO], scenes=SCENES, kinds=KINDS, fits=FITS, pot=[dict(name=n, cols=c) for n, c in POT])
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.1.1: one sheet of {in_sheet} cells, three tables of {" + ".join(str(n) for n in in_tables.values())}, and joined they give the sheet again; wrote {out_file.name}')
