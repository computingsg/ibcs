"""Answers the fresh questions of A2.3.1, IP addresses, a second time.

site/fresh/a2-0301.js makes a question and its answers. tools/check-site.js hands the spec of each question to this file,
which works the answers out by another way, and compares. Nothing in the site reads this file. The way of a request and the
packets from outside run through code/one_postbox.py, the model that the unit's pages were made from. Addresses are read by
Python's own module. The rest is counted here, with facts that are written down in this file once more.
"""
import ipaddress
import sys

import printed
sys.path.insert(0, str(printed.books / 'code'))
import one_postbox as P1


def line(spec):
    """Three requests run through the router of the workshop, and the answer to one of them comes back."""
    home, site = dict(spec['devices']), dict(spec['sites'])
    assert len(set(home.values()) | set(site.values()) | {spec['router']}) == len(home) + len(site) + 1
    assert all(P1.is_private(a) for a in home.values()) and not any(P1.is_private(a) for a in [*site.values(), spec['router']])
    router = P1.Table(slips=True, first_slip=spec['first'], postbox=spec['router'])
    gone = [router.out(home[who], site[to]) for who, to in spec['requests']]
    a, b = spec['ask']
    back = next(P1.answer(x) for x in gone if x.slip == spec['answer'])
    assert router.back(back) in home.values()
    kept = router.notebook[b - 1]
    return [one4(home[spec['requests'][a - 1][0]]), one4(gone[a - 1].sender), kept.slip, one4(kept.player), one4(back.sender), one4(router.back(back))]


def one4(address):
    """Exactly this address of version 4 is right."""
    return {'v4': [[str(ipaddress.IPv4Address(address))] * 2]}


def comes_in(spec):
    """Packets from outside, held against the lines of the router."""
    name = {a: n for n, a in spec['devices']}

    def router(lines):
        t = P1.Table(slips=True, postbox=spec['router'])
        for port, at, site in lines:
            if site is None:
                t.stands(port, at)
            else:
                t.notebook.append(P1.Line(at, site, port))
        return t

    def who(t, sender, port):
        fixed = any(x.box == port for x in t.notebook)
        return t.back(P1.Letter(sender, spec['router'], None, port) if fixed else P1.Letter(sender, spec['router'], port))

    now = router(spec['lines'])
    out = ['nobody' if who(now, *p) is None else 'the ' + name[who(now, *p)] for p in spec['packets']]
    if 'without' in spec['then']:
        later = router([x for x in spec['lines'] if x[0] != spec['then']['without']])
        return out + [sum(who(later, *p) is not None for p in spec['packets'])]
    assert spec['then']['camera'] not in name      # the new address is nobody else's
    fixed = [x for x in spec['lines'] if x[2] is None]
    return out + [one4(who(now, '192.0.2.1', fixed[0][0]))]


def six(spec):
    """Python reads and writes the addresses."""
    read = ipaddress.IPv6Address
    four = read(spec['four'])
    text = spec['four'].split('::')
    shown = sum(len([g for g in side.split(':') if g]) for side in text)

    def same(typed):
        try:
            return read(typed) == four
        except ipaddress.AddressValueError:
            return False

    fit = [letter for letter, typed in zip('ABCD', spec['lines']) if same(typed)]
    assert 1 <= len(fit) <= 3 and len(set(spec['lines'])) == 4 and spec['four'] not in spec['lines']
    for a in (spec['one'], spec['two']):           # no second run is as long as the longest one, so there is one shortest way
        runs = sorted((len(r) for r in ''.join('z' if g == '0000' else 'x' for g in a.split(':')).split('x') if r), reverse=True)
        assert runs[0] >= 2 and (len(runs) == 1 or runs[0] > runs[1])
    return [{'v6': read(spec['one']).compressed, 'form': 'short'}, {'v6': read(spec['two']).compressed, 'form': 'short'}, {'v6': read(spec['three']).compressed, 'form': 'full'}, 8 - shown, {'set': fit}]


