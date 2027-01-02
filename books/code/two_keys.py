"""A lock made of numbers: one key that closes and opens, or two keys that belong together.

A letter is a number, A = 1 to Z = 26. With one key, closing is adding and opening is taking away. With two keys both are
multiplying, and only the remainder by 31 is kept. Two numbers are partners when their product leaves the remainder 1, so
the one undoes what the other has done. This lock is a toy: a computer finds the partner at once, however long the numbers
are. Real pairs of keys use another kind of sum, in which nobody knows a quick way from the public key to the private one.

The second half of the file holds certificates, and what a browser does with one before it shows a page.

python3 code/two_keys.py prints every pair of partners. python3 code/two_keys.py LIFT 7 closes a word with a key.
"""
import sys
from collections import namedtuple
from datetime import date

M = 31      # a prime number above 26: every letter has a number below it, and every number from 1 to 30 has a partner


def numbers(word):
    """LIFT -> [12, 9, 6, 20]"""
    return [ord(c) - 64 for c in word]


def word(list_of_numbers):
    """[12, 9, 6, 20] -> LIFT. A number that is no letter becomes a question mark."""
    return ''.join(chr(64 + n) if 1 <= n <= 26 else '?' for n in list_of_numbers)


# ---------- one key ----------
def add(list_of_numbers, key):
    return [n + key for n in list_of_numbers]


def take(list_of_numbers, key):
    return [n - key for n in list_of_numbers]


# ---------- two keys ----------
def times(list_of_numbers, key):
    """The products, before the remainder is taken."""
    return [n * key for n in list_of_numbers]


def remainders(list_of_numbers):
    return [n % M for n in list_of_numbers]


def turn(list_of_numbers, key):
    """Close or open: with two keys both are the same work."""
    return remainders(times(list_of_numbers, key))


def partner(key):
    """The number that undoes this one. Here a pencil finds it. With real keys nobody knows a quick way."""
    return next(k for k in range(1, M) if key * k % M == 1)


def pairs():
    return [(a, partner(a)) for a in range(2, M) if a <= partner(a)]


# ---------- a stamp ----------
def stamp(what, private):
    """Only the owner of the private key can make it."""
    return what * private % M


def stamp_fits(what, mark, public):
    """Everybody can check it."""
    return mark * public % M == what


# ---------- a certificate ----------
Certificate = namedtuple('Certificate', 'name start end signer called_back', defaults=(None,))
TRUSTED = ('a trusted authority',)        # whoever signed: an authority on the browser's list, or somebody else


def longest_life(start):
    """How many days a certificate may last, by the day on which it is given (the rule of the browsers and the authorities)."""
    for since, days in ((date(2029, 3, 15), 47), (date(2027, 3, 15), 100), (date(2026, 3, 15), 200)):
        if start >= since:
            return days
    return 398


def faults(address, certificate, today):
    """What a browser does not like about a certificate. An empty list: it goes on."""
    found = []
    if address != certificate.name:
        found.append('name')
    if not certificate.start <= today <= certificate.end:
        found.append('date')
    if certificate.signer not in TRUSTED:
        found.append('signer')
    if certificate.called_back is not None and certificate.called_back <= today:
        found.append('called back')
    return found


def check():
    for a in range(1, M):
        assert a * partner(a) % M == 1 and partner(partner(a)) == a
        for n in range(1, 27):
            assert turn(turn([n], a), partner(a)) == [n]
            assert stamp_fits(n, stamp(n, a), partner(a))
    # only the partner opens: no other number gives back every letter
    for a in range(1, M):
        assert [k for k in range(1, M) if all(turn(turn([n], a), k) == [n] for n in range(1, 27))] == [partner(a)]


check()

if __name__ == '__main__':
    if len(sys.argv) == 3:
        said, key = numbers(sys.argv[1].upper()), int(sys.argv[2])
        print(sys.argv[1].upper(), said, 'times', key, times(said, key), 'remainders by 31', turn(said, key))
    else:
        for a, b in pairs():
            print(a, 'and', b, 'belong together:', a, 'x', b, '=', a * b, '=', a * b // M, 'x 31 + 1')
