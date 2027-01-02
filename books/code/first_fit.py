"""A list of rules, read from the top: the first rule that fits decides, and the rest are not read.

A firewall does this with each packet, and the guard of a club does it with each note. Both go by what stands on the
outside: from whom, and for which box or port. The notebook shows the other way to decide: has one of us written first?
A router that does NAT has such a book as well, its table of ports.

The clubs and their addresses come from one_postbox.py. Our addresses are from the blocks that are kept for examples
(RFC 5737).

python3 code/first_fit.py prints the guard's list, four notes, and the same list for packets.
"""
import ipaddress
from collections import namedtuple

from one_postbox import ADDRESS, FAR, NEAR

ANY = None                                          # a rule that says ANY fits every sender, or every box
NOTES, GIFTS, CLUES = BOXES = ('notes', 'gifts', 'clues')
IN, BACK = 'in', 'back'
ALLOW, BLOCK = 'allow', 'block'

Rule = namedtuple('Rule', 'sender box action')      # a rule for the guard, or for a firewall: its box is a port


def fits(rule, sender, box):
    """Does a rule fit what stands on a note or a packet? A sender may be one address, or a whole block such as 198.51.100.0/24."""
    if rule.sender is not ANY:
        if '/' in rule.sender:
            if ipaddress.ip_address(sender) not in ipaddress.ip_network(rule.sender):
                return False
        elif rule.sender != sender:
            return False
    return rule.box is ANY or rule.box == box


def read(rules, sender, box):
    """The guard at work: the numbers of the rules that are read, and whether each one fits. The first that fits is the last one read."""
    seen = []
    for number, rule in enumerate(rules, 1):
        seen.append((number, fits(rule, sender, box)))
        if seen[-1][1]:
            break
    return seen


def decide(rules, sender, box):
    """The number of the rule that decides, and what happens. Every list here ends with a rule for everything else."""
    number, found = read(rules, sender, box)[-1]
    if not found:
        raise LookupError('no rule fits: the list needs a last rule for everything else')
    return number, rules[number - 1].action


GUARD = [Rule(FAR, ANY, BACK), Rule(ANY, CLUES, IN), Rule(NEAR, ANY, IN), Rule(ANY, ANY, BACK)]
WEB = 443
FIREWALL = [Rule(ADDRESS[FAR], ANY, BLOCK), Rule(ANY, WEB, ALLOW), Rule(ADDRESS[NEAR], ANY, ALLOW), Rule(ANY, ANY, BLOCK)]


class Notebook:
    """What one of us has sent out. A note may come in if a line fits that is not older than one evening."""
    EVENINGS = ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')

    def __init__(self, lines=()):
        self.lines = list(lines)                    # (evening, our player, postbox)

    def line_for(self, evening, postbox, player):
        """The number of the line that lets a note in, or None."""
        today = self.EVENINGS.index(evening)
        for number, (written, who, where) in enumerate(self.lines, 1):
            if (who, where) == (player, postbox) and 0 <= today - self.EVENINGS.index(written) <= 1:
                return number
        return None


class Router:
    """A router that does NAT. Its table has one line for each talk that began inside, and the lines that somebody wrote for good."""

    def __init__(self, first_port):
        self.next_port, self.table = first_port, {}

    def out(self, inside, other, port):
        """One of our devices starts a talk with a port of another computer."""
        number, self.next_port = self.next_port, self.next_port + 1
        self.table[number] = (inside, other, port)
        return number

    def stands(self, number, inside):
        """A line for good: whoever asks for this port gets to one device inside."""
        self.table[number] = (inside, ANY, ANY)

    def comes(self, sender, number):
        """A packet from outside, for one of our ports: which device inside gets it? None if no line fits."""
        inside, other, _ = self.table.get(number, (None, None, None))
        return inside if inside and other in (ANY, sender) else None


if __name__ == '__main__':
    for number, rule in enumerate(GUARD, 1):
        print(f'{number}  from {rule.sender or "anybody":12} for {rule.box or "any box":8} {rule.action}')
    for name, sender, box in (('A', NEAR, NOTES), ('B', FAR, CLUES), ('C', 'Postbox 45', CLUES), ('D', 'Postbox 45', GIFTS)):
        print(name, sender, box, read(GUARD, sender, box), decide(GUARD, sender, box))
    for number, rule in enumerate(FIREWALL, 1):
        print(f'{number}  from {rule.sender or "any":13} to port {rule.box or "any"}: {rule.action}')
