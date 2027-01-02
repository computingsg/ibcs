"""The fresh questions of unit A2.1.4, answered again. Nothing here reads the script. Each function gets the spec of a question
and returns what each blank holds, in the order of the blanks.

What travels is played with code/cards.py, the model of the unit: there a photo or a packet is a card, and an ACK is a tick.
Two lists are explained by trying every small pattern of losses. The DHCP server is played hour by hour."""
import re
import sys
from functools import lru_cache
from itertools import product

import printed

sys.path.insert(0, str(printed.books / 'code'))
import cards


def strs(items):
    return [str(x) for x in items]


def things(kind, no, times):
    """What to lose so that something gets lost so many times in a row: 'card 3', 'card 3.2', ..."""
    return [cards.name(kind, no, turn) for turn in range(1, times + 1)]


def tick(spec):
    n, ask = spec['n'], spec['ask']
    log = cards.with_ticks(n, [x.replace('photo', 'card') for x in spec['lost']], way=1, wait=spec['wait'])
    second = [s for s in log if s.kind == 'card' and s.no == ask][1].leaves
    had = any(s.kind == 'card' and s.no == ask and s.lands is not None and s.lands <= second for s in log)
    first = min(s.lands for s in log if s.kind == 'card' and s.no == n and s.lands is not None)
    return [strs(log.came()), log.sent().count(ask), 'yes' if had else 'no', log.carried('card'), log.carried('tick'), first]


@lru_cache(None)
def play(n, packets, acks):
    """(packets sent, ACKs sent, different packets there) if the first ones and the last ACKs get lost, once each."""
    lost = [f'card {i}' for i in range(1, packets + 1)] + [f'tick {n - i}' for i in range(acks)]
    log = cards.with_ticks(n, lost)
    return log.carried('card'), log.carried('tick'), len(log.different())


def rules(spec):
    n, k, j = spec['n'], spec['packets'], spec['acks']
    plain = cards.without_ticks(n, [f'card {n - i}' for i in range(k)])
    whole, sent, acks = spec['night']
    # a map of 20 packets that loses as much has as many packets and ACKs above its 20
    fits = [(a, b) for a, b in product(range(10), repeat=2) if play(20, a, b)[:2] == (sent - whole + 20, acks - whole + 20)]
    assert len(fits) == 1
    x, y = spec['more']
    more = [play(m, 0, 0) and play(20, x, y)[i] - 20 + m for i in (0, 1) for m in range(1, 7)]
    return [*play(n, k, j), plain.carried('card'), len(plain.different()), *fits[0], {'counts': more[:6]}, {'counts': more[6:]}]


def patterns(n, most):
    """Every way to lose things in a note of n packets, as ((packets, ACKs) lost for each number): at most so many for one number."""
    each = [(p, a) for p, a in product(range(most + 1), repeat=2) if p + a <= most]
    for way in product(each, repeat=n):
        yield way


@lru_cache(None)
def written(n, way):
    lost = [x for no, (p, a) in enumerate(way, 1) for x in things('card', no, p) + things('tick', no, a)]
    log = cards.with_ticks(n, lost)
    return tuple(log.sent()), tuple(log.came())


def lists(spec):
    n, says = spec['n'], spec['says']

    def one(night):
        sent, came = night
        (no, (p, a)), = cards.losses(sent, came).items()
        assert p + a == 1
        return f'packet {no}' if p else f'the ACK for packet {no}'

    found = cards.losses(*spec['three'])
    side = 0 if spec['side'] == 'vines' else 1
    # every story that fits the list that is left, with up to three losses for one number. Which sentence is true in all of them?
    fits = [way for way in patterns(n, 3) if written(n, way)[side] == tuple(spec['four'])]
    packets, acks = [sum(p for p, a in way) for way in fits], [sum(a for p, a in way) for way in fits]
    count = [int(s.split()[0]) if s[0].isdigit() else None for s in says]
    true = [all(p == count[0] and a == 0 for p, a in zip(packets, acks)), all(a == count[1] for a in acks) and len(set(packets)) > 1, all(p + a == count[2] for p, a in zip(packets, acks))]
    assert sum(true) == 1
    return [one(spec['one']), one(spec['two']), sum(p for p, a in found.values()), sum(a for p, a in found.values()), says[true.index(True)]]


