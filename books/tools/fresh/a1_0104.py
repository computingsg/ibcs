"""The answers to the fresh questions of flat A1.1.4 (site/fresh/a1-0104.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The rounds of "Fetch it!" are played by code/pouch.py, the model of the
flat's own pages."""
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import pouch as GAME  # noqa: E402

assert (GAME.LOOK, GAME.RUN) == (1, 10)
THINGS = {'b', 'c', 'r', 's', 'f'}


def played(calls):
    assert len(calls) == 8 and set(calls) <= THINGS and all(a != b for a, b in zip(calls, calls[1:])), 'no thing is called twice running'
    return calls


# ---------- question 1 ----------
def pouch(spec):
    calls, first = played(spec['calls']), spec['swap'] - 1
    rows = GAME.play(calls, 3)
    time = GAME.seconds(calls, 3)
    after = calls[:]
    after[first], after[first + 1] = after[first + 1], after[first]
    assert after != calls
    change = GAME.seconds(played(after), 3) - time
    return [['H' if row['hit'] else 'M' for row in rows], rows[-1]['pouch'], time,
            'shorter' if change < 0 else 'longer' if change else 'the same']


# ---------- question 3 ----------
def pockets(spec):
    calls, looks, run = played(spec['calls']), spec['looks'], spec['run']
    assert 1 <= spec['small'] < spec['large'] < len(set(calls)) and looks[0] < looks[1] < looks[2] < run
    ways = [('no pouch', 0, 0), ('the small pouch', spec['small'], looks[0]), ('the large pouch', spec['large'], looks[1]), ('the bag', 5, looks[2])]
    time = {name: GAME.seconds(calls, room, look, run) for name, room, look in ways}
    best = sorted(time, key=time.get)
    assert time[best[0]] < time[best[1]], 'one way is the fastest'
    found = [GAME.hits(calls, room) for _, room, _ in ways]
    assert found[1] < found[2] < found[3], 'a larger pouch has more hits, as the working says'
    return found[1:3] + [time[name] for name, _, _ in ways] + [best[0]]


# ---------- question 2: the same test, made with each kind of memory ----------
class Memory:
    """One number in a memory. `takes`: a running program can write there. `keeps`: it needs no power to hold its number."""

    def __init__(self, takes, keeps, held):
        self.takes, self.keeps, self.held = takes, keeps, held

    def write(self, number):
        if self.takes:
            self.held = number

    def power_off_and_on(self):
        if not self.keeps:
            self.held = None


SORTS = {'RAM': (True, False), 'ROM': (False, True), 'SSD': (True, True)}


def test(sort, held, wrote):
    """The two readings of the test."""
    memory = Memory(*SORTS[sort], held)
    if wrote is not None:
        memory.write(wrote)
    first = memory.held
    memory.power_off_and_on()
    return [first, memory.held]


def after(spec):
    def said(value):
        return 'nothing' if value is None else str(value)
    assert spec['held'] != spec['wrote']
    out = [said(x) for x in test(spec['known'], spec['held'], spec['wrote'])]
    for held, wrote, *noted in spec['tests']:
        assert held != wrote and sum(x == 'lost' for x in noted) == 1, 'one reading is missing'
        fits = [s for s in SORTS if all(n == 'lost' or n == got for n, got in zip(noted, test(s, held, wrote)))]
        assert 1 <= len(fits) <= 2
        out.append(' or '.join(fits))
    assert len(set(out[2:])) == 3, 'the three tests have three different answers'
    return out


