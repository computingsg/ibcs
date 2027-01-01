"""The answers to the fresh questions of flat B3.1.1 (site/fresh/b3-0101.js), worked out again from the printed code.

Nothing here reads the script. Each function gets the spec of a question, runs the lines that the pages print with the
values of the spec, and returns what each blank holds, in the order of the blanks (see tools/fresh_answers.py)."""
import ast
import contextlib
import io
import re

import printed

G = printed.gen('b3-0101')
CLASS = (printed.books / 'code' / 'coin_machine.py').read_text()


def lines_a(names, boxes, coins):
    """The lines of Program A with another row."""
    lines = printed.change(G['py_a'], [(1, '["rocket", "claw", "chair"]', repr(names).replace("'", '"')), (2, '[40, 60, 50]', repr(boxes)), (3, '[8, 12, 49]', repr(coins))])
    assert lines[-1] == 'insert_coin(0)'
    return lines


def program_a(names, boxes, coins):
    """Program A with another row, without its one call: its names."""
    space = {}
    exec('\n'.join(lines_a(names, boxes, coins)[:-1]), space)
    return space


def program_b(names, boxes, coins):
    """Program B with another row, without its one call: its names, with the class."""
    was = ['rocket = CoinMachine("rocket", 40, 8)', 'claw = CoinMachine("claw", 60, 12)', 'chair = CoinMachine("chair", 50, 49)']
    assert G['py_b'][:3] == was and G['py_b'][3] == 'rocket.insert_coin()'
    space = {}
    exec(CLASS + '\n' + '\n'.join(f'{n} = CoinMachine("{n}", {b}, {c})' for n, b, c in zip(names, boxes, coins)), space)
    return space


def coins(spec):
    names, boxes, start, calls = spec['names'], spec['boxes'], spec['coins'], spec['calls']
    assert sorted(names) == ['chair', 'claw', 'rocket'] and len(calls) == 3 and all(0 <= c < b for c, b in zip(start, boxes))
    a, b, rows = program_a(names, boxes, start), program_b(names, boxes, start), []
    for i in calls:
        exec(f'insert_coin({i})', a)
        exec(f'{names[i]}.insert_coin()', b)
        row = [b[n].coins for n in names]
        assert row == a['coins']
        rows.append(row)
    full = [n for n, c, box in zip(names, rows[2], boxes) if c == box]
    assert len(full) == 1 and all(c <= box for c, box in zip(rows[2], boxes)), 'one box is full, and none holds more than it can'
    second, third = names[calls[1]], calls[2]
    return [{'text': [second + '.insert_coin()', second + '.insert_coin();', second + '.insertCoin();'], 'code': True}, {'text': [f'insert_coin({third})', f'insert_coin({third});', f'insertCoin({third});'], 'code': True},
            [str(x) for x in rows[0]], [str(x) for x in rows[2]], full[0]]


# ---------- question 1: another job in place of insert_coin ----------
class Watched(list):
    """A list that notes its own name in `seen` each time that one of its values is read or changed."""

    def __init__(self, name, values, seen):
        super().__init__(values)
        self.name, self.seen = name, seen

    def __getitem__(self, i):
        self.seen.add(self.name)
        return super().__getitem__(i)

    def __setitem__(self, i, value):
        self.seen.add(self.name)
        super().__setitem__(i, value)


def printed_by(code, space):
    """What the code prints, line by line."""
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        exec(code, space)
    return out.getvalue().splitlines()


