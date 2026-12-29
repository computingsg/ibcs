# Runs the printed listings of flat B2.4.5 (tracing recursive algorithms) and writes what its pages print.
#
#   python3 books/code/make_b2_0405_data.py            runs Python and Java
#   python3 books/code/make_b2_0405_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0405.json. Each printed function is run inside a watcher that keeps every
# call: its inputs, the call that made it, how many calls waited below it and the value it gave back. So a
# row of a trace on the pages is read from the run and is not worked out a second time. Answers to the
# questions are not written to that file. They are checked by a separate file that is kept out of this
# repository. A listing with a gap (a row of underscores) is printed as it is and is not run here.
import json
import pathlib
import sys

from run_java import java_refuses, listing, run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0405.json'


class Run:
    """One printed function, watched. rows has one entry for each call, in the order the calls were made.
    The watcher sits between the calls, so it doubles the depth that Python sees: the limit is raised for it."""

    def __init__(self, source, name, keep=True):
        self.rows = []
        self.pile = []
        self.calls = 0
        self.tallest = 0
        space = {}
        exec(source, space)
        inner = space[name]

        def outer(*args):
            self.calls += 1
            row = dict(no=self.calls, args=list(args), made_by=self.pile[-1]['no'] if self.pile else 0, below=len(self.pile))
            if keep:
                self.rows.append(row)
            self.pile.append(row)
            self.tallest = max(self.tallest, len(self.pile))
            try:
                row['back'] = inner(*args)
                return row['back']
            finally:
                self.pile.pop()

        space[name] = outer
        self.call = outer


def run(source, name, *args, keep=True):
    watched = Run(source, name, keep)
    old = sys.getrecursionlimit()
    sys.setrecursionlimit(20000)
    try:
        watched.back = watched.call(*args)
    finally:
        sys.setrecursionlimit(old)
    return watched


more_py = (here / 'more.py').read_text()
more_lines = more_py.rstrip('\n').split('\n')
assert len(more_lines) == 5 and more_lines[4] == '    return cans + more(cans + empties % 10)'


