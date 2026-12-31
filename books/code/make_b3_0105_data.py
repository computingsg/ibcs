# Runs the printed listings of flat B3.1.5 (encapsulation and information hiding) and writes what its pages print.
#
#   python3 books/code/make_b3_0105_data.py            runs Python and Java
#   python3 books/code/make_b3_0105_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-0105.json: the class of the claw machine in both languages, its class box, what the
# statements at the machine print and where each language stops them, and what the questions show: the gecko's
# program, the second inside of the machine, the class boxes of the report book, the screen time limit, the water
# dispenser and the suggestion box, and the log of the phone.
# Every class box is read off the Java (uml_model.py), and every class must have the same members in Python.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import difflib
import json
import pathlib
import sys

from run_java import classes_refuse, listing, run_classes
from run_python import python_names, python_until, run_python
from uml_model import box, differences, java_class, line, python_class

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-0105.json'
JAVA = '--no-java' not in sys.argv
LISTS = 'import java.util.ArrayList;\n'


def text(lines):
    return '\n'.join(lines)


def same_design(python, java, name):
    """The class box of a class that is printed, or drawn, in both languages. The two must have the same members."""
    p, j = python_class(python, name), java_class(java, name)
    assert differences(p, j) == [], (name, differences(p, j))
    return box(j)


def both(python_class_lines, java_class_lines, python_use, java_use, imports=''):
    """Runs statements after a class in both languages. Both must run to their end and print the same lines."""
    py = run_python(python_class_lines + [''] + python_use)
    if JAVA:
        jv = run_classes([text(java_class_lines)], text(java_use), imports=imports)
        assert py == jv, (py, jv)
    return py


def line_with(lines, mark):
    """The number of the one line of a listing that holds a mark, counted from 1."""
    found = [i + 1 for i, row in enumerate(lines) if mark in row]
    assert len(found) == 1, (mark, found)
    return found[0]


# ---------- the worked example: prizes behind glass ----------
claw_py, claw_jv = listing(here / 'claw.py'), listing(here / 'Claw.java')
use_py, use_jv = listing(here / 'claw_use.py'), listing(here / 'ClawUse.java')
claw_box = same_design(claw_py, claw_jv, 'Claw')
assert [m['sign'] for m in claw_box['attrs']] == ['-'] * 3, 'every attribute of the worked class is private'
assert [m['sign'] for m in claw_box['ops']] == ['+'] * 5, 'every method of the worked class is public'
assert [m['text'].split(' ')[0] for m in claw_box['attrs']] == ['prizes', 'coins', 'plays']

# The numbers beside the listings: the same four places in both languages.
PLACES = [('the attributes', 'self.__prizes = prizes', 'private int prizes;'),
          ('a play needs a coin', 'if self.__plays == self.__coins:', 'if (plays == coins) {'),
          ('a prize must be left', 'if firm and self.__prizes > 0:', 'if (firm && prizes > 0) {'),
          ('a getter', 'def get_prizes(self):', 'public int getPrizes() {')]
tags_py = {str(line_with(claw_py, p)): n + 1 for n, (_, p, _) in enumerate(PLACES)}
tags_jv = {str(line_with(claw_jv, j)): n + 1 for n, (_, _, j) in enumerate(PLACES)}
private_py = [i + 1 for i, row in enumerate(claw_py) if row.startswith('        self.__') and ' = ' in row and i < 6]
private_jv = [i + 1 for i, row in enumerate(claw_jv) if row.startswith('    private ')]
assert len(private_py) == len(private_jv) == 3

# The statements at the machine. The last one reaches for the private attribute itself. Python runs the others and
# stops there. Java compiles none of them. Without that line both print the same lines.
GLASS = len(use_py)
assert len(use_jv) == GLASS and '__prizes' in use_py[-1] and '.prizes' in use_jv[-1]
shown, stop = python_until(claw_py + [''] + use_py)
assert stop is not None and stop.startswith('AttributeError: ') and "'__prizes'" in stop and len(shown) == GLASS - 3
plain = both(claw_py, claw_jv, use_py[:-1], use_jv[:-1])
assert plain == shown, 'without the last line the program prints the same lines, and ends'
refusal = None
if JAVA:
    said = classes_refuse([text(claw_jv)], text(use_jv))
    assert len(said) == 1 and 'private access' in said[0], said
    refusal = said[0]

# The longer name under which Python keeps the attribute inside the class: read off a real object.
names = python_names(claw_py + ['', 'claw = Claw(2)'])
kept = sorted(vars(names['claw']))
assert len(kept) == 3 and all(k.startswith('_Claw__') for k in kept), kept
mangled = [k for k in kept if k.endswith('__prizes')][0]