def late(spec):
    pieces, lost = 60, [f"card {spec['lost']}"]
    udp, tcp = cards.song(pieces, lost), cards.song(pieces, lost, ticks=True, wait=spec['late'])
    a, more = spec['from'] - 1, spec['seconds']
    behind = {'UDP': len(udp) - pieces, 'TCP': len(tcp) - pieces}

    def which(test):
        good = [w for w in ('TCP', 'UDP') if test(w)]
        return 'both' if len(good) == 2 else 'only ' + good[0] if good else 'neither'

    row = {'UDP': udp, 'TCP': tcp}
    return [strs(udp[a:a + more]), strs(tcp[a:a + more]), udp.index(spec['wheel']) + 1, tcp.index(spec['wheel']) + 1,
            which(lambda w: behind[w] <= spec['limit']), which(lambda w: spec['prize'] in row[w])]


def lease(spec):
    steps = [(r'Is there a server', 'discover'), (r'You can have', 'offer'), (r'I would like to take', 'request'), (r'Then it is yours', 'acknowledge')]
    names = [next(name for rx, name in steps if re.search(rx, m)) for m in spec['messages']]
    order = [names.index(name) + 1 for _, name in steps]

    # two servers hear which address the phone takes
    a, b = (cards.Lender([x], spec['hours']) for x in spec['two'])
    a.offer('phone'); b.offer('phone')
    for server in (a, b): server.hears('phone', spec['takes'])
    free = a.free + b.free
    assert len(free) == 1

    # the server of the tree houses, hour by hour. A phone renews when half of its time is over, as long as it is there. None says goodbye
    half, now = spec['hours'] // 2, spec['now']
    assert 2 * half == spec['hours']
    server, lent, over, last = cards.Lender([x[0] for x in spec['list']], spec['hours']), set(), {}, {}
    for hour in range(0, 48):
        server.evening(hour)
        for number in [x for x in lent if x in server.free]:
            over[number] = hour
            lent.remove(number)
        if hour > now: continue
        for number, first, _, left in spec['list']:
            if hour == first:
                server.free.remove(number)
                lent.add(number)
            if hour >= first and (hour - first) % half == 0 and (not left or hour < left):
                assert number in lent, 'a phone renews while it still has the address'
                server.lent[number] = ('guest', hour + spec['hours'])
                last[number] = hour
        at_now = sorted(server.free)
    for number, first, again, left in spec['list']:
        assert last[number] == (again or first), 'the table says when each phone renewed for the last time'
    return [strs(order), *names, free[0], {'set': strs(at_now)}, over[spec['left']], over[spec['stays']]]


OUTSIDE = re.compile(r'IP address|what time|how many bytes')               # a packet must carry it, or shows it by itself
AT_HOME = re.compile(r'stays on|kept on|on paper|games on the phone')      # it is never sent
CHEATS = re.compile(r'sends nothing|empty box|does not have')


def sees(spec):
    def can(fact):
        """An open request and a sealed one: what stands in them for somebody who can read all that passes?"""
        head, inside = bool(OUTSIDE.search(fact)), not OUTSIDE.search(fact) and not AT_HOME.search(fact)
        http, https = head or inside, head
        return {(True, True): 'by both ways', (True, False): 'only by HTTP', (False, False): 'by neither way'}[http, https]

    shown = ['a lock' if bar == paper else 'a warning' for bar, paper, _ in spec['shops']]
    honest = [i for i, (_, _, does) in enumerate(spec['shops'], 1) if shown[i - 1] == 'a lock' and not CHEATS.search(does)]
    return [*map(can, spec['facts']), *shown, {'set': strs(honest)}]


NEWER = re.compile(r'\b\d+ (times )?a second|\blive\b|still speaking')     # a newer piece follows at once, or it must be heard now


def job(spec):
    out = []
    for text in spec['jobs']:
        quick = bool(NEWER.search(text))
        out += ['UDP', 'the new would wait for the old'] if quick else ['TCP', 'a gap would stay']
    a, b = spec['commands'], spec['answers']
    log = cards.with_ticks(1, things('card', 1, a) + things('tick', 1, b))
    return out + [log.carried('card'), len(log.came())]


KINDS = {'A2.1.4/tick': tick, 'A2.1.4/rules': rules, 'A2.1.4/lists': lists, 'A2.1.4/late': late, 'A2.1.4/lease': lease, 'A2.1.4/sees': sees, 'A2.1.4/job': job}
