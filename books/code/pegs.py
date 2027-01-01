"""One fast worker or many slow ones: the jobs of the telematch morning in flat A1.1.2.

A job is a list of items. For each item it says which other items must be finished before this one can begin.
A team has a number of workers, and every worker of a team takes the same number of steps at one whistle. One item
is one step. The model plays a job turn by turn: in each turn every worker takes the next item that is free to
begin, and a worker who finds none waits. A page takes its counts from this model, and the model states no answer.

  turns(job, workers)           how many workers are busy in each turn
  whistles(job, workers, pace)  the whistles that the team needs when each worker takes `pace` steps at a whistle
"""


def own_places(n):
    """n flags, each with its own place on the line: no item waits for another."""
    return [() for _ in range(n)]


def after_the_last(n):
    """n items in a chain: a flag that needs the flag on its left, a tower, or a total that grows card by card."""
    return [() if i == 0 else (i - 1,) for i in range(n)]


def wall(rows, in_a_row):
    """A wall of boxes, lowest row first. A box can go up as soon as the box under it is there."""
    return [() if r == 0 else ((r - 1) * in_a_row + c,) for r in range(rows) for c in range(in_a_row)]


def in_pairs(cards):
    """One total from many cards: add two cards, write the sum on a new card, and so on. One item is one sum."""
    job, table = [], [None] * cards   # a card on the table: the sum that made it, or None for a card of the start
    while len(table) > 1:
        new = []
        for a, b in zip(table[0::2], table[1::2]):
            job.append(tuple(x for x in (a, b) if x is not None))
            new.append(len(job) - 1)
        table = new + table[len(table) - len(table) % 2:]
    return job


def flood(wide, high, minutes):
    """A map of squares, minute by minute. A square needs itself and the four beside it, as they were a minute before."""
    job = []
    at = lambda x, y, t: t * wide * high + y * wide + x
    for t in range(minutes):
        for y in range(high):
            for x in range(wide):
                near = [(x, y), (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)]
                job.append(tuple(at(a, b, t - 1) for a, b in near if t > 0 and 0 <= a < wide and 0 <= b < high))
    return job


def turns(job, workers):
    """Plays the job and returns the number of busy workers in each turn."""
    left = [len(set(needs)) for needs in job]
    next_up = [[] for _ in job]
    for i, needs in enumerate(job):
        for j in set(needs):
            next_up[j].append(i)
    free = [i for i, n in enumerate(left) if n == 0]
    busy = []
    while free:
        now, free = free[:workers], free[workers:]
        busy.append(len(now))
        for j in now:                      # only when the turn is over do these items count as finished
            for i in next_up[j]:
                left[i] -= 1
                if left[i] == 0:
                    free.append(i)
    assert sum(busy) == len(job), 'an item waits for ever'
    return busy


def whistles(job, workers, pace=1):
    """A worker who takes five steps at a whistle plays five turns in it. A whistle that has begun counts."""
    return -(-len(turns(job, workers)) // pace)


if __name__ == '__main__':
    for name, job in (('240 flags, own places', own_places(240)), ('a tower of 24 boxes', after_the_last(24))):
        print(f'{name}: one worker with five steps {whistles(job, 1, 5)}, forty workers with one {whistles(job, 40)}')
