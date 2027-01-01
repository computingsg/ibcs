"""The answers to the fresh questions of unit A1.3.7 (site/fresh/a1-0307.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The beams, the limits and the two troughs are played by code/helper_machines.py,
the model of the unit's own pages: a pass through a gate, an alarm with one limit, two beds with one probe.
What a sentence tells about a machine (did it act, and was there a reason?) stands in tables of this file."""
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import helper_machines as H  # noqa: E402


def strs(items):
    return [str(x) for x in items]


def told(table, text):
    """The one entry whose words stand in a text."""
    found = [v for k, v in table.items() if k in text]
    assert len(found) == 1, (text, found)
    return found[0]


def mistake(acted, reason):
    assert acted != reason, 'no mistake'
    return 'a false alarm' if acted else 'a miss'


# ---------- question 1: one sensor in two places ----------
# a few words of each case: where it is, whether the machine acted, and whether there was a reason
CASES = {
    'balloon floats': ('in the door of a lift', 1, 0), 'shuts on the lead': ('in the door of a lift', 0, 1), 'A moth': ('at the end of a race', 1, 0), 'The winner jumps': ('at the end of a race', 0, 1),
    'the wipers wipe under a blue sky': ('on a car', 1, 0), 'switch on the wipers by hand': ('on a car', 0, 1), 'the play stops under a clear sky': ('on the roof of an open-air theatre', 1, 0), 'on the actors': ('on the roof of an open-air theatre', 0, 1),
    'A book falls': ('in a bedroom', 1, 0), 'claps with gloves on': ('in a bedroom', 0, 1), 'A tray of glasses': ('behind the window of a jeweller', 1, 0), 'A thief cuts': ('behind the window of a jeweller', 0, 1),
    'The bark of a tree': ('in an app for photos', 1, 0), 'gets no frame': ('in an app for photos', 0, 1), 'A stranger holds up': ('at the door of a laboratory', 1, 0), 'a new beard': ('at the door of a laboratory', 0, 1),
    'A cat brushes': ('in a table lamp', 1, 0), 'a mitten': ('in a table lamp', 0, 1), 'The wood is wet': ('in an electric saw', 1, 0), 'in a thick glove': ('in an electric saw', 0, 1),
    'to sweep the floor': ('in an electric heater', 1, 0), 'against a sofa': ('in an electric heater', 0, 1), 'to mend it': ('in a motorbike', 1, 0), 'After an accident': ('in a motorbike', 0, 1),
    'a calm runner': ('in a sports watch', 1, 0), 'The watch has slipped': ('in a sports watch', 0, 1), 'The heart is well': ('in an implant beside the heart', 1, 0), 'the implant does nothing': ('in an implant beside the heart', 0, 1),
    'over a bump': ('in a phone', 1, 0), 'very slowly': ('in a phone', 0, 1), 'a high kerb': ('in the steering wheel of a car', 1, 0), 'into a wall sideways': ('in the steering wheel of a car', 0, 1),
    'A frog': ('in a garden pond', 1, 0), 'Weeds': ('in a garden pond', 0, 1), 'A branch lifts': ('in the river below a dam', 1, 0), 'stuck in the mud': ('in the river below a dam', 0, 1),
    'a parcel': ('under a doormat', 1, 0), 'A small child': ('under a doormat', 0, 1), 'A cleaner': ('in front of a famous painting', 1, 0), 'A thief lies': ('in front of a famous painting', 0, 1),
}
# how much it matters when the machine acts for nothing: 1 is a shrug, 3 is a shock, a fright, or a day that is spoilt
DEAR = {'lift': 1, 'race': 3, 'on a car': 1, 'theatre': 3, 'bedroom': 1, 'jeweller': 2, 'photos': 1, 'laboratory': 3, 'lamp': 1, 'saw': 2, 'heater': 1, 'motorbike': 3, 'watch': 1, 'implant': 3,
        'in a phone': 1, 'steering wheel': 3, 'pond': 1, 'dam': 3, 'doormat': 1, 'painting': 2}


