"""The answers to the fresh questions of unit A4.3.10 (site/fresh/a4-0310.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The jugs that are most like a new one are found again with square roots, and the
neuron is a list of weights. A model that sees two numbers is a table from two numbers to a word, and every such table is
tried on the loaves. Every limit from 0 to 1,000 is tried on the belt. The networks stand in a table of SQLite. A wish and a
job are read for the words that decide, as a learner reads them."""
import itertools
import math
import re
import sqlite3


def one(found):
    assert len(found) == 1, found
    return found[0]


def more_often(words):
    """The word that stands there most often. A draw stops the run."""
    first, second = sorted(set(words), key=words.count, reverse=True)[0], sorted(words.count(w) for w in set(words))
    assert len(second) == 1 or second[-1] > second[-2], words
    return first


# ---------- question 1: one new jug for three models ----------
def three(spec):
    new = dict(zip(('rings', 'height'), spec['at']))
    asked = 0
    tree = spec['ask'][-1]
    for what, least, word in spec['ask'][:-1]:
        asked += 1
        if not new[what] < least:
            tree = word
            break
    weights = {'rings': 0, 'height': 0}
    weights[spec['neuron']['plus'][1]] += spec['neuron']['plus'][0]
    weights[spec['neuron']['minus'][1]] -= spec['neuron']['minus'][0]

    def neuron(jug):
        total = sum(weights[key] * jug[key] for key in weights) + spec['neuron']['more']
        return total, spec['neuron']['above'] if total > 0 else one([w for w in ('hill', 'river') if w != spec['neuron']['above']])
    k = len(spec['near'])
    away = sorted((math.hypot(rings - new['rings'], height - new['height']), no) for no, (rings, height, _) in enumerate(spec['jugs'], 1))
    assert sorted(no for _, no in away[:k]) == spec['near'] and away[k][0] - away[k - 1][0] > 1e-9, 'the nearest jugs on the page'
    words = [spec['jugs'][no - 1][2] for no in spec['near']]
    says = [tree, neuron(new)[1], more_often(words)]
    alone = [i for i in range(3) if says.count(says[i]) == 1]
    who = ['the two questions', 'the neuron', 'the ' + {3: 'three', 5: 'five'}[k] + ' nearest']
    # the learned jugs: the neuron says the word of each of them
    assert all(neuron({'rings': a, 'height': b})[1] == word for a, b, word in spec['jugs'])
    return [tree, asked, neuron(new)[0], neuron(new)[1], words.count('hill'), says[2], who[alone[0]] if alone else 'none, all three agree']


# ---------- question 2: the same two models after few ships and after many ----------
def grow(spec):
    before, now = spec['sizes']
    neuron = len(['weight'] * spec['about'] + ['bias'])
    kept = [before, now, len(range(now)), neuron, neuron]
    ask = spec['ask']
    if 'time' in ask:
        distance, total = ask['time']
        return kept + [sum(distance for _ in range(now)), total]
    if 'room' in ask:
        ships = 0
        while (ships + 1) * (spec['about'] + 1) <= ask['room']:
            ships += 1
        return kept + [ships, 'any number of ships']
    if ask['event'] == 'a wrong word':
        return kept + ['change one word on its list', 'learn again from the ships']
    return kept + ['put the ship on its list', 'move its numbers a little']


# ---------- question 3: loaves that look the same to every model ----------
def best_of_all(seen, words):
    """Every model that sees only this: each answer for each thing that it can see. How many are right at most?"""
    things = sorted(set(seen))
    return max(sum(dict(zip(things, model))[s] == w for s, w in zip(seen, words)) for model in itertools.product(('risen', 'flat'), repeat=len(things)))


def twins(spec):
    rows, me = spec['rows'], spec['rows'][spec['me'] - 1]
    words = [r[2] for r in rows]
    other = one([no for no, r in enumerate(rows, 1) if (r[0], r[1]) == (me[0], me[1]) and r[2] != me[2]])
    top = best_of_all([(r[0], r[1]) for r in rows], words)
    lists = ['the yeast', 'the oven', 'the salt']
    tells = [name for c, name in enumerate(lists) if best_of_all([(r[0], r[1], r[3][c]) for r in rows], words) == len(rows)]
    return [other, top, top, one(tells)]


