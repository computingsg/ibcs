# Runs the printed listings of flat B2.1.2 (strings) and writes what its pages print.
#
#   python3 books/code/make_b2_0102_data.py            runs Python and Java
#   python3 books/code/make_b2_0102_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0102.json: the listings, the lines of the chat that the pages show on a ruler,
# and the values that the two worked examples give. Answers to the questions are not written to that file, and
# this file does not state them. They are worked out and checked by a separate file that is kept out of this
# repository.
import contextlib
import io
import json
import pathlib

from run_java import listing, run_class, run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0102.json'


def run(lines):
    """Runs lines of Python as a program of its own. Gives back its names and what it printed."""
    names, shown = {}, io.StringIO()
    with contextlib.redirect_stdout(shown):
        exec('\n'.join(lines), names)
    return names, shown.getvalue().rstrip('\n').split('\n')


place, mark, keep, tag = (listing(here / (name + '.py')) for name in ('chat_place', 'chat_mark', 'keep', 'chat_tag'))

# The lines of the chat. The first two are the worked examples, the others are given by the questions.
chat = {
    'a': '07:05 #04-02: Slippers gone!',
    'b': '07:06 #10-123: Not me.',
    'c': '07:09 #02-06: Check the lift.',
    'd': '07:10 #02-06 left the chat',
    'turn': '19:40 #02-06: Lift B stuck.',
    'later': '07:16 #04-02: Not mine. Mine are blue.',
}
assert place[0] == 'line = "' + chat['a'] + '"' and mark[0] == 'line = "' + chat['b'] + '"'
# every line of the chat has its time in the first five places and its unit from place 6 on
assert all(text[2] == ':' and text[5] == ' ' and text[6] == '#' for text in chat.values())

# The first worked example cuts by position. The page shows what each name holds.
names, shown = run(place)
by_place = {k: names[k] for k in ('time', 'unit', 'message', 'first')}
by_place['length'] = int(shown[0])
assert by_place == {'time': '07:05', 'unit': '#04-02', 'message': 'Slippers gone!', 'first': '0', 'length': len(chat['a'])}

# The second worked example cuts by a marker. The page shows what each name holds and the two lines printed.
names, shown = run(mark)
by_mark = {k: names[k] for k in ('cut', 'unit', 'message', 'floor', 'label')}
by_mark['prints'] = shown
assert by_mark['unit'] == '#10-123' and names['line'] == chat['b']          # the line itself is never changed
# the slice by position, used on the longer unit, is the reason for the second example
by_mark['by_place'] = chat['b'][6:12]

# A line with no marker: Python gives no error, and the page shows the first line that it prints.
no_marker = run(['line = "' + chat['d'] + '"'] + mark[1:])[1]
assert len(no_marker) == 2 and ': ' not in chat['d']

# The other listings must run as they are printed.
run(keep)
url = 'https://computing.sg/ibcs/books/?u=B2.1.2'                           # the address in the QR code of this flat
tag_prints = run(tag)[1]
assert len(tag_prints) == 2

out = {'chat': chat, 'place': by_place, 'mark': by_mark, 'nomark': {'prints': no_marker}, 'url': url, 'word': 'mooncake'}

# The same in Java: each listing gives what its Python gives.
java_place, java_mark = listing(here / 'ChatPlace.java'), listing(here / 'ChatMark.java')
java_tag = (here / 'ChatTag.java').read_text()
lines = run_java([], '\n'.join(java_place) + '\nSystem.out.println(time + "|" + unit + "|" + message + "|" + first);')
if lines is not None:
    assert lines == [str(by_place['length']), '|'.join(by_place[k] for k in ('time', 'unit', 'message', 'first'))], lines
    lines = run_java([], '\n'.join(java_mark) + '\nSystem.out.println(cut + "|" + unit + "|" + message + "|" + floor + "|" + label + "|" + line);')
    assert lines == by_mark['prints'] + ['|'.join(str(by_mark[k]) for k in ('cut', 'unit', 'message', 'floor', 'label')) + '|' + chat['b']], lines
    assert run_class(java_tag) == tag_prints
    print('Python and Java agree on the two worked examples and on the tags.')

out['py_place'] = place
out['jv_place'] = java_place
out['py_mark'] = mark
out['jv_mark'] = java_mark
out['py_keep'] = keep
out['py_tag'] = tag
out['jv_tag'] = listing(here / 'ChatTag.java')

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1) + '\n')
print('Wrote', out_file.relative_to(here.parent))
