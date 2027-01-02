# Runs the printed listings of flat B3.2.1 (inheritance) and writes what its pages print.
#
#   python3 books/code/make_b3_0201_data.py            runs Python and Java
#   python3 books/code/make_b3_0201_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-0201.json: the classes Machine, Claw and Ride as the pages print them, their class
# diagram read off the Java, the lines that Java writes in another way, the two worked runs, the counts of lines of
# the classes alone and as a family, and what the questions show: the calls and objects of the tables, the changed
# lines, the small classes of the night ride, the coin phone, the jukebox, the two tests and the tin, and the class
# boxes of the toy machine and the massage chair.
# The classes of the level are kept in b3_02_classes.py and are imported from there, so no page retypes them.
# Every listing of a question is run here in both languages, and the two must print the same lines.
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
out_file = here.parent / 'typeset' / 'gen' / 'b3-0201.json'
JAVA = '--no-java' not in sys.argv
NAMES = ['Machine', 'Ride', 'Claw']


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


def both(python, python_use, java, java_use):
    """Runs classes with the same statements in both languages. Both must run to their end and print the same lines."""
    in_python = run_python(python + [''] + python_use)
    if JAVA:
        in_java = run_classes(java, text(java_use))
        assert in_python == in_java, (in_python, in_java)
    return in_python


def both_stop(python, python_use, java, java_use):
    """The same for statements that may stop: gives (the lines printed, whether Python stopped)."""
    printed, stop = python_until(python + [''] + python_use)
    if JAVA:
        in_java, said = classes_until(java, text(java_use))
        assert (printed, stop is None) == (in_java, said is None), (printed, stop, in_java, said)
    return printed, stop


family_py = python_listing('family', *NAMES)
family_jv = java_classes_of('family', *NAMES)
py = {name: PY['family'][name] for name in NAMES}
jv = {name: JV['family'][name] for name in NAMES}

# ---------- the family as a diagram: read off the Java, and the Python must be the same design ----------
python_design, java_design = um.python_classes(family_py), um.java_classes(java_listing('family', *NAMES))
assert um.differences_all(python_design, java_design) == [], um.differences_all(python_design, java_design)
assert um.missing_override(java_design) == []
boxes = {d['name']: um.box(d) for d in java_design}


def without_constructor(box):
    """A class box for the diagram of the family, which leaves the constructors out to keep its boxes small."""
    kept = [m for m in box['ops'] if not m['text'].startswith(box['name'] + '(')]
    assert len(kept) == len(box['ops']) - 1
    return {**box, 'ops': kept}


diagram = {'rows': um.rows(java_design), 'boxes': {name: without_constructor(box) for name, box in boxes.items()}, 'links': um.links(java_design)}
assert all(link['kind'] == 'inherits' and link['to'] == 'Machine' for link in diagram['links'])
for d in java_design:
    assert all(m['sign'] == '-' for m in um.box(d)['attrs']), 'every attribute of the family is private'
    assert all(m['sign'] == '+' for m in um.box(d)['ops']), 'every method of the family is public'

# ---------- the worked examples ----------
tags_claw = {str(line_with(py['Claw'], 'class Claw(Machine):')): 1, str(line_with(py['Claw'], 'super().__init__(label)')): 2,
             str(line_with(py['Claw'], 'self.get_coins()')): 3, str(line_with(py['Claw'], 'def press(self):')): 4}
tags_ride = {str(line_with(py['Ride'], 'super().insert_coin()')): 5}
# what Java writes in another way: every line must stand in the Java of the level
IN_JAVA = [['class Claw(Machine):', 'class Claw extends Machine {', 'Claw'], ['super().__init__(label)', 'super(label);', 'Claw'],
           ['self.get_coins()', 'getCoins()', 'Claw'], ['', '@Override', 'Claw'], ['super().insert_coin()', 'super.insertCoin();', 'Ride']]
for in_python, in_java, name in IN_JAVA:
    assert in_python == '' or sum(in_python in row for row in py[name]) == 1, in_python
    assert any(in_java in row for row in jv[name]), in_java
