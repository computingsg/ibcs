# Takes what unit A3.2.1 prints from the three pages of the book (three_pages.py, which reads the tables in cards.json), checks
# it, and writes it to books/typeset/gen/a3-0201.json.
#
#   python3 books/code/make_a3_0201_data.py
#
# Only what is printed on the pages goes into that file: the three pages of the worked example, the drawing of question 1
# without its signs, and the cases of the questions. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib, sqlite3
import three_pages as tp

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0201.json'
P = tp.plan()
tp.agree(P['organizer'], P['you'])          # the two upper pages say the same, as far as the signs are drawn

# ---- the organizer's page: where each box stands, and on which sides a line leaves it
AT = dict(Series=dict(at=[0, 0]), Card=dict(at=[38, 0]), Copy=dict(at=[76, 0]), Collector=dict(at=[38, 21], w=22))
SIDES = {('Collector', 'Copy'): {'side-a': 'right', 'side-b': 'bottom'}}
SIGN = {'one': 'bar', 'many': 'foot', None: None}
assert set(AT) == set(P['organizer']['things'])
organizer = dict(boxes=AT, links=[{'a': a, 'b': b, 'at-a': SIGN[at_a], 'at-b': SIGN[at_b], 'say': verb, **SIDES.get((a, b), {})}
                                  for a, at_a, verb, b, at_b in P['organizer']['lines']])

# ---- your page: the tables in the order in which the lines are drawn
ORDER = ('Series', 'Card', 'Copy', 'Collector', 'Want')
yours = [tp.one_line(t, P['you'][t]) for t in ORDER]
assert set(ORDER) == set(P['you'])

# ---- the friend's page: two of the types, and the index
TOLD = {('Copy', 'owner'): 'a whole number, never empty', ('Collector', 'called'): 'a text of at most 20 letters'}
friend = dict(types=[dict(column=c, type=P['friend']['types'][t, c], says=says) for (t, c), says in TOLD.items()], index=P['friend']['indexes'][0][1])
assert [x['type'] for x in friend['types']] == ['INT NOT NULL', 'VARCHAR(20) NOT NULL'] and friend['index'] == 'owner'

# ---- question 1: the line that has no signs yet, and the type of the column beside it
bare = [l for l in P['organizer']['lines'] if None in (l[1], l[4])]
assert len(bare) == 1 and (bare[0][0], bare[0][3]) == ('Series', 'Card')
q1 = dict(boxes=dict(Series=dict(at=[0, 0]), Card=dict(at=[52, 0])), links=[dict(a='Series', b='Card', say=bare[0][2])], ask=['l1a', 'l1b'])
text = dict(column='series', type=P['friend']['types']['Card', 'series'], most=10)
assert text['type'] == f"VARCHAR({text['most']}) NOT NULL"

# ---- question 3: what is decided this week
DECIDED = ['The friend adds an index on `state`.', 'The book also says since when somebody has a copy.',
           'A copy may belong to two people together.', 'The book keeps the swaps as well.']
assert 'state' in [name for name, _, _ in P['you']['Copy']]

# ---- question 5: the friend's note about a new table, and the table that it makes
NOTE = [('photo_id INT', 'the primary key'), ('card_no CHAR(3) NOT NULL', 'points at `Card`'), ('taken_on DATE NOT NULL', ''), ('', 'an index on `taken_on`'), ('', 'kept in a file of its own')]
db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE Photo (' + ', '.join(a for a, _ in NOTE if a) + ', PRIMARY KEY (photo_id))')
db.execute('CREATE INDEX taken ON Photo(taken_on)')
assert [r[1] for r in db.execute('PRAGMA table_info(Photo)')] == [a.split()[0] for a, _ in NOTE if a]
assert P['friend']['types']['Card', 'card_no'].split()[0] == NOTE[1][0].split()[1]                                   # a key and what points at it have the same type

# ---- question 6: an app that asks by names, and one change at noon
assert tp.works(tp.hall())
NOON = ['There is an index on `starts`.', '`starts` is now called `starts_at`.', 'There is a new column `judge`.',
        'The file of the table now lies on two disks.', '`team` has moved out of `Debate`, into a table of its own.']

out = dict(organizer=organizer, yours=yours, friend=friend, q1=q1, text=text, decided=DECIDED,
           note=dict(name='Photo', lines=[dict(code=a, says=b) for a, b in NOTE]),
           app=dict(table=tp.DEBATE['table'], columns=list(tp.DEBATE['columns'])), noon=NOON)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f"unit A3.2.1: {len(AT)} boxes and {len(organizer['links'])} lines beside {len(yours)} tables, and the two pages agree; wrote {out_file.name}")
