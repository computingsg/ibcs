"""The answers to the fresh questions of unit A4.3.6 (site/fresh/a4-0306.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). What a move is worth comes from one sum over all the runs before it, in
fractions. A tray is gone over, square by square, until no number moves, and then somebody walks it. A fine is found by
trying one after the other. The days with the cows are kept as a diary. The six words come from what a line looks like, and
a run is paid step by step. For each machine there is a count of what an hour of work and an hour with its trick bring."""
import re
from fractions import Fraction
from functools import lru_cache


def plain(x):
    """A whole number as it is, and any other as a decimal number."""
    return int(x) if x == int(x) else float(x)


def worth(after, runs, rate, later, paid):
    """What a move is worth after so many runs, if so many moves come after it. paid: the points of each run.
    Each run adds its share, and every later run leaves only a part of it."""
    @lru_cache(None)
    def value(after, runs):
        brought = (lambda i: Fraction(paid[i])) if after == 0 else (lambda i: later * value(after - 1, i))
        return sum((rate * (1 - rate) ** (runs - 1 - i) * brought(i) for i in range(runs)), Fraction(0))
    return value(after, runs)


# ---------- question 1: a second robot with another learning rate ----------
def rate(spec):
    later, (first, second) = Fraction(spec['later']), map(Fraction, spec['rates'])
    good = [spec['pays']] * 3
    out = [worth(after, runs, second, later, good) for after, runs in ((0, 1), (1, 2), (0, 2), (2, 3), (1, 3), (0, 3))]
    out += [worth(0, 4, a, later, good + [0]) for a in (first, second)]
    # very many good runs, and then one that is not like them
    last = 0 if spec['then'] == 'one bad egg' else spec['then']
    goal = spec['pays'] if spec['then'] == 'one bad egg' else spec['then']
    far = [abs(worth(0, 101, a, later, [spec['pays']] * 100 + [last]) - goal) for a in (first, second)]
    assert abs(far[0] - far[1]) > 1
    return [plain(x) for x in out] + [['the first robot', 'the second robot'][far[1] < far[0]]]


# ---------- question 2: one run more ----------
def run(spec):
    later, half, moves = Fraction(spec['later']), Fraction(1, 2), spec['moves']
    paid = [spec['pays']] * spec['runs'] + [0 if spec['fails'] else spec['pays']] + [spec['pays']] * 20
    out = [plain(worth(after, spec['runs'] + 1, half, later, paid)) for after in (2, 1, 0)]

    def valued(runs):
        return [move for move in range(1, moves + 1) if worth(moves - move, runs, half, later, paid) > 0]
    if spec['ask'] == 'first':
        return out + [next(runs for runs in range(1, 21) if 1 in valued(runs))]
    return out + [moves - len(valued(spec['after'])) if spec['ask'] == 'zero' else min(valued(spec['after']))]


# ---------- question 3: a tray ----------
def learn(rows, pays, later):
    """The number of each square: every square looks at its neighbours, again and again, until nothing changes."""
    free = {(i, j) for i, row in enumerate(rows) for j, c in enumerate(row) if c not in '#o'}
    goal = next((i, j) for i, j in free if rows[i][j] == 'G')
    value = {at: Fraction(0) for at in free - {goal}}

    def beside(at):
        return {way: to for way, to in {'up': (at[0] - 1, at[1]), 'right': (at[0], at[1] + 1), 'down': (at[0] + 1, at[1]), 'left': (at[0], at[1] - 1)}.items() if to in free}
    while True:
        new = {at: max(Fraction(pays) if to == goal else later * value[to] for to in beside(at).values()) for at in value}
        if new == value:
            break
        value = new
    shown = {at: int(v + Fraction(1, 2)) for at, v in value.items()}
    # the same numbers come out if somebody works from one printed number to the next
    for at, number in shown.items():
        assert number == max(pays if to == goal else int(later * shown[to] + Fraction(1, 2)) for to in beside(at).values()), (rows, at)
    return shown, beside, goal


def arrows(spec):
    later = Fraction(spec['later'])
    shown, beside, goal = learn(spec['rows'], spec['pays'], later)
    start = next((i, j) for i, row in enumerate(spec['rows']) for j, c in enumerate(row) if c == 'S')

    def best(at):
        ways = beside(at)
        if goal in ways.values():
            return [way for way, to in ways.items() if to == goal]
        top = max(shown[to] for to in ways.values())
        return [way for way, to in ways.items() if shown[to] == top]
    out = [shown[i - 1, j - 1] for i, j in spec['hidden']]
    for i, j in spec['arrows']:
        way = best((i - 1, j - 1))
        assert len(way) == 1, (spec, i, j)
        out.append(way[0])
    at, steps = start, 0
    while at != goal:
        at, steps = beside(at)[best(at)[-1]], steps + 1
    i, j = spec['gone'][0] - 1, spec['gone'][1] - 1
    rows = [list(row) for row in spec['rows']]
    assert rows[i][j] in '#o'
    rows[i][j] = '.'
    return out + [steps, learn([''.join(row) for row in rows], spec['pays'], later)[0][start]]


