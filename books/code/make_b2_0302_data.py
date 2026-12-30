# Runs the printed listings of flat B2.3.2 (selection) and writes what its pages print.
#
#   python3 books/code/make_b2_0302_data.py            runs Python and Java
#   python3 books/code/make_b2_0302_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0302.json: the two listings of the worked example, its chain of tests, the tests
# that the worked count meets, the bands as the program gives them, and the listings and tables of the questions.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import contextlib
import datetime
import io
import json
import pathlib
import re
import sys

from run_java import java_until, listing

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0302.json'

python, java = listing(here / 'situps.py'), listing(here / 'Situps.java')
COUNT = int(re.fullmatch(r'situps = (\d+)', python[0]).group(1))          # the count of the worked example


def chain_of(lines, name, store):
    """An if / elif chain as the pages draw it: each test with the value that its branch stores, and the value of the else."""
    tests, values = [], []
    for line in lines:
        test = re.fullmatch(r'(?:if|elif) ' + name + r' (>=|<=|>|<) ([\d.]+):', line.strip())
        if test:
            tests.append(test.groups())
        value = re.fullmatch(store + r' "(.+)"', line.strip())
        if value:
            values.append(value.group(1))
    assert len(values) == len(tests) + 1, 'a chain has one branch for each test, and an else'
    return [{'op': op, 'n': n, 'grade': grade} for (op, n), grade in zip(tests, values)], values[-1]


def printed(lines):
    screen = io.StringIO()
    with contextlib.redirect_stdout(screen):
        exec('\n'.join(lines), {})
    return screen.getvalue().rstrip('\n')


chain, other = chain_of(python, 'situps', 'grade =')
assert len(chain) == 5 and [gate['grade'] for gate in chain] == list('ABCDE') and other == 'none'

# The worked example: the tests that the count meets, from the top, as far as the first true one.
film, found = [], False
for gate in chain:
    if found:
        film.append({'asked': False})
        continue
    found = eval(f"{COUNT} {gate['op']} {gate['n']}")
    film.append({'asked': True, 'true': found})
shown = printed(python)
assert shown == f'{COUNT} ' + next(gate['grade'] for gate, step in zip(chain, film) if step.get('true'))

in_java = java_until('\n'.join(java))
if in_java is not None:
    assert in_java == ([shown], None), in_java
    print('Python and Java print the same line for the worked count.')

# The table of the fitness test, as the program gives it: the grade of every count on the ruler.
ruler = [{'n': n, 'grade': printed([f'situps = {n}'] + python[1:]).split(' ', 1)[1]} for n in range(29, 46)]
bands = {}
for cell in ruler:
    bands.setdefault(cell['grade'], []).append(cell['n'])
# the table for boys aged 16, from the two schools' documents named in the plan
assert [min(bands[g]) for g in 'EDCB'] == [31, 34, 37, 40] and [max(bands[g]) for g in 'EDCB'] == [33, 36, 39, 42] and min(bands['A']) == 43

# Question 4: two tests change places, each with its branch. The page draws the new order.
turned = chain[:2] + [chain[3], chain[2]] + chain[4:]

# Question 5: the same table with both ends of every band in its test. The page prints its first lines.
long_py = listing(here / 'situps_long.py')
assert printed(long_py) == shown
assert all(printed([f'situps = {c["n"]}'] + long_py[1:]) == f'{c["n"]} {c["grade"]}' for c in ruler), 'the long chain gives the same grades'

# Questions 6 and 7: who goes to the pull-up bar.
station_py, station_jv = listing(here / 'station.py'), listing(here / 'Station.java')
assert len(station_py) == 7 and station_py[2] == 'if boy and age >= 15:' and station_jv[3] == 'if (boy && age >= 15) {'
PUPILS = [['girl', 16], ['boy', 14], ['boy', 15], ['boy', 17], ['girl', 14]]         # the five pupils of question 6
CASES = [['boy', 14], ['girl', 16]]                                                  # the two pupils of question 7
nested_a, nested_b = listing(here / 'nested_a.py'), listing(here / 'nested_b.py')
assert [line.strip() for line in nested_a] == [line.strip() for line in nested_b], 'the two listings differ only in how far a line is set in'

# Question 8: the shuttle run, where a lower time is better. Two chains for one table.
shuttle = (here / 'shuttle.py').read_text().rstrip('\n').split('\n\n\n')
assert len(shuttle) == 2
chain_p, other_p = chain_of(shuttle[0].split('\n'), 'time', 'return')
chain_q, other_q = chain_of(shuttle[1].split('\n'), 'time', 'return')
space = {}
exec('\n\n\n'.join(shuttle), space)
# the page says that the two chains agree for every time with one decimal place
assert all(space['grade_p'](t / 10) == space['grade_q'](t / 10) for t in range(90, 131))
# the table for boys aged 16: A below 10.2, B 10.2 to 10.3, C 10.4 to 10.5, D 10.6 to 10.7, E 10.8 to 11.1
assert [space['grade_p'](t / 10) for t in (101, 102, 103, 104, 105, 106, 107, 108, 111, 112)] == list('ABBCCDDEE') + ['none']

# Question 9: a Monday off. The page names two days of 2027, so their weekdays are checked here.
monday = listing(here / 'monday.py')
labour, youth = datetime.date(2027, 5, 1), datetime.date(2027, 7, 4)
assert labour.strftime('%A') == 'Saturday' and youth.strftime('%A') == 'Sunday'
assert (labour + datetime.timedelta(days=2)).strftime('%A %-d %B') == 'Monday 3 May' and (youth + datetime.timedelta(days=1)).strftime('%A %-d %B') == 'Monday 5 July'

# Question 11: the award. The rules are the fitness test's own, from the schools' documents named in the plan.
POINTS = {'A': 5, 'B': 4, 'C': 3, 'D': 2, 'E': 1}
AWARDS = [{'award': 'Gold', 'lowest': 'C', 'total': 21}, {'award': 'Silver', 'lowest': 'D', 'total': 15}, {'award': 'Bronze', 'lowest': 'E', 'total': 6}]
SIX = ['A', 'A', 'B', 'B', 'C', 'D']                                                  # the six grades of part (a)

out = {
    'py_situps': python, 'jv_situps': java, 'count': COUNT, 'shown': shown,
    'chain': chain, 'other': other, 'film': film, 'ruler': ruler,
    'turned': turned,
    'py_long': long_py[:7],
    'py_station': station_py, 'jv_station': station_jv, 'pupils': PUPILS, 'cases': CASES,
    'py_nested_a': nested_a, 'py_nested_b': nested_b,
    'chain_p': chain_p, 'other_p': other_p, 'chain_q': chain_q, 'other_q': other_q,
    'py_monday': monday,
    'points': POINTS, 'awards': AWARDS, 'six': SIX,
    'python': '.'.join(str(part) for part in sys.version_info[:2]),
}
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
