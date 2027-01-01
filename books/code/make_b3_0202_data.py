# Runs the printed listings of flat B3.2.2 (polymorphism) and writes what its pages print.
#
#   python3 books/code/make_b3_0202_data.py            runs Python and Java
#   python3 books/code/make_b3_0202_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-0202.json: the technician's round in both languages with the lines that it prints,
# the table of its three turns, the two methods of one name in Java and the one method with a default value in
# Python, and what the questions show: the rows, the statements, the added and changed lines, the small classes of
# the torch and the greeting cards, the parts of the messages that the two languages give, and the class box of the
# hair dryer.
# The classes of the floor are kept in b3_02_classes.py and are imported from there, so no page retypes them.
# Every listing of a question is run here, in both languages wherever both are printed.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import json
import pathlib
import sys

import uml_model as um
from b3_02_classes import JV, PY, java_classes_of, java_listing, python_listing, swap
from run_java import classes_refuse, classes_until, run_classes
from run_python import python_until, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-0202.json'
JAVA = '--no-java' not in sys.argv
NAMES = ['Machine', 'Ride', 'Claw', 'Chair']


def text(lines):
    return '\n'.join(lines)


def prints(*parts):
    """A Java statement that prints its parts with one space between them, as Python's print does."""
    return 'System.out.println(' + ' + " " + '.join(parts) + ');'


def out_a_level(lines):
    """A method as a page prints it alone: without the four spaces that it has inside its class."""
    assert all(row == '' or row.startswith('    ') for row in lines)
    return [row[4:] for row in lines]


def both(python, python_use, java, java_use):
    """Runs classes with the same statements in both languages. Both must run to their end and print the same lines."""
    in_python = run_python(python + [''] + python_use)
    if JAVA:
        in_java = run_classes(java, text(java_use))
        assert in_python == in_java, (in_python, in_java)
    return in_python


def refused(classes, statements, part):
    """Java must refuse to compile, and one of its messages must hold the part that a page prints."""
    if JAVA:
        said = classes_refuse(classes, text(statements))
        assert any(part in s for s in said), (part, said)


family_py = python_listing('family', *NAMES)
family_jv = java_classes_of('family', *NAMES)
py = {name: PY['family'][name] for name in NAMES}
jv = {name: JV['family'][name] for name in NAMES}
design = um.python_classes(family_py)
assert um.differences_all(design, um.java_classes(java_listing('family', *NAMES))) == []

SECONDS, PRIZES, MINUTES = 60, 8, 5
MADE_PY = [f'rocket = Ride("M1", "Rasa Sayang", {SECONDS})', f'claw = Claw("M2", {PRIZES})', f'chair = Chair("M3", {MINUTES})']
MADE_JV = [f'Ride rocket = new Ride("M1", "Rasa Sayang", {SECONDS});', f'Claw claw = new Claw("M2", {PRIZES});', f'Chair chair = new Chair("M3", {MINUTES});']
PLAIN_PY, PLAIN_JV = 'plain = Machine("M0")', 'Machine plain = new Machine("M0");'

# ---------- the first worked example: the round ----------
ROUND_PY = ['row = [rocket, claw, chair]', 'for m in row:', '    m.insert_coin()', '    print(m.get_label(), m.press())']
ROUND_JV = ['Machine[] row = {rocket, claw, chair};', 'for (Machine m : row) {', '    m.insertCoin();', '    ' + prints('m.getLabel()', 'm.press()'), '}']
LOOP_PY, LOOP_JV = ROUND_PY[1:], ROUND_JV[1:]
# the lines of the loop have the same numbers in both languages, so that a page can name them
assert ['insert' in ROUND_PY[2], 'press' in ROUND_PY[3]] == ['insert' in ROUND_JV[2], 'press' in ROUND_JV[3]] == [True, True]
round_out = both(family_py, MADE_PY + ROUND_PY, family_jv, MADE_JV + ROUND_JV)
assert len(round_out) == 3 and len({row.split(' ', 1)[1] for row in round_out}) == 3, 'three machines, three answers'


