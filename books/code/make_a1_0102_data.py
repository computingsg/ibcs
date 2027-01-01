"""Writes typeset/gen/a1-0102.json: the two jobs, the teams and the other numbers that flat A1.1.2 prints.
Every count of a job is played by pegs.py and checked here. This file states no answers.
python3 books/code/make_a1_0102_data.py"""
import json
import pathlib

import pegs

books = pathlib.Path(__file__).resolve().parent.parent

# The teams: one champion with five steps at every whistle, forty children with one step each.
PACE, CHILDREN = 5, 40
FLAGS, BOXES, CHAIRS = 240, 24, 80
team = {"champion": (1, PACE), "forty": (CHILDREN, 1)}


def played(job):
    return {name: pegs.whistles(job, *who) for name, who in team.items()}


worked = {"flags": played(pegs.own_places(FLAGS)), "tower": played(pegs.after_the_last(BOXES))}
assert worked["flags"]["forty"] < worked["flags"]["champion"] and worked["tower"]["champion"] < worked["tower"]["forty"], \
    "each team must win one of the two jobs"
assert worked["flags"]["forty"] * CHILDREN == FLAGS and worked["flags"]["champion"] * PACE == FLAGS, "the flags come out even"
assert pegs.turns(pegs.after_the_last(BOXES), CHILDREN) == [1] * BOXES, "one child works on the tower, and the others wait"
assert CHAIRS % PACE == 0 and CHAIRS % CHILDREN == 0, "the chairs come out even"

# Question 1: the two rules for the colours give one line.
by_place = ["red" if place % 2 else "white" for place in range(1, FLAGS + 1)]
by_the_left = ["red"]
while len(by_the_left) < FLAGS:
    by_the_left.append("white" if by_the_left[-1] == "red" else "red")
assert by_place == by_the_left, "rule A and rule B must give the same line"

# Question 2: a wall that the page shows, and one that the learner finds from its whistles.
ROWS, IN_A_ROW, OTHER_WALL = 3, 8, 2
assert ROWS * IN_A_ROW == BOXES and BOXES % OTHER_WALL == 0, "both walls use all the boxes"

# Question 3: more children.
MORE = [40, 100, 240, 480]
assert MORE[0] == CHILDREN and FLAGS in MORE and MORE[-1] > FLAGS, "the last column has more children than flags"

# Question 4: score cards, and the times of a real test (source in the plan). The times stand in order of size.
TEAMS, GAMES = 8, 8
CARDS = TEAMS * GAMES
ONE_BY_ONE = pegs.whistles(pegs.after_the_last(CARDS - 1), CHILDREN)
assert pegs.turns(pegs.in_pairs(CARDS), CHILDREN)[0] <= CHILDREN, "a child for every pair of the first round"
COLUMNS = 8
assert len(pegs.turns(pegs.in_pairs(CARDS), CHILDREN)) < COLUMNS, "the table has more columns than the job needs"
TIMED = {"numbers": 8000, "times": [170, 422, 2854]}
assert TIMED["times"] == sorted(TIMED["times"]), "in order of size, so that the order says nothing"

# Question 5: a screen. 1,920 x 1,080 pixels are called 2 million.
SCREEN = {"wide": 1920, "high": 1080, "million": 2, "per_second": 60, "cores": 4000, "people_million": 6}
assert round(SCREEN["wide"] * SCREEN["high"] / 1e6) == SCREEN["million"], "about 2 million pixels"
assert SCREEN["million"] * SCREEN["per_second"] % SCREEN["people_million"] == 0, "a whole number of Singapores"

# Question 7: the flood. The rule is played on small maps, because the whole one has millions of items.
FLOOD = {"squares": 300000, "hours": 1}
for wide, high, minutes in ((3, 2, 4), (6, 5, 7), (1, 1, 5), (9, 4, 10)):
    job = pegs.flood(wide, high, minutes)
    assert len(pegs.turns(job, wide * high)) == len(pegs.turns(job, 1000)) == minutes, "no number of cores does better"
TEST = {"squares": 297746, "cores": 8, "cpu_seconds": 4567, "gpu_seconds": 726}
TEST |= {"cpu_minutes": round(TEST["cpu_seconds"] / 60), "gpu_minutes": round(TEST["gpu_seconds"] / 60)}

data = {
    "note": "Made by code/make_a1_0102_data.py. Do not edit by hand. No answers are kept here.",
    "flags": FLAGS, "boxes": BOXES, "pace": PACE, "children": CHILDREN, "worked": worked, "chairs": CHAIRS,
    "wall": {"rows": ROWS, "in_a_row": IN_A_ROW}, "other_wall": OTHER_WALL,
    "more": MORE, "cards": {"teams": TEAMS, "games": GAMES, "count": CARDS, "one_by_one": ONE_BY_ONE, "columns": COLUMNS},
    "timed": TIMED, "screen": SCREEN, "scrambles": 600000, "flood": FLOOD, "test": TEST,
}
(books / "typeset" / "gen" / "a1-0102.json").write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
print("typeset/gen/a1-0102.json")
