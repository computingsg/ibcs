"""Logic for Level 2 of Blk 1: expressions, truth tables, circuits, Karnaugh maps and the laws of Boolean algebra.

The pages, the marking pages and the fresh questions of A1.2.3, A1.2.4 and A1.2.5 take their tables, pictures and
numbers from this file, and it states no answer. typeset/gates.typ and site/gates.js draw what it gives.

An expression is a tree: "A" is an input, 0 and 1 are themselves, ("NOT", x), ("AND", x, y), ("OR", x, y, z) ...
  read("(D AND NOT R) OR M")      words, or the signs of algebra: D · ¬R + M. NAND, NOR and XNOR want brackets round them
  words(tree), signs(tree)        written back: in the words of the exam, and as pieces with bars for NOT
  value(tree, {"A": 1, "B": 0}), column(tree, "ABC"), table("AB", [("Q", tree)]), same(x, y)

A circuit is data: {"in": ["A", "B"], "g": {"1": ["NOT", "B"], "2": ["AND", "A", "1"]}, "out": {"Q": "2"}}
  circuit(tree)                   the circuit that an expression describes, gate by gate
  run(c, inputs, stuck=, swap=)   every wire; stuck={"1": 0} holds a wire, swap={"2": "OR"} puts in another gate
  tree_of(c, "Q"), wire_table(c, inner=["1"], names={"1": "P"}), caught_by(c, stuck= or swap=)
  place(c)                        where every gate and every wire goes, in millimetres, for the drawings
  picture(c, names=, ask= ...)    the data of a drawing of the circuit; map_picture(...) that of a map with its groups

A Karnaugh map is made from the rows of the truth table that give 1, by number: row 5 of A, B, C is 101.
  kmap("ABC", ones)               the map in Gray code order, with the first inputs at the side (A by BC, AB by CD)
  best("ABC", ones)               every best grouping: the fewest groups, each as large as it can be
  judge("ABC", ones, groups)      what is wrong with somebody's groups, in kinds that a page can answer
  simplest("ABC", ones)           the simplest sums of products; gates(tree) counts the gates of an expression

  check_steps([...])              a chain of algebra: each step is one use of the law that it names

Run this file by itself for its tests. With --site it prints what tools/check-site.js compares site/gates.js with."""
import itertools, json, math

WORDS = ('NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR')
TWO_ONLY = ('XOR', 'XNOR')
SIGNS = {'·': 'AND', '.': 'AND', '*': 'AND', '∧': 'AND', '&': 'AND', '+': 'OR', '∨': 'OR', '|': 'OR', '⊕': 'XOR', '^': 'XOR',
         '¬': 'NOT', '!': 'NOT', '~': 'NOT'}


class CannotRead(Exception):
    """Text that is no expression. The message says what to mend."""


# ---------- expressions ----------
def read(text, inputs=None):
    """Reads an expression. inputs: the letters that may stand in it; None takes any capital letter.
    NOT binds first, then AND, then OR or XOR. Where XOR stands beside OR, books do not agree on which comes first, so it
    wants brackets there, and NAND, NOR and XNOR want them beside any other gate. Two parts that touch are an AND, as in algebra: AB + C, A(B + C).
    With a space between them they are not joined: then a gate is missing, and the reader says so."""
    toks, t, i = [], str(text).upper().replace('\u2019', "'"), 0      # each token: (what it is, whether it touches the one before)
    while i < len(t):
        ch, touch = t[i], i > 0 and not t[i - 1].isspace()
        if ch.isspace():
            i += 1
        elif ch in "()'":
            toks.append((ch, touch)); i += 1
        elif ch in SIGNS:
            toks.append((SIGNS[ch], touch)); i += 1
        elif ch in '01':
            toks.append((int(ch), touch)); i += 1
        elif 'A' <= ch <= 'Z':
            j = i
            while j < len(t) and 'A' <= t[j] <= 'Z':
                j += 1
            word = t[i:j]
            if word in WORDS:
                toks.append((word, touch))
            elif all(len(word) == 1 if inputs is None else x in inputs for x in word):
                toks += [(('in', x), touch or k > 0) for k, x in enumerate(word)]
            else:
                raise CannotRead(f'"{word}" is neither an input nor a gate.')
            i = j
        else:
            raise CannotRead(f'"{ch}" has no meaning here.')
    at = 0

    def peek():
        return toks[at][0] if at < len(toks) else None

    def called(k):
        return k[1] if isinstance(k, tuple) else k

    def one():
        nonlocal at
        k = peek()
        if k is None:
            raise CannotRead('The expression stops too early.')
        at += 1
        if k == 'NOT':
            return ('NOT', one())
        if k == '(':
            x = level(0)
            if peek() is None:
                raise CannotRead('A bracket is not closed.')
            if peek() != ')':
                raise CannotRead(f'"{called(peek())}" is not joined to what stands before it. Is a gate missing?')
            at += 1
        elif isinstance(k, tuple):
            x = k[1]
        elif isinstance(k, int):
            x = k
        else:
            raise CannotRead(f'"{k}" stands where an input or a bracket should be.')
        while peek() == "'":
            at += 1
            x = ('NOT', x)
        return x

    def touches():            # the next part begins right behind this one, with no space and no gate between them
        return at < len(toks) and toks[at][1] and (toks[at][0] in ('(', 'NOT') or isinstance(toks[at][0], (tuple, int)))

    def level(n):
        nonlocal at
        kinds = (('OR', 'NOR', 'XOR', 'XNOR'), ('AND', 'NAND'))[n]
        part = one if n else (lambda: level(1))
        parts, used = [part()], []
        while peek() in kinds or (n == 1 and touches()):
            k = 'AND'
            if peek() in kinds:
                k = peek(); at += 1
            used.append(k)
            parts.append(part())
        if not used:
            return parts[0]
        turned = [k for k in used if k in ('NAND', 'NOR', 'XNOR')] or ['XOR'] * (len(set(used)) > 1)
        if len(used) > 1 and turned:
            raise CannotRead(f'Put brackets round each {turned[0]}, so that it is clear what belongs together.')
        if used[0] == 'XOR':
            x = parts[0]
            for p in parts[1:]:
                x = ('XOR', x, p)
            return x
        return (used[0], *parts)      # A AND B AND C is one AND of three

    if not toks:
        raise CannotRead('There is nothing to read yet.')
    x = level(0)
    if at < len(toks):
        raise CannotRead('A bracket is closed that was never opened.' if peek() == ')' else f'"{called(peek())}" is not joined to what stands before it. Is a gate missing?')
    return x


def tree(x):
    """An expression, given as a tree or as text."""
    if isinstance(x, list):                  # a tree that came through JSON
        return tuple(tree(p) if i else p for i, p in enumerate(x))
    return x if isinstance(x, (tuple, int)) or (isinstance(x, str) and 'A' <= x <= 'Z') and len(x) == 1 else read(x)


def words(x):
    """An expression in the words of the exam. Brackets stand round every part with two inputs or more inside another."""
    x = tree(x)
    if not isinstance(x, tuple):
        return str(x)
    if x[0] == 'NOT':
        return 'NOT ' + (words(x[1]) if not isinstance(x[1], tuple) or x[1][0] == 'NOT' else f'({words(x[1])})')
    return f' {x[0]} '.join(words(p) if not isinstance(p, tuple) or p[0] == 'NOT' else f'({words(p)})' for p in x[1:])


def signs(x, inside=None):
    """An expression in the signs of algebra, as pieces: a text, or {"bar": [pieces]} for what stands under one bar."""
    x = tree(x)
    if not isinstance(x, tuple):
        return [str(x)]
    k = x[0]
    if k == 'NOT':
        return [{'bar': signs(x[1])}]
    if k in ('NAND', 'NOR', 'XNOR'):
        return [{'bar': signs((k[1:] if k != 'XNOR' else 'XOR', *x[1:]))}]
    sign = {'AND': ' · ', 'OR': ' + ', 'XOR': ' ⊕ '}[k]
    out = []
    for i, p in enumerate(x[1:]):
        out += ([sign] if i else []) + signs(p, k)
    return ['(', *out, ')'] if inside is not None and not (k == 'AND' and inside == 'OR') else out


