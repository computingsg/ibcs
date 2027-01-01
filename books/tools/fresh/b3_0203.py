"""The answers to the fresh questions of flat B3.2.3 (site/fresh/b3-0203.js), worked out again from the printed code.

Nothing here reads the script. Each function gets the spec of a question, builds the program that the question shows
from the printed class `Machine`, the other classes of the floor and the lines of the spec, runs it, and returns what
each blank holds, in the order of the blanks (see tools/fresh_answers.py). What Java says about a line is worked out
here from the printed Java of `Machine`. The real compiler was asked too, for every line and every program."""
import functools
import re
import sys

import printed
from run_python import python_names as names, python_until

sys.path.insert(0, str(printed.books / 'code'))
import b3_02_classes as FLOOR

G = printed.gen('b3-0203')
HEAD, KINDS_PY = FLOOR.HEAD_PY['abstract'], FLOOR.PY['abstract']
MACHINE = HEAD + KINDS_PY['Machine']
assert G['py_machine'] == MACHINE, 'the flat prints the abstract class of the floor'
JAVA = '\n'.join(G['jv_machine'])
JAVA_METHODS = set(re.findall(r'^    public (?:abstract )?\w+ (\w+)\(', JAVA, re.M))
JAVA_EMPTY = set(re.findall(r'^    public abstract \w+ (\w+)\(', JAVA, re.M))
assert JAVA_METHODS == {'insertCoin', 'press', 'getLabel', 'getCoins'} and JAVA_EMPTY == {'press'}


def family(*kinds):
    """The abstract class with the printed kinds after it, as one program."""
    out = list(MACHINE)
    for k in kinds:
        out += ['', ''] + KINDS_PY[k]
    return out


def owner(obj, method):
    """The class whose lines run first when the method is called on the object."""
    return next(c.__name__ for c in type(obj).__mro__ if method in vars(c))


def calls(spec):
    program = family(spec['book']) + ['', ''] + spec['py'] + [''] + spec['run']
    lines, stop = python_until(program)
    assert stop is None, stop
    now = names(program)
    first = [owner(now[who], method) for who, method in spec['asks']]
    assert all(c in ('Machine', spec['cls'], spec['book']) for c in first)
    return first + [{'text': [lines[spec['turn']]]}] + [int(x) for x in lines[-1].split(' ')]


DOES = {(True, True): 'both languages allow it', (False, False): 'both languages refuse it', (True, False): 'only Python allows it'}


def java_allows(line):
    """What the compiler says about one line, from the printed Java: may it build a `Machine`, is there such a method, is there a body."""
    if 'new Machine(' in line:
        return False                                                  # the class is abstract
    if any(m not in JAVA_METHODS for m in re.findall(r'\bm\.(\w+)\(', line)):
        return False                                                  # the type of `m` is Machine
    if any(m in JAVA_EMPTY for m in re.findall(r'\bsuper\.(\w+)\(', line)):
        return False                                                  # there is no body to run
    return not re.search(r'\b(Claw|Ride|Chair) \w+ = m;', line)       # a Machine is not always a Claw


def lines(spec):
    did, built = [], 0
    for place, line, java in spec['rows']:
        made = []
        if place == 'statement':
            now = names(family('Ride', 'Claw', 'Chair') + ['claw = Claw("M50", 4)', 'm = claw', 'row = [claw]'])
            run = line
        else:
            body = {'constructor': ['    def __init__(self, label):', '        ' + line, '', '    def press(self):', '        return "works"'],
                    'insert': ['    def insert_coin(self):', '        ' + line, '', '    def press(self):', '        return "works"'],
                    'press': ['    def press(self):', '        ' + line]}[place]
            now = names(MACHINE + ['', '', 'class Try(Machine):'] + body)
            run = 'new = Try("M50")\nnew.insert_coin()\nnew.press()\nassert new.get_label() == "M50" and new.get_coins() == 1'
            made = [-1]                                               # the object that the place itself needs is not built by the line
        first = now['Machine'].__init__

        def counted(self, label, first=first, made=made):
            made.append(1)
            first(self, label)
        now['Machine'].__init__ = counted
        stop = python_until_in(run, now)
        assert stop is None or stop.startswith("TypeError: Can't instantiate abstract class Machine "), stop
        built += sum(made) if stop is None else 0
        did.append(DOES[(stop is None, java_allows(java))])
    assert len(set(did)) > 1, 'the four lines do not all do the same'
    return did + [built]


