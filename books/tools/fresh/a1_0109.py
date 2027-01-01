"""The answers to the fresh questions of flat A1.1.9 (site/fresh/a1-0109.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Who looks after a layer, how many servers run and what they cost come from
code/rent.py, the model of the flat's own pages. Jobs, wishes, reasons and stories are sorted here by what they need."""
import sys
from fractions import Fraction

import printed

sys.path.insert(0, str(printed.books / 'code'))
import rent as CLOUD  # noqa: E402

WAY = {way['cloud']: i for i, way in enumerate(CLOUD.WAYS)}
GROUND, SYSTEM, APP, DATA = range(len(CLOUD.LAYERS))
MODELS = ['IaaS', 'PaaS', 'SaaS']


def yours(layer, model):
    return CLOUD.who(layer, WAY[model]) == 'you'


def number(x):
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def layer_of(text, table):
    """The one layer whose list holds this text."""
    found = [layer for layer, texts in table.items() if text in texts]
    assert len(found) == 1, text
    return found[0]


# ---------- question 1: jobs ----------
JOBS = {
    GROUND: ['cool the room with the servers', 'keep strangers out of the building with the servers', 'keep the servers running in a power cut', 'lay a new cable between two servers', 'swap a power supply that has burnt out'],
    SYSTEM: ['delete old log files of the operating system', 'install Python, so that the program can run', 'move to the next version of the operating system', 'start the operating system again after an update',
             'switch on the firewall of the operating system'],
    APP: ['add a button to the program', 'test the program before it goes live', 'write the next version of the program', 'mend the program: it counts one tent twice', 'mend the program: it counts the points of one team twice',
          'mend the program: it draws the same ticket twice', 'mend the program: it forgets the chilli', 'mend the program: it gives one hour to two helpers', 'mend the program: it turns some photos upside down'],
    DATA: ['choose a strong password for the committee', 'correct a score that was typed wrongly', 'correct an order that was typed wrongly', 'decide who may change the list of tents', 'decide who may open the photos',
           'decide who may read the orders', 'decide who may see the names of the winners', 'decide who may type in scores', 'delete the phone numbers after the telematch', 'enter a tent that came back',
           'take away the login of a helper who has left', 'take down a photo when a parent asks for it', 'type in the numbers of the tickets'],
}


def jobs(spec):
    first, second = spec['models']
    assert WAY[first] < WAY[second]
    answers, gone = [], 0
    for job in spec['jobs']:
        here, there = (yours(layer_of(job, JOBS), model) for model in (first, second))
        answers.append({(True, True): 'yours on both', (True, False): f'yours on {first} only', (False, True): f'yours on {second} only', (False, False): 'the company\u2019s on both'}[here, there])
        gone += here and not there
    assert len(set(spec['jobs'])) == 4
    return answers + [gone]


# ---------- question 2: wishes ----------
# a wish needs a layer in your own hands, or it needs the program to be the company's
WISHES = {
    ('you', GROUND): ['choose the shelf on which the server stands', 'put your own disk into the server', 'sit beside the server when it starts', 'swap a network cable by yourselves', 'take the server home after the telematch'],
    ('you', SYSTEM): ['install a driver in the operating system', 'install another operating system', 'install your own virus scanner on the server', 'log in to the server as its administrator', 'take out a part of the operating system'],
    ('you', APP): ['add a rule that no ready-made app has', 'change any line of the program', 'mend a mistake in the program by yourselves', 'use a program that one of you wrote at school'],
    ('you', DATA): ['decide who may see the names', 'delete a name from the list', 'correct a name that was typed wrongly', 'decide when the names are deleted', 'take away the login of a helper who has left', 'type in the names by yourselves'],
    ('company', APP): ['get new functions that none of you has to write', 'have an app although none of you can program', 'leave every mistake in the program to the company', 'start today, although nobody writes a program'],
}


