# Runs the printed listings of flat B2.3.4 (functions and modularization) and writes what its pages print.
#
#   python3 books/code/make_b2_0304_data.py            runs Python and Java
#   python3 books/code/make_b2_0304_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0304.json: the listings of the four worked examples with what they print, the
# pile of calls of the worked notice, what Python says when a call goes wrong, and the listings of the questions.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import contextlib
import io
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

from run_java import java_refuses, java_until, listing, run_class

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0304.json'
kept = json.loads(out_file.read_text()) if out_file.exists() else {}        # from the last run with Java


def printed(lines):
    screen = io.StringIO()
    with contextlib.redirect_stdout(screen):
        exec('\n'.join(lines), {})
    return screen.getvalue().rstrip('\n').split('\n')


def pair(py_name, jv_name, imports=''):
    """A listing in both languages, and the lines that both print. The two must print the same."""
    python, java = listing(here / py_name), listing(here / jv_name)
    shown = printed(python)
    in_java = java_until('\n'.join(java), whole=True, imports=imports)
    if in_java is not None:
        assert in_java == (shown, None), (py_name, in_java)
    return python, java, shown


def as_a_file(lines, name='notices.py'):
    """Runs lines as a file of this name, the way a learner would. Gives back what it printed and what Python said."""
    with tempfile.TemporaryDirectory() as folder:
        (pathlib.Path(folder) / name).write_text('\n'.join(lines) + '\n')
        done = subprocess.run([sys.executable, name], capture_output=True, text=True, cwd=folder)
    return done.stdout, done.stderr


def pile_of_calls(lines, call, names):
    """Runs one call and keeps every call and every return of these functions: the pile after each, the local names
    of the call on top, and the value that a return hands back."""
    space = {}
    exec('\n'.join(lines), space)
    film, pile, waiting = [], [], []

    def watch(frame, event, value):
        name = frame.f_code.co_name
        if name not in names:
            return None
        if waiting and event == 'line':                 # the caller goes on: its names now hold what came back
            waiting.pop()['names'] = dict(frame.f_locals)
        if event == 'call':
            pile.append(name)
            film.append({'event': 'call', 'name': name, 'pile': list(pile), 'names': dict(frame.f_locals)})
        elif event == 'return':
            pile.pop()
            film.append({'event': 'return', 'name': name, 'pile': list(pile), 'back': value, 'names': {}})
            waiting.append(film[-1])
        return watch

    sys.settrace(watch)
    try:
        back = eval(call, space)
    finally:
        sys.settrace(None)
    return film, back


def same_lines(python, java):
    """How many lines, from the top, do the same job in both listings. The pages may name those lines by number."""
    def first_word(row):
        text = re.sub(r'^(static )?(int|String|boolean|double|void) ', '', row.strip())
        return re.match(r'[A-Za-z_]+|\}|$', text).group(0)
    n = 0
    while n < min(len(python), len(java)) and first_word(python[n]) == first_word(java[n]) and first_word(python[n]) != 'def':
        n += 1
    return n


out = {}

# The first worked example: one rule, written once, and the notice that calls it twice.
python, java, shown = pair('notices.py', 'Notices.java')
functions = python[:python.index('print(notice(1, 2))') - 1]
assert python[0].startswith('def plural(') and java[0].startswith('static String plural(')
assert python[5].startswith('def notice(') and python[10] == 'print(notice(1, 2))'
# the lines that the pages name by number, found in the listings and not typed here
at = {'header': 1, 'first_return': 1 + next(i for i, row in enumerate(python) if 'return' in row),
      'last_return': 1 + max(i for i, row in enumerate(python[:5]) if 'return' in row),
      'call': 1 + next(i for i, row in enumerate(python) if 'plural(lifts' in row),
      'second_call': 1 + next(i for i, row in enumerate(python) if 'plural(hours' in row),
      'hands_back': 1 + next(i for i, row in enumerate(python) if row.startswith('    return what')),
      'main': 1 + python.index('print(notice(1, 2))')}
at_java = {'header': 1, 'first_return': 1 + next(i for i, row in enumerate(java) if 'return' in row),
           'call': 1 + next(i for i, row in enumerate(java) if 'plural(lifts' in row),
           'main': 1 + next(i for i, row in enumerate(java) if 'notice(1, 2)' in row)}
