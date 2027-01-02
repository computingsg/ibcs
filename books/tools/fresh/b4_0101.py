"""The answers to the fresh questions of unit B4.1.1 (site/fresh/b4-0101.js), worked out again from the two classes.

Nothing here reads the script. Each function gets the spec of a question, runs the classes of code/credit_book.py (or the
gecko's lines, which the question shows) with the calls of the spec, and returns what each blank holds, in the order of
the blanks (see tools/fresh_answers.py)."""
import ast
import contextlib
import functools
import io
import itertools
import re

import printed

CODE = printed.books / 'code'
SOURCE = (CODE / 'credit_book.py').read_text()
CLASSES = {}
exec(SOURCE, CLASSES)
TOTAL, ENTRIES = CLASSES['TotalBook'], CLASSES['EntryBook']
TF = {True: 'true', False: 'false'}


def cut(text, head, stop):
    """The lines of one method, from the line that holds `head` to the one before `stop`, without their indent."""
    lines = text.split('\n')
    a = next(i for i, x in enumerate(lines) if head in x)
    b = next(i for i, x in enumerate(lines) if i > a and stop in x)
    return [x[4:] for x in lines[a:b] if x.strip()]


PAY = cut(SOURCE, 'def pay(self, name, dollars):', 'def owes(self, name):')
PAY_JAVA = cut((CODE / 'TotalBook.java').read_text(), 'boolean pay(', 'int owes(')
TOTAL_TEXT = SOURCE[SOURCE.index('class TotalBook'):SOURCE.index('class EntryBook')]
assert '\n'.join('    ' + x for x in PAY) in TOTAL_TEXT


def held(book):
    """What an object of one of the classes has stored: its only attribute."""
    (value,) = vars(book).values()
    return value


def as_python(line):
    """A line of the Java program, written as the line of Python that says the same."""
    line = re.sub(r'^CreditBook book = new (\w+)\(\);$', r'book = \1();', line)
    line = re.sub(r'^System\.out\.println\((.*)\);$', r'print(\1);', line)
    assert line.endswith(';')
    return line[:-1]


def calls(spec):
    use = spec['use']
    assert [as_python(x) for x in spec['java']] == use and use[0] == 'book = TotalBook()'
    shown, books = [], []
    for first in ('book = TotalBook()', 'book = EntryBook()'):
        space, out = dict(CLASSES), io.StringIO()
        with contextlib.redirect_stdout(out):
            exec('\n'.join([first] + use[1:]), space)
        shown.append(out.getvalue().split())
        books.append(space['book'])
    assert shown[0] == shown[1] and len(shown[0]) == 3 and set(shown[0][:2]) <= {'True', 'False'}, 'both classes print the same'
    total, entries = held(books[0]), held(books[1])
    assert books[1].owes(spec['of']) == total[spec['of']]
    return [shown[0][0].lower(), shown[0][1].lower(), int(shown[0][2]), total[spec['of']], len(entries)]


def copy_of(lines):
    """TotalBook with other lines in the place of its pay."""
    space = {}
    exec(TOTAL_TEXT.replace('\n'.join('    ' + x for x in PAY), '\n'.join('    ' + x for x in lines)), space)
    return space['TotalBook']


def after(kind_of_book, debt, paid):
    book = kind_of_book()
    book.buy('somebody', debt)
    return [TF[book.pay('somebody', paid)], book.owes('somebody')]


def gecko(spec):
    new = [(a, b) for a, b in zip(PAY, spec['py'], strict=True) if a != b]
    java = [(a, b) for a, b in zip(PAY_JAVA, spec['java'], strict=True) if a != b]
    assert len(new) == len(java) == 1, 'one line is changed in each language'
    signs = [[re.sub(r'[^<>=!+-]', '', x.replace('-= dollars', '-').replace('+= dollars', '+')) for x in pair] for pair in (new[0], java[0])]
    assert signs[0] == signs[1] and signs[0][0] in '>-', signs
    copy, debt, other = copy_of(spec['py']), spec['debt'], spec['other']
    did = [after(copy, debt, p) for p in spec['tests']]
    count = sum(x != after(TOTAL, debt, p) for x, p in zip(did, spec['tests']))
    top = 3 * other
    show = [p for p in range(1, top + 1) if after(copy, other, p) != after(TOTAL, other, p)]
    runs = []
    for p in show:
        if runs and runs[-1][1] == p - 1:
            runs[-1][1] = p
        else:
            runs.append([p, p])
    if runs[-1][1] == top:
        runs[-1][1] = None
    mine = runs[0][0] if runs == [[runs[0][0]] * 2] else {'range': runs[0]} if len(runs) == 1 and runs[0][1] else {'runs': runs}
    return [x for pair in did for x in pair] + [count, mine]



