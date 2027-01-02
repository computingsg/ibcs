"""The answers to the fresh questions of unit A4.1.1 (site/fresh/a4-0101.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). A new basket goes to the village whose middle is nearest, the photos are named
one by one and the plates are paid one by one, as the printed rule says. The kinds without numbers are answered by reading:
the words of a wish, of a card or of a machine say what goes in, what comes with the examples and what comes out."""
import re

WITH = {'answer': 'the right answer', 'none': 'nothing at all', 'points': 'points for a move'}


def yes(x):
    return 'yes' if x else 'no'


def middle(rows):
    return [sum(r[i] for r in rows) / len(rows) for i in (0, 1)]


# ---------- question 1: the middle of each village's baskets, and of each heap ----------
def nearest(spec):
    def groups(rows):
        return {g: middle([r for r in rows if r[2] == g]) for g in {r[2] for r in rows}}

    def closest(x, rows):
        gap = {g: sum((x[i] - m[i]) ** 2 for i in (0, 1)) for g, m in groups(rows).items()}
        steps = {g: [abs(x[0] - r[0]) + abs(x[1] - r[1]) for r in rows if r[2] == g] for g in gap}
        best = min(gap, key=gap.get)
        assert all(max(steps[best]) * 2 <= min(steps[g]) for g in gap if g != best), (x, rows)      # no second answer: to the other side it is at least twice as far
        return best
    heap = closest(spec['more'], spec['heaps'])
    left = {'height', 'stripes', 'village'}
    if 'lost' in spec['lost'].split():
        left = {c for c in left if not re.search(c[:6], spec['lost'])}
    numbers = {'height', 'stripes'} <= left
    return [closest(x, spec['named']) for x in spec['fresh']] + [heap, closest(middle([r for r in spec['heaps'] if r[2] == heap]), spec['named'])] + [yes(numbers and 'village' in left), yes(numbers)]


# ---------- question 2: photo after photo, and day after day ----------
def hours(spec):
    def names(plan):
        need = re.search(r'needs ([\d,]+) photos with a name', plan)
        return int(need[1].replace(',', '')) if need else 0
    out = []
    for plan in spec['plans']:
        minutes = 0
        for _ in range(names(plan)):
            minutes += spec['minutes']
        assert minutes % 60 == 0
        out.append(minutes // 60)
    want, have, days = names(spec['plans']['PQR'.index(spec['ask'])]), 0, 0
    while have < want:
        have, days = have + spec['some'], days + 1
    assert have == want and spec['some'] < spec['every']
    return out + [days]


# ---------- question 3: every plate is paid as the rule says ----------
def pays(spec):
    def pay(rule, plate):
        lifted = re.search(r'(\d+) points? for each plate that the robot lifts', rule)
        if lifted:
            return int(lifted[1])
        if plate == 'whole':
            whole = re.search(r'(\d+) points? for each plate on the pile', rule)
            return int(whole[1]) if whole else 0
        cost = re.search(r'broken plate costs (\d+) point', rule)
        assert cost or 'costs nothing' in rule
        return -int(cost[1]) if cost else 0

    def evenings(rule):
        return [sum(pay(rule, plate) for plate in ['whole'] * a + ['broken'] * b) for a, b in spec['rows']]

    def best(points):
        assert points.count(max(points)) == 1
        return points.index(max(points))
    first, new = evenings(f"1 point for each plate on the pile. A broken plate costs {spec['cost']} points."), evenings(spec['rule'])
    speeds = ['slow', 'medium', 'fast']
    return first + [speeds[best(first)], speeds[best(new)], first[best(first)] - first[best(new)]]


# ---------- question 4: what goes in decides ----------
# what the last wish asks for, and the words that must stand beside each example
ASKS = {'paint or a crack': '“paint” or “crack”', 'which animal': 'the name of the animal', 'a stone has fallen': '“stone” or “door”', 'type out': 'typed out', 'mould or dust': '“mould” or “dust”', 'will soon break': 'until it broke',
        'touches the wall': '“touches” or', 'kind of spider': 'the name of the kind'}


def rule(spec):
    raw = re.compile(r'\bphoto\b|\bsound\b|\bpicture\b|by hand')      # a picture, a sound, handwriting: nobody can say in numbers what to look for
    need = [v for k, v in ASKS.items() if k in spec['last']]
    fits = [o for o in spec['options'] if len(need) == 1 and need[0] in o and ', and no ' not in o]
    assert len(fits) == 1 and raw.search(spec['last']) and spec['last'] not in spec['wishes'], spec
    return ['it has to learn' if raw.search(w) else 'a rule will do' for w in spec['wishes']] + fits


# ---------- question 5: the form of the wish, and what stands beside the old cases ----------
def orders(spec):
    out = []
    for wish, data in spec['rows']:
        comes = 'a number' if wish.startswith('How many') else 'heaps' if wish.startswith('Which') and re.search('alike|similar|like each other|together', wish) else 'a name' if wish.endswith('?') else 'a move'
        came = 'points' if 'a score' in data else 'none' if re.search('nothing|nobody', data, re.I) else 'answer'
        assert (comes == 'heaps') == (came == 'none') and (comes == 'a move') == (came == 'points'), (wish, data)
        out += [comes, WITH[came]]
    return out


# ---------- question 7: the card, sentence by sentence ----------
def five(spec):
    does, came, looks, before = spec['lines']
    kind = 'reinforcement' if 'it got a point' in came else 'unsupervised' if 'nobody had' in came else 'supervised' if 'somebody had' in came else None
    deep, moved = 'many layers' in looks, 'learned from' in before
    assert kind and deep != ('had chosen' in looks) and moved != before.endswith('learned nothing.') and (deep or not moved)
    if deep:
        sense = [o for words, o in (('photo|camera', 'photos'), ('sound', 'sounds'), ('word|letter', 'sentences')) if re.search(words, looks)]
        fits = [o for o in spec['options'] if len(sense) == 1 and o.endswith(sense[0])]
    else:
        fits = [o for o in spec['options'] if re.search('dot by dot|long row of numbers|^every ', o)]
    assert len(fits) == 1, spec
    return [yes(kind == k) for k in ('supervised', 'unsupervised', 'reinforcement')] + [yes(deep), yes(moved), yes(moved), 'no'] + fits


# ---------- question 10: the words of each machine ----------
SIGNS = [('robotics navigation', r'^A robot'), ('market basket analysis', r'\bbuy\b|\bbook\b|in one basket'), ('medical imaging diagnostics', r'bones|tooth|knees|scans'),
         ('sentiment analysis', r'angry|pleased|glad|mood'), ('object detection and classification', r'draws a box|where each|finds each gull|where a bag'), ('natural language processing', r'[Ll]etters|types out|sentences|question')]


def six(spec):
    out = []
    for text in spec['rows']:
        name = next(n for n, sign in SIGNS if re.search(sign, text))
        came = 'points' if ' score' in text or 'adds 1' in text else 'none' if re.search(r'\bno note\b|nobody|nothing else|no scan', text, re.I) else 'answer'
        assert came != 'answer' or re.search(r'People had|Somebody had|Doctors had|Dentists had|people had|from pages that exist in both', text), text
        out += ['ABCDEF'[spec['names'].index(name)], WITH[came]]
    assert sorted(out[::2]) == list('ABCDEF')
    return out


KINDS = {'A4.1.1/nearest': nearest, 'A4.1.1/hours': hours, 'A4.1.1/pays': pays, 'A4.1.1/rule': rule, 'A4.1.1/orders': orders, 'A4.1.1/five': five, 'A4.1.1/six': six}
