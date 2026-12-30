# Runs the printed listings of flat B2.1.3 (exceptions) and writes what its pages print.
#
#   python3 books/code/make_b2_0103_data.py            runs Python and Java
#   python3 books/code/make_b2_0103_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0103.json: the listings, the two files of packets, what the two worked examples
# show on the screen, and the error messages that one question starts from. Answers to the questions are not written
# to that file, and this file does not state them. They are worked out and checked by a separate file that is kept
# out of this repository.
import contextlib
import io
import json
import pathlib
import subprocess
import sys
import tempfile

from run_java import java_until, listing

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0103.json'


def run(lines):
    """Runs lines of Python that end well, as a program of its own. Gives back its names and what it printed."""
    names, shown = {}, io.StringIO()
    with contextlib.redirect_stdout(shown):
        exec('\n'.join(lines), names)
    text = shown.getvalue().rstrip('\n')
    return names, (text.split('\n') if text else [])


def screen(lines, name='packets.py'):
    """Runs lines in a fresh Python, from a file with this name. Gives back what it printed and, when the program
    stopped, the lines of Python's message. The folder is taken out of the file's path, so the message is short."""
    with tempfile.TemporaryDirectory() as folder:
        script = pathlib.Path(folder) / name
        script.write_text('\n'.join(lines) + '\n')
        done = subprocess.run([sys.executable, '-I', str(script)], capture_output=True, text=True, cwd=folder)
        said = done.stderr.replace(folder + '/', '').rstrip('\n')
    printed = done.stdout.rstrip('\n').split('\n') if done.stdout.strip('\n') else []
    return printed, (said.split('\n') if done.returncode else None)


plain, careful, outside, sweets, booking, average = (listing(here / (name + '.py')) for name in (
    'packets_plain', 'packets_careful', 'packets_outside', 'sweets', 'booking', 'packets_average'))
java_plain, java_careful, java_average = (listing(here / (name + '.java')) for name in ('PacketsPlain', 'PacketsCareful', 'PacketsAverage'))

# The file that the boy typed is line 1 of the three programs that read it.
assert plain[0] == careful[0] == outside[0] and java_plain[0] == java_careful[0]
names, careful_prints = run(careful)
packets = names['lines']
assert java_careful[0] == 'String[] lines = {' + ', '.join('"' + text + '"' for text in packets) + '};'

# The first worked example has no handler, and it stops. The page shows Python's message.
printed, message = screen(plain)
assert printed == [] and message is not None and 'packets.py' in message[1], message
assert all(set(row) - set(' ~^') for row in message), 'the message has a line of marks, which the page does not expect'

# The second worked example handles the exception and runs to the end. The page shows its screen.
assert screen(careful) == (careful_prints, None) and len(careful_prints) == len(packets) + 1

# The other listings must run as they are printed.
assert screen(outside)[1] is None and screen(sweets)[1] is None
ways = {}
exec('\n'.join(booking), ways)
example = '10'                                                                # the row that the page fills in
assert ways['way_1'](example) == ways['way_2'](example) == int(example)
cut = booking.index('')
way_1, way_2 = booking[:cut], [row for row in booking[cut:] if row]
assert way_1[0].startswith('def way_1') and way_2[0].startswith('def way_2')

# The second file, for the trace, and the file of two lines that Python and Java read differently.
second_file = ['50', '5O', '8', '-8']
assert screen([careful[0].replace(json.dumps(packets), json.dumps(second_file))] + careful[1:])[1] is None
two_lines = ['10', ' 8 ']
python_two = screen(['lines = ' + json.dumps(two_lines)] + careful[1:])
assert python_two[1] is None

# Three messages from other programs. The question starts from them and works back to the cause.
programs = [
    ['podium = ["#07-01", "#03-12", "#10-123"]', 'print(podium[3])'],
    ['file = open("packet.txt")'],
    ['bill = 96', 'people = 0', 'print(bill / people)'],
]
messages = []
for program in programs:
    printed, said = screen(program, name='block.py')
    assert printed == [] and said is not None
    messages.append({'code': program, 'says': said[-1]})

# The last program is meant to stop in its second call.
printed, said = screen(average)
assert said is not None and len(printed) > 0

out = {'file': packets, 'second_file': second_file, 'plain': {'message': message}, 'careful': {'prints': careful_prints},
       'two_lines': {'file': two_lines, 'python_last': python_two[0][-1]}, 'example': example, 'messages': messages}

# The same in Java: each listing shows what its Python shows, and stops where its Python stops.
java = java_until('\n'.join(java_plain))
if java is not None:
    assert java[0] == [] and java[1] is not None
    out['java_says'] = java[1].split('java.lang.')[1]
    assert java_until('\n'.join(java_careful)) == (careful_prints, None)
    java_printed, java_said = java_until('\n'.join(java_average), whole=True)
    assert java_printed == printed and java_said is not None
    print('Python and Java agree on the two worked examples and on the averages.')
else:
    out['java_says'] = json.loads(out_file.read_text())['java_says']        # kept from the last run with Java

out['py_plain'] = plain
out['py_careful'] = careful
out['jv_careful'] = java_careful
out['py_outside'] = outside
out['py_sweets'] = sweets
out['py_way_1'] = way_1
out['py_way_2'] = way_2
out['py_average'] = average
# the page shows the method only: its main has the same lists and calls as the Python
out['jv_average'] = java_average[:java_average.index('}') + 1]

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
