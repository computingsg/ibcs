"""The answers to the fresh questions of flat B3.1.2 (site/fresh/b3-0102.js), worked out again from printed code.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the
order of the blanks (see tools/fresh_answers.py). The programs are run with the class that the pages print, line by
line as the question shows them. The class boxes are read off code by code/uml_model.py."""
import contextlib
import inspect
import io
import itertools
import re
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import uml_model  # noqa: E402

G = printed.gen('b3-0102')
CLASS = '\n'.join(G['py_class'])


def steps(lines):
    """Runs a program line by line with the printed class. After each line: what it printed, and the three values of every machine."""
    space, out = {}, []
    exec(CLASS, space)
    kind = space['Weigher']
    for line in lines:
        shown = io.StringIO()
        with contextlib.redirect_stdout(shown):
            exec(line, space)
        out.append({'says': shown.getvalue().rstrip('\n'), 'now': {n: (m.coins, m.tickets, m.paid) for n, m in space.items() if isinstance(m, kind)}})
    return out


def typed(said):
    """A printed text, with quotes round it or without."""
    return {'text': [said, '"' + said + '"', "'" + said + "'"]}


def calls(spec):
    lines, at = spec['py'], spec['at']
    run = steps(lines)
    weighings = [i for i, line in enumerate(lines) if '.weigh(' in line]
    assert at == weighings[-1] + 1 and lines[-1] == 'print(a.coins, a.tickets)' and list(run[-1]['now']) == ['a']
    assert any(run[i]['says'] != 'No ticket' for i in weighings), 'at least one ticket comes out'
    coins, tickets, paid = run[at - 2]['now']['a']
    return [typed(run[i]['says']) for i in weighings] + [str(paid).lower(), tickets, run[-1]['says'].split()]


def acts(spec):
    lines, names, asked = spec['py'], spec['names'], spec['asked']
    run = steps(lines)
    first = len(names)
    assert len(lines) == first + 4 and list(run[-1]['now']) == names and len(asked) == 2
    out = []
    for i in range(first, first + 4):
        changed = [n for n in names if run[i]['now'][n] != run[i - 1]['now'][n]]
        assert len(changed) <= 1 and (not changed or lines[i].replace('print(', '').startswith(changed[0] + '.')), 'a call changes the object before the dot, or none'
        out.append(changed[0] if changed else spec['none'])
    for n in asked:
        coins, tickets, paid = run[-1]['now'][n]
        out += [coins, tickets, str(paid).lower()]
    return out


# ----------------------------------------------------------------------------- Q4: a box drawn in a hurry
# Two classes that the pages do not print. Their boxes are read off this code. fresh_java_b3_0102.py (private) compiles it
STAPLER = """
class Stapler {
    int staples = 100;
    boolean jammed = false;
    String room;

    Stapler(String room) {
        this.room = room;
    }

    boolean staple(int sheets) {
        if (jammed || staples == 0) {
            return false;
        }
        staples--;
        jammed = sheets > 20;
        return !jammed;
    }

    void clearJam() {
        jammed = false;
    }
}
"""
TABLE = """
class TennisTable {
    int number;
    boolean free = true;
    String group = "";

    TennisTable(int number) {
        this.number = number;
    }

    boolean book(String group, int minutes) {
        if (!free || minutes > 60) {
            return false;
        }
        this.group = group;
        free = false;
        return true;
    }

    void leave() {
        free = true;
        group = "";
    }
}
"""


def right_lines(name):
    """The lines of a box as its code gives them, each with its part ('attrs' or 'ops') and its design."""
    if name == 'signs':                                    # the factory's design: the pages print its box, and it has no code
        drawn = G['signs']
        keep = ('coins', 'tickets', 'paid', 'Weigher', 'getCoins', 'printTicket')
        return drawn['name'], [(part, uml_model.line(m)) for part in ('attrs', 'ops') for m in drawn[part] if m['text'].replace('(', ' ').split()[0] in keep]
    design = uml_model.java_class({'weigher': '\n'.join(G['jv_class']), 'stapler': STAPLER, 'table': TABLE}[name])
    box = uml_model.box(design)
    if name == 'weigher':
        assert box == G['box']
    return design['name'], [(part, uml_model.line(m)) for part in ('attrs', 'ops') for m in box[part]]


