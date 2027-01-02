"""The answers to the fresh questions of unit B4.1.5 (site/fresh/b4-0105.js), worked out again from what each question shows.

Nothing here reads the script. A question's lines of Python are run, and its lines of Java are read by a small reader of
sets that change (java, below), which must print the same where the question says that the two programs do the same. A
sentence that says which items are wanted becomes a test of one item. Where a question shows results and no program, every
place of every item is tried. Each function gets the spec of a question and returns what each blank holds, in the order of
the blanks (see tools/fresh_answers.py)."""
import contextlib
import io
import itertools
import re

import printed

LISTING = printed.gen('b4-0105')['listings']['is_subset']
TO_PYTHON = str.maketrans({'∩': '&', '∪': '|', '−': '-'})


def strs(items):
    return [str(x) for x in items]


def signs(text, **sets):
    """The value of a line in signs, such as need − box."""
    return eval(text.translate(TO_PYTHON), {}, sets)


def shown(lines, **sets):
    """Runs lines of Python. Gives back what they print and the names that they leave."""
    space, out = {k: set(v) for k, v in sets.items()}, io.StringIO()
    with contextlib.redirect_stdout(out):
        exec('\n'.join(lines), space)
    return out.getvalue().splitlines(), space


def java(lines, **sets):
    """Runs lines of Java that change sets in place. A set is an object here too, so two names can stand for one set."""
    names, out, lines = {k: set(v) for k, v in sets.items()}, [], list(lines)
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        i += 1
        if m := re.fullmatch(r'int\[\] (\w+) = \{([\d, ]+)\};', line):
            names[m[1]] = [int(x) for x in m[2].split(',')]
        elif m := re.fullmatch(r'for \(int (\w+) : (\w+)\) \{', line):
            body = lines[i].strip()
            assert lines[i + 1].strip() == '}'
            call = re.fullmatch(rf'(\w+)\.add\({m[1]}\);', body)
            for x in names[m[2]]:
                names[call[1]].add(x)
            i += 2
        elif m := re.fullmatch(r'Set<\w+> (\w+) = new HashSet<>\((\w*)\);', line):
            names[m[1]] = set(names[m[2]]) if m[2] else set()
        elif m := re.fullmatch(r'Set<\w+> (\w+) = (\w+);', line):
            names[m[1]] = names[m[2]]                       # a second name for the same set
        elif m := re.fullmatch(r'(\w+)\.(addAll|retainAll|removeAll|containsAll)\((\w+)\);', line):
            one, two = names[m[1]], set(names[m[3]])
            {'addAll': one.update, 'retainAll': one.intersection_update, 'removeAll': one.difference_update, 'containsAll': two.issubset}[m[2]](two if m[2] != 'containsAll' else one)
        elif m := re.fullmatch(r'(\w+)\.(add|remove)\((\d+)\);', line):
            (names[m[1]].add if m[2] == 'add' else names[m[1]].discard)(int(m[3]))
        elif m := re.fullmatch(r'System\.out\.println\((\w+)\.size\(\)(?: \+ "([^"]*)")?\);', line):
            out.append(str(len(names[m[1]])) + (m[2] or ''))
        elif m := re.fullmatch(r'System\.out\.println\((\w+)\.contains\((\d+)\)\);', line):
            out.append(str(int(m[2]) in names[m[1]]))
        elif m := re.fullmatch(r'System\.out\.println\(new TreeSet<>\((\w+)\)\);', line):
            out.append(str(sorted(names[m[1]])))
        else:
            raise AssertionError('not a line that this reader knows: ' + line)
    return out, names


def item(spec):
    need, a, b = (set(spec[k]) for k in ('need', 'a', 'b'))
    assert len(a ^ b) in (1, 2) and abs(len(a) - len(b)) == len(a ^ b) % 2       # one tube in place of another, one more, or one less
    out = []
    for row in ('box ∩ need', 'need − box', 'box − need', 'box ∪ need'):
        one, two = signs(row, box=a, need=need), signs(row, box=b, need=need)
        out += ['the same set' if one == two else 'different sets', {'set': sorted(two)}]
    way, row = spec['end']
    before = signs(row, box=b, need=need)
    tried = [b | {t} for t in set(range(1, 100)) - b] if way == 'in' else [b - {t} for t in b]
    return out + [{'set': sorted(next(iter(box ^ b)) for box in tried if signs(row, box=box, need=need) == before)}]


