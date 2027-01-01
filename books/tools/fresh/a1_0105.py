"""Flat A1.1.5, The fetch, decode and execute cycle: the answers to its fresh questions, worked out again.

The flat prints no code. Its pages were made with code/court_cpu.py, the court computer that is followed one small step
at a time, and the same model answers each question here. Nothing here reads site/fresh/a1-0105.js.
"""
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import court_cpu as court


def memory(pails):
    """The pails of a spec, {'4': 'LOAD 12', '12': 32}, as the list that the model takes."""
    out = [None] * court.PAILS
    for place, thing in pails.items():
        out[int(place)] = thing
    return out


def run(pails, **how):
    """Plays the pails to the end. Gives back one row for each card that was carried out, every small step, and what stopped
    the crew: '' for HALT, or the model's own words. The list of pails is changed as the cards are carried out."""
    seen, stopped = [], ''
    try:
        for s in court.steps(pails, **how):
            seen.append(s)
    except court.CourtStops as e:
        stopped = str(e)
    rows = {}
    for s in seen:
        rows[s['instruction']] = s
    return rows, seen, stopped


# ---------- question 1: one card of the program is not the usual one ----------
def twice(spec):
    pails = memory(spec['pails'])
    rows, _, stopped = run(pails, pc=spec['from'])
    assert not stopped and len(rows) == 5
    first, second = (rows[n] for n in spec['cards'])
    return [first['PC'], first['MAR'], first['MDR'], first['AC'], second['MDR'], second['AC']] + [pails[i] for i in spec['ends']]



# ---------- question 2: the same five cards in two other orders ----------
def order(spec):
    def game(cards):
        pails = memory({**spec['numbers'], **{str(spec['from'] + i): card for i, card in enumerate(cards)}})
        _, seen, stopped = run(pails, pc=spec['from'], ac=spec['ac'])
        assert not stopped
        return seen[-1]['AC'], pails[spec['pail']]
    assert sorted(spec['first']) == sorted(spec['P']) == sorted(spec['Q']) and len({tuple(spec[o]) for o in ('first', 'P', 'Q')}) == 3
    right = game(spec['first'])[1]
    p, q = game(spec['P']), game(spec['Q'])
    which = {(True, False): 'only order P', (False, True): 'only order Q', (True, True): 'both orders', (False, False): 'neither order'}
    return [*p, *q, which[p[1] == right, q[1] == right]]



# ---------- question 3: two rules for PC on the same pails ----------
def rule(spec):
    out = []
    for up in spec['rules']:
        pails = memory(spec['pails'])
        _, seen, stopped = run(pails, pc=spec['from'], ac=spec['ac'], next_pc=lambda pc: pc + up, limit=60)
        fetched = [s['IR'] for s in seen if s['does'] == 'MDR to IR']
        assert 'cannot decode' in stopped or 'still busy' in stopped or not stopped, stopped
        assert None not in fetched, 'a rule leads to an empty pail'
        end = 'has stopped at HALT' if not stopped else 'is still busy with cards' if 'still busy' in stopped else 'is stuck at a number'
        out += [{'text': [str(fetched[1])]}, end, pails[spec['pail']]]
    return out



# ---------- question 4: things in the wrong pails ----------
STUCK = {'there is no pail': 'stuck in fetch', 'the caller cannot decode': 'stuck in decode', 'the calculator cannot use': 'stuck in execute'}


def place(spec):
    out = []
    for game in spec['games']:
        pails = memory(spec['pails'])
        if 'swap' in game:
            x, y = game['swap']
            assert pails[x] is not None and pails[y] is not None
            pails[x], pails[y] = pails[y], pails[x]
        else:
            x, card = game['put']
            assert pails[x] == 'HALT'
            pails[x] = card
        _, seen, stopped = run(pails, pc=spec['from'])
        ends = [end for words, end in STUCK.items() if stopped.startswith(words)] if stopped else ['it stops at HALT']
        assert len(ends) == 1, stopped
        out += [{'text': [str(seen[-1]['IR'])]}, ends[0], pails[spec['pail']]]
    return out



# ---------- question 6: from the registers back to the instructions ----------
def fitting(before, now):
    """Every instruction that turns one row of registers into the next, tried one by one on the model. A memory of 1,000 places."""
    out, size = [], court.PAILS
    court.PAILS = 1000
    try:
        for does in ('LOAD', 'ADD', 'SUB', 'STORE'):
            pails = [None] * court.PAILS
            pails[before['PC']], pails[before['PC'] + 1] = f"{does} {now['MAR']}", 'HALT'
            pails[now['MAR']] = now['MDR'] if does != 'STORE' else -1        # what was in the memory before a STORE is not known
            one = [s for s in run(pails, pc=before['PC'], ac=before['AC'])[1] if s['instruction'] == 1]
            signal = 'write' if 'write' in one[-1]['does'] else 'read'
            if all(one[-1][b] == now[b] for b in ('PC', 'MAR', 'MDR', 'AC')) and now['signal'] in (None, signal):
                out.append(does)
    finally:
        court.PAILS = size
    return out


def back(spec):
    rows, out = spec['rows'], []
    for before, now in zip(rows[:3], rows[1:4]):
        found = fitting(before, now)
        assert len(found) == 1 and now['signal'], found
        out.append({'text': [f"{found[0]} {now['MAR']}"]})
    assert rows[4]['signal'] is None
    last = fitting(rows[3], rows[4])
    return out + [' or '.join(last) if len(last) > 1 else 'only one fits']



# ---------- question 7: instructions of one, two or three bytes ----------
# This question leaves the court: its CPU is followed here byte by byte.
def length(text):
    """One byte for the opcode, two for an address, one for a number that stands in the instruction, and none for anything else."""
    words = text.split()
    return 3 if words[-2] == 'address' else 2 if words[-2] == 'number' else 1


def trips(spec):
    memory, starts = {}, []
    for n, text in enumerate(spec['instructions'], 1):
        starts.append(spec['start'] + len(memory))
        for i in range(length(text) if len(text.split()) > 1 else 1):
            memory[spec['start'] + len(memory)] = (n, i)
    pc, bus, after = spec['start'], {'instructions': 0, 'read': 0, 'written': 0}, []
    for n, text in enumerate(spec['instructions'], 1):
        assert memory[pc] == (n, 0), 'an opcode'
        while memory.get(pc, (0, 0))[0] == n:          # the fetch: one trip for each byte
            bus['instructions'] += 1
            pc += 1
        after.append(pc)
        if 'at address' in text:
            bus['written' if text.startswith('store') else 'read'] += 1
    which, byte = memory[spec['start'] + spec['broken']]
    order = {1: 'first', 2: 'second', 3: 'third'}[which]
    third = spec['third'] - 1
    return [starts[third], after[third], bus['instructions'], bus['read'], bus['written'],
            f'a byte of the {order} operand' if byte else f'the {order} opcode']


KINDS = {'A1.1.5/twice': twice, 'A1.1.5/order': order, 'A1.1.5/rule': rule, 'A1.1.5/place': place, 'A1.1.5/back': back,
         'A1.1.5/trips': trips}
