"""Writes typeset/gen/a1-0103.json: the two teams, their jobs and the other numbers that flat A1.1.3 prints.
Every time is played by teams.py and checked here. This file states no answers.
python3 books/code/make_a1_0103_data.py"""
import json
import pathlib

import teams
from teams import champions, done, eighty, mixed, pictures_a_second, raisins, stamped_by

books = pathlib.Path(__file__).resolve().parent.parent


def both(n, kinds=1, briefing=teams.BRIEFING):
    """Seconds of each team for n wristbands."""
    job = mixed(n, kinds)
    return {"champions": done(champions(job)), "eighty": done(eighty(job, briefing)[0])}


# The worked example: one wristband, the number at which the teams tie, and a job of thousands.
TIE, LARGE, TURN = 320, 4000, 1600
worked = {str(n): both(n) for n in (1, TIE, LARGE)}
assert worked["1"]["champions"] < worked["1"]["eighty"], "for one stamp, a champion is faster"
assert worked[str(TIE)]["champions"] == worked[str(TIE)]["eighty"], "the teams tie"
assert worked[str(LARGE)]["eighty"] < worked[str(LARGE)]["champions"] / 3, "for thousands, the eighty are far ahead"
assert all(both(n)["champions"] < both(n)["eighty"] for n in range(1, TIE - 3)), "below the tie the champions lead"
assert all(both(n)["eighty"] < both(n)["champions"] for n in range(TIE + 21, 6000, 7)), "a little above it the eighty always lead"

