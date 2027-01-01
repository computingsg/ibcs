"""Flat A1.1.1, The CPU crew: the answers to its fresh questions, worked out again.

The flat prints no code. Its pages were made with code/court_cpu.py, the court computer that is followed one small step
at a time, and the same model answers each question here. Nothing here reads site/fresh/a1-0101.js.
"""
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import court_cpu as court

BOARDS = court.BOARDS


def memory(pails):
    """The pails of a spec, {'4': 'LOAD 12', '12': 32}, as the list that the model takes."""
    out = [None] * court.PAILS
    for place, thing in pails.items():
        out[int(place)] = thing
    return out


def shown(pails):
    return {str(i): thing for i, thing in enumerate(pails) if thing is not None}


# ---------- question 1: two photos of one card ----------
def at_moment(card_steps, name):
    """The step of one card after which a photo with this name is taken."""
    find = {
        'copied': lambda s: s['does'] == 'PC to MAR',
        'counted': lambda s: s['does'] == 'PC counts up',
        'named': lambda s: s['does'].startswith('the number') and s['does'].endswith('to MAR'),
        'back': lambda s: s['does'] in ('the number comes back to MDR', 'AC to MDR'),
        'done': lambda s: s is card_steps[-1],
    }[name]
    hits = [s for s in card_steps if find(s)]
    assert len(hits) == 1, (name, hits)
    return hits[0]


def moment(spec):
    pails = memory(spec['pails'])
    done = []
    walk = court.steps(pails, pc=spec['from'], ac=spec['ac'])
    for s in walk:
        if s['instruction'] == 2:
            break
        done.append(s)
    assert {b: done[-1][b] for b in BOARDS} == spec['now'], 'the boards that the question shows'
    seen = {int(k): v for k, v in spec['seen'].items()}
    assert all(pails[k] == v for k, v in seen.items()), 'the pails that the question shows'
    assert spec['now']['PC'] in seen and seen[spec['now']['PC']].split()[0] != 'HALT'
    second = [s]
    for s in walk:
        if s['instruction'] != 2:
            break
        second.append(s)
        if s['stage'] == 'execute' and s['changed'] == ['AC'] or 'write' in s['does']:
            break                                   # the card is done: nothing of the next one is looked at
    out = []
    for name in spec['photos']:
        p = at_moment(second, name)
        out += [p['PC'], p['MAR'], {'text': [str(p['MDR'])]}, p['AC']]
    return out


# ---------- question 2: one wrong slip, in the address lane and in the data lane ----------
def one_card(pails, text, ac):
    """Carries out one card that lies in an empty pail. Gives back the boards after it and the pails."""
    pails = memory(pails)
    at = next(i for i in range(court.PAILS) if pails[i] is None)
    pails[at], pails[at + 1] = text, 'HALT'
    assert at + 1 not in (court.read_card(text)[1],)
    row = court.rows(pails, pc=at, ac=ac)[0]
    return row, pails


def lane(spec):
    does, pail = court.read_card(spec['card'])
    says, ac, other = spec['says'], spec['ac'], spec['other']
    out = []
    # In the address lane the slip names the pail: the crew does what the card with that number would do.
    row, pails = one_card(spec['pails'], f'{does} {says}', ac)
    out += [pails[pail], pails[other]] if does == 'STORE' else [row['MDR'], row['AC']]
    # In the data lane the slip is the number: it reaches MDR in place of what lay in the pail, or the pail in place of AC.
    if does == 'STORE':
        row, pails = one_card(spec['pails'], spec['card'], says)
        out += [pails[pail], pails[other]]
    else:
        row, pails = one_card({**spec['pails'], str(pail): says}, spec['card'], ac)
        out += [row['MDR'], row['AC']]
    for text in spec['slips']:
        if text in ('read', 'write'):
            out.append('control only')
        elif text.isdigit():
            out.append('address or data' if int(text) < court.PAILS else 'data only')
        else:
            assert court.read_card(text)            # a card that the caller can decode
            out.append('data only')
    return out


# ---------- question 3: one player goes off ----------
def players(s):
    """Every player who takes a hand in one small step, read from what the step does (as code/make_a1_0101_data.py reads it)."""
    words = s['does'].replace(',', ' ').split()
    used = {b for b in BOARDS if b in words} | set(s['changed'])
    if s['stage'] == 'decode' or 'control' in s['lanes']:
        used.add('caller')
    if 'calculator' in words:
        used |= {'calculator', 'AC', 'MDR'}
    return used


