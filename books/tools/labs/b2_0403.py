"""Rows of four: the printed Python itself, run on this row."""
import printed


def run(s):
    r = printed.sort_run(printed.G3['py_' + s['sort']], s['sort'] + '_sort', s['row'])
    return {'row': r['row'], 'looks': r['looks'], 'swaps': r['swaps']}
