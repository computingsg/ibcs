"""Six lines of the public file of resale flats, and what can be counted in them. The model of the problem set of A3.2.

The six lines are real: the 1st, 3rd, 4th, 6th, 7th and 9th line of the file. The letters A to F are ours.
Contains information from “Resale flat prices based on registration date from Jan-2017 onwards”, accessed on 2 January 2027
from data.gov.sg (Housing & Development Board), which is made available under the terms of the Singapore Open Data Licence
version 1.0 (https://data.gov.sg/open-data-licence).

  LINES, COLUMNS       the lines as they stand in the file, each cell as a text
  cell('A', 'block')   one cell
  alike(columns)       the pairs of lines that have the same values in all these columns
  months('63 years')   a lease in words, counted in months, and words(756) back again
  began('A')           (year, month) in which a lease of 99 years began, counted in whole months back from the sale
  left(start, day)     how many months of 99 years are left in a month, for a lease that began in the month `start`

This file states no answer. Run it by itself for its tests."""
import re
from itertools import combinations

COLUMNS = ('month', 'town', 'flat_type', 'block', 'street_name', 'storey_range', 'floor_area_sqm', 'flat_model',
           'lease_commence_date', 'remaining_lease', 'resale_price')
LINES = {
    'A': ('2017-01', 'ANG MO KIO', '2 ROOM', '406', 'ANG MO KIO AVE 10', '10 TO 12', '44', 'Improved', '1979', '61 years 04 months', '232000'),
    'B': ('2017-01', 'ANG MO KIO', '3 ROOM', '602', 'ANG MO KIO AVE 5', '01 TO 03', '67', 'New Generation', '1980', '62 years 05 months', '262000'),
    'C': ('2017-01', 'ANG MO KIO', '3 ROOM', '465', 'ANG MO KIO AVE 10', '04 TO 06', '68', 'New Generation', '1980', '62 years 01 month', '265000'),
    'D': ('2017-01', 'ANG MO KIO', '3 ROOM', '150', 'ANG MO KIO AVE 5', '01 TO 03', '68', 'New Generation', '1981', '63 years', '275000'),
    'E': ('2017-01', 'ANG MO KIO', '3 ROOM', '447', 'ANG MO KIO AVE 10', '04 TO 06', '68', 'New Generation', '1979', '61 years 06 months', '280000'),
    'F': ('2017-01', 'ANG MO KIO', '3 ROOM', '447', 'ANG MO KIO AVE 10', '04 TO 06', '68', 'New Generation', '1979', '61 years 06 months', '285000'),
}
LEASE = 99                                                    # years, for every one of these blocks


def cell(line, column):
    return LINES[line][COLUMNS.index(column)]


def alike(columns, lines=LINES):
    """The pairs of lines that these columns cannot tell apart."""
    at = [COLUMNS.index(c) for c in columns]
    return [(a, b) for a, b in combinations(lines, 2) if all(lines[a][i] == lines[b][i] for i in at)]


def months(words):
    years, rest = re.fullmatch(r'(\d+) years?(?: (\d+) months?)?', words).groups()
    return 12 * int(years) + int(rest or 0)


def words(n):
    """A number of months as the file writes it."""
    years, rest = divmod(n, 12)
    return f'{years} years' + (f' {rest:02d} month' + ('s' if rest > 1 else '') if rest else '')


def count(day):
    """A month as a number that can be counted with: '2017-01' or (2017, 1)."""
    year, month = (int(x) for x in day.split('-')) if isinstance(day, str) else day
    return 12 * year + month - 1


def left(start, day, lease=LEASE):
    return 12 * lease - (count(day) - count(start))


def began(line):
    n = count(cell(line, 'month')) + months(cell(line, 'remaining_lease')) - 12 * LEASE
    return n // 12, n % 12 + 1


if __name__ == '__main__':
    assert all(len(r) == len(COLUMNS) == 11 for r in LINES.values()) and alike(('town',)) and not alike(COLUMNS)
    for line in LINES:
        n = months(cell(line, 'remaining_lease'))
        assert words(n) == cell(line, 'remaining_lease') and left(began(line), cell(line, 'month')) == n
        assert str(began(line)[0]) == cell(line, 'lease_commence_date')          # the file gives the year as well
    assert left((2000, 1), (2000, 1)) == 1188 and words(left((2000, 1), (2001, 2))) == '97 years 11 months' and words(months('2 years')) == '2 years'
    print('resale_lines.py: all tests passed')
