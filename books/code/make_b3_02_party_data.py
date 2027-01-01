# Runs the printed listings of the block party of B3.2 (floor 02 of Blk B3) and writes what its pages print.
#
#   python3 books/code/make_b3_02_party_data.py            runs Python and Java
#   python3 books/code/make_b3_02_party_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-02-party.json: the diagram of question 1 with three lines that have no mark yet, the
# program of the last night, the first row of its trace table, the method for closing time in both languages with the
# word that the gecko changed, and the first evening of its test.
# The classes of the floor are kept in b3_02_classes.py and are imported from there, so no page retypes them: a
# machine with a coin box, as in flat B3.2.4, and the ledger and the workshop of flat B3.2.5.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import json
import pathlib
import re
import sys

import uml_model as um
from b3_02_classes import HEAD_PY, JAVA_IMPORTS, JV, PY, swap
from run_java import run_classes
from run_python import run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-02-party.json'
JAVA = '--no-java' not in sys.argv
PARTS = ['CoinBox', 'Machine', 'Ride', 'Claw', 'Chair', 'Row']
PATTERNS = ['Ledger', 'Workshop']
py = {name: PY['parts'][name] for name in PARTS} | {name: PY['patterns'][name] for name in PATTERNS}
jv = {name: JV['parts'][name] for name in PARTS} | {name: JV['patterns'][name] for name in PATTERNS}


def text(lines):
    return '\n'.join(lines)


def jx(expression):
    """An expression of the night in Java: the names of methods in Java's way."""
    return re.sub(r'\.([a-z_]+)\(', lambda m: '.' + um.camel(m.group(1)) + '(', expression)


def java(statement):
    """A statement of the night in Java. A new name gets its type: Row for a row, Machine for what the workshop builds."""
    made = re.match(r'^(\w+) = (.*)$', statement)
    if not made:
        return jx(statement) + ';'
    name, value = made.groups()
    if value == 'Row()':
        return f'Row {name} = new Row();'
    assert value.startswith('Workshop.build('), statement
    return f'Machine {name} = {value};'


def both(python_use, java_use, python=None, java_classes=None):
    """Runs the same statements after the classes in both languages. Both must run to their end and print the same lines."""
    lines = list(HEAD_PY['parts'])
    for body in (python or py).values():
        lines += body + ['']
    in_python = run_python(lines + python_use)
    if JAVA:
        in_java = run_classes([text(body) for body in (java_classes or jv).values()], text(java_use), imports=JAVA_IMPORTS)
        assert in_python == in_java, (in_python, in_java)
    return in_python


# ---------- the design: read off the Java, and the Python must be the same but for the ledger's constructor ----------
python_design = um.python_classes(text(HEAD_PY['parts'] + [row for body in py.values() for row in body + ['']]))
java_design = um.java_classes(text([row for body in jv.values() for row in body + ['']]))
differ = um.differences_all(python_design, java_design)
assert len(differ) == 1 and differ[0].startswith('Ledger: the operations differ'), differ     # Python cannot close a constructor
assert um.missing_override(java_design) == []

# ---------- question 1: the diagram, with three lines that the learner marks ----------
# The line from a machine to its coin box is printed whole. The other lines are printed as plain lines, and the letters
# say which note belongs to which line: the page's notes are words, and the marks are the learner's. A line to a part
# has its number at the part's end only, so that the other end is free.
KINDS = ['Ride', 'Claw', 'Chair']
found = um.relations(java_design)
box_link = next(r for r in found if (r['from'], r['to']) == ('Machine', 'CoinBox'))
assert box_link['reads_as'] == 'composition' and not box_link['many'], 'a machine makes its one coin box itself'
assert {(r['from'], r['to']) for r in found} >= {(k, 'Machine') for k in KINDS} | {('Row', 'Machine')}
NEW, PART = 'Weigher', 'Roll'                     # the two classes of next year: the page tells of them in words only
plain = lambda a, b, **more: {'kind': 'association', 'from': a, 'to': b, **more}
diagram = {
    'rows': [['Row', 'Machine', 'CoinBox'], KINDS + [NEW, PART]],
    'boxes': {name: um.name_only(name, abstract=(name == 'Machine')) for name in ['Row', 'Machine', 'CoinBox'] + KINDS + [NEW, PART]},
    'links': [plain('Row', 'Machine', mult=[None, '0..*'], label='A'),
              {'kind': 'composition', 'from': 'Machine', 'to': 'CoinBox', 'mult': [None, '1']}]
             + [plain(k, 'Machine', **{'to-at': 0.5, 'from-at': 0.5, 'bend': 0.52}, **({'label': 'B'} if k == NEW else {})) for k in KINDS + [NEW]]
             + [plain(NEW, PART, mult=[None, '1'], label='C')],
}
assert [d['name'] for d in java_design if d['abstract']] == ['Machine'], 'one class of the program is abstract'
open_lines = {(link['from'], link['to']) for link in diagram['links'] if link['kind'] == 'association'}
assert open_lines == {('Row', 'Machine'), (NEW, PART)} | {(k, 'Machine') for k in KINDS + [NEW]}, 'every other line waits for its mark'

# ---------- questions 2 and 3: the last night ----------
NIGHT = ['row = Row()',
         'claw = Workshop.build("claw", "M2")',
         'chair = Workshop.build("chair", "M3")',
         'row.add(claw)',
         'row.add(chair)',
         'row.add(Workshop.build("ride", "M1"))',
         'chair.insert_coin()',
         'Ledger.get().write(row.collect())',
         'claw.insert_coin()',
         'chair.insert_coin()',
         'chair.insert_coin()',
         'row.remove(chair)',
         'lorry = Row()',
         'lorry.add(chair)',
         'Ledger.get().write(row.collect())',
         'Ledger.get().write(lorry.collect())']
