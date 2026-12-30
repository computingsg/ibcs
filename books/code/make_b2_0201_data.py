# Runs the printed listings of flat B2.2.1 (static and dynamic data structures) and writes what its pages print.
#
#   python3 books/code/make_b2_0201_data.py            runs Python and Java
#   python3 books/code/make_b2_0201_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0201.json: the two listings of the worked example, the row of poles and the tree as
# they stand after its last line, the first row of the table of question 1, which the page gives as an example, and
# the bytes that a Python list takes as it grows. Answers to the questions are not written to that file, and this
# file does not state them. They are worked out and checked by a separate file that is kept out of this repository.
import contextlib
import io
import json
import pathlib
import re
import subprocess
import sys

from run_java import java_until, listing

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0201.json'
IMPORTS = 'import java.util.ArrayList;\nimport java.util.Arrays;\n'

python, java = listing(here / 'poles.py'), listing(here / 'Poles.java')
assert len(python) == len(java), 'the two listings do the same job on the same line'

# The worked example: the row of poles and the tree after the last line.
names = {}
exec('\n'.join(python), names)
poles, tree = names['poles'], names['tree']
assert len(poles) == int(re.search(r'\* (\d+)', python[0]).group(1))


def java_text(items):
    return '[' + ', '.join('null' if item is None else item for item in items) + ']'


shown = java_until('\n'.join(java + [
    'System.out.println(poles.length + " " + Arrays.toString(poles));',
    'System.out.println(tree.size() + " " + tree);']), imports=IMPORTS)
if shown is not None:
    assert shown == ([str(len(poles)) + ' ' + java_text(poles), str(len(tree)) + ' ' + java_text(tree)], None), shown
    print('Python and Java agree on the poles and on the tree.')

after = {'poles': list(poles), 'tree': list(tree)}

# Question 1 carries on from there. The page gives its first row as an example, so that row is worked out here.
# The other rows are answers: they are not worked out in this file.
BIRD = 'white-eye'                               # the bird that the last two columns follow
first_event = ['poles[2] = "bulbul"', 'tree.append("bulbul")']
exec('\n'.join(first_event), names)
row = {'len_poles': len(poles), 'empty': poles.count(None), 'len_tree': len(tree), 'at_poles': poles.index(BIRD), 'at_tree': tree.index(BIRD)}

# One cage too many: both languages stop at a place that the row does not have. The page prints Java's message
# with gaps for its two numbers, so only the shape of the message is checked here.
full = 'String[] poles = {"dove", "shama", "bulbul", "white-eye", "shama", "dove"};'
stopped = java_until(full + '\npoles[poles.length] = "dove";')
if stopped is not None:
    assert stopped[0] == [] and re.search(r'ArrayIndexOutOfBoundsException: Index \d+ out of bounds for length \d+$', stopped[1]), stopped
try:
    exec('poles = [None] * 6\npoles[len(poles)] = "dove"', {})
    raise SystemExit('Python did not stop at a place that the row does not have')
except IndexError:
    pass

# The bytes that a list takes as it grows, as this computer's Python counts them. A fresh Python runs the listing.
room = listing(here / 'list_room.py')
done = subprocess.run([sys.executable, '-I', str(here / 'list_room.py')], capture_output=True, text=True, check=True)
sizes = [[int(n) for n in line.split()] for line in done.stdout.strip().split('\n')]
assert [n for n, size in sizes] == list(range(len(sizes))) and len(sizes) == 10
jumps = [n for (n, size), (m, before) in zip(sizes[1:], sizes) if size > before]
steps = {size - before for (n, size), (m, before) in zip(sizes[1:], sizes) if size > before}
# The door is written for a list that takes more room three times in nine appends, a few places at a time.
assert len(jumps) == 3 and all(step % 8 == 0 for step in steps), \
    'this Python grows its lists in another way: write the door for these numbers ' + str(sizes)

# The letter from #04-02 gives the most places that the block's own binary search reads among 1,000 sorted names.
class Counted(list):
    def __getitem__(self, index):
        self.read.add(index)
        return super().__getitem__(index)


scope = {}
exec((here / 'binary_search.py').read_text(), scope)
NAMES = 1000
names = Counted(range(NAMES))
looks = 0
for target in [-1] + list(range(NAMES)) + [NAMES]:
    names.read = set()
    scope['binary_search'](names, target)
    looks = max(looks, len(names.read))

out = {
    'py_poles': python, 'jv_poles': java,
    'after': after,
    'bird': BIRD, 'first_event': first_event, 'row_a': row,
    'py_room': room, 'sizes': sizes, 'empty_list': sizes[0][1],
    'names': NAMES, 'looks': looks,
    'python': '.'.join(str(part) for part in sys.version_info[:2]),
}
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
