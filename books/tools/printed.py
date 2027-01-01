"""The printed listings of Blk 5 (B2), run unchanged with counters around them.

check-site.js sends work on standard input as JSON and reads the results as JSON:

    python3 books/tools/printed.py sims     what each printed function does on inputs that check-site.js makes up
    python3 books/tools/printed.py fresh    the answers to the fresh questions of site/fresh.js (see fresh_answers.py)
    python3 books/tools/printed.py addresses    what Python's own library makes of the addresses that somebody may type

No algorithm is written again here. Every result comes from running the lines that the pages print, which are
kept in typeset/gen/*.json. A change to a printed line is named as an edit: (line number, old text, new text).
"""
import collections
import copy
import ipaddress
import json
import pathlib
import sys

books = pathlib.Path(__file__).resolve().parent.parent


def gen(door):
    return json.loads((books / 'typeset' / 'gen' / f'{door}.json').read_text())


G1, G2, G3, G4, G5 = (gen(f'b2-040{i}') for i in range(1, 6))
H1, H2, H3, H4 = (gen(f'b2-010{i}') for i in range(1, 5))
D1, D2, D3, D4 = (gen(f'b2-020{i}') for i in range(1, 5))
C1, C2, C3, C4 = (gen(f'b2-030{i}') for i in range(1, 5))
E1 = gen('b2-0501')



def loop_lines(step):
    """The loop of B2.4.1 question 1 with a counter: i starts at 1, and while i < n one line changes it."""
    return ['def turns(n):', '    count = 0', '    i = 1', '    while i < n:', '        ' + step, '        count = count + 1', '    return count']


# B2.4.5 question 6 gives the listing a second input: the head and the call change, and 10 becomes need
MORE_NEED = [(1, 'def more(empties):', 'def more(empties, need):'), (2, '< 10', '< need'), (4, '// 10', '// need'),
             (5, 'more(cans + empties % 10)', 'more(cans + empties % need, need)')]
# B2.4.2 question 3 changes one character, and question 6 another
STRICT = [(4, 'while low <= high:', 'while low < high:')]
DOWN = [(8, 'items[mid] < target', 'items[mid] > target')]


def change(lines, edits):
    """Printed lines after the edits. An edit is (line number, old, new), or [old, new] for the one line that holds old."""
    lines = list(lines)
    for edit in edits:
        if len(edit) == 3:
            number, old, new = edit
        else:
            old, new = edit
            holds = [i for i, line in enumerate(lines) if old in line]
            assert len(holds) == 1, (old, holds)
            number = holds[0] + 1
        assert old in lines[number - 1], (lines[number - 1], old)
        lines[number - 1] = lines[number - 1].replace(old, new)
    return lines


def load(lines, name, edits=()):
    """The function called name, from printed lines, after the edits."""
    space = {}
    exec('\n'.join(change(lines, edits)), space)
    return space, space[name]


class Counted(int):
    """A number that notes every comparison made with it."""
    pairs = []

    def __gt__(self, other):
        Counted.pairs.append([int(self), int(other)])
        return int(self) > int(other)

    def __lt__(self, other):
        Counted.pairs.append([int(self), int(other)])
        return int(self) < int(other)


class Dish(str):
    """A name that counts every comparison made with it."""
    looks = 0

    def __eq__(self, other):
        Dish.looks += 1
        return str(self) == str(other)

    __hash__ = str.__hash__


class Row(list):
    """A list that notes every place that is read and counts every write."""

    def __init__(self, items=()):
        super().__init__(items)
        self.reads, self.writes = [], 0

    def __getitem__(self, index):
        self.reads.append(index)
        return list.__getitem__(self, index)

    def __setitem__(self, index, value):
        self.writes += 1
        list.__setitem__(self, index, value)

    def doors(self):
        """The places read, with a place that is read twice in a row counted once."""
        return [i for k, i in enumerate(self.reads) if k == 0 or self.reads[k - 1] != i]


