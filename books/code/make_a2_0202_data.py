"""Writes typeset/gen/a2-0202.json: what the pages of flat A2.2.2, servers, print.
The slips, the names and the tags are played by servers.py, and the players come from club.py. This file checks that the
questions have one answer each, and states none of them.   python3 books/code/make_a2_0202_data.py"""
import json
import pathlib

import club
import servers as s

books = pathlib.Path(__file__).resolve().parent.parent

# ---------- the worked example: one week of notes for Third Umbrella ----------
OLD, NEW = '17-45', '16-47'
_, badge, PEN = club.member(OLD)
assert PEN == 'Third Umbrella' and badge == 'K7' and NEW not in [m[0] for m in club.MEMBERS], 'the letterbox of the aunt is free'
NOTES, KEEP, FRIDAY, SATURDAY = [3, 2, 4, 1, 2, 5, 3], 3, 4, 5
week = s.week(NOTES, KEEP, FRIDAY)
assert sum(NOTES) == 20 and len(NOTES) == 7 and 0 < s.wrong(week) < 10 and [e.asks for e in week].count(True) == s.asked(week)
LIST = [(m[2], m[0]) for m in club.players() if club.parts(m[0])[0] == club.parts(OLD)[0]]
assert (PEN, OLD) in LIST and len(LIST) == 4

# ---------- landing 1 ----------
KEEPS = [1, 2, 3, 7]
table = [(s.asked(w), s.wrong(w)) for w in (s.week(NOTES, k, FRIDAY) for k in KEEPS)]
assert len(set(table)) == 4 and table[KEEPS.index(KEEP)] == (s.asked(week), s.wrong(week)), 'four columns, four different answers'
assert s.wrong(s.week(NOTES, 2, SATURDAY)) not in [w for _, w in table], 'the number of (b) does not stand in the table of (a)'

NAMES = ['www.tide.example', 'maps.tide.example', 'www.kite.example', 'www.tide.example', 'shop.kite.example']
dns, bare = s.Resolver(), s.Resolver(keeps=False)
steps = [dns.asks(n) for n in NAMES]
assert len(steps[0]) == 3 and len({len(bare.asks(n)) for n in NAMES}) == 1
step = lambda a, b, say, **more: {'from': a, 'to': b, 'say': say, **more}
way = {'who': ['your DNS server', 'a root server', 'server of .example', 'server of tide.example'], 'gap': 42.6, 'row': 7.7, 'steps': [
    step(0, 1, 'who knows .example?'), step(1, 0, 'ask this server', kind='tick'),
    step(0, 2, 'who knows tide.example?', t=0.75), step(2, 0, 'ask this server', kind='tick', t=0.25),   # the words keep clear of the line in the middle
    step(0, 3, 'where is www.tide.example?'), step(3, 0, 'at 192.0.2.20', kind='tick')]}
assert [x['to'] for x in way['steps'] if x['from'] == 0] == [1, 2, 3] and len(steps[0]) == 3, 'the picture shows the three questions behind the first name'

# ---------- landing 2 ----------
clock = lambda m: f'{m // 60 % 24:02}:{m % 60:02}'
SENT, EVERY, OFF, LID = 21 * 60 + 10, 30, (21 * 60, 31 * 60), 21 * 60 + 15
there = s.arrives(SENT, EVERY, OFF)
assert there - EVERY < OFF[1] <= there and clock(there) not in (clock(SENT), clock(LID), *map(clock, OFF)), 'the time is not printed anywhere'
WISHES = ['film times', 'pool times', 'film times', 'bus times', 'film times', 'pool times']
assert 1 < len(s.walks(WISHES)) < len(WISHES)
TABLETS, PICTURE = 24, 3
GUESTS, TAGS = 6, [1, 2, 3, 4]

# ---------- landing 3 ----------
RECIPE, CHANGES = {'cocoa': 450, 'sugar': 300, 'milk': 200}, [{'sugar': 280}, {'milk': 220}]
assert s.saved(RECIPE, CHANGES) != s.saved(RECIPE, CHANGES, lock=True), 'the two cards are not the same'

ROWS = ['DHCP server', 'DNS server', 'file server', 'mail server', 'proxy server', 'web server']
# that exactly one of the 64 cases fits these reports, and that none of them could be left out, is tried where the answers are kept
REPORTS = [('A', 'My new laptop has just got its IP address.'),
           ('B', 'The page of our supplier opens if I type its IP address. If I type its name, it does not.'),
           ('C', 'I have just changed a recipe and saved it. All is well.'),
           ('D', 'A customer typed the IP address of our own site, and nothing came. Yesterday it did.'),
           ('E', 'The mail from the kitchen came a minute ago.')]
assert [r.split()[0] for r in ROWS] == list(s.SERVERS)

REQUESTS, ONE, HOURS = 500, 120, 1
n = s.needed(REQUESTS, ONE)
assert (n - 1) * ONE < REQUESTS < n * ONE < (n + 1) * ONE

# ---------- landing 4, the doors and the letters ----------
DAYS, STALLS, EVERY_DAYS, SITE = 10, 40, 2, 'www.supper.example'
PLACES, LEASE = 10, 1
MOVED, GOOD, LOOK = '12:00', 24, '18:00'
LOOKED, KEPT, QUICK, SLOW = 20, 15, 2, 42
assert (KEPT * QUICK + (LOOKED - KEPT) * SLOW) % LOOKED == 0, 'the mean comes out even'

out = {
    'note': 'Made by code/make_a2_0202_data.py. It holds what the pages print, and no answers.',
    'pen': PEN, 'old': OLD, 'new': NEW, 'keep': KEEP, 'all': sum(NOTES), 'list': LIST,
    'week': [{'day': e.day, 'notes': e.notes, 'asks': e.asks, 'old': e.old, 'arrive': e.arrive} for e in week], 'asked': s.asked(week), 'wrong': s.wrong(week),
    'q1': {'keeps': KEEPS, 'given': KEEP, 'row': [s.asked(week), s.wrong(week)], 'moved': ['Friday', 'Saturday'], 'rule': 2},
    'q2': {'ladder': way, 'names': NAMES, 'given': len(steps[0])},
    'q3': {'sent': clock(SENT), 'every': EVERY, 'off': [clock(OFF[0]), clock(OFF[1])], 'lid': clock(LID)},
    'q4': {'wishes': WISHES, 'tablets': TABLETS, 'size': PICTURE},
    'q5': {'tags': TAGS, 'guests': GUESTS},
    'q7': {'recipe': RECIPE, 'changes': CHANGES, 'at': ['09:00', '09:10', '09:12', '09:15']},
    'q8': {'rows': ROWS, 'reports': REPORTS},
    'q9': {'requests': REQUESTS, 'one': ONE, 'hours': HOURS},
    'q11': {'days': DAYS, 'stalls': STALLS, 'every': EVERY_DAYS, 'site': SITE},
    'door3': {'places': PLACES, 'hours': LEASE}, 'door4': {'moved': MOVED, 'good': GOOD, 'look': LOOK},
    'letter': {'looked': LOOKED, 'kept': KEPT, 'quick': QUICK, 'slow': SLOW},
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a2-0202.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
