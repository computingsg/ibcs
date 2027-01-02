"""The same facts in other shapes than linked tables, for unit A3.4.1.

Every picture card of the new set has a back of its own. This file writes the backs as one wide table, as a table with a
row for every fact, and as documents. It also has a store that keeps its pairs only until a time, a map cut into squares,
rings of arrows, and rows that stand in the order of their key on several machines. Everything that is counted here is
counted in two ways, and the file stops when they do not agree.

  wide(backs), one_fact_a_row(backs)     two ways to keep the backs in tables
  document(card_no, back), lines_of()    a document as text, and as the lines of a listing
  page_of(person)                        what the app shows about one person, as a document and by the rows that it needs
  Promises                               key, value and the time at which both are thrown away. All of it lies in RAM
  near(you, places, metres)              first the squares round you, then the distances
  rings(arrows), best_rings(arrows)      who can help whom, all round
  stretches(keys, machines)              which machine has which part of the order

    python3 books/code/store_shapes.py   prints the two tables and the documents
"""
import json
import math
from itertools import combinations, permutations

import picture_cards as pc

# the backs of four cards of the new set, and of a fifth one
BACKS = {
    '012': {'title': 'Chapteh', 'players': 2, 'rules': ['feet only', 'count aloud']},
    '019': {'title': 'Dragon playground', 'made_of': 'mosaic', 'slides': 2},
    '034': {'title': 'Lift that skips floors', 'stops': [1, 5, 9], 'people': 8},
    '041': {'title': 'Myna with a chip', 'sound': 'call of a myna', 'seconds': 12}}
FIFTH = {'007': {'title': 'House gecko', 'film': 'gecko on a lamp', 'seconds': 20}}
for no, back in {**BACKS, **FIFTH}.items():
    assert pc.find('Card', card_no=no)[0]['title'] == back['title'], no


# ---------- tables and documents ----------
def wide(backs):
    """One row for each card, and a column for every field that any back has. None where a back has no such field."""
    cols = ['card_no']
    for back in backs.values():
        cols += [k for k in back if k not in cols]
    return cols, [[no] + [back.get(k) for k in cols[1:]] for no, back in backs.items()]


def count(backs):
    """Cells, filled cells and empty cells of the wide table: once by adding up the backs, once cell by cell."""
    cols, rows = wide(backs)
    filled = sum(1 + len(back) for back in backs.values())
    assert filled == sum(v is not None for r in rows for v in r)
    return len(cols) * len(rows), filled, len(cols) * len(rows) - filled


def one_fact_a_row(backs):
    """card_no, what, value. The title stays in the table Card, and every value is a text."""
    return [(no, k, ', '.join(map(str, v)) if isinstance(v, list) else str(v)) for no, back in backs.items() for k, v in back.items() if k != 'title']


def document(no, back):
    return {'card_no': no, **back}


def lines_of(doc, first=2):
    """A document on two lines: its first fields, then the others."""
    bits = [f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in doc.items()]
    lines = ['{ ' + ', '.join(bits[:first]) + ',', '  ' + ', '.join(bits[first:]) + ' }']
    assert json.loads(' '.join(lines)) == doc
    return lines


def more_than(docs, field, n):
    """What a document store gives for "all documents in which this field is larger than n"."""
    return [d['card_no'] for d in docs if field in d and d[field] > n]


def page_of(person):
    """The page of one person: the document, and the rows of the three tables that it is made from."""
    me = pc.find('Collector', collector_id=person)[0]
    copies = pc.find('Copy', owner=person)
    cards = {c['card_no']: pc.find('Card', card_no=c['card_no'])[0] for c in copies}
    doc = {**me, 'has': [{'copy_id': c['copy_id'], 'card_no': c['card_no'], 'title': cards[c['card_no']]['title']} for c in copies]}
    pc.same(f'SELECT copy_id, Copy.card_no, title FROM Copy JOIN Card ON Copy.card_no = Card.card_no WHERE owner = {person} ORDER BY copy_id', [tuple(h.values()) for h in doc['has']], ordered=True)
    return doc, [me] + copies + list(cards.values())


# ---------- a store in RAM ----------
minute = lambda s: int(s[:-3]) * 60 + int(s[-2:])


class Promises:
    """A value for a key, until a time. After that time, or after a power cut, the store knows nothing of it."""
    def __init__(self):
        self.ram = {}

    def put(self, key, value, ends):
        self.ram[key] = (value, minute(ends))

    def get(self, key, now):
        value, ends = self.ram.get(key, (None, 0))
        return value if ends > minute(now) else None

    def keys(self, now):
        return [k for k in self.ram if self.get(k, now) is not None]

    def power_cut(self):
        self.ram = {}


# ---------- a map in squares ----------
def square(p, metres=100):
    return p[0] // metres, p[1] // metres


def called(sq):
    """The name of a square: a letter from left to right, a number from top to bottom."""
    return 'ABCDEFGHIJ'[sq[0]] + str(sq[1] + 1)


def near(you, places, metres=100):
    """The places that are measured, and those of them that are near enough. Looking at every place finds the same ones."""
    a, b = square(you, metres)
    measured = [p for p in places if abs(square(p)[0] - a) <= 1 and abs(square(p)[1] - b) <= 1]
    found = [p for p in measured if math.dist(you, p) <= metres]
    assert found == [p for p in places if math.dist(you, p) <= metres]
    return measured, found


# ---------- rings ----------
def rings(arrows, longest=5):
    """Every ring, written from its first name on: each one points at the next, and the last one at the first."""
    names = sorted({x for a in arrows for x in a})
    by_trying = {r for n in range(2, min(longest, len(names)) + 1) for r in permutations(names, n) if r[0] == min(r) and all((r[i], r[(i + 1) % n]) in arrows for i in range(n))}

    def walk(path):
        for a, b in arrows:
            if a == path[-1]:
                if b == path[0] and len(path) > 1: yield tuple(path)
                elif b > path[0] and b not in path and len(path) < longest: yield from walk(path + [b])
    assert by_trying == {r for s in names for r in walk([s])}
    return sorted(by_trying, key=lambda r: (len(r), r))


def best_rings(arrows):
    """The choices of rings, none of which share a name, that help the most, and how many that is."""
    every, found = rings(arrows), {}
    for k in range(1, len(every) + 1):
        for some in combinations(every, k):
            names = [x for r in some for x in r]
            if len(names) == len(set(names)): found.setdefault(len(names), []).append(some)
    return max(found), found[max(found)]


# ---------- rows in the order of their key, on several machines ----------
def stretches(keys, machines):
    """The machine of each key: the sorted keys are cut into stretches of the same length, one for each machine."""
    order = sorted(keys)
    assert len(order) % machines == 0
    return {k: i * machines // len(order) for i, k in enumerate(order)}


if __name__ == '__main__':
    cols, rows = wide(BACKS)
    pc.show(cols, [['' if v is None else ', '.join(map(str, v)) if isinstance(v, list) else v for v in r] for r in rows])
    print()
    pc.show(('card_no', 'what', 'value'), one_fact_a_row(BACKS))
    print()
    for no, back in BACKS.items():
        print('\n'.join(lines_of(document(no, back))))