JOBS = {      # the job of the program in words, and the test of one cup: is it engraved, is it paid for?
    'how many of the engraved cups are paid for': lambda e, p: e and p,
    'how many of the cups that are paid for are engraved': lambda e, p: e and p,
    'how many cups are engraved, or paid for, or both': lambda e, p: e or p,
    'how many cups are paid for, or engraved, or both': lambda e, p: e or p,
    'how many of the engraved cups are not paid for yet': lambda e, p: e and not p,
    'how many of the cups that are paid for are not engraved yet': lambda e, p: p and not e,
}
FOUR = dict(engraved={1, 2}, paid={2, 3})             # one cup in each part of the circles


def gecko(spec):
    engraved, paid, test = set(spec['engraved']), set(spec['paid']), JOBS[spec['job']]
    want = {x for x in engraved | paid if test(x in engraved, x in paid)}
    said, left = shown(spec['use'], engraved=engraved, paid=paid)
    told, _ = java(spec['java'], engraved=engraved, paid=paid)
    now = left['cups']
    assert said == told == [f'{len(now)} cups'] and now != want
    # every line that does the job for any two sets: it is tried with one cup in each part of the circles
    good = {x for x in range(1, 5) if test(x in FOUR['engraved'], x in FOUR['paid'])}
    forms = []
    for x, y in itertools.permutations(('engraved', 'paid')):
        for right in [f'{x} {sign} {y}' for sign in '&|-'] + [f'{x}.{name}({y})' for name in ('intersection', 'union', 'difference')]:
            if eval(right, {}, FOUR) == good:
                forms.append('cups = ' + right)
        for name in ('retainAll', 'addAll', 'removeAll'):
            line = f'cups.{name}({y});'
            if java([spec['java'][0], line], **FOUR)[1]['cups'] == good and line not in forms:
                forms.append(line)
    assert all(shown([f] + spec['use'][1:], engraved=engraved, paid=paid)[0] == [f'{len(want)} cups'] for f in forms if f.startswith('cups ='))
    return [len(now), len(want - now), len(now - want), {'text': forms, 'code': True}, len(want), {'set': sorted(want)}]


def press(spec):
    said, _ = shown(spec['use'])
    told, _ = java(spec['java'])
    assert said == told and len(said) == 3
    rows = ['allowed' if len(row) == len(set(row)) and set(row) == set(spec['later']) else 'not allowed' for row in spec['rows']]
    return [int(said[0]), said[1], strs(eval(said[2]))] + rows


def wanted(text):
    """A sentence about bells, as the set of the loop, the other two in their order, and a test of one bell."""
    for pattern, test in ((r'the (\w+) bells that are both (\w+) and (\w+)', lambda y, z: y and z), (r'the (\w+) bells that are neither (\w+) nor (\w+)', lambda y, z: not y and not z),
                          (r'the (\w+) bells that are (\w+) and not (\w+)', lambda y, z: y and not z), (r'the (\w+) bells that are (\w+) or (\w+), or both', lambda y, z: y or z),
                          (r'the (\w+) bells, without those that are both (\w+) and (\w+)', lambda y, z: not (y and z))):
        if m := re.fullmatch(pattern, text):
            return m[1], m[2], m[3], test
    raise AssertionError(text)


EIGHT = {bell: (bell & 1 > 0, bell & 2 > 0, bell & 4 > 0) for bell in range(8)}      # one bell for each way to be in three sets
TESTED = {}


