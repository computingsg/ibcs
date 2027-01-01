"""Writes typeset/gen/a1-0105.json: the scenario of flat A1.1.5, the fetch, decode and execute cycle.
The court computer and its small steps come from court_cpu.py. This script runs the cards of every question on it, keeps
the states that the pages print, and checks that every question has the property that it needs.
This file states no answers.   python3 books/code/make_a1_0105_data.py"""
import json
import pathlib

import court_cpu as court

books = pathlib.Path(__file__).resolve().parent.parent
OF_THE_COURT = court.PAILS

# Team A3: pail 8 holds its points, pail 9 the points that it loses, pail 10 the points for its cheer. The score goes to pail 11.
START, WON, LOST, CHEER, SCORE = 3, 8, 9, 10, 11
A3 = {3: f'LOAD {WON}', 4: f'SUB {LOST}', 5: f'ADD {CHEER}', 6: f'STORE {SCORE}', 7: 'HALT', WON: 46, LOST: 18, CHEER: 25}


def run(cards, **how):
    """Plays the cards: the small steps, the pails after the game, and the reason if the crew gets stuck (or None)."""
    pails, done = [cards.get(i) for i in range(court.PAILS)], []
    try:
        for s in court.steps(pails, **{'pc': START, **how}):
            done.append(s)
    except court.CourtStops as why:
        return done, pails, str(why)
    return done, pails, None


def trips(steps):
    return sum('data' in s['lanes'] for s in steps)


def last(steps, n):
    """The state when instruction n has been carried out."""
    return [s for s in steps if s['instruction'] == n][-1]


def changed(cards, **new):
    return {**cards, **{int(k[1:]): v for k, v in new.items()}}


# The worked example: one row for each card, with the boards after its fetch and after its execute stage.
steps, pails, stuck = run(A3)
assert stuck is None and pails[SCORE] == A3[WON] - A3[LOST] + A3[CHEER]
numbers = [A3[WON], A3[LOST], A3[CHEER], pails[SCORE], last(steps, 2)['AC']]
assert len(set(numbers)) == 5 and all(n not in range(court.PAILS) for n in numbers), 'no number may look like the number of a pail'
rows = []
for n in range(1, steps[-1]['instruction'] + 1):
    mine = [s for s in steps if s['instruction'] == n]
    fetch, end = [s for s in mine if s['stage'] == 'fetch'][-1], mine[-1]
    touched = {b for s in mine if s['stage'] == 'execute' for b in s['changed']}
    rows.append({'fetch': {b: fetch[b] for b in ('MAR', 'MDR', 'IR', 'PC')}, 'execute': {b: end[b] for b in ('MAR', 'MDR', 'AC')},
                 'touched': sorted(touched), 'trips': trips(steps[:end['n']])})
assert len(rows) == 5 and rows[-1]['trips'] == trips(steps) == 9, 'the line under the table prints this number in words'
assert all(r['fetch']['MDR'] == r['fetch']['IR'] for r in rows)
assert sum(len(s['lanes']) > 0 and 'data' in s['lanes'] and s['stage'] == 'fetch' for s in steps) == 5, 'five trips for cards, four for numbers'
second = last(steps, 2)
assert A3[4].startswith('SUB') and [s['does'].split(',')[0] for s in steps if s['instruction'] == 2 and s['stage'] == 'execute'] == [
    f'the number {LOST} to MAR', 'the address goes out', 'the number comes back to MDR', 'the calculator puts the result on AC']
worked = {'cards': [A3[i] for i in range(START, START + 5)], 'pails': [A3.get(i) for i in range(court.PAILS)], 'rows': rows,
          'boards': {b: second[b] for b in court.BOARDS}, 'before': last(steps, 1)['AC']}

# Question 1: a team that plays its joker. The points that it has won are added twice.
B1 = changed(A3, p4=f'ADD {WON}', p5=f'SUB {LOST}', p8=37, p9=16)
del B1[CHEER]
joker, joker_pails, stuck = run(B1)
assert stuck is None and joker_pails[SCORE] == 2 * B1[WON] - B1[LOST] and joker_pails[WON] == B1[WON]
assert last(joker, 1)['MAR'] == last(joker, 2)['MAR'] and last(joker, 2)['AC'] != last(joker, 1)['AC']
assert len({last(joker, n)['AC'] for n in (1, 2, 3)}) == 3
q1 = {'cards': [B1[i] for i in range(START, START + 5)], 'won': B1[WON], 'lost': B1[LOST],
      'first': {b: last(joker, 1)[b] for b in ('PC', 'MAR', 'MDR', 'AC')}}

# Question 2: the same five cards in two new orders. Both leave the same number on AC, and only one leaves it in pail 11.
ORDERS = {'P': [0, 2, 1, 3, 4], 'Q': [0, 1, 3, 2, 4]}
orders = {}
for name, order in ORDERS.items():
    cards = [worked['cards'][i] for i in order]
    game, after, stuck = run({**A3, **{START + i: card for i, card in enumerate(cards)}})
    assert stuck is None
    orders[name] = {'cards': cards, 'second': last(game, 2)['AC'], 'end': game[-1]['AC'], 'score': after[SCORE]}
assert orders['P']['end'] == orders['Q']['end'] == pails[SCORE] and orders['P']['second'] != orders['Q']['second']
assert (orders['P']['score'] == pails[SCORE]) != (orders['Q']['score'] == pails[SCORE]), 'one order is right and the other is not'
assert all(o['cards'] != worked['cards'] for o in orders.values())

