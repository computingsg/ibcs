"""The answers to the fresh questions of unit B4.1.4 (site/fresh/b4-0104.js), worked out again from the printed methods.

Nothing here reads the script. Each function gets the spec of a question, runs `insert`, `search`, `walk` and `height` as the
pages print them, and returns what each blank holds, in the order of the blanks (see tools/fresh_answers.py). A node writes
down whenever its key is read, and so the nodes that a method looks at are seen, not worked out. The two things for which the
pages print no code, a node that goes out and the smallest height, are done here with references and by trying every tree."""
import contextlib
import functools
import io
import itertools

import printed

SPACE = {}
exec((printed.books / 'code' / 'search_tree.py').read_text(), SPACE)
PAGE = printed.gen('b4-0104')['py']
READ = []   # the keys that were read, in order


class Watched(SPACE['Node']):
    """A node as the page prints it, which writes down whenever its key is read."""
    def __getattribute__(self, name):
        if name == 'key':
            READ.append(object.__getattribute__(self, 'key'))
        return object.__getattribute__(self, name)


SPACE['Node'] = Watched
Tree = SPACE['Tree']


def method(lines, **more):
    """A printed method with some lines changed, as a function."""
    space = dict(SPACE, **more)
    exec('\n'.join(lines), space)
    return space


def looked():
    """The nodes whose keys were read since the last call, each one once."""
    seen = list(dict.fromkeys(READ))
    READ.clear()
    return seen


def grown(order):
    tree = Tree()
    for key in order:
        tree.insert(key)
    READ.clear()
    return tree


def search(tree, key):
    """What the printed search finds, and the nodes that it looks at."""
    READ.clear()
    found = tree.search(key)
    return found, looked()


def below(node):
    return [] if node is None else [node] + below(node.left) + below(node.right)


def name(node):
    return 'none' if node is None else str(node.key)


def parent(tree, key):
    """The side on which a key hangs, and the key above it."""
    for node in below(tree.root):
        for side in ('left', 'right'):
            child = getattr(node, side)
            if child is not None and child.key == key:
                return [f'{side} child', str(node.key)]


def shape(node):
    return node and (node.key, shape(node.left), shape(node.right))


def walked(tree, place):
    """What the printed walk prints when the line stands at one of the three places."""
    lines = [x.replace(f'# place {place}', 'print(here.key)') for x in PAGE['walk']]
    assert lines != PAGE['walk']
    walk, out = method(lines)['walk'], io.StringIO()

    class Walker(Tree):
        pass
    Walker.walk = walk
    other = Walker()
    other.root = tree.root
    with contextlib.redirect_stdout(out):
        other.walk(other.root)
    return [int(x) for x in out.getvalue().split()]


def is_tree(tree):
    keys = walked(tree, 2)
    return keys == sorted(set(keys))


def grow(spec):
    tree, root = grown(spec['order']), spec['order'][0]
    assert tree.root.key == root and len(tree_keys := walked(tree, 2)) == 6 and spec['next'] not in tree_keys
    children = [name(tree.root.left), name(tree.root.right)]
    of = parent(tree, spec['of'])
    assert of[1] != str(root), 'the parent is not read off the first two answers'
    READ.clear()
    tree.insert(spec['next'])
    return children + of + [[str(k) for k in looked()], tree.height(tree.root)]


def shapes(spec):
    a, b = grown(spec['a']), grown(spec['b'])
    assert walked(a, 2) == walked(b, 2) and a.height(a.root) != b.height(b.root)
    *there, missing = spec['find']
    assert all(search(t, k)[0].key == k for t in (a, b) for k in there) and not any(search(t, missing)[0] for t in (a, b))
    return [len(search(t, k)[1]) for k in spec['find'] for t in (a, b)]


def odd(spec):
    at = {n['key']: Watched(n['key']) for n in spec['nodes']}
    tree = Tree()
    for n in spec['nodes']:
        if n['parent'] is None:
            tree.root = at[n['key']]
        else:
            assert getattr(at[n['parent']], n['side']) is None and (n['key'] < n['parent']) == (n['side'] == 'left'), 'each child fits its own parent'
            setattr(at[n['parent']], n['side'], at[n['key']])
    assert len(below(tree.root)) == len(at)
    lost = [k for k in at if search(tree, k)[0] is None]
    assert len(lost) == 1
    key, under = lost[0], parent(tree, lost[0])[1]
    wrong = []   # the nodes that have this key in the part where it does not belong
    for node in below(tree.root):
        for side in ('left', 'right'):
            if key in [n.key for n in below(getattr(node, side))] and (key < node.key) != (side == 'left'):
                wrong.append(str(node.key))
    assert len(wrong) == 1 and wrong[0] != under and at[key].left is None and at[key].right is None
    way = [str(k) for k in search(tree, key)[1]]
    above = at[int(under)]
    setattr(above, 'left' if above.left is at[key] else 'right', None)
    tree.insert(key)
    assert is_tree(tree) and search(tree, key)[0].key == key
    return [key, way] + parent(tree, key) + wrong


def walks(spec):
    tree = grown(spec['order'])
    assert sorted(spec['places']) == [1, 2, 3]
    return [[str(k) for k in walked(tree, place)] for place in spec['places']]


def take_out(tree, key):
    """The rule of the page with references: a leaf just goes, one child moves up, and with two children the smallest key of the right part
    takes the place while its old node goes out. It gives back how many children the node had, and the key that took the place."""
    node, (side, above) = search(tree, key)[0], (None, None)
    if node is not tree.root:
        side, above = parent(tree, key)
        above = search(tree, int(above))[0]
    kids = [x for x in (node.left, node.right) if x is not None]
    if len(kids) == 2:
        heir = node.right
        while heir.left is not None:
            heir = heir.left
        key = heir.key
        take_out(tree, key)
        node.key = key
        return 2, key
    child = kids[0] if kids else None
    if above is None:
        tree.root = child
    else:
        setattr(above, side.split()[0], child)
    return len(kids), child and child.key


