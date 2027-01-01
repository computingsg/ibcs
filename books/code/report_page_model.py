"""Three students build the estate's trolley report page in five weeks: the model behind unit B1.1.3,
computational thinking in action. Every number on the unit's pages is worked out here from the scenario
in make_b1_0103_data.py. Nothing on the pages is typed in by hand."""

BLOCKS = ['11', '12', '13', '14', '15', '16', '17', '18']      # the eight blocks of the estate in the story
STREETS = {'Jalan Satu': BLOCKS[:4], 'Jalan Dua': BLOCKS[4:]}  # each street and its blocks


def street(block):
    """The street on which a block stands."""
    return next(name for name, blocks in STREETS.items() if block in blocks)


# ---- week 2, database design: a street that residents type, and a street that is kept once ----
def exactly(rows, spelling):
    """Rows whose street is this spelling, letter for letter: what a program finds."""
    return sum(1 for r in rows if r['street'] == spelling)


def from_street(rows, name):
    """Rows whose block stands on this street, however the street was typed: what a person means."""
    return [r for r in rows if street(r['block']) == name]


def spellings(rows, name):
    """The ways in which one street was typed."""
    return sorted({r['street'] for r in from_street(rows, name)})


# ---- week 4, data analysis: what the list shows for a block, by three rules ----
def shown(counts, rule):
    """The number on the list for one block, from its reports in the order in which they came."""
    if rule == 'sum':
        return sum(counts)
    if rule == 'largest':
        return max(counts)
    if rule == 'latest':
        return counts[-1]
    raise ValueError(rule)


def rules_that_fit(blocks):
    """The rules that give what the driver found, at every block."""
    return [rule for rule in ('sum', 'largest', 'latest') if all(shown(b['reports'], rule) == b['found'] for b in blocks)]


def share(part, whole):
    """A share as a whole number of percent, or None when it is not whole."""
    return part * 100 // whole if part * 100 % whole == 0 else None


# ---- week 3, network security: the gate ----
def seconds(clock):
    """Seconds after midnight for a time written as HH:MM or HH:MM:SS."""
    parts = [int(x) for x in clock.split(':')]
    return parts[0] * 3600 + parts[1] * 60 + (parts[2] if len(parts) == 3 else 0)


def gate(log, most, window):
    """For each report in turn: n, the reports that its ticket has sent in the last `window` seconds with this one,
    and whether the gate accepts it. A report that was refused has still been sent."""
    out = []
    for i, r in enumerate(log):
        now = seconds(r['time'])
        n = sum(1 for e in log[:i + 1] if e['ticket'] == r['ticket'] and now - window < seconds(e['time']) <= now)
        out.append({'n': n, 'accepted': n <= most})
    return out


def every(first, minutes, times):
    """Clock times that start at `first` and come `minutes` apart."""
    start = seconds(first)
    return [clock(start + i * minutes * 60) for i in range(times)]


# ---- week 5, machine learning: rules that fit labelled photos ----
FEATURES = ('wheels', 'basket', 'orange')
RULES = {
    'A': lambda p: p['wheels'] == 4,
    'B': lambda p: p['basket'],
    'C': lambda p: p['orange'],
}


def says(rule, photo):
    """What a rule says of a photo: True for one of the shop's trolleys."""
    return RULES[rule](photo)


def right(rule, photos):
    """The number of photos for which a rule gives the label."""
    return sum(1 for p in photos if says(rule, p) == p['label'])


def matches(a, b):
    """The number of features that two photos share."""
    return sum(1 for f in FEATURES if a[f] == b[f])


def nearest(examples, photo):
    """The stored examples that share the most features with a photo: more than one is a tie."""
    best = max(matches(e, photo) for e in examples)
    return [e for e in examples if matches(e, photo) == best]


# ---- week 1 again, software development: two orders for the driver's round ----
def clock(secs):
    """Seconds after midnight as HH:MM."""
    return f'{secs // 3600 % 24:02d}:{secs % 3600 // 60:02d}'


def most_first(counts):
    """The blocks with reports, the most trolleys first."""
    return sorted(counts, key=lambda b: -counts[b])


def street_by_street(counts, first):
    """One street at a time, beginning with the street `first`. On a street, the most trolleys first."""
    streets = [first] + [s for s in STREETS if s != first]
    return [b for s in streets for b in most_first({b: n for b, n in counts.items() if street(b) == s})]


def round_of(order, start, shop_street, load, next_block, change_street):
    """The minute at which each block is cleared. The van leaves the shop at `start`. It needs `next_block` minutes
    to reach a block on the street where it is, `change_street` minutes to reach one on the other street,
    and `load` minutes at every block."""
    now, here, cleared = seconds(start), shop_street, []
    for block in order:
        now += (next_block if street(block) == here else change_street) * 60 + load * 60
        here = street(block)
        cleared.append({'block': block, 'at': clock(now)})
    return cleared


def changes_of_street(order, shop_street):
    """How often the van changes streets on a round that begins at the shop."""
    here, n = shop_street, 0
    for block in order:
        n += street(block) != here
        here = street(block)
    return n
