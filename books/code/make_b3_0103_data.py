# Runs the printed listings of flat B3.1.3 (static and instance members) and writes what its pages print.
#
#   python3 books/code/make_b3_0103_data.py            runs Python and Java
#   python3 books/code/make_b3_0103_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-0103.json: the listings, what the worked example prints and keeps, the lines that the
# questions start from, and the two messages that one question reads. Answers to the questions are not written to that
# file, and this file does not state them. They are worked out and checked by a separate file that is kept out of this
# repository. Where a question changes the printed code, this file makes the change, runs it in both languages and
# compares the two runs: it says whether they agree, never what they give.
import json
import pathlib
import re

from run_java import classes_refuse, listing, run_classes
from run_python import python_names, python_until, run_python
from uml_model import box, differences, java_class, python_class

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-0103.json'
kept = json.loads(out_file.read_text()) if out_file.exists() else {}       # what the last run with Java wrote


def python_parts(lines):
    """A Python listing is its class, one blank line, then the statements that use it."""
    cut = next(i for i, row in enumerate(lines) if row == '' and not lines[i + 1].startswith(' '))
    return lines[:cut], lines[cut + 1:]


def java_parts(lines):
    """A Java listing is its class, one blank line, then the statements, which stand in main of another class."""
    cut = lines.index('}')
    assert lines[cut + 1] == ''
    return lines[:cut + 1], lines[cut + 2:]


def python(cls, use):
    return run_python(cls + [''] + use)


def java(cls, use):
    """The lines that the Java prints, or None when Java is not run."""
    return run_classes(['\n'.join(cls)], '\n'.join(use))


def swap(lines, old, new):
    """The listing with one line changed. The old words must stand on one line only."""
    assert sum(old in row for row in lines) == 1, old
    return [row.replace(old, new) for row in lines]


def same_members(py_cls, jv_cls):
    """The two listings of a class must have the same members, signs and static marks, in the same order."""
    gaps = differences(python_class('\n'.join(py_cls)), java_class('\n'.join(jv_cls)))
    assert gaps == [], gaps


def show(names, python_names_too=None):
    """Statements that print the values of some names, one line in each language."""
    py = 'print(' + ', '.join(python_names_too or names) + ')'
    jv = 'System.out.println(' + ' + " " + '.join(names) + ');'
    return py, jv


# ---------- the worked example: the row of chairs ----------
py_chair, jv_chair = listing(here / 'chair.py'), listing(here / 'Chair.java')
py_class, py_use = python_parts(py_chair)
jv_class, jv_use = java_parts(jv_chair)
same_members(py_class, jv_class)
assert len(py_use) == len(jv_use)
prints = python(py_class, py_use)
assert len(prints) == 2

# Line 2 gives the minutes of a session in both listings, and the tags of the page stand on these lines.
assert py_class[1].strip().startswith('minutes = ') and jv_class[1].strip().startswith('static int minutes = ')
tags_py = {str(py_chair.index(row) + 1): n for n, row in ((1, '    minutes = 5'), (2, '        self.coins = 0'), (3, '    @staticmethod'))}
tags_jv = {str(jv_chair.index(row) + 1): n for n, row in ((1, '    static int minutes = 5;'), (2, '    int coins;'), (3, '    static int buys(int n) {'))}
first_call = re.fullmatch(r'print\((Chair\.buys\(\d+\))\)', py_use[0]).group(1)
assert jv_use[0] == 'System.out.println(' + first_call + ');'           # the static method is called before any chair is made
assert 'Chair()' not in py_use[0] and py_use[1].startswith('chair1 = Chair()')

# What the program keeps after its last line: the picture of the page.
names = python_names('\n'.join(py_chair))
chair = names['Chair']
after = {
    'cls': [['minutes', str(chair.minutes)], ['sessions', str(chair.sessions)]],
    'chair1': [[k, str(v)] for k, v in vars(names['chair1']).items()],
    'chair2': [[k, str(v)] for k, v in vars(names['chair2']).items()],
}
assert [k for k, v in after['chair1']] == [k for k, v in after['chair2']] == ['coins', 'left']
kept_values = ['Chair.minutes', 'Chair.sessions', 'chair1.coins', 'chair1.left', 'chair2.coins', 'chair2.left']
show_py, show_jv = show(kept_values)
picture = ' '.join(v for key in ('cls', 'chair1', 'chair2') for k, v in after[key])
assert python(py_class, py_use + [show_py])[-1] == picture

# The statements between the two prints are what the questions run again.
middle_py, middle_jv = py_use[1:-1], jv_use[1:-1]
assert all('print' not in row for row in middle_py) and all('println' not in row for row in middle_jv)

