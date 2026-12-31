# Runs the printed listings of flat B3.1.2 (designing classes with UML) and writes what its pages print and draw.
#
#   python3 books/code/make_b3_0102_data.py            runs Python and Java
#   python3 books/code/make_b3_0102_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-0102.json: the class of the weighing machine in both languages and its class box,
# read off the printed code by uml_model; the statements of the worked example and of two questions; one object as
# the worked statements leave it; the boxes and lines that the questions draw, each made from the printed class by
# the changes named below; and the class of the stepper, which is printed in Python only. Answers to the questions
# are not written to that file, and this file does not state them. They are worked out and checked by a separate
# file that is kept out of this repository.
import copy
import json
import pathlib

import uml_model
from run_java import listing, run_classes
from run_python import python_names, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-0102.json'


def split_python(lines):
    """A printed Python file: its class, and the statements that use it after one blank line."""
    last = max(i for i, row in enumerate(lines) if row.startswith('    '))
    assert lines[last + 1] == '' and all(row and not row.startswith(' ') for row in lines[last + 2:])
    return lines[:last + 1], lines[last + 2:]


def split_java(lines):
    """A printed Java file: its class, and the statements that stand in main, after one blank line."""
    end = lines.index('}')
    assert lines[end + 1] == '' and all(row and not row.startswith(' ') for row in lines[end + 2:])
    return lines[:end + 1], lines[end + 2:]


def shown(value):
    """A value as an object box shows it: as Java writes it."""
    if isinstance(value, bool):
        return 'true' if value else 'false'
    return '"' + value + '"' if isinstance(value, str) else str(value)


def object_rows(thing, design):
    """The attributes of one object, in the order of the class box."""
    values = {uml_model.camel(name): value for name, value in vars(thing).items()}
    assert list(values) == [a['name'] for a in design['attrs']]
    return [[name, shown(value)] for name, value in values.items()]


def op(name, params, returns, sign='+', static=False):
    return {'name': name, 'ctor': False, 'params': params, 'returns': returns, 'sign': sign, 'static': static, 'abstract': False}


def line_of(design, name):
    """One member of a design as the page draws it."""
    drawn = uml_model.box(design)
    members = dict(zip([m['name'] for m in design['attrs'] + design['ops']], drawn['attrs'] + drawn['ops']))
    return members[name]


# ---------- the class of the worked example, in both languages ----------
py_class, py_use = split_python(listing(here / 'weigher.py'))
jv_class, jv_use = split_java(listing(here / 'Weigher.java'))
python_design, java_design = uml_model.python_class(py_class), uml_model.java_class(jv_class)
assert uml_model.differences(python_design, java_design) == [], uml_model.differences(python_design, java_design)
box = uml_model.box(java_design)
assert all(m['sign'] == '+' and not m['static'] for m in box['attrs'] + box['ops']), 'the printed class is open, with nothing static'
assert len(py_use) == len(jv_use) == 3

use_prints = run_python(py_class + [''] + py_use)
assert len(use_prints) == 1
a_after = object_rows(python_names(py_class + [''] + py_use)['a'], java_design)

# Where each part of the box stands in the two listings: the numbers beside them.
def place(lines, starts):
    found = [i + 1 for i, row in enumerate(lines) if row.strip().startswith(starts)]
    assert len(found) == 1, starts
    return found[0]


# 1 the name, 2 the first attribute, 3 the constructor, 4 each method
tags = {
    'python': {place(py_class, 'class Weigher'): 1, place(py_class, 'self.coins = 0'): 2, place(py_class, 'def __init__'): 3,
               place(py_class, 'def insert_coin'): 4, place(py_class, 'def weigh'): 4},
    'java': {place(jv_class, 'class Weigher'): 1, place(jv_class, 'int coins'): 2, place(jv_class, 'Weigher('): 3,
             place(jv_class, 'void insertCoin'): 4, place(jv_class, 'String weigh'): 4},
}
assert all(sorted(found.values()) == [1, 2, 3, 4, 4] for found in tags.values())

# ---------- the statements of two questions: five lines to trace, six lines to predict ----------
py_trace, jv_trace = listing(here / 'weigher_trace.py'), listing(here / 'WeigherTrace.java')
py_coins, jv_coins = listing(here / 'weigher_coins.py'), listing(here / 'WeigherCoins.java')
assert len(py_trace) == len(jv_trace) == 5 and len(py_coins) == len(jv_coins) == 6
trace_prints = run_python(py_class + [''] + py_trace)
coins_prints = run_python(py_class + [''] + py_coins)
assert len(trace_prints) == 2 and len(coins_prints) == 3
assert trace_prints[0] != trace_prints[1], 'the same call on two objects of one class, with two results'
made = python_names(py_class + [''] + py_trace)
assert type(made['a']) is type(made['b']) and vars(made['a']) != vars(made['b']), 'two objects of one class, with values of their own'