def gives(spec):
    says = {('IaaS', 'PaaS', 'SaaS'): 'all three', ('IaaS', 'PaaS'): 'IaaS and PaaS', ('IaaS',): 'IaaS only', ('SaaS',): 'SaaS only', (): 'none of them'}
    granted = []
    for wish in spec['wishes']:
        who, layer = layer_of(wish, WISHES)
        granted.append(tuple(model for model in MODELS if CLOUD.who(layer, WAY[model]) == who))
    both = [model for model in MODELS if all(model in granted[n - 1] for n in spec['need'])]
    assert both and len(spec['need']) == 2 and len(set(spec['wishes'])) == 4
    least = min(both, key=lambda model: sum(yours(layer, model) for layer in range(len(CLOUD.LAYERS))))
    return [says[models] for models in granted] + [least]


# ---------- question 3: a day, hour by hour ----------
def rent(spec):
    price, n_days = Fraction(spec['cents'], 100), spec['days']
    day = CLOUD.plan([spec['busy']] * spec['rush'] + [spec['quiet']] * (24 - spec['rush']), spec['each'])
    assert len(day) == 24
    a_day = CLOUD.rent(day, price)
    assert CLOUD.rent(day * n_days, price) == a_day * n_days
    n, cost, idle = CLOUD.buy(day, spec['price'])
    total = a_day * n_days
    assert abs(total - cost) >= Fraction(1, 5) * max(total, cost), 'the two sums lie well apart'
    return [day[0], day[-1], sum(day), number(a_day), number(total), cost, 'to rent' if total < cost else 'to buy', idle[-1]]


# ---------- question 4: whose program, and whose operating system ----------
REASONS = {
    ('company', 'company'): ['A calendar like everybody has is enough for us.', 'New functions must come without any work for us.', 'Nobody here can program, and we need it tomorrow.', 'We do not want a program of our own.',
                             'We tried six ready-made apps, and one of them was perfect.', 'We type in the names, and that is all we want to do.', 'When the app has a mistake, somebody else must mend it.'],
    ('you', 'company'): ['All the time of our one programmer must go into our program.', 'Our program is finished. We only need a place that runs it.', 'We made our own app, and its operating system must get its updates without us.',
                         'We upload our code, and nothing below it is our job.', 'We want to change every line of our app, but nothing under it.', 'We write in Python, and what lies below it may stay hidden.',
                         'We wrote the program, but nobody here wants to look after an operating system.'],
    ('you', 'you'): ['Our old program runs on one old operating system only.', 'Our program needs a driver, and we must install it in the operating system.', 'We must be able to log in to the server as its administrator.',
                     'We need empty servers, and we choose all that is installed on them.', 'We set up every operating system in our own way.', 'We test operating systems, and every test needs a fresh server.', 'We want our own virus scanner on the server.'],
}
CHANGES = {
    ('company', 'company'): ['The estate with PaaS has found a ready-made app that does the same as its own program. Nobody there wants to program any more.',
                             'The only programmer of the estate with PaaS has left. A ready-made app can do all that it needs.', 'The estate with IaaS gives up its own program. A ready-made app can do all that it needs.',
                             'Nobody in the estate with IaaS wants to program or to look after a server any more, and there is a ready-made app.'],
    ('you', 'company'): ['The estate with SaaS now wants a rule that no ready-made app has. Two people there can program, but nobody knows operating systems.',
                         'The estate with SaaS has written its own app. Nobody there wants to look after an operating system.',
                         'The person who looked after the servers of the estate with IaaS has left. Its own program stays, and it can run anywhere.',
                         'The estate with IaaS keeps its own program, but it no longer wants to look after an operating system.'],
    ('you', 'you'): ['The estate with SaaS has written its own app. It needs a driver that must be installed in the operating system.',
                     'The estate with SaaS now has a program of its own, and somebody who wants to set up its operating system too.',
                     'The program of the estate with PaaS now needs a driver that must be installed in the operating system.',
                     'The estate with PaaS must now log in to the server as its administrator, or its program cannot be tested.'],
}


def chosen(program, system):
    """The model with exactly this share of the work."""
    found = [model for model in MODELS if (CLOUD.who(APP, WAY[model]), CLOUD.who(SYSTEM, WAY[model])) == (program, system)]
    assert len(found) == 1
    return found[0]


