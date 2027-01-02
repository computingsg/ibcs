"""The long letter of Blk 2: a message is cut into cards, and every card finds its own way.

Flat A2.3.3, packet switching, takes its numbers from here. One runner leaves the table each minute, with one card, and
takes one of three ways to the table of the next estate. A card is a packet: the ways, the book of each table on the way,
the label that every card carries and the queue at the table are what a network has as well.

python3 code/long_letter.py plays the letter of the worked example.
"""
WAYS = {'footbridge': 3, 'underpass': 5, 'round the field': 8}      # minutes on foot


def sent(ways, start=1):
    """{card: (leaves at, way, arrives at)}. Card 1 leaves at minute `start`, and each minute one card follows."""
    return {i + 1: (start + i, way, start + i + WAYS[way]) for i, way in enumerate(ways)}


def order(letter):
    """The cards in the order in which they arrive."""
    return sorted(letter, key=lambda card: letter[card][2])


def read_on(letter):
    """[(minute, card that comes, they can read without a gap up to this card), ...]"""
    there, out = set(), []
    for card in order(letter):
        there.add(card)
        out.append((letter[card][2], card, next(k for k in range(len(letter) + 1) if k + 1 not in there)))
    return out


def book(cards, tables, whole):
    """What each table writes into its book in each minute, 0 for nothing. One card takes one minute. whole: a table waits
    until the letter is complete before it hands anything on. Otherwise each card goes on as soon as it is in the book."""
    rows = []
    ready = [0] * cards                                            # the minute after which each card lies at this table
    for _ in range(tables):
        minute, done, row = 0, [], []
        for card in range(cards):
            begin = max(minute, ready[card])
            row += [0] * (begin - minute) + [card + 1]
            minute = begin + 1
            done.append(minute)
        rows.append(row)
        ready = [done[-1]] * cards if whole else done
    return rows


def one_way_out(items, turns):
    """items: {name: cards}, all there at minute 0. One card leaves each minute. turns: one card of each after the other,
    beginning with the first name. Gives the name that leaves in minute 1, 2, 3, ..."""
    left, out = dict(items), []
    while any(left.values()):
        for name in left:
            for _ in range(min(1, left[name]) if turns else left[name]):
                out.append(name)
                left[name] -= 1
    return out


def carried(words, label, size, lost=1):
    """A letter of so many words, `size` of them on a card. The label of each card takes the room of `label` words. Gives
    the cards, the words carried with all labels, the words carried again for the lost cards, and the sum of both."""
    cards = -(-words // size)
    first = words + cards * label
    again = lost * (min(size, words) + label)
    return cards, first, again, first + again


def voice(ms, bits=64_000, header=40):
    """A packet with so many milliseconds of a voice: its bytes of voice, and all its bytes."""
    data = bits * ms // 8000
    return data, data + header


if __name__ == '__main__':
    letter = sent(('underpass', 'footbridge', 'round the field', 'footbridge', 'underpass', 'footbridge', 'underpass'))
    for card, (leaves, way, arrives) in letter.items():
        print(f'card {card} leaves at minute {leaves}, {way}, and arrives at minute {arrives}')
    for minute, card, far in read_on(letter):
        print(f'minute {minute}: card {card} comes, and they can read up to card {far}')
