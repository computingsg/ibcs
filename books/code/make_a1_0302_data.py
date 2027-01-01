# Checks the numbers that flat A1.3.2 prints against the model in desk_log.py, and writes them
# to books/typeset/gen/a1-0302.json.
#
#   python3 books/code/make_a1_0302_data.py
#
# Only what is printed on the pages goes into that file: the page of the log, the turns that are done and the settings
# of the questions. Answers to the questions are not made here. They are checked by a separate file that is kept out
# of this repository.
import json
import pathlib

from desk_log import RIGHTS, Store, shares, trips, turns

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-0302.json'

# ---- the worked example: one page of the desk's log. `asked` is who came to the desk, and "nobody" means nobody did
LOG = [
    ('8.05', "One mat in the shade for each team's things. Hands off the other mats.", 'nobody',
     'Memory management', 'gives each process its own part of main memory, and keeps the others out.'),
    ('8.20', 'A water pump has come. Read its sheet, tried it out. It works.', 'nobody',
     'Device management', 'talks to each device through its `driver`, the program that knows it, and lines up the requests.'),
    ('8.40', 'Two game masters are free, and five teams want one. A2 first, then B4.', 'the teams',
     'Scheduling', 'picks the process that gets the CPU next, and says for how long.'),
    ('9.10', "Put the cones on shelf 3 of the store, and wrote it on the store's list.", 'nobody',
     'File system', 'keeps files in folders, and knows where on the drive each one lies.'),
    ('9.30', 'A man with no wristband wants the key of the store. No.', 'the man',
     'Security', 'checks who you are, and what you may do.'),
    ('10.00', 'Went round the tent ropes, as we do every hour. One was loose. Tied it.', 'nobody',
     'Background operations', 'check, update and clean up, so that the computer stays sound: its `system integrity`.'),
    ('10.20', 'People forget what to say at the desk. Hung up pictures to point at.', 'nobody',
     'Graphical user interface', '(GUI): windows, icons and menus to point at, in place of typed commands.'),
    ('10.40', 'Tape down the middle of the court. Each half plays as if it were a whole one.', 'two teams',
     'Virtualization', 'lets one computer act as several. Each of them is a `virtual machine`.'),
    ('11.10', 'Sent our scores to the estate across the road. One sheet got lost. Sent it again.', 'that estate',
     'Networking', 'sends and receives for every process, by rules that both sides know: `protocols`.'),
    ('11.50', 'Added up the morning: B3 has used 64 balloons, A1 has used 9.', 'nobody',
     'Accounting', 'counts what each process or user has used: CPU time, memory, storage.'),
]
log = [dict(time=t, line=line, asked=asked, function=f, does=does) for t, line, asked, f, does in LOG]
minutes = [int(r['time'].split('.')[0]) * 60 + int(r['time'].split('.')[1]) for r in log]
assert minutes == sorted(minutes) and 8 * 60 <= minutes[0] and minutes[-1] <= 12 * 60
assert len({r['function'] for r in log}) == len(log) == 10
by_itself = sum(r['asked'] == 'nobody' for r in log)
assert (len(log) - by_itself, by_itself) == (4, 6)                 # the line under the table prints both in words

# ---- question 3: one mat fewer
TEAMS, MATS, SHOWN, LONG, TRIP_MINUTES = ['A1', 'A2', 'A3', 'A4'], 3, 8, 40, 2
assert trips(turns(TEAMS, len(TEAMS), LONG)) == 0                 # with a mat for every bag nobody walks
rows = turns(TEAMS, MATS, SHOWN)
DONE = 4                                                          # turns that the page fills in: all turns up to the first trip
assert [r['brought'] is not None for r in rows[:DONE]] == [False] * (DONE - 1) + [True]
assert all(r['brought'] for r in rows[DONE:])
assert trips(turns(TEAMS, MATS, LONG, 'the bag that was used last')) < trips(turns(TEAMS, MATS, LONG)) / 2   # for the teacher's page

# ---- question 4: every shelf is full, a line is struck off the list, and then a new box comes
BOXES, STRUCK, NEW = ['sacks', 'drum', 'cones', 'spoons'], 'spoons', 'whistles'
store = Store(len(BOXES), BOXES)
assert store.free() == []
before = {str(n): box for box, n in store.list.items()}
assert before['3'] == 'cones' and 'cones on shelf 3' in log[3]['line']
shelf = store.look_up(STRUCK)
store.strike(STRUCK)
assert store.holds(STRUCK) and store.look_up(STRUCK) is None and store.free() == [shelf]   # one shelf to choose, and no other
store.put(NEW)
assert store.look_up(NEW) == shelf and not store.holds(STRUCK)

# ---- question 6: every column of ticks is different
people = ['a pupil', 'a teacher', 'the technician']
TRIES = [('Timetable', 'W'), ('Hand in', 'R'), ('Hand in', 'W'), ('Marks', 'W')]
columns = [tuple(needs in RIGHTS[folder][p] for folder, needs in TRIES) for p in people]
assert len(set(columns)) == 3 and all(any(col) for col in columns)

# ---- question 7: the battery page. Minutes on the screen, minutes of work behind it. All numbers are invented
APPS = {'weather': (0, 200), 'videos': (70, 0), 'chat': (30, 50)}
battery = shares(APPS)
assert battery['weather'] == max(battery.values()) and APPS['weather'][0] == 0


def clock(m):
    return f'{m} min' if m < 60 else f'{m // 60} h' + (f' {m % 60} min' if m % 60 else '')


out = {
    'log': log,
    'mats': dict(teams=TEAMS, mats=MATS, done=DONE, turns=[r['team'] for r in rows], brought=[r['brought'] for r in rows[:DONE]],
                 away=[r['away'] for r in rows[:DONE]], long=LONG, trip=TRIP_MINUTES),
    'store': dict(struck=STRUCK, shelf=shelf),
    'rights': [dict(folder=f, **{p: r[p] for p in people}) for f, r in RIGHTS.items()],
    'battery': [dict(app=name, on=clock(on), behind=clock(back), share=battery[name]) for name, (on, back) in APPS.items()],
}
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'flat A1.3.2: the log, the mats, the store, the rights and the battery page agree with the model; wrote {out_file.name}')
