"""The answers to the fresh questions of flat B3.2.1 (site/fresh/b3-0201.js), worked out again from the printed code.

Nothing here reads the script. Each function gets the spec of a question, runs the printed classes `Machine`, `Ride` and
`Claw` (or the lines that the question shows) with the values of the spec, and returns what each blank holds, in the
order of the blanks (see tools/fresh_answers.py). Which class a line belongs to is noted while the code runs."""
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import b3_02_classes as FLOOR
from run_python import python_until

G = printed.gen('b3-0201')
assert all(G['py'][name] == FLOOR.PY['family'][name] for name in ('Machine', 'Ride', 'Claw')), 'the page prints the classes of the floor'


def family(*more):
    """The names that the printed classes make, with further classes given as lists of lines."""
    space = {'__name__': 'family'}
    exec('\n'.join(FLOOR.python_program('family', ['Machine', 'Ride', 'Claw'])), space)
    for lines in more:
        exec('\n'.join(lines), space)
    return space


def statement(name, cls, values):
    """The line that makes a machine."""
    return f'{name} = {cls}(' + ', '.join(f'"{v}"' if isinstance(v, str) else str(v) for v in values) + ')'


def trail(work):
    """Runs work() and gives what it returns, with the classes whose methods start, in order: Python calls each by its full name."""
    seen = []

    def watch(frame, event, arg):
        cls, _, method = frame.f_code.co_qualname.rpartition('.')
        if event == 'call' and cls:
            seen.append((cls, method))

    sys.settrace(watch)
    try:
        value = work()
    finally:
        sys.settrace(None)
    return value, seen


def once(classes):
    """The classes in the order in which they are first reached."""
    return list(dict.fromkeys(classes))


# ---------- question 1: the object before the dot ----------
def bench(spec):
    space = family()
    for name, cls, values in spec['made']:
        exec(statement(name, cls, values), space)
    first, pressed = [], None
    for name, method in spec['calls']:
        value, seen = trail(getattr(space[name], method))
        first.append(seen[0][0])
        if method == 'press':
            pressed = value
    coins = [space[name].get_coins() for name, _, _ in spec['made']]
    name, method = spec['more']
    try:
        by = trail(getattr(space[name], method))[1][0][0]
    except AttributeError:
        by = 'no class'
    return first + [{'text': [pressed]}, [str(n) for n in coins], by]


# ---------- question 3: from the answers back to the class ----------
def asks(spec):
    low, parent = spec['child']
    space = family([f'class {low}({parent}):', '    pass'])
    values = {'Machine': ['M0'], 'Ride': ['M1', 'Rasa Sayang', 60], 'Claw': ['M2', 8]}
    names = ['Machine', 'Ride', 'Claw', low]
    for name in names:
        exec(statement('a_' + name, name, values[name if name != low else parent]), space)
    answers = {name: [isinstance(space['a_' + name], space[q]) for q in names] for name in names}
    classes = []
    for row in spec['rows']:
        fits = [name for name in names if all(shown is None or shown == a for shown, a in zip(row, answers[name]))]
        assert len(fits) == 1 and sum(shown is None for shown in row) == 2, 'two answers are lost, and the other two leave one class'
        classes.append(fits[0])
    out = []
    for cls, ask, row in zip(classes, spec['ask'], spec['rows']):
        assert row[names.index(ask)] is None, 'the answer that is asked for is one of the lost ones'
        out += [cls, 'yes' if answers[cls][names.index(ask)] else 'no']
    never = [i for i, row in enumerate(spec['more']) if row not in answers.values()]
    assert len(never) == 1, 'one of the three rows fits no class'
    yes = [q for q, a in zip(names, spec['more'][never[0]]) if a]
    child_alone = any(issubclass(space[c], space[p]) and p not in yes for c in yes for p in names)
    beside = any(not issubclass(space[p], space[q]) and not issubclass(space[q], space[p]) for p in yes for q in yes)
    assert child_alone != beside, 'the row breaks one rule and not both'
    holds = [letter for letter, cls in zip('abc', classes) if isinstance(space['a_' + cls], space[spec['type']])]
    return out + ['def'[never[0]], 'yes to a child, no to its parent' if child_alone else 'yes to two that are side by side', {'set': holds}]


# ---------- question 4: the call to the parent's constructor ----------
def without_parent_call(cls):
    """The printed class without the line that calls the constructor of Machine."""
    lines = [line for line in FLOOR.PY['family'][cls] if line.strip() != 'super().__init__(label)']
    assert len(lines) == len(FLOOR.PY['family'][cls]) - 1
    return lines


