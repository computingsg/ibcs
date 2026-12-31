"""Writes typeset/gen/b1-0102.json: the scenario of flat B1.1.2, the four big ideas of computational thinking.
The numbers that the pages print in a question's text are worked out by moving_model.py and checked here.
This file states no answers.   python3 books/code/make_b1_0102_data.py"""
import json
import pathlib

import moving_model as model

books = pathlib.Path(__file__).resolve().parent.parent

# The worked example: boxes that are all alike.
BOXES, A_TRIP, MINUTES = 40, 8, 5
TURN = {"boxes": 52, "a_trip": 6}

# Question 1: the same four times, once in a row and once side by side.
IN_A_ROW = [("load", 50), ("drive", 30), ("unload", 40), ("return", 20)]
SIDE_BY_SIDE = [("kitchen", 50), ("living room", 30), ("bedroom", 40), ("storeroom", 20)]

# Question 2: nine jobs and three lists. The gecko has put one job on two lists and one on none.
JOBS = ["collect the keys", "hire the movers", "pack the kitchen", "pack the bedrooms", "label every box",
        "clean the new flat", "carry the boxes up", "set up the beds", "return the old keys"]
LISTS = [("The parents", ["hire the movers", "pack the kitchen", "label every box", "return the old keys"]),
         ("The cousins", ["pack the bedrooms", "label every box", "clean the new flat", "set up the beds"]),
         ("The movers", ["carry the boxes up"])]

# Question 3: six remarks about the same boxes.
REMARKS = ["“You pack, we carry, Grandma unpacks.”",
           "“Every trip is the same: load, up, unload, down.”",
           "“For the lift, a box is a weight. I do not care what is inside.”",
           "“Heaviest first. If a box does not fit, it waits for the next trip.”",
           "“This is just like filling the shelves at the shop.”",
           "“On my plan, the flat is four rectangles and a door.”"]

# Question 4: six parts of the move, and the parts that each one waits for.
PARTS = [("A", "pack the kitchen", 60, []), ("B", "pack the bedrooms", 90, []), ("C", "collect the keys", 30, []),
         ("D", "clean the new flat", 50, ["C"]), ("E", "carry down and drive", 70, ["A", "B"]),
         ("F", "carry up", 80, ["D", "E"])]

# Questions 5 and 6: the trolley's plate, and a row of boxes that are not alike.
PLATE, ROW, FRIDGE, SHOWN = 120, [30, 50, 40, 60, 20, 70, 30, 40], 150, 2

# Question 7: the lift from inside (width, depth, height), and two things of one length.
LIFT, LENGTH = (1.6, 1.35, 2.2), 2.4
ROD, SOFA = (2.4, 0.03, 0.03), (2.4, 0.95, 0.85)

# Question 8: the block as a grid, and the flat of the new household.
FLOORS, UNITS, HOME = 12, 8, (10, 7)

# Question 10: the numbers that Grandma gives when she is asked.
RICE = {"cups": 2, "washes": 3, "water_for_a_cup": "1½", "minutes": 12}

# Question 11: the gotong royong.
DAY = {"sign_ups": 120, "team": 6, "void_decks": 4, "years": 3}

minutes = dict((name, m) for name, m in IN_A_ROW)
assert sum(m for _, m in IN_A_ROW) == sum(m for _, m in SIDE_BY_SIDE), "question 1: the two jobs take the same minutes"
assert sorted(m for _, m in IN_A_ROW) == sorted(m for _, m in SIDE_BY_SIDE), "question 1: the same four times in both jobs"
listed = [job for _, jobs in LISTS for job in jobs]
twice = [job for job in JOBS if listed.count(job) == 2]
nowhere = [job for job in JOBS if job not in listed]
assert len(JOBS) == 9 and len(twice) == 1 and len(nowhere) == 1 and set(listed) <= set(JOBS), "question 2: one job twice, one nowhere"
parts = {letter: m for letter, _, m, _ in PARTS}
waits = {letter: w for letter, _, _, w in PARTS}
assert len(model.longest_chain(parts, waits)) == 3 and model.together(parts, waits) < model.alone(parts), "question 4: a chain of three"
assert model.together(model.halved(parts, "A"), waits) == model.together(parts, waits), "question 4: halving A saves nothing"
saved = model.together(parts, waits) - model.together(model.halved(parts, "B"), waits)
assert 0 < saved < parts["B"] // 2, "question 4: halving B saves less than half of B"
records, sent = model.as_they_come(ROW, PLATE)
assert len(ROW) == A_TRIP and model.trips(len(ROW), A_TRIP) == 1, "question 5: eight boxes, one trip by the rule for boxes that are alike"
assert any(r["before"] + r["box"] == PLATE for r in records), "question 5: one box brings the load to the plate exactly"
assert sent > len(model.fewest(ROW, PLATE)) == model.at_least(ROW, PLATE) == 3, "question 6: three trips can do, and fewer cannot"
assert FRIDGE > PLATE and max(ROW) <= PLATE, "question 5: only the fridge is heavier than the plate"
line = model.longest_line(LIFT)
assert not model.by_height(LENGTH, LIFT) and model.by_longest_line(LENGTH, LIFT), "question 7: the two models disagree"
assert model.sticks_out(ROD, LIFT) < -0.05, "question 7: the rod rides"
assert model.sticks_out(SOFA, LIFT) > 0.05, "question 7: the sofa does not go in, however it is turned"
assert ROD[0] == SOFA[0] == LENGTH
assert len(model.neighbours(*HOME, FLOORS, UNITS)) == 4, "question 8: the household has four such neighbours"
assert DAY["sign_ups"] % DAY["team"] == 0

data = {
    "home": model.door(*HOME), "home_floor": HOME[0], "home_unit": HOME[1], "floors": FLOORS, "units": UNITS,
    "flats": FLOORS * UNITS,
    "worked": {"boxes": BOXES, "a_trip": A_TRIP, "minutes": MINUTES, "trips": model.trips(BOXES, A_TRIP),
               "time": model.trips(BOXES, A_TRIP) * MINUTES},
    "turn": TURN,
    "q1": {"row": [{"part": p, "minutes": m} for p, m in IN_A_ROW], "side": [{"part": p, "minutes": m} for p, m in SIDE_BY_SIDE],
           "people": len(IN_A_ROW)},
    "q2": {"jobs": JOBS, "lists": [{"who": who, "jobs": jobs} for who, jobs in LISTS]},
    "q3": REMARKS,
    "q4": [{"letter": letter, "part": name, "minutes": m, "waits": w} for letter, name, m, w in PARTS],
    "q5": {"plate": PLATE, "row": ROW, "fridge": FRIDGE,
           "shown": [{"box": r["box"], "before": r["before"], "fits": "yes" if r["fits"] else "no", "sent": r["sent"], "after": r["after"]}
                     for r in records[:SHOWN]]},
    "q7": {"wide": f"{LIFT[0]:g}", "deep": f"{LIFT[1]:g}", "high": f"{LIFT[2]:g}", "line": f"{line:.2f}", "length": f"{LENGTH:g}"},
    "q10": RICE,
    "q11": DAY,
}
out = books / "typeset" / "gen" / "b1-0102.json"
out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
print(f"Wrote typeset/gen/b1-0102.json: {len(PARTS)} parts, {len(ROW)} boxes, {FLOORS * UNITS} flats.")
