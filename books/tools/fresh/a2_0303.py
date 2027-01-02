"""The answers to the fresh questions of unit A2.3.3 (site/fresh/a2-0303.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The packets run here millisecond by millisecond, or step by step, and no
formula is used. code/long_letter.py, the model of the unit's own pages, tells how far a message can be read, who leaves
in turn, and what small and large packets cost. The lines of the two word kinds are told apart by their words: the words
of one answer, and of no other, must be there."""
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import long_letter as LL  # noqa: E402


# ---------- question 1: six packets on three routes, millisecond by millisecond ----------
def run(takes, gap, routes):
    """{packet: (leaves, route, arrives)}: each ms, those that are on their way come one ms nearer."""
    left, way, came, now = {}, {}, {}, 0
    while len(came) < len(takes):
        for card in [c for c, rest in way.items() if rest == 0]:
            came[card] = now
            del way[card]
        if now % gap == 0 and len(left) < len(takes):
            card = len(left) + 1
            left[card] = now
            way[card] = routes[takes[card - 1]]
        way = {card: rest - 1 for card, rest in way.items()}
        now += 1
        assert now < 1000
    return {card: (left[card], takes[card - 1], came[card]) for card in left}


def ways(spec):
    letter = run(spec['takes'], spec['gap'], spec['routes'])
    times = [letter[card][2] for card in sorted(letter)]
    assert len(set(times)) == len(times) == 6 and set(spec['takes']) == set(spec['routes']), 'no two packets come at the same time'
    order, ask = LL.order(letter), spec['ask']
    if 'all' in ask:                                             # the first ms at which packets 1 to k can be read without a gap
        last = next(minute for minute, card, far in LL.read_on(letter) if far >= ask['all'])
    elif 'at' in ask:                                            # how far the message can be read at this ms
        assert ask['at'] not in times
        last = ([0] + [far for minute, card, far in LL.read_on(letter) if minute <= ask['at']])[-1]
    else:                                                        # who comes while the one that is next in the row is still missing
        last, there = 0, set()
        for card in order:
            last += any(k not in there for k in range(1, card))
            there.add(card)
    return times + [[str(card) for card in order], last]


# ---------- question 2: links one behind the other, step by step ----------
def chain(links, packets, whole):
    """When each packet has come over each link: {(link, packet): ms}. At every ms each link that is free takes the next packet."""
    come, busy, nxt, now = {(0, p): 0 for p in range(1, packets + 1)}, {}, {k: 1 for k in range(1, len(links) + 1)}, 0
    while (len(links), packets) not in come:
        for k in list(busy):
            p, rest = busy[k]
            if rest == 0:
                come[k, p] = now
                del busy[k]
        for k, ms in enumerate(links, 1):
            p = nxt[k]
            ready = all((k - 1, x) in come for x in range(1, packets + 1)) if whole else (k - 1, p) in come
            if k not in busy and p <= packets and ready:
                busy[k] = (p, ms)
                nxt[k] += 1
        busy = {k: (p, rest - 1) for k, (p, rest) in busy.items()}
        now += 1
        assert now < 100_000
    return come


def relay(spec):
    links, n, ask = spec['links'], spec['packets'], spec['ask']
    L = len(links)
    by = chain(links, n, False)
    if 'packet' in ask:
        first = by[ask['router'], ask['packet']]
        assert ask['router'] < L
    elif 'at' in ask:
        assert ask['at'] not in [by[L, p] for p in range(1, n + 1)]
        first = sum(by[L, p] < ask['at'] for p in range(1, n + 1))
    else:
        first = by[L, 1]
    if len(set(links)) == 1:                                     # the book of the tables on the unit's own pages, one box for each step
        for whole in (False, True):
            assert len(LL.book(n, L, whole)[-1]) * links[0] == chain(links, n, whole)[L, n]
    N, more = spec['more']
    return [chain(links, n, True)[L, n], first, by[L, n], chain(more, N, True)[len(more), N], chain(more, N, False)[len(more), N]]


# ---------- question 3: from the list back to the routes ----------
def arrivals(spec):
    here, n, gap, routes = {card: minute for minute, card in spec['list']}, spec['packets'], spec['gap'], spec['routes']
    gone = [card for card in range(1, n + 1) if card not in here]
    assert len(gone) == 1 and [m for m, c in spec['list']] == sorted(here.values())
    out = []
    for card in spec['ask']:                                     # only one route brings this packet at this ms
        fits = [name for name in routes if run(name * card, gap, routes)[card][2] == here[card]]
        assert len(fits) == 1, (card, fits)
        out.append('route ' + fits[0])
    latest = max(run(name * gone[0], gap, routes)[gone[0]][2] for name in routes)
    return out + [gone[0], latest]


