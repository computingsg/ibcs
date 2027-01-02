"""The answers to the fresh questions of unit A3.4.4 (site/fresh/a3-0404.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Photos and pictures are dealt out one by one, as one deals cards. The desk sends
each message, and each town keeps a state of its own. Two gates keep two lists, and the lists are put together when the line
is back. Every set of machines is tried, and every minute at which a change can arrive. The changes of the engineers run as
UPDATE ... WHERE in SQLite, which says by itself how many rows it has changed."""
import itertools
import sqlite3


def clock(minute):
    return '%d:%02d' % divmod(minute, 60)


def deal(how_many, machines):
    """Number 0 goes to machine 0, number 1 to machine 1, and so on, round and round."""
    return list(itertools.islice(itertools.cycle(range(machines)), how_many))


# ---------- question 2: three questions, and the machines that could have an answer ----------
def wake(spec):
    m, by_year = spec['m'], spec['by'] == 'year'
    lies = deal(spec['all'] + 100, m)                                                        # rule 2, for every plate
    if by_year:
        every = list(range(spec['homes'][0][0], spec['homes'][-1][1] + 1))
        home = {y: [i for i, (first, last) in enumerate(spec['homes']) if first <= y <= last] for y in every}
    else:
        every = sorted({t for a in spec['asks'] for t in a.get('by', [])} | {t for h in spec['homes'] for t in h} | {spec['fresh'][1], 'a town that no list names'})
        home = {t: [i for i, h in enumerate(spec['homes']) if t in h] or [m - 1] for t in every}
        assert spec['homes'][-1] == []
    assert all(len(h) == 1 for h in home.values()), 'a year or a town with no machine, or with two'
    home = {x: h[0] for x, h in home.items()}
    assert sum(spec['rows']) == spec['all'] and min(spec['rows']) > 0 and spec['all'] % m == 0

    def must_ask(ask, rule):
        """The machines that could hold one of the rows that the question is about."""
        plates = ask.get('no') or range(1, spec['all'] + 1)
        towns = ask.get('by') or every
        if ask['a'] == 'span':
            towns = range(ask['by'][0], ask['by'][1] + 1)
        if ask['a'] == 'oldest':
            if rule == 1:                                                                    # from the first year on, until a machine has a photo
                seen = []
                for year in every:
                    if home[year] not in seen:
                        seen.append(home[year])
                    if spec['rows'][home[year]]:
                        return len(seen)
            return m
        return len({home[t] for t in towns} if rule == 1 else {lies[p] for p in plates})
    plate, by = spec['fresh']
    assert plate > spec['all']
    out, sums = [home[by], lies[plate]], [0, 0]
    for ask, times in zip(spec['asks'], spec['times']):
        for rule in (1, 2):
            n = must_ask(ask, rule)
            out.append(n)
            for _ in range(times):
                sums[rule - 1] += n
    assert sums[0] != sums[1]
    return out + sums + ['rule 1' if sums[0] < sums[1] else 'rule 2']