def runs(cls, method):
    """The class whose lines run first when an object of cls gets a call: its own if it writes the method, or the parent's."""
    family = um.family(design, cls) if cls != 'Machine' else None
    own = family is not None and any(name == method for owner, name in family['overrides'] + family['adds']['ops'])
    return cls if own else 'Machine'


ROW = [['rocket', 'Ride'], ['claw', 'Claw'], ['chair', 'Chair']]
turns = [[name, cls, runs(cls, 'insertCoin'), runs(cls, 'press'), round_out[i]] for i, (name, cls) in enumerate(ROW)]
assert [t[3] for t in turns] == [cls for name, cls in ROW], 'every kind of the row writes press() again'
assert len({t[2] for t in turns}) == 2, 'and one kind writes insert_coin() again'
assert {runs(cls, 'getLabel') for name, cls in ROW} == {'Machine'}

# the card of the family, in words on the page: each sentence of it is run here
CARD = [  # the class, how an object is made, the coins that go in, the presses that follow, and what the card says they give
    ['Machine', 'Machine("M0")', 0, 1, ['nothing']], ['Machine', 'Machine("M0")', 1, 1, ['nothing']],
    ['Ride', MADE_PY[0].split(' = ')[1], 0, 1, ['no coin']], ['Ride', MADE_PY[0].split(' = ')[1], 1, 2, ['Rasa Sayang', 'Rasa Sayang']],
    ['Claw', MADE_PY[1].split(' = ')[1], 0, 1, ['no coin']], ['Claw', MADE_PY[1].split(' = ')[1], 3, 4, ['slip', 'slip', 'prize', 'no coin']],
    ['Chair', MADE_PY[2].split(' = ')[1], 0, 1, ['no coin']], ['Chair', MADE_PY[2].split(' = ')[1], 1, 2, ['kneads', 'kneads']],
]
for cls, how, coins, presses, gives in CARD:
    assert run_python(family_py + ['', f'x = {how}'] + ['x.insert_coin()'] * coins + ['print(x.press())'] * presses) == gives, (cls, coins)
OWN = {cls: [name for owner, name in um.family(design, cls)['adds']['ops']] for name, cls in ROW}
assert all(len(names) == 1 for names in OWN.values()), 'each kind adds one getter of its own'

# ---------- the second worked example: two methods of one name ----------
ONE_PY = '    def insert_coin(self):\n        self.__coins += 1'
ONE_JV = '    public void insertCoin() {\n        coins++;\n    }'
TWO_JV = ['    public void insertCoin() {', '        coins++;', '    }', '', '    public void insertCoin(int n) {', '        coins += n;', '    }']
DEFAULT_PY = ['    def insert_coin(self, n=1):', '        self.__coins += n']
machine_two_jv = text(swap(jv['Machine'], ONE_JV, text(TWO_JV)))
machine_default_py = swap(py['Machine'], ONE_PY, text(DEFAULT_PY))
THREE = 3
WE2_PY = [MADE_PY[1], 'claw.insert_coin()', f'claw.insert_coin({THREE})', 'print(claw.get_coins())']
WE2_JV = [MADE_JV[1], 'claw.insertCoin();', f'claw.insertCoin({THREE});', 'System.out.println(claw.getCoins());']
we2 = both(machine_default_py + [''] + py['Claw'], WE2_PY, [machine_two_jv, text(jv['Claw'])], WE2_JV)
assert we2 == [str(1 + THREE)], 'the page says how many coins the claw has counted'

# ---------- question 1: the same loop over another row ----------
Q1_ROW_PY, Q1_ROW_JV = 'row = [chair, plain, claw, claw]', 'Machine[] row = {chair, plain, claw, claw};'
q1 = both(family_py, MADE_PY + [PLAIN_PY, Q1_ROW_PY] + LOOP_PY, family_jv, MADE_JV + [PLAIN_JV, Q1_ROW_JV] + LOOP_JV)
assert len(q1) == 4