# ---------- question 5: one line, and who waits for whom ----------
def turns(spec):
    def through(turn):                                           # {name: the ms after which its last packet has left}
        names, out = [name for name, size in spec['line']], {}
        for step, name in enumerate(LL.one_way_out({name: size for name, size in spec['line']}, turn), 1):
            out[name] = step * spec['ms']
        return out[names[0]], out[names[-1]]

    (first, last), (first2, last2) = through(False), through(True)
    return [last, last2, first2, last - last2, first2 - first]


# ---------- question 6: small packets or large ones ----------
def size(spec):
    rows = {}
    for each in spec['sizes']:
        assert spec['bytes'] % each == 0 and spec['bytes'] // each >= spec['lost']
        rows[each] = LL.carried(spec['bytes'], spec['header'], each, spec['lost'])
        assert each + spec['header'] <= 1500, 'a packet that fits into a frame'
    out = [x for i in spec['fill'] for x in rows[spec['sizes'][i]]]
    best = sorted(rows, key=lambda each: rows[each][3])
    assert rows[best[0]][3] < rows[best[1]][3]
    out.append(f'{best[0]:,}')
    for each in (spec['sizes'][0], spec['sizes'][-1]):           # what is carried, without the bytes of the message
        out.append(rows[each][3] - spec['bytes'] - spec['lost'] * each)
    return out


# ---------- questions 7 and 10: the words of each line ----------
def told(line, cues):
    fits = [name for name, cue in cues.items() if re.search(cue, line)]
    assert len(fits) == 1, (line, fits)
    return fits[0]


ASKS = {
    'sequence number': r'^(Which piece|Does this packet belong|Is there a gap|Have I got this packet|In which order|Is this the first piece|Which packet do I have|Up to which piece|Has this packet overtaken)',
    'source address': r'\b(has sent this packet|does this request come|do I tell|asks for the same page|send the page to|gets my acknowledgement|come from the colleague)\b',
    'destination address': r'\b(my exits|meant for me|way of this packet end|table of networks|to get this packet|hand this packet on|next stop|leave it)\b',
    'checksum': r'\b(every bit|noise|are some of them wrong|0 turned into a 1|undamaged|is damaged|add up the bytes|the one that was sent)\b',
    'payload': r'\b(melody|colour|header is off|want to say|room in this hotel|my friend|words do I show|eggs)\b',
}
LACKS = {
    'sequence number': r'\b(overtake each other|notices the gap|comes twice|belong together|but not which one|second verse)\b',
    'source address': r'\b(where to send the page|whom to tell|which computer it is|who has asked|keep their packets apart|computer that it came from)\b',
    'destination address': r'(choose a way|no further|meant for it|what to look for|for whom they are|where to\?$)',
    'checksum': r'\b(7 into a 3|bits change|wrong colours|an order for 90|damaged packet|spoils every tenth)\b',
    'payload': r'\b(bring nothing|no letter in it|nothing is left|nothing to show|forgotten to put|not got a single word)\b',
}


def field(spec):
    return [told(line, ASKS) for line in spec['asks']] + [told(line, LACKS) for line in spec['lacks']]


DOES = {
    'a switch': r'(one office|MAC address|inside one network|in the same house)',
    'a router': r'(between two networks|destination IP|over another line|line has been cut|table of networks|new frame|out into the internet|two ways|in which direction)',
    'the receiver': r'(back into order|has not come$|until packet \d+ is there|tells the sender|payloads|has come before|hands the whole|knows when all|changed places)',
    'none of them': r'(one line free|sends them on together|the same way$|promises|will take$|brings it back|stops all other|overtakes|keeps a copy)',
}


def who(spec):
    for line in spec['lines']:                                   # no number of a packet lies outside the message
        assert all(1 <= int(k) <= spec['packets'] for k in re.findall(r'\bpacket (\d+)', line)), line
    return [told(line, DOES) for line in spec['lines']]


KINDS = {'A2.3.3/ways': ways, 'A2.3.3/relay': relay, 'A2.3.3/arrivals': arrivals, 'A2.3.3/turns': turns, 'A2.3.3/size': size, 'A2.3.3/field': field, 'A2.3.3/who': who}
