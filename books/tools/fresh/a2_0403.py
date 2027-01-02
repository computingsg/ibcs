"""The answers to the fresh questions of unit A2.4.3 (site/fresh/a2-0403.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The checks in a row and the updates come from code/two_checks.py, the model of
the unit's own pages. A filter is given one thing after the other. An update goes out day by day. A plan against harmful
connections is played with every connection. Passwords are counted by writing them down one after the other, as far as that
goes. Each proof, each measure and each fear is known by the words in it: the words of one answer, and of no other, must be
there."""
import re
import sys
from fractions import Fraction
from itertools import combinations

import printed

sys.path.insert(0, str(printed.books / 'code'))
import two_checks as CHECKS  # noqa: E402


def number(x):
    x = Fraction(x)
    assert x.denominator == 1, 'not a whole number: ' + str(x)
    return int(x)


# ---------- question 1: the model of the page, with the checks of the question ----------
def row(spec):
    checks = [{'name': 'check ' + str(i + 1), 'false': Fraction(*c['stops']), 'honest': Fraction(c['mistakes'], 100), 'seconds': c['seconds']} for i, c in enumerate(spec['checks'])]
    one, two = checks
    came = spec['came']
    both, back = CHECKS.in_a_row(*came, [one, two]), CHECKS.in_a_row(*came, [two, one])
    alone = CHECKS.in_a_row(*came, [two])
    assert both['through'] == back['through'] and both['seconds'] != back['seconds']
    out = [number(x) for x in both['steps'][0]['left'] + both['through']]
    if spec['then'] == 'check 2 alone':
        out += [number(x) for x in alone['through']]
    else:
        assert spec['then'] == 'check 2 first'
        now, before = back['through'][0], both['through'][0]
        out += [number(x) for x in back['steps'][0]['left']] + ['fewer than before' if now < before else 'just as many as before' if now == before else 'more than before']
    return out + [number(both['seconds']), number(back['seconds']), 'check 1 first' if both['seconds'] < back['seconds'] else 'check 2 first']


# ---------- question 3: a filter that looks at one thing after the other ----------
def part(spec):
    def month(false, honest):
        """Everything that comes in a month, one after the other. Of every 100 of a sort, the filter stops the first few."""
        stopped = {'false': 0, 'honest': 0}
        for sort, many, of_100 in (('false', false, spec['stops']), ('honest', honest, spec['mistakes'])):
            for i in range(many):
                # the i-th one is stopped where the whole number of stopped ones goes up
                stopped[sort] += (i + 1) * of_100 // 100 - i * of_100 // 100
        return stopped
    out = []
    for came in (spec['first'], spec['second']):
        stopped = month(*came)
        every = stopped['false'] + stopped['honest']
        percent = [p for p in range(101) if p * every == 100 * stopped['honest']]
        assert len(percent) == 1, 'the honest part is no whole number of percent'
        out += [every, percent[0]]
    should, (false, honest) = month(*spec['third']['came']), spec['third']['stopped']
    f, h = spec['sorts']
    assert false <= should['false'] and honest >= should['honest'] and (false == should['false'] or honest == should['honest'])
    return out + ['it works as well as before' if (false, honest) == (should['false'], should['honest']) else
                  f'it stops a smaller part of the {f} ones' if false < should['false'] else f'it stops a larger part of the {h} ones']


# ---------- question 4: how somebody goes on, how many passwords there are, and the lines of a rule ----------
MONTHS = ('January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December')


def habits(word):
    """Every small step from this password to another one."""
    quarter = re.fullmatch(r'(.*Q)([1-4])-([0-9]{2})', word)
    if quarter:
        q, year = int(quarter[2]), int(quarter[3])
        return [f'{quarter[1]}{q + 1}-{year}' if q < 4 else f'{quarter[1]}1-{year + 1}']
    steps = [re.sub('[0-9]+', lambda m: str(int(m[0]) + k).zfill(len(m[0])), word) for k in range(1, 11)]   # a number goes up by k
    steps += [word[:-1] + chr(ord(word[-1]) + 1)] if re.search('-[A-Y]$', word) else []                     # the next letter
    steps += [word.replace(a, b) for a, b in zip(MONTHS, MONTHS[1:]) if a in word]                          # the next month
    return steps + [word + word[-1]]                                                                        # the last sign once more