# Your turn: two more coins and two more plays, just before the last statement. Both languages must agree.
MORE_PY = ['claw.insert_coin()', 'claw.insert_coin()', 'print(claw.play())', 'print(claw.play())']
MORE_JV = ['claw.insertCoin();', 'claw.insertCoin();', 'System.out.println(claw.play());', 'System.out.println(claw.play());']
turn = both(claw_py, claw_jv, use_py[:-1] + MORE_PY + ['print(claw.get_prizes())'], use_jv[:-1] + MORE_JV + ['System.out.println(claw.getPrizes());'])
assert len(turn) == len(shown) + 3

# ---------- the questions: what each one shows, and never what it asks ----------
# Question 1: four places that read the prizes of a machine straight from the attribute. The page names the places
# in words. Here each one is a piece of code: a statement outside every class, the getter of the machine itself, a
# method of `Claw` that compares two machines, and a method of another class. Each is tried in both languages, and
# the two must agree on every one.
more_py = ['    def more_than(self, other):', '        return self.__prizes > other.__prizes']
more_jv = ['    public boolean moreThan(Claw other) {', '        return prizes > other.prizes;', '    }']
pair_py = claw_py + [''] + more_py
pair_jv = claw_jv[:-1] + [''] + more_jv + ['}']
same_design(pair_py, pair_jv, 'Claw')
PEEK_PY = ['class Chair:', '    def peek(self, claw):', '        return claw.__prizes']
PEEK_JV = ['class Chair {', '    public int peek(Claw claw) {', '        return claw.prizes;', '    }', '}']
MAKE_PY, MAKE_JV = ['claw1 = Claw(2)', 'claw2 = Claw(5)'], ['Claw claw1 = new Claw(2);', 'Claw claw2 = new Claw(5);']
places = [
    ('outside', MAKE_PY + ['print(claw2.__prizes)'], MAKE_JV + ['System.out.println(claw2.prizes);'], []),
    ('own', MAKE_PY + ['print(claw2.get_prizes())'], MAKE_JV + ['System.out.println(claw2.getPrizes());'], []),
    ('other', MAKE_PY + ['print(str(claw1.more_than(claw2)).lower())'], MAKE_JV + ['System.out.println(claw1.moreThan(claw2));'], []),
    ('class', MAKE_PY + ['print(Chair().peek(claw2))'], MAKE_JV + ['System.out.println(new Chair().peek(claw2));'], [PEEK_PY, PEEK_JV]),
]
for place, py_use, jv_use, extra in places:
    printed, stopped = python_until(pair_py + [''] + (extra[0] + [''] if extra else []) + py_use)
    if JAVA:
        java_classes = [text(pair_jv)] + ([text(extra[1])] if extra else [])
        refused = classes_refuse(java_classes, text(jv_use))
        assert (stopped is None) == (refused == []), (place, stopped, refused)
        if stopped is None:
            assert run_classes(java_classes, text(jv_use)) == printed, place

# Question 2: one machine with one prize, call by call. The page gives the state at the start and after the first
# coin, and the learner fills in the rest. Python and Java must print the same line for every play.
TRACE_PRIZES = 1
STEPS = [('a coin goes in', ['coin']), ('a play', ['play']), ('a play', ['play']), ('two coins go in', ['coin', 'coin']),
         ('a play', ['play']), ('a play', ['play'])]
MORE_COINS = 3                                      # part (b): three more coins, then three more plays
calls = [c for _, cs in STEPS for c in cs] + ['coin'] * MORE_COINS + ['play'] * MORE_COINS
trace_py = [f'claw = Claw({TRACE_PRIZES})'] + ['claw.insert_coin()' if c == 'coin' else 'print(claw.play())' for c in calls]
trace_jv = [f'Claw claw = new Claw({TRACE_PRIZES});'] + ['claw.insertCoin();' if c == 'coin' else 'System.out.println(claw.play());' for c in calls]
both(claw_py, claw_jv, trace_py + ['print(claw.get_coins(), claw.get_prizes())'],
     trace_jv + ['System.out.println(claw.getCoins() + " " + claw.getPrizes());'])
first = python_names(claw_py + ['', f'claw = Claw({TRACE_PRIZES})', 'start = dict(vars(claw))', 'claw.insert_coin()', 'after = dict(vars(claw))'])
given = [[state['_Claw__coins'], state['_Claw__plays'], state['_Claw__prizes']] for state in (first['start'], first['after'])]

