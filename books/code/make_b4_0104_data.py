# Runs the printed listings of flat B4.1.4 (binary search trees) and writes the trees that its pages draw.
#
#   python3 books/code/make_b4_0104_data.py            runs Python and Java
#   python3 books/code/make_b4_0104_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b4-0104.json: the listings, cut out of search_tree.py and SearchTree.java as they stand
# there, the worked tree before and after one key comes in and one goes out, and the trees and lists that the questions
# give. Every tree that comes from inserts is grown three times, by the printed insert in Python, by the printed insert
# in Java and by tree_model.py, and the three must be equal.
# Two listings are printed with gaps: the body of question 7 and the Java of question 12. Answers to the questions are
# not written to that file, and this file does not state them. They are worked out and checked by a separate file,
# which is kept out of this repository.
import json
import pathlib
import textwrap

import tree_model as tm
from run_java import run_classes
from run_python import python_names, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b4-0104.json'
PY = (here / 'search_tree.py').read_text()
JV = (here / 'SearchTree.java').read_text()
GAP = '_' * 18                                          # a gap that is written in by hand: both have the same width


def cut(text, name):
    """The lines between "printed: name" and the next "printed: end", moved to the left margin."""
    rows = text.split('\n')
    first = [i for i, row in enumerate(rows) if row.strip().lstrip('#/ ') == 'printed: ' + name]
    assert len(first) == 1, name
    last = next(i for i in range(first[0], len(rows)) if rows[i].strip().endswith('printed: end'))
    return textwrap.dedent('\n'.join(rows[first[0] + 1:last])).split('\n')


names = python_names(PY)
py = {n: cut(PY, n) for n in ('node', 'search', 'insert', 'walk', 'height', 'in_order')}
jv = {n: cut(JV, n) for n in ('node', 'search', 'insert', 'walk', 'in_order')}
assert all(len(row) <= 60 for part in (py, jv) for rows in part.values() for row in rows)


def printed_tree(keys):
    """The tree that the printed Python makes, read off its nodes. The model must make the same one."""
    tree = names['Tree']()
    for key in keys:
        tree.insert(key)
    got = tm.read(tree.root)
    assert got == tm.grow(keys)
    return got, tree


def line_of(keys):
    return ', '.join(str(k) for k in keys)


# ---------- the lists of keys that the pages print, in the order in which the keys come in ----------
WORKED, COMES = [38, 24, 65, 30, 50, 81], 57
ORDER_1 = [65, 50, 81, 24, 57, 38, 30]
PAIR = {'a': [44, 20, 58, 35, 70], 'b': [70, 20, 58, 35, 44]}
WALKED = [40, 25, 62, 33, 54, 75]
NINE = [50, 27, 68, 19, 36, 84, 31, 77, 90]
JOB = [52, 35, 90, 20, 46, 97]
PRE_ORDER = [55, 29, 42, 37, 81, 64]
ORDERS = [[55, 81, 29, 64, 42, 37], [55, 42, 29, 37, 81, 64]]
TIDY = [20, 35, 46, 52, 64, 77, 90]
LIGHTS = [41, 23, 58, 35]
REPORTS = [18, 7, 26, 11, 22, 3, 24]
LISTS = [WORKED, WORKED + [COMES], ORDER_1, *PAIR.values(), WALKED, NINE, JOB, PRE_ORDER, *ORDERS, TIDY, LIGHTS, REPORTS]
assert sorted(ORDER_1) == sorted(WORKED + [COMES]) and sorted(PAIR['a']) == sorted(PAIR['b'])
assert all(sorted(o) == sorted(PRE_ORDER) for o in ORDERS) and TIDY == sorted(TIDY)

# the tree of question 3 is drawn by hand: every child fits its parent, and one key stands in the wrong part
GECKO = (46, (28, (17, None, None), (55, None, None)), (73, (61, None, None), (88, None, None)))
assert tm.fits_parents(GECKO) and not tm.is_search_tree(GECKO)
assert sum(tm.looks(GECKO, k)[-1] != k for k in tm.walk(GECKO)) == 1, 'exactly one key cannot be found'

# ---------- the two languages do the same with every list ----------
SHOW = '''class Show {
    static String nodes(Node here, int parent, String side) {
        if (here == null) {
            return "";
        }
        return here.key + " " + parent + " " + side + ";" + nodes(here.left, here.key, "left") + nodes(here.right, here.key, "right");
    }
}'''
main, wanted = [], []
for keys in LISTS:
    tree, made = printed_tree(keys)
    main += ['Tree t%d = new Tree();' % len(wanted)] + ['t%d.insert(%d);' % (len(wanted), k) for k in keys]
    main.append('System.out.println(Show.nodes(t%d.root, 0, "root"));' % len(wanted))
    wanted.append(''.join('%d %s %s;' % (n['key'], n['parent'] or 0, n['side'] or 'root') for n in tm.nodes(tree)))
