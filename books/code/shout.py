"""Shout it shorter: the two rounds of one game at the estate's telematch (flat A1.1.8, compression).

A caller sees something at one end of the noisy hard court, and the far team must set out the same thing at the other
end. One shout is one letter or one digit, so a shorter call wins.
  Round 1, the caps: a row of players in team caps, called as runs (run-length encoding). Every cap must be right.
  Round 2, the rope: an even number of players hold up one rope, each at a mark from 0 to 9. The marks are taken in
  pairs and called as averages and steps (transform coding, by hand). Small steps are not called, so the rope of the far
  team is only near enough.
The pages of the flat take their numbers from these functions. This file states no answers.
"""
import re

MOST = 9                       # a count is one digit, so that the far team always reads a digit and then a letter


def runs(row, most=MOST):
    """The runs of a row, as (count, value). A run that is longer than `most` needs more than one pair."""
    out = []
    for value in row:
        if out and out[-1][1] == value and out[-1][0] < most:
            out[-1] = (out[-1][0] + 1, value)
        else:
            out.append((1, value))
    return out


def call(row, most=MOST):
    """The call of a row of caps: RRRRWWWWWBBB is 4R5W3B."""
    return ''.join(f'{count}{value}' for count, value in runs(row, most))


def set_out(text):
    """What the far team sets out from a call: 4R5W3B is RRRRWWWWWBBB."""
    assert re.fullmatch(r'([1-9][A-Z])+', text), f'the call {text} is not a digit and a letter, again and again'
    return ''.join(int(count) * cap for count, cap in re.findall(r'([1-9])([A-Z])', text))


def shouts(text):
    """What a call costs: one shout for each letter or digit."""
    return len(text.replace(' ', ''))


def cost(row, count_costs=1, value_costs=1, most=MOST):
    """What a row costs one by one, and as runs, when a count and a value have a price of their own: (one by one, as runs)."""
    return len(row) * value_costs, len(runs(row, most)) * (count_costs + value_costs)


def pairs(marks):
    """The marks in pairs, as (average, step). The first hand is `step` above the average, and the second as far below it."""
    assert len(marks) % 2 == 0
    out = []
    for first, second in zip(marks[::2], marks[1::2]):
        assert (first + second) % 2 == 0, f'the pair {first} {second} has no whole average'
        average = (first + second) // 2
        out.append((average, first - average))
    return out


def rope_call(marks, keep):
    """Calls a rope. `keep` is the smallest step that is called, or None when no step is called. A step of 0 is never called.
    Gives the averages, the steps that are called as (pair, step), the shouts, the rope of the far team, and the most that
    any hand of the far team is off."""
    both = pairs(marks)
    steps = [(i + 1, step) for i, (_, step) in enumerate(both) if keep is not None and step != 0 and abs(step) >= keep]
    numbers = [average for average, _ in both] + [n for pair in steps for n in pair]
    assert all(0 <= n <= 9 for n in numbers), 'a number of two digits, or below 0, takes more than one shout'
    far = far_rope([average for average, _ in both], steps)
    return dict(averages=[average for average, _ in both], steps=[step for _, step in both], called=steps, shouts=len(numbers),
                far=far, off=max(abs(a - b) for a, b in zip(marks, far)))


def far_rope(averages, steps):
    """The marks that the far team holds, from the averages and the steps that it hears."""
    heard = dict(steps)
    return [mark for i, average in enumerate(averages) for mark in (average + heard.get(i + 1, 0), average - heard.get(i + 1, 0))]


def ropes_with_call(average, keep, top=9):
    """Every pair of marks from 0 to `top` that is called as this average with no step."""
    return [(a, b) for a in range(top + 1) for b in range(top + 1) if a + b == 2 * average and abs(a - average) < keep]


def files_of(bits):
    """How many different files have this many bits."""
    return len([f'{n:0{bits}b}' for n in range(2 ** bits)])


if __name__ == '__main__':
    row = 'RRRRWWWWWBBB'
    print(row, '->', call(row), shouts(row), '->', shouts(call(row)), set_out(call(row)) == row)
    print(rope_call([9, 7, 8, 2, 3, 1, 2, 2], keep=2))
