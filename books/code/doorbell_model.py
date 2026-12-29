# A small model of the doorbell in flat A1.3.4: the same bell, polled or interrupted.
# Every time is a whole number of microseconds (millionths of a second), so no sum is rounded.
# The pages print the settings below. make_a1_0304_data.py checks them against this model.

SECOND = 1_000_000
DAY = 24 * 60 * 60 * SECOND


def trips_to_the_door(arrival, every=5, hour=60):
    """The bell is broken, so you go to the door every few minutes. All times are in minutes."""
    trips = 0
    for minute in range(every, hour + 1, every):
        trips += 1
        if minute >= arrival:
            return {'seen': minute, 'wait': minute - arrival, 'trips': trips, 'empty': trips - 1}
    return {'seen': None, 'wait': None, 'trips': trips, 'empty': trips}


def polled(presses, gap, length=DAY):
    """Version P. The CPU checks the button every `gap`, starting one gap after the bell is switched on.
    presses is a list of (start, how long the button stays down). A press is seen by the first check
    that finds the button down. Returns the checks, the presses seen and the waits."""
    checks = length // gap
    waits, missed = [], 0
    for start, held in presses:
        first_check = -(-start // gap) * gap          # the first check at or after the press
        if first_check <= start + held and first_check <= length:
            waits.append(first_check - start)
        else:
            missed += 1
    return {'checks': checks, 'seen': len(waits), 'missed': missed,
            'nothing_new': checks - len(waits), 'waits': waits}


def can_miss(held, gap, step=1000):
    """Can a press that lasts `held` fall between two checks? Tries a start every `step` microseconds."""
    return any(polled([(start, held)], gap, length=10 * gap)['missed'] for start in range(1, gap, step))


def interrupted(presses):
    """Version I. Every press sends one signal, and the CPU attends to the button once for each."""
    return {'attends': len(presses), 'nothing_new': 0}


def busy_per_second(events_per_second, cost):
    """Microseconds of every second that the CPU spends on checks or on interrupts."""
    return events_per_second * cost


def days_on_a_cell(cell, used_per_day):
    """How long a cell lasts, when its energy is counted in checks."""
    return cell / used_per_day