assert sum('@Override' in row for row in jv['Claw']) == 1 and sum('@Override' in row for row in jv['Ride']) == 2
# Java checks that a method marked @Override replaces one of the parent's; Python runs a misspelt one without a word
misspelt_jv = text(swap(jv['Claw'], 'public String press() {', 'public String pres() {'))
if JAVA:
    assert any('does not override' in said for said in classes_refuse(java_classes_of('family', 'Machine') + [misspelt_jv]))
run_python(py['Machine'] + [''] + swap(py['Claw'], 'def press(self):', 'def pres(self):') + ['', 'Claw("M2", 8).press()'])

ONE_PY = ['claw = Claw("M2", 8)', 'claw.insert_coin()', 'print(claw.get_coins(), claw.press(), claw.press())']
ONE_JV = ['Claw claw = new Claw("M2", 8);', 'claw.insertCoin();', prints('claw.getCoins()', 'claw.press()', 'claw.press()')]
one = both(family_py, ONE_PY, family_jv, ONE_JV)
TWO_PY = ['rocket = Ride("M1", "Rasa Sayang", 60)', 'rocket.insert_coin()', 'rocket.insert_coin()',
          'print(rocket.get_coins(), rocket.get_left(), rocket.press())']
TWO_JV = ['Ride rocket = new Ride("M1", "Rasa Sayang", 60);', 'rocket.insertCoin();', 'rocket.insertCoin();',
          prints('rocket.getCoins()', 'rocket.getLeft()', 'rocket.press()')]
two = both(family_py, TWO_PY, family_jv, TWO_JV)
assert len(one) == len(two) == 1

# ---------- how long the program is: alone, and as a family ----------
def lines_of(stage, names, language):
    return sum(len(language[stage][name]) for name in names)


KINDS = ['Ride', 'Claw', 'Chair', 'Weigher']
counts = {}
for key, kinds in (('two', KINDS[:2]), ('four', KINDS)):
    counts[key] = {'py': [lines_of('alone', kinds, PY), lines_of('family', ['Machine'] + kinds, PY)],
                   'jv': [lines_of('alone', kinds, JV), lines_of('family', ['Machine'] + kinds, JV)]}
# the pages say that a family need not be shorter: with two kinds it is not shorter in Java, and hardly in Python
assert counts['two']['jv'][1] > counts['two']['jv'][0] and abs(counts['two']['py'][1] - counts['two']['py'][0]) <= 2
assert counts['four']['py'][1] < counts['four']['py'][0] and counts['four']['jv'][1] < counts['four']['jv'][0]
# the lines of insert_coin, get_label and get_coins stood in every class alone, and stand once in the family
shared = [row for row in py['Machine'] if 'def insert_coin' in row or 'def get_label' in row or 'def get_coins' in row]
assert all(sum(row in PY['alone'][kind] for row in shared) == len(shared) for kind in KINDS)
copies = {'alone': len(KINDS), 'family': sum('def get_label' in row for name in ['Machine'] + KINDS for row in PY['family'][name])}
assert copies['family'] == 1

# ---------- question 1: three objects, three calls ----------
MADE = [['plain', 'Machine("M0")'], ['claw', 'Claw("M2", 8)'], ['rocket', 'Ride("M1", "Rasa Sayang", 60)']]
CALLS = ['insert_coin()', 'press()', 'get_left()']
made = python_until(family_py + [''] + [f'{name} = {how}' for name, how in MADE])
assert made == ([], None)
for name, how in MADE:                               # every call of the table either runs or stops in Python
    for call in CALLS:
        python_until(family_py + ['', f'{name} = {how}', f'{name}.{call}'])

# ---------- question 2: a parent object and a child object, opened ----------
OPEN_PY = ['plain = Machine("M0")', 'claw = Claw("M2", 8)', 'plain.insert_coin()', 'claw.insert_coin()', 'claw.insert_coin()', 'print(claw.press())']
OPEN_JV = ['Machine plain = new Machine("M0");', 'Claw claw = new Claw("M2", 8);', 'plain.insertCoin();', 'claw.insertCoin();',
           'claw.insertCoin();', 'System.out.println(claw.press());']
both(family_py, OPEN_PY, family_jv, OPEN_JV)
claw_family = um.family(python_design, 'Claw')
held = {'plain': [a['text'].split(' : ')[0] for a in boxes['Machine']['attrs']],
        'claw': [member for owner, member in claw_family['hidden']['attrs']] + [member for owner, member in claw_family['adds']['attrs']]}
