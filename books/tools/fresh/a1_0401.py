"""The answers to the fresh questions of unit A1.4.1, worked out again. The script of the page has a formula for most of them.
Here everything is done step by step: the steps of the paper ball come from code/rule_book.py, the model that the unit's pages
were made from; photos, runs of a part and pictures are added one by one; the faults of a program are found by running it, line
after line, until no message comes any more; the files of bytecode are counted in a real folder of Python; and the small
program of the last kind is really run, with and without its mistakes. Nothing here reads the script. Each function gets the
spec of a question and returns what each blank holds, in the order of the blanks (see tools/fresh_answers.py)."""
import contextlib
import functools
import io
import itertools
import os
import pathlib
import subprocess
import sys
import tempfile

import printed

sys.path.insert(0, str(printed.books / 'code'))
import rule_book as BOOK


def only(found):
    found = list(found)
    assert len(found) == 1, found
    return found[0]


def paper(spec):
    lines, (top, end), n = spec['lines'], spec['loop'], spec['pieces']
    done = BOOK.order(lines, (top, end), n)
    cost = {'say': spec['say'], 'write': spec['write'], 'do': spec['fold']}
    ways = BOOK.interpreter(done), BOOK.translator(done, lines), BOOK.cards(done)
    a, b, c = (sum(cost[s.kind] for s in way.day) for way in ways)
    written = len({s.line for s in ways[2].day if s.kind == 'write'})
    after = [s.kind for s in ways[2].day if s.line == top]           # how the first step of the loop goes: say do, write do, do, do ...
    later = after[after.index('write') + 2:].count('do')
    return [len(done), BOOK.count(ways[0], 'say'), a, ways[1].before // BOOK.WRITE, b, BOOK.count(ways[2], 'say'), written, c,
            later, 'way A' if a < c else 'way C']


def glacier(spec):
    def times(photos):
        slow, fast = 0, spec['compiler']
        for _ in range(photos):
            slow += spec['interpreted']
            fast += spec['compiled']
        return slow, fast

    def quicker(photos):
        slow, fast = times(photos)
        assert slow != fast
        return 'interpreted' if slow < fast else 'compiled'
    first = next(n for n in itertools.count(1) if times(n)[1] < times(n)[0])
    (one, two), (job, (day, days)) = (times(n) for n in spec['photos']), spec['jobs']
    return [one[0], two[0], one[1], two[1], first, quicker(job), quicker(sum(day for _ in range(days)))]


# what each sentence about a fault means: the form of a line, something that cannot be done, or a wrong meaning
FORM, RUN, SENSE = ({'a bracket is opened and never shut', 'the word `else` is spelt `esle`', 'a quotation mark is missing', 'a comma is missing between two numbers'},
                    {'it divides by the number of children, and that is 0', 'it opens a file that is not there', 'it asks for the fifth price, and the list has four', 'it turns a typed age into a number, and the age is `ten`'},
                    {'a minus stands where a plus should be', 'a child pays 12, and it should be 8', 'it asks for `age > 12`, and 12 should be let in too', 'it prints GOODBYE, and it should be WELCOME'})


def ghost(spec):
    """Runs the program again and again, and mends the fault of each message, until it runs without one."""
    def start(faults, compiled):
        if compiled:
            for line in range(1, spec['lines'] + 1):
                if faults.get(line) in FORM:
                    return 'before it runs', line, 0
        done = 0
        for line in range(1, spec['lines'] + 1):
            if line in spec['skipped']:
                continue
            if faults.get(line) in FORM | RUN:
                return 'while it runs', line, done
            done += 1
        return None
    assert all(say in FORM | RUN | SENSE for _, say in spec['faults'])
    told, first, left = {}, [], []
    for compiled in (True, False):
        faults = dict(spec['faults'])
        first.append(start(faults, compiled)[2])
        while message := start(faults, compiled):
            told[message[1], compiled] = message[0]
            del faults[message[1]]
        left.append(len(faults))
    return [told.get((line, compiled), 'not at all') for line, _ in spec['faults'] for compiled in (True, False)] + first + left


def lights(spec):
    i, c, b = spec['interpret'], spec['compile'], spec['run']

    def page(parts, at):
        """at: for which run a part is compiled. None: never."""
        t = 0
        for many, runs in parts:
            one = 0
            for run in range(1, runs + 1):
                one += c if run == at else 0
                one += i if at is None or run < at else b
            t += one * many
        return t
    rules = {'never': None, 'the first time': 1, 'the second time': 2}

    def best(parts):
        times = {name: page(parts, at) for name, at in rules.items()}
        return only(name for name, t in times.items() if t == min(times.values()))
    once = [p for p in spec['parts'] if p[1] == 1]
    return [page(spec['parts'], at) for at in rules.values()] + [best(spec['parts']), best([spec['other']]), page(once, 1) - b * sum(many for many, _ in once)]


