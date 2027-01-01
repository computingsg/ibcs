"""The answers to the fresh questions of flat B3.2.4 (site/fresh/b3-0204.js), worked out again from the printed code.

Nothing here reads the script. Each function gets the spec of a question, runs the classes that the pages print with the
statements of the spec, and returns what each blank holds, in the order of the blanks (see tools/fresh_answers.py)."""
import ast
import itertools
import re
import sys
import weakref

import printed

sys.path.insert(0, str(printed.books / 'code'))
import b3_02_classes as FLOOR  # noqa: E402  (the classes of the floor, as the pages print them)
import uml_model as um  # noqa: E402  (reads a class, and its relations, off its code)

G = printed.gen('b3-0204')
assert all(G['py'][name] == FLOOR.PY['parts'][name] for name in ('CoinBox', 'Machine', 'Row'))
CLASSES = FLOOR.python_program('parts', ['CoinBox', 'Machine', 'Ride', 'Claw', 'Chair', 'Row'])
MAKE = {'rocket': 'rocket = Ride("M1", "Rasa Sayang", 60)', 'claw': 'claw = Claw("M2", 8)', 'chair': 'chair = Chair("M3", 5)'}
MACHINES = list(MAKE)


def program(lines=(), new=None):
    """The names of a program that has run the classes, with the lines new = {class: lines} added inside a class, and then
    these statements. What its print lines give is kept in the list out."""
    text = list(CLASSES)
    for name, more in (new or {}).items():
        at = text.index(f'class {name}:' if f'class {name}:' in text else f'class {name}(ABC):')
        end = next((i for i in range(at + 1, len(text)) if text[i] and not text[i].startswith(' ')), len(text))
        text[end:end] = [''] + list(more) + ['']
    out = []
    space = {'print': lambda *values: out.append(list(values)), 'out': out}
    exec('\n'.join(text), space)
    for line in lines:
        exec(line, space)
    return space


def box(machine):
    return machine._Machine__box


def strings(values):
    return [str(v) for v in values]


def relation(spec):
    """The two kinds of has-a, read off the Java class by code/uml_model.py, which finds the same design in the Python. The
    objects that the line makes are counted by running it."""
    whole, line = spec['whole'], spec['line'] - 1
    small = {'py': [f'class {p}:\n    def __init__(self):\n        pass\n' for p in spec['parts']], 'jv': [f'class {p} {{\n    public {p}() {{\n    }}\n}}' for p in spec['parts']]}
    java = um.java_classes('\n'.join(spec['jv'] + small['jv']))
    assert not um.differences_all(um.python_classes('\n'.join(spec['py'] + [''] + small['py'])), java)
    has = {r['to']: r for r in um.relations(java) if r['kind'] == 'has'}
    assert sorted(has) == sorted(spec['parts']) and all(r['reads_as'] != 'either' for r in has.values())
    made = []
    space = {p: type(p, (), {'__init__': lambda self, *values: made.append(self)}) for p in spec['parts']}
    exec('\n'.join(spec['py']), space)
    for before in spec['use'][:line]:
        exec(before, space)
    there = len(made)
    exec(spec['use'][line], space)
    thing = space[spec['use'][line].split(' = ')[0]]
    assert type(thing).__name__ == whole
    count = 1 + len(made) - there
    asked, held = has[spec['ask']], [v for v in vars(thing).values() if isinstance(v, list) or type(v).__name__ == spec['ask']]
    lists = [v for v in held if isinstance(v, list)]
    assert len(lists) == 1 and all(type(x).__name__ == [p for p in spec['parts'] if has[p]['many']][0] for x in lists[0])
    for after in spec['use'][line + 1:]:
        exec(after, space)
    filled = {'composition': 'filled', 'aggregation': 'hollow'}[asked['reads_as']]
    number = ['1'] if not asked['many'] else ['0..*', '*'] if asked['handed_in'] else [str(len(lists[0]))]
    return [count, *(has[p]['reads_as'] for p in spec['parts']), f'{filled}, at {whole}', {'text': number}]


def week(spec):
    """Every machine and every box is watched from outside by a weak reference, which keeps nothing alive."""
    space = program(['row = Row()', 'other = Row()'])
    for name, row, coins in spec['start']:
        for line in [MAKE[name], f'{row}.add({name})'] + [f'{name}.insert_coin()'] * coins:
            exec(line, space)
    seen = {n: weakref.ref(space[n]) for n in MACHINES}
    boxes = {n: weakref.ref(box(space[n])) for n in MACHINES}
    lost, last = 0, {n: boxes[n]().count() for n in MACHINES}
    for line in spec['lines']:
        exec(line, space)
        for n in MACHINES:
            if n in last and seen[n]() is None:
                assert boxes[n]() is None, 'the box goes with its machine'
                lost += last.pop(n)
            elif n in last:
                last[n] = boxes[n]().count()

    def place(name):
        machine = seen[name]()
        if machine is None:
            return 'gone'
        lists = [r for r in ('row', 'other') if r in space and any(m is machine for m in space[r]._Row__machines)]
        assert len(lists) <= 1, 'no machine stands in two rows here'
        return f'in the list of {lists[0]}' if lists else 'in no list'
    assert len(space['out']) == 2 and len(spec['lines']) <= 10
    return [*(strings(line) for line in space['out']), *(place(n) for n in MACHINES), len(last), sum(last.values()), lost]