def without(pails, start, gone, after):
    """Plays until the first step that needs the player who went off after so many cards.
    Gives back the boards at the stop, the pails, and the number of cards that were carried out."""
    pails, last = memory(pails), None
    for s in court.steps(pails, pc=start):
        if s['instruction'] > after and gone in players(s):
            return last, pails, s['instruction'] - 1
        last = s
    return last, pails, last['instruction']


def short(who):
    return who.replace('the holder of ', '').replace('the ', '')


def gone(spec):
    boards, pails, cards = without(spec['pails'], spec['from'], short(spec['gone']), spec['after'])
    out = [cards, boards['PC'], pails[spec['pail']]]
    holders = ['the holder of MAR', 'the holder of MDR', 'the holder of IR', 'the holder of AC']
    fits = []
    for who in holders:
        boards, _, _ = without(spec['pails'], spec['from'], short(who), spec['later'])
        if {b: boards[b] for b in BOARDS} == spec['now']:
            fits.append(who)
    assert len(fits) == 1, ('the boards of game 2 fit', fits)
    return out + fits


# ---------- question 4: two things change places ----------
def play(pails, lanes=None, **boards):
    """Plays from these pails as far as the crew can get, and gives back the pails at the end.
    lanes: the lane in which the slips of each lane run now. Only the data lane goes both ways."""
    lanes = lanes or {}
    try:
        for s in court.steps(pails, **boards):
            back = s['does'].endswith('comes back to MDR')
            if back and lanes.get('data', 'data') != 'data':
                break
            assert back or s['lanes'] != ['data'], s
    except court.CourtStops:
        pass
    return pails


def swap(spec):
    def fresh():
        return memory(spec['pails'])

    def trade(pails, two):
        x, y = two
        pails[x], pails[y] = pails[y], pails[x]
        return pails

    pail, start = spec['pail'], spec['from']
    assert play(fresh(), pc=start)[pail] == spec['plain']
    out = [play(trade(fresh(), spec['numbers']), pc=start)[pail]]
    if isinstance(spec['second'][0], str):
        x, y = spec['second']
        out.append(play(fresh(), lanes={x: y, y: x}, pc=start)[pail])
    else:
        out.append(play(trade(fresh(), spec['second']), pc=start)[pail])
    # the third game: some cards, then the swap of two boards, then the others from PC and AC as they are now. What MAR, MDR
    # and IR show is not handed on: the model starts each fetch without it
    pails, boards = fresh(), None
    for s in court.steps(pails, pc=start):
        if s['instruction'] > spec['after']:
            break
        boards = {b: s[b] for b in BOARDS}
    x, y = spec['boards']
    boards[x], boards[y] = boards[y], boards[x]
    if isinstance(boards['PC'], int):
        pails = play(pails, pc=boards['PC'], ac=boards['AC'])
    return out + [pails[pail]]


