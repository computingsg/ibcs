"""Answers each fresh question of unit A2.3.4, static and dynamic routing, again: see tools/fresh_answers.py.

This unit prints no code. Its pages were made from code/six_tables.py, and the same model answers here: it works out the whole table of
every router, hands a packet on from table to table, and lets the news of a cut link go round."""
import sys
from ipaddress import ip_network

import printed

sys.path.insert(0, str(printed.books / 'code'))
import six_tables as SIX  # noqa: E402


def ways(links):
    return {(a, b): cost for a, b, cost in links}


def table(spec):
    lists = SIX.all_lists(ways(spec['links']))
    return [x for to in spec['ask'] for x in lists[spec['me']][to]] + [SIX.carry(lists, spec['from'], spec['to'])]


def hops(spec):
    links, me, to = ways(spec['links']), spec['me'], spec['to']
    few, cheap = SIX.all_lists(SIX.steps(links)), SIX.all_lists(links)
    way, best = SIX.carry(few, me, to), SIX.carry(cheap, me, to)
    cost = sum(SIX.near(links, a)[b] for a, b in zip(way, way[1:]))
    new = {goal: hop for goal, (hop, _) in few[me].items() if hop != cheap[me][goal][0]}
    hop, = set(new.values())       # one next hop for all of them
    return [way, cost, best, cost - cheap[me][to][1], {'set': sorted(new)}, hop]


def cut(spec):
    """Cut one link after the other, and compare the new table with the one that is seen."""
    links, me, out = ways(spec['links']), spec['me'], []
    after = {a + b: {goal: list(line) for goal, line in SIX.best_list(SIX.without(links, (a, b)), me).items()} for a, b in links}
    for night in spec['nights']:
        name, = [n for n, seen in after.items() if seen == {goal: [hop, cost] for goal, hop, cost in night}]
        out.append(name)
    same = [n for n, seen in after.items() if seen == {goal: list(line) for goal, line in SIX.best_list(links, me).items()}]
    return out + [len(same), {'set': same}]


def old(spec):
    """Each router looks into its own table, a new one or an old one."""
    links, closed, to, start = ways(spec['links']), set(spec['cut']), spec['to'], spec['from']
    before, after = SIX.all_lists(links), SIX.all_lists(SIX.without(links, tuple(spec['cut'])))

    def journey(knows):
        """The routers that get the packet from another one, and what happens in the end."""
        here, got = start, []
        for _ in range(40):
            hop = (after if here in knows else before)[here][to][0]
            if {here, hop} == closed:
                return got, 'it gets lost'
            got.append(hop)
            here = hop
            if here == to:
                return got, 'it arrives at ' + to
        return got, 'it goes to and fro'

    got, end = journey(spec['knows'])
    thrown = got[spec['life'] - 1] if len(got) >= spec['life'] else 'no router'
    cures = [x for x in before if x != to and x not in spec['knows'] and journey(spec['knows'] + [x])[1].startswith('it arrives')]
    if end.startswith('it arrives'):
        cures = ['no router']
    cure, = cures
    return [got[:4], end, thrown, cure]


def news(spec):
    left = SIX.without({tuple(link): 1 for link in spec['links']}, tuple(spec['cut']))
    knows, every, later = SIX.heard(left, spec['cut']), spec['every'], spec['later']
    last = max(knows.values())
    return [knows[x] * every for x in spec['ask']] + [last * every, SIX.messages(left, 3600 // every), last * later, SIX.messages(left, 3600 // later)]


def default(spec):
    """Try a default route for each next hop, leave out every line that it can take the place of, and keep the shortest table."""
    rows, address = [tuple(row) for row in spec['rows']], spec['address']

    def shorter(rows, to):
        """The table with a default route, and without each line whose packets go the same way without it."""
        kept, whole = list(rows), ('0.0.0.0/0', to)
        for row in rows:
            fewer = [r for r in kept if r != row]
            inside = str(ip_network(row[0])[7])
            if SIX.look_up(fewer + [whole], inside) == SIX.look_up(rows, inside):
                kept = fewer
        return kept + [whole]

    tables = {to: shorter(rows, to) for to in sorted({to for _, to in rows})}
    fewest = min(len(t) for t in tables.values())
    best, = [to for to, t in tables.items() if len(t) == fewest]
    does = lambda table: 'sends it to ' + SIX.look_up(table, address) if SIX.look_up(table, address) else 'throws it away'
    longer = rows + [(f'172.{16 + i}.{j}.0/24', to) for i, (to, many) in enumerate(spec['more']) for j in range(many)]
    return [best, fewest, {'set': [i + 1 for i, row in enumerate(rows) if row in tables[best]]}, does(rows), does(tables[best]), len(longer), len(shorter(longer, best))]


def fits(spec):
    rows, packets, wrong = [tuple(row) for row in spec['rows']], spec['packets'], spec['wrong']
    now = [SIX.look_up(rows, x) for x in packets]
    then = [SIX.look_up(rows + [(wrong, 'F')], x) for x in packets]
    return [ip_network(x).num_addresses for x in spec['sizes']] + now + [{'set': [i + 1 for i, to in enumerate(then) if to == 'F']}, len(list(ip_network(wrong).subnets(new_prefix=spec['parts'])))]


KINDS = {'A2.3.4/table': table, 'A2.3.4/hops': hops, 'A2.3.4/cut': cut, 'A2.3.4/old': old, 'A2.3.4/news': news, 'A2.3.4/default': default, 'A2.3.4/fits': fits}