def staircase(empties):
    """The rows of the trace of more(empties), as the worked example prints them. The cans of each call are
    read from what came back: its own answer less the answer of the call that it made."""
    made = run(more_py, 'more', empties).rows
    rows = []
    for this, below in zip(made, made[1:] + [None]):
        e = this['args'][0]
        if below is None:
            rows.append(dict(empties=e, base=True, back=this['back']))
            continue
        cans = this['back'] - below['back']
        asks = below['args'][0]
        assert (cans, asks - cans) == (e // 10, e % 10) and below['made_by'] == this['no']
        rows.append(dict(empties=e, base=False, cans=cans, left=asks - cans, asks=asks, got=below['back'], back=this['back']))
    return rows


# The worked example: more(365), one row for each call.
stairs = staircase(365)
assert [(r['empties'], r['back']) for r in stairs] == [(365, 40), (41, 4), (5, 0)]
assert [(r['cans'], r['left'], r['asks'], r['got']) for r in stairs[:-1]] == [(36, 5, 41, 4), (4, 1, 5, 0)]

# Your turn has a table with one row for each call of more(128).
turn = dict(empties=128, rows=len(staircase(128)))
assert turn['rows'] == 3

# Question 1: trips is more with one change in its last line. Both make the same calls for 730 empties.
trips_last = '    return 1 + trips(cans + empties % 10)'
trips_py = '\n'.join(['def trips(empties):'] + more_lines[1:4] + [trips_last]) + '\n'
seven = [r['empties'] for r in staircase(730)]
assert seven == [730, 73, 10, 1] and [r['args'][0] for r in run(trips_py, 'trips', 730).rows] == seven

# Question 2: the same trace as one line of sums. The example is the trace of the worked example.
sums = dict(empties=365, parts=[r['cans'] for r in stairs[:-1]] + [stairs[-1]['back']], total=stairs[0]['back'])
assert sums == dict(empties=365, parts=[36, 4, 0], total=40)

# Question 3: line 4 with / in place of //, as a word-for-word translation from Java would have it.
slash_py = more_py.replace('empties // 10', 'empties / 10')
assert slash_py != more_py
slash = dict(empties=365, back=repr(run(slash_py, 'more', 365).back))
assert slash['back'] == '40.65'

# Question 4: the word return is deleted from the last line. Python runs the line and stops later, in the
# call that waited. Java refuses to compile the line.
sabo_py = '\n'.join(more_lines[:4] + [more_lines[4].replace('return ', '', 1)]) + '\n'
assert sabo_py.count('return') == 1
try:
    run(sabo_py, 'more', 365)
    sys.exit('The sabotaged listing ran to the end.')
except TypeError as error:
    message = 'TypeError: ' + str(error)
assert message == "TypeError: unsupported operand type(s) for +: 'int' and 'NoneType'"
JAVA_SAYS = 'not a statement'
more_java = (here / 'More.java').read_text()
assert more_java.count('    return cans + more(') == 1
refused = java_refuses([more_java.replace('    return cans + more(', '    cans + more(')])
if refused is not None:
    assert refused == [JAVA_SAYS], refused

# Question 5: the column that is given.
given = run(more_py, 'more', 365)
predict = dict(given=dict(empties=365, more=given.back, calls=given.calls), asked=[f'{n:,}' for n in (5000, 1000000)])
assert predict['given'] == dict(empties=365, more=40, calls=3)

# Question 6: the price becomes a second input. The pages print the lines that change. The call has a gap
# (a row of underscores), and it is printed as it is.
need = dict(head='def more(empties, need):', call='more(cans + empties % need, ______)', java='static int more(int empties, int need) {', first=[30, 5])
assert more_lines[0] == 'def more(empties):' and need['call'].replace('need, ______', '10') in more_lines[4]

# Question 8 gives the three values that came back, the base case first. More than one first call fits.
gostan = [0, 1, 12]
fits = [e for e in range(1, 2000) if [r['back'] for r in staircase(e)][::-1] == gostan]
assert len(fits) > 1

# Question 9: Euclid's method as a cook's rule. The picture is the tray with the squares that the rule cuts.
side_py = (here / 'side.py').read_text()


def cut(a, b):
    """The squares cut from a tray of a by b: the largest that fit, then the same for the strip that is left."""
    squares, x, y, wide, tall = [], 0, 0, a, b
    while wide and tall:
        if wide >= tall:
            for k in range(wide // tall):
                squares.append(dict(x=x, y=y, size=tall))
                x += tall
            wide %= tall
        else:
            for k in range(tall // wide):
                squares.append(dict(x=x, y=y, size=wide))
                y += wide
            tall %= wide
    return squares


tray_run = run(side_py, 'side', 21, 15)
squares = cut(21, 15)
assert sum(s['size'] ** 2 for s in squares) == 21 * 15 and min(s['size'] for s in squares) == tray_run.back
assert tray_run.rows[1]['args'] == [15, 6] and all(r['back'] == tray_run.back for r in tray_run.rows)
tray = dict(a=21, b=15, second=tray_run.rows[1]['args'], calls=tray_run.calls, squares=squares)

# Question 10: a function that calls itself twice. The picture is the tree of its calls for 4 dishes, take 2.
# The nodes are written level by level, and each knows the node that made it. The order in which the calls
# were made and the values that came back are not written.
plates_py = (here / 'plates.py').read_text()
four = run(plates_py, 'plates', 4, 2)
kids = {r['no']: [k['no'] for k in four.rows if k['made_by'] == r['no']] for r in four.rows}
place = {}
leaves = 0
for r in four.rows:                                 # the calls that make no call stand side by side
    if not kids[r['no']]:
        place[r['no']] = leaves
        leaves += 1
for r in reversed(four.rows):                       # every other call stands in the middle of its two
    if kids[r['no']]:
        place[r['no']] = sum(place[k] for k in kids[r['no']]) / 2
assert all(len(k) in (0, 2) for k in kids.values()) and four.calls == 11 and leaves == 6
level = sorted(four.rows, key=lambda r: (r['below'], place[r['no']]))
at = {r['no']: i for i, r in enumerate(level)}
tree = dict(first=[4, 2], calls=four.calls,
            nodes=[dict(args=r['args'], x=place[r['no']], level=r['below'], base=not kids[r['no']], made_by=at.get(r['made_by'], -1)) for r in level])
assert [n['args'] for n in tree['nodes'] if n['level'] == 1] == [[3, 1], [3, 2]]
twenty = run(plates_py, 'plates', 20, 10, keep=False)
assert (twenty.back, twenty.calls) == (184756, 369511)
big = dict(dishes=20, take=10, back=f'{twenty.back:,}', calls=f'{twenty.calls:,}')

# Question 11 gives one example of what the new function must return.
spell = dict(word='AMK', out='-'.join('AMK'))

lines = run_java([more_java, more_java.replace('more(', 'trips(').replace('return cans + trips(', 'return 1 + trips('),
                  (here / 'Side.java').read_text(), (here / 'Plates.java').read_text()], '''
    for (int e = 0; e <= 3000; e++) { System.out.println(more(e) + " " + trips(e)); }
    System.out.println(more(5000) + " " + more(1000000));
    for (int a = 1; a <= 30; a++) { for (int b = 0; b <= 30; b++) { System.out.println(side(a, b)); } }
    for (int n = 0; n <= 12; n++) { for (int k = 0; k <= n; k++) { System.out.println(plates(n, k)); } }
    System.out.println(plates(20, 10));
''')
if lines is not None:
    want = [f"{run(more_py, 'more', e).back} {run(trips_py, 'trips', e).back}" for e in range(3001)]
    want.append(f"{run(more_py, 'more', 5000).back} {run(more_py, 'more', 1000000).back}")
    want += [str(run(side_py, 'side', a, b).back) for a in range(1, 31) for b in range(31)]
    want += [str(run(plates_py, 'plates', n, k, keep=False).back) for n in range(13) for k in range(n + 1)]
    want.append(str(twenty.back))
    assert lines == want
    print(f'Python and Java agree on more and trips for 0 to 3,000 empties, on side for 930 trays and on plates up to 12 dishes. javac refuses the sabotaged line: "{JAVA_SAYS}".')

out = {
    'stairs': stairs,
    'turn': turn,
    'compare': dict(empties=730, calls=seven, last=trips_last.strip()),
    'sums': sums,
    'slash': slash,
    'sabo': dict(last=sabo_py.rstrip('\n').split('\n')[-1].strip(), python=message, java=JAVA_SAYS),
    'predict': predict,
    'need': need,
    'gostan': gostan,
    'tray': tray,
    'tree': tree,
    'big': big,
    'spell': spell,
    'py_more': more_lines,
    'jv_more': listing(here / 'More.java'),
    'py_side': listing(here / 'side.py'),
    'py_plates': listing(here / 'plates.py'),
}
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
