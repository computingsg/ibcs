"""Reads a printed class in Python or in Java and gives its design, so that a class box on a page says what the
printed code is. The pages of Blk B3 draw every class box from this data (typeset/uml.typ), and every data script
asserts that the Python and the Java of a class have the same members.

    design = python_class(text)            text: a string or the lines of a listing; name='Ride' picks one of several
    design = java_class(text)
    differences(python_design, java_design)   a list of sentences; empty when the two listings agree
    box(java_design)                          what the page draws: name, attributes and operations as lines
    line(member)                              '+ tune : String'

A listing of several classes (floor 02 of Blk B3 and after):
    designs = python_classes(text)         every class of the listing, in the order printed
    designs = java_classes(text)           every class and interface
    differences_all(python_designs, java_designs, java_only=('Paid',))   sentences; empty when the listings agree
    family(designs, 'Claw')                what Claw inherits, overrides, overloads and adds; whether it can be instantiated
    relations(java_designs)                inherits, implements, has (an attribute that holds objects of another class), uses
    links(java_designs, has={...})         the lines of the diagram, as class-diagram of typeset/uml.typ takes them
    rows(designs)                          the classes in rows, a parent above its children
    missing_override(java_designs)         sentences about @Override that is missing or stands on nothing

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

A design from python_classes or java_classes says more:
    'language'  'python' or 'java'            'kind'  'class' or 'interface'
    'makes'     the classes whose objects its code creates (new Claw(...), Claw(...)), in the order met
    'takes'     its attributes that are filled from a parameter (this.box = box, self.machines.append(m))
    'shadows'   Python only: [attribute, ancestor] where the class sets self.__x and an ancestor keeps its own __x.
                Python renames each to _Class__x, so they are two attributes, and a method of the subclass that
                reads self.__x before setting it stops with AttributeError.
    an operation of a Java design carries 'override': True when @Override stands above it
In such a list, 'late' leaves out an attribute that an ancestor in the same listing sets and the subclass can reach
(one or no leading underscore): the subclass changes it and does not create it.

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
def python_class(text, name=None, rich=False):
    tree = ast.parse(_text(text))
    cls = _pick([n for n in tree.body if isinstance(n, ast.ClassDef)], name, 'Python')
    bases = [b.id if isinstance(b, ast.Name) else ast.unparse(b) for b in cls.bases]
    parents = [b for b in bases if b != 'ABC']
    attrs, ops, late, late_signs = [], [], [], []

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
                    late_signs.append(sign_of(attr))
        if method.name.startswith('__') and method.name.endswith('__') and method.name != '__init__':
            continue
        ctor = method.name == '__init__'
        ops.append({'name': cls.name if ctor else camel(method.name), 'ctor': ctor, 'params': [[camel(p), None] for p in params],
                    'returns': None, 'sign': '+' if ctor else sign_of(method.name), 'static': static,
                    'abstract': 'abstractmethod' in marks})
    design = {'name': cls.name, 'parent': parents[0] if parents else None, 'interfaces': parents[1:], 'abstract': 'ABC' in bases,
              'late': late, 'attrs': attrs, 'ops': ops}
    if rich:
        def on_self(node):
            return isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name) and node.value.id == 'self'

        makes, takes = [], []
        for node in ast.walk(cls):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id[:1].isupper() and node.func.id not in makes:
                makes.append(node.func.id)
        for method in methods:
            params = {a.arg for a in method.args.args} - {'self'}
            for node in ast.walk(method):
                if isinstance(node, ast.Assign) and isinstance(node.value, ast.Name) and node.value.id in params:
                    takes += [camel(t.attr) for t in node.targets if on_self(t)]
                if (isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr in ('append', 'add', 'insert', 'extend')
                        and on_self(node.func.value) and any(isinstance(a, ast.Name) and a.id in params for a in node.args)):
                    takes.append(camel(node.func.value.attr))
        own_names = [a['name'] for a in attrs]
        design.update(language='python', kind='class', makes=makes, late_signs=late_signs, shadows=[],
                      takes=[n for n in own_names if n in takes] + [n for n in dict.fromkeys(takes) if n not in own_names])
    return design


def python_classes(text):
    """Every class of a Python listing, in the order printed, each with what a design of a listing adds (see the head of this file)."""
    tree = ast.parse(_text(text))
    designs = [python_class(text, n.name, rich=True) for n in tree.body if isinstance(n, ast.ClassDef)]
    by = {d['name']: d for d in designs}
    for d in designs:
        reach, private = {}, {}
        for anc in ancestors(designs, d['name']):
            for a in by[anc]['attrs']:
                (private if a['sign'] == '-' else reach).setdefault(a['name'], anc)
        late, shadows = [], []
        for name, sign in zip(d['late'], d.pop('late_signs')):
            if sign != '-' and name in reach:
                continue                                  # the ancestor made it, and the subclass changes it
            if sign == '-' and name in private:
                shadows.append([name, private[name]])
            late.append(name)
        for a in d['attrs']:
            if a['sign'] == '-' and a['name'] in private and [a['name'], private[a['name']]] not in shadows:
                shadows.append([a['name'], private[a['name']]])
        d['late'], d['shadows'] = late, shadows
    return designs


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


def java_class(text, name=None, rich=False):
    cls = _pick(_java_classes(text), name, 'Java')
    attrs, ops = [], []
    for kind, piece in _members(cls['body']):
        override = bool(re.search(r'@Override\b', piece))
        piece = ' '.join(re.sub(r'@\w+', ' ', piece).split())          # @Override stands above a method and is not part of it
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
        if rich:
            ops[-1]['override'] = override
    design = {'name': cls['name'], 'parent': cls['parent'], 'interfaces': cls['interfaces'], 'abstract': cls['abstract'],
              'late': [], 'attrs': attrs, 'ops': ops}
    if rich:
        makes = list(dict.fromkeys(re.findall(r'\bnew\s+(\w+)\s*[(<\[]', cls['body'])))
        takes = []
        for o in ops:
            for param, _ in o['params']:
                q = re.escape(param)
                for m in re.finditer(r'(\w[\w<>\[\], ]*\s+)?(?:this\.)?\b(\w+)\s*=\s*' + q + r'\s*;', cls['body']):
                    if not m.group(1) or m.group(1).strip() in ('return', 'else'):      # int total = n; declares a local name
                        takes.append(m.group(2))
                takes += [m.group(1) for m in re.finditer(r'(?:this\.)?\b(\w+)\.(?:add|put|push|offer)\(\s*(?:[^(),]+,\s*)?' + q + r'\s*\)', cls['body'])]
        own_names = [a['name'] for a in attrs]
        design.update(language='java', kind=cls['kind'], makes=makes,
                      takes=[n for n in own_names if n in takes] + [n for n in dict.fromkeys(takes) if n not in own_names])
    return design


def java_classes(text):
    """Every class and interface of a Java listing, in the order printed, each with what a design of a listing adds (see the head of this file)."""
    return [java_class(text, c['name'], rich=True) for c in _java_classes(text)]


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
    if python['abstract'] != java['abstract']:
        said.append(f"the class is {'abstract' if python['abstract'] else 'not abstract'} in Python (its base is ABC, or not) and "
                    f"{'abstract' if java['abstract'] else 'not abstract'} in Java")
    b_py, b_jv = [o['name'] for o in python['ops'] if o['abstract']], [o['name'] for o in java['ops'] if o['abstract']]
    if b_py != b_jv and java.get('kind') != 'interface':
        said.append(f"the abstract operations differ: Python {b_py} (@abstractmethod), Java {b_jv}")
    return said


def box(design):
    """What a page draws for a class: every member as a sign, a text and whether it is static (underlined)."""
    def attr(a):
        return {'sign': a['sign'], 'text': a['name'] + (' : ' + a['type'] if a['type'] else ''), 'static': a['static']}

    def op(o):
        inside = ', '.join(p[0] + (' : ' + p[1] if p[1] else '') for p in o['params'])
        drawn = {'sign': o['sign'], 'text': o['name'] + '(' + inside + ')' + (' : ' + o['returns'] if o['returns'] else ''), 'static': o['static']}
        if o['abstract'] and design.get('kind') != 'interface':
            drawn['abstract'] = True                      # the page slants it and writes {abstract} after it
        return drawn

    drawn = {'name': design['name'], 'abstract': design['abstract'], 'attrs': [attr(a) for a in design['attrs']], 'ops': [op(o) for o in design['ops']]}
    if design.get('kind') == 'interface':
        drawn['keyword'] = 'interface'                    # the page writes «interface» above the name
    return drawn


def line(member):
    return member['sign'] + ' ' + member['text']


def name_only(name, abstract=False):
    """A box with its name only, for a class whose members a diagram leaves out. `bare` tells the kit to draw no
    other part: UML lets a diagram do so, and the box then says nothing about the members of the class."""
    return {'name': name, 'abstract': abstract, 'attrs': [], 'ops': [], 'bare': True}


# ---------- several classes of one listing ----------
def ancestors(designs, name):
    """The parents of a class, nearest first, as far as the listing prints them: ['Machine'] for Claw."""
    by, chain = {d['name']: d for d in designs}, []
    parent = by[name]['parent']
    while parent in by and parent not in chain:
        chain.append(parent)
        parent = by[parent]['parent']
    return chain


def family(designs, name):
    """What a class gets from its ancestors in the same listing, and what it changes. Every entry is [owner, member].
        chain            the class and its ancestors, nearest first
        inherits         {'attrs', 'ops'}: members of ancestors that its own code can name (public or protected)
        hidden           {'attrs', 'ops'}: private members of ancestors. An object of the class has the attribute,
                         and the code of the class cannot name it: it goes through an operation of the ancestor
        overrides        its operations that replace an ancestor's: [owner, operation]
        overloads        Java only: its operations with the name of another operation it has or inherits and other
                         parameters. Python keeps one operation for a name, so there the later one replaces
        adds             {'attrs', 'ops'}: members of its own that no ancestor has (its constructor is not listed)
        abstract_left    abstract operations of ancestors that it does not override
        can_instantiate  whether Class(...) or new Class(...) gives an object.
                         Java: not for an abstract class or an interface. Python: not when ABC is a base somewhere up
                         the chain and an abstract operation is left; ABC with nothing abstract left can be instantiated,
                         and @abstractmethod without ABC stops nothing.
        must_be_abstract Java only: the class leaves an abstract operation and is not declared abstract, so javac refuses it
    Constructors are not inherited in either language: Python runs the parent's __init__ only when the subclass has
    none of its own or calls super().__init__(...), and Java always runs a parent's constructor first."""
    by = {d['name']: d for d in designs}
    me, chain = by[name], ancestors(designs, name)
    python = me.get('language') == 'python'

    def same(o, p):
        return o['name'] == p['name'] and (python or [kind for _, kind in o['params']] == [kind for _, kind in p['params']])

    own_ops = [o for o in me['ops'] if not o['ctor']]
    seen_ops, seen_attrs = list(own_ops), {a['name'] for a in me['attrs']}
    out = {'chain': [name] + chain, 'inherits': {'attrs': [], 'ops': []}, 'hidden': {'attrs': [], 'ops': []}, 'overrides': [],
           'overloads': [], 'adds': {'attrs': [], 'ops': []}, 'abstract_left': []}
    names_up = set()
    for anc in chain:
        for a in by[anc]['attrs']:
            if a['name'] not in seen_attrs:
                seen_attrs.add(a['name'])
                out['hidden' if a['sign'] == '-' else 'inherits']['attrs'].append([anc, a['name']])
        for p in by[anc]['ops']:
            if p['ctor']:
                continue
            names_up.add(p['name'])
            match = [o for o in seen_ops if same(o, p)]
            if match:
                if any(o is m for o in own_ops for m in match) and not any(e[1] == p['name'] for e in out['overrides']):
                    out['overrides'].append([anc, p['name']])
                continue
            seen_ops.append(p)
            if p['abstract']:
                out['abstract_left'].append([anc, p['name']])
            else:
                out['hidden' if p['sign'] == '-' else 'inherits']['ops'].append([anc, p['name']])
    overridden = {e[1] for e in out['overrides']}
    for i, o in enumerate(own_ops):
        twin = any(o['name'] == q['name'] for j, q in enumerate(own_ops) if j != i)
        if not python and o['name'] not in overridden and (o['name'] in names_up or twin):
            out['overloads'].append([name, o['name']])
        elif o['name'] not in overridden and o['name'] not in [e[1] for e in out['adds']['ops']]:
            out['adds']['ops'].append([name, o['name']])
    up = {a['name'] for anc in chain for a in by[anc]['attrs']}
    out['adds']['attrs'] = [[name, a['name']] for a in me['attrs'] if a['name'] not in up]
    abstract_here = [o['name'] for o in own_ops if o['abstract']] or out['abstract_left']
    if python:
        abc = me['abstract'] or any(by[anc]['abstract'] for anc in chain)
        out['can_instantiate'] = not (abc and abstract_here)
    else:
        out['can_instantiate'] = not me['abstract'] and me.get('kind') != 'interface'
        out['must_be_abstract'] = bool(abstract_here) and not me['abstract'] and me.get('kind') != 'interface'
    return out


