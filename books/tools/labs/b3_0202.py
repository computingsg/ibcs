"""Who answers for the digger, seen and not worked out: the printed classes of the flat run. A class that writes no press() in
a setting loses those lines, Digger is added below its parent, and the round of the page presses the four machines."""
from b3_02_classes import PY

MADE = {'Machine': '"M16"', 'Ride': '"M16", "Rasa Sayang", 60', 'Claw': '"M16", 8'}


def without_press(lines):
    """The lines of a class as the page prints them, without its press()."""
    out, skip = [], False
    for line in lines:
        if line.startswith('    def '):
            skip = line.startswith('    def press(')
        if not skip:
            out.append(line)
    assert len(out) < len(lines), 'this class has no press()'
    return out


def run(s):
    family, writes = PY['family'], dict(zip(['Ride', 'Claw', 'Digger'], s['own']))
    lines = list(family['Machine'])
    for name in ('Ride', 'Claw'):
        lines += [''] + (family[name] if writes[name] else without_press(family[name]))
    lines += ['', 'class Digger(' + s['kind'] + '):'] + (['    def press(self):', '        return "digs"'] if writes['Digger'] else ['    pass'])
    lines += ['', 'plain = Machine("M0")', 'rocket = Ride("M1", "Rasa Sayang", 60)', 'claw = Claw("M2", 8)', 'digger = Digger(' + MADE[s['kind']] + ')']
    space = {}
    exec('\n'.join(lines), space)
    turns, ran = [], []
    for name in ('plain', 'rocket', 'claw', 'digger'):
        m = space[name]
        m.insert_coin()
        line = m.get_label() + ' ' + m.press()
        cls, way = type(m), []
        while True:                       # from the class of the object upwards, until a class has the lines
            way.append(cls.__name__)
            if 'press' in vars(cls):
                break
            cls = cls.__base__
        ran.append(type(m).press.__code__)
        assert vars(cls)['press'].__code__ is ran[-1], 'the lines that ran stand in that class'
        turns.append({'m': name, 'way': way, 'line': line})
    return {'turns': turns, 'digger': turns[3]['way'][-1], 'classes': len(set(map(id, ran)))}