def value(x, env):
    """0 or 1, for the values of the inputs in env."""
    x = tree(x)
    if isinstance(x, str):
        return int(env[x])
    if isinstance(x, int):
        return x
    return gate(x[0], [value(p, env) for p in x[1:]])


def gate(kind, v):
    """What one gate gives for the values v at its inputs."""
    if kind == 'NOT':
        assert len(v) == 1, 'a NOT gate has one input'
        return 1 - v[0]
    assert len(v) >= 2 and (len(v) == 2 or kind not in TWO_ONLY), f'{kind} with {len(v)} inputs'
    if kind in ('AND', 'NAND'):
        r = int(all(v))
    elif kind in ('OR', 'NOR'):
        r = int(any(v))
    else:
        r = v[0] ^ v[1]
    return 1 - r if kind in ('NAND', 'NOR', 'XNOR') else r


def inputs_of(x):
    """The inputs that stand in an expression, in the order of the alphabet."""
    x = tree(x)
    if isinstance(x, tuple):
        return sorted(set().union(*[inputs_of(p) for p in x[1:]]))
    return [x] if isinstance(x, str) else []


def rows(inputs):
    """Every combination of the inputs, counted up in binary: row 5 of A, B, C is A=1, B=0, C=1."""
    n = len(inputs)
    return [{v: r >> (n - 1 - i) & 1 for i, v in enumerate(inputs)} for r in range(2 ** n)]


def column(x, inputs):
    return [value(x, env) for env in rows(inputs)]


def ones(x, inputs):
    """The numbers of the rows that give 1."""
    return [r for r, v in enumerate(column(x, inputs)) if v]


def table(inputs, cols):
    """A truth table for the pages: {"in": ["A", "B"], "cols": [heads], "rows": [[0, 0, 1], ...]}.
    cols: each (head, expression), or an expression, whose words are its head. A head may be the name of a gate."""
    def headed(c):                           # ('NOT', 'A') is an expression. ('OR', 'A OR B') and ('NOT', 'NOT A') are a head with one
        return isinstance(c, tuple) and len(c) == 2 and (c[0] != 'NOT' or isinstance(c[1], str) and len(c[1]) > 1)
    cols = [c if headed(c) else (words(c), c) for c in cols]
    return {'in': list(inputs), 'cols': [h for h, _ in cols], 'rows': [[env[v] for v in inputs] + [value(x, env) for _, x in cols] for env in rows(inputs)]}


def same(x, y, inputs=None):
    """Whether two expressions agree in every row."""
    inputs = inputs or sorted(set(inputs_of(x)) | set(inputs_of(y))) or ['A']
    return column(x, inputs) == column(y, inputs)


def gates(x):
    """How many gates it takes to build an expression as it is written, with gates of one or two inputs.
    An AND of three inputs counts as two gates."""
    x = tree(x)
    if not isinstance(x, tuple):
        return 0
    return (1 if x[0] == 'NOT' else len(x) - 2) + sum(gates(p) for p in x[1:])


def letters_in(x):
    """How many times an input is written."""
    x = tree(x)
    return sum(letters_in(p) for p in x[1:]) if isinstance(x, tuple) else int(isinstance(x, str))


# ---------- circuits ----------
def circuit(x, out='Q', share=True, inputs=None):
    """The circuit that an expression describes. Gates are numbered in the order in which a learner works them out.
    share: a part that is written twice is built once, and its wire goes to both places.
    inputs: the order of the inputs, such as 'SFK'. Without it they go by the alphabet. Give the same order to ones(), best()
    and map_picture(), or the rows of the table and the cells of the map will have different numbers."""
    x, g, made = tree(x), {}, {}
    used = list(inputs or inputs_of(x))
    assert sorted(used) == sorted(inputs_of(x)), f'the inputs {used} are not those of {words(x)}'

    def build(p):
        if not isinstance(p, tuple):
            assert isinstance(p, str), 'a circuit of this kit has no input that is always 0 or always 1'
            return p
        if share and p in made:
            return made[p]
        src = [build(q) for q in p[1:]]
        name = str(len(g) + 1)
        g[name] = [p[0], *src]
        made[p] = name
        return name

    last = build(x)
    return {'in': used, 'g': g, 'out': {out: last}}


def check(c):
    """Stops with a message when the data of a circuit is not sound. Gives the gates in an order that can be worked out."""
    names = list(c['in']) + list(c['g'])
    assert len(set(names)) == len(names), 'two wires have one name'
    for name, (kind, *src) in c['g'].items():
        assert kind in WORDS, f'gate {name}: there is no gate {kind}'
        assert len(src) == 1 if kind == 'NOT' else len(src) == 2 or (len(src) in (3, 4) and kind not in TWO_ONLY), f'gate {name}: {kind} with {len(src)} inputs'
        for s in src:
            assert s in names, f'gate {name}: there is no wire {s}'
    # names that are whole numbers come first, by their size: an object of JavaScript lists them like that, whatever the data
    gate_names = sorted((n for n in c['g'] if n.isdigit()), key=int) + [n for n in c['g'] if not n.isdigit()]
    done, order = set(c['in']), []
    while len(order) < len(c['g']):
        ready = [n for n in gate_names if n not in done and all(s in done for s in c['g'][n][1:])]
        assert ready, 'the circuit runs in a ring'
        order += ready; done |= set(ready)
    for q, s in c['out'].items():
        assert s in names and q not in names, f'the output {q}'
    fed = {s for _, *src in c['g'].values() for s in src} | set(c['out'].values())
    assert set(names) <= fed, f'nothing takes {sorted(set(names) - fed)}'
    return order


def run(c, env, stuck=None, swap=None):
    """The value on every wire: the inputs, every gate by its name, and the outputs."""
    stuck, swap = stuck or {}, swap or {}
    wires = {v: stuck.get(v, int(env[v])) for v in c['in']}
    for name in check(c):
        kind, *src = c['g'][name]
        wires[name] = stuck[name] if name in stuck else gate(swap.get(name, kind), [wires[s] for s in src])
    for q, s in c['out'].items():
        wires[q] = wires[s]
    return wires


def tree_of(c, wire):
    """The expression that a wire carries."""
    wire = c['out'].get(wire, wire)
    if wire in c['in']:
        return wire
    kind, *src = c['g'][wire]
    return (kind, *[tree_of(c, s) for s in src])


def wire_table(c, inner=(), names=None, stuck=None, swap=None):
    """The truth table of a circuit, with a column for each inner wire named, then the outputs."""
    names = names or {}
    found = [(env, run(c, env, stuck, swap)) for env in rows(c['in'])]
    cols = list(inner) + list(c['out'])
    return {'in': list(c['in']), 'cols': [names.get(w, w) for w in cols], 'rows': [[env[v] for v in c['in']] + [w[k] for k in cols] for env, w in found]}


def caught_by(c, stuck=None, swap=None):
    """The rows in which a fault shows at an output: the tests that catch it."""
    return [r for r, env in enumerate(rows(c['in'])) if any(run(c, env)[q] != run(c, env, stuck, swap)[q] for q in c['out'])]


# ---------- where the parts of a drawing go, in millimetres. site/gates.js does the same, step for step ----------
BODY = 9.2                       # the width of a gate's body
ROUND = 1.7                      # the small circle of a gate that turns its answer round
CURVE = 1.3                      # the second curve of XOR and XNOR, in front of the body
TALL = {1: 6.6, 2: 8.0, 3: 11.6, 4: 15.4}       # the height of a gate, by its number of inputs
PIN = {1: [0.0], 2: [-2.1, 2.1], 3: [-3.9, 0.0, 3.9], 4: [-5.7, -1.9, 1.9, 5.7]}
TRIANGLE = 6.0                   # the width of the body of NOT
APART = 7.8                      # from one line to the next, where they do not end on one gate
LABEL = 5.0                      # the room of the letter of an input, and of an output
SPOT = {True: 6.2, False: 1.8}   # the room behind a gate where a value or a name can stand
TRACK = 2.2                      # from one upright wire to the next
LEAD = 2.4                       # the last piece of a wire, in front of a gate
AIR = 1.0                        # the least air between a wire and a gate that it passes
NEAR = 1.0                       # two level wires that run side by side keep this much apart
ROW = 3.8                        # the letters of two inputs keep this much apart