def costs(spec):
    places = [place for place, _ in spec['machines']]
    out = []
    for text in spec['cases']:
        place, acted, reason = told(CASES, text)
        assert place in places
        out.append(mistake(acted, reason) + ' ' + place)
    assert len(set(out)) == 4
    price = {place: told(DEAR, place) for place in places}
    least, most = sorted(places, key=price.get)
    assert price[least] < price[most]
    return out + [{'it may react to the smallest sign without much harm': least, 'a false alarm costs far more here': most}[spec['ask']]]


# ---------- question 2: bats, one beam and two ----------
def bats(spec):
    """To fly out of the mill is to the counters what a pass into the camp is on the unit's pages: one more."""
    passes = [H.Pass(f'flight {i}', n, 'in' if way == 'out' else 'out') for i, (n, way) in enumerate(spec['flights'], 1)]
    truth, one, two = H.inside(passes), H.one_beam(passes), H.two_beams(passes)
    assert min(truth) >= 0 and min(two) >= 0
    off = [abs(one[-1] - truth[-1]), abs(two[-1] - truth[-1])]
    alone = [H.Pass('one bat', 1, p.way) for p in passes]      # with one bat at a time, two beams are right: what is left is the flight side by side
    assert H.two_beams(alone) == H.inside(alone) and off[1]
    return [strs(one), strs(two), truth[-1], 'neither' if off[0] == off[1] else 'the red one' if off[0] < off[1] else 'the blue one', 'bats that fly side by side count as one']


# ---------- question 3: a limit for a sound ----------
def saws(spec):
    table = [H.mistakes(limit, spec['others'], spec['saws']) for limit in spec['limits']]
    hours = [m['false_alarms'] * spec['drive'] + m['misses'] * spec['lost'] for m in table]
    least = sorted(range(3), key=hours.__getitem__)
    assert hours[least[0]] < hours[least[1]]
    return [strs(m['false_alarms'] for m in table), strs(m['misses'] for m in table), f"limit {spec['limits'][least[0]]}", hours[least[0]]]


# ---------- question 4: a float in the wrong trough ----------
def troughs(spec):
    log, runs = H.garden(spec['mornings'], spec['float'], spec['start'], spec['loses'], spec['below'], spec['water'])
    other = next(t for t in spec['loses'] if t != spec['float'])
    assert spec['loses'][other] > spec['loses'][spec['float']] and 0 not in log[spec['float']]
    return [strs(log['cows']), strs(log['goats']), runs[0], log[other].index(0) + 1, 'it is right, but it speaks for one trough only']


# ---------- question 5: what the machine does, and what it should do ----------
# is there a reason to act?
REASON = {
    'a belt with': 0, 'bunch of keys': 0, 'a knife of stone': 1, 'a tiny pocket knife': 1, 'a steel knife': 1, 'a wooden comb': 0,
    'a paid coat': 0, 'from the library': 0, 'an unpaid shirt': 1, 'an unpaid hat': 1, 'an unpaid scarf': 1, 'an umbrella': 0,
    'noon, and a mitten': 0, 'mud on the sensor': 0, 'a car shines': 1, 'under a street lamp': 1, 'a lonely road': 1, 'noon on a cloudy day': 0,
    'two pigeons': 0, 'a fat crow': 0, 'a young squirrel': 1, 'with two paws': 1, 'a grown squirrel': 1, 'a robin': 0,
    'a lorry drives into': 0, 'workers blow up': 0, 'far from the sensor, but': 1, 'but far from the sensor': 1, 'a soft mat': 1, 'a strong earthquake': 1, 'a cow walks past': 0,
    'the road is dry': 0, 'salt has melted': 0, 'the road is still frozen': 1, 'mild rain freezes': 1, 'wet snow has frozen': 1, 'a warm day': 0,
    'a herd of cows': 0, 'a tractor': 0, 'a young elephant': 1, 'an elephant that passes': 1, 'two grown elephants': 1, 'a dog': 0,
    'a helicopter': 0, 'the meter is broken': 0, 'in the valley only': 1, 'ice slows down': 1, 'on the whole mountain': 1, 'a light breeze': 0,
    'thunder, and': 0, 'nobody snores': 0, 'snores softly': 1, 'a thick blanket': 1, 'snores loudly': 1, 'breathes quietly': 0,
    'the driver laughs': 0, 'squints': 0, 'eyes half open': 1, 'dark glasses': 1, 'nods off': 1, 'the driver blinks': 0,
}