# ---------- question 4: something on the belt that is no fruit ----------
def strange(spec):
    fruits = ('an apricot', 'a plum')
    belt = {say: (like, round(abs(complex(g, mm)) ** 2)) for say, like, g, mm in spec['belt'] if say not in fruits}
    real = [round(abs(complex(g, mm)) ** 2) for say, _, g, mm in spec['belt'] if say in fruits]
    assert len(real) == 4 and len(belt) == 2
    first, second = spec['ask']
    good = [limit for limit in range(0, 1001) if belt[first][1] > limit and not any(n > limit for n in real)]
    assert good == list(range(good[0], good[-1] + 1))
    says = {'this is ' + belt[second][0] if belt[second][1] <= limit else 'I do not know this' for limit in good}
    return ['this is ' + belt[first][0], belt[first][1], max(real), {'range': [good[0], good[-1]]}, one(sorted(says))]


# ---------- question 7: five networks for a helmet ----------
def size(spec):
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE Net (name TEXT, learned INTEGER, fresh INTEGER, kb INTEGER, ms INTEGER)')
    db.executemany('INSERT INTO Net VALUES (?, ?, ?, ?, ?)', spec['nets'])

    def ask(query, *values):
        return db.execute(query, values).fetchall()
    gaps = ask('SELECT name, learned - fresh FROM Net ORDER BY 2 DESC LIMIT 2')
    assert gaps[0][1] > gaps[1][1]
    fit = ask('SELECT name, fresh FROM Net WHERE kb <= ? AND ms <= ? ORDER BY fresh DESC', spec['room'], spec['limit'])
    assert len(fit) > 1 and fit[0][1] > fit[1][1]
    top = one(ask('SELECT name, fresh, kb > ?, ms > ? FROM Net WHERE learned = (SELECT MAX(learned) FROM Net)', spec['room'], spec['limit']))
    assert top[0] == 'huge'
    out = {(1, 0): 'only the memory', (0, 1): 'only the time', (1, 1): 'both limits', (0, 0): 'neither limit'}[top[2:]]
    return [gaps[0][0], gaps[0][1], fit[0][0], out, top[1] * 10, fit[0][1] * 10]


# ---------- question 9: five people, and the heading that each of them means ----------
NUMBER = r'\d+|two|three|four|five|six|seven|nine'
CUES = [
    ('learning again', r'\blearn(ing)?\b'),
    ('memory', r'\b[KM]B\b|one small chip'),
    ('time for one answer', r'(seconds?|hours?|day|minute)\b.*\b(think|thinks|answers?|works)\b|\b(think|thinks|answers?|works)\b.*\b(seconds?|milliseconds|hours?|day|minute)\b'),
    ('reasons one can follow', r'\bwhy\b|\b[Ww]hat (it|had it) |\b[Ww]hich (sound|questions)\b'),
    # a count of calls, and how many of them were needed. Or a call, and nothing was there
    ('precision', r'^It (called|gave|warned the driver) \d+ |nobody has touched|(in their hive|was cool|hard as stone|only a bush)\.$'),
    # a count of the moments, and how many of them had a call. Or what happens without a call
    ('recall', r'there has to be (a call|one)|without a call|does not see|^(Nine|The bees have left six|Seven|The ice broke at five|Six) '),
]


def wish(spec):
    return [next(head for head, cue in CUES if re.search(cue, say)) for _, say in spec['says']]


# ---------- question 10: six jobs, each with a kind of model that somebody has suggested ----------
KINDS_OF_MODEL = [
    ('reinforcement learning', r'\blearns? to\b.*\bpoints?\b'),                         # it tries something, and gets points
    ('a genetic algorithm', r'more (orders|plans|mixes) than anybody can try'),          # whole plans, and no old cases
    ('association rules', r'^Which .*\b(often)\b.*There is a list .*\bfor every\b'),     # what often stands on the same list
    ('clustering', r'Nobody has (sorted|named)'),                                        # no names yet
    ('a convolutional network', r'thousands of (photos|pictures) with names'),           # pictures with names
    ('a decision tree', r'there is a table with .* and the word “'),                     # a table, and a word for each old case
    ('linear regression', r'^How many .*There is a list of \w+ with '),                  # a number
]


def job(spec):
    out = []
    for asked, told in spec['jobs']:
        right = one([name for name, cue in KINDS_OF_MODEL if re.search(cue, asked)])
        out.append('it can' if told == right else 'cannot: ' + right)
    return out


KINDS = {'A4.3.10/three': three, 'A4.3.10/grow': grow, 'A4.3.10/twins': twins, 'A4.3.10/strange': strange, 'A4.3.10/size': size, 'A4.3.10/wish': wish, 'A4.3.10/job': job}
