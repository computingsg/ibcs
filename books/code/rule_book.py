"""A page of rules in German, and four ways to play from it when nobody on the court reads German: the model behind flat
A1.4.1, interpreters, compilers, JIT and bytecode.

The page is a program with a loop. One player at a time does what a line says, and somebody has to bring each line from
German to the players:
  interpreter   says each line in English when it is needed, every time. Nothing is written down. In a computer: an interpreter.
  translator    writes every line in English the day before. In a computer: a compiler, and the English page is machine code.
  cards         speaks like the interpreter. When a line comes for the second time, it goes on a card, and the card is
                read from then on. In a computer: just-in-time (JIT) compilation.
  drawings      every line is drawn the day before. The players look a drawing up in a one-page key each time. In a
                computer: bytecode, and a virtual machine that interprets it.
  java          drawings, and a card for a drawing that comes back: bytecode, a virtual machine and a JIT compiler.

One cell is five seconds. Saying a line takes 2 cells, writing or drawing it takes 5, a look at the key 1, and doing what
the line says 1. A way is a pair: the cells of the day before, and the steps of the day.

    python3 books/code/rule_book.py      plays some short pages and checks them against numbers that were worked out by hand
"""
from collections import Counter, namedtuple

SECONDS, SAY, WRITE, LOOK, DO = 5, 2, 5, 1, 1

# kind: say, write, look or do. line: the number of the line on the page. cells: how long it takes.
Step = namedtuple('Step', 'kind line cells')
Way = namedtuple('Way', 'before day')


def order(lines, loop=None, rounds=1):
    """The numbers of the lines in the order in which they are done. loop=(2, 4) and rounds=3: lines 2 to 4, three times."""
    if loop is None: return list(range(1, lines + 1))
    top, bottom = loop
    return [*range(1, top), *list(range(top, bottom + 1)) * rounds, *range(bottom + 1, lines + 1)]


def times(lines_done, seen=Counter):
    """For each line that is done: its number, and for which time it comes."""
    so_far = seen()
    for n in lines_done:
        so_far[n] += 1
        yield n, so_far[n]


def interpreter(done, lines=None):
    return Way(0, [s for n in done for s in (Step('say', n, SAY), Step('do', n, DO))])


def translator(done, lines):
    """lines: how many lines are written the day before. That is every line of the page, or of the book."""
    return Way(lines * WRITE, [Step('do', n, DO) for n in done])


def cards(done, lines=None, at=2):
    """at: for which time a line has to come until it is written on a card."""
    steps = []
    for n, k in times(done):
        if k < at: steps.append(Step('say', n, SAY))
        if k == at: steps.append(Step('write', n, WRITE))
        steps.append(Step('do', n, DO))
    return Way(0, steps)


def drawings(done, lines):
    return Way(lines * WRITE, [s for n in done for s in (Step('look', n, LOOK), Step('do', n, DO))])


def java(done, lines, at=2):
    steps = []
    for n, k in times(done):
        if k < at: steps.append(Step('look', n, LOOK))
        if k == at: steps.append(Step('write', n, WRITE))
        steps.append(Step('do', n, DO))
    return Way(lines * WRITE, steps)


def cells(way, *kinds):
    """The cells of the day, of all steps or of some kinds only."""
    return sum(s.cells for s in way.day if not kinds or s.kind in kinds)


def count(way, kind):
    """How often somebody does this on the day: say a line, write one, look one up, do one."""
    return sum(s.kind == kind for s in way.day)


def total(way, games=1):
    """All cells for so many games, with the day before. What was written the day before is used in every game."""
    return way.before + games * cells(way)


def reached(way, line):
    """The cell of the day at which this line is needed for the first time."""
    t = 0
    for s in way.day:
        if s.line == line: return t
        t += s.cells
    raise ValueError(f'line {line} is never reached')


def first_game(a, b, most=10_000):
    """From which number of games on does b need fewer cells in all than a?"""
    return next((n for n in range(1, most) if total(b, n) < total(a, n)), None)


if __name__ == '__main__':
    # three potatoes, worked out by hand: 1, then 2 3 4 three times, then 5
    three = order(5, (2, 4), 3)
    assert three == [1, 2, 3, 4, 2, 3, 4, 2, 3, 4, 5] and order(3) == [1, 2, 3]
    a, b, c, d, e = interpreter(three), translator(three, 5), cards(three), drawings(three, 5), java(three, 5)
    assert [cells(w) for w in (a, b, c, d)] == [33, 11, 36, 22] and [w.before for w in (a, b, c, d)] == [0, 25, 0, 25]
    assert (count(a, 'say'), count(c, 'say'), count(c, 'write'), count(d, 'look')) == (11, 5, 3, 11)
    # by hand for the cards: 3, then 9 for the first round, 18 for the round that writes, 3 for the one that reads, and 3
    assert [sum(s.cells for s in c.day[i:j]) for i, j in ((0, 2), (2, 8), (8, 14), (14, 17), (17, 19))] == [3, 9, 18, 3, 3]
    assert cells(e) == 2 + 6 + 18 + 3 + 2 and reached(a, 5) == 30 and reached(b, 5) == 10
    # a page without a loop: a card is never written
    once = order(4)
    assert cards(once).day == interpreter(once).day and count(cards(once), 'write') == 0
    assert total(a, 2) == 66 and total(b, 2) == 47 and first_game(a, b) == 2 and first_game(b, a) == 1
    for w, name in ((a, 'interpreter'), (b, 'translator'), (c, 'cards'), (d, 'drawings'), (e, 'java')):
        print(f'{name:12} the day before {w.before:2}, on the day {cells(w):2} cells:', ' '.join(f'{s.kind}{s.line}' for s in w.day))
