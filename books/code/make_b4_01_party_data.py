# Runs the printed listings of the problem set of B4.1 (Blk 6, Level 3) and writes what its pages draw and print.
#
#   python3 books/code/make_b4_01_party_data.py            runs Python and Java
#   python3 books/code/make_b4_01_party_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b4-01-party.json: the rail with its tags, the table and the tree at noon, the piece that
# comes in then, and two listings in both languages, cut out of dry_cleaner.py and DryCleaner.java as they stand there.
# The shop is run in both languages and the two must agree. The table and the tree are also filled by slots_model.py and
# tree_model.py. Answers to the questions are not written to that file, and this file does not state them. They are worked
# out and checked by a separate file, which is kept out of this repository.
import itertools
import json
import pathlib
import re
import sys
import textwrap

import slots_model as sm
import tree_model as tm
from dry_cleaner import Piece, Shop
from run_java import run_classes

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b4-01-party.json'
PY = (here / 'dry_cleaner.py').read_text()
JV = (here / 'DryCleaner.java').read_text()
HOOKS, SLOTS = 12, 10
# The pieces of the morning as the rail shows them, in the order of the hooks from the counter on: hook, slip, hour, what.
# This is not the order in which they came in, which question 2 asks for.
RAIL = [(10, 59, 418, 'trousers'), (11, 19, 411, 'dress'), (12, 23, 315, 'jacket'), (1, 85, 414, 'saree'), (5, 43, 512, 'curtain')]
COUNTER = 10                                             # the hook at the counter at noon
NOON = (53, 416, 'gown')                                 # the slip, the hour and the piece that comes in at noon
WEEK = 60                                                # question 6: hours that come from small to large


def cut(text, name):
    """The lines between "printed: name" and the next "printed: end", moved to the left margin."""
    rows = text.split('\n')
    first = [i for i, row in enumerate(rows) if row.strip().lstrip('#/ ') == 'printed: ' + name]
    assert len(first) == 1, name
    last = next(i for i in range(first[0], len(rows)) if rows[i].strip().endswith('printed: end'))
    return textwrap.dedent('\n'.join(rows[first[0] + 1:last])).split('\n')


def slots_of(shop):
    return [None if e is None else e.key for e in shop.table.slots]


def tree_of(shop):
    """The tree of the shop as rows of data, as typeset/trees.typ wants them."""
    rows = []

    def walk(node, parent, side):
        if node is not None:
            rows.append({'key': node.key, 'parent': parent, 'side': side})
            walk(node.left, node.key, 'left')
            walk(node.right, node.key, 'right')
    walk(shop.hours.root, None, None)
    return rows


def come_in(pieces):
    """A shop in which these pieces have come in, in this order. Each goes on its hook of the picture, because the rail
    turned between two of them."""
    shop = Shop(HOOKS, SLOTS)
    for number, slip, hour, what in pieces:
        while shop.counter.number != number:
            shop.step()
        shop.take_in(Piece(slip, hour, what))
        assert shop.where(slip) == number
    while shop.counter.number != COUNTER:
        shop.step()
    return shop


# ---------- the table and the tree of the pages come from one order of arrival, and from one only ----------
# The pictures fix which order it is. Here it is searched among all of them, and not written down.
TABLE = [19, None, None, 23, 43, 85, None, None, None, 59]
TREE = [414, 315, 411, 512, 418]                         # the keys from the root down, each left part before the right part
pre_order = lambda shop: [row['key'] for row in tree_of(shop)]
fits = [order for order in itertools.permutations(RAIL) if (slots_of(come_in(order)), pre_order(come_in(order))) == (TABLE, TREE)]
same_table = [order for order in itertools.permutations(RAIL) if slots_of(come_in(order)) == TABLE]
same_tree = [order for order in itertools.permutations(RAIL) if pre_order(come_in(order)) == TREE]
assert len(fits) == 1 and len(same_table) > 1 and len(same_tree) > 1, 'neither picture tells the order alone, and both together do'


def at_noon():
    return come_in(fits[0])