# Question 4: the gecko's program. On a class with open attributes, as flats 1 to 4 wrote them, the gecko's line
# names the attribute plainly. The open class is the worked class with its underscores and its `private` taken off.
CHEAT = 2
open_py = [row.replace('self.__', 'self.') for row in claw_py]
open_jv = [row.replace('private ', '') for row in claw_jv]
open_box = same_design(open_py, open_jv, 'Claw')
assert [m['sign'] for m in open_box['attrs']] == ['+'] * 3 and open_box['ops'] == claw_box['ops']
gecko_py = ['claw = Claw(2)', f'claw.__plays = {CHEAT}', 'print(claw.play())', 'print(claw.get_coins())']
gecko_jv = ['Claw claw = new Claw(2);', f'claw.plays = {CHEAT};', 'System.out.println(claw.play());', 'System.out.println(claw.getCoins());']
both(open_py, open_jv, [gecko_py[0], f'claw.plays = {CHEAT}'] + gecko_py[2:], gecko_jv)
run_python(claw_py + [''] + gecko_py)                # on the private class Python runs the program to its end
if JAVA:
    said = classes_refuse([text(claw_jv)], text(gecko_jv))
    assert len(said) == 1 and 'private access' in said[0], said

# Question 5: a new method for the technician. The page gives three calls and what each must give back.
REFILL = {'start': 2, 'room': 10, 'tries': [5, -3, 4], 'gives': [7, 7, 7]}
assert REFILL['start'] + REFILL['tries'][0] == REFILL['gives'][0] <= REFILL['room'] < REFILL['gives'][0] + REFILL['tries'][2]

# Question 6: the same member said in words, in a class box and in code. The cells that the page prints are cut
# from the listings and from the class box. The cells that the learner fills in are not written here.
def member(name):
    found = [m for m in claw_box['attrs'] + claw_box['ops'] if m['text'].startswith(name)]
    assert len(found) == 1, name
    return found[0]


translate = {
    'prizes_box': member('prizes'),
    'coins_py': claw_py[line_with(claw_py, 'def get_coins(self):') - 1].strip(),
    'coins_jv': claw_jv[line_with(claw_jv, 'public int getCoins() {') - 1].strip(),
}

# Question 7: a second inside for the same machine: a list of names in place of a number. Its public methods are
# the same, and the statements at the machine print the same lines on it.
names_py, names_jv = listing(here / 'claw_names.py'), listing(here / 'ClawNames.java')
names_box = same_design(names_py, names_jv, 'Claw')
assert names_box['ops'] == claw_box['ops'], 'the second inside keeps every public method as it was'
assert names_box['attrs'] != claw_box['attrs']
assert both(names_py, names_jv, use_py[:-1], use_jv[:-1], imports=LISTS) == plain


def cut(lines, mark, start=None, end=None):
    row = lines[line_with(lines, mark) - 1].strip()
    return row[len(start) if start else 0:len(row) - (len(end) if end else 0)]


inside = [
    {'what': 'the constructor', 'py': cut(names_py, 'self.__box = '), 'jv': cut(names_jv, 'box.add(')},
    {'what': 'a prize is left', 'py': cut(names_py, 'if firm and ', 'if firm and ', ':'), 'jv': cut(names_jv, 'if (firm && ', 'if (firm && ', ') {')},
    {'what': 'a prize drops', 'py': cut(names_py, '.pop()'), 'jv': cut(names_jv, 'box.remove(')},
    {'what': 'the getter returns', 'py': cut(names_py, 'return len(', 'return '), 'jv': cut(names_jv, 'return box.size();', 'return ', ';')},
]



def added(old, new):
    """The lines of a second listing that the first one does not have."""
    return [row[2:].strip() for row in difflib.ndiff(old, new) if row.startswith('+ ')]


# The page says that its table shows every place where the two classes differ, after the attribute itself.
for row in added(claw_py, names_py):
    assert any(part['py'] in row for part in inside), row
for row in added(claw_jv, names_jv):
    assert any(part['jv'] in row for part in inside) or row.startswith(('private ArrayList<String> box', 'for (')) or row == '}', row

# Question 8: a report book. The page shows its class box, a mark and the mark that a student would like.
book_py, book_jv = listing(here / 'report_book.py'), listing(here / 'ReportBook.java')
book_box = same_design(book_py, book_jv, 'ReportBook')
MARK, WISH = 49, 94
both(book_py, book_jv, [f'book = ReportBook({MARK})', 'book.sign()', 'print(book.get_mark())'],
     [f'ReportBook book = new ReportBook({MARK});', 'book.sign();', 'System.out.println(book.getMark());'])

# Question 9: a phone's screen time limit. The page shows a log of calls and what each one gave. The start of the
# day is not shown. Exactly one limit and one of the two codes of the log must fit it, in both languages.
time_py, time_jv = listing(here / 'screen_time.py'), listing(here / 'ScreenTime.java')
time_box = same_design(time_py, time_jv, 'ScreenTime')
LOG = [('use', 30, 30), ('use', 30, 30), ('use', 30, 15), ('use', 10, 0), ('set', 1234, 120), ('use', 10, 0), ('set', 2580, 120), ('use', 60, 45)]


