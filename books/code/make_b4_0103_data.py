# Runs the printed listings of flat B4.1.3 (singly, doubly and circular linked lists) and writes what its pages print.
#
#   python3 books/code/make_b4_0103_data.py            runs Python and Java
#   python3 books/code/make_b4_0103_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b4-0103.json: the listings in both languages, the number beside each line that sets a new
# reference, the three drawings of the worked example with the count of references that are different, and the drawings
# of questions 6, 9 and 14 with the arrows that the pages print.
# The listings are kept in line_lists.py and are imported from there, so no page retypes them. The arrows of a drawing are
# read off a list that the printed code has made, so a picture cannot show a reference that the code does not set.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file, which is kept out of this repository.
import json
import pathlib
import sys

from line_lists import JV, PY, java_classes, java_make, make, python_program, reach, references
from run_java import run_classes
from run_python import run_python

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b4-0103.json'
JAVA = '--no-java' not in sys.argv
LINE, NEW, AFTER = ['Sembawang', 'Yishun', 'Khatib'], 'Canberra', 0       # the new station goes in after the first one


def both(kind, data, python_use, java_use, *extra):
    """Runs the same statements on a list that is built by hand, in both languages. Both must print the same lines."""
    build = ['line = ' + kind + '()'] + ['n%d = Node("%s")' % (i, x) for i, x in enumerate(data)]
    n = len(data)
    for i in range(n):
        if i + 1 < n or kind == 'Ring':
            build.append('n%d.next = n%d' % (i, (i + 1) % n))
        if kind == 'Doubly' and i:
            build.append('n%d.prev = n%d' % (i, i - 1))
    if data:
        build += ['line.head = n0'] + ([] if kind == 'Singly' else ['line.tail = n%d' % (n - 1)])
    in_python = run_python(python_program(kind, *extra) + build + python_use)
    if JAVA:
        in_java = run_classes(java_classes(kind, *extra), '\n'.join(java_make(kind, data) + java_use))
        assert in_python == in_java, (kind, in_python, in_java)
    return in_python


def set_by(kind, listing):
    """Runs the worked insert and gives (holder, reference, line of the listing) for each reference that a line sets, in order."""
    names, line, nodes = make(kind, LINE)
    first = python_program(kind).index('    ' + PY[listing][0]) + 1
    log = []

    def watched(node, name, value):
        row = sys._getframe(1).f_lineno - first + 1
        if name in ('next', 'prev') and 1 <= row <= len(PY[listing]):
            log.append((node.data, name, row))
        object.__setattr__(node, name, value)
    names['Node'].__setattr__ = watched
    line.insert_after(nodes[AFTER], NEW)
    return log


# ---------- the worked example: the drawing is read off the list, before and after ----------
TOP, LOW, H = 0.5, 15.6, 7
BOXES = {'head': ('start', 0, TOP, 10), 'Sembawang': ('node', 18, TOP, 21), 'Canberra': ('node', 42, LOW, 21), 'Yishun': ('node', 65, TOP, 19),
         'Khatib': ('node', 95, TOP, 19), 'tail': ('start', 121, TOP, 10), 'end': ('end', 121, TOP, 10), 'front of two': ('end', 9, LOW, 11), 'end of two': ('end', 103.5, LOW, 11)}
MID, ROOF, FLOOR = TOP + H / 2, TOP + H + 0.5, LOW - 0.5
ONE_WAY = {('head', 'Sembawang'): [[10.5, MID], [17.5, MID]], ('tail', 'Khatib'): [[120.5, MID], [114.5, MID]],
           ('Canberra', 'Yishun'): [[58.5, FLOOR], [69.5, ROOF]], ('Sembawang', 'Canberra'): [[34.5, ROOF], [45.5, FLOOR]],
           ('Sembawang', 'Yishun'): [[39.5, MID], [64.5, MID]], ('Yishun', 'Khatib'): [[84.5, MID], [94.5, MID]], ('Khatib', 'end'): [[114.5, MID], [120.5, MID]],
           ('Khatib', 'Sembawang'): [[104.5, ROOF], [104.5, LOW + H + 2.6], [24, LOW + H + 2.6], [24, ROOF]]}
UP, DOWN = MID - 1.5, MID + 1.5
TWO_WAYS = {('head', 'Sembawang'): ONE_WAY['head', 'Sembawang'], ('tail', 'Khatib'): ONE_WAY['tail', 'Khatib'],
            ('Canberra', 'Sembawang'): [[43.6, FLOOR], [31.6, ROOF]], ('Sembawang', 'Canberra'): [[37, ROOF], [49, FLOOR]],
            ('Canberra', 'Yishun'): [[61.4, FLOOR], [73.4, ROOF]], ('Yishun', 'Canberra'): [[68, ROOF], [56, FLOOR]],
            ('Sembawang', 'Yishun'): [[39.5, UP], [64.5, UP]], ('Yishun', 'Sembawang'): [[64.5, DOWN], [39.5, DOWN]],
            ('Yishun', 'Khatib'): [[84.5, UP], [94.5, UP]], ('Khatib', 'Yishun'): [[94.5, DOWN], [84.5, DOWN]],
            ('Sembawang', 'front of two'): [[20, ROOF], [16, FLOOR]], ('Khatib', 'end of two'): [[109, ROOF], [109, FLOOR]]}


