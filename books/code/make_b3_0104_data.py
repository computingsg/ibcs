# Runs the printed listings of flat B3.1.4 (defining classes and creating objects) and writes what its pages print.
#
#   python3 books/code/make_b3_0104_data.py            runs Python and Java
#   python3 books/code/make_b3_0104_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b3-0104.json: the class Ride in both languages with its class box, the worked morning
# of two rides statement by statement, the listings and the given numbers of the questions, and the class boxes of
# the fish and of the top. Answers to the questions are not written to that file, and this file does not state them.
# They are worked out and checked by a separate file that is kept out of this repository.
import itertools
import json
import pathlib
import re
import sys

import uml_model
from run_java import classes_refuse, classes_until, listing, run_classes
from run_python import python_until, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-0104.json'
java_on = '--no-java' not in sys.argv


def java(statement, declared=None):
    """One printed Python statement of this flat, as Java writes it. `declared` holds the names that Java knows."""
    declared = set() if declared is None else declared
    made = re.fullmatch(r'(\w+) = ([A-Z]\w*)\((.*)\)', statement)
    if made:                                                # a new object
        declared.add(made.group(1))
        return f'{made.group(2)} {made.group(1)} = new {made.group(2)}({made.group(3)});'
    call = re.fullmatch(r'(\w+)\.(\w+)\((.*)\)', statement)
    if call:                                                # a call of a method
        return f'{call.group(1)}.{uml_model.camel(call.group(2))}({call.group(3)});'
    shown = re.fullmatch(r'print\((.*)\)', statement)
    if shown:                                               # whole numbers and text, with a space between
        return 'System.out.println(' + ' + " " + '.join(x.strip() for x in shown.group(1).split(',')) + ');'
    raise ValueError('no Java for ' + statement)


def both(python_class, java_classes, statements, java_statements=None):
    """Runs the statements under the class in both languages. The two must print the same lines."""
    lines = run_python(python_class + [''] + statements)
    if java_on:
        declared = set()
        in_java = run_classes(['\n'.join(c) for c in java_classes], '\n'.join(java_statements or [java(s, declared) for s in statements]))
        assert in_java == lines, (statements, lines, in_java)
    return lines


def changed(lines, old, new):
    """A listing with some lines written differently. Every old line must be in the listing once."""
    for line in old:
        assert lines.count(line) == 1, line
    return [new[old.index(line)] if line in old else line for line in lines]


# ---------- the class of the flat ----------
py, jv = listing(here / 'ride.py'), listing(here / 'Ride.java')
design_py, design_jv = uml_model.python_class('\n'.join(py)), uml_model.java_class('\n'.join(jv))
assert uml_model.differences(design_py, design_jv) == [], 'the two listings of Ride have the same members'
assert not any('public' in line or 'private' in line for line in jv), 'on this level the attributes are open'

rides = [{'name': 'rocket', 'tune': 'Rasa Sayang', 'seconds': 60, 'shape': 'the rocket'},
         {'name': 'pony', 'tune': 'Ikan Kekek', 'seconds': 90, 'shape': 'the pony'},
         {'name': 'boat', 'tune': 'Mo Li Hua', 'seconds': 45, 'shape': 'the bumboat'}]
make = {r['name']: f'{r["name"]} = Ride("{r["tune"]}", {r["seconds"]})' for r in rides}
all_new = [make['rocket'], make['pony'], make['boat']]


def at(lines, text, first=False):
    """The number of the one line of a listing that reads `text`, without its indent. With first, the first of them."""
    found = [i + 1 for i, line in enumerate(lines) if line.strip() == text]
    assert len(found) == 1 or (first and found), text
    return found[0]


# the numbers beside the two listings: the same four jobs in both languages
tags_py = {'ctor': at(py, 'def __init__(self, tune, seconds):'), 'own': at(py, 'self.left = 0', first=True),
           'does': at(py, 'def insert_coin(self):'), 'tells': at(py, 'def is_running(self):')}
tags_jv = {'ctor': at(jv, 'Ride(String tune, int seconds) {'), 'own': at(jv, 'left = 0;', first=True),
           'does': at(jv, 'void insertCoin() {'), 'tells': at(jv, 'boolean isRunning() {')}
java_lines = {'fields': [at(jv, 'String tune;'), at(jv, 'int coins;')], 'this': [at(jv, 'this.tune = tune;'), at(jv, 'this.seconds = seconds;')],
              'plain': at(jv, 'left = 0;', first=True), 'floor': [at(jv, 'if (left < 0) {'), at(jv, 'if (left < 0) {') + 2]}
