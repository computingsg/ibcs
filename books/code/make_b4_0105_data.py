# Runs the printed listings of flat B4.1.5 (sets) and writes what its pages print.
#
#   python3 books/code/make_b4_0105_data.py            runs Python and Java
#   python3 books/code/make_b4_0105_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b4-0105.json: the two methods of the worked example in both languages, with the numbers of
# the three steps beside their lines; the listings of the questions; the worked example as two circles; and the sets that
# the questions give. The listings are kept in photo_sets.py and PhotoSets.java and are cut out of them here, so no page
# retypes them. The two printed methods run on every pair of sets that five items can make, in both languages, and must
# give what the languages' own operations give.
# Answers to the questions are not written to that file, and this file does not state them. They are worked out and
# checked by a separate file that is kept out of this repository.
import contextlib
import io
import itertools
import json
import pathlib
import sys
import textwrap

import photo_sets
from run_java import run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b4-0105.json'
JAVA = '--no-java' not in sys.argv


def cut(name, comment, what):
    """The printed lines of a program: what stands between '# printed: what' and the next '# end'."""
    rows = (here / name).read_text(encoding='utf-8').split('\n')
    start = rows.index(next(r for r in rows if r.strip() == f'{comment} printed: {what}'))
    end = next(i for i in range(start, len(rows)) if rows[i].strip() == f'{comment} end')
    return textwrap.dedent('\n'.join(rows[start + 1:end])).split('\n')


def line_with(lines, mark):
    """The number of the one line of a listing that holds a mark, counted from 1, as text."""
    found = [i + 1 for i, row in enumerate(lines) if mark in row]
    assert len(found) == 1, (mark, found)
    return str(found[0])


WHAT = ('intersection', 'is_subset', 'free space', 'sent', 'gap', 'help desk')
L = {what: {'py': cut('photo_sets.py', '#', what), 'jv': cut('PhotoSets.java', '//', what)} for what in WHAT}
# the three steps: 1 walk through a set, 2 look an item up, 3 add it
STEPS = {'intersection': {'py': ('for item', 'if item', 'result.add'), 'jv': ('for (int item', 'contains', 'result.add')},
         'is_subset': {'py': ('for item', 'if item'), 'jv': ('for (int item', 'contains')}}
for what, both in STEPS.items():
    for code, marks in both.items():
        L[what]['tags_' + code] = {line_with(L[what][code], mark): i + 1 for i, mark in enumerate(marks)}
assert all(len(row) <= 42 for what in WHAT for code in ('py', 'jv') for row in L[what][code]), 'no printed line is longer than 42 letters'


def subsets(items):
    return [set(some) for n in range(len(items) + 1) for some in itertools.combinations(items, n)]


# ---------- the two printed methods on every pair of sets with up to five items ----------
room = {}
exec('\n'.join(L['intersection']['py'] + [''] + L['is_subset']['py']), room)
PAIRS = [(a, b) for a in subsets(range(5)) for b in subsets(range(5))]
lines = []
for a, b in PAIRS:
    before = set(a), set(b)
    both, inside = room['intersection'](a, b), room['is_subset'](a, b)
    assert both == a & b and inside == (a <= b) == (not a - b) and (a, b) == before, 'the methods do what the languages do, and leave their sets as they are'
    lines.append(f'{sorted(both)} {str(inside).lower()}')
if JAVA:
    main = '''
    for (int i = 0; i < 32; i++) {
        for (int j = 0; j < 32; j++) {
            Set<Integer> a = made(i);
            Set<Integer> b = made(j);
            System.out.println(i + " " + j + " " + new TreeSet<>(intersection(a, b)) + " " + isSubset(a, b));
            if (!a.equals(made(i)) || !b.equals(made(j)) || isSubset(a, b) != b.containsAll(a)) { System.out.println("no"); }
        }
    }'''
    made = 'static Set<Integer> made(int bits) {\n    Set<Integer> s = new HashSet<>();\n    for (int k = 0; k < 5; k++) { if ((bits >> k) % 2 == 1) { s.add(k); } }\n    return s;\n}'
    in_java = run_java(['\n'.join(L['intersection']['jv']), '\n'.join(L['is_subset']['jv']), made], main, imports='import java.util.*;\n')
    bits = lambda s: sum(1 << k for k in s)
    assert sorted(in_java) == sorted(f'{bits(a)} {bits(b)} {line}' for (a, b), line in zip(PAIRS, lines)), 'Python and Java give the same lines'

# ---------- the worked example: a phone and its back-up ----------
PHONE, BACKUP = {12, 25, 31, 47, 58, 63}, {25, 47, 63, 70, 84}
worked = {'names': ['phone', 'backup'], 'first': sorted(PHONE - BACKUP), 'both': sorted(PHONE & BACKUP), 'second': sorted(BACKUP - PHONE)}
assert worked['both'] == sorted(room['intersection'](PHONE, BACKUP)) and not room['is_subset'](PHONE, BACKUP)
assert len(PHONE | BACKUP) == len(worked['first'] + worked['both'] + worked['second']) == 8, 'three parts, and no photo in two of them'