def missing(work):
    """The attribute of Machine that Python does not find, or 'none'."""
    try:
        work()
    except AttributeError as error:
        return re.search(r"no attribute '_Machine__(\w+)'", str(error))[1]
    return 'none'


def built(spec):
    gone, names = spec['gone'], {'Ride': 'rocket', 'Claw': 'claw'}
    space = family(without_parent_call(gone))
    out = []
    for method in spec['alone']:
        exec(statement('x', gone, spec['values'][gone]), space)
        out.append(missing(getattr(space['x'], method)))
    program = [statement(names[cls], cls, spec['values'][cls]) for cls in ('Ride', 'Claw')]
    program += [f'{name}.insert_coin()' if method == 'insert_coin' else f'print({name}.{method}())' for name, method in spec['lines']]
    shown, stop = [], 'the end'
    space['print'] = lambda value: shown.append(str(value))
    for number, line in enumerate(program, 1):
        try:
            exec(line, space)
        except AttributeError:
            stop = f'line {number}'
            break
    out += [stop, {'text': [shown[-1]]}]
    # Java: it calls super() by itself, so a constructor of Machine without values must be there (code/… proves each form with javac)
    java, thing = '\n'.join(spec['java']), {'Ride': 'a ride ', 'Claw': 'a claw '}[gone]
    empty = re.search(r'public Machine\(\) \{(.*?)\n    \}', java, re.S)
    if empty is None:
        return out + ['it does not compile']
    label = re.search(r'label = "(\w+)"', empty[1]) or re.search(r'private String label = "(\w+)"', java)
    return out + [thing + (f'with the label "{label[1]}"' if label else 'without a label')]


# ---------- question 5: the getter becomes the attribute's name ----------
def java_compiles(cls, line):
    """Is this line allowed in a method of cls? Read off the printed Java: what is private, what is public, and who the parent is."""
    def own(name, what):
        return re.findall(what, '\n'.join(FLOOR.JV['family'][name]))

    attributes = own(cls, r'private \w+ (\w+)')
    methods = own(cls, r'public \w+ (\w+)\(') + ([] if cls == 'Machine' else own('Machine', r'public \w+ (\w+)\('))
    used = re.search(r'(\w+)\(\);$', line)
    return used[1] in methods if used else re.match(r'(\w+) = ', line)[1] in attributes


def meter(spec):
    cls = spec['cls']
    longer = [*FLOOR.PY['family'][cls], '', *('    ' + line for line in spec['method'])]
    space = {'__name__': 'family'}
    for name in ('Machine', 'Ride', 'Claw'):
        exec('\n'.join(longer if name == cls else FLOOR.PY['family'][name]), space)
    name_of = lambda function: [n for n in function.__code__.co_names if '__' in n][0]
    method = re.match(r'def (\w+)', spec['method'][0])[1]
    owner = next(c for c in ('Ride', 'Claw', 'Machine') if spec['getter'] in vars(space[c]))
    used, kept = name_of(vars(space[cls])[method]), name_of(vars(space[owner])[spec['getter']])
    shown, obj = [], spec['typed'][0].split(' ')[0]
    space['print'] = shown.append
    for line in spec['typed']:
        before = set(vars(space[obj])) if obj in space else None
        try:
            exec(line, space)
            result = 'makes one more attribute' if before is not None and set(vars(space[obj])) != before else 'does its job'
        except AttributeError:
            result = 'stops with a message'
        if f'.{method}(' in line:
            outcome = result
    value = shown[-1]
    names = lambda full: {'code': True, 'text': [full, f'self.{full}', f'{obj}.{full}']}
    lines = [str(n) for n, line in enumerate(spec['java']['lines'], 1) if java_compiles(spec['java']['cls'], line)]
    return [names(used), names(kept), outcome, {'text': [value, f'"{value}"', f"'{value}'"]} if isinstance(value, str) else value, {'set': lines}]


# ---------- question 8: a child of the child ----------
def family_(spec):
    space = family(spec['lines'])
    name, values = spec['made']
    shown = []
    space['print'] = lambda *what: shown.append(what)
    _, seen = trail(lambda: exec(spec['program'][0], space))
    made = [cls for cls, method in seen if method == '__init__']
    # each constructor calls the next one in its first line, so the last to start is the first to be done
    for line in spec['program'][1:]:
        exec(line, space)
    out = [made[::-1] if spec['finish'] else made]
    out += [{'text': [what[0]]} for what in shown[:-1]] + [[str(n) for n in shown[-1]]]
    for method in spec['calls']:
        exec(statement('y', name, values), space)
        out.append(once(cls for cls, _ in trail(getattr(space['y'], method))[1]))
    return out


