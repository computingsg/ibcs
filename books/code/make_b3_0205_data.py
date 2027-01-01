# Runs the printed listings of flat B3.2.5 (design patterns: singleton, factory, observer) and writes what its
# pages print.
#
#   python3 books/code/make_b3_0205_data.py            runs Python and Java
#   python3 books/code/make_b3_0205_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-0205.json: the classes Ledger, Workshop, Phone and Sign as the pages print them,
# the new lines of Machine and the press() of Claw, the three worked runs, the lines that Java writes in another
# way, the class diagram of the observer read off the Java, and what the questions and doors show: the statements
# of each run, last month's claw, the tidied get(), the tally, the screen of question 8 and the count of lines of
# the program in the Relak corner.
# The classes of the floor are kept in b3_02_classes.py and are imported from there, so no page retypes them.
# Every run whose result a page prints is made here in both languages, and the two must print the same lines.
# The Java class of question 7 is printed with gaps, and the statements of door 3 are printed without their
# result: a separate file fills the gaps and runs them.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by that separate file, which is kept out of this repository.
import json
import pathlib
import sys

import uml_model as um
from b3_02_classes import HEAD_PY, JAVA_IMPORTS, JV, PY, java_listing, swap
from run_java import classes_refuse, classes_until, run_classes
from run_python import python_until, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-0205.json'
JAVA = '--no-java' not in sys.argv
STAGE = 'patterns'
NAMES = ['Machine', 'Ride', 'Claw', 'Chair', 'Ledger', 'Workshop', 'Phone', 'Sign']
GAP = '________'                                        # a gap in a printed line: every gap has the same width


def text(lines):
    return '\n'.join(lines)


def line_with(lines, mark):
    """The number of the one line of a listing that holds a mark, counted from 1."""
    found = [i + 1 for i, row in enumerate(lines) if mark in row]
    assert len(found) == 1, (mark, found)
    return found[0]


def prints(*parts):
    """A Java statement that prints its parts with one space between them, as Python's print does."""
    return 'System.out.println(' + ' + " " + '.join(parts) + ');'


def python_of(classes):
    """A Python program's classes: what the stage needs above them, then each class."""
    lines = list(HEAD_PY[STAGE])
    for body in classes.values():
        lines += body + ['', '']
    return lines


def java_of(classes):
    return [text(body) for body in classes.values()]


def both(python_use, java_use, python=None, java=None):
    """Runs the same statements in both languages. Both must run to their end and print the same lines."""
    in_python = run_python(python_of(python or py) + python_use)
    if JAVA:
        in_java = run_classes(java_of(java or jv), text(java_use), imports=JAVA_IMPORTS)
        assert in_python == in_java, (in_python, in_java)
    return in_python


def both_stop(python_use, java_use, python=None, java=None):
    """The same for statements that stop: gives (the lines printed, what Python said, what Java said)."""
    printed, stop = python_until(python_of(python or py) + python_use)
    said = None
    if JAVA:
        in_java, said = classes_until(java_of(java or jv), text(java_use), imports=JAVA_IMPORTS)
        assert (printed, stop is None) == (in_java, said is None), (printed, stop, in_java, said)
    return printed, stop, said


def refused(java_use, java=None):
    """What the Java compiler says about statements that it must refuse. An empty text when Java is skipped."""
    if not JAVA:
        return ''
    said = classes_refuse(java_of(java or jv), text(java_use), imports=JAVA_IMPORTS)
    assert said, 'Java was expected to refuse these statements'
    return said if isinstance(said, str) else ' '.join(said)


py = {name: PY[STAGE][name] for name in NAMES}
jv = {name: JV[STAGE][name] for name in NAMES + ['Watcher']}

# ---------- the design: read off the Java, and the Python must be the same but for one line ----------
python_design = um.python_classes(python_of(py))
java_design = um.java_classes(java_listing(STAGE, *NAMES, 'Watcher'))
differ = um.differences_all(python_design, java_design, java_only=('Watcher',))
assert len(differ) == 1 and differ[0].startswith('Ledger: the operations differ'), differ   # Python cannot close a constructor
assert um.missing_override(java_design) == []
boxes = {d['name']: um.box(d) for d in java_design}
relations = um.relations(java_design)
assert {'kind': 'implements', 'from': 'Phone', 'to': 'Watcher'} in relations and {'kind': 'implements', 'from': 'Sign', 'to': 'Watcher'} in relations
assert any(r['kind'] == 'uses' and r['from'] == 'Workshop' and r['to'] == 'Machine' for r in relations)
assert boxes['Watcher'].get('keyword') == 'interface' and len(boxes['Watcher']['ops']) == 1
assert [o['text'].split('(')[0] for o in boxes['Ledger']['ops'] if o['static']] == ['get'], 'get() is the one static method of Ledger'
assert [a['text'].split(' ')[0] for a in boxes['Ledger']['attrs'] if a['static']] == ['only'] and len(boxes['Ledger']['attrs']) == 2

