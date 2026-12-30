# Which orders of return can a pile of stools give? The stools go on the pile in a fixed order, and the top one
# may be taken back at any time. The model tries every way to mix the pushes and the pops.
from math import factorial


def orders(n):
    """Every order in which stools 1 to n can come back when they go on the pile in the order 1 to n."""
    found = set()

    def go(next_in, pile, out):
        if len(out) == n:
            found.add(tuple(out))
            return
        if next_in <= n:
            go(next_in + 1, pile + [next_in], out)
        if pile:
            go(next_in, pile[:-1], out + [pile[-1]])

    go(1, [], [])
    return sorted(found)


def calls(pushed, popped):
    """The calls that turn the order of the pushes into the order of the pops, as a list of "push" and "pop".
    None when no mix of calls can do it."""
    pile, waiting, done = [], list(pushed), []
    for wanted in popped:
        while waiting and (not pile or pile[-1] != wanted):
            pile.append(waiting.pop(0))
            done.append('push')
        if not pile or pile[-1] != wanted:
            return None
        pile.pop()
        done.append('pop')
    return done


def table(sizes):
    """For each number of stools: how many orders of return can happen, and how many orders there are in all."""
    return [{'stools': n, 'can': len(orders(n)), 'all': factorial(n)} for n in sizes]


if __name__ == '__main__':
    for row in table(range(1, 11)):
        print(row['stools'], 'stools:', row['can'], 'of', row['all'], 'orders can happen')
