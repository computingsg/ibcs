"""The fresh questions of unit B4.1.2, answered again. site/fresh/b4-0102.js works with the places of a list and with formulas.
Here every answer comes from nodes and arrays that are really changed: the class Person and its walk from code/barber_queue.py, and
the lines that the question shows, run as they stand. Nothing here reads the script."""
import itertools

import barber_queue as Q
from printed import G2

CODE = 'B4.1.2/'


def nodes(first):
    """All nodes of a list that ends, in order."""
    out = []
    while first is not None:
        out.append(first)
        first = first.next
    return out


def name(node):
    return 'None' if node is None else node.who


# ---------- refs: three events one after another ----------
def refs(spec):
    def leads(names):   # where the head and every node lead, read from real nodes
        first = Q.queue(names)
        return {'head': name(first), **{x.who: name(x.next) for x in nodes(first)}}
    names, out = list(spec['start']), []
    for what, who, *rest in spec['events']:
        before = leads(names)
        if what == 'cut':
            assert who in names
            names.remove(who)
        else:
            assert who not in names
            names.insert(names.index(rest[0]) if rest else len(names), who)
        after = leads(names)
        changed = [x for x in after if x in before and after[x] != before[x]]
        assert len(changed) == 1, (spec, changed)   # one old reference at every event
        out += [changed[0], after[changed[0]] if what == 'cut' else after[who]]
        assert what == 'cut' or after[changed[0]] == who
    return out + [Q.walk(Q.queue(names))]


# ---------- lines: two lines with a bug ----------
def lines(spec):
    front, second = spec['names']

    def run(two, before=spec['before']):   # the two lines on real nodes. Gives back the nodes by name, and the first 40 names of a walk
        first = Q.queue(spec['tour'])
        here = {x.who: x for x in nodes(first)}
        scope = {front: here[before]}
        if spec['new']:
            here[spec['new']] = scope[second] = Q.Person(spec['new'])
        exec('\n'.join(two), {}, scope)
        return here, Q.walk(first, 40)

    def says(met):   # what the walk prints, in the words of the page
        if len(met) < 40:
            return ', '.join(met) + ', and then it ends'
        start = next(i for i in range(len(met)) if met[i] in met[:i])
        again = start - met.index(met[start])   # how long one round is
        shown = met[:start + (2 if again == 1 else again)]
        return ', '.join(shown) + ' and so on, without an end'
    assert [x.replace('null', 'None').rstrip(';') for x in spec['java']] == spec['lines'] and all(x.endswith(';') for x in spec['java'])
    tour, at = spec['tour'], spec['tour'].index(spec['before'])

    def want(at):   # the tour as it should be, when the node in front has the place `at`
        return tour[:at + 1] + ([spec['new']] + tour[at + 1:] if spec['new'] else tour[at + 2:])
    wanted, other = want(at), spec['new'] or tour[at + 1]
    here, met = run(spec['lines'])
    assert met != wanted   # there is a bug
    lost = [x for x in wanted if x not in met]
    # every line that could stand in place of one of the two, and every pair in which one line is changed, or the two change places
    sides = [front, second, front + '.next', second + '.next', front + '.next.next', second + '.next.next', 'None']
    every = [a + ' = ' + b for a in sides[:4] for b in sides if a != b]

    def works(two):   # at every place of the list, and not only at this one
        try:
            return all(run(two, tour[i])[1] == want(i) for i in range(len(tour) if spec['new'] else len(tour) - 1))
        except (AttributeError, NameError, UnboundLocalError):
            return False
    one, two = spec['lines']
    pairs = [[one, x] for x in every if x != two and works([one, x])] + [[x, two] for x in every if spec['new'] and x != one and works([x, two])]   # the page says when line 1 is right
    if not pairs:
        assert works([two, one])
        pairs = [[two, one]]
    good = [sorted({p[i] for p in pairs}) for i in (0, 1)]
    assert all(works(list(p)) for p in itertools.product(*good)), (spec, good)
    return [name(here[spec['before']].next), name(here[other].next), says(met), {'set': lost or ['none']}] + [
        {'text': [x + end for x in g for end in ('', ';')], 'code': True} for g in good[0 if spec['new'] else 1:]]