def relations(java_designs):
    """The relations between the classes of one Java listing that their headers and members show.
        {'kind': 'inherits', 'from': 'Claw', 'to': 'Machine'}
        {'kind': 'implements', 'from': 'Machine', 'to': 'Paid'}
        {'kind': 'has', 'from': 'Row', 'to': 'Machine', 'attr': 'machines', 'many': True, 'made_inside': False,
         'handed_in': True, 'reads_as': 'aggregation'}
        {'kind': 'uses', 'from': 'Technician', 'to': 'Claw', 'op': 'service'}      a parameter or a result, and no attribute
    'has' comes from the type of an attribute: Machine, Machine[], ArrayList<Machine>. 'many' is true for an array or a
    collection. 'made_inside': the code of the whole creates the part (new Part(...), or a subclass of Part).
    'handed_in': the attribute is filled from a parameter. 'reads_as' is what the code suggests and no more:
    made inside and never handed in reads as composition, handed in and not made inside as aggregation, else 'either'.
    Neither language enforces the difference: a part lives on for as long as any name still refers to it."""
    names = [d['name'] for d in java_designs]
    by = {d['name']: d for d in java_designs}
    below = {n: [d['name'] for d in java_designs if n in ancestors(java_designs, d['name'])] for n in names}
    found = []
    for d in java_designs:
        if d['parent'] in names:
            found.append({'kind': 'inherits', 'from': d['name'], 'to': d['parent']})
        found += [{'kind': 'implements', 'from': d['name'], 'to': i} for i in d['interfaces'] if i in names]
        held = []
        for a in d['attrs']:
            for other in names:
                if re.search(r'\b' + other + r'\b', a['type'] or ''):
                    made = any(c in d.get('makes', []) for c in [other] + below[other])
                    handed = a['name'] in d.get('takes', [])
                    held.append(other)
                    found.append({'kind': 'has', 'from': d['name'], 'to': other, 'attr': a['name'], 'many': '[' in a['type'] or '<' in a['type'],
                                  'made_inside': made, 'handed_in': handed,
                                  'reads_as': 'composition' if made and not handed else 'aggregation' if handed and not made else 'either'})
        for o in d['ops']:
            for kind in [k for _, k in o['params']] + [o['returns']]:
                for other in names:
                    if other != d['name'] and other not in held and re.search(r'\b' + other + r'\b', kind or '') \
                            and not any(f['kind'] == 'uses' and f['from'] == d['name'] and f['to'] == other for f in found):
                        found.append({'kind': 'uses', 'from': d['name'], 'to': other, 'op': o['name']})
    return found


