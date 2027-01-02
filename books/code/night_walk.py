"""A night walk along a canal whose posts share one radio channel: the model of the problem set of A2.1.
The walk, its posts, its radios and the tags of its walkers are invented.

Times on the channel are in seconds. One voice at a time, and everybody hears it.

  one_by_one(posts, call, answer, patience, missed)
                                 the tent calls one post after the other and waits for an answer. Each post in `missed` does
                                 not hear its first call, so the tent waits for `patience` seconds and calls it again
  one_for_all(posts, call, missed)
                                 the tent says it once, and nobody answers. The posts in `missed` do not hear it
  seconds(calls)                 when the last call is over
  heard(calls)                   the posts that have heard the tent, in order
  gets_through(a, b, stuck, shared)
                                 can b hear a while the button of one radio stays down? On a shared channel, or with a line
                                 of its own from each post to the tent
  arrivals(scans, post, gap)     when the scans reach the page, if the reader of one post has no signal during the gap and
                                 sends what it has kept when the gap is over. Times are in minutes
  shown(scans, latest)           the post that the page shows after each arrival: the one of the scan that came last, or the
                                 one of the scan with the latest time of reading
  sent(scans, together, size, headers)
                                 how many packets carry the scans, and how many bytes they have without their frames

A page takes its numbers from them, and this file states no answer.
  python3 books/code/night_walk.py tests them with small cases that were worked out by hand."""
TENT = 'tent'


# ---------- one piece of news for many posts ----------
# a call: (from second, to second, who speaks, the posts that hear it)
def one_by_one(posts, call, answer, patience, missed=()):
    out, now = [], 0
    for post in posts:
        if post in missed:
            out.append((now, now + call, TENT, ()))
            now += call + patience
        out += [(now, now + call, TENT, (post,)), (now + call, now + call + answer, post, ())]
        now += call + answer
    return out


def one_for_all(posts, call, missed=()):
    return [(0, call, TENT, tuple(p for p in posts if p not in missed))]


def seconds(calls):
    assert all(a[1] <= b[0] for a, b in zip(calls, calls[1:])), 'two voices at once'
    return calls[-1][1]


def heard(calls):
    return sorted(p for _, _, who, by in calls if who == TENT for p in by)


# ---------- a button that stays down ----------
def gets_through(a, b, stuck, shared):
    """A radio hears nothing while it sends. On a shared channel, nobody hears anything else while it sends."""
    assert a != b
    if b == stuck:
        return False
    return a == stuck if shared else a != stuck


# ---------- a page that shows where a walker was last ----------
def arrivals(scans, post, gap):
    """scans: [(minute of reading, post)]. Returns [(minute of arrival, minute of reading, post)] in the order of arrival."""
    start, end = gap
    return sorted((end if where == post and start <= read < end else read, read, where) for read, where in scans)


def shown(scans, latest=False):
    """scans as `arrivals` gives them."""
    return [max(scans[:k + 1], key=lambda s: s[1])[2] if latest else scans[k][2] for k in range(len(scans))]


# ---------- scans on their way, in bytes ----------
def sent(scans, together, size, headers):
    """headers: what the layers write in front of each packet, in bytes."""
    packets = -(-scans // together)
    return packets, scans * size + packets * sum(headers)


if __name__ == '__main__':
    two = one_by_one([1, 2], call=5, answer=1, patience=3)
    assert two == [(0, 5, 'tent', (1,)), (5, 6, 1, ()), (6, 11, 'tent', (2,)), (11, 12, 2, ())] and seconds(two) == 12 and heard(two) == [1, 2]
    again = one_by_one([1, 2], call=5, answer=1, patience=3, missed=[2])
    assert again[2:] == [(6, 11, 'tent', ()), (14, 19, 'tent', (2,)), (19, 20, 2, ())] and seconds(again) == 20 and heard(again) == [1, 2]
    assert seconds(one_for_all([1, 2, 3], call=5, missed=[2])) == 5 and heard(one_for_all([1, 2, 3], call=5, missed=[2])) == [1, 3]
    assert [gets_through(a, b, stuck=1, shared=True) for a, b in ((1, 2), (2, 1), (2, 3))] == [True, False, False]
    assert [gets_through(a, b, stuck=1, shared=False) for a, b in ((1, 2), (2, 1), (2, 3))] == [False, False, True]
    late = arrivals([(3, 'A'), (8, 'B'), (12, 'C')], 'B', (5, 15))
    assert late == [(3, 3, 'A'), (12, 12, 'C'), (15, 8, 'B')] and shown(late) == ['A', 'C', 'B'] and shown(late, latest=True) == ['A', 'C', 'C']
    assert sent(10, 1, 5, [2, 3]) == (10, 100) and sent(10, 5, 5, [2, 3]) == (2, 60) and sent(11, 5, 5, [2, 3]) == (3, 70)
    print('night_walk.py: every test passed')