TYPES = ('int', 'boolean', 'String', 'void')
WRONG = {'value': 'a value where the type belongs', 'order': 'the type before the name', 'ctor': 'a type after the constructor',
         'nobr': 'no brackets after the name', 'notype': 'no type after the brackets', 'attbr': 'brackets after an attribute'}
# what a member is for, in the words of the question, and how it starts in its box
MEANS = {'the coins that a machine has taken': 'coins', 'the tickets that are left on the roll': 'tickets', 'whether a coin is waiting': 'paid',
         'a new machine, which is told the tickets on its roll': 'Weigher', 'a coin goes in, and nothing comes back': 'insertCoin',
         'something of so many grams is weighed, and the words of the ticket come back': 'weigh', 'it gives back the number of coins': 'getCoins',
         'it prints the words that it is handed, and nothing comes back': 'printTicket',
         'the staples that are left': 'staples', 'whether it is jammed': 'jammed', 'the name of the classroom where it belongs': 'room',
         'a new stapler, which is told the name of its classroom': 'Stapler', 'so many sheets go in, and it says whether they hold together': 'staple',
         'the jam is taken out, and nothing comes back': 'clearJam',
         'the number painted on the table': 'number', 'whether nobody plays there now': 'free', 'the name of the group that plays there': 'group',
         'a new table, which is told its number': 'TennisTable', 'a group, given by its name, asks for so many minutes, and the table says whether it gets them': 'book',
         'the group goes home, and nothing comes back': 'leave'}


def name_of(text):
    """The name in a line of a box, also where the line is wrong."""
    words = text[2:].replace('(', ' ( ').replace(':', ' : ').replace('=', ' = ').split()
    return words[1] if words[0] in TYPES else words[0]


def fault(part, drawn, right, cls):
    """What is wrong with a drawn line, found by setting it against the line that its class gives."""
    if drawn == right:
        return 'nothing is wrong'
    head, body, wanted = drawn[:2], drawn[2:], right[2:]
    assert head == right[:2], 'the signs are right'
    name = name_of(right)
    if part == 'attrs':
        type_ = wanted.split(' : ')[1]
        if body == f'{type_} {name}':
            return WRONG['order']
        if body == f'{name}() : {type_}':
            return WRONG['attbr']
        value = body.removeprefix(f'{name} = ')
        assert value != body and {'int': value.isdigit(), 'boolean': value in ('true', 'false'), 'String': value[:1] == value[-1:] == '"'}[type_], drawn
        return WRONG['value']
    brackets = wanted[len(name):wanted.index(')') + 1]
    type_ = wanted[wanted.index(')') + 1:].removeprefix(' : ')
    turned = '(' + ', '.join(' '.join(reversed(x.split(' : '))) for x in brackets[1:-1].split(', ') if x) + ')'
    if name == cls:
        assert type_ == ''
        if body in (wanted + ' : void', wanted + ' : ' + cls):
            return WRONG['ctor']
        assert body == name + turned and turned != '()', drawn
        return WRONG['order']
    if body == f'{name} : {type_}':
        return WRONG['nobr']
    if body == name + brackets:
        return WRONG['notype']
    assert body == f'{type_} {name}{brackets}' or (brackets != '()' and body == f'{name}{turned} : {type_}'), drawn
    return WRONG['order']


def line_of_a_box(text):
    return {'text': [text[0] + ' ' + text[2:]], 'code': True}


def wrong(spec):
    cls, right = right_lines(spec['box'])
    assert len(right) == len(spec['lines']) == 6 and [name_of(d) for d in spec['lines']] == [name_of(r) for _, r in right]
    found = [fault(part, drawn, line, cls) for (part, line), drawn in zip(right, spec['lines'])]
    faults = [f for f in found if f != 'nothing is wrong']
    assert 2 <= len(faults) <= 4 and len(set(faults)) == len(faults), 'two to four mistakes, each of another kind'
    asked = [line for _, line in right if name_of(line) == MEANS[spec['means']]]
    assert len(asked) == 1
    return found + [line_of_a_box(asked[0])]


