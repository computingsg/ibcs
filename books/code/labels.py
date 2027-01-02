"""Three wrappers: a clue on its way from the organizer to a player, helper by helper (A2.1.5).

A clue lies in an envelope that says for which box it is (transport). That one lies in an envelope with two numbers, from
and to (internet). That one lies in a pouch with two badges, of the hand that gives it and of the hand that takes it
(network interface). Every helper takes the envelope out of the pouch, reads the second number, and puts the envelope
into a new pouch. So the pouch is for one part of the way, and the envelope with the numbers is for the whole way.

The second half counts bytes: what the headers of TCP or UDP, of IP and of an Ethernet frame add to a message.

python3 code/labels.py plays the way of the clue, and prints the size of some messages.
"""
from dataclasses import dataclass

from club import BLOCKS, BOXES, HELPERS, MEMBERS, TABLE, TABLE_BLOCK, parts

LAYERS = ('application', 'transport', 'internet', 'network interface')     # from the program down to the cable
WRAPPERS = ('clue', 'envelope 1', 'envelope 2', 'pouch')                   # the same four in the game

NEXT_TABLE = 'X3'      # the helper at the table of the next estate
AWAY = '52-09'         # K7 sleeps at a grandmother's for a week, and gets a number there
NEXT_ESTATE = tuple(range(51, 59))

# who wears the badge that lives at a number this week. K7 is not at 17-45
LIVES = {number: badge for number, badge, _ in MEMBERS if badge != 'K7'} | {AWAY: 'K7'}
# what the three helpers on the way know: the block of a number, and the badge of the next hand ('home': the player's own)
KNOWS = {
    HELPERS['table']: {**{b: 'home' for b in BLOCKS}, 'else': HELPERS['edge']},
    HELPERS['edge']: {**{b: HELPERS['table'] for b in BLOCKS}, **{b: NEXT_TABLE for b in NEXT_ESTATE}},
    NEXT_TABLE: {**{b: 'home' for b in NEXT_ESTATE}, 'else': HELPERS['edge']},
}


@dataclass(frozen=True)
class Envelope1:           # the transport layer: for which box, and which card of how many
    box: str
    card: int
    of: int
    clue: str


@dataclass(frozen=True)
class Envelope2:           # the internet layer: two numbers
    start: str
    end: str
    inside: Envelope1


@dataclass(frozen=True)
class Pouch:               # the network interface layer: two badges
    giver: str
    taker: str
    inside: Envelope2


def first_helper(badge):
    """Every player hands a pouch to the table of the estate in which they sleep this week."""
    number = next(n for n, b in LIVES.items() if b == badge)
    return HELPERS['table'] if parts(number)[0] in BLOCKS else NEXT_TABLE


def next_hand(helper, number):
    known = KNOWS[helper]
    hop = known.get(parts(number)[0], known.get('else'))
    return LIVES[number] if hop == 'home' else hop


def send(clue, start, end, box='clues', card=1, of=1, badge=None):
    """The pouches of the whole way, in order, and who opens the last one (None: nobody takes it).
    badge: another badge on the first pouch than the right one."""
    assert box in BOXES
    me = LIVES[start]
    near = first_helper(me)
    pouch = Pouch(me, badge or near, Envelope2(start, end, Envelope1(box, card, of, clue)))
    way = [pouch]
    if pouch.taker != near: return way, None
    while pouch.taker in KNOWS:
        pouch = Pouch(pouch.taker, next_hand(pouch.taker, pouch.inside.end), pouch.inside)     # the envelope is the very same one
        way.append(pouch)
        assert pouch.taker and len(way) < 20
    return way, pouch.taker


# ---------- bytes ----------
HEADER = {'TCP': 20, 'UDP': 8, 'IP': 20, 'frame': 14, 'check': 4}      # the smallest headers, without options
LEAST, MOST = 46, 1500                                                 # what an Ethernet frame carries between its own two parts


def frames(message, transport='TCP'):
    """One dictionary for each frame of a message of so many bytes."""
    room = MOST - HEADER['IP'] - HEADER[transport]
    assert transport == 'TCP' or message <= room, 'UDP does not cut a message into pieces'
    out, left = [], message
    while True:
        piece = min(left, room)
        packet = piece + HEADER[transport] + HEADER['IP']
        fill = max(0, LEAST - packet)
        out.append({'piece': piece, 'segment': piece + HEADER[transport], 'packet': packet, 'fill': fill, 'frame': HEADER['frame'] + packet + fill + HEADER['check']})
        left -= piece
        if not left: return out


def sent(message, transport='TCP'):
    """The bytes in all the frames. What a cable carries between two frames is not counted."""
    return sum(f['frame'] for f in frames(message, transport))


def extra(message, transport='TCP'):
    """All that is not the message: headers, the check, and the filling of a small frame."""
    return sent(message, transport) - message


def check():
    way, last = send('Look under the third bench.', '14-11', AWAY)
    assert last == 'K7' and all(p.inside is way[0].inside for p in way) and len({(p.giver, p.taker) for p in way}) == len(way)
    assert all(p.taker == q.giver for p, q in zip(way, way[1:]))
    assert parts(TABLE)[0] == TABLE_BLOCK and NEXT_TABLE not in {m[1] for m in MEMBERS} | set(HELPERS.values())
    assert not set(NEXT_ESTATE) & set(BLOCKS) and parts(AWAY)[0] in NEXT_ESTATE and AWAY not in {m[0] for m in MEMBERS}


check()

if __name__ == '__main__':
    way, last = send('Look under the third bench.', '14-11', AWAY)
    for i, p in enumerate(way, 1):
        print(f'pouch {i}: {p.giver} to {p.taker}   envelope 2: {p.inside.start} to {p.inside.end}   envelope 1: {p.inside.inside.box}, card {p.inside.inside.card} of {p.inside.inside.of}')
    print(f'{last} opens all of them, and reads: {way[-1].inside.inside.clue}')
    for size in (200, 1000, 2500):
        print(f'{size} bytes by TCP: {len(frames(size))} frame(s), {sent(size)} bytes in all')
