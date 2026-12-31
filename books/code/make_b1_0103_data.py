"""Writes typeset/gen/b1-0103.json: the scenario of flat B1.1.3, computational thinking in action.
The numbers that the pages print in a question's text are worked out by report_page_model.py and checked here.
This file states no answers.   python3 books/code/make_b1_0103_data.py"""
import json
import pathlib

import report_page_model as model

books = pathlib.Path(__file__).resolve().parent.parent

# The page that the students build, and the card of flat B1.1.1 that it must obey.
SCREENS = ["Report", "List", "Chart"]
LIST_AT, TROLLEYS, COUNT_HIGH = "06:00", 60, 40
FIRST_MORNING = 23                                   # reports behind the first list of eight lines
REPORTS_2021 = 6559                                  # reports of abandoned trolleys in a government app, 2021

# Question 2: the first table. Residents typed the street, and gave a phone number. Phones are masked.
FIRST_TABLE = [("B1", "Jalan Dua", 5, "2027-01-11", "18:20", "9XXX XX21"),
               ("B2", "Jln Dua", 2, "2027-01-11", "19:05", "8XXX XX07"),
               ("A3", "Jalan Satu", 4, "2027-01-11", "20:40", "9XXX XX58"),
               ("B1", "jalan dua", 5, "2027-01-11", "21:30", "9XXX XX33"),
               ("B4", "Jln. Dua", 2, "2027-01-12", "05:45", "8XXX XX90"),
               ("B1", "Jalan Dua", 6, "2027-01-12", "05:50", "9XXX XX21")]

RENAMED = 200                                        # question 2: reports from one street, when the street is renamed

# Question 3: the reports of two blocks before one list, in the order in which they came, and what the driver found.
NIGHT = [{"block": "B1", "reports": [5, 5, 6], "found": 6}, {"block": "A3", "reports": [4, 4, 1], "found": 1}]
FOUND_AT = "06:10"
STALE = {"block": "B3", "count": 7, "hours": 36}

# Question 4: the gate, and a log of one evening. Ticket P4T8 is a script.
MOST, WINDOW_MINUTES = 3, 10
LOG = [("22:14:05", "K7Q2", "B1", 5), ("22:16:40", "M3X9", "A3", 3), ("22:19:10", "K7Q2", "B2", 2),
       ("22:31:00", "P4T8", "A1", 40), ("22:31:02", "P4T8", "A2", 40), ("22:31:04", "P4T8", "A3", 40),
       ("22:31:06", "P4T8", "A4", 40), ("22:41:05", "P4T8", "B1", 40)]
SCRIPT = "P4T8"
LOG_SHOWN = 1                                        # rows of the trace that the page fills in as a model

# Question 5: six practice photos with their labels, and three photos that came later.
def photo(what, wheels, basket, orange, label):
    return {"what": what, "wheels": wheels, "basket": basket, "orange": orange, "label": label}

PRACTICE = [photo("a trolley by the lift", 4, True, True, True),
            photo("a trolley on the grass", 4, True, True, True),
            photo("a trolley with a sack of rice in it", 4, True, True, True),
            photo("a bicycle", 2, False, False, False),
            photo("a pram", 4, False, False, False),
            photo("Auntie's market trolley", 2, False, False, False)]
LATER = [photo("a trolley, its handle under a wet towel", 4, True, False, True),
         photo("a bicycle with a wire basket", 2, True, False, False),
         photo("the cleaner's cart, with an orange handle", 4, False, True, False)]
RULE_WORDS = {"A": "four wheels", "B": "a wire basket", "C": "an orange handle"}

# Question 6: the reports of January by the hour at which they were sent. A day runs from one list to the next.
BANDS = [("06:00", "17:00", 45), ("17:00", "19:00", 90), ("19:00", "21:00", 180), ("21:00", "23:00", 120),
         ("23:00", "04:00", 15), ("04:00", "06:00", 150)]
EVENING, DAWN, HELPER_HOURS = ("19:00", "23:00"), ("04:00", "06:00"), 2

# Question 7: one morning's list, and how the van moves.
MORNING = {"A1": 2, "A3": 5, "A4": 1, "B1": 6, "B2": 3, "B4": 4}
VAN = {"start": "06:00", "shop_street": "Jalan Satu", "load": 4, "next_block": 2, "change_street": 6}
GOAL_BLOCK, GOAL_TIME = "B1", "07:00"