def size_of(kind, n):
    """Width and height of a gate, and where its wire leaves it."""
    if kind == 'NOT':
        return TRIANGLE + ROUND, TALL[1]
    return BODY + (ROUND if kind in ('NAND', 'NOR', 'XNOR') else 0) + (CURVE if kind in TWO_ONLY else 0), TALL[n]


def place(c, spots=True, cols=None, move=None):
    """Where everything goes. The lines of the inputs run straight to the first gate that takes them.
    spots: leaves room behind every gate and every input for a value or a name.
    cols: {"1": 2} puts a gate in a later column. move: {"3": -2.5} moves a gate up or down, in millimetres.
    When two wires would run side by side, or a line would have a step that is too small to see well, the gates of a
    column are set further apart and it is tried again."""
    sound = None
    for air in (2.0, 3.1, 4.2, 5.3, 2.6, 3.7, 4.8, 6.4, 7.5, 5.8, 8.6, 9.7):
        p = _place(c, spots, cols or {}, move or {}, air)
        if not flaws(p):
            sound = sound or p
            if not any(a[0] == b[0] and abs(a[1] - b[1]) < 1.3 for segs in p['wires'].values() for a, b in segs):
                return p
    return sound or p


def _place(c, spots, cols, move, air):
    order = check(c)
    G = {n: {'kind': c['g'][n][0], 'src': c['g'][n][1:]} for n in order}
    for n in order:
        g = G[n]
        g['w'], g['h'] = size_of(g['kind'], len(g['src']))
        g['col'] = max([1 + (G[s]['col'] if s in G else 0) for s in g['src']] + [cols.get(n, 1)])
    last = max([g['col'] for g in G.values()] + [0])
    # 1. heights: go through the circuit from its outputs, and give every input line a place of its own, top to bottom
    lines, seen, here = [], set(), [0.0]

    def visit(n):
        g, before = G[n], None
        seen.add(n)
        for i, s in enumerate(g['src']):
            leaf = s in c['in']
            if leaf:
                if lines:
                    here[0] += PIN[len(g['src'])][i] - PIN[len(g['src'])][i - 1] if before == 'leaf' else APART
                lines.append((s, n, i, here[0]))
            elif s not in seen:
                visit(s)
            before = 'leaf' if leaf else 'gate'
        own = [(y, i) for s, to, i, y in lines if to == n]
        far = [(G[s]['y'], i) for i, s in enumerate(g['src']) if s in G and 'y' in G[s]]
        if len(g['src']) == 1:
            g['y'] = own[0][0] if own else far[0][0]
        elif own:          # the line of an input stays straight
            y, i = own[0] if g['src'][0] in c['in'] else own[-1]
            g['y'] = y - PIN[len(g['src'])][i]
        else:
            total = 0.0                   # one after the other, as site/gates.js adds: sum() of Python rounds in its own way
            for y, _ in far:
                total += y
            g['y'] = total / len(far)

    for q in c['out'].values():
        if q in G and q not in seen:
            visit(q)
        elif q in c['in']:
            here[0] += APART if lines else 0
            lines.append((q, None, 0, here[0]))
    for k in range(1, last + 1):       # gates of one column keep apart
        col = sorted((n for n in order if G[n]['col'] == k), key=lambda n: (G[n]['y'], order.index(n)))
        for a, b in zip(col, col[1:]):
            gap = (G[a]['h'] + G[b]['h']) / 2 + air
            if G[b]['y'] - G[a]['y'] < gap:
                G[b]['y'] = G[a]['y'] + gap
    for n, d in move.items():
        G[n]['y'] += d
    at = {}
    for s, to, i, y in lines:
        if s not in at:
            at[s] = y if to is None else G[to]['y'] + PIN[len(G[to]['src'])][i]
    letters = sorted(at, key=lambda s: (at[s], c['in'].index(s)))
    for a, b in zip(letters, letters[1:]):      # two letters side by side: the lower one starts lower, and its line turns
        if at[b] - at[a] < ROW:
            at[b] = at[a] + ROW + 0.6
    # 2. every line from a source to a pin: which columns it passes, and at what height
    pins = {}
    for n in order:
        for i, s in enumerate(G[n]['src']):
            pins.setdefault(s, []).append((G[n]['col'], G[n]['y'] + PIN[len(G[n]['src'])][i], n, i))
    for q, s in c['out'].items():
        pins.setdefault(s, []).append((last + 1, None, q, 0))
    ends, outs = [], []
    for q, s in c['out'].items():      # an output stands at the height of its gate, or near it when the place is taken
        y = at[s] if s in at else G[s]['y']
        while any(abs(y - t) < 3.6 for t in outs):
            y += 3.8
        outs.append(y); ends.append((q, s, y))
    height = dict((q, y) for q, _, y in ends)
    free = lambda y, a, b: all(abs(y - g['y']) >= g['h'] / 2 + AIR - 0.001 for g in G.values() if a <= g['col'] <= b)
    need = {}        # by gap: {source: set of heights that its upright wire joins}
    flat = {}        # by source: list of (from gap, to gap, height): the level pieces
    for s in list(c['in']) + order:
        if s not in pins:
            continue
        home, y0 = (0, at[s]) if s in at else (G[s]['col'], G[s]['y'])
        for col, y, n, i in pins[s]:
            y = height[n] if y is None else y
            a, b = home + 1, col - 1     # the columns between the two ends
            if abs(y - y0) < 0.005 and free(y0, a, b):
                flat.setdefault(s, []).append((home, col, y0, n, i)); continue
            if free(y, a, b):            # turns at once, then runs level to its pin
                need.setdefault(home, {}).setdefault(s, set()).update((y0, y))
                flat.setdefault(s, []).append((home, col, y, n, i)); continue
            if free(y0, a, b):           # runs level, and turns in front of its pin
                need.setdefault(col - 1, {}).setdefault(s, set()).update((y0, y))
                flat.setdefault(s, []).append((home, col, y, n, i, y0)); continue
            lanes = sorted({math.floor((g['y'] + k * (g['h'] / 2 + AIR + 0.6)) * 1000 + 0.5) / 1000 for g in G.values() if a <= g['col'] <= b for k in (-1, 1)}, key=lambda t: (abs(t - y0) + abs(t - y), t))
            lane = next(t for t in lanes if free(t, a, b))
            need.setdefault(home, {}).setdefault(s, set()).update((y0, lane))
            need.setdefault(col - 1, {}).setdefault(s, set()).update((lane, y))
            flat.setdefault(s, []).append((home, col, y, n, i, lane))
    # 3. the order of the upright wires in a gap: no two lines lie on each other, and as few cross as can be
    start = lambda s: at[s] if s in at else G[s]['y']
    track = {}
    for gap, up in need.items():
        names = sorted(up, key=lambda s: (min(up[s]), s))

        def cost(order_):
            bad = 0
            for i, s in enumerate(order_):
                for j, t in enumerate(order_):
                    if s == t:
                        continue
                    lo, hi = min(up[t]), max(up[t])
                    for y in up[s]:            # a level piece of s meets the upright wire of t when it has to pass it
                        left = arrives(s, gap, y)
                        right = leaves(s, gap, y)
                        if (left and j < i) or (right and j > i):
                            bad += 100 if abs(y - lo) < NEAR or abs(y - hi) < NEAR else 1 if lo < y < hi else 0
            return bad

        def arrives(s, gap_, y):
            home = 0 if s in at else G[s]['col']
            return (home == gap_ and abs(y - start(s)) < 0.005) or any(len(f) == 6 and f[1] - 1 == gap_ and home < gap_ and abs(y - f[5]) < 0.005 for f in flat[s])

        def leaves(s, gap_, y):
            home = 0 if s in at else G[s]['col']
            return any(abs(y - f[2]) < 0.005 and (len(f) == 5 and home == gap_ or len(f) == 6 and f[1] - 1 == gap_) for f in flat[s]) or any(len(f) == 6 and home == gap_ and f[1] - 1 != gap_ and abs(y - f[5]) < 0.005 for f in flat[s])

        names = min(itertools.permutations(names), key=lambda p: (cost(p), [names.index(s) for s in p])) if len(names) <= 6 else names
        track[gap] = list(names)
    # 4. from heights and orders to millimetres
    x, left, tx = LABEL, {}, {}
    for k in range(0, last + 1):
        if k:
            left[k] = x
            x += max(g['w'] for g in G.values() if g['col'] == k)
        x += SPOT[spots]
        t = track.get(k, [])
        for i, s in enumerate(t):
            tx[k, s] = x + i * TRACK
        x += max(len(t) - 1, 0) * TRACK + (LEAD if t or k < last else 1.2)
    end = x
    tip = lambda n: left[G[n]['col']] + G[n]['w']
    runs, dots, cross = {}, [], []
    for s in flat:
        x0 = LABEL if s in at else tip(s)
        home = 0 if s in at else G[s]['col']
        segs = []
        for f in flat[s]:
            col, y, n, i = f[1], f[2], f[3], f[4]
            xe = end if n in c['out'] else left[col] + reach(G[n]['kind'], len(G[n]['src']), i)
            y0 = start(s)
            if len(f) == 5 and abs(y - y0) < 0.005:
                pts = [(x0, y0), (xe, y0)]
            elif len(f) == 5:
                pts = [(x0, y0), (tx[home, s], y0), (tx[home, s], y), (xe, y)]
            elif f[1] - 1 in track and abs(f[5] - y0) < 0.005:
                pts = [(x0, y0), (tx[col - 1, s], y0), (tx[col - 1, s], y), (xe, y)]
            else:
                pts = [(x0, y0), (tx[home, s], y0), (tx[home, s], f[5]), (tx[col - 1, s], f[5]), (tx[col - 1, s], y), (xe, y)]
            segs.append(pts)
        runs[s] = segs
    bits = {s: join([(a, b) for pts in r for a, b in zip(pts, pts[1:]) if a != b]) for s, r in runs.items()}
    for s, segs in bits.items():
        for p in sorted({p for seg in segs for p in seg}):
            arms = sum(1 for a, b in segs for side in arms_at(a, b, p))
            if arms >= 3:
                dots.append(p)
        for a, b in segs:
            for t, more in bits.items():
                for d, e in more:
                    if s != t and a[0] == b[0] and d[1] == e[1] and min(a[1], b[1]) < d[1] - 0.005 and d[1] + 0.005 < max(a[1], b[1]) and min(d[0], e[0]) + 0.005 < a[0] < max(d[0], e[0]) - 0.005:
                        cross.append((a[0], d[1]))
    top = min([at[v] - 2.2 for v in at] + [g['y'] - g['h'] / 2 for g in G.values()] + [p[1] for r in runs.values() for pts in r for p in pts] + [y - 2.2 for y in height.values()])
    low = max([at[v] + 2.2 for v in at] + [g['y'] + g['h'] / 2 for g in G.values()] + [p[1] for r in runs.values() for pts in r for p in pts] + [y + 2.2 for y in height.values()])
    r2 = lambda v: math.floor(v * 100 + 0.5) / 100      # rounds as site/gates.js does
    dy = -top + 0.4
    return {'w': r2(end + LABEL), 'h': r2(low - top + 0.8),
            'in': {v: [r2(LABEL), r2(at[v] + dy)] for v in c['in']},
            'out': {q: [r2(end), r2(height[q] + dy)] for q in c['out']},
            'g': {n: {'kind': g['kind'], 'n': len(g['src']), 'x': r2(left[g['col']]), 'y': r2(g['y'] + dy), 'w': r2(g['w']), 'h': r2(g['h'])} for n, g in G.items()},
            'wires': {s: [[[r2(x), r2(y + dy)], [r2(u), r2(v + dy)]] for (x, y), (u, v) in segs] for s, segs in bits.items()},
            'dots': [[r2(x), r2(y + dy)] for x, y in dots],
            'cross': [[r2(x), r2(y + dy)] for x, y in sorted(set(cross))],
            'spots': {s: [r2((LABEL if s in at else tip(s)) + (SPOT[spots] / 2 if spots else 0.9)), r2(start(s) + dy)] for s in runs}}


