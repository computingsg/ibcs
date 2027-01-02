"""The fresh questions of unit A2.2.2, answered again. Nothing here reads the script. Each function gets the spec of a question
and returns what each blank holds, in the order of the blanks.

Where the model of the unit's pages, code/servers.py, can play a question, it does: the week of slips is a day of hours here,
the resolver asks its way, the proxy server walks, two DHCP servers hand out their tags, and every set of servers that could be
out of order is tried against the reports. The sentences of the reports are read by their words alone."""
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import servers as S  # noqa: E402


def strs(items):
    return [str(x) for x in items]


def old(spec):
    """The eight hours from 9 on are the evenings of the model."""
    def day(keep):
        return S.week(spec['people'], keep, spec['moved'] - 9)
    one, two = day(spec['keep']), day(spec['other'])
    return [strs(9 + i for i, e in enumerate(one) if e.asks), S.wrong(one), S.asked(two), S.wrong(two), {'set': [k for k in (1, 2, 3, 4) if S.wrong(day(k)) == 0]}]


def cache(spec):
    names, mine, empty = spec['names'], S.Resolver(), S.Resolver(keeps=False)
    asks, before = [mine.asks(n) for n in names], sum(len(empty.asks(n)) for n in names)
    flat = [who for a in asks for who in a]
    assert len(asks[0]) == 3, 'the picture shows three questions'
    return [len(a) for a in asks[1:]] + [before, before - len(flat), flat.count('root'), flat.count('example')]


def proxy(spec):
    """When the copies are gone, the proxy server begins again with the requests that are left."""
    rows, cut = spec['rows'], spec['cut']
    size = {page: mb for _, page, mb in rows}
    pages = [page for _, page, _ in rows]
    assert len({(who, page) for who, page, _ in rows}) == len(rows), 'a device that asks twice could have a copy of its own'
    out, copies = [], []
    for first, run in ((0, pages[:cut]), (cut, pages[cut:])):
        for i in range(len(run)):
            new = len(S.walks(run[:i + 1])) > len(S.walks(run[:i]))
            (out if new else copies).append(first + i)
    at = spec['at'] - 1
    return [{'set': [i + 1 for i in copies]}, len(pages), len(out), sum(size[p] for p in S.walks(pages, keeps=False)), sum(size[pages[i]] for i in out),
            'the proxy server' if at in out else 'nobody at all']


def lists(spec):
    (a, last_a), (b, last_b) = spec['lists']
    A, B = range(a, last_a + 1), range(b, last_b + 1)
    given, clash = [], None
    while clash is None:
        given = S.tags([A, B], len(given) + 1)
        if len(set(given)) < len(given): clash = len(given)
    new = range(last_a + 1, last_a + 1 + len(B))
    lent = S.tags([A, new], spec['came'])
    stays = new if spec['stops'] == 'A' else A
    assert not set(A) & set(new) and new[-1] <= 254 and len(set(lent)) == len(lent)
    return [len(set(A) & set(B)), S.tags([A, B], spec['guest'])[-1], clash, new[0], len(set(stays) - set(lent))]


def file(spec):
    """Minute by minute: who opens gets a copy, who saves puts the whole copy back. With a lock, whoever comes while the file is open has to wait."""
    names, people = spec['names'], spec['people']
    def play(lock):
        on, copy, holder, done = dict(zip(names, spec['start'])), {}, None, []
        for minute in range(24 * 60):
            for i, p in enumerate(people):
                if i in copy and i not in done and minute >= max(p['saves'], copy[i][1]):
                    on, holder = copy[i][0], None
                    done.append(i)
            for i, p in enumerate(people):
                if i not in copy and minute >= p['opens'] and not (lock and holder is not None):
                    mine = dict(on)
                    mine[p['line']] += p['by']
                    copy[i], holder = (mine, minute), i
        return [on[n] for n in names]
    free, locked = play(False), play(True)
    start = dict(zip(names, spec['start']))
    def alone(i):                                # the file if only the other one had come
        out = dict(start)
        out[people[1 - i]['line']] += people[1 - i]['by']
        return [out[n] for n in names]
    lost = [i for i in (0, 1) if free == alone(i)]
    assert len(lost) == (free != locked), 'one change is lost, or none'
    return free + ['the change of ' + people[lost[0]]['who'] if lost else 'neither of them'] + locked


def reading(say):
    """What a report says, as a test for the set of servers that are out of order."""
    low = say.lower()
    bad = bool(re.search(r'\bno\b|\bnone\b|\bnobody\b|\bnothing came\b|\bcannot\b|\bdoes not open\b', low))
    if 'mail' in low: return lambda b: ('mail' in b) == bad
    if 'folder' in low: return lambda b: ('file' in b) == bad
    if re.search(r'tablet, and it got an ip address|visitor|our wi-fi', low): return lambda b: ('DHCP' in b) == bad
    if re.search(r'every name|whatever name|three sites by their names', low): return lambda b: ('DNS' in b) == bad
    site = 'web' if 'our own site' in low else 'proxy'
    assert site == 'web' or re.search(r'outside|bank|railway', low), say
    if 'did not try' in low: return lambda b: site not in b
    if re.search(r'if i type its name, it does not|with its name, nothing comes|but not by its name', low): return lambda b: site not in b and 'DNS' in b
    if 'i typed the name' in low: return lambda b: site not in b and 'DNS' not in b
    assert 'ip address' in low, say
    return lambda b: (site in b) == bad


def reports(spec):
    tests = [reading(say) for say in spec['reports']]
    fits = S.broken(tests)
    assert len(fits) == 1 and fits[0], 'the reports leave one answer, and something is out of order'
    out = []
    for server in S.SERVERS:
        # a report shows a server if, without this report, the server could be in order or not
        shows = [i for i in range(len(tests)) if len({server in b for b in S.broken(tests[:i] + tests[i + 1:])}) == 2]
        assert len(shows) == 1, (server, shows)
        out += ['is out of order' if server in fits[0] else 'works', 'ABCDEF'[shows[0]]]
    return out


def share(spec):
    r, one, rent, stop = spec['requests'], spec['one'], spec['rent'], spec['stop']
    fewest = S.needed(r, one)
    safe = next(n for n in range(1, 100) if (n - stop) * one >= r)
    turns = S.tags([[k] * spec['asked'] for k in range(1, rent + 1)], spec['asked'])     # each web server is a list with its own number only
    assert spec['last'] < spec['down'], 'nobody gets the address of a server that has stopped'
    hour, minute = divmod(spec['last'] + spec['good'], 60)
    return [fewest, safe, (rent - stop) * one, max(0, r - (rent - stop) * one), turns.count(spec['server']), {'text': [f'{hour}{sign}{minute:02}' for sign in (':', '.', '')], 'exact': False}]


KINDS = {'A2.2.2/old': old, 'A2.2.2/cache': cache, 'A2.2.2/proxy': proxy, 'A2.2.2/lists': lists, 'A2.2.2/file': file, 'A2.2.2/reports': reports, 'A2.2.2/share': share}
