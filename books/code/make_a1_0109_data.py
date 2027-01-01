# Checks the table and the numbers that flat A1.1.9 prints against the model in rent.py, and writes them
# to books/typeset/gen/a1-0109.json.
#
#   python3 books/code/make_a1_0109_data.py
#
# Only what is printed on the pages goes into that file: the worked example and the settings of the questions.
# Answers to the questions are not made here. They are checked by a separate file that is kept out of this repository.
import json, pathlib
from fractions import Fraction
from rent import LAYERS, WAYS, who, servers, plan, forgot, rent, buy, cheaper_from

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-0109.json'


def commas(n):
    return f'{n:,}'


def money(x):
    x = Fraction(x)
    assert x * 100 == int(x * 100), f'{x} is not a whole number of cents'
    return f'${int(x):,}' if x == int(x) else f'${float(x):,.2f}'


# ---- the worked example: each way of renting hands one layer more to the company, from the ground up
table = [[who(layer, way) for way in range(len(WAYS))] for layer in range(len(LAYERS))]
left = [sum(row[way] == 'you' for row in table) for way in range(len(WAYS))]
assert left == list(range(len(LAYERS), 0, -1))                  # one job fewer each time, and never none

# ---- question 3: a page that is open for a week, with one busy hour
HOURS, BUSY, QUIET, EACH = 7 * 24, 4000, 40, 500
RENT, BUY = Fraction(2, 5), 2000                                # dollars for a server: an hour, or for good; invented
hours = plan([BUSY] + [QUIET] * (HOURS - 1), EACH)
assert BUSY % EACH == 0 and QUIET < EACH                        # the busy hour fills its servers, and a quiet hour still needs one
bills = [rent(hours, RENT), rent(forgot(hours), RENT), buy(hours, BUY)[1]]
assert all(4 * a < b for a, b in zip(bills, bills[1:]))         # the three bills lie far apart, so a slip does not lead to another bill
for bill in bills:
    money(bill)

# ---- the key plan: one server, day and night
POWER = Fraction(8, 5)                                          # dollars a day; invented
assert 100 < cheaper_from(24 * RENT, BUY, POWER) < 365

# ---- question 8 and the doors
USUAL, STORM = 20, 2000                                         # reports on most days, and in one hour after a storm
BOUGHT, BEFORE, AFTER = 700_000, 3_200_000, 1_300_000           # dollars; before and after are for a year
assert 2 < Fraction(BOUGHT * 12, BEFORE - AFTER) < 12           # the servers are paid for within the year


def million(n):
    return f'${float(Fraction(n, 1_000_000)):.1f} million'


out = {
    'layers': LAYERS,
    'ways': [dict(court=w['court'], cloud=w['cloud']) for w in WAYS],
    'table': table,
    'page': dict(hours=HOURS, rest=HOURS - 1, busy=commas(BUSY), quiet=QUIET, each=EACH, rent=money(RENT), buy=money(BUY)),
    'rescue': dict(usual=USUAL, storm=commas(STORM)),
    'boss': dict(bought=money(BOUGHT), before=million(BEFORE), after=million(AFTER)),
    'flying': dict(power=money(POWER)),
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'flat A1.1.9: the layers and the bills agree with the model; wrote {out_file.name}')
