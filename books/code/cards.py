"""Cards, ticks and helpers who lose things: the model behind unit A2.1.4, protocols.

A long note goes from the table of the club to a letterbox on several numbered cards. A helper needs one minute for the
way, with a card or with a tick. In a network a card is a segment or a packet, and a tick is an acknowledgement.

  with_ticks(n, lost)      the rule of TCP, made simple: a card, its tick, the next card. No tick after three minutes: again.
  without_ticks(n, lost)   the rule of UDP: one card every minute, and nobody asks.

What gets lost is written as 'card 3' or 'tick 3', and 'card 3.2' is card 3 when it is carried for the second time.
Both give a Log: a list of steps, each with the minute at which it starts and the minute at which it lands (None: lost).

  losses(sent, came)       what got lost, from the two lists that the table and the letterbox write
  song(n, lost, ticks)     a song that is sung live, in pieces of one second: what is heard in each second
  in_order(arrivals)       when each card of a note may be handed on, if the cards must be in order
  greeting(messages)       who knows that both ways work, after each message of a greeting
  Lender                   a helper who lends numbers for some days, as a DHCP server does

What the model leaves out: TCP numbers the bytes and not the cards, and it does not wait after every segment (in_a_row).

    python3 books/code/cards.py      plays some small notes and checks them against logs that were worked out by hand
"""
from collections import Counter, namedtuple
from math import ceil

WAY, WAIT = 1, 3        # minutes: one for the way, and three without a tick before a card goes again

# leaves: the minute at which it starts. kind: 'card' or 'tick'. no: its number. turn: 1 the first time, 2 the second time.
# lands: the minute at which it is there, or None when it gets lost
Step = namedtuple('Step', 'leaves kind no turn lands')


class Log(list):
    """The steps of one note, in the order in which they start."""

    def carried(self, kind):
        return sum(s.kind == kind for s in self)

    def sent(self):
        return [s.no for s in self if s.kind == 'card']

    def came(self):
        """The list that the letterbox writes: the numbers of the cards that arrive, copies too."""
        return [s.no for s in sorted((s for s in self if s.kind == 'card' and s.lands is not None), key=lambda s: s.lands)]

    def different(self):
        return sorted(set(self.came()))

    def last_card(self):
        return max(s.lands for s in self if s.kind == 'card' and s.lands is not None)


def name(kind, no, turn):
    return f'{kind} {no}' + (f'.{turn}' if turn > 1 else '')


def with_ticks(n, lost=(), way=WAY, wait=WAIT):
    log, minute, seen = Log(), 0, Counter()

    def carry(kind, no, at):
        seen[kind, no] += 1
        lands = None if name(kind, no, seen[kind, no]) in lost else at + way
        log.append(Step(at, kind, no, seen[kind, no], lands))
        return lands

    for no in range(1, n + 1):
        while True:
            there = carry('card', no, minute)
            back = None if there is None else carry('tick', no, there)
            if back is not None: break
            minute += wait
        minute = back
    return log


def without_ticks(n, lost=(), way=WAY, every=1):
    return Log(Step((no - 1) * every, 'card', no, 1, None if name('card', no, 1) in lost else (no - 1) * every + way) for no in range(1, n + 1))


def losses(sent, came):
    """From the two lists: {number: (cards lost, ticks lost)}. The table stops as soon as a tick for a card is back."""
    s, c = Counter(sent), Counter(came)
    assert all(c[no] >= 1 for no in s), 'every card has come in the end'
    return {no: (s[no] - c[no], c[no] - 1) for no in s if (s[no] - c[no], c[no] - 1) != (0, 0)}


def in_order(arrivals):
    """arrivals: (minute, number) for each card. Gives (minute, number) for each card that is handed on, without copies and without gaps."""
    out, waiting, wanted = [], set(), 1
    for minute, no in sorted(arrivals):
        if no >= wanted: waiting.add(no)
        while wanted in waiting:
            waiting.remove(wanted)
            out.append((minute, wanted))
            wanted += 1
    return out


def song(n, lost=(), ticks=False, way=WAY, wait=WAIT):
    """Piece k is sung in second k - 1 and leaves at once. The row starts with second 1, in which piece 1 is heard. 0: silence."""
    there = {}
    for no in range(1, n + 1):
        leaves, turn = no - 1, 1
        while name('card', no, turn) in lost:
            if not ticks: leaves = None; break
            leaves, turn = leaves + wait, turn + 1
        there[no] = None if leaves is None else leaves + way
    if not ticks: return [0 if there[no] is None else no for no in range(1, n + 1)]
    row = []
    for no in range(1, n + 1):
        while len(row) + 1 < there[no]: row.append(0)
        row.append(no)
    return row