# ---------- "Your turn" and the questions that change the worked example ----------
# Each change is made here in both languages. Where the page prints a result, it is taken from the run.
changes = {}

# Your turn: the 5 on line 2 becomes 4.
changes['your turn'] = (swap(py_class, 'minutes = 5', 'minutes = 4'), py_use + [show_py], swap(jv_class, 'minutes = 5', 'minutes = 4'), jv_use + [show_jv])

# Question 1: four more statements, and one line of values after each.
q1_py = ['chair3 = Chair()', 'chair3.insert_coin()', 'chair1.insert_coin()', 'chair3.insert_coin()']
q1_jv = ['Chair chair3 = new Chair();', 'chair3.insertCoin();', 'chair1.insertCoin();', 'chair3.insertCoin();']
q1_names = ['chair1.left', 'chair2.left', 'chair3.left', 'Chair.sessions']
q1_show = show(q1_names)
q1_start = [v for k, v in after['chair1'] if k == 'left'] + [v for k, v in after['chair2'] if k == 'left'] + [after['cls'][1][1]]
for i in range(1, len(q1_py) + 1):
    changes['question 1, row ' + str(i)] = (py_class, py_use + q1_py[:i] + [q1_show[0]], jv_class, jv_use + q1_jv[:i] + [q1_show[1]])
coins = show(['chair1.coins', 'chair2.coins', 'chair3.coins', 'Chair.sessions'])
changes['question 1, the coins'] = (py_class, py_use + q1_py + [coins[0]], jv_class, jv_use + q1_jv + [coins[1]])

# Question 2: one assignment to the class's copy, or one to a chair's own copy, and then a coin for each chair.
both = show(['chair1.left', 'chair2.left'])
q2 = {'a': ('Chair.minutes = 4', 'Chair.minutes = 4;'), 'b': ('chair1.left = 3', 'chair1.left = 3;')}
for part, (py_line, jv_line) in q2.items():
    changes['question 2(' + part + ')'] = (py_class, py_use + [py_line, 'chair1.insert_coin()', 'chair2.insert_coin()', both[0]],
                                           jv_class, jv_use + [jv_line, 'chair1.insertCoin();', 'chair2.insertCoin();', both[1]])
q2_start = q1_start[:2]

# Question 3: the minutes left move into the class, and the row has one clock.
py_clock = swap(swap(py_class, '    sessions = 0', '    sessions = 0\n    left = 0'), 'self.left = self.left + Chair.minutes', 'Chair.left = Chair.left + Chair.minutes')
py_clock = [row for part in py_clock for row in part.split('\n') if row != '        self.left = 0']
jv_clock = swap(jv_class, '    static int sessions = 0;', '    static int sessions = 0;\n    static int left = 0;')
jv_clock = [row for part in jv_clock for row in part.split('\n') if row not in ('    int left;', '        left = 0;')]
same_members(py_clock, jv_clock)
clock = show(['chair1.left', 'chair2.left', 'chair1.coins', 'chair2.coins', 'Chair.minutes', 'Chair.sessions', 'Chair.left'])
changes['question 3'] = (py_clock, middle_py + [clock[0]], jv_clock, middle_jv + [clock[1]])

# Question 4: the line that counts a session gets the object in front. The page prints what the Java shows.
count_py, count_jv = '        Chair.sessions = Chair.sessions + 1', '        sessions = sessions + 1;'
assert count_py in py_class and count_jv in jv_class
q4_py_line, q4_jv_line = 'self.sessions = self.sessions + 1', 'this.sessions = this.sessions + 1;'
py_self, jv_this = swap(py_class, count_py.strip(), q4_py_line), swap(jv_class, count_jv.strip(), q4_jv_line)
q4_show = show(['chair1.sessions', 'chair2.sessions', 'Chair.sessions'])
q4_python = python(py_self, middle_py + [q4_show[0]])
q4_java = java(jv_this, middle_jv + [q4_show[1]])
# The letter from B2.1.1: the same line with nothing in front stops the Python at the first coin.
printed, stop = python_until('\n'.join(swap(py_class, count_py.strip(), 'sessions = sessions + 1') + [''] + py_use))
assert stop is not None and stop.startswith('UnboundLocalError') and printed == prints[:1]

# Question 5: an assignment to the minutes through one chair. The page prints what the Java shows.
q5_py = ['chair1 = Chair()', 'chair2 = Chair()', 'chair1.minutes = 3', 'print(chair1.minutes)', 'print(chair2.minutes)', 'chair1.insert_coin()', 'print(chair1.left)']
q5_jv = ['Chair chair1 = new Chair();', 'Chair chair2 = new Chair();', 'chair1.minutes = 3;', 'System.out.println(chair1.minutes);',
         'System.out.println(chair2.minutes);', 'chair1.insertCoin();', 'System.out.println(chair1.left);']
