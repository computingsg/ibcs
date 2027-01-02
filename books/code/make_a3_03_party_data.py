# Takes what the problem set of A3.3 prints from the rows of one Saturday evening: the mixed review of A3.3.1 to A3.3.6. The rows
# are in buskers.json, and the model is book_the_hour.py.
#
#   python3 books/code/make_a3_03_party_data.py
#
# It writes books/typeset/gen/a3-03-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib

import book_the_hour as w

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-03-party.json'
rows = w.evening()
COLS = {'Act': ['_act_id', 'stage_name', 'kind'], 'Spot': ['_spot_id', 'place', 'roof'], 'Slot': ['_spot_id*', '_hour', 'act_id*']}

# question 1: the list on the wall, and how many slots make an act a busy one
BUSY = 2
name = {a: n for a, n, _ in rows['Act']}
slots = {n: sum(name[a] == n for *_, a in rows['Slot']) for n in name.values()}
busy = sorted([n, k] for n, k in slots.items() if k > BUSY)
assert 0 < len(busy) < len([k for k in slots.values() if k])

# question 2: what the gecko types. It runs, and it meets more than one place
RAIN = 20
GECKO = ['DELETE FROM Slot', f'WHERE spot_id = 2 OR spot_id = 3 AND hour >= {RAIN};']
assert [s for s, _, roof in rows['Spot'] if roof == 'no'] == [2, 3] and 0 < w.after(GECKO)[0] < len(rows['Slot'])

# question 4: a query with one place and some of its hours
TRACE = ['SELECT Slot.hour, Act.stage_name', 'FROM Slot JOIN Act ON Slot.act_id = Act.act_id', 'WHERE Slot.spot_id = 1 AND Slot.hour BETWEEN 19 AND 21', 'ORDER BY Slot.hour DESC;']
LINES = 4                                                     # so many empty lines stand beside it
assert 0 < len(w.ask(TRACE)) <= LINES and {a for a, *_ in rows['Act']} > {a for *_, a in rows['Slot']}

# question 5: only some of the acts of this kind play so late, and one of them plays more than once
KIND, LATE = 'music', 19
late = [a for _, hour, a in rows['Slot'] if hour >= LATE and a in {a for a, _, kind in rows['Act'] if kind == KIND}]
assert len(set(late)) < len(late)

# question 6: what two acts write down after another Saturday. None is an empty cell
WATCHED = {'Bubble Bureau': [20, 100, 0], 'The Left Shoes': [60, 60, None]}
assert set(WATCHED) <= set(name.values()) and len({len(x) for x in WATCHED.values()}) == 1
assert all(mean == int(mean) for *_, mean in w.heaps(WATCHED).values())

# question 7: a slot that is free this evening, as both acts are at this hour, and the two statements of a booking
FREE, HOURS = (2, 21), 3
LATER, QUICKER = 15, 12                                       # the two acts that want it
BOOKING = ['UPDATE Act SET hours_left = hours_left - 1', f'WHERE act_id = {LATER};', f'INSERT INTO Slot VALUES ({FREE[0]}, {FREE[1]}, {LATER});']
assert not w.ask(f'SELECT * FROM Slot WHERE hour = {FREE[1]} AND (spot_id = {FREE[0]} OR act_id = {LATER} OR act_id = {QUICKER})')
assert all(w.booking(HOURS, BOOKING, QUICKER, together)[0] for together in (True, False))

data = {
    **{t.lower(): {'name': t, 'cols': COLS[t], 'rows': [list(r) for r in rows[t]]} for t in w.TABLES},
    'busy': {'name': None, 'cols': ['stage_name', 'slots'], 'rows': busy},
    'rain': RAIN, 'gecko': GECKO, 'trace': TRACE, 'lines': LINES, 'kind': KIND, 'late': LATE,
    'watched': WATCHED, 'free': list(FREE), 'hours': HOURS, 'booking': BOOKING,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'problem set A3.3: {len(rows["Slot"])} slots of {len(rows["Act"])} acts at {len(rows["Spot"])} places, and {len([GECKO, TRACE, BOOKING])} pieces of SQL that run on them; wrote {out_file.name}')
