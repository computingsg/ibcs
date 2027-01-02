"""The answers to the fresh questions of unit A2.1.1 (site/fresh/a2-0101.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Whose a part of a way is, who can read on it and what a server answers come from
code/four_ways.py, the model that the unit's own pages were made from. What it does not hold (a tunnel whose settings are
wrong, a house with five things in it) is walked here, line by line."""
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import four_ways as WAYS  # noqa: E402

PROVIDER = 'a provider'


# ---------- question 1: from the owners of the two ends of a part ----------
def parts(spec):
    nets, owners = [], []
    for a, b in spec['ends']:
        one = a == b and a in spec['people']                 # two devices of one person, linked to each other
        owner = PROVIDER if PROVIDER in (a, b) else next((x for x in (a, b) if x not in spec['people']), a)
        nets.append(WAYS.kind({'one': one, 'owner': owner}))
        owners.append('the provider' if owner == PROVIDER else owner)
    assert len(spec['broken']) == 2 and owners[spec['broken'][0]] != owners[spec['broken'][1]]
    return nets + [owners[i] for i in spec['broken']]


# ---------- question 2: two buildings and the way between them ----------
def owner(spec):
    def pair(p):
        way = [{'owner': p['who']}, {'owner': PROVIDER if p['line'] == 'rented' else p['who']}, {'owner': p['who']}]
        net = WAYS.network(way)
        groups = 1                                           # how many LANs: walk from one building to the other
        for x, y in zip(way, way[1:]):
            groups += x['owner'] != PROVIDER and y['owner'] == PROVIDER
        assert (groups == 1) == (net == 'one LAN')
        return way[1]['owner'], net.replace('LANs joined', 'LANs, joined'), ['one', 'two'][groups - 1]

    first, second, later = [pair(p) for p in spec['pairs'] + [spec['change']]]
    assert first[0] != second[0]
    return [*first[:2], *second[:2], later[0], later[2]]


# ---------- question 3: one list, one line, and the settings of a VPN ----------
def lock(spec):
    """Everything that can happen, tried one by one: who sits where, and what this person holds."""
    def after(s):
        def comes_in(has_password):                          # from outside into the LAN of the computer
            return s['up'] and (has_password or not s['door'])

        line = [] if not s['up'] else ['locked' if s['lock'] else 'open']      # what passes the provider
        return dict(use=comes_in(True), read='open' in line, stranger=comes_in(False),
                    cut=True, page=True, thief=True)          # a cable, paper and the computer itself: no setting changes them

    word = {True: 'possible', False: 'not possible'}
    now, later = after(spec['now']), after(spec['later'])
    assert spec['now'] != spec['later'] and any(now[r] != later[r] for r in spec['asked'])      # the change is seen in an answer
    return [word[now[r]] for r in spec['rows']] + [word[later[r]] for r in spec['asked']]


# ---------- question 4: the request goes from stop to stop ----------
def ends(spec):
    place, one, end, two = spec['place'], 'provider 1', spec['end'], 'provider 2'
    way = [{'owner': place, 'from': place}, {'owner': one, 'from': place}]      # who carries the request, and where it was put on its way
    if spec['on']:
        shut = (0, 1)
        if not spec['home']:
            way.append({'owner': two, 'from': end})
        read = WAYS.readers(way, shut) + [end]                                  # the far end of the tunnel has the key
        comes_from = WAYS.sender_on_the_outside(way, shut) if len(way) == 3 else end
    else:
        assert not spec['home'], 'a server that answers only to its own LAN does not answer without the tunnel'
        read, comes_from = WAYS.readers(way), WAYS.sender_on_the_outside(way)
    sees = WAYS.who_knows_the_site(spec['on'])['the cafe']
    assert sees == (place in read)
    return ['can read it' if x in read else 'cannot read it' for x in (place, one, end, two)] + ['can see it' if sees else 'cannot see it', comes_from]


# ---------- question 6: one rule, and the place of each device ----------
def place(spec):
    say = {True: 'it answers', False: 'it does not'}
    assert 1 <= sum(net == spec['own'] for net in spec['rows']) <= 3
    return [say[WAYS.answers(net, spec['own'])] for net in spec['rows']] + [say[WAYS.answers(far_end, spec['own'])] for far_end in spec['tunnels']]


# ---------- question 7: a house as a map, and one network taken out of it ----------
LINES = {'LAN': [('laptop', 'router'), ('router', 'things in the house')], 'WAN': [('router', 'web')],
         'VPN': [('web', 'files')], 'PAN': [('phone', 'headset')], None: [('phone', 'mast'), ('mast', 'web by phone'), ('their own computers', 'files at their place')]}
ASKS = {'in': ('laptop', 'things in the house'), 'web': ('laptop', 'web'), 'files': ('laptop', 'files'),
        'there': ('their own computers', 'files at their place'), 'pan': ('phone', 'headset'), 'mobile': ('phone', 'web by phone')}


def works(what, out):
    lines = [x for net, some in LINES.items() if net != out for x in some]
    start, goal = ASKS[what]
    reached, more = {start}, True
    while more:
        more = {b for a, b in lines if a in reached} | {a for a, b in lines if b in reached}
        more, reached = more - reached, reached | more
    return goal in reached


def failed(spec):
    nets = ('PAN', 'LAN', 'WAN', 'VPN')
    out = []
    for seen in spec['days']:
        fits = [n for n in nets if all(works(s[:-1], n) == (s[-1] == '+') for s in seen)]
        assert len(fits) == 1, (seen, fits)
        out += fits
        as_on_the_page = {'in': 'prints', 'web': 'web', 'files': 'office_files', 'there': 'office_files_at_the_office', 'mobile': 'phone_on_mobile_data'}
        told = {as_on_the_page[s[:-1]]: s[-1] == '+' for s in seen if s[:-1] in as_on_the_page}
        assert fits[0] in WAYS.suspects(told)                # the model of the unit's own evenings agrees
    assert out.count('WAN') in (1, 2) and len(set(out)) >= 3
    # the sign that stops with the network of the house, and with no other one
    sign = [words for code, words in spec['signs'] if not works(code, 'LAN') and works(code, 'WAN') and works(code, 'PAN')]
    assert len(sign) == 1
    return out + [out.count('WAN')] + sign


KINDS = {'A2.1.1/parts': parts, 'A2.1.1/owner': owner, 'A2.1.1/lock': lock, 'A2.1.1/ends': ends, 'A2.1.1/place': place, 'A2.1.1/failed': failed}