def back(spec):
    """Every minute of the evening: who has which port?"""
    held = {}
    for port, at, start, end in spec['rows']:
        for minute in range(start, end + 1):
            assert (port, minute) not in held, 'two devices have one port at the same time'
            held[port, minute] = at
    t, port = spec['time'], spec['port']
    assert all(t not in (start, end) for _, _, start, end in spec['rows'])
    day, change, end, ask = spec['days']
    assert day < change < end and ask not in (day, change, end)
    shut, owner = ask <= end, 'home' if ask < change else 'family'
    return [one4(held[port, t]), len({at for (p, m), at in held.items() if m == t}), len({at for (p, m), at in held.items() if p == port}),
            sum(1 for _ in range(spec['people'])) - 1, {'home': spec['people'], 'family': spec['family']}[owner] if shut else 0]


# who starts to talk: the others (so they must know where it is), or the thing itself
OTHERS_FIRST = {'a wind meter on the roof', 'a display in the hall', 'a camera at the landing field', 'a printer at the desk', 'a loudspeaker in the hangar', 'the scales in the packing room', 'the gate to the airfield'}
ITSELF_FIRST = {'a wind meter on the hill', 'a display in the cafe', 'a camera above the gate', 'a photo printer in the shop', 'a radio in the cafe', 'the watch of a jumper', 'the tablet of a pilot'}


def stays(spec):
    kinds = []
    for d in spec['devices']:
        assert (d in OTHERS_FIRST) != (d in ITSELF_FIRST)
        kinds.append('static' if d in OTHERS_FIRST else 'dynamic')
    net = ipaddress.ip_network(spec['net'] + '0/24')
    lends = [ipaddress.ip_address(spec['net'] + str(x)) for x in spec['lends']]
    taken = {ipaddress.ip_address(spec['net'] + str(x)) for x in spec['taken']}
    free = [o for o in spec['options'] if (a := ipaddress.ip_address(o)) in net and a not in (net.network_address, net.broadcast_address) and a not in taken and not lends[0] <= a <= lends[1]]
    assert len(free) == 1 and len(set(spec['options'])) == 4
    return kinds + [free[0], spec['minutes'] * kinds.count('static'), sum(spec['minutes'] for _ in spec['devices'] + list(range(spec['guests'])))]


def reach(spec):
    """Each place is a network of its own. A private address is looked for in this network only, a public one everywhere."""
    sign = {'old': spec['server'], 'new': spec['router']}
    assert P1.is_private(sign['old']) and not P1.is_private(sign['new'])
    there = {'the arboretum': {spec['server']: 'the server of the arboretum'}, 'the home': {spec['server']: 'the %s of visitor 4' % spec['thing']}}
    network = {'wifi': 'the arboretum', 'vpn': 'the arboretum', 'mobile': 'the provider', 'home': 'a home', 'cafe': 'the cafe'}
    fixed_line = {spec['router']: 'the server of the arboretum'}

    def asked(place, address):
        return there.get(place, {}).get(address) if P1.is_private(address) else fixed_line.get(address)

    opens = []
    for place, which in spec['visitors']:
        assert not (which == 'new' and place in ('wifi', 'vpn'))      # from inside to the public address: not every router can do that
        opens.append('opens' if asked(network[place], sign[which]) == 'the server of the arboretum' else 'does not open')
    private = [x for x, a in zip('ABCD', spec['list']) if P1.is_private(a)]
    assert 1 <= len(private) <= 3
    return opens + [asked({'wifi': 'the arboretum', 'home': 'the home'}[spec['fourth']], sign['old']), {'set': [x for x in 'ABCD' if (x in private) != spec['wide']]}]


def version(spec):
    reached = lambda sites: [(d, s) for d in range(3) for s in range(4) if P1.can_talk(spec['devices'][d], sites[s])]
    now = reached(spec['sites'])
    at, new = spec['learns']
    assert new not in spec['sites'][at]
    later = [s + new if i == at else s for i, s in enumerate(spec['sites'])]
    shut = [[x for i, x in enumerate('ABCD') if (d, i) not in now] for d in spec['asks']]
    assert all(1 <= len(x) <= 3 for x in shut)
    extra, number = 0, 1
    while number < spec['wanted']:
        extra, number = extra + 1, number * 2
    return [{'set': x} for x in shut] + [len(now), len(reached(later)), 2 ** (32 + spec['bits']) // 2 ** 32, extra]


KINDS = {'A2.3.1/line': line, 'A2.3.1/in': comes_in, 'A2.3.1/six': six, 'A2.3.1/back': back, 'A2.3.1/stays': stays, 'A2.3.1/reach': reach, 'A2.3.1/version': version}