def tests(y, z, test):
    """Every line with "if" that lets the right bells through, tried with one bell in each part. From all lines with two tests
    or with one test on a set that an operation makes, with a "not" before the whole or none."""
    if (y, z, test(1, 0), test(0, 1), test(1, 1), test(0, 0)) in TESTED:
        return TESTED[y, z, test(1, 0), test(0, 1), test(1, 1), test(0, 0)]
    sets = {y: {1, 3}, z: {2, 3}}
    want = {bell for bell in range(4) if test(bell in sets[y], bell in sets[z])}

    def one(name):
        plain = [f'bell in {name}', f'bell not in {name}', f'not bell in {name}', f'not (bell in {name})']
        return plain + [f'({x})' for x in plain]

    def jone(name):
        call = f'{name}.contains(bell)'
        plain = [call, '!' + call, f'!({call})']
        return plain + [f'({x})' for x in plain]

    def jread(text):
        return re.sub(r'(\w+)\.contains\(bell\)', r'(bell in \1)', text).replace('!', ' not ').replace('&&', 'and').replace('||', 'or')

    python, other = [], []
    for a, b in itertools.permutations((y, z)):
        for p, q, word, whole in itertools.product(one(a), one(b), ('and', 'or'), ('{}', 'not ({})')):
            python.append(whole.format(f'{p} {word} {q}'))
        for p, q, word, whole in itertools.product(jone(a), jone(b), ('&&', '||'), ('{}', '!({})')):
            other.append(whole.format(f'{p} {word} {q}'))
        for made in [f'{a} {sign} {b}' for sign in '&|-'] + [f'({a} {sign} {b})' for sign in '&|-'] + [f'{a}.{name}({b})' for name in ('intersection', 'union', 'difference')]:
            python += [f'bell in {made}', f'bell not in {made}', f'not bell in {made}', f'not (bell in {made})']

    def passes(text):
        code = compile(text, 'test', 'eval')
        return {bell for bell in range(4) if eval(code, {}, dict(sets, bell=bell))}

    forms = []
    for text in dict.fromkeys(python):
        if passes(text) == want:
            forms += [f'if {text}:', f'if ({text}):']
    for text in dict.fromkeys(other):
        if passes(jread(text).strip()) == want:
            forms.append(f'if ({text}) {{')
    TESTED[y, z, test(1, 0), test(0, 1), test(1, 1), test(0, 0)] = forms
    return forms


def line(spec):
    x, y, z, test = wanted(spec['wanted'])
    sets = {n: set(spec[n]) for n in ('polished', 'tuned', 'sold')}
    forms = tests(y, z, test)
    at = spec['loop'].index('    # the missing line')
    assert spec['loop'][at - 1] == f'for bell in {x}:' and spec['java'][1] == f'for (int bell : {x}) {{'
    results = {frozenset(shown(spec['loop'][:at] + ['    ' + f] + spec['loop'][at + 1:], **sets)[1]['result']) for f in forms if f.endswith(':')}
    assert results == {frozenset(b for b in sets[x] if test(b in sets[y], b in sets[z]))}
    result = results.pop()
    # the line in signs: the outer sign, the inner sign, and the order of the other two sets as the page names them
    order = [n for n in ('polished', 'tuned', 'sold') if n != x]
    eight = {n: {b for b in EIGHT if EIGHT[b][i]} for i, n in enumerate((x, y, z))}
    right = {b for b in eight[x] if test(b in eight[y], b in eight[z])}
    fits = [s for a, b in (order, order[::-1]) for outer in '∩−' for inner in '∩∪−' if (s := f'{x} {outer} ({a} {inner} {b})') and signs(s, **eight) == right]
    return [{'text': forms, 'code': True}, {'set': sorted(result)}, fits[0]]


class Box(set):
    """A set that counts how often somebody looks an item up."""
    looks = 0

    def __contains__(self, x):
        self.looks += 1
        return super().__contains__(x)


SPACE = {}
exec('\n'.join(LISTING['py']), SPACE)


def call(job, box):
    box = Box(box)
    back = SPACE['is_subset'](job, box)
    return box.looks, back


