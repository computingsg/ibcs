"""The movie night of Blk 15 in plain Python: the wet-weather plan, the log of past nights and the set-up of the court.

The problem set of the playground (B1.1) draws the plan as a flowchart. make_b1_01_party_data.py walks that chart with
flowchart_model.py and compares every walk with the functions here, so the picture has a second opinion.
This file states no answers of the problem set.

    python3 books/code/movie_night_model.py      runs the checks at the foot of this file
"""
import itertools

LOOKS_AT = ("17:00", "17:30", "18:00", "18:30", "19:00")   # a look at the sky every half hour
SKIES = ("dry", "rain")
DECK = 60          # the chairs that fit at the void deck
NEED = 2           # the number that the plan compares its count with
PLACES = ("court", "void deck", "put off")
PAPER_SECONDS = 10   # the committee's test for rain: a sheet of paper held out for this long
ARGUED = 35          # minutes of argument at the last movie night, from the committee's minutes


def count_after(looks, lost=False):
    """The count of the plan after these looks, kept as the plan keeps it: a dry look adds 1, and any other look sets
    the count to 0. With lost=True the second step is missing, and such a look leaves the count as it is."""
    n = 0
    for sky in looks:
        if sky == "dry":
            n = n + 1
        elif not lost:
            n = 0
    return n


def place(booked, looks, lost=False):
    """Where the film is shown: the two questions that the plan asks after the last look."""
    if count_after(looks, lost) >= NEED:
        return "court"
    return "void deck" if booked <= DECK else "put off"


def counts(looks, lost=False):
    """The count after each look, in order."""
    return [count_after(looks[:i + 1], lost) for i in range(len(looks))]


def evenings(n=len(LOOKS_AT)):
    """Every evening that n looks can make."""
    return [list(e) for e in itertools.product(SKIES, repeat=n)]


# The movie nights that the committee planned in two years: the five looks (d for dry, r for rain) and the chairs booked.
PLANNED = (
    ("ddddd", 54), ("rdddd", 66), ("drrdd", 48), ("ddrdd", 72), ("rrrdd", 40), ("ddddd", 80), ("rrddd", 58), ("dddrr", 44),
    ("ddddd", 62), ("drdrd", 75), ("rdrdd", 51), ("ddddr", 57), ("ddddd", 90), ("rrrrr", 36), ("dddrd", 64), ("drddd", 45),
    ("rrrrd", 60), ("ddddd", 68), ("ddrrr", 83), ("rdddr", 59))
YEARS = 2


def planned_nights():
    return [{"looks": [{"d": "dry", "r": "rain"}[x] for x in looks], "booked": booked} for looks, booked in PLANNED]


def log_of(nights):
    """The committee's log: a night is written down only when the film was shown at the court."""
    return [night for night in nights if place(night["booked"], night["looks"]) == "court"]


# ---------------------------------------------------------------- the set-up of the court, in parts
def alone(parts):
    """The minutes that one person needs: every part, one after another."""
    return sum(p["minutes"] for p in parts)


def ends(parts):
    """With enough hands a part starts when every part that it waits for is done. The minute at which each part ends."""
    done = {}
    for p in parts:
        assert all(w in done for w in p["after"]), "a part waits only for parts above it"
        done[p["part"]] = max([done[w] for w in p["after"]], default=0) + p["minutes"]
    return done


def ready(parts):
    """The minute at which the last part ends."""
    return max(ends(parts).values())


def halved(parts, name):
    """The same parts, with one part done in half its minutes."""
    return [dict(p, minutes=p["minutes"] / 2) if p["part"] == name else p for p in parts]


def clock(start, minutes):
    """A time of day, a number of minutes later."""
    h, m = (int(x) for x in start.split(":"))
    total = h * 60 + m + minutes
    assert total == int(total), "a whole minute"
    return f"{int(total) // 60:02d}:{int(total) % 60:02d}"


if __name__ == "__main__":
    for e in evenings():
        assert counts(e)[-1] == count_after(e) <= count_after(e, lost=True) <= len(e) and place(0, e) in PLACES
    assert len(planned_nights()) == len(PLANNED) and all(len(n["looks"]) == len(LOOKS_AT) for n in planned_nights())
    assert clock("19:00", 45) == "19:45" and clock("23:30", 30) == "24:00"
    chain = [{"part": "X", "minutes": 4, "after": []}, {"part": "Y", "minutes": 6, "after": ["X"]}, {"part": "Z", "minutes": 7, "after": []}]
    assert alone(chain) == 17 and ends(chain) == {"X": 4, "Y": 10, "Z": 7} and ready(halved(chain, "Y")) == 7
    print("movie_night_model: the checks pass")
