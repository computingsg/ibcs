"""Hash tables as plain lists: a second way beside the printed classes of hash_table.py and HashTable.java.

With linear probing a table is a list with one key or None for each slot. With chaining it is a list of lists. The
scripts that make the page data fill every table of a page twice, here and with the printed `put`, and the two must be
equal. The drawings (typeset/slots.typ) want one list of keys for each slot: `picture` makes it.

    python3 books/code/slots_model.py      runs the checks of this file on some hundred tables"""
import itertools
import random


def path(key, size):
    """The slots that linear probing tries, in order: the home slot, then one after the other, once round the table."""
    return [(key + step) % size for step in range(size)]


def probing(keys, size):
    """The table after these keys have come in, in this order. Each takes the first free slot on its way."""
    table = [None] * size
    for key in keys:
        table[next(i for i in path(key, size) if table[i] is None)] = key
    return table


def chaining(keys, size):
    return [[key for key in keys if key % size == slot] for slot in range(size)]


def probe_search(table, key):
    """(found, the keys that it is compared with, the slots that are read). found is None if the search has no end:
    it goes round a full table that does not hold the key."""
    slots = []
    for i in path(key, len(table)):
        slots.append(i)
        if table[i] is None or table[i] == key:
            return table[i] == key, [table[j] for j in slots if table[j] is not None], slots
    return None, [table[j] for j in slots], slots


def chain_search(table, key):
    """(found, the keys that it is compared with)."""
    there = table[key % len(table)]
    return (True, there[:there.index(key) + 1]) if key in there else (False, list(there))


def orders(table):
    """Every order of the keys that gives this table with linear probing, if nothing was taken out."""
    keys = [key for key in table if key is not None]
    return [order for order in itertools.permutations(keys) if probing(order, len(table)) == table]


def picture(table):
    """One list of keys for each slot, as typeset/slots.typ wants it."""
    return [list(slot) if isinstance(slot, (list, tuple)) else [] if slot is None else [slot] for slot in table]


def blank(size):
    return [[] for slot in range(size)]


def average(keys, size):
    """The keys that a search with chaining compares on average, if every key of the table is looked for once."""
    table = chaining(keys, size)
    return sum(len(chain_search(table, key)[1]) for slot in table for key in slot) / len(keys)


def check():
    dice = random.Random(106)
    for turn in range(300):
        size = dice.randint(3, 17)
        keys = dice.sample(range(0, 200), dice.randint(1, size - 1))
        table, lists = probing(keys, size), chaining(keys, size)
        assert sorted(key for key in table if key is not None) == sorted(keys) == sorted(itertools.chain(*lists))
        for key in range(0, 200):
            found, compared, slots = probe_search(table, key)
            assert found == (key in keys) == chain_search(lists, key)[0] and slots[0] == key % size
            assert len(compared) == len(slots) - (0 if found else 1)
        if len(keys) < 7:
            assert tuple(keys) in orders(table)
    full = probing([0, 1, 2, 3], 4)
    assert probe_search(full, 9) == (None, [1, 2, 3, 0], [1, 2, 3, 0]) and probe_search(full, 3)[0]
    print('slots_model.py: 300 tables filled and searched in both ways')


if __name__ == '__main__':
    check()
