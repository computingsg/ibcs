"""The answers to the fresh questions of unit A2.3.2 (site/fresh/a2-0302.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The offers, the seconds on a line and the time under way come from
code/media.py, the model of the unit's own pages. A shared radio is played in turns, one megabit after the other. For a
line against somebody with a disk, both set off and the clock runs. Each report and each sentence is known by the words
in it: the words of one answer, and of no other, must be there."""
import re
import sys
from fractions import Fraction
from itertools import count, cycle

import printed

sys.path.insert(0, str(printed.books / 'code'))
import media as MEDIA  # noqa: E402


def number(x):
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def exact(x):
    """A number of the page, such as 2.5, as a fraction."""
    return Fraction(str(x))


# ---------- question 1: the model of the page, with the offers of the question ----------
def offers(spec):
    names = {'copper': 'copper', 'glass fibre': 'fibre', 'radio': 'radio'}
    page = MEDIA.OFFERS
    MEDIA.OFFERS = {names[o['medium']]: dict(reach=o['reach'], mbit=o['mbit'], metre=o['metre'], boxes=o['boxes'], power=o['power'], shared=o['medium'] == 'radio') for o in spec['offers']}
    try:
        out, back = [], {v: k for k, v in names.items()}
        for turn, metres in enumerate(spec['metres']):
            why = MEDIA.struck_out(metres, spec['need'])
            assert all(len(w) == 1 for w in why.values()), 'an offer fails in two ways'
            if turn == 0:
                out += [{'reach': 'does not reach', 'load': 'carries too little'}[why[m][0]] if m in why else 'can do the job' for m in MEDIA.OFFERS]
            left = sorted((dollars + (spec['socket'] if missing else 0), m) for m, dollars, missing in MEDIA.left(metres, spec['need'], socket=not spec['socket']))
            assert len(left) < 2 or left[1][0] - left[0][0] >= 30, 'two offers cost almost the same'
            out += [back[left[0][1]], left[0][0]]
        return out
    finally:
        MEDIA.OFFERS = page


# ---------- question 2: a radio box that talks to one device after the other ----------
def share(spec):
    need, box, n = exact(spec['needs']), Fraction(spec['box']), spec['devices']

    def turns(boxes):
        """What each device gets in one second. boxes: for each channel, the lists of devices of the boxes on it. A channel
        carries the megabits of one box, and its time goes round in slices of a thousandth of a second."""
        got = {}
        for channel in boxes:
            devices = [d for box_on_it in channel for d in box_on_it]
            slices = 1000 * len(devices)                  # a second in so many slices, each of them for one device
            for _, d in zip(range(slices), cycle(devices)):
                got[d] = got.get(d, 0) + Fraction(box, slices)
        assert len(got) == n
        return set(got.values())

    everybody = list(range(n))
    one, = turns([[everybody]])
    both, = turns([[everybody[::2], everybody[1::2]]])              # two boxes, one channel
    apart, = turns([[everybody[::2]], [everybody[1::2]]])           # two boxes, two channels
    first, other = spec['channels']
    assert first != other and {first, other} <= {1, 6, 11}
    most = next(k for k in count(1) if (k + 1) * need > box)
    seen = {True: 'all of them run well', False: 'all of them stop again and again'}
    return [number(one), seen[one >= need], most, number(both), number(apart), seen[apart >= need]]


# ---------- question 3: what is said of each line ----------
# the kind of line, and the words that only reports about it have
SIGNS = {
    'copper': (r'motor of a lift', r'dough is kneaded', r'rails of a tram', r'90 m to 140 m', r'cable of 170 m', r'thieves pulled an old cable', r'have gone green', r'no plug but the one of its data cable'),
    'glass fibre': (r'hairpin', r'round a pencil', r'red light', r'clean cloth', r'faint glow', r'cable of 2 km', r'without any metal', r'thin as hairs'),
    'radio': (r'tablets at the back have had no link', r'doors of a lift close', r'lorry parks', r'garden house', r'40 tables', r'20,000 people', r'parked car', r'No cable goes from house to house', r'battery and no cable', r'end of the meadow'),
}
# the reason, and the words in the report that stand for it
CAUSES = {
    'a foreign signal gets mixed in': r'motor of a lift|dough is kneaded|sparks fly|microwave oven',
    'the way is too long for its signal': r'made longer|cable of 170 m|far end of the meadow',
    'somebody can sell its metal': r'thieves',
    'salt water has eaten its metal': r'gone green',
    'it brought the electricity, too': r'switched off the box',
    'light gets out at a tight bend': r'hairpin|round a pencil|glows through the carpet',
    'light gets lost at its plug': r'clean cloth|gap is as thin as paper',
    'it does not bring electricity': r'stays dark until a second cable|needs a battery',
    'its glass is broken in two': r'spade',
    'its waves do not get through': r'shelves of steel|doors of a lift close|lorry parks|leaves again',
    'too many share what it carries': r'40 tables|20,000 people',
    'anybody near it can listen': r'parked car|neighbour sees',
}
# reasons that a careful reader could defend for a report of the other one
DOUBT = [('light gets out at a tight bend', 'its glass is broken in two'), ('a foreign signal gets mixed in', 'too many share what it carries'),
         ('the way is too long for its signal', 'its waves do not get through'), ('too many share what it carries', 'its waves do not get through'),
         ('it brought the electricity, too', 'it does not bring electricity')]


