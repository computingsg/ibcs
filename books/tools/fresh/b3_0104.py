"""The answers to the fresh questions of flat B3.1.4 (site/fresh/b3-0104.js), worked out again from the printed code.

Nothing here reads the script. Each function gets the spec of a question, runs the class that the pages print with the
statements of the spec, and returns what each blank holds, in the order of the blanks (see tools/fresh_answers.py)."""
import itertools

import printed

G = printed.gen('b3-0104')
CLASS = G['py_class']
NAMES = ['rocket', 'pony', 'boat']
TUNES = {ride['name']: ride['tune'] for ride in G['rides']}
assert [G['make'][n] for n in NAMES] == [f'{n} = Ride("{TUNES[n]}", {s})' for n, s in zip(NAMES, (60, 90, 45))]


def call(name, c):
    return f'{name}.insert_coin()' if c == 'coin' else f'{name}.tick({c})'


def start(lines=CLASS, rides=()):
    """The names of a program that has run the class and made these rides: [(name, seconds), ...]."""
    space = {}
    exec('\n'.join(lines), space)
    for name, seconds in rides:
        exec(f'{name} = Ride("{TUNES[name]}", {seconds})', space)
    return space


def box(ride):
    return ride.left, ride.coins


def rides(spec):
    space = start(rides=zip(NAMES, spec['seconds']))
    a, mid, b, c = spec['ask']
    assert sorted([a, b, c]) == sorted(NAMES) and len(spec['calls']) == 5 and len(set(spec['seconds'])) == 3
    states = [{n: box(space[n]) for n in NAMES}]
    for name, what in spec['calls']:
        exec(call(name, what), space)
        states.append({n: box(space[n]) for n in NAMES})
    changed = sum(x[c] != y[c] for x, y in zip(states, states[1:]))
    assert states[mid + 1][a][1] > 0 and states[mid + 1][a] != states[5][a], 'the box that is asked for is not empty, and it changes later'
    return [*states[mid + 1][a], *states[5][a], *states[5][b], changed]


def order(spec):
    name, out, lost = spec['name'], [], []
    assert sorted(map(str, spec['a'])) == sorted(map(str, spec['b'])) and spec['a'] != spec['b'] and len(spec['a']) == 3
    for calls in (spec['a'], spec['b']):
        space, gone = start(rides=[(name, spec['seconds'])]), 0
        ride = space[name]
        for what in calls:
            before = ride.left
            exec(call(name, what), space)
            if what != 'coin':
                gone += what - (before - ride.left)
        out.append({'text': [f'{ride.left} {ride.coins}'], 'exact': True})
        lost.append(gone)
    assert (out[0] == out[1]) == (lost[0] == lost[1]), 'the runs end apart by the seconds that could not be taken'
    return out + lost


def boxes(spec):
    """Every way to fill the gaps of the notes that leads to the three boxes: there must be one. Each time in the notes is
    a multiple of 5, and so is every number that could stand in a gap."""
    Ride = start()['Ride']
    gaps = [i for i, (name, _) in enumerate(spec['calls']) if name is None]
    in_made, in_tick = spec['seconds'].count(None), [i for i, (_, c) in enumerate(spec['calls']) if c is None]
    assert len(gaps) == 3 and in_made + len(in_tick) == 1
    ends, found = [tuple(e) for e in spec['ends']], []
    for names in itertools.product(NAMES, repeat=3):
        for value in range(5, 205, 5):
            row = {n: Ride(TUNES[n], value if s is None else s) for n, s in zip(NAMES, spec['seconds'])}
            for i, (name, c) in enumerate(spec['calls']):
                ride = row[names[gaps.index(i)] if name is None else name]
                if c == 'coin':
                    ride.insert_coin()
                else:
                    ride.tick(value if c is None else c)
            if [box(row[n]) for n in NAMES] == ends:
                found.append([*names, value])
    assert len(found) == 1, found
    return found[0]


