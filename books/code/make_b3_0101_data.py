# Runs the printed listings of flat B3.1.1 (why objects: weighing up OOP) and writes what its pages print.
#
#   python3 books/code/make_b3_0101_data.py            runs Python and Java
#   python3 books/code/make_b3_0101_data.py --no-java  skips the Java run
#
# The flat weighs two programs that do one job for the row of coin machines: Program A keeps the row in three lists
# (row_lists.py, RowLists.java), and Program B keeps it in three objects of one class (coin_machine.py,
# CoinMachine.java, row_objects.py, RowObjects.java). The two Java files with a main are whole files that compile;
# the pages print them without `public class` and without the line of `main`, and this file takes those lines off.
#
# It writes books/typeset/gen/b3-0101.json: the four listings, the number of lines of the class in both languages
# (the pages do not print the class), the row after the worked coin, the cells of the afternoon that the page prints,
# the report that the owner reads, and the lines of the class that change when every machine remembers a day.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out
# and checked by a separate file that is kept out of this repository.
import json
import pathlib
import sys

import uml_model
from run_java import listing, run_classes, run_java
from run_python import run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b3-0101.json'
java_on = '--no-java' not in sys.argv
ARRAYS = 'import java.util.Arrays;\n'


def java_parts(path, name):
    """A whole Java file of this flat as the pages print it: (what stands before main, the statements of main)."""
    lines = listing(path)
    assert lines[0] == f'public class {name} {{' and lines[-1] == '}', path
    body = [line[4:] for line in lines[1:-1]]
    start = body.index('public static void main(String[] args) {')
    assert body[-1] == '}', path
    before = body[:start]
    while before and before[-1] == '':
        before.pop()
    return before, [line[4:] for line in body[start + 1:-1]]


# ---------- the four listings ----------
py_a = listing(here / 'row_lists.py')
jv_top, jv_main = java_parts(here / 'RowLists.java', 'RowLists')
jv_a = jv_top + [''] + jv_main
py_class, jv_class = listing(here / 'coin_machine.py'), listing(here / 'CoinMachine.java')
py_b = listing(here / 'row_objects.py')
none_before, jv_b = java_parts(here / 'RowObjects.java', 'RowObjects')
assert none_before == [], 'Program B has nothing before main but its class'

design_py, design_jv = uml_model.python_class('\n'.join(py_class)), uml_model.java_class('\n'.join(jv_class))
assert uml_model.differences(design_py, design_jv) == [], 'the two listings of CoinMachine have the same members'
assert not any('public' in line or 'private' in line for line in jv_class), 'on this level the attributes are open'
assert not any('__' in line.replace('__init__', '') for line in py_class), 'on this level the attributes are open'

# the widths that the pages are set for, in characters
for lines, most in ((py_a, 35), (jv_a, 52), (py_b, 37), (jv_b, 54)):
    assert max(len(line) for line in lines) <= most, (max(lines, key=len), most)

# the same jobs stand on the same lines where the page says so
assert len(py_b) == len(jv_b) == 4, 'Program B has the same four lines in both languages'
assert py_b[3].endswith('.insert_coin()') and jv_b[3].endswith('.insertCoin();'), 'line 4 of Program B is the call'
assert py_a[:3] != [] and all('=' in line for line in py_a[:3] + jv_a[:3]) and py_a[3] == jv_a[3] == '', 'the three lists are lines 1 to 3'
assert py_a[4].startswith('def insert_coin(') and jv_a[4].startswith('static void insertCoin('), 'the function starts on line 5'

# the class is not printed: the pages say how many lines it is, without the blank ones
class_lines = {'py': len([line for line in py_class if line]), 'jv': len([line for line in jv_class if line])}

# ---------- the row, as the programs name it ----------
objects = [line.split(' = ')[0] for line in py_b[:3]]                # the three names of Program B, in the order of the lists
a_py, a_jv = py_a, (jv_top, jv_main)
b_py, b_jv = py_b, jv_b
show_a_py = ['print(names[0], names[1], names[2])', 'print(boxes[0], boxes[1], boxes[2])', 'print(coins[0], coins[1], coins[2])']
show_a_jv = ['System.out.println(names[0] + " " + names[1] + " " + names[2]);', 'System.out.println(boxes[0] + " " + boxes[1] + " " + boxes[2]);',
             'System.out.println(coins[0] + " " + coins[1] + " " + coins[2]);']
show_b_py = ['print(' + ', '.join(f'{o}.{what}' for o in objects) + ')' for what in ('name', 'box', 'coins')]
show_b_jv = ['System.out.println(' + ' + " " + '.join(f'{o}.{what}' for o in objects) + ');' for what in ('name', 'box', 'coins')]