shop = at_noon()
slips = [slip for _, slip, _, _ in fits[0]]
hours = [hour for _, _, hour, _ in fits[0]]
assert sm.probing(slips, SLOTS) == TABLE and tm.read(shop.hours.root) == tm.grow(hours), 'the models of two flats agree with the shop'
assert len({*slips, NOON[0]}) == len(RAIL) + 1 == len({*hours, NOON[1]}), 'no slip and no hour is given twice'
assert all(10 <= s <= 99 for s in slips) and all(1 <= h // 100 <= 5 and 9 <= h % 100 <= 20 for h in hours + [NOON[1]])
order_of_hooks = [slip for _, slip, _, _ in RAIL]
assert order_of_hooks != slips and sorted(order_of_hooks) != slips, 'the rail does not show the order'

# ---------- question 3: one more piece ----------
after = at_noon()
after.take_in(Piece(*NOON))
assert after.counter.number < COUNTER, 'the free hook lies behind the end of the numbers'
assert slots_of(after).index(NOON[0]) != NOON[0] % SLOTS, 'its home slot is taken'
assert sm.probing(slips + [NOON[0]], SLOTS) == slots_of(after) and tm.read(after.hours.root) == tm.grow(hours + [NOON[1]])

# ---------- question 4: one piece is collected, and then the shop is asked ----------
GONE, ASKED = 59, 416
after.ready.add(GONE)
after.paid.add(GONE)
assert after.collect(GONE).slip == GONE and after.where(GONE) is None
reply = after.next_due(ASKED)
assert reply in after.ready | {p[1] for p in RAIL}

# ---------- question 5: free_hook as it is printed works while a hook is free ----------
busy = Shop(HOOKS, SLOTS * 2)
for n in range(HOOKS):
    assert busy.free_hook().piece is None
    busy.take_in(Piece(10 + n, 400 + n, 'shirt'))
hook, taken = busy.counter, 0
for _ in range(HOOKS):
    taken += hook.piece is not None
    hook = hook.next
assert taken == HOOKS > SLOTS and hook is busy.counter, 'all hooks are taken, and there are more of them than slots at the start'

# ---------- question 6: the hours come in from small to large ----------
line = Shop(WEEK, 2 * WEEK)
for n in range(WEEK):
    line.hours.insert(100 + n, n)
assert all(row['side'] in (None, 'right') for row in tree_of(line))

# ---------- the same shop in Java ----------
SHOW = '''class Show {
    static String tree(Hour here) {
        return here == null ? "-" : "(" + here.key + " " + tree(here.left) + " " + tree(here.right) + ")";
    }

    static String slots(Table t) {
        StringBuilder s = new StringBuilder();
        for (Entry e : t.slots) s.append(e == null ? "None" : e.key).append(" ");
        return s.toString().trim();
    }
}'''


def show_tree(node):
    return '-' if node is None else f'({node.key} {show_tree(node.left)} {show_tree(node.right)})'


def report(shop):
    return [' '.join(str(k) for k in slots_of(shop)), show_tree(shop.hours.root), str(shop.counter.number)]


in_python = report(shop)
after = at_noon()
after.take_in(Piece(*NOON))
in_python += report(after)
after.ready.add(GONE)
after.paid.add(GONE)
after.collect(GONE)
in_python += [str(after.where(GONE)).replace('None', 'null'), str(reply)]
classes = [c for c in re.split(r'\n(?=(?:/\*\*.*\*/\n)?class )', '\n' + JV.split('\n\n', 1)[1])if c.strip()]
main = [f'Shop shop = new Shop({HOOKS}, {SLOTS});']
for number, slip, hour, what in fits[0]:
    main += [f'while (shop.counter.number != {number}) shop.step();', f'shop.takeIn(new Piece({slip}, {hour}, "{what}"));']
look = ['System.out.println(Show.slots(shop.table));', 'System.out.println(Show.tree(shop.hours.root));', 'System.out.println(shop.counter.number);']
main += [f'while (shop.counter.number != {COUNTER}) shop.step();', *look, f'shop.takeIn(new Piece({NOON[0]}, {NOON[1]}, "{NOON[2]}"));', *look,
         f'shop.ready.add({GONE});', f'shop.paid.add({GONE});', f'shop.collect({GONE});', f'System.out.println(shop.where({GONE}));']
main += [f'System.out.println(shop.nextDue({ASKED}));']
if '--no-java' not in sys.argv:
    in_java = run_classes(classes + [SHOW], '\n'.join(main), imports='import java.util.HashSet;\nimport java.util.Set;\n')
    assert in_java == in_python, (in_java, in_python)

data = {
    'hooks': HOOKS, 'counter': COUNTER,
    'rail': [{'hook': number, 'slip': slip, 'hour': hour, 'what': what} for number, slip, hour, what in RAIL],
    'table': {'keys': sm.picture(slots_of(shop)), 'kind': 'probe'},
    'tree': tree_of(shop),
    'noon': {'slip': NOON[0], 'hour': NOON[1], 'what': NOON[2]},
    'gone': GONE, 'asked': ASKED, 'week': WEEK, 'slots': SLOTS,
    'py': {name: cut(PY, name) for name in ('free_hook', 'collect')},
    'jv': {name: cut(JV, name) for name in ('free_hook', 'collect')},
}
if __name__ == '__main__':
    out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
    print(f'problem set B4.1: {len(RAIL)} pieces on {HOOKS} hooks, one order fits both pictures, Python and Java agree; wrote {out_file.name}')