assert java_lines['this'][1] + 1 == java_lines['plain'], 'the line after the two with this. sets left'
# two places of the Python class that this file needs: the header of tick, and the two lines that stop at zero
python_lines = {'tick': at(py, 'def tick(self, passed):'), 'floor': [at(py, 'if self.left < 0:'), at(py, 'if self.left < 0:') + 1]}
assert py[python_lines['floor'][1] - 1].strip() == 'self.left = 0' and jv[java_lines['floor'][1] - 1].strip() == '}'

out = {'rides': rides, 'py_class': py, 'jv_class': jv, 'box': uml_model.box(design_jv), 'tags_py': tags_py, 'tags_jv': tags_jv,
       'java_lines': java_lines, 'make': make, 'make_java': {k: java(v) for k, v in make.items()}}

# ---------- the worked morning: two rides, statement by statement ----------
morning = [make['rocket'], make['pony'], 'rocket.insert_coin()', 'rocket.tick(20)', 'pony.tick(20)', 'pony.insert_coin()',
           'rocket.insert_coin()', 'rocket.tick(95)', 'pony.tick(95)']
probe = []
for i, statement in enumerate(morning):
    probe += [statement, 'print(rocket.left, rocket.coins)' if i == 0 else 'print(rocket.left, rocket.coins, pony.left, pony.coins)']
seen = [[int(x) for x in line.split()] for line in both(py, [jv], probe)]
rows = []
for i, statement in enumerate(morning):
    rows.append({'says': statement, 'on': statement.split(' ')[0].split('.')[0], 'rocket': seen[i][:2], 'pony': seen[i][2:] or None})
assert rows[4]['pony'] == rows[3]['pony'], 'a ride with no time left loses none'
assert rows[-1]['pony'][0] == 0 and rows[-2]['pony'][0] < 95, 'the last statement stops the pony at zero'
out['morning'] = rows
out['morning_ends'] = {'rocket': ['"Rasa Sayang"', '60'] + [str(x) for x in rows[-1]['rocket']], 'pony': ['"Ikan Kekek"', '90'] + [str(x) for x in rows[-1]['pony']]}
# Your turn: the bumboat. Its box is for the learner to fill in.
out['turn'] = {'make': make['boat'], 'calls': ['boat.insert_coin()', 'boat.insert_coin()', 'boat.tick(100)']}
both(py, [jv], [make['boat']] + out['turn']['calls'] + ['print(boat.left, boat.coins)'])

# ---------- Landing 1 ----------
# Question 1: four statements on new rides, and the rocket's box after each.
out['q1'] = ['rocket.insert_coin()', 'pony.insert_coin()', 'rocket.tick(25)', 'rocket.insert_coin()']
probe = list(all_new)
for statement in out['q1']:
    probe += [statement, 'print(rocket.left, rocket.coins, pony.left, pony.coins, boat.left, boat.coins)']
both(py, [jv], probe)

# Question 2: three calls, each tried alone on the pony with one coin in. One hands back a value.
out['q2'] = {'calls': ['pony.insert_coin()', 'pony.tick(30)', 'pony.is_running()'], 'left': None, 'nothing': 'None'}
start = [make['pony'], 'pony.insert_coin()']
out['q2']['left'] = int(both(py, [jv], start + ['print(pony.left)'])[0])
for call in out['q2']['calls']:
    both(py, [jv], start + [call, 'print(pony.left, pony.coins)'])
assert run_python(py + [''] + start + ['print(pony.tick(30))']) == [out['q2']['nothing']], 'Python shows None for a call that hands nothing back'
if java_on:
    refused = classes_refuse(['\n'.join(jv)], '\n'.join([java(s) for s in start] + ['System.out.println(pony.tick(30));']))
    assert refused == ["'void' type not allowed here"], refused

# Question 3: four lines, each tried alone. Python stops at the lines that Java refuses to compile.
out['q3'] = ['print(boat.coins)', 'print(Ride.coins)', 'boat.insert_coin()', 'Ride.insert_coin()']
stops = [python_until(py + [''] + all_new + [line])[1] is not None for line in out['q3']]
assert 0 < sum(stops) < len(stops)
if java_on:
    in_java = [bool(classes_refuse(['\n'.join(jv)], '\n'.join([java(s) for s in all_new] + [java(line)]))) for line in out['q3']]
    assert in_java == stops, 'Java refuses the lines at which Python stops'

# ---------- Landing 2 ----------
# Question 4: the same three calls in another order.
out['q4'] = {'a': ['pony.insert_coin()', 'pony.tick(100)', 'pony.insert_coin()'], 'b': ['pony.insert_coin()', 'pony.insert_coin()', 'pony.tick(100)'],
             'last': 'print(pony.left, pony.coins)'}
