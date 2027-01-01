# Runs the printed listings of flat B3.2.4 (composition and aggregation) and writes what its pages print.
#
#   python3 books/code/make_b3_0204_data.py            runs Python and Java
#   python3 books/code/make_b3_0204_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-0204.json: the classes CoinBox, Machine and Row as the pages print them, the lines
# that Java writes in another way, the two worked runs, the diagram of the row, and what the questions show: the
# statements of the week, of the claw in two rows, of the gecko and of the swapped box, the small classes of the
# chatterbox, the kolam, the key ring, the spectacles and the pencil case with their class boxes.
# The classes of the level are kept in b3_02_classes.py and are imported from there, so no page retypes them.
# Every listing of a question is run here in both languages, and the two must print the same lines.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import itertools
import json
import pathlib
import re
import sys

import uml_model as um
from b3_02_classes import HEAD_PY, JAVA_IMPORTS, JV, PY, java_listing, python_listing, swap
from run_java import classes_refuse, run_classes
from run_python import python_until, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-0204.json'
JAVA = '--no-java' not in sys.argv
STAGE = 'parts'
NAMES = ['CoinBox', 'Machine', 'Ride', 'Claw', 'Row']


def text(lines):
    return '\n'.join(lines)


def line_with(lines, mark):
    """The number of the one line of a listing that holds a mark, counted from 1."""
    found = [i + 1 for i, row in enumerate(lines) if mark in row]
    assert len(found) == 1, (mark, found)
    return found[0]


# what Java writes for a statement that the rules below cannot turn round
JAVA_FOR = {'mine = row.get_machines()': 'ArrayList<Machine> mine = row.getMachines();'}


def jx(expression):
    """A Python expression of this flat as Java writes it: the methods in camel case, and `new` before a class."""
    expression = re.sub(r'\.([a-z_]+)\(', lambda m: '.' + um.camel(m.group(1)) + '(', expression)
    return re.sub(r'(?<![\w.])([A-Z]\w*)\(', r'new \1(', expression)


def java(statement):
    """One printed Python statement of this flat, as Java writes it."""
    if statement in JAVA_FOR:
        return JAVA_FOR[statement]
    gone = re.fullmatch(r'del (\w+)', statement)
    if gone:
        return gone.group(1) + ' = null;'
    made = re.fullmatch(r'(\w+) = ([A-Z]\w*)\((.*)\)', statement)
    if made:
        return f'{made.group(2)} {made.group(1)} = new {made.group(2)}({made.group(3)});'
    shown = re.fullmatch(r'print\((.*)\)', statement)
    if shown:
        parts, depth, piece = [], 0, ''
        for ch in shown.group(1):                         # split at the commas that are not inside brackets
            depth += ch == '('
            depth -= ch == ')'
            if ch == ',' and depth == 0:
                parts.append(piece.strip())
                piece = ''
            else:
                piece += ch
        parts.append(piece.strip())
        return 'System.out.println(' + ' + " " + '.join(jx(x) for x in parts) + ');'
    if re.fullmatch(r'\w+\.\w+\(.*\)', statement):
        return jx(statement) + ';'
    raise ValueError('no Java for ' + statement)


def both(python, use, java_classes):
    """Runs classes with the same statements in both languages. Both must run to their end and print the same lines."""
    in_python = run_python(python + [''] + use)
    if JAVA:
        in_java = run_classes(java_classes, text([java(s) for s in use]), imports=JAVA_IMPORTS)
        assert in_python == in_java, (use, in_python, in_java)
    return in_python


def program(changed_py=None, changed_jv=None, names=NAMES):
    """The classes of the stage as two programs, with some classes swapped for a changed one: name -> its lines."""
    in_python = list(HEAD_PY[STAGE])
    for name in names:
        in_python += (changed_py or {}).get(name, PY[STAGE][name]) + ['']
    return in_python[:-1], [text((changed_jv or {}).get(name, JV[STAGE][name])) for name in names]


