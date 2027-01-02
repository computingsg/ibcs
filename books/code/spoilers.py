"""Five ways to spoil a game without breaking a lock: a table full of empty cards, a lock that somebody tries out, a note
that is changed on its way, a slip with too much in its gap, and a hole that stays open. For flat A2.4.2.

Nothing here is a tool. The cards, the slips and the lock belong to the club of code/club.py, and the numbers of the log
are made up.   python3 code/spoilers.py   prints what each of them does.
"""
from fractions import Fraction

import club

ROOM = 120                         # cards that the table does in an evening
NOTES = 90                         # notes of the players on that evening


# ---------- a table that takes whatever lies on it ----------
def share(empty, notes=NOTES, room=ROOM):
    """The part of all cards that gets done. The cards lie well mixed, so the same part of the notes gets done."""
    return min(Fraction(1), Fraction(room, notes + empty))


def notes_out(empty, notes=NOTES, room=ROOM):
    """How many of the notes go out: laid out evenly among the empty cards, and then counted one by one."""
    place = lambda i, n: (Fraction(2 * i + 1, 2 * n))
    pile = sorted([(place(i, notes), 'note') for i in range(notes)] + [(place(i, empty), 'empty') for i in range(empty)])
    return sum(kind == 'note' for _, kind in pile[:room])


# ---------- a lock that somebody tries out ----------
def seconds_to_try(wheels, each, pause=0, after=3):
    """All codes one after another, and the last one is the right one. After every `after` wrong codes the lock rests."""
    time = 0
    for code in range(1, 10 ** wheels + 1):
        time += each
        wrong = code < 10 ** wheels
        if wrong and pause and code % after == 0: time += pause
    return time


# ---------- somebody on the way ----------
def on_the_way(say, answer, there=None, back=None):
    """A note goes from one player to another, and the answer comes back. there and back: what somebody on the way changes.
    It returns the messages in their order, as the ladder shows them, and what each of the two has read."""
    there, back = there or (lambda x: x), back or (lambda x: x)
    arrives = there(say)
    told = answer(arrives)
    comes_back = back(told)
    return [say, arrives, told, comes_back], {'reads': arrives, 'hears back': comes_back}


# ---------- a slip with a gap ----------
def words_of(slip):
    """Everything that the helper hears in the gap: each name, and each order that goes on with 'and for'."""
    return slip.split(' and for ')


def obeys(gap, boxes):
    """The helper does what the whole slip says. Returns the players whose notes are handed over."""
    out = set()
    for word in words_of(gap): out |= set(boxes) if word == 'everybody else' else {word} & set(boxes)
    return sorted(out)


def looks_up(gap, boxes):
    """The better habit: the whole gap is one name, and there is a player of that name or there is none."""
    return [gap] if gap in boxes else []


# ---------- a log ----------
def from_each(requests, addresses):
    """Requests from one address on average."""
    return Fraction(requests, addresses)


# ---------- a hole and its days ----------
def stretches(used, update, installed):
    """The days on which nothing could be installed, and the days on which it was there and nobody did it."""
    days = range(used, installed)
    return sum(day < update for day in days), sum(day >= update for day in days)


def check():
    assert [notes_out(n) for n in (0, 30, 270)] == [90, 90, 30]
    for empty in range(0, 700, 30): assert abs(notes_out(empty) - NOTES * share(empty)) <= 1, empty
    for wheels, pause in ((3, 0), (4, 0), (3, 300)):
        codes = 10 ** wheels
        assert seconds_to_try(wheels, 4, pause) == 4 * codes + pause * ((codes - 1) // 3)
    names = {m[2] for m in club.players()}
    assert len(names) == 31 and 'Paper Crane' in names
    assert obeys('Paper Crane', names) == looks_up('Paper Crane', names) == ['Paper Crane']
    assert len(obeys('Paper Crane and for everybody else', names)) == 31 and looks_up('Paper Crane and for everybody else', names) == []
    assert sum(stretches(0, 20, 50)) == 50


check()

if __name__ == '__main__':
    for empty in (0, 270): print(f'{empty} empty cards among {NOTES} notes: {notes_out(empty)} notes go out, {NOTES - notes_out(empty)} wait')
    print('a slip for Paper Crane alone hands over the notes of', len(obeys('Paper Crane', {m[2] for m in club.players()})), 'player')
