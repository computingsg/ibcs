# Runs the printed listings of flat B2.1.1 (variables, data types and scope) and writes what its pages print.
#
#   python3 books/code/make_b2_0101_data.py            runs Python and Java
#   python3 books/code/make_b2_0101_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0101.json: the listings, and the values that the pages show as given.
# Answers to the questions are not written to that file, and this file does not state them. They are worked
# out and checked by a separate file that is kept out of this repository.
import contextlib
import io
import json
import pathlib

from run_java import java_refuses, listing, run_class, run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0101.json'


def run(lines):
    """Runs lines of Python as a program of its own. Gives back its names and what it printed."""
    names, shown = {}, io.StringIO()
    with contextlib.redirect_stdout(shown):
        exec('\n'.join(lines), names)
    return names, shown.getvalue().rstrip('\n').split('\n')


order, tally, early, battery, orders = (listing(here / (name + '.py')) for name in ('one_order', 'tally', 'early', 'battery', 'orders'))

# The worked example: one order, six names. The tags on the page show these values.
names, _ = run(order)
assert (names['unit'], names['boxes'], names['price'], names['kind'], names['paid']) == ('#04-02', 4, 68.8, 'S', True)
assert repr(names['cost']) == '275.2' and type(names['cost']) is float

# The guess on the first page: two orders typed into the chat arrive as text.
assert '2' + '3' == '23'

# The second worked example: the tally. The page says what it prints.
assert tally[3] == '    global total' and tally[5] == '    total = total + boxes'       # the lines that the questions name
tally_prints = run(tally)[1]
assert tally_prints == ['6 275.2']

# The other listings must run as they are printed.
run(early)
run(battery)
orders_print = run(orders)[1]
assert len(orders_print) == 3

# Question 7 gives this number, and question 11 gives this line.
assert repr(3 * 68.80) == '206.39999999999998'
five = run(orders[:11] + ['print(order("#02-06", 5))'])[1]
assert five == ['#02-06: $344.0']

out = {
    'worked': {'boxes': names['boxes'], 'cost': repr(names['cost'])},
    'tally_prints': tally_prints[0],
    'agak': {'printed': '2' + '3'},
    'three_boxes': repr(3 * 68.80),
    'five_boxes': five[0],
    'java_refuses': 'possible lossy conversion from double to int',
}

# The same in Java: each listing prints what its Python prints.
java_order = listing(here / 'OneOrder.java')
java_tally = (here / 'Tally.java').read_text()
java_orders = (here / 'Orders.java').read_text()
lines = run_java([], '\n'.join(java_order) + '''
    System.out.println(unit + " " + boxes + " " + price + " " + kind + " " + paid + " " + cost);
    System.out.println(3 * 68.80);
''')
if lines is not None:
    assert lines == ['#04-02 4 68.8 S true 275.2', out['three_boxes']], lines
    assert run_class(java_tally) == tally_prints
    assert run_class(java_orders) == orders_print
    assert run_class(java_orders.replace('order("#04-02", 2)', 'order("#02-06", 5)'))[0] == five[0]
    refuses = java_refuses(['static void f() { int boxes = 2.5; }'])
    assert refuses == ['incompatible types: ' + out['java_refuses']], refuses
    print('Python and Java agree on the order, the tally and the three lines of the orders.')

out['py_order'] = order
out['jv_order'] = java_order
out['py_tally'] = tally
out['jv_tally'] = listing(here / 'Tally.java')
out['py_early'] = early
out['py_battery'] = battery
out['py_orders'] = orders
out['jv_orders'] = listing(here / 'Orders.java')

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
