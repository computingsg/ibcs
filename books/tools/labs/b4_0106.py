"""The bench, filled by the book's own program: ListTable of code/hash_table.py, which keeps a list of nodes for each slot.
How long the longest list gets, and how many slots are in use, comes from a rule and not from the table. The keys go up by
d, so the remainders come back after m / gcd(m, d) keys, and up to then they are all different."""
from math import gcd

from hash_table import ListTable


def run(s):
    m, d, a = s['m'], s['d'], s['a']
    table = ListTable(m)
    keys = list(range(a, a + 6 * d, d))
    for key in keys:
        table.put(key, 'plant')
    lists = []
    for node in table.slots:
        lists.append([])
        while node is not None:
            lists[-1].append(node.key)
            node = node.next
    cycle = m // gcd(m, d)
    return {'keys': keys, 'lists': lists, 'longest': -(-6 // cycle), 'used': min(6, cycle)}
