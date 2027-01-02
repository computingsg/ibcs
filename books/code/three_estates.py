"""Three estates send their swaps of March 2030, and each helper writes a line in another way. This file knows how each of
them writes, and brings a line into the one form that the store of flat A3.4.2 wants.

  ESTATES            how an estate writes a day, and which word it has for a card that is new, good or worn
  LINES              the lines as they came: estate, number of the line, number of the card, day, state
  day_of(text, way)  the day that a text means in one way of writing ("dmy", "mdy", "ymd"); ValueError if there is no such day
  in_one_form(line)  card, day, state and estate as the store wants them
  weekday(day)       its name, such as Saturday
  two_ways(year)     the Saturdays of a year, and those of them that are a day of that year with day and month changed over

The rows are made up for the workbook. What the questions of the flat ask for is not worked out here.

    python3 books/code/three_estates.py            runs the checks
"""
import datetime
import re
import sqlite3

# the order in which the three numbers of a day stand, as the page says it, and the words for the three states
ESTATES = {
    'A': dict(way='dmy', writes='day/month/year', states=dict(new='new', good='good', worn='worn')),
    'B': dict(way='mdy', writes='month/day/year', states=dict(new='a', good='b', worn='c')),
    'C': dict(way='ymd', writes='year-month-day', states=dict(new='3', good='2', worn='1')),
}

LINES = [
    ('A', 501, '007', '2/3/30', 'good'), ('A', 502, '7', '2/3/30', 'GOOD'), ('A', 503, '012', '9/3/30', 'worn'), ('A', 504, '019', '31/2/30', 'new'),
    ('B', 207, '007', '03/09/2030', 'b'), ('B', 208, '003', '03/16/2030', 'a'), ('B', 208, '003', '03/16/2030', 'a'),
    ('C', 30, '012', '2030-03-16', '2'), ('C', 31, '012', '2030-03-23', '3'), ('C', 32, '', '2030-03-23', '1'),
]


def day_of(text, way):
    """A year of two digits is one after 2000."""
    parts = dict(zip(way, (int(n) for n in re.split('[/-]', text))))
    return datetime.date(parts['y'] + (2000 if parts['y'] < 100 else 0), parts['m'], parts['d'])


def in_one_form(line):
    estate, _, card, day, word = line
    habits = ESTATES[estate]
    state = next(s for s, w in habits['states'].items() if w == word)
    return card, day_of(day, habits['way']).isoformat(), state, estate


def weekday(day):
    return datetime.date.fromisoformat(day).strftime('%A')


def two_ways(year):
    day = next(d for d in (datetime.date(year, 1, n) for n in range(1, 8)) if d.weekday() == 5)
    saturdays = []
    while day.year == year:
        saturdays.append(day)
        day += datetime.timedelta(7)
    return saturdays, [d for d in saturdays if d.day <= 12 and d.day != d.month]


def there_is(year, month, day):
    """The same question to SQLite, which counts days in its own way: it gives another day back if there is no such day."""
    text = f'{year}-{month:02}-{day:02}'
    return sqlite3.connect(':memory:').execute("SELECT date(?, '+0 days') = ?", (text, text)).fetchone()[0] == 1


if __name__ == '__main__':
    for year in (2028, 2030):
        for month in range(1, 13):
            for day in range(1, 32):
                try:
                    day_of(f'{day}/{month}/{year}', 'dmy')
                    real = True
                except ValueError:
                    real = False
                assert real == there_is(year, month, day)
    saturdays, either = two_ways(2030)
    print(f'three estates: {len(LINES)} lines. Of the {len(saturdays)} Saturdays of 2030, {len(either)} are a day of that year with day and month changed over as well')