# ---------- place: an array and a linked list, changed at one place ----------
def moved(n, what, k):
    """An array of n items: how many of those that stay have another place afterwards."""
    old = list(range(1, n + 1))
    new = old[:k - 1] + old[k:] if what == 'out' else old[:k - 1] + [0] + old[k - 1:]
    return sum(old.index(x) != new.index(x) for x in new if x)


def looked_at(n, what, k):
    """Nodes that a program reads, from the head on, until it has the one whose reference must change."""
    first = Q.queue(range(1, n + 1))
    if what == 'out':
        target = next(x for x in nodes(first) if x.who == k)
    else:
        target = next((x for x in nodes(first) if x.who == k), None)
    here, seen, before = first, 0, None
    while here is not target:
        before, here, seen = here, here.next, seen + 1
    if what == 'out' and k > 1:   # the printed walk makes as many rounds
        copy = Q.queue(range(1, n + 1))
        Q.leave_after_me(copy, k)
        before.next = target.next
        assert Q.walk(copy, n) == Q.walk(first, n) == [x for x in range(1, n + 1) if x != k]
    return seen


def straight(f):
    """A count that is a straight line in n, carried back to n = 1 to 6."""
    at = {n: f(n) for n in range(15, 40)}
    step = at[16] - at[15]
    assert all(at[n] == at[15] + step * (n - 15) for n in at)
    return at[15], step, [at[15] + step * (n - 15) for n in range(1, 7)]


def place(spec):
    out = []
    for what, k in spec['events']:
        out += [moved(spec['n'], what, k), looked_at(spec['n'], what, k)]
    w, k = spec['rule']
    event = {'A': lambda n: ('out', k), 'B': lambda n: ('out', n - k + 1), 'C': lambda n: ('in', k), 'D': lambda n: ('in', n - k + 1)}[w]
    for count in (moved, looked_at):
        value, step, back = straight(lambda n: count(n, *event(n)))
        out.append({'counts': back} if step else value)
    return out


# ---------- last: a list that also knows its last node ----------
def steps(names, job, starts):
    """The fewest references from node to node that a program follows for one job, and the list after it. starts: 'head', or both."""
    what, place = (job + [0])[:2]
    after = {'e': names + [0], 'f': [0] + names, 'L': names[:-1], 'F': names[1:], 'o': names[:place - 1] + names[place:]}.get(what, names)
    first = Q.queue(names)
    row = nodes(first)
    if what in 'pr':                 # a piece is read: its own node
        target = row[place - 1] if what == 'p' else row[-1]
    else:                            # the old node whose reference is another one afterwards, if there is one
        leads = {x.who: name(x.next) for x in nodes(Q.queue(after))}
        changed = [x for x in row if x.who in leads and leads[x.who] != name(x.next)]
        assert len(changed) <= 1
        target = changed[0] if changed else None
    if target is None:
        return 0, after
    ways = []
    for here in ([row[0], row[-1]] if starts == 'both' else [row[0]]):
        n = 0
        while here is not None and here is not target:
            here, n = here.next, n + 1
        if here is target:
            ways.append(n)
    return min(ways), after


def last(spec):
    start, out = list(range(1, spec['n'] + 1)), []
    for job in spec['events']:
        out += [steps(start, job, 'head')[0], steps(start, job, 'both')[0]]
    w, k = spec['row']
    jobs = {'J': ['e'] * k, 'R': ['L'] * k, 'X': ['e'] * k + ['L']}[w]
    for starts in ('head', 'both'):
        names, total = start, 0
        for i, what in enumerate(jobs):
            one, names = steps(names, [what], starts)
            names = [x or 'new' + str(i) for x in names]
            total += one
        out.append(total)
    return out


