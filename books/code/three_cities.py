"""The book of the picture cards, three years later: one book on three machines, in Singapore, Penang and Surabaya.

The 14 copies of the first Saturday (cards.json, read by picture_cards.py) are shared out over the machines by a rule. A
rule is a function: it gets a copy, as a pair (copy, card), and says the number of its machine, from 0.

  by_card(copy)            rule 1: a range of cards for each machine
  by_copy(copy)            rule 2: what is left over when the number of the copy is divided by the number of machines
  by_slot(copy, home)      the number of the copy chooses one of 12 slots, and home says on which machine a slot lies
  place(copies, rule)      the rows on each machine
  moved(copies, a, b)      the rows that lie on another machine when rule b takes the place of rule a
  good_day(cities)         the messages of a swap by post in which everybody answers

    python3 books/code/three_cities.py          prints where the 14 copies lie, and the messages of a good day
"""
import picture_cards as pc

CITIES = ('Singapore', 'Penang', 'Surabaya')
COPIES = [(r['copy_id'], r['card_no']) for r in pc.rows('Copy')]
RANGES = (('003', '012'), ('019', '028'), ('034', '041'))               # the first and the last card of each machine
SLOTS = 12


def by_card(copy):
    return next(m for m, (first, last) in enumerate(RANGES) if first <= copy[1] <= last)


def by_copy(copy, machines=3):
    return copy[0] % machines


def three_homes(slot):
    """Twelve slots on three machines: four slots side by side on each."""
    return slot // 4


def four_homes(slot, given=(3, 7, 11)):
    """The same, and machine 3 has been given one slot by each of the others."""
    return 3 if slot in given else three_homes(slot)


def by_slot(copy, home=three_homes):
    return home(copy[0] % SLOTS)


def place(copies, rule, machines=3):
    """The rows on each machine, as a list for each of them."""
    out = [[] for _ in range(machines)]
    for c in copies:
        out[rule(c)].append(c)
    return out


def moved(copies, before, after):
    return [c for c in copies if before(c) != after(c)]


def good_day(cities, desk='the desk'):
    """A swap by post: each city has to change a row, and one program, the desk, asks them all before anybody changes one.
    Every message is (from, to, words, row), and those of one row are on their way at the same time."""
    sent = []
    for row, (words, out) in enumerate((('ready?', True), ('yes', False), ('do it', True), ('done', False))):
        sent += [(desk, c, words, row) if out else (c, desk, words, row) for c in cities]
    return sent


if __name__ == '__main__':
    for name, rule in (('by the card', by_card), ('by the copy', by_copy)):
        print(name + ':', *('machine %d: %s' % (m, ', '.join('%d (%s)' % c for c in cs)) for m, cs in enumerate(place(COPIES, rule))), sep='\n  ')
    for a, b, words, row in good_day(CITIES[:2]):
        print(f'  {a} to {b}: {words}')