assert at['header'] == at_java['header'] and at['first_return'] == at_java['first_return'], 'the tags 1 and 2 stand on the same lines'
film, back = pile_of_calls(functions, 'notice(1, 2)', ('plural', 'notice'))
assert back == shown[0], 'the film and the listing must tell the same story'
assert [f['event'] for f in film] == ['call', 'call', 'return', 'call', 'return', 'return']
out.update(py_notices=python, jv_notices=java, shown=shown, film=film, at=at, at_java=at_java,
           turn={'n': 5, 'word': 'day'})

# The third: a function that prints and hands nothing back, called with a call as its argument.
python, java, shown = pair('notice_chop.py', 'NoticeChop.java')
assert python[:9] == out['py_notices'][:9], 'the two functions are the ones of the first page'
first = python.index('def chop(text):')
jv_first = java.index('static void chop(String text) {')
assert len(shown) == 1 and shown[0].startswith(out['shown'][0])
out.update(py_chop=python[first:], chop_from=first + 1, jv_chop=java[jv_first:jv_first + 3], jv_chop_from=jv_first + 1, chop_shown=shown[0])

# The fourth: the rule in a file of its own, for every program of the office.
module, use = listing(here / 'words.py'), listing(here / 'use_words.py')
assert module == out['py_notices'][:4], 'the module holds the function of the first page, line for line'
done = subprocess.run([sys.executable, 'use_words.py'], capture_output=True, text=True, cwd=here)
assert done.returncode == 0, done.stderr
out.update(py_use=use, use_shown=done.stdout.strip())
jv_use = next(row.strip() for row in listing(here / 'UseWords.java') if 'Words.plural' in row)
if '--no-java' not in sys.argv:
    with tempfile.TemporaryDirectory() as folder:
        for name in ('Words.java', 'UseWords.java'):
            shutil.copy(here / name, folder)
        made = subprocess.run(['javac', '-d', folder, 'Words.java', 'UseWords.java'], capture_output=True, text=True, cwd=folder)
        assert made.returncode == 0, made.stderr
        ran = subprocess.run(['java', '-cp', folder, 'UseWords'], capture_output=True, text=True)
        assert ran.stdout.strip() == out['use_shown'], 'the Java class hands back the same text'
out['jv_use'] = jv_use

# Question 1: a third notice. Question 4: calls with expressions as arguments. Only the first row is worked.
out['third'] = {'lifts': 3, 'hours': 1}
space = {}
exec('\n'.join(functions), space)
calls = ['plural(2 + 1, "block")', 'plural(len("lift"), "letter")', 'plural(2, "lift") + plural(1, "lift")',
         'plural(1, plural(2, "lift"))']
out['calls'] = [{'text': calls[0], 'back': eval(calls[0], space)}] + [{'text': c} for c in calls[1:]]
for c in calls:
    eval(c, space)                                      # every call of the table runs

# Question 2: the cousin's version with print in place of return, in both lines.
says = listing(here / 'plural_says.py')
assert [row.replace('print(', 'return ', 1)[:-1] if 'print(' in row else row for row in says[:4]] == out['py_notices'][:4], 'only the two words differ'
printed(says)
out['py_says'] = says

# Question 3: two more ways to write the body. The header stays.
one, more = listing(here / 'plural_one_return.py'), listing(here / 'plural_more_than_one.py')
assert one[0] == more[0] == out['py_notices'][0]
out.update(py_cousin_1=one, py_cousin_2=more)

# Question 5: the gecko's two tries at the Python program. What Python says is kept, without its underlining.
try_1 = list(out['py_notices'])
try_1[at['call'] - 1] = '    what = plural("lift", lifts)'
shown, said = as_a_file(try_1)
assert shown == '' and said.startswith('Traceback')
trace = [re.sub(r'File ".*?notices\.py"', 'File "notices.py"', row) for row in said.rstrip('\n').split('\n')]
trace = [trace[0]] + [row for row in trace if row.startswith('  File')] + [trace[-1]]
try_2 = list(out['py_notices'])
try_2[at['hands_back'] - 1] = '    what + " closed for " + period'
shown, said = as_a_file(try_2)
assert said == '', 'the second try runs to its end'
out.update(try_1=try_1[at['call'] - 1].strip(), trace=trace, try_2=try_2[at['hands_back'] - 1].strip())

