"""The game masters' desk at the telematch, seen as an operating system: the model behind flat A1.3.2.

Each part is one duty of the desk, made as small as it can be.

  turns()    memory management: bags on mats in the shade, and trips to the void deck when there are more bags than mats
  Store      a file system: the list says which box stands on which shelf, and a line can go while its box stays
  works()    security: a program may do what the person who started it may do, and nothing more
  machines() virtualization: how many virtual machines find room in the main memory of one real computer
  shares()   accounting: what each app has used of a battery, as the operating system counts it"""


def turns(teams, mats, calls, sends_away='the bag that has rested longest'):
    """Teams take turns in order, again and again. The team on the court needs its bag on a mat.
    The first bags lie on the mats at the start, and all others wait in the void deck.
    Returns one record for each turn: the team, the bag that is brought and the bag that is taken away, or None."""
    shade = list(teams[:mats])                 # the bag in front has rested longest
    record = []
    for n in range(calls):
        team = teams[n % len(teams)]
        brought = away = None
        if team in shade:
            shade.remove(team)
        else:
            brought = team
            if len(shade) == mats:
                away = shade.pop(0 if sends_away == 'the bag that has rested longest' else -1)
        shade.append(team)                     # the bag that was used last stands at the end
        assert len(shade) <= mats and team in shade
        record.append(dict(turn=n + 1, team=team, brought=brought, away=away))
    return record


def trips(record):
    return sum(r['brought'] is not None for r in record)


class Store:
    """Shelves with boxes, and a list on paper. The desk believes its list."""

    def __init__(self, shelves, boxes):
        self.shelf = {n: None for n in range(1, shelves + 1)}
        self.list = {}
        for box in boxes:
            self.put(box)

    def free(self):
        """A shelf is free if no line of the list names it. What stands on it does not matter."""
        return [n for n in self.shelf if n not in self.list.values()]

    def put(self, box):
        n = self.free()[0]
        self.shelf[n] = box                    # whatever stood there is cleared away
        self.list[box] = n
        return n

    def strike(self, box):
        """Takes the line off the list and touches nothing in the store."""
        return self.list.pop(box)

    def look_up(self, box):
        return self.list.get(box)

    def holds(self, box):
        return box in self.shelf.values()


# R: may read. W: may write, that is change, add or delete.
RIGHTS = {
    'Timetable': {'a pupil': 'R', 'a teacher': 'R', 'the technician': 'RW'},
    'Hand in': {'a pupil': 'W', 'a teacher': 'R', 'the technician': 'RW'},
    'Marks': {'a pupil': '', 'a teacher': 'RW', 'the technician': 'RW'},
}


def works(starter, folder, needs):
    """Can a program that this person started read (R) or write (W) in the folder?"""
    return needs in RIGHTS[folder][starter]


def shares(apps, screen=10, behind=4):
    """Battery used by each app in percent. A minute on the screen costs more than a minute of work behind it."""
    used = {name: on * screen + back * behind for name, (on, back) in apps.items()}
    total = sum(used.values())
    assert all(u * 100 % total == 0 for u in used.values()), 'whole percent only'
    return {name: u * 100 // total for name, u in used.items()}


if __name__ == '__main__':
    four = ['A1', 'A2', 'A3', 'A4']
    for mats in (4, 3):
        print(mats, 'mats, 40 turns:', trips(turns(four, mats, 40)), 'trips')
    for r in turns(four, 3, 8):
        print(r)
