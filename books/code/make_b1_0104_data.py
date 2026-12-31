"""Writes typeset/gen/b1-0104.json for flat B1.1.4, "Tracing flowcharts".

Every flowchart of the flat is data in this file. flowchart_model.py walks that data, and the page draws the same data
with typeset/flowchart.typ. This file holds the charts and the inputs that the pages print, works out what the two
worked examples show, and checks that each question has the properties that its page promises.
This file states no answers.

    python3 books/code/make_b1_0104_data.py

A box is [column, row, kind, text]. A column is in centimetres from the main line, a row counts from the top.
An arrow is [from, to, label] and, when it turns, a way: "via" lists the corners as [column, row], and "join" is a
point where the arrow ends on another line. Half rows are the gaps between the rows.
"""
import itertools
import json
import pathlib

import flowchart_model as model

FLOORS, FLATS_ON_A_FLOOR = 12, 8
HOUSEHOLDS = FLOORS * FLATS_ON_A_FLOOR
SCHEMES = {"A": "Sunrise", "B": "Sea Breeze", "C": "Garden", "D": "Purple Again"}


# ---------------------------------------------------------------- one form
ONE = {
    "alt": "A flowchart for one form. It asks three questions in a row. A form that passes all three is counted. A form that fails one is set aside.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "io", "INPUT unit, ticks"],
        "3": [0, 2, "ask", "unit in Blk B1 ?"],
        "4": [0, 3, "ask", "unit on the list ?"],
        "5": [0, 4, "ask", "ticks = 1 ?"],
        "6": [0, 5, "box", "write unit on the list"],
        "7": [0, 6, "io", "OUTPUT \"count it\""],
        "8": [4.1, 6, "io", "OUTPUT \"set aside\""],
        "9": [0, 7, "end", "END"],
    },
    "e": [
        ["1", "2", ""], ["2", "3", ""], ["3", "4", "yes"], ["3", "8", "no", {"via": [[4.1, 2]]}],
        ["4", "5", "no"], ["4", "8", "yes", {"join": [4.1, 3]}], ["5", "6", "yes"], ["5", "8", "no", {"join": [4.1, 4]}],
        ["6", "7", ""], ["7", "9", ""], ["8", "9", "", {"via": [[4.1, 7]]}],
    ],
    "run": {"3": "IN_BLOCK(unit) ?", "4": "ON_LIST(unit) ?", "6": "WRITE(unit)"},
}


def counter():
    """The helpers of the chart for one form, with a list of units that starts empty."""
    seen = []

    def in_block(unit):
        floor, flat = int(unit[1:3]), int(unit[4:6])
        return 1 <= floor <= FLOORS and 1 <= flat <= FLATS_ON_A_FLOOR

    return {"IN_BLOCK": in_block, "ON_LIST": lambda unit: unit in seen, "WRITE": seen.append}


def hand_in(forms):
    """Each form walks the chart from START to END. The list of units is kept from form to form."""
    calls, results = counter(), []
    for unit, ticks in forms:
        r = model.run(ONE, [unit, ticks], calls)
        assert r["ended"], (unit, ticks)
        results.append(r)
    return results


# ---------------------------------------------------------------- the count
COUNT = {
    "alt": "A flowchart with a loop. While a form is left it takes the form, adds 1 to forms, and adds 1 to votes when the choice is A. Then it writes votes and forms.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "box", "forms ← 0"],
        "3": [0, 2, "box", "votes ← 0"],
        "4": [0, 3, "ask", "a form is left ?"],
        "5": [0, 4, "io", "INPUT choice"],
        "6": [0, 5, "box", "forms ← forms + 1"],
        "7": [0, 6, "ask", "choice = \"A\" ?"],
        "8": [0, 7, "box", "votes ← votes + 1"],
        "9": [4.6, 3, "io", "OUTPUT votes, forms"],
        "10": [4.6, 4, "end", "END"],
    },
    "e": [
        ["1", "2", ""], ["2", "3", ""], ["3", "4", ""], ["4", "5", "yes"], ["4", "9", "no"], ["5", "6", ""], ["6", "7", ""],
        ["7", "8", "yes"], ["7", "4", "no", {"join": [-2.25, 6]}],
        ["8", "4", "", {"via": [[0, 7.5], [-2.25, 7.5], [-2.25, 2.5]], "join": [0, 2.5]}], ["9", "10", ""],
    ],
    "run": {"4": "MORE() ?"},
    "gap": {"2": 4.8},
}
COUNT_NAMES = ["choice", "forms", "votes"]


