"""One game master and the teams that wait for a briefing: the model behind flat A1.3.3, scheduling.

Before the first whistle the game master explains the rules of each team's game. Each briefing takes some minutes, there
is one briefing at a time, and the desk decides who is next. In a computer the game master is a processor core, a team is
a process, and the desk is the operating system.

A schedule is a row with one entry for each minute: the letter of the team that is briefed in this minute, WALK while the
game master changes teams (in a computer, a context switch), IDLE when nobody is there. Minute 0 is the first entry.

Four ways to choose who is next:
  first_come(jobs)              in the order in which they came, each until it is done
  round_robin(jobs, turn)       `turn` minutes each, then to the back of the queue
  by_number(jobs)               the smallest number first, each until it is done; `age` and `cut` change that
  two_queues(jobs, turn)        queue 1 by round robin; queue 2, first come first served, only while queue 1 is empty

Rules that books do not agree on, and how this model settles them:
  - a team that is done before its turn is up leaves, and the next one starts at once;
  - a team that comes at the very minute in which a turn ends joins the queue first, and then the team whose turn is up;
  - nobody walks if the same team goes on.

    python3 books/code/briefings.py      plays some small rounds and checks them against rows that were worked out by hand
"""
from collections import deque, namedtuple

WALK, IDLE = '.', ' '

# name: one letter. needs: minutes of briefing. comes: the minute at which the team is at the desk.
# number: 1 is the most urgent. queue: 1 or 2, for two_queues. The order of a list is the order in which equal teams came.
Team = namedtuple('Team', 'name needs comes number queue', defaults=(0, 1, 1))


def teams(needs, comes=None, numbers=None, queues=None):
    """teams('C6 S1 T3') is three teams that are at the desk from minute 0, in this order."""
    comes, numbers, queues = comes or {}, numbers or {}, queues or {}
    return [Team(x[0], int(x[1:]), comes.get(x[0], 0), numbers.get(x[0], 1), queues.get(x[0], 1)) for x in needs.split()]


class Row(list):
    """The minutes, one entry each."""

    def brief(self, name, minutes, walk):
        """The game master goes to this team, or stays if this is the team of the last minute, and talks for these minutes."""
        last = next((x for x in reversed(self) if x not in (WALK, IDLE)), None)
        if last not in (None, name): self += [WALK] * walk
        self += [name] * minutes

    def __str__(self):
        return ''.join(self)


def first_come(jobs, walk=0):
    row = Row()
    for t in sorted(jobs, key=lambda t: t.comes):
        while len(row) < t.comes: row.append(IDLE)
        row.brief(t.name, t.needs, walk)
    return row


def round_robin(jobs, turn, walk=0):
    row, line, left = Row(), deque(sorted(jobs, key=lambda t: t.comes)), {t.name: t.needs for t in jobs}
    queue = deque()

    def newcomers():
        while line and line[0].comes <= len(row): queue.append(line.popleft())

    newcomers()
    while queue or line:
        if not queue:
            row.append(IDLE)
            newcomers()
            continue
        t = queue.popleft()
        minutes = min(turn, left[t.name])
        row.brief(t.name, minutes, walk)
        left[t.name] -= minutes
        newcomers()                                    # whoever has come by now joins first,
        if left[t.name]: queue.append(t)               # and then the team whose turn is up
    return row


