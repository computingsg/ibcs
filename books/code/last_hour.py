"""One small computer in the last hour of a telematch: the model of the block party of floor A1.3.
The telematch, its computer and the processes are invented.

The computer has one core. Times are in milliseconds (ms), and one cell of a row is 10 ms of the core. The rows come from
briefings.py, the model of flat A1.3.3, and the list of who waits for whom from banner_table.py, the model of flat A1.3.5.

  plans(needs, urgent)             three rows of the core for the same processes: first come, first served; `urgent` has
                                   number 1, nobody is cut short, and the first process has just begun; turns of one cell
  done(row, name)                  the ms at which a process has had all that it needs
  silence(row, name, left)         how long the loudspeakers are silent, if the sound chip has music for `left` ms at 0 ms
  found(press, every)              the first look that finds a press: there is a look at 0 and one every `every` ms
  verdict(presses, every)          the lane that the board puts first, or TIE
  always_right(every)              the smallest gap between two presses that the board gets right wherever the looks fall
  calls(bounce)                    how often a button calls the CPU during one press
  counted(bounce, rest)            how many of these calls are counted, if the handler takes no notice for `rest` ms
  by_looking(bounce, every, held)  how many presses a program counts that looks every `every` ms, for each place of its looks
  places(rows)                     what becomes of each process: in the ring, behind it, or at work
  cooler(readings, on_at, off_at)  is the cooler on after each reading?

A page takes its drawings and its numbers from them, and this file states no answer.
  python3 books/code/last_hour.py tests them with small cases that were worked out by hand."""
from banner_table import fate
from briefings import by_number, first_come, round_robin, teams
from briefings import done as cells_done

CELL = 10                                                            # ms


# ---------- one core and three processes that are ready ----------
def plans(needs, urgent):
    """needs: {letter: ms}, in the order in which they wait. Every need is a whole number of cells."""
    assert all(ms % CELL == 0 for ms in needs.values())
    line = ' '.join(f'{n}{ms // CELL}' for n, ms in needs.items())
    first = next(iter(needs))
    return {'first come': first_come(teams(line)),
            'number 1': by_number(teams(line, comes={n: 1 for n in needs if n != first}, numbers={n: 1 if n == urgent else 2 for n in needs})),
            'turns': round_robin(teams(line), 1)}


def done(row, name):
    return cells_done(row, name) * CELL


def silence(row, name, left):
    return max(0, done(row, name) - left)


# ---------- two buttons, and a program that looks now and then ----------
def found(press, every):
    return -(-press // every) * every


def verdict(presses, every):
    """presses: {lane: ms}. The board knows only which look found each button."""
    at = {lane: found(ms, every) for lane, ms in presses.items()}
    first = [lane for lane, ms in at.items() if ms == min(at.values())]
    return first[0] if len(first) == 1 else 'TIE'


def always_right(every):
    """In whole ms. The first press is tried at every ms between two looks."""
    return next(gap for gap in range(1, 10 * every) if all(verdict({1: t, 2: t + gap}, every) == 1 for t in range(1, every + 1)))


# ---------- one press of a button whose metal bounces ----------
# bounce: the ms at which the contact changes, beginning with the first touch: on, off, on, off, on. It ends with on.
def calls(bounce):
    assert len(bounce) % 2 == 1 and list(bounce) == sorted(bounce)
    return len(bounce[::2])


def counted(bounce, rest=0):
    n, free = 0, bounce[0]
    for at in bounce[::2]:
        if at >= free: n, free = n + 1, at + rest
    return n


def is_on(bounce, held, t):
    return t < held and sum(at <= t for at in bounce) % 2 == 1


def by_looking(bounce, every, held=150):
    """A press is counted when a look finds the button down and the look before did not. The button comes up without a bounce."""
    out = []
    for start in range(every):
        looks = [is_on(bounce, held, t) for t in range(-start, held + 2 * every, every)]
        out.append(sum(now and not before for before, now in zip([False] + looks, looks)))
    return out


# ---------- who has what, and who waits for it ----------
def places(rows):
    """rows: [(process, things it has, the thing that it waits for or None)]."""
    return fate(rows)


# ---------- the cool box ----------
def cooler(readings, on_at, off_at, on=False):
    out = []
    for r in readings:
        on = True if r >= on_at else False if r <= off_at else on
        out.append(on)
    return out


if __name__ == '__main__':
    small = plans({'A': 30, 'B': 10}, 'B')
    assert [''.join(r) for r in small.values()] == ['AAAB', 'AAAB', 'ABAA']
    assert [done(r, 'B') for r in small.values()] == [40, 40, 20] and silence(small['turns'], 'B', 15) == 5 and silence(small['turns'], 'B', 30) == 0
    three = plans({'A': 20, 'B': 20, 'C': 10}, 'C')
    assert [''.join(r) for r in three.values()] == ['AABBC', 'AACBB', 'ABCAB']
    assert [found(t, 20) for t in (1, 19, 20, 21)] == [20, 20, 20, 40]
    assert verdict({1: 5, 2: 15}, 20) == 'TIE' and verdict({1: 15, 2: 25}, 20) == 1 and verdict({1: 45, 2: 39}, 20) == 2
    assert [always_right(n) for n in (1, 7, 20)] == [1, 7, 20]
    assert calls([0]) == 1 and calls([0, 1, 2]) == 2 == counted([0, 1, 2]) and counted([0, 1, 2], rest=2) == 2 and counted([0, 1, 2], rest=3) == 1
    assert set(by_looking([0, 1, 2], 20)) == {1} and max(by_looking([0, 1, 2, 3, 4], 1)) == 3
    assert places([('p', ['x'], 'y'), ('q', ['y'], 'x'), ('r', [], 'x'), ('s', [], None)]) == {'p': 'ring', 'q': 'ring', 'r': 'behind', 's': 'works'}
    assert cooler([5, 9, 6, 2, 6], 9, 2) == [False, True, True, False, False] and cooler([6], 9, 2, on=True) == [True]
    print('last_hour.py: every test passed')