def count(pile, chart=COUNT, limit=5000):
    return model.run(chart, list(pile), limit=limit)


def landing(box):
    """A copy of the count where the arrow that goes back up joins the flow above another box."""
    c = model.with_arrow(COUNT, ["7", "4", "no"], ["7", box, "no"])
    return model.with_arrow(c, ["8", "4", ""], ["8", box, ""])


# ---------------------------------------------------------------- the rule for an upgrading, drawn twice
def rule(sign, down, side):
    return {
        "n": {
            "1": [0, 0, "end", "START"],
            "2": [0, 1, "io", "INPUT support"],
            "3": [0, 2, "ask", f"support {sign} 72 ?"],
            "4": [0, 3, "io", f"OUTPUT \"{down}\""],
            "5": [3.1, 3, "io", f"OUTPUT \"{side}\""],
            "6": [0, 4, "end", "END"],
        },
        "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", "yes"], ["3", "5", "no", {"via": [[3.1, 2]]}], ["4", "6", ""], ["5", "6", "", {"via": [[3.1, 4]]}]],
    }


RULE_X = dict(rule("≥", "pass", "fail"), alt="Chart X. It asks: support ≥ 72? Yes goes down to the output pass. No goes to the side, to the output fail.")
RULE_Y = dict(rule("<", "fail", "pass"), alt="Chart Y. It asks: support < 72? Yes goes down to the output fail. No goes to the side, to the output pass.")
NEEDED = 72

# ---------------------------------------------------------------- a numbering stamp
STAMP = {
    "alt": "Chart P. n starts at 0. While n < 3, it adds 1 to n and then writes n.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "box", "n ← 0"],
        "3": [0, 2, "ask", "n < 3 ?"],
        "4": [0, 3, "box", "n ← n + 1"],
        "5": [0, 4, "io", "OUTPUT n"],
        "6": [2.6, 2, "end", "END"],
    },
    "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", "yes"], ["3", "6", "no"], ["4", "5", ""],
          ["5", "3", "", {"via": [[0, 4.5], [-1.55, 4.5], [-1.55, 1.5]], "join": [0, 1.5]}]],
    "gap": {"1": 4.8},
}


def swapped(chart, a, b):
    """A copy of the chart with two boxes in each other's place."""
    c = json.loads(json.dumps(chart))
    c["n"][a][2:4], c["n"][b][2:4] = chart["n"][b][2:4], chart["n"][a][2:4]
    return c


def without(chart, box):
    """A copy of the chart with one box taken out. The arrow that led to the box leads to the box after it."""
    c = json.loads(json.dumps(chart))
    (after,) = [e[1] for e in c["e"] if e[0] == box]
    del c["n"][box]
    c["e"] = [[e[0], after, e[2]] if e[1] == box else e for e in c["e"] if e[0] != box]
    return c


# ---------------------------------------------------------------- reminder slips, asked first and asked last
SLIPS_S = {
    "alt": "Chart S. It takes left. While left > 0 it writes a slip and takes 1 from left.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "io", "INPUT left"],
        "3": [0, 2, "ask", "left > 0 ?"],
        "4": [0, 3, "io", "OUTPUT \"slip\""],
        "5": [0, 4, "box", "left ← left − 1"],
        "6": [2.9, 2, "end", "END"],
    },
    "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", "yes"], ["3", "6", "no"], ["4", "5", ""],
          ["5", "3", "", {"via": [[0, 4.5], [-1.9, 4.5], [-1.9, 1.5]], "join": [0, 1.5]}]],
    "gap": {"1": 4.8},
}
SLIPS_T = {
    "alt": "Chart T. It takes left. It writes a slip and takes 1 from left. Then it asks: left > 0? Yes goes back up to write the next slip.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "io", "INPUT left"],
        "3": [0, 2, "io", "OUTPUT \"slip\""],
        "4": [0, 3, "box", "left ← left − 1"],
        "5": [0, 4, "ask", "left > 0 ?"],
        "6": [2.9, 4, "end", "END"],
    },
    "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", ""], ["4", "5", ""], ["5", "6", "no"],
          ["5", "3", "yes", {"via": [[0, 4.7], [-1.9, 4.7], [-1.9, 1.5]], "join": [0, 1.5]}]],
    "gap": {"1": 4.8},
}