# the diagram of the observer: the interface with its one method, and names only for the classes
new_ops = [o for o in boxes['Machine']['ops'] if o['text'].split('(')[0] in ('subscribe', 'announce')]
assert len(new_ops) == 2
watch_design = [d for d in java_design if d['name'] in ('Machine', 'Claw', 'Watcher', 'Phone', 'Sign')]
watch_links = um.links(watch_design, has={('Machine', 'watchers'): {'kind': 'aggregation', 'mult': ['0..*', '0..*'], 'label': 'tells'}})
assert sorted((l['kind'], l['from'], l['to']) for l in watch_links) == [('aggregation', 'Machine', 'Watcher'), ('implements', 'Phone', 'Watcher'), ('implements', 'Sign', 'Watcher'), ('inherits', 'Claw', 'Machine')], watch_links   # watchers are made outside and handed in, and one watcher may be on many lists
diagram = {'rows': [['Machine', 'Watcher'], ['Claw', 'Phone', 'Sign']],
           'boxes': {'Machine': um.name_only('Machine', abstract=True), 'Watcher': boxes['Watcher'],
                     'Claw': um.name_only('Claw'), 'Phone': um.name_only('Phone'), 'Sign': um.name_only('Sign')},
           'links': watch_links}

# ---------- what the pages print of the classes ----------
machine = py['Machine']
first_new = line_with(machine, 'def subscribe(self, watcher):')
machine_new = machine[first_new - 1:]
assert len(machine_new) == 6 and machine_new[-1].strip() == 'w.update(self.__label, news)'
list_line = machine[line_with(machine, 'self.__watchers = []') - 1].strip()
claw = py['Claw']
first_press = line_with(claw, 'def press(self):')
last_press = line_with(claw, 'return "slip"')
claw_press = claw[first_press - 1:last_press]
assert len(claw_press) == 10
tags = {
    'ledger': {str(line_with(py['Ledger'], '__only = None')): 1, str(line_with(py['Ledger'], 'if Ledger.__only is None:')): 2,
               str(line_with(py['Ledger'], 'return Ledger.__only')): 3},
    'workshop': {str(line_with(py['Workshop'], 'def build(kind, label):')): 4, str(line_with(py['Workshop'], 'return None')): 5},
    'machine': {str(first_new + machine_new.index('    def subscribe(self, watcher):')): 1, str(first_new + machine_new.index('        for w in self.__watchers:')): 2},
    'press': {str(first_press + [i for i, row in enumerate(claw_press) if 'self.announce("empty")' in row][0]): 3},
    'watchers': {str(line_with(py['Phone'] + [''] + py['Sign'], 'print(self.__owner + ": " + label + " " + news)') - 1): 4},
}
watchers_listing = py['Phone'] + [''] + py['Sign']
assert watchers_listing[int(list(tags['watchers'])[0]) - 1].strip() == 'def update(self, label, news):'
lines_of = {name: [len(PY[STAGE][name]), len(JV[STAGE][name])] for name in ('Ledger', 'Workshop', 'Phone', 'Sign')}

# what Java writes in another way: each Java line must be in the printed Java, each Python line in the printed Python
IN_JAVA = [
    ('', 'private Ledger() {', 'Ledger'),
    ('if kind == "ride":', 'if (kind.equals("ride")) {', 'Workshop'),
    ('', 'interface Watcher {', 'Watcher'),
    ('class Phone:', 'class Phone implements Watcher {', 'Phone'),
    ('self.__watchers = []', 'private ArrayList<Watcher> watchers = new ArrayList<>();', 'Machine'),
]
for in_python, in_java, name in IN_JAVA:
    assert any(in_java == row.strip() for row in jv[name]), in_java
    assert in_python == '' or any(in_python == row.strip() for row in py[name]), in_python

