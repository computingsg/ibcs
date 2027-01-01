"""The telematch, sent live: one camera, one laptop in the tent, one line to the internet, and a rented page.
The model of the block party of floor A1.1. The committee's numbers are invented, in the range of a real live film.

The functions count things one by one where they can, so that a formula on a page is checked against a count:

  frame_bits()                 the bits of one raw frame
  blocks()                     the blocks that one frame is cut into, cut out one after the other
  cores_that_keep_up()         the smallest number of small cores that finish a frame before the next one comes
  through_the_line(bits)       how many whole frames of that size leave the tent in a minute
  film_bytes()                 the size of the film that the laptop keeps
  finish_times(steps, n, overlap)   the moment at which each of n frames leaves the last step
  per_second(steps, overlap)   frames in a second once the work is under way
  one_frame(steps)             the time of one frame that never waits

A page takes its numbers from them, and this file states no answer.
"""
from fractions import Fraction

WIDTH, HEIGHT, BITS_A_PIXEL = 1920, 1080, 24
FRAMES_A_SECOND, HOURS = 25, 4
SENT_BITS_A_SECOND = 4_000_000      # the film after compression
LINE_BITS_A_SECOND = 20_000_000     # what the line from the tent carries
RESIDENTS, NEXT_YEAR = 300, 3000
BLOCK, CORE_MS_A_BLOCK = 8, 1       # a block is 8 by 8 pixels, and a small core needs 1 ms for it
FRAME_MS = 1000 // FRAMES_A_SECOND  # a new frame comes every 40 ms

# the three steps of a frame in the laptop, in ms. On the GPU a frame is copied there and back, and worked on
STEPS = {'cpu': {'in': 15, 'squeeze': 50, 'send': 15}, 'gpu': {'in': 15, 'squeeze': 20, 'send': 15}}
COPY_MS, WORK_MS = 12, 8


def frame_bits():
    return WIDTH * HEIGHT * BITS_A_PIXEL


def blocks():
    assert WIDTH % BLOCK == 0 and HEIGHT % BLOCK == 0
    return sum(1 for y in range(0, HEIGHT, BLOCK) for x in range(0, WIDTH, BLOCK))


def frame_ms_with(cores):
    """Every core takes the next block as soon as it is free, and no block waits for another."""
    left, ms = blocks(), 0
    while left > 0:
        left, ms = left - cores, ms + CORE_MS_A_BLOCK
    return ms


def cores_that_keep_up():
    low, high = 1, blocks()
    while low < high:
        mid = (low + high) // 2
        if frame_ms_with(mid) <= FRAME_MS:
            high = mid
        else:
            low = mid + 1
    return low


def through_the_line(bits, seconds=60):
    return LINE_BITS_A_SECOND * seconds // bits


def film_bytes():
    return SENT_BITS_A_SECOND * HOURS * 3600 // 8


def finish_times(steps, n, overlap):
    """Frames are always at hand, so the laptop never waits for the camera. Each step holds one frame at a time.
    With overlap, a frame moves on as soon as the next step is free, and blocks its own step until then."""
    times, leaves = list(steps.values()), []
    free = [0] * len(times)         # when each step can take the next frame
    for _ in range(n):
        now = free[0] if overlap or not leaves else leaves[-1]
        for k, ms in enumerate(times):
            done = now + ms
            out = max(done, free[k + 1]) if overlap and k + 1 < len(times) else done
            free[k] = out
            now = out
        leaves.append(now)
    return leaves


def per_second(steps, overlap, n=60):
    t = finish_times(steps, n, overlap)
    return Fraction(1000 * (n - 1 - n // 2), t[-1] - t[n // 2])


def one_frame(steps):
    return finish_times(steps, 1, True)[0]


if __name__ == '__main__':
    print('raw frame', frame_bits(), 'bits; raw film', frame_bits() * FRAMES_A_SECOND, 'bits a second')
    for who, steps in STEPS.items():
        print(who, [str(per_second(steps, o)) for o in (False, True)], one_frame(steps))
