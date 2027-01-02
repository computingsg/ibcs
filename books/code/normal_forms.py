"""Which column of a table depends on which, which columns can be its key, and which normal form it has reached.

A rule is given by hand, as data, because it is a fact of the world: (('series',), ('border',)) says that border depends
on series. Every set of columns is tried, so nothing is left to the eye.

  reach(cols, rules)        all columns that these columns decide, one step after another
  keys(table, rules)        every smallest set of columns that decides the whole table
  form(table, rules)        0, 1, 2 or 3, and the first rule that keeps the table from going on
  breaks(rows, a, b)        the pairs of rows that speak against a rule: the same in a, different in b

    python3 books/code/normal_forms.py      tries the program on tables whose forms are known
"""
from itertools import combinations


def reach(cols, rules):
    have = set(cols)
    while True:
        new = {b for a, bs in rules if set(a) <= have for b in bs} - have
        if not new:
            return have
        have |= new


def keys(table, rules):
    found = []
    for n in range(1, len(table) + 1):
        for some in combinations(table, n):
            if reach(some, rules) >= set(table) and not any(set(k) <= set(some) for k in found):
                found.append(some)
    return found


def form(table, rules, one_value=True):
    """one_value: does each cell hold one value? That is a question of what the table is asked, so it is given too.
    Every key counts, not only the one that somebody has chosen: this is the strict reading of 2NF and 3NF."""
    if not one_value:
        return 0, None
    all_keys = keys(table, rules)
    outside = [c for c in table if not any(c in k for k in all_keys)]
    for key in all_keys:
        for n in range(1, len(key)):
            for part in combinations(key, n):
                hit = [c for c in outside if c in reach(part, rules)]
                if hit:
                    return 1, (part, tuple(hit))
    for n in range(1, len(table)):
        for some in combinations(table, n):
            got = reach(some, rules)
            if got >= set(table):
                continue
            hit = [c for c in outside if c in got and c not in some]
            if hit:
                return 2, (some, tuple(hit))
    return 3, None


def breaks(rows, a, b):
    """Rows are counted from 1."""
    a, b = (a,) if isinstance(a, str) else a, (b,) if isinstance(b, str) else b
    return [(i + 1, j + 1) for (i, r), (j, s) in combinations(enumerate(rows), 2)
            if all(r[x] == s[x] for x in a) and any(r[x] != s[x] for x in b)]


def check():
    # tables of the textbooks: one for each form, and one with two keys
    assert keys('abc', [('a', 'bc')]) == [('a',)] and form('abc', [('a', 'bc')]) == (3, None)
    assert form('abcd', [('ab', 'cd'), ('a', 'c')]) == (1, (('a',), ('c',)))
    assert form('abc', [('a', 'b'), ('b', 'c')]) == (2, (('b',), ('c',)))
    assert keys('abc', [('ab', 'c'), ('c', 'a')]) == [('a', 'b'), ('b', 'c')] and form('abc', [('ab', 'c'), ('c', 'a')])[0] == 3
    assert form('ab', [], False) == (0, None) and keys('ab', []) == [('a', 'b')]
    rows = [dict(a=1, b=1), dict(a=1, b=2), dict(a=2, b=2)]
    assert breaks(rows, 'a', 'b') == [(1, 2)] and breaks(rows, 'b', 'a') == [(2, 3)] and breaks(rows, ('a', 'b'), 'a') == []


check()

if __name__ == '__main__':
    print('the samples come out as they should')