def with_method(lines, method, language):
    """A class with one more method at its end."""
    if language == 'python':
        return lines + [''] + method
    assert lines[-1] == '}'
    return lines[:-1] + [''] + method + ['}']


def designs(python_lines, java_lines):
    """The classes of a listing as a design, read off the Java. The Python must be the same design."""
    in_python, in_java = um.python_classes(python_lines), um.java_classes(java_lines)
    assert um.differences_all(in_python, in_java) == [], um.differences_all(in_python, in_java)
    return in_java


def has(java_design):
    """The has-a relations of a listing: (whole, attribute) -> what the code shows about it."""
    return {(r['from'], r['attr']): r for r in um.relations(java_design) if r['kind'] == 'has'}


py = {name: PY[STAGE][name] for name in ('CoinBox', 'Machine', 'Row')}
jv = {name: JV[STAGE][name] for name in ('CoinBox', 'Machine', 'Row')}
stage_py, stage_jv = program()

# ---------- the stage as a design: a box made inside every machine, machines handed to a row ----------
stage = designs(python_listing(STAGE, *NAMES), java_listing(STAGE, *NAMES))
held = has(stage)
assert set(held) == {('Machine', 'box'), ('Row', 'machines')}
assert held[('Machine', 'box')]['made_inside'] and not held[('Machine', 'box')]['handed_in'] and not held[('Machine', 'box')]['many']
assert held[('Row', 'machines')]['handed_in'] and not held[('Row', 'machines')]['made_inside'] and held[('Row', 'machines')]['many']
for d in stage:
    assert all(m['sign'] == '-' for m in um.box(d)['attrs']), 'every attribute of the stage is private'
    assert all(m['sign'] == '+' for m in um.box(d)['ops']), 'every method of the stage is public'
# no method of Machine hands its box out, and none takes one in
machine = next(d for d in stage if d['name'] == 'Machine')
assert not any('CoinBox' in m['text'] for m in um.box(machine)['ops'])
diagram = {
    'rows': [['Row', 'Machine', 'CoinBox'], ['Ride', 'Claw']],
    'boxes': {'Row': um.name_only('Row'), 'Machine': um.name_only('Machine', abstract=True), 'CoinBox': um.name_only('CoinBox'),
              'Ride': um.name_only('Ride'), 'Claw': um.name_only('Claw')},
    'links': [{'kind': 'aggregation', 'from': 'Row', 'to': 'Machine', 'mult': ['0..1', '0..*']},
              {'kind': 'composition', 'from': 'Machine', 'to': 'CoinBox', 'mult': ['1', '1']},
              {'kind': 'inherits', 'from': 'Ride', 'to': 'Machine'}, {'kind': 'inherits', 'from': 'Claw', 'to': 'Machine'}],
}
assert {(link['from'], link['to']) for link in diagram['links']} == {(r['from'], r['to']) for r in um.relations(stage)}

# ---------- the worked examples ----------
# the three places of Machine that this flat changed: one line that makes the box, one that drops a coin, and collect()
changed = {'makes': line_with(py['Machine'], 'self.__box = CoinBox()'), 'drops': line_with(py['Machine'], 'self.__box.drop()'),
           'collect': line_with(py['Machine'], 'def collect(self):')}
assert py['Machine'][changed['collect']] == '        return self.__box.empty()' and changed['collect'] + 1 == len(py['Machine'])
before = PY['abstract']['Machine']
assert [row for row in py['Machine'] if row not in before] == ['        self.__box = CoinBox()', '        self.__box.drop()', '    def collect(self):',
                                                                 '        return self.__box.empty()']
head = line_with(py['Machine'], 'def __init__(self, label):')
coin = line_with(py['Machine'], 'def insert_coin(self):')
machine_parts = [{'start': head, 'lines': py['Machine'][head - 1:changed['makes']]},
                 {'start': coin, 'lines': py['Machine'][coin - 1:changed['drops']]},
                 {'start': changed['collect'], 'lines': py['Machine'][changed['collect'] - 1:]}]
