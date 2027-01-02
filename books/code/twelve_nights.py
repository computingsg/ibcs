# Marbles upstairs, twelve nights and five things to tick: which of them come together? Used by flat A4.3.5.
#
#   python3 books/code/twelve_nights.py
#
# A row is a night, and a night is a set of letters: what happened between twelve and one. A rule has a left side (what you
# know) and a right side (what you want to know). Its three numbers are counted from the rows, as fractions, so that nothing
# is rounded before the end. The Apriori algorithm finds the groups that came on enough nights, small groups first.
# The nights are in knocks.json. They were made for the book and not measured.
import json, pathlib
from fractions import Fraction
from itertools import combinations

NAMES = dict(K='knocks', S='shower', P='pump on the roof', W='washing machine', R='rain')
NIGHTS = [frozenset(n) for n in json.loads((pathlib.Path(__file__).parent / 'knocks.json').read_text())['nights']]


def count(group, rows=NIGHTS):
    """In how many rows does everything of this group stand?"""
    return sum(set(group) <= row for row in rows)


def when(group, rows=NIGHTS):
    """The numbers of these rows, the first one is 1."""
    return [n for n, row in enumerate(rows, 1) if set(group) <= row]


def rule(left, right, rows=NIGHTS):
    """left -> right: how many rows hold both, and the support, the confidence and the lift."""
    both = count(set(left) | set(right), rows)
    confidence = Fraction(both, count(left, rows))
    return dict(both=both, support=Fraction(both, len(rows)), confidence=confidence, lift=confidence / Fraction(count(right, rows), len(rows)))


def apriori(things, least, rows=NIGHTS):
    """Level by level, small groups first: what is counted, and what stays because it stands in enough rows.
    A group is counted only when every group that is smaller by one thing has stayed."""
    levels, groups = [], [(t,) for t in things]
    while groups:
        counted = {g: count(g, rows) for g in groups}
        stay = [g for g in groups if counted[g] >= least]
        levels.append((counted, stay))
        size = len(groups[0]) + 1
        groups = [g for g in combinations(things, size) if all(part in stay for part in combinations(g, size - 1))]
    return levels


if __name__ == '__main__':                          # the worked examples of the flat
    for left in 'SR':
        r = rule(left, 'K')
        print(f"{NAMES[left]} -> knocks: {r['both']} nights, support {float(r['support']):.2f}, confidence {float(r['confidence']):.2f}, lift {float(r['lift']):.2f}")
    for counted, stay in apriori('KSPWR', 4):
        print(f'{len(counted)} counted, these came on at least 4 nights:', ', '.join(''.join(g) for g in stay))
