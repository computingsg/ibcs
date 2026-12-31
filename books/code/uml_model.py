"""Reads a printed class in Python or in Java and gives its design, so that a class box on a page says what the
printed code is. The pages of Blk B3 draw every class box from this data (typeset/uml.typ), and every data script
asserts that the Python and the Java of a class have the same members.

    design = python_class(text)            text: a string or the lines of a listing; name='Ride' picks one of several
    design = java_class(text)
    differences(python_design, java_design)   a list of sentences; empty when the two listings agree
    box(java_design)                          what the page draws: name, attributes and operations as lines
    line(member)                              '+ tune : String'

A design:
    {'name': 'Ride', 'parent': None, 'interfaces': [], 'abstract': False, 'late': [],
     'attrs': [{'name': 'tune', 'type': 'String', 'sign': '+', 'static': False}],
     'ops': [{'name': 'Ride', 'ctor': True, 'params': [['tune', 'String'], ['seconds', 'int']], 'returns': None,
              'sign': '+', 'static': False, 'abstract': False}]}

Signs: '+' public, '-' private, '#' protected. Java without a keyword is read as '+': the pages do not teach the
package level, and in a program of one file it lets every class in. Python has no keywords for this: two leading
underscores are read as '-', one as '#'. Python gives no types, so 'type' and 'returns' are None there, and its names
come back in Java's spelling (insert_coin becomes insertCoin, __prizes becomes prizes), which is how a diagram spells
them. 'late' lists attributes that a Python class first sets outside __init__.

Run this file to check it:  python3 books/code/uml_model.py"""
import ast
import re


def camel(name):
    """A Python name in Java's spelling: insert_coin -> insertCoin, __prizes -> prizes, MAX_LEVEL stays."""
    bare = name.lstrip('_')
    if bare.upper() == bare:
        return bare
    first, *rest = bare.split('_')
    return first + ''.join(word[:1].upper() + word[1:] for word in rest)


def sign_of(python_name):
    if python_name.startswith('__') and not python_name.endswith('__'):
        return '-'
    return '#' if python_name.startswith('_') and not python_name.endswith('__') else '+'


def _text(text):
    return text if isinstance(text, str) else '\n'.join(text)


def _pick(found, name, language):
    assert found, 'no class in this ' + language
    if name is None:
        return found[0]
    chosen = [c for c in found if (c.name if language == 'Python' else c['name']) == name]
    assert chosen, 'no class ' + name + ' in this ' + language
    return chosen[0]


# ---------- Python ----------
def python_class(text, name=None):
    tree = ast.parse(_text(text))
    cls = _pick([n for n in tree.body if isinstance(n, ast.ClassDef)], name, 'Python')
    bases = [b.id if isinstance(b, ast.Name) else ast.unparse(b) for b in cls.bases]
    parents = [b for b in bases if b != 'ABC']
    attrs, ops, late = [], [], []

    def targets_of(node):
        if isinstance(node, ast.Assign):
            return node.targets
        if isinstance(node, (ast.AugAssign, ast.AnnAssign)):
            return [node.target]
        return []

    for node in cls.body:
        for target in targets_of(node):
            if isinstance(target, ast.Name):
                attrs.append({'name': camel(target.id), 'type': None, 'sign': sign_of(target.id), 'static': True})

    def own(function):
        """The attributes that a method sets on self, in the order of the lines."""
        found = []
        for node in ast.walk(function):
            for target in targets_of(node):
                for t in (target.elts if isinstance(target, ast.Tuple) else [target]):
                    if isinstance(t, ast.Attribute) and isinstance(t.value, ast.Name) and t.value.id == 'self':
                        found.append((t.lineno, t.col_offset, t.attr))
        return [attr for line, col, attr in sorted(found)]

    methods = [n for n in cls.body if isinstance(n, ast.FunctionDef)]
    known = set()
    for method in methods:
        if method.name == '__init__':
            for attr in own(method):
                if attr not in known:
                    known.add(attr)
                    attrs.append({'name': camel(attr), 'type': None, 'sign': sign_of(attr), 'static': False})
    for method in methods:
        marks = [d.id if isinstance(d, ast.Name) else ast.unparse(d) for d in method.decorator_list]
        static = 'staticmethod' in marks
        params = [a.arg for a in method.args.args]
        if not static and params[:1] == ['self']:
            params = params[1:]
        if method.name != '__init__':
            for attr in own(method):
                if attr not in known and camel(attr) not in late:
                    late.append(camel(attr))
        if method.name.startswith('__') and method.name.endswith('__') and method.name != '__init__':
            continue
        ctor = method.name == '__init__'
        ops.append({'name': cls.name if ctor else camel(method.name), 'ctor': ctor, 'params': [[camel(p), None] for p in params],
                    'returns': None, 'sign': '+' if ctor else sign_of(method.name), 'static': static,
                    'abstract': 'abstractmethod' in marks})
    return {'name': cls.name, 'parent': parents[0] if parents else None, 'interfaces': parents[1:], 'abstract': 'ABC' in bases,
            'late': late, 'attrs': attrs, 'ops': ops}


