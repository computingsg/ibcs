# Runs the printed listings of flat B2.2.4 (queues: first in, first out) and writes what its pages print.
#
#   python3 books/code/make_b2_0204_data.py            runs Python and Java
#   python3 books/code/make_b2_0204_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0204.json: the listings of the worked example and what they print, the line of
# the worked example call by call, the listings and the lists that the questions give, and two tables from
# code/court_model.py. Answers to the questions are not written to that file, and this file does not state
# them. They are worked out and checked by a separate file that is kept out of this repository.
import contextlib
import io
import itertools
import json
import pathlib

from court_model import moves_to_empty, table
from run_java import java_until, listing

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0204.json'
IMPORTS = 'import java.util.LinkedList;\nimport java.util.Queue;\n'


def run(lines):
    """Runs lines of Python as a program of its own and gives back its names and the lines that it printed."""
    names, shown = {}, io.StringIO()
    with contextlib.redirect_stdout(shown):
        exec('\n'.join(lines), names)
    return names, shown.getvalue().rstrip('\n').split('\n')


# The worked example: four teams join the line, and all four come on court.
py_court, jv_court = listing(here / 'court.py'), listing(here / 'Court.java')
names, out_court = run(py_court)
teams = names['teams']
shown = java_until('\n'.join(jv_court), imports=IMPORTS)
if shown is not None:
    assert shown == (out_court, None), shown
    print('Python and Java agree on the line.')
# the four calls sit on these lines, and the page points at them
assert [py_court[i].strip() for i in (4, 5, 6, 7)] == ['queue.append(team)', 'print(queue[0], len(queue))', 'while len(queue) > 0:', 'team = queue.popleft()']
assert [jv_court[i].strip() for i in (3, 5, 6, 7)] == ['queue.add(team);', 'System.out.println(queue.peek() + " " + queue.size());', 'while (!queue.isEmpty()) {', 'String team = queue.poll();']

# The same evening, call by call: the line after each call, front first, as the first page draws it.
film, line = [], []
for team in teams:
    line.append(team)
    film.append({'call': 'enqueue', 'item': team, 'queue': list(line)})
film.append({'call': 'front', 'item': line[0], 'queue': list(line)})
while len(line) > 0:
    team = line.pop(0)
    film.append({'call': 'dequeue', 'item': team, 'queue': list(line)})
assert ['on court: ' + f['item'] for f in film if f['call'] == 'dequeue'] == out_court[1:]

# What the questions give. No answers here.
TURN = ['White', 'Red', 'Green', 'Blue']       # "Your turn": the teams come in another order
MATCHES = [['Red', 'Blue'], ['Red', 'Gold'], ['Gold', 'Green'], ['Gold', 'White'], ['White', 'Blue']]   # question 5: another evening
THREE = ['Red', 'Blue', 'Green']               # question 6: three teams, in the order in which they join one line
TWO_LINES = [['Red', 'Blue'], ['Green']]       # question 6: a second line at the other gate
MANY = 1000                                    # question 9: a long line
NEEDS = [4, 2, 7, 1, 3]                        # question 11: the minutes that each student needs, front first
SHORT = 10                                     # question 11: the minutes that the teacher has left
MINUTES = 5                                    # a match lasts five minutes
STUDENTS, RATE = 3000, 100                     # door 5: requests in one second, and requests answered in a second
assert sorted(TURN) == sorted(teams) and set(THREE) < set(teams) and THREE == TWO_LINES[0] + TWO_LINES[1]
assert len({team for match in MATCHES for team in match}) == 5

py_trace, py_round, py_buffer, py_front = (listing(here / name) for name in ('court_trace.py', 'court_round.py', 'buffer.py', 'front_index.py'))
for lines in (py_trace, py_round, py_buffer, py_front):
    run(lines)                                 # each listing runs to its end
_, shown = run(py_round)
round_first = shown[0]                         # question 4 gives the first line that its listing prints

out = {
    'py_court': py_court, 'jv_court': jv_court, 'out_court': out_court, 'teams': teams, 'film': film, 'turn': TURN,
    'py_trace': py_trace, 'py_round': py_round, 'round_first': round_first, 'py_buffer': py_buffer, 'py_front': py_front,
    'matches': MATCHES, 'three': THREE, 'six': [list(p) for p in itertools.permutations(THREE)], 'two_lines': TWO_LINES,
    'many': f'{MANY:,}', 'all_moves': f'{moves_to_empty(MANY):,}', 'needs': NEEDS, 'short': SHORT,
    'minutes': MINUTES, 'relak': table((4, 6, 8, 12), MINUTES), 'students': f'{STUDENTS:,}', 'rate': RATE,
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
