# Works out what the problem set of A2.1 prints: the mixed review of A2.1.1 to A2.1.5. The model is night_walk.py.
#
#   python3 books/code/make_a2_01_party_data.py
#
# It writes books/typeset/gen/a2-01-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib

import night_walk as w

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a2-01-party.json'
clock = lambda minute: f'{minute // 60 - 12}.{minute % 60:02d}'
minute = lambda text: (int(text.split('.')[0]) + 12) * 60 + int(text.split('.')[1])

WALKERS, KM, POSTS, EACH = 300, 8, 12, 2                      # the walk, and the marshals at each post
LONGEST = 10                                                  # seconds: no call is longer
CALL, ANSWER, PATIENCE, MISSED, EVERY = 6, 2, 4, [3, 9], 5    # seconds; two posts that miss a call; minutes between two counts
STUCK = 8                                                     # the post whose button stays down
DEAD, GAP = 9, ('9.10', '9.40')                               # the post without a signal
FRIEND = {9: '9.31', 10: '9.39'}                              # when the friend's tag is read
SIGHTS = ['9.20', '9.41']                                     # when somebody sees something odd
SIZE, HEADERS, TOGETHER, LAST = 20, [8, 20], 20, 280          # bytes of a scan, of the headers of UDP and IP; scans in a packet; walkers at the last post
PART = 40                                                     # seconds that a long message takes

posts = list(range(1, POSTS + 1))
assert CALL + ANSWER <= LONGEST

# question 2: each rule is better than the other one in something, with and without a loss
for missed in ([], MISSED):
    a, b = w.one_by_one(posts, CALL, ANSWER, PATIENCE, missed), w.one_for_all(posts, CALL, missed)
    assert w.seconds(a) > 10 * w.seconds(b) and len(w.heard(a)) == POSTS
assert len(w.heard(w.one_for_all(posts, CALL, MISSED))) < POSTS
assert w.seconds(w.one_by_one(posts, CALL, ANSWER, PATIENCE)) < EVERY * 60, 'one count is over before the next one begins'

# question 4: the two plans differ for posts that have nothing to do with the button
others = [(a, b) for a in posts for b in posts if a != b and STUCK not in (a, b)]
assert len({w.gets_through(a, b, STUCK, shared=True) for a, b in others}) == 1 == len({w.gets_through(a, b, STUCK, shared=False) for a, b in others})
assert w.gets_through(1, 2, STUCK, shared=True) != w.gets_through(1, 2, STUCK, shared=False)

# question 3: the friend goes on, and the page changes its mind when the signal comes back
late = w.arrivals([(minute(t), p) for p, t in FRIEND.items()], DEAD, tuple(map(minute, GAP)))
assert minute(GAP[0]) < minute(FRIEND[9]) < minute(FRIEND[10]) < minute(GAP[1]) and w.shown(late) != w.shown(late, latest=True)
assert minute(GAP[0]) < minute(SIGHTS[0]) < minute(GAP[1]) < minute(SIGHTS[1]) and minute(FRIEND[10]) < minute(SIGHTS[1])

# question 6: each total of bytes leaves one answer only
one, many = w.sent(LAST, 1, SIZE, HEADERS), w.sent(LAST, TOGETHER, SIZE, HEADERS)
assert LAST % TOGETHER == 0 and LAST < WALKERS
assert sum(w.sent(n, 1, SIZE, HEADERS)[1] == one[1] for n in range(1, WALKERS + 1)) == 1
assert sum(w.sent(LAST, k, SIZE, HEADERS)[1] == many[1] for k in range(1, LAST + 1) if LAST % k == 0) == 1

# question 7: the long message does not fit into one call
assert PART > LONGEST

data = {
    'walkers': WALKERS, 'km': KM, 'posts': POSTS, 'each': EACH, 'longest': LONGEST,
    'call': CALL, 'answer': ANSWER, 'patience': PATIENCE, 'missed': MISSED, 'every': EVERY,
    'stuck': STUCK, 'dead': DEAD, 'gap': list(GAP),
    'next': max(FRIEND), 'sights': SIGHTS,
    'size': SIZE, 'headers': HEADERS, 'last': POSTS, 'bytes_one': one[1], 'bytes_many': many[1], 'part': PART,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print(f'problem set A2.1: {POSTS} posts, one channel and two totals of bytes agree with the model; wrote {out_file.name}')