out['q4']['last_java'] = java(out['q4']['last'])
assert sorted(out['q4']['a']) == sorted(out['q4']['b']) and out['q4']['a'] != out['q4']['b']
ends = [both(py, [jv], [make['pony']] + out['q4'][run] + [out['q4']['last']]) for run in ('a', 'b')]
assert ends[0] != ends[1], 'the order of the calls shows in what is printed'

# Question 5: four statements with three names gone, and the boxes at the end. One filling fits, and only one.
out['q5'] = {'rows': ['____.insert_coin()', 'rocket.insert_coin()', '____.tick(50)', '____.insert_coin()'],
             'ends': {'rocket': [120, 2], 'pony': [40, 1], 'boat': [0, 0]}}
fits = 0
for names in itertools.product([r['name'] for r in rides], repeat=3):
    filled, gone = [], iter(names)
    for row in out['q5']['rows']:
        filled.append(row.replace('____', next(gone)) if '____' in row else row)
    end = run_python(py + [''] + all_new + filled + ['print(rocket.left, rocket.coins, pony.left, pony.coins, boat.left, boat.coins)'])[0]
    if [int(x) for x in end.split()] == out['q5']['ends']['rocket'] + out['q5']['ends']['pony'] + out['q5']['ends']['boat']:
        fits += 1
        if java_on:
            both(py, [jv], all_new + filled + ['print(rocket.left, rocket.coins, pony.left, pony.coins, boat.left, boat.coins)'])
assert fits == 1, 'the boxes at the end fit one filling of the three names'

# Question 6: a second-hand ride. The learner writes the new constructor. A classmate gives the constructor a last line
# that hands the object back: Python stops at the statement that makes a ride, and Java refuses the class.
out['q6'] = {'coins': 512, 'tune': 'Suriram', 'seconds': 45, 'name': 'old', 'last_py': 'return self', 'last_jv': 'return this;'}
end_py, end_jv = at(py, 'self.coins = 0'), at(jv, 'coins = 0;')
hands_py = py[:end_py] + ['        ' + out['q6']['last_py']] + py[end_py:]
hands_jv = jv[:end_jv] + ['        ' + out['q6']['last_jv']] + jv[end_jv:]
assert python_until(hands_py + ['', 'print("read")']) == (['read'], None), 'reading the class runs nothing, so Python does not stop there'
lines, stop = python_until(hands_py + ['', 'print("before")', make['rocket'], 'print("after")'])
assert lines == ['before'] and stop.startswith('TypeError'), stop
if java_on:
    assert classes_refuse(['\n'.join(hands_jv)], java(make['rocket'])), 'Java refuses the class before the program starts'

# Question 7: who is self. The call with the object in the brackets as well.
out['q7'] = {'header': py[python_lines['tick'] - 1].strip(), 'call': 'boat.tick(20)', 'wrong': 'boat.tick(boat, 20)'}
says = python_until(py + [''] + all_new + [out['q7']['wrong']])[1]
assert says.startswith('TypeError') and 'positional arguments' in says, says
if java_on:
    assert classes_refuse(['\n'.join(jv)], '\n'.join([java(s) for s in all_new] + ['boat.tick(boat, 20);'])), 'Java refuses the call before the program starts'

# Question 8: the gecko's class, once in Python and once in Java. Both take the coin and do not move.
gecko_py = changed(py, ['        self.left = self.left + self.seconds'], ['        left = self.left + self.seconds'])
gecko_jv = changed(jv, ['        this.tune = tune;', '        this.seconds = seconds;'], ['        tune = tune;', '        seconds = seconds;'])
use = [make['rocket'], 'rocket.insert_coin()', 'print(rocket.left, rocket.coins)']
shown = run_python(gecko_py + [''] + use)
right = run_python(py + [''] + use)
assert len(shown) == 1 and shown != right, 'the gecko changed what the program shows'
if java_on:
    assert run_classes(['\n'.join(gecko_jv)], '\n'.join(java(s) for s in use)) == shown, 'the Java rocket shows the same line as the Python rocket'
    assert run_classes(['\n'.join(jv)], '\n'.join(java(s) for s in use)) == right
first_py, first_jv = tags_py['does'], tags_jv['ctor']
out['q8'] = {'py': gecko_py[first_py - 1:first_py + 2], 'py_from': first_py, 'jv': gecko_jv[first_jv - 1:first_jv + 5], 'jv_from': first_jv,
             'use': use, 'use_java': [java(s) for s in use], 'shown': shown[0]}
