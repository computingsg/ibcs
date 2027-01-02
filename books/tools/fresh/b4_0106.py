"""The second answers of the fresh questions of unit B4.1.6, Hash tables (site/fresh/b4-0106.js).

Every table is filled and searched here by the classes that the pages print, in code/hash_table.py. What a question counts is
counted while they run: a key that is wanted notes each time that somebody compares it, and the list of the slots notes each
slot that is read. An order of arrival is looked for among all orders. tools/fresh_answers.py calls KINDS."""
import itertools

import printed

CODE = printed.books / 'code'
space = {}
exec(compile((CODE / 'hash_table.py').read_text(encoding='utf-8'), 'hash_table.py', 'exec'), space)
Table, ListTable, WordTable, Entry = space['Table'], space['ListTable'], space['WordTable'], space['Entry']


class Wanted(int):
    """A key that counts how often it is compared with another one."""
    looks = 0

    def __eq__(self, other):
        Wanted.looks += 1
        return int(self) == int(other)

    __hash__ = int.__hash__


class Watched(list):
    """The slots of a table. They note which of them are read."""

    def __init__(self, slots):
        super().__init__(slots)
        self.read = []

    def __getitem__(self, i):
        if not self.read or self.read[-1] != i:      # the code reads one slot up to three times in a round
            self.read.append(i)
        return super().__getitem__(i)


def filled(kind, size, keys):
    table = kind(size)
    for key in keys:
        table.put(key, f'value of {key}')
    return table


def keys_of(table):
    return [entry and entry.key for entry in table.slots]


def chain_of(table, i):
    here, out = table.slots[i], []
    while here is not None:
        out.append(here.key)
        here = here.next
    return out


def read(table, key):
    """The slots that get(key) reads, in order, and what it gives back."""
    plain, table.slots = table.slots, Watched(table.slots)
    value = table.get(key)
    way, table.slots = table.slots.read, plain
    return way, value


def compared(table, key):
    Wanted.looks = 0
    table.get(Wanted(key))
    return Wanted.looks


def strings(values):
    return [str(v) for v in values]


# ---------- question 1 ----------
def order(spec):
    monday, tuesday = (filled(Table, spec['size'], spec[day]) for day in ('monday', 'tuesday'))
    assert sorted(spec['monday']) == sorted(spec['tuesday']) and keys_of(monday) != keys_of(tuesday)
    lists = filled(ListTable, spec['size'], spec['tuesday'])
    way, value = read(tuesday, spec['get'])
    assert value == f'value of {spec["get"]}'
    return [keys_of(tuesday).index(k) for k in spec['tuesday']] + [strings(way), strings(chain_of(lists, spec['list']))]


# ---------- question 2 ----------
def looks(spec):
    a, b = (filled(kind, spec['size'], spec['order']) for kind in (ListTable, Table))
    return [compared(table, key) for key in spec['wants'] for table in (a, b)]


# ---------- question 3 ----------
class Mark:
    """What the repaired remove leaves in a slot. It has no key that a search can want."""
    key = object()


def lost(spec):
    size, gone, again = spec['size'], spec['gone'], spec['again']

    def removed(leave):
        table = filled(Table, size, spec['order'])
        assert keys_of(table) == spec['slots']
        table.slots[read(table, gone)[0][-1]] = leave      # found as get finds it
        return table
    table = removed(None)
    left = [k for k in spec['order'] if k != gone]
    missing = [k for k in left if read(table, k)[1] is None]
    stops = {read(table, k)[0][-1] for k in missing}
    assert len(stops) == 1
    before = list(table.slots), [entry and entry.value for entry in table.slots]
    table.put(again, 'the new price')
    written = [i for i, entry in enumerate(table.slots) if entry is not before[0][i] or (entry and entry.value != before[1][i])]
    assert len(written) == 1 and table.get(again) == 'the new price'
    way, value = read(removed(Mark()), gone)
    assert value is None and all(read(removed(Mark()), k)[1] for k in left)      # with the mark nothing gets lost
    return [{'set': strings(missing)}, stops.pop(), written[0], keys_of(table).count(again), strings(way)]


# ---------- question 4 ----------
def crowd(spec):
    every = list(range(spec['first'], spec['last'] + 1, spec['step']))
    assert set(spec['keys']) <= set(every) and every[-1] == spec['last']
    out = []
    for size in spec['sizes']:
        lists = [chain_of(filled(ListTable, size, spec['keys']), i) for i in range(size)]
        out += [max(map(len, lists)), lists.count([])]
    return out + [sum(slot is not None for slot in filled(ListTable, size, every).slots) for size in spec['sizes']]


# ---------- question 5 ----------
def grow(spec):
    size, limit, old, new = spec['size'], spec['limit'], spec['old'], spec['next']
    entries = [k for k in old if k is not None]
    assert len(old) == size and len(entries) / size <= limit < (len(entries) + 1) / size
    assert any(keys_of(filled(Table, size, p)) == old for p in itertools.permutations(entries))      # the old table can be
    table = filled(Table, 2 * size, entries)
    places = [keys_of(table).index(k) for k in entries]
    home = table.home(new)
    table.put(new, 'new')
    return [len(entries) / size, (len(entries) + 1) / size] + places + [home, keys_of(table).index(new)]


