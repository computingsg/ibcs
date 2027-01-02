"""Binary search trees as plain tuples: a second way beside the printed classes of search_tree.py and SearchTree.java.

A tree is None, or (key, left part, right part). The scripts that make the page data grow every tree of a page twice,
here and with the printed `insert`, and the two must be equal. The drawings (typeset/trees.typ) want a list instead,
one entry for each node: {"key": 65, "parent": 38, "side": "right"}. `nodes` makes that list and `from_nodes` reads it.

    python3 books/code/tree_model.py      runs the checks of this file on some hundred trees"""
import random


def put(tree, key):
    """The tree with one more key. A new key is always a leaf."""
    if tree is None:
        return (key, None, None)
    top, left, right = tree
    assert key != top, 'no two keys are equal'
    return (top, put(left, key), right) if key < top else (top, left, put(right, key))


def grow(keys):
    tree = None
    for key in keys:
        tree = put(tree, key)
    return tree


def looks(tree, key):
    """The keys of the nodes that a search looks at, the root first, and the node that it finds last."""
    seen = []
    while tree is not None:
        seen.append(tree[0])
        if key == tree[0]:
            return seen
        tree = tree[1] if key < tree[0] else tree[2]
    return seen


def height(tree):
    """The number of links on the longest way down: 0 for one node, -1 for no node."""
    return -1 if tree is None else 1 + max(height(tree[1]), height(tree[2]))


def walk(tree, place=2):
    """The keys as a walk prints them: place 1 is before both parts, 2 between them, 3 after both."""
    if tree is None:
        return []
    top, left, right = [tree[0]], walk(tree[1], place), walk(tree[2], place)
    return top + left + right if place == 1 else left + top + right if place == 2 else left + right + top


def smallest(tree):
    return tree[0] if tree[1] is None else smallest(tree[1])


def take_out(tree, key):
    """The tree without a key, by the three rules of the worked example: a leaf goes, one child moves up, and with two
    children the smallest key of the right part takes the place."""
    top, left, right = tree
    if key < top:
        return (top, take_out(left, key), right)
    if key > top:
        return (top, left, take_out(right, key))
    if left is None or right is None:
        return left or right
    heir = smallest(right)
    return (heir, left, take_out(right, heir))


def nodes(tree, parent=None, side=None):
    """The list for a drawing: a node, then its left part, then its right part."""
    if tree is None:
        return []
    top, left, right = tree
    return [{'key': top, 'parent': parent, 'side': side}] + nodes(left, top, 'left') + nodes(right, top, 'right')


def from_nodes(rows):
    def kid(key, side):
        found = [r for r in rows if r['parent'] == key and r['side'] == side]
        assert len(found) < 2, 'two children on one side'
        return build(found[0]) if found else None

    def build(row):
        return (row['key'], kid(row['key'], 'left'), kid(row['key'], 'right'))

    roots = [r for r in rows if r['parent'] is None]
    assert len(roots) == 1, 'a tree has one root'
    tree = build(roots[0])
    assert len(walk(tree)) == len(rows), 'a node hangs on nothing'
    return tree


def take_out_by_hand(rows, key):
    """The same removal on the list of a drawing, one line rubbed out and one line drawn at a time."""
    rows = [dict(r) for r in rows]
    at = {r['key']: r for r in rows}
    kids = {r['side']: r['key'] for r in rows if r['parent'] == key}
    if len(kids) < 2:
        for r in rows:
            if r['parent'] == key:
                r['parent'], r['side'] = at[key]['parent'], at[key]['side']
        return [r for r in rows if r['key'] != key]
    here = kids['right']
    while any(r['parent'] == here and r['side'] == 'left' for r in rows):
        here = next(r['key'] for r in rows if r['parent'] == here and r['side'] == 'left')
    rows = take_out_by_hand(rows, here)
    for r in rows:
        if r['key'] == key:
            r['key'] = here
        if r['parent'] == key:
            r['parent'] = here
    return rows


def read(root):
    """The same tuple from the objects of a printed class: any node with key, left and right."""
    return None if root is None else (root.key, read(root.left), read(root.right))


def is_search_tree(tree):
    """The rule for the whole part: the walk in order goes up all the way."""
    keys = walk(tree)
    return all(a < b for a, b in zip(keys, keys[1:]))


def fits_parents(tree):
    """The weaker rule: every child is on its side of its own parent, and nothing else is looked at."""
    if tree is None:
        return True
    top, left, right = tree
    return (left is None or left[0] < top) and (right is None or right[0] > top) and fits_parents(left) and fits_parents(right)


if __name__ == '__main__':
    dice = random.Random(4)
    for turn in range(400):
        keys = dice.sample(range(10, 100), dice.randint(1, 12))
        tree = grow(keys)
        assert walk(tree) == sorted(keys) and is_search_tree(tree) and fits_parents(tree)
        assert from_nodes(nodes(tree)) == tree and grow(walk(tree, 1)) == tree
        assert all(looks(tree, k)[-1] == k for k in keys) and max(len(looks(tree, k)) for k in keys) == height(tree) + 1
        gone = dice.choice(keys)
        smaller = take_out(tree, gone)
        assert walk(smaller) == sorted(set(keys) - {gone})
        by_hand = take_out_by_hand(nodes(tree), gone)
        assert (from_nodes(by_hand) if by_hand else None) == smaller
    print('tree_model.py: 400 trees grown, walked, drawn and cut in two ways')