# ---------- question 9: the language ----------
CHILDREN = {  # the parent, the class's own attribute, its Java type and where its first value comes from, and what its methods do
    'Pinball': ('Machine', 'balls', 'int', None), 'BubbleMachine': ('Machine', 'bubbles', 'int', 0), 'BumperCar': ('Ride', 'colour', 'String', None),
    'CameraRide': ('Ride', 'photos', 'int', 0), 'CountingClaw': ('Claw', None, 'int', 0), 'HeavyClaw': ('Claw', None, 'int', None),     # None: the word of the question
}
VALUES = {'Machine': ['label'], 'Ride': ['label', 'tune', 'seconds'], 'Claw': ['label', 'prizes']}
TRY = {'label': 'M30', 'tune': 'Suriram', 'seconds': 30, 'prizes': 2, 'balls': 3, 'colour': 'red', 'weight': 4, 'limit': 5, 'grams': 600}


def forms_of(name, word, language, gap):
    """Every right form of a missing line, built from what the class is, and not from the script."""
    up, own, _, start = CHILDREN[name]
    own = own or word
    values, python = ', '.join(VALUES[up]), language == 'Python'
    if gap == 'class':
        return [f'class {name}({up}):'] if python else [f'class {name} extends {up} {{', f'public class {name} extends {up} {{']
    if gap == 'super':
        return [f'super().__init__({values})', f'{up}.__init__(self, {values})', f'super({name}, self).__init__({values})'] if python else [f'super({values});']
    if gap == 'self.__':
        return [f'self.__{own} = {own}'] if python else [f'this.{own} = {own};']
    if gap == 'if':
        asks = ['self.get_coins()', 'super().get_coins()'] if python else ['getCoins()', 'this.getCoins()', 'super.getCoins()']
        tests = [t for a in asks for t in (f'{a} == 0', f'{a} < 1', f'{a} <= 0', f'0 == {a}')]
        return [f'if {t}:' for t in tests] + ['if not self.get_coins():', 'if (self.get_coins() == 0):'] if python else [f'if ({t}) {{' for t in tests]
    if gap == 'up':
        return ['super().insert_coin()', f'{up}.insert_coin(self)', f'super({name}, self).insert_coin()'] if python else ['super.insertCoin();']
    if gap == 'back':
        words = f'self.__{own} + "{word}" + ' if name == 'BumperCar' else ''
        if python:
            return [f'return {words}{call}' for call in ('super().press()', f'{up}.press(self)', f'super({name}, self).press()')]
        return [f'return {words.replace("self.__", "")}super.press();'] + ([f'return {words.replace("self.__", "this.")}super.press();'] if words else [])
    if gap == 'own':
        return [f'return self.__{own}'] if python else [f'return {own};', f'return this.{own};']
    method, back = ('insert_coin', 'void') if name in ('BubbleMachine', 'CameraRide') else ('press', 'String')
    return [f'def {method}(self):'] if python else [f'public {back} {"insertCoin" if back == "void" else "press"}() {{']


def behaves(space, name, word):
    """What an object of the class says over two presses, two coins and three more presses."""
    up, own, _, start = CHILDREN[name]
    own = own or word
    values = [TRY[v] for v in VALUES[up] + ([own] if start is None else [])]
    x = space[name](*values)
    steps = [x.press(), x.insert_coin(), x.press(), x.insert_coin(), x.press(), x.press(), x.get_label(), x.get_coins()]
    return steps + [getattr(x, g)() for g in (f'get_{own}', 'get_left', 'get_prizes') if hasattr(x, g)]


def typed(spec):
    name, word, python = spec['name'], spec['word'], spec['to'] == 'Python'
    out = []
    for number, line in enumerate(spec['lines']):
        if '[gap ' not in line:
            continue
        gap = next(g for g in spec['gaps'] if is_gap(g, spec, number))
        out.append(forms_of(name, word, spec['to'], gap))
    if python:          # every form is put into the class, and the class does what the whole one does
        first = [line.replace(line.strip(), out[int(line.strip()[5]) - 1][0]) if '[gap ' in line else line for line in spec['lines']]
        want = behaves(family(first), name, word)
        for k, forms in enumerate(out):
            for form in forms:
                lines = [line.replace(line.strip(), form if int(line.strip()[5]) - 1 == k else out[int(line.strip()[5]) - 1][0]) if '[gap ' in line else line for line in spec['lines']]
                assert behaves(family(lines), name, word) == want, (name, form)
    else:               # the whole class is the Python one: its missing lines say the same as the forms in Python
        have = [line.strip() for line in spec['whole']]
        assert all(any(form in have for form in forms_of(name, word, 'Python', gap)) for gap in spec['gaps'])
    return [{'text': forms, 'code': True} for forms in out]