def number_now(t, minute, age=None):
    """The number of a team that waits. With ageing it goes down by 1 for every `age` full minutes of waiting, to 1 at best."""
    return t.number if age is None else max(1, t.number - (minute - t.comes) // age)


def by_number(jobs, walk=0, age=None, cut=False):
    """cut=False: a briefing that has begun goes on until it is done. cut=True: a more urgent team is served at once."""
    row, left, order = Row(), {t.name: t.needs for t in jobs}, {t.name: i for i, t in enumerate(jobs)}
    while any(left.values()):
        here = [t for t in jobs if t.comes <= len(row) and left[t.name]]
        if not here:
            row.append(IDLE)
            continue
        t = min(here, key=lambda t: (number_now(t, len(row), age), t.comes, order[t.name]))
        minutes = 1 if cut else left[t.name]
        row.brief(t.name, minutes, walk)
        left[t.name] -= minutes
    return row


def two_queues(jobs, turn, walk=0):
    """Queue 1 first, by round robin. Queue 2 is first come, first served, and it is looked at only while queue 1 is empty.
    The desk looks at queue 1 again after every minute that is given to queue 2."""
    row, left = Row(), {t.name: t.needs for t in jobs}
    line, one, two = deque(sorted(jobs, key=lambda t: t.comes)), deque(), deque()

    def newcomers():
        while line and line[0].comes <= len(row):
            t = line.popleft()
            (one if t.queue == 1 else two).append(t)

    newcomers()
    while one or two or line:
        if one:
            t = one.popleft()
            minutes = min(turn, left[t.name])
            row.brief(t.name, minutes, walk)
            left[t.name] -= minutes
            newcomers()
            if left[t.name]: one.append(t)
        elif two:
            t = two[0]
            row.brief(t.name, 1, walk)
            left[t.name] -= 1
            if not left[t.name]: two.popleft()
            newcomers()
        else:
            row.append(IDLE)
            newcomers()
    return row


# ---------- what a row says ----------
def first_turn(row, name):
    """The minute at which the team hears its first word."""
    return row.index(name)


def done(row, name):
    """The minute at which its briefing is over."""
    return len(row) - row[::-1].index(name)


def turnaround(row, t):
    return done(row, t.name) - t.comes


def waiting(row, t):
    """All the minutes between coming and being done in which the game master is not with the team."""
    return turnaround(row, t) - t.needs


def response(row, t):
    return first_turn(row, t.name) - t.comes


def spans(row, t):
    """The time of one team from coming to being done, in pieces: ('waits', from, to) and ('turn', from, to)."""
    out = []
    for m in range(t.comes, done(row, t.name)):
        kind = 'turn' if row[m] == t.name else 'waits'
        if out and out[-1][0] == kind: out[-1][2] = m + 1
        else: out.append([kind, m, m + 1])
    return out


def average(measure, row, jobs):
    return sum(measure(row, t) for t in jobs) / len(jobs)


def changes(row):
    """How often the game master goes from one team to another."""
    talk = [x for x in row if x not in (WALK, IDLE)]
    return sum(a != b for a, b in zip(talk, talk[1:]))


# ---------- the same questions for a processor, in milliseconds ----------
def lost(slice_ms, switch_ms):
    """The share of the time that goes to context switches when every slice is used up."""
    return switch_ms / (slice_ms + switch_ms)


def longest_wait(others, slice_ms):
    """How long a process waits for its next slice when all the others use up theirs. The switches are left out."""
    return others * slice_ms


if __name__ == '__main__':
    three = teams('A3 B1 C2')
    by_hand = [
        (first_come(three), 'AAABCC'),
        (first_come(three, walk=1), 'AAA.B.CC'),
        (round_robin(three, 1), 'ABCACA'),
        (round_robin(three, 2), 'AABCCA'),
        (round_robin(three, 2, walk=1), 'AA.B.CC.A'),
        (round_robin(three, 3), 'AAABCC'),
        # B comes as the first turn ends: it joins ahead of A. C comes one minute later
        (round_robin(teams('A4 B2 C1', comes={'B': 2, 'C': 3}), 2), 'AABBAAC'),
        (round_robin(teams('A2 B1', comes={'B': 4}), 2), 'AA  B'),
        (by_number(teams('A3 B1 C2', numbers={'A': 3, 'B': 2, 'C': 1})), 'CCBAAA'),
        # C is the most urgent and comes at minute 1, in the middle of the briefing of A
        (by_number(teams('A3 B1 C2', comes={'C': 1}, numbers={'A': 2, 'B': 3, 'C': 1})), 'AAACCB'),
        (by_number(teams('A3 B1 C2', comes={'C': 1}, numbers={'A': 2, 'B': 3, 'C': 1}), cut=True), 'ACCAAB'),
        (two_queues(teams('A3 B1 C2', queues={'A': 2}), 1), 'BCCAAA'),
        # a question comes at minute 4, while queue 2 is served
        (two_queues(teams('A3 B1 C2', comes={'C': 4}, queues={'A': 2}), 1), 'BAAACC'),
        (two_queues(teams('A4 B1 C2', comes={'C': 3}, queues={'A': 2}), 1), 'BAACCAA'),
    ]
    for row, hand in by_hand: assert str(row) == hand, (str(row), hand)
    a, b, c = three
    row = round_robin(three, 2)
    assert [(response(row, t), done(row, t.name), turnaround(row, t), waiting(row, t)) for t in three] == [(0, 6, 6, 3), (2, 3, 3, 2), (3, 5, 5, 3)] and changes(row) == 3
    # ageing: a team with number 3 that gains one place every 2 minutes, while a more urgent one comes every 3 minutes
    old, new = Team('S', 1, 0, 3), [Team(x, 3, 3 * i, 1) for i, x in enumerate('abcd')]
    assert str(by_number([old, *new])) == 'aaabbbcccdddS' and str(by_number([old, *new], age=2)) == 'aaabbbSccc' + 'ddd'
    assert spans(row, a) == [['turn', 0, 2], ['waits', 2, 5], ['turn', 5, 6]] and spans(row, c) == [['waits', 0, 3], ['turn', 3, 5]]
    assert lost(9, 1) == 0.1 and longest_wait(9, 10) == 90
    print('The small rounds agree with the rows that were worked out by hand.')
