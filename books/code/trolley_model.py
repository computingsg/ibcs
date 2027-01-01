# The model behind unit B1.1.1, "Writing a problem specification": trolleys counted at a void deck,
# typed reports checked against an input specification, a list for the driver of a van, and a bill.
# The unit has no code of its own. Every number on its pages is worked out here, and never by hand.
#
#   python3 books/code/make_b1_0101_data.py     writes what the pages print
import datetime
from decimal import Decimal, ROUND_HALF_UP, ROUND_DOWN
from fractions import Fraction

BLOCKS = ['11', '12', '13', '14', '15', '16', '17', '18']     # the eight blocks of the estate in the story
COUNT_LOW, COUNT_HIGH = 1, 40                                 # a report counts from 1 to 40 trolleys
DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']


def plain(x):
    """A whole number as an int, anything else as a short decimal: 6 and not 6.0."""
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def summary(counts):
    """What a row of morning counts says: how many mornings, the total, the average and the spread."""
    return {'mornings': len(counts), 'total': sum(counts), 'average': plain(Fraction(sum(counts), len(counts))),
            'least': min(counts), 'most': max(counts), 'none': sum(1 for c in counts if c == 0)}


def mornings(first, counts):
    """Each count with its date and its day of the week, from the first date on."""
    day = datetime.date.fromisoformat(first)
    return [{'date': (day + datetime.timedelta(days=i)).isoformat(), 'day': DAYS[(day + datetime.timedelta(days=i)).weekday()], 'count': c}
            for i, c in enumerate(counts)]


# ---- the input specification of the card: block, count, date, time
def refused(report):
    """The name of the first input that breaks the specification, or None when the report is accepted."""
    block, count, date, time = report
    if block not in BLOCKS:
        return 'block'
    if not (str(count).isdigit() and COUNT_LOW <= int(count) <= COUNT_HIGH):     # typed text: digits only, in range
        return 'count'
    try:
        if len(date) != 10:
            raise ValueError
        datetime.date.fromisoformat(date)
    except ValueError:
        return 'date'
    try:
        if len(time) != 5 or time[2] != ':':
            raise ValueError
        datetime.time(int(time[:2]), int(time[3:]))
    except ValueError:
        return 'time'
    return None


# ---- ideas and the rules that every idea must obey
def left(ideas, limit=None, no_extra_step=False, no_personal_data=False):
    """The letters of the ideas that obey the rules that are switched on."""
    keep = []
    for idea in ideas:
        if limit is not None and idea['cost'] > limit:
            continue
        if no_extra_step and idea['extra_step']:
            continue
        if no_personal_data and idea['personal_data']:
            continue
        keep.append(idea['letter'])
    return keep


# ---- "the reports of the last day": three ways to read one line
def on_the_list(reports, now, reading):
    """The reports that a list made at `now` shows, for one reading of "the last day"."""
    now = datetime.datetime.fromisoformat(now)
    midnight = now.replace(hour=0, minute=0)
    def shown(when):
        when = datetime.datetime.fromisoformat(when)
        if reading == '24 hours':
            return now - datetime.timedelta(hours=24) <= when <= now
        if reading == 'today':
            return midnight <= when <= now
        if reading == 'yesterday':
            return midnight - datetime.timedelta(days=1) <= when < midnight
        raise ValueError(reading)
    return [r for r in reports if shown(r['when'])]


# ---- which inputs an output needs
def needs(output):
    """The inputs of the card that an output is made from. An empty list: the card cannot make it."""
    return sorted(output['from'])


# ---- one week of a trial, and five wordings of "it worked"
def verdict(counts, wording, before):
    """'met', 'not met' or 'cannot tell' for one wording of a criterion."""
    average = Fraction(sum(counts), len(counts))
    if wording == 'at most 2 on average':
        return 'met' if average <= 2 else 'not met'
    if wording == 'under 2 on average':
        return 'met' if average < 2 else 'not met'
    if wording == 'no morning above 2':
        return 'met' if max(counts) <= 2 else 'not met'
    if wording == 'fewer than before':
        return 'met' if average < before else 'not met'
    if wording == 'residents are happier':
        return 'cannot tell'
    raise ValueError(wording)


# ---- the lift
def lift(load, limit):
    """What the lift does for one reading of its load sensor, in kilograms."""
    if not (isinstance(load, int) and 0 <= load):
        return 'fault'
    return 'overload' if load > limit else 'go'


# ---- a bill with ++
def cents(x):
    return x.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


def bill(food, service_rate, gst_rate):
    """A bill whose prices end with ++: a service charge on the food, then GST on the food and the service charge."""
    food = Decimal(food)
    service = cents(food * Decimal(service_rate) / 100)
    gst = cents((food + service) * Decimal(gst_rate) / 100)
    return {'food': food, 'service': service, 'gst': gst, 'total': food + service + gst}


def shares(total, people):
    """Equal shares of a total: each rounded to the nearest cent, and each rounded down."""
    exact = Decimal(total) / people
    near = cents(exact)
    down = exact.quantize(Decimal('0.01'), rounding=ROUND_DOWN)
    return {'exact': exact, 'near': near, 'near_sum': near * people, 'over': int((near * people - Decimal(total)) * 100),
            'down': down, 'down_sum': down * people, 'short': int((Decimal(total) - down * people) * 100)}
