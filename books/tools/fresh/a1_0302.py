"""The answers to the fresh questions of unit A1.3.2 (site/fresh/a1-0302.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The functions are told from the words of a line, by rules of which exactly one
must fit. The card is played on the store of code/desk_log.py, the rights and the battery with its two functions; the
programs in RAM are followed with the time of their last use."""
import re
import sys
from fractions import Fraction

import printed

sys.path.insert(0, str(printed.books / 'code'))
import desk_log as DESK  # noqa: E402

# ---------- question 1: what a line is about ----------
LINE = {
    'memory management': r'\bRAM\b',
    'device management': r'\bdriver\b',
    'scheduling': r'\bthe CPU (for a short moment|back after|first|before|next)|has the CPU\b',
    'file system': r'\bin (the|a|one) folder\b|A table on it says',
    'security': r'\ballowed to\b',
    'background operations': r'nobody has to ask for it',
    'graphical user interface': r'\bwindow\b|\bicon\b',
    'virtualization': r'acts as six computers|as a second computer',
    'networking': r'\bpackets?\b',
    'accounting': r'\bso far\b',
}


def told(line, rules):
    found = [name for name, rule in rules.items() if re.search(rule, line)]
    assert len(found) == 1, (line, found)
    return found[0]


def pairs(spec):
    answers = [told(line, LINE) for pair in spec['pairs'] for line in pair['lines']]
    assert len(set(answers)) == 6 and len({p['thing'] for p in spec['pairs']}) == 3
    return answers


# ---------- question 2: what is missing ----------
SIGN = {
    'memory management': r'writes its numbers over|\bRAM\b|data of a spreadsheet has landed',
    'device management': r'does not know how to speak to it|no program gets a page from it|stays black|does not notice it',
    'scheduling': r'stands still|only the first one ever gets on|Music stops for seconds|keeps the CPU to itself',
    'file system': r'no folder shows the letter|at the same place on the drive|not where on the drive|make a new folder',
    'security': r'with any password|without any rights|although you have said no|change the accounts',
    'background operations': r'made every night|asks for them by hand|start every night by itself|while nobody works',
    'graphical user interface': r'nothing to click|A click on an icon does nothing|windows cannot be moved|lost their buttons',
    'virtualization': r'used to act as five|second operating system|needs an old operating system|exist only as software',
    'networking': r'no web page opens|neither can send a file|from the internet does not begin|nothing of it reaches your friends',
    'accounting': r'how much battery each|who has used how much|how much mobile data|0 minutes of CPU time',
}


def broken(spec):
    answers = [told(sign, SIGN) for sign in spec['signs']]
    assert len(set(answers)) == 5
    return answers


# ---------- question 3: programs in RAM, by the time of their last use ----------
def follow(clicks, places):
    last, rows = {}, []                                      # program: the click at which it was used last
    for now, program in enumerate(clicks):
        came, left = program not in last, None
        if came and len(last) == places:
            left = min(last, key=last.get)
            del last[left]
        last[program] = now
        rows.append((program if came else 'none', left or 'none'))
    return rows


def room(spec):
    now, more = follow(spec['clicks'], spec['places']), follow(spec['clicks'], spec['places'] + 1)
    counts = [sum(came != 'none' for came, _ in rows) for rows in (now, more)]
    seconds = [n * spec['move'] for n in counts]
    work = len(spec['clicks']) * spec['work']
    assert work not in seconds
    return [[came for came, _ in now[4:]], [left for _, left in now[4:]], counts[0], seconds[0], counts[1], seconds[1], *('the moving' if s > work else 'the work' for s in seconds)]


# ---------- question 4: the card, block by block, as the store of the unit's pages ----------
def card(spec):
    size, owner = spec['size'], {}
    for f in spec['files']:
        owner.update({b: f['name'] for b in f['blocks']})
    store = DESK.Store(size, [f'{owner.get(b, "empty")} {b}' for b in range(1, size + 1)])
    for b in range(1, size + 1):
        if b not in owner:
            store.strike(f'empty {b}')
    pieces = [f'{spec["deleted"]} {b}' for b, name in sorted(owner.items()) if name == spec['deleted']]

    def state():
        return len(store.free()), sum(store.holds(p) for p in pieces)

    for p in pieces:
        store.strike(p)
    free, there = state()
    blocks = [str(store.put(f'{spec["saved"]} part {n}')) for n in range(spec['needs'])]
    free_now, there_now = state()
    return [free, there, blocks, there_now, free_now, 'all of it' if there_now == len(pieces) else 'only a part' if there_now else 'nothing']


# ---------- question 6: the rights of whoever starts a program ----------
NEEDS = {'read': 'R', 'open': 'R', 'change': 'W', 'delete': 'W', 'add': 'W'}
FOLDER = {'price': 'Prices', 'complaint': 'Complaints', 'wage': 'Wages', 'timetable': 'Timetable', 'receipt': 'Receipts', 'cost': 'Costs', 'menu': 'Menu', 'order': 'Orders', 'stock': 'Stock',
          'feeding plan': 'Feeding plan', 'accident': 'Accidents', 'bill': 'Bills'}


def rights(spec):
    DESK.RIGHTS = {folder: dict(zip(spec['who'], row)) for folder, row in zip(spec['folders'], spec['table'])}
    answers, still = [], 0
    for act in spec['acts']:
        folder = [name for word, name in FOLDER.items() if word in act]
        assert len(folder) == 1, act
        can = [who for who in spec['who'] if DESK.works(who, folder[0], NEEDS[act.split()[0]])]
        answers.append('nobody' if not can else 'all three' if len(can) == 3 else f'{can[0]} only' if len(can) == 1 else ' and '.join(can))
        still += spec['uses'] in can
    return answers + [still]


# ---------- question 7: the battery ----------
def battery(spec):
    apps = {name: (on, back) for name, on, back in spec['apps']}
    percent = DESK.shares(apps)
    units = {name: (on * 10, back * 4) for name, (on, back) in apps.items()}
    total = sum(map(sum, units.values()))
    top = max(percent, key=percent.get)
    assert list(percent.values()).count(percent[top]) == 1 and sum(percent.values()) == 100
    without = total - units[top][1]
    saved = Fraction(100 * (total - without), total)
    assert saved.denominator == 1
    return [total, percent[spec['asks']], top, 'while it was on the screen' if units[top][0] > units[top][1] else 'while it worked in the background', without, int(saved)]


KINDS = {'A1.3.2/pairs': pairs, 'A1.3.2/broken': broken, 'A1.3.2/room': room, 'A1.3.2/card': card, 'A1.3.2/rights': rights, 'A1.3.2/battery': battery}
