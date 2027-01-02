"""The answers to the fresh questions of unit A2.2.3 (site/fresh/a2-0203.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Who has a copy after each step comes from code/hand_it_on.py, the model of
the unit's own pages. The copies are followed back to the first one, the pieces are handed over one by one, every device
of a house gets its file, and the evening of the app goes by minute by minute. The five answers about two copies that
differ are told apart by the words of each line: the words of one answer, and of no other, must be there."""
import re
import sys
from fractions import Fraction

import printed

sys.path.insert(0, str(printed.books / 'code'))
import hand_it_on as H  # noqa: E402


def number(x):
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def some(values):
    """A list whose order does not count. With nothing in it, the learner types none."""
    return {'set': sorted(str(v) for v in values) or ['none']}


# ---------- question 1: one gives it to all, or everybody who has it gives it on ----------
def grow(spec):
    def time(n, alone):
        return (len(H.sheets(n, alone)) - 1) * spec['t']

    n, more = spec['n'], spec['n'] * spec['times']
    return [time(n, True), time(n, False)] + [time(more, alone) - time(n, alone) for alone in (True, False)]


# ---------- question 2: copies of copies, and two mistakes ----------
def slip(spec):
    older = dict(spec['copies'])
    assert [v for v, up in older.items() if up is None] and sorted(older) == list(older), 'one first copy, and the table in the order of the letters'

    def way_back(v):
        """This copy, the one that it was made from, and so on to the first one."""
        while v:
            yield v
            v = older[v]

    missing = [v for v in older if spec['lost'] in way_back(v)]
    starts = [v for v in older if [w for w in older if v in way_back(w)] == sorted(spec['wrong'])]
    assert len(starts) == 1, 'the second mistake has one place where it can have started'
    everybody = [v in missing for v in older]
    everybody += [v for v in everybody]                 # each copy gives one more, which is like the old one
    return [some(missing), starts[0], sum(everybody), len(everybody) - sum(everybody)]


# ---------- question 3: a file in pieces, and who has which ----------
def parts(spec):
    have = [{i + 1 for i, bit in enumerate(row) if bit == '1'} for row in spec['bits']]
    whole = set(range(1, len(spec['bits'][0]) + 1))
    clock = 0
    for row in have:
        for _ in whole - row:                           # the server sends one piece after the other
            clock += spec['seconds']
    others = [row for i, row in enumerate(have) if i != spec['away']]
    return [clock, some(whole - set().union(*have)), some(whole - set().union(*others))]


# ---------- question 5: one line to the internet, and many that want the same file ----------
def house(spec):
    outside = inside = 0
    for devices in spec['nets']:
        for device in range(devices):
            if device == 0:
                outside += spec['megabytes']            # the first one of each network fetches it
            else:
                inside += spec['megabytes']             # and every other one gets it from a neighbour
    gigabytes, seconds = H.over_the_line(sum(spec['nets']), spec['megabytes'], spec['speed'])
    return [number(Fraction(str(gigabytes))), number(Fraction(seconds) / 60), number(Fraction(outside, 1000)), number(Fraction(inside, 1000))]


# ---------- question 6: the words that give an answer away ----------
WORDS = {
    'can: nothing ever changes': r'\b1[789]\d\d\b|digits of the number pi',
    'can: news may come late': r'\badds?\b|\badd (new ones|more|theirs)\b|send in|upload|readers write|pupils write',
    'cannot: two get the same one': r'still free|nobody has (taken|bought) yet',
    'cannot: one gets it twice': r'have been used|has had the one|(is|are) left on|handed out|paid out',
    'cannot: a stop comes too late': r'must not|must stay|must stand|are closed',
}


def differ(spec):
    answers = []
    for line in spec['data']:
        found = [answer for answer, words in WORDS.items() if re.search(words, line)]
        assert len(found) == 1, (line, found)
        answers += found
    assert len(set(answers)) == 4, 'four of the five answers'
    return answers


# ---------- question 7: the server is off for a while ----------
def server(spec):
    off, back = spec['off']

    def evening(always_over_the_server):
        late, broken = set(), set()
        for letter, row in zip('ABCDEFG', spec['rows']):
            needs = always_over_the_server or row['way'] == 'over the server'
            on = False
            for minute in range(row['from'], row['to'] + 1):
                works = not off <= minute < back
                if minute == row['from']:
                    on = works                          # nobody can begin without the server
                    if not on:
                        late.add(letter)
                elif on and needs and not works:
                    on = False
                    broken.add(letter)
        return late, broken

    assert all(abs(x - y) > 2 for row in spec['rows'] for x in (row['from'], row['to']) for y in (off,)), 'nothing begins or ends just when the server goes off'
    late, broken = evening(False)
    return [some(late), some(broken), len(evening(True)[1])]


KINDS = {'A2.2.3/grow': grow, 'A2.2.3/slip': slip, 'A2.2.3/parts': parts, 'A2.2.3/house': house, 'A2.2.3/differ': differ, 'A2.2.3/server': server}