def box(name, kind, x, y, w, holds=None, **more):
    return {'id': name, 'holds': holds or name, 'x': x, 'y': y, 'w': w, 'h': H, 'kind': kind, **more}


def worked(kind, listing):
    """The list after the insert, with the old references crossed out, and how many references are different."""
    names, line, nodes = make(kind, LINE)
    before = references(line, nodes)
    walk = both(kind, LINE, ['line.insert_after(n0, "Canberra")'] + (['line.walk()'] if kind != 'Ring' else []),
                ['line.insertAfter(n0, "Canberra");'] + (['line.walk();'] if kind != 'Ring' else []))
    line.insert_after(nodes[AFTER], NEW)
    nodes = reach(line)
    after = references(line, nodes)
    assert [n.data for n in nodes] == ['Sembawang', 'Canberra', 'Yishun', 'Khatib'] and walk in ([], [n.data for n in nodes])
    steps = {(holder, ref): i + 1 for i, (holder, ref, row) in enumerate(set_by(kind, listing))}
    paths, used, arrows = TWO_WAYS if kind == 'Doubly' else ONE_WAY, [], []
    for (holder, ref), node in after.items():
        name, old = ref if holder == 'list' else holder, before.get((holder, ref))
        if node is None and (ref == 'prev' and kind != 'Doubly'):
            continue                                                # a node of a list that is singly linked does not use prev
        to = node.data if node is not None else ('end' if kind == 'Singly' else 'front of two' if ref == 'prev' else 'end of two')
        arrow = {'from': name, 'to': to, 'ref': ref, 'path': paths[name, to]}
        if node is not old:
            arrow.update(strong=True, step=steps[holder, ref])
            if old is not None:
                arrows.append({'from': name, 'to': old.data, 'ref': ref, 'path': paths[name, old.data], 'old': True})
        arrows.append(arrow)
        used += [name, to]
    different = [key for key, node in after.items() if node is not before.get(key)]
    assert len(different) == len(steps) == sum('strong' in a for a in arrows), (kind, different, steps)
    boxes = [box(name, k, x, y, w, holds='None' if k == 'end' else None) for name, (k, x, y, w) in BOXES.items() if name in used]
    arrows.sort(key=lambda a: ('strong' in a, a.get('step', 0)))    # the new ones are drawn last, on top
    return {'size': [131.5, LOW + H + (3.2 if kind == 'Ring' else 0.5)], 'boxes': boxes, 'arrows': arrows, 'changed': len(different)}


drawn = {'singly': worked('Singly', 'insert_singly'), 'doubly': worked('Doubly', 'insert_doubly'), 'ring': worked('Ring', 'insert_singly')}


# ---------- the numbers beside the lines: a line gets the number of the reference that it sets ----------
def numbers(kind, listing):
    python = {str(row): i + 1 for i, (holder, ref, row) in enumerate(set_by(kind, listing))}
    java = {}
    for row, n in python.items():
        same = [i + 1 for i, line in enumerate(JV[listing]) if line.strip() == PY[listing][int(row) - 1].strip() + ';']
        assert len(same) == 1, (listing, row, same)
        java[str(same[0])] = n
    return python, java


tags = {'py': {}, 'jv': {}}
for kind, listing in (('Singly', 'insert_singly'), ('Doubly', 'insert_doubly')):
    tags['py'][listing], tags['jv'][listing] = numbers(kind, listing)

# ---------- every listing that is printed whole runs in both languages, also at the ends and on an empty list ----------
for at in range(3):
    there = [x for i, x in enumerate(LINE) for x in ([x, 'new'] if i == at else [x])]
    assert both('Singly', LINE, ['line.insert_after(n%d, "new")' % at, 'line.walk()'], ['line.insertAfter(n%d, "new");' % at, 'line.walk();']) == there
    assert both('Doubly', LINE, ['line.insert_after(n%d, "new")' % at, 'line.walk()', 'line.walk_back()'],
                ['line.insertAfter(n%d, "new");' % at, 'line.walk();', 'line.walkBack();'], 'walk_back') == there + there[::-1]
assert both('Singly', [], ['line.walk()'], ['line.walk();']) == []
for have in ([], ['a'], ['a', 'b', 'c']):
    grown = both('Ring', have, ['line.add_end("new")', 'here = line.head', 'for i in range(5):', '    print(here.data)', '    here = here.next', 'print(line.tail.data, line.tail.next is line.head)'],
                 ['line.addEnd("new");', 'Node here = line.head;', 'for (int i = 0; i < 5; i++) {', '    System.out.println(here.data);', '    here = here.next;', '}',
                  'System.out.println(line.tail.data + (line.tail.next == line.head ? " True" : " False"));'])
    assert grown == [(have + ['new'])[i % (len(have) + 1)] for i in range(5)] + ['new True'], grown