q5_python = python(py_class, q5_py)
q5_java = java(jv_class, q5_jv)

# Question 7: a static method that wants the minutes left of a chair.
py_method, jv_method = listing(here / 'chair_time_left.py'), listing(here / 'ChairTimeLeft.java')
py_wants = py_class + [''] + py_method
jv_wants = jv_class[:-1] + [''] + jv_method + ['}']
assert python_until('\n'.join(py_wants)) == ([], None)                    # Python accepts the class
call = 'Chair.time_left()'
printed, python_says = python_until('\n'.join(py_wants + ['', 'print(' + call + ')']))
assert printed == [] and python_says == "NameError: name 'self' is not defined", python_says
java_refuses = classes_refuse(['\n'.join(jv_wants)])

# ---------- the bibs of questions 8 and 9 ----------
py_bib, jv_bib = listing(here / 'bib.py'), listing(here / 'Bib.java')
same_members(py_bib, jv_bib)
bib_py = ['first = Bib()', 'second = Bib()', 'third = Bib()']
bib_jv = ['Bib first = new Bib();', 'Bib second = new Bib();', 'Bib third = new Bib();']
three = (show(['first.number', 'second.number', 'third.number', 'Bib.nextNumber'], ['first.number', 'second.number', 'third.number', 'Bib.next_number']))
changes['question 8(a)'] = (py_bib, bib_py + [three[0]], jv_bib, bib_jv + [three[1]])
# (b) the two lines of the constructor change places
py_swapped = py_bib[:-2] + [py_bib[-1], py_bib[-2]]
jv_swapped = jv_bib[:-4] + [jv_bib[-3], jv_bib[-4]] + jv_bib[-2:]
same_members(py_swapped, jv_swapped)
changes['question 8(b)'] = (py_swapped, bib_py + [three[0]], jv_swapped, bib_jv + [three[1]])
# (c) the number moves into the class as well
py_one = swap(swap(py_bib, '    next_number = 1', '    next_number = 1\n    number = 0'), 'self.number = ', 'Bib.number = ')
py_one = [row for part in py_one for row in part.split('\n')]
jv_one = swap(jv_bib, '    int number;', '    static int number = 0;')
same_members(py_one, jv_one)
changes['question 8(c)'] = (py_one, bib_py + [three[0]], jv_one, bib_jv + [three[1]])
# The page says that the three bibs show the same number then, and asks for the reason.
shown = python(py_one, bib_py + [three[0]])[-1].split()[:3]
assert len(set(shown)) == 1

# Question 9(a) starts from a screen of two numbers: the number of one bib, and the next number of the class.
# The run below is built from the screen: enough bibs are made for the class to reach its number, and the bib is the
# one that carries the first number.
screen = (7, 9)
mine_py = 'bibs = []\nfor i in range(' + str(screen[1] - 1) + '):\n    bibs.append(Bib())\nmine = [bib for bib in bibs if bib.number == ' + str(screen[0]) + '][0]\nprint(mine.number, Bib.next_number)'
assert python(py_bib, mine_py.split('\n')) == [' '.join(str(n) for n in screen)]
jv_made = ['Bib[] bibs = new Bib[' + str(screen[1] - 1) + '];', 'Bib mine = null;', 'for (int i = 0; i < bibs.length; i++) {', '    bibs[i] = new Bib();',
           '    if (bibs[i].number == ' + str(screen[0]) + ') {', '        mine = bibs[i];', '    }', '}', 'System.out.println(mine.number + " " + Bib.nextNumber);']
# (b) five bibs, and the program lets go of one of them; (c) the next number is set back to 1 for another race
made = 5
five_py = ['bibs = [' + ', '.join(['Bib()'] * made) + ']', 'bibs[1] = None', 'print(Bib.next_number)']
five_jv = ['Bib[] bibs = {' + ', '.join(['new Bib()'] * made) + '};', 'bibs[1] = null;', 'System.out.println(Bib.nextNumber);']
changes['question 9(b)'] = (py_bib, five_py, jv_bib, five_jv)
boys = 30
reset_py, reset_jv = 'Bib.next_number = 1', 'Bib.nextNumber = 1;'
girls_py = ['boys = []', 'for i in range(' + str(boys) + '):', '    boys.append(Bib())', reset_py, 'girl = Bib()', 'print(girl.number, boys[-1].number, Bib.next_number)']
girls_jv = ['Bib[] boys = new Bib[' + str(boys) + '];', 'for (int i = 0; i < boys.length; i++) {', '    boys[i] = new Bib();', '}', reset_jv, 'Bib girl = new Bib();',
            'System.out.println(girl.number + " " + boys[boys.length - 1].number + " " + Bib.nextNumber);']
