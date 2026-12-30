# Runs the code of the block party of Blk B2, floor 02 (the mixed review of the floor) and writes what its
# two pages print.
#
#   python3 books/code/make_b2_02_party_data.py            runs Python and Java
#   python3 books/code/make_b2_02_party_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-02-party.json: the fridge of the first page, the two listings, and the lines,
# lists and days that the questions give. Answers to the questions are not written to that file, and this file
# does not state them. They are worked out and checked by a separate file that is kept out of this repository.
import contextlib
import io
import json
import pathlib

from run_java import java_until, listing

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-02-party.json'


def run(lines, names=None):
    """Runs lines of Python as a program of its own and gives back its names and the lines that it printed."""
    names, shown = dict(names or {}), io.StringIO()
    with contextlib.redirect_stdout(shown):
        exec('\n'.join(lines), names)
    return names, shown.getvalue().rstrip('\n').split('\n')


# The first page: the fridge as a list of shelves, and a program that goes through every place.
py_fridge, jv_fridge = listing(here / 'fridge.py'), listing(here / 'Fridge.java')
names, shown_py = run(py_fridge)
grid = names['fridge']
shown = java_until('\n'.join(jv_fridge))
if shown is not None:
    assert shown == (shown_py, None), shown
    print('Python and Java agree on the fridge.')
# the page says that lines 1 to 8 do the same jobs in both listings, and that the last line of each prints
assert len(py_fridge) == 9 and len(jv_fridge) == 12
assert py_fridge[8].startswith('print(') and jv_fridge[11].startswith('System.out.println(')
assert [row.strip().rstrip('{;:').strip() for row in py_fridge[3:8]] == ['free = 0', 'for shelf in fridge', 'for day in shelf', 'if day == 0', 'free = free + 1']
assert all(len(shelf) == len(grid[0]) for shelf in grid)

# What the questions give. No answers here.
MILK = {'days': 6, 'first_take': 3, 'keeps': 3, 'left': [1, 2]}      # question 2: one carton a day, and what the volunteer finds
GECKO_DAY = 17                                                       # question 3: the pack that the gecko put away
GECKO = 'fridge[0].append(' + str(GECKO_DAY) + ')'
CHECK = 'for p in range(' + str(len(grid[0])) + '):'                 # question 3: how the other programs read a shelf
LINE = [16, 14, 15, 13]                                              # question 4: the days of the packs on one shelf, in the order in which they came
BY_DAY = sorted(LINE)                                                # question 4: the same packs in order of days
NEW_DAY = 14                                                         # question 4: a new pack
TODAY = 14                                                           # question 5
py_try = listing(here / 'fridge_first_try.py')                       # question 5: a first try that leaves the fridge full
assert GECKO_DAY > max(max(shelf) for shelf in grid) and NEW_DAY in BY_DAY and len(set(LINE)) == len(LINE)
names, _ = run(py_try, {'fridge': [list(shelf) for shelf in grid], 'today': TODAY, 'log': []})
assert names['fridge'] == grid, 'the page says that the first try leaves the fridge full'

out = {
    'py_fridge': py_fridge, 'jv_fridge': jv_fridge, 'grid': grid, 'shelves': len(grid), 'places': len(grid[0]),
    'milk': MILK, 'gecko': GECKO, 'gecko_day': GECKO_DAY, 'check': CHECK, 'line': LINE, 'by_day': BY_DAY, 'new_day': NEW_DAY,
    'today': TODAY, 'py_try': py_try,
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