def day_py(limit, code):
    rows = [f'phone = ScreenTime({limit}, {code})']
    rows += [f'print(phone.use({step[1]}))' if step[0] == 'use' else f'phone.set_limit({step[1]}, {step[2]})' for step in LOG]
    return rows


def day_jv(limit, code):
    rows = [f'ScreenTime phone = new ScreenTime({limit}, {code});']
    rows += [f'System.out.println(phone.use({step[1]}));' if step[0] == 'use' else f'phone.setLimit({step[1]}, {step[2]});' for step in LOG]
    return rows


gave = [str(step[2]) for step in LOG if step[0] == 'use']
tried = [step[1] for step in LOG if step[0] == 'set']
fits = [(limit, code) for limit in range(0, 301) for code in tried if run_python(time_py + [''] + day_py(limit, code)) == gave]
assert len(fits) == 1, 'one start of the day fits the log, and only one'
if JAVA:
    assert run_classes([text(time_jv)], text(day_jv(*fits[0]))) == gave
log = [{'step': n + 1, 'py': f'use({s[1]})' if s[0] == 'use' else f'set_limit({s[1]}, {s[2]})',
        'jv': f'use({s[1]})' if s[0] == 'use' else f'setLimit({s[1]}, {s[2]})', 'gives': str(s[2]) if s[0] == 'use' else None} for n, s in enumerate(LOG)]

# Question 10: a water dispenser. The page tells its rules in words and names four calls in order.
tap_py, tap_jv = listing(here / 'dispenser.py'), listing(here / 'Dispenser.java')
tap_box = same_design(tap_py, tap_jv, 'Dispenser')
TAP_PY = ['tap = Dispenser()', 'print(tap.hot())', 'tap.press_safety()', 'print(tap.hot())', 'print(tap.hot())', 'print(tap.get_cups())']
TAP_JV = ['Dispenser tap = new Dispenser();', 'System.out.println(tap.hot());', 'tap.pressSafety();', 'System.out.println(tap.hot());',
          'System.out.println(tap.hot());', 'System.out.println(tap.getCups());']
both(tap_py, tap_jv, TAP_PY, TAP_JV)

# Question 11: a suggestion box. The learner constructs `post`, so the page draws the class box from a design
# without bodies. The page says how long a slip may be, and what `count` gives for three slips.
SLIP_MAX = 100
box_py = ['class SuggestionBox:', '    def __init__(self):', '        self.__slips = []', '', '    def post(self, slip):', '        pass', '',
          '    def count(self):', '        pass']
box_jv = ['class SuggestionBox {', '    private ArrayList<String> slips = new ArrayList<>();', '', '    public SuggestionBox() {', '    }', '',
          '    public boolean post(String slip) {', '    }', '', '    public int count() {', '    }', '}']
slips_box = same_design(box_py, box_jv, 'SuggestionBox')
SLIPS = {'good': 'More bins at the void deck, please.', 'long': SLIP_MAX + 1, 'counted': 1}
assert 0 < len(SLIPS['good']) <= SLIP_MAX < SLIPS['long']

out = {
    'py_claw': claw_py, 'jv_claw': claw_jv, 'tags_py': tags_py, 'tags_jv': tags_jv, 'private_py': private_py, 'private_jv': private_jv,
    'places': [p[0] for p in PLACES], 'box': claw_box,
    'py_use': use_py, 'jv_use': use_jv,
    'use': {'out': shown, 'stop': stop, 'refusal': refusal, 'glass': GLASS, 'mangled': mangled, 'starts': 2},
    'more': {'py': [row.strip() for row in more_py], 'jv': [row.strip() for row in more_jv]},
    'trace': {'prizes': TRACE_PRIZES, 'steps': [s[0] for s in STEPS], 'given': given, 'more': MORE_COINS},
    'gecko': {'py': gecko_py, 'jv': gecko_jv, 'cheat': CHEAT, 'line': 2},
    'refill': REFILL, 'translate': translate, 'inside': inside, 'names_box': names_box,
    'book': {'box': book_box, 'mark': MARK, 'wish': WISH},
    'screen': {'box': time_box, 'log': log},
    'tap': {'box': tap_box},
    'slips': {'box': slips_box, 'max': SLIP_MAX, 'good': SLIPS['good'], 'long': SLIPS['long'], 'counted': SLIPS['counted']},
}
if JAVA:
    out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
    print('flat B3.1.5: the class and its second inside agree in Python and Java; wrote', out_file.name)
else:
    print('flat B3.1.5: the Python agrees with its checks. Java was not run, so', out_file.name, 'was left as it was.')
