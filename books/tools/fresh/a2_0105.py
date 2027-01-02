"""The answers to the fresh questions of unit A2.1.5 (site/fresh/a2-0105.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Packets go from device to device, and every device does its own small job.
The sizes come from code/labels.py, the model of the unit's own pages. A note or a finding of a technician is read for the
words that name a header."""
import re
import sys
from dataclasses import dataclass

import printed

sys.path.insert(0, str(printed.books / 'code'))
import labels as L  # noqa: E402

LAYER = {'application': 'the application layer', 'transport': 'the transport layer', 'internet': 'the internet layer', 'link': 'the network interface layer'}
FROM_BELOW = ['link', 'internet', 'transport', 'application']


@dataclass
class Packet:
    start: str
    end: str


@dataclass
class Frame:
    giver: str
    taker: str
    packet: Packet


def travel(cards, packet, backwards=False):
    """The frames of a packet along a row of devices. cards: for each device its card on the left and its card on the right."""
    row = [(c[0], c[-1]) for c in cards]
    if backwards:
        row = [(b, a) for a, b in reversed(row)]
    out = []
    for here, there in zip(row, row[1:]):
        out.append(Frame(here[1], there[0], packet))          # every device takes the packet out and makes a new frame
    assert all(f.packet is packet for f in out) and len({(f.giver, f.taker) for f in out}) == len(cards) - 1
    return out


# ---------- question 1: the answer, device by device ----------
def back(spec):
    there = travel(spec['cards'], Packet(*spec['ip']))
    answer = travel(spec['cards'], Packet(spec['ip'][1], spec['ip'][0]), backwards=True)
    out = []
    for i in spec['two']:
        out += [answer[i].giver, answer[i].taker]
    inside = answer[spec['packet']].packet
    return out + [inside.start, inside.end, len(there) + len(answer), len({id(f.packet) for f in there + answer})]


# ---------- question 2: who meets the new link, and who reads the header that changes later ----------
def link(spec):
    names = [chr(65 + i) for i in range(spec['devices'])]
    before = [('old', a, b) for a, b in zip(names, names[1:])]
    now = [('new' if i in spec['changed'] else 'old', a, b) for i, (_, a, b) in enumerate(before)]
    other = [x for x, y in zip(now, before) if x != y]
    touched = {d for _, a, b in other for d in (a, b)}
    # how many layers each device reads, from the lowest one up: a router two, an end all four
    reads = {d: 4 if d in (names[0], names[-1]) else 2 for d in names}
    event = spec['event']
    part = re.search(r'^The frames between ([A-Z]) and ([A-Z]) ', event)
    if part:
        layer, must = 'link', set(part.groups())
        assert part.groups() not in [(a, b) for _, a, b in other], 'the same part changes twice'
    else:
        layer = 'transport' if re.search(r'\b(TCP|UDP|port)\b', event) else 'internet' if re.search(r'\bIP\b', event) else 'application'
        assert layer != 'application' or re.search(r'\b(format|message)\b', event), event
        must = {d for d in names if reads[d] > FROM_BELOW.index(layer)}
    return [{'set': sorted(touched)}, len(other), 'nothing', LAYER[layer], {'set': sorted(must)}]


# ---------- question 3: the model of the pages, with another size of the frame ----------
def sizes(spec):
    keep = L.MOST
    try:
        L.MOST = spec['most']
        room = next(n for n in range(1, 2000) if len(L.frames(n + 1)) == 2)
        small, long, many = spec['small'], spec['long'], spec['many']
        apart = sum(L.sent(small) for _ in range(many))
        return [room, L.extra(small), L.sent(small), len(L.frames(long)), L.extra(long), L.sent(long), apart, apart - L.sent(small * many)]
    finally:
        L.MOST = keep


# ---------- question 4: the list as it has to be, and the one entry that differs ----------
def slip(spec):
    good = [[f.giver, f.taker, f.packet.start, f.packet.end] for f in travel(spec['cards'], Packet(*spec['ip']))]
    bad = [(i, j) for i in range(3) for j in range(4) if good[i][j] != spec['shown'][i][j]]
    assert len(bad) == 1, bad
    (i, j), = bad
    entry = ['MAC from', 'MAC to', 'IP from', 'IP to'][j]
    rule = 'new MAC addresses on each part' if 'MAC' in entry else 'the same IP addresses all the way'
    return [i + 1, entry, good[i][j], rule]


# ---------- question 6: every size is tried until the frame fits ----------
def record(spec):
    transport = next(t for t in ('TCP', 'UDP') if L.HEADER[t] == spec['head'])
    fits = []
    for message in range(1, 1400):
        f, = L.frames(message, transport)
        if f['frame'] == spec['all'] and (spec['packet'] is None and f['fill'] == 0 or spec['packet'] == f['packet']):
            fits.append((message, f))
    (message, f), = fits
    first = Frame('01', '02', Packet('a', 'b'))

    def switch(frame):
        return frame

    def router(frame):
        return Frame('0' + chr(ord(frame.giver[1]) + 2), '0' + chr(ord(frame.taker[1]) + 2), frame.packet)

    second = {'behind a switch': switch, 'behind the next router': router, 'behind the second router from here': lambda x: router(router(x))}[spec['where']](first)
    macs = 'same' if (second.giver, second.taker) == (first.giver, first.taker) else 'new'
    return [f['packet'] if spec['packet'] is None else f['fill'], message, transport, 'sends it again' if transport == 'TCP' else 'does not send it again',
            macs, 'same' if second.packet == first.packet else 'new', 'same', 'same']


# ---------- question 9: the word on the note that names a header ----------
def highest(note):
    if re.search(r'\bports?\b', note):
        return 'transport'
    if re.search(r'IP address|\bnetwork \d', note):
        return 'internet'
    if re.search(r'MAC address|\bframes? (of|comes)', note):
        return 'link'
    assert re.search(r'\b(mails|web pages|web shop)\b', note), note
    return 'application'


def boxes(spec):
    found = [highest(n) for n in spec['notes']]
    return [LAYER[x] for x in found] + [sum(x != 'application' for x in found)]


# ---------- question 10: what the technician finds ----------
def seat(text):
    """The layer of a fault, by what the sentence speaks of."""
    if re.search(r'\bports?\b|\bsegments?\b', text):
        return 'transport'
    if re.search(r'\bIP address\b|\bpackets\b', text):
        return 'internet'
    if re.search(r'\bcable\b|\bcard\b|\bradio waves\b', text):
        return 'link'
    assert re.search(r'\banswers?\b|asks for the wrong list', text), text
    return 'application'


def fault(spec):
    layers = [seat(t) for t in spec['found']]
    minutes = 0
    for layer in FROM_BELOW:                     # one check after the other
        minutes += spec['minutes']
        if layer == layers[spec['which']]:
            break
    reach = spec['reach']
    if 'program on the server gets' in reach:
        done = 3
    elif 'to the server' in reach or 'reach the server' in reach:
        done = 2
    elif 'first router' in reach:
        done = 1
    else:
        assert 'dark' in reach or 'nearest device' in reach, reach
        done = 0
    return [LAYER[x] for x in layers] + [minutes, done, LAYER[FROM_BELOW[done]]]


KINDS = {'A2.1.5/back': back, 'A2.1.5/link': link, 'A2.1.5/sizes': sizes, 'A2.1.5/slip': slip, 'A2.1.5/record': record, 'A2.1.5/boxes': boxes, 'A2.1.5/fault': fault}
