"""The line at the court, without a line. site/labs/b2-0204.js moves the teams from step to step. Here each team gets the
step at which it joins and the step at which it leaves, and the line after a step is who has joined and has not left.
From the front, the first team that is still there leaves: two counters are enough. From the back, an "out" belongs to
the nearest "in" before it that has no "out" yet, as a closing bracket belongs to an opening one."""


def run(s):
    calls = [1] + s['steps']                                                 # team 1 joins at call 0, before the first step
    joined = [t for t, call in enumerate(calls) if call]                     # team 1 joins at joined[0], and so on
    outs = [t for t, call in enumerate(calls) if not call]
    taken = {}                                                               # the place of an "out": its team, or 0
    if s['end'] == 'front':
        gone = 0
        for t in outs:
            waiting = sum(1 for j in joined if j < t) - gone                 # how many have joined, less how many have left
            gone += waiting > 0
            taken[t] = gone if waiting > 0 else 0
    else:
        for t in outs:
            depth, taken[t] = 0, 0
            for back in range(t - 1, -1, -1):                                # look for the "in" that this "out" closes
                if calls[back] and depth == 0:
                    taken[t] = joined.index(back) + 1
                    break
                depth += -1 if calls[back] else 1
    leaves = {team: t for t, team in taken.items() if team}
    film = [[n + 1 for n, j in enumerate(joined) if j <= t < leaves.get(n + 1, len(calls))] for t in range(len(calls))]
    on = [taken[t] for t in outs]
    played = [team for team in on if team]
    return {'film': film, 'on': on, 'played': played, 'last': played[-1] if played else 0}
