# Runs the printed listings of flat B3.2.3 (abstraction and abstract classes) and writes what its pages print.
#
#   python3 books/code/make_b3_0203_data.py            runs Python and Java
#   python3 books/code/make_b3_0203_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-0203.json: the abstract class Machine as the pages print it in both languages, the
# lines that mark it, the diagram of the family read off the Java, the worked run with what each language says, and
# what the questions show: the statements of questions 1, 4, 5 and 10, the methods that each kind writes itself, the
# apprentice's sticker machine, four messages of the Java compiler, the Python lines of the money boxes and their
# class diagram, and the interface of the torch.
# The classes of the level are kept in b3_02_classes.py and are imported from there, so no page retypes them.
# Every listing that a page prints is run here, in both languages where the page prints both.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import json
import pathlib
import re
import sys

import uml_model as um
from b3_02_classes import HEAD_PY, JV, PY, java_classes_of, java_listing, python_listing, python_program, swap
from run_java import classes_refuse, run_classes
from run_python import python_until, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-0203.json'
JAVA = '--no-java' not in sys.argv
NAMES = ['Machine', 'Ride', 'Claw', 'Chair']
KINDS = NAMES[1:]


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


abstract_py = python_program('abstract', NAMES)             # with the line that brings ABC and abstractmethod
abstract_jv = java_classes_of('abstract', *NAMES)
plain_py = python_program('family', NAMES)                  # the parent of flats B3.2.1 and B3.2.2
plain_jv = java_classes_of('family', *NAMES)

# ---------- the first worked example: the class, in both languages ----------
machine_py = HEAD_PY['abstract'] + PY['abstract']['Machine']
machine_jv = JV['abstract']['Machine']
HEAD = {'py': 'class Machine(ABC):', 'jv': 'abstract class Machine {'}
LEFT = {'py': '    @abstractmethod', 'jv': '    public abstract String press();'}
tags_py = {str(line_with(machine_py, HEAD['py'])): 1, str(line_with(machine_py, LEFT['py'])): 2}
tags_jv = {str(line_with(machine_jv, HEAD['jv'])): 1, str(line_with(machine_jv, LEFT['jv'])): 2}
at = line_with(machine_py, LEFT['py'])
assert machine_py[at:at + 2] == ['    def press(self):', '        pass'], 'the method that Python leaves to the children: a head and pass'
marks_py = [line_with(machine_py, HEAD['py']), at, at + 1, at + 2]
marks_jv = [line_with(machine_jv, HEAD['jv']), line_with(machine_jv, LEFT['jv'])]
# the page says that nothing else changed: the attributes, the constructor and the three other methods are the
# lines of the plain parent
same_py = [row for row in PY['abstract']['Machine'] if row in PY['family']['Machine']]
assert len(PY['abstract']['Machine']) - len(same_py) == 3 and len(PY['family']['Machine']) - len(same_py) == 2
same_jv = [row for row in machine_jv if row in JV['family']['Machine']]
assert len(machine_jv) - len(same_jv) == 2 and len(JV['family']['Machine']) - len(same_jv) == 4
# and nothing changes in the kinds: their lines are the lines of the flats before
assert all(PY['abstract'][name] == PY['family'][name] and JV['abstract'][name] == JV['family'][name] for name in KINDS)

# ---------- the family as a diagram: read off the Java, and the Python must be the same design ----------
python_design, java_design = um.python_classes(python_listing('abstract', *NAMES)), um.java_classes(java_listing('abstract', *NAMES))
assert um.differences_all(python_design, java_design) == [], um.differences_all(python_design, java_design)
assert um.missing_override(java_design) == []
boxes = {d['name']: um.box(d) for d in java_design}


def without_constructor(box):
    """A class box for a diagram that leaves the constructors out to keep its boxes small."""
    kept = [m for m in box['ops'] if not m['text'].startswith(box['name'] + '(')]
    assert len(kept) == len(box['ops']) - 1
    return {**box, 'ops': kept}


assert boxes['Machine']['abstract'] and [m['text'] for m in boxes['Machine']['ops'] if m.get('abstract')] == ['press() : String']
assert not any(boxes[name]['abstract'] for name in KINDS)
diagram = {'rows': um.rows(java_design), 'links': um.links(java_design),
           'boxes': {'Machine': without_constructor(boxes['Machine']), **{name: um.name_only(name) for name in KINDS}}}
