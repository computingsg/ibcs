"""The answers to the fresh questions of unit A2.4.4 (site/fresh/a2-0404.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Words, signatures and certificates go through code/two_keys.py, the model of the
unit's own pages. Shared keys are written out pair by pair, a film is encrypted part by part, a day's key is found by walking
through the days, and for a plan with mixed-up keys a small model says who holds which key and what each key opens."""
import itertools
import sys
from datetime import date, timedelta

import printed

sys.path.insert(0, str(printed.books / 'code'))
import two_keys as T  # noqa: E402


# ---------- question 1: one word is opened, and another one is closed ----------
def word(spec):
    assert T.partner(spec['open']) == spec['own'] and spec['other'] not in (spec['open'], spec['own'])
    held = T.turn(spec['heard'], T.partner(spec['open']))
    name = T.word(held)
    assert '?' not in name and T.turn(T.numbers(name), spec['open']) == spec['heard']
    made = T.times(T.numbers(spec['bring']), spec['other'])
    closed = T.remainders(made)
    assert T.word(T.turn(closed, T.partner(spec['other']))) == spec['bring']          # the helper can open it
    assert T.word(T.turn(closed, spec['own'])) != spec['bring']                       # and you cannot
    return [[str(n) for n in held], {'text': [name]}, [str(n) for n in made], [str(n) for n in closed]]


# ---------- question 2: who shares a key with whom ----------
def talks(spec):
    """Everybody who writes, and every two who write to each other."""
    if spec['shape'] == 'all':
        people = [('reporter', i) for i in range(spec['n'])]
        return people, set(map(frozenset, itertools.combinations(people, 2)))
    if spec['shape'] == 'star':
        families = [('family', i) for i in range(spec['n'])]
        return [('maker', 0)] + families, {frozenset((('maker', 0), f)) for f in families}
    studios, actors = ([(what, i) for i in range(spec[what + 's'])] for what in ('studio', 'actor'))
    return studios + actors, {frozenset(two) for two in itertools.product(studios, actors)}


def count(spec):
    people, keys = talks(spec)
    asked = {'all': 'reporter', 'star': 'family', 'two': spec.get('asked')}[spec['shape']]
    knows = {sum(p in two for two in keys) for p in people if p[0] == asked}
    joins = {'all': {'n': 1}, 'star': {'n': 1}, 'two': {'actors': 1} if asked == 'studio' else {'studios': 1}}[spec['shape']]
    later = talks({**spec, **{what: spec[what] + 1 for what in joins}})[1]
    pairs = [(p, which) for p in people for which in ('public', 'private')]
    secret = [k for k in pairs if k[1] == 'private']
    ways = [len(keys), len(pairs)]
    less = 'neither' if ways[0] == ways[1] else 'Way 1' if ways[0] < ways[1] else 'Way 2'
    needed, hidden = {'public'}, {'private'}               # what the others need of a new pair, and what nobody else may read
    return [len(keys), knows.pop(), len(pairs), len(secret), less, len(later - keys), len(needed & hidden)]


# ---------- question 3: who can do what with which key ----------
def whose(spec):
    a, b = spec['a'], spec['b']
    keys = [f'{which} key of the {who}' for who in (a, b) for which in ('public', 'private')]
    def holds(who, key):
        return key.startswith('public') or key.endswith(' ' + who)
    def undoes(key):
        return key.replace('public', '*').replace('private', 'public').replace('*', 'private')
    def crowd(key):
        """Who can undo what this key has done: the two, and a stranger who has the public keys."""
        return [who for who in (a, b, 'stranger') if holds(who, undoes(key))]
    needs, wrong = [], []
    for n, (job, text, planned) in enumerate(spec['steps'], 1):
        writer, reader = (a, b) if text == 'note' else (b, a)
        closing = [k for k in keys if holds(writer, k) and crowd(k) == [reader]]                        # only the reader can open it
        signing = [k for k in keys if holds(writer, k) and not holds(reader, k) and not holds('stranger', k)]   # nobody else could have done it
        assert len(closing) == len(signing) == 1
        fit = {'encrypt': closing[0], 'decrypt': undoes(closing[0]), 'sign': signing[0], 'check': undoes(signing[0])}[job]
        assert holds(reader if job in ('decrypt', 'check') else writer, fit)
        needs.append(fit)
        if planned != fit:
            wrong.append(n)
    job, text, planned = spec['steps'][spec['closes'] - 1]
    assert job == 'encrypt' and 1 <= len(wrong) <= 3
    readers = crowd(planned)
    return [{'set': wrong}, *needs, 'everybody' if 'stranger' in readers else f'only the {readers[0]}']


