"""Two cuts in a word. site/labs/b2-0102.js works out where each number cuts; here Python slices the word itself, and says
with slice.indices where it starts and stops."""

WORDS = ['rambutan', 'carpark', 'badminton', 'kingfisher', 'earphones', 'firefly']


def run(s):
    word = WORDS[s['w'] - 1]
    piece = word[s['a']:s['b']]
    start, end, _ = slice(s['a'], s['b']).indices(len(word))
    return {'start': start, 'end': end, 'piece': piece, 'letters': len(piece)}
