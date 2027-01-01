"""The answers to the fresh questions of flat B3.2.2 (site/fresh/b3-0202.js), worked out again from the printed classes.

Nothing here reads the script. Each function gets the spec of a question, makes real objects of the classes that the
pages print (code/b3_02_classes.py, stage "family"), runs the printed lines with the values of the spec, and returns
what each blank holds, in the order of the blanks (see tools/fresh_answers.py)."""
import ast
import contextlib
import io
import itertools
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import b3_02_classes as FLOOR  # noqa: E402

G, G1 = printed.gen('b3-0202'), printed.gen('b3-0201')
NAMES = ['Machine', 'Ride', 'Claw', 'Chair']
FAMILY = '\n'.join(FLOOR.python_program('family', NAMES))
assert all(G1['py'][n] == FLOOR.PY['family'][n] for n in ('Machine', 'Ride', 'Claw')), 'the classes run here are the classes that the pages print'


def space_of(*more):
    """The names of a program with the four classes, and with more lines after them."""
    space = {}
    exec('\n'.join([FAMILY, '', *more]), space)
    return space


def says(code, space):
    """What the code prints, line by line."""
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        exec(code if isinstance(code, str) else '\n'.join(code), space)
    return out.getvalue().splitlines()


def quoted(word):
    """A piece of text, typed with its quotes or without."""
    return {'text': [word, f'"{word}"', f"'{word}'"]}


def runs(obj, method='press'):
    """The class whose lines run when the object gets the call."""
    return getattr(type(obj), method).__qualname__.split('.')[0]


def bring(machines):
    """The machines of a spec as objects by name: [name, class, values, plays so far]. Each play had its coin."""
    space = space_of()
    for name, cls, values, plays in machines:
        m = space[name] = space[cls](*values)
        for _ in range(plays):
            m.insert_coin()
            m.press()
    return space


# ---------- question 1: another row ----------
def row(spec):
    space, names = bring(spec['machines']), spec['row']
    lines = printed.change(G['round']['py'], [(1, '[rocket, claw, chair]', '[' + ', '.join(names) + ']')])
    who = [runs(space[n]) for n in names]
    shown = says(lines, space)
    assert len(shown) == len(names) == 4 and not any('no coin' in x for x in shown), 'every turn drops its coin first'
    return who + [quoted(x) for x in shown] + [len({id(space[n]) for n in names}), len(set(who))]


# ---------- Java's compiler, as far as the questions go: what a name may be asked ----------
def has_java(cls, method):
    """Does a Java class of the pages have the method, or its parent? Read from the class itself."""
    lines = FLOOR.JV['family'][cls]
    if any(re.search(rf'public \S+ {method}\(', x) for x in lines):
        return True
    parent = re.match(r'class \w+ extends (\w+)', lines[0])
    return bool(parent) and has_java(parent.group(1), method)


def types_in(lines):
    """The type with which each name is declared in the Java lines."""
    return {m.group(2): m.group(1) for m in (re.match(r'(\w+) (\w+) = ', x) for x in lines) if m}


def in_java(line, types, known):
    """One line of a small program, said in Java. A name is declared where it stands for the first time."""
    m = re.fullmatch(r'(\w+) = (.+)', line)
    if m:
        name, right = m.groups()
        head = '' if name in known else types[name] + ' '
        known.add(name)
        return f'{head}{name} = {"new " if right[0].isupper() else ""}{right};'
    said = re.fullmatch(r'print\((.+)\)', line)
    if said:
        return f'System.out.println({said.group(1)});'
    return line.replace('insert_coin', 'insertCoin') + ';'


# ---------- question 3: one name, two objects ----------
def holds(spec):
    types, known = types_in(spec['jv']), set()
    assert [in_java(x, types, known) for x in spec['py']] == spec['jv'], 'the two programs are not the same'
    assert types['m'] == 'Machine', 'the name m has the type of the parent'
    space, out = space_of(), []
    for line in spec['py']:
        name = re.fullmatch(r'print\((\w+)\.press\(\)\)', line)
        cls = runs(space[name.group(1)]) if name else None
        shown = says(line, space)
        if name:
            out += [cls, quoted(shown[0])]
    for name, cls in types.items():
        assert name == 'm' or type(space[name]).__name__ == cls, 'the other name has the class of its machine as its type'
    for py, jv in spec['asks']:
        try:
            assert eval(py, space) is not None
            out.append('it gives a value')
        except AttributeError:
            out.append('it stops')
        name, method = re.fullmatch(r'(\w+)\.(\w+)\(\)', jv).groups()
        assert re.sub(r'_(\w)', lambda m: m.group(1).upper(), py) == jv
        out.append('allowed' if has_java(types[name], method) else 'refused')
    return out


