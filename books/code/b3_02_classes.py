"""The classes of Blk B3, floor 02 ("Many classes"), in Python and in Java: one source for the five flats.

The row of coin machines outside the mama shop, as floor 01 left it, had one class for each machine, and every class
kept its own `coins` and its own `insert_coin()`. On this floor the technician pulls what is common into Machine.

    from b3_02_classes import PY, JV, python_listing, java_listing
    PY['family']['Claw']                         the lines of one class, as a page prints them
    python_listing('family', 'Machine', 'Claw')  several classes as one listing (one blank line between two classes)
    java_listing('family', 'Machine', 'Claw')

Stages (each is the one before with a small change, so the same lines are printed on every flat):
    'alone'     Ride, Claw, Chair, Weigher, no parent      the "before" of flat 1: every class keeps its own label and coins
    'family'    Machine, Ride, Claw, Chair, Weigher        flats 1 and 2: a parent that can be built, four children
    'abstract'  the same with an abstract Machine          flat 3 (Python: ABC and @abstractmethod; Java: abstract)
    'parts'     CoinBox, Machine with a box, Row           flat 4: Machine is made of a CoinBox; a Row holds machines
                                                           (Machine stays abstract, as flat 3 left it)
    'patterns'  Ledger, Workshop, Watcher, Phone, Sign,    flat 5: singleton, factory, observer
                Machine and Claw that announce

House rules of the floor (they follow flat 5 of floor 01): every attribute is private (`self.__x`, `private`), every
operation is public. Where Python prints `__init__(self)`, Java prints an empty constructor, so that the two listings
have the same members (flat 5 of floor 01 did the same). A child reaches what its parent keeps through the parent's operations (`self.get_coins()`,
`super().insert_coin()`), and it hands the label up with `super().__init__(label)` or `super(label);`. In Java every
operation that replaces a parent's carries @Override.

Run this file to check it:  python3 books/code/b3_02_classes.py   (it runs every stage in both languages)"""

import re

MACHINE_PY = '''class Machine:
    def __init__(self, label):
        self.__label = label
        self.__coins = 0

    def insert_coin(self):
        self.__coins += 1

    def press(self):
        return "nothing"

    def get_label(self):
        return self.__label

    def get_coins(self):
        return self.__coins'''.split('\n')

MACHINE_JV = '''class Machine {
    private String label;
    private int coins = 0;

    public Machine(String label) {
        this.label = label;
    }

    public void insertCoin() {
        coins++;
    }

    public String press() {
        return "nothing";
    }

    public String getLabel() {
        return label;
    }

    public int getCoins() {
        return coins;
    }
}'''.split('\n')

RIDE_PY = '''class Ride(Machine):
    def __init__(self, label, tune, seconds):
        super().__init__(label)
        self.__tune = tune
        self.__seconds = seconds
        self.__left = 0

    def insert_coin(self):
        super().insert_coin()
        self.__left += self.__seconds

    def press(self):
        if self.__left == 0:
            return "no coin"
        return self.__tune

    def get_left(self):
        return self.__left'''.split('\n')

RIDE_JV = '''class Ride extends Machine {
    private String tune;
    private int seconds;
    private int left = 0;

    public Ride(String label, String tune, int seconds) {
        super(label);
        this.tune = tune;
        this.seconds = seconds;
    }

    @Override
    public void insertCoin() {
        super.insertCoin();
        left += seconds;
    }

    @Override
    public String press() {
        if (left == 0) {
            return "no coin";
        }
        return tune;
    }

    public int getLeft() {
        return left;
    }
}'''.split('\n')

CLAW_PY = '''class Claw(Machine):
    def __init__(self, label, prizes):
        super().__init__(label)
        self.__prizes = prizes
        self.__plays = 0

    def press(self):
        if self.__plays == self.get_coins():
            return "no coin"
        self.__plays += 1
        if self.__plays % 3 == 0 and self.__prizes > 0:
            self.__prizes -= 1
            return "prize"
        return "slip"

    def get_prizes(self):
        return self.__prizes'''.split('\n')

CLAW_JV = '''class Claw extends Machine {
    private int prizes;
    private int plays = 0;

    public Claw(String label, int prizes) {
        super(label);
        this.prizes = prizes;
    }

    @Override
    public String press() {
        if (plays == getCoins()) {
            return "no coin";
        }
        plays++;
        if (plays % 3 == 0 && prizes > 0) {
            prizes--;
            return "prize";
        }
        return "slip";
    }

    public int getPrizes() {
        return prizes;
    }
}'''.split('\n')