def shared(spec):
    """Three machines with coins in them, and two rows that are still empty. The new method is run as the question shows it."""
    space = program(['row = Row()', 'other = Row()'], new={'Row': spec['method']})
    for name, _, coins in spec['start']:
        for line in [MAKE[name]] + [f'{name}.insert_coin()'] * coins:
            exec(line, space)
    for line in spec['lines']:
        exec(line, space)
    first = spec['ask']['size']
    assert sorted(spec['ask'].values()) == [first, first + 1, first + 2] and len(spec['lines']) == first + 2
    size, meters, collects = (space['out'][spec['ask'][what] - first] for what in ('size', 'meters', 'collects'))
    stands = [m for r in ('row', 'other') for m in space[r]._Row__machines]
    assert {id(m) for m in stands} == {id(space[n]) for n in MACHINES}, 'each of the three stands somewhere'
    taken = sum(space[n].get_coins() for n in MACHINES)
    assert sum(collects) == taken and all(box(space[n]).count() == 0 for n in MACHINES), 'every coin is collected once'
    return [strings(size), strings(meters), taken, sum(meters) - taken, strings(collects)]


def handed(spec):
    """The gecko's lines, run once with each getter inside Row."""
    gives, prints = [], []
    for getter in spec['getters']:
        space = program(['row = Row()', *(MAKE[name] for name in MACHINES), 'row.add(rocket)', 'row.add(claw)'], new={'Row': getter})
        for name, coins in spec['start']:
            for _ in range(coins):
                space[name].insert_coin()
        gives.append(space['row'].get_machines() is space['row']._Row__machines)
        assert all(a is b for a, b in zip(space['row'].get_machines(), space['row']._Row__machines)), 'the machines are the same ones either way'
        for line in spec['lines']:
            exec(line, space)
        sizes, got = space['out']
        prints += [strings(sizes), got[0]]
    return [{(True, False): 'getter A', (False, True): 'getter B', (True, True): 'both', (False, False): 'neither'}[tuple(gives)], *prints]


def swap(spec):
    """Some days with the setter in Machine. The boxes that the machines were made with are watched from outside."""
    assert spec['setter'] == G['q5']['py']
    space = program([MAKE['rocket'], MAKE['claw'], 'red = CoinBox()', 'blue = CoinBox()'], new={'Machine': spec['setter']})
    first = {n: weakref.ref(box(space[n])) for n in ('rocket', 'claw')}
    last, lost, got = {}, 0, []
    for morning, *coins, evening in spec['days']:
        last.update({n: ref().count() for n, ref in first.items() if ref()})
        if morning:
            exec(morning, space)
        for n in list(first):
            if first[n]() is None:   # the name of a machine no longer leads to it, and no other name does
                lost += last[n]
                del first[n]
        for n, number in zip(('rocket', 'claw'), coins):
            for _ in range(number):
                space[n].insert_coin()
        if evening:
            got.append(eval(evening, space))
    red, blue, meter = space['red'].count(), space['blue'].count(), space['claw'].get_coins()
    assert spec['two'] == any(day[1] for day in spec['days']) and len(got) in (0, 2)
    return [*got, red, blue, meter] if got else [red, blue, meter, lost]


def small_classes(*names):
    """The small classes that the page tells of in words only. They stand in the script that made the page's data, as lists of
    lines: they are read from it, and the script itself is not run."""
    tree = ast.parse((printed.books / 'code' / 'make_b3_0204_data.py').read_text())
    found = {t.id: ast.literal_eval(n.value) for n in tree.body if isinstance(n, ast.Assign) for t in n.targets if isinstance(t, ast.Name) and t.id in names}
    return [line for name in names for line in found[name] + ['']]


LAMPS = small_classes('LAMP_PY', 'KOLAM_PY')


