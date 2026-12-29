# Runs the printed listings of flat B2.4.1 (Big O) and writes the numbers that its pages print.
#
#   python3 books/code/make_b2_0401_data.py            runs Python and Java
#   python3 books/code/make_b2_0401_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0401.json. Every count on the pages is made here by running the printed
# functions on lists whose items count how often they are compared. Answers to the questions are not
# written to that file. They are checked by a separate file that is kept out of this repository.
import json
import pathlib

from run_java import java_strings, listing, run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0401.json'
ns = {}
for name in ('count_dish', 'has_repeat', 'counted_twice', 'binary_search'):
    exec((here / (name + '.py')).read_text(), ns)
count_dish, has_repeat, counted_twice, binary_search = ns['count_dish'], ns['has_repeat'], ns['counted_twice'], ns['binary_search']


class Counted(str):
    """A dish that counts every comparison made with it."""
    seen = 0

    def __eq__(self, other):
        Counted.seen += 1
        return str.__eq__(self, other)

    __hash__ = str.__hash__


def comparisons(function, *args):
    Counted.seen = 0
    result = function(*args)
    return result, Counted.seen


def different(n):
    """n dishes with no repeat: the worst case for has_repeat."""
    return [Counted('dish ' + str(k)) for k in range(n)]


# The list on the notice board: eight households, and three of them bring fried bee hoon.
sheet = ['fried bee hoon', 'chicken curry', 'agar-agar', 'fried bee hoon', 'sambal eggs', 'fruit', 'fried bee hoon', 'ondeh-ondeh']
# After two households change their minds, no dish is repeated.
changed = ['fried bee hoon', 'chicken curry', 'agar-agar', 'mee siam', 'sambal eggs', 'fruit', 'chicken wings', 'ondeh-ondeh']
assert len(sheet) == len(changed) == 8 and len(set(changed)) == 8

bee, steps_b = comparisons(count_dish, [Counted(d) for d in sheet], 'fried bee hoon')
found, steps_c_sheet = comparisons(has_repeat, [Counted(d) for d in sheet])
none, steps_c_changed = comparisons(has_repeat, [Counted(d) for d in changed])
assert (bee, steps_b) == (3, 8) and (found, steps_c_sheet) == (True, 3) and (none, steps_c_changed) == (False, 28)

# The table of the worked example: the worst case as the list doubles.
sizes = [8, 16, 32, 64]
table = []
for n in sizes:
    b = comparisons(count_dish, different(n), 'fried bee hoon')[1]
    c = comparisons(has_repeat, different(n))[1]
    assert b == n and c == n * (n - 1) // 2
    table.append(dict(n=n, first=1, count=b, repeat=c))


def turns(n, step):
    """Question 1: the loop  i = 1; while i < n: i = step(i)  and how often it turns."""
    i, t = 1, 0
    while i < n:
        i = step(i)
        t += 1
    return t


loops = [dict(n=n, add=turns(n, lambda i: i + 1), double=turns(n, lambda i: i * 2)) for n in (16, 32, 64, 1_000_000)]
assert [x['double'] for x in loops] == [4, 5, 6, 20]


def all_pairs(n):
    """Question 2: the inner loop from 0, and from i + 1."""
    full = sum(1 for i in range(n) for j in range(n))
    later = sum(1 for i in range(n) for j in range(i + 1, n))
    return full, later


grid = {str(n): all_pairs(n) for n in (5, 100, 200)}
assert grid['5'] == (25, 10)


def reads(n):
    """The most turns of the loop of the binary search next door, on a sorted list of n items.
    Each turn reads the middle item, so this is the count that flat B2.4.2 calls the reads."""
    def turns(target):
        # every index that the printed search reads is one turn of its loop
        seen = set()

        class Spy(list):
            def __getitem__(self, k):
                seen.add(k)
                return list.__getitem__(self, k)
        binary_search(Spy(range(0, 2 * n, 2)), target)
        return len(seen)
    return max(turns(t) for t in range(-1, 2 * n + 1))


mystery = [dict(n=n, w=12, x=7 * n, y=reads(n), z=comparisons(has_repeat, different(n))[1]) for n in (100, 200, 400)]
assert [m['y'] for m in mystery] == [7, 8, 9]

growth = [comparisons(has_repeat, different(n))[1] for n in (10, 100, 1000)]
assert growth == [45, 4950, 499500]

# Question 11: the forms of a census. The function makes a list with one place for every household number.
forms = [5, 2, 7, 2, 9]
assert counted_twice(forms, 10) is True and counted_twice([5, 2, 7, 9], 10) is False

out = {
    'sheet': sheet,
    'changed': changed,
    'worked': dict(n=8, bee=bee, count=steps_b, repeat_sheet=steps_c_sheet, repeat_changed=steps_c_changed),
    'table': table,
    'loops': loops,
    'grid': grid,
    'mystery': mystery,
    'growth': growth,
}

lines = run_java([(here / 'CountDish.java').read_text(), (here / 'HasRepeat.java').read_text(), (here / 'CountedTwice.java').read_text()], f'''
    String[] sheet = {java_strings(sheet)};
    String[] changed = {java_strings(changed)};
    System.out.println(countDish(sheet, "fried bee hoon") + " " + hasRepeat(sheet) + " " + hasRepeat(changed));
    System.out.println(countedTwice(new int[] {{5, 2, 7, 2, 9}}, 10) + " " + countedTwice(new int[] {{5, 2, 7, 9}}, 10));
''')
if lines is not None:
    assert lines == ['3 true false', 'true false'], lines
    print('Python and Java agree on the potluck list and on the census forms.')

out['py_count'] = listing(here / 'count_dish.py')
out['py_repeat'] = listing(here / 'has_repeat.py')
out['jv_count'] = listing(here / 'CountDish.java')
out['jv_repeat'] = listing(here / 'HasRepeat.java')
out['py_counted'] = listing(here / 'counted_twice.py')
out['jv_counted'] = listing(here / 'CountedTwice.java')

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
