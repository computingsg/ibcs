# Works out what unit B1.1.1 prints from the model in trolley_model.py, and writes it to
# books/typeset/gen/b1-0101.json.
#
#   python3 books/code/make_b1_0101_data.py
#
# Only what is printed on the pages goes into that file: the counts, the reports, the ideas and their costs,
# and the numbers of the worked example. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
from trolley_model import BLOCKS, COUNT_LOW, COUNT_HIGH, summary, mornings, left, bill

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b1-0101.json'


def money(n):
    return f'${n:,}'


# ---- the worked example: Blk 15 at 07:00 on 14 mornings, Monday 2 to Sunday 15 November 2026
BLK15 = [8, 5, 4, 5, 6, 7, 9, 7, 4, 3, 5, 6, 6, 9]
worked = summary(BLK15)
assert worked == {'mornings': 14, 'total': 84, 'average': 6, 'least': 3, 'most': 9, 'none': 0}
days = mornings('2026-11-02', BLK15)
assert days[0]['day'] == 'Mon' and days[-1]['day'] == 'Sun' and days[-1]['date'] == '2026-11-15'
LIMIT, GOAL, GOAL_BY, QUICK = 2000, 2, '1 March 2027', 30      # the card: dollars, trolleys, a date, seconds
assert GOAL < worked['least']                                  # the goal is below every morning that was counted

# ---- Your turn: Blk 16 for one week
BLK16 = [4, 2, 3, 3, 5, 2, 2]
assert summary(BLK16)['average'] == int(summary(BLK16)['average'])    # the average is a whole number

# ---- question 1: the same grumble, the same average, two different weeks
BLK17 = [2, 2, 2, 2, 2, 2, 2]
BLK18 = [0, 0, 0, 0, 0, 1, 13]
assert summary(BLK17)['average'] == summary(BLK18)['average'] and summary(BLK17)['most'] != summary(BLK18)['most']

# ---- question 3: six reports at the gate of the input specification
reports = [['15', '6', '2026-11-02', '06:55'], ['15', '0', '2026-11-02', '06:58'], ['11', '40', '2026-11-08', '07:02'],
           ['13', '12', '2026-11-31', '19:05'], ['19', '3', '2026-11-03', '07:10'], ['16', '2', '2026-11-04', '7.05pm']]
assert COUNT_HIGH == 40 and COUNT_LOW == 1 and len(BLOCKS) == 8

# ---- question 4: six ways to know where the trolleys are. The first-year cost of each is worked out here.
TROLLEYS, VOID_DECKS = 60, len(BLOCKS)
ideas = [
    {'letter': 'A', 'idea': 'Residents report trolleys in the estate’s app.', 'cost': VOID_DECKS * 35, 'extra_step': False, 'personal_data': False},
    {'letter': 'B', 'idea': 'A tracker tag on each of the shop’s 60 trolleys.', 'cost': TROLLEYS * 45, 'extra_step': False, 'personal_data': False},
    {'letter': 'C', 'idea': 'A camera films each void deck and counts trolleys.', 'cost': VOID_DECKS * 400, 'extra_step': False, 'personal_data': True},
    {'letter': 'D', 'idea': 'Customers register before they take a trolley.', 'cost': 500, 'extra_step': True, 'personal_data': True},
    {'letter': 'E', 'idea': 'Volunteers photograph whoever leaves a trolley.', 'cost': 0, 'extra_step': False, 'personal_data': True},
    {'letter': 'F', 'idea': 'Cleaners send a count from each block at 06:00.', 'cost': 12 * 50, 'extra_step': False, 'personal_data': False},
]
TIGHT = 200
assert len(left(ideas)) == 6 and len(left(ideas, LIMIT, True, True)) >= 2       # the rules of the card leave a choice
assert all(i['cost'] != LIMIT and i['cost'] != TIGHT for i in ideas)             # no idea sits on a limit
for i in ideas:
    i['cost_text'] = money(i['cost'])

# ---- question 5: five reports between Sunday evening and Monday dawn, and a list made at 06:00 on Monday
overnight = [{'when': '2026-11-08T18:20', 'count': 2}, {'when': '2026-11-08T21:30', 'count': 3}, {'when': '2026-11-08T23:55', 'count': 1},
             {'when': '2026-11-09T00:10', 'count': 1}, {'when': '2026-11-09T05:45', 'count': 2}]
for r in overnight:
    r['day'] = 'Sunday' if r['when'].startswith('2026-11-08') else 'Monday'
    r['time'] = r['when'][11:]
LIST_AT = '2026-11-09T06:00'

# ---- question 7: the first week of the trial of idea A
trial = [1, 2, 1, 2, 2, 3, 3]

# ---- question 8: the lift of Blk 15
lift = {'persons': 13, 'limit': 885, 'sensor_most': 2000, 'a_second': 2}

# ---- question 9: a bill whose prices end with ++
FOOD, SERVICE, GST, PEOPLE = '86.40', 10, 9, 4
example = bill('100.00', SERVICE, GST)                         # the example that the tax authority gives
assert str(example['gst']) == '9.90' and str(example['total']) == '119.90'

# ---- question 11: a school's meeting day
meeting = {'parents': 180, 'teachers_each': 4, 'minutes': 10, 'start': '14:00', 'end': '18:00', 'days_by_hand': 3,
           'waited': 23, 'waited_minutes': 30, 'date': '21 May'}
meeting['slots'] = (18 - 14) * 60 // meeting['minutes']
assert meeting['slots'] == 24

# ---- door 5: what one chain paid, and a shop that loses 12 trolleys a year
chain = {'trolleys': 1000, 'cost': 150000, 'stores': 90, 'year': 2015}
SHOP_LOSES = 12

out = {
    'note': 'Made by code/make_b1_0101_data.py from trolley_model.py. Only what the pages print.',
    'days': days, 'worked': worked, 'limit': LIMIT, 'limit_text': money(LIMIT), 'goal': GOAL, 'goal_by': GOAL_BY, 'quick': QUICK,
    'count_low': COUNT_LOW, 'count_high': COUNT_HIGH, 'blocks': BLOCKS,
    'turn': BLK16, 'q1': {'17': BLK17, '18': BLK18}, 'reports': reports,
    'ideas': ideas, 'tight': TIGHT, 'tight_text': money(TIGHT), 'trolleys': TROLLEYS,
    'overnight': overnight, 'list_at': LIST_AT[11:], 'trial': trial, 'lift': lift,
    'bill': {'food': FOOD, 'service': SERVICE, 'gst': GST, 'people': PEOPLE},
    'meeting': meeting, 'chain': chain, 'chain_cost_text': money(chain['cost']), 'chain_trolleys_text': f"{chain['trolleys']:,}",
    'shop_loses': SHOP_LOSES,
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'Wrote {out_file.relative_to(here.parent)}: 14 mornings, {len(reports)} reports, {len(ideas)} ideas.')