# ---------- question 4: what each thing needs, and what each memory gives ----------
# a memory: does it keep its contents without power, can a running program write there, has it room for more than one
# value, and how far is it from the CPU (0 is inside it)
GIVES = {'a register': (False, True, False, 0), 'RAM': (False, True, True, 1), 'ROM': (True, False, True, 1), 'the SSD': (True, True, True, 2)}
# a thing: must it be there after a night without power, does it change or grow, is it more than one value, and how far
# from the CPU may it be
NEEDS = {
    'the first instructions that run when the power comes on': (True, False, True, 1),
    'the number that the CPU is adding to at this moment': (False, True, False, 0),
}
for text in ['the picture that goes to the screen next', 'the places of all the players on the field', 'the next second of the music',
             'the list of seats that are free on the next ferry', 'the ticket that is being drawn for the printer', 'the map that is on the screen now',
             'the photo that a customer is making brighter', 'the page that goes to the printer next', 'the small pictures that are on the screen now',
             'the scores of the games that are being played', 'the names that are being typed for the next game', 'the picture that is on the screen now',
             'the picture that the laser is drawing now', 'the list of lines for the next second of the show']:
    NEEDS[text] = (False, True, True, 1)
SMALL = ['the best scores of every player, this year and last', 'the prices, which change once a year', 'the number of prints on each day of the year', 'the best scores of each year', 'the number of visitors at each show']
LARGE = ['the 14 games that were bought', 'the photos of all the islands', 'the orders of the last three months, with their photos', 'the film clips that it shows between two games', 'the 40 shows that were made so far']
for text in SMALL + LARGE:
    NEEDS[text] = (True, True, True, 2)


def faults(text, memory):
    keep, change, many, far = NEEDS[text]
    keeps, takes, room, distance = GIVES[memory]
    return [say for say, bad in [('it is gone when the power comes back', keep and not keeps), ('it cannot be changed', change and not takes),
                                 ('there is no room for it', many and not room), ('the CPU waits too long for it', distance > far)] if bad]


def place(spec):
    found = [faults(*thing) for thing in spec['things']]
    assert all(memory == 'the SSD' for text, memory in spec['things'] if text in LARGE), 'a large thing elsewhere would have no room either'
    assert len(found) == 4 and sorted(map(len, found)) == [0, 0, 0, 1], 'one thing has one fault'
    at = [bool(f) for f in found].index(True)
    homes = [m for m in GIVES if not faults(spec['things'][at][0], m)]
    assert len(homes) == 1, 'one memory suits it'
    return ['ABCD'[at], found[at][0], homes[0]]


# ---------- question 7: the 100 values, one after the other ----------
WHERE = ['L1', 'L2', 'L3', 'RAM']


def levels(spec):
    ns, found = spec['ns'], [place for place, n in enumerate(spec['n']) for _ in range(n)]
    assert len(found) == 100 and ns == sorted(ns) and len(set(ns)) == 4

    def time(places, each):
        return sum(each[p] for p in places)
    shares = [time([p for p in found if p == place], ns) for place in range(4)]
    assert shares.count(max(shares)) == 1
    new = []
    for change in spec['changes']:
        places, each = found[:], ns[:]
        if 'place' in change:
            assert change['ns'] != each[change['place']]
            each[change['place']] = change['ns']
        if 'from' in change:
            for _ in range(change['n']):
                places[places.index(change['from'])] = change['to']
            assert change['to'] == change['from'] - 1 and change['from'] in places
            assert ('place' in change) == (change['to'] == 0), 'a larger L1 is a slower one, as the page says'
        new.append(time(places, each))
    return [time(found, ns), WHERE[shares.index(max(shares))], *new, 'A' if new[0] < new[1] else 'B' if new[1] < new[0] else 'both alike']


# ---------- question 6: gigabyte after gigabyte, into RAM while there is room, and onto the SSD after that ----------
def more(spec):
    out = []
    for day in spec['open']:
        assert day[0] == 1, 'the operating system is always there'
        use = [1 for need, is_open in zip(spec['needs'], day) if is_open for _ in range(need)]
        on_ssd = []
        for room in (spec['ram'], spec['ram'] + spec['plus']):
            left = 0
            for gigabyte in use:
                if room:
                    room -= gigabyte
                else:
                    left += gigabyte
            on_ssd.append(left)
        out += on_ssd + ['can' if on_ssd[1] < on_ssd[0] else 'cannot']
    return out


KINDS = {'A1.1.4/pouch': pouch, 'A1.1.4/after': after, 'A1.1.4/pockets': pockets, 'A1.1.4/place': place, 'A1.1.4/levels': levels, 'A1.1.4/more': more}