# Question 9: the page in six parts, and five faults of its sixth week.
# The parts stand in the order in which a report passes through them.
PARTS = [("A", "Report screen"), ("B", "Photo check"), ("C", "Gate"), ("D", "Tables"), ("E", "List"), ("F", "Chart")]
FAULTS = ["Every photo taken after dark is refused.",
          "One ticket sends 90 reports in a minute. All are accepted.",
          "The list is ready at 06:00, but its blocks are in no order.",
          "On a small phone the Send button is off the screen.",
          "The street of Blk B2 is wrong on every screen."]

# Question 11: the school buses.
BUSES = {"buses": 12, "minutes": 5, "weeks": 10}

# Door 1: three stored photos and one new photo. Door 3: a cleaner on a round. Door 6: two blocks in January.
STORED, NEW_PHOTO = [PRACTICE[0], PRACTICE[3], PRACTICE[4]], LATER[0]
CLEANER = {"first": "05:40", "every": 3, "blocks": 8}
JANUARY = {"A2": 3, "B1": 64}
FAKES_WANTED = 100
CITY = {"year": 2015}

rows = [dict(zip(("block", "street", "count", "date", "time", "phone"), r)) for r in FIRST_TABLE]
dua = model.from_street(rows, "Jalan Dua")
assert len(rows) == 6 and 0 < model.exactly(rows, "Jalan Dua") < len(dua) < len(rows), "question 2: a program finds some of the street's reports, and not all"
assert len(model.spellings(rows, "Jalan Dua")) == 4 and len(model.spellings(rows, "Jalan Satu")) == 1, "question 2: one street typed four ways"
assert [r["count"] for r in rows if r["block"] == "B1"] == NIGHT[0]["reports"], "questions 2 and 3: the same three reports of Blk B1"
assert all(1 <= r["count"] <= COUNT_HIGH and r["block"] in model.BLOCKS for r in rows)
assert len(model.rules_that_fit(NIGHT)) == 1, "question 3: one rule fits both blocks, and only one"
assert all(model.shown(b["reports"], "sum") != b["found"] for b in NIGHT), "question 3: the first list is wrong at both blocks"

log = [dict(zip(("time", "ticket", "block", "count"), r)) for r in LOG]
traced = model.gate(log, MOST, WINDOW_MINUTES * 60)
fakes = [t for r, t in zip(log, traced) if r["ticket"] == SCRIPT]
assert len(fakes) == 5 and 0 < sum(t["accepted"] for t in fakes) < len(fakes), "question 4: the gate stops some of the script's reports, and not all"
assert all(t["accepted"] for r, t in zip(log, traced) if r["ticket"] != SCRIPT), "question 4: every resident's report is accepted"
assert all(r["count"] == COUNT_HIGH for r in log if r["ticket"] == SCRIPT) and sum(r["count"] for r in log if r["ticket"] == SCRIPT) > TROLLEYS
last = log[-1]
edge = [model.seconds(last["time"]) - model.seconds(r["time"]) for r in log[3:7]]
assert any(e > WINDOW_MINUTES * 60 for e in edge) and not all(e > WINDOW_MINUTES * 60 for e in edge), "question 4: the window has moved on when the last report comes"

fit = [rule for rule in sorted(model.RULES) if model.right(rule, PRACTICE) == len(PRACTICE)]
assert sorted(model.RULES) == sorted(RULE_WORDS) and 1 < len(fit) < len(model.RULES), "question 5: more than one rule fits all six, and not every rule"
assert all(model.says(fit[0], p) == model.says(rule, p) for rule in fit for p in PRACTICE), "question 5: in practice these rules never differ"
assert len({model.right(rule, LATER) for rule in fit}) == len(fit), "question 5: the later photos tell them apart"

total = sum(n for _, _, n in BANDS)
by_band = {(a, b): n for a, b, n in BANDS}
evening = sum(n for a, b, n in BANDS if EVENING[0] <= a < EVENING[1])
assert total == 600 and by_band[DAWN] == 150 and model.share(evening, total) is not None, "question 6: the numbers that the page prints, and an evening share in whole percent"
assert sorted(by_band.values())[-2:] == [by_band[DAWN], by_band[("19:00", "21:00")]], "question 6: dawn is the second busiest band"