# ---------- question 5: one job of a real machine ----------
def part(spec):
    """Each job is found among the small steps of the instruction itself: what travels, on which bus, and which register shows it."""
    p, a, n, old = spec['p'], spec['a'], spec['n'], spec['old']
    places = court.PAILS
    court.PAILS = 1000
    try:
        cells = [None] * 1000
        cells[p], cells[a] = spec['ins'], n
        if p + 1 != a:
            cells[p + 1] = 'HALT'
        steps = [s for s in court.steps(cells, pc=p, ac=old) if s['instruction'] == 1]
    finally:
        court.PAILS = places
    new = steps[-1]['AC']
    history = {b: [] for b in BOARDS}
    for s in steps:
        for b in BOARDS:
            if s[b] is not None and (not history[b] or history[b][-1] != s[b]):
                history[b].append(s[b])
    assert history == {'PC': [p, p + 1], 'MAR': [p, a], 'MDR': [spec['ins'], n], 'IR': [spec['ins']], 'AC': [old, new]}, history
    bus = {'address': {str(p), str(a)}, 'data': {spec['ins'], str(n)}}

    def who(job):
        job = job.replace('`', '').replace(',', '')
        if job.startswith('It carries'):
            if 'signal' in job or 'clock' in job:
                return 'control bus'
            thing = re.match(r'It carries (.+?) (to|from) the memory', job)[1]
            hits = [name for name, things in bus.items() if thing in things]
            assert len(hits) == 1, job
            return hits[0] + ' bus'
        if job.startswith(('It works out that', 'It tells another part')):
            return 'control unit'                                        # decoding, and the order to another part
        if re.match(r'It (adds|takes) \d+ (to|away from) \d+', job):
            x, word, y = re.match(r'It \w+ (\d+) (to|away from) (\d+)', job).groups()
            assert new == (int(y) + int(x) if word == 'to' else int(y) - int(x))
            return 'ALU'
        if job.startswith('It checks whether'):
            x = re.match(r'It checks whether (\d+) is (more|less) than (\d+)', job)
            assert int(x[1]) == new
            return 'ALU'
        # the registers: the one whose history fits
        if 'counts up' in job:
            return only(b for b in BOARDS if len(history[b]) == 2 and history[b][1:] == [history[b][0] + 1 if isinstance(history[b][0], int) else None])
        two = re.match(r'It shows (.+?) (?:at the start of the fetch|first|before the instruction) and (.+?) (?:later|after it)', job)
        if two:
            return only(b for b in BOARDS if [str(x) for x in history[b]] == [two[1], two[2]])
        if 'as soon as' in job:
            x = re.match(r'It shows (\d+) as soon as', job)[1]
            fetched = [s for s in steps if s['stage'] == 'fetch'][-1]
            return only(b for b in BOARDS if str(fetched[b]) == x)
        if 'control unit reads' in job:
            return 'IR'
        if 'takes a copy of the whole instruction' in job:
            return only(b for b in BOARDS if any(s['does'] == f'MDR to {b}' and s['stage'] == 'fetch' for s in steps))
        if 'from the instruction and the address bus' in job:
            return only(b for b in BOARDS if any(s['does'] == f'the number {a} to {b}' for s in steps))
        if 'arrives here from the memory' in job:
            return only(b for b in BOARDS if any(s['does'] == f'the card comes back to {b}' for s in steps))
        if 'goes from here to the data bus' in job:
            return 'MDR'                                                 # STORE: AC to MDR, then the number goes out
        if 'The result of the ALU' in job:
            return only(b for b in BOARDS if 'calculator' in steps[-1]['does'] and b in steps[-1]['changed'])
        raise AssertionError(job)

    return [who(job) for job in spec['jobs']]


def only(hits):
    hits = list(hits)
    assert len(hits) == 1, hits
    return hits[0]


# ---------- question 6: part of the memory moves ----------
def address(spec):
    moved = {int(k): v for k, v in spec['moved'].items()}
    before = {int(k): v for k, v in spec['memory'].items()}
    start, turn = spec['from'], spec['turn']
    after = {moved.get(x, x): thing for x, thing in before.items()}
    assert len(after) == len(before), 'two things at one address'

    def names(thing):
        return int(thing.split()[1]) if isinstance(thing, str) and ' ' in thing else None

    must = [x for x, thing in after.items() if names(thing) is not None and names(thing) not in after]   # it looks where nothing is now
    for x in must:
        after[x] = f'{after[x].split()[0]} {moved[names(after[x])]}'

    def run(cells, pc):
        places = court.PAILS
        court.PAILS = 100
        try:
            listed = [None] * 100
            for x, thing in cells.items():
                listed[x] = 'HALT' if isinstance(thing, str) and thing.startswith('JUMP') else thing   # one time round
            return list(court.steps(listed, pc=pc)), listed
        finally:
            court.PAILS = places

    steps, cells = run(after, moved.get(start, start))
    first, cells_before = run(before, start)
    assert all(cells[moved.get(x, x)] == cells_before[x] for x, thing in before.items() if isinstance(thing, int)), 'the changed program must give the same numbers'
    mine = [s for s in steps if s['instruction'] == turn]
    fetched = [s for s in mine if s['stage'] == 'fetch'][-1]
    return [fetched['PC'], fetched['MAR'], mine[-1]['MAR'], len(must)]


KINDS = {
    'A1.1.1/moment': moment,
    'A1.1.1/lane': lane,
    'A1.1.1/gone': gone,
    'A1.1.1/swap': swap,
    'A1.1.1/part': part,
    'A1.1.1/address': address,
}
