# Runs the code of the block party of Blk B2, floor 01 (the mixed review of the floor) and writes what its
# two pages print.
#
#   python3 books/code/make_b2_01_party_data.py            runs Python and Java
#   python3 books/code/make_b2_01_party_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-01-party.json: the columns of the house rules, the listings, the calls of
# question 1, the gecko's line and its test, the two tries at an upgrade and the calls of the last question.
# This file checks only what the pages give: that the calls on the left of question 1 fit the rules, that the
# gecko's line passes the test of three balls, and what the pages say about the two tries. Answers to the
# questions are not written to that file, and this file does not state them. They are worked out and checked
# by a separate file that is kept out of this repository.
import contextlib
import io
import json
import pathlib

from run_java import java_strings, java_until, listing, run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-01-party.json'

py_bingo, jv_bingo = listing(here / 'bingo.py'), listing(here / 'Bingo.java')
py_night, jv_night_file = listing(here / 'bingo_night.py'), listing(here / 'BingoNight.java')
jv_night = jv_night_file[:jv_night_file.index('}') + 1]
assert jv_night[-1] == '}' and not any('main' in row for row in jv_night), 'the page prints the Java up to the end of count'


def outcome(function, *values):
    """What a call gives, as text. A call that raises an exception gives the word stops."""
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            return str(function(*values)).lower()
    except Exception:
        return 'stops'


def python_with(lines, changes=None):
    """The functions of a listing. changes puts other lines in place of one line: {line number: [new lines]}."""
    rows = []
    for number, row in enumerate(lines, start=1):
        if changes and number in changes:
            indent = row[:len(row) - len(row.lstrip())]
            rows += [indent + new for new in changes[number]]
        else:
            rows.append(row)
    names = {}
    exec('\n'.join(rows), names)
    return names


def java_with(lines, changes=None):
    rows = []
    for number, row in enumerate(lines, start=1):
        if changes and number in changes:
            indent = row[:len(row) - len(row.lstrip())]
            rows += [indent + new for new in changes[number]]
        else:
            rows.append(row)
    return '\n'.join(rows) + '\n'


bingo = python_with(py_bingo)
balls = 75

# The house rules: the letter of each ball, as the printed function gives it. The page prints the first and
# the last ball of each column.
columns = []
for ball in range(1, balls + 1):
    name = bingo['letter'](ball)
    if not columns or columns[-1]['letter'] != name:
        columns.append(dict(letter=name, low=ball, high=ball))
    columns[-1]['high'] = ball
assert ''.join(column['letter'] for column in columns) == 'BINGO'

# Question 1: on the left a call that fits the rules, on the right the same call with one character changed.
pairs = [['N34', 'n34'], ['B15', 'B16'], ['I20', 'I30'], ['G50', 'G5O'], ['O75', 'O76']]
for left, right in pairs:
    assert bingo['check'](left) is True, left + ' must fit the rules'
    assert len(left) == len(right) and sum(a != b for a, b in zip(left, right)) == 1, 'one character is changed'

# Question 2: the gecko's line 2, and the three balls of the test. The page says that the test passes.
gecko_py, gecko_jv = 'return "BINGO"[ball // 15]', 'return "BINGO".charAt(ball / 15);'
tests = [7, 22, 40]
gecko = python_with(py_bingo, {2: [gecko_py]})
assert all(gecko['letter'](ball) == bingo['letter'](ball) for ball in tests), 'the test of three balls must pass'

# Question 3: one ball for the slash, and a call with a space after its letter.
slash_ball = 31
space_call = 'I 22'
assert bingo['check'](space_call.replace(' ', '')) is True

# Question 4: a call with the letter O typed for a zero, and two tries at reading it. The page says that the
# first try still stops and that the second try gives True for this call.
slip = pairs[3][1]
slip_meant = pairs[3][0]
tries_py = [['text.replace("O", "0")', 'ball = int(text[1:])'], ['text = text.replace("O", "0")', 'ball = int(text[1:])']]
tries_jv = [['text.replace("O", "0");', 'int ball = Integer.parseInt(text.substring(1));'], ['text = text.replace("O", "0");', 'int ball = Integer.parseInt(text.substring(1));']]
assert py_bingo[4].strip() == tries_py[0][1] and jv_bingo[4].strip() == tries_jv[0][1], 'the tries keep line 5 as it is printed'
assert slip_meant.endswith('0') and slip == slip_meant[:-1] + 'O', 'the slip is the letter O typed for the last zero'
assert outcome(bingo['check'], slip) == 'stops'
first, second = (python_with(py_bingo, {5: lines}) for lines in tries_py)
assert outcome(first['check'], slip) == 'stops' and outcome(second['check'], slip) == 'true'

