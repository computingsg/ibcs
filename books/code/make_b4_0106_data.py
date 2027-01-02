# Runs the printed listings of flat B4.1.6 (hash tables) and writes the tables that its pages draw.
#
#   python3 books/code/make_b4_0106_data.py            runs Python and Java
#   python3 books/code/make_b4_0106_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b4-0106.json: the listings, cut out of hash_table.py and HashTable.java as they stand there,
# the worked table with its two ways to handle a collision, and the tables that the questions give. Every table is filled
# three times, by the printed put() in Python, by the printed put() in Java and by slots_model.py, and the three must be
# equal. Three listings are printed with gaps: grow() in both languages and the Java of get() with chaining. Answers to the
# questions are not written to that file, and this file does not state them. They are worked out and checked by a separate
# file, which is kept out of this repository.
import json
import pathlib
import random
import textwrap

import slots_model as sm
from run_java import run_classes
from run_python import python_names, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b4-0106.json'
PY = (here / 'hash_table.py').read_text()
JV = (here / 'HashTable.java').read_text()
GAP = '_' * 18                                          # a gap that is written in by hand: both have the same width


def cut(text, name):
    """The lines between "printed: name" and the next "printed: end", moved to the left margin."""
    rows = text.split('\n')
    first = [i for i, row in enumerate(rows) if row.strip().lstrip('#/ ') == 'printed: ' + name]
    assert len(first) == 1, name
    last = next(i for i in range(first[0], len(rows)) if rows[i].strip().endswith('printed: end'))
    return textwrap.dedent('\n'.join(rows[first[0] + 1:last])).split('\n')


names = python_names(PY)
py = {n: cut(PY, n) for n in ('entry', 'table', 'put', 'get', 'list_get', 'word_home')}
jv = {n: cut(JV, n) for n in ('entry', 'table', 'put', 'get', 'word_home')}

# ---------- the tables of the pages: the size, and the keys in the order in which they come in ----------
WORKED, COMES, SIZE = [26, 45, 19], 34, 8
SIX = [12, 33, 60, 41, 77, 50]                           # question 2: one order of arrival for both tables
GECKO = [49, 74, 33, 90, 14]
OLD = [64, 25, 11, 51, 37, 93]                           # question 5, before the table grows
FULL = [72, 33, 50, 18, 44, 21, 62]                      # question 6: one slot is free
FOUND = [None, 57, 50, 18, 41, None, 70, None]           # question 8: nobody knows the order, so the table stands here
AGAIN = [42, 34, 45, 19, 26]                             # question 1, in the order that the page gives
TAGS = [125, 147, 130, 158, 164, 141]
assert sm.orders(FOUND), 'the table of question 8 can come about'
assert sorted(AGAIN) == sorted(WORKED + [COMES, 42])
TABLES = [('Table', SIZE, WORKED), ('Table', SIZE, WORKED + [COMES]), ('ListTable', SIZE, WORKED + [COMES]), ('Table', SIZE, AGAIN), ('ListTable', SIZE, AGAIN),
          ('ListTable', SIZE, SIX), ('Table', SIZE, SIX), ('Table', SIZE, GECKO), ('Table', SIZE, OLD), ('Table', SIZE, FULL), ('Table', 11, TAGS), ('ListTable', 11, TAGS)]


def filled(kind, size, keys):
    """A table of the printed Python, and the same table read as lists of keys. The model must agree."""
    table = names[kind](size)
    for key in keys:
        table.put(key, 'plant %d' % key)
    shown = []
    for slot in table.slots:
        shown.append([])
        while slot is not None:
            shown[-1].append(slot.key)
            slot = slot.next if kind == 'ListTable' else None
    assert shown == sm.picture((sm.probing if kind == 'Table' else sm.chaining)(keys, size))
    assert all(table.get(key) == 'plant %d' % key for key in keys)
    return shown


SHOW = '''class Show {
    static String row(Table t) {
        StringBuilder s = new StringBuilder();
        for (Entry e : t.slots) {
            s.append(e == null ? "" : "" + e.key).append("|");
        }
        return s.toString();
    }

    static String row(ListTable t) {
        StringBuilder s = new StringBuilder();
        for (Node first : t.slots) {
            for (Node n = first; n != null; n = n.next) {
                s.append(n.key).append(n.next == null ? "" : ",");
            }
            s.append("|");
        }
        return s.toString();
    }
}'''
main, wanted = [], []
for n, (kind, size, keys) in enumerate(TABLES):
    shown = filled(kind, size, keys)
    main += ['%s t%d = new %s(%d);' % (kind, n, kind, size)] + ['t%d.put(%d, "plant %d");' % (n, key, key) for key in keys]
    main.append('System.out.println(Show.row(t%d));' % n)
    wanted.append(''.join(','.join(map(str, slot)) + '|' for slot in shown))
    if kind == 'Table' and len(keys) < size:            # get() finds every key, and answers null for the others
        main.append('for (int k = 10; k < 200; k++) { System.out.print(t%d.get(k) == null ? "." : "x"); } System.out.println();' % n)
        wanted.append(''.join('x' if key in keys else '.' for key in range(10, 200)))
