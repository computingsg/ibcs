# The model of flat A1.1.9: who looks after what when something is rented, and what a busy hour costs.
#
#   python3 books/code/rent.py        runs the checks at the foot of this file
#
# A committee can have a court for its telematch in four ways. In each way a company looks after the lowest layers,
# and the committee after all the others. A program that runs on a server stands on the same four layers.
from fractions import Fraction

# from the ground up: the layers at the telematch, and the layers in a computer
LAYERS = [
    dict(court='court, power, water', computer='servers, storage, networks'),
    dict(court='tents, chairs, sound', computer='operating system, runtime'),
    dict(court='the games', computer='the application'),
    dict(court='the guest list', computer='the data, and who may see it'),
]
# stop: how many layers, counted from the ground, the company looks after
WAYS = [
    dict(court='our own court', cloud='your own server', stop=0),
    dict(court='a bare court', cloud='IaaS', stop=1),
    dict(court='a court with tents and sound', cloud='PaaS', stop=2),
    dict(court='a company runs it all', cloud='SaaS', stop=3),
]


def who(layer, way):
    """Who looks after this layer: 'you' or 'company'."""
    return 'company' if layer < WAYS[way]['stop'] else 'you'


def servers(people, each):
    """How many servers so many people at once need. One always runs, or the page is gone."""
    return max(1, -(-people // each))


def plan(crowd, each):
    """The servers of every hour, from the people at once in every hour."""
    return [servers(people, each) for people in crowd]


def forgot(hours):
    """The same hours when nobody gives a server back: the number can only grow."""
    out = []
    for n in hours:
        out.append(max([n] + out[-1:]))
    return out


def rent(hours, price):
    """Every server is paid for every hour in which it runs."""
    return sum(n * price for n in hours)


def buy(hours, price):
    """An owner buys enough for the busiest hour. Returns how many, what they cost, and how many stand idle in every hour."""
    n = max(hours)
    return n, n * price, [n - h for h in hours]


def cheaper_from(rent_a_day, price, power_a_day):
    """The first day at whose end a bought server has cost less than a rented one, when both run day and night."""
    day = 1
    while price + power_a_day * day >= rent_a_day * day:
        day += 1
    return day


if __name__ == '__main__':
    table = [[who(layer, way) for way in range(len(WAYS))] for layer in range(len(LAYERS))]
    for way in range(len(WAYS)):
        column = [row[way] for row in table]
        assert column == sorted(column)                           # the company's layers lie below yours, never between them
        assert column.count('company') == WAYS[way]['stop'] == way
    assert set(table[-1]) == {'you'}                              # the top layer is yours in every way
    hours = plan([900, 100, 0], 300)
    assert hours == [3, 1, 1] and servers(301, 300) == 2
    assert forgot(hours) == [3, 3, 3] and forgot([1, 4, 2, 5, 1]) == [1, 4, 4, 5, 5]
    assert rent(hours, Fraction(1, 2)) == Fraction(5, 2) and rent(forgot(hours), Fraction(1, 2)) == Fraction(9, 2)
    assert buy(hours, 100) == (3, 300, [0, 2, 2])
    assert cheaper_from(10, 100, 5) == 21                         # equal after 20 days
    print('rent.py: the model agrees with its own checks')