# ---------- question 4: three more operations ----------
# What each new operation gives back, from a log of the calls: (call, name, dollars, what came back). `untold` stands for what no call
# ever tells a book, such as the goods
def log_of(kind_of_book, calls_made):
    book, log = kind_of_book(), []
    for call, name, *dollars in calls_made:
        log.append((call, name, dollars[0] if dollars else 0, getattr(book, call)(name, *dollars)))
    return book, log


def dollars_of(log, call, name=None, back=None):
    return [d for c, n, d, b in log if c == call and name in (None, n) and (back is None or b is back)]


def debts_of(log):
    return {n: sum(dollars_of(log, 'buy', n)) - sum(dollars_of(log, 'pay', n, True)) for _, n, _, _ in log}


OPERATIONS = {
    'debts': lambda log, untold: sum(debts_of(log).values()),
    'most': lambda log, untold: max(debts_of(log).values()),
    'debtors': lambda log, untold: sum(d > 0 for d in debts_of(log).values()),
    'gap': lambda log, untold, a, b: abs(debts_of(log).get(a, 0) - debts_of(log).get(b, 0)),
    'room': lambda log, untold, a: 30 - debts_of(log).get(a, 0),
    'spent': lambda log, untold, a: sum(dollars_of(log, 'buy', a)),
    'paid': lambda log, untold, a: sum(dollars_of(log, 'pay', a, True)),
    'largest': lambda log, untold, a: max(dollars_of(log, 'buy', a), default=0),
    'times': lambda log, untold, a: len(dollars_of(log, 'buy', a)),
    'newest': lambda log, untold: (dollars_of(log, 'buy') or [0])[-1],
    'refused': lambda log, untold: len(dollars_of(log, 'pay', None, False)),
    'missed': lambda log, untold: sum(dollars_of(log, 'pay', None, False)),
    'asked': lambda log, untold: sum(c == 'owes' for c, _, _, _ in log),
    'goods': lambda log, untold, a: untold if dollars_of(log, 'buy', a) else 'none',
    'days': lambda log, untold, a: untold if dollars_of(log, 'pay', a, True) else 'none',
}


@functools.lru_cache(None)
def who_can():
    """For each operation, the classes that have stored what it needs. A class has not if two rows of calls leave the same things
    stored and ask for two different answers. Every row of up to four small calls by two customers is tried."""
    steps = [(c, n, d) for c in ('buy', 'pay') for n in 'ab' for d in (1, 2)] + [('owes', n) for n in 'ab']
    found = {name: {TOTAL: {}, ENTRIES: {}} for name in OPERATIONS}
    fails = {name: set() for name in OPERATIONS}
    for size in range(1, 5):
        for row in itertools.product(steps, repeat=size):
            for kind_of_book in (TOTAL, ENTRIES):
                book, log = log_of(kind_of_book, row)
                stored = repr(sorted(held(book).items()) if kind_of_book is TOTAL else held(book))
                for name, operation in OPERATIONS.items():
                    takes = operation.__code__.co_argcount - 2
                    for untold in ('x', 'y'):
                        answer = operation(log, untold, *'ab'[:takes])
                        if found[name][kind_of_book].setdefault(stored, answer) != answer:
                            fails[name].add(kind_of_book)
    words = {(): 'both classes', (ENTRIES,): 'TotalBook only', (TOTAL,): 'EntryBook only'}
    return {name: 'neither class' if len(f) == 2 else words[tuple(f)] for name, f in fails.items()}


def more(spec):
    assert [as_python(x) for x in spec['java']] == spec['use']
    made = [ast.literal_eval('(' + re.sub(r'^book\.(\w+)\(', r'"\1", ', re.sub(r'^print\((.*)\)$', r'\1', x))) for x in spec['use']]
    logs = [log_of(k, made)[1] for k in (TOTAL, ENTRIES)]
    assert logs[0] == logs[1]
    named = [re.match(r'(\w+)\((.*)\)$', x).groups() for x in spec['ops'] + spec['ask']]
    assert len(set(spec['ops'])) == 3 and len(set(spec['ask'])) == 2 and set(spec['ask']) <= set(spec['ops'])
    answers = [OPERATIONS[name](logs[0], None, *(ast.literal_eval('[' + args + ']'))) for name, args in named[3:]]
    return answers + [who_can()[name] for name, _ in named[:3]]