tags = {str(changed['makes']): 1, str(changed['drops']): 2, str(changed['collect']): 3}
# what Java writes in another way: every line must stand in the Java of the level
IN_JAVA = [['self.__box = CoinBox()', 'private CoinBox box = new CoinBox();', 'Machine'],
           ['self.__machines = []', 'private ArrayList<Machine> machines = new ArrayList<>();', 'Row'],
           ['self.__machines.append(machine)', 'machines.add(machine);', 'Row'],
           ['for m in self.__machines:', 'for (Machine m : machines) {', 'Row']]
for in_python, in_java, name in IN_JAVA:
    assert sum(in_python in row for row in py[name]) == 1, in_python
    assert sum(in_java in row for row in jv[name]) == 1, in_java
# in Java the box is made where the attribute is declared, and in Python inside the constructor
assert line_with(jv['Machine'], 'private CoinBox box = new CoinBox();') < line_with(jv['Machine'], 'public Machine(String label) {')

ONE = ['claw = Claw("M2", 8)', 'claw.insert_coin()', 'claw.insert_coin()', 'claw.insert_coin()', 'print(claw.collect(), claw.collect(), claw.get_coins())']
one = both(stage_py, ONE, stage_jv)
SETUP = ['rocket = Ride("M1", "Rasa Sayang", 60)', 'claw = Claw("M2", 8)', 'row = Row()', 'row.add(rocket)', 'row.add(claw)',
         'rocket.insert_coin()', 'rocket.insert_coin()', 'claw.insert_coin()']
TWO = SETUP + ['print(row.size(), row.collect(), row.collect())', 'print(rocket.get_coins(), claw.get_coins())', 'print(claw.press())']
two = both(stage_py, TWO, stage_jv)
assert len(one) == 1 and len(two) == 3
row_tags = {str(line_with(py['Row'], 'self.__machines.append(machine)')): 4, str(line_with(py['Row'], 'total += m.collect()')): 5}

# ---------- question 2: the week ----------
# the page tells the set-up in words (the first eight statements of the worked run) and prints the statements of the week
WEEK = ['other = Row()', 'row.remove(rocket)', 'other.add(rocket)', 'print(row.size(), other.size())', 'print(row.collect(), other.collect())',
        'row.remove(claw)', 'print(row.size(), row.collect())', 'print(claw.get_coins(), claw.collect())']
week = both(stage_py, SETUP + WEEK, stage_jv)
assert len(week) == 4 and all(len(row.split()) == 2 for row in week)
week_lines = {'moves': [line_with(WEEK, 'row.remove(rocket)'), line_with(WEEK, 'other.add(rocket)')], 'goes': line_with(WEEK, 'row.remove(claw)'),
              'prints': [i + 1 for i, row in enumerate(WEEK) if row.startswith('print(')]}

# ---------- question 3: one claw in two rows, and a row that goes ----------
SHARED = ['claw = Claw("M2", 8)', 'row = Row()', 'other = Row()', 'row.add(claw)', 'other.add(claw)', 'claw.insert_coin()',
          'print(row.size(), other.size())', 'print(row.collect(), other.collect())', 'del row', 'print(other.size(), claw.press())']
shared = both(stage_py, SHARED, stage_jv)
assert len(shared) == 3
# after del, Python no longer knows the name; the claw is still there under its own name
printed, stop = python_until(stage_py + [''] + SHARED + ['print(row.size())'])
assert printed == shared and stop is not None and 'NameError' in stop

# ---------- question 4: a getter that hands out the row's own list ----------
GETTER_PY = ['    def get_machines(self):', '        return self.__machines']
GETTER_JV = ['    public ArrayList<Machine> getMachines() {', '        return machines;', '    }']
leak_py, leak_jv = program({'Row': with_method(py['Row'], GETTER_PY, 'python')}, {'Row': with_method(jv['Row'], GETTER_JV, 'java')})
STAND = SETUP[:5]                # the rocket and the claw are made and stand in the row
assert STAND[-1] == 'row.add(claw)'
GECKO = ['mine = row.get_machines()', 'mine.clear()', 'print(row.size(), claw.get_label())']
gecko = both(leak_py, STAND + GECKO, leak_jv)
assert len(gecko) == 1
gecko_lines = {'takes': line_with(GECKO, 'mine = row.get_machines()'), 'clears': line_with(GECKO, 'mine.clear()')}