# ---------- question 2: two answers, and whether another method gave the second ----------
mornings = both(family_py, MADE_PY + ROUND_PY + LOOP_PY + LOOP_PY, family_jv, MADE_JV + ROUND_JV + LOOP_JV + LOOP_JV)
claw_lines = [row for row in mornings if row.startswith('M2')]
assert len(mornings) == 9 and len(claw_lines) == 3 and claw_lines[0] == claw_lines[1] != claw_lines[2]
labels = both(family_py, MADE_PY + ['print(rocket.get_label(), claw.get_label())'], family_jv, MADE_JV + [prints('rocket.getLabel()', 'claw.getLabel()')])
seconds = both(family_py, MADE_PY + ['rocket.insert_coin()', 'chair.insert_coin()', 'print(rocket.get_left(), rocket.get_coins(), chair.get_coins())'],
               family_jv, MADE_JV + ['rocket.insertCoin();', 'chair.insertCoin();', prints('rocket.getLeft()', 'rocket.getCoins()', 'chair.getCoins()')])
assert seconds == [f'{SECONDS} 1 1'], 'the page says that the rocket adds its seconds and that both count the coin'

# ---------- question 3: one name, two objects ----------
Q3_PY = ['m = Claw("M2", 8)', 'm.insert_coin()', 'print(m.press())', 'm = Machine("M0")', 'm.insert_coin()', 'print(m.press())']
Q3_JV = ['Machine m = new Claw("M2", 8);', 'm.insertCoin();', 'System.out.println(m.press());', 'm = new Machine("M0");', 'm.insertCoin();', 'System.out.println(m.press());']
q3 = both(family_py, Q3_PY, family_jv, Q3_JV)
assert len(q3) == 2 and q3[0] != q3[1] and Q3_PY[2] == Q3_PY[5] and Q3_JV[2] == Q3_JV[5]

# ---------- question 4: a method of the parent that calls two methods which children write again ----------
TRY_PY = ['    def try_out(self):', '        self.insert_coin()', '        return self.__label + ": " + self.press()']
TRY_JV = ['    public String tryOut() {', '        insertCoin();', '        return label + ": " + press();', '    }']
try_py = swap(py['Machine'], '    def get_label(self):', text(TRY_PY) + '\n\n    def get_label(self):') + [''] + py['Ride'] + [''] + py['Claw'] + [''] + py['Chair']
try_jv = [text(swap(jv['Machine'], '    public String getLabel() {', text(TRY_JV) + '\n\n    public String getLabel() {'))] + [text(jv[name]) for name in NAMES[1:]]
TRY_USE_PY = [PLAIN_PY] + MADE_PY + ['print(plain.try_out())', 'print(claw.try_out())', 'print(rocket.try_out())', 'print(rocket.get_left())']
TRY_USE_JV = [PLAIN_JV] + MADE_JV + ['System.out.println(plain.tryOut());', 'System.out.println(claw.tryOut());', 'System.out.println(rocket.tryOut());',
                                      'System.out.println(rocket.getLeft());']
q4 = both(try_py, TRY_USE_PY, try_jv, TRY_USE_JV)
assert len(q4) == 4 and len(set(q4[:3])) == 3
SHORT_ROUND_PY = ['for m in row:', '    print(m.try_out())']
both(try_py, MADE_PY + [ROUND_PY[0]] + SHORT_ROUND_PY, try_jv, MADE_JV + [ROUND_JV[0], 'for (Machine m : row) {', '    System.out.println(m.tryOut());', '}'])