def reach(kind, n, i):
    """How far into the box of a gate a wire runs, until it meets the edge: the back of OR is curved."""
    if kind in ('AND', 'NAND', 'NOT'):
        return 0.0
    y, h = PIN[n][i], TALL[n]
    t = (1 - 2 * y / h) / 2
    return 2 * t * (1 - t) * 2.6


def join(segs):
    """Joins the level and the upright pieces of one wire that lie on each other, and keeps the corners."""
    out = []
    for upright in (False, True):
        k = 0 if upright else 1
        lines = {}
        for a, b in segs:
            if (a[0] == b[0]) == upright:
                lines.setdefault(round(a[k], 4), []).append(tuple(sorted((a, b))))
        for _, some in sorted(lines.items()):
            some.sort()
            now = some[0]
            for a, b in some[1:]:
                if a[1 - k] <= now[1][1 - k] + 1e-9:
                    now = (now[0], max(now[1], b, key=lambda p: p[1 - k]))
                else:
                    out.append(now); now = (a, b)
            out.append(now)
    return out


def arms_at(a, b, p):
    """The directions in which the piece a to b leaves the point p: none, one (its end) or two (p lies inside it)."""
    if a[0] == b[0] == p[0] and min(a[1], b[1]) - 1e-9 <= p[1] <= max(a[1], b[1]) + 1e-9:
        return [s for s in (-1, 1) if (p[1] > min(a[1], b[1]) + 1e-9 if s < 0 else p[1] < max(a[1], b[1]) - 1e-9)]
    if a[1] == b[1] == p[1] and min(a[0], b[0]) - 1e-9 <= p[0] <= max(a[0], b[0]) + 1e-9:
        return [s for s in (-1, 1) if (p[0] > min(a[0], b[0]) + 1e-9 if s < 0 else p[0] < max(a[0], b[0]) - 1e-9)]
    return []


def flaws(p):
    """What is wrong with a drawing: wires of two sources that lie on each other, and wires that run through a gate."""
    bad = []
    flat = [(s, a, b) for s, segs in p['wires'].items() for a, b in segs]
    for (s, a, b), (t, d, e) in itertools.combinations(flat, 2):
        if s == t:
            continue
        for k in (0, 1):
            if a[k] == b[k] and d[k] == e[k] and abs(a[k] - d[k]) < 0.8:
                lo, hi = max(min(a[1 - k], b[1 - k]), min(d[1 - k], e[1 - k])), min(max(a[1 - k], b[1 - k]), max(d[1 - k], e[1 - k]))
                if hi - lo > 0.05:
                    bad.append(f'the wires {s} and {t} lie on each other')
    for s, a, b in flat:
        for n, g in p['g'].items():
            if max(a[0], b[0]) > g['x'] + 1.9 and min(a[0], b[0]) < g['x'] + g['w'] - 0.05 and max(a[1], b[1]) > g['y'] - g['h'] / 2 + 0.05 and min(a[1], b[1]) < g['y'] + g['h'] / 2 - 0.05:
                bad.append(f'the wire {s} runs through gate {n}')
    for x, y in p['dots']:
        if [x, y] in p['cross']:
            bad.append('a dot stands where two wires only cross')
    for (m, g), (n, h) in itertools.combinations(p['g'].items(), 2):
        if g['x'] < h['x'] + h['w'] and h['x'] < g['x'] + g['w'] and abs(g['y'] - h['y']) < (g['h'] + h['h']) / 2 + 0.5:
            bad.append(f'the gates {m} and {n} touch')
    return bad


def picture(c, spots=True, cols=None, move=None, **options):
    """What typeset/gates.typ and site/gates.js draw: the circuit, the options of its drawing, and where everything goes.
    The options, each by the names of the wires: values, live, ask, names, hide, broken, words, named (see gates.typ).
    values=run(c, env) gives the values of a whole row."""
    wires = set(c['in']) | set(c['g']) | set(c['out'])
    for key, v in options.items():
        assert key in ('values', 'live', 'ask', 'names', 'hide', 'broken', 'words', 'named'), f'there is no option {key}'
        if key in ('values', 'ask', 'names', 'broken', 'hide', 'words'):
            assert set(v) <= (set(c['g']) if key == 'hide' else wires), f'{key}: {sorted(set(v) - wires)} is not in the circuit'
    place_options = {k: v for k, v in (('spots', spots), ('cols', cols), ('move', move)) if v not in (True, None, {})}
    return {'in': list(c['in']), 'g': {n: list(g) for n, g in c['g'].items()}, 'out': dict(c['out']), **{k: v for k, v in options.items() if v},
            **({'layout': place_options} if place_options else {}), 'at': place(c, spots, cols, move)}


