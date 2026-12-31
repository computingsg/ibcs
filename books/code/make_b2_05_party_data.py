# Runs the listings of the block party of Blk B2, floor 05, and writes what its two pages print.
# This floor has one flat, so its party is the mixed review of the whole block: floors 01 to 05.
#
#   python3 books/code/make_b2_05_party_data.py            runs Python and Java
#   python3 books/code/make_b2_05_party_data.py --no-java  skips the Java run
#
# Every program runs in an empty folder of its own, with the files that the page gives it (run_files.py).
# It writes books/typeset/gen/b2-05-party.json: the capsule's file, the listings, the row of the first table that the
# page fills in, and the numbers that question 3 gives. Answers to the questions are not written to that file, and
# this file does not state them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib
import sys

from run_files import listing, run_java_many, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-05-party.json'
JAVA = '--no-java' not in sys.argv
sys.path.insert(0, str(here))
from bubble_sort import bubble_sort  # noqa: E402   the printed sort of flat B2.4.3

FLOORS = 12
# The capsule so far: one line from each of six households. What they say looks back at the parties of the block.
# No door is the door of a flat of this book (those are #01-01 to #05-01, with at most five flats on a floor).
CAPSULE = [
    '#09-04: Good morning, future!',
    '#01-07: Void deck still noisy?',
    '#04-08: I won the rice. Twice.',
    '#12-02: Is the lift still slow?',
    '#03-09: Who took my left slipper?',
    '#04-06: Bingo night was the best',
]
for row in CAPSULE:
    assert row[0] == '#' and row[1:3].isdigit() and row[3] == '-' and row[4:6].isdigit() and row[6:8] == ': ' and len(row) <= 34, row
    assert 1 <= int(row[1:3]) <= FLOORS and (int(row[1:3]) > 5 or int(row[4:6]) > 5), row
    assert ': ' not in row[8:] and '\\' not in row and '"' not in row
assert len({row[:6] for row in CAPSULE}) == len(CAPSULE), 'one household, one line'
assert any(int(row[1:3]) == FLOORS for row in CAPSULE), 'the top floor writes too: its count is the last of the list'
capsule_text = ''.join(row + '\n' for row in CAPSULE)

main_py, main_jv = listing(here / 'capsule.py'), listing(here / 'Capsule.java')
add_py, add_jv = listing(here / 'capsule_add.py'), listing(here / 'CapsuleAdd.java')
count_py, count_jv = listing(here / 'capsule_count.py'), listing(here / 'CapsuleCount.java')
assert str(FLOORS) in main_py[0] and str(FLOORS) in main_jv[0], 'the list has one count for each floor'

# the program of the first page must run to its end on the capsule and print the same in both languages
shown = run_python(main_py, {'capsule.txt': capsule_text})
assert shown['stop'] is None and len(shown['out']) == 1 and shown['files'] == {'capsule.txt': capsule_text}
if JAVA:
    java = run_java_many([(main_jv, {'capsule.txt': capsule_text})])[0]
    assert java['stop'] is None and java['out'] == shown['out'] and java['files'] == shown['files']

# the lines that add a household's line must build the capsule as the page prints it, in both languages
def adds_py(rows):
    program = []
    for row in rows:
        program += ['door = ' + json.dumps(row[:6]), 'words = ' + json.dumps(row[8:])] + add_py
    return program


def adds_jv(rows):
    program = ['String door;', 'String words;']
    for n, row in enumerate(rows):
        program += ['door = ' + json.dumps(row[:6]) + ';', 'words = ' + json.dumps(row[8:]) + ';']
        program += [line.replace('FileWriter writer =', 'FileWriter writer%d =' % n).replace('writer.', 'writer%d.' % n) for line in add_jv]
    return program


built = run_python(adds_py(CAPSULE), {})
assert built['stop'] is None and built['files'] == {'capsule.txt': capsule_text}
if JAVA:
    assert run_java_many([(adds_jv(CAPSULE), {})])[0]['files'] == {'capsule.txt': capsule_text}

# the first row of the table of question 1 is filled in on the page
first = CAPSULE[0]
first_row = {'door': first[:6], 'cut': first[1:3], 'index': int(first[1:3]) - 1}

# Question 4: the whole estate joins. The sort is the printed bubble sort of flat B2.4.3, with its comparisons counted.
LINES, MANY = 512, [100, 1000]


class Counted:
    seen = 0

    def __init__(self, value):
        self.value = value

    def __gt__(self, other):
        Counted.seen += 1
        return self.value > other.value


doors = [Counted(n) for n in range(LINES, 0, -1)]
bubble_sort(doors)
assert [d.value for d in doors] == list(range(1, LINES + 1)) and Counted.seen == LINES * (LINES - 1) // 2
estate = {'lines': LINES, 'many': MANY, 'sort': Counted.seen, 'ready': LINES + Counted.seen}

# Question 2: the two doors that part (a) asks about. One has written. The other has the same digits in another order.
ASKED = ['#04-08', '#08-04']
assert sum(row[:6] == ASKED[0] for row in CAPSULE) == 1 and not any(row[:6] == ASKED[1] for row in CAPSULE)
assert sorted(ASKED[0]) == sorted(ASKED[1])

# Question 5: the function that calls itself must count the capsule's lines in both languages. Python stops it on
# a long file and Java does not, and the page says so.
SHORT, LONG = 3, 3000
call_py = count_py + ['reader = open("capsule.txt", "r")', 'print(count(reader))', 'reader.close()']
call_jv = count_jv + ['public static void main(String[] args) throws IOException {',
                      '    BufferedReader reader = new BufferedReader(new FileReader("capsule.txt"));',
                      '    System.out.println(count(reader));', '    reader.close();', '}']
long_text = ''.join('#%02d-%02d: line %d\n' % (1 + n % FLOORS, 1 + n % 9, n) for n in range(LONG))
counted = run_python(call_py, {'capsule.txt': capsule_text})
too_deep = run_python(call_py, {'capsule.txt': long_text})
assert counted['stop'] is None and counted['out'] == [str(len(CAPSULE))]
assert too_deep['stop'].startswith('RecursionError'), too_deep['stop']
if JAVA:
    a, b = run_java_many([(call_jv, {'capsule.txt': capsule_text}), (call_jv, {'capsule.txt': long_text})], whole=True)
    assert a['stop'] is None and a['out'] == counted['out']
    assert b['stop'] is None and b['out'] == [str(LONG)], 'Java counts a file of this length'

out = {
    'floors': FLOORS, 'capsule': CAPSULE,
    'py_main': main_py, 'jv_main': main_jv, 'py_add': add_py, 'jv_add': add_jv, 'py_count': count_py, 'jv_count': count_jv,
    'first_row': first_row,
    'estate': estate,
    'asked': ASKED,
    'deep': {'short': SHORT, 'long': LONG},
    'python': '.'.join(str(part) for part in sys.version_info[:2]),
}
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
