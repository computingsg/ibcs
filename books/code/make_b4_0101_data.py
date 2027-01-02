# Runs the printed listings of flat B4.1.1 (what makes an ADT?) and writes what its pages print.
#
#   python3 books/code/make_b4_0101_data.py            runs Python and Java
#   python3 books/code/make_b4_0101_data.py --no-java  skips the Java run
#
# The flat follows one abstract data type, CreditBook: the credit book of a provision shop, with three operations and
# three rules. Two classes keep the promise (credit_book.py; CreditBook.java, TotalBook.java, EntryBook.java with
# CreditEntry.java), and one short program uses it (credit_shop.py, CreditShop.java). The pages print the program and
# the promise, and not the two classes. Question 3 prints the first lines of `pay` of a copy of TotalBook in which the
# gecko has changed one sign: this file makes that copy from the class.
#
# It writes books/typeset/gen/b4-0101.json: the program in both languages, what each class holds after its last line,
# the first row of question 2, the gecko's lines, and the numbers of questions 3 and 5.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import json
import pathlib
import random
import sys

from run_java import listing, run_classes
from run_python import python_names, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b4-0101.json'
JAVA = '--no-java' not in sys.argv
IMPORTS = 'import java.util.ArrayList;\nimport java.util.HashMap;\n'


def java_class(name):
    """A class of this flat as text, without its imports: run_classes sets them at the top of the one file that it compiles."""
    return '\n'.join(line for line in listing(here / (name + '.java')) if not line.startswith('import ')).strip('\n')


book_py = listing(here / 'credit_book.py')
shop_py = listing(here / 'credit_shop.py')
shop_jv = [line[8:] for line in listing(here / 'CreditShop.java')[2:-2]]
java_classes = [java_class(name) for name in ('CreditBook', 'CreditEntry', 'TotalBook', 'EntryBook')]
assert listing(here / 'CreditShop.java')[:2] == ['public class CreditShop {', '    public static void main(String[] args) {']
assert len(shop_py) == len(shop_jv) == 6, 'the program has the same six lines in both languages'
assert shop_py[0] == 'book = TotalBook()' and shop_jv[0] == 'CreditBook book = new TotalBook();', 'line 1 is the only line that names a class'
assert sum('TotalBook' in line for line in shop_py) == sum('TotalBook' in line for line in shop_jv) == 1
# the widths that the page is set for, in characters
assert max(len(line) for line in shop_py) <= 26 and max(len(line) for line in shop_jv) <= 40

# ---------- the program with either class, in both languages ----------
swapped_py = [shop_py[0].replace('TotalBook', 'EntryBook')] + shop_py[1:]
swapped_jv = [shop_jv[0].replace('new TotalBook', 'new EntryBook')] + shop_jv[1:]
prints = run_python(book_py + [''] + shop_py)
assert len(prints) == 1 and run_python(book_py + [''] + swapped_py) == prints, 'line 6 prints the same with either class'
if JAVA:
    for lines in (shop_jv, swapped_jv):
        assert run_classes(java_classes, '\n'.join(lines), IMPORTS) == prints, 'Java prints the same'


def total_of(book):
    return dict(book._TotalBook__total)


def entries_of(book):
    return list(book._EntryBook__entries)


# what each class holds after line 6, as the page draws it
after_total = total_of(python_names(book_py + [''] + shop_py)['book'])
after_entries = entries_of(python_names(book_py + [''] + swapped_py)['book'])
assert list(after_total) == ['tailor', 'driver'] and len(after_entries) == 4
assert all(sum(d for who, d in after_entries if who == name) == n for name, n in after_total.items()), 'the entries of a customer add up to the total'

# ---------- question 2: the first of the four calls that follow ----------
first = 'book.buy("driver", 4)'
with_total = python_names(book_py + [''] + shop_py + ['back = ' + first])
with_entries = python_names(book_py + [''] + swapped_py + ['back = ' + first])
assert with_total['back'] is None and with_entries['back'] is None, 'buy gives back nothing'
row_1 = {'call': first, 'total': total_of(with_total['book'])['driver'], 'entries': len(entries_of(with_entries['book']))}
calls = [first, 'book.pay("driver", 10)', 'book.pay("driver", 6)', 'book.owes("nurse")']     # the page prints the calls, and only row 1 is filled in