assert both('Shop', [], ['line.add_end("a")', 'line.add_end("b")', 'print(line.take_front())', 'line.add_end("c")', 'print(line.take_front())', 'print(line.take_front())', 'print(line.head, line.tail)'],
            ['line.addEnd("a");', 'line.addEnd("b");', 'System.out.println(line.takeFront());', 'line.addEnd("c");', 'System.out.println(line.takeFront());', 'System.out.println(line.takeFront());',
             'System.out.println((line.head == null ? "None" : "?") + " " + (line.tail == null ? "None" : "?"));']) == ['a', 'b', 'c', 'None None']
# the search by place is printed whole in Python only: its Java has gaps
for data, want in (('a', 1), ('c', 3), ('d', 0)):
    assert make('Singly', ['a', 'b', 'c'], 'place_of')[1].place_of(data) == want
for name in PY:
    assert max(map(len, PY[name])) <= 42 and max(map(len, JV[name])) <= 42, name     # two listings stand side by side


# ---------- the drawings of the questions: only what is printed ----------
def row_of(kind, data, boxes, size, paths):
    """A picture of a list: its boxes at their places, and an arrow for every reference that holds a node."""
    names, line, nodes = make(kind, data)
    arrows = []
    for (holder, ref), node in references(line, nodes).items():
        if node is not None:
            name = ref if holder == 'list' else holder
            arrows.append({'from': name, 'to': node.data, 'ref': ref, **({'path': paths[name, node.data]} if (name, node.data) in paths else {})})
    return {'size': size, 'boxes': boxes, 'arrows': arrows}


# question 6: the line before the day when the ring closed, and the three stations that came
old_line = ['Marina Bay', 'Bishan', 'HarbourFront']
q6 = row_of('Singly', old_line, [box('head', 'start', 0, 1, 10), box('Marina Bay', 'node', 20, 1, 30), box('Bishan', 'node', 68, 1, 22), box('HarbourFront', 'node', 110, 1, 28),
                                 box('Prince Edward Road', 'node', 17, 18, 36), box('Cantonment', 'node', 67, 18, 24), box('Keppel', 'node', 113, 18, 22)], [150, 26], {})
# question 9: five stations in the right order, with the arrows of head and tail only. The two walks are given
five = ['Kranji', 'Marsiling', 'Woodlands', 'Admiralty', 'Sembawang']
q9 = {'size': [156, 21.6], 'boxes': [box('head', 'start', 0, 7.3, 9)] + [box(x, 'node', 15 + 27 * i, 7.3, 20) for i, x in enumerate(five)] + [box('tail', 'start', 147, 7.3, 9)],
      'arrows': [{'from': 'head', 'to': five[0], 'ref': 'head'}, {'from': 'tail', 'to': five[-1], 'ref': 'tail'}]}
walks = {'next': ['Kranji', 'Marsiling', 'Admiralty', 'Sembawang'], 'prev': ['Sembawang', 'Admiralty', 'Woodlands', 'Marsiling', 'Kranji']}
# question 14: the tour of the museum before the exhibit comes
q14 = row_of('Doubly', ['11', '14', '17'], [box('head', 'start', 0, 1, 10), box('11', 'node', 20, 1, 16), box('14', 'node', 52, 1, 16), box('17', 'node', 100, 1, 16), box('tail', 'start', 130, 1, 10),
                                            box('90', 'node', 76, 16.5, 16)], [140, 24],
             {('11', '14'): [[36.5, 3], [51.5, 3]], ('14', '11'): [[51.5, 6], [36.5, 6]], ('14', '17'): [[68.5, 3], [99.5, 3]], ('17', '14'): [[99.5, 6], [68.5, 6]]})
assert [len(d['arrows']) for d in (q6, q9, q14)] == [3, 2, 6]

data = {
    'note': 'Made by code/make_b4_0103_data.py from the runs of the printed code in line_lists.py. It holds no answers. Sizes and places of the drawings are in mm.',
    'py': PY, 'jv': JV, 'tags': tags, 'worked': drawn,
    'line': {'stations': LINE, 'new': NEW},
    'q6': {'pic': q6, 'day': '12 July 2026'},
    'q7': {'tests': [['here is not None', 'here != null'], ['here is not self.tail', 'here != tail'], ['here is not self.head', 'here != head']]},
    'q9': {'pic': q9, 'walks': walks},
    'q14': {'pic': q14},
    'd5': {'nodes': 1000000, 'bytes': 8},
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print('b4-0103.json written. References that are different in the worked example: ' + ', '.join(f"{k} {d['changed']}" for k, d in drawn.items()) + '. Java ' + ('agrees.' if JAVA else 'was not run.'))
