# Runs the printed listings of flat B2.4.3 (bubble sort and selection sort) and writes what its pages print.
#
#   python3 books/code/make_b2_0403_data.py            runs Python and Java
#   python3 books/code/make_b2_0403_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0403.json. The rows of the worked example are made by running the printed
# functions on a row that counts: every size counts the comparisons made with it, and the row counts the
# writes, two for each swap. Answers to the questions are not written to that file. They are checked by a
# separate file that is kept out of this repository.
import itertools
import json
import pathlib

from run_java import listing, run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0403.json'
ns = {}
for name in ('bubble_sort', 'selection_sort', 'bubble_sort_stop'):
    exec((here / (name + '.py')).read_text(), ns)
bubble_sort, selection_sort, bubble_sort_stop = ns['bubble_sort'], ns['selection_sort'], ns['bubble_sort_stop']


class Watch:
    """Watches one run of a sort: every comparison, every write, and the row at the end of each pass.
    Pass 1 of a sort of n items ends after n - 1 comparisons, pass 2 after n - 2 more, and so on."""

    def start(self, row):
        self.row = row
        self.looks = []      # one entry for each comparison: the row before it, the two sizes, the result
        self.writes = 0
        self.passes = []     # one entry for each pass: the row after it, its comparisons and its swaps
        self.ends = set(itertools.accumulate(range(len(row) - 1, 0, -1)))
        self.done = (0, 0)   # comparisons and writes at the end of the last pass

    def looked(self, left, right, result):
        if len(self.looks) in self.ends and len(self.looks) > self.done[0]:
            self.cut()
        self.looks.append(dict(row=[int(x) for x in self.row], left=int(left), right=int(right), result=result))

    def cut(self):
        self.passes.append(dict(row=[int(x) for x in self.row], looks=len(self.looks) - self.done[0], swaps=(self.writes - self.done[1]) // 2))
        self.done = (len(self.looks), self.writes)


watch = Watch()


class Size(int):
    """A slipper size that reports every comparison made with it."""

    def __gt__(self, other):
        result = int.__gt__(self, other)
        watch.looked(self, other, result)
        return result

    def __lt__(self, other):
        result = int.__lt__(self, other)
        watch.looked(self, other, result)
        return result


class Row(list):
    """A row of slippers that counts every write. A swap is two writes."""

    def __setitem__(self, k, v):
        watch.writes += 1
        list.__setitem__(self, k, v)


def run(sort, sizes):
    """The passes of one sort on one row, with the totals."""
    row = Row(Size(s) for s in sizes)
    watch.start(row)
    sort(row)
    if len(watch.looks) > watch.done[0]:
        watch.cut()
    assert [int(x) for x in row] == sorted(sizes), (sort.__name__, sizes)
    return dict(passes=watch.passes, looks=len(watch.looks), swaps=watch.writes // 2, first=watch.looks[:len(sizes) - 1])


# The worked example: five pairs of slippers outside the door.
door = [40, 28, 43, 34, 37]
b, s = run(bubble_sort, door), run(selection_sort, door)
assert (b['looks'], b['swaps'], s['looks'], s['swaps']) == (10, 5, 10, 3)
assert [p['looks'] for p in b['passes']] == [p['looks'] for p in s['passes']] == [4, 3, 2, 1]
# pass 1 of bubble sort, one comparison at a time: the row before it, where the two neighbours stand, and what happens
steps = [dict(row=k['row'], at=k['row'].index(k['left']), swap=k['result']) for k in b['first']]
assert [x['at'] for x in steps] == [0, 1, 2, 3]
# selection sort: the row before each pass, the place to fill and the place of the smallest of the rest
before = [door] + [p['row'] for p in s['passes'][:-1]]
picks = [dict(row=r, fill=i, small=r.index(min(r[i:])), swaps=p['swaps'], looks=p['looks']) for i, (r, p) in enumerate(zip(before, s['passes']))]
assert [(x['small'] != x['fill']) == (x['swaps'] == 1) for x in picks] == [True] * 4

# Your turn: three pairs.
turn = [38, 26, 31]
run(bubble_sort, turn), run(selection_sort, turn)

# The stairs: six pairs, and four starting orders of the same six sizes.
rack = [36, 41, 25, 44, 30, 38]
tidy = sorted(rack)
orders = dict(A=tidy, B=tidy[::-1], C=tidy[1:] + tidy[:1], D=tidy[-1:] + tidy[:-1])
for row in [rack] + list(orders.values()):
    for sort in (bubble_sort, selection_sort, bubble_sort_stop):
        assert run(sort, row)['looks'] <= 15
# Question 10 prints another row of six after two passes of each sort. Its starting order is not printed.
mixed = [33, 27, 45, 31, 39, 24]
after_two = dict(bubble=run(bubble_sort, mixed)['passes'][1]['row'], selection=run(selection_sort, mixed)['passes'][1]['row'])
# each row gives its sort away: the two biggest at the end, or the two smallest at the front, and never both
low, high = sorted(mixed)[:2], sorted(mixed)[-2:]
assert after_two['bubble'][-2:] == high and after_two['bubble'][:2] != low
assert after_two['selection'][:2] == low and after_two['selection'][-2:] != high


# Relak one corner: a stack of prata, top first. One flip turns over the top k of them.
def flips_needed():
    """The fewest flips that put every stack of five in order, found by trying all of them."""
    goal = (1, 2, 3, 4, 5)
    best, queue = {goal: 0}, [goal]
    for stack in queue:
        for k in range(2, 6):
            new = stack[:k][::-1] + stack[k:]
            if new not in best:
                best[new] = best[stack] + 1
                queue.append(new)
    return best


def plain_way(stack):
    """Bring the biggest that is not yet in place to the top, then flip it down to its place."""
    stack, flips = list(stack), []
    for size in range(len(stack), 1, -1):
        if stack[size - 1] == size:
            continue
        at = stack.index(size)
        if at > 0:
            stack[:at + 1] = stack[at::-1]
            flips.append(at + 1)
        stack[:size] = stack[size - 1::-1]
        flips.append(size)
    assert stack == sorted(stack)
    return flips


best = flips_needed()
assert len(best) == 120 and max(best.values()) == 5
prata = (4, 1, 5, 2, 3)
assert best[prata] == 4 and len(plain_way(prata)) == 7

out = {
    'door': door,
    'bubble': dict(steps=steps, passes=b['passes'], looks=b['looks'], swaps=b['swaps']),
    'selection': dict(picks=picks, end=s['passes'][-1]['row'], looks=s['looks'], swaps=s['swaps']),
    'turn': turn,
    'rack': rack,
    'orders': orders,
    'after_two': after_two,
    'prata': dict(stack=list(prata), best=best[prata], plain=len(plain_way(prata)), hardest=max(best.values())),
}

rows = [door, turn, rack, mixed] + list(orders.values())
java = lambda r: 'new int[] {' + ', '.join(str(x) for x in r) + '}'
lines = run_java([(here / (f + '.java')).read_text() for f in ('BubbleSort', 'SelectionSort', 'BubbleSortStop')], '''
    int[][] rows = {''' + ', '.join('{' + ', '.join(str(x) for x in r) + '}' for r in rows) + '''};
    for (int[] row : rows) {
        int[] one = row.clone(), two = row.clone(), three = row.clone();
        bubbleSort(one);
        selectionSort(two);
        bubbleSortStop(three);
        System.out.println(java.util.Arrays.toString(one) + java.util.Arrays.toString(two) + java.util.Arrays.toString(three));
    }
''')
if lines is not None:
    assert lines == [str(sorted(r)) * 3 for r in rows], lines
    print('Python and Java agree on all', len(rows), 'rows, for the three sorts.')

out['py_bubble'] = listing(here / 'bubble_sort.py')
out['py_selection'] = listing(here / 'selection_sort.py')
out['jv_bubble'] = listing(here / 'BubbleSort.java')
out['jv_selection'] = listing(here / 'SelectionSort.java')
out['py_stop'] = listing(here / 'bubble_sort_stop.py')
out['jv_stop'] = listing(here / 'BubbleSortStop.java')

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