# ---------- question 5: a method of one child, asked through the row ----------
Q5_ROW_PY, Q5_ROW_JV = 'row = [claw, rocket, chair]', 'Machine[] row = {claw, rocket, chair};'
ASK_PY, ASK_JV = '    print(m.get_prizes())', '    System.out.println(m.getPrizes());'
printed, stop = python_until(family_py + [''] + MADE_PY + [Q5_ROW_PY] + LOOP_PY + [ASK_PY])
PY_SAYS_5 = "'Ride' object has no attribute 'get_prizes'"
assert stop is not None and stop.startswith('AttributeError') and PY_SAYS_5 in stop and len(printed) >= 1
JV_SAYS_5 = 'cannot find symbol'
refused(family_jv, MADE_JV + [Q5_ROW_JV] + LOOP_JV[:-1] + [ASK_JV, '}'], JV_SAYS_5)
refused(family_jv, [MADE_JV[1], 'Machine[] row = {claw};'] + LOOP_JV[:-1] + [ASK_JV, '}'], JV_SAYS_5)    # even when the row holds only claws
CAST_JV = '    System.out.println(((Claw) m).getPrizes());'
JV_SAYS_CAST = 'class Ride cannot be cast to class Claw'
if JAVA:
    lines, said = classes_until(family_jv, text(MADE_JV + [Q5_ROW_JV] + LOOP_JV[:-1] + [CAST_JV, '}']))
    assert said is not None and 'ClassCastException' in said and JV_SAYS_CAST in said and len(lines) >= 1
TEST_PY = ['    if isinstance(m, Claw):', '        print(m.get_prizes())']
TEST_JV = ['    if (m instanceof Claw) {', '        System.out.println(((Claw) m).getPrizes());', '    }']
both(family_py, MADE_PY + [Q5_ROW_PY] + LOOP_PY + TEST_PY, family_jv, MADE_JV + [Q5_ROW_JV] + LOOP_JV[:-1] + TEST_JV + ['}'])

# ---------- question 6: Java's two methods, typed into Python one after the other ----------
TWO_PY = ['    def insert_coin(self):', '        self.__coins += 1', '', '    def insert_coin(self, n):', '        self.__coins += n']
two_py = swap(py['Machine'], ONE_PY, text(TWO_PY))
Q6_PY = ['m = Machine("M0")', f'm.insert_coin({THREE})', 'print(m.get_coins())', 'm.insert_coin()', 'print(m.get_coins())']
Q6_JV = ['Machine m = new Machine("M0");', f'm.insertCoin({THREE});', 'System.out.println(m.getCoins());', 'm.insertCoin();', 'System.out.println(m.getCoins());']
printed, stop = python_until(two_py + [''] + Q6_PY)
PY_SAYS_6 = "missing 1 required positional argument: 'n'"
assert stop is not None and stop.startswith('TypeError') and PY_SAYS_6 in stop and len(printed) == 1
if JAVA:
    in_java = run_classes([machine_two_jv], text(Q6_JV))
    assert len(in_java) == 2 and in_java[0] == printed[0] != in_java[1]

# ---------- question 8: a thing that is no machine and has a button ----------
TORCH_PY = ['class Torch:', '    def press(self):', '        return "light"']
TORCH_JV = ['class Torch {', '    public String press() {', '        return "light";', '    }', '}']
Q8_ROW_PY, Q8_ROW_JV = 'row = [rocket, claw, torch]', 'Machine[] row = {rocket, claw, torch};'
PRESS_ONLY_PY = ['for m in row:', '    print(m.press())']
with_torch = family_py + [''] + TORCH_PY + [''] + MADE_PY + ['torch = Torch()', Q8_ROW_PY]
q8 = run_python(with_torch + PRESS_ONLY_PY)
assert len(q8) == 3 and q8[2] == TORCH_PY[2].split('"')[1]
printed, stop = python_until(with_torch + LOOP_PY)
assert stop is not None and stop.startswith('AttributeError') and "'Torch' object has no attribute" in stop and 0 < len(printed) < 3
JV_SAYS_8 = 'incompatible types: Torch cannot be converted to Machine'
refused(family_jv + [text(TORCH_JV)], MADE_JV + ['Torch torch = new Torch();', Q8_ROW_JV], JV_SAYS_8)
# ---------- question 10: greeting cards. The page prints both classes in Python, and tells of Java's parent in words ----------
CARD_PY = ['class GreetingCard:', '    def greet(self, name="friend"):', '        return "Best wishes, " + name', '',
           'class RayaCard(GreetingCard):', '    def greet(self, name="friend"):', '        return "Selamat Hari Raya, " + name']