# ---------- question 5: how many entries a call looks at ----------
class Counted(list):
    """A list that counts the entries that are read as somebody goes through it."""
    looks = 0

    def __iter__(self):
        for x in list.__iter__(self):
            Counted.looks += 1
            yield x


class Numbers(dict):
    """A table that counts how often a number is looked up."""
    looks = 0

    def get(self, *key):
        Numbers.looks += 1
        return dict.get(self, *key)


def looks(spec):
    n, own, start, debt = spec['entries'], spec['own'], spec['from'], spec['debt']
    assert [as_python(x) for x in spec['java']] == spec['use'] and 1 <= start <= n - own + 1 and debt >= own
    names = [f'customer {i}' for i in range(1, spec['customers'] - 1)]   # the one with the debt and the new one are customers as well
    mine = [(spec['name'], debt - own + 1)] + [(spec['name'], 1)] * (own - 1)
    others = [(names[i % len(names)], 3) for i in range(n - own)]
    entries, total = ENTRIES(), TOTAL()
    vars(entries)['_EntryBook__entries'] = Counted(others[:start - 1] + mine + others[start - 1:])
    vars(total)['_TotalBook__total'] = Numbers()
    for name, dollars in held(entries)[:]:
        total.buy(name, dollars)
    assert len(held(entries)) == n and entries.owes(spec['name']) == total.owes(spec['name']) == debt and entries.owes(spec['fresh']) == 0
    seen = []
    with contextlib.redirect_stdout(io.StringIO()):
        for line in spec['use']:
            Counted.looks = 0
            exec(line, {'book': entries})
            seen.append(Counted.looks)
            exec(line, {'book': total})
    asked = names + [spec['name'], spec['fresh']]
    assert len(asked) == spec['customers']
    Counted.looks = Numbers.looks = 0
    assert [entries.owes(x) for x in asked] == [total.owes(x) for x in asked]
    return seen + [Counted.looks, Numbers.looks]



# ---------- question 6: from a notice to the rules ----------
class Lender:
    """Things to borrow, with everything written down: who has which one. `rule` is 'any', 'each', 'number' or 'both'."""

    def __init__(self, rule, have, out=()):
        self.rule, self.have, self.out = rule, have, frozenset(out)

    def take(self, name, number):
        free = [k for k in range(1, self.have + 1) if k not in {b for _, b in self.out}]
        if self.rule in ('any', 'each'):
            number = free[0] if free else None
        if number not in free or (self.rule in ('each', 'both') and name in {a for a, _ in self.out}):
            return False
        self.out |= {(name, number)}
        return True

    def give(self, name, number):
        mine = sorted(x for x in self.out if {'any': True, 'each': x[0] == name, 'number': x[1] == number, 'both': x == (name, number)}[self.rule])
        if not mine:
            return False
        self.out -= {mine[0]}
        return True


STORES = {   # what an implementation could store of all that
    'one whole number': lambda out: len(out),
    'the names of those who have one': lambda out: tuple(sorted({a for a, _ in out})),
    'true or false for each {}': lambda out: tuple(sorted(b for _, b in out)),
    'the names, each with its number': lambda out: tuple(sorted(out)),
}
TELLS = {'nothing': lambda name, number: None, 'the name of the person': lambda name, number: name, 'the number of the thing': lambda name, number: number, 'the name and the number': lambda name, number: (name, number)}


@functools.lru_cache(None)
def least(rule):
    """The first thing of TELLS and the first of STORES that is enough for a rule. Enough means: two calls that are told the same, and
    find the same stored, give back the same and leave the same stored. Every state that two things and three people can reach is tried."""
    people, have = 'abc', 2
    reached, new = set(), [frozenset()]
    while new:
        out = new.pop()
        if out in reached:
            continue
        reached.add(out)
        for name in people:
            for number in range(1, have + 1):
                for call in ('take', 'give'):
                    lender = Lender(rule, have, out)
                    getattr(lender, call)(name, number)
                    new.append(lender.out)

    def enough(tell, store, calls_of):
        seen = {}
        for out in reached:
            for name in people:
                for number in range(1, have + 1):
                    for call in calls_of:
                        lender = Lender(rule, have, out)
                        back = getattr(lender, call)(name, number)
                        after = (back, store(lender.out))
                        if seen.setdefault((call, tell(name, number), store(out)), after) != after:
                            return False
        return True
    stored = [words for words, store in STORES.items() if enough(TELLS['the name and the number'], store, ('take', 'give'))]
    told = [words for words, tell in TELLS.items() if enough(tell, STORES[stored[0]], ('take',))]
    return told[0], stored[0]


