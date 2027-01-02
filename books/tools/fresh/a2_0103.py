"""The answers to the fresh questions of unit A2.1.3 (site/fresh/a2-0103.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Switches, hubs, rules and made-up addresses are played with
code/six_helpers.py, the model of the unit's own pages. A message through two networks goes from card to card, and one
through the box at home from part to part, by a search in the map. Lines of a log are told apart by their words."""
import re
import sys
from collections import deque
from itertools import product

import printed

sys.path.insert(0, str(printed.books / 'code'))
import six_helpers as SIX  # noqa: E402


# ---------- question 1: from card to card ----------
def way(spec):
    nets = {}
    for net in spec['nets']:
        hosts = {ip: mac for _, ip, mac in net['devices']}
        name = {ip.rsplit('.', 1)[0] for ip in hosts}
        assert len(name) == 1 and len(hosts) == len(net['devices'])
        nets[name.pop()] = (net['switch'], net['router'], hosts)
    assert len(nets) == 2

    def send(to):
        """What is on the message on each part of its way, and who passes it on."""
        here, seen, passed = spec['from'].rsplit('.', 1)[0], [], []
        while True:
            switch, router, hosts = nets[here]
            card = hosts.get(to, router)               # a card that is not in this network is reached by way of the router
            seen.append(card)
            passed.append(switch)
            if card != router:
                return seen, passed
            passed.append('R')
            here = to.rsplit('.', 1)[0]

    (a, by_a), (b, by_b) = map(send, spec['to'])
    both = {(True, True): 'both of them', (True, False): 'only A', (False, True): 'only B', (False, False): 'neither of them'}
    return [a[0], b[0], by_a, by_b, a[-1], b[-1], both['R' in by_a, 'R' in by_b]]


# ---------- question 2: a switch with an empty table ----------
def learn(spec):
    SIX.BADGE.update({mac: mac for mac in spec['ports']})
    switch, copies, new, done = SIX.BlockHelper(spec['ports']), [], [], 0
    for turn, (sender, receiver) in enumerate(spec['messages'], start=1):
        n, fresh = switch.carry(sender, receiver)
        copies.append(n)
        new.append(fresh or 'none')
        if not done and set(switch.list) == set(spec['ports']):
            done = turn
    return copies + [new, done]


# ---------- question 3: a hub or a switch ----------
def box(kind, computers):
    names = [f'computer {i}' for i in range(computers)]
    SIX.BADGE.update({x: x for x in names})
    return names, kind(names, knows=names)


def copies(spec):
    answers = []
    for kind in (SIX.Hub, SIX.BlockHelper):
        names, it = box(kind, spec['computers'])
        out, _ = it.carry(names[0], names[1])
        several = sum(it.carry(names[i % len(names)], names[(i + 1) % len(names)])[0] for i in range(spec['messages']))
        answers.append((out * spec['size'], out - 1, several))           # one of the copies is for the receiver
    hub, switch = answers
    fits = [n for n in range(2, 200) if box(SIX.Hub, n)[1].carry('computer 0', 'computer 1')[0] * spec['size'] == spec['left']]
    assert len(fits) == 1
    return [hub[0], switch[0], hub[1], switch[1], hub[2], switch[2], fits[0]]


# ---------- question 6: whose line is it ----------
WORDS = {
    'switch': r'\bat port \d|\bof the other ports|\bmy table\b|MAC addresses and ports',
    'router': r'\bnext router\b|\bway there\b|\bways lead to the network\b|\bmy other network\b|to find the way to another network',
    'wireless access point': r'\bradio\b|\bhear it\b|without a cable',
    'firewall': r'(Stopped|Let in)\.$|list of rules',
    'modem': r'\bsignals?\b|\btones\b|\bcrackles\b',
    'gateway': r'\bprotocols?\b|as an email',
    'network interface card': r'\bThat is (not )?me\b|\bmy computer\b|inside each computer',
}


def whose(line):
    found = [device for device, words in WORDS.items() if re.search(words, line, re.I if device == 'network interface card' else 0)]
    assert len(found) == 1, (line, found)
    return found[0]


def log(spec):
    return [whose(line) for line in spec['lines']] + [whose(spec['job'])]


