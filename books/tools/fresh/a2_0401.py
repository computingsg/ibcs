"""The answers to the fresh questions of unit A2.4.1 (site/fresh/a2-0401.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Which rule decides comes from code/first_fit.py, the model of the unit's own
pages. What a list does with every packet that could come is worked out with sets: each rule takes what the rules above it
have left over. The table of talks is played minute by minute, the mail is sorted mail by mail, and the way of a packet is
searched on the map."""
import sys
from collections import deque

import printed

sys.path.insert(0, str(printed.books / 'code'))
import first_fit as FF  # noqa: E402

DONE = {FF.ALLOW: 'allowed', FF.BLOCK: 'blocked'}
NETS = ('192.0.2.', '198.51.100.', '203.0.113.')
ADDRESSES = [net + str(n) for net in NETS for n in range(256)] + ['somebody else']
PORTS = (22, 25, 80, 443, 'another port')
EVERY = {(a, p) for a in ADDRESSES for p in PORTS}          # one packet from each address that is kept for examples, and one from anywhere else


def rule(line):
    sender, port, action = line
    return FF.Rule(FF.ANY if sender == 'any' else sender, FF.ANY if port == 'any' else port, action)


def letters(found):
    return {'set': ['ABCDEF'[i] for i in found] or ['none']}


def takes(r):
    """Every packet that a rule fits."""
    def whom(a):
        return r.sender is FF.ANY or a == r.sender or (r.sender.endswith('.0/24') and a.startswith(r.sender[:-4]))
    return {(a, p) for a in filter(whom, ADDRESSES) for p in PORTS if r.box is FF.ANY or p == r.box}


def shares(rules):
    """The packets that each rule decides about: what it fits, without what the rules above it have taken."""
    left, out = set(EVERY), []
    for r in rules:
        out.append(left & takes(r))
        left -= out[-1]
    assert not left, 'the last rule is for everything'
    return out


def let_in(rules):
    return set().union(*(s for r, s in zip(rules, shares(rules)) if r.action == FF.ALLOW))


# ---------- question 1: the first rule that fits ----------
def first(spec):
    rules, out, read = [rule(x) for x in spec['rules']], [], 0
    part = shares(rules)
    for sender, port in spec['packets']:
        number, action = FF.decide(rules, sender, port)
        assert (sender, port) in part[number - 1]
        out += [number, DONE[action]]
        read += len(FF.read(rules, sender, port))
    return out + [read]


# ---------- question 2: two neighbours change places ----------
def order(spec):
    rules = [rule(x) for x in spec['rules']]

    def change(n):
        return rules[:n - 1] + [rules[n], rules[n - 1]] + rules[n + 1:]

    def moved(n, packets):
        return [i for i, p in enumerate(packets) if FF.decide(rules, *p)[1] != FF.decide(change(n), *p)[1]]
    a, b, c = spec['swap']
    shows = moved(c, spec['options'])
    assert len(shows) == 1 and len({a, b, c}) == 3
    sender, port = spec['options'][shows[0]]
    same = [let_in(change(n)) == let_in(rules) for n in (a, b)]
    words = {(True, True): 'after (a), and after (b) too', (True, False): 'after (a) only', (False, True): 'after (b) only', (False, False): 'after neither (a) nor (b)'}
    return [letters(moved(a, spec['packets'])), letters(moved(b, spec['packets'])), f'from {sender} to port {port}', words[tuple(same)]]


# ---------- question 3: a new rule that stands too low, and a rule that never decides ----------
def hidden(spec):
    rules, n = [rule(x) for x in spec['rules']], spec['fresh']
    new, rest = rules[n - 1], rules[:n - 1] + rules[n:]
    number, action = FF.decide(rules, *spec['asks'])
    assert FF.fits(new, *spec['asks']) and action != new.action
    decided = [i for i, p in enumerate(spec['packets']) if FF.decide(rules, *p)[0] == n]
    works = []
    for place in range(len(rest) + 1):
        now = rest[:place] + [new] + rest[place:]
        if (takes(new) <= let_in(now)) if new.action == FF.ALLOW else not (takes(new) & let_in(now)):
            works.append(place + 1)
    shop = [rule(x) for x in spec['shop']]
    idle = [i for i, s in enumerate(shares(shop)) if not s]
    assert len(idle) == 1
    reason = [j for j in range(idle[0]) if takes(shop[idle[0]]) <= takes(shop[j])]
    assert len(reason) == 1
    return [number, DONE[action], letters(decided), {'set': works}, idle[0] + 1, reason[0] + 1]


# ---------- question 4: the table of talks, minute by minute ----------
def clock(m):
    return f'{m // 60}:{m % 60:02d}'