van = dict(VAN)
start = van.pop("start")
orders = {"most": model.most_first(MORNING), "street": model.street_by_street(MORNING, VAN["shop_street"])}
rounds = {k: model.round_of(o, start, **van) for k, o in orders.items()}
assert len(set(MORNING.values())) == len(MORNING), "question 7: no two blocks have the same count"
assert orders["most"] != orders["street"] and rounds["most"][-1]["at"] != rounds["street"][-1]["at"], "question 7: two orders, and two different ends"
assert all(c["at"] < GOAL_TIME for r in rounds.values() for c in r if c["block"] == GOAL_BLOCK), "question 7: both orders clear Blk B1 before 07:00"

assert len(FAULTS) == 5 and len(PARTS) == 6
near = model.nearest(STORED, NEW_PHOTO)
assert len(near) > 1 and len({e["label"] for e in near}) > 1, "door 1: the steps do not say what to do with this photo"
round_log = [{"time": t, "ticket": "CLNR"} for t in model.every(CLEANER["first"], CLEANER["every"], CLEANER["blocks"])]
assert 0 < sum(not t["accepted"] for t in model.gate(round_log, MOST, WINDOW_MINUTES * 60)) < CLEANER["blocks"], "door 3: the gate refuses some honest reports"

yes_no = lambda b: "yes" if b else "no"
picture = lambda p: {"what": p["what"], "wheels": p["wheels"], "basket": yes_no(p["basket"]), "orange": yes_no(p["orange"]), "label": yes_no(p["label"])}
data = {
    "note": "Made by code/make_b1_0103_data.py from report_page_model.py. Only what the pages print.",
    "screens": SCREENS, "blocks": len(model.BLOCKS), "list_at": LIST_AT, "trolleys": TROLLEYS, "count_high": COUNT_HIGH,
    "first_morning": FIRST_MORNING, "reports_2021": f"{REPORTS_2021:,}",
    "streets": [model.STREETS["A"], model.STREETS["B"]],
    "q2": {"rows": [list(map(str, r)) for r in FIRST_TABLE], "street": "Jalan Dua", "renamed": RENAMED,
           "street_blocks": sum(1 for b in model.BLOCKS if model.street(b) == "Jalan Dua")},
    "q3": {"blocks": [{"block": b["block"], "reports": b["reports"], "found": b["found"]} for b in NIGHT], "found_at": FOUND_AT, "stale": STALE},
    "q4": {"most": MOST, "minutes": WINDOW_MINUTES, "script": SCRIPT,
           "log": [{"time": r["time"], "ticket": r["ticket"], "block": r["block"], "count": r["count"]} for r in log],
           "shown": [{"n": t["n"], "accepted": t["accepted"]} for t in traced[:LOG_SHOWN]]},
    "q5": {"practice": [picture(p) for p in PRACTICE], "later": [picture(p) for p in LATER], "rules": RULE_WORDS},
    "q6": {"bands": [{"from": a, "to": b, "reports": n} for a, b, n in BANDS], "total": total,
           "evening": list(EVENING), "dawn": list(DAWN), "dawn_reports": by_band[DAWN], "helper_hours": HELPER_HOURS},
    "q7": {"counts": [{"block": b, "count": MORNING.get(b, 0)} for b in model.BLOCKS], "total": sum(MORNING.values()),
           "stops": len(MORNING), "start": start, "shop_street": VAN["shop_street"], "load": VAN["load"],
           "next_block": VAN["next_block"], "change_street": VAN["change_street"], "goal_block": GOAL_BLOCK, "goal_time": GOAL_TIME,
           "shown": rounds["most"][0]},
    "q9": {"parts": [{"letter": letter, "part": part} for letter, part in PARTS], "faults": FAULTS},
    "q11": BUSES,
    "door1": {"stored": [picture(p) for p in STORED], "new": picture(NEW_PHOTO)},
    "door3": {**CLEANER, "fakes": FAKES_WANTED},
    "door6": {**JANUARY, "year": CITY["year"]},
}
out = books / "typeset" / "gen" / "b1-0103.json"
out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
print(f"Wrote typeset/gen/b1-0103.json: {len(rows)} rows, {len(log)} reports in the log, {len(PRACTICE) + len(LATER)} photos, {total} reports by the hour, {len(MORNING)} stops.")