CHAIR_PY = '''class Chair(Machine):
    def __init__(self, label, minutes):
        super().__init__(label)
        self.__minutes = minutes

    def press(self):
        if self.get_coins() == 0:
            return "no coin"
        return "kneads"

    def get_minutes(self):
        return self.get_coins() * self.__minutes'''.split('\n')

CHAIR_JV = '''class Chair extends Machine {
    private int minutes;

    public Chair(String label, int minutes) {
        super(label);
        this.minutes = minutes;
    }

    @Override
    public String press() {
        if (getCoins() == 0) {
            return "no coin";
        }
        return "kneads";
    }

    public int getMinutes() {
        return getCoins() * minutes;
    }
}'''.split('\n')

WEIGHER_PY = '''class Weigher(Machine):
    def __init__(self, label, tickets):
        super().__init__(label)
        self.__tickets = tickets
        self.__used = 0

    def press(self):
        if self.__used == self.get_coins():
            return "no coin"
        self.__used += 1
        if self.__tickets == 0:
            return "no ticket"
        self.__tickets -= 1
        return "ticket"

    def get_tickets(self):
        return self.__tickets'''.split('\n')

WEIGHER_JV = '''class Weigher extends Machine {
    private int tickets;
    private int used = 0;

    public Weigher(String label, int tickets) {
        super(label);
        this.tickets = tickets;
    }

    @Override
    public String press() {
        if (used == getCoins()) {
            return "no coin";
        }
        used++;
        if (tickets == 0) {
            return "no ticket";
        }
        tickets--;
        return "ticket";
    }

    public int getTickets() {
        return tickets;
    }
}'''.split('\n')


def swap(lines, old, new):
    """The lines of a class with one piece replaced: `old` and `new` are texts of whole lines. `old` must be there once."""
    text = '\n'.join(lines)
    assert text.count(old) == 1, (text.count(old), old)
    return text.replace(old, new).split('\n')


# ---- flat 3: nobody builds a plain machine
ABSTRACT_HEAD_PY = ['from abc import ABC, abstractmethod']
MACHINE_ABSTRACT_PY = swap(swap(MACHINE_PY, 'class Machine:', 'class Machine(ABC):'),
                           '    def press(self):\n        return "nothing"', '    @abstractmethod\n    def press(self):\n        pass')
MACHINE_ABSTRACT_JV = swap(swap(MACHINE_JV, 'class Machine {', 'abstract class Machine {'),
                           '    public String press() {\n        return "nothing";\n    }', '    public abstract String press();')

# ---- flat 4: a machine is made of a coin box, and a row holds machines
COINBOX_PY = '''class CoinBox:
    def __init__(self):
        self.__coins = 0

    def drop(self):
        self.__coins += 1

    def count(self):
        return self.__coins

    def empty(self):
        taken = self.__coins
        self.__coins = 0
        return taken'''.split('\n')

COINBOX_JV = '''class CoinBox {
    private int coins = 0;

    public CoinBox() {
    }

    public void drop() {
        coins++;
    }

    public int count() {
        return coins;
    }

    public int empty() {
        int taken = coins;
        coins = 0;
        return taken;
    }
}'''.split('\n')

# The meter `coins` counts every coin since the machine was built and is never set back (Claw and Weigher compare it
# with their own counts). The box holds the coins that are inside now, and the technician empties it.
MACHINE_BOX_PY = swap(swap(swap(MACHINE_PY, '        self.__coins = 0', '        self.__coins = 0\n        self.__box = CoinBox()'),
                           '        self.__coins += 1', '        self.__coins += 1\n        self.__box.drop()'),
                      '    def get_coins(self):\n        return self.__coins',
                      '    def get_coins(self):\n        return self.__coins\n\n    def collect(self):\n        return self.__box.empty()')
MACHINE_BOX_JV = swap(swap(swap(MACHINE_JV, '    private int coins = 0;', '    private int coins = 0;\n    private CoinBox box = new CoinBox();'),
                           '        coins++;', '        coins++;\n        box.drop();'),
                      '    public int getCoins() {\n        return coins;\n    }',
                      '    public int getCoins() {\n        return coins;\n    }\n\n    public int collect() {\n        return box.empty();\n    }')