def is_gap(gap, spec, number):
    """Is the missing line of this number the one that the word names? The lines round it say so."""
    lines, python = spec['lines'], spec['to'] == 'Python'
    above = lines[number - 1].strip() if number else ''
    if number == 0 or gap == 'class':
        return number == 0 and gap == 'class'
    in_constructor = above.startswith('def __init__(') or re.match(r'public \w+\(', above)
    if gap == 'super' or in_constructor:
        return gap == 'super' and bool(in_constructor)
    return gap not in ('class', 'super')


# ---------- question 13: words to a diagram ----------
def last_press(x, coins=1, presses=1):
    """Puts coins in, presses, and gives the last answer."""
    for _ in range(coins):
        x.insert_coin()
    return [x.press() for _ in range(presses)][-1]


# Each note with the class of the book that is nearest to it, and a test that says what the note asks for.
# An object of that class passes the test, or no object of it can: then the thing needs a class of its own.
NOTES = {
    'a claw machine with happy hour: one coin buys two plays': ('Claw', ('M31', 9), lambda x: last_press(x, 1, 2) != 'no coin'),
    'a claw machine that says "so near" in place of "slip"': ('Claw', ('M31', 9), lambda x: last_press(x) == 'so near'),
    'one more claw machine. It counts every press, also a press without a coin': ('Claw', ('M31', 9), lambda x: last_press(x, 0, 2) and 2 in vars(x).values()),
    'one more ride, with a camera. It takes two photos for each coin, and can say how many it took': ('Ride', ('M31', 'Suriram', 50), lambda x: last_press(x) and hasattr(x, 'get_photos')),
    'a ride that says "hold tight" before its tune': ('Ride', ('M31', 'Suriram', 50), lambda x: last_press(x).startswith('hold tight')),
    'a ride that tells the time that is left in minutes': ('Ride', ('M31', 'Suriram', 120), lambda x: last_press(x) and x.get_left() == 2),
    'a pinball table. It takes coins, has a button and counts its balls. No tune, no prizes': ('Machine', ('M31',), lambda x: last_press(x) and any('ball' in name for name in vars(x))),
    'a machine that takes coins and blows soap bubbles at a press. No tune, no prizes': ('Machine', ('M31',), lambda x: 'bubble' in last_press(x)),
    'a ride that plays Mo Li Hua. One coin buys 90 seconds': ('Ride', ('M31', 'Mo Li Hua', 90), lambda x: last_press(x) == 'Mo Li Hua' and x.get_left() == 90),
    'one more ride, for small children. It plays Suriram, and a coin buys 30 seconds': ('Ride', ('M31', 'Suriram', 30), lambda x: last_press(x) == 'Suriram' and x.get_left() == 30),
    'a claw machine with 20 prizes, for the other end of the row': ('Claw', ('M31', 20), lambda x: x.get_prizes() == 20),
    'one more claw machine. It has the label M44, and no prizes yet': ('Claw', ('M44', 0), lambda x: x.get_label() == 'M44' and x.get_prizes() == 0),
    'a bench for the parents who wait': None, 'a lamp over the machines that goes on when it gets dark': None,
    'a wishing well: people throw coins in, and it has no label and no button': None,     # a Machine has a label and a button
}


def notes(spec):
    space, out, has = family(), [], []
    method = {'Machine': 'get_weight', 'Ride': 'get_speed', 'Claw': 'get_height'}[spec['into']]
    setattr(space[spec['into']], method, lambda self: 1)
    for number, note in enumerate(spec['notes'], 1):
        fact = NOTES[note]
        if fact is None:
            out.append('not in this family')
            continue
        cls, values, test = fact
        exec(statement('x', cls, values), space)
        enough = bool(test(space['x']))
        out.append('only an object' if enough else f'a child of {cls}')
        thing = space[cls] if enough else type('New', (space[cls],), {})
        if hasattr(thing, method):
            has.append(str(number))
    return out + [{'set': has}]


KINDS = {'B3.2.1/bench': bench, 'B3.2.1/asks': asks, 'B3.2.1/built': built, 'B3.2.1/meter': meter, 'B3.2.1/family': family_, 'B3.2.1/typed': typed, 'B3.2.1/notes': notes}
