"""Shout it shorter. site/labs/a1-0108.js goes along the row cap by cap. Here the runs are found by patterns, the call of
the caps comes from code/shout.py, the model of the pages, and every call is set out again by the far team."""
import re

import shout


def run(s):
    row = ''.join('WR'[cap] for cap in s['caps'])
    if s['way'] == 'caps':
        pieces = [[len(m.group()), m.group()[0]] for m in re.finditer(r'(?:R{1,9}|W{1,9})', row)]
        call = shout.call(row)
        assert shout.set_out(call) == row
    else:
        pieces = [[len(m.group()) // 2, m.group(1)] for m in re.finditer(r'(..)\1*', row)]
        call = ''.join(f'{count}{pair}' for count, pair in pieces)
        assert ''.join(int(count) * pair for count, pair in re.findall(r'(\d)(..)', call)) == row
    assert call == ''.join(f'{count}{what}' for count, what in pieces)
    return {'row': row, 'red': row.count('R'), 'pieces': pieces, 'call': call, 'shouts': shout.shouts(call)}