CARD_JV = ['class GreetingCard {', '    public String greet() {', '        return greet("friend");', '    }', '',
           '    public String greet(String name) {', '        return "Best wishes, " + name;', '    }', '}']
CARD_USE_PY = ['stack = [GreetingCard(), RayaCard()]', 'for card in stack:', '    print(card.greet("Auntie"))']
cards = run_python(CARD_PY + [''] + CARD_USE_PY)
assert len(cards) == 2 and all(row.endswith('Auntie') for row in cards) and cards[0] != cards[1]
plain_card = run_python(CARD_PY + ['', 'print(GreetingCard().greet())', 'print(GreetingCard().greet("Auntie"))'])
if JAVA:      # Java's parent gives the same two lines with its two methods
    assert run_classes([text(CARD_JV)], text(['GreetingCard card = new GreetingCard();', 'System.out.println(card.greet());', 'System.out.println(card.greet("Auntie"));'])) == plain_card
card_methods = [row.strip().replace('public String ', '').replace(' {', '') for row in CARD_JV if 'greet(' in row and 'public' in row]
assert len(card_methods) == 2

# ---------- question 11: the coin hair dryer. The learner constructs the class from its box, so the box is given
# here member by member, and no line of the class stands in this file ----------
def member(sign, words):
    return {'sign': sign, 'text': words, 'static': False}


machine_box = um.box(um.java_classes(java_listing('family', *NAMES))[0])
dryer_box = {'name': 'Dryer', 'abstract': False, 'attrs': [member('-', 'hot : boolean')],
             'ops': [member('+', 'Dryer(label : String)'), member('+', 'press() : String')]}
assert set(dryer_box) == set(machine_box) and set(dryer_box['ops'][0]) == set(machine_box['ops'][0])
assert dryer_box['ops'][1]['text'] in [m['text'] for m in machine_box['ops']], 'the dryer writes press() again'
dryer_diagram = {'rows': [['Machine'], ['Dryer']], 'boxes': {'Dryer': dryer_box, 'Machine': um.name_only('Machine')},
                 'links': [{'kind': 'inherits', 'from': 'Dryer', 'to': 'Machine'}]}
DRYER = {'label': 'M10', 'made': 'dryer = Dryer("M10")', 'none': 'no coin', 'words': ['hot', 'cool'], 'row': 'row = [dryer, claw, dryer]'}

# ---------- question 7: the page prints one line of a round and asks the learner to work back to its cause. This
# file does not hold the cause. It puts the line together from two halves that the family gives when it runs ----------
CHAIR_USE_PY = [MADE_PY[2], 'row = [chair]'] + LOOP_PY
CHAIR_USE_JV = [MADE_JV[2], 'Machine[] row = {chair};'] + LOOP_JV
sound_chair = both(family_py, CHAIR_USE_PY, family_jv, CHAIR_USE_JV)
plain_alone = both(family_py, [PLAIN_PY, 'row = [plain]'] + LOOP_PY, family_jv, [PLAIN_JV, 'Machine[] row = {plain};'] + LOOP_JV)
Q7_LINE = sound_chair[0].split(' ')[0] + ' ' + plain_alone[0].split(' ', 1)[1]
assert len(sound_chair) == len(plain_alone) == 1 and Q7_LINE != sound_chair[0], 'the line of the page is not the line of a sound chair'

