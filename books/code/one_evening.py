"""One evening on which thousands of phones get the same false message: the model of the problem set of A2.4.
The bank, the telephone company, the messages and all numbers are invented.

  decide(message, register)      the telephone company's list, read from the top: the number of the first rule that fits,
                                 and what the company does. A message is a dictionary:
                                   name      the name that the phone shows in place of a number, or None
                                   sender    who really sent it
                                   reports   how many people have reported its number today
                                 register: name -> the only sender who may use it
  fits(message, register)        the numbers of all the rules that fit
  an_evening(life, listed, rate, hours)
                                 a false page whose name changes every `life` hours, and a list on which each name stands
                                 after `listed` hours. In each hour `rate` people follow the link. Returns how many reach
                                 the page and how many the list keeps away
  minutes(start, end)            between two times of a log, written as 20:14
  in_time(noticed, wait)         how many customers have noticed the theft before the waiting time is over, if everybody who
                                 notices it locks the account at once

A page takes its numbers from them, and this file states no answer.
  python3 books/code/one_evening.py tests them with small cases that were worked out by hand."""
DELIVER, MARK, STOP = 'delivers it', 'delivers it with a warning', 'stops it'
MANY = 20                                                     # so many people must report a number

RULES = (
    (lambda m, register: m['name'] in register and register[m['name']] == m['sender'], DELIVER),
    (lambda m, register: m['name'] is not None, MARK),
    (lambda m, register: m['reports'] >= MANY, STOP),
    (lambda m, register: True, DELIVER),
)


# ---------- a list that is read from the top ----------
def fits(message, register):
    return [number for number, (rule, _) in enumerate(RULES, 1) if rule(message, register)]


def decide(message, register):
    first = fits(message, register)[0]
    return first, RULES[first - 1][1]


# ---------- a list that comes late ----------
def an_evening(life, listed, rate, hours):
    """Hour by hour: how old is the name that the page has in this hour? Once it is on the list, the list keeps people away."""
    reach = kept = 0
    for hour in range(hours):
        if hour % life < listed:
            reach += rate
        else:
            kept += rate
    return reach, kept


# ---------- a log, and a waiting time ----------
def minutes(start, end):
    (a, b), (c, d) = (map(int, t.split(':')) for t in (start, end))
    return (c - a) * 60 + d - b


def in_time(noticed, wait):
    """noticed: [(hours, how many have noticed it by then)], in order."""
    return max([n for hours, n in noticed if hours <= wait], default=0)


if __name__ == '__main__':
    register = {'a school': 'a school'}
    message = lambda name, sender, reports=0: dict(name=name, sender=sender, reports=reports)
    assert fits(message('a school', 'a school'), register) == [1, 2, 4] and decide(message('a school', 'a school'), register) == (1, DELIVER)
    assert decide(message('a school', 'somebody else'), register) == (2, MARK) == decide(message('a florist', 'a florist'), register)
    assert [decide(message(None, 'somebody', n), register) for n in (0, 19, 20)] == [(4, DELIVER), (4, DELIVER), (3, STOP)]
    assert an_evening(life=5, listed=1, rate=10, hours=5) == (10, 40) and an_evening(life=2, listed=1, rate=10, hours=5) == (30, 20)
    assert an_evening(life=1, listed=1, rate=10, hours=5) == (50, 0)
    assert minutes('9:50', '10:05') == 15 and minutes('20:00', '20:00') == 0
    assert [in_time([(1, 30), (5, 80)], w) for w in (0.5, 1, 4, 5, 9)] == [0, 30, 30, 80, 80]
    print('one_evening.py: every test passed')
