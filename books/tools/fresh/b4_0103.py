"""The answers to the fresh questions of unit B4.1.3 (site/fresh/b4-0103.js), worked out again from the printed classes.

Nothing here reads the script. Each function gets the spec of a question, builds the lists with code/line_lists.py, runs the
printed methods (or the lines that the question shows) and returns what each blank holds, in the order of the blanks (see
tools/fresh_answers.py)."""
import ast
import contextlib
import functools
import io
import itertools
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import line_lists as LL   # noqa: E402


def as_python(line):
    """A line of Java, written as the line of Python that says the same. A closing brace alone gives nothing."""
    x = line.strip()
    x = re.sub(r'^System\.out\.println\((.*)\);$', r'print(\1);', x)
    x = re.sub(r'^(?:Node|String|void) (?=\w)', '', x)
    x = re.sub(r'^(?:while|if) \((.*)\) \{$', lambda m: x.split(' ')[0] + ' ' + m.group(1) + ':', x)
    x = {'} else {': 'else:', '}': ''}.get(x, x)
    x = x.replace('null', 'None').replace('!=', 'is not').replace('== ', 'is ')
    x = re.sub(r'(?<![\w.])(head|tail)\b', r'self.\1', x)
    return x.rstrip(';')


def same_lines(py, java):
    """The two listings of a question say the same, line by line of what they do."""
    mine = [x.strip() for x in py]
    theirs = [y for y in (as_python(x) for x in java) if y]
    return mine == theirs


def data(node):
    return 'None' if node is None else node.data


def from_head(line, most=40):
    """What a walk along `next` prints, once round in a ring."""
    out, here = [], line.head
    while here is not None and len(out) < most:
        out.append(here.data)
        here = here.next
        if here is line.head:
            break
    return out


# ---------- question 1: an insert, line by line ----------
METHOD = {'singly': ('Singly', 'insert_singly', 'insert_after'), 'doubly': ('Doubly', 'insert_doubly', 'insert_after'), 'ring': ('Ring', 'add_end', 'add_end')}


def run(spec, rows=None):
    """One call of the method on a new list, with other lines in its place if there are any: what it gives back, the list and its nodes."""
    kind, name, call = METHOD[spec['what']]
    _, line, nodes = LL.make(kind, spec['old'], lines={name: rows} if rows else None)
    args = [spec['add']] if spec['what'] == 'ring' else [nodes[spec['old'].index(spec['before'])], spec['add']]
    return getattr(line, call)(*args), line, nodes


def until(spec, text):
    """Runs the printed method as far as one of its lines, and with it. None if this line never runs."""
    rows = list(LL.PY[METHOD[spec['what']][1]])
    at = [i for i, x in enumerate(rows) if x.strip() == text][-1]
    pad = rows[at][:len(rows[at]) - len(rows[at].lstrip())]
    held, line, nodes = run(spec, rows[:at + 1] + [pad + 'return locals()'] + rows[at + 1:])
    return (held, line) if held else None


def line_sets(spec, text):
    """The reference on the left of the sign = of one line, and what it holds just after the line."""
    held, line = until(spec, text)
    target = ast.parse(text).body[0].targets[0]
    owner = eval(ast.unparse(target.value), {}, held)
    return [target.attr + ' of ' + ('the list' if owner is line else owner.data), data(getattr(owner, target.attr))]


def lines(spec):
    _, line = until(spec, spec['stop'])
    out = [', '.join(from_head(line))]
    for text in spec['ask']:
        out += line_sets(spec, text)
    if spec['what'] == 'doubly':
        (ran,) = [x for x in ('self.tail = node', 'after.prev = node') if until(spec, x)]
        out += [ran, line_sets(spec, ran)[0]]
    if spec['what'] == 'singly':
        rows = list(LL.PY['insert_singly'])
        rows[-2:] = reversed(rows[-2:])
        _, line, nodes = run(spec, rows)
        new = nodes[spec['old'].index(spec['before'])].next
        out += [data(new.next), sum(node not in LL.reach(line) for node in nodes)]
    kind, name, call = METHOD[spec['what']]
    _, line, nodes = LL.make(kind, spec['old'])
    args = [spec['add']] if spec['what'] == 'ring' else [nodes[spec['old'].index(spec['before'])], spec['add']]
    return out + [len(LL.different(line, nodes, lambda: getattr(line, call)(*args)))]