# the words of the lines that a good rule has, and of those that it leaves out (NIST SP 800-63B-4, 2025)
GOOD_LINES = ('at least 15 signs', 'from the list of common ones', 'new one at once', 'four or five words', 'program that keeps passwords', 'wait for a while', 'may have 64 signs', 'button shows the signs', 'keeps no password, only a number', 'no rules about capital letters')
BAD_LINES = ('every month, whatever happens', 'must be a capital letter', 'answer a question', 'shows a hint', 'at most 10 signs', 'may paste', 'keeps a list of all passwords', 'start with the same password', 'how many signs were right', 'first eight signs only')


def length(spec):
    first, second, third = spec['old']
    after = {c for b, c in zip(habits(second), habits(third)) if b == third and second in habits(first)}
    assert len(after) == 1, 'there are several ways to go on: ' + ', '.join(sorted(after))
    guess, = after
    possible = []
    for signs, many in spec['pages']:
        n = 1
        for _ in range(many):
            n *= signs
        assert n == CHECKS.possible(signs, many)
        possible.append(n)
    times, left = divmod(max(possible), min(possible))
    power = 0
    while times > 1:
        times, left, power = times // 2, left + times % 2, power + 1
    assert left == 0 and power > 0, 'not a power of 2'
    out = [{'text': [guess], 'exact': True}, 'page 1' if possible[0] > possible[1] else 'page 2', power]
    for line in spec['lines']:
        good, bad = [sum(w in line for w in words) for words in (GOOD_LINES, BAD_LINES)]
        assert good + bad == 1, 'is this line good or not? ' + line
        out.append('belongs in it' if good else 'leave it out')
    return out


# ---------- question 5: what kind of proof, which pairs, and what a thief has in hand ----------
KNOW, HAVE, ARE = 'something you know', 'something you have', 'something you are'
PROOFS = {r'password|PIN|name of|line drawn': KNOW, r'code|card|key': HAVE, r'finger|face|iris|veins': ARE}
GIVES = {'phone': ('phone', 'phone and wallet'), 'wallet': ('wallet',), 'desk': ('desk',)}
LEARNED = {'sees the password': 'a password', 'sees the PIN': 'a PIN with six digits', 'finds out the name': 'the name of the first teacher', 'sees the line': 'a line drawn through nine dots'}


def proofs(spec):
    def kind(name):
        found = [k for words, k in PROOFS.items() if re.search(words, name)]
        assert len(found) == 1, name
        return found[0]
    kinds = {p['name']: kind(p['name']) for p in spec['proofs']}
    places = {p['name']: set(p['at']) for p in spec['proofs']}
    assert len(kinds) == 4 and all(('body' in places[n]) == (k == ARE) and ('head' in places[n]) == (k == KNOW) for n, k in kinds.items())
    one, two = spec['two']
    assert kinds[one] != kinds[two]
    out = [kinds[p['name']] for p in spec['proofs']] + [sum(a != b for a, b in combinations(kinds.values(), 2))]
    for event in spec['events']:
        learned = [proof for words, proof in LEARNED.items() if words in event]
        reached = {place for place, words in GIVES.items() if any(w in event for w in words)}
        assert bool(learned) != bool(reached), event
        hands = {n for n in kinds if n in learned or places[n] & reached}            # what the thief has now
        out.append('the thief gets in' if {one, two} <= hands else 'the thief does not get in')
    return out


