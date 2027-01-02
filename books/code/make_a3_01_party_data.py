# Takes what the problem set of A3.1 prints from the book of trees (trees.json, read by tree_book.py), tries it out, and writes
# it to books/typeset/gen/a3-01-party.json. The set is the mixed review of the whole of Blk 3.
#
#   python3 books/code/make_a3_01_party_data.py
#
# Answers to the questions are not written to this file, and this script does not state them. They are worked out and checked
# by a separate file that is kept out of this repository.
import json
import pathlib

import tree_book as tb

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-01-party.json'

KEYS = {'Kind': ('_kind_id', 'common', 'latin'), 'Tree': ('_tree_id', 'kind_id*', 'place', 'planted'), 'Visit': ('_tree_id*', '_visited_on', 'girth_cm', 'lean_deg')}
FIRST, NEXT = '2026', '2027'                                  # the years of the visits
STORM, FELL = '13 March 2027', 12                             # the day of the storm, and the tree that it throws
BEFORE, LATER = 2000, 2017                                    # the year in the query, and the year that (c) writes there
KIND, TWICE, NEVER = 'saga', 14, 21                           # the kind and the tree that question 1 asks about, and the tree that nobody has visited
TOWNS, REACH = 4, 100                                         # towns and machines, and metres round the place where somebody stands

GECKO = '''CREATE TABLE Visit (
  tree_id INTEGER NOT NULL,
  visited_on DATE NOT NULL,
  girth_cm VARCHAR(5) NOT NULL,
  lean_deg INTEGER NOT NULL,
  PRIMARY KEY (tree_id),
  FOREIGN KEY (tree_id)
    REFERENCES Tree(tree_id)
);'''
SORT = 'ORDER BY girth_cm DESC'
DELETE = f'DELETE FROM Tree WHERE tree_id = {FELL};'
COUNT = f'''SELECT Kind.common, COUNT(*) AS trees
FROM Kind JOIN Tree ON Kind.kind_id = Tree.kind_id
WHERE Tree.planted < {BEFORE}
GROUP BY Kind.common
HAVING COUNT(*) > 1;'''
DUE = f'''CREATE VIEW Due AS
SELECT Tree.tree_id, MAX(Visit.visited_on) AS last
FROM Tree JOIN Visit ON Tree.tree_id = Visit.tree_id
GROUP BY Tree.tree_id
HAVING MAX(Visit.visited_on) < '{NEXT}-01-01';'''

# the columns of the page are those of the database, and its foreign keys lead where the tags say
for table, cols in KEYS.items():
    assert [c.strip('_*') for c in cols] == tb.DATA['cols'][table], table

# the old sheet has a line for each visit, and question 1 asks about a tree and a kind that are in the book
assert len(tb.sheet()) == len(tb.rows('Visit')) and any(t['tree_id'] == TWICE for t in tb.rows('Tree')) and any(k['common'] == KIND for k in tb.rows('Kind'))

# question 2: the statement runs, and the rows of the first year go in, as the page says
of_year = lambda y: [v for v in tb.rows('Visit') if v['visited_on'].startswith(y)]
db = tb.database(create={'Visit': GECKO}, only=('Kind', 'Tree'))
for v in of_year(FIRST):
    assert tb.tried(db, f"INSERT INTO Visit VALUES ({v['tree_id']}, '{v['visited_on']}', '{v['girth_cm']}', {v['lean_deg']})") == 1
assert len(of_year(FIRST)) + len(of_year(NEXT)) == len(tb.rows('Visit'))
assert len(tb.run('SELECT tree_id FROM Visit ' + SORT, db=db)) == len(of_year(FIRST))

# question 3: the database turns the first statement down, as the page says
assert isinstance(tb.tried(tb.database(), DELETE), str)

# question 4: every line that takes something out takes something out, and the other year gives another answer
for year in (BEFORE, LATER):
    *left, shown = tb.line_by_line(year)
    tb.same(COUNT.replace(str(BEFORE), str(year)), shown)
    assert left[0] > left[1] > left[2] >= len(shown) > 0
assert tb.line_by_line(BEFORE)[3] != tb.line_by_line(LATER)[3]

# question 6: the view runs, shows some trees and not all, and one tree was never visited
db = tb.database()
db.execute(DUE)
last = tb.last_visits()
tb.same('SELECT * FROM Due', [(t, d) for t, d in last.items() if d and d < NEXT], db=db)
assert [t for t, d in last.items() if d is None] == [NEVER]

# question 7: trees do stand near somebody in the middle of each town, for both ways to share the rows
towns = tb.Town(towns=TOWNS)
assert all(towns.near(t, REACH) and towns.asked(t, REACH, share) for t in range(TOWNS) for share in ('town', 'number'))

small = dict(size=7.6, pad=1.1, row=4.1)
picture = {t.lower(): dict(name=t, cols=list(cols), rows=tb.DATA['print'][t], **small) for t, cols in KEYS.items()}
data = {
    **picture,
    'visits': [len(of_year(FIRST)), len(of_year(NEXT))], 'years': [int(FIRST), int(NEXT)],
    'kind_asked': KIND, 'tree_asked': TWICE,
    'gecko': GECKO.split('\n'), 'sort': SORT,
    'storm': STORM, 'fell': FELL, 'delete': DELETE,
    'count': COUNT.split('\n'), 'before': BEFORE, 'later': LATER,
    'due': DUE.split('\n'), 'never': NEVER,
    'towns': TOWNS, 'reach': REACH,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'problem set A3.1: {len(tb.rows("Tree"))} trees, {sum(data["visits"])} visits and three statements agree with SQLite and with plain Python; wrote {out_file.name}')
