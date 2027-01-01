# Three machines that take over from helpers at a telematch, for flat A1.3.7 (control systems in the real world):
# a beam of light that counts who comes in at the gate, an alarm with one limit, and a garden with one probe for two beds.
# Each of them measures something that only stands in for what people care about.
#
#   python3 books/code/helper_machines.py
from dataclasses import dataclass


@dataclass(frozen=True)
class Pass:
    """People who go through the gate together. The beam is as high as a belt, so they break it once."""
    who: str
    people: int
    way: str = 'in'


def inside(passes):
    """How many people are inside after each pass."""
    here, seen = 0, []
    for p in passes:
        here += p.people if p.way == 'in' else -p.people
        seen.append(here)
    return seen


def one_beam(passes):
    """The counter behind one beam: every break adds one, whoever it is and wherever they go."""
    return list(range(1, len(passes) + 1))


def two_beams(passes):
    """The counter behind two beams, A outside and B inside. First A, then B: one more. First B, then A: one fewer."""
    count, seen = 0, []
    for p in passes:
        first = 'A' if p.way == 'in' else 'B'
        count += 1 if first == 'A' else -1
        seen.append(count)
    return seen


def mistakes(limit, things, persons):
    """An alarm rings when a reading is above its limit. How often does it ring for a thing, and how often is it silent for a person?"""
    return dict(false_alarms=sum(r > limit for r in things), misses=sum(r <= limit for r in persons))


def garden(mornings, probe, start, loses, below, water):
    """Two beds with one probe and one pump. At seven every morning the program reads the bed in which the probe stands.
    If the reading is below the limit, both beds get the same water. Then the sun takes its share from each bed.
    Gives the wetness of each bed at seven, before any water, and the mornings on which the pump runs."""
    wet = {bed: start for bed in loses}
    log, runs = {bed: [] for bed in loses}, []
    for morning in range(1, mornings + 1):
        for bed in wet:
            log[bed].append(wet[bed])
        if wet[probe] < below:
            runs.append(morning)
            wet = {bed: w + water for bed, w in wet.items()}
        wet = {bed: max(0, min(100, w - loses[bed])) for bed, w in wet.items()}
    return log, runs


if __name__ == '__main__':
    # a counter can be right by luck, and a better one can be further off
    passes = [Pass('two on one pair of legs', 2), Pass('a pair', 2), Pass('one', 1), Pass('one', 1, 'out'), Pass('one', 1)]
    assert one_beam(passes)[-1] == inside(passes)[-1] != two_beams(passes)[-1]
    # one at a time, two beams are always right
    alone = [Pass('one', 1, way) for way in ('in', 'in', 'out', 'in', 'out', 'out')]
    assert two_beams(alone) == inside(alone) and one_beam(alone) != inside(alone)
    # a higher limit never brings more false alarms, and never fewer misses
    things, persons = [12, 24, 44], [36, 62, 85]
    table = [mistakes(limit, things, persons) for limit in range(0, 101)]
    assert all(a['false_alarms'] >= b['false_alarms'] and a['misses'] <= b['misses'] for a, b in zip(table, table[1:]))
    # with one pump for both, the two beds drift apart by the same amount every day, whatever the rule is
    for bed in ('sunny', 'shady'):
        log, _ = garden(5, bed, 50, {'sunny': 10, 'shady': 5}, 30, 20)
        assert [b - a for a, b in zip(log['sunny'], log['shady'])] == [0, 5, 10, 15, 20]
    print('one beam, two beams, a limit and a probe: the machines behave as the flat says')
