# Runs the printed listings of flat B2.3.1 (sequence) and writes what its pages print.
#
#   python3 books/code/make_b2_0301_data.py            runs Python and Java
#   python3 books/code/make_b2_0301_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0301.json: the two listings of the worked example, what each of lines 4 to 7 changes
# for the first cup, the line that the screen shows, the row of question 1 that the page gives as an example, and the
# listings of questions 6, 7 and 8. Answers to the questions are not written to that file, and this file does not
# state them. They are worked out and checked by a separate file that is kept out of this repository.
import contextlib
import io
import json
import math
import pathlib
import re
import sys

from run_java import java_until, listing

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0301.json'

python, java = listing(here / 'juice.py'), listing(here / 'Juice.java')
assert len(python) == len(java) == 8, 'the two listings do the same job on the same line'
SET_UP, ONE_CUP = python[:3], python[3:]        # lines 1 to 3 run once, lines 4 to 8 run for each cup
NAMES = ['oranges', 'cups', 'sold', 'takings']


def run_lines(lines, names):
    """Runs the lines one at a time. Gives back what each line changed, and what the lines printed."""
    changes, screen = [], io.StringIO()
    for line in lines:
        before = {name: names.get(name) for name in NAMES}
        with contextlib.redirect_stdout(screen):
            exec(line, names)
        changes.append({name: names[name] for name in NAMES if name in names and names[name] != before[name]})
    return changes, screen.getvalue().rstrip('\n').split('\n')


# The worked example: the machine is filled, and the first cup is sold.
names = {}
run_lines(SET_UP, names)
changes, screen = run_lines(ONE_CUP, names)
assert len(screen) == 1 and all(len(change) == 1 for change in changes[:4]) and changes[4] == {}, \
    'each of lines 4 to 7 changes one name, and line 8 changes none'
strip = [{'line': 4 + i, 'name': list(change)[0], 'value': list(change.values())[0]} for i, change in enumerate(changes[:4])]
shown = screen[0]
assert shown == ' '.join(str(names[name]) for name in ('oranges', 'cups', 'takings'))

in_java = java_until('\n'.join(java))
if in_java is not None:
    assert in_java == ([shown], None), in_java
    print('Python and Java show the same line for the first cup.')

# Question 1 follows the second cup. The page gives its first row as an example, so that row is worked out here.
# The other rows are answers: they are not worked out in this file.
exec(ONE_CUP[0], names)
second = {name: names[name] for name in NAMES}

# Question 7 prints a count that does not come to an end. The page says how far it has gone, so the listing is run
# that far, and no further.
PASSED = 1_000_000


def passes(lines, name, limit):
    """Runs the lines until the name is more than the limit. False if the program came to its end first."""
    class Enough(Exception):
        pass

    space = {}

    def watch(frame, event, arg):
        if event == 'line' and space.get(name, 0) > limit:
            raise Enough
        return watch

    code = compile('\n'.join(lines), 'listing', 'exec')
    sys.settrace(watch)
    try:
        exec(code, space)
    except Enough:
        return True
    finally:
        sys.settrace(None)
    return False


count = listing(here / 'juice_count.py')
assert count[0] == SET_UP[0], 'the count of question 7 starts from a machine that is full'
assert passes(count, 'sold', PASSED), 'the count of question 7 comes to an end'

# Question 6: three dishes on a turntable. The page says where each dish stands at first.
turn = listing(here / 'turn.py')
space = {}
exec(turn[0], space)
dishes = {place: space[place] for place in ('front', 'left', 'right')}

# Question 8: a scale in a sweet shop. The page names the reading, the weight of the tub and the price.
scale_py, scale_java = listing(here / 'scale.py'), listing(here / 'Scale.java')
assert len(scale_py) == len(scale_java) == 4
reading = int(re.fullmatch(r'grams = (\d+)', scale_py[0]).group(1))
tub = int(re.fullmatch(r'grams = grams - (\d+)', scale_py[1]).group(1))
rate = int(re.fullmatch(r'cents = grams \* (\d+)', scale_py[2]).group(1))      # cents for a gram, so dollars for 100 g

out = {
    'py_juice': python, 'jv_juice': java,
    'strip': strip, 'shown': shown,
    'filled': {name: int(re.fullmatch(name + r' = (\d+)', line).group(1)) for name, line in zip(('oranges', 'cups'), SET_UP)},
    'second': second,
    'orders': math.factorial(len(ONE_CUP) - 1),            # the orders in which lines 4 to 7 can stand
    'py_count': count, 'passed': PASSED,
    'py_turn': turn, 'dishes': dishes,
    'py_scale': scale_py, 'jv_scale': scale_java, 'scale': {'reading': reading, 'tub': tub, 'rate': rate},
    'python': '.'.join(str(part) for part in sys.version_info[:2]),
}
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