# ---------- question 4: a method of the parent that calls press() ----------
def tryout(spec):
    parent = FLOOR.PY['family']['Machine'] + [''] + ['    ' + x if x else '' for x in G['q4']['py']]
    space = {}
    exec('\n'.join(parent + ['', ''] + FLOOR.python_program('family', NAMES[1:]) + ['', ''] + spec['added']), space)
    for name, cls, values, coins, plays in spec['machines']:
        m = space[name] = space[cls](*values)
        assert type(m).try_out is space['Machine'].try_out, 'no child writes try_out() again'
        while m.get_coins() < coins:
            m.insert_coin()
        words = [m.press() for _ in range(plays)]
        assert m.get_coins() == coins and 'no coin' not in words, 'the coins and the plays that the table names'
    out, new = [], spec['machines'][1][0]
    for name in spec['calls']:
        space['got'] = None
        says(f'got = {name}.try_out()', space)
        out.append(quoted(space['got']))
    return out + [runs(space[new], 'insert_coin'), runs(space[new]), space[new].get_coins()]


# ---------- question 5: a method of one child is asked of the whole row ----------
def until(lines, space):
    """What the lines print before they end or stop, and the message with which Python stops (None when it does not)."""
    out, message = io.StringIO(), None
    with contextlib.redirect_stdout(out):
        try:
            exec('\n'.join(lines), space)
        except (AttributeError, TypeError) as e:
            message = str(e)
    return out.getvalue().splitlines(), message


def child(spec):
    names, get = spec['row'], spec['get']
    java = re.sub(r'_(\w)', lambda m: m.group(1).upper(), get)
    loop = printed.change(G['round']['py'], [(1, '[rocket, claw, chair]', '[' + ', '.join(names) + ']')])
    new = [[*m, 0] for m in spec['machines']]
    space = bring(new)
    shown, message = until(loop + [f'    print(m.{get}())'], space)
    n = len(names)
    if message:
        turn = len(shown) // 2 + 1
        assert space['m'] is space[names[turn - 1]], 'the machine of the turn in which Python stops'
        assert message == f"'{type(space['m']).__name__}' object has no attribute '{get}'", message
        way = f'stops in turn {turn}'
    else:
        assert len(shown) == 2 * n
        way = 'runs to the end'
    cast, kinds = spec['cast'], [space[x] for x in names]
    fits = all(isinstance(o, space[cast]) for o in kinds)
    with_cast = 'Java refuses it' if not has_java(cast, java) else 'it compiles and runs to the end' if fits else 'it compiles and stops in a turn'
    tested, none = until(loop + [f'    if isinstance(m, {spec["test"]}):', f'        print(m.{get}())'], bring(new))
    assert none is None, 'behind the test every question is safe'
    return [way, len(shown), quoted(shown[-1]), 'Java compiles it' if has_java('Machine', java) else 'Java refuses it', with_cast, len(tested)]


# ---------- question 6: two methods of one name ----------
def parent_with(lines):
    """The class Machine with other lines in the place of its insert_coin()."""
    old = FLOOR.PY['family']['Machine']
    at = old.index('    def insert_coin(self):')
    assert old[at + 1] == '        self.__coins += 1' and G['q6']['py'][:2] == [x[4:] for x in old[at:at + 2]]
    return old[:at] + ['    ' + x if x else '' for x in lines] + old[at + 2:]


def family_with(lines):
    space = {}
    exec('\n'.join(parent_with(lines) + ['', ''] + FLOOR.python_program('family', NAMES[1:])), space)
    return space


def twice(spec):
    first, last = '\n'.join(spec['defs']).split('\n\n')
    assert sorted([first, last]) == sorted('\n'.join(G['q6']['py']).split('\n\n')), 'the two methods of the page, in either order'
    use, space = spec['use'], family_with(spec['defs'])
    name = use[0].split(' = ')[0]
    shown, where, message = [], None, None
    for no, line in enumerate(use, 1):
        try:
            shown += says(line, space)
        except TypeError as e:
            where, message = no, str(e)
            break
    ends = ["missing 1 required positional argument: 'n'", 'takes 1 positional argument but 2 were given']
    assert message is None or sum(message.endswith(x) for x in ends) == 1, message
    # Java picks by the arguments: the method with a default value, as the page prints it, takes the same calls
    java = says(use, family_with(G['we2']['py']))
    return [f'stops at statement {where}' if where else 'runs to the end', len(shown), space[name].get_coins(),
            next((x for x in ends if message and message.endswith(x)), 'there is no message'), java]


