"""A program that plays Chinese chess with one person at home. The model of the problem set of A4.1, "Ten seconds a move".
A network chooses the moves. One look: the network goes through one board once. The program, its speeds and its games are
made for this book.

  points(games, start)         points for first moves: the first move of the winner gains one, that of the loser gives one
  looks(seconds, speed)        how often a machine looks in so many seconds
  seconds(looks, speed)        how long a machine needs for so many looks
  study(games, boards, times)  the looks for learning from games that are written down, with so many looks at each board
  played(looks, moves, each)   how many games against itself fit into so many looks, when each move takes some

A page takes its numbers from them, and this file states no answer.
    python3 books/code/ten_seconds.py      tests them with small cases that were worked out by hand
"""
FIRST = ('cannon', 'horse', 'elephant', 'soldier')
START = 5
# one game of the program against itself: what red begins with, what black answers with, and who wins ('' for a draw)
GAMES = (('cannon', 'horse', 'red'), ('soldier', 'cannon', 'black'), ('elephant', 'horse', 'black'),
         ('cannon', 'soldier', ''), ('horse', 'cannon', 'red'), ('cannon', 'elephant', 'black'))
BOARDS, PHONE, WAIT = 250, 50, 10               # boards that the network looks at for one move, looks a second, seconds
LARGER = 4                                      # a network with so many times as many sums in each look
GPU = 20_000                                    # looks a second
BILLS = {'P': 100, 'Q': 5 * 3600}               # seconds on the rented machine
NOTEBOOK = (500, 80, 50)                        # games, boards in a game, looks at each board
ALONE = (100, 250)                              # moves in a game against itself, looks for each move


def points(games=GAMES, start=START, first=FIRST):
    have = dict.fromkeys(first, start)
    for red, black, winner in games:
        if winner:
            good, bad = (red, black) if winner == 'red' else (black, red)
            have[good] += 1
            have[bad] -= 1
    return have


def looks(seconds, speed=GPU):
    return seconds * speed


def seconds(looks, speed):
    return looks / speed


def study(games, boards, times):
    return games * boards * times


def played(looks, moves, each):
    return looks // (moves * each)


if __name__ == '__main__':
    assert points([('a', 'b', 'red'), ('a', 'b', 'black'), ('b', 'c', 'black'), ('a', 'c', '')], 3, 'abc') == {'a': 3, 'b': 2, 'c': 4}
    assert looks(3, 10) == 30 and seconds(30, 10) == 3 and study(2, 3, 4) == 24 and played(100, 5, 4) == 5
    print('ten_seconds.py: five small cases are right')
