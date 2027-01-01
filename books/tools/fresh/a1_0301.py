"""The answers to the fresh questions of unit A1.3.1 (site/fresh/a1-0301.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). The desk and its list, and the count of who must learn what, come from
code/ask_desk.py, the model of the unit's own pages. Facts, effects and machines are sorted here by what they need."""
import itertools
import sys
from fractions import Fraction

import printed

sys.path.insert(0, str(printed.books / 'code'))
import ask_desk as DESK  # noqa: E402


def number(x):
    x = Fraction(str(x))
    return int(x) if x.denominator == 1 else float(x)


def home(text, table):
    """The one heading whose list holds this text."""
    found = [key for key, texts in table.items() if text in texts]
    assert len(found) == 1, text
    return found[0]


# ---------- question 1: what a fact is about ----------
# the task: every program that does it must know this. The part: whoever works the part must know it. The system: whoever asks it must know it
TASKS = {
    'toy piano': ['which notes the tune has', 'how long each note lasts'],
    'spirit level': ['from which tilt on a shelf counts as \u201cnot straight\u201d', 'whether the tilt is shown as a number or as a bubble'],
    'light meter': ['which camera setting fits which brightness', 'from which brightness on it says \u201ctoo dark\u201d'],
    'dictaphone': ['after how many minutes a recording ends', 'what a new recording is called'],
    'magnifier': ['how many times larger the letters shall be', 'which colours are easy to read'],
    'pocket lamp': ['which flashes are long and which are short', 'how long the pause between two calls is'],
}
NEW_TASK = {'toy piano': 'play another tune', 'spirit level': 'show a green tick', 'light meter': 'give the setting for a second kind of camera', 'dictaphone': 'end a recording', 'magnifier': 'show white letters', 'pocket lamp': 'blink twice as fast'}
PARTS = {
    'loudspeaker': ['how the chip of the loudspeaker takes a sound', 'how the chip of the loudspeaker is made louder'],
    'motion sensor': ['in which form the motion sensor sends its numbers', 'how the motion sensor is woken up'],
    'light sensor': ['in which form the light sensor sends its numbers', 'how long the light sensor needs before its number is right'],
    'microphone': ['how the chip of the microphone sends a sound', 'how the chip of the microphone is switched on'],
    'camera': ['how the chip of the camera sends a picture', 'how the chip of the camera is told to look closer'],
    'lamp': ['how the chip of the lamp is switched on and off', 'how the chip of the lamp is told to shine more brightly'],
}
ASKING = {'loudspeaker': 'for a sound', 'motion sensor': 'for the tilt', 'light sensor': 'for the brightness', 'microphone': 'for the sound of the microphone', 'camera': 'for a picture', 'lamp': 'to switch the lamp on'}
# the software of each of the two: what each program works with
SOFTWARE = {'old': {'its program': {'the task', 'the part'}}, 'phone': {'the app': {'the task', 'the system'}, 'the driver': {'the part'}}}


def about(fact, thing, part):
    table = {
        'the task': TASKS[thing], 'the part': PARTS[part],
        'the system': ['what to do when the operating system says no', f'how to ask the operating system {ASKING[part]}'],
        'nothing that a program does': [f'what the {part} costs', f'in which country the {part} was made', f'what the {part} weighs'],
    }
    return home(fact, table)


def knows(spec):
    thing, part = spec['thing'], spec['part']
    answers = []
    for fact in spec['facts']:
        topic = about(fact, thing, part)
        old, app = topic in SOFTWARE['old']['its program'], topic in SOFTWARE['phone']['the app']
        answers.append({(True, True): 'both programs', (True, False): f'only the {thing}', (False, True): 'only the phone app', (False, False): 'neither of the two'}[old, app])
    assert len(set(spec['facts'])) == 4
    change = spec['change']
    topic = 'the part' if f'another make of {part}' in change else 'the case' if 'a case of another colour' in change else 'the task'
    assert topic != 'the task' or change.startswith('From now on, both must ' + NEW_TASK[thing])
    return answers + [next((name for name, topics in SOFTWARE[where].items() if topic in topics), 'nothing') for where in ('old', 'phone')]


# ---------- question 2: the desk, event by event ----------
def list_(spec):
    store, took = DESK.Store(spec['start']), None
    for what, n in spec['lines']:
        if what == 'asks for':
            assert store.ask(n) == (True, n)
        elif what == 'brings back':
            store.on_list += n
            store.on_shelf += n
        elif what == 'takes':
            store.take(n)
            took = True
        else:
            assert what == 'puts back'
            store.on_shelf += n
            took = False
        assert 0 <= store.on_shelf <= spec['start'] and 0 <= store.on_list <= spec['start']
    on_list, there = store.now()
    says, got = store.ask(spec['asks'])
    return [on_list, there, 'yes' if says else 'no', got, 'two programs could write over each other\u2019s data' if took else 'a free piece would never be given to a program']


# ---------- question 3: every pair, and every one ----------
def middle(spec):
    def ways(m, n):
        pairs = len(list(itertools.product(range(m), range(n))))
        learnt = DESK.lessons(m, n)
        assert learnt == dict(alone=pairs, desk=len(range(m)) + len(range(n)))
        return learnt['alone'], learnt['desk']

    one, two = ways(*spec['one']), ways(*spec['two'])
    more = ways(*(n + (i == spec['grow']) for i, n in enumerate(spec['one'])))
    return [*one, *two, 'fewer than way 1' if two[1] < two[0] else 'more than way 1' if two[1] > two[0] else 'as many as way 1', more[0] - one[0], more[1] - one[1]]


