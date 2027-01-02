"""Glasses that write down what people say, like the subtitles of a film. The model of the problem set of A4.4, "Can lah, can meh?".
A program hears a word, writes it, and works out how sure it is. Such glasses exist. The family, its lunches and all numbers
here are invented.

  leave_out(words, limit)      a rule: a word that the program is less sure of than `limit` is not written
  right_in_100(said, right)    how many of every hundred words are right

The page takes its sentence and its table of lunches from here, and this file states no answer.
    python3 books/code/glasses_that_write.py      tests them with small cases that were worked out by hand
"""

LIMIT = 90
ORDER = [('No', 62), ('prawns', 97), ('for', 94), ('me', 98)]          # a word, and how sure the program is of it, in %
LUNCHES = {1: (300, 240), 5: (150, 135), 10: (60, 57)}                 # in the week: words that somebody says, and those that are right


def leave_out(words, limit=LIMIT):
    return [word for word, sure in words if sure >= limit]


def right_in_100(said, right):
    return 100 * right / said


if __name__ == '__main__':
    assert leave_out([('see', 96), ('you', 89), ('soon', 90)]) == ['see', 'soon']
    assert leave_out([]) == [] and leave_out([('tea', 10)]) == []
    assert right_in_100(50, 25) == 50 and right_in_100(4, 3) == 75
    print('glasses that write: the small cases agree')