# ----------------------------------------------------------------------------- Q6: from the box to a header, and back
PYTHON = {'int': int, 'String': str, 'boolean': bool, 'void': None}


def parts_of(line):
    """A line of a box about a method, in three parts: its name, what goes in, what comes back."""
    name, rest = line[2:].split('(')
    inside, back = rest.split(') : ')
    return name, [tuple(x.split(' : ')) for x in inside.split(', ') if x], back


def java_headers(line):
    """Each way to write the Java header of a line, read back from a class that has it."""
    name, goes_in, back = parts_of(line)
    out = []
    for word in ('', 'public '):
        head = f"{word}{back} {name}({', '.join(f'{t} {n}' for n, t in goes_in)})"
        assert line_of_java(head + ' {') == line, head
        out += [head + ' {', head, head + ' {}']
    return out


def line_of_java(header):
    design = uml_model.java_class('class Thing {\n    ' + header + '\n    }\n}')
    assert len(design['ops']) == 1
    return uml_model.line(uml_model.box(design)['ops'][0])


def python_headers(line):
    """Each way to write the Python header of a line: with the name as Python writes it, or as the box prints it. Each one
    is run, and the method says what it takes."""
    name, goes_in, back = parts_of(line)
    out = []
    for spelled, hints, told in itertools.product(dict.fromkeys((re.sub('[A-Z]', lambda m: '_' + m.group().lower(), name), name)), (False, True) if goes_in else (False,), (False, True)):
        assert uml_model.camel(spelled) == name
        inside = ['self'] + [n + (': ' + PYTHON[t].__name__ if hints else '') for n, t in goes_in]
        head = f"def {spelled}({', '.join(inside)})" + (f" -> {PYTHON[back].__name__ if PYTHON[back] else 'None'}" if told else '')
        space = {}
        exec(f'class Thing:\n    {head}:\n        pass', space)
        takes = inspect.signature(getattr(space['Thing'], spelled))
        assert list(takes.parameters) == ['self'] + [n for n, _ in goes_in]
        if hints:
            assert [x.annotation for x in list(takes.parameters.values())[1:]] == [PYTHON[t] for _, t in goes_in]
        if told:
            assert takes.return_annotation == PYTHON[back]
        out += [head + ':', head]
    return out


GOES_IN = {'it needs nothing from its caller': [], 'it takes a whole number': ['int'], 'it takes some text': ['String'],
           'it takes two whole numbers': ['int', 'int'], 'it takes some text and a whole number': ['String', 'int']}
COMES_BACK = {'it gives back a whole number': 'int', 'it gives back some text': 'String', 'it gives back true or false': 'boolean', 'it gives nothing back': 'void'}
# what a method does inside. No line of a box says any of this
INSIDE = {'ticketsLeft': 'it leaves the roll as it is', 'lastWeight': 'it gives 0 before the first weighing', 'setNote': 'it cuts a long text short', 'canWeigh': 'it refuses more than 150 kg',
          'greeting': 'it knows four languages', 'isOpen': 'it is false from 10 at night', 'priceFor': 'it asks more for a heavy thing', 'heavier': 'it gives 0 for two equal weights',
          'showText': 'it shows the text in red', 'sameWeight': 'it lets a difference of 50 g pass', 'printAgain': 'it writes COPY on the ticket', 'lockUp': 'it also switches the light off',
          'setShop': 'it prints the name in capitals', 'takeOut': 'it refuses to give more than it has', 'needsPaper': 'it is true below 10 tickets'}


def typed_lines(spec):
    lines = spec['lines']
    assert len(lines) == 2 and len({parts_of(x)[2] for x in lines}) == 2, 'two headers that give back different types'
    about = [x for x in lines if parts_of(x)[0] == spec['about']]
    assert len(about) == 1 and len(set(spec['says'])) == 2
    name, goes_in, back = parts_of(about[0])
    who = []
    for say in spec['says']:
        if say in GOES_IN or say in COMES_BACK:
            assert GOES_IN.get(say) == [t for _, t in goes_in] or COMES_BACK.get(say) == back, 'what the page says about the method is true'
            who.append('the box')
        else:
            assert say == INSIDE[name]
            who.append('only the code')
    assert 'the box' in who
    return [{'text': python_headers(x) + java_headers(x), 'code': True} for x in lines] + [line_of_a_box(line_of_java(spec['header']))] + who


