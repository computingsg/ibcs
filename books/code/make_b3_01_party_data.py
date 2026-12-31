# Runs the printed listings of the block party of B3.1 (floor 01 of Blk B3) and writes what its pages print.
#
#   python3 books/code/make_b3_01_party_data.py            runs Python and Java
#   python3 books/code/make_b3_01_party_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-01-party.json: the class of the candy floss cart in both languages and its class
# box, the three small programs of the questions, the first row of the trace table and the numbers that the
# questions give. The class box is read off the Java (uml_model.py), and the Python must have the same members.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import json
import pathlib
import re
import sys

from run_java import listing, run_classes
from run_python import run_python
from uml_model import box, differences, java_class, python_class

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-01-party.json'
JAVA = '--no-java' not in sys.argv


def text(lines):
    return '\n'.join(lines)


def both(python_use, java_use):
    """Runs statements after the class in both languages. Both must run to their end and print the same lines."""
    py = run_python(cart_py + [''] + python_use)
    if JAVA:
        jv = run_classes([text(cart_jv)], text(java_use))
        assert py == jv, (py, jv)
    return py


def number_in(line, pattern):
    found = re.search(pattern, line)
    assert found, (line, pattern)
    return int(found.group(1))


# ---------- the class: one cart, and the cup that all carts share ----------
cart_py, cart_jv = listing(here / 'cart.py'), listing(here / 'Cart.java')
design_py, design_jv = python_class(cart_py, 'Cart'), java_class(cart_jv, 'Cart')
assert differences(design_py, design_jv) == [], differences(design_py, design_jv)
cart_box = box(design_jv)
attrs = {a['text'].split(' ')[0]: a for a in cart_box['attrs']}
assert list(attrs) == ['sticks', 'colour', 'scoops']
assert attrs['sticks']['static'] and attrs['sticks']['sign'] == '+', 'the cup belongs to the class, and it is public'
assert not attrs['colour']['static'] and attrs['colour']['sign'] == '+', 'a cart has its own colour, and it is public'
assert not attrs['scoops']['static'] and attrs['scoops']['sign'] == '-', 'a cart has its own sugar, and it is private'
assert [o['sign'] for o in cart_box['ops']] == ['+'] * 3 and not any(o['static'] for o in cart_box['ops'])
cup = number_in(cart_py[1], r'^    sticks = (\d+)$')
assert number_in(cart_jv[1], r'^    public static int sticks = (\d+);$') == cup, 'the cup starts the same in both languages'

# ---------- question 1: the last calls of the night, watched after every line ----------
night_py, night_jv = listing(here / 'cart_night.py'), listing(here / 'CartNight.java')
assert len(night_py) == len(night_jv) == 8, 'the two programs share their line numbers'
MADE = 2                                         # the lines that make the two carts
tubs = [number_in(row, r'^(?:pink|blue) = Cart\("(?:pink|blue)", (\d+)\)$') for row in night_py[:MADE]]
assert [row.split(' ')[0] for row in night_py[:MADE]] == ['pink', 'blue']
callers = [row.split('.')[0] for row in night_py[MADE:]]
assert all(row == who + '.spin()' for row, who in zip(night_py[MADE:], callers)), 'after the two carts, every line is one call'
assert [row for row in night_jv[MADE:]] == [row + ';' for row in night_py[MADE:]], 'the calls read the same in Java'
SEE_PY = ['print(pink.get_scoops(), blue.get_scoops(), Cart.sticks)']
SEE_JV = ['System.out.println(pink.getScoops() + " " + blue.getScoops() + " " + Cart.sticks);']


def watched(lines, see):
    return [row for n, line in enumerate(lines, 1) for row in ([line] + (see if n >= MADE else []))]