ROW_PY = '''class Row:
    def __init__(self):
        self.__machines = []

    def add(self, machine):
        self.__machines.append(machine)

    def remove(self, machine):
        self.__machines.remove(machine)

    def size(self):
        return len(self.__machines)

    def collect(self):
        total = 0
        for m in self.__machines:
            total += m.collect()
        return total'''.split('\n')

ROW_JV = '''class Row {
    private ArrayList<Machine> machines = new ArrayList<>();

    public Row() {
    }

    public void add(Machine machine) {
        machines.add(machine);
    }

    public void remove(Machine machine) {
        machines.remove(machine);
    }

    public int size() {
        return machines.size();
    }

    public int collect() {
        int total = 0;
        for (Machine m : machines) {
            total += m.collect();
        }
        return total;
    }
}'''.split('\n')

# ---- flat 5: one ledger, a workshop that builds, machines that announce
LEDGER_PY = '''class Ledger:
    __only = None

    def __init__(self):
        self.__total = 0

    @staticmethod
    def get():
        if Ledger.__only is None:
            Ledger.__only = Ledger()
        return Ledger.__only

    def write(self, coins):
        self.__total += coins

    def get_total(self):
        return self.__total'''.split('\n')

LEDGER_JV = '''class Ledger {
    private static Ledger only = null;
    private int total = 0;

    private Ledger() {
    }

    public static Ledger get() {
        if (only == null) {
            only = new Ledger();
        }
        return only;
    }

    public void write(int coins) {
        total += coins;
    }

    public int getTotal() {
        return total;
    }
}'''.split('\n')

WORKSHOP_PY = '''class Workshop:
    @staticmethod
    def build(kind, label):
        if kind == "ride":
            return Ride(label, "Rasa Sayang", 60)
        if kind == "claw":
            return Claw(label, 8)
        if kind == "chair":
            return Chair(label, 5)
        return None'''.split('\n')

WORKSHOP_JV = '''class Workshop {
    public static Machine build(String kind, String label) {
        if (kind.equals("ride")) {
            return new Ride(label, "Rasa Sayang", 60);
        }
        if (kind.equals("claw")) {
            return new Claw(label, 8);
        }
        if (kind.equals("chair")) {
            return new Chair(label, 5);
        }
        return null;
    }
}'''.split('\n')

WATCHER_JV = '''interface Watcher {
    void update(String label, String news);
}'''.split('\n')

PHONE_PY = '''class Phone:
    def __init__(self, owner):
        self.__owner = owner

    def update(self, label, news):
        print(self.__owner + ": " + label + " " + news)'''.split('\n')

PHONE_JV = '''class Phone implements Watcher {
    private String owner;

    public Phone(String owner) {
        this.owner = owner;
    }

    @Override
    public void update(String label, String news) {
        System.out.println(owner + ": " + label + " " + news);
    }
}'''.split('\n')

SIGN_PY = '''class Sign:
    def __init__(self):
        self.__shown = 0

    def update(self, label, news):
        self.__shown += 1
        print("sign " + str(self.__shown) + ": " + label + " is " + news)'''.split('\n')

SIGN_JV = '''class Sign implements Watcher {
    private int shown = 0;

    public Sign() {
    }

    @Override
    public void update(String label, String news) {
        shown++;
        System.out.println("sign " + shown + ": " + label + " is " + news);
    }
}'''.split('\n')

MACHINE_WATCHED_PY = swap(swap(MACHINE_PY, '        self.__coins = 0', '        self.__coins = 0\n        self.__watchers = []'),
                          '    def get_coins(self):\n        return self.__coins',
                          '    def get_coins(self):\n        return self.__coins\n\n    def subscribe(self, watcher):\n        self.__watchers.append(watcher)\n\n'
                          '    def announce(self, news):\n        for w in self.__watchers:\n            w.update(self.__label, news)')
MACHINE_WATCHED_JV = swap(swap(MACHINE_JV, '    private int coins = 0;', '    private int coins = 0;\n    private ArrayList<Watcher> watchers = new ArrayList<>();'),
                          '    public int getCoins() {\n        return coins;\n    }',
                          '    public int getCoins() {\n        return coins;\n    }\n\n    public void subscribe(Watcher watcher) {\n        watchers.add(watcher);\n    }\n\n'
                          '    public void announce(String news) {\n        for (Watcher w : watchers) {\n            w.update(label, news);\n        }\n    }')
