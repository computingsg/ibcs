"""The answers to the fresh questions of unit A2.4.2 (site/fresh/a2-0402.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Where code/spoilers.py, the model of the unit's own pages, has the same table,
way or log, its functions give the answer. The senders are shut out one by one, the codes of a lock are tried one after
another with a clock beside them, and the days of a hole go by day by day. Scenes, lines of a message and lines of a log
are told apart by their words: the words of one answer, and of no other, must be there."""
import itertools
import re
import sys
from fractions import Fraction

import printed

sys.path.insert(0, str(printed.books / 'code'))
import spoilers as S  # noqa: E402


def some(values):
    """A list whose order does not count. With nothing in it, the learner types none."""
    return {'set': sorted(str(v) for v in values) or ['none']}


def exact(x):
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def only(text, lists):
    """The one name whose words stand in the text. It is a mistake when there is none, or more than one."""
    found = [name for name, words in lists.items() if re.search(words, text)]
    assert len(found) == 1, (text, found)
    return found[0]


# ---------- question 1: useless ones among the real ones ----------
PARTS = {Fraction(1): 'all of them', Fraction(3, 4): 'three quarters', Fraction(2, 3): 'two thirds', Fraction(1, 2): 'half',
         Fraction(1, 3): 'a third', Fraction(1, 4): 'a quarter', Fraction(1, 5): 'a fifth', Fraction(1, 6): 'a sixth'}


def flood(spec):
    room, real = spec['room'], spec['real']
    later = [each for count, each in spec['senders'] for _ in range(count)]
    assert sum(later) == spec['useless'] * spec['times']

    def through(useless):
        done = real * S.share(useless, real, room)
        if real + useless < 2500: assert abs(S.notes_out(useless, real, room) - done) <= 1    # laid out one by one, and counted
        return exact(done)

    still, rules = sum(later), 0
    for each in sorted(later, reverse=True):            # the biggest sender goes first, and we stop when everything fits
        if real + still <= room: break
        still, rules = still - each, rules + 1
    return [real + spec['useless'], PARTS[S.share(spec['useless'], real, room)], through(spec['useless']), through(sum(later)),
            next(n for n in range(room, -1, -1) if real + n <= room), rules]


# ---------- question 2: a lock that somebody tries out ----------
def lock(spec):
    signs, places, each, after, rest = (spec[k] for k in ('signs', 'places', 'seconds', 'after', 'minutes'))

    def tries(places, rest=0, until=None):
        """A clock in seconds. Every code is tried, and the right one is the last one or number `until`."""
        clock = paused = 0
        last = until or sum(1 for _ in itertools.product(range(signs), repeat=places))
        for number in range(1, last + 1):
            clock += each
            if number < last and number % after == 0: paused += 60 * rest
        return last, clock + paused, paused

    codes, time, _ = tries(places)
    wider = tries(places + 1)[1]
    slower = tries(places, rest)[1]
    if signs == 10 and places < 4: assert S.seconds_to_try(places, each, 60 * rest, after) == slower
    more = 'one digit more' if signs == 10 and places > 2 else 'one wheel more'
    return [codes, exact(Fraction(time, 60)), exact(Fraction(wider, 3600 if spec['unit'] == 'h' else 60)), exact(Fraction(slower - time, 60)),
            'the pauses' if slower > wider else more, exact(Fraction(tries(places, rest, spec['number'])[2], 60))]


# ---------- question 3: an order that passes through somebody's hands ----------
def middle(spec):
    def number(text): return int(re.search(r'[\d,]+\d|\d', text).group().replace(',', ''))

    wrote = spec['written']
    first, last = spec['arrows'][0], spec['arrows'][-1]
    assert first[:2] == [0, 1] and number(first[2]) == wrote and last[:2] == [1, 0]
    there = [number(t) for a, b, t in spec['arrows'] if b == 2]
    heard = number(last[2])
    if there:
        say, got = S.on_the_way(wrote, lambda x: x, lambda x: there[0], lambda x: heard)
        assert say == [number(t) for _, _, t in spec['arrows']] and got == {'reads': there[0], 'hears back': heard}
    told = [number(t) for a, b, t in spec['arrows'] if a == 2]
    agree = there == [wrote] and told == [heard]             # on the telephone each of the two reads out what has come in and gone out
    return [there[0] if there else 0, heard, 'yes' if heard != wrote else 'no', 'no' if agree else 'yes',
            'availability' if not there else 'nothing else' if there == [wrote] else 'integrity']


# ---------- question 6: a message in a name that you trust ----------
LINE = {
    'ask': r'asks for (the|your) (password|PIN|code)',
    'push': r'threatens|promises|forbids|at this moment|ten minutes|comes tomorrow|within the hour|tell nobody|time is running out|wait for your answer today|too late|price doubles|answer at once',
    'calm': r'hours of|have borrowed|new chairs|invites|has moved|new cards|thanks you|practice begins|praises|bring a cake|names the hall|cables|contract runs|lamps|raining|your cat|museum|greetings|'
            r'names the room|reminds you|went better|which pier|dogs travel|breakfast|crossing takes|screen has come|part was broken|takes two days'}