def out(spec):
    back, cases = [], []
    for key in spec['goes']:
        tree = grown(spec['order'])
        above, near = parent(tree, key), search(tree, key)[0].right
        near = near and near.key
        had, now = take_out(tree, key)
        assert is_tree(tree) and walked(tree, 2) == sorted(set(spec['order']) - {key})
        place = search(tree, int(above[1]) if had == 0 else now)[0]
        if had == 2 and now != near:   # the key came from further down: the right child stays where it was, and what stands on its left is asked for
            cases.append('deep')
            back += [str(now), name(place.right), name(place.right.left)]
        else:
            cases.append((had, now == near))
            back += ([] if had == 0 else [str(now)]) + [name(place.left), name(place.right)]
    assert len(cases) == 4 and {c if c == 'deep' else c[0] for c in cases} == {0, 1, 2, 'deep'}
    return back


FITS = {'at_least': (min, lambda k, x: k >= x), 'at_most': (max, lambda k, x: k <= x), 'over': (min, lambda k, x: k > x), 'under': (max, lambda k, x: k < x)}
TEST = {'at_least': '<', 'at_most': '>', 'over': '<=', 'under': '>='}
LINES = ['best = here', 'best = here.key', 'here = here.left', 'here = here.right', 'return best']


@functools.lru_cache(None)
def body(job, a, first, second):
    """The printed body with the test of the job and with three lines in its gaps, as a method. It counts its rounds, because a wrong line may never end."""
    lines = [x.replace('here.key < need', f'here.key {TEST[job]} amount').replace('# (a) one line', a) for x in PAGE['long_enough']]
    i = next(i for i, x in enumerate(lines) if '# (b) two lines' in x)
    lines[i:i + 1] = [' ' * 8 + first, ' ' * 8 + second]
    w = next(i for i, x in enumerate(lines) if x.startswith('while'))
    lines[w + 1:w + 1] = ['    rounds.append(best)', '    if len(rounds) > 99: raise OverflowError']
    return method(['def find(self, amount, rounds):'] + ['    ' + x for x in lines])['find']


def best(job, keys, amount):
    """The price that the customer wants, found without any tree."""
    which, fits = FITS[job]
    return which([k for k in keys if fits(k, amount)], default=None)


@functools.lru_cache(None)
def three(job):
    """The only three lines of the list that do the job for every amount, in some trees of four prices."""
    good = []
    for lines in itertools.product(LINES, repeat=3):
        def right(order, amount):
            try:
                node = body(job, *lines)(grown(order), amount, [])
            except (OverflowError, AttributeError):   # it never ends, or it asks an empty side for its key
                return False
            want = best(job, order, amount)
            return node is None if want is None else isinstance(node, Watched) and node.key == want
        if all(right(order, amount) for order in itertools.permutations((3, 5, 7, 9)) for amount in range(2, 11)):
            good.append(list(lines))
    assert len(good) == 1, good
    return good[0]


def nearest(spec):
    job, tree, (one, two) = spec['job'], grown(spec['order']), spec['calls']
    lines = three(job)

    def call(amount):
        rounds = []
        node = body(job, *lines)(tree, amount, rounds)
        held = [n for n in dict.fromkeys(rounds + [node]) if n is not None]
        assert best(job, spec['order'], amount) == (node and node.key)
        return [str(n.key) for n in held]
    last = call(two)
    return lines + [call(one), f'${last[-1]}' if last else 'no bouquet']


def back(spec):
    place = {'pre-order': 1, 'post-order': 3}[spec['walk']]

    def built(keys):   # the root stands first or last, and the smaller keys are its left part
        if not keys:
            return None
        root = Watched(keys[0] if place == 1 else keys[-1])
        rest = [k for k in keys if k != root.key]
        root.left, root.right = built([k for k in rest if k < root.key]), built([k for k in rest if k > root.key])
        return root
    tree = Tree()
    tree.root = built(spec['file'])
    assert walked(tree, place) == spec['file'] and is_tree(tree)
    answers = [name(tree.root), name(tree.root.left), name(tree.root.right)] + parent(tree, spec['of'])
    for order, ask in zip(spec['orders'], spec['ask'], strict=True):
        other = grown(order)
        assert sorted(order) == sorted(spec['file'])
        answers += [parent(other, ask)[1], 'the same as before' if shape(other.root) == shape(tree.root) else 'another one']
    return answers


@functools.lru_cache(None)
def smallest(n):
    """The smallest height of a tree of n nodes, with every way to share the others between the two parts."""
    return -1 if n == 0 else 1 + min(max(smallest(i), smallest(n - 1 - i)) for i in range(n))


def line(spec):
    tree, low = grown(spec['order']), smallest(len(spec['order']))
    good = [f'order {i}' for i, o in enumerate(spec['orders'], 1) if (t := grown(o)).height(t.root) == low]
    assert len(good) == 1 and len(spec['orders']) == 3 and all(sorted(o) == sorted(spec['order']) for o in spec['orders'])
    return [tree.height(tree.root), len(search(tree, spec['find'])[1]), low] + good


KINDS = {'B4.1.4/grow': grow, 'B4.1.4/shapes': shapes, 'B4.1.4/odd': odd, 'B4.1.4/walks': walks, 'B4.1.4/out': out, 'B4.1.4/nearest': nearest, 'B4.1.4/back': back, 'B4.1.4/line': line}