# ---------- the three worked runs ----------
ONE_PY = ['Ledger.get().write(3)', 'Ledger.get().write(4)', 'print(Ledger.get().get_total())']
ONE_JV = ['Ledger.get().write(3);', 'Ledger.get().write(4);', 'System.out.println(Ledger.get().getTotal());']
one = both(ONE_PY, ONE_JV)
assert len(one) == 1 and int(one[0]) == 3 + 4

TWO_PY = ['m = Workshop.build("chair", "M3")', 'm.insert_coin()', 'print(m.get_label(), m.press())']
TWO_JV = ['Machine m = Workshop.build("chair", "M3");', 'm.insertCoin();', prints('m.getLabel()', 'm.press()')]
two = both(TWO_PY, TWO_JV)
assert len(two) == 1 and two[0].startswith('M3 ')


def claw_run(prizes, watchers, coins=3):
    """The statements of the worked run of the claw: who subscribes, in which order, and one press for each coin."""
    in_python = ['claw = Claw("M2", ' + str(prizes) + ')'] + ['claw.subscribe(' + w + ')' for w in watchers]
    in_python += ['for i in range(' + str(coins) + '):', '    claw.insert_coin()']
    in_java = ['Claw claw = new Claw("M2", ' + str(prizes) + ');'] + ['claw.subscribe(new ' + w + ');' for w in watchers]
    in_java += ['for (int i = 0; i < ' + str(coins) + '; i++) {', '    claw.insertCoin();', '}']
    return in_python, in_java


three_py, three_jv = claw_run(1, ['Phone("technician")', 'Sign()'])
THREE_PY = three_py + ['print(claw.press(), claw.press())', 'print(claw.press())']
THREE_JV = three_jv + [prints('claw.press()', 'claw.press()'), 'System.out.println(claw.press());']
three = both(THREE_PY, THREE_JV)
assert len(three) == 4 and three[1].startswith('technician: M2') and three[2].startswith('sign 1: M2') and three[0] != three[3]

# ---------- Q1: a line in the constructor shows when the one book is made ----------
NEW_BOOK = 'print("new book")'
q1_py = dict(py, Ledger=swap(py['Ledger'], '        self.__total = 0', '        self.__total = 0\n        ' + NEW_BOOK))
q1_jv = dict(jv, Ledger=swap(jv['Ledger'], '    private Ledger() {\n    }', '    private Ledger() {\n        System.out.println("new book");\n    }'))
Q1_PY = ['print("shop opens")'] + ONE_PY
Q1_JV = ['System.out.println("shop opens");'] + ONE_JV
q1 = both(Q1_PY, Q1_JV, q1_py, q1_jv)                    # the same lines in both languages: which lines, the learner says

# ---------- Q2: a helper makes a book of his own ----------
Q2_PY = ['Ledger.get().write(3)', 'mine = Ledger()', 'mine.write(4)', 'print(Ledger.get().get_total(), mine.get_total())']
Q2_JV = ['Ledger.get().write(3);', 'Ledger mine = new Ledger();', 'mine.write(4);', prints('Ledger.get().getTotal()', 'mine.getTotal()')]
q2 = run_python(python_of(py) + Q2_PY)                     # the question says that Python runs all four statements
assert len(q2) == 1 and len(q2[0].split()) == 2
q2_java_says = refused(Q2_JV)                              # the note under the first example says what Java does with this line
assert not JAVA or 'Ledger() has private access in Ledger' in q2_java_says, q2_java_says

# ---------- Q3: three words on the order form ----------
Q3_PY = ['order = ["claw", "ride", "chair"]', 'number = 20', 'for kind in order:', '    m = Workshop.build(kind, "M" + str(number))',
         '    m.insert_coin()', '    print(m.get_label(), m.press())', '    number += 1']
Q3_JV = ['String[] order = {"claw", "ride", "chair"};', 'int number = 20;', 'for (String kind : order) {', '    Machine m = Workshop.build(kind, "M" + number);',
         '    m.insertCoin();', '    ' + prints('m.getLabel()', 'm.press()'), '    number++;', '}']
q3 = both(Q3_PY, Q3_JV)
assert len(q3) == 3 and [row.split()[0] for row in q3] == ['M20', 'M21', 'M22']