def python_until_in(text, now):
    """Runs the text among the names that are there already: what Python says when it stops, or None."""
    import contextlib
    import io
    with contextlib.redirect_stdout(io.StringIO()):
        try:
            exec(text, now)
        except TypeError as error:
            return 'TypeError: ' + str(error)
    return None


def with_init(lines):
    """Short classes with the constructor that the question leaves out: it only passes the label on."""
    out = []
    for line in lines:
        out.append(line)
        if line.startswith('class '):
            out += ['    def __init__(self, label):', '        super().__init__(label)', '']
    return out


def left(spec):
    name, kind = spec['second']
    at = MACHINE.index('        pass') + 1
    machine = MACHINE[:at] + ['', '    @abstractmethod', f'    def {name}(self):', '        pass'] + MACHINE[at:]
    jat = G['jv_machine'].index('    public abstract String press();') + 1
    assert spec['machine'] == machine and spec['jmachine'] == G['jv_machine'][:jat] + [f'    public abstract {kind} {name}();'] + G['jv_machine'][jat:]
    classes = re.findall(r'^class (\w+)', '\n'.join(spec['py']), re.M)
    now = names(machine + ['', ''] + with_init(spec['py']))
    unwritten = {c: now[c].__abstractmethods__ for c in classes}
    words = {frozenset(): 'none', frozenset({'press'}): 'press()', frozenset({name}): f'{name}()', frozenset({'press', name}): 'both'}
    shown, stop = python_until(machine + ['', ''] + with_init(spec['py']) + [''] + spec['run'])
    assert stop is None or stop.startswith("TypeError: Can't instantiate abstract class "), stop
    java = '\n'.join(spec['java'])
    marked = set(re.findall(r'^abstract class (\w+)', java, re.M))
    assert re.findall(r'^(?:abstract )?class (\w+) extends (\w+) ', java, re.M) == [(c, now[c].__bases__[0].__name__) for c in classes]
    assert all(unwritten[c] for c in marked), 'only an unfinished class is marked'
    refused = [f'the class {c}' for c in classes if unwritten[c] and c not in marked]
    if any(c in marked for c in re.findall(r'= new (\w+)\(', '\n'.join(spec['jrun']))):
        refused.append('a line that builds')
    assert len(refused) <= 1, refused
    return [words[frozenset(unwritten[c])] for c in classes] + [len(shown)] + (refused or ['nothing at all'])


CHANGES = {'abc': [('(ABC)', '')], 'mark': [('    @abstractmethod', '')], 'two': [('(ABC)', ''), ('    @abstractmethod', '')],
           'gone': [('from abc import ABC, abstractmethod', '')], 'body': [('        pass', '        return "nothing"')]}


def mark(spec):
    kinds = [k for k in ('Ride', 'Claw', 'Chair') if any(f'= {k}(' in line for line in spec['run'])]
    printed_class = family(*kinds)
    changed = printed.change(MACHINE, CHANGES[spec['change']]) + printed_class[len(MACHINE):]
    before, stop = python_until(printed_class + ['', ''] + spec['run'])
    assert stop is None or stop.startswith("TypeError: Can't instantiate abstract class "), stop
    after, stop = python_until(changed + ['', ''] + spec['run'])
    assert (spec['change'] == 'gone') == (stop == "NameError: name 'ABC' is not defined")
    return [len(before), len(after), {'text': [after[-1]], 'exact': True} if after else {'text': ['-', 'nothing']}]


