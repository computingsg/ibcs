"""One giver, or everybody who has a copy (unit A2.2.3).

There is one sheet with clues at the start, and everybody wants a copy. One copy by hand takes two minutes.
- alone: only the organizer writes, one copy after the other.
- together: everybody who has a sheet writes one more copy, all at the same time. That is a round.

The same two ways in a network: every computer fetches a file from one server, or the computers hand it on.

python3 code/hand_it_on.py prints the worked example of the unit.
"""

MINUTES = 2             # for one copy by hand


def sheets(n, alone=False):
    """How many sheets there are at the start and after each round, until there are at least n."""
    have = [1]
    while have[-1] < n:
        have.append(have[-1] + (1 if alone else have[-1]))
    return have


def minutes(n, alone=False):
    """Minutes until there are n sheets."""
    return MINUTES * (len(sheets(n, alone)) - 1)


def family(rounds):
    """Who was copied from whom. Sheet 0 is the first one, and the list names the older sheet behind each new one."""
    behind = [None]
    for _ in range(rounds):
        behind += range(len(behind))        # in every round each sheet is copied once
    return behind


def with_slip(slip_round, rounds):
    """Somebody slips once, on the first new sheet of slip_round. How many sheets carry it after each round?"""
    behind = family(rounds)
    slip = 2 ** (slip_round - 1)            # the first new sheet of that round
    wrong = [i == slip for i in range(len(behind))]
    for i in range(slip + 1, len(behind)):
        wrong[i] = wrong[behind[i]]
    return {r: sum(wrong[:2 ** r]) for r in range(slip_round, rounds + 1)}


def strips_alone(strips, players):
    """Strips that the organizer has to write when nobody else writes."""
    return strips * players


def strips_together(strips):
    """Steps when the organizer writes each strip once, for another player each, and the players then swap in a ring."""
    have = [{i} for i in range(strips)]     # as many players as strips
    steps = strips                          # the organizer writes one strip in each step
    while any(len(h) < strips for h in have):
        gives = [min(h - have[(i + 1) % strips]) for i, h in enumerate(have)]
        for i, strip in enumerate(gives):
            have[(i + 1) % strips] = have[(i + 1) % strips] | {strip}
        steps += 1
    return steps


def over_the_line(copies, megabytes, speed):
    """Gigabytes that come over the line, and the seconds that they take at least. speed is in megabits a second."""
    all_of_it = copies * megabytes
    return all_of_it / 1000, all_of_it * 8 / speed


if __name__ == '__main__':
    for name, alone in (('only the organizer writes', True), ('everybody who has a sheet writes', False)):
        print(f'{name}: {sheets(32, alone)[:6]} ... 32 sheets after {minutes(32, alone)} minutes')