# ---------- Q4: last month's claw named one phone in its own lines ----------
OLD = [('    def __init__(self, label, prizes):', '    def __init__(self, label, prizes, phone):'),
       ('        self.__plays = 0', '        self.__plays = 0\n        self.__phone = phone'),
       ('                self.announce("empty")', '                self.__phone.update(self.get_label(), "empty")')]
old_claw = claw
for was, now in OLD:
    old_claw = swap(old_claw, was, now)
old_claw_jv = jv['Claw']
for was, now in [('    private int plays = 0;', '    private int plays = 0;\n    private Phone phone;'),
                 ('    public Claw(String label, int prizes) {', '    public Claw(String label, int prizes, Phone phone) {'),
                 ('        this.prizes = prizes;', '        this.prizes = prizes;\n        this.phone = phone;'),
                 ('                announce("empty");', '                phone.update(getLabel(), "empty");')]:
    old_claw_jv = swap(old_claw_jv, was, now)
old_py = {'Machine': py['Machine'], 'Claw': old_claw, 'Phone': py['Phone']}
old_jv = {'Machine': jv['Machine'], 'Claw': old_claw_jv, 'Phone': jv['Phone'], 'Watcher': jv['Watcher']}
OLD_PY = ['claw = Claw("M2", 1, Phone("technician"))', 'for i in range(3):', '    claw.insert_coin()'] + THREE_PY[-2:]
OLD_JV = ['Claw claw = new Claw("M2", 1, new Phone("technician"));', 'for (int i = 0; i < 3; i++) {', '    claw.insertCoin();', '}'] + THREE_JV[-2:]
q4_old = both(OLD_PY, OLD_JV, old_py, old_jv)
only_phone_py, only_phone_jv = claw_run(1, ['Phone("technician")'])
q4_now = both(only_phone_py + THREE_PY[-2:], only_phone_jv + THREE_JV[-2:])
assert q4_old == q4_now and len(q4_old) == 3, 'with the phone alone, last month\'s claw and today\'s print the same'
q4_rows = [[was.strip(), now.strip()] for was, now in [(OLD[0][1], OLD[0][0]), ('self.__phone = phone', list_line), (OLD[2][1], OLD[2][0])]]

# ---------- Q5: a helper tidies get() ----------
tidy_py = swap(py['Ledger'], '        if Ledger.__only is None:\n            Ledger.__only = Ledger()', '        Ledger.__only = Ledger()')
tidy_jv = swap(jv['Ledger'], '        if (only == null) {\n            only = new Ledger();\n        }', '        only = new Ledger();')
q5 = both(ONE_PY, ONE_JV, dict(py, Ledger=tidy_py), dict(jv, Ledger=tidy_jv))
assert len(q5) == 1
tidy_get = tidy_py[line_with(tidy_py, '@staticmethod') - 1:line_with(tidy_py, 'return Ledger.__only')]
assert len(tidy_get) == 4
tidy_start = line_with(tidy_py, '@staticmethod')

# ---------- Q6: a slip on the order form ----------
SLIP = 'clwa'
Q6_PY = ['m = Workshop.build("' + SLIP + '", "M23")', 'print("built")', 'print(m.press())']
Q6_JV = ['Machine m = Workshop.build("' + SLIP + '", "M23");', 'System.out.println("built");', 'System.out.println(m.press());']
q6, q6_python, q6_java = both_stop(Q6_PY, Q6_JV)
SAYS_PY, SAYS_JV = "'NoneType' object has no attribute 'press'", 'NullPointerException'
assert SAYS_PY in q6_python and (not JAVA or SAYS_JV in q6_java), (q6_python, q6_java)

# ---------- Q7: a watcher that counts, in Python. The Java is printed with gaps and run by the separate file ----------
TALLY = ['class Tally:', '    def __init__(self):', '        self.__count = 0', '', '    def update(self, label, news):', '        self.__count += 1', '',
         '    def get_count(self):', '        return self.__count']
TALLY_JV_GAPS = ['class Tally ' + GAP + ' Watcher {', '    private int count = 0;', '', '    ' + GAP, '    public void update(' + GAP + ', String news) {',
                 '        count++;', '    }', '', '    public int getCount() {', '        return count;', '    }', '}']
Q7_PY = ['tally = Tally()', 'for claw in [Claw("M2", 1), Claw("M24", 1)]:', '    claw.subscribe(tally)', '    for i in range(3):', '        claw.insert_coin()',
         '        claw.press()', 'print(tally.get_count())']
