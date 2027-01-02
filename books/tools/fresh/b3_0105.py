"""The answers to the fresh questions of flat B3.1.5 (site/fresh/b3-0105.js), worked out again from the printed code.

Nothing here reads the script. Each function gets the spec of a question, runs the printed class `Claw` (or the lines
that the question shows) with the values of the spec, and returns what each blank holds, in the order of the blanks
(see tools/fresh_answers.py)."""
import json
import re

import printed
from run_python import python_names as names, python_until
from uml_model import box, camel, differences, java_class, line, python_class

G = printed.gen('b3-0105')
CLAW = G['py_claw']


def private(claw, cls='Claw'):
    """The private attributes of an object, under their plain names."""
    return {k.removeprefix(f'_{cls}__'): v for k, v in vars(claw).items()}


def claw_at(at):
    """A real machine brought to three private values by coins and plays alone."""
    claw = names(CLAW)['Claw'](at['prizes'] + at['plays'] // 3)
    for _ in range(at['coins']):
        claw.insert_coin()
    for _ in range(at['plays']):
        assert claw.play() != 'no coin'
    assert private(claw) == at, (private(claw), at)
    return claw


def do(claw, steps):
    """A step above 0 is that many coins, and 0 is a play: what the plays give back."""
    given = []
    for n in steps:
        if n:
            for _ in range(n):
                claw.insert_coin()
        else:
            given.append(claw.play())
    return given


def plays(spec):
    claw = claw_at(spec['at'])
    given = do(claw, spec['steps'])
    assert len(given) == 4 and 'slip' in given
    end = private(claw)
    more = do(claw, [spec['more']] + [0] * spec['more'])
    assert 'no coin' not in more, 'every new play has a coin'
    return given + [end['coins'], end['plays'], end['prizes'], more.count('prize')]


DOES = {'works': 'it does what it says', 'stops': 'it stops the program', 'new': 'it makes a new attribute'}


def who(spec):
    attr, holds = spec['attr'], spec['holds']
    start = ['claw1 = Claw(2)', f'claw2 = Claw({holds})'] if attr == 'prizes' else ['claw1 = Claw(2)', 'claw2 = Claw(5)'] + ['claw2.insert_coin()'] * holds
    did, changes = [], []
    for place, line, _ in spec['rows']:
        extra, call = {
            'outside': ([], line),
            'own': (['', '    def try_it(self):', '        ' + line], 'claw2.try_it()'),
            'other': (['', '    def try_it(self, other):', '        ' + line], 'claw1.try_it(claw2)'),
            'class': (['', 'class Report:', '    def try_it(self, claw):', '        ' + line], 'Report().try_it(claw2)')}[place]
        program = CLAW + extra + [''] + start
        _, stop = python_until(program + [call])
        assert stop is None or stop.startswith('AttributeError'), stop
        before = names(program)
        assert getattr(before['claw2'], 'get_' + attr)() == holds
        if stop:
            did.append('stops')
            changes.append(False)
            continue
        after = names([x.replace('print(', 'str(') if x == line else x for x in program + [call]])
        did.append('new' if len(vars(after['claw2'])) > 3 else 'works')
        changes.append(getattr(after['claw2'], 'get_' + attr)() != holds)
        assert vars(after['claw1']) == vars(before['claw1']), 'no line touches the other machine'
    assert sum(changes) <= 1 and did.count('works') < 4
    # Java refuses every line that names the private attribute outside the class, and no other
    refused = [place in ('outside', 'class') and bool(re.search(r'\b\w+\.' + attr + r'\b', java)) for place, _, java in spec['rows']]
    assert refused == [d != 'works' for d in did], 'the two languages turn away the same lines'
    return [DOES[d] for d in did] + ['ABCD'[changes.index(True)] if any(changes) else 'none', sum(refused)]


OPEN = [row.replace('self.__', 'self.') for row in CLAW]     # the class with open attributes, as the earlier flats wrote it


def gecko(spec):
    calls = ['claw.insert_coin()'] * spec['coins']
    rest = ['print(claw.play())'] * spec['plays'] + [f"print(claw.get_{spec['last']}())"]
    start = [f"claw = Claw({spec['prizes']})"] + calls
    opened, stop = python_until(OPEN + [''] + start + [spec['open']] + rest)
    assert stop is None and len(opened) == spec['plays'] + 1
    shut, stop = python_until(CLAW + [''] + start + [spec['line']] + rest)
    assert stop is None and len(shut) == spec['plays'] + 1
    assert spec['line'].split(' = ')[1] == spec['open'].split(' = ')[1] and spec['line'].rstrip('0123456789 =').endswith(spec['open'].split('.')[1].split(' ')[0])
    kept = names(CLAW + [''] + start + [spec['line']])['claw']
    return opened[:-1] + [int(opened[-1])] + shut[:-1] + [int(shut[-1]), len(vars(kept))]


def book_refill():
    """The model answer of question 5, as the page shows it after the learner's attempt."""
    data = json.loads((printed.books / 'site' / 'data' / 'b3-0105.json').read_text())
    found = [b['lines'] for b in walk(data) if b.get('lang') == 'python' and b.get('lines', [''])[0] == 'def refill(self, n):']
    assert len(found) == 1
    return found[0]


def walk(x):
    if isinstance(x, dict):
        yield x
        for v in x.values():
            yield from walk(v)
    elif isinstance(x, list):
        for v in x:
            yield from walk(v)


REFILL = book_refill()


def refill(spec):
    lines, start, calls = spec['lines'], spec['start'], spec['calls']
    if len(lines) == 4 and ' and self.__prizes + n ' in lines[1]:       # the shape of the book's answer, with another limit
        assert re.sub(r'<=? \d+:', '<= 10:', lines[1]) == REFILL[1] and [lines[0]] + lines[2:] == [REFILL[0]] + REFILL[2:]
    make = names(CLAW + [''] + ['    ' + x for x in lines])['Claw']
    claw, given, same = make(start), [], 0
    for n in calls:
        before = claw.get_prizes()
        given.append(claw.refill(n))
        assert given[-1] == claw.get_prizes() >= 0
        same += before == claw.get_prizes()
    assert 1 <= same < len(calls)

    there = spec['there']
    room = [n for n in range(1, 60) if make(there).refill(n) == there + n]
    assert room == list(range(1, len(room) + 1)) and len(room) > 1, 'every smaller number goes in as well'
    return given + [same, room[-1]]


GLASS = G['py_use'][:-1]      # the statements at the machine, without the one that reaches for the attribute
LIST_INSIDE = (printed.books / 'code' / 'claw_names.py').read_text().rstrip('\n').split('\n')


def heads(lines):
    """The first lines of the methods of a class: what code outside depends on."""
    return [x.strip() for x in lines if x.strip().startswith('def ')]


def swap(old, new, times=None):
    """The printed class with one piece of text changed wherever it stands."""
    text = '\n'.join(CLAW)
    assert text.count(old) == (times or 1), (old, text.count(old))
    return text.replace(old, new).split('\n')


# One change for each sentence of the question: the printed class after it. The program at the machine then shows whether
# code outside needs a change
CHANGED = {
    'the name of the method `get_prizes`': lambda: swap('def get_prizes', 'def prizes_left'),
    'what goes in the brackets of `Claw(...)`': lambda: swap('__init__(self, prizes)', '__init__(self, prizes, price)'),
    'that `get_prizes()` gives back a whole number': lambda: swap('return self.__prizes', 'return ["bear"] * self.__prizes'),
    'the words that `play()` can give back': lambda: swap('"slip"', '"oops"'),
    'that `insert_coin()` has nothing in its brackets': lambda: swap('insert_coin(self)', 'insert_coin(self, n)'),
    'the name of a private attribute': lambda: swap('__plays', '__turns', 4),
    'how many private attributes there are': lambda: swap('        self.__plays = 0', '        self.__plays = 0\n        self.__label = "M2"'),
    'how `play` finds out that no coin is left': lambda: swap('if self.__plays == self.__coins:', 'if self.__coins - self.__plays == 0:'),
    'the type of a private attribute': lambda: LIST_INSIDE,
    'how the getter works out its number': lambda: swap('return self.__prizes', 'return sum(1 for _ in range(self.__prizes))')}
# which idea a sentence is about: the sentences are typed here a second time
WAY_TO_THE_DATA = ['The coins and the method that counts them stand in one class.', 'A line outside adds a coin through `insert_coin()`, and in no other way.',
                   'The data is private, and public methods are the way to it.', 'The number of prizes and the methods that use it are kept together.']
INSIDE_UNSEEN = ["The same player's program runs on both insides, and not one line of it changes.", 'Code outside cannot tell which of the two insides is in the machine.',
                 'The technician may swap the inside tonight, and no other program needs a change.', 'How the prizes are kept is a decision that no code outside depends on.']


def inside(spec):
    new = spec['inside']
    assert heads(new) == heads(CLAW) and new != CLAW
    use = [f"claw = Claw({spec['prizes']})"] + ['claw.insert_coin()'] * spec['coins'] + ['print(claw.play())'] * spec['plays'] + ['print(claw.get_prizes())', 'print(claw.get_coins())']
    shown, stop = python_until(CLAW + [''] + use)
    assert stop is None and python_until(new + [''] + use) == (shown, None), 'both insides give the same answers'
    held = private(names(new + [''] + use)['claw'])
    if 'box' in held:
        assert new == LIST_INSIDE and set(held['box']) <= {'bear'}
        kept = [len(held['box']), held['plays']]
    elif 'given' in held:
        kept = [held['bought'], held['given']]
    else:
        kept = [held['unused'], held['plays']]
    usual = python_until(CLAW + [''] + GLASS)
    sides = []
    for what in spec['three']:
        lines = CHANGED[what]()
        assert lines != CLAW
        sides.append('was free to change' if python_until(lines + [''] + GLASS) == usual else 'had to stay the same')
    assert len(set(sides)) == 2
    idea = spec['idea']
    assert (idea in WAY_TO_THE_DATA) != (idea in INSIDE_UNSEEN)
    return [int(shown[-2]), int(shown[-1])] + kept + sides + ['encapsulation' if idea in WAY_TO_THE_DATA else 'information hiding']


TIME = (printed.books / 'code' / 'screen_time.py').read_text()     # the class of question 9, as the flat's page data was made with it
ScreenTime = names(TIME)['ScreenTime']


def one_day(limit, code, log):
    """A phone with this limit and this code goes through the log: what each call of use gives."""
    phone, given = ScreenTime(limit, code), []
    for step in log:
        if step[0] == 'use':
            given.append(phone.use(step[1]))
        else:
            assert phone.set_limit(step[1], step[2]) is None
    return phone, given


def results(spec):
    log = spec['log']
    shown = [step[2] for step in log if step[0] == 'use']
    codes = [step[1] for step in log if step[0] == 'set']
    assert len(set(codes)) == len(codes) >= 2
    # every limit of a day and every code of the log, with a code that the log does not name: exactly one start fits
    fits = [(limit, code) for limit in range(0, 241) for code in codes + [None] if one_day(limit, code, log)[1] == shown]
    assert len(fits) == 1, fits
    phone, _ = one_day(*fits[0], log)
    held = private(phone, 'ScreenTime')
    assert held['used'] == sum(shown) <= held['limit']
    return [fits[0][0], str(fits[0][1]) if fits[0][1] else 'none', held['limit'], held['used'], phone.use(spec['ask'])]


PY_VALUE = {'true': 'True', 'false': 'False'}
HINT = {'int': 'int', 'String': 'str', 'boolean': 'bool'}


def two_classes(name, members):
    """A class with these private attributes and a getter for each, in both languages."""
    taken = [m[0] for m in members if m[2] is None]
    py = [f'class {name}:', f"    def __init__(self{''.join(', ' + t for t in taken)}):"]
    py += [f'        self.__{n} = {PY_VALUE.get(v, v) if v is not None else n}' for n, _, v in members]
    jv = [f'class {name} {{'] + [f"    private {t} {camel(n)}{'' if v is None else ' = ' + v};" for n, t, v in members]
    jv += [f"    public {name}({', '.join(t + ' ' + camel(n) for n, t, v in members if v is None)}) {{"] + [f'        this.{camel(n)} = {camel(n)};' for n in taken] + ['    }']
    for n, t, _ in members:
        get = ('is_' if t == 'boolean' else 'get_') + n
        py += [f'    def {get}(self):', f'        return self.__{n}']
        jv += [f'    public {t} {camel(get)}() {{', f'        return {camel(n)};', '    }']
    return py, jv + ['}']


def typed(spec):
    name, members = spec['cls'], spec['members']
    py, jv = two_classes(name, members)
    design = java_class('\n'.join(jv), name)
    assert differences(python_class('\n'.join(py), name), design) == [], 'the two languages say the same class'
    drawn = box(design)
    values = {'String': 'red', 'int': 7}
    made = lambda lines: names(lines)[name](*[values[t] for _, t, v in members if v is None])
    # the same class with every name as the class box prints it
    boxy = [re.sub(r'\b(__)?([a-z]+(?:_[a-z]+)+)\b', lambda m: (m[1] or '') + camel(m[2]), x) for x in py]
    out = []
    for gap, (n, t, v) in zip(spec['gaps'], members):
        get = ('is_' if t == 'boolean' else 'get_') + n
        want = values[t] if v is None else {'0': 0, 'true': True, 'false': False}[v]
        attr_py, = [x for x in py if x.strip().startswith(f'self.__{n} = ')]
        attr_jv, = [x.strip() for x in jv if x.startswith('    private ') and re.search(rf'\b{camel(n)}\b', x)]
        head_py, head_jv = f'    def {get}(self):', next(x.strip() for x in jv if x.startswith('    public ') and camel(get) + '()' in x)
        assert getattr(made(py), get)() == want and private(made(py), name)[n] == want
        assert getattr(made(boxy), camel(get))() == want and private(made(boxy), name)[camel(n)] == want
        as_boxed = lambda x: boxy[py.index(x)].strip()
        if gap == 'attr':
            # without the line the getter finds nothing, and with an open name as well
            for other in ('        pass', attr_py.replace('__', '')):
                try:
                    getattr(made([other if x == attr_py else x for x in py]), get)()
                    raise AssertionError('the getter needs the private attribute')
                except AttributeError:
                    pass
            hinted = attr_py.replace(' = ', f': {HINT[t]} = ')
            assert private(made([hinted if x == attr_py else x for x in py]), name)[n] == want
            bare = f'private {t} {camel(n)}'      # Java starts an int at 0 and a boolean as false by itself
            forms = [attr_py.strip(), hinted.strip(), attr_jv, attr_jv.rstrip(';')] + ([bare + ';', bare] if v in ('0', 'false') else [])
            forms += [as_boxed(attr_py), as_boxed(attr_py).replace(' = ', f': {HINT[t]} = ')]
            out.append({'text': forms, 'code': True})
        elif gap == 'head':
            hinted = head_py[:-1] + f' -> {HINT[t]}:'
            assert getattr(made([hinted if x == head_py else x for x in py]), get)() == want
            out.append({'text': [head_py.strip(), hinted.strip(), as_boxed(head_py), as_boxed(head_py)[:-1] + f' -> {HINT[t]}:', head_jv, head_jv.removesuffix(' {'), head_jv + '}'], 'code': True})
        elif gap == 'back':
            body = py[py.index(head_py) + 1]
            out.append({'text': [body.strip(), as_boxed(body), f'return {camel(n)};', f'return this.{camel(n)};'], 'code': True})
        elif gap == 'attrbox':
            member, = [m for m in drawn['attrs'] if m['text'].startswith(camel(n) + ' :')]
            out.append({'text': [line(member)] + ([line(member) + ' = ' + v] if v is not None else []), 'code': True})
        else:
            member, = [m for m in drawn['ops'] if m['text'].startswith(camel(get) + '(')]
            assert member['sign'] == '+'
            out.append({'text': [line(member)], 'code': True})
    boxed = [g.endswith('box') for g in spec['gaps']]
    return [x for b, x in zip(boxed, out) if not b] + [x for b, x in zip(boxed, out) if b]      # the lines of code are asked first


KINDS = {'B3.1.5/plays': plays, 'B3.1.5/who': who, 'B3.1.5/gecko': gecko, 'B3.1.5/refill': refill, 'B3.1.5/inside': inside, 'B3.1.5/results': results, 'B3.1.5/typed': typed}