assert out['q8']['jv'][-1].strip() == '}' and out['q8']['py'][0].strip().startswith('def insert_coin')

# ---------- Landing 3 ----------
# Question 9: two fighting fish with the same values. The class is printed in Java at question 13, and its box here.
betta = listing(here / 'Betta.java')
design_betta = uml_model.java_class('\n'.join(betta))
out['q9'] = {'box': uml_model.box(design_betta), 'py': ['a = Betta("red", 4)', 'b = Betta("red", 4)', 'a.grow()', 'print(a.months, b.months)']}
if java_on:
    declared = set()
    run_classes(['\n'.join(betta)], '\n'.join(java(s, declared) for s in out['q9']['py']))

# Question 10: a name that moves from one ride to another.
out['q10'] = {'py': ['favourite = rocket', 'favourite.insert_coin()', 'favourite = boat', 'favourite.insert_coin()', 'favourite.insert_coin()'],
              'java_first': 'Ride favourite = rocket;', 'java_third': 'favourite = boat;'}
moves = [make['rocket'], make['boat']] + out['q10']['py'] + ['print(rocket.coins, boat.coins)']
moves_jv = [java(make['rocket']), java(make['boat']), out['q10']['java_first'], 'favourite.insertCoin();', out['q10']['java_third'], 'favourite.insertCoin();',
            'favourite.insertCoin();', java('print(rocket.coins, boat.coins)')]
both(py, [jv], moves, moves_jv)

# Question 11: two pails. A method that takes another object.
pail_py, pail_jv = listing(here / 'pail.py'), listing(here / 'Pail.java')
assert uml_model.differences(uml_model.python_class('\n'.join(pail_py)), uml_model.java_class('\n'.join(pail_jv))) == []
out['q11'] = {'py_class': pail_py, 'calls': ['red = Pail(3)', 'blue = Pail(5)', 'red.pour_into(blue)'],
              'itself': 'red.pour_into(red)', 'java_header': pail_jv[at(pail_jv, 'void pourInto(Pail other) {') - 1].strip().rstrip(' {'),
              'java_body': [pail_jv[at(pail_jv, 'void pourInto(Pail other) {') + i].strip() for i in (0, 1)]}
assert out['q11']['java_body'] == ['other.fish = other.fish + fish;', 'fish = 0;'], 'the two lines of the Java method, as the note under question 11 prints them'
for last in (out['q11']['calls'][-1], out['q11']['itself']):
    both(pail_py, [pail_jv], out['q11']['calls'][:-1] + [last, 'print(red.fish, blue.fish)'])

# Question 12: the row at noon, as a list of objects. The numbers of the table come from this run.
noon = all_new + ['for i in range(3):', '    rocket.insert_coin()', 'rocket.tick(140)', 'for i in range(6):', '    pony.insert_coin()', 'pony.tick(540)',
                  'for i in range(2):', '    boat.insert_coin()', 'boat.tick(65)']
noon_jv = [java(s) for s in all_new] + ['for (int i = 0; i < 3; i++) {', '    rocket.insertCoin();', '}', 'rocket.tick(140);',
                                         'for (int i = 0; i < 6; i++) {', '    pony.insertCoin();', '}', 'pony.tick(540);',
                                         'for (int i = 0; i < 2; i++) {', '    boat.insertCoin();', '}', 'boat.tick(65);']
state = [int(x) for x in both(py, [jv], noon + ['print(rocket.left, rocket.coins, pony.left, pony.coins, boat.left, boat.coins)'],
                              noon_jv + [java('print(rocket.left, rocket.coins, pony.left, pony.coins, boat.left, boat.coins)')])[0].split()]
total = ['row = [rocket, pony, boat]', 'total = 0', 'for ride in row:', '    total = total + ride.coins', 'print(total)']
total_jv = ['Ride[] row = {rocket, pony, boat};', 'int total = 0;', 'for (Ride ride : row) {', '    total = total + ride.coins;', '}', 'System.out.println(total);']
# the second loop of the question, with its gap: the separate file fills the gap and runs the loop in both languages
best = ['best = row[0]', 'for ride in row:', '    if ride.coins > best.coins:', '        best = ____', 'print(best.tune)']
both(py, [jv], noon + total, noon_jv + total_jv)
gone = ['row = [rocket, pony, boat]', 'row.remove(pony)'] + total[1:]
if java_on:
    assert classes_refuse(['\n'.join(jv)], '\n'.join(noon_jv + total_jv[:1] + ['row.remove(pony);'])), 'a Java array cannot lose a ride'
    as_list = ['ArrayList<Ride> row = new ArrayList<>();', 'row.add(rocket);', 'row.add(pony);', 'row.add(boat);', 'row.remove(pony);'] + total_jv[1:]
    in_java = classes_until(['\n'.join(jv)], '\n'.join(noon_jv + as_list), 'import java.util.ArrayList;\n')
    assert in_java == (run_python(py + [''] + noon + gone), None), 'an ArrayList of rides loses the pony as the Python list does'
