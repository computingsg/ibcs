"""The answers to the fresh questions of flat B3.2.5 (site/fresh/b3-0205.js), worked out again from the printed code.

Nothing here reads the script. Each function gets the spec of a question, runs the classes that the pages print (or the
changed lines that the question shows) with the caller's lines of the spec, and returns what each blank holds, in the
order of the blanks (see tools/fresh_answers.py)."""
import contextlib
import io
import re
import sys
import traceback

import printed

sys.path.insert(0, str(printed.books / 'code'))
import b3_02_classes as FLOOR

G = printed.gen('b3-0205')['py']
LEDGER = G['Ledger']
KINDS_OF_MACHINE = ['Machine', 'Ride', 'Claw', 'Chair']
FAMILY = FLOOR.python_program('patterns', KINDS_OF_MACHINE) + ['']
# the lines that the page prints are the lines of the classes that run here
assert LEDGER == FLOOR.PY['patterns']['Ledger'] and G['Workshop'] == FLOOR.PY['patterns']['Workshop']
assert G['watchers'] == FLOOR.PY['patterns']['Phone'] + [''] + FLOOR.PY['patterns']['Sign']
assert '\n'.join(G['machine_new']) in '\n'.join(FLOOR.PY['patterns']['Machine']) and '\n'.join(G['claw_press']) in '\n'.join(FLOOR.PY['patterns']['Claw'])


class Run:
    """A caller's lines after some classes. space: its names, lines: what it printed, stop: the line of the caller at which
    it stopped (0: it ran to its end), says: what Python said then."""

    def __init__(self, classes, use, before=None):
        self.space = {}
        exec('\n'.join(classes), self.space)
        if before:
            before(self.space)
        shown, self.stop, self.says = io.StringIO(), 0, None
        with contextlib.redirect_stdout(shown):
            try:
                exec(compile('\n'.join(use), 'caller', 'exec'), self.space)
            except Exception as error:
                self.stop = [f.lineno for f in traceback.extract_tb(error.__traceback__) if f.filename == 'caller'][-1]
                self.says = type(error).__name__ + ': ' + str(error)
        self.lines = shown.getvalue().splitlines()


def get(spec):
    use = spec['use']
    told = LEDGER[:5] + ['        print("new book")'] + LEDGER[5:]
    assert told[4] == '        self.__total = 0' and told[6] == ''
    made = 0
    for k in range(1, len(use) + 1):
        run = Run(told, use[:k])
        assert run.stop == 0, run.says
        if run.space['Ledger']._Ledger__only is not None and not made:
            made = k
    prints = [x for x in run.lines if x != 'new book' and x != 'shop opens']
    assert len(prints) == 2 and use[-2].startswith('print(') and use[-1].startswith('print(')
    return [made, run.lines.count('new book'), int(prints[0]), int(prints[1]), sum(bool(re.search(r'= Ledger\(\)$', x)) for x in use)]


def form(spec):
    use = spec['use']
    made = []

    def note(space):
        plain = space['Workshop'].build

        def build(kind, label):
            machine = plain(kind, label)
            made.append(machine)
            return machine
        space['Workshop'].build = staticmethod(build)
    run = Run(FAMILY + G['Workshop'], use, note)
    size = len(eval(use[0].split(' = ')[1]))
    assert len(run.lines) <= size and (run.stop == 0) == (None not in made) and (run.says is None or run.says.startswith("AttributeError: 'NoneType' object has no attribute"))
    screen = [{'text': [x]} for x in run.lines] + [{'text': ['no line', 'nothing']}] * (size - len(run.lines))
    machines = [m for m in made if m is not None]
    return screen + [len(machines), len({type(m) for m in machines}), run.stop]


