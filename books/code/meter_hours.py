# One water meter, two ways of counting: one number in two months, or one number for every hour. Used by flat A4.4.2.
#
#   python3 books/code/meter_hours.py
#
# The litres of this day and of the three weeks in three_weeks.json were made for the book and not measured.
import json, pathlib

# litres in each hour of one day in a flat where two people live, from midnight on
DAY = [0, 38, 0, 0, 0, 0, 24, 41, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 22, 35, 18, 44, 9, 3]
TWO_MONTHS = 60                                  # days: two months of 30
WEEKS = {name: week for name, week in json.loads((pathlib.Path(__file__).parent / 'three_weeks.json').read_text()).items() if name != 'about'}


def old_meter(days):
    """What the old meter says when somebody comes to read it: one number, all the litres together."""
    return sum(sum(day) for day in days)


def new_meter(days):
    """What the new meter says: every hour of every day has its own number."""
    return [litres for day in days for litres in day]


def without_water(day):
    """The longest stretch of hours of one day in which no water was used: the hour when it begins, and the hour when it ends."""
    best, start = (0, 0), None
    for hour, litres in enumerate(day + [1]):
        if litres == 0 and start is None: start = hour
        if litres > 0 and start is not None:
            if hour - start > best[1] - best[0]: best = (start, hour)
            start = None
    return best


if __name__ == '__main__':
    days = [DAY] * TWO_MONTHS
    print('the old meter, after two months:', 1, 'number,', f'{old_meter(days):,} litres')
    print('the new meter, after two months:', f'{len(new_meter(days)):,} numbers')
    print('the day of the worked example:', sum(DAY), 'litres, and no water from', '{}:00 to {}:00'.format(*without_water(DAY)))