seen = [[int(v) for v in row.split(' ')] for row in both(watched(night_py, SEE_PY), watched(night_jv, SEE_JV))]
assert len(seen) == len(callers) + 1
start = dict(zip(['pink', 'blue', 'sticks'], seen[0]))
assert seen[0] == tubs + [cup], 'the first row of the table is what lines 1 and 2 and the class give'
# What the six calls must show, without saying which line does what:
assert all(v >= 0 for row in seen for v in row), 'no tub and no cup goes below nothing'
still = [(who, before) for who, before, after in zip(callers, seen, seen[1:]) if before == after]
moved = [(who, before, after) for who, before, after in zip(callers, seen, seen[1:]) if before != after]
assert len(still) == 2, 'two calls change nothing'
no_sugar = [1 for who, row in still if row[['pink', 'blue'].index(who)] == 0 and row[2] > 0]
no_stick = [1 for who, row in still if row[['pink', 'blue'].index(who)] > 0 and row[2] == 0]
assert len(no_sugar) == 1 and len(no_stick) == 1, 'one call finds an empty tub, and one finds an empty cup beside a tub with sugar'
for who, before, after in moved:
    i, other = ['pink', 'blue'].index(who), 1 - ['pink', 'blue'].index(who)
    assert after[i] == before[i] - 1 and after[other] == before[other] and after[2] == before[2] - 1, 'a call that works takes one scoop from its own cart and one stick from the cup'
assert {who for who, _, _ in moved} == {'pink', 'blue'}, 'both carts take sticks from the one cup'
assert seen[-1][2] == 0 and sorted(seen[-1][:2])[0] == 0 and sorted(seen[-1][:2])[1] > 0, 'the night ends with an empty cup, one empty tub and one tub with sugar'

# ---------- question 2: two names, and a number that was read before a call ----------
names_py, names_jv = listing(here / 'cart_names.py'), listing(here / 'CartNames.java')
assert len(names_py) == len(names_jv) == 6
assert names_py[1] == 'mine = blue' and names_jv[1] == 'Cart mine = blue;', 'line 2 gives the cart a second name'
shown = [int(v) for v in both(names_py, names_jv)]
assert len(shown) == 2 and shown[0] != shown[1], 'the two numbers differ, so each blank tests one idea'
assert not set(shown) & set(range(1, len(names_py) + 1)), 'no printed number is also the number of a line: the question names lines 5 and 6'

# ---------- question 4: the gecko's line ----------
slip_py, slip_jv = listing(here / 'cart_slip.py'), listing(here / 'CartSlip.java')
assert len(slip_py) == len(slip_jv) == 6
tub = number_in(slip_py[0], r'^pink = Cart\("pink", (\d+)\)$')
STORY = 3                                        # the candy flosses that the story of the question makes
printed = [int(v) for v in both(slip_py, slip_jv)]
assert len(printed) == 1
assert tub - STORY == 0 and printed[0] != 0, 'the story empties the tub, and the program must say something else'
outside = [n for n, row in enumerate(slip_py, 1) if re.match(r'^(pink\.colour|Cart\.sticks) ', row)]
assert len(outside) == 2, 'two lines write to something public from outside the class, so the odd line out is no shortcut'

# ---------- question 5: one more line for the class box ----------
# The method is not printed anywhere: the learner constructs it. Its line in the box is given here by hand, and the
# file that is kept out of this repository checks it against a class that has the method, in both languages.
ADD = {'sign': '+', 'text': 'addSticks(n : int) : void', 'static': True}
assert all(ADD['text'].split('(')[0] != o['text'].split('(')[0] for o in cart_box['ops'])

out = {
    'py_cart': cart_py, 'jv_cart': cart_jv, 'box': cart_box, 'cup': cup,
    'py_night': night_py, 'jv_night': night_jv, 'start': start, 'calls': list(range(MADE + 1, len(night_py) + 1)),
    'py_names': names_py, 'jv_names': names_jv,
    'py_slip': slip_py, 'jv_slip': slip_jv, 'slip': {'tub': tub, 'made': STORY, 'prints': printed[0]},
    'add': ADD, 'add_py': 'add_sticks', 'carts': 6, 'last_year': 300,
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Python and Java agree' if JAVA else 'Python ran alone', 'on the carts: the class box, the night, the two names and the slip.')
print('wrote', out_file.relative_to(here.parent))