def row_after(more_a, more_b):
    """The row after more statements, read from all four programs: (names, boxes, coins). The four must agree."""
    java_a = [s.replace('insert_coin', 'insertCoin') + ';' for s in more_a]
    java_b = [s.replace('insert_coin', 'insertCoin') + ';' for s in more_b]
    seen = run_python(a_py + more_a + show_a_py)
    assert run_python(py_class + [''] + b_py + more_b + show_b_py) == seen, 'the objects hold what the lists hold'
    if java_on:
        assert run_java(['\n'.join(a_jv[0])], '\n'.join(a_jv[1] + java_a + show_a_jv)) == seen, 'Java, the lists'
        assert run_classes(['\n'.join(jv_class)], '\n'.join(b_jv + java_b + show_b_jv)) == seen, 'Java, the objects'
    return seen[0].split(), [int(x) for x in seen[1].split()], [int(x) for x in seen[2].split()]


names, boxes, start = row_after([], [])
assert names == objects, 'each object has the name that its machine has in the list'

# ---------- the afternoon: one coin a row, written for both programs ----------
afternoon = ['chair', 'claw', 'rocket']
coin_a = [f'insert_coin({names.index(m)})' for m in afternoon]
coin_b = [f'{m}.insert_coin()' for m in afternoon]
names_end, boxes_end, end = row_after(coin_a, coin_b)
assert all(c <= b for c, b in zip(end, boxes_end)), 'no box holds more than it can'
# the page prints both sides of the first row and one side of the others; the other side is for the learner.
# Of the numbers it prints the last row only, which the report at closing time shows in any case
printed = [{'a': coin_a[0], 'b': coin_b[0]}, {'a': coin_a[1]}, {'b': coin_b[2]}]
assert len(set(afternoon)) == len(afternoon), 'no machine comes twice, so that no printed cell gives a gap away'

# ---------- the report at closing time, after the owner's new line ----------
report_py = ['for i in range(len(names)):', '    print(names[i], coins[i], "of", boxes[i])']
report_jv = ['for (int i = 0; i < names.length; i++) {', '    System.out.println(names[i] + " " + coins[i] + " of " + boxes[i]);', '}']
sort_py, sort_jv = 'names.sort()', 'Arrays.sort(names);'
report = run_python(a_py + coin_a + [sort_py] + report_py)
if java_on:
    java_coins = [s.replace('insert_coin', 'insertCoin') + ';' for s in coin_a]
    assert run_java(['\n'.join(a_jv[0])], '\n'.join(a_jv[1] + java_coins + [sort_jv] + report_jv), imports=ARRAYS) == report, 'Java prints the same report'
assert len(report) == len(names)

# ---------- one more value for every machine: the day its box was last emptied ----------
# The pages give the number of lines of the class that are new or changed, since they do not print the class.
day = ['"Mon"', '"Mon"', '"Thu"']
py_class_day = [line.replace('box, coins)', 'box, coins, emptied)') for line in py_class[:5]] + ['        self.emptied = emptied'] + py_class[5:]
jv_class_day = jv_class[:4] + ['    String emptied;'] + [line.replace('int coins) {', 'int coins, String emptied) {') for line in jv_class[4:9]] + ['        this.emptied = emptied;'] + jv_class[9:]
py_b_day = [line.replace(')', f', {day[i]})') if i < 3 else line for i, line in enumerate(py_b)]
jv_b_day = [line.replace(');', f', {day[i]});') if i < 3 else line for i, line in enumerate(jv_b)]
assert uml_model.differences(uml_model.python_class('\n'.join(py_class_day)), uml_model.java_class('\n'.join(jv_class_day))) == [], 'the class with a day has the same members in both languages'
seen_day = run_python(py_class_day + [''] + py_b_day + ['print(rocket.emptied, claw.emptied, chair.emptied, rocket.coins)'])
assert seen_day == [' '.join(x.strip('"') for x in day) + ' ' + str(start[0])], 'every object remembers its day'
if java_on:
    assert run_classes(['\n'.join(jv_class_day)], '\n'.join(jv_b_day + ['System.out.println(rocket.emptied + " " + claw.emptied + " " + chair.emptied + " " + rocket.coins);'])) == seen_day, 'Java, the class with a day'


def new_or_changed(old, new):
    """How many lines of the new listing are not lines of the old one."""
    return len([line for line in new if line and line not in old])


emptied = {'class_py': new_or_changed(py_class, py_class_day), 'class_jv': new_or_changed(jv_class, jv_class_day)}

out_file.write_text(json.dumps({
    'note': 'Written by code/make_b3_0101_data.py from the printed listings. Do not edit by hand.',
    'py_a': py_a, 'jv_a': jv_a, 'py_b': py_b, 'jv_b': jv_b, 'class_lines': class_lines,
    'row': {'names': names, 'boxes': boxes, 'coins': start},
    'afternoon': {'printed': printed, 'after_last': end},
    'report': {'sort_py': sort_py, 'sort_jv': sort_jv, 'lines': report},
    'emptied': emptied,
}, ensure_ascii=False, indent=1) + '\n')
print(f'{out_file.name}: written' + ('' if java_on else ' (Java was not run)'))
