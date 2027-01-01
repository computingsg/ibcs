# Checks the numbers that flat A1.3.7 prints against the model in helper_machines.py, and writes them
# to books/typeset/gen/a1-0307.json.
#
#   python3 books/code/make_a1_0307_data.py
#
# Only what is printed on the pages goes into that file: the count at the gate of the worked example, the week of the alarm
# and the first mornings of the garden. Answers to the questions are not made here. They are checked by a separate file
# that is kept out of this repository.
import json
import pathlib

from helper_machines import Pass, garden, inside, mistakes, one_beam, two_beams

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-0307.json'

# ---- the worked example: who goes through the gate, and what one beam makes of it
ROOM = 200
GATE = [Pass('A father carries his daughter in.', 2), Pass('Two friends come in, arm in arm.', 2), Pass('A boy runs in.', 1),
        Pass('He runs out again, for his cap.', 1, 'out'), Pass('He runs back in.', 1), Pass('Later the boy goes home.', 1, 'out')]
counter, people = one_beam(GATE), inside(GATE)
GUESS = 5                                                          # the guess is about the first five passes
assert counter[GUESS - 1] == people[GUESS - 1] and counter[:GUESS - 1] != people[:GUESS - 1]        # right, by luck
assert counter[-1] > people[-1] and max(people) < ROOM
together = sum(p.people - 1 for p in GATE[:GUESS])                 # people whom the beam missed
boy = sum(p.who.startswith(('A boy', 'He ')) for p in GATE[:GUESS])                                 # how often the beam counts one boy
assert (together, boy) == (2, 3) and GUESS - boy + together + 1 == people[GUESS - 1]                # the text beside the table says both in words

# ---- question 2: a second beam for the same five passes. The better counter is further off
assert two_beams(GATE[:GUESS])[-1] != people[GUESS - 1]

# ---- question 3: one week in front of the alarm. All readings are invented
THINGS = {'gecko': 12, 'sheet': 24, 'cat': 44}
PERSONS = {'crawls': 36, 'walks': 62, 'runs': 85}
LIMITS = [10, 30, 50]
readings = list(THINGS.values()) + list(PERSONS.values())
assert len(set(readings)) == len(readings) and not set(readings) & set(LIMITS) and all(0 < r < 100 for r in readings)
rows = [mistakes(limit, THINGS.values(), PERSONS.values()) for limit in LIMITS]
assert len({tuple(r.values()) for r in rows}) == 3 and all(sum(r.values()) for r in rows)           # three different rows, none without a mistake
assert max(THINGS.values()) > min(PERSONS.values())                # so no limit is free of mistakes

# ---- question 4: one probe for two beds, and the gecko has moved it
GARDEN = dict(start=50, loses={'sunny': 10, 'shady': 5}, below=30, water=20)
MORNINGS, SHOWN = 6, 2
wrong, runs = garden(MORNINGS, 'shady', GARDEN['start'], GARDEN['loses'], GARDEN['below'], GARDEN['water'])
assert runs == [MORNINGS] and min(wrong['sunny']) < min(wrong['shady'])
right, often = garden(30, 'sunny', GARDEN['start'], GARDEN['loses'], GARDEN['below'], GARDEN['water'])
assert min(right['sunny']) > 0 and right['shady'][-1] > right['shady'][0] and len(often) > 10       # for 4(c): back in its bed, and still not right

out = {
    'gate': dict(room=ROOM, guess=GUESS, passes=[dict(who=p.who, counter=c, inside=n) for p, c, n in zip(GATE, counter, people)]),
    'alarm': dict(things=[dict(what=k, reading=v) for k, v in THINGS.items()], persons=[dict(what=k, reading=v) for k, v in PERSONS.items()], limits=LIMITS),
    'garden': dict(GARDEN, mornings=MORNINGS, shown={bed: log[:SHOWN] for bed, log in wrong.items()}),
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'flat A1.3.7: the gate, the alarm and the garden agree with the model; wrote {out_file.name}')