def lamps(spec):
    """Tries every way to place the lamps that fits the two numbers. One way gives the log, and no other."""
    space = {}
    exec('\n'.join(LAMPS), space)
    names, found = spec['lamps'], []
    for on_door in itertools.combinations(names, spec['placed'][0]):
        for on_lobby in itertools.combinations(names, spec['placed'][1]):
            lamp, door, lobby = {n: space['Lamp']() for n in names}, space['Kolam'](), space['Kolam']()
            for n in on_door:
                door.place(lamp[n])
            for n in on_lobby:
                lobby.place(lamp[n])
            log = []
            for n in spec['steps']:
                lamp[n].light()
                log.append([door.lit(), lobby.lit()])
            if log == spec['gives']:
                found.append((on_door, on_lobby, lamp, lobby))
                del door
    assert len(found) == 1, f'{len(found)} ways fit'
    on_door, on_lobby, lamp, lobby = found[0]
    return [{'set': list(on_door)}, {'set': list(on_lobby)}, sum(x.is_lit() for x in lamp.values()), lobby.lit()]


def glasses(spec):
    """Writes the new design out of the first one, in both languages, reads both as class diagrams, and runs the new one. The
    small classes only note that an object of them was made, by a weak reference that keeps nothing alive."""
    whole, part, made_class, attribute, goes, (comes, comes_java) = (spec[k] for k in ('whole', 'part', 'made', 'attribute', 'goes', 'comes'))
    py, jv, handed_in = spec['py'], spec['jv'], spec['way'] == 'in'
    assert handed_in == (comes_java == f'{part} {comes}'), 'the parameter that comes in is the part itself, or a value for it'
    at = [next(i for i, line in enumerate(py) if re.match(pattern, line.strip())) for pattern in (r'def __init__\(', rf'self\.__{attribute} = ')]
    at_java = [next(i for i, line in enumerate(jv) if re.match(pattern, line.strip())) for pattern in (rf'public {whole}\(', rf'(this\.)?{attribute} = ')]
    head, head_java = (re.sub(pattern, to, line.strip()) for pattern, to, line in ((rf'\b{goes}\b', comes, py[at[0]]), (rf'\b\w+ {goes}\b', comes_java, jv[at_java[0]])))
    lines = [f'self.__{attribute} = {comes}', f'this.{attribute} = {comes};'] if handed_in else [f'self.__{attribute} = {part}({comes})', f'{attribute} = new {part}({comes});', f'this.{attribute} = new {part}({comes});']
    put = lambda text, where, *new: [next((line[:len(line) - len(line.lstrip())] + n for w, n in zip(where, new) if w == i), line) for i, line in enumerate(text)]
    designs = [(py, jv), (put(py, at, head, lines[0]), put(jv, at_java, head_java, lines[1]))]
    small = ([f'class {p}:\n    def __init__(self):\n        pass\n' for p in (part, made_class)], [f'class {p} {{\n    public {p}() {{\n    }}\n}}' for p in (part, made_class)])
    reads = []
    for in_python, in_java in designs:
        java = um.java_classes('\n'.join(in_java + small[1]))
        assert not um.differences_all(um.python_classes('\n'.join(in_python + [''] + small[0])), java)
        reads.append({r['to']: r['reads_as'] for r in um.relations(java) if r['kind'] == 'has'})
    assert [r[made_class] for r in reads] == ['composition', 'composition'], 'the other part stays as it was'
    assert {r[part] for r in reads} == {'composition', 'aggregation'} and (reads[1][part] == 'aggregation') == handed_in
    objects = {part: [], made_class: [], whole: []}
    space = {p: type(p, (), {'__init__': lambda self, *values: objects[type(self).__name__].append(weakref.ref(self))}) for p in (part, made_class)}
    exec('\n'.join(designs[1][0]), space)
    for line in spec['use']:
        outside = {name for name, value in space.items() if isinstance(value, space[part])}
        exec(line, space)
        name = line.split(' = ')[0]
        if isinstance(space[name], space[whole]):
            objects[whole].append(weakref.ref(space[name]))
            held = vars(space[name])[f'_{whole}__{attribute}']
            assert isinstance(held, space[part]) and handed_in == any(held is space[n] for n in outside), 'where the part of this whole comes from'
            del held
    count = lambda: sum(ref() is not None for refs in objects.values() for ref in refs)
    assert count() == sum(map(len, objects.values()))
    made = [len(objects[part]), len(objects[made_class])]
    exec(spec['last'], space)
    sign = {'composition': 'filled', 'aggregation': 'hollow'}
    return [{'text': [head, head_java, head_java.replace('public ', '')], 'code': True}, {'text': lines, 'code': True}, f'{sign[reads[0][part]]} becomes {sign[reads[1][part]]}', *made, sum(made) + len(objects[whole]) - count()]


KINDS = {'B3.2.4/relation': relation, 'B3.2.4/week': week, 'B3.2.4/shared': shared, 'B3.2.4/handed': handed, 'B3.2.4/swap': swap, 'B3.2.4/lamps': lamps, 'B3.2.4/glasses': glasses}
