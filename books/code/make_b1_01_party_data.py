"""Writes typeset/gen/b1-01-party.json for the block party of Blk B1, floor 01: the mixed review of the floor.

The wet-weather plan of the movie night is a flowchart, and the chart is data in this file. flowchart_model.py walks
that data, the pages draw the same data with typeset/flowchart.typ, and movie_night_model.py gives every walk a second
opinion in plain Python. This file holds the chart, the evenings and the parts that the two pages print, takes the
planned nights from movie_night_model.py, and checks that each question has the properties that its page promises.
This file states no answers. They are worked out and checked by a separate file that is kept out of this repository.

    python3 books/code/make_b1_01_party_data.py

A box is [column, row, kind, text]. A column is in centimetres from the main line, a row counts from the top.
An arrow is [from, to, label] and, when it turns, a way: "via" lists the corners as [column, row], and "join" is a
point where the arrow ends on another line. Half rows are the gaps between the rows.
"""
import copy
import json
import pathlib

import flowchart_model as model
import movie_night_model as night

here = pathlib.Path(__file__).parent
out_file = here.parent / "typeset" / "gen" / "b1-01-party.json"

# ---------------------------------------------------------------- the wet-weather plan
PLAN = {
    "alt": "A flowchart. It takes the number of chairs booked and sets dry to 0. While a look is left it takes the look: a dry look adds 1 to dry, and any other look sets dry to 0. After the looks it asks two questions and writes one of three places: court, void deck or put off.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "io", "INPUT booked"],
        "3": [0, 2, "box", "dry ← 0"],
        "4": [0, 3, "ask", "a look is left ?"],
        "5": [0, 4, "io", "INPUT sky"],
        "6": [0, 5, "ask", "sky = \"dry\" ?"],
        "7": [0, 6, "box", "dry ← dry + 1"],
        "8": [3.2, 6, "box", "dry ← 0"],
        "9": [0, 8, "ask", f"dry ≥ {night.NEED} ?"],
        "10": [4.1, 8, "io", "OUTPUT \"court\""],
        "11": [0, 9, "ask", f"booked ≤ {night.DECK} ?"],
        "12": [4.1, 9, "io", "OUTPUT \"void deck\""],
        "13": [0, 10, "io", "OUTPUT \"put off\""],
        "14": [0, 11, "end", "END"],
    },
    "e": [
        ["1", "2", ""], ["2", "3", ""], ["3", "4", ""], ["4", "5", "yes"],
        ["4", "9", "no", {"via": [[5.2, 3], [5.2, 7.5], [0, 7.5]]}],
        ["5", "6", ""], ["6", "7", "yes"], ["6", "8", "no", {"via": [[3.2, 5]]}],
        ["7", "4", "", {"via": [[0, 6.5], [-2.2, 6.5], [-2.2, 2.5]], "join": [0, 2.5]}],
        ["8", "4", "", {"via": [[3.2, 6.5]], "join": [0, 6.5]}],
        ["9", "10", "yes"], ["9", "11", "no"], ["10", "14", "", {"via": [[6.4, 8], [6.4, 11]]}],
        ["11", "12", "yes"], ["11", "13", "no"], ["12", "14", "", {"join": [6.4, 9]}], ["13", "14", ""],
    ],
    "run": {"4": "MORE() ?"},
    "gap": {"2": 4.8, "6": 3.6, "7": 3.6},
}
NAMES = ["booked", "sky", "dry"]
LOOP, RESET = "4", "8"          # the box where a pass begins, and the box that the gecko's copy has lost


def walk(booked, looks, chart=PLAN):
    r = model.run(chart, [booked] + list(looks))
    assert r["ended"] and len(r["outputs"]) == 1 and not r["left"], (booked, looks)
    return r


def without(chart, box, back_to):
    """The gecko's copy: one box is gone, and the arrow that led to it goes straight to where that box led."""
    c = copy.deepcopy(chart)
    into = [e for e in c["e"] if e[1] == box]
    assert len(into) == 1 and [e[1] for e in c["e"] if e[0] == box] == [back_to]
    del c["n"][box]
    c["e"] = [e for e in c["e"] if box not in (e[0], e[1])]
    c["e"].append([into[0][0], back_to, into[0][2], {"join": [0, 6.5]}])
    return c


COPY = without(PLAN, RESET, LOOP)
model.check(PLAN)
model.check(COPY)
assert set(PLAN["n"]) == {str(i) for i in range(1, 15)}, "the page names the boxes 1 to 14"
assert [PLAN["n"][b][3] for b in ("10", "12", "13")] == [f'OUTPUT "{p}"' for p in night.PLACES]

