"""The answers to the fresh questions of flat A1.1.2 (site/fresh/a1-0102.js), worked out again with code/pegs.py.

Nothing here reads the script. Each function gets the spec of a question, lays out its job item by item, lets the
teams play it turn by turn, and returns what each blank holds, in the order of the blanks (see tools/fresh_answers.py)."""
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import pegs  # noqa: E402

FIRST = ['the champion', 'the forty', 'neither team']


def first(champion, forty):
    return FIRST[0] if champion < forty else FIRST[1] if forty < champion else FIRST[2]


# ---------- question 1: a rule that looks back ----------
def rule(spec):
    word, flags, back = spec['word'], spec['flags'], spec['back']
    line = (word * flags)[:flags]
    assert flags % len(word) == 0 and all(line[i] == line[i - back] for i in range(back, flags)), 'rule B gives another line'
    a = pegs.turns(pegs.own_places(flags), 40)
    job = [(i - back,) if i >= back else () for i in range(flags)]
    b, champion = pegs.turns(job, 40), pegs.whistles(job, 1, 5)
    return [len(a), b[0], len(b), champion, first(champion, len(b))]


# ---------- question 2: from the time back to the shape ----------
def stacks_job(heights):
    """Separate stacks: a box waits for the box under it. The lowest boxes come first."""
    job, at = [], {}
    for level in range(max(heights)):
        for s, tall in enumerate(heights):
            if level < tall:
                at[s, level] = len(job)
                job.append((at[s, level - 1],) if level else ())
    return job