assert len(held['plain']) == 2 and len(held['claw']) == 4 and held['claw'][:2] == held['plain']

# ---------- question 3: three machines under a cloth ----------
HIDDEN = [['a', 'Ride("M1", "Rasa Sayang", 60)'], ['b', 'Machine("M0")'], ['c', 'Claw("M2", 8)']]
ASKED = ['Machine', 'Ride', 'Claw']
asks = [f'print({", ".join(f"isinstance({name}, {cls})" for cls in ASKED)})' for name, how in HIDDEN]
said = run_python(family_py + [''] + [f'{name} = {how}' for name, how in HIDDEN] + asks)
answers = [['yes' if word == 'True' else 'no' for word in row.split()] for row in said]
assert len({tuple(row) for row in answers}) == 3 and all(row[0] == 'yes' for row in answers)
REFUSED_JV = 'Claw c = new Machine("M0");'
if JAVA:
    assert any('incompatible types' in s for s in classes_refuse(family_jv, REFUSED_JV))

# ---------- question 4: the call to the parent's constructor is deleted ----------
CALL_PY, CALL_JV = '        super().__init__(label)\n', '        super(label);\n'
no_call_py = swap(family_py, CALL_PY + '        self.__tune', '        self.__tune')
no_call_jv = java_classes_of('family', 'Machine') + [text(swap(jv['Ride'], CALL_JV, ''))]
NO_CALL_USE = ['rocket = Ride("M1", "Rasa Sayang", 60)', 'print(rocket.press())', 'rocket.insert_coin()', 'print(rocket.get_left())']
printed, stop = python_until(no_call_py + [''] + NO_CALL_USE)
assert stop is not None and stop.startswith('AttributeError'), 'Python runs the first lines and stops later'
if JAVA:
    assert classes_refuse(no_call_jv) != [], 'Java does not compile the class'

# ---------- question 5: a line of the child names the attribute of the parent ----------
NAMED_PY = ['        if self.__plays == self.get_coins():', '        if self.__plays == self.__coins:']
NAMED_JV = ['        if (plays == getCoins()) {', '        if (plays == coins) {']
named_py = py['Machine'] + [''] + swap(py['Claw'], *NAMED_PY)
named_jv = java_classes_of('family', 'Machine') + [text(swap(jv['Claw'], *NAMED_JV))]
NAMED_USE = ['claw = Claw("M2", 8)', 'claw.insert_coin()', 'print(claw.get_coins())', 'print(claw.press())']
printed, stop = python_until(named_py + [''] + NAMED_USE)
LONGER = '_Claw__coins'                              # the page prints the name that Python's message gives
assert stop is not None and stop.startswith('AttributeError') and LONGER in stop and len(printed) == 1
JAVA_SAYS = 'coins has private access in Machine'    # and what javac says
if JAVA:
    assert JAVA_SAYS in classes_refuse(named_jv)

# ---------- question 6: protected ----------
open_py = text(py['Machine'] + [''] + swap(py['Claw'], NAMED_PY[0], '        if self.__plays == self._coins:')).replace('self.__coins', 'self._coins').split('\n')
open_jv = [text(swap(jv['Machine'], '    private int coins = 0;', '    protected int coins = 0;')), text(swap(jv['Claw'], *NAMED_JV))]
SET_PY, SET_JV = 'claw._coins = 99', 'claw.coins = 99;'
both(open_py, ['claw = Claw("M2", 8)', 'claw.insert_coin()', 'print(claw.press())', SET_PY, 'print(claw.get_coins())'],
     open_jv, ['Claw claw = new Claw("M2", 8);', 'claw.insertCoin();', 'System.out.println(claw.press());', SET_JV, 'System.out.println(claw.getCoins());'])

# ---------- question 7: one line for the collection book. The page shows two lines that the methods must give ----------
BOOK = {'claw': both(family_py, ['claw = Claw("M2", 8)', 'claw.insert_coin()', 'print(claw.get_label(), claw.get_coins())'],
                     family_jv, ['Claw claw = new Claw("M2", 8);', 'claw.insertCoin();', prints('claw.getLabel()', 'claw.getCoins()')])[0],
        'pony': both(family_py, ['pony = Ride("M5", "Ikan Kekek", 90)', 'pony.insert_coin()', 'print(pony.get_label(), pony.get_coins(), pony.get_left())'],
                     family_jv, ['Ride pony = new Ride("M5", "Ikan Kekek", 90);', 'pony.insertCoin();', prints('pony.getLabel()', 'pony.getCoins()', 'pony.getLeft()')])[0]}

