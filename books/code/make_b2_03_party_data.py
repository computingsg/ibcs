# Runs the code of the block party of Blk B2, floor 03 (the mixed review of the floor) and writes what its
# two pages print.
#
#   python3 books/code/make_b2_03_party_data.py            runs Python and Java
#   python3 books/code/make_b2_03_party_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-03-party.json: the ring of the first page, the two listings, and the lines and
# lists that the questions give. Answers to the questions are not written to that file, and this file does not
# state them. They are worked out and checked by a separate file that is kept out of this repository.
import contextlib
import io
import json
import pathlib

from run_java import java_until, listing

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-03-party.json'


def run(lines):
    """Runs lines of Python as a program of its own. Gives back the lines that it printed, and the name of the
    exception that stopped it with the number of the line where it stopped, or None."""
    shown, stop = io.StringIO(), None
    try:
        with contextlib.redirect_stdout(shown):
            exec(compile('\n'.join(lines), 'parcel.py', 'exec'), {})
    except Exception as e:
        tb = e.__traceback__
        while tb.tb_next:
            tb = tb.tb_next
        stop = (type(e).__name__, tb.tb_lineno)
    return (shown.getvalue().rstrip('\n').split('\n') if shown.getvalue() else []), stop


# The first page: the game in both languages.
py_parcel, jv_parcel = listing(here / 'parcel.py'), listing(here / 'Parcel.java')
shown_py, stop = run(py_parcel)
assert stop is None
shown = java_until('\n'.join(jv_parcel), whole=True)
if shown is not None:
    assert shown == (shown_py, None), shown
    print('Python and Java agree on the game.')
# where each job stands in the two listings: the pages name the first two lines by number, and the rest by what they do
at = {'header': 1, 'back': 2, 'start': 4, 'music': 5, 'loop': 6, 'call': 7, 'shown': 8, 'step': 9, 'last': 10}
at_java = {'header': 1, 'back': 2, 'start': 6, 'music': 7, 'loop': 8, 'call': 9, 'shown': 10, 'step': 11, 'last': 13}
jobs = {'header': ('def pick(', 'static int pick('), 'back': ('return seconds % count', 'return seconds % count;'), 'start': ('count = 6', 'int count = 6;'),
        'music': ('music = [', 'int[] music = {'), 'loop': ('for seconds in music:', 'for (int seconds : music) {'), 'call': ('i = pick(count, seconds)', 'int i = pick(count, seconds);'),
        'shown': ('print(i)', 'System.out.println(i);'), 'step': ('count = count - 1', 'count = count - 1;'), 'last': ('print(count, "left")', 'System.out.println(count + " left");')}
for job, (p, j) in jobs.items():
    assert py_parcel[at[job] - 1].strip().startswith(p) and jv_parcel[at_java[job] - 1].strip().startswith(j), job
assert len(py_parcel) == 10 and len(jv_parcel) == 14
COUNT = 6
MUSIC = [11, 7, 8, 15, 5]
assert py_parcel[at['start'] - 1] == 'count = ' + str(COUNT) and py_parcel[at['music'] - 1] == 'music = ' + str(MUSIC) and len(MUSIC) == COUNT - 1
RING = [chr(ord('A') + i) for i in range(COUNT)]

# What the questions give. No answers here.
STEP, START = py_parcel[at['step'] - 1].strip(), py_parcel[at['start'] - 1]      # question 2: the two lines that the gecko moves
MORE = MUSIC + [9, 12]                                                           # question 3: two rounds of music too many
FEW = MUSIC[:3]                                                                  # question 3: a list that runs out
py_while = listing(here / 'parcel_while.py')
assert py_while[:5] == py_parcel[:5] and py_while[5] == 'n = 0' and len(py_while) == 12
assert run(py_while)[0] == shown_py, 'the page says that both programs print the same lines for the music of the first page'
shown_more, stop_more = run(py_parcel[:4] + ['music = ' + str(MORE)] + py_parcel[5:])
assert stop_more == ('ZeroDivisionError', at['back']), 'the page says where the first program stops for the longer list'
shown_few, stop_few = run(py_while[:4] + ['music = ' + str(FEW)] + py_while[5:])
assert stop_few == ('IndexError', 8) and 'music[n]' in py_while[7], 'the page says where the cousin\'s loop stops for the shorter list'
assert run(py_while[:4] + ['music = ' + str(MORE)] + py_while[5:])[1] is None and run(py_parcel[:4] + ['music = ' + str(FEW)] + py_parcel[5:])[1] is None
py_prize_1, py_prize_2 = listing(here / 'prize_by_place.py'), listing(here / 'prize_towel_first.py')
as_if = [{row.strip().replace('elif ', 'if ') for row in version} for version in (py_prize_1, py_prize_2)]
assert as_if[0] == as_if[1] and py_prize_1 != py_prize_2, 'the page says that these are two versions of one rule: the same lines, with the two tests in the other order'
assert py_prize_1[0] == py_prize_2[0] and py_prize_1[5] == py_prize_2[5] and len(py_prize_1) == len(py_prize_2) == 6
PLACES = [1, 3, 4]                                                               # question 4: the calls of the table
TEST = {'count': 4, 'music': [9, 6, 5]}                                          # question 5: a game to test the new function with

out = {
    'py_parcel': py_parcel, 'jv_parcel': jv_parcel, 'count': COUNT, 'music': MUSIC, 'ring': RING, 'at': at, 'at_java': at_java,
    'step': STEP, 'start': START, 'more': MORE, 'few': FEW, 'py_while': py_while[5:], 'while_from': 6,
    'py_prize_1': py_prize_1, 'py_prize_2': py_prize_2, 'places': PLACES, 'test': TEST,
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