def tidied(spec):
    """The lines of the spec take the place of the printed get(), lines 7 to 11 of Ledger."""
    counted = '        Ledger.made = getattr(Ledger, "made", 0) + 1'
    def ledger(lines):
        assert LEDGER[6:8] == ['    @staticmethod', '    def get():'] and LEDGER[10] == '        return Ledger.__only' and LEDGER[4] == '        self.__total = 0'
        return LEDGER[:5] + [counted, ''] + lines + [''] + LEDGER[12:]
    new, old = Run(ledger(spec['lines']), spec['use']), Run(ledger(LEDGER[6:11]), spec['use'])
    assert old.stop == 0 and len(old.lines) == 1 and spec['lines'] != LEDGER[6:11] and spec['use'][-1].startswith('print(')
    assert (new.stop == 0) == (len(new.lines) == 1) and (new.says is None or "'NoneType' object has no attribute" in new.says)
    twice = Run(ledger(spec['lines']), ['one = Ledger.get()', 'two = Ledger.get()'])
    assert twice.stop == 0
    one, two = twice.space['one'], twice.space['two']
    back = 'no book: None' if two is None else 'the same book' if one is two else 'another book'
    return [new.stop, getattr(new.space['Ledger'], 'made', 0), {'text': new.lines or ['no line', 'nothing']}, {'text': old.lines}, back]


WATCHED = FLOOR.python_program('patterns', KINDS_OF_MACHINE + ['Phone', 'Sign'])
AT = WATCHED.index('    def announce(self, news):')
WATCHED = WATCHED[:AT] + ['    def unsubscribe(self, watcher):', '        if watcher in self.__watchers:', '            self.__watchers.remove(watcher)', ''] + WATCHED[AT:] + ['']


def told(spec):
    lines, names = spec['lines'], ['technician', 'owner', 'sign']
    gaps = [i for i, x in enumerate(lines) if '____' in x]
    assert len(gaps) == 4 and len(lines) == 11
    calls = [f'claw.{verb}({name})' for verb in ('subscribe', 'unsubscribe') for name in names]
    # every way to fill the gaps, gap by gap. The lines up to a gap must print the first lines of the screen, so a way that
    # fails there is left out with all that follows it
    ways = [[]]
    for k, at in enumerate(gaps):
        upto, kept = (gaps + [len(lines)])[k + 1], []
        for way in ways:
            for words in (names if k < 2 else calls):
                use = [x.split('   # gap')[0] for x in lines[:upto]]
                for place, filled in zip(gaps, way + [words]):
                    use[place] = use[place].replace('____', filled)
                run = Run(WATCHED, use)
                assert run.stop == 0, run.says
                if run.lines == (spec['screen'] if k == 3 else spec['screen'][:len(run.lines)]):
                    kept.append(way + [words])
        ways = kept
    fits = ways
    assert len(fits) == 1, (len(fits), lines, spec['screen'])
    one, two, three, four = fits[0]
    use = [x.split('   # gap')[0] for x in lines]
    for place, filled in zip(gaps, fits[0]):
        use[place] = use[place].replace('____', filled)
    run = Run(WATCHED, use + spec['later'])
    new = run.lines[len(spec['screen']):]
    told_now = [x.split(':')[0].split(' ')[0] for x in new]
    number = [int(x.split(':')[0].split(' ')[1]) for x in new if x.startswith('sign ')]
    assert run.stop == 0 and told_now and len(number) <= 1
    return [one, two, {'text': [three + ';'], 'code': True}, {'text': [four + ';'], 'code': True}, told_now, number[0] if number else 0]   # with a semicolon or without


def three(spec):
    shop = printed.change(G['Workshop'], [('return Claw(label, 8)', f'return Claw(label, {spec["prizes"]})')])

    def count(space):   # each machine keeps the number of its press, and the press during which it announced
        for name in KINDS_OF_MACHINE[1:]:
            def press(self, plain=space[name].press):
                self.pressed = getattr(self, 'pressed', 0) + 1
                return plain(self)
            space[name].press = press
        plain_news = space['Machine'].announce

        def announce(self, news):
            self.news = getattr(self, 'news', []) + [self.pressed]
            return plain_news(self, news)
        space['Machine'].announce = announce
    run = Run(FLOOR.python_program('patterns', KINDS_OF_MACHINE + ['Phone', 'Sign']) + [''] + shop + [''] + LEDGER, spec['use'], count)
    assert run.stop == 0, run.says
    news = [getattr(run.space[side], 'news', []) for side in ('left', 'right')]
    assert max(map(len, news)) <= 1 and sum(x.isdigit() for x in run.lines) == 1 and run.lines[-1].isdigit()
    signs = sum(x.startswith('sign ') for x in run.lines)
    return [sum(news[0]), sum(news[1]), len(run.lines) - 1 - signs, signs, {'text': [run.lines[0]]}, {'text': [run.lines[-1]]}]