# Question 7: five calls for one lift and two hours. Question 8: three lines at the end of the program.
out['rows'] = [['x = 1', 'print(notice(x, x + 1))'], ['lifts = 1', 'hours = 2', 'print(notice(hours, lifts))'],
               ['print(notice(1))'], ['print(notice("1", 2))'], ['print(notice(int("1"), 2))']]
for rows in out['rows']:
    as_a_file(functions + [''] + rows)
added = ['hours = 5', 'print(notice(1, 2))', 'print(period)']
shown, said = as_a_file(out['py_notices'] + added)
assert said.rstrip('\n').split('\n')[-1].startswith('NameError'), 'the last added line is the one that stops'
out.update(added=added, added_from=len(out['py_notices']) + 1)

# What the small notes of the page say about Java, checked with the compiler.
jv = '\n'.join(out['jv_notices'])
jv_main = jv[jv.index('public static void main'):]
jv_says = jv[:jv.index('static String notice')].replace('static String plural', 'static void plural').replace(
    'return "1 " + word;', 'System.out.println("1 " + word);').replace('return n + " " + word + "s";', 'System.out.println(n + " " + word + "s");')
refused = {
    'says': java_refuses([jv_says + 'public static void main(String[] args) {\n    System.out.println(plural(1, "lift"));\n}']),
    'try_1': java_refuses([jv.replace('plural(lifts, "lift")', 'plural("lift", lifts)')]),
    'try_2': java_refuses([jv.replace('return what + " closed for " + period;', 'what + " closed for " + period;')]),
    'one_argument': java_refuses([jv.replace(jv_main, 'public static void main(String[] args) {\n    System.out.println(notice(1));\n}')]),
    'text_for_number': java_refuses([jv.replace(jv_main, 'public static void main(String[] args) {\n    System.out.println(notice("1", 2));\n}')]),
    'name_outside': java_refuses([jv.replace(jv_main, 'public static void main(String[] args) {\n    int hours = 5;\n    System.out.println(notice(1, 2));\n    System.out.println(period);\n}')]),
}
if refused['says'] is not None:
    assert all(refused.values()), 'Java refuses each of these before the program starts'
    assert "'void' type not allowed here" in refused['says'][0] and 'cannot be converted to int' in refused['try_1'][0]
    assert refused['try_2'] == ['not a statement'] and refused['name_outside'] == ['cannot find symbol']
    out['java_says'] = {k: v[0].rstrip(';') for k, v in refused.items()}
else:
    out['java_says'] = kept['java_says']

# Question 12: the same three notices, typed three times and made by one function.
typed, once = listing(here / 'fog_typed.py'), listing(here / 'fog_once.py')
assert printed(typed) == printed(once), 'both programs print the same notices'
out.update(py_fog_typed=typed, py_fog_once=once, fog_blocks=json.loads(re.search(r'\[.*\]', once[4]).group(0)), estate_blocks=14)

# Question 13: a notice board that a function prints. The gecko's body takes each notice off the list.
python, java, shown = pair('post.py', 'Post.java', imports='import java.util.ArrayList;\nimport java.util.List;\n')
gecko = ['    while len(notices) > 0:', '        print(notices.pop(0))']
gecko_py = [python[0]] + gecko + python[3:]
gecko_jv = '\n'.join(java).replace('    for (String text : notices) {\n        System.out.println(text);',
                                   '    while (notices.size() > 0) {\n        System.out.println(notices.remove(0));')
assert gecko_jv != '\n'.join(java)
in_java = java_until(gecko_jv, whole=True, imports='import java.util.ArrayList;\nimport java.util.List;\n')
if in_java is not None:
    assert in_java == (printed(gecko_py), None), 'an ArrayList in Java is emptied in the same way'
out.update(py_post=python, gecko=[row[4:] for row in gecko], board=json.loads(python[4].split(' = ')[1]))

# Question 14: bulky items. This estate's fee for an extra item is made up for the question.
python, java, shown = pair('bulky.py', 'Bulky.java')
out.update(py_bulky=python, free_items=int(re.search(r'items - (\d+)', python[1]).group(1)),
           extra_fee=int(re.search(r'extra \* (\d+)', python[4]).group(1)), month=json.loads(python[6].split(' = ')[1]))

if '--no-java' not in sys.argv:
    print('Python and Java print the same lines for every pair of listings.')
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