# ---------- question 8 ----------
def back(spec):
    slots = spec['slots']
    keys = [k for k in slots if k is not None]
    able = [p for p in itertools.permutations(keys) if keys_of(filled(Table, len(slots), p)) == slots]
    there = [slots[i] for i in spec['run']]
    lasts = {max(there, key=p.index) for p in able}
    assert len(lasts) == 1 and None not in there
    empty = Table(len(slots))
    return [{'set': strings(k for i, k in enumerate(slots) if k is not None and empty.home(k) != i)}, lasts.pop()] + \
        ['possible' if any(p.index(a) < p.index(b) for p in able) else 'not possible' for a, b in spec['pairs']]


# ---------- question 11 ----------
# Each job again, by words that only it has, and what it asks of the keys: one key that is given ("this"), a place in the order
# of the keys (the next or the last one at or before a point, the nearest, the first, a stretch), or something else
ASKS = {
    'the code HEL|is HEL?': 'this', 'ski lift': 'this', 'lost cat': 'this', 'phrase book': 'this', 'feeder': 'this', 'car park': 'this', 'cinema': 'this', 'element Sb': 'this', 'rings and shows a number': 'this',
    'wristband': 'this', 'Morse': 'this', 'browser': 'this', 'colour 3051': 'this', 'ending .is': 'this', 'quiz': 'this', 'seat F12': 'this', 'customer 388': 'this', 'order 207': 'this',
    'high tide': 'after', 'begin with \u201csn\u201d': 'stretch', 'alarm rings first': 'first', 'nearest to number 200': 'nearest', 'is on at second 4,830': 'before', 'row is seat 2,650': 'before', 'page 214': 'before',
    'after kilometre 31': 'after', 'reigned in 1750': 'before', 'nearest to 4,821': 'nearest', 'typed \u201cMar\u201d': 'stretch', 'box is the oldest': 'first', 'before 1 May': 'before', 'up from 95.0': 'after',
    'layers of rock': 'stretch', 'before second 140': 'before', 'longer than 42 mm': 'after', '63,000 points': 'before',
    'shorter than two minutes': 'value', 'end in \u201cing\u201d': 'inside', 'higher than 6,000 m': 'value', 'need no eggs': 'value', 'show a bird': 'value', 'has a birthday': 'value', 'the cheapest': 'value',
    'on their way to the airport': 'value', 'the most points': 'value', '88 in the middle': 'inside', 'go to Oslo': 'value', 'the most floors': 'value', 'the word \u201ccake\u201d': 'value', 'belongs to the bakery': 'value',
    'every ten seconds': 'value', 'older than ten': 'value', 'an x in the middle': 'inside', 'the wettest': 'value',
}


class Looks:
    """1,000 entries with a key and a value, in order as a low search tree has them. It counts the entries that are looked at."""

    def __init__(self):
        self.keys, self.count = [37 * i + 5 for i in range(1000)], 0

    def place(self, point):
        """The first place whose key is at the point or after it: one way down the tree."""
        low, high = 0, len(self.keys)
        while low < high:
            middle = (low + high) // 2
            self.count += 1
            if self.keys[middle] < point:
                low = middle + 1
            else:
                high = middle
        return low

    def tree(self, ask):
        self.count = 0
        if ask in ('this', 'after', 'before', 'nearest'):
            at = self.place(self.keys[640] if ask == 'this' else 23700)
            self.count += ask == 'nearest'            # the neighbour on the other side
        elif ask == 'first':
            self.place(-1)
        elif ask == 'stretch':
            at = self.place(23700)
            while self.keys[at] < 23900:
                self.count += 1
                at += 1
        else:                                         # the order of the keys says nothing about it
            self.count = len(self.keys)
        return self.count

    def hash(self, ask):
        if ask != 'this':                             # without the whole key there is no home slot to go to
            return len(self.keys)
        table = filled(ListTable, 2048, self.keys)
        return compared(table, self.keys[640])


def jobs(spec):
    out = []
    for text in spec['jobs']:
        found = [ask for words, ask in ASKS.items() if any(w in text for w in words.split('|'))]
        assert len(found) == 1, (text, found)
        few = [Looks().hash(found[0]) < 30, Looks().tree(found[0]) < 30]
        out.append('a hash table' if few[0] else 'a search tree' if few[1] else 'neither')
    return out


# ---------- question 13 ----------
def word(spec):
    one, two = spec['words']
    assert sorted(one) == sorted(two) and one != two
    table = WordTable(spec['size'])
    by_sum = [sum('abcdefghijklmnopqrstuvwxyz'.index(c) + 1 for c in w) % spec['size'] for w in (one, two)]
    rounds = [table.home(two[:i + 1]) for i in range(len(two))]      # after round i the method has done what it does for the first i letters
    homes = [i % spec['size'] for i in range(spec['many'])]          # the best rule: the words share the slots as evenly as can be
    return by_sum + rounds + [sum(home in homes[:i] for i, home in enumerate(homes))]


KINDS = {f'B4.1.6/{name}': kind for name, kind in dict(order=order, looks=looks, lost=lost, crowd=crowd, grow=grow, back=back, jobs=jobs, word=word).items()}
