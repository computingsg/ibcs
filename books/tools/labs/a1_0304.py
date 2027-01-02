"""The hour at the door, lived minute by minute. site/labs/a1-0304.js works out for each guest when the next look comes; here
nobody knows that before it comes. What the looks find is compared with code/doorbell_model.py, the model of the unit's pages."""
import doorbell_model
import kit

HOUR, PATIENCE = 60, 10


def evening(day, n):
    """The n guests of this evening: the odd minutes in the order that the luck of the evening gives them."""
    luck, left = kit.chance(day), list(range(1, HOUR, 2))
    last = []
    while len(left) > 1:                                   # the luck picks a place, and the last of those who are left takes it
        at = int(luck() * len(left))
        left[at], left[-1] = left[-1], left[at]
        last.append(left.pop())
    return sorted((left + last[::-1])[:n])


def run(s):
    at = evening(s['day'], s['n'])
    look, outside, home, longest, nobody, looks = [], [], 0, 0, 0, 0
    for minute in range(1, HOUR + 1):
        tired = [a for a in outside if minute - a >= PATIENCE]   # they have stood there for ten minutes
        outside = [a for a in outside if a not in tired] + [a for a in at if a == minute]
        home += len(tired)
        longest = max([longest] + [minute - a for a in tired])
        if minute % s['gap'] == 0:
            looks += 1
            nobody += not outside
            longest = max([longest] + [minute - a for a in outside])
            look.append(['door', len(outside)])
            outside = []
        else:
            look.append(['out', len(outside)] if outside else None)
    asked = doorbell_model.polled([(a, PATIENCE) for a in at], s['gap'], length=HOUR)
    assert (asked['checks'], asked['missed'], asked['seen']) == (looks, home, len(at) - home), 'the model of the pages finds other guests'
    bell, minute = [], 1
    while minute <= HOUR:                                  # a ring stops the homework for two minutes
        bell += [['door', 1], ['back', 0]] if minute in at else [None]
        minute = len(bell) + 1
    return {'at': at, 'look': look, 'bell': bell, 'looks': looks, 'nobody': nobody, 'lookTakes': sum(c is not None and c[0] == 'door' for c in look),
            'bellTakes': sum(c is not None for c in bell), 'longest': longest, 'home': home}