# ---------- question 2: what one node can reach ----------
def arrows_of(picture):
    """The arrows between the nodes of a picture, as (from, to) by name: a row says how its nodes are joined, and boxes have arrows."""
    if 'values' in picture:
        v = picture['values']
        on = [(v[i], v[i + 1]) for i in range(len(v) - 1)] + ([(v[-1], v[0])] if picture['ring'] else [])
        return v, set(on + ([(b, a) for a, b in on] if picture['double'] else []))
    name = {b['id']: b['holds'] for b in picture['boxes'] if b['kind'] == 'node'}
    row = [b['holds'] for b in sorted(picture['boxes'], key=lambda b: b['x']) if b['kind'] == 'node']
    return row, {(name[a['from']], name[a['to']]) for a in picture['arrows'] if a['from'] in name and a['to'] in name}


def fewest(arrows, start, goal):
    """The number of arrows on the shortest way, found ring by ring of what can be reached. None if there is no way."""
    seen, edge, n = {start}, {start}, 0
    while edge:
        if goal in edge:
            return n
        edge = {b for a, b in arrows if a in edge} - seen
        seen |= edge
        n += 1
    return None


def before(spec):
    out = []
    for picture, said in zip(spec['shown'], spec['lists'], strict=True):
        row, arrows = arrows_of(picture)
        assert row == spec['names']
        goes_round, goes_back = (row[-1], row[0]) in arrows, (row[1], row[0]) in arrows
        kind = ('ring, ' if goes_round else '') + ('doubly' if goes_back else 'singly') + ' linked'
        assert kind == said
        n = fewest(arrows, spec['from'], spec['to'])
        out += [kind, 'no way' if n is None else str(n)]
    assert sorted(x for x in spec['lists'] if 'ring' not in x) == ['doubly linked', 'singly linked']
    _, was, nodes = LL.make('Doubly', spec['names'])
    _, now, others = LL.make('Doubly', [x for x in spec['names'] if x != spec['from']])
    before, after = ({key: data(node) for key, node in LL.references(line, row).items()} for line, row in ((was, nodes), (now, others)))
    new = {ref: (who, after[who, ref]) for who, ref in after if after[who, ref] != before[who, ref]}
    assert sorted(new) == ['next', 'prev'] and sum(after[k] != before[k] for k in after) == 2
    return out + [*new['next'], *new['prev']]


# ---------- question 3: the gecko's insert ----------
def printed_by(call):
    """What a walk prints, as a list. A walk that does not end stops the check."""
    out = []

    class Out(io.StringIO):
        def write(self, text):
            out.extend(text.split())
            assert len(out) < 60, 'a walk without an end'
            return len(text)
    with contextlib.redirect_stdout(Out()):
        call()
    return out


def whole(line, want):
    """A doubly linked list is right when both of its ends and all of its references are."""
    nodes = LL.reach(line)
    return [x.data for x in nodes] == want and line.tail is nodes[-1] and all(x.prev is y for x, y in zip(nodes, [None] + nodes[:-1]))


@functools.lru_cache(maxsize=None)
def mends(at):
    """Every line `a = b` of names, `next` and `prev` that makes the method right for each list and each place, in the place of line `at`."""
    roots = ['node', 'before', 'after', 'self.head', 'self.tail']
    ways = [x + y for x in roots for y in ('', '.next', '.prev', '.next.next', '.next.prev', '.prev.next', '.prev.prev')]
    rows, good = list(LL.PY['insert_doubly']), []
    pad = rows[at][:len(rows[at]) - len(rows[at].lstrip())]
    for left, right in itertools.product(ways, ways + ['None']):
        if left == right or left in ('self.head', 'before', 'node'):
            continue
        names = LL.python_names(LL.python_program('Doubly', lines={'insert_doubly': rows[:at] + [pad + left + ' = ' + right] + rows[at + 1:]}))
        fine = True
        for n in (4, 1, 2, 3):
            for place in range(n):
                nodes = [names['Node'](str(i)) for i in range(n)]
                LL.link(nodes, 'Doubly')
                line = names['Doubly']()
                line.head, line.tail = nodes[0], nodes[-1]
                try:
                    line.insert_after(nodes[place], 'new')
                except (AttributeError, NameError):
                    fine = False
                want = [str(i) for i in range(n)]
                want.insert(place + 1, 'new')
                if not fine or not whole(line, want):
                    fine = False
                    break
            if not fine:
                break
        if fine:
            good.append(left + ' = ' + right)
    return good


