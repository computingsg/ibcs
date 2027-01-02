"""One postbox for 31 players: what the table of a club does with letters that go out and answers that come back.

Inside the club a player's number counts, such as 12-08. In the post only the postbox of a club counts. The table stands
between the two, as a router does between a home and the internet: on the way out it puts the postbox in place of the
player and keeps a line in its notebook, and on the way back it looks for the line that fits. A router calls this network
address translation (NAT). The second half of the file writes addresses of version 6, short and in full.

The players come from club.py. Our addresses are from the blocks that are kept for examples (RFC 5737, RFC 3849).

python3 code/one_postbox.py prints one letter and its answer, and the addresses of four players.
"""
import ipaddress
from collections import namedtuple
from itertools import product

from club import member, parts

OURS, NEAR, FAR = 'Postbox 203', 'Postbox 198', 'Postbox 192'
ADDRESS = {OURS: '203.0.113.14', NEAR: '198.51.100.7', FAR: '192.0.2.33'}      # one public address for each club
PRIVATE = [ipaddress.ip_network(n) for n in ('10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16')]

Letter = namedtuple('Letter', 'sender to slip box', defaults=(None, None))     # what stands on the envelope
Line = namedtuple('Line', 'player club slip box', defaults=(None, None))       # one line of the notebook


def inside(number):
    """17-45 -> 192.168.17.45. The block and the letterbox are the last two numbers."""
    member(number)
    return '192.168.%d.%d' % parts(number)


def address(name):
    """The address of a player or of a club."""
    return ADDRESS[name] if name in ADDRESS else inside(name)


def is_private(text):
    return any(ipaddress.ip_address(text) in n for n in PRIVATE)


class Table:
    """The table of the club with one postbox. slips: each letter that goes out gets a number of its own."""

    def __init__(self, slips=False, first_slip=1, postbox=OURS):
        self.postbox, self.slips, self.next_slip, self.notebook = postbox, slips, first_slip, []

    def stands(self, box, player):
        """A fixed line: it belongs to a box, not to a letter of ours."""
        self.notebook.append(Line(player, None, None, box))

    def out(self, player, club):
        """A letter leaves. The player is crossed out, the postbox is written, and the notebook gets a line."""
        slip = self.next_slip if self.slips else None
        self.next_slip += 1
        self.notebook.append(Line(player, club, slip))
        return Letter(self.postbox, club, slip)

    def fits(self, letter):
        """The lines of the notebook that fit a letter from outside. A letter for a box, such as the one for clues, fits only a line for this box."""
        if letter.box is not None:
            return [x for x in self.notebook if x.box == letter.box]
        return [x for x in self.notebook if x.box is None and (x.club, x.slip) == (letter.sender, letter.slip)]

    def back(self, letter):
        """For whom is it? A player, or None if no line fits or more than one does."""
        found = {x.player for x in self.fits(letter)}
        return found.pop() if len(found) == 1 else None


def answer(letter):
    """The other club turns the envelope round and copies the slip."""
    return Letter(letter.to, letter.sender, letter.slip)


# ---------- addresses of version 6 ----------
def version6(number):
    """17-45 -> 2001:db8::17:45. The owner of a network chooses the last groups: here the block and the letterbox, digit by digit."""
    block, box = number.split('-')
    return short('2001:db8::%d:%d' % (int(block), int(box)))


def short(text):
    return ipaddress.IPv6Address(text).compressed


def full(text):
    return ipaddress.IPv6Address(text).exploded


def missing(text):
    """A text with :: more than once. How many groups are missing, and in how many ways can they be shared out?"""
    pieces = text.split('::')
    gone = 8 - sum(len(p.split(':')) for p in pieces if p)
    return gone, [w for w in product(range(1, gone + 1), repeat=len(pieces) - 1) if sum(w) == gone]


# ---------- two versions side by side ----------
def can_talk(one, other):
    """Two devices can talk directly if there is a version that both speak."""
    return bool(set(one) & set(other))


if __name__ == '__main__':
    table = Table()
    gone = table.out('12-08', NEAR)
    came = answer(gone)
    who = table.back(came)
    for a, b in (('12-08', NEAR), (gone.sender, gone.to), (came.sender, came.to), (came.sender, who)):
        print(f'{a:12} to {b:12}  {address(a):15} {address(b)}')
    for n in ('12-08', '15-23', '17-45', '14-11'):
        print(n, inside(n), version6(n), full(version6(n)))