def shape(spec):
    n, whistles, then = spec['boxes'], spec['whistles'], spec['then']
    shapes = [[tall] * (n // tall) for tall in range(1, n + 1) if n % tall == 0]
    found = [s for s in shapes if len(pegs.turns(stacks_job(s), 40)) == whistles]
    assert len(found) == 1, f'{len(found)} shapes of {n} boxes take {whistles} whistles'
    old = found[0]
    if 'two of the stacks become one, twice as tall' in then:
        new = old[2:] + [old[0] + old[1]]
    elif 'each stack becomes two, half as tall' in then:
        assert old[0] % 2 == 0
        new = [tall // 2 for tall in old for _ in range(2)]
    elif 'with one more box on top of each' in then:
        new = [tall + 1 for tall in old]
    else:
        new = old + [old[0]] * int(re.search(r'and (\d+) more of the same height', then).group(1))
    forty, champion = len(pegs.turns(stacks_job(new), 40)), pegs.whistles(stacks_job(new), 1, 5)
    return [old[0], len(old), forty, champion, first(champion, forty)]


# ---------- question 3: crews on a wall, or on paper chains ----------
def crew(spec):
    if spec['job'] == 'wall':
        job = pegs.wall(spec['rows'], spec['in_a_row'])
    else:
        job = stacks_job([spec['rings']] * spec['chains'])   # a ring waits for the last ring of its chain
    def time(children):
        return len(pegs.turns(job, children))
    best = time(len(job))
    smallest = next(k for k in range(1, len(job) + 1) if time(k) == best)
    return [time(k) for k in spec['crews']] + [smallest, time(spec['join']) - time(spec['join'] + 40)]


# ---------- question 4: one total from many cards ----------
def piled(cards, piles):
    """Every pile is added up card after card, and then the totals of the piles, one after another. One item is one sum."""
    job, totals = [], []
    for start in range(piles):
        pile, last = range(start, cards, piles), None   # dealt one by one, round and round
        for _ in pile[1:]:
            job.append(() if last is None else (last,))
            last = len(job) - 1
        totals.append(last)
    done = [t for t in totals if t is not None]
    so_far = totals[0]
    for t in totals[1:]:
        job.append(tuple(done) + ((so_far,) if so_far is not None else ()))   # the last child begins when every pile has its total
        so_far = len(job) - 1
    return job


def pairs(spec):
    n = spec['cards']
    sums = pegs.turns(pegs.in_pairs(n), 40)
    row, left = [], n
    for s in sums:
        row.append(str(left))
        left -= s
    assert left == 1
    return [row, len(sums), sum(sums)] + [len(pegs.turns(piled(n, k), 40)) for k in spec['piles']]


# ---------- question 5: a screen in place of the court ----------
def pixels(spec):
    wide, high, cores, speed, rate, then = (spec[k] for k in ('wide', 'high', 'cores', 'pixels_a_millisecond', 'pictures_a_second', 'then'))

    def one_picture(wide, high, cores):
        share = divmod(wide * high, cores)
        assert share[1] == 0, 'the cores cannot share the pixels equally'
        ms = 0   # the clock of one core: in every millisecond it finishes some of its pixels
        left = share[0]
        while left > 0:
            left -= speed
            ms += 1
        assert left == 0, 'not a whole number of milliseconds'
        return share[0], ms

    def verdict(ms, rate):   # all the pictures of a second, one after another
        assert ms * rate != 1000, 'just in time: the question would be unfair'
        return 'in time' if ms * rate < 1000 else 'too slow'
    share, ms = one_picture(wide, high, cores)
    w2, h2, c2, r2 = {
        'The player turns the picture down to half the width and half the height': (wide / 2, high / 2, cores, rate),
        'The player turns the picture up to twice the width and twice the height': (wide * 2, high * 2, cores, rate),
        'The next phone has a GPU with twice as many cores of the same kind': (wide, high, cores * 2, rate),
        'The player asks for twice as many pictures a second': (wide, high, cores, rate * 2),
        'The player asks for only half as many pictures a second': (wide, high, cores, rate / 2)}[then]
    later = one_picture(w2, h2, c2)[1]
    return [share, ms, verdict(ms, rate), later, verdict(later, r2)]


# ---------- question 6: what an item waits for, job by job ----------
def in_groups(groups):
    """Each item needs every item of the group before its own."""
    job, before = [], ()
    for size in groups:
        job += [before] * size
        before = tuple(range(len(job) - size, len(job)))
    return job


def joined(files):
    return pegs.own_places(files) + [tuple(range(files))]


def table_rows(rows, wide=6):
    """Each number needs two numbers of the row above: the one over it and the next one."""
    return [() if r == 0 else ((r - 1) * wide + c, (r - 1) * wide + (c + 1) % wide) for r in range(rows) for c in range(wide)]


def smaller_and_smaller(pictures):
    """Square pictures, each half as wide and half as high as the last. A pixel needs the four pixels that it covers."""
    job, last, side = [], None, 2 ** (pictures - 1)
    for _ in range(pictures):
        here = {}
        for y in range(side):
            for x in range(side):
                here[x, y] = len(job)
                job.append(() if last is None else tuple(last[2 * x + a, 2 * y + b] for a in (0, 1) for b in (0, 1)))
        last, side = here, side // 2
    return job


# what the page says of a job, and its items with what each one needs. Of a flock, a cloth, a map or a layer a few items are enough
JOBS = [
    (r'A phone looks for faces in (\S+) photos\.', 'one photo', pegs.own_places),
    (r'A map app works out how far each of (\S+) bus stops is from your phone, in a straight line\.', 'one bus stop', pegs.own_places),
    (r'A library turns the scans of (\S+) old pages into text\.', 'one page', pegs.own_places),
    (r'An office turns (\S+) exam marks into grades\. One table says which marks get which grade\.', 'one mark', pegs.own_places),
    (r'A shop checks whether the totals on (\S+) receipts are right\.', 'one receipt', pegs.own_places),
    (r'A school puts its logo into the corner of each of the (\S+) pictures of a film\.', 'one picture', pegs.own_places),
    (r'A studio draws the (\S+) pictures of a short film\. Its plan says where every figure stands in each picture\.', 'one picture', pegs.own_places),
    (r'A program finds the prime numbers from 10,001 to (\S+)\. It tries to divide each number by smaller ones\.', 'one number', lambda n: pegs.own_places(n - 10000) if 10000 < n < 11000 else None),
    (r'A web shop turns (\S+) prices from dollars into yen\. All of them use the rate of this morning\.', 'one price', pegs.own_places),
    (r'A website makes a small copy of each of (\S+) photos\.', 'one photo', pegs.own_places),
    (r'A chatbot writes an answer of (\S+) words\. Before it chooses a word, it reads all the words that are there already\.', 'one word', lambda n: [tuple(range(i)) for i in range(n)]),
    (r'A program reads the last of (\S+) records\. Each record holds the address of the next, and only the address of the first is known\.', 'reading one record', pegs.after_the_last),
    (r'A robot crosses loose stones in (\S+) steps\. Before each step, its camera looks at how it stands after the last one\.', 'one step', pegs.after_the_last),
    (r'A program shows a saved board game after turn (\S+)\. The file holds only the moves, so the program plays every turn from the start\.', 'one turn', pegs.after_the_last),
    (r'A program starts with the number 27\. It halves an even number, and it turns an odd number into 3 times the number plus 1\. It does this (\S+) times, each time with the last result\.', 'one new number', pegs.after_the_last),
    (r'A program looks for the best speed of a pump in (\S+) tests\. It chooses the speed for a test from the result of the last test\.', 'one test', pegs.after_the_last),
    (r'A program seals (\S+) records\. The seal of a record is a number worked out from its text and from the seal of the record before it\.', 'one seal', pegs.after_the_last),
    (r'A game works out where a ball is at (\S+) moments\. It gets each place and speed from those of the moment before\.', 'one moment', pegs.after_the_last),
    (r'A message is locked (\S+) times, each lock around the one before\. A program opens all the locks\.', 'one lock', pegs.after_the_last),
    (r'A website spreads a long list over (\S+) pages\. Each page shows the address of the next one\. A program downloads them all, and it knows only where page 1 is\.', 'one page', pegs.after_the_last),
    (r'A photo app blurs a photo (\S+) times\. Each time, a pixel gets its new colour from the pixels around it in the last version of the photo\.', 'one pixel in one blur', lambda n: pegs.flood(4, 3, n)),
    (r'A neural network of (\S+) layers looks at a photo\. The first layer reads the photo\. Each neuron of a later layer adds up results of the layer before\.', 'one neuron', lambda n: in_groups([5] * n)),
    (r'A game moves the 300 birds of a flock (\S+) times\. Before each move, a bird looks at where all the others are after the last move\.', 'one bird in one move', lambda n: in_groups([6] * n)),
    (r'A film studio works out how a flag moves in the wind: 2,500 points, for (\S+) pictures\. Each point moves by where the points beside it were in the picture before\.', 'one point in one picture', lambda n: pegs.flood(4, 3, n)),
    (r'A program is built from (\S+) files\. Each file is translated without the others\. Then one last step joins all the results\.', 'one file, or the last step', joined),
    (r'A program has (\S+) sorted lists\. It merges them two by two, and goes on with the longer lists in the same way until one list is left\.', 'one merge', pegs.in_pairs),
    (r'A program fills (\S+) rows of a large table\. Each number is the sum of two numbers in the row above, and the row above the first is given\.', 'one number', table_rows),
    (r'A map app makes (\S+) smaller and smaller pictures of a map\. Each pixel is the average of four pixels in the picture that is one size larger\.', 'one pixel', smaller_and_smaller),
    (r'A bank works out a total for each of its (\S+) branches\. From these it works out a total for each of 9 towns, and from those the total for the whole country\.', 'one total', lambda n: in_groups([n, 9, 1])),
    (r'A model of a forest fire has 900 squares and runs for (\S+) hours\. Whether a square burns depends on the squares beside it an hour before\.', 'one square in one hour', lambda n: pegs.flood(4, 3, n)),
]


def waits(spec):
    out = []
    for text, item in spec['jobs']:
        found = [(m, job) for rx, one, job in JOBS for m in [re.fullmatch(rx, text)] if m and one == item]
        assert len(found) == 1, f'{len(found)} jobs are described as: {text} ({item})'
        m, job = found[0]
        items = job(int(m.group(1).replace(',', '')))
        busy = pegs.turns(items, len(items))   # more cores than items
        out += ['all at the same time' if len(busy) == 1 else 'one after another' if max(busy) == 1 else 'group after group', len(busy)]
    return out


KINDS = {'A1.1.2/rule': rule, 'A1.1.2/shape': shape, 'A1.1.2/crew': crew, 'A1.1.2/pairs': pairs, 'A1.1.2/pixels': pixels,
         'A1.1.2/waits': waits}