def typed(python, at):
    """The same line in both languages. In Java the line that names `after` for the first time gives its type, and `this.` is free."""
    out = [python]
    for head in ('', 'this.'):
        java = python.replace('self.', head)
        out += [('Node ' if python.startswith('after =') else '') + java + end for end in (';', '')]
    return out


def gecko(spec):
    rows = list(LL.PY['insert_doubly'])
    (at,) = [i for i, (a, b) in enumerate(zip(rows, spec['py'], strict=True)) if a != b]
    other = [i for i, (a, b) in enumerate(zip(LL.JV['insert_doubly'], spec['java'], strict=True)) if a != b]
    assert len(other) == 1 and as_python(spec['java'][other[0]]) == spec['py'][at].strip() and as_python(LL.JV['insert_doubly'][other[0]]) == rows[at].strip()
    place = spec['old'].index(spec['before'])
    lists = []
    for lines_now in (None, spec['py']):
        _, line, nodes = LL.make('Doubly', spec['old'], 'walk', 'walk_back', lines={'insert_doubly': lines_now} if lines_now else None)
        made = []
        node_class = type(nodes[0])
        line.insert_after.__func__.__globals__['Node'] = lambda d: made.append(node_class(d)) or made[-1]
        line.insert_after(nodes[place], spec['add'])
        lists.append((line, nodes + made))
    (right, all_right), (wrong, all_wrong) = lists
    held = [{key: data(node) for key, node in LL.references(line, nodes).items()} for line, nodes in lists]
    want = spec['old'][:place + 1] + [spec['add']] + spec['old'][place + 1:]
    assert whole(right, want) and printed_by(right.walk) == want
    forms = [x for f in mends(at) for x in typed(f, at)]
    return [printed_by(wrong.walk), printed_by(wrong.walk_back), sum(held[0][k] != held[1][k] for k in held[0]), {'text': sorted(set(forms)), 'code': True}]


# ---------- question 6: the ends of the list ----------
def ring(spec):
    """The picture before and the picture after, each built by hand, and a comparison of every reference."""
    names, line, nodes = LL.make('Doubly' if spec['both'] else 'Shop', spec['old'] + spec['more'])
    old, more = nodes[:len(spec['old'])], nodes[len(spec['old']):]

    def join(row, closed):
        for i, node in enumerate(row):
            node.next = row[i + 1] if i + 1 < len(row) else row[0] if closed else None
            node.prev = (row[i - 1] if i or closed else None) if spec['both'] else None

    def refs():
        return dict(LL.references(line, nodes))
    join(old, spec['what'] != 'close')
    line.head, line.tail = old[0], old[-1]
    if spec['what'] == 'join':
        join(more, True)
    else:
        join([], False)
        for node in more:
            node.next = node.prev = None
    was = refs()
    if spec['what'] == 'cut':
        a, b = (next(x for x in nodes if x.data == name) for name in spec['cut'])
        assert a.next is b
        i = nodes.index(b)
        row = nodes[i:] + nodes[:i]
        join(row, False)
        line.head, line.tail = b, a
        asked = [a.next, (nodes[-1] if a is not nodes[-1] else b).next]
    else:
        row = nodes
        join(row, True)
        line.tail = nodes[-1]
        asked = [nodes[-1].next, nodes[0].prev] if spec['both'] else [old[-1].next, nodes[-1].next]
    now = refs()
    here = next(x for x in nodes if x.data == spec['from'])
    for _ in range(spec['hops']):
        here = here.next
    return [data(asked[0]), data(asked[1]), sum(now[k] is not was[k] for k in now), data(here)]


# ---------- question 7: the test of the loop ----------
def printed_lines(rows, test, names, most=150):
    """Runs the loop that the question shows, with a test in its gap, on a right ring. None if it does not end."""
    _, line, _ = LL.make('Ring', names)
    out = []

    class Endless(Exception):
        pass

    def show(x):
        out.append(x)
        if len(out) > most:
            raise Endless
    text = '\n'.join(rows)
    assert text.count('______') == 1
    try:
        exec(text.replace('______', test), {'self': line, 'print': show})
    except Endless:
        return None
    return out


