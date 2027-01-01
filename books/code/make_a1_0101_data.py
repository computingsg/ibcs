"""Writes typeset/gen/a1-0101.json: the scenario of flat A1.1.1, the CPU crew.
The court computer and its small steps come from court_cpu.py. This script runs the cards of the flat on it, keeps the
states that the pages print, and checks that every question has the property that it needs.
This file states no answers.   python3 books/code/make_a1_0101_data.py"""
import json
import pathlib

import court_cpu as court

books = pathlib.Path(__file__).resolve().parent.parent

# The egg and spoon race. Pail 12 holds the eggs that are left, pail 13 the eggs broken in this race.
START, EGGS, BROKEN = 4, 12, 13
CARDS = {4: f'LOAD {EGGS}', 5: f'SUB {BROKEN}', 6: f'STORE {EGGS}', 7: 'HALT', EGGS: 32, BROKEN: 9}


def pails():
    """A fresh set of sixteen pails, before the first whistle."""
    return [CARDS.get(i) for i in range(court.PAILS)]


game = pails()
steps = list(court.steps(game, pc=START))
by_instruction = {n: [s for s in steps if s['instruction'] == n] for n in {s['instruction'] for s in steps}}
assert [s['IR'] for n in by_instruction for s in by_instruction[n][-1:]] == [CARDS[i] for i in range(4, 8)]
assert game[EGGS] == CARDS[EGGS] - CARDS[BROKEN] and all(game[i] == pails()[i] for i in range(16) if i != EGGS)

# The worked example: the fetch of the first card, five small steps.
fetch = [s for s in by_instruction[1] if s['stage'] == 'fetch']
assert len(fetch) == 5 and fetch[0]['MAR'] == START and fetch[-1]['IR'] == CARDS[START]
changed = {b for s in fetch for b in s['changed']}
slips = sum(len(s['lanes']) for s in fetch)
assert len(changed) == 4 and slips == 3, 'the line under the table prints both numbers in words'
worked = {
    'start': {'PC': START},
    'rows': [{'n': i + 1, **{b: s[b] for b in ('PC', 'MAR', 'MDR', 'IR')}, 'changed': s['changed']} for i, s in enumerate(fetch)],
    'changed': len(changed), 'slips': slips,
}

# Question 1: three moments of the second card. The page prints photo 1, and only the names of the boards of the others.
second = by_instruction[2]
first_moment = second[0]
assert first_moment['does'] == 'PC to MAR' and first_moment['PC'] == first_moment['MAR']
after_fetch = [s for s in second if s['stage'] == 'fetch'][-1]
assert after_fetch['PC'] != after_fetch['MAR'], 'the two boards must differ in photo 2'
done = second[-1]
assert len({done[b] for b in ('MAR', 'MDR', 'AC')}) == 3, 'photo 3 needs three different numbers'
assert done['AC'] not in range(court.PAILS), 'the result must not look like the number of a pail'
q1 = {'photo1': {b: first_moment[b] for b in ('PC', 'MAR')}, 'photo2': ['PC', 'MAR'], 'photo3': ['MAR', 'MDR', 'AC']}

# Question 2: one slip that could be either, and one that could not.
EITHER, ONLY_ONE = 12, 40
assert EITHER in range(court.PAILS) and ONLY_ONE not in range(court.PAILS)
assert ONLY_ONE not in {s[b] for s in steps for b in court.BOARDS}, 'the second slip must not repeat a number of this game'


# Question 3: the parts that each card needs, read off the small steps.
def parts(card_steps):
    """Every part that takes a hand in these steps: boards, lanes, the caller and the calculator."""
    used = set()
    for s in card_steps:
        words = s['does'].replace(',', ' ').split()
        used |= {b for b in court.BOARDS if b in words} | set(s['changed']) | {lane + ' lane' for lane in s['lanes']}
        if s['stage'] == 'decode' or 'control' in s['lanes']:
            used.add('caller')
        if 'calculator' in words:
            used |= {'calculator', 'AC', 'MDR'}
        if 'AC' in words:
            used.add('AC')
    return used