# ---------- question 8: each measure, each fear and each wish by its words ----------
# what has been done: the words of each measure
DONE = {
    'HTTPS': ('a certificate names the page', 'A lock stands'), 'input validation': ('The box for the',), 'content security policy': ('where scripts may come from', 'run scripts from this address'),
    'DDoS mitigation': ('a flood of requests', 'far too many requests'), 'updates': ('newest version', 'new program of its maker'), 'multi-factor authentication': ('and then a code', 'After the password, a small key'),
    'list of MAC addresses': ('only those on a list', 'addresses are written down'), 'backup': ('copied to a disk', 'copies its orders to a disk'), 'VPN': ('closed tunnel to the office', 'joined to the office'),
    'intrusion detection (IDS)': ('It stops nothing', 'rings a bell'), 'intrusion prevention (IPS)': ('cuts one off at once', 'throws away each packet'), 'penetration test': ('paid somebody to break in', 'asked to look for a way in'),
    'training': ('has learned how to know', 'sends itself a false email'), 'email filter': ('reads each email before', 'list of bad senders'), 'password policy': ('fewer than 15 signs', 'choose a long password')
}
# what a measure stops, and what it does not see
STOPS = {
    'HTTPS': ('reads what a guest types', 'on the way changes a price'), 'input validation': ('order for the database', 'long piece of program'), 'content security policy': ('from a stranger\u2019s server', 'from another address'),
    'updates': ('this version has closed', 'mended in the new program'), 'multi-factor authentication': ('and nothing else', 'far away has learned'), 'list of MAC addresses': ('not on the list shows its own', 'guest joins'),
    'backup': ('photos of last year', 'all orders of the year'), 'VPN': ('which files the laptop asks for', 'on its way'), 'intrusion prevention (IPS)': ('goes on for an hour', 'just like a known attack'),
    'penetration test': ('found in June',), 'email filter': ('sender on that list',), 'password policy': ('`123456`', '`sunshine`')
}
OPEN = {
    'HTTPS': ('certificate for its own name', 'sells the addresses'), 'input validation': ('born in 1978', 'never comes'), 'content security policy': ('says something that is not true', 'script of the page itself'),
    'DDoS mitigation': ('guesses the password', 'real customer'), 'updates': ('does not know yet', 'that it had in the shop'), 'multi-factor authentication': ('false page asks for both', 'in one bag'),
    'list of MAC addresses': ('says that it has an address', 'has a harmful program, and joins'), 'backup': ('on the internet', 'orders of that week'), 'VPN': ('on the laptop itself', 'over the worker'),
    'intrusion detection (IDS)': ('before anybody has looked', 'nobody hears the bell'), 'intrusion prevention (IPS)': ('honest customer', 'attack of a new kind'), 'penetration test': ('In July', 'fourth way in'),
    'training': ('On a busy day', 'somebody believes it'), 'email filter': ('of a kind that nobody has seen', 'from a new address'), 'password policy': ('to a stranger on the telephone', 'on another page')
}
WISHES = {
    'HTTPS': 'between a browser and our page', 'input validation': 'box for the age', 'content security policy': 'our own scripts', 'DDoS mitigation': '50,000 devices', 'updates': 'has mended a hole', 'multi-factor authentication': 'stolen password alone',
    'list of MAC addresses': 'devices that we have written down', 'backup': 'want them back', 'VPN': 'as if they sat in the office', 'intrusion detection (IDS)': 'nothing may be cut off', 'intrusion prevention (IPS)': 'must be cut off at once',
    'penetration test': 'how a stranger would get in', 'training': 'must know a false email', 'email filter': 'never reach our people', 'password policy': 'short or a common password'
}