# What javac 21 says first after each change, as it said it when each program was compiled. X is the name of the child. None: it compiles,
# and the program runs to its end
JAVAC = {
    ('machine', 'class Machine {'): 'Machine is not abstract and does not override abstract method press() in Machine',
    ('machine', '    public String press();'): 'missing method body, or declare abstract',
    ('machine', '    public abstract String press() { return "nothing"; }'): 'abstract methods cannot have a body',
    ('machine', '    abstract public String press();'): None,
    ('machine', '    public String press() { return "nothing"; }'): None,
    ('child', '    public String pres() {'): 'X is not abstract and does not override abstract method press() in Machine',
    ('child', '    public String Press() {'): 'X is not abstract and does not override abstract method press() in Machine',
    ('child', '    String press() {'): 'press() in X cannot override press() in Machine',
    ('child', 'abstract class X extends Machine {'): 'X is abstract; cannot be instantiated',
    ('child', '        return super.press();'): 'abstract method press() in Machine cannot be accessed directly',
    ('child', '        super();'): 'constructor Machine in class Machine cannot be applied to given types;',
    ('child', None): None,                                                                    # the line @Override rubbed out
    ('run', 'Machine m = new Machine(L);'): 'Machine is abstract; cannot be instantiated',
    ('run', 'X m = new X(L);'): None,
    ('run', 'Machine m = new X();'): 'constructor X in class X cannot be applied to given types;',
}


def message(spec):
    cls, python = spec['cls'], spec['lang'] == 'python'
    parts = {'machine': MACHINE if python else G['jv_machine'], 'child': spec['child'], 'run': spec['run']}
    if python:
        shown, stop = python_until(parts['machine'] + ['', ''] + parts['child'] + [''] + parts['run'])
        assert stop is None and len(shown) == 1, 'the program runs before anybody changes it'
    says = []
    for at, old, new in spec['changes']:
        assert parts[at].count(old) == 1, (at, old)
        if python:
            now = dict(parts, **{at: [('' if new is None else new) if line == old else line for line in parts[at]]})
            says.append(python_until(now['machine'] + ['', ''] + now['child'] + [''] + now['run'])[1])
        else:
            if new is None:
                assert old == '    @Override'
            line = new and re.sub(r'"M\d\d"', 'L', re.sub(r'\b' + cls + r'\b', 'X', new))
            said = JAVAC[(at, line)]
            says.append(said and said.replace('X', cls))
    assert len(set(says)) == 5 and says.count(None) == 1, says
    return ['ABCDE'[says.index(m)] for m in spec['said']] + ['ABCDE'[says.index(None)]]


def rule(order, one, start, steps):
    """The rule of the question in its own words, without the class: what the presses give, the coins that went in and those used."""
    coins = used = 0
    left, gives = start, []
    for n in steps:
        if n:
            coins += n
            continue
        if order == 'first' and left == 0:
            gives.append('sold out')
        elif coins - used == 0:
            gives.append('no coin')
        elif left == 0:
            gives.append('sold out')
            used += order == 'uses'
        else:
            used, left = used + 1, left - 1
            gives.append(one)
    return gives, coins, used