WAY = {
    'can': r'^You ask |your own bookmark|number on (your|the back|its|the slip)|number that (hangs on the wall|you have used for years)|^You go to the bank',
    'cannot': r'^The name at its top|^It (shows|calls|knows|stands)|spelling mistake|^You answer it|number that stands in it|^Its link|^A voice in it'}


def who(spec):
    sorts = [only(x, LINE) for x in spec['lines']]
    asks = [f'line {i}' for i, x in enumerate(sorts, 1) if x == 'ask'] or ['none']
    assert len(asks) == 1
    return [some(i for i, x in enumerate(sorts, 1) if x == 'push'), asks[0]] + [only(x, WAY) for x in spec['ways']]


# ---------- question 7: a scene, its word, and what is lost ----------
WORD = {
    'DDoS': r'(cameras and lamps|\d,000 (devices|addresses)|thousands of fridges)',
    'insecure protocol': r'plain text|just as it was typed|without any encryption|over HTTP',
    'phishing': r'looks like one from|“The boss”|in the name of a friend|mail from “the school”|“the customs office”',
    'SQL injection': r'database',
    'cross-site scripting': r'\bscript\b',
    'man in the middle': r'between the two|through somebody’s hands|in between|reads along|put between them',
    'ransomware': r'for the key|asks for money|wants to be paid|the stranger sends a bill',
    'spyware': r'writes down each key|hidden program|nobody has asked for',
    'worm': r'(copied|copies) (itself|of itself)',
    'Trojan horse': r'It also copies|What it does not say|and meanwhile|What nobody sees|On the eighth day',
    'weak authentication': r'with which it was sold|at the third try|password is 0000|share one password|only asks for your birthday',
    'unpatched software': r'still not installed|version of last year|pressed “install”|waited for its update|has not installed it',
    'zero-day': r'not even its maker|has been no update|maker has never heard of|maker hears only today|unknown to its maker'}
GONE = {
    'availability': r'No visitor gets through|does not come|Nobody can look up|line is busy|nobody can open the page|is gone|no picture can be opened|no file can be opened|all still there, but locked|can no longer open|'
                    r'is locked with a key|no till works|network stands still|no X-ray|screens of a ferry port are dark|deletes the files|switches off|machines of a bakery stand still',
    'integrity': r'every room costs 1 dollar|has the first prize|another price than|wrong telephone number|five stars into one|changes the number|factory reads 400|passes on 12|warns of snow|never took place|'
                 r'writes another list|changes the winner|has changed the list',
    'confidentiality': r'next table reads it|on the way can read|neighbours look on|listens in|a stranger has it|a stranger reads|a stranger read all chats|lands with somebody who works in no office|'
                       r'shows the addresses of all|hands over the tickets|what that reader types|their names to a stranger|reads along|stranger knows each one|sends the list away|told a stranger|'
                       r'sends it to another firm|passes them on|sends a stranger what it hears|address book|look through all files|sends off all other photos|Strangers watch|has read the letters|'
                       r'reads the letters|copies all bookings|reads the files|copies the plans|reads who comes'}


def name(spec):
    lists = {w: WORD[w] for w in spec['words']}
    assert len(lists) == 6
    return [only(s, lists) for s in spec['scenes']] + [only(s, GONE) for s in spec['scenes']]


# ---------- question 9: four minutes of a log ----------
ASKED = {'guess': r'password', 'good day': r', (and )?then ', 'flood': r'again and again|nobody sells|does not exist'}


def log(spec):
    rows = spec['rows']
    return [exact(S.from_each(n, addresses)) for n, addresses, _ in rows] + [only(say, ASKED) for *_, say in rows] + [
        some(i for i, (_, addresses, say) in enumerate(rows, 1) if addresses == 1 and only(say, ASKED) != 'good day')]


# ---------- question 10: one hole, one update, and four who install it ----------
def days(spec):
    update, installed = spec['update'], [d if d is not None else 10 ** 6 for d in spec['installed']]
    known = update if spec['silent'] else spec['found']      # the first day on which somebody may use the hole

    def how(day, user):
        if day < known or day >= installed[user]: return 'not through this hole'
        return 'zero-day' if day < update else 'unpatched software'

    user = spec['ask']
    asked = S.stretches(known, update, installed[user])
    assert asked[0] == sum(how(day, user) == 'zero-day' for day in range(100))
    assert asked[1] == sum(how(day, user) == 'unpatched software' for day in range(100))
    return [asked[0], asked[1], sum(how(spec['day'], u) != 'not through this hole' for u in range(4))] + [how(*x) for x in spec['breaks']]


KINDS = {'A2.4.2/flood': flood, 'A2.4.2/lock': lock, 'A2.4.2/middle': middle, 'A2.4.2/who': who, 'A2.4.2/name': name, 'A2.4.2/log': log, 'A2.4.2/days': days}