# ----------------------------------------------------------------------------- Q9: from Python to the box
NAMED = {int: 'int', str: 'String', bool: 'boolean', type(None): 'void'}
TRIED = {int: 60, str: 'noon'}          # a value of each type that a parameter may have


def types_of(code):
    """The types that a Python class needs, found by running it. A parameter gets a number and then a text: only one
    way of handing them out may run through every method. Gives back the types by name, and what each method gives back."""
    text = '\n'.join(code)
    design = uml_model.python_class(text)
    ctor, *methods = design['ops']
    names = re.findall(r'^    def (\w+)\(', text, re.M)
    assert ctor['ctor'] and len(ctor['params']) == 1 and names[0] == '__init__' and [uml_model.camel(n) for n in names[1:]] == [m['name'] for m in methods]
    space, fits = {}, []
    exec(text, space)
    places = [('ctor', 0)] + [(m['name'], i) for m in methods for i in range(len(m['params']))]
    for kinds in itertools.product(TRIED, repeat=len(places)):
        given = dict(zip(places, kinds))
        try:
            back, kept = {}, set()
            for m, name in zip(methods, names[1:]):
                thing = space[design['name']](TRIED[given['ctor', 0]])
                before = [type(getattr(thing, k)) for k in vars(thing)]
                result = getattr(thing, name)(*[TRIED[given[m['name'], i]] for i in range(len(m['params']))])
                assert [type(getattr(thing, k)) for k in vars(thing)] == before, 'an attribute keeps its type'
                back[m['name']] = NAMED[type(result)]
                kept.add(tuple((uml_model.camel(k), NAMED[t]) for k, t in zip(vars(thing), before)))
            fits.append((given, back, kept))
        except TypeError:
            continue
    assert len(fits) == 1 and len(fits[0][2]) == 1, 'the lines of the code settle every type'
    given, back, kept = fits[0]
    attrs = [f'+ {name} : {kind}' for name, kind in kept.pop()]
    inside = lambda m, key: ', '.join(f'{p[0]} : {NAMED[given[key, i]]}' for i, p in enumerate(m['params']))
    ops = [f"+ {design['name']}({inside(ctor, 'ctor')})"] + [f"+ {m['name']}({inside(m, m['name'])}) : {back[m['name']]}" for m in methods]
    starts = [line.split(' = ')[1] for line in code[2:4]]
    return attrs, ops, dict(zip(names, ops)), starts


def box(spec):
    attrs, ops, by_name, starts = types_of(spec['code'])
    lines = {f'a{i + 1}': x for i, x in enumerate(attrs)} | {f'o{i + 1}': x for i, x in enumerate(ops)}
    assert len(spec['hide']) == 3 and spec['open'] == {k: v for k, v in lines.items() if k not in spec['hide']}, 'the lines that the page shows are right'
    assert any(lines[k].count(' : ') > 1 for k in spec['hide'] if k > 'o1'), 'one of the missing methods takes something'
    out = []
    for key in spec['hide']:
        forms = [lines[key]]
        if key == 'a2':                                     # a first value that the code gives may stand behind the type
            value = starts[1]
            forms.append(forms[0] + ' = ' + {'True': 'true', 'False': 'false'}.get(value, value))
        out.append({'text': forms, 'code': True})
    return out + [{'text': java_headers(by_name[spec['java']]), 'code': True}]


# ----------------------------------------------------------------------------- Q5: the same members, other signs
def lets(sign, stands):
    """Does a sign let code in that stands in this class, in a class built on it, or elsewhere? fresh_java_b3_0102.py
    (private) has the Java compiler settle all nine cases, with the three classes in three packages."""
    return {'+': True, '#': stands != 'elsewhere', '-': stands == 'here'}[sign]


