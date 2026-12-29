# Runs the printed listings of flat B2.4.4 (recursion) and writes what its pages print.
#
#   python3 books/code/make_b2_0404_data.py            runs Python and Java
#   python3 books/code/make_b2_0404_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0404.json. Each printed function is run inside a watcher that keeps the pile
# of calls, so every line of a trace comes with the calls that were waiting when it was printed. Answers to
# the questions are not written to that file. They are checked by a separate file that is kept out of this
# repository. Listings with a gap (a row of underscores) are printed as they are and are not run here.
import itertools
import json
import pathlib
import subprocess
import sys
import tempfile

from run_java import listing, run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0404.json'


class Run:
    """One printed function, watched: every line it prints, with the pile of calls at that moment.
    The watcher sits between the calls, so it doubles the depth that Python sees. The limit is raised
    for it, and the test of the real limit below runs the plain listing in a fresh Python."""

    def __init__(self, source, name):
        self.lines = []        # (the text, the arguments of every call on the pile, bottom first)
        self.pile = []
        self.calls = 0
        self.tallest = 0
        space = {'print': self.say}
        exec(source, space)
        inner = space[name]

        def outer(*args):
            self.calls += 1
            self.pile.append(args)
            self.tallest = max(self.tallest, len(self.pile))
            try:
                return inner(*args)
            finally:
                self.pile.pop()

        space[name] = outer
        self.call = outer

    def say(self, *parts):
        self.lines.append((' '.join(str(p) for p in parts), tuple(self.pile)))

    def text(self):
        return [line for line, pile in self.lines]


def run(source, name, *args):
    watched = Run(source, name)
    old = sys.getrecursionlimit()
    sys.setrecursionlimit(20000)
    try:
        watched.call(*args)
    finally:
        sys.setrecursionlimit(old)
    return watched


lunch_py = (here / 'lunch.py').read_text()
lunch_lines = lunch_py.rstrip('\n').split('\n')
assert len(lunch_lines) == 7

# The worked example: lunch(3), one picture for each printed line.
three = run(lunch_py, 'lunch', 3)
# 'left' is the number of tiers in the frame after the line: taking off tier k leaves k - 1, and putting
# back tier k leaves k. At "makan!" the call on top is lunch(0), and the frame is empty.
strip = []
for line, pile in three.lines:
    top = pile[-1][0]
    strip.append(dict(line=line, pile=[a[0] for a in pile], left=top - 1 if line.startswith('take off') else top))
assert three.text() == ['take off tier 3', 'take off tier 2', 'take off tier 1', 'makan!', 'put back tier 1', 'put back tier 2', 'put back tier 3']
assert [s['left'] for s in strip] == [2, 1, 0, 0, 1, 2, 3]
assert (three.calls, len(three.lines), three.tallest) == (4, 7, 4)

# Question 3 gives the first row of the trace of lunch(2).
two = run(lunch_py, 'lunch', 2)
first_row = dict(line=two.lines[0][0], by=two.lines[0][1][-1][0], below=[a[0] for a in two.lines[0][1][:-1]])
assert first_row == dict(line='take off tier 2', by=2, below=[])

# Question 1: the two halves of lunch. They are printed side by side and run here.
off_py = 'def off(n):\n    if n == 0:\n        return\n    print("off", n)\n    off(n - 1)\n'
back_py = 'def back(n):\n    if n == 0:\n        return\n    back(n - 1)\n    print("back", n)\n'
assert run(off_py, 'off', 3).text() == ['off 3', 'off 2', 'off 1'] and len(run(back_py, 'back', 3).lines) == 3

# Question 7: the three lines of the recursive case in another order. X prints "makan!" first and Y prints it last.
head, body = lunch_lines[:4], lunch_lines[4:]
orders = {}
for order in itertools.permutations(range(3)):
    if order.index(0) > order.index(2):
        continue                                   # a tier is taken off before it is put back
    printed = run('\n'.join(head + [body[k] for k in order]) + '\n', 'lunch', 2).text()
    orders[order] = printed
gostan = dict(x=next(p for p in orders.values() if p[0] == 'makan!'), y=next(p for p in orders.values() if p[-1] == 'makan!'))
assert len(orders) == 3 and gostan['x'] != gostan['y'] and two.text() not in (gostan['x'], gostan['y'])

# Question 8: every line pushed right by two spaces for each call below the one that prints it.
pushed = ['  ' * (len(pile) - 1) + line for line, pile in two.lines]
assert pushed == ['take off tier 2', '  take off tier 1', '    makan!', '  put back tier 1', 'put back tier 2']

# Question 9: one round of quicksort by hand, on the slippers of flat B2.4.3. The last pair is the pivot,
# and every other pair is looked at once.
rack = json.loads((here.parent / 'typeset' / 'gen' / 'b2-0403.json').read_text())['rack']