# ---------- question 8: a child of the child ----------
NIGHT_PY = ['class NightRide(Ride):', '    def press(self):', '        return super().press() + " with lights"']
NIGHT_JV = ['class NightRide extends Ride {', '    public NightRide(String label, String tune, int seconds) {', '        super(label, tune, seconds);', '    }', '',
            '    @Override', '    public String press() {', '        return super.press() + " with lights";', '    }', '}']
NIGHT_USE = ['boat = NightRide("M6", "Mo Li Hua", 45)', 'print(boat.press())', 'boat.insert_coin()', 'print(boat.press())', 'print(boat.get_coins(), boat.get_left())']
night = both(family_py + [''] + NIGHT_PY, NIGHT_USE, family_jv + [text(NIGHT_JV)],
             ['NightRide boat = new NightRide("M6", "Mo Li Hua", 45);', 'System.out.println(boat.press());', 'boat.insertCoin();',
              'System.out.println(boat.press());', prints('boat.getCoins()', 'boat.getLeft()')])
assert len(night) == 3

# ---------- question 9: the coin phone, printed in Java ----------
PHONE_JV = ['class CoinPhone extends Machine {', '    public CoinPhone(String label) {', '        super(label);', '    }', '',
            '    @Override', '    public String press() {', '        if (getCoins() == 0) {', '            return "no coin";', '        }',
            '        return "dial tone";', '    }', '}']
if JAVA:
    phone = run_classes(java_classes_of('family', 'Machine') + [text(PHONE_JV)],
                        text(['CoinPhone phone = new CoinPhone("M7");', 'System.out.println(phone.press());', 'phone.insertCoin();', 'System.out.println(phone.press());']))
    assert len(set(phone)) == 2
phone_lines = [line_with(PHONE_JV, 'public CoinPhone(String label) {'), line_with(PHONE_JV, 'super(label);') + 1]

# ---------- question 10: a jukebox written as a child of the ride ----------
JUKE_PY = ['class Jukebox(Ride): pass']
JUKE_JV = ['class Jukebox extends Ride {', '    public Jukebox(String label, String tune, int seconds) {', '        super(label, tune, seconds);', '    }', '}']
JUKE = ['M8', 'Chan Mali Chan', 180]
juke = both(family_py + [''] + JUKE_PY, [f'box = Jukebox("{JUKE[0]}", "{JUKE[1]}", {JUKE[2]})', 'box.insert_coin()', 'print(box.press(), box.get_left())'],
            family_jv + [text(JUKE_JV)], [f'Jukebox box = new Jukebox("{JUKE[0]}", "{JUKE[1]}", {JUKE[2]});', 'box.insertCoin();', prints('box.press()', 'box.getLeft()')])
assert juke == [f'{JUKE[1]} {JUKE[2]}'], 'the page says that the short class works'

# ---------- question 11: ting xie and the spelling test. The page prints the child and tells of the parent in words ----------
TEST_PY = ['class SpellingTest:', '    def __init__(self, words):', '        self.__words = words', '',
           '    def mark(self, answers):', '        score = 0', '        for i in range(len(self.__words)):',
           '            if answers[i] == self.__words[i]:', '                score += 1', '        return score']
TING_PY = ['class TingXie(SpellingTest):', '    def __init__(self, words, times):', '        super().__init__(words)',
           '        self.__times = times', '',
           '    def lines(self, answers):', '        wrong = len(answers) - self.mark(answers)', '        return wrong * self.__times']
TEST_JV = ['class SpellingTest {', '    private String[] words;', '', '    public SpellingTest(String[] words) {', '        this.words = words;', '    }', '',
           '    public int mark(String[] answers) {', '        int score = 0;', '        for (int i = 0; i < words.length; i++) {',
           '            if (answers[i].equals(words[i])) {', '                score++;', '            }', '        }', '        return score;', '    }', '}']
