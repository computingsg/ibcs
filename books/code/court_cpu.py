"""The court computer of Blk A1: a CPU played by people at the estate's telematch, with sixteen pails for its memory.

The caller is the control unit, the calculator is the ALU, five players hold the boards PC, IR, MAR, MDR and AC, and
runners in three lanes are the address bus, the data bus and the control bus. A pail holds one card: an instruction
such as "LOAD 9", or a whole number. This file follows a program one small step at a time, in the order that lesson
A1.1.5 of the site teaches. The pages of Blk A1 take their tables from it, and it states no answer.

  steps(memory)   every small step: its stage, what moves, the lanes that carry it, and the five boards after it
  rows(memory)    one row for each instruction: the boards when it is done, and the trips to the pails so far
"""
PAILS = 16
CARDS = ('LOAD', 'ADD', 'SUB', 'STORE', 'HALT')
BOARDS = ('PC', 'MAR', 'MDR', 'IR', 'AC')


class CourtStops(Exception):
    """The crew cannot go on: a card that is no instruction, or a pail that is not there."""


def read_card(card):
    """An instruction card in its two parts: ('LOAD', 9), ('HALT', None). Any other card cannot be decoded."""
    words = str(card).split()
    if words and words[0] in CARDS:
        if words[0] == 'HALT' and len(words) == 1:
            return 'HALT', None
        if words[0] != 'HALT' and len(words) == 2 and words[1].isdigit() and int(words[1]) < PAILS:
            return words[0], int(words[1])
    raise CourtStops(f'the caller cannot decode the card "{card}"')


def steps(memory, pc=0, ac=None, limit=200, next_pc=lambda pc: pc + 1):
    """Follows the program from pail `pc`. memory: a list of cards, pail 0 first. It is changed as the program runs.
    next_pc: what the board PC shows after a fetch, so that a page can ask what happens when it is not counted up.
    Each step is a dict: n, instruction (1, 2, 3 ...), stage, does, lanes, and the five boards after the step."""
    memory += [None] * (PAILS - len(memory))
    boards = {'PC': pc, 'MAR': None, 'MDR': None, 'IR': None, 'AC': ac}
    n = 0

    def step(stage, does, lanes=(), **changed):
        nonlocal n
        n += 1
        boards.update(changed)
        return dict(n=n, instruction=instruction, stage=stage, does=does, lanes=list(lanes), changed=list(changed), **boards)

    for instruction in range(1, limit + 1):
        if not 0 <= boards['PC'] < PAILS:
            raise CourtStops(f'there is no pail {boards["PC"]}')
        yield step('fetch', 'PC to MAR', MAR=boards['PC'])
        yield step('fetch', 'the address goes out, with "read"', ('address', 'control'))
        yield step('fetch', 'the card comes back to MDR', ('data',), MDR=memory[boards['MAR']])
        yield step('fetch', 'MDR to IR', IR=boards['MDR'])
        yield step('fetch', 'PC counts up', PC=next_pc(boards['PC']))
        what, pail = read_card(boards['IR'])
        yield step('decode', f'the caller reads {boards["IR"]}')
        if what == 'HALT':
            yield step('execute', 'the crew stops')
            return
        yield step('execute', f'the number {pail} to MAR', MAR=pail)
        if what == 'STORE':
            yield step('execute', 'AC to MDR', MDR=boards['AC'])
            yield step('execute', 'the address and the number go out, with "write"', ('address', 'data', 'control'))
            memory[pail] = boards['MDR']
            continue
        yield step('execute', 'the address goes out, with "read"', ('address', 'control'))
        yield step('execute', 'the number comes back to MDR', ('data',), MDR=memory[pail])
        number = boards['MDR']
        if not isinstance(number, int):
            raise CourtStops(f'the calculator cannot use the card "{number}" as a number')
        if what == 'LOAD':
            yield step('execute', 'MDR to AC', AC=number)
        else:
            if boards['AC'] is None:
                raise CourtStops('AC is empty')
            yield step('execute', 'the calculator puts the result on AC', AC=boards['AC'] + number if what == 'ADD' else boards['AC'] - number)
    raise CourtStops(f'the crew is still busy after {limit} instructions')


def rows(memory, **how):
    """One row for each instruction that was carried out: {'instruction', 'PC', 'MAR', 'MDR', 'IR', 'AC', 'trips'}.
    trips: how many times a card or a number has gone between the crew and the pails, from the start of the program."""
    out, trips = [], 0
    for s in steps(memory, **how):
        trips += 'data' in s['lanes']
        row = {'instruction': s['instruction'], **{b: s[b] for b in BOARDS}, 'trips': trips}
        if out and out[-1]['instruction'] == s['instruction']:
            out[-1] = row
        else:
            out.append(row)
    return out


if __name__ == '__main__':
    pails = ['LOAD 9', 'ADD 10', 'STORE 11', 'HALT', None, None, None, None, None, 20, 3]
    for s in steps(pails):
        print(s['n'], s['stage'], '|', s['does'], '|', ', '.join(s['lanes']), '|', *(f'{b}={s[b]}' for b in BOARDS))
    print(pails[11], rows(['LOAD 9', 'ADD 10', 'STORE 11', 'HALT', None, None, None, None, None, 20, 3])[-1])