PACE = {"champions": teams.CHAMPIONS // teams.SECONDS_EACH, "eighty": teams.CHILDREN // teams.SECONDS_A_WHISTLE}
assert PACE["eighty"] > PACE["champions"], "slow hands, and still more stamps in a second"

# The chart: stamps done against seconds. The line of the champions is straight, and the eighty go up in stairs.
UNTIL, TOP = 120, 960
job = mixed(LARGE, 1)
first, second = champions(job), eighty(job)[0]
chart = {"until": UNTIL, "top": TOP,
         "line": [stamped_by(first, 0), stamped_by(first, UNTIL)],
         "stairs": [[t, stamped_by(second, t)] for t in range(UNTIL + 1) if stamped_by(second, t) > stamped_by(second, t - 1)]}
assert [t for t in range(1, UNTIL) if stamped_by(first, t) == stamped_by(second, t)] == [worked[str(TIE)]["eighty"]], "the lines meet once"
assert chart["stairs"][-1] == [UNTIL, TOP], "the stairs end in the corner of the chart"

# Question 2: nobody has to brief the eighty.
NO_BRIEFING = [4, 20, 80, LARGE]
quick = [both(n, briefing=0) for n in NO_BRIEFING]
assert quick[0]["champions"] < quick[0]["eighty"] and quick[2]["eighty"] < quick[2]["champions"], "the tie moves to a small number"

# Question 3: kinds of stamp, in equal numbers.
JOB, KINDS = 800, [1, 2, 4]
kinds = [both(JOB, k) for k in KINDS]
assert len({k["champions"] for k in kinds}) == 1, "the champions do not mind the kinds"
assert kinds[1]["eighty"] < kinds[1]["champions"] < both(JOB, 3)["eighty"] < kinds[2]["eighty"], "the winner changes inside the table"
for k in KINDS:
    assert len(set(eighty(mixed(JOB, k))[1])) == 1, "the same number of children wait at every whistle"
PICTURE = ["star", "heart", "star", "star", "heart", "heart", "star", "heart"]
assert PICTURE.count("star") == PICTURE.count("heart"), "the picture shows equal numbers"

# Question 4: raisins. A champion eats one a second, and a child eats one in ten seconds.
EACH = {"champion": 1, "child_seconds": 10}
A_SECOND = {"champions": teams.CHAMPIONS * EACH["champion"], "eighty": teams.CHILDREN // EACH["child_seconds"]}
MIDDLE = 640
eaten = {n: {who: raisins(both(n)[who], A_SECOND[who]) for who in A_SECOND} for n in (MIDDLE, LARGE)}
assert A_SECOND["eighty"] > A_SECOND["champions"], "the eighty eat more in a second"
assert both(MIDDLE)["eighty"] < both(MIDDLE)["champions"] and eaten[MIDDLE]["champions"] < eaten[MIDDLE]["eighty"], \
    "for the smaller job, the faster team eats more"
assert eaten[LARGE]["eighty"] < eaten[LARGE]["champions"], "for the large job, the faster team eats less"

# Question 6: two games on one computer, in milliseconds for one picture, and one new part that is twice as fast.
GAMES = {"city": {"people": 10000, "cpu": 25, "gpu": 10}, "race": {"cpu": 5, "gpu": 20}}
now = {g: pictures_a_second(v["cpu"], v["gpu"]) for g, v in GAMES.items()}
new_cpu = {g: pictures_a_second(v["cpu"] / 2, v["gpu"]) for g, v in GAMES.items()}
new_gpu = {g: pictures_a_second(v["cpu"], v["gpu"] / 2) for g, v in GAMES.items()}
assert all(float(x).is_integer() for d in (now, new_cpu, new_gpu) for x in d.values()), "whole numbers of pictures"
assert new_cpu["city"] > now["city"] and new_gpu["race"] > now["race"], "each new part helps one of the games"
assert sum(d[g] > now[g] for d in (new_cpu, new_gpu) for g in GAMES) == 2, "and it does nothing for the other"

# Question 7: a chat program whose model does not fit on every card. Sizes in GB, speeds in GB a second. The cards are invented.
MODEL, OWN_SPEED, FAR_SPEED = 12, 400, 20
CARDS = {"A": {"cores": 6000, "memory": 8}, "B": {"cores": 4000, "memory": 16}}
word = {k: teams.one_word(MODEL, v["memory"], OWN_SPEED, FAR_SPEED) for k, v in CARDS.items()}
assert CARDS["A"]["memory"] < MODEL < CARDS["B"]["memory"], "the model fits on one of the two cards"
assert CARDS["A"]["cores"] > CARDS["B"]["cores"] and word["A"] > 5 * word["B"], "the card with more cores is much slower"

# Door 5: three weeks of a programmer against a cheaper run. Door 9: what the engineers measured (source in the plan).
REWRITE = {"weeks": 3, "a_week": 2000, "before": 9, "after": 1}
assert REWRITE["weeks"] * REWRITE["a_week"] % (REWRITE["before"] - REWRITE["after"]) == 0, "a whole number of runs"
MEASURED = {"programs": 14, "average": 2.5, "claimed": [10, 1000], "year": 2010}

# Letter B2.4.1: one program of order n squared on both.
SQUARE = {"cpu": 1, "gpu": 0.01, "times": 10}

data = {
    "note": "Made by code/make_a1_0103_data.py. Do not edit by hand. No answers are kept here.",
    "champions": teams.CHAMPIONS, "children": teams.CHILDREN, "whistle": teams.SECONDS_A_WHISTLE, "briefing": teams.BRIEFING,
    "pace": PACE, "worked": worked, "tie": TIE, "large": LARGE, "turn": TURN,
    "rounds": {str(n): (worked[str(n)]["eighty"] - teams.BRIEFING) // teams.SECONDS_A_WHISTLE for n in (1, TIE, LARGE)},
    "chart": chart,
    "no_briefing": {"wristbands": NO_BRIEFING, "champions": [q["champions"] for q in quick]},
    "kinds": {"wristbands": JOB, "columns": KINDS, "champions": kinds[0]["champions"], "eighty": kinds[0]["eighty"],
              "waiting": eighty(mixed(JOB, 1))[1][0], "picture": PICTURE},
    "raisins": {"each": EACH, "a_second": A_SECOND, "jobs": [MIDDLE, LARGE], "seconds": [both(MIDDLE), both(LARGE)],
                "given": eaten[MIDDLE]["champions"]},
    "games": GAMES, "pictures": {g: int(v) for g, v in now.items()},
    "model": {"gb": MODEL, "own": OWN_SPEED, "far": FAR_SPEED, "cards": CARDS},
    "rewrite": REWRITE, "measured": MEASURED, "square": SQUARE,
}
(books / "typeset" / "gen" / "a1-0103.json").write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
print("typeset/gen/a1-0103.json")