def table(spec):
    stay, lines, got, left = spec['stay'], {}, {}, None
    for number, (inside, outside, last) in enumerate(spec['lines'], 1):
        lines[number] = [inside, outside, last]
    made, packets, minute = len(lines), {p[0]: p for p in spec['packets']}, min(l[2] for l in lines.values())
    while lines or minute <= spec['at']:
        gone = [k for k, l in lines.items() if minute - l[2] >= stay]
        assert not (gone and minute in packets and any(lines[k][1] in packets[minute] and lines[k][0] in packets[minute] for k in gone)), 'a packet comes just when its line goes'
        for k in gone:
            del lines[k]
        if gone and not lines:
            end = minute
        if minute in packets:
            _, sender, receiver = packets[minute]
            out = sender in spec['inside']
            here, there = (sender, receiver) if out else (receiver, sender)
            line = next((k for k, l in lines.items() if l[:2] == [here, there]), None)
            if out and line is None:
                made += 1
                line = made
                lines[line] = [here, there, minute]
            if line:
                lines[line][2] = minute
            if not out:
                got[minute] = f'in, by line {line}' if line else 'blocked'
        if minute == spec['at']:
            left = len(lines)
        minute += 1
    return [got[m] for m in sorted(got)] + [left, {'text': [clock(end), clock(end).replace(':', '.'), clock(end).replace(':', '')]}]


# ---------- question 5: a block list and an allow list, mail by mail ----------
def lists(spec):
    def wrong(mail, names, block):
        unwanted = lost = 0
        for sender, wanted in mail:
            comes = (sender not in names) if block else (sender in names)
            unwanted += comes and wanted == 'no'
            lost += not comes and wanted == 'yes'
        return unwanted, lost
    day = [(name, wanted) for name, mails, wanted in spec['day'] for _ in range(mails)]
    out, best = [], []
    for names, block in ((spec['block'], True), (spec['allow'], False)):
        out += wrong(day, names, block)
        after = {name: sum(wrong(day, set(names) ^ {name}, block)) for name, _, _ in spec['day']}
        least = [name for name in after if after[name] == min(after.values())]
        assert len(least) == 1 and after[least[0]] < sum(wrong(day, names, block))
        best += least
    mails, wanted = spec['more']
    fresh = [('a new sender', wanted)] * mails
    return out + best + [sum(wrong(fresh, spec['block'], True)), sum(wrong(fresh, spec['allow'], False))]


# ---------- question 6: which of three lists has written the log? ----------
def log(spec):
    rules = {name: rule(x) for name, x in zip('PQRS', spec['rules'])}
    lists_ = [[rules[name] for name in row] + [FF.Rule(FF.ANY, FF.ANY, FF.BLOCK)] for row in spec['lists']]
    out, fit = [], []
    for row, one in zip(spec['lists'], lists_):
        against = [n for n, (sender, port, result) in enumerate(spec['log'], 1) if DONE[FF.decide(one, sender, port)[1]] != result]
        assert len(against) < 2
        out.append(f'line {against[0]}' if against else 'none')
        if not against:
            fit.append((row, one))
    assert len(fit) == 1
    number, action = FF.decide(fit[0][1], *spec['next'])
    return out + [f'rule {fit[0][0][number - 1]}', DONE[action]]


# ---------- question 9: the way of a danger on the map ----------
def edge(spec):
    near = {}
    for a, b in spec['links']:
        near.setdefault(a, set()).add(b)
        near.setdefault(b, set()).add(a)

    def road(a, b, shut=()):
        """The shortest way from a to b, or None. It may not pass what is shut."""
        queue, seen = deque([[a]]), {a}
        while queue:
            way = queue.popleft()
            if way[-1] == b:
                return way
            for c in sorted(near[way[-1]] - seen - set(shut)):
                seen.add(c)
                queue.append(way + [c])
        return None

    def at_the_edge(kind, a, b, port, which):
        if kind != 'net' or 'firewall' not in road(a, b):
            return 'does not see it'
        if 'internet' not in (a, b):                          # from one of the two networks to the other
            return 'stops it'
        if a == 'internet':
            return 'lets it through' if which == 'answer' else 'stops it'
        return 'lets it through' if port == 443 else 'stops it'
    does = [at_the_edge(*thing) for thing in spec['things']]
    devices = spec['office'] + spec['room']
    reach = [d for d in devices if d != spec['spot'] and road(spec['spot'], d, ['firewall'])]
    sees = [n for n, (thing, what) in enumerate(zip(spec['things'], does), 1)
            if what == 'does not see it' and thing[0] == 'net' and set(spec['own']) & {thing[1], thing[2]}]
    return does + [len(reach), {'set': sees or ['none']}]


KINDS = {'A2.4.1/first': first, 'A2.4.1/order': order, 'A2.4.1/hidden': hidden, 'A2.4.1/table': table,
         'A2.4.1/lists': lists, 'A2.4.1/log': log, 'A2.4.1/edge': edge}