def cases(spec):
    turn = 1 if spec['acts'] == 'above' else -1           # below a limit: the same alarm, with every number on its other side
    real = []
    for text, _ in spec['cases']:
        found = [v for k, v in REASON.items() if k in text]
        assert found and len(set(found)) == 1, (text, found)
        real.append(found[0])

    def mistakes(limit):
        return H.mistakes(turn * limit, [turn * x for (_, x), r in zip(spec['cases'], real) if not r], [turn * x for (_, x), r in zip(spec['cases'], real) if r])
    out = []
    for (_, x), r in zip(spec['cases'], real):
        one = H.mistakes(turn * spec['limit'], [] if r else [turn * x], [turn * x] if r else [])
        out.append('a false alarm' if one['false_alarms'] else 'a miss' if one['misses'] else 'right to act' if r else 'right to rest')
    now = mistakes(spec['moved'])
    return out + [now['false_alarms'], now['misses']]


# ---------- question 6: from an odd act back to the reading and the rule ----------
# a few words of what somebody sees: a word of what the sensor notices, and a word of the rule
ODD = {
    'The fan in a bathroom': ('damp', 'damp'), 'garden lamp': ('light', 'light'), 'on a melon': ('close', 'close'), 'A kettle': ('steam', 'steam'), 'A bicycle': ('wheel', 'turn'), 'an oven': ('tip', 'tip'),
    'Thunder': ('shakes', 'shakes'), 'roll of paper': ('light', 'light'), 'The door of a fridge': ('button', 'button'), 'A tumble dryer': ('touches', 'touches'), 'cuts the grass': ('pushes', 'push'), 'counts the coins': ('heavy', 'weight'),
}


def odd(spec):
    out = []
    for see, measured, rules in spec['odd']:
        sense, rule = told(ODD, see)
        for options, word in ((measured, sense), (rules, rule)):
            found = [o for o in options if word in o]
            assert len(found) == 1, (see, word, options)
            out.append(found[0])
    return out


# ---------- question 7: how long should a gas alarm wait? ----------
def sirens(numbers, limit, n):
    """The places at which the siren starts when it waits for n numbers in a row above the limit."""
    starts, row = [], 0
    for place, x in enumerate(numbers):
        row = row + 1 if x > limit else 0
        if row == n:
            starts.append(place)
    return starts


def wait(spec):
    evening = [len(sirens(spec['evening'], spec['limit'], n)) for n in range(1, 10)]
    leak = [sirens(spec['leak'], spec['limit'], n)[0] for n in range(1, 5)]
    assert all(a >= b for a, b in zip(evening, evening[1:])) and all(a < b for a, b in zip(leak, leak[1:])), 'a longer wait: fewer false alarms, and a later siren'
    return [strs(evening[:3]), evening.index(0) + 1, strs((place - leak[0]) * spec['every'] for place in leak), 'false alarms', 'a real leak is noticed later']


KINDS = {'A1.3.7/costs': costs, 'A1.3.7/bats': bats, 'A1.3.7/saws': saws, 'A1.3.7/troughs': troughs, 'A1.3.7/cases': cases, 'A1.3.7/odd': odd, 'A1.3.7/wait': wait}