# ---------- Karnaugh maps ----------
GRAY = {0: [''], 1: ['0', '1'], 2: ['00', '01', '11', '10']}


def kmap(inputs, on, side=None):
    """A map for the pages: the inputs at the side and on top, the labels in Gray code order, and the cells, each
    [row number in the truth table, 0 or 1]. side: how many inputs stand at the side; None is 1 of 2, 1 of 3, 2 of 4."""
    inputs, on, n = list(inputs), set(on), len(inputs)
    assert 2 <= n <= 4, 'a map of this kit has 2, 3 or 4 inputs'
    side = n // 2 if side is None else side
    assert side in (1, 2) and n - side in (1, 2), 'at most two inputs stand at the side, and at most two on top'
    return {'side': inputs[:side], 'top': inputs[side:], 'rows': GRAY[side], 'cols': GRAY[n - side],
            'cells': [[[int(r + c, 2), int(int(r + c, 2) in on)] for c in GRAY[n - side]] for r in GRAY[side]]}


def cells_of(inputs, term):
    """The rows that a product covers. term: {"A": 1, "C": 0} is A AND NOT C."""
    return [r for r, env in enumerate(rows(inputs)) if all(env[v] == k for v, k in term.items())]


def term_of(inputs, group):
    """The product that a group of cells stands for, or None when the cells are no group: {"A": 1, "C": 0}."""
    envs = [rows(inputs)[r] for r in group]
    term = {v: envs[0][v] for v in inputs if len({e[v] for e in envs}) == 1}
    return term if sorted(cells_of(inputs, term)) == sorted(set(group)) else None


def product(term, inputs):
    """A term as a tree: {"A": 1, "C": 0} is A AND NOT C. A term with nothing in it is 1."""
    parts = [v if term[v] else ('NOT', v) for v in inputs if v in term]
    return 1 if not parts else parts[0] if len(parts) == 1 else ('AND', *parts)


def groups_of(inputs, on):
    """Every group of 1s that cannot be made larger, as sorted lists of rows, the largest first."""
    on, found = set(on), []
    for size in range(0, len(inputs) + 1):             # few inputs in the product means a large group
        for some in itertools.combinations(inputs, size):
            for bits in itertools.product((0, 1), repeat=size):
                g = cells_of(inputs, dict(zip(some, bits)))
                if set(g) <= on and not any(set(g) < set(h) or g == h for h in found):
                    found.append(g)
    return sorted(found, key=lambda g: (-len(g), g))


def best(inputs, on):
    """Every best grouping: as few groups as can be, and among those the largest ones. A list of lists of groups."""
    on = sorted(set(on))
    if not on:
        return [[]]
    large = groups_of(inputs, on)
    for k in range(1, len(large) + 1):
        fit = [list(some) for some in itertools.combinations(large, k) if set().union(*map(set, some)) == set(on)]
        if fit:
            most = max(sum(map(len, some)) for some in fit)
            return [some for some in fit if sum(map(len, some)) == most]


def simplest(inputs, on):
    """The simplest sums of products, as trees: one for every best grouping. Its products stand in the order of the alphabet."""
    out = []
    for some in best(inputs, on):
        terms = [term_of(inputs, g) for g in some]
        terms.sort(key=lambda t: [(0, 1 - t[v]) if v in t else (1, 0) for v in inputs])
        parts = [product(t, inputs) for t in terms]
        out.append(0 if not parts else parts[0] if len(parts) == 1 else ('OR', *parts))
    return out


def pieces(m, group):
    """How a group is drawn on the map m: boxes [first row, last row, first column, last column, open sides].
    A group that goes over an edge of the map is drawn in two or four boxes that are open at that edge."""
    where = {cell[0]: (r, k) for r, row in enumerate(m['cells']) for k, cell in enumerate(row)}
    spot = [where[g] for g in group]

    def runs(used, n):
        used = sorted(set(used))
        if used == list(range(used[0], used[0] + len(used))):
            return [(used[0], used[-1], '')]
        cut = next(i for i in range(1, len(used)) if used[i] != used[i - 1] + 1)     # 0 and 3: over the edge
        return [(used[0], used[cut - 1], 'low'), (used[cut], used[-1], 'high')]
    down, over = runs([r for r, _ in spot], len(m['cells'])), runs([k for _, k in spot], len(m['cells'][0]))
    sides = {('r', 'low'): 'top', ('r', 'high'): 'bottom', ('c', 'low'): 'left', ('c', 'high'): 'right'}
    return [[a, b, d, e, [s for s in (sides.get(('r', u)), sides.get(('c', v))) if s]] for a, b, u in down for d, e, v in over]


def goes_over(m, group):
    """Whether a group goes over an edge of the map."""
    return any(p[4] for p in pieces(m, group))


def map_picture(inputs, on, groups=(), side=None, tags=None):
    """What typeset/gates.typ and site/gates.js draw: a map and its groups, each a list of row numbers."""
    m = kmap(inputs, on, side)
    return {**m, 'groups': [{'cells': sorted(g), 'parts': pieces(m, g), **({'tag': tags[i]} if tags else {})} for i, g in enumerate(groups)]}


def judge(inputs, on, groups, side=None):
    """What is wrong with somebody's groups on a map. groups: lists of row numbers. Gives a list of findings, each
    {"what": ..., "group": its place in the list or None, "cells": the cells concerned}; an empty list is a best grouping.
      holds a 0        a cell of the group is 0
      size             the number of its cells is not 1, 2, 4, 8 or 16
      shape            a right number of cells that are not one block, also when the edges of the map are joined
      larger           the group fits into a larger one; over an edge: the larger one goes over an edge of the map
      not needed       every 1 in it is in another group already
      left out         1s that no group holds
      more than needed every group is sound, but fewer groups, or larger ones, would do"""
    m, on, out = kmap(inputs, on, side), set(on), []
    large = groups_of(inputs, on)
    sound = []
    for i, g in enumerate(groups):
        cells = sorted(set(g))
        zero = [r for r in cells if r not in on]
        if zero:
            out.append({'what': 'holds a 0', 'group': i, 'cells': zero}); continue
        if len(cells) not in (1, 2, 4, 8, 16):
            out.append({'what': 'size', 'group': i, 'cells': cells}); continue
        if term_of(inputs, cells) is None:
            out.append({'what': 'shape', 'group': i, 'cells': cells}); continue
        sound.append(i)
        more = [h for h in large if set(cells) < set(h)]
        if more:
            near = [h for h in more if not goes_over(m, h)]
            out.append({'what': 'larger' if near else 'over an edge', 'group': i, 'cells': (near or more)[0]})
    covered = set().union(*[set(groups[i]) for i in sound]) if sound else set()
    for i in sound:
        others = set().union(*[set(groups[j]) for j in sound if j != i]) if len(sound) > 1 else set()
        if set(groups[i]) <= others and not any(f['group'] == i for f in out):
            out.append({'what': 'not needed', 'group': i, 'cells': sorted(set(groups[i]))})
    left = sorted(on - covered)
    if left:
        out.append({'what': 'left out', 'group': None, 'cells': left})
    if not out:
        good = best(inputs, on)
        if len(groups) > len(good[0]) or sum(len(set(g)) for g in groups) < sum(map(len, good[0])):
            out.append({'what': 'more than needed', 'group': None, 'cells': []})
    return out


def fewest_gates(inputs, kinds=('NOT', 'AND', 'OR')):
    """For every function of two or three inputs: the fewest gates, each with one or two inputs and no wire used twice,
    that build it, and one expression that does. {column as a tuple: (gates, tree)}. Inputs themselves take none."""
    assert len(inputs) <= 3, 'three inputs at most: four have 65,536 functions'
    have = {tuple(column(v, inputs)): (0, v) for v in inputs}
    by = {0: list(have)}
    n = 0
    while len(have) < 2 ** 2 ** len(inputs) and n < 20:
        n += 1
        new = {}
        if 'NOT' in kinds:
            for f in by[n - 1]:
                new.setdefault(tuple(1 - v for v in f), ('NOT', have[f][1]))
        for a in range(0, n):
            b = n - 1 - a
            if a > b or b not in by:
                continue
            for f in by[a]:
                for g in by[b]:
                    for k in kinds:
                        if k != 'NOT':
                            new.setdefault(tuple(gate(k, [u, v]) for u, v in zip(f, g)), (k, have[f][1], have[g][1]))
        by[n] = [f for f in new if f not in have]
        for f in by[n]:
            have[f] = (n, new[f])
    return have