# ---------------------------------------------------------------- the scheme with the most votes
BEST = {
    "alt": "A flowchart that takes four counts, one for each scheme. It keeps the largest count so far in best and the number of its scheme in winner.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "box", "best ← 0\ni ← 1"],
        "3": [0, 2, "ask", "i ≤ 4 ?"],
        "4": [0, 3, "io", "INPUT count"],
        "5": [0, 4, "ask", "count > best ?"],
        "6": [0, 5, "box", "best ← count\nwinner ← i"],
        "7": [0, 6, "box", "i ← i + 1"],
        "8": [3.7, 2, "io", "OUTPUT winner, best"],
        "9": [3.7, 3, "end", "END"],
    },
    "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", "yes"], ["3", "8", "no"], ["4", "5", ""], ["5", "6", "yes"],
          ["5", "7", "no", {"via": [[1.95, 4], [1.95, 5.5]], "join": [0, 5.5]}], ["6", "7", ""],
          ["7", "3", "", {"via": [[0, 6.5], [-2.0, 6.5], [-2.0, 1.5]], "join": [0, 1.5]}], ["8", "9", ""]],
    "gap": {"1": 4.8, "5": 4.6},
}
BEST_NAMES = ["i", "count", "best", "winner"]
COUNTS = [31, 22, 31, 9]

# ---------------------------------------------------------------- musical chairs
CHAIRS = {
    "alt": "A flowchart for musical chairs. While players is not 1, it takes 1 from players and adds 1 to rounds. Then it writes rounds.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "io", "INPUT players"],
        "3": [0, 2, "box", "rounds ← 0"],
        "4": [0, 3, "ask", "players ≠ 1 ?"],
        "5": [0, 4, "box", "players ← players − 1"],
        "6": [0, 5, "box", "rounds ← rounds + 1"],
        "7": [0, 6, "io", "OUTPUT rounds"],
        "8": [0, 7, "end", "END"],
    },
    "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", ""], ["4", "5", "yes"], ["4", "7", "no", {"via": [[2.6, 3], [2.6, 6]]}], ["5", "6", ""],
          ["6", "4", "", {"via": [[0, 5.5], [-2.35, 5.5], [-2.35, 2.5]], "join": [0, 2.5]}], ["7", "8", ""]],
    "gap": {"2": 4.8, "5": 4.4},
}

# ---------------------------------------------------------------- What's the time, Mr Wolf?
WOLF = {
    "alt": "A flowchart for a game. It adds each call to steps. A call of 0 ends the game with the output run. When steps reaches 20 the game ends with the output tag.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "box", "steps ← 0"],
        "3": [0, 2, "io", "INPUT call"],
        "4": [0, 3, "ask", "call = 0 ?"],
        "5": [0, 4, "box", "steps ← steps + call"],
        "6": [0, 5, "ask", "steps ≥ 20 ?"],
        "7": [3.6, 3, "io", "OUTPUT \"run\""],
        "8": [3.6, 5, "io", "OUTPUT \"tag\""],
        "9": [3.6, 6, "end", "END"],
    },
    "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", ""], ["4", "7", "yes"], ["4", "5", "no"], ["5", "6", ""], ["6", "8", "yes"],
          ["6", "3", "no", {"via": [[0, 6], [-2.25, 6], [-2.25, 1.5]], "join": [0, 1.5]}],
          ["7", "9", "", {"via": [[5.3, 3], [5.3, 6]]}], ["8", "9", ""]],
    "gap": {"1": 4.8},
}
FAR = 20

