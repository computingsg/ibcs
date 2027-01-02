"""Five slips on a board, read by the book's own guard: code/first_fit.py, which also reads the rules of the firewall on the
pages. site/labs/a2-0401.js goes along the board by itself."""
from first_fit import ANY, BACK, CLUES, GIFTS, IN, NOTES, Rule, decide, fits, read

SLIPS = {'V': Rule(ANY, CLUES, IN), 'W': Rule('Postbox 45', ANY, IN), 'X': Rule('Postbox 30', ANY, BACK),
         'Y': Rule(ANY, GIFTS, BACK), 'Z': Rule(ANY, ANY, BACK)}
BOX = {'n': NOTES, 'g': GIFTS, 'c': CLUES}
EVENINGS = ('61c 45g 30c 12g 45n 30n', '45c 30g 88n 45g 61c 30c', '30c 12n 30n 61g 45n 30g',
            '88c 30c 12c 45g 61c 88g', '12n 61g 30n 88g 45c 12g', '45g 30g 45n 30c 45c 30n')


def run(s):
    names = ['VWXYZ'[place] for place in s['order']]
    rules = [SLIPS[name] for name in names]
    out = {'marks': [], 'by': [], 'goes': [], 'come': 0}
    for note in EVENINGS[s['evening'] - 1].split():
        sender, box = 'Postbox ' + note[:2], BOX[note[2]]
        number, action = decide(rules, sender, box)
        seen = read(rules, sender, box)
        marks = ['no'] * (len(seen) - 1) + [action]
        for rule in rules[number:]:                                # what hangs under the slip that decides
            marks.append(f'({rule.action})' if fits(rule, sender, box) else '')
        out['marks'].append(marks)
        out['by'].append(names[number - 1])
        out['goes'].append(action)
        out['come'] += action == IN
    return out