# Every evening that five looks can make, with few chairs and with many: the chart and the plain Python agree on the
# place and on the count after every look. So do the copy and the plain Python with its second step missing.
for evening in night.evenings():
    for booked in (0, 1, night.DECK - 1, night.DECK, night.DECK + 1, 150):
        for chart, lost in ((PLAN, False), (COPY, True)):
            r = walk(booked, evening, chart)
            assert r["outputs"] == [night.place(booked, evening, lost)], (booked, evening)
            rows = model.table(r, LOOP, NAMES)
            assert [row["dry"] for row in rows] == [0] + night.counts(evening, lost) and all(row["booked"] == booked for row in rows)
            assert model.visits(r)[LOOP] == len(evening) + 1

# ---------------------------------------------------------------- what the questions give. No answers here.
Q1 = {"booked": 48, "looks": ["dry", "rain", "rain", "dry", "dry"]}
Q2 = {"booked": 72, "looks": ["dry", "dry", "dry", "rain", "rain"], "lost": RESET, "from": "6", "to": LOOP,
      "tests": [["rain", "rain", "dry", "dry", "dry"], ["rain", "rain", "rain", "rain", "rain"]]}
Q5 = {"booked": night.DECK, "looks": ["rain", "dry", "dry", "rain", "dry"]}
for q in (Q1, Q2, Q5):
    assert len(q["looks"]) == len(night.LOOKS_AT) and set(q["looks"]) <= set(night.SKIES)
# question 2 promises: on its evening the copy and the chart write different places, and on its two tests the same place
assert walk(Q2["booked"], Q2["looks"])["outputs"] != walk(Q2["booked"], Q2["looks"], COPY)["outputs"]
for test in Q2["tests"]:
    assert walk(Q2["booked"], test)["outputs"] == walk(Q2["booked"], test, COPY)["outputs"]
# no two questions trace the same evening, and the three evenings of the questions end in three different places
assert len({tuple(q["looks"]) for q in (Q1, Q2, Q5)} | {tuple(t) for t in Q2["tests"]}) == 5
assert {walk(q["booked"], q["looks"])["outputs"][0] for q in (Q1, Q2, Q5)} == set(night.PLACES)

# Question 3: the nights that the committee planned in two years are in movie_night_model.py. A night is written in the
# log only when the film was shown at the court.
NIGHTS = night.planned_nights()
LOG = night.log_of(NIGHTS)
assert all(walk(n["booked"], n["looks"])["outputs"] == [night.place(n["booked"], n["looks"])] for n in NIGHTS)
assert all(n["looks"][-1] == "dry" for n in LOG), "the page says: every night in the log was dry at the last look"
assert 0 < len(LOG) < len(NIGHTS) and {night.place(n["booked"], n["looks"]) for n in NIGHTS} == set(night.PLACES)
Q3 = {"planned": len(NIGHTS), "kept": len(LOG), "years": night.YEARS, "last_look": night.LOOKS_AT[-1]}

# Question 4: the set-up of the court after the decision. A part waits for the parts named after it.
PARTS = [
    {"part": "P", "job": "carry the chairs from the store", "minutes": 20, "after": []},
    {"part": "Q", "job": "set out the chairs in rows", "minutes": 15, "after": ["P"]},
    {"part": "R", "job": "put up the screen", "minutes": 5, "after": []},
    {"part": "S", "job": "set up projector and sound", "minutes": 25, "after": ["R"]},
    {"part": "T", "job": "lay the mats for the children", "minutes": 5, "after": ["Q"]},
]
Q4 = {"start": night.LOOKS_AT[-1], "by": "19:30", "parts": PARTS, "member": "S"}
# the parts are not named A to D: those letters are the lines of the card
assert not {p["part"] for p in PARTS} & set("ABCD")
GOAL = 30                                   # minutes from the decision to the film
assert night.clock(Q4["start"], GOAL) == Q4["by"] and all(p["minutes"] % 5 == 0 for p in PARTS)
assert [p["part"] for p in PARTS if p["minutes"] == max(q["minutes"] for q in PARTS)] == [Q4["member"]], "the page calls it the longest part"
# the page promises: as planned the goal is missed, one part alone can be halved to meet it, and the member's part is not that part
assert night.ready(PARTS) > GOAL and night.alone(PARTS) > night.ready(PARTS)
assert sum(night.ready(night.halved(PARTS, p["part"])) <= GOAL for p in PARTS) == 1
assert night.ready(night.halved(PARTS, Q4["member"])) == night.ready(PARTS)

out = {
    "chart": PLAN, "names": NAMES, "looks_at": list(night.LOOKS_AT), "deck": night.DECK, "film": "19:30",
    "paper_seconds": night.PAPER_SECONDS, "argued": night.ARGUED,
    "q1": Q1, "q2": Q2, "q3": Q3, "q4": Q4, "q5": Q5,
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(f"Wrote {out_file.relative_to(here.parent)}: a chart of {len(PLAN['n'])} boxes walked on {len(night.evenings())} evenings and checked against plain Python, {len(NIGHTS)} planned nights, {len(PARTS)} parts.")