# new members: the code that stands furthest away and still needs them
FURTHEST = {
    '`showPrice`: the app of the shop calls it': 'elsewhere', '`lastTicket`: any program may ask for it': 'elsewhere',
    "`switchOff`: the caretaker's program calls it at night": 'elsewhere', "`printTotal`: the owner's program calls it once a month": 'elsewhere',
    '`volume`: `LoudWeigher` sets it too, and no program may': 'built on it', '`warmUp`: this class and the classes built on it call it, and no others': 'built on it',
    '`paperLeft`: `LoudWeigher` reads it too, and a program must not': 'built on it', "`beep`: `LoudWeigher` calls it too, and the owner's program must not": 'built on it',
    '`roundOff`: `weigh` calls it, and no other class may': 'here', '`secretCode`: only the methods of `Weigher` may read it': 'here',
    '`motorSteps`: no code outside `Weigher` may touch it, `LoudWeigher` included': 'here', '`jams`: only `weigh` uses it, and all other classes must not': 'here'}


def signs(spec):
    book = G['signs']                                      # the printed design of next year's machine: the members are the same
    assert [x[2:] for x in spec['lines']] == [m['text'] for part in ('attrs', 'ops') for m in book[part]]
    sign = {re.match(r'\w+', x[2:]).group(): x[0] for x in spec['lines']}
    assert sign['Weigher'] == sign['insertCoin'] == sign['weigh'] == '+' and set(sign.values()) == {'+', '#', '-'}
    assert len(spec['uses']) == 4 == len(set(spec['uses'])) and len(set(spec['needs'])) == 2
    out = []
    for use in spec['uses']:
        quoted = re.findall(r'`(\w+)', use)
        if use.startswith("the owner's program"):
            stands, member = 'elsewhere', quoted[0]
        elif use.startswith('a method of `LoudWeigher`'):
            stands, member = 'built on it', quoted[1]
        else:                                              # a method of the box, or 'a new method of `Weigher`'
            assert quoted[0] in ('insertCoin', 'weigh') or use.startswith('a new method of `Weigher`')
            stands, member = 'here', quoted[1]
        assert member in sign and (' calls ' in use) == (member in ('getCoins', 'printTicket')), use
        out.append('allowed' if lets(sign[member], stands) else 'not allowed')
    assert len(set(out)) == 2
    for need in spec['needs']:                             # the strictest sign that lets that code in
        strict = next(x for x in '-#+' if lets(x, FURTHEST[need]))
        out.append(strict.replace('-', '−'))
    return out


# ----------------------------------------------------------------------------- Q10: where a value lives
# class: another attribute, the value, and the method that needs it with its body when it is told nothing more
LIVES = {
    'Stapler': ('int staples', 'int limit', 'boolean staple', ['int sheets'], 'return sheets <= {};'),
    'TennisTable': ('boolean free', 'int minutes', 'boolean book', ['String group'], 'return free && {} > 0;'),
    'Weigher': ('int tickets', 'int price', 'String weigh', ['int grams'], 'return grams + " g for " + {};'),
    'Pump': ('int presses', 'int dose', 'void press', [], 'presses -= {};'),
    'Metronome': ('boolean on', 'int beats', 'void start', [], 'on = {} > 0;'),
    'BookDrop': ('int books', 'String language', 'String thank', [], 'return "Thanks in " + {};'),
    'RiceBin': ('int cups', 'int low', 'boolean isLow', [], 'return cups < {};')}


def designs_of(cls):
    """The Java of the three designs of a class. The value is handed in (A), kept by each object (B) or shared (C)."""
    rest, value, method, takes, body = LIVES[cls]
    name = value.split()[1]
    head = lambda more: f"    {method}({', '.join(takes + more)}) {{\n        {body.format(name)}\n    }}\n}}\n"
    return [f'class {cls} {{\n    {rest};\n\n    {cls}() {{\n    }}\n\n' + head([value]),
            f'class {cls} {{\n    {rest};\n    {value};\n\n    {cls}({value}) {{\n        this.{name} = {name};\n    }}\n\n' + head([]),
            f'class {cls} {{\n    {rest};\n    static {value};\n\n    {cls}() {{\n    }}\n\n' + head([])]