# ---------- Java ----------
MODS = ('public', 'private', 'protected', 'static', 'final', 'abstract')


def _plain(source):
    """Java without comments. Strings are kept, so that a brace or a semicolon inside one is not counted."""
    out, i, quote = [], 0, None
    while i < len(source):
        ch = source[i]
        if quote:
            out.append(ch)
            if ch == '\\':
                out.append(source[i + 1])
                i += 1
            elif ch == quote:
                quote = None
        elif ch in '"\'':
            quote = ch
            out.append(ch)
        elif source.startswith('//', i):
            while i < len(source) and source[i] != '\n':
                i += 1
            continue
        elif source.startswith('/*', i):
            i = source.index('*/', i) + 2
            continue
        else:
            out.append(ch)
        i += 1
    return ''.join(out)


def _split(text, at=','):
    """Splits at commas (or another mark) that stand outside brackets and strings."""
    parts, depth, quote, start = [], 0, None, 0
    for i, ch in enumerate(text):
        if quote:
            if ch == quote and text[i - 1] != '\\':
                quote = None
        elif ch in '"\'':
            quote = ch
        elif ch in '([{<':
            depth += 1
        elif ch in ')]}>':
            depth -= 1
        elif ch == at and depth == 0:
            parts.append(text[start:i])
            start = i + 1
    parts.append(text[start:])
    return [p.strip() for p in parts if p.strip()]


def _mods(words):
    mods = []
    while words and words[0] in MODS:
        mods.append(words.pop(0))
    return mods, words


def _sign(mods):
    return '-' if 'private' in mods else '#' if 'protected' in mods else '+'


def _members(body):
    """The pieces of a class body: ('field', text) for what ends with a semicolon, ('method', header) for what opens a brace."""
    pieces, depth, quote, start, i, in_field = [], 0, None, 0, 0, False
    while i < len(body):
        ch = body[i]
        if quote:
            if ch == '\\':
                i += 1
            elif ch == quote:
                quote = None
        elif ch in '"\'':
            quote = ch
        elif ch == '{':
            if depth == 0:
                head = body[start:i].strip()
                if '=' in head.split('(')[0]:
                    in_field = True                       # int[] row = {1, 2}; the braces belong to the value
                else:
                    pieces.append(('method', head))
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0 and not in_field:
                start = i + 1
        elif ch == ';' and depth == 0:
            pieces.append(('field', body[start:i].strip()))
            start, in_field = i + 1, False
        i += 1
    return [(kind, ' '.join(text.split())) for kind, text in pieces if text]


def _java_classes(source):
    source = _plain(_text(source))
    found = []
    for m in re.finditer(r'((?:(?:public|abstract|final)\s+)*)(class|interface)\s+(\w+)(?:\s+extends\s+(\w+))?(?:\s+implements\s+([\w, ]+?))?\s*\{', source):
        depth, i, quote = 1, m.end(), None
        while depth:                                       # to the brace that closes the class; a brace in a string does not count
            ch = source[i]
            if quote:
                if ch == '\\':
                    i += 1
                elif ch == quote:
                    quote = None
            elif ch in '"\'':
                quote = ch
            else:
                depth += {'{': 1, '}': -1}.get(ch, 0)
            i += 1
        found.append({'name': m.group(3), 'kind': m.group(2), 'parent': m.group(4), 'abstract': 'abstract' in m.group(1).split(),
                      'interfaces': [w.strip() for w in (m.group(5) or '').split(',') if w.strip()], 'body': source[m.end():i - 1]})
    return found


