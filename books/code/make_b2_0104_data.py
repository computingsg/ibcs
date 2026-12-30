# Runs the printed listings of flat B2.1.4 (debugging) and writes what its pages print.
#
#   python3 books/code/make_b2_0104_data.py            runs Python and Java
#   python3 books/code/make_b2_0104_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0104.json: the listings, and the evidence of the worked example, which hunts the
# fault of the first version of the function with a trace table, a print, a breakpoint and steps. Answers to the
# questions are not written to that file, and this file does not state them. They are worked out and checked by a
# separate file that is kept out of this repository.
import contextlib
import io
import itertools
import json
import pathlib
import sys

from run_java import listing, run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0104.json'

zero, prints, hop, falls = (listing(here / (name + '.py')) for name in ('zero_point', 'zero_prints', 'hopscotch', 'falls'))
java_zero, java_falls = (listing(here / (name + '.java')) for name in ('ZeroPoint', 'Falls'))

# The pages print the mended function. Its lines 8 and 9 are the fix: the first version did not have them.
FIX = (8, 9)
first = [row for number, row in enumerate(zero, 1) if number not in FIX]
java_first = [row for number, row in enumerate(java_zero, 1) if number not in FIX]
assert zero[7].strip() == 'else:' and java_zero[7].strip() == '} else {' and zero[8].strip() == 'level = 0' and java_zero[8].strip() == 'level = 0;'
# Lines 1 to 9 do the same jobs in both languages.
assert len(zero) == 10 and len(java_zero) == 13


def function(lines, name):
    names = {}
    exec('\n'.join(lines), names)
    return names[name]


def watched(lines, name, log, pause_at):
    """Runs the function on a log, as a debugger would. Gives back what it returned, the numbers of the lines that
    ran, in order, and the variables each time the program reached the line pause_at, before that line ran."""
    program = compile('\n'.join(lines), '<page>', 'exec')
    names, ran, pauses = {}, [], []
    exec(program, names)

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != '<page>':
            return None
        if event == 'line':
            ran.append(frame.f_lineno)
            if frame.f_lineno == pause_at:
                pauses.append({key: value for key, value in frame.f_locals.items() if key != 'jumps'})
        return tracer

    sys.settrace(tracer)
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            result = names[name](log)
    finally:
        sys.settrace(None)
    return result, ran, pauses


def screen(lines, name, log):
    shown = io.StringIO()
    with contextlib.redirect_stdout(shown):
        function(lines, name)(log)
    return shown.getvalue().rstrip('\n').split('\n')


# The worked example. The first version is tested with the shortest log on which it and the mended function differ.
old, new = function(first, 'highest'), function(zero, 'highest')
long_log = 'YYNYYYN'
shortest = next(''.join(log) for size in itertools.count(1) for log in itertools.product('YN', repeat=size) if old(''.join(log)) != new(''.join(log)))
assert old(long_log) != new(long_log)

# By hand: one row of the trace table for each jump. The values are those at the end of each pass of the loop,
# which is what a print as the last line of the loop shows.
with_print = first[:7] + ['        print(jump, level, best)'] + first[7:]
rows = [row.split() for row in screen(with_print, 'highest', shortest)]
assert len(rows) == len(shortest) and [row[0] for row in rows] == list(shortest)
# Beside each row, what the rules say: the level that the mended function has after the same jump.
mended_with_print = zero[:9] + ['        print(jump, level, best)'] + zero[9:]
rules = [row.split()[1] for row in screen(mended_with_print, 'highest', shortest)]

# On a computer: a breakpoint on line 5 pauses the program once for each jump, before the jump is counted.
result, ran, pauses = watched(first, 'highest', shortest, pause_at=5)
assert len(pauses) == len(shortest) and result == old(shortest)
# Steps from the second pause to the third: the lines that run in between.
at = [i for i, number in enumerate(ran) if number == 5]
steps = ran[at[1]:at[2] + 1]
# Stepping through a whole turn is slow: the number of lines that the mended function runs for the long log.
long_steps = len(watched(zero, 'highest', long_log, pause_at=0)[1])

out = {
    'fix': list(FIX),
    'example': {'long_log': long_log, 'first_says': old(long_log), 'log': shortest, 'rules_say': new(shortest), 'first_gives': old(shortest),
                'rows': rows, 'rules_levels': rules, 'print_line': with_print[7].strip(), 'pause_line': 5,
                'third_pause': {key: (json.dumps(value) if isinstance(value, str) else str(value)) for key, value in pauses[2].items()},
                'steps': steps, 'long_steps': long_steps},
    'py_zero': zero, 'jv_zero': java_zero, 'py_prints': prints, 'py_hop': hop, 'py_falls': falls, 'jv_falls': java_falls,
}

# The other listings must run as they are printed.
assert len(screen(prints, 'highest', shortest)) > len(shortest)
names, shown = {}, io.StringIO()
with contextlib.redirect_stdout(shown):
    exec('\n'.join(hop), names)
assert shown.getvalue().rstrip('\n').split('\n')[-1] == 'turn round'
count = function(falls, 'falls')

# The same in Java: every function gives what its Python gives, for every log of up to six jumps.
logs = [''.join(log) for size in range(0, 7) for log in itertools.product('YN', repeat=size)]
calls = '\n'.join('System.out.println(highest("%s") + " " + falls("%s"));' % (log, log) for log in logs)
java = run_java(['\n'.join(java_zero), '\n'.join(java_falls)], calls)
if java is not None:
    assert java == ['%d %d' % (new(log), count(log)) for log in logs]
    java_old = run_java(['\n'.join(java_first)], '\n'.join('System.out.println(highest("%s"));' % log for log in logs))
    assert java_old == [str(old(log)) for log in logs]
    print('Python and Java agree on %d logs, for the mended function, its first version and the count of falls.' % len(logs))

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