# ---------- question 3: the gecko's copy ----------
right, wrong = 'if dollars > self.owes(name):', 'if dollars >= self.owes(name):'
total_py = book_py[book_py.index('class TotalBook:'):book_py.index('class EntryBook:')]
assert sum(right in line for line in total_py) == 1
gecko_py = [line.replace(right, wrong).replace('class TotalBook', 'class GeckoBook') for line in total_py]
at = gecko_py.index('    def pay(self, name, dollars):')
pay_py = [line[4:] for line in gecko_py[at:at + 3]]
right_jv, wrong_jv = 'if (dollars > owes(name)) {', 'if (dollars >= owes(name)) {'
total_jv = java_class('TotalBook')
assert total_jv.count(right_jv) == 1
gecko_jv = total_jv.replace(right_jv, wrong_jv).replace('class TotalBook', 'class GeckoBook')
lines_jv = gecko_jv.split('\n')
at = lines_jv.index('    public boolean pay(String name, int dollars) {')
pay_jv = [line[4:] for line in lines_jv[at:at + 4]]
assert pay_py[-1].strip() == 'return False' and pay_jv[-2:] == ['        return false;', '    }']
debt, payments = 7, [3, 7, 9]
tests = [f'book = {{0}}()\nbook.buy("tailor", {debt})\nprint(book.pay("tailor", {p}), book.owes("tailor"))' for p in payments]
tests_jv = [f'CreditBook b{p} = new {{0}}();\nb{p}.buy("tailor", {debt});\nSystem.out.println(b{p}.pay("tailor", {p}) + " " + b{p}.owes("tailor"));' for p in payments]
seen = {}
for name in ('TotalBook', 'EntryBook', 'GeckoBook'):
    seen[name] = run_python(book_py + [''] + gecko_py + [''] + '\n'.join(t.replace('{0}', name) for t in tests).split('\n'))
    if JAVA:
        in_java = run_classes(java_classes + [gecko_jv], '\n'.join(t.replace('{0}', name) for t in tests_jv), IMPORTS)
        assert in_java == [line.replace('True', 'true').replace('False', 'false') for line in seen[name]], (name, in_java)
assert seen['TotalBook'] == seen['EntryBook'], 'both implementations keep the rules in the three tests'
assert seen['GeckoBook'] != seen['TotalBook'], 'the three tests are enough to catch the copy'

# ---------- the two classes against the rules, call by call ----------
names = python_names(book_py)
rng = random.Random(411)
books, debts = [names['TotalBook'](), names['EntryBook']()], {}
for _ in range(3000):
    who, dollars = rng.choice('abcde'), rng.randint(1, 9)
    owed, kind = debts.get(who, 0), rng.random()
    if kind < 0.45:
        debts[who], want = owed + dollars, None
        got = [b.buy(who, dollars) for b in books]
    elif kind < 0.8:
        want = dollars <= owed                                   # rule C
        debts[who] = owed - dollars if want else owed            # rule A
        got = [b.pay(who, dollars) for b in books]
    else:
        want, got = owed, [b.owes(who) for b in books]           # rules A and B
    assert got == [want, want], (who, dollars, want, got)

# ---------- question 5: a longer book ----------
long_book = {'entries': 400, 'own': 8, 'customers': 50}
assert long_book['own'] * long_book['customers'] == long_book['entries'], 'every customer has the same number of entries, so each question goes through the same list'

out_file.write_text(json.dumps({
    'note': 'Written by code/make_b4_0101_data.py from the printed listings. Do not edit by hand.',
    'py': shop_py, 'jv': shop_jv, 'prints': prints[0],
    'after': {'total': [[who, n] for who, n in after_total.items()], 'entries': [[who, d] for who, d in after_entries]},
    'q2': {'calls': calls, 'row_1': row_1},
    'q3': {'py': pay_py, 'jv': pay_jv, 'debt': debt, 'payments': payments},
    'q5': long_book,
}, ensure_ascii=False, indent=1) + '\n')
print(f'{out_file.name}: written' + ('' if JAVA else ' (Java was not run)'))