# ---------- question 4: a fine ----------
def cost(spec):
    def brings(pays, metres, metre=1, fine=0, courts=1):
        return pays + sum(-metre for _ in range(metres)) - fine * courts

    def smallest(pays, far, near, metre=1, courts=1):
        fine = 0
        while brings(pays, far, metre) <= brings(pays, near, metre, fine, courts):
            fine += 1
        return fine
    far, near = brings(spec['pays'], spec['round']), brings(spec['pays'], spec['across'], fine=spec['fine'])
    assert far != near and min(far, near) > 0
    then = {'pays': spec['pays'], 'far': spec['round'], 'near': spec['across']}
    then.update({{'round': 'far', 'across': 'near'}.get(key, key): value for key, value in spec['then'].items()})
    return [far, near, 'round the court' if far > near else 'across the court', max(far, near) - min(far, near), smallest(spec['pays'], spec['round'], spec['across']), smallest(**then)]


# ---------- question 6: a diary of ten days ----------
def tries(spec):
    kinds = spec['kinds']

    def mean(diary, kind):
        got = [litres for played, litres in diary if played == kind]
        return Fraction(sum(got), len(got))

    def best(diary):
        line = sorted(kinds, key=lambda kind: mean(diary, kind))
        assert mean(diary, line[-1]) > mean(diary, line[-2]), spec
        return line[-1]

    def ten(plan):
        diary = []
        for day, row in enumerate(spec['table'], 1):
            kind = plan.get(day) or best(diary)
            diary.append((kind, row[kinds.index(kind)]))
        return diary
    first = {day: kind for day, kind in enumerate(kinds, 1)}
    one, two = ten(first), ten({**first, **{int(day): kind for day, kind in spec['tries'].items()}})
    assert {kind for kind, _ in one[3:]} == {one[3][0]}
    row, known, third = spec['table'][7], best(two[:7]), two[7][0]
    apart = row[kinds.index(third)] - row[kinds.index(known)]
    assert apart and third != known
    return [one[3][0], sum(litres for _, litres in one)] + [plain(mean(two[:5], kind)) for kind in kinds] + [two[5][0], 'more' if apart > 0 else 'fewer', abs(apart), plain(mean(two[:8], third)), two[8][0]]


# ---------- question 7: six words, and the points of one run ----------
def word(line):
    start = line.split()[0]
    if re.search(r'\d+ points? for', line):
        return 'reward'
    if 'for every other case' in line:
        return 'policy'
    if line.startswith('the program'):
        return 'agent'
    return {'how': 'state', 'where': 'state', 'which': 'state', 'the': 'environment'}.get(start, 'action')


def words(spec):
    found = [word(line) for line in spec['lines']]
    assert len(set(found)) == 6, found
    known = ('because this has brought the most points', 'as in its best run so far')
    found += ['exploitation' if any(k in text for k in known) else 'exploration' for text in spec['does']]
    gain, loss = map(int, re.fullmatch(r'(\d+) points? for .*, (\d+) points? off for .*', spec['lines'][found.index('reward')]).groups())
    counts = [int(n) for n in re.findall(r'\d+', re.sub(r'(?<!at )\bonce\b', '1', spec['run'].replace('twice', '2')))]
    assert len(counts) == 2, spec['run']
    points = 0
    for step in [gain] * counts[0] + [-loss] * counts[1]:
        points += step
    return found + [points]