def walk(spec):
    assert spec['code'] == LISTING['py'] and spec['java'] == LISTING['jv']      # the listing of the question is the printed one
    out = []
    for job in spec['jobs']:
        assert len(job) == len(set(job))
        looks, back = call(job, spec['box'])
        out += [looks, str(back)]
    say, ask = spec['back']
    n, upto = int(re.search(r'\d+', say)[0]), range(0, 13)
    if say.endswith('`True` after %d look-ups' % n):
        fits = [k for k in upto if call(range(k), range(20)) == (n, True)]
        assert ask == 'sizes that this job needs' and len(fits) == 1
    elif say.endswith('`False` after %d look-ups' % n):      # the walk met this many sizes, and ended at one that is not there
        ways = [(job, box) for k in range(n, 13) for at in range(k) for job in [list(range(k))] for box in [set(job) - {at}] if call(job, box) == (n, False)]
        fits = list({len(set(job[:n]) & box) for job, box in ways})
        assert ask == 'sizes looked up that are in the box' and len(fits) == 1
    elif say.endswith('sizes. With another box, the call returned `True`'):
        fits = [min(k for k in upto if call(range(n), range(k))[1])]
        assert ask == 'sizes in that box, at least'
    elif say.endswith('sizes. With another job, the call returned `True`'):
        fits = [max(k for k in upto if call(range(k), range(n))[1])]
        assert ask == 'sizes that this job needs, at most'
    else:
        assert say.endswith('sizes. With another box, the call returned `False`') and ask == 'look-ups, at most'
        fits = [max(call(range(n), set(range(n)) - {at})[0] for at in range(n))]
    return out + fits


PLACES = {'red': dict(red=True, blue=False), 'both': dict(red=True, blue=True), 'blue': dict(red=False, blue=True), 'none': dict(red=False, blue=False)}


def possible(known, pages):
    """The places that each page may have when these sets are known: [[a line in signs, its pages], ...]."""
    out = {}
    for page in pages:
        out[page] = [where for where, at in PLACES.items() if all((page in signs(say, red={page} if at['red'] else set(), blue={page} if at['blue'] else set())) == (page in held) for say, held in known)]
    return out


def back(spec):
    known = [(say, set() if text == 'none' else {int(x) for x in text.split(', ')}) for say, text in spec['given']]
    pages = set().union(*(held for _, held in known))
    places = possible(known, pages)
    assert all(len(x) == 1 and x != ['none'] for x in places.values()), places
    part = {w: {p for p in pages if places[p] == [w]} for w in PLACES}
    red, blue, names = part['red'] | part['both'], part['both'] | part['blue'], [say for say, _ in known]
    assert all(signs(say, red=red, blue=blue) == held for say, held in known)
    out = [{'set': sorted(part[w])} for w, say in (('red', 'red − blue'), ('both', 'red ∩ blue'), ('blue', 'blue − red')) if say not in names]
    out += [{'set': sorted(s)} for name, s in (('red', red), ('blue', blue)) if name not in names]
    two, colour = spec['open']
    left = possible([(say, signs(say, red=red, blue=blue)) for say in two], pages)
    return out + [{'set': sorted(p for p in pages if len({PLACES[w][colour] for w in left[p]}) == 2)}]


def java_9(spec):
    sets = {k: set(spec[k]) for k in ('north', 'south')}
    said, left = shown(spec['py'], **sets)
    told, names = java(spec['java'], **sets)
    assert len(said) == len(told) == 2 and left['north'] == sets['north'] and names['south'] == sets['south']
    lines = [f'copy.{name}(south);' for name in ('addAll', 'retainAll', 'removeAll', 'containsAll')]
    fits = [x for x in lines if java(['Set<String> copy = new HashSet<>(north);', x], **sets)[1]['copy'] == signs(spec['want'], **sets)]
    assert len(fits) == 1, fits
    return [int(x) for x in said + told] + ['yes' if x in names['north'] else 'no' for x in spec['asked']] + fits


KINDS = {'B4.1.5/item': item, 'B4.1.5/gecko': gecko, 'B4.1.5/press': press, 'B4.1.5/line': line, 'B4.1.5/walk': walk, 'B4.1.5/back': back, 'B4.1.5/java': java_9}