for keys in (WORKED + [COMES], PAIR['b']):                # search finds every key, and answers None for the others
    tree, made = printed_tree(keys)
    main += ['Tree s%d = new Tree();' % len(wanted)] + ['s%d.insert(%d);' % (len(wanted), k) for k in keys]
    main.append('for (int k = 10; k < 100; k++) { System.out.print(s%d.search(k) == null ? "." : "x"); } System.out.println();' % len(wanted))
    said = ''.join('.' if made.search(k) is None else 'x' for k in range(10, 100))
    assert said == ''.join('x' if k in keys else '.' for k in range(10, 100))
    wanted.append(said)
java = run_classes([JV, SHOW], '\n'.join(main))
assert java is None or java == wanted, [(a, b) for a, b in zip(java, wanted) if a != b][:2]

# the walk of question 13 and the height of question 12, run as they are printed
lights = ['m.insert(%d)' % key for key in LIGHTS]
said = run_python(PY + '\n'.join(['', 'm = Lighthouses()'] + lights + ['m.walk(m.root)']))
java = run_classes([JV], '\n'.join(['Lighthouses m = new Lighthouses();'] + [row + ';' for row in lights] + ['m.walk(m.root);']))
assert said == line_of(tm.walk(tm.grow(LIGHTS))).split(', ') and java in (None, said)
nine, made = printed_tree(NINE)
assert made.height(made.root) == tm.height(nine)

# ---------- the worked example ----------
before, after = tm.grow(WORKED), printed_tree(WORKED + [COMES])[0]
way = tm.looks(before, COMES)
steps = {str(b): '%d %s' % (i + 1, 'smaller' if COMES < a else 'larger') for i, (a, b) in enumerate(zip(way, way[1:] + [COMES]))}
part = after[2]                                          # the part from 65 down, in which two of the three keys stand
LEAF, ONE, TWO = 81, 50, 38
assert part[0] == 65


def kids(tree, key):
    return [n['key'] for n in tm.nodes(tree) if n['parent'] == key]


assert [len(kids(after, k)) for k in (LEAF, ONE, TWO)] == [0, 1, 2]
out = {k: tm.take_out(t, k) for t, k in ((part, LEAF), (part, ONE), (after, TWO))}
for t, k in ((part, LEAF), (part, ONE), (after, TWO)):
    assert tm.from_nodes(tm.take_out_by_hand(tm.nodes(t), k)) == out[k]
heir = out[TWO][0]
moved = kids(after, ONE)[0]

# question 7: a method with two gaps, as the page prints it
Q7_PY = '''best = None
here = self.root
while here is not None:
    if here.key < need:
        # (a) one line
    else:
        # (b) two lines
return best'''.split('\n')
Q7_JV = '''Node best = null;
Node here = root;
while (here != null) {
    if (here.key < need) {
        // (a) one line
    } else {
        // (b) two lines
    }
}
return best;'''.split('\n')
# question 12: the Java of the printed height, with two gaps
Q12_JV = ('''int height(%s) {
    if (here == null) {
        return -1;
    }
    int left = height(here.left);
    int right = height(here.right);
    return 1 + %s;
}''' % (GAP, GAP)).split('\n')
assert sum(GAP in row for row in Q12_JV) == 2

data = {
    'note': 'Made by code/make_b4_0104_data.py from the printed programs. The trees are lists of nodes for typeset/trees.typ. This file holds no answers.',
    'py': {**py, 'long_enough': Q7_PY},
    'jv': {**jv, 'long_enough': Q7_JV, 'height': Q12_JV},
    'worked': {
        'first': WORKED, 'comes': COMES, 'way': way, 'words': steps, 'height': tm.height(after),
        'tree': tm.nodes(after),
        'part': tm.nodes(part),
        'leaf': {'key': LEAF, 'tree': tm.nodes(part)},
        'one': {'key': ONE, 'tree': tm.nodes(out[ONE]), 'moved': [moved]},
        'two': {'key': TWO, 'tree': tm.nodes(out[TWO]), 'heir': heir, 'moved': [heir, moved]},
    },
    'q1': {'order': ORDER_1},
    'q2': {k: tm.nodes(tm.grow(v)) for k, v in PAIR.items()},
    'q3': tm.nodes(GECKO),
    'q4': tm.nodes(tm.grow(WALKED)),
    'q5': tm.nodes(tm.grow(NINE)),
    'q6': tm.nodes(tm.grow(JOB)),
    'q8': {'walk': PRE_ORDER, 'orders': ORDERS},
    'q9': {'order': TIDY},
    'q13': tm.nodes(tm.grow(LIGHTS)),
    'q14': {'order': REPORTS},
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print('b4-0104.json: %d listings, %d trees grown in both languages and by the model' % (len(data['py']) + len(data['jv']), len(LISTS)))
