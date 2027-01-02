"""One note, six helpers, one label each: who carries a note of the club in Blk 2, what each one reads, and what it does.

A note wears two labels. The badge says who gets it next, and the number says where it goes in the end. The block helper
reads the badge (a switch), the table reads the number (a router), and the guard checks what comes from outside (a firewall).
The players, numbers and badges come from club.py.

python3 code/six_helpers.py prints the ways of two notes.
"""
from club import HELPERS, MEMBERS, TABLE, member, parts

BADGE = {number: badge for number, badge, _ in MEMBERS}
BADGE[TABLE] = HELPERS['table']
ABROAD = 'abroad'                    # the number of a player who is away: no block of ours


def first_badge(sender, number):
    """The writer's own hand: the badge of the player in the same block, and the badge of the table for everybody else."""
    if number != ABROAD and parts(number)[0] == parts(sender)[0]:
        return BADGE[number]
    return HELPERS['table']


def way(sender, number):
    """Every stop of one note: (who has it, the label that is read, the badge that the note wears when it goes on)."""
    block = parts(sender)[0]
    badge = first_badge(sender, number)
    stops = [(sender, None, badge), (f'Blk {block}', badge, badge)]
    if badge != HELPERS['table']:
        return stops + [(number, badge, None)]
    if number == ABROAD:
        out = HELPERS['edge']
        return stops + [('table', number, out), ('guard', number, out), ('scanner', None, None), ('the bot', None, None), (ABROAD, None, None)]
    there = BADGE[number]
    return stops + [('table', number, there), (f'Blk {parts(number)[0]}', there, there), (number, there, None)]


def carriers(sender, number):
    """Only the helpers, in order."""
    return [who for who, *_ in way(sender, number)[1:-1]]


def badges(sender, number):
    """The badges that the note wears, one after the other, without repeats in a row."""
    worn = [b for _, _, b in way(sender, number) if b]
    return [b for i, b in enumerate(worn) if i == 0 or b != worn[i - 1]]


class BlockHelper:
    """A switch. It has one way out for each letterbox of the block and one for the path to the table."""

    def __init__(self, ways, knows=()):
        self.ways = tuple(ways)
        self.list = {BADGE[w]: w for w in self.ways if BADGE[w] in knows}

    def carry(self, sender, receiver):
        """sender, receiver: numbers. Gives (how many copies leave the helper's hands, the badge that is new on the list or None)."""
        here, to = BADGE[sender], BADGE[receiver]
        new = here if here not in self.list else None
        self.list[here] = sender
        return (1 if to in self.list else len(self.ways) - 1), new


class Hub(BlockHelper):
    """An old box: it keeps no list, and copies everything to all the others."""

    def carry(self, sender, receiver):
        return len(self.ways) - 1, None


# The list of rules for what comes from outside. The first rule that fits decides.
RULES = (
    ('It answers a note from here', lambda n: n['answer'], True),
    (f'It is for the table, {TABLE}', lambda n: n['to'] == TABLE, True),
    ('Anything else', lambda n: True, False),
)


def judge(note, rules=RULES):
    """(let in or not, the number of the rule that decided)"""
    for i, (_, fits, lets_in) in enumerate(rules, start=1):
        if fits(note):
            return lets_in, i
    raise ValueError('no rule fits')


def made_up(mac):
    """A MAC address that a device has made up for itself has a 1 in the second bit from the right of its first byte."""
    return bool(int(mac[:2], 16) & 0b10)


if __name__ == '__main__':
    for to in ('17-45', ABROAD):
        print('From 12-08 to', to)
        for who, read, on in way('12-08', to):
            print(f'  {who:8} reads {read or "-":7} goes on with {on or "-"}')
