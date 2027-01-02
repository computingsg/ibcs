"""One queue at a barber's shop without queue numbers, kept in two ways, for flat B4.1.2 (evaluating linked lists).

Way 1, numbered chairs: an array. When somebody leaves, everyone behind moves up one chair.
Way 2, after me: a linked list. Each person is a node that holds who it is and a reference to the one who comes next.

The pages print the lines between "# printed" and "# end". make_b4_0102_data.py cuts them out of this file and runs
them, beside the same lines of BarberQueue.java. Nothing here counts: the counting is done from outside.

    python3 books/code/barber_queue.py      shows the worked example of the flat: the one at place 3 of 5 goes home"""


class Person:
    def __init__(self, who):
        self.who = who
        self.next = None


def queue(names):
    """People in this order, each with a reference to the next one. Gives back the first."""
    people = [Person(name) for name in names]
    for one, after in zip(people, people[1:]):
        one.next = after
    return people[0] if people else None


def walk(first, most=50):
    """Who is met on a walk from the head. It gives up after `most` people."""
    met, here = [], first
    while here is not None and len(met) < most:
        met.append(here.who)
        here = here.next
    return met


def leave_chairs(chairs, n, k):
    """Way 1: of the n people in the chairs, the one at place k goes home. Gives back the new n."""
    # printed: chairs
    for i in range(k, n):
        chairs[i - 1] = chairs[i]
    n = n - 1
    # end
    return n


def leave_after_me(first, k):
    """Way 2: the one at place k goes home, and k is 2 or more."""
    # printed: after me
    before = None
    here = first
    for i in range(1, k):
        before = here
        here = here.next
    before.next = here.next
    # end


def gecko_was_here(before, guest):
    """Question 3: two lines that should let a guest join behind `before`."""
    # printed: gecko
    before.next = guest
    guest.next = before.next
    # end


if __name__ == '__main__':
    names = ['bag', 'cap', 'ball', 'fan', 'flute']
    chairs, first = list(names), queue(names)
    n = leave_chairs(chairs, len(chairs), 3)
    leave_after_me(first, 3)
    print('numbered chairs:', *chairs[:n])
    print('after me:       ', *walk(first))