# ---------- question 5: a box that is handed in ----------
SETTER_PY = ['    def set_box(self, box):', '        self.__box = box']
SETTER_JV = ['    public void setBox(CoinBox box) {', '        this.box = box;', '    }']
swap_py, swap_jv = program({'Machine': with_method(py['Machine'], SETTER_PY, 'python')}, {'Machine': with_method(jv['Machine'], SETTER_JV, 'java')})
MADE = SETUP[:2]                 # the rocket and the claw are made
SPARE = ['spare = CoinBox()', 'rocket.set_box(spare)', 'claw.set_box(spare)', 'rocket.insert_coin()', 'claw.insert_coin()',
         'print(rocket.collect(), claw.collect())']
spare = both(swap_py, MADE + SPARE, swap_jv)
assert len(spare) == 1
handed = has(designs(text(swap_py[len(HEAD_PY[STAGE]):]).split('\n'), text(swap_jv).split('\n')))[('Machine', 'box')]
assert handed['handed_in'] and handed['made_inside'], 'with the setter the box is made inside and can also be handed in'
spare_lines = [line_with(SPARE, 'rocket.set_box(spare)'), line_with(SPARE, 'claw.set_box(spare)')]

# ---------- question 6: Machine as a child of CoinBox ----------
child_py = swap(swap(swap(swap(py['Machine'], 'class Machine(ABC):', 'class Machine(CoinBox, ABC):'),
                          '        self.__coins = 0\n        self.__box = CoinBox()', '        super().__init__()\n        self.__coins = 0'),
                     '        self.__box.drop()', '        self.drop()'), '        return self.__box.empty()', '        return self.empty()')
child_jv = swap(swap(swap(swap(jv['Machine'], 'abstract class Machine {', 'abstract class Machine extends CoinBox {'),
                          '    private CoinBox box = new CoinBox();\n', ''), '        box.drop();', '        drop();'), '        return box.empty();', '        return empty();')
kind_py, kind_jv = program({'Machine': child_py}, {'Machine': child_jv})
assert both(kind_py, ONE, kind_jv) == one, 'as a child of CoinBox, a machine still counts and collects as before'
DROPS = ['claw = Claw("M2", 8)', 'claw.drop()', 'claw.drop()', 'claw.drop()', 'print(claw.get_coins(), claw.collect())']
assert len(both(kind_py, DROPS, kind_jv)) == 1
# with has-a, the same statements stop: a claw has no drop() to call
printed, stop = python_until(stage_py + [''] + DROPS)
assert printed == [] and 'AttributeError' in stop
if JAVA:
    assert any('cannot find symbol' in said for said in classes_refuse(stage_jv, text([java(s) for s in DROPS]), imports=JAVA_IMPORTS))

# ---------- question 7: a paper chatterbox ----------
FLAPS = 8
UNWRITTEN = 'ask again'
FLAP_PY = ['class Flap:', '    def __init__(self):', f'        self.__fortune = "{UNWRITTEN}"', '', '    def write(self, fortune):', '        self.__fortune = fortune', '',
           '    def lift(self):', '        return self.__fortune']
FLAP_JV = ['class Flap {', f'    private String fortune = "{UNWRITTEN}";', '', '    public Flap() {', '    }', '', '    public void write(String fortune) {',
           '        this.fortune = fortune;', '    }', '', '    public String lift() {', '        return fortune;', '    }', '}']
CHATTERBOX_PY = ['class Chatterbox:', '    def __init__(self):', '        self.__flaps = []', f'        for i in range({FLAPS}):', '            self.__flaps.append(Flap())', '',
                 '    def write(self, number, fortune):', '        self.__flaps[number - 1].write(fortune)', '', '    def lift(self, number):',
                 '        return self.__flaps[number - 1].lift()']