# ---------------------------------------------------------------- ice and water, with connectors in place of the arrow back
ICE = {
    "alt": "A flowchart for one player of ice and water. A touch from the catcher sets state to ice. A touch from a friend sets it to water. Circles marked A lead back to the input. Any other touch ends the game with the output of state.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "box", "state ← \"water\""],
        "A1": [0, 2, "dot", "A"],
        "3": [0, 3, "io", "INPUT touch"],
        "4": [0, 4, "ask", "touch = \"catcher\" ?"],
        "5": [0, 5, "ask", "touch = \"friend\" ?"],
        "6": [0, 6, "io", "OUTPUT state"],
        "7": [0, 7, "end", "END"],
        "8": [4.5, 4, "box", "state ← \"ice\""],
        "9": [4.5, 5, "box", "state ← \"water\""],
        "A2": [6.75, 4, "dot", "A"],
        "A3": [6.75, 5, "dot", "A"],
    },
    "e": [["1", "2", ""], ["2", "A1", ""], ["A1", "3", ""], ["3", "4", ""], ["4", "8", "yes"], ["4", "5", "no"], ["5", "9", "yes"], ["5", "6", "no"],
          ["6", "7", ""], ["8", "A2", ""], ["9", "A3", ""]],
}
ICE_STEPS = {"1": "A player starts as water.", "2": "Take the next touch.", "5": "If not, the game has ended. Say the state and stop."}
TOUCHES = ["catcher", "friend", "catcher", "catcher", "end"]

# ---------------------------------------------------------------- one game of badminton, by the rule in use from 4 January 2027
GAME = {
    "alt": "A flowchart for one game of badminton. Each rally adds a point to A or to B. Three questions decide whether the game is over. Then it writes both scores.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "io", "INPUT a, b"],
        "3": [0, 2, "io", "INPUT rally"],
        "4": [0, 3, "ask", "rally = \"A\" ?"],
        "5": [0, 4, "box", "a ← a + 1"],
        "6": [2.4, 4, "box", "b ← b + 1"],
        "7": [0, 5, "ask", "a = 21 or b = 21 ?"],
        "8": [0, 6, "ask", "a ≥ 15 or b ≥ 15 ?"],
        "9": [0, 7, "ask", "a − b ≥ 2 or\nb − a ≥ 2 ?"],
        "10": [4.0, 7, "io", "OUTPUT a, b"],
        "11": [4.0, 8, "end", "END"],
    },
    "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", ""], ["4", "5", "yes"], ["4", "6", "no", {"via": [[2.4, 3]]}],
          ["5", "7", ""], ["6", "7", "", {"via": [[2.4, 4.5]], "join": [0, 4.5]}],
          ["7", "10", "yes", {"via": [[4.0, 5]]}], ["7", "8", "no"], ["8", "9", "yes"], ["8", "3", "no", {"join": [-2.5, 6]}],
          ["9", "10", "yes"], ["9", "3", "no", {"via": [[0, 8], [-2.5, 8], [-2.5, 1.5]], "join": [0, 1.5]}], ["10", "11", ""]],
    "gap": {"1": 4.8, "4": 4.6},
}
GAME_NAMES = ["rally", "a", "b"]
SCORE, RALLIES = [14, 13], ["B", "A", "B", "B", "B"]

# ---------------------------------------------------------------- a flyer folded under a table leg
FOLD = {
    "alt": "A flowchart. n starts at 1. While n < 20, n is doubled. Then it writes n.",
    "n": {
        "1": [0, 0, "end", "START"],
        "2": [0, 1, "box", "n ← 1"],
        "3": [0, 2, "ask", "n < 20 ?"],
        "4": [0, 3, "box", "n ← n × 2"],
        "5": [2.9, 2, "io", "OUTPUT n"],
        "6": [2.9, 3, "end", "END"],
    },
    "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", "yes"], ["3", "5", "no"],
          ["4", "3", "", {"via": [[0, 3.5], [-1.5, 3.5], [-1.5, 1.5]], "join": [0, 1.5]}], ["5", "6", ""]],
    "gap": {"1": 4.8},
}

for name, chart in dict(ONE=ONE, COUNT=COUNT, RULE_X=RULE_X, RULE_Y=RULE_Y, STAMP=STAMP, SLIPS_S=SLIPS_S, SLIPS_T=SLIPS_T,
                        BEST=BEST, CHAIRS=CHAIRS, WOLF=WOLF, ICE=ICE, GAME=GAME, FOLD=FOLD).items():
    assert model.check(chart), name
    assert all(isinstance(i, str) for i in chart["n"]), name