CLAW_ANNOUNCES_PY = swap(CLAW_PY, '            self.__prizes -= 1\n            return "prize"',
                         '            self.__prizes -= 1\n            if self.__prizes == 0:\n                self.announce("empty")\n            return "prize"')
CLAW_ANNOUNCES_JV = swap(CLAW_JV, '            prizes--;\n            return "prize";',
                         '            prizes--;\n            if (prizes == 0) {\n                announce("empty");\n            }\n            return "prize";')

def _made_abstract(python, java):
    """A Machine of a later stage with the change of flat 3, so that the days of the floor add up."""
    return (swap(swap(python, 'class Machine:', 'class Machine(ABC):'), '    def press(self):\n        return "nothing"', '    @abstractmethod\n    def press(self):\n        pass'),
            swap(swap(java, 'class Machine {', 'abstract class Machine {'), '    public String press() {\n        return "nothing";\n    }', '    public abstract String press();'))


# The stages 'parts' and 'patterns' print the abstract Machine of flat 3. The same classes with the Machine of flats 1
# and 2 (no ABC in the listing) are kept under the names *_PLAIN_*:  dict(PY['parts'], Machine=MACHINE_BOX_PLAIN_PY)
MACHINE_BOX_PLAIN_PY, MACHINE_BOX_PLAIN_JV = MACHINE_BOX_PY, MACHINE_BOX_JV
MACHINE_WATCHED_PLAIN_PY, MACHINE_WATCHED_PLAIN_JV = MACHINE_WATCHED_PY, MACHINE_WATCHED_JV
MACHINE_BOX_PY, MACHINE_BOX_JV = _made_abstract(MACHINE_BOX_PY, MACHINE_BOX_JV)
MACHINE_WATCHED_PY, MACHINE_WATCHED_JV = _made_abstract(MACHINE_WATCHED_PY, MACHINE_WATCHED_JV)

FAMILY_PY = {'Machine': MACHINE_PY, 'Ride': RIDE_PY, 'Claw': CLAW_PY, 'Chair': CHAIR_PY, 'Weigher': WEIGHER_PY}
FAMILY_JV = {'Machine': MACHINE_JV, 'Ride': RIDE_JV, 'Claw': CLAW_JV, 'Chair': CHAIR_JV, 'Weigher': WEIGHER_JV}
PY = {'family': FAMILY_PY,
      'abstract': dict(FAMILY_PY, Machine=MACHINE_ABSTRACT_PY),
      'parts': dict(FAMILY_PY, CoinBox=COINBOX_PY, Machine=MACHINE_BOX_PY, Row=ROW_PY),
      'patterns': dict(FAMILY_PY, Ledger=LEDGER_PY, Workshop=WORKSHOP_PY, Phone=PHONE_PY, Sign=SIGN_PY, Machine=MACHINE_WATCHED_PY, Claw=CLAW_ANNOUNCES_PY)}
JV = {'family': FAMILY_JV,
      'abstract': dict(FAMILY_JV, Machine=MACHINE_ABSTRACT_JV),
      'parts': dict(FAMILY_JV, CoinBox=COINBOX_JV, Machine=MACHINE_BOX_JV, Row=ROW_JV),
      'patterns': dict(FAMILY_JV, Ledger=LEDGER_JV, Workshop=WORKSHOP_JV, Watcher=WATCHER_JV, Phone=PHONE_JV, Sign=SIGN_JV, Machine=MACHINE_WATCHED_JV,
                       Claw=CLAW_ANNOUNCES_JV)}
JAVA_IMPORTS = 'import java.util.ArrayList;\n'      # for the stages 'parts' and 'patterns'
# what a Python program of each stage needs above its classes
HEAD_PY = {'alone': [], 'family': [], 'abstract': ABSTRACT_HEAD_PY + [''], 'parts': ABSTRACT_HEAD_PY + [''], 'patterns': ABSTRACT_HEAD_PY + ['']}


def _blocks(lines):
    """The members of a class as its listing separates them: the lines between two blank lines, without the header
    and without the last brace of a Java class."""
    body = lines[1:-1] if lines[-1] == '}' else lines[1:]
    out, now = [], []
    for line in body:
        if line == '':
            out.append(now)
            now = []
        else:
            now.append(line)
    return out + [now]