# ---------- the laws of Boolean algebra ----------
LAWS = {'identity': 'A AND 1 = A, A OR 0 = A', 'null': 'A AND 0 = 0, A OR 1 = 1', 'idempotent': 'A AND A = A, A OR A = A',
        'inverse': 'A AND NOT A = 0, A OR NOT A = 1', 'double negation': 'NOT NOT A = A', 'absorption': 'A AND (A OR B) = A, A OR (A AND B) = A',
        'distributive': 'A AND (B OR C) = (A AND B) OR (A AND C), A OR (B AND C) = (A OR B) AND (A OR C)',
        'De Morgan': 'NOT (A AND B) = NOT A OR NOT B, NOT (A OR B) = NOT A AND NOT B'}


def normal(x):
    """One way to write a tree, whatever the order and the brackets of its ANDs and ORs: the commutative and the
    associative law are taken for granted. NAND, NOR and XNOR are written as NOT of their gate."""
    x = tree(x)
    if not isinstance(x, tuple):
        return x
    k = x[0]
    if k in ('NAND', 'NOR', 'XNOR'):
        return ('NOT', normal(({'NAND': 'AND', 'NOR': 'OR', 'XNOR': 'XOR'}[k], *x[1:])))
    parts = []
    for p in map(normal, x[1:]):
        parts += p[1:] if k in ('AND', 'OR') and isinstance(p, tuple) and p[0] == k else [p]
    return (k, *(parts if k == 'NOT' else sorted(parts, key=repr)))


def _of(kind, parts):
    """A gate over some parts: with one part it is the part itself, with none it is what changes nothing."""
    parts = list(parts)
    return normal((kind, *parts)) if len(parts) > 1 else parts[0] if parts else int(kind == 'AND')


def one_law(x):
    """Every expression that one use of one law makes from x, at any place in it: {law: set of normal trees}."""
    x = normal(x)
    out = {law: set() for law in LAWS}
    if not isinstance(x, tuple):
        return out
    k, parts = x[0], list(x[1:])
    for i, p in enumerate(parts):                       # inside one of the parts
        for law, found in one_law(p).items():
            out[law] |= {normal((k, *parts[:i], q, *parts[i + 1:])) if k != 'NOT' else normal(('NOT', q)) for q in found}
    if k == 'NOT':
        p = parts[0]
        if isinstance(p, tuple) and p[0] == 'NOT':
            out['double negation'].add(p[1])
        if isinstance(p, tuple) and p[0] in ('AND', 'OR'):
            out['De Morgan'].add(normal(('OR' if p[0] == 'AND' else 'AND', *[('NOT', q) for q in p[1:]])))
        if p in (0, 1) and not isinstance(p, (str, tuple)):
            out['inverse'].add(1 - p)
        return out
    if k not in ('AND', 'OR'):
        return out
    dual, unit = ('OR', 1) if k == 'AND' else ('AND', 0)
    without = lambda *gone: [p for i, p in enumerate(parts) if i not in gone]
    inner = lambda p: list(p[1:]) if isinstance(p, tuple) and p[0] == dual else [p]
    for i, p in enumerate(parts):
        if not isinstance(p, (str, tuple)):
            if p == unit:
                out['identity'].add(_of(k, without(i)))
            else:
                out['null'].add(p)
        for j, q in enumerate(parts):
            if i == j:
                continue
            if p == q:
                out['idempotent'].add(_of(k, without(j)))
            if q == ('NOT', p):
                out['inverse'].add(_of(k, without(i, j) + [1 - unit]))
            a, b = inner(p), inner(q)
            rest = list(b)
            if len(b) > len(a) and all(z in rest and (rest.remove(z) or True) for z in a):
                out['absorption'].add(_of(k, without(j)))
            if len(b) > 1:                              # multiplies q out over p
                out['distributive'].add(_of(k, without(i, j) + [normal((dual, *[normal((k, p, z)) for z in b]))]))
        if len(inner(p)) > 1 and len(parts) > 2:        # over all the others at once
            others = without(i)
            out['distributive'].add(normal((dual, *[normal((k, *others, z)) for z in inner(p)])))
    for size in range(2, len(parts) + 1):               # takes out what some parts share
        for some in itertools.combinations(range(len(parts)), size):
            lists = [inner(parts[i]) for i in some]
            shared = [z for z in lists[0] if all(z in l for l in lists)]
            for n in range(1, len(shared) + 1):
                for take in itertools.combinations(shared, n):
                    if any(l.count(z) < take.count(z) for l in lists for z in take):
                        continue                    # (A AND A) OR (A AND B) share one A, and not two
                    left = []
                    for l in lists:
                        l = list(l)
                        for z in take:
                            l.remove(z)
                        left.append(_of(dual, l) if l else (0 if dual == 'OR' else 1))
                    new = normal((dual, *take, _of(k, left)))
                    out['distributive'].add(_of(k, without(*some) + [new]))
    for size in range(2, len(parts) + 1):               # De Morgan backwards
        for some in itertools.combinations(range(len(parts)), size):
            if all(isinstance(parts[i], tuple) and parts[i][0] == 'NOT' for i in some):
                out['De Morgan'].add(_of(k, without(*some) + [('NOT', normal((dual, *[parts[i][1] for i in some])))]))
    return out


def check_steps(steps):
    """A chain of algebra: [start, (law, next), (law, next) ...]. Stops with a message unless every step is one use of
    the law that it names, forwards or backwards, and agrees with the start in every row. Gives the trees."""
    now, out = tree(steps[0]), [tree(steps[0])]
    for law, x in steps[1:]:
        x = tree(x)
        assert law in LAWS, f'there is no law {law}'
        assert same(now, x), f'{words(now)} and {words(x)} differ in some row'
        assert normal(x) in one_law(now)[law] or normal(now) in one_law(x)[law], f'{words(now)} to {words(x)} is not one use of the law "{law}"'
        now = x
        out.append(x)
    return out


def find_steps(start, goal, most=6):
    """A shortest chain of laws from one expression to another, as check_steps takes it, or None.
    Only steps that do not make the expression much longer are tried."""
    start, goal = normal(start), normal(goal)
    assert same(start, goal), 'the two expressions are not equal'
    limit = len(repr(start)) + 24
    back, edge = {start: None}, [start]
    for _ in range(most):
        nxt = []
        for x in edge:
            for law, found in one_law(x).items():
                for y in sorted(found, key=repr):
                    if y not in back and len(repr(y)) <= limit:
                        back[y] = (law, x); nxt.append(y)
                        if y == goal:
                            chain = [(law, y)]
                            while back[x] is not None:
                                chain.append((back[x][0], x)); x = back[x][1]
                            return [start] + chain[::-1]
        edge = nxt
    return None