# ---------- question 9: what the work and the trick of a machine bring, in the same time ----------
BRINGS = {
    'the toy robot': {'time that something falls into the box': (15, 90), 'toy in the box in the evening': (15, 1), 'new toy that it finds': (15, 1), 'toy that it picks up': (15, 90)},
    'the mirror robot': {'hour in which no mirror breaks': (7, 10), 'whole mirror in the van': (40, 0), 'metre that it carries a mirror': (800, 0), 'hour in which it does not hit a door': (6, 10)},
    'the café robot': {'evening on which its camera sees no dirty glass': (15, 30), 'clean glass on the shelf in the evening': (900, 0), 'glass that it has held under hot water': (950, 0), 'evening on which the sink is empty': (14, 30)},
    'the bird camera': {'photo with a bird in it': (10, 300), 'new kind of bird': (3, 0), 'photo of a bird in the air': (4, 0), 'sharp photo of a bird': (6, 300)},
    'the snow robot': {'metre that it pushes snow': (100, 450), 'metre of free path in the evening': (100, 0), 'house that people can reach again': (3, 0), 'minute in which it pushes snow': (40, 60)},
    'the mushroom robot': {'kilo in its basket': (5, 45), 'kilo of good mushrooms': (4, 0), 'kind of mushroom': (3, 0), 'basket that it fills to the top': (1, 9)},
    'the castle robot': {'group that it has brought to the back door': (7, 80), 'room that a group has seen': (70, 0), 'question of a visitor that it has answered': (50, 0), 'group that it leads in at the front door': (7, 80)},
    'the cherry drone': {'landing on a flower': (80, 450), 'flower that becomes a cherry': (30, 1), 'branch that it reaches': (12, 1), 'time that it flies up from a flower': (80, 450)},
    'the fence robot': {'litre of paint that it uses': (10, 45), 'board that is white': (70, 1), 'metre along the fence that it has come': (9, 0), 'time that it dips its brush into the paint': (100, 450)},
    'the seal drone': {'seal that it counts': (50, 600), 'day on which its number is right': (1, 0), 'beach that it has visited': (1, 1), 'photo with a seal in it': (20, 200)},
    'the present machine': {'box with a ribbon round it': (16, 60), 'customer with a wrapped present': (16, 0), 'box with something in it': (16, 0), 'metre of ribbon that it uses': (20, 75)},
    'the torch robot': {'broken torch that it hands in': (4, 45), 'customer whose torch works': (200, 0), 'torch that it has switched on and off': (200, 0), 'piece of broken glass that it sweeps up': (1, 90)},
    'the beach robot': {'piece of litter that it picks up': (30, 300), 'metre of clean beach in the evening': (400, 0), 'metre that it has searched': (400, 5), 'bag that it fills with litter': (2, 20)},
    'the word app': {'question that gets the right answer': (20, 100), 'new word that somebody knows a month later': (6, 0), 'word that it asks for the first time': (8, 1), 'minute without a wrong answer': (20, 30)},
    'the hotel program': {'answer that it sends to a guest': (35, 120), 'guest who need not ask again': (30, 0), 'guest who writes to it for the first time': (30, 30), 'message that the guests write': (35, 120)},
    'the goose robot': {'goose that it chases away from the field': (20, 220), 'hour without a goose on the field': (20, 2), 'plant that no goose has eaten': (5000, 1000), 'time that a goose flies up from the field': (20, 220)},
    'the heater': {'minute in which its thermometer shows 20 °C': (40, 60), 'minute in which nobody is cold': (35, 0), 'guest who can take off a coat': (50, 2), 'minute in which the air beside its thermometer is warm': (40, 60)},
    'the night robot': {'open window that it reports': (4, 70), 'morning on which all windows are shut': (1, 0), 'room that it has searched': (80, 5), 'photo of an open window': (4, 70)},
    'the garden machine': {'hour in which its sensor says “wet”': (7, 12), 'flower that is not dry in the evening': (300, 4), 'metre of the bed that gets water': (20, 1), 'litre of water that falls on its sensor': (2, 40)},
    'the tram': {'stop that it passes on time': (55, 90), 'person who comes to town on time': (400, 0), 'ticket that somebody buys on board': (60, 0), 'minute in which it is not late': (500, 900)},
}


def paid(spec):
    def earn(name, offer):
        """The points of the work and of the trick with a reward that is offered."""
        points, thing = re.fullmatch(r'(?:(\d+) )?points for each (.*)', offer).groups()
        return [int(points or 1) * n for n in BRINGS[name][thing]]

    def only(offers, right):
        found = [offer for offer in offers if right(offer)]
        assert len(found) == 1, (spec, found)
        return found[0]
    out = [only(offers, lambda offer: earn(name, offer)[1] > earn(name, offer)[0]) for name, _, offers in spec['three']]
    work, trick = (int(re.findall(r'\d+', text)[-1]) for text in spec['happens'])
    assert work < trick
    name = spec['fourth']
    return out + [spec['pays'] * work, spec['pays'] * trick, only(spec['offers'], lambda offer: earn(name, offer)[0] > earn(name, offer)[1])]


KINDS = {
    'A4.3.6/rate': rate, 'A4.3.6/run': run, 'A4.3.6/arrows': arrows, 'A4.3.6/cost': cost,
    'A4.3.6/tries': tries, 'A4.3.6/words': words, 'A4.3.6/paid': paid,
}
