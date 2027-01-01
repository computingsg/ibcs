# A model of secondary storage for flat A1.1.7: the ring and the row of the telematch, and what a job costs
# on a real device in time, in pieces to buy, in money and in wear.
# Every sum uses whole numbers and fractions, so nothing is rounded. make_a1_0107_data.py checks the pages against it.
from fractions import Fraction
from math import ceil

SIZE = 8                            # players in the ring


def at_the_gate(whistle, size=SIZE):
    """The ring moves on by one player at every whistle. Player 1 is at the gate at whistle 1."""
    return (whistle - 1) % size + 1


def ring(players, size=SIZE):
    """`players` holds who has the first letter, the second and so on. The reader at the gate must read them in
    that order. Gives the whistle at which each letter is read."""
    whistle, read_at = 0, []
    for player in players:
        whistle += 1
        while at_the_gate(whistle, size) != player:
            whistle += 1
        read_at.append(whistle)
    return read_at


def row(players):
    """The same players stand still, and the reader points at any one of them at each whistle."""
    return [i + 1 for i in range(len(players))]


def seconds(megabytes, places, wait, speed):
    """A job on a real device: one wait for each place that it must go to, then the data at `speed` MB a second.
    Gives the waiting, the reading and their sum."""
    waiting, reading = places * Fraction(wait), Fraction(megabytes, speed)
    return waiting, reading, waiting + reading


def how_many(gigabytes, room):
    """Devices are sold whole."""
    return ceil(Fraction(gigabytes) / Fraction(room))


def minutes(gigabytes, speed):
    """Time to copy, with 1 GB = 1,000 MB and no time lost between two devices."""
    return Fraction(gigabytes * 1000, speed * 60)


def wear(card, per_hour, writes, hours_a_day):
    """A card that is filled again and again. Gives the hours to fill it once, the hours until every part of it has
    been written `writes` times, and the days that this takes."""
    full = Fraction(card, per_hour)
    return full, full * writes, full * writes / hours_a_day


if __name__ == '__main__':
    assert [at_the_gate(w) for w in (1, 8, 9, 16, 17)] == [1, 8, 1, 8, 1]
    assert ring([1]) == [1] and ring([1, 1]) == [1, 9] and ring([2, 1]) == [2, 9]
    assert row([5, 5]) == [1, 2]
    assert seconds(100, 2, Fraction(1, 2), 50) == (1, 2, 3)
    assert how_many(10, 10) == 1 and how_many(11, 10) == 2 and how_many(1, Fraction(7, 10)) == 2
    assert minutes(6, 100) == 1 and wear(100, 10, 5, 25) == (10, 50, 2)
    print('film_store.py: the model agrees with its own checks')
