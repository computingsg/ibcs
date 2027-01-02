"""Tape and scissors, without playing the minutes. code/banner_table.py, the model of the flat's pages, says what becomes of two
teams that ask for their things in this order, and the minutes then follow by adding up. site/labs/a1-0305.js goes from
minute to minute instead."""
import banner_table as bt

BOTH = 3                                       # so many minutes a team needs both things


def run(s):
    late, alone = s['late'], s['alone']
    wants = {'A1': ('tape', 'scissors'), 'B1': ('tape', 'scissors') if s['b'] == 'tape' else ('scissors', 'tape')}
    sign = wants['B1'][0][0].upper()
    # the moments at which a team asks for something, or brings its things back, as if it never had to wait. A1 is served first
    moments = sorted([(1, 'A1'), (1 + alone, 'A1'), (1 + alone + BOTH, 'A1'), (1 + late, 'B1'), (1 + late + alone, 'B1')])
    state, _ = bt.play(wants, [who for _, who in moments])
    ready = {len(bt.done(wants, end)) for end in bt.ends(wants, state)}
    assert len(ready) == 1, 'later turns cannot decide it any more'
    begins, free = 1 + late, 1 + alone + BOTH   # the minute in which B1 comes, and the one from which both things lie on the table again
    if ready == {0}:
        since = begins + alone                  # B1 asks for its second thing: from now on both wait
        last = since + 3
        return {'A1': ['T'] * alone + ['T?'] * (last - alone), 'B1': [''] * late + [sign] * alone + [sign + '?'] * (last - since + 1),
                'kind': 'stuck', 'waits': 0, 'since': since}
    waits = max(0, free - begins)
    b1 = [''] * late + ['?'] * waits + [sign] * alone + ['TS'] * BOTH
    a1 = ['T'] * alone + ['TS'] * BOTH
    return {'A1': a1 + [''] * (len(b1) - len(a1)), 'B1': b1, 'kind': 'wait' if waits else 'none', 'waits': waits, 'since': 0}
