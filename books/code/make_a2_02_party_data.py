# Works out what the problem set of A2.2 prints: the mixed review of A2.2.1 to A2.2.4. The model is port_night.py.
#
#   python3 books/code/make_a2_02_party_data.py
#
# It writes books/typeset/gen/a2-02-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib

import port_night as p
from first_bits import longest, shared
from servers import Resolver

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a2-02-party.json'

CAMERAS, OPERATORS, VEHICLES = 8, 3, 60                       # cameras on each crane; people in the control room; vehicles without a driver
COPY = 0.5                                                    # minutes: one copy of the map on its way
SWAP = (12, 40)                                               # two vehicles: one has the new map, the other still the old one
GATE, PREFIX = '203.0.113.', 27                               # the gate has a switch, a recorder and four cameras, and no router
RECORDER, AT = 35, [40, 51, 62, 30]                           # the last numbers of their addresses
PORTS = {'Cranes': [1, 8], 'Canteen': [9, 12]}                # the groups of switch B
WRONG = {'crane': 9, 'its port': 10, 'the screen’s port': 3}  # after the cleaning
CRANE_PART = '198.51.100.192/28'                              # the addresses of the cranes
NAMES = ['time.heron.example', 'rain.gull.example', 'fog.gull.example']
KEEP, OFF = 10, 2                                             # minutes: a vehicle keeps an answer; the DNS server is off

cranes = len(p.CRANES)

# question 1: with and without the cable, something differs and something stays
breaks = [dict(cut=[('A', p.ROOM)]), dict(off=['B']), dict(off=[p.ROOM])]
before, after = ([len(p.lost(p.yard(more), **b)) for b in breaks] for more in ([], [('A', 'B')]))
assert before != after and len(set(before)) == 2 and sum(x != y for x, y in zip(before, after)) == 1

# question 2: the two ways differ when copies travel at the same time
ways = [p.alone(VEHICLES, COPY), p.copies(VEHICLES, COPY)]
assert all(w == int(w) for w in ways) and ways[0] > 5 * ways[1] and p.copies(VEHICLES, COPY, lines=1) == int(p.copies(VEHICLES, COPY, lines=1))

# question 3: three cameras reach the recorder, and one does not
addresses = [GATE + str(n) for n in [RECORDER, *AT]]
assert [p.talk(addresses[0], a, PREFIX) for a in addresses[1:]] == [True, True, True, False] and shared(addresses[0], addresses[-1]) < PREFIX
assert len(p.free(PREFIX, addresses[0], addresses)) > 20

# question 4: both plugs are in a port of the other group
group = lambda port: next(g for g, (a, b) in PORTS.items() if a <= port <= b)
assert group(WRONG['its port']) == 'Canteen' and group(WRONG['the screen’s port']) == 'Cranes'
assert PORTS['Cranes'][1] - PORTS['Cranes'][0] + 1 >= 6 + 1, 'six cranes and the cable to switch C'

# question 5: the part of the cranes is the smallest one that holds them, and a few more fit
assert int(CRANE_PART.split('/')[1]) == longest(cranes) and 0 < p.places_left(CRANE_PART, cranes) < cranes

# question 6: the names need different numbers of questions, and some of the vehicles ask while the server is off
server = Resolver()
asked = [server.asks(n) for n in NAMES]
assert len({len(a) for a in asked}) == len(NAMES) and not any(server.asks(n) for n in NAMES)
empty = {len(p.without(VEHICLES, KEEP * 60, (t, t + OFF * 60))) for t in range(0, 3600, 10)}
assert len(empty) == 1 and 0 < empty.pop() < VEHICLES, 'the minute does not matter'

data = {
    'cranes': cranes, 'half': cranes // 2, 'cameras': CAMERAS, 'operators': OPERATORS, 'vehicles': VEHICLES, 'copy': COPY, 'swap': list(SWAP),
    'gate': GATE, 'prefix': PREFIX, 'recorder': RECORDER, 'at': AT,
    'ports': PORTS, 'wrong': list(WRONG.values()),
    'crane_part': CRANE_PART,
    'names': NAMES, 'keep': KEEP, 'off': OFF, 'apart': KEEP * 60 // VEHICLES,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print(f'problem set A2.2: {cranes} cranes, {VEHICLES} vehicles, five addresses at the gate and {len(NAMES)} names agree with the model; wrote {out_file.name}')