# ---------- door 3: three coins in one go, into a machine whose class writes insert_coin() again ----------
COINS_JV = [MADE_JV[0], f'rocket.insertCoin({THREE});', prints('rocket.getCoins()', 'rocket.getLeft()', 'rocket.press()')]
COINS_PY = [MADE_PY[0], f'rocket.insert_coin({THREE})']
PY_SAYS_COINS = 'takes 1 positional argument but 2 were given'
printed, stop = python_until(machine_default_py + [''] + py['Ride'] + [''] + COINS_PY)
assert stop is not None and stop.startswith('TypeError') and PY_SAYS_COINS in stop and 'Ride.insert_coin()' in stop
if JAVA:
    one_by_one = run_classes(family_jv, text([MADE_JV[0]] + ['rocket.insertCoin();'] * THREE + [COINS_JV[2]]))
    in_one_go = run_classes([machine_two_jv, text(jv['Ride'])], text(COINS_JV))
    assert len(in_one_go) == 1 and in_one_go != one_by_one, 'three coins in one go are not three coins one by one, for a ride'
    claw_one = run_classes(family_jv, text([MADE_JV[1]] + ['claw.insertCoin();'] * THREE + [prints('claw.getCoins()', 'claw.press()')]))
    claw_go = run_classes([machine_two_jv, text(jv['Claw'])], text([MADE_JV[1], f'claw.insertCoin({THREE});', prints('claw.getCoins()', 'claw.press()')]))
    assert claw_one == claw_go, 'and they are the same for a claw'

# ---------- the letters ----------
# from the lists of Blk B2: a machine leaves the row
run_python(family_py + [''] + MADE_PY + [ROUND_PY[0], 'row.remove(claw)', 'print(row.index(chair), len(row))'])
# from the compilers of Blk A1: the statement that the letter prints. What each language does with it is not run here
TOO_MANY_PY = f'm.insert_coin({THREE})'

out = {
    'plain': PLAIN_PY,
    'round': {'py': ROUND_PY, 'jv': ROUND_JV, 'turns': turns, 'own': OWN},
    'we2': {'jv': out_a_level(TWO_JV), 'py': out_a_level(DEFAULT_PY), 'use': WE2_PY[1:], 'use_jv': WE2_JV[1:3], 'out': we2[0], 'three': THREE},
    'q1': {'row': Q1_ROW_PY, 'turns': len(q1)},
    'q2': {'claw': [claw_lines[0], claw_lines[2]], 'labels': labels[0].split(), 'round': [row.split(' ', 1)[1] for row in round_out[:2]], 'seconds': SECONDS},
    'q3': {'py': Q3_PY, 'jv': Q3_JV},
    'q4': {'py': out_a_level(TRY_PY), 'jv': out_a_level(TRY_JV)},
    'q5': {'row': Q5_ROW_PY, 'ask': ASK_PY.strip(), 'py_says': PY_SAYS_5, 'jv_says': JV_SAYS_5, 'cast': CAST_JV.strip(), 'cast_says': JV_SAYS_CAST,
           'test': TEST_PY[0].strip(), 'test_jv': TEST_JV[0].strip().replace(' {', '')},
    'q6': {'py': out_a_level(TWO_PY), 'use': Q6_PY, 'py_says': PY_SAYS_6},
    'q7': {'line': Q7_LINE},
    'q8': {'py': TORCH_PY, 'jv': TORCH_JV, 'row': Q8_ROW_PY, 'loop': PRESS_ONLY_PY, 'jv_says': JV_SAYS_8},
    'q10': {'py': CARD_PY, 'jv_methods': card_methods, 'jv_first': CARD_JV[2].strip(), 'jv_second': CARD_JV[6].strip()},
    'q11': {'diagram': dryer_diagram, 'dryer': DRYER},
    'd3': {'jv': COINS_JV[1], 'py': COINS_PY[1], 'three': THREE},
    'letters': {'too_many': TOO_MANY_PY, 'remove': 'row.remove(claw)'},
}
if JAVA:
    out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
    print('flat B3.2.2: the round, the two methods of one name, the changed lines and the small classes run as the pages say, in Python and Java; wrote', out_file.name)
else:
    print('flat B3.2.2: the Python agrees with its checks. Java was not run, so', out_file.name, 'was left as it was.')