def noself(spec):
    java, line, name = spec['lang'] == 'jv', spec['line'], spec['name']
    word, printed_class = ('this.', G['jv_class']) if java else ('self.', CLASS)
    whole = printed_class[line - 1]
    assert spec['bad'] == whole.replace(word, '', 1) != whole
    attribute = whole.split(word)[1].split(' ')[0]

    def shown(lines):
        """What the last line of the program shows with this class, or the error that comes before it."""
        try:
            space = start(lines, [(name, spec['seconds'])])
            for what in spec['calls']:
                exec(call(name, what), space)
            ride = space[name]
            return f'{"null" if ride.tune is None else ride.tune} {ride.left}' if java else f'{ride.left} {ride.coins}'
        except AttributeError:
            return 'an error'
    if java:   # an attribute that no line sets holds 0 in Java when it is an int, and null when it is a String (run in the private script)
        assert attribute in ('tune', 'seconds')
        number = CLASS.index(f'        self.{attribute} = {attribute}') + 1
        bad = [f'        self.{attribute} = ' + ('None' if attribute == 'tune' else '0') if i == number else text for i, text in enumerate(CLASS, 1)]
        forms = [whole.strip(), whole.strip()[:-1]]
    else:
        bad = [spec['bad'] if i == line else text for i, text in enumerate(CLASS, 1)]
        forms = [whole.strip()] + {9: ['self.coins += 1', 'self.coins = 1 + self.coins'], 10: ['self.left += self.seconds', 'self.left = self.seconds + self.left'], 13: ['self.left -= passed']}.get(line, [])
        indent = whole[:len(whole) - len(whole.lstrip())]
        for form in forms:
            assert shown([indent + form if i == line else text for i, text in enumerate(CLASS, 1)]) == shown(CLASS), form
    return [line, {'text': forms, 'code': True}, {'text': [shown(CLASS)], 'exact': True}, shown(bad).replace('-', '\u2212')]   # an option shows a minus sign


def moves(spec):
    """The lines of the question on three new rides: where the two names lead at the end, the coins, and the rides made."""
    space = start(rides=zip(NAMES, (60, 90, 45)))
    built, plain = [space[n] for n in NAMES], space['Ride'].__init__

    def note(self, *values):   # every ride that a line makes
        built.append(self)
        plain(self, *values)
    space['Ride'].__init__ = note
    first = {id(space[n]): f'the {n}' for n in NAMES}
    for line in spec['lines']:
        exec(line, space)
    assert all(space[n] is ride for n, ride in zip(NAMES, built)) and len(built) <= 4
    assert sum(ride.coins for ride in built) == 3
    return [first.get(id(space['his']), 'a new ride'), first.get(id(space['hers']), 'a new ride'), *(ride.coins for ride in built[:3]), len(built)]


# the class of questions 9 and 13. The page prints it in Java and asks for these lines in Python
BETTA = ['class Betta:', '    def __init__(self, colour, months):', '        self.colour = colour', '        self.months = months', '', '    def grow(self):', '        self.months = self.months + 1']
JAVA_BETTA = [line.strip() for line in G['q13']['jv']]
assert all(line in JAVA_BETTA for line in ('Betta(String colour, int months) {', 'this.colour = colour;', 'this.months = months;', 'void grow() {', 'months = months + 1;'))


def fish(spec):
    space, shown, jars = {}, [], []
    exec('\n'.join(BETTA), space)
    space['print'] = lambda *parts: shown.append(' '.join(map(str, parts)))
    for line in spec['lines']:
        exec(line, space)
    a, b, c = (space[n] for n in 'abc')
    assert len(shown) == 1 and spec['lines'][-1] == 'print(a.months, b.months, c.months)'
    return [len({id(x) for x in (a, b, c)}), {'text': shown, 'exact': True}, str(a == b), str(b == c), str(a == c)]


def pails(spec):
    assert spec['cls'] == G['q11']['py_class'], 'the class of the page'
    space, seen, states = {}, {}, {}
    exec('\n'.join(spec['cls']), space)
    Pail = space['Pail']
    printed_method = Pail.pour_into

    def watched(self, other):   # what the two names of the method hold while it runs
        seen['self'], seen['other'] = self, other
        printed_method(self, other)
    Pail.pour_into = watched
    names = [line.split(' ')[0] for line in spec['lines'] if 'Pail(' in line]
    assert names == ['red', 'blue', 'green'][:len(names)]
    for n, line in enumerate(spec['lines'], 1):
        seen.clear()
        exec(line, space)
        states[n] = [space[x].fish for x in names if x in space]
        if n == spec['ask']:
            held = [next(f'the {x} pail' for x in names if space[x] is seen[y]) for y in ('self', 'other')]
    last = len(spec['lines'])
    return [*held, *states[spec['mid']], *states[last], sum(states[len(names)]) - sum(states[last])]


