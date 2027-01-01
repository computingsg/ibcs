"""The club of Blk 2: a month of Angel and Mortal.

Every unit of the block takes its players, numbers and badges from here, so that 17-45 is the same player everywhere.
A number, such as 17-45, is the block and the letterbox: it belongs to the place. A badge, such as K7, belongs to the
person and says nothing about the place. Pen names are things, never names of people.

python3 code/club.py prints the list.
"""

BLOCKS = tuple(range(11, 19))      # Blk 11 to 18
TABLE_BLOCK = 14                   # the table stands at the void deck of Blk 14
TABLE = '14-00'                    # its own number
BOXES = ('notes', 'gifts', 'clues')  # every player has three boxes
LETTERBOXES = 64                   # a nest holds the letterboxes 0 to 63

# number, badge, pen name. Four in each block. The organizer knows every pair and does not play, so has no pen name.
MEMBERS = (
    ('11-06', 'D4', 'Rainy Tuesday'), ('11-17', 'W8', 'Second Helping'), ('11-38', 'H3', 'Slow Lift'), ('11-52', 'N6', 'Odd Sock'),
    ('12-08', 'M2', 'Lost Left Slipper'), ('12-21', 'T7', 'Window Seat'), ('12-30', 'B9', 'Extra Chilli'), ('12-55', 'R3', 'Half a Biscuit'),
    ('13-04', 'L8', 'Last Bus Home'), ('13-19', 'E5', 'Wet Umbrella Stand'), ('13-26', 'Y2', 'Sleepy Fan'), ('13-61', 'K4', 'Masking Tape'),
    ('14-11', 'P6', None), ('14-27', 'C3', 'Spare Key'), ('14-40', 'V9', 'Burnt Toast'), ('14-58', 'G7', 'Tissue Packet'),
    ('15-02', 'F5', 'Tenth Floor Wind'), ('15-23', 'J8', 'Paper Crane'), ('15-36', 'A6', 'Loose Button'), ('15-49', 'U3', 'Cold Barley'),
    ('16-13', 'X9', 'Squeaky Gate'), ('16-20', 'D7', 'Left Earbud'), ('16-34', 'S4', 'Quiet Kettle'), ('16-60', 'H6', 'Short Pencil'),
    ('17-09', 'N2', 'Borrowed Book'), ('17-28', 'W5', 'Warm Raincoat'), ('17-45', 'K7', 'Third Umbrella'), ('17-57', 'R8', 'Empty Jar'),
    ('18-15', 'B3', 'Flat Football'), ('18-31', 'T9', 'Missing Lid'), ('18-42', 'L5', 'Old Receipt'), ('18-53', 'E2', 'Two Left Gloves'),
)

# The helpers: one at the foot of each block, one at the table, one at the edge of the estate.
HELPERS = {11: 'Q5', 12: 'Z8', 13: 'C9', 14: 'F2', 15: 'M6', 16: 'Y4', 17: 'P3', 18: 'J6', 'table': 'V2', 'edge': 'G4'}


def parts(number):
    """17-45 -> (17, 45): the block and the letterbox."""
    block, box = number.split('-')
    return int(block), int(box)


def member(number):
    return next(m for m in MEMBERS if m[0] == number)


def players():
    return [m for m in MEMBERS if m[2] is not None]


def check():
    assert len(MEMBERS) == 32 and len(players()) == 31
    numbers, badges = [m[0] for m in MEMBERS], [m[1] for m in MEMBERS] + list(HELPERS.values())
    assert len(set(numbers)) == 32 and len(set(badges)) == len(badges)
    names = [m[2] for m in players()]
    assert len(set(names)) == 31
    for block in BLOCKS:
        assert sum(parts(n)[0] == block for n in numbers) == 4
    assert all(0 <= parts(n)[1] < LETTERBOXES for n in numbers)
    assert TABLE not in numbers


check()

if __name__ == '__main__':
    for number, badge, name in MEMBERS:
        print(number, badge, name or '(the organizer)')
