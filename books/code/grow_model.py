"""A model of a list that must move house when it is full, for flat B2.2.1.

A list has room for some items. When an item comes and the room is used up, the list takes a bigger
space and moves every item that it holds across. The model counts those moves.

    moved(9, lambda room: room + 1)     one more place each time
    moved(9, lambda room: room * 2)     twice the room each time
    rooms(9, lambda room: room * 2)     the room after each item: the last one, less 9, is what stands empty
"""


def moved(items, bigger, room=1):
    """How many moves it takes to add this many items, one at a time, to a list that starts with this room."""
    held, moves = 0, 0
    for item in range(items):
        if held == room:
            room = bigger(room)
            moves = moves + held
        held = held + 1
    return moves


def rooms(items, bigger, room=1):
    """The room that the list has after each item comes."""
    held, seen = 0, []
    for item in range(items):
        if held == room:
            room = bigger(room)
        held = held + 1
        seen.append(room)
    return seen
