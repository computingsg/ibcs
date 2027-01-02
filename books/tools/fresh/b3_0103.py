"""The answers to the fresh questions of flat B3.1.3 (site/fresh/b3-0103.js), worked out again from the printed code.

Nothing here reads the script. Each function gets the spec of a question, runs the printed class with the values of
the spec, and returns what each blank holds, in the order of the blanks (see tools/fresh_answers.py)."""
import printed

G = printed.gen('b3-0103')
PARTY = printed.gen('b3-01-party')
CHAIR = G['py_chair'][:16]                       # the class of the worked example, without the statements under it
assert CHAIR[0] == 'class Chair:' and G['py_chair'][17] == 'print(Chair.buys(4))'


def run(lines, more=None):
    """Runs printed lines and gives back the names that they make."""
    space = dict(more or {})
    exec('\n'.join(lines), space)
    return space


def chairs(spec):
    lines = spec['lines']
    space = run(printed.change(CHAIR, [(2, 'minutes = 5', f"minutes = {spec['minutes']}")]))
    rows = []
    for line in lines:
        exec(line, space)
        rows.append(([space[name].left for name in ('chair1', 'chair2', 'chair3') if name in space], space['Chair'].sessions))
    middle, end = rows[spec['mid'] - 1], rows[-1]
    assert len(end[0]) == 3 and end[1] == len(lines) - 3 and 3 < spec['mid'] < len(lines)
    return [[str(x) for x in middle[0]], middle[1], [str(x) for x in end[0]], end[1], space[f"chair{spec['box']}"].coins]


CART = PARTY['py_cart']                          # the class of the problem set of this level


def cart(spec):
    space = run(printed.change(CART, [(2, 'sticks = 4', f"sticks = {spec['cup']}")]))
    cup, said, joined = space['Cart'], {}, None
    for no, line in enumerate(spec['lines'], start=1):
        name, spins = line.split('.')[0], line.endswith('.spin()')
        scoops, sticks = (space[name].get_scoops() if spins else None), cup.sticks
        exec(line, space)
        if line.startswith('green = '):
            joined = cup.sticks
        if spins:
            gone = (scoops - space[name].get_scoops(), sticks - cup.sticks)
            assert gone in ((1, 1), (0, 0)), 'one scoop and one stick go together'
            assert gone == (1, 1) or (scoops == 0) != (sticks == 0), 'a call that did nothing has one reason'
            said[no] = 'it made a candy floss' if gone == (1, 1) else 'no sugar was left' if scoops == 0 else 'no stick was left'
    assert 0 < joined < spec['cup'], 'the green cart finds a cup that is neither full nor empty'
    return [joined, [str(space[name].get_scoops()) for name in ('pink', 'blue', 'green')], cup.sticks] + [said[no] for no in spec['asked']]


def notice(spec):
    space = run(printed.change(CHAIR, [(2, 'minutes = 5', f"minutes = {spec['minutes']}")]) + ['chair1 = Chair()', 'chair2 = Chair()'])
    one, two, row = space['chair1'], space['chair2'], space['Chair']
    for c, n in ((one, spec['had'][0]), (two, spec['had'][1])):
        for _ in range(n):
            c.insert_coin()
    kept = lambda: [{k: v for k, v in vars(x).items() if isinstance(v, int)} for x in (row, one, two)]
    wrote = None
    for i, line in enumerate(spec['lines'], start=1):
        before = kept()
        exec(line, space)
        changed = [a != b for a, b in zip(before, kept())]
        if i == spec['line']:
            assert sum(changed) == 1 and ' = ' in line, 'the assignment changes one copy'
            wrote = ('the one copy of the class', 'the copy of chair 1', 'the copy of chair 2')[changed.index(True)]
    assert sum('insert_coin' in line for line in spec['lines']) == 2 and len(spec['lines']) == 3
    end = [one.left, two.left, space[f"chair{spec['box']}"].coins, row.sessions, wrote]
    left = one.left, two.left
    one.insert_coin()
    two.insert_coin()
    return end + [one.left - left[0], two.left - left[1]]


def count(spec):
    was = 'Chair.sessions = Chair.sessions + 1'

    def after(line):
        """The printed class with another counting line, and the program run to its end: what it prints, and the chairs."""
        edits = [(12, was, line)] + ([(3, 'sessions = 0', f"sessions = {spec['start']}")] if spec['start'] else [])
        said = []
        space = run(printed.change(CHAIR, edits) + spec['lines'], {'print': said.append})
        return said, [space[name] for name in ('chair1', 'chair2', 'chair3') if name in space]

    said, chairs_ = after(spec['line'])
    assert len(said) == len(chairs_) + 1
    own = sum('sessions' in vars(c) for c in chairs_)
    java, its = after(spec['line'].replace('self.sessions', 'Chair.sessions'))     # Java: a static attribute named through an object is the one of the class
    assert set(java) == {spec['start'] + sum(c.coins for c in its)} and not any('sessions' in vars(c) for c in its)
    return said + [own + 1, java[0]]