assert all(link['kind'] == 'inherits' and link['to'] == 'Machine' for link in diagram['links']) and len(diagram['links']) == len(KINDS)

# ---------- the second worked example: six statements, before and after the change ----------
RUN_PY = ['claw = Claw("M2", 8)', 'claw.insert_coin()', 'print(claw.press())', 'plain = Machine("M0")', 'plain.insert_coin()', 'print(plain.press())']
RUN_JV = ['Claw claw = new Claw("M2", 8);', 'claw.insertCoin();', 'System.out.println(claw.press());', 'Machine plain = new Machine("M0");',
          'plain.insertCoin();', 'System.out.println(plain.press());']
before = both(plain_py, RUN_PY, plain_jv, RUN_JV)
shown, stop = python_until(abstract_py + [''] + RUN_PY)
STOP_PY = "TypeError: Can't instantiate abstract class Machine"       # the page prints this much of Python's message
REFUSAL_JV = 'Machine is abstract; cannot be instantiated'            # and this is javac's
assert stop is not None and stop.startswith(STOP_PY) and shown == before[:1] and len(before) == 2
if JAVA:
    assert classes_refuse(abstract_jv, text(RUN_JV)) == [REFUSAL_JV]
run_line = line_with(RUN_PY, 'Machine("M0")')
assert run_line == line_with(RUN_JV, 'new Machine("M0")'), 'the same line number in both languages'

# ---------- question 1: six statements on a chair and a plain machine ----------
Q1_PY = ['chair = Chair("M3", 5)', 'chair.insert_coin()', 'print(chair.get_coins())', 'plain = Machine("M0")', 'plain.insert_coin()',
         'print(plain.get_coins(), chair.get_coins())']
Q1_JV = ['Chair chair = new Chair("M3", 5);', 'chair.insertCoin();', 'System.out.println(chair.getCoins());', 'Machine plain = new Machine("M0");',
         'plain.insertCoin();', prints('plain.getCoins()', 'chair.getCoins()')]
both(plain_py, Q1_PY, plain_jv, Q1_JV)
assert python_until(abstract_py + [''] + Q1_PY)[1] is not None, 'the question says that both languages refuse one line'
if JAVA:
    assert classes_refuse(abstract_jv, text(Q1_JV)) != []
q1_line = line_with(Q1_PY, 'Machine("M0")')
assert q1_line == line_with(Q1_JV, 'new Machine("M0")')

# ---------- question 3: the round, and the methods that each kind writes itself ----------
MADE = {'Ride': 'Ride("M1", "Rasa Sayang", 60)', 'Claw': 'Claw("M2", 8)', 'Chair': 'Chair("M3", 5)'}
CALLS = ['insert_coin()', 'get_label()', 'press()']
ROUND_PY = ['row = [' + ', '.join(MADE[name] for name in KINDS) + ']', 'for m in row:', '    m.insert_coin()', '    print(m.get_label(), m.press())']
ROUND_JV = ['Machine[] row = {' + ', '.join('new ' + MADE[name] for name in KINDS) + '};', 'for (Machine m : row) {', '    m.insertCoin();',
            '    ' + prints('m.getLabel()', 'm.press()'), '}']
round_lines = both(abstract_py, ROUND_PY, abstract_jv, ROUND_JV)
assert len(round_lines) == len(KINDS) and round_lines == both(plain_py, ROUND_PY, plain_jv, ROUND_JV), 'the round of flat B3.2.2 prints the same lines with the abstract parent'
assert CALLS == re.findall(r'm\.(\w+\(\))', text(ROUND_PY)), 'the three calls of the round, in the order of the table'
writes = {name: [m for m in re.findall(r'    def (\w+)\(', text(PY['abstract'][name])) if m != '__init__'] for name in KINDS}
assert all('press' in own for own in writes.values()), 'every kind writes its own press()'

