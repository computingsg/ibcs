"""The bucket lane, played whistle by whistle. site/labs/a1-0106.js works out when each station is free; here nobody
plans ahead. At every whistle the buckets move, the front one first, and a bucket moves only if the next station is empty."""


def run(s):
    n, k, over = s['n'], s['k'], s['lane'] == 'over'
    place, rest = [None] * n, [0] * n          # the station of each bucket, and the whistles that it still has to wait there
    rows, whistle = [{} for _ in range(n)], 0
    while True:
        whistle += 1
        moved = [False] * n
        for b in range(n):                     # bucket 1 is in front
            if place[b] is None or place[b] == k:
                continue
            if rest[b]:
                rest[b] -= 1
                continue
            if place[b] + 1 == k or (place[b] + 1) not in place:
                place[b] += 1
                moved[b] = True
        nobody = all(p is None or p == k for p in place)
        waiting = [b for b in range(n) if place[b] is None]
        if waiting and (nobody if not over else 0 not in place):
            b = waiting[0]
            place[b], moved[b] = 0, True
            rest[b] = s['wait'] if over and b == 1 else 0
        if all(p == k for p in place):
            break
        for b in range(n):
            if place[b] is not None and place[b] < k:
                rows[b][str(whistle)] = place[b] + 1 if moved[b] else 0
    return {'rows': rows, 'end': whistle - 1, 'alone': n * k}