def rows_of(result, head, names):
    """A trace table as rows of text, for the page."""
    return [[model.show(r[n]) for n in names] + [r["OUTPUT"]] for r in model.table(result, head, names)]


# ---------------------------------------------------------------- the worked examples, and the inputs that the pages print
FORMS = [["#04-06", 1], ["#13-02", 1], ["#04-06", 1]]
TURN_FORMS = [["#09-01", 4], ["#09-01", 1]]
walks = hand_in(FORMS)
worked_one = [{"unit": u, "ticks": t, "path": model.path(r), "out": r["outputs"][0]} for (u, t), r in zip(FORMS, walks)]
assert [len(w["path"]) for w in worked_one] == [8, 5, 6], "the worked example shows three different paths"
assert len({w["out"] for w in worked_one}) == 2 and worked_one[0]["out"] == "count it"
turn_walks = hand_in(FORMS + TURN_FORMS)[len(FORMS):]
assert len({tuple(model.path(r)) for r in walks + turn_walks}) == 4, "with Your turn, a learner has walked all four paths"
assert [r["outputs"][0] for r in turn_walks] != [turn_walks[0]["outputs"][0]] * 2, "the two forms of #09-01 do not end the same way"

# a tester's question about this chart: can some forms use every arrow, and how few
kinds_of_form = [["#04-06", 1], ["#04-06", 1], ["#13-02", 1], ["#05-03", 0], ["#05-03", 2], ["#07-08", 1]]


def arrows_used(forms):
    used = set()
    for r in hand_in(forms):
        used |= model.arrows(r)
    return used


enough = [n for n in range(1, 6) if any(arrows_used(list(p)) == model.all_arrows(ONE) for p in itertools.permutations(kinds_of_form, n))]
assert enough and enough[0] > 2, "some forms use every arrow of the chart, and two forms cannot"

PILE = ["C", "A", "A", "D", "A"]
worked_count = count(PILE)
assert worked_count["ended"]
worked_two = {"pile": PILE, "heads": COUNT_NAMES + ["OUTPUT"], "rows": rows_of(worked_count, "4", COUNT_NAMES),
              "asked": model.visits(worked_count)["4"], "out": worked_count["outputs"][0]}
assert len(worked_two["rows"]) == len(PILE) + 1 and worked_two["rows"][-1][-1] == worked_two["out"], "one row before the loop, one for each pass, the output in the last"
assert worked_two["asked"] == len(PILE) + 1

TURN_PILE = ["D", "A", "D", "D"]
assert count(TURN_PILE)["ended"]

Q1_PILE = ["A", "D", "A", "A", "C"]
q1 = count(Q1_PILE)
assert sorted(Q1_PILE) == sorted(PILE) and Q1_PILE != PILE, "question 1: the same forms in another order"
assert q1["outputs"] == worked_count["outputs"], "question 1: the order of the forms does not change the output"
votes_then, votes_now = ([r[2] for r in rows_of(x, "4", COUNT_NAMES)] for x in (worked_count, q1))
assert votes_then != votes_now and votes_then[-1] == votes_now[-1], "question 1: the tables differ on the way and agree at the end"

TRIES = [NEEDED - 1, NEEDED, NEEDED + 1]
RULE_Z = model.with_box(RULE_X, "3", RULE_X["n"]["3"][3].replace("≥", ">"))
out = lambda chart, value: model.run(chart, [value])["outputs"][0]
assert NEEDED * 100 == 75 * HOUSEHOLDS, "question 2: 75% of the households is a whole number of households"
assert all(out(RULE_X, v) == out(RULE_Y, v) for v in range(HOUSEHOLDS + 1)), "question 2: X and Y are the same rule"
assert [v for v in range(HOUSEHOLDS + 1) if out(RULE_X, v) != out(RULE_Z, v)] == [NEEDED], "question 2: Z breaks the rule for one number only"
assert RULE_X["n"]["4"][:3] == RULE_Y["n"]["4"][:3] and RULE_X["n"]["4"][3] != RULE_Y["n"]["4"][3], "question 2: the same place holds another output"