# ---------- question 5: a film, part by part ----------
def long(spec):
    def seconds(jobs):
        return sum(spec['slow'] if key == 'public' else spec['fast'] for _, key in jobs)
    film = range(spec['parts'])
    way1 = [(f'part {i}', 'public') for i in film]
    way2 = [(f'part {i}', 'session') for i in film] + [('session key', 'public')]
    several = [(f'part {i}', 'session') for i in film] + [(f'session key for cinema {c}', 'public') for c in range(spec['cinemas'])]
    # the steps: what each one needs, and what there is after it. Of all ways to take four of the five, one opens the film without a secret getting out
    does = {
        'The studio makes a session key and encrypts the film with it.': (set(), {'session key at the studio', 'closed film'}),
        'The studio encrypts the session key with the public key of the cinema.': ({'session key at the studio'}, {'closed session key'}),
        'The cinema decrypts the session key with its private key.': ({'closed session key'}, {'session key at the cinema'}),
        'The cinema decrypts the film with the session key.': ({'session key at the cinema', 'closed film'}, {'film at the cinema'}),
        'The cinema sends its private key to the studio.': (set(), {'a secret is out'}),
        'The studio sends the session key without encrypting it.': ({'session key at the studio'}, {'session key at the cinema', 'a secret is out'}),
        'The cinema decrypts the film with its private key.': ({'film closed with the public key'}, {'film at the cinema'}),
        'The cinema makes another session key.': (set(), {'a key that fits nothing'}),
    }
    good = []
    for order in itertools.permutations(range(5), 4):
        there, late = set(), False
        for i in order:
            needs, gives = does[spec['deck'][i]]
            late = late or not needs <= there
            there |= gives
        if not late and 'film at the cinema' in there and not there & {'a secret is out', 'a key that fits nothing'}:
            good.append(['ABCDE'[i] for i in order])
    assert len(good) == 1
    code = [[('code', 'public')], [('code', 'session'), ('session key', 'public')]]                    # one part only, in Way 1 and in Way 2
    assert seconds(code[0]) < seconds(code[1]) and seconds(way2) < seconds(way1)
    why = ['It would take much longer.', 'A stranger could read it and open the film.', 'nothing, without the private key of the cinema', 'Way 1, because one part is all there is'][spec['ask']]
    return [seconds(way1), seconds(way2), seconds(several), good[0], why]


# ---------- question 6: signatures ----------
def stamp(spec):
    vets = ['the vet at the harbour', 'the vet at the station', 'the vet at the market']
    public = spec['open'][spec['home']]
    fits = [T.stamp_fits(age, mark, public) for age, mark in spec['papers']]
    bad = fits.index(False)
    signed = [age for age in range(1, T.M) if T.stamp(age, T.partner(public)) == spec['papers'][bad][1]]     # try every age
    age, mark = spec['fourth']
    makers = [v for v, k in zip(vets, spec['open']) if T.stamp(age, T.partner(k)) == mark]
    assert len(signed) == 1 and len(makers) <= 1 and len(set(spec['open'])) == 3
    assert T.partner(spec['open'][spec['signer']]) == spec['own']
    tells = ['The vet signed this age.', 'everybody, because a signature hides nothing', 'The signature does not fit the other age.', 'the public number of the vet'][spec['ask']]
    return [{'set': ['ABC'[i] for i in range(3) if fits[i]]}, signed[0], makers[0] if makers else 'none of the three', T.stamp(spec['age'], spec['own']), tells]


# ---------- question 8: certificates ----------
def told(day):
    return f'{day.day} {day:%B} {day.year}'


def cert(spec):
    today, then = date.fromisoformat(spec['today']), date.fromisoformat(spec['then'])
    shops = []
    for address, name, start, end, signer, called in spec['shops']:
        one = T.Certificate(name, date.fromisoformat(start), date.fromisoformat(end), signer, called and date.fromisoformat(called))
        assert (one.end - one.start).days + 1 <= T.longest_life(one.start)
        shops.append((address, one))
    says = {'name': 'warns: the name', 'date': 'warns: the dates', 'signer': 'warns: the signer', 'called back': 'warns: called back'}
    now = [T.faults(address, one, today) for address, one in shops]
    assert all(len(f) <= 1 for f in now)
    opens = [n for n, (address, one) in enumerate(shops, 1) if not T.faults(address, one, then)]
    good, day = [i for i in range(5) if not now[i]], today
    while True:                                            # day after day, until one of them warns
        day += timedelta(days=1)
        ended = [i for i in good if T.faults(*shops[i], day)]
        if ended:
            break
    assert len(ended) == 1 and day.isoformat() in spec['days'] and len(set(spec['days'])) == 4
    return [says[f[0]] if f else 'goes on' for f in now] + [{'set': opens}, ended[0] + 1, told(day)]


# ---------- question 10: a key for some days ----------
def life(spec):
    days, every = range(1, spec['days'] + 1), spec['every']
    used, key, left = {}, 0, 0
    for day in days:                                       # a new key whenever the old one has done its days
        if left == 0:
            key, left = key + 1, every
        used[day], left = key, left - 1
    out = [day for day in days if used[day] == used[spec['out']]]
    lost = [day for day in days if used[day] == used[spec['lost']]]
    return [len(days), 1, min(out), max(out), len(set(used.values())), len(lost), sum(k in set(used.values()) for k in used.values()), 0]


KINDS = {'A2.4.4/word': word, 'A2.4.4/count': count, 'A2.4.4/whose': whose, 'A2.4.4/long': long, 'A2.4.4/stamp': stamp, 'A2.4.4/cert': cert, 'A2.4.4/life': life}
