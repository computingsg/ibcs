"""Two checks stand in a row at the table of a club. Each one stops a part of the false notes, and a part of the honest ones
as well. This works out what gets past them, what they cost honest people, and how long the checking takes. Networks put
filters in a row in the same way. Then an update that goes out at once or in steps, and a false mail that somebody reports.
Flat A2.4.3. Nothing here states an answer: run it and look.   python3 books/code/two_checks.py"""
from fractions import Fraction

# which part of each kind a check stops, and its seconds for one note
CHECK_1 = {'name': 'check 1', 'false': Fraction(9, 10), 'honest': Fraction(2, 100), 'seconds': 2}
CHECK_2 = {'name': 'check 2', 'false': Fraction(4, 5), 'honest': Fraction(5, 100), 'seconds': 30}


def in_a_row(false, honest, checks):
    """What each check stops, what is left behind it, and the seconds of all checks together."""
    left, steps, seconds = (Fraction(false), Fraction(honest)), [], 0
    for check in checks:
        seconds += sum(left) * check['seconds']
        stops = (left[0] * check['false'], left[1] * check['honest'])
        left = (left[0] - stops[0], left[1] - stops[1])
        steps.append({'name': check['name'], 'stops': stops, 'left': left})
    return {'steps': steps, 'through': left, 'held back': honest - left[1], 'seconds': seconds}


def tell_or_stop(odd, false):
    """Notes that look odd. One plan only tells somebody, the other one holds them back.
    For each plan: the false ones that arrive, and the honest ones that are late."""
    return {'tell': (false, 0), 'stop': (0, odd - false)}


def update(machines, first, days, a_day, fault):
    """An update goes to the first machines on day 0, and to all others some days later, if all is well.
    As long as the others wait, somebody breaks into a few of them every day. Gives (dark, broken into)."""
    return (first if fault else 0, days * a_day if first < machines else 0)


def possible(signs, length):
    """How many passwords of this length there are, if each sign is picked by chance."""
    return signs ** length


def pressed(a_minute, first_report):
    """People press on a false mail until somebody reports it. Then it is taken out of every mailbox at once."""
    return a_minute * first_report


if __name__ == '__main__':
    print('100 false notes and 1,000 honest ones come to two checks')
    for step in in_a_row(100, 1000, [CHECK_1, CHECK_2])['steps']:
        print(f"  {step['name']} stops {step['stops'][0]} false and {step['stops'][1]} honest ones, so {step['left'][0]} and {step['left'][1]} go on")
