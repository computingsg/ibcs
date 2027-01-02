# What a column does with a value that somebody types into it: it keeps the value, it changes the value, or it refuses it.
# A small model of the types of MySQL 8.0 in its usual, strict setting, for flat A3.2.3.
#
#   python3 books/code/column_types.py          six values, six columns, and what each cell holds afterwards
#
# store(type, typed) gives a pair: what the cell holds (None when the value is refused) and one of the three words.
# The model covers what the flat needs. It was compared with MySQL 8.0.46 itself, value by value.
import datetime
import decimal
import re
import struct

KEPT, CHANGED, REFUSED = 'kept', 'changed', 'refused'
WHOLE = {'SMALLINT': 16, 'INT': 32, 'BIGINT': 64}            # bits, with one of them for the sign


def parse(kind):
    """'VARCHAR(30)' gives ('VARCHAR', ['30']), and "ENUM('a', 'b')" gives ('ENUM', ['a', 'b'])."""
    name, inside = re.fullmatch(r"([A-Z]+)(?:\((.*)\))?", kind).groups()
    return name, [x.strip().strip("'") for x in inside.split(',')] if inside else []


def half_up(number, digits):
    """A number with so many digits after the point. A half goes away from zero, as MySQL does it."""
    return number.quantize(decimal.Decimal(1).scaleb(-digits), rounding=decimal.ROUND_HALF_UP)


def nearest_float(number):
    """The number that four bytes can hold and that lies nearest."""
    return struct.unpack('f', struct.pack('f', float(number)))[0]


def store(kind, typed):
    name, inside = parse(kind)
    typed = str(typed)
    done = lambda value: (value, KEPT if str(value) == typed else CHANGED)
    if name in ('CHAR', 'VARCHAR', 'TEXT'):
        longest = int(inside[0]) if inside else 65535
        return done(typed) if len(typed) <= longest else (None, REFUSED)
    if name == 'ENUM':
        return done(typed) if typed in inside else (None, REFUSED)
    if name == 'SET':
        words = [w for w in typed.split(',') if w]
        return done(','.join(w for w in inside if w in words)) if set(words) <= set(inside) else (None, REFUSED)
    if name == 'DATE':
        try:
            return done(datetime.date.fromisoformat(typed).isoformat())
        except ValueError:
            return None, REFUSED
    if name in WHOLE or name in ('DECIMAL', 'FLOAT'):
        if not re.fullmatch(r'-?\d+(\.\d+)?', typed):
            return None, REFUSED
        number = decimal.Decimal(typed)
        if name == 'FLOAT':
            return nearest_float(number), KEPT if decimal.Decimal(nearest_float(number)) == number else CHANGED
        if name == 'DECIMAL':
            digits, after = int(inside[0]), int(inside[1])
            value = half_up(number, after)
            return done(value) if abs(value) < 10 ** (digits - after) else (None, REFUSED)
        value = int(half_up(number, 0))
        top = 2 ** (WHOLE[name] - 1)
        return done(value) if -top <= value < top else (None, REFUSED)
    raise ValueError('this model does not know the type ' + kind)


def places(kind, typed):
    """How many places a text of plain letters takes: in CHAR always the same, in VARCHAR one for each sign and one that says how many they are."""
    name, inside = parse(kind)
    assert name in ('CHAR', 'VARCHAR') and len(typed) <= int(inside[0]) < 256, (kind, typed)
    return int(inside[0]) if name == 'CHAR' else len(typed) + 1


# the worked example of the flat: what somebody types, and the type of the column
TYPED = [('007', 'INT'), ('007', 'CHAR(3)'), ('gd', 'VARCHAR(4)'), ('gd', "ENUM('new', 'good', 'worn')"), ('2027-02-30', 'VARCHAR(10)'), ('2027-02-30', 'DATE')]

if __name__ == '__main__':
    for typed, kind in TYPED:
        value, what = store(kind, typed)
        print(f'{typed:<12}{kind:<30}{"nothing" if value is None else value!s:<12}{what}')
