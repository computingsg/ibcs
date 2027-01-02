# Marbles upstairs, the letter: what becomes of a month when a box may write to people. Used by flat A4.4.1.
#
#   python3 books/code/month_of_letters.py
#
# A box looks for one kind of thing among many others. It is right so many times in 100, and just as often with the one kind
# as with the other. Whenever it says the word that it looks for, a letter goes out. Everything here is a plain count.
# The month and its 1,000 sounds were made for the book and not measured.


def month(heard, wanted, right):
    """heard: all sounds. wanted: how many of them are of the kind that the box looks for. right: how often in 100.
    Gives back four counts in the order of a table that is read line by line, and stops if one of them is not a whole number."""
    others = heard - wanted
    found, kept = wanted * right, others * right
    assert found % 100 == 0 and kept % 100 == 0, f'{wanted} of {heard} at {right} in 100 does not come out in whole sounds'
    found, kept = found // 100, kept // 100
    return dict(found=found, missed=wanted - found, blamed=others - kept, left=kept)


def letters(m):
    """Every sound that gets the word is a letter, whatever it was."""
    return m['found'] + m['blamed']


def in_ten(part, whole):
    """A part, as so many of every ten, with one place after the point."""
    return round(10 * part / whole, 1)


def charges(tries, each, one_phone):
    """tries: pictures drawn. each and one_phone in watt-hours. How often a phone could be charged instead."""
    return tries * each / one_phone


if __name__ == '__main__':
    m = month(1000, 50, 90)
    print('the month of the worked example:', m, '- letters:', letters(m), '- of every ten, for a pipe:', in_ten(m['blamed'], letters(m)))