# the line that each job of "row" leaves out: every form that is right in Python. A test is written without its `if`
LINE = {
    'left': ['total = total + ride.left', 'total += ride.left', 'total = ride.left + total'],
    'still': ['not ride.is_running()', 'ride.is_running() == False', 'not (ride.is_running())', 'ride.is_running() != True'],
    'more': ['ride.coins > {0}', 'ride.coins >= {1}', '{0} < ride.coins', '{1} <= ride.coins'],
    'least': ['ride.left < least.left', 'least.left > ride.left', 'ride.left <= least.left', 'least.left >= ride.left'],
    'most': ['most = ride'], 'pass': ['ride.tick({0})'], 'treat': ['ride.insert_coin()']}


def row(spec):
    job, order, gap = spec['job'], spec['order'], next(i for i, line in enumerate(spec['lines']) if '___' in line)
    assert spec['lines'][0] == f'row = [{", ".join(order)}]' and sorted(order) == sorted(NAMES)
    forms = [form.format(spec['limit'], (spec['limit'] or 0) + 1) for form in LINE[job]]
    test = job in ('still', 'more', 'least')
    statements = [f'if {form}:' for form in forms] if test else forms
    if test:
        statements += [f'if ({form}):' for form in forms]

    def noon():
        space = start(rides=[(n, r[0]) for n, r in zip(NAMES, spec['rides'])])
        for n, (seconds, left, coins) in zip(NAMES, spec['rides']):
            assert 0 <= left <= seconds * coins and seconds > 0, 'a state that this class can reach'
            space[n].left, space[n].coins = left, coins
        return space

    def run(space, statement, first=0, extra=()):
        """What the program shows from this line on, with the statement in the gap; `extra` comes after line 1."""
        lines, shown = [line.replace('___', statement) for line in spec['lines']], []
        space['print'] = lambda *parts: shown.append(' '.join(map(str, parts)))
        lines[1:1] = extra
        exec('\n'.join(lines[first:]), space)
        assert len(shown) == 1
        return shown[0], space

    answers = set()
    for statement in statements:
        shown, space = run(noon(), statement)
        if spec['remove']:
            again, after = run(noon(), statement, extra=[f'row.remove({spec["remove"]})'])
            second = [again] + ([] if job in ('pass', 'treat') else [after[spec['remove']].coins])
            assert len(after['row']) == 2
        else:
            exec(f'row[{spec["index"]}].insert_coin()', space)
            taker = next(n for n in NAMES if space[n] is space['row'][spec['index']])
            second = ['the ' + taker, run(space, statement, first=1)[0]]
        answers.add((shown, *second))
    assert len(answers) == 1, 'every form of the line gives the same program'
    shown, *second = answers.pop()
    exact = job in ('pass', 'treat')
    value = (lambda x: {'text': [x], 'exact': True}) if exact else (lambda x: x) if job in ('least', 'most') else int
    place = 0 if spec['remove'] else 1   # the blank of the second run that holds what the program shows
    second[place] = value(second[place])
    java = [f.replace('not ', '!').replace('is_running', 'isRunning').replace('insert_coin', 'insertCoin').replace('False', 'false').replace('True', 'true') for f in forms]
    if test:
        typed = [x for f in forms for x in (f'if {f}:', f'if {f}', f'if ({f}):')] + [x for f in java for x in (f'if ({f}) {{', f'if ({f})')]
    else:
        typed = forms + [f + ';' for f in java]
    return [{'text': typed, 'code': True}, value(shown), *second]


KINDS = {'B3.1.4/rides': rides, 'B3.1.4/order': order, 'B3.1.4/boxes': boxes, 'B3.1.4/noself': noself,
         'B3.1.4/moves': moves, 'B3.1.4/fish': fish, 'B3.1.4/pails': pails, 'B3.1.4/row': row}