def java_class(text, name=None):
    cls = _pick(_java_classes(text), name, 'Java')
    attrs, ops = [], []
    for kind, piece in _members(cls['body']):
        head = piece.split('(')[0]
        if kind == 'field' and ('(' not in piece or '=' in head):
            first, *more = _split(piece)
            mods, words = _mods(first.split('=')[0].split())
            assert len(words) >= 2, 'cannot read the attribute: ' + piece
            kind_of, names = ' '.join(words[:-1]), [words[-1]] + [d.split('=')[0].strip() for d in more]
            for attr in names:
                attrs.append({'name': attr, 'type': kind_of, 'sign': _sign(mods), 'static': 'static' in mods})
            continue
        mods, words = _mods(head.split())                  # a method, a constructor, or an abstract method that ends with ;
        assert words, 'cannot read the method: ' + piece
        inside = piece[piece.index('(') + 1:piece.rindex(')')]
        params = []
        for p in _split(inside):
            words_p = [w for w in p.split() if w != 'final']
            params.append([words_p[-1], ' '.join(words_p[:-1])])
        ctor = len(words) == 1 and words[0] == cls['name']
        ops.append({'name': words[-1], 'ctor': ctor, 'params': params, 'returns': None if ctor else ' '.join(words[:-1]),
                    'sign': _sign(mods), 'static': 'static' in mods, 'abstract': 'abstract' in mods or (kind == 'field' and cls['kind'] == 'class')})
    return {'name': cls['name'], 'parent': cls['parent'], 'interfaces': cls['interfaces'], 'abstract': cls['abstract'],
            'late': [], 'attrs': attrs, 'ops': ops}


# ---------- the two together ----------
def differences(python, java):
    """Sentences that say where a class printed in Python and in Java is not the same design. Empty when they agree."""
    said = []
    if python['name'] != java['name']:
        said.append(f"the class is {python['name']} in Python and {java['name']} in Java")
    if python['parent'] != java['parent']:
        said.append(f"the parent is {python['parent']} in Python and {java['parent']} in Java")
    for attr in python['late']:
        said.append(f"Python first sets {attr} outside __init__")
    a_py = [(a['name'], a['sign'], a['static']) for a in python['attrs']]
    a_jv = [(a['name'], a['sign'], a['static']) for a in java['attrs']]
    if a_py != a_jv:
        said.append(f"the attributes differ (name, sign, static): Python {a_py}, Java {a_jv}")
    o_py = [(o['name'], o['ctor'], [p[0] for p in o['params']], o['sign'], o['static']) for o in python['ops']]
    o_jv = [(o['name'], o['ctor'], [p[0] for p in o['params']], o['sign'], o['static']) for o in java['ops']]
    if o_py != o_jv:
        said.append(f"the operations differ (name, constructor, parameters, sign, static): Python {o_py}, Java {o_jv}")
    return said


def box(design):
    """What a page draws for a class: every member as a sign, a text and whether it is static (underlined)."""
    def attr(a):
        return {'sign': a['sign'], 'text': a['name'] + (' : ' + a['type'] if a['type'] else ''), 'static': a['static']}

    def op(o):
        inside = ', '.join(p[0] + (' : ' + p[1] if p[1] else '') for p in o['params'])
        return {'sign': o['sign'], 'text': o['name'] + '(' + inside + ')' + (' : ' + o['returns'] if o['returns'] else ''), 'static': o['static']}

    return {'name': design['name'], 'abstract': design['abstract'], 'attrs': [attr(a) for a in design['attrs']], 'ops': [op(o) for o in design['ops']]}


def line(member):
    return member['sign'] + ' ' + member['text']


