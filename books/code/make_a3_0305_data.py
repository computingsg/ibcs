# Takes what unit A3.3.5 prints from the rows of the cards (cards.json) through the view in wall_board.py, checks it, and
# writes it to books/typeset/gen/a3-0305.json.
#
#   python3 books/code/make_a3_0305_data.py
#
# Only what is printed on the pages goes into that file: the board at two moments and the list on paper, what happens at the
# tables, the changes that go through a view, and the tables of the other places. Answers to the questions are not made here.
# They are checked by a separate file that is kept out of this repository.
import json
import pathlib

import picture_cards as pc
import wall_board as wb

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0305.json'
COLS = ['collector_id', 'called', 'copies']

# ---- the worked example: the board before a present, after it, and the list that was printed before it
GIVE = dict(copy=110, by=3, to=6)
CHANGE = f'UPDATE Copy SET owner = {GIVE["to"]} WHERE copy_id = {GIVE["copy"]};'
assert pc.find('Copy', copy_id=GIVE['copy'])[0]['owner'] == GIVE['by'] and pc.called(GIVE['by']) == 'Uncle' and pc.called(GIVE['to']) == 'Paati'
before, after = wb.Evening().look(), wb.Evening().type(CHANGE).look()
were = {r[0]: r for r in before}
came = [i for i, r in enumerate(after, 1) if r[0] not in were]
changed = [i for i, r in enumerate(after, 1) if r[0] in were and r != were[r[0]]]
assert len(came) == len(changed) == 1 and len(after) == len(before) + 1


def board(rows, **more):
    return dict(cols=COLS, rows=[list(r) for r in rows], keys=False, size=8, **more)


boards = dict(
    early=board(before, name='Board', sub='read at 19:00'),
    late=board(after, name='Board', sub='read at 19:12', mark=[f'r{i}c3' for i in changed], on=[f'r{i}c{k}' for i in came for k in (1, 2, 3)]),
    paper=board(before))

# ---- your turn: a copy is lost. It belongs to somebody whose line is the same on both boards, so either will do
LOST = 102
owner = pc.find('Copy', copy_id=LOST)[0]['owner']
assert [r for r in before if r[0] == owner] == [r for r in after if r[0] == owner]

# ---- question 1: four things that happen at the tables. Each is one that can happen with these rows
swap = (102, 105)
assert [pc.find('Copy', copy_id=c)[0]['owner'] for c in swap] == [1, 2] and pc.find('Copy', copy_id=112)[0]['owner'] == 5
assert pc.find('Collector', called='Kakak')[0]['block'] == '21' and not pc.find('Collector', called='Nenek')
EVENTS = ['The Uncle of Blk 21 and Auntie swap copies 102 and 105.',
          'Ah Boy gives Kakak copy 112.',
          'Kakak moves to Blk 28, and you change `block`.',
          'You write Nenek into Collector. She has no copy yet.']

# ---- question 2: two screens
screens = dict(times=['19:10', '19:30', '20:10', '20:50'], refreshed=['19:00', '20:00'], gives=['19:20', '20:40'], a_minute=6, hours=2,
               people=len(pc.rows('Collector')), copies=len(pc.rows('Copy')))
assert sum(c['owner'] == GIVE['by'] for c in pc.rows('Copy')) == 3

# ---- question 3: changes that go through a view
worn = wb.Evening().worn()
WORN = dict(name='Worn', cols=['copy_id', 'owner', 'state'], rows=[list(r) for r in worn], keys=False, size=8)
THROUGH = ['UPDATE Worn SET owner = 2 WHERE copy_id = 102;',
           'DELETE FROM Worn WHERE copy_id = 111;',
           'UPDATE Board SET copies = 4 WHERE collector_id = 1;',
           "UPDATE Worn SET state = 'good' WHERE copy_id = 114;"]
assert all(any(str(r[0]) in s for r in worn) for s in THROUGH if 'Worn' in s)

# ---- question 4: three other boards, grouped by what they show
THREE = [['called'], ['called', 'block'], ['collector_id', 'called']]
for columns in THREE:
    wb.board_by(columns)
    wb.board_by(columns, 'second')

# ---- questions 5, 6 and 8: the tables of other places. Typed answers run on the same tables (code/props.json, essays.json, birds.json)


def schema(name, table, pk, fk=()):
    d = json.loads((here / f'{name}.json').read_text(encoding='utf-8'))
    return [table] + [('_' if c == pk else '') + c + ('*' if c in fk else '') for c in d['cols'][table]]


props = dict(old=['Prop', '_prop_id', 'what', 'box', 'shelf'], item=schema('props', 'Item', 'prop_id', ['box']), box=schema('props', 'Box', 'box'))
essays = dict(essay=schema('essays', 'Essay', 'essay_no', ['writer_id']), writer=schema('essays', 'Writer', 'writer_id'))
birds = dict(species=schema('birds', 'Species', 'species_id'), sighting=schema('birds', 'Sighting', 'sighting_id', ['species_id']))

# ---- question 7: six people who read one database
READERS = [('crane driver', 'which container comes next'),
           ('yearly report', 'last year, month by month'),
           ('visitor', 'the ten busiest days of last year'),
           ('gate', 'may this lorry take this container'),
           ('office', 'how long lorries waited last year'),
           ('captain', 'containers that still come on board')]

out = dict(view=wb.BOARD, change=CHANGE, give=GIVE, boards=boards, lost=LOST, events=EVENTS, screens=screens, worn=WORN, through=THROUGH,
           three=[', '.join(c + ['COUNT(*)']) for c in THREE], props=props, essays=essays, birds=birds, readers=[list(r) for r in READERS])
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.3.5: a board of {len(before)} lines, {len(after)} after a present, a view of {len(worn)} worn copies, and three other boards; wrote {out_file.name}')
