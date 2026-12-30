# Runs the printed listings of flat B2.5.1 (reading and writing files) and writes what its pages print.
#
#   python3 books/code/make_b2_0501_data.py            runs Python and Java
#   python3 books/code/make_b2_0501_data.py --no-java  skips the Java run
#
# Every program runs in an empty folder of its own, with the files that the page gives it (run_files.py).
# It writes books/typeset/gen/b2-0501.json: the listings, the file of the worked example before and after, what
# the worked program prints, and the files and tables that the questions show.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import json
import pathlib
import sys

from run_files import listing, run_java_many, run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0501.json'
JAVA = '--no-java' not in sys.argv

count_py, count_jv = listing(here / 'count.py'), listing(here / 'Count.java')
mornings_py, mornings_jv = listing(here / 'mornings.py'), listing(here / 'Mornings.java')
for_py, scanner_jv = listing(here / 'lines_for.py'), listing(here / 'LinesScanner.java')


def both(python, java, files):
    """Runs a listing in both languages from the same files. Both must end in the same way, print the same lines
    and leave the same files. Gives back the result of the Python run."""
    py = run_python(python, files)
    if JAVA:
        jv = run_java_many([(java, files)])[0]
        assert (py['stop'] is None) == (jv['stop'] is None), (py['stop'], jv['stop'])
        assert py['out'] == jv['out'] and py['files'] == jv['files'], (py, jv)
    return py


# ---------- the worked example: a count that stays ----------
BEFORE = '1402\n'                                   # the file before the bot runs: four digits and a line end
worked = both(count_py, count_jv, {'count.txt': BEFORE})
assert worked['stop'] is None and len(worked['out']) == 1 and list(worked['files']) == ['count.txt']
AFTER = worked['files']['count.txt']
assert len(BEFORE) == len(AFTER) == 5 and AFTER.endswith('\n')

# The third picture of the film: opening to write empties the file at once, before any write and before close.
# A second reader looks at the file while the writer is still open.
probe_py = ['writer = open("count.txt", "w")', 'reader = open("count.txt", "r")', 'print(len(reader.read()))', 'reader.close()', 'writer.close()']
probe_jv = ['FileWriter writer = new FileWriter("count.txt");', 'BufferedReader reader = new BufferedReader(new FileReader("count.txt"));',
            'System.out.println(reader.readLine() == null ? 0 : 1);', 'reader.close();', 'writer.close();']
probe = both(probe_py, probe_jv, {'count.txt': BEFORE})
assert probe['out'] == ['0'] and probe['files'] == {'count.txt': ''}, 'opening to write must empty the file at once'

# The numbers beside the listings: the same four steps in both languages. Java's first statement takes two lines.
STEPS = [('open to read', 'reader = open(', 'BufferedReader reader'), ('read a line', '.readline()', '.readLine()'),
         ('open to write', 'writer = open(', 'FileWriter writer'), ('write and close', 'writer.write(', 'writer.write(')]
tags_py = {str(1 + next(i for i, row in enumerate(count_py) if mark in row)): n + 1 for n, (_, mark, _) in enumerate(STEPS)}
tags_jv = {str(1 + next(i for i, row in enumerate(count_jv) if mark in row)): n + 1 for n, (_, _, mark) in enumerate(STEPS)}
assert len(tags_py) == len(tags_jv) == 4
film = [
    {'step': 1, 'does': STEPS[0][0], 'file': BEFORE, 'mark': 0},
    {'step': 2, 'does': STEPS[1][0], 'file': BEFORE, 'mark': len(BEFORE)},
    {'step': 3, 'does': STEPS[2][0], 'file': '', 'mark': 0},
    {'step': 4, 'does': STEPS[3][0], 'file': AFTER, 'mark': len(AFTER)},
]

# ---------- the questions: what each one shows, and never what it asks ----------
# Your turn and question 1 start the same program from other files. Both languages must agree on each.
YOUR_TURN, START = '99\n', '9\n'
for start in (YOUR_TURN, START):
    assert both(count_py, count_jv, {'count.txt': start})['stop'] is None

# Question 2: a note of one line, and what two of the four programs write.
NOTE, WRITES = 'ok\n', 'hi\n'

# Question 4: the chat as a file. Its second line is blank, and one line greets twice.
CHAT = ['06:00 #09-04: Good morning neighbours!', '', '06:05 #04-03: Good morning! Good morning!', '06:07 #03-01: Juice machine has no cups']
assert all(row == '' or (row[2] == ':' and row[5:7] == ' #' and row[12:14] == ': ') for row in CHAT), 'a line of the chat is cut as in flat B2.1.2'
chat_text = ''.join(row + '\n' for row in CHAT)
loop = both(mornings_py, mornings_jv, {'chat.txt': chat_text})
assert loop['stop'] is None and len(loop['out']) == 1 and loop['files'] == {'chat.txt': chat_text}
GREETING = 'Good morning'
assert sum(GREETING in row for row in mornings_py) == 1 and sum(GREETING in row for row in mornings_jv) == 1
# the first row of the table is filled in on the page: the first call, the line that it gives, the test, the count
first_row = {'call': 1, 'holds': CHAT[0][:5], 'test': 'true', 'count': 1 if GREETING in CHAT[0] else 0}
assert first_row['count'] == 1

# Question 5: the worked program without the line that closes its writer. The page says what each language
# prints and what its file holds afterwards. Here the two languages differ, so each is run by itself.
def without_close(rows):
    kept = [row for row in rows if not row.strip().startswith('writer.close(')]
    assert len(kept) == len(rows) - 1, 'the worked listing closes its writer in one line'
    return kept