def tunnel(spec):
    """From the times alone: which build is which, and how long it takes if it goes on as in the last picture."""
    names, before, times = ['build P', 'build Q', 'build R'], spec['before'], spec['times']
    whole = only(i for i in range(3) if before[i])
    plain = only(i for i in range(3) if not before[i] and len(set(times[i])) == 1)
    jit = only(set(range(3)) - {whole, plain})
    at = max(range(6), key=lambda p: times[jit][p])
    assert set(times[jit][:at]) == {times[plain][0]} and set(times[jit][at + 1:]) == {times[whole][0]}

    def total(build, pictures):
        t = before[build]
        for p in range(pictures):
            t += times[build][min(p, 5)]
        return t

    def first(pictures):
        all_in_all = [total(b, pictures) for b in range(3)]
        return names[only(b for b in range(3) if all_in_all[b] == min(all_in_all))]
    return [names[whole], names[plain], names[jit], at + 1, times[jit][at] - times[jit][at + 1]] + [first(n) for n in spec['ask']]


def station(spec):
    def runs(school):
        processor, system, more = school
        good = [f'file {no}' for no, pair in enumerate(spec['files'], 1) if pair == [processor, system]]
        good += ['file 3'] * (more == 'virtual machine') + ['file 4'] * (more == 'interpreter')
        return only(good or ['none'])
    old = set(itertools.product(range(spec['kinds']), range(spec['systems'])))
    new = set(itertools.product(range(spec['kinds'] + 1), range(spec['systems'])))
    return [runs(s) for s in spec['schools']] + [len(old), 1, len(old), len(new - old), 0, len(new - old)]


@functools.lru_cache(None)
def stored(count):
    """Starts a program that imports so many files, twice, and looks into the folder in which Python keeps its bytecode."""
    env = {k: v for k, v in os.environ.items() if not k.startswith('PYTHON')}
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)
        names = [f'part{i}' for i in range(count)]
        for name in names:
            (d / f'{name}.py').write_text('x = 1\n')
        (d / 'hives.py').write_text(''.join(f'import {name}\n' for name in names))
        for _ in range(2):
            subprocess.run([sys.executable, 'hives.py'], cwd=d, env=env, check=True)
        kept = [p.name.split('.')[0] for p in (d / '__pycache__').iterdir()]
    assert sorted(kept) == names
    return len(kept)


def bees(spec):
    started, *imported = spec['files']
    takes, folder = dict(zip(spec['files'], spec['times'])), {}

    def run(version):
        t = takes[started]                                            # its form is never kept
        for name in imported:
            if folder.get(name) == version[name]:
                t += spec['load']
            else:
                t += takes[name]
                folder[name] = version[name]
        return t
    version = dict.fromkeys(spec['files'], 1)
    first = run(version)
    files = len(folder)
    second = run(version)
    version[spec['changed']] += 1
    third = run(version)
    assert files == stored(len(imported)) and second < first
    return [first + spec['loop'], second + spec['loop'], third + spec['loop'], files, 'bytecode', spec['loop'], 'a part of the start']


def printed_by(lines):
    """Runs a program, and returns how many lines it prints and when a message comes."""
    out = io.StringIO()
    try:
        program = compile('\n'.join(lines) + '\n', 'sauna.py', 'exec')
    except SyntaxError:
        return 0, 'before the first line'
    try:
        with contextlib.redirect_stdout(out):
            exec(program, {})
    except NameError:
        n = len(out.getvalue().splitlines())
        assert n
        return n, 'after some of the lines'
    return len(out.getvalue().splitlines()), 'not at all'


def sauna(spec):
    def changed(line, old, new):
        lines = list(spec['lines'])
        assert lines[line - 1].count(old) >= 1
        lines[line - 1] = new.join(lines[line - 1].rsplit(old, 1))
        return lines
    versions = {1: changed(spec['bracket'], ')', ''), 2: changed(spec['name'], 'heat', 'haet'), 3: changed(spec['minus'], '+', '-')}
    seen = {no: printed_by(lines) for no, lines in versions.items()}
    right = printed_by(spec['lines'])
    assert right[1] == seen[3][1] == 'not at all'
    in_java = {1: 0, 2: 0, 3: seen[3][0]}                             # a missing bracket and an unknown name stop the compiler
    return [right[0], seen[1][0], seen[2][0], seen[1][1], seen[2][1], in_java[spec['java']], in_java[3]]


KINDS = {'A1.4.1/paper': paper, 'A1.4.1/glacier': glacier, 'A1.4.1/ghost': ghost, 'A1.4.1/lights': lights, 'A1.4.1/tunnel': tunnel,
         'A1.4.1/station': station, 'A1.4.1/bees': bees, 'A1.4.1/sauna': sauna}