# ---------- halving: the two searches of unit B2.4.2, run on ages, and a walk to every place that they read ----------
class Watched(list):
    """A list that notes every place at which an item is read."""
    def __init__(self, items):
        super().__init__(items)
        self.read = []

    def __getitem__(self, i):
        self.read.append(i + 1)
        return super().__getitem__(i)


SEARCH = {}
exec('\n'.join(G2['py'] + [''] + G2['lin']), SEARCH)


def once(places):
    """The places in the order in which they are read, a place that is read twice in a row only once."""
    return [x for i, x in enumerate(places) if i == 0 or x != places[i - 1]]


def halving(spec):
    ages = [90 + 3 * i for i in range(spec['n'])]
    goal = ages[spec['goal'] - 1]
    first = Q.queue(ages)

    def walk_to(place):   # steps from the first node to the one at this place
        here, n = first, 0
        while here.who != ages[place - 1]:
            here, n = here.next, n + 1
        return n
    half, plain = Watched(ages), Watched(ages)
    assert SEARCH['binary_search'](half, goal) == SEARCH['linear_search'](plain, goal) == spec['goal'] - 1
    looks, met = once(half.read), once(plain.read)
    steps = [walk_to(x) for x in looks]
    assert looks[0] * 2 == spec['n'] + 1 and met == list(range(1, spec['goal'] + 1))
    return [[str(x) for x in looks[1:]], [str(x) for x in steps[1:]], sum(steps), walk_to(met[-1]), len(looks), len(met)]


# ---------- bytes: every place and every node by itself ----------
def bytes_(spec):
    items = range(spec['n'])

    def array(places, size):
        return sum(size for _ in range(places))

    def linked(size):
        return sum(size + spec['ref'] for _ in items)
    out = []
    for size in spec['sizes']:
        out += [array(len(items), size), linked(size)]
    assert spec['holds'] in spec['sizes'] and spec['spots'] > spec['n']
    mine, other = array(spec['spots'], spec['holds']), linked(spec['holds'])
    assert mine != other
    return out + [mine, 'the array' if mine < other else 'the linked list']


# ---------- blocks: the table of a memory ----------
def blocks(spec):
    entry = dict(spec['table'])
    assert len(entry) == 12

    def follow(entry, first):   # the blocks of a show, and nothing else of the table
        row = [first]
        while entry[row[-1]] != 'end':
            row.append(int(entry[row[-1]]))
            assert len(row) <= len(entry)
        return row

    def read(entry, first, number):   # entries read until block `number` of the show is known
        here, n = first, 0
        for _ in range(number - 1):
            here, n = int(entry[here]), n + 1
        return here, n
    show = follow(entry, spec['start'])
    starts = [x for x in entry if entry[x] != 'free' and str(x) not in entry.values()]
    assert len(starts) == 2 and spec['start'] in starts   # two shows, and no block in both
    assert sorted(follow(entry, starts[0]) + follow(entry, starts[1])) == sorted(x for x in entry if entry[x] != 'free')
    numbers = [7 * i % (spec['long'] + 1) for i in range(1, spec['long'] + 1)] if spec['long'] % 7 != 6 else list(range(spec['long'], 0, -1))   # a long show, out of order
    assert len(set(numbers)) == spec['long']
    table = {x: str(y) for x, y in zip(numbers, numbers[1:])} | {numbers[-1]: 'end'}
    known, far = read(table, numbers[0], spec['far'])
    assert known == numbers[spec['far'] - 1]
    near, k = read(entry, spec['start'], spec['near'])
    assert near == show[spec['near'] - 1]
    before = next(x for x in entry if entry[x] == str(spec['ask']))
    start, side = spec['side']
    return [[str(x) for x in show], k, far, show.index(spec['ask']) + 1, before, list(range(start, start + side))[-1], 0]


KINDS = {CODE + f.__name__.rstrip('_'): f for f in (refs, lines, place, last, halving, bytes_, blocks)}