q7 = run_python(python_of(dict(py, Tally=TALLY)) + Q7_PY)
assert len(q7) == 1 and q7[0].isdigit()
assert sum(row.count(GAP) for row in TALLY_JV_GAPS) == 3

# ---------- Q8: from the screen back to the caller ----------
# The caller's lines are printed with three gaps. Every way to fill them from a short list is run here, each way
# gives another screen, and the page prints the screen that ends as the test below says. Which way that is, the
# separate file knows.
Q8_TAIL_PY = ['for i in range(2):', '    print(claw.press(), claw.press())', '    print(claw.press())']
Q8_TAIL_JV = ['for (int i = 0; i < 2; i++) {', '    ' + prints('claw.press()', 'claw.press()'), '    System.out.println(claw.press());', '}']
WATCHERS = ['Phone("technician")', 'Sign()']
ways = {}
for prizes in (1, 2):
    for order in (WATCHERS, WATCHERS[::-1]):
        way_py, way_jv = claw_run(prizes, order, coins=6)
        ways[tuple(run_python(python_of(py) + way_py + Q8_TAIL_PY))] = (way_py, way_jv)
assert len(ways) == 4 and all(len(screen) == 6 for screen in ways), 'four ways, four screens of six lines'
q8, (q8_py, q8_jv) = next((list(screen), way) for screen, way in ways.items() if screen[-1] == 'prize' and screen[-2].startswith('technician'))
assert both(q8_py + Q8_TAIL_PY, q8_jv + Q8_TAIL_JV) == q8
q8_gaps = ['claw = Claw("M2", ' + GAP + ')', 'claw.subscribe(' + GAP + ')', 'claw.subscribe(' + GAP + ')'] + q8_py[3:] + Q8_TAIL_PY
assert len(q8_gaps) == len(q8_py) + len(Q8_TAIL_PY) and sum(row.count(GAP) for row in q8_gaps) == 3

# ---------- Q10: the kueh tutu stall. Its classes are not printed: the page shows the two callers' lines ----------
STALL_PY = ['class Cake:', '    def __init__(self, filling):', '        self.__filling = filling', '', '    def get_filling(self):', '        return self.__filling', '', '',
            'class Peanut(Cake):', '    def __init__(self):', '        super().__init__("peanut")', '', '',
            'class Coconut(Cake):', '    def __init__(self):', '        super().__init__("coconut")', '', '',
            'class Stall:', '    @staticmethod', '    def make(filling):', '        if filling == "peanut":', '            return Peanut()',
            '        if filling == "coconut":', '            return Coconut()', '        return None', '']
STALL_JV = ['class Cake {\n    private String filling;\n\n    public Cake(String filling) {\n        this.filling = filling;\n    }\n\n    public String getFilling() {\n        return filling;\n    }\n}',
            'class Peanut extends Cake {\n    public Peanut() {\n        super("peanut");\n    }\n}',
            'class Coconut extends Cake {\n    public Coconut() {\n        super("coconut");\n    }\n}',
            'class Stall {\n    public static Cake make(String filling) {\n        if (filling.equals("peanut")) {\n            return new Peanut();\n        }\n'
            '        if (filling.equals("coconut")) {\n            return new Coconut();\n        }\n        return null;\n    }\n}']
LINE_A, LINE_B = 'cake = Stall.make("peanut")', 'cake = Peanut()'
CUSTOMERS = 40


def stall(python, java, python_use, java_use):
    """Runs the stall's classes with a customer's lines in both languages, which must print the same."""
    in_python = run_python(python + python_use)
    if JAVA:
        assert in_python == run_classes(java, text(java_use))
    return in_python


for line_py, line_jv in ((LINE_A, 'Cake cake = Stall.make("peanut");'), (LINE_B, 'Cake cake = new Peanut();')):
    assert stall(STALL_PY, STALL_JV, [line_py, 'print(cake.get_filling())'], [line_jv, 'System.out.println(cake.getFilling());']) == ['peanut']
# ---------- Q13: closing time, with all three patterns in one program ----------
Q13_PY = ['phone = Phone("owner")', 'row = [Workshop.build("claw", "M25"),', '       Workshop.build("chair", "M26")]', 'for m in row:', '    m.subscribe(phone)',
          'for i in range(24):', '    row[0].insert_coin()', '    row[0].press()', 'row[1].insert_coin()',
          'for m in row:', '    Ledger.get().write(m.get_coins())', 'print(Ledger.get().get_total())']