CHATTERBOX_JV = ['class Chatterbox {', '    private ArrayList<Flap> flaps = new ArrayList<>();', '', '    public Chatterbox() {', f'        for (int i = 0; i < {FLAPS}; i++) {{',
                 '            flaps.add(new Flap());', '        }', '    }', '', '    public void write(int number, String fortune) {', '        flaps.get(number - 1).write(fortune);',
                 '    }', '', '    public String lift(int number) {', '        return flaps.get(number - 1).lift();', '    }', '}']
toy_design = designs(FLAP_PY + [''] + CHATTERBOX_PY, FLAP_JV + [''] + CHATTERBOX_JV)
flaps = has(toy_design)[('Chatterbox', 'flaps')]
assert flaps['many'] and flaps['made_inside'] and not flaps['handed_in']
FORTUNE = 'Your bus comes at once.'
TOY = ['toy = Chatterbox()', f'toy.write(3, "{FORTUNE}")', 'print(toy.lift(3))', f'print(toy.lift({FLAPS}))']
toy = both(FLAP_PY + [''] + CHATTERBOX_PY, TOY, [text(FLAP_JV), text(CHATTERBOX_JV)])
assert toy == [FORTUNE, UNWRITTEN]
toy_boxes = {d['name']: um.box(d) for d in toy_design}
# the learner draws the line, its diamond and its two numbers: the data gives the two boxes and no line
toy_diagram = {'rows': [['Chatterbox', 'Flap']], 'boxes': toy_boxes, 'links': [{'kind': 'association', 'from': 'Chatterbox', 'to': 'Flap', 'draw': 'none'}]}
toy_lines = {'loop': line_with(CHATTERBOX_PY, 'for i in range('), 'makes': line_with(CHATTERBOX_PY, 'self.__flaps.append(Flap())')}

# ---------- question 8: a kolam and its oil lamps ----------
LAMP_PY = ['class Lamp:', '    def __init__(self):', '        self.__lit = False', '', '    def light(self):', '        self.__lit = True', '', '    def is_lit(self):',
           '        return self.__lit']
LAMP_JV = ['class Lamp {', '    private boolean lit = false;', '', '    public Lamp() {', '    }', '', '    public void light() {', '        lit = true;', '    }', '',
           '    public boolean isLit() {', '        return lit;', '    }', '}']
KOLAM_PY = ['class Kolam:', '    def __init__(self):', '        self.__lamps = []', '', '    def place(self, lamp):', '        self.__lamps.append(lamp)', '',
            '    def lit(self):', '        count = 0', '        for lamp in self.__lamps:', '            if lamp.is_lit():', '                count += 1', '        return count']
KOLAM_JV = ['class Kolam {', '    private ArrayList<Lamp> lamps = new ArrayList<>();', '', '    public Kolam() {', '    }', '', '    public void place(Lamp lamp) {',
            '        lamps.add(lamp);', '    }', '', '    public int lit() {', '        int count = 0;', '        for (Lamp lamp : lamps) {', '            if (lamp.isLit()) {',
            '                count++;', '            }', '        }', '        return count;', '    }', '}']
kolam_design = designs(LAMP_PY + [''] + KOLAM_PY, LAMP_JV + [''] + KOLAM_JV)
lamps = has(kolam_design)[('Kolam', 'lamps')]
assert lamps['many'] and lamps['handed_in'] and not lamps['made_inside']
# The page prints three steps and what the kolam answers after each. Two of the three lamps stand on the kolam, and
# flour hides which. The log must fit one pair of lamps and no other: every pair is run here, in both languages.
LAMPS = ['a', 'b', 'c']
STEPS = ['b.light()', 'a.light()', 'c.light()']
GIVES = [0, 1, 2]
fitting = 0
for pair in itertools.combinations(LAMPS, 2):
    use = [f'{name} = Lamp()' for name in LAMPS] + ['door = Kolam()'] + [f'door.place({name})' for name in pair]
    for step in STEPS:
        use += [step, 'print(door.lit())']
    log = both(LAMP_PY + [''] + KOLAM_PY, use, [text(LAMP_JV), text(KOLAM_JV)])
    fitting += [int(x) for x in log] == GIVES
