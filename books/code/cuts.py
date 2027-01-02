"""Questions of a decision tree: every cut of a table, how many labels it gets wrong, how mixed its two sides are (Gini), and the
tree that grows from it. A row is (values, label). A cut is (column, value): a value as large or larger goes to yes.
Flats A4.3.2, A4.3.3 and A4.3.10 use it."""
from fractions import Fraction
from functools import lru_cache


def count(rows, kinds):
    return tuple(sum(label == k for _, label in rows) for k in kinds)


def gini(rows):
    """0 when all rows have one label, 1/2 when two labels are there equally often."""
    n = len(rows)
    return 1 - sum(Fraction(sum(label == k for _, label in rows), n) ** 2 for k in {label for _, label in rows}) if n else Fraction(0)


def sides(rows, cut):
    column, value = cut
    return [r for r in rows if r[0][column] >= value], [r for r in rows if r[0][column] < value]


def wrong(rows):
    """How many rows do not have the label that most of them have."""
    return len(rows) - max((sum(label == k for _, label in rows) for k in {label for _, label in rows}), default=0)


def mixed(rows, cut):
    """The impurity of the two sides together, each side weighed by its size."""
    yes, no = sides(rows, cut)
    return (len(yes) * gini(yes) + len(no) * gini(no)) / len(rows)


def cuts(rows, columns):
    return [(c, v) for c in columns for v in sorted({r[0][c] for r in rows})[1:]]


def grow(rows, columns, depth=9):
    """The usual way: the cut that leaves the least mixed sides, and then the same again on each side."""
    if gini(rows) == 0 or depth == 0:
        return max(sorted({label for _, label in rows}), key=lambda k: sum(label == k for _, label in rows))
    cut = min(cuts(rows, columns), key=lambda c: (mixed(rows, c), c))
    yes, no = sides(rows, cut)
    return (cut, grow(yes, columns, depth - 1), grow(no, columns, depth - 1))


def ask(tree, values):
    """Walk down a tree (cut, yes, no) with the values of one row. What is no cut is a leaf."""
    while isinstance(tree, tuple):
        (column, value), yes, no = tree
        tree = yes if values[column] >= value else no
    return tree


def questions(tree):
    return 0 if not isinstance(tree, tuple) else 1 + questions(tree[1]) + questions(tree[2])


def fewest(rows, columns):
    """The smallest number of questions with which a tree gets every row right. All trees are tried."""
    rows = tuple(rows)

    @lru_cache(None)
    def go(rs, n):
        if wrong(rs) == 0:
            return True
        if n == 0:
            return False
        for cut in cuts(rs, columns):
            yes, no = map(tuple, sides(rs, cut))
            if any(go(yes, i) and go(no, n - 1 - i) for i in range(n)):
                return True
        return False
    return next(n for n in range(len(rows)) if go(rows, n))