if __name__ == '__main__':
    PY = '''
class Ride:
    rides = 0
    MAX_COINS = 5

    def __init__(self, tune, seconds):
        self.tune = tune
        self.seconds = seconds
        self.left = 0
        self.__coins = 0
        Ride.rides += 1

    def insert_coin(self):
        self.__coins += 1
        self.left += self.seconds

    def tick(self, passed):
        if passed > self.left:
            self.left = 0
        else:
            self.left -= passed

    def is_running(self):
        return self.left > 0

    def _reset(self):
        self.left = 0

    @staticmethod
    def how_many():
        return Ride.rides

a = Ride("Twinkle", 90)
'''
    JV = '''
class Ride {
    static int rides = 0;            // every ride
    static final int MAX_COINS = 5;
    String tune;
    int seconds;
    int left = 0;
    private int coins = 0;

    Ride(String tune, int seconds) {
        this.tune = tune;
        this.seconds = seconds;
        rides++;
    }

    void insertCoin() {
        coins++;
        left += seconds;
    }

    void tick(int passed) {
        if (passed > left) {
            left = 0;
        } else {
            left -= passed;
        }
    }

    boolean isRunning() {
        return left > 0;
    }

    protected void reset() {
        left = 0;
    }

    static int howMany() {
        return rides;
    }
}
'''
    py, jv = python_class(PY), java_class(JV)
    assert differences(py, jv) == [], differences(py, jv)
    shown = box(jv)
    assert [line(m) for m in shown['attrs']] == ['+ rides : int', '+ MAX_COINS : int', '+ tune : String', '+ seconds : int', '+ left : int', '- coins : int']
    assert [m['static'] for m in shown['attrs']] == [True, True, False, False, False, False]
    assert [line(m) for m in shown['ops']] == ['+ Ride(tune : String, seconds : int)', '+ insertCoin() : void', '+ tick(passed : int) : void',
                                               '+ isRunning() : boolean', '# reset() : void', '+ howMany() : int']
    assert shown['ops'][-1]['static'] and not shown['ops'][0]['static']
    assert [line(m) for m in box(py)['ops']][:2] == ['+ Ride(tune, seconds)', '+ insertCoin()']
    # a difference is found: a sign, a static mark, a missing member, an attribute set too late
    assert differences(python_class(PY.replace('self.__coins', 'self.coins')), jv)
    assert differences(python_class(PY.replace('    @staticmethod\n    def how_many():', '    def how_many(self):')), jv)
    assert differences(py, java_class(JV.replace('    int left = 0;\n', '')))
    assert differences(python_class(PY.replace('        self.left = 0\n        self.__coins', '        self.__coins')), jv)
    # more than one class, a parent, an abstract class, an interface, a list, an array with a value in braces
    MANY = '''
import java.util.*;
interface Paid { int price(); }
abstract class Machine implements Paid {
    protected int coins = 0, plays = 0;
    private List<String> log = new ArrayList<>();
    int[] row = {1, 2, 3};
    String note = "a { brace; in a string";
    abstract void start();
    public int price() { return 1; }
}
class Claw extends Machine {
    Claw() { }
    void start() { plays++; }
}
'''
    m = java_class(MANY, 'Machine')
    assert m['abstract'] and m['interfaces'] == ['Paid'] and [a['name'] for a in m['attrs']] == ['coins', 'plays', 'log', 'row', 'note']
    assert [a['type'] for a in m['attrs']] == ['int', 'int', 'List<String>', 'int[]', 'String'] and m['attrs'][0]['sign'] == '#'
    assert [(o['name'], o['abstract'], o['returns']) for o in m['ops']] == [('start', True, 'void'), ('price', False, 'int')]
    c = java_class(MANY, 'Claw')
    assert c['parent'] == 'Machine' and [(o['name'], o['ctor']) for o in c['ops']] == [('Claw', True), ('start', False)]
    PYMANY = '''
from abc import ABC, abstractmethod
class Machine(ABC):
    def __init__(self):
        self._coins = 0
    @abstractmethod
    def start(self):
        pass
class Claw(Machine):
    def start(self):
        self._plays = 1
'''
    pm = python_class(PYMANY, 'Machine')
    assert pm['abstract'] and pm['ops'][1]['abstract'] and pm['attrs'][0]['sign'] == '#'
    assert python_class(PYMANY, 'Claw')['parent'] == 'Machine' and python_class(PYMANY, 'Claw')['late'] == ['plays']
    assert camel('insert_coin') == 'insertCoin' and camel('__prizes') == 'prizes' and camel('MAX_LEVEL') == 'MAX_LEVEL' and camel('left') == 'left'
    print('the checks pass')