def sort_run(lines, name, row, edits=()):
    """A printed sort on a row: the row after it, the pairs compared in order, and the swaps."""
    _, f = load(lines, name, edits)
    Counted.pairs = []
    a = Row(Counted(x) for x in row)
    f(a)
    return dict(row=[int(x) for x in a], pairs=list(Counted.pairs), looks=len(Counted.pairs), swaps=a.writes // 2)


class Tally(int):
    """A number that only counts the comparisons made with it: for rows too long to keep every pair."""
    looks = 0

    def __gt__(self, other):
        Tally.looks += 1
        return int(self) > int(other)

    def __lt__(self, other):
        Tally.looks += 1
        return int(self) < int(other)


def count_run(lines, name, row, edits=()):
    """A printed sort on a long row: the row after it and the number of comparisons."""
    _, f = load(lines, name, edits)
    Tally.looks = 0
    a = [Tally(x) for x in row]
    f(a)
    return dict(row=[int(x) for x in a], looks=Tally.looks)


def spy(lines, name, args, at, names, edits=()):
    """A printed function, watched as it runs: the values of some of its variables each time it reaches line at."""
    _, f = load(lines, name, edits)
    seen = []

    def tracer(frame, event, arg):
        if frame.f_code.co_name != name:
            return None
        if event == 'line' and frame.f_lineno == at:
            seen.append({k: frame.f_locals.get(k) for k in names})
        return tracer

    old = sys.gettrace()
    sys.settrace(tracer)
    try:
        f(*args)
    finally:
        sys.settrace(old)
    return seen


class TooLong(Exception):
    """A program that has run more lines than its limit: it is taken as one that never ends."""


def script(lines, edits=(), limit=None):
    """Printed lines that are a whole program, run after the edits. It returns what the program prints (says), the
    error that stops it and the printed line where it stops, the line numbers in the order they ran, what every
    name of the program holds after each of its top lines (after) and at the end (names), and what the names of
    a function hold each time a call of it ends (ends). limit: the most lines that may run. Past it the
    error is TooLong."""
    code = compile('\n'.join(change(lines, edits)), '<printed>', 'exec')
    out = dict(says=[], error=None, line=None, ran=[], after={}, ends=[], names={})

    def plain(space):   # a list is copied, so that a later line cannot change what was noted
        return {k: copy.deepcopy(v) if isinstance(v, (list, dict, set, collections.deque)) else v
                for k, v in space.items() if not k.startswith('__') and k != 'print' and not callable(v)}

    space = {'print': lambda *parts: out['says'].append(' '.join(str(p) for p in parts))}
    last = [None]

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != '<printed>':
            return None
        if event == 'line':
            out['ran'].append(frame.f_lineno)
            if limit is not None and len(out['ran']) > limit:
                raise TooLong()
            if frame.f_code.co_name == '<module>':
                if last[0] is not None:
                    out['after'][last[0]] = plain(space)
                last[0] = frame.f_lineno
        elif event == 'return' and frame.f_code.co_name != '<module>':
            out['ends'].append(dict(name=frame.f_code.co_name, names=dict(frame.f_locals), value=arg))
        return tracer

    old = sys.gettrace()
    sys.settrace(tracer)
    try:
        exec(code, space)
    except Exception as error:   # the program stops, as it would on a learner's screen
        out['error'] = type(error).__name__
        tb = error.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == '<printed>':
                out['line'] = tb.tb_lineno
            tb = tb.tb_next
    finally:
        sys.settrace(old)
    out['names'] = plain(space)
    if last[0] is not None and out['error'] is None:
        out['after'][last[0]] = out['names']
    return out


def call(lines, name, args, edits=()):
    """A printed function called once: the value it returns, the lines it prints, and the error that stops it."""
    space, f = load(lines, name, edits)
    out = dict(value=None, says=[], error=None)
    space['print'] = lambda *parts: out['says'].append(' '.join(str(p) for p in parts))
    try:
        out['value'] = f(*args)
    except Exception as error:
        out['error'] = type(error).__name__
    return out


def passes_of(looks, n):
    """How many walks the sort made, from its comparisons: walk p makes n - 1 - p of them."""
    p, total = 0, 0
    while total < looks:
        total += n - 1 - p
        p += 1
    assert total == looks, (looks, n)
    return p


def search_run(lines, name, items, target, edits=()):
    _, f = load(lines, name, edits)
    a = Row(items)
    return dict(index=f(a, target), reads=a.doors())


def watch(lines, name, args, edits=(), limit=None):
    """A printed function that calls itself: every call, every line with the pile at that moment, the value."""
    space, f = load(lines, name, edits)
    log = dict(calls=[], lines=[], tallest=0, value=None, stops=True, leaves=0)
    pile = []

    def wrapper(*a):
        log['calls'].append(list(a))
        made = len(log['calls'])
        pile.append(a[0])
        log['tallest'] = max(log['tallest'], len(pile))
        try:
            value = f(*a)
            if len(log['calls']) == made:   # it made no call of its own: a base case
                log['leaves'] += 1
            return value
        finally:
            pile.pop()

    def printer(*parts):
        log['lines'].append(dict(text=' '.join(str(p) for p in parts), by=pile[-1], pile=list(pile), calls=len(log['calls'])))

    space[name] = wrapper
    space['print'] = printer
    old = sys.getrecursionlimit()
    if limit:
        sys.setrecursionlimit(limit)
    try:
        log['value'] = wrapper(*args)
    except RecursionError:
        log['stops'] = False
    finally:
        sys.setrecursionlimit(old)
    return log


def has_repeat(dishes):
    _, f = load(G1['py_repeat'], 'has_repeat')
    Dish.looks = 0
    value = f([Dish(d) for d in dishes])
    return dict(value=value, looks=Dish.looks)


def count_dish(dishes, name):
    _, f = load(G1['py_count'], 'count_dish')
    Dish.looks = 0
    value = f([Dish(d) for d in dishes], name)
    return dict(value=value, looks=Dish.looks)


def turns(n, step):
    """The turns of the loop whose line 3 is step, such as "i = i * 2"."""
    return load(loop_lines(step), 'turns')[1](n)


def finishes(lines, name, args):
    """Whether a printed function ends by itself under Python's own limit on waiting calls. Nothing is wrapped
    around it here, so the pile holds one frame for each call, as it does when a learner runs the listing."""
    space, f = load(lines, name)
    space['print'] = lambda *parts: None
    assert sys.getrecursionlimit() == 1000
    try:
        f(*args)
        return True
    except RecursionError:
        return False


def returns_up(empties):
    """What each call of the printed more sends back, from the base case up."""
    space, f = load(G5['py_more'], 'more')
    back = []

    def wrapper(e):
        value = f(e)
        back.append(value)
        return value

    space['more'] = wrapper
    wrapper(empties)
    return back


def sims(work):
    """What the printed code does on the inputs that check-site.js made up."""
    out = {}
    out['rows'] = []
    for row in work['rows']:
        n = len(row)
        full = dict(bubble=sort_run(G3['py_bubble'], 'bubble_sort', row), selection=sort_run(G3['py_selection'], 'selection_sort', row))
        stop = sort_run(G3['py_stop'], 'bubble_sort_stop', row)
        stop['passes'] = passes_of(stop['looks'], n) if n > 1 else 0
        # the row after each pass: the outer loop is cut to k walks
        after = dict(bubble=[sort_run(G3['py_bubble'], 'bubble_sort', row, [(3, 'range(n - 1)', f'range({k})')])['row'] for k in range(1, n)],
                     selection=[sort_run(G3['py_selection'], 'selection_sort', row, [(3, 'range(n - 1)', f'range({k})')])['row'] for k in range(1, n)])
        short = sort_run(G3['py_bubble'], 'bubble_sort', row, [(3, 'range(n - 1)', 'range(n - 2)')])['row'] if n >= 2 else row
        out['rows'].append(dict(full=full, stop=stop, after=after, short=short))
    out['searches'] = [dict(linear=search_run(G2['lin'], 'linear_search', s['items'], s['target']),
                            binary=search_run(G2['py'], 'binary_search', s['items'], s['target']),
                            strict=search_run(G2['py'], 'binary_search', s['items'], s['target'], STRICT),
                            down=search_run(G2['py'], 'binary_search', s['items'][::-1], s['target'], DOWN)) for s in work['searches']]
    out['chains'] = [returns_up(e) for e in work['chains']]
    out['dishes'] = [dict(repeat=has_repeat(d['dishes']), count=count_dish(d['dishes'], d['name'])) for d in work['dishes']]
    out['turns'] = [dict(add=turns(n, 'i = i + 1'), double=turns(n, 'i = i * 2')) for n in work['turns']]
    out['loops'] = [turns(n, step) for n, step in work['loops']]
    out['tiers'] = []
    for n in work['tiers']:
        lunch, wash = watch(G4['py_lunch'], 'lunch', [n]), watch(G4['py_wash'], 'wash', [n])
        off, back = watch(G4['py_off'], 'off', [n]), watch(G4['py_back'], 'back', [n])
        plain = lambda run: [dict(text=x['text'], by=x['by'], pile=x['pile']) for x in run['lines']]
        out['tiers'].append(dict(lunch=dict(lines=plain(lunch), calls=len(lunch['calls']), pile=lunch['tallest']),
                                 wash=dict(lines=plain(wash), calls=len(wash['calls']), pile=wash['tallest']),
                                 off=[x['text'] for x in off['lines']], back=[x['text'] for x in back['lines']]))
    out['words'] = []
    for word in work['words']:
        echo = watch(G4['py_echo'], 'echo', [word])
        out['words'].append(dict(lines=[x['text'] for x in echo['lines']], calls=len(echo['calls'])))
    out['mores'] = []
    for empties, need in work['mores']:
        run = watch(G5['py_more'], 'more', [empties]) if need == 10 else watch(G5['py_more'], 'more', [empties, need], MORE_NEED)
        out['mores'].append(dict(value=run['value'], calls=[c[0] for c in run['calls']]))
    out['sides'] = []
    for a, b in work['sides']:
        run = watch(G5['py_side'], 'side', [a, b])
        out['sides'].append(dict(value=run['value'], calls=run['calls']))
    out['plates'] = []
    for dishes, take in work['plates']:
        run = watch(G5['py_plates'], 'plates', [dishes, take])
        out['plates'].append(dict(value=run['value'], calls=len(run['calls'])))
    return out


def addresses(work):
    """What Python's own library makes of typed addresses, for the blanks of site/network.js. v6: the short and the full form
    of an address of version 6. v4: one of version 4. nets: the first and the last address of a network. None where the text
    is not right."""
    def six(text):
        x = ipaddress.IPv6Address(text)
        pairs = [int.from_bytes(x.packed[i:i + 2], 'big') for i in range(0, 16, 2)]
        # newer versions of Python write ::ffff:192.0.2.7 for an address of version 4 inside one of version 6, and older ones do not
        return ['::ffff:%x:%x' % tuple(pairs[6:]) if x.ipv4_mapped else x.compressed, ':'.join('%04x' % p for p in pairs)]

    def read(make, text):
        try:
            return make(text)
        except ValueError:
            return None
    return {'v6': [read(six, t) for t in work['v6']],
            'v4': [read(lambda t: str(ipaddress.IPv4Address(t)), t) for t in work['v4']],
            'nets': [read(lambda t: [str(ipaddress.IPv4Network(t)[0]), str(ipaddress.IPv4Network(t)[-1])], t) for t in work['nets']]}


if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    work = json.load(sys.stdin)
    if mode == 'sims':
        print(json.dumps(sims(work)))
    elif mode == 'fresh':
        import fresh_answers
        import traceback
        out = []
        for number, spec in enumerate(work, 1):
            try:
                out.append(fresh_answers.answers(spec))
            except Exception as error:   # the last line names the question, for tools/check-site.js. The lines above it are for whoever mends it
                traceback.print_exc()
                sys.exit('question %d of the list, of kind %s, could not be answered again (%s: %s). Its spec: %s'
                         % (number, spec.get('k'), type(error).__name__, str(error)[:200], json.dumps(spec)[:400]))
        print(json.dumps(out))
    elif mode == 'addresses':
        print(json.dumps(addresses(work)))
    else:
        sys.exit('say "sims", "fresh" or "addresses"')