def stop(spec):
    assert same_lines(spec['py'], spec['java'])
    did = []
    tests = [[x.strip('`') for x in pair] for pair in spec['tests']]
    for py, java in tests:
        assert as_python(java) == py
        did.append(printed_lines(spec['py'], py, spec['names']))
    said = ['no end' if x is None else str(len(x)) for x in did]
    if spec['lone'] >= 0:
        one = printed_lines(spec['py'], tests[spec['lone']][0], spec['names'][:1])
        return said + ['no end' if one is None else str(len(one))]
    return said + [did[spec['last']][-1]]


# ---------- question 9: from the walks back to the reference ----------
def both_walks(line, most=30):
    """What the two printed walks print, or None for a walk that does not end."""
    out = []
    for name in ('walk', 'walk_back'):
        shown = []

        def show(x):
            shown.append(x)
            if len(shown) > most:
                raise OverflowError
        walk = getattr(line, name)
        walk.__func__.__globals__['print'] = show
        try:
            walk()
        except OverflowError:
            shown = None
        out.append(shown)
    return out


def walks(spec):
    names, want = spec['names'], [spec['walk'], spec['back']]

    def fresh():
        _, line, nodes = LL.make('Doubly', names, 'walk', 'walk_back')
        return line, nodes
    line, nodes = fresh()
    assert both_walks(line) == [names, names[::-1]]
    places = [(None, 'head'), (None, 'tail')] + [(i, ref) for ref in ('next', 'prev') for i in range(len(names))]
    fits = []
    for who, ref in places:   # each reference in turn holds each other node, or None
        for to in [None] + list(range(len(names))):
            line, nodes = fresh()
            owner, node = line if who is None else nodes[who], None if to is None else nodes[to]
            right = getattr(owner, ref)
            if node is right:
                continue
            setattr(owner, ref, node)
            if both_walks(line) == want:
                fits.append((who, ref, data(node), data(right), to))
    (found,) = fits   # exactly one wrong reference gives these two walks
    who, ref, holds, right, to = found
    unread = 0
    for i, r in places[2:]:   # a reference that no walk reads may hold anything, and the walks stay the same
        same = True
        for other in [None] + list(range(len(names))):
            line, nodes = fresh()
            setattr(line if who is None else nodes[who], ref, None if to is None else nodes[to])
            setattr(nodes[i], r, None if other is None else nodes[other])
            same = same and both_walks(line) == want
        unread += same
    return [ref if who is None else ref + ' of ' + names[who], holds, right, unread]


# ---------- question 11: the jobs ----------
# A few words of each job, whether its order goes round, and whether it goes back. Typed apart from the script
NEEDS = {
    'end of a film': (False, False), 'oral exam': (False, False), 'builds a cake': (False, False), 'winners of a race': (False, False), 'swimmers once': (False, False), 'embroiders a name': (False, False), 'prints a receipt': (False, False),
    'building a wardrobe': (False, True), 'interpreter listens': (False, True), 'old newspapers': (False, True), 'actor learns a part': (False, True), 'ages of the earth': (False, True), 'pianist reads': (False, True), 'scan slice by slice': (False, True),
    'passes to the player on the left': (True, False), 'screen in a taxi': (True, False), 'friends share a car': (True, False), 'three shifts': (True, False), 'carpet loom': (True, False), 'dancers stand in a circle': (True, False), 'town clock': (True, False),
    'car radio': (True, True), 'glass case': (True, True), 'buttons for its': (True, True), 'turns the direction round': (True, True), 'alarm clock': (True, True), 'microscope': (True, True), 'compass': (True, True),
}


def jobs(spec):
    out = []
    for say in spec['jobs']:
        ((goes_round, goes_back),) = [v for k, v in NEEDS.items() if k in say]
        out.append(('ring, ' if goes_round else '') + ('doubly' if goes_back else 'singly') + ' linked')
    return out


# ---------- question 13: head and tail, event by event ----------
def events(spec):
    _, line, _ = LL.make('Shop', spec['old'])
    held = [(line.head, line.tail)]
    for call, java in zip(spec['calls'], spec['java'], strict=True):
        assert java == re.sub(r'_(\w)', lambda m: m.group(1).upper(), call) + ';'
        eval('line.' + call, {'line': line})
        held.append((line.head, line.tail))
    out = [data(x) for e in spec['asks'] for x in held[e]]
    return out + [sum(a[i] is not b[i] for a, b in zip(held, held[1:])) for i in (0, 1)]


KINDS = {'B4.1.3/' + f.__name__: f for f in (lines, before, gecko, ring, stop, walks, jobs, events)}