assert fitting == 1, 'the printed log fits exactly one pair of lamps'

# ---------- question 9: the technician's key ring ----------
KEY_PY = ['class Key:', '    def __init__(self, label):', '        self.__label = label', '', '    def get_label(self):', '        return self.__label']
KEY_JV = ['class Key {', '    private String label;', '', '    public Key(String label) {', '        this.label = label;', '    }', '', '    public String getLabel() {',
          '        return label;', '    }', '}']
RING_PY = ['class KeyRing:', '    def __init__(self):', '        self.__keys = []', '', '    def add(self, key):', '        self.__keys.append(key)', '',
           '    def remove(self, key):', '        self.__keys.remove(key)', '', '    def size(self):', '        return len(self.__keys)']
RING_JV = ['class KeyRing {', '    private ArrayList<Key> keys = new ArrayList<>();', '', '    public KeyRing() {', '    }', '', '    public void add(Key key) {',
           '        keys.add(key);', '    }', '', '    public void remove(Key key) {', '        keys.remove(key);', '    }', '', '    public int size() {',
           '        return keys.size();', '    }', '}']
ring_design = designs(KEY_PY + [''] + RING_PY, KEY_JV + [''] + RING_JV)
keys = has(ring_design)[('KeyRing', 'keys')]
assert keys['handed_in'] and not keys['made_inside']
# a key ring is written like a row: the same three methods with the same lines, for keys in place of machines
same = lambda lines: [row.replace('machines', 'keys').replace('machine', 'key').replace('Machine', 'Key') for row in lines]
assert same(py['Row'][:12]) == [row.replace('KeyRing', 'Row') for row in RING_PY]
both(KEY_PY + [''] + RING_PY, ['ring = KeyRing()', 'key = Key("M2")', 'ring.add(key)', 'print(ring.size(), key.get_label())'], [text(KEY_JV), text(RING_JV)])

# ---------- question 10: spectacles ----------
LENS_PY = ['class Lens:', '    def __init__(self, power):', '        self.__power = power', '', '    def get_power(self):', '        return self.__power']
LENS_JV = ['class Lens {', '    private int power;', '', '    public Lens(int power) {', '        this.power = power;', '    }', '', '    public int getPower() {',
           '        return power;', '    }', '}']
FRAME_PY = ['class Frame:', '    def __init__(self, colour):', '        self.__colour = colour', '', '    def get_colour(self):', '        return self.__colour']
FRAME_JV = ['class Frame {', '    private String colour;', '', '    public Frame(String colour) {', '        this.colour = colour;', '    }', '', '    public String getColour() {',
            '        return colour;', '    }', '}']
SPECS_PY = ['class Spectacles:', '    def __init__(self, colour, left, right):', '        self.__frame = Frame(colour)', '        self.__left = Lens(left)',
            '        self.__right = Lens(right)', '', '    def get_colour(self):', '        return self.__frame.get_colour()', '', '    def get_powers(self):',
            '        return str(self.__left.get_power()) + " " + str(self.__right.get_power())']
SPECS_JV = ['class Spectacles {', '    private Frame frame;', '    private Lens left;', '    private Lens right;', '', '    public Spectacles(String colour, int left, int right) {',
            '        frame = new Frame(colour);', '        this.left = new Lens(left);', '        this.right = new Lens(right);', '    }', '', '    public String getColour() {',
            '        return frame.getColour();', '    }', '', '    public String getPowers() {', '        return left.getPower() + " " + right.getPower();', '    }', '}']