def links(java_designs, has=None, uses=False):
    """The lines of a class diagram, as class-diagram of typeset/uml.typ takes them.
    `has` says how each 'has' relation is drawn, by (whole, attribute):
        {('Row', 'machines'): {'kind': 'aggregation', 'mult': ['1', '0..*'], 'label': 'holds'}}
    A 'has' relation that is not named is drawn as a plain association. `uses` adds the dashed lines. A class that
    holds an object of itself (a singleton) gets no line: `relations` still reports it."""
    lines = []
    for r in relations(java_designs):
        if r['kind'] in ('inherits', 'implements'):
            lines.append({'kind': r['kind'], 'from': r['from'], 'to': r['to']})
        elif r['kind'] == 'has' and r['from'] == r['to']:
            continue                                      # a class that holds an object of itself: the mark of a singleton
        elif r['kind'] == 'has':
            lines.append({'kind': 'association', 'from': r['from'], 'to': r['to'], **(has or {}).get((r['from'], r['attr']), {})})
        elif uses:
            lines.append({'kind': 'uses', 'from': r['from'], 'to': r['to']})
    return lines


def rows(designs):
    """The classes in rows for a diagram: a class without a parent in the listing in the first row, its children under it."""
    depth = {d['name']: len(ancestors(designs, d['name'])) for d in designs}
    return [[n for n, k in depth.items() if k == level] for level in range(max(depth.values()) + 1)]