def before(spec):
    def printed_by(lines):
        said = []
        run(printed.change(CHAIR, [(2, 'minutes = 5', f"minutes = {spec['minutes']}")]) + lines, {'print': said.append})
        assert len(said) == 3
        return said

    java = [line.replace('chair1.minutes', 'Chair.minutes').replace('chair2.minutes', 'Chair.minutes') for line in spec['lines']]   # Java: one `minutes`, by whatever name
    return printed_by(spec['lines']) + printed_by(java)


BIB = G['py_bib']


def back(spec):
    """Tries every moment at which the helper's line can have run, and keeps those that give what the screen shows."""
    start, to, next_ = spec['start'], spec['to'], spec['next']
    lines = printed.change(BIB, [(2, 'next_number = 1', f'next_number = {start}')])
    early, middle, late = spec['shown']
    found = set()
    for first in range(0, max(spec['shown']) - start + 8):       # bibs made before the line
        space = run(lines)
        numbers = [space['Bib']().number for _ in range(first)]
        exec(f'Bib.next_number = {to}', space)
        while space['Bib'].next_number < next_:
            numbers.append(space['Bib']().number)
        since = len(numbers) - first
        for i, a in enumerate(numbers):
            for j, b in enumerate(numbers[i + 1:], start=i + 1):
                for k, c in enumerate(numbers[j + 1:], start=j + 1):
                    if (a, b, c) == (early, middle, late):
                        ran = ('before early', 'between early and middle', 'between middle and late', 'after late')[sum(x < first for x in (i, j, k))]
                        found.add((ran, since, i, numbers.count(spec['ask'])))
    assert len(found) == 1, (spec, found)
    return list(found.pop())


# The cases of Q10, typed from their sentences: what one object of the class needs, and what another one needs at the same time.
CASES = {
    'The gym lets nobody run for more than 30 minutes, on any treadmill. At busy times it changes the limit for all of them.': (30, 30),
    'At one treadmill, every runner gets the same time. The treadmills by the window stop after 20 minutes, and the others after 40.': (20, 40),
    'Every game of the tournament starts with 10 minutes for each player. Last year it was 15.': (10, 10),
    'Two groups play in one hall. The clocks of the beginners start with 15 minutes, and the others with 10.': (15, 10),
    'All the barbecue pits of the park cost the same. In December the fee goes up at every pit on the same day.': ('the fee', 'the fee'),
    'At one barbecue pit, every family pays the same. A pit with a shelter costs $8 more than a pit without one.': ('the fee and $8', 'the fee'),
    'The laboratory has one model of microscope only. Each of them makes things up to 400 times larger.': (400, 400),
    'The old microscopes make things up to 400 times larger, and the new ones up to 1,000 times.': (400, 1000),
    'An hour costs the same at every table of the club. After 6 p.m. the price goes up at all the tables.': ('the price', 'the price'),
    'At one table, every player pays the same. An hour at a new table costs $4 more than an hour at an old one.': ('the price and $4', 'the price'),
    'Before each race, the marshal sets one top speed for all the go-karts on the track.': ('one speed', 'one speed'),
    'Two kinds of go-kart share the track. Those for children stop at 20 km/h, and the others at 50 km/h.': (20, 50),
    'A booking lasts 30 minutes, whichever table of the hall it is for.': (30, 30),
    'The table by the door may be booked for 60 minutes at a time, and the other tables for 30.': (60, 30),
    'The club grows moss in glass jars, as small gardens. All the jars are watered on the same day, once in 14 days.': (14, 14),
    'The club grows small gardens in glass jars. The jars with ferns get water every 7 days, and those with a cactus every 30 days.': (7, 30),
    'In every study pod of the library, the lamp goes off 5 minutes after the last movement. The library set this once, for all the pods.': (5, 5),
    'In a study pod the lamp goes off by itself. Each person who sits down sets the minutes for that pod.': ('what this person set', 'what that person set'),
    'At the ice rink, a pair of skates costs the same to hire in every size. On Mondays all the pairs cost less.': ('the price', 'the price'),
    'At the ice rink, hockey skates cost $2 more to hire than figure skates, in every size.': ('the price and $2', 'the price'),
}


def whose(spec):
    """Writes each value through the class, first for one object and then for another. One copy serves when both still read their own."""
    can, copies = [], {}
    for row, (name, _, case) in enumerate(spec['rows'], start=1):
        here, there = CASES[case]
        space = run([f'class {name}:', '    pass', 'one = ' + name + '()', 'other = ' + name + '()'])
        kind = space[name]
        for need in (here, there):
            kind.value = need
        serves = space['one'].value == here and space['other'].value == there
        can.append('can' if serves else 'cannot')
        for asked, many in spec['asked']:
            if asked == row:                     # as many objects, and a copy in each of them where one does not serve all
                objects = [kind() for _ in range(many)]
                if not serves:
                    del kind.value
                    for i, x in enumerate(objects):
                        x.value = (here, there)[i % 2]
                copies[row] = ('value' in vars(kind)) + sum('value' in vars(x) for x in objects)
    assert sorted(copies) == [row for row, _ in spec['asked']]
    return can + [copies[row] for row, _ in spec['asked']]


KINDS = {'B3.1.3/chairs': chairs, 'B3.1.3/cart': cart, 'B3.1.3/notice': notice, 'B3.1.3/count': count, 'B3.1.3/before': before, 'B3.1.3/back': back,
         'B3.1.3/whose': whose}