# ---------- question 3: all the pictures, with one machine more ----------
def grow(spec):
    n, slots, count = spec['n'], spec['slots'], spec['all']
    old, new, slot = (deal(max(count, 1000), k) for k in (n, n + 1, slots))
    owner = {s: s * n // slots for s in range(slots)}                                       # slot by slot, as many for each machine
    for i, given in enumerate(spec['given']):
        for s in given:
            assert owner[s] == i, 'a machine gives away a slot that it does not have'
            owner[s] = n
    assert len({list(owner.values()).count(i) for i in range(n + 1)}) == 1, 'not as many slots for each machine in the end'
    at_first = {s: s * n // slots for s in range(slots)}
    moves = lambda number: owner[slot[number]] != at_first[slot[number]]
    return (['stays' if old[x] == new[x] else 'has to move' for x in spec['six']]
            + [slot[x] for x in spec['ask']] + [{'set': [x for x in spec['six'] if moves(x)]}]
            + [sum(old[x] != new[x] for x in range(count)), sum(moves(x) for x in range(count))])


# ---------- question 4: a desk, some towns, and every message that goes ----------
class Town:
    def __init__(self, word, minute=0):
        self.word, self.minute, self.state = word, minute, 'free'

    def ready(self):
        if self.word == 'yes':
            self.state = 'promised'
        return self.word

    def do_it(self):
        assert self.state in ('promised', 'shut')
        self.state = 'shut'
        return 'done'

    def leave_it(self):
        self.state = 'free'


def day(words, until=None):
    """One day without a lost message: how many messages there are, and what the desk says."""
    towns, sent, yes = [Town(*w) if w else None for w in words], 0, 0
    for t in towns:
        sent += 1                                                                            # ready?
        if t:
            sent += 1                                                                        # yes, or no
            yes += t.ready() == 'yes' and (until is None or t.minute <= until)
    go = yes == len(towns)
    for t in towns:
        sent += 1                                                                            # do it, or leave it
        if go:
            sent += t.do_it() == 'done'
        elif t:
            t.leave_it()
    return sent, go


def silent(spec):
    end, n, says = spec['start'] + spec['wait'], spec['towns'], spec['says']
    assert len(says) == n
    sent, go = day(says, end)
    in_time = [s[0] if s and s[1] <= end else None for s in says]
    out = ['do it' if go else 'leave it', 'every town has said yes' if go else 'a town has said no' if 'no' in in_time else 'an answer is missing']
    if go:
        for i in range(n):                                                                   # all that can have happened to the two messages between the desk and this town
            states = set()
            for lost in (None, 'do it', 'done'):
                town, heard = Town('yes'), None
                town.ready()
                if lost != 'do it':
                    heard = town.do_it() if lost != 'done' else (town.do_it(), None)[1]
                if (heard == 'done') == (i not in spec['quiet']):
                    states.add(town.state)
            out.append('shut, for sure' if states == {'shut'} else 'it may be either' if states == {'shut', 'promised'} else 'not shut, for sure')
        names = ['ABCD'[i] for i in spec['quiet']]
        out.append('tells %s once more: do it' % ('town ' + names[0] if len(names) == 1 else 'towns ' + ', '.join(names[:-1]) + ' and ' + names[-1]))
    else:
        towns = [Town(*s) if s else Town(None) for s in says]
        for t, s in zip(towns, says):
            if s:
                t.ready()
        out += ['may say yes' if t.state == 'free' else 'must wait for the desk' for t in towns] + [sum(t.state == 'shut' for t in towns)]
    return out + [sent, day([['yes', 0]] * spec['more'])[0]]


# ---------- question 5: two lists with a cut line between them ----------
def cut(spec):
    start, end = spec['cut']
    stands = {c: 'north' for c in range(1, 7)} | {c: 'south' for c in range(7, 13)}
    other = {'north': 'south', 'south': 'north'}

    def lists(at):
        """What each gate has in its list at this minute: cart to (time of the call, caller)."""
        has = {'north': {}, 'south': {}}
        for minute, gate, cart, who in spec['calls']:
            if minute < at:
                has[gate][cart] = (minute, who)
                if not start <= minute < end:
                    has[other[gate]][cart] = (minute, who)
        return has
    now, last = lists(spec['moment']), lists(end)
    assert start < spec['moment'] < end and all(c[0] != spec['moment'] for c in spec['calls'])
    merged = {cart: max(has[cart] for has in last.values() if cart in has)[1] for cart in {c for has in last.values() for c in has}}
    better, later = {}, 0
    for minute, gate, cart, who in spec['calls']:
        if start <= minute < end and stands[cart] != gate:
            later += 1
        elif cart not in better:
            better[cart] = who
    return (['caller %d' % now[gate][cart][1] if cart in now[gate] else 'nobody' for cart, gate in spec['looks']]
            + [merged[c] for c in spec['now']] + [len({c[3] for c in spec['calls']} - set(merged.values()))] + [better[spec['better']], later])


# ---------- question 6: every set of machines ----------
def heard(spec):
    n, w, top = spec['n'], spec['heard'], max(spec['rows'])
    assert spec['rows'].count(top) == w
    sets = lambda k: [set(c) for c in itertools.combinations(range(n), k)]
    sure = lambda have, asked: all(a & h for a in sets(asked) for h in sets(have))           # whoever has it and whoever is asked, they meet
    version, flag = max((spec['rows'][i], spec['flags'][i]) for i in spec['ask'])
    fewest = min(k for k in range(1, n + 1) if sure(w, k))
    change = max(down for down in range(n + 1) if any(len(up) >= w for up in sets(n - down)))
    answer = max(down for down in range(n + 1) if sure(w, n - down))
    return [version, flag, fewest, change, answer] + ['never misses it' if sure(*rule) else 'can miss it' for rule in spec['rules']]


# ---------- question 8: every minute at which the change can have come ----------
HARM = ('ticket', 'bid', 'money', 'key card', 'pills', 'power line', 'track', 'last place')            # an old answer does harm
AFTER = ('riddle', 'replies', 'below a photo', 'corrections', 'invitation', 'cat', 'puzzle', 'votes')   # one thing answers another one
COUNTS = ('song', 'drawing', 'stories', 'game', 'picture', 'steps', 'stars', 'cook')                    # nobody minds an old number or picture


def seen(spec):
    first, out = min(r[0] for r in spec['rows']), []
    for machine in 'BC':
        shown = [(t, hall) for t, m, hall in spec['rows'] if m == machine]
        fits = [come for come in range(first, spec['rows'][-1][0] + 2) if all(hall == (spec['is'] if t >= come else spec['was']) for t, hall in shown)]
        assert fits[0] - 1 >= spec['at'], 'the change would reach %s before it is made' % machine
        out += [clock(fits[0] - 1), clock(fits[-1])]
    true = lambda minute: spec['is'] if minute >= spec['at'] else spec['was']
    assert all(hall == true(t) for t, m, hall in spec['rows'] if m == 'A')
    out.append(sum(hall != true(t) for t, _, hall in spec['rows']))
    for case in spec['cases']:
        kinds = [p for p, words in (('strong', HARM), ('causal', AFTER), ('eventual', COUNTS)) if any(w in case for w in words)]
        assert len(kinds) == 1, case
        out += kinds
    return out


# ---------- question 10: an UPDATE that changes one row, or none ----------
def again(spec):
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Piece (piece INTEGER PRIMARY KEY, version INTEGER)')
    db.executemany('INSERT INTO Piece VALUES (?, ?)', zip(spec['pieces'], spec['versions']))
    saw, out = {}, []
    for minute, who, does, piece in spec['rows']:
        if does == 'opens':
            saw[who] = (piece, db.execute('SELECT version FROM Piece WHERE piece = ?', (piece,)).fetchone()[0])
        else:
            assert saw[who][0] == piece
            done = db.execute('UPDATE Piece SET version = version + 1 WHERE piece = ? AND version = ?', saw[who]).rowcount
            out.append('saved' if done else 'refused')
    out += [db.execute('SELECT version FROM Piece WHERE piece = ?', (p,)).fetchone()[0] for p in spec['pieces']]
    opens, saves, comes = ([r for r in spec['rows'] if r[0] == minute][0] for minute in spec['lock'])
    assert opens[2] == comes[2] == 'opens' and saves[2] == 'sends' and opens[1] == saves[1] != comes[1] and opens[3] == saves[3] == comes[3]
    assert [r for r in spec['rows'] if r[3] == opens[3] and r[2] == 'opens'][:2] == [opens, comes]
    locked = set(range(opens[0], saves[0]))
    minute = comes[0]
    while minute in locked:
        minute += 1
    return out + [minute - comes[0]]


KINDS = {'A3.4.4/wake': wake, 'A3.4.4/grow': grow, 'A3.4.4/silent': silent, 'A3.4.4/cut': cut, 'A3.4.4/heard': heard, 'A3.4.4/seen': seen, 'A3.4.4/again': again}
