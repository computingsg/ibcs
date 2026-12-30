# Runs the printed listings of flat B2.3.3 (loops) and writes what its pages print.
#
#   python3 books/code/make_b2_0303_data.py            runs Python and Java
#   python3 books/code/make_b2_0303_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0303.json: the listings of the four worked examples with what they print, the
# worked bowl pass by pass, and the listings and lists of the questions.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import contextlib
import io
import json
import pathlib
import re

from run_java import java_until, listing

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0303.json'


def printed(lines):
    screen = io.StringIO()
    with contextlib.redirect_stdout(screen):
        exec('\n'.join(lines), {})
    return screen.getvalue().rstrip('\n').split('\n')


def pair(py_name, jv_name):
    """A listing in both languages, and the lines that both print. The two must print the same."""
    python, java = listing(here / py_name), listing(here / jv_name)
    shown = printed(python)
    in_java = java_until('\n'.join(java))
    if in_java is not None:
        assert in_java == (shown, None), (py_name, in_java)
    return python, java, shown


def first_word(line):
    """The word that a line starts with, without Java's type in front, and how far the line is set in."""
    text = re.sub(r'^(int|String|boolean|double) ', '', line.strip())
    return re.match(r'[A-Za-z_]+|\}', text).group(0), (len(line) - len(line.lstrip())) // 4


def same_lines(python, java):
    """How many lines, from the top, do the same job in both listings. The pages may name those lines by number."""
    n = 0
    while n < min(len(python), len(java)) and first_word(python[n]) == first_word(java[n]):
        n += 1
    return n


out = {}

# The first worked example: a bowl of batter, one ladle a wafer, while the batter lasts.
python, java, shown = pair('letters.py', 'Letters.java')
bowl = int(re.fullmatch(r'batter = (\d+)', python[0]).group(1))
ladle = int(re.fullmatch(r'while batter >= (\d+):', python[2]).group(1))
assert python[3] == f'    batter = batter - {ladle}' and java[2] == f'while (batter >= {ladle}) {{'
film, batter, made = [], bowl, 0
while True:                                   # the loop of the listing, written out so that every test is kept
    step = {'batter': batter, 'true': batter >= ladle}
    film.append(step)
    if not step['true']:
        break
    batter, made = batter - ladle, made + 1
    step.update(after=batter, made=made)
assert shown == [f'{made} {batter}'], 'the film and the listing must tell the same story'
assert same_lines(python, java) == 5, 'lines 1 to 5 do the same job in both languages'
out.update(py_letters=python, jv_letters=java, bowl=bowl, ladle=ladle, shown=shown[0], film=film, same_letters=5,
           turn_bowl=50, count_bowl=30, bowls=[130, 40, 15])

# The second: the same stove with a count.
python, java, shown = pair('letters_count.py', 'LettersCount.java')
assert python[0] == out['py_letters'][0] and python[1].startswith('for ') and java[1].startswith('for (')
out.update(py_count=python, jv_count=java, count_lines=shown)

# The third: a loop inside a loop.
python, java, shown = pair('tins.py', 'Tins.java')
tins = re.fullmatch(r'for tin in range\(1, (\d+)\):', python[1])
holds = re.fullmatch(r'    for wafer in range\(1, (\d+)\):', python[2])
assert same_lines(python, java) == 4
out.update(py_tins=python, jv_tins=java, tins_lines=shown, tins=int(tins.group(1)) - 1, tin_holds=int(holds.group(1)) - 1)
assert shown[-1].endswith(str(out['tins'] * out['tin_holds']))

# The fourth: the test at the bottom.
python, java, shown = pair('toast.py', 'Toast.java')
step = int(re.fullmatch(r'    colour = colour \+ (\d+)', python[2]).group(1))
golden = int(re.fullmatch(r'    if colour >= (\d+):', python[3]).group(1))
assert java[3] == f'}} while (colour < {golden});', 'Python says when to stop, and Java says when to go on'
out.update(py_toast=python, jv_toast=java, toast_shown=shown[0], toast_step=step, golden=golden,
           toast_steps=list(range(step, int(shown[0]) + 1, step)))

# Question 4: six headers. Only the first one is worked on the page.
worked = list(range(1, 5))
out['headers'] = [
    {'lang': 'python', 'text': 'for wafer in range(1, 5):', 'first': worked[0], 'last': worked[-1], 'passes': len(worked)},
    {'lang': 'python', 'text': 'for wafer in range(5):'},
    {'lang': 'python', 'text': 'for wafer in range(1, 61):'},
    {'lang': 'python', 'text': 'for second in range(0, 60, 15):'},
    {'lang': 'java', 'text': 'for (int tin = 1; tin <= 3; tin++) {'},
    {'lang': 'java', 'text': 'for (int left = 3; left > 0; left--) {'},
]
assert out['headers'][0]['text'] == out['py_count'][1]

# Question 9: a row of four moulds. The page prints the Python and says which lines are the same lines in Java.
python, java, shown = pair('moulds.py', 'Moulds.java')
assert same_lines(python, java) == 6
out.update(py_moulds=python, same_moulds=6, moulds_bowl=int(python[0].split(' = ')[1]), moulds=int(re.search(r'range\((\d+)\)', python[3]).group(1)))

# Question 11: the tin after the New Year.
python, java, shown = pair('half_tin.py', 'HalfTin.java')
assert '//' in python[3] and ' / ' in java[3], 'Java needs one stroke where Python needs two'
out.update(py_half=python, half_start=int(python[0].split(' = ')[1]))

# Question 12: flowers on a string, in two programs.
out.update(py_garland_a=listing(here / 'garland_a.py'), py_garland_b=listing(here / 'garland_b.py'))
printed(out['py_garland_a']), printed(out['py_garland_b'])

# Question 13: a plate of yusheng.
python, java, shown = pair('yusheng.py', 'Yusheng.java')
out.update(py_yusheng=python, plate=json.loads(python[0].split(' = ')[1]))
assert out['plate'].count('fish') == 1

# Question 14 and door 10: the evenings.
python, java, shown = pair('evenings.py', 'Evenings.java')
out.update(py_evenings=python, evenings=json.loads(python[0].split(' = ')[1]))
candidate = listing(here / 'evenings_candidate.py')
assert candidate[0] == python[0], 'the candidate was given the same list'
printed(candidate)
out['py_candidate'] = candidate[1:]

# The key plan's puzzle for those who fly: the same lines, two languages, two outputs.
puzzle_py = ['for wafer in range(1, 7):', '    if wafer == 3:', '        wafer = wafer + 2', '    print(wafer)']
puzzle_jv = ['for (int wafer = 1; wafer < 7; wafer++) {', '    if (wafer == 3) {', '        wafer = wafer + 2;', '    }', '    System.out.println(wafer);', '}']
in_java = java_until('\n'.join(puzzle_jv))
out['puzzle'] = {'py': puzzle_py, 'python_prints': ' '.join(printed(puzzle_py))}
if in_java is not None:
    out['puzzle']['java_prints'] = ' '.join(in_java[0])
    print('Python and Java print the same lines for every pair of listings.')
else:
    out['puzzle']['java_prints'] = json.loads(out_file.read_text())['puzzle']['java_prints']       # kept from the last run with Java

out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