# Question 3: two other rules for PC. One crew never stops, the other stops as if all were well. Both leave pail 11 empty.
RULES = {'stay as you are': lambda pc: pc, 'go up by 2': lambda pc: pc + 2}
ends = {}
for rule, next_pc in RULES.items():
    game, after, stuck = run(A3, next_pc=next_pc, limit=50)
    assert after[SCORE] is None
    ends[rule] = stuck is None
assert sorted(ends.values()) == [False, True]

# Question 4: cards and numbers that end up in the wrong pails. The stages differ, and one of the three scores is there.
TICKET = 12
SWAPS = {'A': (5, CHEER), 'B': (5, LOST)}
wind = {name: changed(A3, **{f'p{a}': A3[b], f'p{b}': A3[a]}) for name, (a, b) in SWAPS.items()}
wind['C'] = changed(A3, p7=TICKET)
found = {}
for name, cards in wind.items():
    game, after, stuck = run(cards)
    assert stuck, f'game {name} must get stuck'
    # a card that cannot be decoded is on IR after its fetch; a card that is used as a number is found in the execute stage
    found[name] = ('decode' if 'decode' in stuck else 'execute', game[-1]['IR'], after[SCORE])
assert len({f[0] for f in found.values()}) == 2 and len({f[1] for f in found.values()}) == 3
assert sum(f[2] is not None for f in found.values()) == 1

# Question 5: the crew is called away after its second card. Only the next pail and the result so far are needed to go on.
away = last(steps, 2)
rest, after, stuck = run(A3, pc=away['PC'], ac=away['AC'])
assert stuck is None and after[SCORE] == pails[SCORE], 'the other boards are not needed'
assert run(A3, pc=away['PC'])[2] is not None, 'without AC the crew cannot go on'

# Question 6: a weighbridge, in kg, in a CPU with more places than the court. Its registers are printed, and the program is asked for.
court.PAILS = 96
TRUCK = {20: 'LOAD 40', 21: 'SUB 41', 22: 'STORE 42', 23: 'HALT', 40: 21460, 41: 13280, 43: 7350}
truck, after, stuck = run(TRUCK, pc=20, ac=TRUCK[43])
assert stuck is None and after[42] == TRUCK[40] - TRUCK[41]
# The row before shows another address than 42: if it showed 42, it would also show what 42 holds, and only one instruction would fit the last row.
registers = [{'PC': 20, 'MAR': 43, 'MDR': TRUCK[43], 'AC': TRUCK[43]}] + [{b: last(truck, n)[b] for b in ('PC', 'MAR', 'MDR', 'AC')} for n in (1, 2, 3)]


def fits(before, now):
    """Every instruction that turns the registers of one row into those of the next."""
    a, m, n = before['AC'], now['MDR'], now['MAR']
    return [name for name, mdr, ac in (('LOAD', m, m), ('ADD', m, a + m), ('SUB', m, a - m), ('STORE', a, a)) if (mdr, ac) == (m, now['AC'])]


assert [len(fits(registers[i], registers[i + 1])) for i in range(3)] == [1, 1, 2], 'only the third row fits two instructions'

# Question 7: a CPU whose instructions have different lengths, in bytes. The page prints the first row in full.
CODE = [('load the number at address 500', 3), ('add 5', 2), ('store the result at address 500', 3)]
pc, calculator = 200, []
for what, size in CODE:
    calculator.append({'what': what, 'operand': size - 1, 'at': pc, 'next': pc + size})
    pc += size
assert len({row['operand'] for row in calculator}) == 2

# The exam-style question: a docking station that counts its bicycles. The count is read from address 80 and written back there.
# Address 83 holds the number of its docks. These instructions do not use it, so the reads are not simply the rows of the diagram.
BIKES = {60: 'LOAD 80', 61: 'ADD 81', 62: 'SUB 82', 63: 'STORE 80', 80: 18, 81: 7, 82: 11, 83: 24}
station, after, stuck = run({**BIKES, 64: 'HALT'}, pc=60)
assert stuck is None and after[80] == BIKES[80] + BIKES[81] - BIKES[82] < BIKES[83] and len({after[80], *BIKES.values()}) == 9
four = [s for s in station if s['instruction'] <= 4]
reads = sum('data' in s['lanes'] and 'write' not in s['does'] for s in four)
assert reads + 1 == trips(four) and reads != len(BIKES), 'the number of reads is not simply the number of places'
q8 = {'boards': {b: last(station, 1)[b] for b in court.BOARDS}, 'memory': [[a, BIKES[a]] for a in sorted(BIKES)]}
court.PAILS = OF_THE_COURT

# The joke: one second of a 3 GHz CPU at the pace of the court, one whistle every two seconds.
SECONDS_A_WHISTLE, TICKS = 2, 3_000_000_000
years = TICKS * SECONDS_A_WHISTLE / (365.25 * 24 * 3600)
assert round(years, -1) == 190

data = {'start': START, 'won': A3[WON], 'lost': A3[LOST], 'cheer': A3[CHEER], 'worked': worked, 'q1': q1,
        'q2': {name: orders[name]['cards'] for name in orders}, 'q3': list(RULES), 'q4': {'swaps': SWAPS, 'ticket': TICKET},
        'q6': registers, 'q7': [calculator[0]] + [{k: row[k] for k in ('what', 'operand')} for row in calculator[1:]], 'q8': q8,
        'years': round(years, -1)}
out = books / 'typeset' / 'gen' / 'a1-0105.json'
out.write_text(json.dumps(data, ensure_ascii=False) + '\n')
print(f'{len(steps)} small steps for five cards, and {len(orders) + len(RULES) + len(wind) + 1} more games. Wrote typeset/gen/{out.name}.')