def fault(spec):
    out = []
    assert len(set(spec['reasons'])) == 5 and set(spec['reasons']) <= set(CAUSES)
    assert not any(a in spec['reasons'] and b in spec['reasons'] for a, b in DOUBT)
    for report in spec['reports']:
        line, = [k for k, words in SIGNS.items() if any(re.search(w, report) for w in words)]
        why, = [k for k, words in CAUSES.items() if re.search(words, report)]
        assert why in spec['reasons']
        out += [line, why]
    assert len(set(out[1::2])) == 3, 'two reports with one reason'
    return out


# ---------- question 4: both set off, and the clock runs ----------
def carry(spec):
    second = {'minutes': 60, 'hours': 3600}[spec['unit']]
    trip = exact(spec['trip']) * second

    def line(gigabytes):
        return Fraction(MEDIA.seconds(Fraction(gigabytes), spec['line']))

    def sooner(gigabytes):
        t = line(gigabytes)
        assert abs(t - trip) > trip / 10, 'almost the same time'
        return 'the line' if t < trip else spec['carrier']

    # the amount for which both need the same time: what has come through the line when the disk is there
    even = trip * spec['line'] / 8000
    assert line(even) == trip
    rate = Fraction(spec['gigabytes'] * 8000) / trip
    out = [number(line(spec['gigabytes']) / second), number(rate), sooner(spec['gigabytes']), number(even)]
    if isinstance(spec['next'], str):                     # a line of text: some hundred bytes, and the way counts
        assert re.search(r'“[^”]{5,60}”$', spec['next'])
        return out + [sooner(Fraction(1, 10**7)), 'latency']
    return out + [sooner(spec['next']), 'bandwidth']


# ---------- question 5: the word that a sentence means ----------
MEANS = {
    'bandwidth': r'eleventh is one too many|needed ten minutes|300 million bits|not enough left|small version|ready at six|No more than 25|four times as many|fiftieth|wider pipe',
    'latency': r'second later|moment later|straighter way|one letter|nothing happens for half|robot on the Moon|a little too late|after it was said|before ours',
    'attenuation': r'tenth of the signal|strong again|four bars|fainter|half of what is left|loses more|full strength|hardly anything of the signal|whispers',
    'interference': r'vacuum cleaner|hum in|hears both|radio-controlled|twisted|taxi driver|Lightning|big motor|metal foil|baby monitor',
}


def word(spec):
    out = []
    for line in spec['lines']:
        one, = [k for k, words in MEANS.items() if re.search(words, line)]
        out.append(one)
    assert len(set(spec['lines'])) == 4
    return out


# ---------- question 6: kilometre by kilometre ----------
def way(spec):
    def under_way(parts):
        """Milliseconds for the parts of a way, each with its kilometres and its speed."""
        return sum(Fraction(km * 1000, speed) for km, speed in parts)

    def both(glass, up):
        space = [(up, MEDIA.SPACE), (spec['along'], MEDIA.SPACE), (up, MEDIA.SPACE)]
        return {'glass': under_way([(glass, MEDIA.GLASS)]), 'space': under_way(space)}

    now, c = both(spec['glass'], spec['up']), spec['change']
    assert now['glass'] != now['space'] and abs(float(now['glass']) - MEDIA.under_way(spec['glass'], MEDIA.GLASS)) < 1e-9
    then = both(c['glass'], c['up'])
    quick = min(now, key=now.get)
    sooner, more = then[c['way']] < now[c['way']], c['times'] > 1
    assert sooner != more, 'one thing changes, and one only'
    return [number(now['glass']), number(now['space']), {'glass': 'the way in glass', 'space': 'the way through space'}[quick], number(2 * now[quick]),
            'only the latency' if sooner else 'only the bandwidth', number(then[c['way']])]


KINDS = {'A2.3.2/offers': offers, 'A2.3.2/share': share, 'A2.3.2/fault': fault, 'A2.3.2/carry': carry, 'A2.3.2/word': word, 'A2.3.2/way': way}