# ---------- question 7: the first rule that fits ----------
def test_of(text):
    if text == 'anything else':
        return lambda m: True
    if text == 'answers a question from inside':
        return lambda m: m['asked']
    m = re.fullmatch(r'is for the (.+)', text)
    if m:
        return lambda x, want=m[1]: x['to'] == want
    m = re.fullmatch(r'comes from the network ([\d.]+)', text)
    if m:
        return lambda x, want=m[1].split('.'): x['from'].split('.')[:3] == want
    want = re.fullmatch(r'comes from ([\d.]+)', text)[1]
    return lambda x: x['from'] == want


def rules(spec):
    listed = [(text, test_of(text), {'let in': True, 'stop': False}[then]) for text, then in spec['rules']]
    new = ('new', lambda m: m['from'] == spec['address'], False)
    messages = [{'from': a, 'to': b, 'asked': {'yes': True, 'no': False}[c]} for a, b, c in spec['messages']]
    first = [SIX.judge(m, listed) for m in messages]
    at = spec['at'] - 1
    then = [SIX.judge(m, listed[:at] + [new] + listed[at:])[0] for m in messages]
    turned = [str(i) for i, (a, b) in enumerate(zip(first, then), start=1) if a[0] != b]
    every = [{'from': spec['address'], 'to': to, 'asked': asked} for to, asked in product(('web server', 'mail server', 'laptop', 'printer'), (True, False))]
    safe = [p for p in range(len(listed) + 1) if not any(SIX.judge(m, listed[:p] + [new] + listed[p:])[0] for m in every)]
    assert safe == list(range(len(safe))) and safe
    return [x for lets, number in first for x in ('let in' if lets else 'stopped', number)] + [{'set': turned or ['none']}, safe[-1] + 1]


# ---------- question 9: the parts of the box at home ----------
ROLES = {'modem': 'signals', 'firewall': 'checks', 'router': 'IP address', 'switch': 'MAC address', 'ap': 'without a cable'}


def parts(spec):
    links = [('out', 'modem'), ('modem', 'firewall'), ('firewall', 'router'), ('router', 'switch'), ('switch', 'ap')]
    links += [('switch', d) for d in spec['wired']] + [('ap', d) for d in spec['radio']]

    def route(a, b, without=None):
        """The parts on the shortest way from a to b, or None if there is no way."""
        before, queue = {a: None}, deque([a])
        while queue:
            here = queue.popleft()
            if here == b:
                found = []
                while here is not None:
                    found.append(here)
                    here = before[here]
                return [x for x in reversed(found) if x in spec['parts']]
            for x, y in links + [(y, x) for x, y in links]:
                if x == here and y not in before and y != without:
                    before[y] = here
                    queue.append(y)
        return None

    ways = []
    for a, b, stopped in spec['messages']:
        full = route(a, b)
        ways.append([spec['parts'][p] for p in (full[:full.index('firewall') + 1] if stopped else full)])
    dead = [part for part, word in ROLES.items() if word in spec['dead']]
    assert len(dead) == 1
    return ways + [int(spec['parts'][dead[0]])] + ['works' if route(a, b, without=dead[0]) else 'does not work' for a, b in spec['events']]


# ---------- question 10: blocks of addresses ----------
def mac(spec):
    left = 48 - spec['same']
    size = 1
    for _ in range(left):
        size *= 2
    blocks = 0
    while blocks * size < spec['made']:
        blocks += 1
    start = 0x5A3C96E1B7D2 >> left << left                                      # the first and the last address of one block
    alike = sum(a == b for a, b in zip(f'{start:012X}', f'{start + size - 1:012X}'))
    own = {x: SIX.made_up(a) for x, a in zip('abcd', spec['addresses'])}
    return [left, size, blocks, alike, {'set': [x for x in own if own[x]] or ['none']}, 'none of these' if own[spec['asked']] else 'who made its card']


KINDS = {'A2.1.3/way': way, 'A2.1.3/learn': learn, 'A2.1.3/copies': copies, 'A2.1.3/log': log, 'A2.1.3/rules': rules, 'A2.1.3/parts': parts, 'A2.1.3/mac': mac}