TING_JV = ['class TingXie extends SpellingTest {', '    private int times;', '',
           '    public TingXie(String[] words, int times) {', '        super(words);', '        this.times = times;', '    }', '',
           '    public int lines(String[] answers) {', '        int wrong = answers.length - mark(answers);', '        return wrong * times;', '    }', '}']
QUIZ = {'words': 10, 'right': 7, 'times': 3}
words = [f'word{i}' for i in range(QUIZ['words'])]
written = [w if i < QUIZ['right'] else w + '?' for i, w in enumerate(words)]
QUIZ_PY = [f'quiz = TingXie(words, {QUIZ["times"]})', 'quiz.lines(answers)']
both(TEST_PY + [''] + TING_PY, [f'words = {words!r}', f'answers = {written!r}', QUIZ_PY[0], f'print({QUIZ_PY[1]})'],
     [text(TEST_JV), text(TING_JV)],
     ['String[] words = {' + ', '.join(f'"{w}"' for w in words) + '};', 'String[] answers = {' + ', '.join(f'"{w}"' for w in written) + '};',
      f'TingXie quiz = new TingXie(words, {QUIZ["times"]});', 'System.out.println(quiz.lines(answers));'])
ting_lines = {'call': line_with(TING_PY, 'self.mark(answers)')}
TING_NOTE = 'int wrong = answers.length - mark(answers);'
assert any(TING_NOTE in row for row in TING_JV)
PRIVATE_WORDS = 'self.__words'                         # the name that a copy of the parent's loop would use
assert sum(PRIVATE_WORDS in row for row in TEST_PY) >= 2 and not any(PRIVATE_WORDS in row for row in TING_PY)

# ---------- question 12: a tin on flag day ----------
TIN_PY = ['class FlagTin(Machine): pass']
TIN_JV = ['class FlagTin extends Machine {', '    public FlagTin(String label) {', '        super(label);', '    }', '}']
TIN_COINS = 3
tin = both(py['Machine'] + [''] + TIN_PY, ['tin = FlagTin("T1")'] + ['tin.insert_coin()'] * TIN_COINS + ['print(tin.get_coins())'],
           java_classes_of('family', 'Machine') + [text(TIN_JV)], ['FlagTin tin = new FlagTin("T1");'] + ['tin.insertCoin();'] * TIN_COINS + ['System.out.println(tin.getCoins());'])
assert tin == [str(TIN_COINS)], 'the page says what the meter of the tin shows'

# ---------- question 13: the family with names only, to draw into ----------
name_only = um.name_only   # a box with its name only, for a class whose members the diagram leaves out


names_diagram = {'rows': diagram['rows'], 'boxes': {name: name_only(name) for name in NAMES}, 'links': diagram['links']}

# ---------- question 14: a capsule toy machine. The learner constructs the class from its box, so the box is given
# here member by member, and no line of the class stands in this file ----------
def member(sign, words):
    return {'sign': sign, 'text': words, 'static': False}


toy_box = {'name': 'ToyMachine', 'abstract': False, 'attrs': [member('-', 'price : int'), member('-', 'sold : int')],
           'ops': [member('+', 'ToyMachine(label : String, price : int)'), member('+', 'press() : String'), member('+', 'getSold() : int')]}
assert set(toy_box) == set(boxes['Machine']) and set(toy_box['ops'][0]) == set(boxes['Machine']['ops'][0])
assert [m['text'] for m in toy_box['ops']][1] in [m['text'] for m in boxes['Machine']['ops']], 'the toy machine writes press() again'
toy_diagram = {'rows': [['ToyMachine', 'Machine']], 'boxes': {'ToyMachine': toy_box, 'Machine': boxes['Machine']},
               'links': [{'kind': 'inherits', 'from': 'ToyMachine', 'to': 'Machine'}]}
TOY = {'price': 2, 'word': 'capsule', 'label': 'M9'}

# ---------- door 1: a print at the end of each constructor ----------
MADE_PY = ['print("machine made")', 'print("claw made")']
seen_py = text(py['Machine'] + [''] + py['Claw']).replace('        self.__coins = 0', '        self.__coins = 0\n        ' + MADE_PY[0]) \
    .replace('        self.__plays = 0', '        self.__plays = 0\n        ' + MADE_PY[1]).split('\n')