def _op(block):
    """The name of the operation that a block defines, or None for a block of attributes."""
    for line in block:
        found = re.match(r'    def (\w+)\(', line) or re.match(r'    public (?:[\w<>\[\]]+ )?(\w+)\(', line)
        if found:
            return found.group(1)
    return None


def _alone(parent, child, name, java):
    """A child of the stage 'family' as a class of its own: the lines of the parent that it needs are copied in, and
    every call to the parent's version becomes the parent's lines."""
    parent, child = _blocks(parent), _blocks(child)
    attrs = (parent.pop(0) + child.pop(0)) if java else None
    made_p, made_c = parent.pop(0), child.pop(0)
    body = lambda block: [l for l in block if l != '    @Override'][1:-1] if java else block[1:]
    call = lambda line: re.match(r'        super(?:\(\))?\.(\w+)\(\);?$', line)
    first = '        super(label);' if java else '        super().__init__(label)'
    assert made_c.count(first) == 1, (name, made_c)
    made = []
    for line in made_c:
        made += body(made_p) if line == first else [line]
    ops, mine = [], {_op(b): b for b in child}
    for block in parent:
        if _op(block) in mine:
            block, lines = mine.pop(_op(block)), []
            for line in block:
                if line == '    @Override':
                    continue
                found = call(line)
                lines += body(next(b for b in parent if _op(b) == found.group(1))) if found else [line]
            block = lines
        ops.append(block)
    ops += list(mine.values())
    lines = ['class ' + name + (' {' if java else ':')]
    for block in ([attrs] if java else []) + [made] + ops:
        lines += ([''] if len(lines) > 1 else []) + block
    return lines + (['}'] if java else [])


ALONE = ('Ride', 'Claw', 'Chair', 'Weigher')
PY['alone'] = {name: _alone(MACHINE_PY, FAMILY_PY[name], name, False) for name in ALONE}
JV['alone'] = {name: _alone(MACHINE_JV, FAMILY_JV[name], name, True) for name in ALONE}


def python_listing(stage, *names):
    """Several classes as one Python listing. HEAD_PY[stage] has what the stage needs above it: see python_program."""
    lines = []
    for name in names:
        lines += ([''] if lines else []) + PY[stage][name]
    return lines


def python_program(stage, names, use=()):
    """A whole Python program: what the stage needs above its classes, the classes, a blank line, the statements."""
    return HEAD_PY[stage] + python_listing(stage, *names) + ([''] + list(use) if use else [])


def java_listing(stage, *names):
    lines = []
    for name in names:
        lines += ([''] if lines else []) + JV[stage][name]
    return lines


def java_classes_of(stage, *names):
    """The classes as run_classes takes them: one text for each class."""
    return ['\n'.join(JV[stage][name]) for name in names]