assert len({state[1], state[3], state[5]}) == 3 and state[3] == max(state[1], state[3], state[5]), 'one ride has taken the most coins, and it is not the first'
assert state[3] != state[1] + state[5], 'two answers of question 12 must not be the same number'
out['q12'] = {'noon': {'rocket': state[0:2], 'pony': state[2:4], 'boat': state[4:6]}, 'py_total': total,
              'py_best': best, 'remove': 'row.remove(pony)',
              'java_row': total_jv[0], 'java_for': total_jv[2].rstrip(' {')}

# Question 13: the class of the fish in Java, to be written in Python.
body = [at(betta, 'Betta(String colour, int months) {'), at(betta, 'months = months + 1;') + 1]
assert betta[body[1] - 1].strip() == '}' and body[1] == len(betta) - 1, 'the listing of question 13 ends where the method ends'
out['q13'] = {'jv': betta, 'from': body[0], 'to': body[1], 'fields': [betta[at(betta, 'String colour;') - 1].strip(), betta[at(betta, 'int months;') - 1].strip()], 'rows': [at(betta, 'Betta(String colour, int months) {'), at(betta, 'this.months = months;'), at(betta, 'void grow() {'), at(betta, 'months = months + 1;')]}

# ---------- Landing 4 ----------
# Question 14: a class to write from its box. The box is drawn from this design. The class itself is not in this repository.
gasing = {'name': 'Gasing', 'parent': None, 'interfaces': [], 'abstract': False, 'late': [],
          'attrs': [{'name': 'colour', 'type': 'String', 'sign': '+', 'static': False}, {'name': 'best', 'type': 'int', 'sign': '+', 'static': False},
                    {'name': 'tries', 'type': 'int', 'sign': '+', 'static': False}],
          'ops': [{'name': 'Gasing', 'ctor': True, 'params': [['colour', 'String']], 'returns': None, 'sign': '+', 'static': False, 'abstract': False},
                  {'name': 'spin', 'ctor': False, 'params': [['seconds', 'int']], 'returns': 'void', 'sign': '+', 'static': False, 'abstract': False},
                  {'name': 'beats', 'ctor': False, 'params': [['other', 'Gasing']], 'returns': 'boolean', 'sign': '+', 'static': False, 'abstract': False}]}
out['q14'] = {'box': uml_model.box(gasing), 'design': gasing, 'first': 48, 'then': [75, 61], 'blue': 62}
assert out['q14']['first'] < out['q14']['blue'] < out['q14']['then'][0] and out['q14']['then'][1] < out['q14']['then'][0]

# ---------- the doors ----------
# Door 3: a name that holds no object. Both programs stop at the call.
lines, stop = python_until(py + [''] + ['spare = None', 'print("before")', 'spare.insert_coin()', 'print("after")'])
assert lines == ['before'] and stop.startswith('AttributeError'), stop
if java_on:
    lines, stop = classes_until(['\n'.join(jv)], 'Ride spare = null;\nSystem.out.println("before");\nspare.insertCoin();\nSystem.out.println("after");')
    assert lines == ['before'] and 'NullPointerException' in stop, stop
both(py, [jv], [make['rocket'], 'rocket.tick(-1000)', 'print(rocket.left, rocket.coins)'])
out['door3'] = {'free': 'rocket.tick(-1000)'}
# Door 10: a candidate's constructor, which makes every ride the same.
candidate = ['def __init__(self):', '    self.tune = "Rasa Sayang"', '    self.seconds = 60', '    self.left = 0', '    self.coins = 0']
hard = py[:tags_py['ctor'] - 1] + ['    ' + line for line in candidate] + py[tags_py['ctor'] + 4:]
assert len(hard) == len(py) and hard[tags_py['ctor'] + 4:] == py[tags_py['ctor'] + 4:]
run_python(hard + ['', 'rocket = Ride()', 'pony = Ride()', 'pony.insert_coin()', 'print(pony.tune, pony.left)'])
out['door10'] = {'py': candidate}

if java_on:
    print('Python and Java print the same lines for every pair of listings.')
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