seen_jv = [text(swap(jv['Machine'], '        this.label = label;', '        this.label = label;\n        System.out.println("machine made");')),
           text(swap(jv['Claw'], '        this.prizes = prizes;', '        this.prizes = prizes;\n        System.out.println("claw made");'))]
seen = both(seen_py, ['claw = Claw("M2", 8)', 'plain = Machine("M0")'], seen_jv, ['Claw claw = new Claw("M2", 8);', 'Machine plain = new Machine("M0");'])
assert sorted(set(seen)) == ['claw made', 'machine made']

# ---------- door 2: the massage chair, from its box ----------
chair_design = um.java_classes(java_listing('family', 'Machine', 'Chair'))
assert um.differences_all(um.python_classes(python_listing('family', 'Machine', 'Chair')), chair_design) == []
chair_diagram = {'rows': [['Chair', 'Machine']], 'boxes': {'Chair': um.box(chair_design[1]), 'Machine': name_only('Machine')},
                 'links': [{'kind': 'inherits', 'from': 'Chair', 'to': 'Machine'}]}
CHAIR = {'word': 'kneads', 'none': 'no coin', 'rows': len([row for row in PY['family']['Chair'] if row.strip()])}
assert any(f'"{CHAIR["word"]}"' in row for row in PY['family']['Chair']) and any(f'"{CHAIR["none"]}"' in row for row in PY['family']['Chair'])

# ---------- door 7: one line of Simula, as the article prints it ----------
SIMULA = 'Glyph Class Char (c);'

out = {
    'py': py, 'tags_claw': tags_claw, 'tags_ride': tags_ride, 'in_java': [row[:2] for row in IN_JAVA], 'diagram': diagram,
    'one': {'use': ONE_PY, 'out': one[0]}, 'two': {'use': TWO_PY, 'out': two[0]},
    'counts': counts, 'copies': copies,
    'q1': {'made': MADE, 'calls': CALLS},
    'q2': {'use': OPEN_PY, 'held': held},
    'q3': {'names': [name for name, how in HIDDEN], 'asked': ASKED, 'said': answers, 'made': [how for name, how in MADE], 'java': REFUSED_JV},
    'q4': {'line': line_with(py['Ride'], 'super().__init__(label)'), 'call': CALL_PY.strip(), 'use': NO_CALL_USE},
    'q5': {'line': line_with(py['Claw'], 'self.get_coins()'), 'py': NAMED_PY[1].strip(), 'jv': NAMED_JV[1].strip(), 'use': NAMED_USE, 'longer': LONGER, 'java_says': JAVA_SAYS},
    'q6': {'py': 'self._coins', 'jv': 'protected int coins', 'set_py': SET_PY, 'set_jv': SET_JV},
    'q7': {'claw': BOOK['claw'], 'pony': BOOK['pony']},
    'q8': {'py': NIGHT_PY, 'use': NIGHT_USE, 'jv_call': NIGHT_JV[2].strip(), 'jv_press': NIGHT_JV[7].strip()},
    'q9': {'jv': PHONE_JV, 'lines': phone_lines},
    'q10': {'py': JUKE_PY[0], 'made': f'Jukebox("{JUKE[0]}", "{JUKE[1]}", {JUKE[2]})', 'tune': JUKE[1], 'minutes': JUKE[2] // 60},
    'q11': {'ting': TING_PY, 'use': QUIZ_PY, 'quiz': QUIZ, 'lines': ting_lines, 'jv': TING_NOTE, 'private': PRIVATE_WORDS},
    'q12': {'py': TIN_PY[0], 'made': 'FlagTin("T1")', 'coins': TIN_COINS},
    'q13': {'diagram': names_diagram},
    'q14': {'diagram': toy_diagram, 'toy': TOY},
    'd1': {'made': MADE_PY},
    'd2': {'diagram': chair_diagram, 'chair': CHAIR},
    'd7': {'simula': SIMULA},
}
if JAVA:
    out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
    print('flat B3.2.1: the family, the changed lines and the small classes run the same in Python and Java; wrote', out_file.name)
else:
    print('flat B3.2.1: the Python agrees with its checks. Java was not run, so', out_file.name, 'was left as it was.')
