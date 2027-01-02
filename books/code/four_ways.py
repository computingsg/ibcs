# Ways of a message, cut into parts, and who owns each part. Unit A2.1.1 sets the notes of a club beside a PAN, a LAN, a
# WAN and a VPN, and its tables come from these functions.
#
#   kind(part)              which kind of network a part of a way is, from its owner and its use
#   carriers(way), readers(way, lock)     who carries a message, and who of them can read it
#   answers(net, tunnel)    a server that answers only to its own LAN
#   evening(broken)         one home on which one network has failed: what still works
#   over_land(a, b)         the distance between two places on the globe, in km


def kind(part):
    """A part is a dictionary: one (all its devices belong to one person and are linked directly) and owner.
    A link between the devices of one person is a PAN. A way that its user owns is a LAN. A way that a provider owns is a WAN."""
    if part.get('one'):
        return 'PAN'
    return 'WAN' if part['owner'] == 'a provider' else 'LAN'


def network(way):
    """Two or more buildings and the way between them: one LAN if it all has one owner, or else LANs joined by a WAN."""
    owners = {part['owner'] for part in way}
    return 'one LAN' if len(owners) == 1 and 'a provider' not in owners else 'two LANs joined by a WAN'


def carriers(way):
    return [part['owner'] for part in way]


def readers(way, lock=None):
    """Who can read the message on its way. lock = (first, last) says between which parts it travels locked."""
    shut = range(lock[0], lock[1] + 1) if lock else ()
    return [part['owner'] for i, part in enumerate(way) if i not in shut]


def sender_on_the_outside(way, lock=None):
    """What stands as the sender on the last part: whoever put the message on its open way."""
    return way[lock[1] + 1]['from'] if lock and lock[1] + 1 < len(way) else way[0]['from']


def who_knows_the_site(tunnel):
    """A student in a cafe opens a website. Who can tell which site it is? With a tunnel the cafe sees only where the tunnel ends."""
    return {'the cafe': not tunnel, 'the VPN firm': tunnel, 'the website': True}


def answers(net, own, tunnel=False):
    """A server that answers only to devices in its own LAN. At the far end of a tunnel a device counts as inside."""
    return net == own or tunnel


NETWORKS = ('PAN', 'LAN', 'WAN', 'VPN')


def evening(broken):
    """One home, one network out of order. The home's own network joins the laptop, the printer, the television and the
    router. The line of a provider joins the home to the web. A tunnel joins one laptop to the files of a firm. Hearing
    aids take their sound from a box at the television. A phone has a mobile network of its own."""
    lan, wan, vpn, pan = (broken != n for n in ('LAN', 'WAN', 'VPN', 'PAN'))
    web = lan and wan
    return dict(prints=lan, web=web, film=web, office_files=web and vpn, office_files_at_the_office=True, sound_in_the_aids=web and pan, phone_on_mobile_data=True)


def suspects(seen):
    """Which single fault fits what was seen on an evening?"""
    return [n for n in NETWORKS if all(evening(n)[what] == is_so for what, is_so in seen.items())]


def over_land(a, b, radius=6371):
    """The shortest way between two places over the globe, in km. A place is (latitude, longitude) in degrees."""
    from math import asin, cos, radians, sin, sqrt
    (la, oa), (lb, ob) = [tuple(map(radians, p)) for p in (a, b)]
    return 2 * radius * asin(sqrt(sin((lb - la) / 2) ** 2 + cos(la) * cos(lb) * sin((ob - oa) / 2) ** 2))


if __name__ == '__main__':
    for n in NETWORKS:
        print(n, 'is out:', ', '.join(k.replace('_', ' ') for k, works in evening(n).items() if not works), 'do not work')