if __name__ == '__main__':
    import uml_model
    from run_java import run_classes
    from run_python import run_python

    def both(stage, names, python_use, java_use, head=(), imports=''):
        """Runs the classes of a stage with the same statements in both languages and gives the lines, which must agree."""
        in_python = run_python(HEAD_PY[stage] + python_listing(stage, *[n for n in names if n in PY[stage]]) + [''] + python_use)
        in_java = run_classes(java_classes_of(stage, *names), '\n'.join(java_use), imports=imports)
        assert in_java is None or in_python == in_java, (stage, in_python, in_java)
        return in_python

    def designs(stage, names, head=()):
        python = uml_model.python_classes(HEAD_PY[stage] + python_listing(stage, *[n for n in names if n in PY[stage]]))
        java = uml_model.java_classes(java_listing(stage, *names))
        return python, java

    kinds = ['Machine', 'Ride', 'Claw', 'Chair', 'Weigher']
    use_py = ['rocket = Ride("M1", "Rasa Sayang", 60)', 'claw = Claw("M2", 8)', 'chair = Chair("M3", 5)', 'rocket.insert_coin()', 'rocket.insert_coin()',
              'claw.insert_coin()', 'print(rocket.get_coins(), rocket.get_left(), rocket.press())', 'print(claw.get_coins(), claw.press(), claw.press())',
              'print(chair.get_coins(), chair.press(), chair.get_minutes())', 'row = [rocket, claw, chair]', 'for m in row:', '    m.insert_coin()',
              'for m in row:', '    print(m.get_label(), m.get_coins(), m.press())']
    use_jv = ['Ride rocket = new Ride("M1", "Rasa Sayang", 60);', 'Claw claw = new Claw("M2", 8);', 'Chair chair = new Chair("M3", 5);', 'rocket.insertCoin();',
              'rocket.insertCoin();', 'claw.insertCoin();', 'System.out.println(rocket.getCoins() + " " + rocket.getLeft() + " " + rocket.press());',
              'System.out.println(claw.getCoins() + " " + claw.press() + " " + claw.press());',
              'System.out.println(chair.getCoins() + " " + chair.press() + " " + chair.getMinutes());', 'Machine[] row = {rocket, claw, chair};',
              'for (Machine m : row) {', '    m.insertCoin();', '}', 'for (Machine m : row) {', '    System.out.println(m.getLabel() + " " + m.getCoins() + " " + m.press());', '}']
    expected = ['2 120 Rasa Sayang', '1 slip no coin', '0 no coin 0', 'M1 3 Rasa Sayang', 'M2 2 slip', 'M3 1 kneads']
    assert both('family', kinds, use_py, use_jv) == expected
    assert both('abstract', kinds, use_py, use_jv, head=ABSTRACT_HEAD_PY) == expected, 'an abstract parent changes nothing for its children'
    weigher_py = ['w = Weigher("M4", 1)', 'w.insert_coin()', 'w.insert_coin()', 'print(w.press(), w.press(), w.press(), w.get_tickets())']
    weigher_jv = ['Weigher w = new Weigher("M4", 1);', 'w.insertCoin();', 'w.insertCoin();',
                  'System.out.println(w.press() + " " + w.press() + " " + w.press() + " " + w.getTickets());']
    assert both('family', kinds, weigher_py, weigher_jv) == ['ticket no ticket no coin 0']

    # the two languages print the same designs
    for stage, head in (('family', ()), ('abstract', ABSTRACT_HEAD_PY)):
        python, java = designs(stage, kinds, head)
        assert uml_model.differences_all(python, java) == [], (stage, uml_model.differences_all(python, java))
        assert uml_model.missing_override(java) == [], uml_model.missing_override(java)
    python, java = designs('family', kinds)
    claw = uml_model.family(java, 'Claw')
    assert claw['chain'] == ['Claw', 'Machine'] and claw['overrides'] == [['Machine', 'press']] and claw['inherits']['attrs'] == []
    assert claw['hidden']['attrs'] == [['Machine', 'label'], ['Machine', 'coins']]
    assert claw['inherits']['ops'] == [['Machine', 'insertCoin'], ['Machine', 'getLabel'], ['Machine', 'getCoins']]
    assert claw['adds'] == {'attrs': [['Claw', 'prizes'], ['Claw', 'plays']], 'ops': [['Claw', 'getPrizes']]} and claw['can_instantiate']
    ride = uml_model.family(python, 'Ride')
    assert ride['overrides'] == [['Machine', 'insertCoin'], ['Machine', 'press']] and ride['adds']['ops'] == [['Ride', 'getLeft']]
    python, java = designs('abstract', kinds, ABSTRACT_HEAD_PY)
    assert not uml_model.family(python, 'Machine')['can_instantiate'] and not uml_model.family(java, 'Machine')['can_instantiate']
    assert uml_model.family(python, 'Chair')['can_instantiate'] and uml_model.box(java[0])['ops'][2] == {'sign': '+', 'text': 'press() : String', 'static': False, 'abstract': True}

    # flat 4: the meter stays, the box is emptied, and the machines live outside the row
    parts = ['CoinBox', 'Machine', 'Ride', 'Claw', 'Row']
    parts_py = ['rocket = Ride("M1", "Rasa Sayang", 60)', 'claw = Claw("M2", 8)', 'row = Row()', 'row.add(rocket)', 'row.add(claw)', 'rocket.insert_coin()',
                'rocket.insert_coin()', 'claw.insert_coin()', 'print(row.size(), row.collect(), row.collect())', 'print(rocket.get_coins(), claw.get_coins(), claw.press())']
    parts_jv = ['Ride rocket = new Ride("M1", "Rasa Sayang", 60);', 'Claw claw = new Claw("M2", 8);', 'Row row = new Row();', 'row.add(rocket);', 'row.add(claw);',
                'rocket.insertCoin();', 'rocket.insertCoin();', 'claw.insertCoin();', 'System.out.println(row.size() + " " + row.collect() + " " + row.collect());',
                'System.out.println(rocket.getCoins() + " " + claw.getCoins() + " " + claw.press());']
    assert both('parts', parts, parts_py, parts_jv, imports=JAVA_IMPORTS) == ['2 3 0', '2 1 slip']
    # the week of flat 4: the rocket moves to another row with its box and its coins, and the claw leaves for scrap
    week_py = ['rocket = Ride("M1", "Rasa Sayang", 60)', 'claw = Claw("M2", 8)', 'row = Row()', 'other = Row()', 'row.add(rocket)', 'row.add(claw)',
               'rocket.insert_coin()', 'rocket.insert_coin()', 'claw.insert_coin()', 'row.remove(rocket)', 'other.add(rocket)',
               'print(row.size(), other.size(), row.collect(), other.collect())', 'row.remove(claw)', 'print(row.size(), row.collect(), claw.get_coins(), claw.collect())']
    week_jv = ['Ride rocket = new Ride("M1", "Rasa Sayang", 60);', 'Claw claw = new Claw("M2", 8);', 'Row row = new Row();', 'Row other = new Row();', 'row.add(rocket);',
               'row.add(claw);', 'rocket.insertCoin();', 'rocket.insertCoin();', 'claw.insertCoin();', 'row.remove(rocket);', 'other.add(rocket);',
               'System.out.println(row.size() + " " + other.size() + " " + row.collect() + " " + other.collect());', 'row.remove(claw);',
               'System.out.println(row.size() + " " + row.collect() + " " + claw.getCoins() + " " + claw.collect());']
    assert both('parts', parts, week_py, week_jv, imports=JAVA_IMPORTS) == ['1 1 1 2', '0 0 1 0'], both('parts', parts, week_py, week_jv, imports=JAVA_IMPORTS)
    python, java = designs('parts', parts)
    assert uml_model.differences_all(python, java) == [], uml_model.differences_all(python, java)
    has = [(r['from'], r['to'], r['attr'], r['many'], r['reads_as']) for r in uml_model.relations(java) if r['kind'] == 'has']
    assert has == [('Machine', 'CoinBox', 'box', False, 'composition'), ('Row', 'Machine', 'machines', True, 'aggregation')], has
    drawn = uml_model.links(java, has={('Machine', 'box'): {'kind': 'composition', 'mult': ['1', '1']}, ('Row', 'machines'): {'kind': 'aggregation', 'mult': ['1', '0..*']}})
    assert drawn == [{'kind': 'composition', 'from': 'Machine', 'to': 'CoinBox', 'mult': ['1', '1']}, {'kind': 'inherits', 'from': 'Ride', 'to': 'Machine'},
                     {'kind': 'inherits', 'from': 'Claw', 'to': 'Machine'}, {'kind': 'aggregation', 'from': 'Row', 'to': 'Machine', 'mult': ['1', '0..*']}], drawn
    assert uml_model.rows(java) == [['CoinBox', 'Machine', 'Row'], ['Ride', 'Claw']]

    # flat 5: one ledger, a workshop, a claw that tells its watchers
    patterns = ['Watcher', 'Machine', 'Ride', 'Claw', 'Chair', 'Ledger', 'Workshop', 'Phone', 'Sign']
    patterns_py = ['Ledger.get().write(3)', 'Ledger.get().write(4)', 'print(Ledger.get().get_total())', 'claw = Claw("M2", 1)', 'claw.subscribe(Phone("technician"))',
                   'claw.subscribe(Sign())', 'for i in range(3):', '    claw.insert_coin()', 'print(claw.press(), claw.press())', 'print(claw.press())',
                   'made = Workshop.build("chair", "M3")', 'made.insert_coin()', 'print(made.get_label(), made.press())']
    patterns_jv = ['Ledger.get().write(3);', 'Ledger.get().write(4);', 'System.out.println(Ledger.get().getTotal());', 'Claw claw = new Claw("M2", 1);',
                   'claw.subscribe(new Phone("technician"));', 'claw.subscribe(new Sign());', 'for (int i = 0; i < 3; i++) {', '    claw.insertCoin();', '}',
                   'System.out.println(claw.press() + " " + claw.press());', 'System.out.println(claw.press());', 'Machine made = Workshop.build("chair", "M3");',
                   'made.insertCoin();', 'System.out.println(made.getLabel() + " " + made.press());']
    assert both('patterns', patterns, patterns_py, patterns_jv, imports=JAVA_IMPORTS) == ['7', 'slip slip', 'technician: M2 empty', 'sign 1: M2 is empty', 'prize', 'M3 kneads']
    python, java = designs('patterns', patterns)
    said = uml_model.differences_all(python, java, java_only=('Watcher',))
    assert len(said) == 1 and said[0].startswith('Ledger: the operations differ'), said     # Python cannot make a constructor private
    assert [r for r in uml_model.relations(java) if r['kind'] == 'implements'] == [{'kind': 'implements', 'from': 'Phone', 'to': 'Watcher'}, {'kind': 'implements', 'from': 'Sign', 'to': 'Watcher'}]
    assert {'kind': 'uses', 'from': 'Workshop', 'to': 'Machine', 'op': 'build'} in uml_model.relations(java)
    assert uml_model.missing_override(java) == [], uml_model.missing_override(java)
    # the "before" of flat 1: four classes that share no parent do the same work, with the common lines written four times
    alone_py = [l for l in use_py[:9]] + weigher_py
    alone_jv = [l for l in use_jv[:9]] + weigher_jv
    assert both('alone', list(ALONE), alone_py, alone_jv) == expected[:3] + ['ticket no ticket no coin 0']
    python, java = designs('alone', list(ALONE))
    assert uml_model.differences_all(python, java) == [], uml_model.differences_all(python, java)
    assert all(d['parent'] is None for d in python + java) and all('super' not in l and '@Override' not in l for n in ALONE for l in PY['alone'][n] + JV['alone'][n])
    loop_py = ['rocket = Ride("M1", "Rasa Sayang", 60)', 'claw = Claw("M2", 8)', 'for m in [rocket, claw]:', '    m.insert_coin()', '    print(m.get_label(), m.press())']
    assert run_python(python_listing('alone', 'Ride', 'Claw') + [''] + loop_py) == ['M1 Rasa Sayang', 'M2 slip'], 'Python needs no parent for the loop'
    COUNTS = {'alone': (sum(len(PY['alone'][n]) for n in ALONE), sum(len(JV['alone'][n]) for n in ALONE)),
              'family': (sum(len(PY['family'][n]) for n in kinds), sum(len(JV['family'][n]) for n in kinds))}
    assert COUNTS == {'alone': (101, 148), 'family': (80, 125)}, COUNTS       # four kinds: 21 lines fewer in Python, 23 in Java
    two = {'alone': (len(PY['alone']['Ride']) + len(PY['alone']['Claw']), len(JV['alone']['Ride']) + len(JV['alone']['Claw'])),
           'family': tuple(sum(len(L['family'][n]) for n in ('Machine', 'Ride', 'Claw')) for L in (PY, JV))}
    assert two == {'alone': (52, 76), 'family': (51, 79)}, two                   # two kinds: no saving at all, so lines are not the reason
    # the later stages keep the abstract Machine, and the plain ones are still there for a listing without ABC
    for stage in ('parts', 'patterns'):
        mine = uml_model.java_class('\n'.join(JV[stage]['Machine']))
        assert mine['abstract'] and [o['name'] for o in mine['ops'] if o.get('abstract')] == ['press'], stage
        assert PY[stage]['Machine'][0] == 'class Machine(ABC):' and '    @abstractmethod' in PY[stage]['Machine']
    assert MACHINE_BOX_PLAIN_PY[0] == 'class Machine:' and '        return "nothing"' in MACHINE_WATCHED_PLAIN_PY
    assert python_program('parts', ['CoinBox'], ['print(CoinBox().count())'])[:2] == ABSTRACT_HEAD_PY + [''] and run_python(python_program('parts', ['CoinBox'], ['print(CoinBox().count())'])) == ['0']
    LINES = {stage: {n: (len(PY[stage].get(n, [])), len(JV[stage][n])) for n in JV[stage]} for stage in JV}
    assert LINES['parts']['Machine'] == (22, 28) and LINES['patterns']['Machine'] == (25, 33), (LINES['parts']['Machine'], LINES['patterns']['Machine'])
    print('the classes of floor 02 run the same in Python and in Java: the checks pass')