# ---------- question 7: a name that was typed wrongly ----------
def retyped(lost):
    """The three child classes again. lost: for each class the name that came out wrong, or none."""
    space = {}
    exec('\n'.join(FLOOR.PY['family']['Machine']), space)
    for cls, name in lost.items():
        lines = list(FLOOR.PY['family'][cls])
        if name != 'none':
            at = [i for i, x in enumerate(lines) if x == f'    def {name}(self):']
            assert len(at) == 1
            lines[at[0]] = f'    def {name}_(self):'
        exec('\n'.join(lines), space)
    return space


def the_round(space, names):
    return says(printed.change(G['round']['py'], [(1, '[rocket, claw, chair]', '[' + ', '.join(names) + ']')]), space)


def slip(spec):
    # the morning: every way of losing a name is tried, and one alone gives the screen
    found = []
    for ride, claw, chair in itertools.product(('none', 'press', 'insert_coin'), ('none', 'press'), ('none', 'press')):
        space = retyped({'Ride': ride, 'Claw': claw, 'Chair': chair})
        for name, cls, values in spec['machines']:
            space[name] = space[cls](*values)
        if the_round(space, spec['row']) == spec['screen']:
            found.append(((ride, claw, chair), [runs(space[n]) for n in spec['row']]))
    assert len(found) == 1, f'{len(found)} ways give this screen'
    lost, who = found[0]
    assert lost != ('none',) * 3
    # the evening: the three classes are right again, and a fourth one joins
    space = space_of(*spec['added'])
    name, cls, values = spec['made']
    space[name] = space[cls](*values)
    line = the_round(space, [name])[-1]
    base = type(space[name]).__mro__[1].__name__
    at = [i for i, x in enumerate(spec['java']) if re.match(r'    public (String|void) ', x)]
    assert len(at) == 1 and spec['java'][0] == f'class {cls} extends {base} {{'
    method = re.match(r'    public \w+ (\w+)\(', spec['java'][at[0]]).group(1)
    checked = spec['java'][at[0] - 1].strip() == '@Override'
    return who + list(lost) + [quoted(line), 'Java refuses to compile it' if checked and not has_java(base, method) else 'it gives the same line']


# ---------- question 10: from Python to Java ----------
def typed(spec):
    """The Java is worked out from the parsed Python, line by line, and the lines that stand there must be the same."""
    tree = ast.parse('\n'.join(spec['py']))
    parent, card, row, loop = tree.body
    assert ast.unparse(ast.parse('\n'.join(G['q10']['py'])).body[0]) == ast.unparse(parent), 'the parent of the page'
    method, text = card.body[0], card.body[0].body[0].value.left.value
    assert method.name == 'greet' and method.args.args[1].arg == 'name' and method.args.defaults[0].value == 'friend'
    new, old, back = card.name, card.bases[0].id, f'return "{text}" + name;'
    made = ', '.join(f'new {x.func.id}()' for x in row.value.elts)
    call = loop.body[0].value.args[0]
    given = ', '.join(f'"{x.value}"' for x in call.args)
    for line in G['q10']['jv_methods'] + [G['q10']['jv_first'], G['q10']['jv_second']]:
        assert sum(line in x for x in spec['parent']) == 1, 'the two methods of the Java parent'
    where = {
        0: [f'class {new} extends {old} {{', f'public class {new} extends {old} {{'],
        1: ['@Override'],
        2: ['public String greet(String name) {'],
        3: [back, f'return ("{text}" + name);', f'return "{text}".concat(name);'],
        4: ['}'], 5: ['}'], 6: [''],
        7: [f'{old}[] stack = {{{made}}};', f'{old} stack[] = {{{made}}};', f'{old}[] stack = new {old}[] {{{made}}};', f'var stack = new {old}[] {{{made}}};'],
        8: [f'for ({old} card : stack) {{', f'for (final {old} card : stack) {{', 'for (var card : stack) {'],
        9: [f'System.out.println(card.greet({given}));'],
        10: ['}'],
    }
    assert len(where) == len(spec['java'])
    gaps = {}
    for i, line in enumerate(spec['java']):
        gap = re.fullmatch(r' *// gap (\d)', line)
        if gap:
            gaps[gap.group(1)] = i
        else:
            assert line.strip() == where[i][0], line
    assert sorted(gaps) == ['1', '2']
    space = {}
    shown = says(spec['py'], space)
    assert len(shown) == 2
    first = row.value.elts[0].func.id
    # greet() stands in the parent alone, and the class of the card writes greet(String name) again when it is the new one
    return [{'text': where[gaps[g]], 'code': True} for g in '12'] + [quoted(x) for x in shown] + (['greet(String name)', first] if given else ['greet()', old])


KINDS = {'B3.2.2/row': row, 'B3.2.2/holds': holds, 'B3.2.2/tryout': tryout, 'B3.2.2/child': child, 'B3.2.2/twice': twice, 'B3.2.2/slip': slip, 'B3.2.2/typed': typed}