def notice(spec):
    text, have = spec['notice'], spec['have']
    rules = [rule for rule, words in (('any', 'Take any one.'), ('each', 'Say your name.'), ('number', 'Say the number that you want.'), ('both', 'Say your name and the number that you want.')) if words in text]
    assert len(rules) == 1 and ('One for each' in text) == (rules[0] in ('each', 'both')) and f'We have {have}' in text and 'We take back only what we lent.' in text
    rule, start = rules[0], spec['start']
    if rule == 'any':
        left = have if start == f'all {have} are in' else 0 if start == 'none is left' else int(re.fullmatch(rf'(\d+) of {have} (is|are) left', start).group(1))
        out = [(f'somebody {k}', k) for k in range(1, have - left + 1)]
    elif rule == 'each':
        out = [(name, k + 1) for k, name in enumerate(re.findall(r'the (\w+)', start))]
    elif rule == 'both':
        out = [(name, int(k)) for name, k in re.findall(r'the (\w+) has number (\d+)', start)]
    else:
        out = [(f'somebody {k}', k) for k in map(int, re.findall(r'\d+', start))]
    lender, back = Lender(rule, have, out), []
    assert len(lender.out) == len(out) <= have
    for event in spec['events']:
        name, does, number = re.fullmatch(r'The (\w+) (takes one|brings one|wants number|brings number)(?: (\d+))?\.', event).groups()
        assert (number is not None) == (rule in ('number', 'both')) and (number is None or 1 <= int(number) <= have)
        assert rule != 'both' or not does.startswith('brings') or int(number) not in {k for who, k in lender.out if who != name}, 'nobody brings what somebody else has'
        back.append(TF[(lender.take if does.startswith(('takes', 'wants')) else lender.give)(name, number and int(number))])
    told, stored = least(rule)
    return [told] + back + [stored.format(spec['thing'])]


# ---------- question 7: an ADT or not ----------
# Each description again, by words that only it has: does it name operations, state their rules, say how data is stored, and hold code?
DECIDED = {
    'never less than 0': 'operations rules', 'changes nothing if the stamp': 'operations rules', 'that was signed last': 'operations rules', 'for a bird that nobody saw': 'operations rules',
    'would hold more than 200': 'operations rules', 'up to 150 litres': 'operations rules', 'starts two hours': 'operations rules',
    'one private number for the minutes': 'operations stored code', 'looks a stamp up in both': 'operations stored code', 'adds 1 at the place of the hour': 'operations stored code',
    'write and read its lines': 'operations stored code', 'dictionary from birds to numbers': 'operations stored code', 'all its methods written out': 'operations stored code', 'compares the last one with the clock': 'operations stored code',
    'still to be agreed': 'operations', 'No comment says what they do': 'operations', 'Nothing else is written yet': 'operations', 'a name and two brackets, and no more': 'operations',
    'without a word on what is refused': 'operations', 'meets tomorrow to say what they mean': 'operations', 'Nobody has said yet what a call changes': 'operations',
    'the times of high and low water': 'stored', 'in the order in which they are sung': 'stored', 'its size, its colour and its price': 'stored', 'full moons of next year': 'stored',
    'the grams of tea that are in a tin': 'stored', 'one row for each bottle': 'stored', 'one for each step of a rope ladder': 'stored',
}
MEANS = {'operations rules': 'an ADT', 'operations stored code': 'one implementation', 'operations': 'names without rules', 'stored': 'data without operations'}


def case(spec):
    def decided(text):
        found = [x for words, x in DECIDED.items() if words in text]
        assert len(found) == 1, (text, found)
        if 'stored' not in found[0]:   # a promise or a list of names says nothing of lists, arrays, files and numbers that are kept
            assert not re.search(r'\b(array|dictionary|file|private|self)\b', text), text
        if 'operations' not in found[0]:
            assert '`' not in text and '(' not in text, text
        return MEANS[found[0]]
    assert len(set(spec['texts'])) == 4
    return [decided(x) for x in spec['texts']]


KINDS = {'B4.1.1/calls': calls, 'B4.1.1/gecko': gecko, 'B4.1.1/more': more, 'B4.1.1/looks': looks, 'B4.1.1/notice': notice, 'B4.1.1/case': case}
