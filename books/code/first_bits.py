"""Parts that are named by their first bits: in a nest of letterboxes and in a network.

A block of the club's estate has the letterboxes 0 to 63, which are numbers of six bits. An address of version 4 is a number of
32 bits. In both, the first bits say in which part a number lies (the prefix), and the bits that are left say which one it is
there. Used by flat A2.2.4 and by the problem set of its level.

python3 code/first_bits.py prints the worked example of the flat: box 45, and the address 192.0.2.77/26.
"""
from collections import namedtuple

BOXES = 64                                     # the letterboxes of one block, 0 to 63
Part = namedtuple('Part', 'first last size')
Subnet = namedtuple('Subnet', 'network first last broadcast devices')


def bits(number, width=6):
    return format(number, f'0{width}b')


def part(number, prefix, width=6):
    """All the numbers that share the first `prefix` bits of this one."""
    size = 2 ** (width - prefix)
    first = number // size * size
    return Part(first, first + size - 1, size)


def begins_with(sign, width=6):
    """The part of a slip that says "begins with 10"."""
    return part(int(sign.ljust(width, '0'), 2), len(sign), width)


def slips(parts, boxes=BOXES):
    """Each box writes to every other box in its own part, and all parts have the same size."""
    return boxes * (boxes // parts - 1)


# ---------- the same with addresses ----------
def whole(address):
    """'192.0.2.77' as one number of 32 bits."""
    n = 0
    for x in address.split('.'):
        n = n * 256 + int(x)
    return n


def dotted(number):
    return '.'.join(str(number >> shift & 255) for shift in (24, 16, 8, 0))


def subnet(address, prefix):
    p = part(whole(address), prefix, 32)
    return Subnet(dotted(p.first), dotted(p.first + 1), dotted(p.last - 1), dotted(p.last), p.size - 2)


def mask(prefix):
    return dotted(int('1' * prefix + '0' * (32 - prefix), 2))


def shared(a, b):
    """How many bits two addresses share, counted from the left. So it is also the longest prefix of a subnet with both."""
    x, y = bits(whole(a), 32), bits(whole(b), 32)
    n = 0
    while n < 32 and x[n] == y[n]:
        n += 1
    return n


def longest(devices):
    """The longest prefix whose subnet still has an address for each device."""
    prefix = 30
    while 2 ** (32 - prefix) - 2 < devices:
        prefix -= 1
    return prefix


def lay_out(start, groups):
    """Subnets one after the other, each at the first place where a part of its size can begin.
    Gives (name, address of the network, prefix, addresses that stay empty before it)."""
    at, out = whole(start), []
    for name, devices in groups:
        prefix = longest(devices)
        size = 2 ** (32 - prefix)
        place = -(-at // size) * size
        out.append((name, dotted(place), prefix, place - at))
        at = place + size
    return out


# ---------- a switch whose ports are put into groups ----------
def hears(groups, port):
    """The other ports that get a call to all from this port."""
    return [p for ports in groups.values() if port in ports for p in ports if p != port]


if __name__ == '__main__':
    box = part(45, 2)
    print(f'box 45 is {bits(45)}: it begins with {bits(45)[:2]}, and so do the boxes {box.first} to {box.last}, {box.size} in all')
    s = subnet('192.0.2.77', 26)
    print(f'192.0.2.77/26: network address {s.network}, devices {s.first} to {s.last}, broadcast address {s.broadcast}')
