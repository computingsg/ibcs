"""The third court, played by code/briefings.py, the model that the pages of the unit were made from: a real queue, in which a
team whose turn is up goes to the back. site/labs/a1-0303.js goes round the line instead, and has no queue."""
import briefings as b

NEEDS = [('C', 6), ('T', 3), ('S', 1), ('E', 2)]


def run(s):
    teams = [b.Team(*NEEDS[i]) for i in s['line']]
    row = b.round_robin(teams, s['q'], walk=s['walk']) if s['plan'] == 'turns' else b.first_come(teams, walk=s['walk'])
    return {'row': str(row), 'first': {t.name: b.first_turn(row, t.name) for t in teams}, 'waits': {t.name: b.waiting(row, t) for t in teams},
            'mean': b.average(b.waiting, row, teams), 'changes': b.changes(row), 'end': len(row)}