# what each need says about the value: new at every call (A), kept by each object (B), or one for all (C)
NEW, OWN, ONE = 'ABC'
SAYS = {
    'one stapler, and its limit changes with the paper from push to push': NEW, 'every teacher who borrows the stapler brings another limit': NEW,
    'the small stapler stops at 10 sheets, and the big one beside it at 60': OWN, 'each stapler gets a limit on the day it is bought, and keeps it': OWN,
    'one line of code lowers the limit of every stapler in the school': ONE, 'no two staplers may ever have different limits': ONE,
    'at one table, the first group gets 30 minutes and the next one 45': NEW, 'every group says how long it wants to play': NEW,
    'the table at the door gives 30 minutes, and the one at the back 60': OWN, 'each table is set up with a time of its own, which stays': OWN,
    'before a contest, one line of code makes the bookings of every table shorter': ONE, 'no two tables may ever give different times': ONE,
    'at one machine, this customer pays 1 coin and the next one 2': NEW, 'the stallholder types a price in for every customer': NEW,
    'the machine at the market asks 1 coin, and the one at the harbour 3': OWN, 'each machine gets a price when it is set up, and keeps it': OWN,
    'from Monday, one line of code sets a new price on every machine': ONE, 'no two machines may ever ask different prices': ONE,
    'at one pump, a child gets less than the adult who comes next': NEW, 'every user chooses how much comes out': NEW,
    'the pump in the kitchen gives 2 ml, and the one in the clinic 4 ml': OWN, 'each pump is set once, when it is hung up, and keeps its dose': OWN,
    'one line of code changes the dose of every pump': ONE, 'no two pumps may ever give different doses': ONE,
    'one metronome, slow for this piece of music and fast for the next': NEW, 'the teacher names a speed at every start': NEW,
    'the metronome at home stays at 60, and the one at school at 90': OWN, 'each pupil gets a metronome that is set to a speed of its own': OWN,
    'one line of code sets a new speed on every metronome of the band': ONE, 'no two metronomes of the band may ever differ in speed': ONE,
    'at one drop, the thanks come in Tamil now and in Malay a minute later': NEW, 'every reader presses a flag first, and the next reader may press another': NEW,
    'the drop at one library speaks Mandarin, and the drop at the next Tamil': OWN, 'each drop gets a language when it is built in, and keeps it': OWN,
    'for one week, one line of code makes every drop speak Malay': ONE, 'no two drops may ever speak different languages': ONE,
    'before a party the cook asks with a higher number, for that once': NEW, 'the same bin is asked twice in a row, with 4 cups and then with 10': NEW,
    'the bin of a big family warns at 12 cups, and the one of a couple at 4': OWN, 'each bin is set for its family when it is bought, and stays so': OWN,
    'one line of code moves the warning of every bin': ONE, 'no two bins may ever warn at different numbers': ONE}


def lives(spec):
    missing = []
    assert len(spec['boxes']) == 3 and len(set(spec['needs'])) == 4
    for source, shown in zip(designs_of(spec['cls']), spec['boxes']):
        drawn = uml_model.box(uml_model.java_class(source))
        lines = [[uml_model.line(m), m['static']] for part in ('attrs', 'ops') for m in drawn[part]]
        assert len(lines) == len(shown)
        for right, said in zip(lines, shown):
            assert said is None or said == right, 'the lines that the page shows are right'
            if said is None:
                missing.append(right[0])
    assert len(missing) == 1 and f"{spec['value']} : " in missing[0]
    forms = [missing[0]]
    inside = missing[0][missing[0].index('(') + 1:missing[0].index(')')].split(', ')
    if len(inside) == 2:                                   # the two things in the brackets may change places
        forms.append(missing[0].replace(', '.join(inside), ', '.join(reversed(inside))))
    return [{'text': forms, 'code': True}] + [SAYS[x] for x in spec['needs']]


KINDS = {'B3.1.2/calls': calls, 'B3.1.2/acts': acts, 'B3.1.2/wrong': wrong, 'B3.1.2/typed': typed_lines, 'B3.1.2/box': box, 'B3.1.2/signs': signs, 'B3.1.2/lives': lives}