def greeting(messages):
    """The table and the letterbox speak by turns. Each message shows that its own way works, and tells what its sender knows."""
    knows, out = {'table': set(), 'box': set()}, []
    for i in range(messages):
        a, b = ('table', 'box') if i % 2 == 0 else ('box', 'table')
        knows[b] |= knows[a] | {a + ' to ' + b}
        out.append([w for w in knows if len(knows[w]) == 2])
    return out


def in_a_row(segments, window, there_and_back):
    """How long until every acknowledgement is back, if so many segments may be on their way at the same time."""
    return ceil(segments / window) * there_and_back


class Lender:
    """A helper with a list of free numbers. An offer is held until the newcomer tells everybody which number it takes."""

    def __init__(self, free, days):
        self.free, self.days, self.held, self.lent = list(free), days, {}, {}

    def offer(self, badge):
        self.held[badge] = self.free.pop(0)
        return self.held[badge], self.days

    def hears(self, badge, number, today=0):
        """Message 3 goes to everybody, so each lender hears which number was taken. Gives the last day of the loan, or None."""
        mine = self.held.pop(badge)
        if mine == number:
            self.lent[number] = (badge, today + self.days)
            return today + self.days
        self.free.insert(0, mine)

    def evening(self, today):
        """Numbers whose time is over are free again."""
        for number, (badge, until) in list(self.lent.items()):
            if today >= until:
                del self.lent[number]
                self.free.append(number)


def check():
    hand = with_ticks(5, ['card 3'])
    assert [(s.leaves, s.kind, s.no, s.lands) for s in hand] == [(0, 'card', 1, 1), (1, 'tick', 1, 2), (2, 'card', 2, 3), (3, 'tick', 2, 4), (4, 'card', 3, None),
                                                                (7, 'card', 3, 8), (8, 'tick', 3, 9), (9, 'card', 4, 10), (10, 'tick', 4, 11), (11, 'card', 5, 12), (12, 'tick', 5, 13)]
    assert (hand.carried('card'), hand.carried('tick'), hand.last_card(), hand.came()) == (6, 5, 12, [1, 2, 3, 4, 5])
    tick = with_ticks(3, ['tick 2'])
    assert tick.sent() == [1, 2, 2, 3] == tick.came() and tick.carried('tick') == 4
    assert without_ticks(5, ['card 3']).came() == [1, 2, 4, 5] and without_ticks(5, ['card 3']).last_card() == 5
    # every pattern of up to three losses in a note of four cards: the two lists tell them apart
    from itertools import combinations
    things = [name(k, no, t) for k in ('card', 'tick') for no in range(1, 5) for t in (1, 2)]
    for r in range(4):
        for lost in combinations(things, r):
            log = with_ticks(4, lost)
            really = {no: (sum(s.kind == 'card' and s.no == no and s.lands is None for s in log), sum(s.kind == 'tick' and s.no == no and s.lands is None for s in log)) for no in range(1, 5)}
            assert losses(log.sent(), log.came()) == {no: x for no, x in really.items() if x != (0, 0)}
            assert log.carried('card') == 4 + sum(map(sum, really.values())) and log.carried('tick') == 4 + sum(x[1] for x in really.values())
    assert in_order([(1, 1), (2, 3), (4, 2), (5, 2), (6, 4)]) == [(1, 1), (4, 2), (4, 3), (6, 4)]
    assert song(8, ['card 4']) == [1, 2, 3, 0, 5, 6, 7, 8] and song(8, ['card 4'], ticks=True) == [1, 2, 3, 0, 0, 0, 4, 5, 6, 7, 8]
    assert greeting(3) == [[], ['table'], ['table', 'box']]
    a, b = Lender(['12-33', '12-34'], 7), Lender(['12-47'], 7)
    assert a.offer('K4') == ('12-33', 7) and b.offer('K4') == ('12-47', 7) and b.free == []
    assert a.hears('K4', '12-33') == 7 and b.hears('K4', '12-33') is None and b.free == ['12-47']
    a.evening(6); assert a.free == ['12-34']
    a.evening(7); assert a.free == ['12-34', '12-33']


check()

if __name__ == '__main__':
    for title, log in (('with ticks, card 3 is lost', with_ticks(5, ['card 3'])), ('without ticks, card 3 is lost', without_ticks(5, ['card 3']))):
        print(title)
        for s in log: print(f'  minute {s.leaves:2}  {s.kind} {s.no}' + ('  lost' if s.lands is None else f'  there at minute {s.lands}'))
