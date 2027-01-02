"""Slips, names, spares and tags: the model behind unit A2.2.2, servers.

In the club, only the organizer has the list of pen names with their numbers. The helper at the table asks once, and gets a
slip that is good for some evenings. In a network the organizer's list is a DNS server, the slips are a cache, and the
evenings are the time to live.

  week(notes, keep, moved)     a week of notes for one player, with slips that are good for `keep` evenings
  Resolver()                   a DNS server that asks the root, then on from there, and remembers what it was told
  arrives(sent, every, off)    when a mail is on the other server, if that one is off for some hours
  walks(wishes)                how many of the wishes need a walk, if the helper keeps every answer
  tags(lists, guests)          the numbers that guests get from several helpers, by turns
  saved(recipe, changes, lock) one file on a file server, and people who open it, change one thing and save it
  broken(reports)              which servers can be out of order, so that every report fits
  needed(requests, one)        how many web servers a site needs

What the model leaves out: a real DNS server also asks for names that do not exist, and asks again when nobody answers.

    python3 books/code/servers.py      prints the week of the worked example, and the way of one name
"""
from collections import namedtuple
from itertools import combinations
from math import ceil

DAYS = ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')

# asks: the helper goes to the organizer. old: the number that is used is no longer right. arrive: notes that reach the player
Evening = namedtuple('Evening', 'day notes asks old arrive')


def week(notes, keep, moved):
    """notes: how many for each evening. keep: a slip is good for so many evenings, and the evening of the question is the
    first of them. moved: from this evening on (0 is Monday) the organizer's list has the new number."""
    log, slip = [], None                     # slip: (the evening on which it ends, was it made before the move?)
    for d, n in enumerate(notes):
        asks = n > 0 and (slip is None or d >= slip[0])
        if asks: slip = (d + keep, d < moved)
        old = n > 0 and slip[1] and d >= moved
        log.append(Evening(DAYS[d % 7], n, asks, old, 0 if old else n))
    return log


def asked(log):
    return sum(e.asks for e in log)


def wrong(log):
    return sum(e.notes - e.arrive for e in log)


class Resolver:
    """The DNS server of a school or a provider. It starts with an empty cache, and here no answer runs out."""

    def __init__(self, keeps=True):
        self.keeps, self.cache = keeps, set()

    def asks(self, name):
        """The servers that it must ask for a name such as www.tide.example, one after the other. Read from the right."""
        parts = name.split('.')
        zones = ['.'.join(parts[i:]) for i in range(len(parts) - 1, 0, -1)]      # example, tide.example
        steps = [('root', zones[0]), *zip(zones, zones[1:] + [name])]            # who is asked, and what for
        known = [i for i, (_, answer) in enumerate(steps) if answer in self.cache]
        todo = steps[known[-1] + 1:] if known else steps
        if self.keeps: self.cache |= {answer for _, answer in todo}
        return [who for who, _ in todo]


def arrives(sent, every, off):
    """Minutes after midnight. The server of the sender tries at once and then every `every` minutes. off: (from, until)."""
    minute = sent
    while off[0] <= minute < off[1]: minute += every
    return minute


def walks(wishes, keeps=True):
    kept, walked = set(), []
    for w in wishes:
        if w not in kept: walked.append(w)
        if keeps: kept.add(w)
    return walked


def tags(lists, guests):
    """Guest 1 comes to the first helper, guest 2 to the second, and so on by turns."""
    lists = [iter(x) for x in lists]
    return [next(lists[g % len(lists)]) for g in range(guests)]


def saved(recipe, changes, lock=False):
    """Everybody opens the file at the same moment and saves the whole of it, one after the other. With a lock the second one
    has to wait until the first has saved, and opens the file only then."""
    file = dict(recipe)
    copies = [dict(recipe) for _ in changes]
    for copy, change in zip(copies, changes):
        if lock: copy = dict(file)
        copy.update(change)
        file = copy
    return file


SERVERS = ('DHCP', 'DNS', 'file', 'mail', 'proxy', 'web')


def broken(reports):
    """reports: for each one a test that gets the set of servers that are out of order."""
    return [set(b) for k in range(len(SERVERS) + 1) for b in combinations(SERVERS, k) if all(r(set(b)) for r in reports)]


def needed(requests, one):
    return ceil(requests / one)


def check():
    log = week([1] * 7, 3, 7)
    assert [e.asks for e in log] == [True, False, False, True, False, False, True] and wrong(log) == 0
    assert asked(week([1] * 7, 1, 2)) == 7 and wrong(week([1] * 7, 1, 2)) == 0, 'who asks on every evening is never wrong'
    r = Resolver()
    assert r.asks('a.b.example') == ['root', 'example', 'b.example'] and r.asks('a.b.example') == [] and r.asks('c.b.example') == ['b.example']
    assert Resolver(keeps=False).asks('a.b.example') * 2 == (lambda x: x.asks('a.b.example') + x.asks('a.b.example'))(Resolver(keeps=False))
    assert arrives(60, 30, (50, 100)) == 120 and arrives(10, 30, (50, 100)) == 10
    assert walks('aba') == ['a', 'b'] and walks('aba', keeps=False) == ['a', 'b', 'a']
    assert tags([range(1, 9)], 3) == [1, 2, 3] and tags(['abc', 'xyz'], 3) == ['a', 'x', 'b']
    assert saved({'a': 1, 'b': 1}, [{'a': 2}, {'b': 2}]) == {'a': 1, 'b': 2} and saved({'a': 1, 'b': 1}, [{'a': 2}, {'b': 2}], lock=True) == {'a': 2, 'b': 2}


check()

if __name__ == '__main__':
    for e in week([3, 2, 4, 1, 2, 5, 3], 3, 4):
        print(e.day, e.notes, 'asks' if e.asks else 'has the slip', 'the old number' if e.old else '')
    print('www.tide.example, with an empty cache:', Resolver().asks('www.tide.example'))
