"""One table and many hands: the model behind flat A1.3.5, multitasking, resource contention and deadlock.

Everybody needs some things, and takes them one at a time, in an order of their own. A thing that is gone is waited for.
Who has everything does the work on the next turn, and gives it all back. Teams with tape and scissors do this, and so do
processes with their files, cars with the squares of a junction, and friends with single chopsticks.

Nothing is left to chance. `ends` plays every order in which the turns can come, so that a page may say "always" or
"never". `ring` follows the arrows of a list: who waits for whom.
  python3 books/code/banner_table.py plays the worked example."""
import itertools

KEEP, TOGETHER = 'keep', 'together'


# ---------- the table: one turn after another ----------
# wants: {name: (things in the order in which they are taken)}. A state says for each name how many things it has taken:
# all of them means that it has everything, and one more that the work is done and the things are back on the table.
def start(wants):
    return (0,) * len(wants)


def has(wants, state):
    return {n: list(w[:s]) if s <= len(w) else [] for (n, w), s in zip(wants.items(), state)}


def left(wants, state, stock=None):
    """How many of each thing lie on the table. Without a stock there is one of each."""
    stock = stock or {t: 1 for w in wants.values() for t in w}
    gone = [t for things in has(wants, state).values() for t in things]
    return {t: k - gone.count(t) for t, k in stock.items()}


def done(wants, state):
    return [n for (n, w), s in zip(wants.items(), state) if s > len(w)]


def turn(wants, state, name, stock=None, rule=KEEP, seats=None):
    """The state after one turn of `name`. It is the same state if `name` has to wait, or is done.

    rule   KEEP: take the next thing and keep what you have. TOGETHER: take everything in one turn, or nothing
    seats  at most so many may have begun and not finished. None: everybody may begin
    """
    i = list(wants).index(name)
    w, s, on_table = wants[name], state[i], left(wants, state, stock)
    if s > len(w):
        return state
    if s == len(w):
        new = s + 1
    elif seats is not None and s == 0 and sum(1 for (n, v), k in zip(wants.items(), state) if 0 < k <= len(v)) >= seats:
        return state
    elif rule == TOGETHER:
        new = len(w) if all(on_table[t] >= w.count(t) for t in w) else s
    else:
        new = s + 1 if on_table[w[s]] > 0 else s
    return state[:i] + (new,) + state[i + 1:]


def play(wants, order, **rules):
    """Plays the turns in this order. Returns the state, and who waits for what: {name: thing}."""
    state, waits = start(wants), {}
    for name in order:
        new = turn(wants, state, name, **rules)
        if new == state and name not in done(wants, state):
            waits[name] = wants[name][state[list(wants).index(name)]]
        else:
            waits.pop(name, None)
        state = new
    return state, waits


def ends(wants, state=None, **rules):
    """Every state in which nothing can happen any more, over all orders of the turns. Everybody done is one of them."""
    seen, todo, out = set(), [state or start(wants)], set()
    while todo:
        s = todo.pop()
        if s in seen:
            continue
        seen.add(s)
        new = {turn(wants, s, n, **rules) for n in wants} - {s}
        todo += new
        if not new:
            out.add(s)
    return out


def stuck(wants, state=None, **rules):
    """The ends in which somebody is not done: the deadlocks."""
    return {s for s in ends(wants, state, **rules) if len(done(wants, s)) < len(wants)}


def orders(wants, turns, **rules):
    """For every order of the first turns: {order: how many get done}. None: later turns decide."""
    out = {}
    for order in itertools.product(wants, repeat=turns):
        state, _ = play(wants, order, **rules)
        numbers = {len(done(wants, s)) for s in ends(wants, state, **rules)}
        out[order] = numbers.pop() if len(numbers) == 1 else None
    return out


# ---------- a list: who has what, and who waits for what ----------
def behind(rows):
    """{name: the one it waits for, or None}. rows: [(name, [things it has], thing it waits for or None)], one of each thing."""
    holder = {t: n for n, things, _ in rows for t in things}
    return {n: holder.get(w) for n, _, w in rows}


def ring(rows):
    """The ring among the arrows, beginning with the name that comes first in the alphabet, or an empty list."""
    after = behind(rows)
    for name in sorted(after):
        path, n = [], name
        while n is not None and n not in path:
            path.append(n)
            n = after[n]
        if n == name:
            return path
    return []


def fate(rows):
    """What becomes of each: 'works', 'goes on' (its wait ends), 'ring', or 'behind' (it waits for somebody in the ring)."""
    after, r, out = behind(rows), ring(rows), {}
    for name in after:
        if name in r:
            out[name] = 'ring'
            continue
        n = name
        while after[n] is not None and after[n] not in r:
            n = after[n]
        out[name] = 'behind' if after[n] is not None else 'works' if n == name else 'goes on'
    return out


def without(rows, name):
    """The list after the operating system has ended one process: what it had is free, and whoever waited for that goes on."""
    gone = next(things for n, things, _ in rows if n == name)
    return [(n, things, None if w in gone else w) for n, things, w in rows if n != name]


# ---------- two teams that put everything back ----------
def polite(pauses, seconds):
    """Each team takes its first thing and looks for the other a second later. If that is gone, it puts the first one back,
    counts (its number of seconds in `pauses`) and begins again. Returns (the second in which a team first has both, its number), or None."""
    assert min(pauses) > 1, 'a count of at least two seconds'
    first, hand, at = (0, 1), [None, None], [0, 0]
    for now in range(seconds):
        on_table = [t for t in (0, 1) if t not in hand]
        act = [i for i in (0, 1) if at[i] == now]
        for i in act:
            if hand[i] is None and first[i] in on_table:
                hand[i], at[i] = first[i], now + 1
            elif hand[i] is None:
                at[i] = now + pauses[i]
            elif 1 - first[i] in on_table:
                return now, i
            else:
                at[i] = now + pauses[i]
        for i in act:                       # both look first, and then both put back
            if hand[i] is not None and at[i] > now + 1:
                hand[i] = None
    return None


# ---------- one at a time, or all at once ----------
DESK, OWN, WAIT = 'T', 'P', '.'


def at_once(n, desk, own):
    """n teams. Each needs the one table for `desk` minutes, and then works for `own` minutes at a place of its own."""
    rows, free = [], 0
    for _ in range(n):
        rows.append(WAIT * free + DESK * desk + OWN * own)
        free += desk
    return rows


def one_by_one(n, desk, own):
    return n * (desk + own)


# ---------- the probe on Mars, 1997: three priorities, one processor, one lock ----------
def probe(borrow, lock=3, long=20):
    """The small task has the lock and needs `lock` more steps of the processor. At step 1 the urgent task wants the lock,
    and a long task of middle priority is ready. Every step goes to the ready task with the highest priority. borrow: the
    small task has the priority of the urgent one while that waits. Returns the steps, one letter each: s, m, and U."""
    small, steps = lock, ''
    while small:
        urgent_waits = len(steps) >= 1
        rank = 3 if borrow and urgent_waits else 1
        if urgent_waits and long and rank < 2:
            long, steps = long - 1, steps + 'm'
        else:
            small, steps = small - 1, steps + 's'
    return steps + 'U'


TEAMS = {'A1': ('tape', 'scissors'), 'B1': ('scissors', 'tape')}

if __name__ == '__main__':
    for order, banners in orders(TEAMS, 2).items():
        print(' '.join(order), '->', 'two banners' if banners == 2 else 'stuck')