# ---------- what the questions give ----------
Q1 = {'backup': [14, 29, 36, 52, 71], 'a': [22, 36, 52, 65, 80], 'b': [22, 36, 52, 71, 80], 'photo_a': 65, 'photo_b': 71}
assert sorted(set(Q1['a']) ^ set(Q1['b'])) == [Q1['photo_a'], Q1['photo_b']], 'the two phones differ in one photo'
assert len([p for p in subsets(sorted(set(Q1['a']) | set(Q1['b']) | set(Q1['backup']))) if p - set(Q1['backup']) == set(Q1['backup']) - p]) == 1, 'one phone fits part (e)'

Q2 = {'phone': [21, 34, 46, 59, 68, 75], 'backup': [34, 59, 83, 90]}
with contextlib.redirect_stdout(io.StringIO()) as said:
    left = photo_sets.free_space(set(Q2['phone']), set(Q2['backup']))
assert said.getvalue().endswith(' photos deleted\n') and not left, 'the program with the changed line runs'

with contextlib.redirect_stdout(io.StringIO()) as said:
    photo_sets.sent_photos()
SENT = said.getvalue().strip().split('\n')
assert len(SENT) == 3, 'question 3 prints three lines'

Q5 = {'backup': [41, 53, 88, 97], 'rows': [[41, 76, 53, 88], [97, 41, 53], [53, 88, 97, 41], []]}

Q6 = {'both': [45, 61], 'only': [19, 82], 'all': [19, 30, 45, 61, 74, 82], 'circles': {'names': ['phone', 'backup'], 'ask': {'first': 3, 'both': 3, 'second': 3}}}
fits = [(p, b) for p in subsets(Q6['all']) for b in subsets(Q6['all']) if p & b == set(Q6['both']) and p - b == set(Q6['only']) and p | b == set(Q6['all'])]
assert len(fits) == 1, 'one pair of sets fits question 6'

GROUPS = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−']
Q8 = {'block': ['black', 'brown', 'ginger', 'grey', 'spotted', 'striped', 'white'], 'morning': ['black', 'ginger', 'striped', 'white'], 'evening': ['ginger', 'grey', 'white']}
assert set(Q8['morning']) | set(Q8['evening']) < set(Q8['block'])

Q9 = {'early': ['English', 'Malay', 'Punjabi', 'Tamil'], 'late': ['English', 'Malay', 'Mandarin']}
with contextlib.redirect_stdout(io.StringIO()) as said:
    photo_sets.help_desk(set(Q9['early']), set(Q9['late']))
assert len(said.getvalue().split()) == 2
if JAVA:
    sets = lambda items, kind: f'new HashSet<>(Arrays.asList({", ".join(json.dumps(x) for x in items)}))'
    ran = run_java(['static void sent() {\n' + '\n'.join(L['sent']['jv']) + '\n}'],
                   f'Set<Integer> phone = {sets(Q2["phone"], int)};\nSet<Integer> backup = {sets(Q2["backup"], int)};\n' + '\n'.join(L['free space']['jv']) + '\nSystem.out.println(phone.size());\nsent();\n'
                   f'Set<String> early = {sets(Q9["early"], str)};\nSet<String> late = {sets(Q9["late"], str)};\n' + '\n'.join(L['help desk']['jv']), imports='import java.util.*;\n')
    assert len(ran) == 7 and ran[0].endswith(' photos deleted') and ran[1] == '0' and ran[2:5] == [x.replace('False', 'false').replace('True', 'true') for x in SENT], 'the Java of questions 2, 3 and 9 runs'

Q11 = {'checked_in': [101, 104, 107, 112, 115, 118, 120], 'has_bag': [104, 107, 115, 120], 'boarded': [101, 104, 112, 115], 'seats': 400}
assert set(Q11['has_bag']) <= set(Q11['checked_in']) and set(Q11['boarded']) <= set(Q11['checked_in']), 'only who has checked in has a bag in the hold or is on board'

data = {
    'note': 'Made by code/make_b4_0105_data.py, which runs the printed code. Do not edit by hand. Answers are not in this file.',
    'listings': {what.replace(' ', '_'): L[what] for what in WHAT},
    'worked': worked,
    'phone': sorted(PHONE), 'backup': sorted(BACKUP), 'union': sorted(PHONE | BACKUP),
    'signs': {'both': {'fill': ['both'], 'small': True}, 'difference': {'fill': ['first'], 'small': True},
              'union': {'fill': ['first', 'both', 'second'], 'small': True}, 'subset': {'fill': ['both'], 'inside': True, 'small': True}},
    'guess': {'phone': 300, 'backup': 500},
    'q1': Q1, 'q2': Q2, 'q5': Q5, 'q6': Q6, 'q7': {'groups': GROUPS, 'examples': ['A−', 'B+'], 'patient': 'A+'}, 'q8': Q8, 'q9': Q9, 'q11': Q11,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f"wrote {out_file.name}: {len(WHAT)} listings, two methods run on {len(PAIRS):,} pairs of sets in {'Python and Java' if JAVA else 'Python'}, "
      f"{len(PHONE | BACKUP)} photos in two circles, and the sets of nine questions.")