def gap_forms(gap, attr):
    """Every line that the page takes for the gap: the Python ones, which are run below, and the Java ones, which the compiler has seen."""
    py, jv = [], []
    if gap == 'coin':
        pairs = [('self.__used', c) for c in ('self.get_coins()', 'super().get_coins()')]
        tests = [t for u, c in pairs for t in (f'{u} == {c}', f'{c} == {u}', f'{u} >= {c}', f'{c} <= {u}', f'{c} - {u} == 0', f'{c} - {u} <= 0', f'{c} - {u} < 1')]
        py = [f'if {t}:' for t in tests] + [f'if ({t}):' for t in tests]
        jv = [f'if ({t}) {{' for c in ('getCoins()', 'this.getCoins()', 'super.getCoins()') for u in ('used', 'this.used')
              for t in (f'{u} == {c}', f'{c} == {u}', f'{u} >= {c}', f'{c} <= {u}', f'{c} - {u} == 0', f'{c} - {u} <= 0', f'{c} - {u} < 1')]
    elif gap == 'stock':
        s = 'self.__' + attr
        tests = [f'{s} == 0', f'0 == {s}', f'{s} <= 0', f'{s} < 1']
        py = [f'if {t}:' for t in tests] + [f'if ({t}):' for t in tests] + [f'if not {s}:']
        jv = [f'if ({t}) {{' for a in (attr, 'this.' + attr) for t in (f'{a} == 0', f'0 == {a}', f'{a} <= 0', f'{a} < 1')]
    else:
        name, sign = ('used', '+') if gap == 'use' else (attr, '-')
        py = [f'self.__{name} {sign}= 1', f'self.__{name} = self.__{name} {sign} 1']
        jv = [x for a in (name, 'this.' + name) for x in (f'{a}{sign * 2};', f'{sign * 2}{a};', f'{a} {sign}= 1;', f'{a} = {a} {sign} 1;')] + [f'this.{name} = {name} {sign} 1;']
    return py, jv


def loose(lines):
    """A head counts without its colon or brace too, and a line of Java without its semicolon."""
    return list(dict.fromkeys(x for line in lines for x in (line, re.sub(r'\s*[;{:]\s*$', '', line))))


DAYS = [[2, 0, 0, 0, 1, 0, 0], [0, 1, 0, 3, 0, 0, 0, 0], [1, 0, 1, 0, 1, 0, 2, 0, 0, 0]]


@functools.lru_cache(maxsize=None)
def gap_works(order, one, attr, gap, listing):
    """Each accepted Python line, put in the gap: the class then follows the rule on several days and stocks."""
    at = [i for i, line in enumerate(listing) if line.strip() == '___']
    assert len(at) == 1
    for form in gap_forms(gap, attr)[0]:
        lines = [*listing[:at[0]], '        ' + form, *listing[at[0] + 1:]]
        cls = names(MACHINE + ['', ''] + lines)[re.match(r'class (\w+)', listing[0]).group(1)]
        for start in (0, 1, 2, 5):
            for steps in DAYS:
                assert pressed(cls('M50', start), steps)[:2] == rule(order, one, start, steps)[:2], (form, start, steps)
    return True


def pressed(box, steps):
    gives = []
    for n in steps:
        for _ in range(n):
            box.insert_coin()
        if not n:
            gives.append(box.press())
    return gives, box.get_coins()


def button(spec):
    order, one, attr, gap = spec['order'], spec['one'], spec['attr'], spec['gap']
    assert gap_works(order, one, attr, gap, tuple(spec['py']))
    gives, coins, used = rule(order, one, spec['start'], spec['steps'])
    assert len(gives) == 4 and one in gives
    py, jv = gap_forms(gap, attr)
    return [{'text': loose(py + jv), 'code': True}] + gives + [coins, coins - used]


def camel(name):
    first, *rest = name.split('_')
    return first + ''.join(w.capitalize() for w in rest)


def both_programs(cls, attr, method, child, gives, value):
    """The whole small family, written here a second time in both languages from its six words alone."""
    kind, back = ('String' if x.startswith('"') else 'int' for x in (value, gives))
    v, get = cls[0].lower(), 'get' + attr.capitalize()
    py = f"""from abc import ABC, abstractmethod

class {cls}(ABC):
    def __init__(self, {attr}):
        self.__{attr} = {attr}

    def get_{attr}(self):
        return self.__{attr}

    @abstractmethod
    def {method}(self):
        pass

class {child}({cls}):
    def __init__(self, {attr}):
        super().__init__({attr})

    def {method}(self):
        return {gives}

{v} = {child}({value})
print({v}.{method}())"""
    jv = f"""abstract class {cls} {{
    private {kind} {attr};

    public {cls}({kind} {attr}) {{
        this.{attr} = {attr};
    }}

    public {kind} {get}() {{
        return {attr};
    }}

    public abstract {back} {camel(method)}();
}}

class {child} extends {cls} {{
    public {child}({kind} {attr}) {{
        super({attr});
    }}

    @Override
    public {back} {camel(method)}() {{
        return {gives};
    }}
}}

{cls} {v} = new {child}({value});
System.out.println({v}.{camel(method)}());"""
    return py.split('\n'), jv.split('\n')


