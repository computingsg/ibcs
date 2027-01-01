"""The answers to the fresh questions of unit A1.2.1, worked out again from code/hands.py, the model of helpers with a hand
up or down that the unit's pages were made from. The script adds worths by doubling from the left and takes signs by
division. Here every row is read by what each place is worth, every row is made by taking away the biggest worth that fits,
and what is hidden or unknown is found by trying all that could stand there.
Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order of
the blanks (see tools/fresh_answers.py)."""
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import hands as GAME


def only(found):
    found = list(found)
    assert len(found) == 1, found
    return found[0]


def short(n):
    """A number in hexadecimal, without 0s in front."""
    return GAME.signs(GAME.row(n, 16)).lstrip('0')


def sides(spec):
    front = spec['row']
    behind = GAME.from_behind(front)
    dark = [i for i, lamp in enumerate(front) if lamp == '0']
    now = {i: front[:i] + '1' + front[i + 1:] for i in dark}
    lamp = only(i for i in dark if GAME.number(now[i]) == GAME.number(GAME.from_behind(now[i])))
    return [GAME.number(front), {'text': [behind]}, GAME.number(behind), GAME.worths(len(front))[lamp], GAME.number(now[lamp])]


def fill(spec):
    k = 8 - spec['bits']
    assert len(spec['first']) == len(spec['then']) == spec['bits'] and k > 0
    zeros, ones = ('a 0', 'a 1') if k == 1 else ('0s', '1s')
    ways = {zeros + ' in front': lambda r: '0' * k + r, zeros + ' behind': lambda r: r + '0' * k, ones + ' in front': lambda r: '1' * k + r, ones + ' behind': lambda r: r + '1' * k}
    way = only(name for name, f in ways.items() if GAME.number(f(spec['then'])) == spec['third'])
    sent = only(n for n in range(GAME.rows(spec['bits'])) if GAME.number(GAME.row(n, spec['bits']) + '0' * k) == spec['behind'])
    return [GAME.number('0' * k + spec['first']), GAME.number(spec['first'] + '0' * k), way, sent]


def next_(spec):
    out = [{'text': [short(GAME.from_signs(s) + 1)]} for s in spec['after']]
    return out + [{'text': [short(GAME.from_signs(spec['before']) - 1)]}, GAME.from_signs(spec['evening']) - GAME.from_signs(spec['morning'])]


def tags(spec):
    def places(bales, spare):                # spare: patterns that nobody uses
        p = 1
        while GAME.rows(p) - spare < bales:
            p += 1
        return p
    first = places(spec['bales'], 0)
    assert first == GAME.helpers_for(spec['bales'])
    return [first, GAME.rows(first) - spec['bales'], places(spec['bales'], 1), places(spec['next'], 1)]


def cut(spec):
    row = spec['row']
    assert GAME.signs(row, 'left') == spec['helper']
    right = GAME.signs(row)
    assert right[0] != '0' and GAME.from_signs(right) == GAME.number(row)
    safe = only(n for n in spec['sizes'] if [len(g) for g in GAME.fours('1' * n, 'left')] == [len(g) for g in GAME.fours('1' * n)])
    return [{'text': [right]}, GAME.number(row), GAME.from_signs(spec['helper']) - GAME.number(row), f'{safe} notes']


def worn(spec):
    at, rows = spec['shown'].index('?'), []
    for sign in GAME.SIGNS:
        r = GAME.hands(spec['shown'].replace('?', sign))
        if r.count('1') == spec['out'] and all((r[i - 1] == '1') == (how == 'out') for i, how in spec['stops']):
            rows.append((sign, r))
    sign, r = only(rows)
    return [GAME.hands(sign).count('1'), {'text': [sign]}, {'text': [r]}, GAME.number(r)]


def odd(spec):
    read = {'binary': GAME.number, 'denary': int, 'hexadecimal': GAME.from_signs}
    counts = [read[base](said) for base, said in spec['reports']]
    right = only({n for n in counts if counts.count(n) == 2})
    who = only(i for i, n in enumerate(counts) if n != right)
    base = spec['reports'][who][0]
    full = GAME.row(right, 8)
    said = {'binary': [full, full.lstrip('0')], 'denary': [str(right)], 'hexadecimal': [short(right)]}[base]
    return [f'robot {who + 1}', abs(counts[who] - right), {'text': list(dict.fromkeys(said))}]


def swap(spec):
    there, back = spec['bytes'], GAME.other_end(spec['bytes'])
    alike = only(s for s in spec['sets'] if GAME.from_signs(s) == GAME.from_signs(GAME.other_end(s)))
    return [{'text': [back]}, GAME.from_signs(there), GAME.from_signs(back), alike[:2] + ' ' + alike[2:]]


KINDS = {'A1.2.1/sides': sides, 'A1.2.1/fill': fill, 'A1.2.1/next': next_, 'A1.2.1/tags': tags, 'A1.2.1/cut': cut,
         'A1.2.1/worn': worn, 'A1.2.1/odd': odd, 'A1.2.1/swap': swap}