night_java = [java(row) for row in NIGHT]
both(NIGHT, night_java)
COUNTED = [n for n, row in enumerate(NIGHT, 1) if row.startswith('Ledger.')]
assert len(COUNTED) == 3
MOVED = NIGHT.index('lorry.add(chair)') + 1
LAST_COIN = max(n for n, row in enumerate(NIGHT, 1) if row.endswith('.insert_coin()'))
assert COUNTED[0] < LAST_COIN < NIGHT.index('row.remove(chair)') + 1 < MOVED < COUNTED[1] < COUNTED[2], 'customers, a count, customers, the lorry, two counts'
ROWS = [COUNTED[0], LAST_COIN, MOVED, COUNTED[1], COUNTED[2]]          # the lines after which the table asks for numbers
# A window into each box, for this run only: a method that tells how many coins are inside.
LOOK_PY = swap(py['Machine'], '    def collect(self):', '    def look(self):\n        return self.__box.count()\n\n    def collect(self):')
LOOK_JV = swap(jv['Machine'], '    public int collect() {', '    public int look() {\n        return box.count();\n    }\n\n    public int collect() {')
SEE_PY = 'print(claw.look(), chair.look(), Ledger.get().get_total())'
SEE_JV = 'System.out.println(claw.look() + " " + chair.look() + " " + Ledger.get().getTotal());'


def watched(lines, see):
    return [row for n, line in enumerate(lines, 1) for row in ([line] + ([see] if n in ROWS else []))]


seen = [[int(v) for v in row.split(' ')] for row in both(watched(NIGHT, SEE_PY), watched(night_java, SEE_JV), py | {'Machine': LOOK_PY}, jv | {'Machine': LOOK_JV})]
assert len(seen) == len(ROWS)
# What the night must show, without saying which row does what:
assert all(v >= 0 for row in seen for v in row)
assert sum(a == b for a, b in zip(seen, seen[1:])) == 1, 'one row repeats the row above it'
assert len({sum(row) for row in seen[1:]}) == 1, 'after the last coin of the night, coins only move'
assert len({row[2] for row in seen}) == 3, 'every count changes the book'

# ---------- question 4: the method for closing time ----------
CLOSE_PY = ['    def close_day(self):', '        book = Ledger.get()', '        for m in self.__machines:', '            book.write(m.get_coins())', '        return book.get_total()']
CLOSE_JV = ['    public int closeDay() {', '        Ledger book = Ledger.get();', '        for (Machine m : machines) {', '            book.write(m.getCoins());', '        }', '        return book.getTotal();', '    }']
assert [n for n, row in enumerate(CLOSE_PY, 1) if 'write' in row] == [n for n, row in enumerate(CLOSE_JV, 1) if 'write' in row], 'the line that writes has the same number in both'
for n, (a, b) in enumerate(zip(CLOSE_PY, CLOSE_JV), 1):
    assert n == 5 or a.strip().split('(')[0].split(' ')[0] in ('def', 'book', 'for', 'book.write'), 'lines 1 to 4 say the same in both languages'
ROW_PY, ROW_JV = py['Row'] + [''] + CLOSE_PY, jv['Row'][:-1] + [''] + CLOSE_JV + ['}']
EVENINGS = [5, 4, 6]                              # the coins that go into the one claw of the test
test_py = ['row = Row()', 'claw = Claw("M2", 8)', 'row.add(claw)'] + [row for n in EVENINGS for row in ['claw.insert_coin()'] * n + ['print(row.close_day())']]
test_jv = ['Row row = new Row();', 'Claw claw = new Claw("M2", 8);', 'row.add(claw);'] + [row for n in EVENINGS for row in ['claw.insertCoin();'] * n + ['System.out.println(row.closeDay());']]
says = [int(v) for v in both(test_py, test_jv, py | {'Row': ROW_PY}, jv | {'Row': ROW_JV})]
should = [sum(EVENINGS[:n + 1]) for n in range(len(EVENINGS))]
assert says[0] == should[0], 'the first evening looks right'
assert all(a > b for a, b in zip(says[1:], should[1:])), 'and the later ones are too high'
assert len(set(says) | set(should)) == 5, 'five numbers, and only the first evening has one for both'

# ---------- question 5: nine ideas, in the order of the alphabet ----------
IDEAS = ['abstract class', 'aggregation', 'composition', 'factory', 'inheritance', 'observer', 'overloading', 'overriding', 'singleton']
assert IDEAS == sorted(IDEAS)

# ---------- question 6: the order of next year ----------
# The constructor and the line of `build` are the learner's. The page prints the word of the order form and the number.
WORD = 'weigher'
assert all(f'"{WORD}"' not in row for row in py['Workshop'] + jv['Workshop']), 'the workshop does not know the word yet'
TICKETS = 50

out = {
    'diagram': diagram,
    'night': NIGHT, 'in_java': [night_java[n - 1] for n in (1, 7, 2)], 'sheet': ['Row', 'Ride', 'Claw', 'Chair', 'plain', 'CoinBox', 'Workshop', 'Ledger'],
    'rows': ROWS, 'first': seen[0], 'last_coin': LAST_COIN, 'handed': COUNTED[2],
    'py_close': [row[4:] for row in CLOSE_PY], 'jv_close': CLOSE_JV[3].strip(), 'evenings': EVENINGS, 'evening_one': {'should': should[0], 'says': says[0]},
    'ideas': IDEAS,
    'word': WORD, 'tickets': TICKETS,
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Python and Java agree' if JAVA else 'Python ran alone', 'on stocktake night: the classes, the night line by line and the three evenings of the test.')
print('wrote', out_file.relative_to(here.parent))