STAMP_R = swapped(STAMP, "4", "5")
assert model.check(STAMP_R)
p, r = model.run(STAMP), model.run(STAMP_R)
assert p["ended"] and r["ended"] and p["values"] == r["values"], "question 3: both charts end with the same n"
assert len(p["outputs"]) == len(r["outputs"]) and all(a != b for a, b in zip(p["outputs"], r["outputs"])), "question 3: every output differs"
assert model.show(r["values"]["n"]) not in r["outputs"] and model.show(p["values"]["n"]) in p["outputs"]

STAMP_Q = without(STAMP, "4")
assert model.check(STAMP_Q)
FIRST_OUTPUTS = 4
q = model.run(STAMP_Q, limit=300)
assert q["why"] == "limit" and len(q["outputs"]) > FIRST_OUTPUTS, "question 4: without the box, the flow never reaches END"
assert len(set(q["outputs"])) == 1 and q["outputs"][0] not in p["outputs"], "question 4: and it writes one value, which chart P never writes"

slips = lambda chart, left: len(model.run(chart, [left])["outputs"])
assert all(slips(SLIPS_S, n) == slips(SLIPS_T, n) for n in range(1, HOUSEHOLDS + 1)), "question 5: the same slips for every number above 0"
assert slips(SLIPS_S, 0) != slips(SLIPS_T, 0), "question 5: and not the same for 0"
SLIPS_TRIES = [3, 0]

Q6_PILE = ["B", "A", "A", "C", "D", "A"]
q6 = count(Q6_PILE)
assert q6["ended"] and set(Q6_PILE) == set(SCHEMES) and q6["outputs"] != worked_count["outputs"]
for size in (0, len(Q6_PILE), HOUSEHOLDS):
    v = model.visits(count(["A"] * size))
    assert v["4"] == v["6"] + 1 == size + 1, "question 6: the diamond is asked once more than the loop runs"

Q7 = {"out": "3, 4", "first": "C", "forms": 4, "cannot": "5, 4", "pair": "1, 2"}
piles = lambda n: itertools.product(SCHEMES, repeat=n)
fits = [p for p in piles(Q7["forms"]) if p[0] == Q7["first"] and count(p)["outputs"] == [Q7["out"]]]
assert len(fits) == 1, "question 7: one pile only gives this output"
assert all(count(p)["outputs"] != [Q7["cannot"]] for n in range(7) for p in piles(n)), "question 7: no pile gives the output that cannot be"
assert 1 < sum(count(p)["outputs"] == [Q7["pair"]] for p in piles(2)) < 16, "question 7: several piles of two share an output"

Q8 = {"pile": ["A", "A", "C"], "says": "0, 3", "hides": ["C", "B", "D"]}
PLACES = ["2", "3", "5"]
says = {}
for box in PLACES:
    r = count(Q8["pile"], landing(box))
    says[box] = r["outputs"][0] if r["ended"] else r["why"]
assert list(says.values()).count(Q8["says"]) == 1, "question 8: one place only explains the output of the copy"
assert len(set(says.values())) == len(says) and count(Q8["pile"])["outputs"][0] not in says.values(), "question 8: each place shows in its own way"
copy8 = landing(next(b for b in says if says[b] == Q8["says"]))
assert count(Q8["hides"], copy8)["outputs"] == count(Q8["hides"])["outputs"], "question 8: one pile hides the fault"

Q9 = {"votes": 3, "forms": 6}
assert Q9["votes"] * 2 == Q9["forms"], "question 9: the test input is exactly half"

best = model.run(BEST, COUNTS)
assert best["ended"] and COUNTS.count(max(COUNTS)) == 2 and sum(COUNTS) <= HOUSEHOLDS, "question 10: two schemes share the largest count"
other = model.run(model.with_box(BEST, "5", BEST["n"]["5"][3].replace(">", "≥")), COUNTS)
assert other["outputs"] != best["outputs"], "question 10: one sign decides which of the two is named"
best_rows = len(model.table(best, "3", BEST_NAMES))

CHAIRS_TRACE, CHAIRS_PREDICT, CHAIRS_NEVER = 4, 30, 0
assert all(model.run(CHAIRS, [n])["ended"] for n in range(1, 31)), "question 11: the game ends for 1 to 30 players"
assert model.run(CHAIRS, [CHAIRS_NEVER], limit=600)["why"] == "limit", "question 11: and one input never ends"