left_open = {'python': run_python(without_close(count_py), {'count.txt': BEFORE})}
if JAVA:
    left_open['java'] = run_java_many([(without_close(count_jv), {'count.txt': BEFORE})])[0]
for run in left_open.values():
    assert run['stop'] is None and run['out'] == worked['out'], 'both still print the new count'
no_close = {'python': left_open['python']['files']['count.txt'], 'java': ''}
assert no_close['python'] == AFTER, 'Python closes the file when the program ends, on this computer'
if JAVA:
    assert left_open['java']['files']['count.txt'] == no_close['java'], "Java's file stays empty"

# Question 7: two more loops. They must run to the end on the file of question 4 and agree with each other.
visit = both(for_py, scanner_jv, {'chat.txt': chat_text})
assert visit['stop'] is None and len(visit['out']) == 1

# Question 8: the boy's file of flat B2.1.3, now read from a real file. The listings have three gaps, and they are
# printed as they are. What the full program prints is what flat B2.1.3 shows on its own page.
packets_gap_py = '''reader = open("packet.txt", "r")
total = 0
skipped = 0
line = reader.readline()
while __A__:
    try:
        total = total + __B__
    except ValueError:
        skipped = skipped + 1
    line = __C__
reader.close()
print(total, skipped)'''.split('\n')
packets_gap_jv = '''BufferedReader reader = new BufferedReader(
        new FileReader("packet.txt"));
int total = 0;
int skipped = 0;
String line = reader.readLine();
while (__A__) {
    try {
        total = total + __B__;
    } catch (NumberFormatException e) {
        skipped = skipped + 1;
    }
    line = __C__;
}
reader.close();
System.out.println(total + " " + skipped);'''.split('\n')
for rows in (packets_gap_py, packets_gap_jv):
    assert [sum(gap in row for row in rows) for gap in ('__A__', '__B__', '__C__')] == [1, 1, 1]
# The page prints the loop of each listing, from the first read to the read inside the loop. The lines before it
# open the file and set the two counts to 0, and the lines after it close the file and print: the page says so.
assert packets_gap_py[3].startswith('line = ') and packets_gap_py[9].strip().startswith('line = ') and packets_gap_py[10] == 'reader.close()'
assert packets_gap_jv[4].startswith('String line = ') and packets_gap_jv[12] == '}' and packets_gap_jv[13] == 'reader.close();'
# Question 7 prints each of its listings down to the end of its loop. The page says what the last lines do.
assert for_py[2].startswith('for line in reader') and for_py[4] == 'reader.close()' and len(for_py) == 6
assert scanner_jv[2].startswith('while (reader.hasNextLine())') and scanner_jv[5] == '}' and scanner_jv[6] == 'reader.close();' and len(scanner_jv) == 8
earlier = json.loads((here.parent / 'typeset' / 'gen' / 'b2-0103.json').read_text())
PACKETS = earlier['file']
shown = earlier['careful']['prints']
packets = {'lines': PACKETS, 'total': int(shown[-2]), 'skipped': int(shown[-1].split()[1])}
assert shown[-1].split()[0] == 'skipped' and PACKETS.count('') == 1 and len(PACKETS) == 6

# Question 9: the file of the worked example, and how many characters it holds.
grow = {'chars': len(BEFORE), 'more': len(BEFORE) + 1}

# Question 11: a school's late-coming book. The page shows the file and what the code should output for it.
LATE = ['4A 12', '2C 30', '4A 10', '1B 7', '4A 25']
CLASS, LIMIT = '4A', 10
assert all(len(row.split(' ')) == 2 and len(row.split(' ')[0]) == 2 and row.split(' ')[1].isdigit() for row in LATE)
very_late = [row for row in LATE if row.split(' ')[0] == CLASS and int(row.split(' ')[1]) > LIMIT]
late = {'file': LATE, 'class': CLASS, 'limit': LIMIT, 'count': len(very_late)}
# the example must tell a right program from the likely wrong ones: at least 10, any class, every line of the class
others = [sum(1 for row in LATE if row.split(' ')[0] == CLASS and int(row.split(' ')[1]) >= LIMIT),
          sum(1 for row in LATE if int(row.split(' ')[1]) > LIMIT), sum(1 for row in LATE if row.split(' ')[0] == CLASS), len(LATE)]
assert late['count'] not in others, 'the example output of question 11 must differ from what the likely wrong programs give'

out = {
    'py_count': count_py, 'jv_count': count_jv, 'tags_py': tags_py, 'tags_jv': tags_jv,
    'count': {'before': BEFORE, 'after': AFTER, 'says': worked['out'][0], 'your_turn': YOUR_TURN, 'start': START},
    'film': film,
    'note': {'before': NOTE, 'writes': WRITES},
    'py_mornings': mornings_py, 'jv_mornings': mornings_jv, 'chat': CHAT, 'first_row': first_row,
    'no_close': no_close,
    'py_for': for_py, 'jv_scanner': scanner_jv, 'for_top': {'python': for_py[:4], 'java': scanner_jv[:6]},
    'py_packets': packets_gap_py, 'jv_packets': packets_gap_jv, 'packets': packets,
    'packets_loop': {'python': packets_gap_py[3:10], 'python_from': 4, 'java': packets_gap_jv[4:13], 'java_from': 5},
    'grow': grow,
    'late': late,
    'seek': 4000,
    'python': '.'.join(str(part) for part in sys.version_info[:2]),
}
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
