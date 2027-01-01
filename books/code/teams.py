"""Four champions or eighty children: the two teams of flat A1.1.3, and the two kinds of processor that they stand for.

The job is a table of paper wristbands. Each wristband needs one stamp, and a stamp can be of several kinds.

  A champion can use any stamp, and needs one second for a wristband.
  The eighty are briefed first. Then they all move on one whistle: the caller names one kind of stamp, and every
  child whose wristband is of that kind stamps it, in five seconds. A child with another kind waits. When all eighty
  wristbands are stamped, the next eighty are handed out.

The functions play the job on a clock. A page takes its numbers from them, and this file states no answer.

  champions(kinds)            the second at which each wristband is ready, in order
  eighty(kinds, briefing)     the same for the eighty, with the number of children who wait at each whistle
  raisins(seconds, a_second)  what a team eats until its job is done
  frames(cpu, gpu, n)         the times at which a game shows its pictures, when each part works on its own picture
  one_word(...)               how long a graphics card needs to read a model once
"""
CHAMPIONS, SECONDS_EACH = 4, 1
CHILDREN, SECONDS_A_WHISTLE, BRIEFING = 80, 5, 60


def champions(kinds):
    """kinds[i] is the kind of stamp of wristband i. A champion takes the next wristband as soon as a hand is free."""
    free_at, ready = [0] * CHAMPIONS, []
    for _ in kinds:
        who = free_at.index(min(free_at))
        free_at[who] += SECONDS_EACH
        ready.append(free_at[who])
    return ready


def eighty(kinds, briefing=BRIEFING):
    """Returns the second at which each wristband is ready, and how many of the eighty wait at each whistle."""
    clock, ready, waiting = briefing, [None] * len(kinds), []
    for first in range(0, len(kinds), CHILDREN):
        hands = list(range(first, min(first + CHILDREN, len(kinds))))
        for kind in sorted({kinds[i] for i in hands}):
            clock += SECONDS_A_WHISTLE
            busy = [i for i in hands if kinds[i] == kind]
            for i in busy:
                ready[i] = clock
            waiting.append(CHILDREN - len(busy))
    return ready, waiting


def mixed(n, kinds):
    """n wristbands whose kinds take turns along the table, so that every round has the same mix."""
    return [i % kinds for i in range(n)]


def done(ready):
    return max(ready, default=0)


def stamped_by(ready, second):
    """How many wristbands are ready at this second."""
    return sum(1 for r in ready if r <= second)


def raisins(seconds, a_second):
    """A team eats from the first second to the last, also while it is being briefed."""
    return seconds * a_second


def frames(cpu, gpu, n):
    """The moments at which n pictures are ready. The CPU works a picture out, and then the GPU draws it. While the GPU
    draws, the CPU works out the next one, but it is never more than one picture ahead."""
    cpu_free = gpu_free = 0
    shown = []
    for _ in range(n):
        worked_out = cpu_free + cpu
        start = max(worked_out, gpu_free)
        gpu_free = start + gpu
        cpu_free = start            # the CPU hands the picture over, and only then begins the next
        shown.append(gpu_free)
    return shown


def pictures_a_second(cpu, gpu, n=2000):
    """The pace once the game is running, from the time between its later pictures (times in milliseconds)."""
    shown = frames(cpu, gpu, n)
    return 1000 * (n // 2) / (shown[-1] - shown[-1 - n // 2])


def one_word(model, own_memory, own_speed, far_speed, step=0.001):
    """Reads a model once, a thousandth of a second at a time: the part that fits comes from the card's own memory, and
    the rest from RAM. Sizes in GB, speeds in GB a second."""
    near, far, t = min(model, own_memory), max(0, model - own_memory), 0
    while near > 1e-9 or far > 1e-9:
        if near > 1e-9:
            near -= own_speed * step
        else:
            far -= far_speed * step
        t += 1
    return round(t * step, 3)


def runs_until_paid(price, before, after):
    """How many runs it takes until the cheaper run has paid back its price."""
    saved = runs = 0
    while saved < price:
        runs += 1
        saved += before - after
    return runs


if __name__ == "__main__":
    for n in (1, 80, 800):
        job = mixed(n, 1)
        print(f"{n} wristbands: the champions need {done(champions(job))} s, the eighty {done(eighty(job)[0])} s")