# ---------- question 4: the apprentice's sticker machine, which says nothing about its button ----------
STOCK = 40
STICKER_PY = ['class StickerMachine(Machine):', '    def __init__(self, label, stickers):', '        super().__init__(label)', '        self.__stickers = stickers']
STICKER_JV = ['class StickerMachine extends Machine {', '    private int stickers;', '', '    public StickerMachine(String label, int stickers) {', '        super(label);',
              '        this.stickers = stickers;', '    }', '}']
Q4_USE = ['print("class ready")', f'm = StickerMachine("M12", {STOCK})', 'print(m.press())']
sticker_py = HEAD_PY['abstract'] + PY['abstract']['Machine'] + [''] + STICKER_PY
assert python_until(sticker_py + [''] + Q4_USE)[1] is not None, 'the question says that the program stops'
# the two languages hold the same class: the same methods, under the names of each language
assert [um.camel(m) for m in re.findall(r'    def (\w+)\(', text(STICKER_PY)) if m != '__init__'] == re.findall(r'    public \w+ (\w+)\(', text(STICKER_JV))

# ---------- question 5: the gecko rubs out one mark ----------
Q5_USE = ['plain = Machine("M0")', 'plain.insert_coin()', 'print(plain.get_coins(), plain.press())']
GECKO = {'line': line_with(machine_py, HEAD['py']), 'was': HEAD['py'], 'now': 'class Machine:', 'mark': line_with(machine_py, LEFT['py']),
         'java_line': line_with(machine_jv, HEAD['jv'])}
gecko_py = swap(machine_py, GECKO['was'], GECKO['now'])
assert len(run_python(gecko_py + [''] + Q5_USE)) == 1, 'the question says that nothing stops'

# ---------- question 6: four messages of the Java compiler. The page asks which mistake gave which ----------
MESSAGES = ['StickerMachine is not abstract and does not override abstract method press() in Machine', 'missing method body, or declare abstract',
            'Machine is abstract; cannot be instantiated', 'abstract methods cannot have a body']
LEFT_JV = LEFT['jv'].strip()
tries = [(machine_jv, 'Machine plain = new Machine("M0");'),
         (swap(machine_jv, LEFT_JV, 'public abstract String press() {\n        return "nothing";\n    }'), ''),
         (machine_jv + [''] + STICKER_JV, ''),
         (swap(machine_jv, LEFT_JV, 'public String press();'), '')]
if JAVA:
    said = []
    for classes, use in tries:
        heard = classes_refuse([text(classes)], use)
        assert len(heard) == 1, heard
        said += heard
    assert sorted(said) == sorted(MESSAGES), said

# ---------- question 7: the numbers that the page gives for the sticker machine's button ----------
BUTTON = {'stock': STOCK, 'none': 'no coin', 'word': 'sticker'}
assert any(f'"{BUTTON["none"]}"' in row for row in PY['abstract']['Chair']), 'the words of the other kinds for a press that is not paid'

# ---------- question 8: money boxes. The page prints these Python lines, and asks for the Java ----------
MONEYBOX_PY = ['class MoneyBox(ABC):', '    def __init__(self):', '        self.__coins = 0', '', '    def drop(self):', '        self.__coins += 1', '',
               '    def get_coins(self):', '        return self.__coins', '', '    def take(self, n):', '        self.__coins -= n', '',
               '    @abstractmethod', '    def open(self):', '        pass']
PIG_PY = ['class Pig(MoneyBox):', '    def open(self):', '        n = self.get_coins()', '        self.take(n)', '        return n']
boxes_py = HEAD_PY['abstract'] + MONEYBOX_PY + [''] + PIG_PY
assert len(run_python(boxes_py + ['', 'pig = Pig()', 'pig.drop()', 'pig.drop()', 'pig.drop()', 'print(pig.get_coins(), pig.open(), pig.get_coins())'])) == 1
assert python_until(boxes_py + ['', 'box = MoneyBox()'])[1] is not None
Q8_ROWS = [[MONEYBOX_PY[0]], [row.strip() for row in MONEYBOX_PY[13:16]], [PIG_PY[0]], [PIG_PY[1].strip()]]
assert Q8_ROWS[1] == ['@abstractmethod', 'def open(self):', 'pass']