java = run_classes([JV, SHOW], '\n'.join(main))
assert java is None or java == wanted, [(a, b) for a, b in zip(java, wanted) if a != b][:2]

# the hash function for words: both languages give the same slot for some words that the pages do not name
WORDS = ['rose', 'mint', 'cedar', 'vanilla', 'pandan']
homes = [str(names['WordTable'](11).home(word)) for word in WORDS]
java = run_classes([JV], '\n'.join('System.out.println(new WordTable(11).home("%s"));' % word for word in WORDS))
assert java is None or java == homes

# ---------- the worked example: how many keys the new one is compared with ----------
before, lists = sm.probing(WORKED, SIZE), sm.chaining(WORKED, SIZE)
met = {'chaining': sm.chain_search(lists, COMES)[1], 'probing': sm.probe_search(before, COMES)[1]}
tried = sm.probe_search(before, COMES)[2]
assert len(tried) == 3 and len(met['chaining']) == 1 and len(met['probing']) == 2 and all(before[key % SIZE] == key for key in WORKED)
load = (len(WORKED) + 1) / SIZE

# ---------- the third guess: 1,000 plants in 2,048 slots ----------
dice = random.Random(2048)
mean = sum(sm.average(dice.sample(range(10 ** 6), 1000), 2048) for turn in range(100)) / 100
assert abs(mean - (1 + 999 / 4096)) < 0.01, 'the runs agree with the expected number'

# ---------- listings with a gap ----------
GROW_PY = '''def grow(self):
    old = self.slots
    self.size = 2 * self.size
    self.slots = [None] * self.size
    for entry in old:
        # (a) two lines'''.split('\n')
GROW_JV = '''void grow() {
    Entry[] old = slots;
    size = 2 * size;
    slots = new Entry[size];
    for (Entry entry : old) {
        // (a) two lines
    }
}'''.split('\n')
LIST_GET_JV = ('''String get(int key) {
    Node here = %s;
    while (%s) {
        if (here.key == key) {
            return here.value;
        }
        here = here.next;
    }
    return null;
}''' % (GAP, GAP)).split('\n')
# the program of question 10, which needs no class of ours
COUNTS = '''counts = {}
counts["Moon"] = 1
counts["Rain"] = 1
counts["Blue"] = 1
counts["Moon"] = 2
print(list(counts))'''.split('\n')
assert len(run_python(COUNTS)) == 1
assert all(len(row) <= 60 for part in (py, jv, {'a': GROW_PY, 'b': GROW_JV, 'c': LIST_GET_JV, 'd': COUNTS}) for rows in part.values() for row in rows)

empty = {size: {'keys': sm.blank(size), 'ask': 'all'} for size in (8, 11, 16)}
data = {
    'note': 'Made by code/make_b4_0106_data.py from the printed programs. The tables are dictionaries for typeset/slots.typ. This file holds no answers.',
    'py': {**py, 'grow': GROW_PY, 'counts': COUNTS},
    'jv': {**jv, 'grow': GROW_JV, 'list_get': LIST_GET_JV},
    'worked': {
        'first': WORKED, 'comes': COMES, 'load': load, 'met': met,
        'before': {'keys': sm.picture(before)},
        'chaining': {'keys': filled('ListTable', SIZE, WORKED + [COMES]), 'kind': 'chain', 'new': [COMES]},
        'probing': {'keys': filled('Table', SIZE, WORKED + [COMES]), 'new': [COMES],
                    'under': {str(slot): 'taken' if before[slot] is not None else 'free' for slot in tried}},
    },
    'agak': {'plants': 1000, 'slots': 2048, 'average': round(mean, 1)},
    'q1': {'order': AGAIN, 'area': empty[8]},
    'q2': {'a': {'keys': filled('ListTable', SIZE, SIX), 'kind': 'chain'}, 'b': {'keys': filled('Table', SIZE, SIX)}},
    'q3': {'order': GECKO, 'table': {'keys': filled('Table', SIZE, GECKO)}},
    'q5': {'old': {'keys': filled('Table', SIZE, OLD)}, 'area': empty[16]},
    'q6': {'keys': filled('Table', SIZE, FULL)},
    'q8': {'keys': sm.picture(FOUND)},
    'q14': {'order': TAGS, 'area': {**empty[11], 'w': 12}},
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print('b4-0106.json: %d listings, %d tables filled in both languages and by the model' % (len(data['py']) + len(data['jv']), len(TABLES)))