def split(row):
    pivot = row[-1]
    return dict(row=row, pivot=pivot, left=[x for x in row[:-1] if x < pivot], right=[x for x in row[:-1] if x > pivot], looks=len(row) - 1)


quick = split(rack)
assert quick == dict(row=[36, 41, 25, 44, 30, 38], pivot=38, left=[36, 25, 30], right=[41, 44], looks=5)


def selection_looks(row):
    """The comparisons that selection sort makes on a row: every later item, for each place but the last."""
    a, looks = list(row), 0
    for i in range(len(a) - 1):
        small = i
        for k in range(i + 1, len(a)):
            looks += 1
            if a[k] < a[small]:
                small = k
        a[i], a[small] = a[small], a[i]
    assert a == sorted(row)
    return looks


quick['selection'] = selection_looks(rack)
assert quick['selection'] == 15

# The letter from B2.4.1: the call written twice, one after the other.
twice = run('\n'.join(head + [body[0], body[1], body[1], body[2]]) + '\n', 'lunch', 3)
assert twice.calls == 15

# Python's own limit, tested with the plain listing in a fresh Python. The pages say "about 1,000".
assert sys.getrecursionlimit() == 1000
with tempfile.TemporaryDirectory() as folder:
    script = pathlib.Path(folder) / 'tall.py'
    script.write_text(lunch_py + '\nlunch(5000)\n')
    done = subprocess.run([sys.executable, '-I', str(script)], capture_output=True, text=True)
printed = done.stdout.rstrip('\n').split('\n')
assert done.returncode != 0 and 'RecursionError' in done.stderr.strip().split('\n')[-1]
assert all(line.startswith('take off tier') for line in printed) and 990 <= len(printed) <= 1000
print(f'Python {sys.version_info.major}.{sys.version_info.minor}: lunch(5000) took off {len(printed)} tiers, then RecursionError.')

# Listings with a gap. They are printed as they are.
loops_gap = '''def lunch_loops(n):
    for tier in range(n, 0, -1):
        print("take off tier", tier)
    print("makan!")
    for tier in range(______, ________):
        print("put back tier", tier)'''.split('\n')
depth_gap = '''def lunch(n, depth):
    pad = "  " * depth
    if n == 0:
        print(pad + "makan!")
        return
    print(pad + "take off tier", n)
    lunch(n - 1, _________)
    print(pad + "put back tier", n)'''.split('\n')
echo_gap = '''static void echo(String word) {
    if (______________) {
        return;
    }
    System.out.println(word);
    echo(______________);
}'''.split('\n')

echo_py = (here / 'echo.py').read_text()
assert len(run(echo_py, 'echo', 'HELLO').lines) == 5
wash_py = (here / 'wash.py').read_text()
washed = {floors: run(wash_py, 'wash', floors).text() for floors in range(4)}
eaten = {n: run(lunch_py, 'lunch', n).text() for n in range(5)}

lines = run_java([(here / 'Lunch.java').read_text(), (here / 'Wash.java').read_text()], '''
    for (int n = 0; n <= 4; n++) { lunch(n); System.out.println("-"); }
    for (int n = 0; n <= 3; n++) { wash(n); System.out.println("="); }
    try { lunch(10000000); } catch (StackOverflowError e) { System.out.println("StackOverflowError"); }
''')
if lines is not None:
    assert lines[-1] == 'StackOverflowError'
    cut = len(lines) - 1 - lines[::-1].index('=')
    tall = [x for x in lines[cut + 1:-1] if x.startswith('take off tier')]
    groups = [list(g) for k, g in itertools.groupby(lines[:cut + 1], lambda x: x in '-=') if not k]
    assert groups == [eaten[n] for n in range(5)] + [washed[n] for n in range(4)], groups
    print(f'Python and Java agree on lunch for 0 to 4 tiers and on wash for 0 to 3 floors. Java took off {len(tall):,} tiers before StackOverflowError (this differs from run to run).')

out = {
    'strip': strip,
    'counts': dict(n=3, calls=three.calls, lines=len(three.lines), pile=three.tallest),
    'first_row': first_row,
    'gostan': gostan,
    'pushed': pushed,
    'quick': quick,
    'twice': dict(n=3, calls=twice.calls),
    'limit': sys.getrecursionlimit(),
    'py_lunch': lunch_lines,
    'jv_lunch': listing(here / 'Lunch.java'),
    'py_off': off_py.rstrip('\n').split('\n'),
    'py_back': back_py.rstrip('\n').split('\n'),
    'py_loops': loops_gap,
    'py_depth': depth_gap,
    'py_echo': listing(here / 'echo.py'),
    'jv_echo': echo_gap,
    'py_wash': listing(here / 'wash.py'),
    'jv_wash': listing(here / 'Wash.java'),
}
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