# ---------- question 10: a torch has a button and is no machine ----------
TORCH_PY = ['class Torch:', '    def press(self):', '        return "light"']
THINGS_PY = ['things = [Claw("M2", 8), Torch()]', 'for t in things:', '    print(t.press())']
PRESSABLE_JV = ['interface Pressable {', '    String press();', '}']
TORCH_JV = ['class Torch implements Pressable {', '    @Override', '    public String press() {', '        return "light";', '    }', '}']
MACHINE_KEEPS = 'abstract class Machine implements Pressable {'
THINGS_JV = ['Pressable[] things = {new Claw("M2", 8), new Torch()};', 'for (Pressable t : things) {', '    System.out.println(t.press());', '}']
REFUSED = 'things[0].getCoins()'
with_torch_jv = [text(PRESSABLE_JV), text(swap(machine_jv, HEAD['jv'], MACHINE_KEEPS)), text(JV['abstract']['Claw']), text(TORCH_JV)]
things = both(HEAD_PY['abstract'] + python_listing('abstract', 'Machine', 'Claw') + [''] + TORCH_PY, THINGS_PY, with_torch_jv, THINGS_JV)
assert len(things) == 2
if JAVA:                                                     # the page says that Java refuses this call
    assert classes_refuse(with_torch_jv, THINGS_JV[0] + '\nSystem.out.println(' + REFUSED + ');') != []

# ---------- question 11: the class diagram of the money boxes ----------
# The box of MoneyBox is written out here, because the Java of the class is an answer of question 8. The file that
# is kept out of this repository reads the same box off that Java.
MONEYBOX_BOX = {'name': 'MoneyBox', 'abstract': True, 'attrs': [{'sign': '-', 'text': 'coins : int', 'static': False}],
                'ops': [{'sign': '+', 'text': 'drop() : void', 'static': False}, {'sign': '+', 'text': 'getCoins() : int', 'static': False},
                        {'sign': '+', 'text': 'take(n : int) : void', 'static': False}, {'sign': '+', 'text': 'open() : int', 'static': False, 'abstract': True}]}
BOX_KINDS = ['Tabung', 'Pig', 'Tin']
in_python = [m for m in re.findall(r'    def (\w+)\(', text(MONEYBOX_PY)) if m != '__init__']
assert [um.camel(m) for m in in_python] == [m['text'].split('(')[0] for m in MONEYBOX_BOX['ops']], 'the box has the methods of the Python class'
box_diagram = {'rows': [['MoneyBox'], BOX_KINDS], 'boxes': {'MoneyBox': MONEYBOX_BOX, **{name: um.name_only(name) for name in BOX_KINDS}},
               'links': [{'kind': 'inherits', 'from': name, 'to': 'MoneyBox'} for name in BOX_KINDS]}

out = {
    'py_machine': machine_py, 'jv_machine': machine_jv, 'tags_py': tags_py, 'tags_jv': tags_jv, 'marks_py': marks_py, 'marks_jv': marks_jv,
    'diagram': diagram,
    'run': {'py': RUN_PY, 'jv': RUN_JV, 'out': shown, 'before': before, 'line': run_line, 'stop': STOP_PY, 'refusal': REFUSAL_JV},
    'q1': {'py': Q1_PY, 'line': q1_line, 'jv_line': Q1_JV[q1_line - 1]},
    'q3': {'calls': CALLS, 'kinds': KINDS, 'writes': writes, 'made': MADE},
    'q4': {'py': STICKER_PY, 'use': Q4_USE, 'start': len(STICKER_PY) + 2, 'stock': STOCK},
    'q5': {'use': Q5_USE, 'gecko': GECKO},
    'q6': {'messages': MESSAGES},
    'q7': BUTTON,
    'q8': {'rows': Q8_ROWS},
    'q10': {'torch': TORCH_PY, 'use': THINGS_PY, 'out': things, 'pressable': PRESSABLE_JV, 'keeps': [MACHINE_KEEPS, TORCH_JV[0]], 'list': THINGS_JV[0], 'refused': REFUSED},
    'q11': {'diagram': box_diagram},
}
if JAVA:
    out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
    print('flat B3.2.3: the abstract class, the worked run, the changed lines and the small classes run in Python and Java; wrote', out_file.name)
else:
    print('flat B3.2.3: the Python agrees with its checks. Java was not run, so', out_file.name, 'was left as it was.')