def where(spec):
    names, boxes, start, last = spec['names'], spec['boxes'], spec['coins'], spec['last']
    lines = printed.change(lines_a(names, boxes, start), [(5, 'def insert_coin(i):', spec['head']), (6, 'coins[i] = coins[i] + 1', spec['body']), (8, 'insert_coin(0)', last)])
    space, seen = {}, set()
    exec('\n'.join(lines[:-1]), space)
    lists = {n: Watched(n, space[n], seen) for n in ('names', 'boxes', 'coins')}
    space.update(lists)
    shown = printed_by(last, space)
    tree = ast.parse(last).body[0].value
    wrapped = tree.func.id == 'print'
    call = tree.args[0] if wrapped else tree
    job, (index, *rest) = call.func.id, [ast.literal_eval(a) for a in call.args]
    who = names[index]
    before = {'names': names, 'boxes': boxes, 'coins': start}
    changed = [n for n in before if list(lists[n]) != before[n]]
    assert len(shown) == (1 if wrapped else 0) and len(changed) <= (0 if wrapped else 1), 'the job hands a value back, or it changes one list'
    # the same job as a method: what stands in a list of Program A stands in the object of Program B
    head = f'    def {job}(self' + ''.join(', ' + a.arg for a in ast.parse(spec['head'] + ' pass').body[0].args.args[1:]) + '):'
    body = spec['body']
    for plural, own in (('names', 'name'), ('boxes', 'box'), ('coins', 'coins')):
        body = body.replace(plural + '[i]', 'self.' + own)
    assert '[i]' not in body
    space_b = {}
    exec(CLASS + '\n' + head + '\n        ' + body + '\n' + '\n'.join(f'{n} = CoinMachine("{n}", {b}, {c})' for n, b, c in zip(names, boxes, start)), space_b)
    inside = ', '.join(repr(x) for x in rest)
    typed = f'{who}.{job}({inside})'
    given = printed_by(f'print({typed})' if wrapped else typed, space_b)
    assert given == shown, 'the method hands back what the function hands back'
    for plural, own in (('names', 'name'), ('boxes', 'box'), ('coins', 'coins')):
        assert [getattr(space_b[n], own) for n in names] == list(lists[plural]), 'the objects hold what the lists hold'
    java = f'{who}.{spec["java"]}({inside})'
    forms = sorted({typed, java, java + ';'}) if wrapped else [typed, typed + ';', java + ';']
    if wrapped:
        value = shown[0]
        result = value if value in ('True', 'False') else int(value) if value.isdigit() else {'text': [value]}
    else:
        which = changed[0] if changed else spec['body'].split('[')[0]
        result = lists[which][index]
    return [who, {'set': sorted(seen)}, {'text': forms, 'code': True}, result]


# ---------- question 3: one list is sorted alone, before the report ----------
REPORT = 'for i in range(len(names)):\n    print(names[i], coins[i], "of", boxes[i])'   # the words of question 3: for each index, the name, the coins and the box


def report(spec):
    names, boxes, start, which = spec['names'], spec['boxes'], spec['coins'], spec['sort']
    assert len(set(names)) == len(names) and len(set(boxes)) == len(boxes) and len(set(start)) == len(start), 'no two machines share a number, so a line is true only for its own machine'
    a = program_a(names, boxes, start)
    true = printed_by(REPORT, a)
    exec(G['report']['sort_py'].replace('names', which), a)
    lines = printed_by(REPORT, a)
    line = [x.split() for x in lines if x.split()[0] == spec['who']]
    assert len(line) == 1 and sorted(a['names']) == sorted(names)
    b = program_b_row(names, boxes, start)
    own = {'names': 'name', 'boxes': 'box', 'coins': 'coins'}[which]
    first = sorted(b, key=lambda machine: getattr(machine, own))[0]
    assert f'{first.name} {first.coins} of {first.box}' in true, 'an object that was sorted still has its own numbers'
    return [[str(x) for x in a[which]], int(line[0][1]), int(line[0][3]), len([x for x in lines if x in true]), first.name, first.coins, first.box]


def program_b_row(names, boxes, coins):
    """The machines of a row as objects of the class, in one list."""
    space = {}
    exec(CLASS, space)
    return [space['CoinMachine'](n, b, c) for n, b, c in zip(names, boxes, coins)]


# ---------- question 4: one more machine joins, and one of its values is forgotten ----------
def joins(spec):
    names, boxes, start, lists, lines = spec['names'], spec['boxes'], spec['coins'], spec['lists'], spec['lines']
    name, box, has = spec['joins']
    whole = {'names': names + [name], 'boxes': boxes + [box], 'coins': start + [has]}
    short = [n for n in whole if lists[n] != whole[n]]
    assert len(short) == 1 and lists[short[0]] == whole[short[0]][:-1], 'one value is missing, and it is the last one of its list'
    a = program_a(lists['names'], lists['boxes'], lists['coins'])
    stop = 'none'
    for number, line in enumerate(lines, 1):
        try:
            printed_by(line, a)
        except IndexError:
            stop = f'line {number}'
            break
    made = f'{name} = CoinMachine("{name}", {box}, {has})'
    b = program_b(names, boxes, start)
    exec(made, b)
    assert [b[name].name, b[name].box, b[name].coins] == [name, box, has]
    for left_out in (f'CoinMachine("{name}", {box})', f'CoinMachine("{name}", {has})', f'CoinMachine({box}, {has})'):
        try:
            exec(left_out, b)
        except TypeError:
            continue
        raise AssertionError('Program B takes a machine with two values')
    return [{'names': 'its name', 'boxes': 'its box', 'coins': 'its coins'}[short[0]], stop, a['coins'][names.index(spec['who'])],
            {'text': [made, f'CoinMachine {name} = new CoinMachine("{name}", {box}, {has});'], 'code': True}]