# ---------- question 4: who has it, and when ----------
DAILY = {
    'in turns': ['Three sisters and one window seat', 'Three singers and one microphone', 'Three babies and one grandmother', 'Three painters and one ladder', 'Three friends and one pair of skis', 'Three cooks and one sharp knife'],
    'in a queue': ['Three cakes and one small oven', 'Three people and one machine for passport photos', 'Three guests and one pianist', 'Three balloons and one pump', 'Three keys and one machine that copies keys', 'Three long letters and one typist'],
    'in parts': ['Three families and one garden bed', 'Three clubs and one large hall', 'Three brothers and one wardrobe', 'Three firms and one floor of an office building', 'Three languages and one sign at a station', 'Three painters and one long wall'],
}
AT_A_COMPUTER = {
    'in turns': ['A song plays on while you type', 'A film and a clock both seem to move', 'While a virus scanner works', 'You play a game, and a download', 'Two programs on one core both count', 'The more programs are busy on one core'],
    'in a queue': ['Thirty pages of a friend', 'Three people print at the same moment', 'The window of the printer says', 'You send three models to a 3D printer', 'A shop sends forty labels', 'You press \u201cprint\u201d twice by mistake'],
    'in parts': ['Six programs are open', 'One program fills half of main memory', 'Two windows stand side by side', 'Each pupil has 5 GB', 'A program tries to read a place in main memory', 'A program closes, and its piece of main memory'],
}
IF_SHARED = {
    ('the processor', 'in a queue'): 'The music stops until a large file has been saved.',
    ('a printer', 'in turns'): 'The pages of two letters lie mixed in the tray.',
    ('a printer', 'in parts'): 'Every sheet shows pieces of two letters.',
    ('main memory', 'in a queue'): 'You must close one program before you can open the next.',
    ('the screen', 'in a queue'): 'You see your second window only after closing the first.',
    ('the screen', 'in turns'): 'You see one window for a moment, then the other, then the first one again.',
}


def begins(text, table):
    found = [way for way, starts in table.items() if any(text.startswith(s) for s in starts)]
    assert len(found) == 1, text
    return found[0]


def share(spec):
    """Which way a story tells is read from its words; what the other way would do is played with the rows of code/ask_desk.py."""
    other = spec['other'].split(':')[0]
    needs = dict(A=2, B=2)
    row = {'in turns': DESK.turns(needs), 'in a queue': DESK.queue(needs), 'in parts': DESK.parts(needs)}[other]
    assert row in ('ABAB', 'AABB', ['AAAA', 'BBBB'])
    effect = IF_SHARED[spec['thing'], other]
    assert effect in spec['effects'] and len(set(spec['effects'])) == 4
    return [begins(t, DAILY) for t in spec['daily']] + [begins(t, AT_A_COMPUTER) for t in spec['seen']] + [effect]


# ---------- question 6: the two jobs, and what they cost ----------
def need(spec):
    def several(runs):
        return 'at the same time' in runs

    def differ(parts):
        assert parts.startswith('the same ') or parts.startswith('any ')
        return parts.startswith('any ')

    jobs = {(False, False): 'neither', (True, False): 'only to share', (False, True): 'only to hide', (True, True): 'both'}
    left = spec['memory'] - spec['system']
    return [jobs[several(runs), differ(parts)] for _, runs, parts in spec['machines']] + [left, 'fits into the rest' if spec['program'] <= left else 'does not fit any more', number(Fraction(str(spec['start'])) + Fraction(str(spec['more'])))]


# ---------- question 7: the phone, step by step ----------
class Phone:
    """Asks once for each app and each part, and keeps the answer."""

    def __init__(self):
        self.answers, self.log = {}, []

    def request(self, app, part, gets, user):
        self.log = [f'The app asks the operating system for the {part}.', 'The operating system looks up what you have said about this app.']
        if (app, part) not in self.answers:
            self.log.append('The operating system asks you, and you answer.')
            self.answers[app, part] = user
        if self.answers[app, part]:
            self.log += [f'The driver starts the {part}.', f'The app gets its first {gets}.']
        else:
            self.log.append('The app gets a \u201cno\u201d.')
        return list(self.log)


def steps(spec):
    phone, key = Phone(), (spec['app'], spec['part'])
    if not spec['first']:
        phone.request(*key, spec['gets'], spec['yes'])
    happens = phone.request(*key, spec['gets'], spec['yes'])
    answers = [happens.index(step) + 1 if step in happens else 0 for step in spec['steps']]
    assert set(happens) <= set(spec['steps']) and len(set(spec['steps'])) == 6
    phone.answers[key] = not spec['yes']                     # the settings
    after = phone.request(*key, spec['gets'], None)
    asked = 'The operating system asks you, and you answer.' in after
    return answers + ['you are asked again' if asked else f'it gets its {spec["gets"]} without a question' if after[-1].endswith(f'{spec["gets"]}.') else 'it gets a \u201cno\u201d without a question']


KINDS = {'A1.3.1/knows': knows, 'A1.3.1/list': list_, 'A1.3.1/middle': middle, 'A1.3.1/share': share, 'A1.3.1/need': need, 'A1.3.1/steps': steps}