Q13_JV = ['Phone phone = new Phone("owner");', 'Machine[] row = {Workshop.build("claw", "M25"),', '                 Workshop.build("chair", "M26")};', 'for (Machine m : row) {', '    m.subscribe(phone);', '}',
          'for (int i = 0; i < 24; i++) {', '    row[0].insertCoin();', '    row[0].press();', '}', 'row[1].insertCoin();',
          'for (Machine m : row) {', '    Ledger.get().write(m.getCoins());', '}', 'System.out.println(Ledger.get().getTotal());']
q13 = both(Q13_PY, Q13_JV)                               # the same lines in both languages: which lines, the learner says

# ---------- door 3: a massage chair on the claw's list. The page prints the statements, and the separate file runs them ----------
D3_PY = ['claw = Claw("M2", 8)', 'claw.subscribe(Phone("technician"))', 'claw.subscribe(Chair("M3", 5))', 'print("subscribed")', 'claw.announce("jammed")']

# ---------- door 2: a new word on the order form. What the workshop gains is for the learner to write ----------
PONY = {'word': 'pony', 'tune': 'Ikan Kekek', 'seconds': 90, 'label': 'M27'}

# ---------- the letter from "Polling or interrupts?": a sign that asks once a minute ----------
HOURS = 12

# ---------- Relak one corner: a greeting with every pattern, and the same greeting in one line ----------
ZHNG = ['class Words:', '    __only = None', '', '    def __init__(self):', '        self.__text = "Good morning"', '', '    @staticmethod', '    def get():',
        '        if Words.__only is None:', '            Words.__only = Words()', '        return Words.__only', '', '    def get_text(self):', '        return self.__text', '', '',
        'class Voice:', '    def update(self, label, news):', '        print(news)', '', '',
        'class Voices:', '    @staticmethod', '    def build(kind):', '        if kind == "voice":', '            return Voice()', '        return None', '', '',
        'class Crier:', '    def __init__(self):', '        self.__watchers = []', '', '    def subscribe(self, watcher):', '        self.__watchers.append(watcher)', '',
        '    def announce(self, news):', '        for w in self.__watchers:', '            w.update("shop", news)', '', '',
        'crier = Crier()', 'crier.subscribe(Voices.build("voice"))', 'crier.announce(Words.get().get_text())']
PLAIN = ['print("Good morning")']
assert run_python(ZHNG) == run_python(PLAIN) == ['Good morning']
zhng_lines = len([row for row in ZHNG if row.strip()])
assert zhng_lines > 25 * len(PLAIN)

data = {
    'py': {'Ledger': py['Ledger'], 'Workshop': py['Workshop'], 'watchers': watchers_listing, 'machine_new': machine_new, 'claw_press': claw_press},
    'starts': {'machine_new': first_new, 'claw_press': first_press}, 'tags': tags, 'list_line': list_line, 'lines_of': lines_of,
    'in_java': [row[:2] for row in IN_JAVA], 'diagram': diagram,
    'one': {'use': ONE_PY, 'out': one[0]},
    'two': {'use': TWO_PY, 'out': two[0]},
    'three': {'use': THREE_PY, 'out': three},
    'q1': {'use': Q1_PY, 'new_line': NEW_BOOK},
    'q2': {'use': Q2_PY, 'java': Q2_JV[1]},
    'q3': {'use': Q3_PY},
    'q4': {'rows': q4_rows},
    'q5': {'get': tidy_get, 'start': tidy_start},
    'q6': {'use': Q6_PY, 'python_says': SAYS_PY, 'java_says': SAYS_JV},
    'q7': {'py': TALLY, 'jv': TALLY_JV_GAPS},
    'q8': {'screen': q8, 'use': q8_gaps},
    'q10': {'a': LINE_A, 'b': LINE_B, 'customers': CUSTOMERS},
    'q13': {'use': Q13_PY},
    'd2': PONY,
    'd3': {'use': D3_PY},
    'letter': {'hours': HOURS},
    'relak': {'lines': zhng_lines, 'says': 'Good morning'},
}
if JAVA:
    out_file.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('flat B3.2.5: the worked runs and the runs of questions 1 to 6, 8, 10 and 13 are the same in Python and Java; wrote', out_file.name)
else:
    print('flat B3.2.5: Python only, nothing written')