# ---------- tests ----------
def tests():
    n = {}
    # reading and writing
    for text, want in [('(D AND NOT R) OR M', ('OR', ('AND', 'D', ('NOT', 'R')), 'M')), ('D · ¬R + M', ('OR', ('AND', 'D', ('NOT', 'R')), 'M')), ("AB' + C", None),
                       ('A AND B AND C', ('AND', 'A', 'B', 'C')), ('NOT (A AND B)', ('NOT', ('AND', 'A', 'B'))), ('(A XOR B) OR C', ('OR', ('XOR', 'A', 'B'), 'C')), ('A XOR B AND C', ('XOR', 'A', ('AND', 'B', 'C'))), ('NOT A AND B', ('AND', ('NOT', 'A'), 'B')),
                       ('A OR B AND C', ('OR', 'A', ('AND', 'B', 'C'))), ('(A NAND B) NAND C', ('NAND', ('NAND', 'A', 'B'), 'C')), ('((A))', 'A'), ('NOT NOT A', ('NOT', ('NOT', 'A')))]:
        got = read(text, 'ABCDRM')
        assert want is None or got == want, (text, got)
        assert read(words(got), 'ABCDRM') == got or same(read(words(got), 'ABCDRM'), got), text
    for text in ['', 'A AND', 'A B)', '(A OR B', 'A NAND B NAND C', 'A AND B NAND C', 'A XOR B OR C', 'A OR B XOR C', 'A OR B XNOR C', 'A OR XOR B', 'A % B', 'E AND A', 'AND', 'A B', 'A NOT B', '(A OR B) C']:
        try:
            read(text, 'ABC')
        except CannotRead:
            continue
        raise AssertionError(f'read takes "{text}"')
    assert read('AB + C', 'ABC') == read('A·B + C') == ('OR', ('AND', 'A', 'B'), 'C')
    assert read("A(B + C)'") == ('AND', 'A', ('NOT', ('OR', 'B', 'C'))) and read('\u00acA\u00acB') == ('AND', ('NOT', 'A'), ('NOT', 'B'))
    assert words('NOT(A OR B) AND C') == '(NOT (A OR B)) AND C'.replace('(NOT (A OR B))', 'NOT (A OR B)')
    assert signs('NOT (A AND B) OR C') == [{'bar': ['A', ' · ', 'B']}, ' + ', 'C'] and signs('(A OR B) AND C') == ['(', 'A', ' + ', 'B', ')', ' · ', 'C']
    assert signs('A XNOR B') == [{'bar': ['A', ' ⊕ ', 'B']}]
    c = circuit('(S AND F) OR K', inputs='SFK')
    assert c['in'] == ['S', 'F', 'K'] and [r[3] for r in wire_table(c)['rows']] == column('(S AND F) OR K', 'SFK') and ones('(S AND F) OR K', 'SFK') == [1, 3, 5, 6, 7]
    assert circuit('(S AND F) OR K')['in'] == ['F', 'K', 'S']
    assert [column(f'A {k} B', 'AB') for k in WORDS[1:]] == [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0], [0, 1, 1, 0], [1, 0, 0, 1]]
    assert table('AB', ['A AND B', ('Q', tree('A OR B'))]) == {'in': ['A', 'B'], 'cols': ['A AND B', 'Q'], 'rows': [[0, 0, 0, 0], [0, 1, 0, 1], [1, 0, 0, 1], [1, 1, 1, 1]]}
    # every function of 2 and 3 inputs: its map, its groups, its simplest forms, its circuit and its drawing
    laid = 0
    for inputs in ('AB', 'ABC'):
        size = 2 ** len(inputs)
        for f in range(2 ** size):
            on = [r for r in range(size) if f >> r & 1]
            for side in ((1,) if len(inputs) == 2 else (1, 2)):
                m = kmap(inputs, on, side)
                flat = [cell for row in m['cells'] for cell in row]
                assert sorted(r for r, _ in flat) == list(range(size)) and sorted(r for r, v in flat if v) == on
                for row in m['cells']:        # neighbours differ in one input, over the edge too
                    for (a, _), (b, _) in zip(row, row[1:] + row[:1]):
                        assert bin(a ^ b).count('1') == 1
                for some in best(inputs, on):
                    assert judge(inputs, on, some, side) == [], (inputs, on, some, judge(inputs, on, some, side))
                    for g in some:
                        cells = {m['cells'][r][k][0] for a, b, d, e, _ in pieces(m, g) for r in range(a, b + 1) for k in range(d, e + 1)}
                        assert cells == set(g)
            forms = simplest(inputs, on)
            for x in forms:
                assert ones(x, inputs) == on, (inputs, on, x)
            # no sum of products has fewer products: tried with every set of products of up to one fewer
            k = len(best(inputs, on)[0])
            if k > 1:
                every = [set(cells_of(inputs, dict(zip(some, bits)))) for s in range(len(inputs) + 1) for some in itertools.combinations(inputs, s) for bits in itertools.product((0, 1), repeat=s)]
                every = [g for g in every if g <= set(on)]
                assert not any(set().union(*some) == set(on) for some in itertools.combinations(every, k - 1)), (inputs, on)
            x = forms[0]
            if isinstance(x, tuple):
                for share in (True, False):
                    c = circuit(x, share=share)
                    assert column(tree_of(c, 'Q'), inputs) == column(x, inputs)
                    assert [row[-1] for row in wire_table(c)['rows']] == column(x, c['in'])
                    for spots in (True, False):
                        p = place(c, spots=spots)
                        assert not flaws(p), (words(x), share, flaws(p))
                        laid += 1
            n[len(inputs)] = n.get(len(inputs), 0) + 1
    assert n == {2: 16, 3: 256}
    # four inputs: a sample of maps, each judged against a second way to find its groups
    import random
    dice = random.Random(8)
    for _ in range(150):
        on = [r for r in range(16) if dice.random() < 0.5]
        for some in best('ABCD', on)[:3]:
            assert judge('ABCD', on, some) == [] and ones(simplest('ABCD', on)[0], 'ABCD') == on
    corners = kmap('ABCD', [0, 2, 8, 10])
    assert pieces(corners, [0, 2, 8, 10]) == [[0, 0, 0, 0, ['top', 'left']], [0, 0, 3, 3, ['top', 'right']], [3, 3, 0, 0, ['bottom', 'left']], [3, 3, 3, 3, ['bottom', 'right']]]
    # the judge finds every kind of fault
    on = [0, 2, 4, 6, 7]                                    # C=0 is a group over the edge; 6 and 7 are A AND B
    say = lambda groups: [(f['what'], f['group']) for f in judge('ABC', on, groups)]
    assert say([[0, 2, 4, 6], [6, 7]]) == []
    assert say([[0, 2, 4, 6], [6, 7, 5]])[0] == ('holds a 0', 1)
    assert say([[0, 2, 4], [6, 7]])[0] == ('size', 0) and say([[0, 2], [4, 6], [6, 7]])[0] == ('larger', 0) or say([[0, 2], [4, 6], [6, 7]])[0] == ('over an edge', 0)
    assert say([[2, 4], [0, 2, 4, 6], [6, 7]])[0] == ('shape', 0) and say([[0, 2, 4, 6]]) == [('left out', None)]
    assert ('not needed', 2) in [(f['what'], f['group']) for f in judge('ABC', [1, 3, 7, 6], [[1, 3], [6, 7], [3, 7]])]
    assert judge('ABC', [0, 2], [[0], [2]])[0]['what'] == 'over an edge' and judge('ABC', [0, 1], [[0], [1]])[0]['what'] == 'larger'
    assert judge('ABC', [1, 3, 7, 6, 4, 0], [[1, 3], [7, 6], [4, 0]]) == [] and len(best('ABC', [1, 3, 7, 6, 4, 0])) == 2
    # the fewest gates: no simplest sum of products beats them
    few = fewest_gates('ABC')
    assert len(few) == 256 and few[tuple(column('A AND (B OR C)', 'ABC'))][0] == 2 and gates('(A AND B) OR (A AND C)') == 3
    for f, (k, x) in few.items():
        assert tuple(column(x, 'ABC')) == f and gates(x) == k
        s = simplest('ABC', [r for r, v in enumerate(f) if v])[0]
        assert not isinstance(s, tuple) or gates(s) >= k
    # circuits: wires, faults and shared gates
    c = circuit('(D AND NOT R) OR M')
    assert c == {'in': ['D', 'M', 'R'], 'g': {'1': ['NOT', 'R'], '2': ['AND', 'D', '1'], '3': ['OR', '2', 'M']}, 'out': {'Q': '3'}}
    assert run(c, {'D': 1, 'R': 0, 'M': 0}) == {'D': 1, 'M': 0, 'R': 0, '1': 1, '2': 1, '3': 1, 'Q': 1}
    assert run(c, {'D': 1, 'R': 0, 'M': 0}, stuck={'1': 0})['Q'] == 0 and run(c, {'D': 0, 'R': 1, 'M': 0}, swap={'2': 'OR'})['Q'] == 0
    assert caught_by(c, stuck={'1': 0}) == [4] and caught_by(c, swap={'3': 'XOR'}) == [6]
    xor = {'in': ['A', 'B'], 'g': {'1': ['NAND', 'A', 'B'], '2': ['NAND', 'A', '1'], '3': ['NAND', '1', 'B'], '4': ['NAND', '2', '3']}, 'out': {'Q': '4'}}
    half = {'in': ['A', 'B'], 'g': {'1': ['XOR', 'A', 'B'], '2': ['AND', 'A', 'B']}, 'out': {'S': '1', 'C': '2'}}
    full = {'in': ['A', 'B', 'C'], 'g': {'1': ['XOR', 'A', 'B'], '2': ['XOR', '1', 'C'], '3': ['AND', '1', 'C'], '4': ['AND', 'A', 'B'], '5': ['OR', '3', '4']}, 'out': {'S': '2', 'T': '5'}}
    assert [r[-1] for r in wire_table(xor)['rows']] == [0, 1, 1, 0] and [r[2:] for r in wire_table(half)['rows']] == [[0, 0], [1, 0], [1, 0], [0, 1]]
    assert all(2 * r[-1] + r[-2] == sum(r[:3]) for r in wire_table(full)['rows'])
    more = [xor, half, full, {'in': ['A'], 'g': {'1': ['NAND', 'A', 'A']}, 'out': {'Q': '1'}}, {'in': ['A', 'S', 'B'], 'g': {'1': ['NOT', 'S'], '2': ['AND', 'A', '1'], '3': ['AND', 'S', 'B'], '4': ['OR', '2', '3']}, 'out': {'Q': '4'}},
            circuit('(A AND B AND C) OR NOT (B OR D)'), circuit('(A XOR B) XNOR (C NAND D)'), circuit('NOT (A AND B) AND (A OR B)'), circuit('(A AND NOT B) OR (NOT A AND B)'), circuit('((A OR B) AND C) OR ((A OR B) AND NOT D)')]
    for c in more:
        for spots in (True, False):
            assert not flaws(place(c, spots=spots)), (c, flaws(place(c, spots=spots)))
            laid += 1
    # the laws
    assert words(check_steps(['(A AND B) OR (A AND NOT B)', ('distributive', 'A AND (B OR NOT B)'), ('inverse', 'A AND 1'), ('identity', 'A')])[-1]) == 'A'
    check_steps(['NOT (NOT A OR B)', ('De Morgan', 'NOT NOT A AND NOT B'), ('double negation', 'A AND NOT B')])
    check_steps(['A OR (A AND B)', ('absorption', 'A')]); check_steps(['A OR (NOT A AND B)', ('distributive', '(A OR NOT A) AND (A OR B)'), ('inverse', '1 AND (A OR B)'), ('identity', 'A OR B')])
    check_steps(['A AND B', ('idempotent', 'A AND A AND B')]); check_steps(['A AND 0 AND B', ('null', '0')]); check_steps(['A NAND B', ('De Morgan', 'NOT A OR NOT B')])
    for bad in (['A OR (A AND B)', ('distributive', 'A')], ['A AND B', ('De Morgan', 'NOT A OR NOT B')], ['(A AND B) OR (A AND NOT B)', ('identity', 'A')]):
        try:
            check_steps(bad)
        except AssertionError:
            continue
        raise AssertionError(f'check_steps takes {bad}')
    for law, line in LAWS.items():                       # every law as it is written above is one use of itself
        for eq in line.split(', '):
            a, b = eq.split(' = ')
            check_steps([a, (law, b)])
    for f in range(0, 256, 5):                           # every single step keeps the truth table
        x = simplest('ABC', [r for r in range(8) if f >> r & 1])[0]
        for law, found in one_law(x).items():
            assert all(same(x, y, 'ABC') for y in found), (law, words(x))
    chain = find_steps('(A AND B AND NOT C) OR (A AND B AND C)', 'A AND B')
    check_steps(chain); assert 3 <= len(chain) <= 5
    print(f'logic_model.py: {n[2]} functions of two inputs and {n[3]} of three, each with its maps, its groups, its simplest forms and its circuit; {laid} drawings without a flaw; the laws hold')