needs = {CARDS[START + n - 1]: parts(by_instruction[n]) for n in by_instruction}
fetch_needs = parts(fetch)
crew = ['caller', 'calculator', *court.BOARDS]


def still_work(missing):
    return [card for card, used in needs.items() if missing not in used]


rows = {who: still_work(who) for who in ('calculator', 'MDR')}
assert rows['calculator'] != rows['MDR'] and len(rows['calculator']) not in (0, 4)
only_halt = [who for who in crew if still_work(who) == ['HALT']]
assert len(only_halt) == 1 and only_halt[0] not in fetch_needs and only_halt[0] not in rows, 'the last part of question 3 must have one answer'

# Question 4: the two lanes change places. A lane that goes only to the pails cannot bring anything back.
TO_THE_PAILS, BOTH_WAYS = {'out'}, {'out', 'back'}
trips = [('address to the pails', 'address', 'out'), ('number from MDR to a pail', 'data', 'out'), ('card from a pail to MDR', 'data', 'back')]
right_signs = {'address': TO_THE_PAILS, 'data': BOTH_WAYS}
swapped = {'address': BOTH_WAYS, 'data': TO_THE_PAILS}
assert all(way in right_signs[lane] for _, lane, way in trips)
assert len({way in swapped[lane] for _, lane, way in trips}) == 2, 'after the swap the trips must not all give the same answer'

# The exam-style question: a taxi meter. The fare so far is in the accumulator, in cents. Its memory has more places than
# the court, and its addresses are not those of the game, so that the diagram repeats no answer of question 1.
MEMORY = 32
meter = {'fare': 1046, 'step': 26, 'flag_down': 500, 'instruction': 'ADD 31', 'at': 20, 'next': 'STORE 30', 'fare_at': 30, 'step_at': 31}
assert not {meter['at'], meter['at'] + 1, meter['fare_at'], meter['step_at']} & {START, START + 1, START + 2, START + 3, EGGS, BROKEN}
memory = [None] * MEMORY
memory[meter['at']], memory[meter['at'] + 1], memory[meter['at'] + 2] = meter['instruction'], meter['next'], 'HALT'
memory[meter['fare_at']], memory[meter['step_at']] = meter['fare'], meter['step']
court.PAILS, PAILS_OF_THE_COURT = MEMORY, court.PAILS
sums = list(court.steps(memory, pc=meter['at'], ac=meter['fare']))
court.PAILS = PAILS_OF_THE_COURT
assert next(s for s in sums if s['does'].startswith('the calculator'))['AC'] == meter['fare'] + meter['step']
assert (meter['fare'] - meter['flag_down']) % meter['step'] == 0, 'the fare is a flag-down fare and a whole number of steps'
ready = [s for s in sums if s['stage'] == 'decode'][0]                     # the instruction has been fetched and decoded
meter['boards'] = {b: ready[b] for b in court.BOARDS}

# Door 1: flags that are up or down.
FLAGS = 4
assert 2 ** FLAGS == court.PAILS
door1 = {'flags': [1, 1, 0, 0], 'pails': 32, 'more': 1024, 'wires': 16}
assert int(''.join(map(str, door1['flags'])), 2) in range(court.PAILS)
assert all((n & (n - 1)) == 0 for n in (door1['pails'], door1['more']))

data = {'pails': pails(), 'start': START, 'eggs': CARDS[EGGS], 'broken': CARDS[BROKEN], 'worked': worked, 'q1': q1,
        'slips': {'either': EITHER, 'one': ONLY_ONE}, 'q3': {'cards': list(needs), 'gone': list(rows)},
        'trips': [t[0] for t in trips], 'meter': meter, 'door1': door1}
out = books / 'typeset' / 'gen' / 'a1-0101.json'
out.write_text(json.dumps(data, ensure_ascii=False) + '\n')
print(f'{len(steps)} small steps run on the court. Wrote typeset/gen/{out.name}.')