def missing_override(java_designs):
    """Sentences about @Override in a Java listing: an operation that replaces an ancestor's without it, or one that
    carries it and replaces nothing (javac refuses the second)."""
    said = []
    for d in java_designs:
        replaced = {e[1] for e in family(java_designs, d['name'])['overrides']}
        promised = {o['name'] for i in d['interfaces'] for x in java_designs if x['name'] == i for o in x['ops']}
        for o in d['ops']:
            if o['ctor']:
                continue
            if o['name'] in replaced | promised and not o.get('override'):
                said.append(f"{d['name']}.{o['name']} replaces an operation from above and has no @Override")
            if o.get('override') and o['name'] not in replaced | promised:
                said.append(f"{d['name']}.{o['name']} has @Override and replaces nothing that the listing prints")
    return said


def differences_all(python, java, java_only=()):
    """Sentences that say where a listing of several classes is not the same design in Python and in Java.
    `java_only` names what Java prints and Python does not need, such as an interface that Python replaces by duck typing.
    Compared: the classes and their order, every pair with `differences`, what each class inherits, overrides, adds and
    leaves abstract, whether it can be instantiated, and how each attribute that holds another class is filled."""
    twins = [d for d in java if d['name'] not in java_only]
    if [d['name'] for d in python] != [d['name'] for d in twins]:
        return [f"the classes differ: Python prints {[d['name'] for d in python]}, Java prints {[d['name'] for d in twins]}"]
    said = []
    for p, j in zip(python, twins):
        said += [p['name'] + ': ' + s for s in differences(p, j)]
        if p['interfaces'] != [i for i in j['interfaces'] if i not in java_only]:
            said.append(f"{p['name']}: the other bases differ: Python {p['interfaces']}, Java {j['interfaces']}")
        fp, fj = family(python, p['name']), family(java, j['name'])
        for key in ('chain', 'inherits', 'hidden', 'overrides', 'adds', 'abstract_left', 'can_instantiate'):
            if fp[key] != fj[key]:
                said.append(f"{p['name']}: {key} differs: Python {fp[key]}, Java {fj[key]}")
        if fj['overloads']:
            said.append(f"{p['name']}: Java overloads {[e[1] for e in fj['overloads']]}, which Python cannot print as the same members")
        if p['shadows']:
            said.append(f"{p['name']}: Python keeps its own {[e[0] for e in p['shadows']]} beside the private one of {p['shadows'][0][1]} (name mangling)")
    by_python = {d['name']: d for d in python}
    for r in relations(java):
        if r['kind'] == 'has' and r['from'] in by_python:
            whole = by_python[r['from']]
            if r['attr'] not in [a['name'] for a in whole['attrs']]:
                continue                                  # `differences` has said that the attribute is missing
            below = [d['name'] for d in python if r['to'] in ancestors(python, d['name'])]
            made = any(c in whole['makes'] for c in [r['to']] + below)
            handed = r['attr'] in whole['takes']
            if (made, handed) != (r['made_inside'], r['handed_in']):
                said.append(f"{r['from']}.{r['attr']}: Java makes it inside {r['made_inside']} and takes it from a parameter {r['handed_in']}; "
                            f"Python {made} and {handed}")
    return said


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
    # ---- a listing of several classes
    FAMILY_PY = """
from abc import ABC, abstractmethod
class Machine(ABC):
    def __init__(self, label):
        self.__label = label
        self.__coins = 0
        self.__box = CoinBox()
    def insert_coin(self):
        self.__coins += 1
    @abstractmethod
    def press(self):
        pass
    def get_coins(self):
        return self.__coins
class Claw(Machine):
    def __init__(self, label, prizes):
        super().__init__(label)
        self.__prizes = prizes
    def press(self):
        self.__prizes -= 1
        return "prize"
class CoinBox:
    def __init__(self):
        self.__coins = 0
class Row:
    def __init__(self):
        self.__machines = []
    def add(self, machine):
        self.__machines.append(machine)
"""
    FAMILY_JV = """
import java.util.ArrayList;
interface Paid { int price(); }
abstract class Machine {
    private String label;
    private int coins = 0;
    private CoinBox box = new CoinBox();
    public Machine(String label) { this.label = label; }
    public void insertCoin() { coins++; }
    public abstract String press();
    public int getCoins() { return coins; }
}
class Claw extends Machine {
    private int prizes;
    public Claw(String label, int prizes) { super(label); this.prizes = prizes; }
    @Override
    public String press() { prizes--; return "prize"; }
}
class CoinBox {
    private int coins = 0;
    public CoinBox() { }
}
class Row {
    private ArrayList<Machine> machines = new ArrayList<>();
    public Row() { }
    public void add(Machine machine) { machines.add(machine); }
}
"""
    fp, fj = python_classes(FAMILY_PY), java_classes(FAMILY_JV)
    assert [d['name'] for d in fj] == ['Paid', 'Machine', 'Claw', 'CoinBox', 'Row'] and fj[0]['kind'] == 'interface'
    assert differences_all(fp, fj, java_only=('Paid',)) == [], differences_all(fp, fj, java_only=('Paid',))
    assert differences_all(fp, fj)[0].startswith('the classes differ')
    assert ancestors(fj, 'Claw') == ['Machine'] and rows(fp) == [['Machine', 'CoinBox', 'Row'], ['Claw']]
    got = family(fj, 'Claw')
    assert got['overrides'] == [['Machine', 'press']] and got['inherits'] == {'attrs': [], 'ops': [['Machine', 'insertCoin'], ['Machine', 'getCoins']]}
    assert got['hidden']['attrs'] == [['Machine', 'label'], ['Machine', 'coins'], ['Machine', 'box']] and got['adds']['attrs'] == [['Claw', 'prizes']]
    assert got['can_instantiate'] and not got['must_be_abstract'] and got == {**family(fp, 'Claw'), 'must_be_abstract': False}
    assert not family(fp, 'Machine')['can_instantiate'] and not family(fj, 'Machine')['can_instantiate'] and not family(fj, 'Paid')['can_instantiate']
    assert [o.get('override') for o in fj[2]['ops']] == [False, True] and missing_override(fj) == []
    assert missing_override(java_classes(FAMILY_JV.replace('    @Override\n', ''))) == ['Claw.press replaces an operation from above and has no @Override']
    assert missing_override(java_classes(FAMILY_JV.replace('public String press() { prizes--;', 'public String pres() { prizes--;'))) == [
        'Claw.pres has @Override and replaces nothing that the listing prints']
    # a child that does not say how to press: Python refuses the object, Java refuses the class
    no_press_py = python_classes(FAMILY_PY.replace('    def press(self):\n        self.__prizes -= 1\n        return "prize"\n', ''))
    no_press_jv = java_classes(FAMILY_JV.replace('    @Override\n    public String press() { prizes--; return "prize"; }\n', ''))
    assert family(no_press_py, 'Claw')['abstract_left'] == [['Machine', 'press']] and not family(no_press_py, 'Claw')['can_instantiate']
    assert family(no_press_jv, 'Claw')['must_be_abstract']
    # @abstractmethod without ABC stops nothing, and ABC with nothing abstract can be instantiated: Java differs on both
    loose = python_classes(FAMILY_PY.replace('class Machine(ABC):', 'class Machine:'))
    assert family(loose, 'Machine')['can_instantiate'] and any('not abstract in Python' in x for x in differences_all(loose, fj, java_only=('Paid',)))
    empty = python_classes(FAMILY_PY.replace('    @abstractmethod\n', ''))
    assert family(empty, 'Machine')['can_instantiate'] and any('abstract operations differ' in x for x in differences_all(empty, fj, java_only=('Paid',)))
    # a child that names the private attribute of its parent: Python keeps a second attribute (and stops when it reads it first)
    own = python_classes(FAMILY_PY.replace('        return "prize"\n', '        self.__coins += 1\n        return "prize"\n'))
    assert own[1]['late'] == ['coins'] and own[1]['shadows'] == [['coins', 'Machine']] and any('outside __init__' in x for x in differences_all(own, fj, java_only=('Paid',)))
    # a child that changes a protected attribute of its parent does not create it
    shared = python_classes(FAMILY_PY.replace('self.__coins', 'self._coins').replace('        return "prize"\n', '        self._coins += 1\n        return "prize"\n'))
    assert shared[1]['late'] == [] and shared[0]['attrs'][1]['sign'] == '#' and family(shared, 'Claw')['inherits']['attrs'] == [['Machine', 'coins']]
    # overloading is Java's: two operations of one name with other parameters
    more_jv = java_classes(FAMILY_JV.replace('    public void insertCoin() { coins++; }', '    public void insertCoin() { coins++; }\n    public void insertCoin(int n) { coins += n; }'))
    assert family(more_jv, 'Machine')['overloads'] == [['Machine', 'insertCoin'], ['Machine', 'insertCoin']] and any('overloads' in x for x in differences_all(fp, more_jv, java_only=('Paid',)))
    # what an attribute holds, and where it comes from
    held = [r for r in relations(fj) if r['kind'] == 'has']
    assert [(r['from'], r['to'], r['attr'], r['many'], r['made_inside'], r['handed_in'], r['reads_as']) for r in held] == [
        ('Machine', 'CoinBox', 'box', False, True, False, 'composition'), ('Row', 'Machine', 'machines', True, False, True, 'aggregation')]
    assert fp[0]['makes'] == ['CoinBox'] and fp[3]['takes'] == ['machines'] and fj[1]['makes'] == ['CoinBox'] and fj[4]['takes'] == ['machines']
    handed = python_classes(FAMILY_PY.replace('    def __init__(self, label):\n        self.__label = label\n        self.__coins = 0\n        self.__box = CoinBox()',
                                              '    def __init__(self, label, box):\n        self.__label = label\n        self.__coins = 0\n        self.__box = box'))
    assert any(x.startswith('Machine.box: Java makes it inside True') for x in differences_all(handed, fj, java_only=('Paid',)))
    assert links(fj, has={('Row', 'machines'): {'kind': 'aggregation', 'mult': ['1', '0..*']}}, uses=True) == [
        {'kind': 'association', 'from': 'Machine', 'to': 'CoinBox'}, {'kind': 'inherits', 'from': 'Claw', 'to': 'Machine'},
        {'kind': 'aggregation', 'from': 'Row', 'to': 'Machine', 'mult': ['1', '0..*']}]
    # what the page draws: an interface carries its keyword, an abstract operation its mark, and nothing else changes
    assert box(fj[0]) == {'name': 'Paid', 'abstract': False, 'attrs': [], 'ops': [{'sign': '+', 'text': 'price() : int', 'static': False}], 'keyword': 'interface'}
    assert box(fj[1])['abstract'] and [m.get('abstract', False) for m in box(fj[1])['ops']] == [False, False, True, False]
    assert 'keyword' not in box(jv) and all('abstract' not in m for m in box(jv)['ops']) and 'language' not in jv and 'override' not in jv['ops'][0]
    print('the checks pass')