def still(spec):
    def only(table, text, what):
        found = [m for m, words in table.items() if any(w in text for w in ([words] if isinstance(words, str) else words))]
        assert len(found) == 1, f'{what}: {text} fits {found}'
        return found[0]
    names, out = spec['names'], []
    assert len(set(names)) == 8 and not {'HTTPS', 'VPN'} <= set(names) and names == sorted(names, key=str.lower)
    for done, fear in zip(spec['done'], spec['fears']):
        measure = only(DONE, done, 'done')
        stops, leaves = [any(w in fear for w in table.get(measure, ())) for table in (STOPS, OPEN)]
        assert stops != leaves, f'{measure}: {fear}'
        out += [measure, 'it cannot happen now' if stops else 'it can still happen']
    out += [only(WISHES, wish, 'wish') for wish in spec['wants']]
    assert len(set(out[::2][:4]) | set(out[8:])) == 6 and all(m in names for m in out[:8:2] + out[8:])
    return out


# ---------- question 10: an update that goes out day by day ----------
def steps(spec):
    names, machines, a_day = 'ABCD', spec['machines'], spec['aday']

    def play(plan):
        """One day after the other, until everybody has an update. The first ones get one with a fault."""
        waiting, taken, day = machines - plan['first'], 0, 0
        while waiting and day < plan['days']:
            waiting, taken, day = waiting - a_day, taken + a_day, day + 1
            assert waiting > 0
        assert (plan['first'], taken) == CHECKS.update(machines, plan['first'], plan['days'], a_day, True)
        return plan['first'], taken

    def have_it(plan, day):
        """Who has an update that looks well until this day?"""
        have = plan['first']
        for today in range(1, day):
            if today == plan['days']:
                have = machines
        assert day != plan['days']
        return have
    after = [play(p) for p in spec['plans']]
    which, = [i for i, (dark, taken) in enumerate(after) if machines - dark - taken == spec['well']]
    keeps, = [i for i, (dark, taken) in enumerate(after) if dark <= spec['most'][0] and taken <= spec['most'][1]]
    return ['plan ' + names[which], *after[which], 'plan ' + names[keeps]] + [have_it(spec['plans'][names.index(n)], spec['shows']) for n in spec['ask']]


# ---------- question 2: every connection of the week, one after the other ----------
# the words of an event that looks odd to the system: a new place, a new time, or far more than on other days
ODD = ('from a hotel abroad', 'for the first time', 'from a new phone', 'at three in the morning', 'from a holiday', 'never been opened at that hour', 'never connected before', 'a hundred times as much')
USUAL = ('logs in every day', 'as always', 'on the computer of the farm', 'from a computer of the nursery', 'like every day', 'when it opens every day', 'the day of the monthly check', 'look like those of a calm day')


def tell(spec):
    (harmful, seen), (honest, by_mistake) = spec['harmful'], spec['honest']
    week = [('harmful', i < seen) for i in range(harmful)] + [('honest', i < by_mistake) for i in range(honest)]

    def play(stops):
        """The harmful ones that get in, and the honest ones that wait, with a plan that stops what is marked or not."""
        got_in = waited = 0
        for sort, marked in week:
            if marked and stops:
                waited += sort == 'honest'
            else:
                got_in += sort == 'harmful'
        return got_in, waited
    a, b = play(False), play(True)
    # the model of the page looks at the marked ones only. What is not marked gets in with both plans
    model, missed = CHECKS.tell_or_stop(seen + by_mistake, seen), harmful - seen
    assert [(x + missed, y) for x, y in model.values()] == [a, b], 'not the model of the page'
    cost = [x * spec['minutes'][0] + y * spec['minutes'][1] for x, y in (a, b)]
    assert cost[0] != cost[1]
    odd, usual = [sum(w in spec['event'] for w in words) for words in (ODD, USUAL)]
    assert (odd > 0) != (usual > 0), 'is this event odd or not? ' + spec['event']
    event = ['gets in at once, and somebody is told', 'waits until somebody has looked'] if odd else ['gets in at once, and nobody is told'] * 2
    return [*a, *b, *cost, 'plan A' if cost[0] < cost[1] else 'plan B'] + event


KINDS = {'A2.4.3/row': row, 'A2.4.3/tell': tell, 'A2.4.3/part': part, 'A2.4.3/length': length, 'A2.4.3/proofs': proofs, 'A2.4.3/still': still, 'A2.4.3/steps': steps}
