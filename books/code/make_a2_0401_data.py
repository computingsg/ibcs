"""Writes typeset/gen/a2-0401.json: what the pages of flat A2.4.1, Firewalls and NAT, print.
The lists are read by first_fit.py, and the players come from club.py. This file checks that the numbers of the
questions are what the questions say, and states no answers.   python3 books/code/make_a2_0401_data.py"""
import ipaddress
import json
import pathlib
from itertools import product

import club
from first_fit import (ANY, BACK, BOXES, CLUES, FIREWALL, GIFTS, GUARD, IN, NOTES, Notebook, Router, Rule, decide, fits, read)
from one_postbox import ADDRESS, FAR, NEAR, is_private

books = pathlib.Path(__file__).resolve().parent.parent
NEW = 'Postbox 45', 'Postbox 30'                    # two postboxes that no rule names
LETTERS = 'ABCDEFGHI'


def public(*addresses):
    """Our examples take their public addresses from the blocks of RFC 5737 only."""
    blocks = [ipaddress.ip_network(b) for b in ('192.0.2.0/24', '198.51.100.0/24', '203.0.113.0/24')]
    assert all(any(ipaddress.ip_address(a) in b for b in blocks) for a in addresses)


def words(rules):
    return [[r.sender or 'anybody', r.box or 'any', r.action] for r in rules[:-1]] + [['anything else', '', rules[-1].action]]


# ---------- the worked example: four notes on Monday, and the same list for packets ----------
monday = [(NEAR, NOTES), (FAR, CLUES), (NEW[0], CLUES), (NEW[0], GIFTS)]
worked = []
for letter, (sender, box) in zip(LETTERS, monday):
    number, action = decide(GUARD, sender, box)
    worked.append({'note': letter, 'from': sender, 'box': box, 'reads': read(GUARD, sender, box), 'goes': action})
assert {w['reads'][-1][0] for w in worked} == {1, 2, 3, 4}, 'each rule decides once'
packets = [[r.sender or 'any', r.box or 'any', r.action] for r in FIREWALL]
assert [(a == 'allow') for *_, a in packets] == [(r.action == IN) for r in GUARD], 'the two lists say the same'
yours = [['192.0.2.33', 443], ['198.51.100.24', 25]]
public(ADDRESS[FAR], ADDRESS[NEAR], *(a for a, _ in yours))

# ---------- landing 1: nine notes ----------
tuesday = [(NEAR, CLUES), (FAR, GIFTS), (NEW[1], NOTES), (NEAR, GIFTS), (FAR, NOTES)]
kind = lambda sender, box: (sender if sender in (NEAR, FAR) else ANY, box)
assert {kind(*n) for n in monday + tuesday} == set(product((NEAR, FAR, ANY), BOXES)) and len(monday + tuesday) == 9, 'the nine notes are all kinds, once each'
MELT = Rule(NEAR, GIFTS, BACK)
helper = GUARD[:3] + [MELT] + GUARD[3:]
assert len(helper) == 5 and fits(MELT, NEAR, GIFTS) and not fits(MELT, NEAR, NOTES)

# ---------- landing 2: the notebook, two kinds of list, and a list that is lost ----------
BOOK = [('Monday', '12-08', NEAR), ('Tuesday', '17-45', NEAR), ('Tuesday', '15-23', NEW[0])]
COMES = [('Tuesday', NEAR, '12-08'), ('Wednesday', NEAR, '12-08'), ('Wednesday', NEW[0], '17-45'), ('Wednesday', NEW[0], '15-23')]
for _, player, _ in BOOK:
    club.member(player)
assert all(evening in Notebook.EVENINGS and club.member(player) for evening, _, player in COMES)

THURSDAY = [(198, 4, 'friendly', 'yes'), (45, 2, 'friendly', 'yes'), (61, 3, 'friendly', 'no, new today'), (192, 5, 'nasty', 'yes'), (30, 1, 'nasty', 'yes'), (77, 6, 'nasty', 'no, new today')]
LIST_A, LIST_B = [n for n, _, k, seen in THURSDAY if k == 'nasty' and seen == 'yes'], [n for n, _, k, seen in THURSDAY if k == 'friendly' and seen == 'yes']
total = sum(n for _, n, _, _ in THURSDAY)
assert total == 21 and len(LIST_A) == len(LIST_B) == 2

