# Runs the printed listings and writes the numbers that the sample pages print.
#
#   python3 books/code/make_sample_data.py            runs Python and Java
#   python3 books/code/make_sample_data.py --no-java  skips the Java run when no JDK is installed
#
# It writes books/typeset/gen/b2-0402.json. Only what is printed on the pages goes into that file:
# the corridor, the worked example and the four listings. Answers to the questions are not made here.
# They are checked by a separate file that is kept out of this repository.
import json, pathlib, shutil, subprocess, sys, tempfile, textwrap

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0402.json'

ns = {}
exec((here / 'binary_search.py').read_text(), ns)
exec((here / 'linear_search.py').read_text(), ns)
binary_search, linear_search = ns['binary_search'], ns['linear_search']


def trace(items, target):
    """The printed binary search again, with one row for every read."""
    rows, low, high = [], 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        row = dict(low=low, high=high, mid=mid, value=items[mid])
        if items[mid] == target:
            row['act'] = 'found'
            rows.append(row)
            return rows, mid
        if items[mid] < target:
            row['act'] = 'right'
            low = mid + 1
        else:
            row['act'] = 'left'
            high = mid - 1
        rows.append(row)
    return rows, -1


# The corridor of the worked example: 16 doors in order, with three numbers missing.
doors = [101, 102, 103, 105, 106, 107, 108, 109, 110, 111, 112, 115, 116, 117, 118, 119]
assert doors == sorted(doors) and len(doors) == 16

# The trace above must agree with the printed function for every target, present or missing.
for target in range(100, 121):
    assert trace(doors, target)[1] == binary_search(doors, target) == linear_search(doors, target), target

rows, index = trace(doors, 116)
assert index == 12 and len(rows) == 4

# Question 2 prints two corridors with the same eight doors: one in order, one jumbled.
A = [101, 102, 103, 105, 106, 107, 108, 109]
B = [106, 101, 109, 103, 108, 102, 107, 105]
assert sorted(B) == A

out = {
    'doors': doors,
    'worked': dict(target=116, rows=rows, index=index, reads=len(rows)),
    'turn': dict(target=102),
    'l1': dict(A=A, B=B, target=108),
    'linear_reads': linear_search(doors, 116) + 1,
}

# The printed Java must give the same results as the printed Python.
java = (here / 'BinarySearch.java').read_text()
java_linear = (here / 'LinearSearch.java').read_text()
if '--no-java' in sys.argv:
    print('Java was not run.')
elif not shutil.which('javac'):
    sys.exit('No JDK found. Install one, or pass --no-java to skip the Java run.')
else:
    targets = list(range(100, 121))
    program = 'public class Main {\n' + textwrap.indent(java, '    ') + textwrap.indent(java_linear, '    ') + '''
    public static void main(String[] args) {
        int[] doors = {''' + ', '.join(str(d) for d in doors) + '''};
        for (int target = 100; target <= 120; target++) {
            System.out.println(binarySearch(doors, target) + " " + linearSearch(doors, target));
        }
    }
}
'''
    with tempfile.TemporaryDirectory() as folder:
        source = pathlib.Path(folder) / 'Main.java'
        source.write_text(program)
        subprocess.run(['javac', '-d', folder, str(source)], check=True, capture_output=True)
        lines = subprocess.run(['java', '-cp', folder, 'Main'], check=True, capture_output=True, text=True).stdout.strip().split('\n')
    for target, line in zip(targets, lines):
        b, l = (int(x) for x in line.split())
        assert b == binary_search(doors, target) and l == linear_search(doors, target), (target, line)
    print('Python and Java agree on', len(targets), 'targets.')

# The listings, line by line, as the pages print them.
out['py'] = (here / 'binary_search.py').read_text().rstrip('\n').split('\n')
out['jv'] = java.rstrip('\n').split('\n')
out['lin'] = (here / 'linear_search.py').read_text().rstrip('\n').split('\n')
out['jlin'] = java_linear.rstrip('\n').split('\n')

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