specs_py = LENS_PY + [''] + FRAME_PY + [''] + SPECS_PY
specs_jv = [text(LENS_JV), text(FRAME_JV), text(SPECS_JV)]
specs_design = designs(specs_py, LENS_JV + [''] + FRAME_JV + [''] + SPECS_JV)
parts = has(specs_design)
assert set(parts) == {('Spectacles', 'frame'), ('Spectacles', 'left'), ('Spectacles', 'right')}
assert all(p['made_inside'] and not p['handed_in'] and not p['many'] for p in parts.values())
PAIR = {'colour': 'black', 'left': 350, 'right': 400}
FIRST = [f'first = Spectacles("{PAIR["colour"]}", {PAIR["left"]}, {PAIR["right"]})', 'print(first.get_colour(), first.get_powers())']
assert both(specs_py, FIRST, specs_jv) == [f'{PAIR["colour"]} {PAIR["left"]} {PAIR["right"]}']
# the optician's first design: the pair makes its frame and its two lenses, so both lines carry a filled diamond
specs_diagram = {'rows': [['Frame', 'Spectacles', 'Lens']],
                 'boxes': {name: um.name_only(name) for name in ('Frame', 'Spectacles', 'Lens')},
                 'links': [{'kind': 'composition', 'from': 'Spectacles', 'to': 'Frame', 'mult': ['1', '1']},
                           {'kind': 'composition', 'from': 'Spectacles', 'to': 'Lens', 'mult': ['1', '2']}]}
specs_head = line_with(SPECS_PY, 'def __init__(self, colour, left, right):')
LATER = {'left': 400, 'right': 450}
# one customer, two pairs: the page prints these statements for the design that the learner writes. The first design cannot take them.
VISITS = [f'frame = Frame("{PAIR["colour"]}")', f'first = Spectacles(frame, {PAIR["left"]}, {PAIR["right"]})',
          f'today = Spectacles(frame, {LATER["left"]}, {LATER["right"]})']
if JAVA:
    assert any('incompatible types' in said for said in classes_refuse(specs_jv, text([java(row) for row in VISITS]), imports=JAVA_IMPORTS)), \
        'Java does not let the first design take a frame'

# ---------- question 11: a pencil case ----------
COMPARTMENTS = 3
PENCIL_PY = ['class Pencil:', '    def __init__(self, owner):', '        self.__owner = owner', '', '    def get_owner(self):', '        return self.__owner']
PENCIL_JV = ['class Pencil {', '    private String owner;', '', '    public Pencil(String owner) {', '        this.owner = owner;', '    }', '', '    public String getOwner() {',
             '        return owner;', '    }', '}']
COMPARTMENT_PY = ['class Compartment:', '    def __init__(self):', '        self.__pencils = []', '', '    def put(self, pencil):', '        self.__pencils.append(pencil)', '',
                  '    def take(self, pencil):', '        self.__pencils.remove(pencil)', '', '    def count(self):', '        return len(self.__pencils)']
COMPARTMENT_JV = ['class Compartment {', '    private ArrayList<Pencil> pencils = new ArrayList<>();', '', '    public Compartment() {', '    }', '',
                  '    public void put(Pencil pencil) {', '        pencils.add(pencil);', '    }', '', '    public void take(Pencil pencil) {', '        pencils.remove(pencil);',
                  '    }', '', '    public int count() {', '        return pencils.size();', '    }', '}']
case_design = designs(PENCIL_PY + [''] + COMPARTMENT_PY, PENCIL_JV + [''] + COMPARTMENT_JV)
both(PENCIL_PY + [''] + COMPARTMENT_PY, ['mine = Pencil("me")', 'lent = Pencil("a classmate")', 'pocket = Compartment()', 'pocket.put(mine)', 'pocket.put(lent)',
                                         'pocket.take(lent)', 'print(pocket.count(), lent.get_owner())'], [text(PENCIL_JV), text(COMPARTMENT_JV)])
