# Runs the code of the block party of Blk B2, floor 04 (the mixed review of the floor) and writes what its
# two pages print.
#
#   python3 books/code/make_b2_04_party_data.py            runs Python and Java
#   python3 books/code/make_b2_04_party_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-04-party.json: the trails of question 2, the rows of question 3 and the
# listings of questions 4 and 5. The trails are the places that the printed searches of flat B2.4.2 really
# read. Answers to the questions are not written to that file, and they are not worked out here. They are
# checked by a separate file that is kept out of this repository.
import itertools
import json
import pathlib
import sys

from run_java import listing, run_java

here = pathlib.Path(__file__).parent
gen = here.parent / 'typeset' / 'gen'
out_file = gen / 'b2-04-party.json'
ns = {}
for name in ('linear_search', 'binary_search', 'selection_sort', 'join', 'add', 'find', 'look'):
    exec((here / (name + '.py')).read_text(), ns)


class Reads(list):
    """A list that keeps the places that were read, in order. A place read twice in a row counts once."""

    def __init__(self, items):
        super().__init__(items)
        self.places = []

    def __getitem__(self, k):
        if not self.places or self.places[-1] != k:
            self.places.append(k)
        return list.__getitem__(self, k)


def trail(search, items, target):
    row = Reads(items)
    ns[search](row, target)
    return row.places


# Question 2: the corridor of flat B2.4.2, and four trails of footprints. A, B and C are real runs of the
# printed searches. C is a linear search that starts at the last door: the same function on the corridor
# turned round. D is made up, and no search on this corridor can leave it.
doors = json.loads((gen / 'b2-0402.json').read_text())['doors']
last = len(doors) - 1
trails = [
    dict(name='A', places=trail('linear_search', doors, doors[5])),
    dict(name='B', places=trail('binary_search', doors, doors[10])),
    dict(name='C', places=[last - k for k in trail('linear_search', doors[::-1], doors[13])]),
    dict(name='D', places=[7, 11, 5]),
]
assert [t['places'] for t in trails[:3]] == [[0, 1, 2, 3, 4, 5], [7, 11, 9, 10], [15, 14, 13]]
every_target = [doors[0] - 1 + k / 2 for k in range(2 * (doors[-1] - doors[0]) + 5)]     # on, between and beyond the doors
possible = [trail('binary_search', doors, t) for t in every_target]
possible += [trail('linear_search', doors, t) for t in every_target]
possible += [[last - k for k in trail('linear_search', doors[::-1], t)] for t in every_target]
made_up = trails[3]['places']
assert not any(p[:len(made_up)] == made_up for p in possible), 'trail D must fit no search'
assert sum(p == trails[1]['places'] for p in possible[:len(every_target)]) > 1      # more than one target leaves trail B


# Question 3: two rows, each in order, are joined into one. The page gives the rule in words; join.py is
# the same rule as code. The page prints the two rows, and the count for a selection sort of the eight pairs.
class Counted(int):
    """A size that counts the comparisons made with it."""
    count = 0

    def __lt__(self, other):
        Counted.count += 1
        return int.__lt__(self, other)

    def __gt__(self, other):
        Counted.count += 1
        return int.__gt__(self, other)


def comparisons(function, *rows):
    Counted.count = 0
    out = ns[function](*[[Counted(v) for v in row] for row in rows])
    return Counted.count, out


row_one, row_two = [25, 30, 33, 36], [28, 38, 41, 44]
assert row_one == sorted(row_one) and row_two == sorted(row_two)
eight = [int(v) for v in comparisons('join', row_one, row_two)[1]]
assert eight == sorted(row_one + row_two) and len(set(eight)) == 8
messes = [eight[::-1], row_one + row_two, [36, 41, 25, 44, 30, 38, 28, 33]] + [list(p) for p in itertools.islice(itertools.permutations(eight), 0, 40320, 997)]
selection_eight = {comparisons('selection_sort', mess)[0] for mess in messes}
assert selection_eight == {28}, 'selection sort makes the same comparisons on every mess of eight'
splits = [comparisons('join', list(left), [v for v in eight if v not in left])[0] for left in itertools.combinations(eight, 4)]
assert max(splits) < 28, 'joining never needs as many looks as the sort'

# Question 4: a late guest. The page prints the listings, the row and the size of the late pair.
late = 34
assert late not in eight and eight[0] < late < eight[-1]
grown = list(eight)
ns['add'](grown, late)
assert grown == sorted(eight + [late])

# Question 5: the same search by halving, as a function that calls itself. The page prints the Python
# listing, the first call and an empty table.
assert ns['find'](eight, late, 0, len(eight) - 1) == -1
assert all(ns['find'](eight, v, 0, len(eight) - 1) == i for i, v in enumerate(eight))

# Question 5, last part: both functions on a million numbers in order, and a number that is not there.
# One of them stops with an error in Python and in Java. The page asks which one can run.
million = list(range(0, 2_000_000, 2))
assert len(million) == 1_000_000 and ns['find'](million, 777_777, 0, len(million) - 1) == -1
try:
    ns['look'](million, 777_777, 0)
    sys.exit('look did not stop')
except RecursionError:
    python_stops = True
assert ns['look'](eight, late, 0) == -1 and ns['look'](eight, 38, 0) == eight.index(38)

sizes = range(eight[0] - 5, eight[-1] + 6)
lines = run_java([(here / 'Add.java').read_text(), (here / 'Find.java').read_text(), (here / 'Look.java').read_text()], '''
    int[] eight = {''' + ', '.join(str(v) for v in eight) + '''};
    for (int x = ''' + str(sizes[0]) + '''; x <= ''' + str(sizes[-1]) + '''; x++) {
        int[] a = java.util.Arrays.copyOf(eight, 9);
        add(a, 8, x);
        System.out.println(java.util.Arrays.toString(a) + " " + find(eight, x, 0, 7) + " " + look(eight, x, 0));
    }
    int[] million = new int[1000000];
    for (int i = 0; i < million.length; i++) { million[i] = 2 * i; }
    System.out.println(find(million, 777777, 0, million.length - 1) + " " + find(million, 777778, 0, million.length - 1));
    try {
        System.out.println(look(million, 777777, 0));
    } catch (StackOverflowError e) {
        System.out.println("StackOverflowError");
    }
''')
if lines is not None:
    want = []
    for x in sizes:
        a = list(eight)
        ns['add'](a, x)
        want.append(f"{a} {ns['find'](eight, x, 0, 7)} {ns['look'](eight, x, 0)}")
    want.append(f"{ns['find'](million, 777_777, 0, 999_999)} {ns['find'](million, 777_778, 0, 999_999)}")
    want.append('StackOverflowError')
    assert lines == want, lines[-3:]
    print(f'Python and Java agree on add, find and look for the sizes {sizes[0]} to {sizes[-1]}, and on find for a million numbers. look stops on a million numbers in both: RecursionError and StackOverflowError.')

out = {
    'doors': doors,
    'trails': trails,
    'rows': [row_one, row_two],
    'eight': eight,
    'selection_eight': 28,
    'late': late,
    'py_add': listing(here / 'add.py'),
    'jv_add': listing(here / 'Add.java'),
    'py_find': listing(here / 'find.py'),
    'jv_find_head': listing(here / 'Find.java')[0].rstrip(' {'),
    'first_call': [0, len(eight) - 1],
    'million': f'{len(million):,}',
}
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
