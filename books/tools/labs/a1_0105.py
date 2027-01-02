"""Rain on one board. site/labs/a1-0105.js plays the game with a blank board until somebody needs it. Here the crew of
code/court_cpu.py plays the whole game in the dry, and then its small steps are read from the moment of the rain on: if
somebody looks at the board before something new is written on it, the crew gets stuck there."""
import court_cpu as court

CARDS = ['LOAD 12', 'ADD 13', 'STORE 15', 'HALT']
LEFT = {'PC': 4, 'MAR': 7, 'MDR': 'HALT', 'IR': 'HALT', 'AC': 48}     # the boards from the game before


def looks(does):
    """The boards that somebody has to look at, from the words that court_cpu has for a small step."""
    if does.endswith(('comes back to MDR', 'the crew stops')):
        return set()
    if does.startswith('the caller reads') or does.startswith('the number ') and does.endswith('to MAR'):
        return {'IR'}
    if 'go out' in does:
        return {'MAR', 'MDR'}
    if 'goes out' in does:
        return {'MAR'}
    if does.startswith('the calculator'):
        return {'AC', 'MDR'}
    return {does.split()[0]}                                          # PC to MAR, MDR to IR, PC counts up, AC to MDR, MDR to AC


def run(s):
    pails = [None] * 4 + CARDS + [None] * 4 + [34, 27, None, None]
    steps = list(court.steps(pails, pc=4, ac=LEFT['AC']))
    for i, x in enumerate(steps):
        x['whistle'] = 1 + sum(y['instruction'] == x['instruction'] for y in steps[:i])
    card, board = [c.split()[0] for c in CARDS].index(s['card']), s['b']

    def shown(x):
        return {b: LEFT[b] if x[b] is None else x[b] for b in court.BOARDS}
    now = next(i for i, x in enumerate(steps) if x['instruction'] == card + 1 and x['whistle'] == s['w'])
    out = {'boards': shown(steps[now]), 'where': 'nowhere', 'card': -1, 'at': 0, 'anew': 0}
    fresh, end = False, len(steps) - 1
    for i in range(now + 1, len(steps)):
        x = steps[i]
        if board in looks(x['does']):
            out.update(where=x['stage'], card=x['instruction'] - 1, at=x['whistle'])
            end = i - 1
            break
        if board in x['changed']:
            fresh = True
            out['anew'] = x['whistle'] if x['instruction'] == card + 1 else 0
            break
    out['end'] = {**shown(steps[end]), **({} if fresh else {board: ''})}
    wrote = [i for i, x in enumerate(steps) if 'write' in x['does']]
    out['score'] = pails[15] if wrote[0] <= end else None
    return out