CALLS = [[3, 7, 5, 0], [6, 9, 5, 0]]
wolf = [model.run(WOLF, calls) for calls in CALLS]
assert all(w["ended"] for w in wolf) and wolf[0]["outputs"] != wolf[1]["outputs"], "question 12: the two games end in different ways"
BEFORE, CLOSE = [4, 8, 2], [8, 3]
assert all(model.run(WOLF, calls)["why"] == "no input" for calls in (BEFORE, CLOSE)), "question 12: these calls do not end the game"
assert all(1 <= c <= 12 for calls in CALLS + [BEFORE, CLOSE] for c in calls if c), "question 12: a call is an hour from 1 to 12, or 0"

ice = model.run(ICE, TOUCHES)
assert ice["ended"] and not ice["left"] and TOUCHES[-1] not in ("catcher", "friend"), "question 13: the game ends on the last touch"
assert {s_["said"] for s_ in ice["steps"] if s_["box"] == "5"} == {"yes", "no"} and model.visits(ice)["A1"] == 1 + model.visits(ice)["A2"] + model.visits(ice)["A3"]

game = model.run(GAME, SCORE + RALLIES)
assert game["ended"] and not game["left"], "question 14: the game ends on the last rally"
assert all(model.run(GAME, SCORE + RALLIES[:n])["why"] == "no input" for n in range(len(RALLIES))), "question 14: and not before"
assert model.visits(game)["9"] >= 3 and {s["said"] for s in game["steps"] if s["box"] == "9"} == {"yes", "no"}
game_rows = len(model.table(game, "3", GAME_NAMES))
LEVEL = [20, 20]
assert all(model.run(GAME, LEVEL + [side])["ended"] for side in "AB"), "question 14: at 20 all, the next rally ends the game"
assert model.run(GAME, [0, 0] + ["A"] * 14)["why"] == "no input" and model.run(GAME, [0, 0] + ["A"] * 15)["ended"]

fold = model.run(FOLD)
fold_rows = rows_of(fold, "3", ["n"])
assert fold["ended"] and len(fold_rows) == 6
candidate = [r[0] for r in fold_rows[:-1]]
assert candidate[-1] != fold["outputs"][0], "door 10: the candidate stops one row early"

data = {
    "households": HOUSEHOLDS, "floors": FLOORS, "flats_on_a_floor": FLATS_ON_A_FLOOR, "schemes": SCHEMES, "needed": NEEDED,
    "charts": {"one": ONE, "count": COUNT, "x": RULE_X, "y": RULE_Y, "stamp": STAMP, "s": SLIPS_S, "t": SLIPS_T,
               "best": BEST, "chairs": CHAIRS, "wolf": WOLF, "ice": ICE, "game": GAME, "fold": FOLD},
    "worked_one": worked_one, "turn_one": [{"unit": u, "ticks": t} for u, t in TURN_FORMS],
    "worked_two": worked_two, "turn_two": {"pile": TURN_PILE},
    "q1": {"pile": Q1_PILE, "rows": len(Q1_PILE) + 1},
    "q2": {"tries": TRIES},
    "q4": {"first": FIRST_OUTPUTS},
    "q5": {"tries": SLIPS_TRIES},
    "q6": {"pile": Q6_PILE, "rows": len(Q6_PILE) + 1},
    "q7": Q7, "q8": Q8, "q9": Q9,
    "q10": {"counts": COUNTS, "heads": BEST_NAMES + ["OUTPUT"], "rows": best_rows},
    "q11": {"trace": CHAIRS_TRACE, "predict": CHAIRS_PREDICT, "never": CHAIRS_NEVER},
    "q12": {"far": FAR, "calls": CALLS, "before": BEFORE, "close": CLOSE},
    "q13": {"steps": ICE_STEPS},
    "q14": {"score": SCORE, "rallies": RALLIES, "heads": GAME_NAMES + ["OUTPUT"], "rows": game_rows, "level": LEVEL},
    "door10": {"candidate": candidate, "limit": 20},
}
out_path = pathlib.Path(__file__).resolve().parent.parent / "typeset" / "gen" / "b1-0104.json"
out_path.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
print(f"b1-0104.json: {len(data['charts'])} charts, {sum(len(c['n']) for c in data['charts'].values())} boxes, every check passes")
