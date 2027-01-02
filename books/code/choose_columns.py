"""Unit A4.2.2: columns are tried one by one, in sets, and sets are built up or taken apart. It reads the rows of Blk 4
   (knocks.json). Plain Python. The signs on the train, the cries and the magnets are made for the book."""
import json, pathlib
from itertools import combinations

HERE = pathlib.Path(__file__).parent
COLUMNS = ['knocks', 'gap', 'loud', 'hour', 'floor']


def sounds(name='labelled'):
    return json.loads((HERE / 'knocks.json').read_text())[name]


def fewer(part):
    """The mistakes when a whole side gets the maker that most of its sounds have."""
    pipes = sum(r['maker'] == 'pipe' for r in part)
    return min(pipes, len(part) - pipes)


def cuts(column, rows):
    """Every cut 'so many or more' through one column, with its mistakes."""
    return [(v, fewer([r for r in rows if r[column] < v]) + fewer([r for r in rows if r[column] >= v]))
            for v in sorted({r[column] for r in rows})[1:]]


def fewest(columns, questions, rows):
    """The fewest mistakes of a tree that may ask so many questions about these columns."""
    best = fewer(rows)
    if questions == 0 or best == 0: return best
    for c in columns:
        for v in sorted({r[c] for r in rows})[1:]:
            low, high = [r for r in rows if r[c] < v], [r for r in rows if r[c] >= v]
            for k in range(questions):
                best = min(best, fewest(columns, k, low) + fewest(columns, questions - 1 - k, high))
    return best


def adding(columns, score):
    """Starts with no column and adds one in each round, as long as it helps. At a tie the one that stands first."""
    kept, best, rounds = [], None, []
    while len(kept) < len(columns):
        tries = [(score(tuple(kept + [c])), i, c) for i, c in enumerate(columns) if c not in kept]
        rounds.append([(c, s) for s, _, c in tries])
        s, _, c = min(tries)
        if best is not None and s >= best: break
        kept.append(c)
        best = s
    return kept, best, rounds


def leaving_out(columns, score):
    """Starts with all columns and takes one out in each round, as long as nothing gets worse. At a tie the one that stands first."""
    kept, best, rounds = list(columns), score(tuple(columns)), []
    while len(kept) > 1:
        tries = [(score(tuple(x for x in kept if x != c)), i, c) for i, c in enumerate(kept)]
        rounds.append([(c, s) for s, _, c in tries])
        s, _, c = min(tries)
        if s > best: break
        kept.remove(c)
        best = s
    return kept, best, rounds


def sets_of(columns, n):
    return list(combinations(columns, n))


# eight evenings on a train: the signs that somebody gave shortly before the stop, and whether this person got off
SIGNS = ['phone', 'bag', 'looks up', 'earphones']
TRAIN = [(['looks up'], True), (['phone', 'bag'], True), ([], False), (['phone', 'bag', 'earphones'], True),
         (['looks up'], False), (['phone', 'bag'], True), (['earphones'], False), (['looks up', 'earphones'], True)]

# twenty cries of one baby: the signs A to D that were there, hungry or not, and how often
CRIES = [('', False, 1), ('D', False, 3), ('C', False, 5), ('BD', False, 1), ('BCD', True, 2),
         ('AC', False, 1), ('AC', True, 1), ('ACD', True, 2), ('ABCD', True, 4)]


def cry_mistakes(signs):
    """A table of all patterns of these signs. Each pattern says what was true more often."""
    seen = {}
    for there, hungry, n in CRIES:
        seen.setdefault(tuple(s in there for s in signs), [0, 0])[hungry] += n
    return sum(min(v) for v in seen.values())


# two bar magnets: the pole at the left, the pole at the right, and what was seen
MAGNETS = [('N', 'N', 'push'), ('S', 'N', 'pull'), ('N', 'S', 'pull'), ('S', 'S', 'push')]