def typed(spec):
    java = spec['to'] == 'java'
    py, jv = (spec['from'], spec['goal']) if java else (spec['goal'], spec['from'])
    text = '\n'.join(py)
    cls = re.search(r'^class (\w+)\(ABC\):', text, re.M).group(1)
    attr = re.search(r'def get_(\w+)\(self\)', text).group(1)
    method = re.search(r'@abstractmethod\n    def (\w+)\(self\)', text).group(1)
    child, value = re.search(r'^\w = (\w+)\((.*)\)$', text, re.M).groups()
    gives = re.findall(r'return (.*)', text)[-1]
    assert (py, jv) == both_programs(cls, attr, method, child, gives, value), 'the two programs say the same'
    back, v, m = ('String' if gives.startswith('"') else 'int'), cls[0].lower(), camel(method)
    if java:
        forms = {'head': [f'abstract class {cls} {{', f'public abstract class {cls} {{', f'abstract public class {cls} {{'],
                 'promise': [f'public abstract {back} {m}();', f'abstract public {back} {m}();', f'abstract {back} {m}();', f'protected abstract {back} {m}();',
                             f'abstract protected {back} {m}();'],
                 'child': [f'class {child} extends {cls} {{', f'public class {child} extends {cls} {{'], 'own': [f'public {back} {m}() {{', f'@Override public {back} {m}() {{'], 'super': [f'super({attr});'],
                 'build': [f'{t} {v} = new {child}({value});' for t in (cls, child, 'var')], 'call': [f'System.out.println({v}.{m}());']}
        return [{'text': loose(forms[ask]), 'code': True} for ask in spec['asks']]
    hint = {'String': 'str', 'int': 'int'}[back]
    heads = [f'def {method}(self):', f'def {method}(self) -> {hint}:']
    forms = {'head': [f'class {cls}(ABC):'], 'mark': ['@abstractmethod'], 'promise': heads, 'own': heads, 'child': [f'class {child}({cls}):', f'class {child}({cls}, ABC):'],
             'super': [f'super().__init__({attr})', f'{cls}.__init__(self, {attr})', f'super({child}, self).__init__({attr})'],
             'build': list(dict.fromkeys(f'{name} = {child}({val})' for val in (value, value.replace('"', "'")) for name in (v, f'{v}: {cls}', f'{v}: {child}'))), 'call': [f'print({v}.{method}())']}
    out = []
    for ask in spec['asks']:
        at = [i for i, line in enumerate(py) if line.strip() == forms[ask][0]]
        at = at[-1] if ask == 'own' else at[0]                        # the head of the method stands in both classes
        for form in forms[ask]:
            program = [*py[:at], re.match(' *', py[at]).group(0) + form, *py[at + 1:]]
            assert python_until(program) == ([gives.strip('"')], None), form
            plain = python_until(program[:-2] + [f'{cls}({value})'])[1]
            assert plain and plain.startswith(f"TypeError: Can't instantiate abstract class {cls} "), (form, plain)
        out.append({'text': loose(forms[ask]), 'code': True})
    return out


KINDS = {'B3.2.3/calls': calls, 'B3.2.3/lines': lines, 'B3.2.3/left': left, 'B3.2.3/mark': mark, 'B3.2.3/message': message, 'B3.2.3/button': button,
         'B3.2.3/typed': typed}
