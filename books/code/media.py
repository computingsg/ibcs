"""Which line for a camera: copper, glass or radio? (unit A2.3.2)

Three offers for one line, and what each of them can do. The numbers of the offers are our own, apart from the 100 m of a
twisted pair, which is the real limit.
- reach: metres from end to end. For radio through the walls of these blocks.
- mbit: million bits that it can carry in a second. All devices on one radio share them, and a cable has one device.
- metre, boxes: dollars for a metre of cable, and for the boxes that stand at the two ends.
- power: whether it brings electricity to the far end as well.
To choose a line, first strike out what cannot do the job, and then weigh what is left.

python3 code/media.py prints the choice of the worked example.
"""

OFFERS = {
    'copper': dict(reach=100, mbit=1_000, metre=4, boxes=0, power=True, shared=False),
    'fibre': dict(reach=10_000, mbit=10_000, metre=4, boxes=600, power=False, shared=False),
    'radio': dict(reach=50, mbit=120, metre=0, boxes=90, power=False, shared=True),
}
CAMERA = 8              # Mbit that the camera sends in a second


def price(medium, metres):
    """Dollars for the line and its boxes."""
    return metres * OFFERS[medium]['metre'] + OFFERS[medium]['boxes']


def each(medium, devices):
    """Mbit in a second for each device, when so many use the medium at once."""
    return OFFERS[medium]['mbit'] / devices if OFFERS[medium]['shared'] else OFFERS[medium]['mbit']


def struck_out(metres, mbit=CAMERA, devices=1):
    """The media that cannot do the job, each with its reasons."""
    out = {}
    for name, o in OFFERS.items():
        why = (['reach'] if o['reach'] < metres else []) + (['load'] if each(name, devices) < mbit else [])
        if why:
            out[name] = why
    return out


def left(metres, mbit=CAMERA, devices=1, socket=False, cheapest=False):
    """What can do the job: (medium, dollars, is a socket missing?), in the order of the offers, or from the cheapest on."""
    rows = [(n, price(n, metres), not (o['power'] or socket)) for n, o in OFFERS.items() if n not in struck_out(metres, mbit, devices)]
    return sorted(rows, key=lambda r: r[1]) if cheapest else rows


def seconds(gigabytes, mbit):
    """How long a medium with so many Mbit in a second needs for a file."""
    return gigabytes * 8_000 / mbit


def under_way(km, km_in_a_second):
    """Milliseconds until the first bit is there."""
    return km / km_in_a_second * 1000


GLASS = 200_000         # kilometres that light goes in a second in glass: 5 microseconds for one
SPACE = 300_000         # and radio waves through air and space


if __name__ == '__main__':
    print('60 m for one camera without a socket')
    for name, why in struck_out(60).items():
        print(f'  {name:7} struck out: {why[0]}')
    for name, dollars, missing in left(60):
        print(f"  {name:7} ${dollars}{', and a socket is missing' if missing else ''}")
