# Runs the printed listings of flat B2.2.3 (stacks: last in, first out) and writes what its pages print.
#
#   python3 books/code/make_b2_0203_data.py            runs Python and Java
#   python3 books/code/make_b2_0203_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0203.json: the listings of the worked example and what they print, the pile of
# the worked example call by call, the listings and the lists that the questions give, and a table from
# code/stools_model.py. Answers to the questions are not written to that file, and this file does not state
# them. They are worked out and checked by a separate file that is kept out of this repository.
import contextlib
import io
import itertools
import json
import pathlib
import sys

from run_java import java_until, listing
from stools_model import table

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0203.json'
IMPORTS = 'import java.util.ArrayDeque;\n'


def run(lines):
    """Runs lines of Python as a program of its own and gives back its names and the lines that it printed."""
    names, shown = {}, io.StringIO()
    with contextlib.redirect_stdout(shown):
        exec('\n'.join(lines), names)
    return names, shown.getvalue().rstrip('\n').split('\n')


# The worked example: four stools go on the pile, and all four go home.
py_stools, jv_stools = listing(here / 'stools.py'), listing(here / 'Stools.java')
names, out_stools = run(py_stools)
leaving = names['leaving']
shown = java_until('\n'.join(jv_stools), imports=IMPORTS)
if shown is not None:
    assert shown == (out_stools, None), shown
    print('Python and Java agree on the pile.')
# the four calls sit on these lines, and the page points at them
assert [py_stools[i].strip() for i in (3, 4, 5, 6)] == ['pile.append(door)', 'print(pile[-1], len(pile))', 'while len(pile) > 0:', 'door = pile.pop()']
assert [jv_stools[i].strip() for i in (3, 5, 6, 7)] == ['pile.push(door);', 'System.out.println(pile.peek() + " " + pile.size());', 'while (!pile.isEmpty()) {', 'String door = pile.pop();']

# The same evening, call by call: the pile after each call, bottom first, as the first page draws it.
film, pile = [], []
for door in leaving:
    pile.append(door)
    film.append({'call': 'push', 'item': door, 'pile': list(pile)})
film.append({'call': 'peek', 'item': pile[-1], 'pile': list(pile)})
while len(pile) > 0:
    door = pile.pop()
    film.append({'call': 'pop', 'item': door, 'pile': list(pile)})
assert ['return to ' + f['item'] for f in film if f['call'] == 'pop'] == out_stools[1:]

# What the questions give. No answers here.
TURN = ['11', '05', '02', '07']                # "Your turn": the guests leave in another order
Q2_PILE = ['07', '02', '11']                   # question 2: one pile, two helpers
GECKO_COUNT = 5                                # question 3: the gecko counts the family's own stool too
WALK = ['02', '05', '07', '11']                # question 5: one walk along the corridor
HOME_ORDER = ['02', '11', '05', '07']          # question 5: the order in which the stools came home one evening
THREE = ['02', '05', '07']                     # question 6: three stools, in the order in which they go on the pile
MANY = 1000                                    # question 10: a pile of a thousand
HOLD = [3, 3, 2, 2, 1, 1]                      # question 11: the bags in the hold of a coach, bottom first, each with its stop
LATE = HOLD + [2]                              # question 11: one late bag
FORMULA = ['2', '3', '4', '×', '+']            # door 7: a formula with each sign after its two numbers
assert sorted(TURN) == sorted(leaving) == sorted(WALK) == sorted(HOME_ORDER) and set(THREE) < set(leaving)

py_trace, py_two, py_back = listing(here / 'stools_trace.py'), listing(here / 'two_piles.py'), listing(here / 'backspace.py')
for lines in (py_trace, py_two, py_back):
    run(lines)                                 # each listing runs to its end
names, _ = run(py_two)
assert sorted(names['b']) == sorted(leaving)   # the two piles of question 4 hold the stools of the worked example
names, _ = run(py_back)
keys = names['keys']

# Question 7 gives what Python shows for the pile of the worked example. What Java shows is for the learner to say.
names, _ = run(py_stools[:4])
shown_py = str(names['pile'])

# Relak one corner: how many orders of return can happen. For three stools, see question 6.
relak = [{'stools': r['stools'], 'can': f"{r['can']:,}", 'all': f"{r['all']:,}"} for r in table((4, 5, 6, 10))]

out = {
    'py_stools': py_stools, 'jv_stools': jv_stools, 'out_stools': out_stools, 'leaving': leaving, 'film': film, 'turn': TURN,
    'py_trace': py_trace, 'py_two': py_two, 'py_back': py_back, 'keys': keys, 'q2_pile': Q2_PILE, 'gecko_count': GECKO_COUNT,
    'walk': WALK, 'home_order': HOME_ORDER, 'three': THREE, 'six': [list(p) for p in itertools.permutations(THREE)],
    'shown_py': shown_py, 'many': f'{MANY:,}', 'hold': HOLD, 'late': LATE, 'formula': FORMULA, 'relak': relak,
    'limit': f'{sys.getrecursionlimit():,}',
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
