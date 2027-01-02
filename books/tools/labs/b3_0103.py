"""The row of chairs, built in four ways. site/labs/b3-0103.js moves numbers about in lists of one or three copies. Here Python
runs the class itself, in the very lines that the page shows, and reads each display and each copy off the objects."""

ROW, EACH = 'row', 'each'
PYTHON = {
    (ROW, ROW): '''class Chair:
    minutes = 6
    left = 0

    def insert_coin(self):
        Chair.left = Chair.left + Chair.minutes''',
    (ROW, EACH): '''class Chair:
    minutes = 6

    def __init__(self):
        self.left = 0

    def insert_coin(self):
        self.left = self.left + Chair.minutes''',
    (EACH, ROW): '''class Chair:
    left = 0

    def __init__(self):
        self.minutes = 6

    def insert_coin(self):
        Chair.left = Chair.left + self.minutes''',
    (EACH, EACH): '''class Chair:
    def __init__(self):
        self.minutes = 6
        self.left = 0

    def insert_coin(self):
        self.left = self.left + self.minutes''',
}
JAVA = '''class Chair {
    %sint minutes = 6;
    %sint left = 0;

    void insertCoin() {
        left = left + minutes;
    }
}'''


def run(s):
    text, world, rows = PYTHON[s['minutes'], s['left']], {}, []
    exec(text, world)
    Chair = world['Chair']
    chairs = world['chair1'], world['chair2'], world['chair3'] = Chair(), Chair(), Chair()

    def look():
        rows.append([chair.left for chair in chairs])
    look()
    for chair in chairs:
        chair.insert_coin()
    look()
    exec('Chair.minutes = 4' if s['minutes'] == ROW else 'chair1.minutes = 4', world)
    look()
    for chair, coin in zip(chairs, s['coin']):
        if coin:
            chair.insert_coin()
    if any(s['coin']):
        look()
    return {'rows': rows, 'show': rows[-1], 'once': {k: v for k, v in vars(Chair).items() if k in ('minutes', 'left')}, 'each': [dict(vars(chair)) for chair in chairs],
            'python': text.split('\n'), 'java': (JAVA % tuple('static ' if s[k] == ROW else '' for k in ('minutes', 'left'))).split('\n')}
