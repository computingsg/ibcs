"""A container port that works through the night: the model of the problem set of A2.2.
The port, its machines, its names and its addresses are invented.

  yard(more)                     the cables. Cranes 1 to 6 are on switch A, cranes 7 to 12 on switch B, and A and B on switch C
                                 in the control room. more: other cables, such as ('A', 'B')
  lost(cables, cut, off)         the cranes that the control room cannot reach when a cable is cut or a switch is off
  copies(takers, minutes, lines) minutes until all the takers have a copy from one server. In every step each one who has it
                                 sends it to one more. lines: how many copies can be on their way at the same time
  alone(takers, minutes)         the same, but nobody hands it on
  talk(a, b, prefix)             can two devices talk without a router?
  free(prefix, near, taken)      the addresses of the subnet of `near` that a device can still get
  places_left(part, devices)     for how many more devices a part such as '192.0.2.0/29' has an address
  without(askers, keep, off)     askers who get no answer while a DNS server is off. Each keeps an answer for `keep` seconds
                                 and asks again. Their moments are spread evenly

A page takes its numbers from them, and this file states no answer. It builds on the models of the four units:
three_plans.py, hand_it_on.py, first_bits.py and servers.py.
  python3 books/code/port_night.py tests them with small cases that were worked out by hand."""
from first_bits import dotted, subnet, whole
from three_plans import star, still_reached

CRANES = list(range(1, 13))
ROOM = 'C'


# ---------- the cables of the yard ----------
def yard(more=()):
    return star('A', CRANES[:6]) + star('B', CRANES[6:]) + [('A', ROOM), ('B', ROOM), *more]


def lost(cables, cut=(), off=()):
    there = [] if ROOM in off else still_reached(cables, ROOM, CRANES, closed=cut, off=off)
    return [c for c in CRANES if c not in there]


# ---------- a new map for every vehicle ----------
def copies(takers, minutes, lines=None):
    have, missing, steps = 1, takers, 0
    while missing > 0:
        now = min(have, missing, lines or have)
        have, missing, steps = have + now, missing - now, steps + 1
    return steps * minutes


def alone(takers, minutes):
    return takers * minutes


# ---------- addresses ----------
def talk(a, b, prefix):
    return subnet(a, prefix) == subnet(b, prefix)


def free(prefix, near, taken):
    s = subnet(near, prefix)
    return [dotted(n) for n in range(whole(s.first), whole(s.last) + 1) if dotted(n) not in taken]


def places_left(part, devices):
    network, prefix = part.split('/')
    s = subnet(network, int(prefix))
    assert s.network == network, 'this is not where a part begins'
    return s.devices - devices


# ---------- a DNS server that is off ----------
def without(askers, keep, off):
    """off: (from, until) in seconds. Asker i asks at i * keep / askers, and then again every `keep` seconds."""
    start, end = off
    moments = [[i * keep / askers + k * keep for k in range(int(end // keep) + 1)] for i in range(askers)]
    return [i for i, m in enumerate(moments) if any(start <= t < end for t in m)]


def check():
    assert lost(yard()) == [] and lost(yard(), cut=[('A', 3)]) == [3]
    assert lost(yard(), cut=[(1, 'A'), ('B', 9)]) == [1, 9] and lost(yard(), off=['A', 'B']) == CRANES
    assert copies(1, 2) == 2 and copies(3, 2) == 4 and copies(4, 2) == 6 and copies(7, 2) == 6, '1, 2, 4 and 8 have it after 0, 1, 2 and 3 steps'
    assert copies(3, 2, lines=1) == 6 == alone(3, 2) and copies(5, 1, lines=2) == 3
    assert talk('192.0.2.1', '192.0.2.14', 28) and not talk('192.0.2.14', '192.0.2.17', 28)
    assert free(30, '192.0.2.5', ['192.0.2.5']) == ['192.0.2.6']
    assert places_left('192.0.2.8/29', 5) == 1 and places_left('192.0.2.0/30', 2) == 0
    assert len(without(4, 40, (0, 10))) == 1 and len(without(4, 40, (100, 120))) == 2 and len(without(4, 40, (5, 45))) == 4


check()

if __name__ == '__main__':
    print('the small cases agree with the model')
