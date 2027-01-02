# Checks what unit A2.1.1 prints against the model in four_ways.py, and writes it to books/typeset/gen/a2-0101.json.
#
#   python3 books/code/make_a2_0101_data.py
#
# Only what is printed on the pages goes into that file: the two pictures, the cases of the questions and the prices.
# Answers to the questions are not made here. They are checked by a separate file that is kept out of this repository.
import json, pathlib
from club import BLOCKS, MEMBERS, TABLE_BLOCK, member, parts
from four_ways import NETWORKS, answers, evening, kind, network, over_land, readers, sender_on_the_outside, suspects

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a2-0101.json'

# ---- the worked example: four notes on one evening
CLUB, POST = 'the club', 'a provider'
TO = member('17-45')
assert parts(TO[0])[0] in BLOCKS and TABLE_BLOCK in BLOCKS and TO[2] == 'Third Umbrella'
hand = [dict(one=True, owner='you')]
helpers = [dict(owner=CLUB)]
post = [{'owner': POST, 'from': 'your table'}]
assert [kind(w[0]) for w in (hand, helpers, post)] == ['PAN', 'LAN', 'WAN']
assert readers(post) and not readers(post, lock=(0, 0))             # the pouch goes the same way, and only the lock is new
ways = dict(
    nodes=dict(
        N=dict(at=[14, 8], kind='helper', name='a player beside you'),
        B=dict(at=[14, 31], kind='block', name='a player in Blk 17', **{'in': '17'}),
        T=dict(at=[58, 19.5], kind='table', name='your table'),
        E=dict(at=[108, 8], kind='envelope', name='in an envelope'),
        P=dict(at=[108, 31.5], kind='pouch', name='in a locked pouch'),
        J=dict(at=[156, 19.5], kind='helper', name='a player in Japan')),
    links=[dict(a='T', b='N', mark='1'), dict(a='T', b='B', mark='2'), dict(a='T', b='E', mark='3'), dict(a='E', b='J'),
           dict(a='T', b='P', kind='tunnel', mark='4'), dict(a='P', b='J', kind='tunnel')],
    zones=[dict(around=['B', 'N', 'T'], name='The club: your own helpers', kind='own', side='bottom'),
           dict(around=['E', 'P'], name='The post: somebody else’s way', kind='other', side='bottom')])

# ---- question 1: one wish in five parts. How far it goes is counted over the globe
SINGAPORE, TOKYO = (1.35, 103.82), (35.68, 139.69)
far = over_land(SINGAPORE, TOKYO)
assert 5000 < far < 5500                                            # the picture says: 5,000 km away
PARTS = [dict(what='your headset and your phone', one=True, owner='you'), dict(what='the Wi-Fi of the club’s room', owner=CLUB), dict(what='over the sea', owner=POST),
         dict(what='the Wi-Fi of a home', owner='the family in Japan'), dict(what='the player’s phone and earbuds', one=True, owner='the player in Japan')]
assert len({kind(p) for p in PARTS}) == 3 and len({p['owner'] for p in PARTS}) == 5
step = 24
wish = dict(
    nodes=dict(
        H=dict(at=[0, 0], kind='ear', name='headset'), F=dict(at=[step, 0], kind='phone', name='phone'),
        W=dict(at=[2 * step, 0], kind='ap', name='Wi-Fi'), C=dict(at=[3 * step, 0], kind='cloud', name='the internet'),
        V=dict(at=[4 * step, 0], kind='ap', name='Wi-Fi'), G=dict(at=[5 * step, 0], kind='phone', name='phone'),
        E=dict(at=[6 * step, 0], kind='ear', name='earbuds')),
    links=[dict(a='H', b='F', kind='radio', mark='1'), dict(a='F', b='W', kind='radio', mark='2'), dict(a='W', b='C', mark='3'), dict(a='C', b='V'),
           dict(a='V', b='G', kind='radio', mark='4'), dict(a='G', b='E', kind='radio', mark='5')],
    zones=[dict(around=['H', 'F', 'W'], name='You, in the club’s room', kind='other', pad=1.2), dict(around=['V', 'G', 'E'], name='The player, 5,000 km away, in a home in Japan', kind='other', pad=1.2)])

# ---- question 2: the distance stays, the owner changes
APART = 300
condominium, judo = [dict(owner='the condominium')], [dict(owner=POST)]
assert network(condominium) != network(judo)

# ---- question 4: the pouch is opened at the table, and the note goes on
through = [{'owner': POST, 'from': 'Japan'}, {'owner': POST, 'from': 'your table'}]
assert len(readers(through, lock=(0, 0))) == 1 and sender_on_the_outside(through, lock=(0, 0)) != through[0]['from']

# ---- question 6: a server that answers only to its own LAN
STUDIO = 'the studio'
PEOPLE = [('at a desk in the studio, by cable', STUDIO), ('in the meeting room, on the studio’s Wi-Fi', STUDIO),
          ('in the café downstairs, 10 m from the server, on the café’s Wi-Fi', 'the café'), ('at home, with a laptop that belongs to the studio', 'a home')]
gets = [answers(net, STUDIO) for _, net in PEOPLE]
assert gets.count(True) == 2 and all(answers(net, STUDIO, tunnel=True) for _, net in PEOPLE)

# ---- question 7: each evening fits exactly one network that has failed, and no two evenings the same one
SEEN = [
    (dict(web=False, prints=True), 'No web page opens on any device. The laptop still prints on the printer.'),
    (dict(sound_in_the_aids=False, film=True), 'The hearing aids, paired with the TV, get no sound. The film from the web goes on.'),
    (dict(prints=False, web=False, phone_on_mobile_data=True), 'The laptop finds no printer and no web. A phone on mobile data finds the web.'),
    (dict(web=True, office_files=False, office_files_at_the_office=True), 'Every web page opens, but not the files of a mother’s firm. In her office they open.')]
found = [suspects(seen) for seen, _ in SEEN]
assert all(len(f) == 1 for f in found) and sorted(f[0] for f in found) == sorted(NETWORKS)

# ---- door 5: two offers, with prices that we made up
OFFERS = dict(line=1400, vpn=150, speed=100, people=12)
assert OFFERS['line'] > OFFERS['vpn']

out = dict(
    ways=ways, wish=wish, far=5000, apart=APART,
    people=[what for what, _ in PEOPLE], evenings=[text for _, text in SEEN], offers=OFFERS, to=dict(number=TO[0], name=TO[2]))
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A2.1.1: four notes, a wish in five parts and four evenings agree with the model; wrote {out_file.name}')