# each need again: the words that decide it, its pattern, and who or what plays the two parts of that pattern
DECIDED = {
    'read and change that same setting': ('singleton', 'the setting', 'the screens'),
    'write their errors into one log': ('singleton', 'the log', 'the classes'),
    'must ask that same object': ('singleton', 'that object', 'the classes'),
    'must read that one choice': ('singleton', 'the choice', 'the pages'),
    'must use one list of free places': ('singleton', 'the list', 'the desks'),
    'must ask one and the same timer object': ('singleton', 'the timer', 'the screens'),
    'One counter must hand the next number': ('singleton', 'the counter', 'the helpers'),
    'a folding bike of the class that belongs to the word': ('factory', 'the word', 'the bike object'),
    'must make the gift wrap, and each kind is a class': ('factory', 'the word', 'the wrap object'),
    'badge of that class must be made': ('factory', 'the word', 'the badge object'),
    'Each letter must become an object': ('factory', 'the letter', 'the stitch object'),
    'a contact lens of the right class': ('factory', 'the word', 'the lens object'),
    'right class of tent peg must be chosen from that word': ('factory', 'the word', 'the peg object'),
    'Each word stands for a class, and the program must make an object of it': ('factory', 'the word', 'the step object'),
    'When the camp bus is back, all who are on the list must be told': ('observer', 'the bus', 'the parents'),
    'every customer who asked for news must get a message': ('observer', 'the shoe', 'the customers'),
    'the tide meter must tell each of them': ('observer', 'the tide meter', 'the visitors'),
    'When it hears a cry, it must let all of them know': ('observer', 'the monitor', 'the lamps'),
    'a note must go to everybody who follows it': ('observer', 'the tree', 'the followers'),
    'When its last tube is taken, each of them must hear of it': ('observer', 'the bee hotel', 'the gardeners'),
    'When it is free again, word must go to all of them': ('observer', 'the hammock', 'the campers'),
    'keeps a note of its own': ('no pattern',),
    'its getter gives the number back': ('no pattern',),
    'Each stove keeps its own gas level': ('no pattern',),
    'goes through its pages and adds up the stickers': ('no pattern',),
    'it does so only when its owner asks': ('no pattern',),
    'are made from the one class': ('no pattern',),
    'each keeps a count of rows for themselves': ('no pattern',),
    'at the moment when the camper wants to know it': ('no pattern',),
    'every one of them is a plain': ('no pattern',),
}


def needs(spec):
    def decided(need):
        found = [x for words, x in DECIDED.items() if words in need]
        assert len(found) == 1, (need, found)
        return found[0]
    assert len(set(spec['needs'] + [spec['one']])) == 5
    last = decided(spec['one'])
    assert last[0] == spec['pattern'] and len(last) == 3
    return [decided(x)[0] for x in spec['needs']] + list(last[1:])


# The lines of the patterns in both languages: the line of Python, the line of Java, and the class whose lines they are (None: a
# caller). Every line of a class is a line of the classes that code/b3_02_classes.py runs and tests in both languages
PAIRS = [
    ('__only = None', 'private static Ledger only = null;', 'Ledger'), ('if Ledger.__only is None:', 'if (only == null) {', 'Ledger'),
    ('Ledger.__only = Ledger()', 'only = new Ledger();', 'Ledger'), ('def get():', 'public static Ledger get() {', 'Ledger'), ('book = Ledger.get()', 'Ledger book = Ledger.get();', None),
    ('if kind == "chair":', 'if (kind.equals("chair")) {', 'Workshop'), ('return Chair(label, 5)', 'return new Chair(label, 5);', 'Workshop'), ('return None', 'return null;', 'Workshop'),
    ('def build(kind, label):', 'public static Machine build(String kind, String label) {', 'Workshop'), ('m = Workshop.build("chair", "M3")', 'Machine m = Workshop.build("chair", "M3");', None),
    ('class Sign:', 'class Sign implements Watcher {', 'Sign'), ('def update(self, label, news):', 'public void update(String label, String news) {', 'Sign'),
    ('self.__watchers = []', 'private ArrayList<Watcher> watchers = new ArrayList<>();', 'Machine'), ('self.__watchers.append(watcher)', 'watchers.add(watcher);', 'Machine'),
    ('for w in self.__watchers:', 'for (Watcher w : watchers) {', 'Machine'), ('w.update(self.__label, news)', 'w.update(label, news);', 'Machine'), ('claw.subscribe(Sign())', 'claw.subscribe(new Sign());', None),
]
for python, java, owner in PAIRS:
    if owner:
        assert python in [x.strip() for x in FLOOR.PY['patterns'][owner]] and java in [x.strip() for x in FLOOR.JV['patterns'][owner]], (python, java)