# ---------- a box drawn in a hurry: the right box with four lines changed ----------
hurried = copy.deepcopy(box)
# its first line is taken from the object of the worked example
assert a_after[0][0] == box['attrs'][0]['text'].split(' : ')[0] and a_after[0][1] != '0'
hurried['attrs'][0]['text'] = ' = '.join(a_after[0])
hurried['attrs'][1]['text'] = 'int tickets'
hurried['ops'][0]['text'] += ' : void'
hurried['ops'][1]['text'] = hurried['ops'][1]['text'].replace('()', '')
before, after = box['attrs'] + box['ops'], hurried['attrs'] + hurried['ops']
assert len(before) == len(after) == 6 and sum(x != y for x, y in zip(before, after)) == 4

# ---------- the factory's design for next year: the same class with three signs, read and not coded ----------
signs_design = copy.deepcopy(java_design)
for attr, sign in zip(signs_design['attrs'], ['-', '#', '-']):
    attr['sign'] = sign
signs_design['ops'] += [op('getCoins', [], 'int'), op('printTicket', [['text', 'String']], 'void', sign='-')]
signs = uml_model.box(signs_design)
assert {m['sign'] for m in signs['attrs'] + signs['ops']} == {'+', '-', '#'}

# ---------- pairs of lines that differ in one detail ----------
weigh = next(o for o in java_design['ops'] if o['name'] == 'weigh')
swapped = copy.deepcopy(weigh)
swapped['params'][0][1], swapped['returns'] = weigh['returns'], weigh['params'][0][1]
tickets = next(a for a in java_design['attrs'] if a['name'] == 'tickets')
coins = next(a for a in java_design['attrs'] if a['name'] == 'coins')
pair_design = {'name': 'Weigher', 'abstract': False, 'attrs': [tickets, coins, dict(coins, name='coins2', static=True)],
               'ops': [weigh, dict(swapped, name='weigh2'), op('tickets2', [], tickets['type'])]}


def drawn(name, as_name=None):
    member = dict(line_of(pair_design, name))
    if as_name:
        member['text'] = member['text'].replace(name, as_name, 1)
    return member


pairs = [[drawn('weigh'), drawn('weigh2', 'weigh')], [drawn('tickets'), drawn('tickets2', 'tickets')], [drawn('coins'), drawn('coins2', 'coins')]]
assert all(left != right for left, right in pairs)
assert pairs[2][0]['text'] == pairs[2][1]['text'] and pairs[2][1]['static'] and not pairs[2][0]['static']

# ---------- two methods that the technician asks for, as lines of the box, and one more header in Java ----------
more = {'name': 'Weigher', 'abstract': False, 'attrs': [], 'ops': [op('isEmpty', [], 'boolean'), op('refill', [['more', 'int']], 'void')]}
new_lines = uml_model.box(more)['ops']
heavy_java = 'boolean isHeavy(int grams, int limit) {'
assert uml_model.java_class('class Weigher {\n' + heavy_java + ' return grams > limit; }\n}')['ops'][0]['name'] == 'isHeavy'

# ---------- the stepper of the fitness corner: printed in Python only, for the way back to a box ----------
py_stepper = listing(here / 'stepper.py')
stepper_design = uml_model.python_class(py_stepper)
assert stepper_design['late'] == [], 'every attribute is made in the constructor'
assert all(a['type'] is None for a in stepper_design['attrs']), 'Python shows no types: the question asks for them'
assert all(o['returns'] is None and all(t is None for _, t in o['params']) for o in stepper_design['ops'])
# the class runs: two steps are counted, a target of 2 and a target of 3 get two different answers, and the board shows the count
ran = run_python(py_stepper + ['', 's = Stepper()', 's.step()', 's.step()', 'print(s.reached(2), s.reached(3))', 'print(s.board())'])
assert len(ran) == 2 and len(set(ran[0].split())) == 2 and ran[1].endswith('2')

out = {
    'py_class': py_class, 'jv_class': jv_class, 'py_use': py_use, 'jv_use': jv_use, 'use_prints': use_prints, 'a_after': a_after,
    'tags': {lang: {str(n): tag for n, tag in found.items()} for lang, found in tags.items()},
    'box': box, 'attr_names': [a['name'] for a in java_design['attrs']],
    'py_trace': py_trace, 'jv_trace': jv_trace, 'py_coins': py_coins, 'jv_coins': jv_coins,
    'hurried': hurried, 'signs': signs, 'pairs': pairs, 'new_lines': new_lines, 'heavy_java': heavy_java,
    'py_stepper': py_stepper,
}

# The same in Java: each set of statements prints what its Python prints.
java = run_classes(['\n'.join(jv_class)], '\n'.join(jv_use))
if java is not None:
    assert java == use_prints
    assert run_classes(['\n'.join(jv_class)], '\n'.join(jv_trace)) == trace_prints
    assert run_classes(['\n'.join(jv_class)], '\n'.join(jv_coins)) == coins_prints
    print('Python and Java agree on the worked example, on the five lines to trace and on the six lines to predict.')

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
