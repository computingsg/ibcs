"""Six strips of wood go into the printed class Tree of the flat, one after the other. site/labs/b4-0104.js grows no tree: it
looks for the strip above each new one among those that came before it."""
from search_tree import Tree

KEYS = [17, 32, 48, 59, 74, 86]


def strips(here):
    return 0 if here is None else 1 + strips(here.left) + strips(here.right)


def run(s):
    keys, tree = [KEYS[i] for i in s['order']][:s['n']], Tree()
    for key in keys:
        tree.insert(key)
    height, above, ends = tree.height(tree.root), {}, []

    def walk(here, up, row):
        if here is not None:
            above[here.key] = up
            if row == height:
                ends.append(here.key)
            walk(here.left, here.key, row + 1)
            walk(here.right, here.key, row + 1)

    walk(tree.root, None, 0)
    way, here = [], tree.root
    while here is not None:                    # down on the higher side. If both are equal: to the left
        way.append(here.key)
        here = here.left if tree.height(here.left) >= tree.height(here.right) else here.right
    assert all(tree.search(k).key == k for k in keys) and way[-1] in ends
    return {'keys': keys, 'tree': [[k, above[k]] for k in sorted(above)], 'height': height, 'way': way, 'ends': len(ends),
            'left': strips(tree.root.left), 'right': strips(tree.root.right)}