# ---------- question 5: a new kind of value, and then more machines ----------
TYPES = {'year': ('int', '2019'), 'colour': ('String', '"red"'), 'tested': ('String', '"Mon"'), 'socket': ('int', '4')}   # what each new value looks like
JAVA_CLASS = (printed.books / 'code' / 'CoinMachine.java').read_text()


def new_or_changed(old, new):
    """How many lines of the new listing are not lines of the old one, as code/make_b3_0101_data.py counts them."""
    return len([line for line in new if line and line not in old])


def with_values(values, java):
    """The lines of the class of Program B when every machine remembers these values too."""
    lines = (JAVA_CLASS if java else CLASS).splitlines()
    for v in values:
        head = [i for i, line in enumerate(lines) if ('    CoinMachine(' if java else '__init__') in line]
        kept = [i for i, line in enumerate(lines) if re.fullmatch(r'        this\.(\w+) = \1;' if java else r'        self\.(\w+) = \1', line)]
        assert len(head) == 1 and len(kept) >= 3
        lines.insert(kept[-1] + 1, f'        this.{v} = {v};' if java else f'        self.{v} = {v}')
        lines[head[0]] = lines[head[0]].replace(')', f', {TYPES[v][0]} {v})' if java else f', {v})')
        if java:
            fields = [i for i, line in enumerate(lines) if re.fullmatch(r'    \w+ \w+;', line)]
            lines.insert(fields[-1] + 1, f'    {TYPES[v][0]} {v};')
    return lines


def value(spec):
    n, values, java, more = spec['machines'], spec['values'], spec['lang'] == 'Java', spec['join']
    everyone = [f'm{i}' for i in range(1, n + more + 1)]
    rest = G['jv_a' if java else 'py_a'][4:]

    def program_1(k, with_new):
        """Program A with the first k machines: a list for each kind of value, and then its function and its call."""
        open_, shut = ('{', '};') if java else ('[', ']')
        rows = [('names', 'String', [f'"{m}"' for m in everyone[:k]]), ('boxes', 'int', ['40'] * k), ('coins', 'int', ['8'] * k)]
        rows += [(v + 's', TYPES[v][0], [TYPES[v][1]] * k) for v in values] if with_new else []
        return [(f'static {t}[] ' if java else '') + f'{name} = {open_}' + ', '.join(row) + shut for name, t, row in rows] + rest

    def program_2(k, with_new):
        """Program B with its class and the first k machines."""
        given = ', '.join(['40', '8'] + ([TYPES[v][1] for v in values] if with_new else []))
        made = [(f'CoinMachine {m} = new CoinMachine("{m}", {given});' if java else f'{m} = CoinMachine("{m}", {given})') for m in everyone[:k]]
        return (with_values(values, java) if with_new else with_values([], java)) + made

    first = [new_or_changed(p(n, False), p(n, True)) for p in (program_1, program_2)]
    then = [sum(new_or_changed(p(k, True), p(k + 1, True)) for k in range(n, n + more)) for p in (program_1, program_2)]
    if not java:
        space = {}
        exec('\n'.join(program_2(n + more, True)), space)
        assert all([repr(getattr(space[m], v)).replace("'", '"') for v in values] == [TYPES[v][1] for v in values] for m in everyone), 'every machine remembers its new values'
    total = [first[0] + then[0], first[1] + then[1]]
    return first + then + ['Program A' if total[0] < total[1] else 'Program B' if total[1] < total[0] else 'the same']


# ---------- question 6: from three lists to one card, and back ----------
def card(spec):
    lists, own, at, (text, number), (which, place), called = spec['lists'], spec['own'], spec['at'], spec['card'], spec['asks'], spec['called']
    space = {}
    exec('\n'.join(f'{name} = {values!r}' for name, values in lists), space)
    columns = [space[name] for name, _ in lists]
    assert len({len(c) for c in columns}) == 1
    both = [i for i in range(len(columns[0])) if columns[1][i] == text and columns[2][i] == number]
    assert len(both) == 1 and columns[1].count(text) > 1 and columns[2].count(number) > 1, 'one value of the card is not enough to find it'
    thing = type('Thing', (), {})()
    for name, column in zip(own, columns):
        setattr(thing, name, column[place])
    in_list, in_object = f'{lists[which][0]}[{place}]', f'{called}.{own[which]}'
    assert eval(in_list, space) == eval(in_object, {called: thing}), 'the two ways give one value'
    words = columns[1][at]
    return [columns[0][at], {'text': [words, f'"{words}"', f"'{words}'"]}, columns[2][at], both[0], {'text': [in_list], 'code': True}, {'text': [in_object], 'code': True}]


KINDS = {'B3.1.1/where': where, 'B3.1.1/coins': coins, 'B3.1.1/report': report, 'B3.1.1/joins': joins,
         'B3.1.1/value': value, 'B3.1.1/card': card}