def facts(spec):
    answers = [chosen(*layer_of(text, REASONS)) for text in spec['reasons']]
    assert set(answers) == set(MODELS) and len(set(spec['reasons'])) == 4
    now = chosen(*layer_of(spec['change'], CHANGES))
    assert f'the estate with {spec["was"]} ' in spec['change'].replace('The estate', 'the estate') and now != spec['was']
    mine = {model: sum(yours(layer, model) for layer in range(len(CLOUD.LAYERS))) for model in MODELS}
    return answers + [now, 'more control and more work' if mine[now] > mine[spec['was']] else 'less control and less work']


# ---------- question 6: what went wrong ----------
TROUBLE = {
    GROUND: ['A network switch in the data centre broke, and there was no second one.', 'A power cut lasted longer than the batteries of the data centre.', 'A thief carried two servers out of the data centre.',
             'The cooling of the data centre failed, and the servers switched off.', 'Water ran into the room with the servers.'],
    SYSTEM: ['After an update, nobody had started the operating system again, so an old hole stayed open.', 'Old log files of the operating system filled the disk, and everything stopped.',
             'The firewall of the operating system was switched off, and an attacker came in.', 'The operating system had not been updated for a year, and an attacker came in through a known hole.',
             'The runtime had a known hole, and nobody had replaced it.'],
    APP: ['A new version of the program went live without a test, and no order got through.', 'The program added the tax twice.', 'The program lost every order of 29 February.', 'The program showed one customer the order of another.',
          'The program took a price of \u2212$10, and paid a customer.'],
    DATA: ['Somebody at the firm sent the list of customers to a stranger by mistake.', 'Somebody at the firm typed a wrong date for 40 customers.', 'Somebody who had left the firm could still log in for a month.',
           'The firm had chosen a setting that let anybody with the link open the list of customers.', 'The manager\u2019s password was on a note beside the screen, and a visitor read it.'],
}


def story(spec):
    layers = [layer_of(text.replace('booking', 'order'), TROUBLE) for text in spec['stories']]
    assert len(set(spec['stories'])) == 4 and spec['model'] != spec['other']
    answers = ['the firm' if yours(layer, spec['model']) else 'the cloud company' for layer in layers]
    return answers + [sum(yours(layer, spec['other']) for layer in layers)]


# ---------- question 7: copies, and what hits them ----------
def apart(spec):
    """Every row holds the data of today or of last night. Each case starts again with all the rows."""
    def after(case):
        rows = [dict(what=what, building=building, account=account, data=True) for what, building, account in spec['rows']]
        for row in rows:
            if case[0] == 'command':
                row['data'] = row['what'] == 'backup'             # the service and its running copies take every change at once
            elif row[case[0]] == case[1]:
                row['data'] = False
        return rows

    def now(rows):
        alive = [row['what'] for row in rows if row['data']]
        return 'nothing is left' if not alive else 'only a backup is left' if set(alive) == {'backup'} else 'the service runs on'

    first, home, mine = spec['rows'][0]
    assert first == 'service' and len({tuple(row) for row in spec['rows']}) == len(spec['rows'])
    answers = []
    for case in spec['cases']:
        rows = after(case)
        assert not all(row['data'] for row in rows), 'the case hits something'
        answers += [sum(row['data'] for row in rows), now(rows)]
    places, accounts = {row[1] for row in spec['rows']}, {row[2] for row in spec['rows']}
    fatal = [case for case in [('building', x) for x in places] + [('account', x) for x in accounts] if now(after(case)) == 'nothing is left']
    says = {('building', home): 'the building of row 1', ('account', mine): 'the account of row 1'}
    return answers + [says[fatal[0]] if len(fatal) == 1 else 'either of the two' if fatal else 'neither of them']


KINDS = {'A1.1.9/jobs': jobs, 'A1.1.9/gives': gives, 'A1.1.9/rent': rent, 'A1.1.9/facts': facts, 'A1.1.9/story': story, 'A1.1.9/apart': apart}