changes['question 9(c)'] = (py_bib, girls_py, jv_bib, girls_jv)
last_boy = python(py_bib, girls_py)[-1].split()[1]          # the page gives this number, and asks why it stays

# ---------- the bouncy castle of question 11 ----------
py_turn, jv_turn = listing(here / 'castle_turn.py'), listing(here / 'CastleTurn.java')
same_members(py_turn, jv_turn)
children = 10
ten_py = ['turns = []', 'for i in range(' + str(children) + '):', '    turns.append(Turn())', 'for turn in turns:', '    turn.enter()',
          'waiting = 0', 'for turn in turns:', '    if turn.left == 0:', '        waiting = waiting + 1', 'print(Turn.room(), waiting, Turn.inside)']
ten_jv = ['Turn[] turns = new Turn[' + str(children) + '];', 'for (int i = 0; i < turns.length; i++) {', '    turns[i] = new Turn();', '}', 'for (Turn turn : turns) {', '    turn.enter();', '}',
          'int waiting = 0;', 'for (Turn turn : turns) {', '    if (turn.left == 0) {', '        waiting = waiting + 1;', '    }', '}',
          'System.out.println(Turn.room() + " " + waiting + " " + Turn.inside);']
changes['question 11(b)'] = (py_turn, ten_py, jv_turn, ten_jv)
limit = int(re.fullmatch(r'    LIMIT = (\d+)', py_turn[1]).group(1))
assert jv_turn[1] == '    static final int LIMIT = ' + str(limit) + ';' and children > limit
turn = [int(re.fullmatch(r' +(?:self\.)?left = (\d+);?', row).group(1)) for row in py_turn + jv_turn if re.fullmatch(r' +(?:self\.)?left = [1-9]\d*;?', row)]
assert len(turn) == 2 and turn[0] == turn[1]            # the minutes of a turn, the same in both listings

# ---------- the same in Java ----------
out = {'py_chair': py_chair, 'jv_chair': jv_chair, 'tags_py': tags_py, 'tags_jv': tags_jv, 'prints': prints, 'after': after, 'first_call': first_call,
       'q1': {'rows': [{'py': a, 'jv': b} for a, b in zip(q1_py, q1_jv)], 'start': q1_start},
       'q2': {'start': q2_start, 'a': q2['a'][0], 'b': q2['b'][0]},
       'q4': {'py': q4_py_line, 'jv': q4_jv_line},
       'q5': {'line': q5_py[2]},
       'py_method': py_method, 'jv_method': jv_method, 'call': call, 'python_says': python_says,
       'py_bib': py_bib, 'jv_bib': jv_bib, 'bibs': [row.split(' = ')[0] for row in bib_py], 'screen': ' '.join(str(n) for n in screen),
       'q9': {'made': made, 'boys': boys, 'last': last_boy, 'reset_py': reset_py, 'reset_jv': reset_jv},
       'py_turn': py_turn, 'jv_turn': jv_turn, 'limit': limit, 'children': children, 'turn': turn[0]}

java_prints = java(jv_class, jv_use)
if java_prints is not None:
    assert java_prints == prints, 'the worked example prints other lines in Java'
    assert java(jv_class, jv_use + [show_jv])[-1] == picture, 'the Java keeps other values than the picture shows'
    for name, (py_cls, py_lines, jv_cls, jv_lines) in changes.items():
        assert python(py_cls, py_lines) == java(jv_cls, jv_lines), name + ': Python and Java print different lines'
    # Questions 4 and 5 are the two places where the same change gives other lines in Java than in Python.
    assert q4_java != q4_python and len(q4_java) == 1
    assert q5_java != q5_python and len(q5_java) == len(q5_python) == 3 and q5_java[0] == q5_python[0]
    out['q4']['java'] = q4_java[0]
    out['q5']['java'] = q5_java
    assert len(java_refuses) == 1 and 'non-static variable left' in java_refuses[0], java_refuses
    out['java_says'] = java_refuses[0]
    assert java(jv_bib, jv_made) == [out['screen']]
    print('Python and Java agree on the worked example, on ' + str(len(changes)) + ' changes of the questions, and differ on questions 4 and 5.')
else:
    for name, (py_cls, py_lines, jv_cls, jv_lines) in changes.items():
        python(py_cls, py_lines)
    out['q4']['java'] = kept['q4']['java']
    out['q5']['java'] = kept['q5']['java']
    out['java_says'] = kept['java_says']

# A letter asks which members a class diagram underlines. The class must have some of both kinds, or the letter asks nothing.
diagram = box(java_class('\n'.join(jv_class)))
for members in (diagram['attrs'], diagram['ops']):
    assert any(m['static'] for m in members) and not all(m['static'] for m in members)

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
