# Plays "Stairs and chutes" many times, to see how long a game lasts. The board is the list `jump` of stairs.py.
# House rule: a counter must land on the last place exactly, and a roll that would go past it is not used.
import random


def play(jump, players, dice):
    """Plays one game. Gives back how many rolls the first player home has made."""
    home = len(jump) - 1
    places = [0] * players
    rolls = 0
    while True:
        rolls += 1
        for who in range(players):
            roll = dice.randint(1, 6)
            if places[who] + roll < len(jump):
                places[who] = jump[places[who] + roll]
            if places[who] == home:
                return rolls


def many(jump, players, games, seed):
    """Plays many games with one seed. Gives back the sorted list of how long each lasted."""
    dice = random.Random(seed)
    return sorted(play(jump, players, dice) for _ in range(games))


def fewest(jump):
    """The fewest rolls that can take a counter from the first place to the last, and every list of rolls that does it."""
    home = len(jump) - 1
    ways = [((), 0)]
    while True:
        wins = [rolls for rolls, place in ways if place == home]
        if wins:
            return len(wins[0]), wins
        ways = [(rolls + (roll,), jump[place + roll]) for rolls, place in ways for roll in range(1, 7) if place + roll < len(jump)]


if __name__ == '__main__':
    names = {}
    exec(open(__file__.replace('stairs_model.py', 'stairs.py')).read().split('rolls =')[0], names)
    for players in (1, 2, 3, 4):
        lasted = many(names['jump'], players, 20000, 2202)
        print(players, 'players: half of the games were over within', lasted[len(lasted) // 2 - 1], 'rolls each, nine in ten within', lasted[len(lasted) * 9 // 10 - 1],
              '| mean', round(sum(lasted) / len(lasted), 1), '| longest', lasted[-1])