SAME = {   # other lines of Java that do the same
    '__only = None': [('only = null;', 'only;')], 'if Ledger.__only is None:': [('(only', '(Ledger.only')], 'Ledger.__only = Ledger()': [('only = new', 'Ledger.only = new')],
    'book = Ledger.get()': [('Ledger book', 'var book')], 'm = Workshop.build("chair", "M3")': [('Machine m', 'var m')], 'if kind == "chair":': [('kind.equals("chair")', '"chair".equals(kind)')],
    'class Sign:': [('class', 'public class')], 'self.__watchers.append(watcher)': [('watchers.add', 'this.watchers.add')], 'w.update(self.__label, news)': [('(label', '(this.label')],
    'self.__watchers = []': [('new ArrayList<>', 'new ArrayList<Watcher>'), ('private ArrayList<', 'private List<')], 'for w in self.__watchers:': [(': watchers', ': this.watchers'), ('Watcher w', 'var w')],
}
WORDS = {'singleton': ['Ledger', 'book'], 'factory': ['Workshop', 'Machine', '"chair"', 'Chair', 'm', '"M3"', '5'], 'observer': ['claw', 'Sign']}


def typed(spec):
    out = []
    for lines, place in zip(spec['lines'], spec['places']):
        python = lines[-1]
        assert lines[:-1] in ([], ['@staticmethod'])
        found = []
        for ours, java, owner in PAIRS:
            # the names of this line stand where the book's line has its own
            names = [x for x in dict.fromkeys(re.findall(r'"\w+"|\w+', ours)) if x in sum(WORDS.values(), [])]
            seen = {}
            def hole(m):
                x = m.group(0)
                if x not in names:
                    return re.escape(x)
                if x in seen:
                    return '(?P=%s)' % seen[x]
                seen[x] = 'n%d' % len(seen)
                return '(?P<%s>%s)' % (seen[x], r'"\w+"' if x[0] == '"' else r'\d+' if x.isdigit() else r'[a-zA-Z]\w*')
            fit = re.fullmatch(re.sub(r'"\w+"|\w+|[^\w\s]', hole, ours), python)
            if fit:
                found.append((ours, java, owner, {x: fit.group(g) for x, g in seen.items()}))
        assert len(found) == 1, (python, found)
        ours, java, owner, new = found[0]
        # the names that only Java needs are given in the words above the line
        named = re.findall(r'`([A-Z]\w*)`', place)
        if owner == 'Ledger':
            assert new.setdefault('Ledger', named[0]) == named[0]
        if 'Machine' in java:
            new['Machine'] = re.search(r'child class of `(\w+)`', place).group(1)
        assert (lines[:-1] == ['@staticmethod']) == (' static ' in java and '(' in java)
        forms = [java]
        for a, b in SAME.get(ours, []):
            forms += [x.replace(a, b) for x in forms]
        out.append({'text': [re.sub(r'"\w+"|\w+', lambda m: new.get(m.group(0), m.group(0)), x) for x in forms], 'code': True})
    return out


KINDS = {'B3.2.5/get': get, 'B3.2.5/form': form, 'B3.2.5/tidied': tidied, 'B3.2.5/told': told, 'B3.2.5/three': three, 'B3.2.5/needs': needs, 'B3.2.5/typed': typed}