SLIPS = {'P': Rule(FAR, ANY, BACK), 'Q': Rule(ANY, CLUES, IN), 'R': Rule(NEAR, ANY, IN), 'S': Rule(ANY, GIFTS, BACK)}
FRIDAY = [(FAR, CLUES, IN), (NEAR, GIFTS, BACK), (FAR, GIFTS, BACK), (NEAR, CLUES, IN)]
assert all(any(fits(s, sender, box) for s in SLIPS.values()) for sender, box, _ in FRIDAY), 'the last rule decides none of them'

# ---------- landing 3: real networks ----------
SHARE = Router(first_port=41001)
HUT = {'laptop': '192.168.5.4', 'camera': '192.168.5.20', 'router': '203.0.113.60', 'server': '198.51.100.30', 'stranger': '192.0.2.77', 'farmer': '198.51.100.88'}
port = SHARE.out(HUT['laptop'], HUT['server'], 443)
assert port == 41001 and is_private(HUT['laptop']) and is_private(HUT['camera'])
public(HUT['router'], HUT['server'], HUT['stranger'], HUT['farmer'])
hut = {'nodes': {
    'L': {'at': [34, 6], 'kind': 'laptop', 'name': 'laptop', 'sub': HUT['laptop'], 'side': 'left'}, 'C': {'at': [34, 21], 'kind': 'camera', 'name': 'camera', 'sub': HUT['camera'], 'side': 'left'},
    'R': {'at': [66, 13], 'kind': 'router', 'name': 'router', 'sub': HUT['router']}, 'I': {'at': [98, 13], 'kind': 'cloud', 'name': 'the internet'},
    'S': {'at': [126, 6], 'kind': 'server', 'name': 'a server', 'sub': HUT['server'], 'side': 'right'}, 'X': {'at': [126, 21], 'kind': 'laptop', 'name': 'a stranger', 'sub': HUT['stranger'], 'side': 'right'}},
    'links': [{'a': a, 'b': b} for a, b in ('LR', 'CR', 'RI', 'IS', 'IX')], 'zones': [{'around': ['L', 'C', 'R'], 'name': 'the hut'}]}
EDGE = ['Somebody on the internet tries one port of the office after another.',
        'Somebody in the office types a password into a false HTTPS page.',
        'A visitor plugs in a memory stick with a harmful program.',
        'That program calls its owner on port 50123.',
        'It copies itself to the next computer in the office.']

# ---------- landing 4, and the doors ----------
ARCHIVE = [Rule('198.51.100.0/24', 22, 'allow'), Rule(ANY, 443, 'allow'), Rule('203.0.113.77', ANY, 'block'), Rule(ANY, ANY, 'block')]
TRIES = [['203.0.113.77', 443], ['198.51.100.9', 22], ['192.0.2.18', 22]]
public(*(a for a, _ in TRIES))
assert all(decide(ARCHIVE, a, p) for a, p in TRIES), 'the list decides about every packet'
SHOPS = {'rules': 140, 'lost': 60, 'keep': 140 - 60, 'minutes': 5, 'times': 2}

data = {'note': 'Made by code/make_a2_0401_data.py. It holds what the pages print, and no answers.',
        'guard': words(GUARD), 'worked': worked, 'packets': packets, 'yours': yours,
        'q1': [[letter, sender, box] for letter, (sender, box) in zip(LETTERS[len(monday):], tuesday)],
        'q3': words(helper), 'q4': {'book': BOOK, 'comes': COMES},
        'q5': {'rows': THURSDAY, 'total': total, 'A': LIST_A, 'B': LIST_B}, 'q6': {'slips': {k: [r.sender or 'anybody', r.box or 'any', r.action] for k, r in SLIPS.items()}, 'book': FRIDAY},
        'q7': {'ports': {'notes': 25, 'clues': 443}, 'slips': ['from Postbox 192, for notes: in', 'from anybody, for notes: back'], 'false': ADDRESS[NEAR]},
        'q8': {**HUT, 'port': port, 'tries': 41500, 'login': [8443, 443], 'map': hut}, 'q9': EDGE,
        'q11': {'rules': [[r.sender or 'any', r.box or 'any', r.action] for r in ARCHIVE], 'tries': TRIES, 'computers': 14}, 'shops': SHOPS,
        'letter': '192.168.4.9'}
assert is_private(data['letter'])
target = books / 'typeset' / 'gen' / 'a2-0401.json'
target.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('wrote', target.relative_to(books))