# ---------- the same sums for the site's script ----------
def for_the_site():
    """Drawings, maps and texts with what this file makes of them. tools/check-site.js asks site/gates.js for the same.
    A drawing is one line of text: every length in hundredths of a millimetre, in an order that both can make."""
    import random
    dice = random.Random(5)
    whole = lambda v: int(math.floor(v * 100 + 0.5))
    row = lambda v: ' '.join(str(whole(x)) for x in v)
    named = lambda o: ','.join(f'{k}:{row(o[k])}' for k in sorted(o))

    def line(p):
        return ';'.join([row([p['w'], p['h']]), named(p['in']), named(p['out']),
                         ','.join(f"{n}:{g['kind']}{g['n']} {row([g['x'], g['y'], g['w'], g['h']])}" for n, g in sorted(p['g'].items())),
                         ','.join(f"{s}:{'/'.join(sorted(row([*a, *b]) for a, b in segs))}" for s, segs in sorted(p['wires'].items())),
                         '/'.join(sorted(map(row, p['dots']))), '/'.join(sorted(map(row, p['cross']))), named(p['spots'])])

    def grow(k):
        if k == 0 or dice.random() < 0.18:
            return dice.choice('ABCD')
        kind = dice.choice(WORDS)
        return ('NOT', grow(k - 1)) if kind == 'NOT' else (kind, grow(k - 1), grow(k - 1))

    def someones(inputs, on):           # groups as a learner might draw them: right ones, and every kind of slip
        if not on:
            return []
        g, k = [list(x) for x in dice.choice(best(inputs, on))], dice.randrange(6)
        if k == 1:
            g.pop()
        elif k == 2:
            g.append(sorted(dice.sample(range(2 ** len(inputs)), dice.choice([1, 2, 3, 4]))))
        elif k == 3:
            g.append(list(dice.choice(groups_of(inputs, on))))
        elif k == 4:
            g = [[r] for r in on]
        elif k == 5:
            g[0] = g[0][:max(1, len(g[0]) // 2)]
        return g

    out = {'circuits': [], 'maps': [], 'texts': []}
    trees = [simplest(inputs, [r for r in range(2 ** len(inputs)) if f >> r & 1])[0] for inputs in ('AB', 'ABC') for f in range(2 ** 2 ** len(inputs))]
    trees += [grow(3) for _ in range(260)]
    for i, x in enumerate(t for t in trees if isinstance(t, tuple) and gates(t) <= 12):
        c = circuit(x)
        out['circuits'].append([c, line(place(c))])
        if i % 4 == 0:
            c = {**circuit(x, share=False), 'layout': {'spots': False}}
            out['circuits'].append([c, line(place(c, spots=False))])
    for inputs in ('AB', 'ABC', 'ABCD'):
        for f in range(2 ** 2 ** len(inputs)) if len(inputs) < 4 else [dice.randrange(65536) for _ in range(60)]:
            on = [r for r in range(2 ** len(inputs)) if f >> r & 1]
            groups, m = someones(inputs, on), kmap(inputs, on)
            out['maps'].append({'in': inputs, 'on': on, 'groups': groups, 'map': m, 'best': best(inputs, on), 'simplest': [words(x) for x in simplest(inputs, on)], 'large': groups_of(inputs, on),
                                'judge': [[x['what'], x['group'], x['cells']] for x in judge(inputs, on, groups)], 'pieces': [pieces(m, g) for g in groups if term_of(inputs, g) is not None]})
    for t in ['', 'A AND', 'A B)', '(A OR B', 'A OR B XOR C', 'A XOR B OR C', 'A NAND B NAND C', 'A OR XOR B', 'A % B', 'NOTT A', 'A B', 'A NOT B', '(A OR B) C', 'A)', '(A B)', "AB' + C", 'not(a or b) and c', "A(B + C)'", 'A XNOR (B NAND C)',
              '1 AND A', 'NOT NOT A', 'E OR A', 'a and b or c and d', 'NOT A AND NOT B', 'A+B*C', '(((A)))', 'A AND B NAND C', '()', '\u00acA\u00acB', 'A \u2295 B + C', 'A\u00b7B\u00b7C', 'A\u2019B']:
        try:
            out['texts'].append([t, words(read(t, 'ABCD')), gates(read(t, 'ABCD'))])
        except CannotRead as stop:
            out['texts'].append([t, 'NO: ' + str(stop), None])
    return out


if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['--site']:
        print(json.dumps(for_the_site(), ensure_ascii=False))
    else:
        tests()