case_boxes = {d['name']: um.box(d) for d in case_design}
# The class PencilCase is the learner's to write, so its code is not here. Its box is typed, in the form that the
# other two boxes are read off the code in, and the file that holds the answers checks it against the class.
member = lambda sign, words: {'sign': sign, 'text': words, 'static': False}
case_boxes['PencilCase'] = {'name': 'PencilCase', 'abstract': False, 'attrs': [member('-', 'compartments : ArrayList<Compartment>')],
                            'ops': [member('+', 'PencilCase()'), member('+', 'put(pencil : Pencil, number : int) : void'), member('+', 'count() : int')]}
assert set(case_boxes['Compartment']) == set(case_boxes['PencilCase'])
# the two lines are drawn without their ends: the learner draws a diamond at the right end of each
case_diagram = {'rows': [['PencilCase', 'Compartment', 'Pencil']], 'boxes': case_boxes,
                'links': [{'kind': 'association', 'from': 'PencilCase', 'to': 'Compartment', 'mult': ['1', str(COMPARTMENTS)]},
                          {'kind': 'association', 'from': 'Compartment', 'to': 'Pencil', 'mult': ['0..1', '0..*']}]}

# ---------- door 1: the objects after a run ----------
OPENED = SETUP + ['row.collect()', 'rocket.insert_coin()']
both(stage_py, OPENED + ['print(rocket.get_coins(), claw.get_coins())'], stage_jv)
# ---------- door 5: a claw that goes with coins inside ----------
SCRAP_COINS, SCRAP_BEFORE = 5, 2          # the coins of the week, and the coin after which the owner collected
SCRAPPED = (['claw = Claw("M2", 8)', 'row = Row()', 'row.add(claw)'] + ['claw.insert_coin()'] * SCRAP_BEFORE + ['row.collect()']
            + ['claw.insert_coin()'] * (SCRAP_COINS - SCRAP_BEFORE) + ['row.remove(claw)', 'del claw'])
both(stage_py, SCRAPPED + ['print(row.size())'], stage_jv)

out = {
    'py': py, 'machine_parts': machine_parts, 'tags': tags, 'changed': changed, 'in_java': [row[:2] for row in IN_JAVA], 'diagram': diagram,
    'row_tags': row_tags, 'one': {'use': ONE, 'out': one[0]}, 'two': {'use': TWO, 'out': two, 'setup': len(SETUP)},
    'q2': {'use': WEEK, 'lines': week_lines},
    'q3': {'use': SHARED, 'made': line_with(SHARED, 'other.add(claw)'), 'gone': line_with(SHARED, 'del row'), 'jv': java('del row'), 'prints': [i + 1 for i, row in enumerate(SHARED) if row.startswith('print(')]},
    'q4': {'py': GETTER_PY, 'jv': [row.strip() for row in GETTER_JV[:2]], 'use': GECKO},
    'q5': {'py': SETTER_PY, 'jv': [row.strip() for row in SETTER_JV[:2]], 'use': SPARE, 'lines': spare_lines},
    'q6': {'drops': DROPS.count('claw.drop()')},
    # the page prints the chatterbox down to the line that makes a flap, and no line number of an answer
    'q7': {'py': CHATTERBOX_PY[:toy_lines['makes']], 'jv': [CHATTERBOX_JV[4].strip(), CHATTERBOX_JV[5].strip()], 'diagram': toy_diagram, 'flaps': FLAPS,
           'unwritten': UNWRITTEN},
    'q8': {'lamps': LAMPS, 'steps': STEPS, 'gives': GIVES},
    'q10': {'py': SPECS_PY[:specs_head + 3], 'jv': SPECS_JV[6].strip(), 'diagram': specs_diagram, 'pair': PAIR, 'later': LATER, 'use': VISITS},
    'q11': {'diagram': case_diagram, 'compartments': COMPARTMENTS},
    'd1': {'use': OPENED, 'setup': len(SETUP)},
    'd5': {'coins': SCRAP_COINS, 'before': SCRAP_BEFORE},
}
if JAVA:
    out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
    print('flat B3.2.4: the row, its changed classes and the small classes run the same in Python and Java; wrote', out_file.name)
else:
    print('flat B3.2.4: the Python agrees with its checks. Java was not run, so', out_file.name, 'was left as it was.')
