"""The answers to the fresh questions of unit A2.2.4 (site/fresh/a2-0204.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Numbers of six bits are written out one by one and compared as text. Addresses
are worked out with Python's ipaddress, the calls of a network are counted device by device, and the prefix for a group
comes from code/first_bits.py, the model of the unit's own pages."""
import ipaddress
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import first_bits as F  # noqa: E402

LAST = lambda address: int(str(address).rsplit('.', 1)[1])   # the last number of an address


def one(address):
    """A blank that takes this address and no other."""
    return {'v4': [[str(address), str(address)]]}


# ---------- question 1: a number and the part that begins with its first bits ----------
def part(spec):
    number, prefix = spec['number'], spec['prefix']
    own = f'{number:06b}'
    same = [n for n in range(64) if f'{n:06b}'.startswith(own[:prefix])]
    beginnings = {f'{n:06b}'[:prefix] for n in range(64)}
    assert number in same and len(beginnings) * len(same) == 64
    others = [n for n in spec['others'] if n in same]
    assert 0 < len(others) < len(spec['others']) == 4 and number not in spec['others']
    return [{'text': [own]}, {'text': [own[:prefix]]}, {'set': same}, len(same), len(beginnings), {'set': others}]


# ---------- question 3: every device calls to all others in its subnet ----------
def arrivals(devices, subnets):
    """How many calls arrive at each device in one minute, counted one by one."""
    assert devices % subnets == 0
    size, heard = devices // subnets, [0] * devices
    for caller in range(devices):
        home = caller // size
        for other in range(home * size, home * size + size):
            if other != caller:
                heard[other] += 1
    return heard


def calls(spec):
    n, (first, second) = spec['devices'], spec['subnets']
    assert first == 1
    words = {1: 'one', 2: 'two', 4: 'four', 8: 'eight'}
    enough = [k for k in (1, 2, 4, 8) if n % k == 0 and max(arrivals(n, k)) <= spec['limit']]
    return [sum(arrivals(n, 1)), sum(arrivals(n, second)), words[min(enough)]]


# ---------- question 4: one address and its prefix ----------
def edges(spec):
    net = ipaddress.ip_interface(f"{spec['address']}/{spec['prefix']}").network
    hosts = list(net.hosts())
    assert ipaddress.ip_address(spec['address']) in hosts
    return [one(net.network_address), one(net.broadcast_address), LAST(hosts[0]), LAST(hosts[-1]), len(hosts), LAST(net.netmask)]


# ---------- question 5: a plan of subnets, and where they can begin ----------
def begin(spec):
    out = []
    for row in spec['plan']:
        try:
            ipaddress.ip_network(f"{row['net']}/{row['prefix']}", strict=True)
            out.append('yes')
        except ValueError:
            out.append('no')
    guests = spec['guests']
    here = ipaddress.ip_interface(f"{guests['address']}/{guests['prefix']}").network
    after = ipaddress.ip_network((int(here.broadcast_address) + 1, guests['prefix']))
    assert str(after.network_address).rsplit('.', 1)[0] == guests['address'].rsplit('.', 1)[0]
    return out + [one(here.network_address), one(after.network_address)]


# ---------- question 6: the longest prefix that holds two devices ----------
def both(spec):
    out = []
    for a, b in spec['pairs']:
        x, y = (ipaddress.ip_address(int(ipaddress.ip_network(spec['net']).network_address) + d) for d in (a, b))
        for prefix in range(30, 23, -1):
            hosts = set(ipaddress.ip_network((int(x), prefix), strict=False).hosts())
            if x in hosts and y in hosts:
                out.append(prefix)
                break
    assert len(out) == 3
    return out


# ---------- question 8: the smallest subnet for a group ----------
def fits(spec):
    now = [F.longest(n) for n in spec['counts']]
    later = [F.longest(n + spec['more']) for n in spec['counts']]
    changed = [letter for letter, a, b in zip('ABCD', now, later) if a != b]
    i = 'ABCD'.index(spec['left'])
    added = 0
    while F.longest(spec['counts'][i] + added + 1) == now[i]:
        added += 1
    assert added > 0
    return now + [{'set': changed or ['none']}, added]


# ---------- question 9: one switch with two or three VLANs ----------
def vlan(spec):
    groups = {}
    for port, name in enumerate(spec['ports'], start=1):
        groups.setdefault(name, []).append(port)
    used = {int(p) for p in spec['plugs']}

    def hear(port, of=groups):
        return [p for p in F.hears(of, port) if p in used]
    x, y = spec['calls']
    assert x in used and y in used
    home = {p: name for name, ports in groups.items() for p in ports}
    port, name = spec['move']
    after = {g: [p for p in ports if p != port] + ([port] if g == name else []) for g, ports in groups.items()}
    assert port in used and home[port] != name
    return [len(hear(x)), len(hear(y)), {'set': hear(x)}] + ['yes' if home[a] != home[b] else 'no' for a, b in spec['wishes']] + \
        [len(hear(x, after)), len(hear(y, after)), len(used) - 1]


KINDS = {'A2.2.4/part': part, 'A2.2.4/calls': calls, 'A2.2.4/edges': edges, 'A2.2.4/begin': begin, 'A2.2.4/both': both, 'A2.2.4/fits': fits, 'A2.2.4/vlan': vlan}