# Question 5: the count of good calls. The page prints the two listings and one more call.
calls = ['N34', 'G5O', 'B16', 'O61']
late_call = pairs[4][1]
assert py_night[-2] == 'count(' + json.dumps(calls) + ')' and py_night[-1] == 'print(good)'
assert any('count(new String[] ' + java_strings(calls) + ');' in row for row in jv_night_file)
night = dict(bingo)
shown = io.StringIO()
with contextlib.redirect_stdout(shown):
    exec('\n'.join(py_night), night)
python_screen = shown.getvalue().rstrip('\n').split('\n')

# Python and Java must do the same. Each case gives one line of text: true, false, a letter, a number or stops.
many_calls = sorted({call for pair in pairs for call in pair} | {slip_meant, late_call, 'I22', 'I16', 'B1', 'O61', '34N', 'N', 'X12', 'N034', 'G6O', 'O7O', 'B1O'})
lists = [calls, calls[::-1], calls + [late_call], ['B16', 'n34'], ['G5O', 'G5O', 'N34'], []]
checks = [(first, 'check1'), (second, 'check2')]
want = [outcome(bingo['letter'], ball) for ball in range(1, balls + 1)]
want += [outcome(gecko['letter'], ball) for ball in range(1, balls + 1)]
want += [outcome(bingo['check'], call) for call in many_calls]
want += [outcome(names['check'], call) for names, _ in checks for call in many_calls]
want += [outcome(night['count'], row) for row in lists]
methods = [
    java_with(jv_bingo),
    java_with(jv_bingo[:3], {1: ['static char gecko(int ball) {'], 2: [gecko_jv]}),
    java_with(jv_bingo[3:], {1: ['static boolean check1(String text) {'], 2: tries_jv[0]}),
    java_with(jv_bingo[3:], {1: ['static boolean check2(String text) {'], 2: tries_jv[1]}),
    java_with(jv_night),
]
lines = run_java(methods, '''
    String[] many = ''' + java_strings(many_calls) + ''';
    for (int ball = 1; ball <= ''' + str(balls) + '''; ball++) {
        try { System.out.println(Character.toLowerCase(letter(ball))); } catch (RuntimeException e) { System.out.println("stops"); }
    }
    for (int ball = 1; ball <= ''' + str(balls) + '''; ball++) {
        try { System.out.println(Character.toLowerCase(gecko(ball))); } catch (RuntimeException e) { System.out.println("stops"); }
    }
    for (String call : many) {
        try { System.out.println(check(call)); } catch (RuntimeException e) { System.out.println("stops"); }
    }
    for (String call : many) {
        try { System.out.println(check1(call)); } catch (RuntimeException e) { System.out.println("stops"); }
    }
    for (String call : many) {
        try { System.out.println(check2(call)); } catch (RuntimeException e) { System.out.println("stops"); }
    }
    String[][] lists = {''' + ', '.join(java_strings(row) for row in lists) + '''};
    java.io.PrintStream screen = System.out;
    for (String[] row : lists) {
        String line;
        System.setOut(new java.io.PrintStream(new java.io.ByteArrayOutputStream()));
        try { line = String.valueOf(count(row)); } catch (RuntimeException e) { line = "stops"; }
        System.setOut(screen);
        System.out.println(line);
    }
''')
if lines is not None:
    assert lines == want, [(a, b) for a, b in zip(lines, want) if a != b][:5]
    java_screen, java_stop = java_until('\n'.join(jv_bingo + jv_night_file) + '\n', whole=True)
    assert java_stop is None and java_screen == python_screen, 'the whole program of the last question shows the same screen in both'
    print(f'Python and Java agree on the letter of {balls} balls, with the printed line 2 and with the gecko\'s, on check and the two tries '
          f'for {len(many_calls)} calls, on count for {len(lists)} lists, and on the screen of the last program.')

out = {
    'balls': balls,
    'columns': columns,
    'py_bingo': py_bingo,
    'jv_bingo': jv_bingo,
    'pairs': pairs,
    'gecko_py': gecko_py,
    'gecko_jv': gecko_jv,
    'tests': tests,
    'slash_ball': slash_ball,
    'space_call': space_call,
    'slip': slip,
    'slip_meant': slip_meant,
    'tries_py': [rows[0] for rows in tries_py],
    'py_night': py_night,
    'jv_night': jv_night,
    'calls': calls,
    'late_call': late_call,
}
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
