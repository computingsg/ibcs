"""The photos on a phone and in its back-up, as sets, for flat B4.1.5 (sets).

The pages print the lines between "# printed" and "# end". make_b4_0105_data.py cuts them out of this file and runs
them, beside the same lines of PhotoSets.java. A line that the learner writes is not here: its place holds a comment.

    python3 books/code/photo_sets.py      shows the worked example of the flat: which photos may go from the phone"""


# printed: intersection
def intersection(first, second):
    result = set()
    for item in first:
        if item in second:
            result.add(item)
    return result
# end


# printed: is_subset
def is_subset(first, second):
    for item in first:
        if item not in second:
            return False
    return True
# end


def free_space(phone, backup):
    """Question 2, with the line that the gecko has changed. Gives back what is on the phone afterwards."""
    # printed: free space
    may_go = phone | backup
    phone = phone - may_go
    print(len(may_go), "photos deleted")
    # end
    return phone


def sent_photos():
    """Question 3: a friend sends photos to an empty phone."""
    # printed: sent
    sent = [64, 27, 64, 92, 27, 64]
    phone = set()
    for item in sent:
        phone.add(item)
    print(len(phone))
    phone.remove(64)
    print(64 in phone)
    phone.add(38)
    phone.add(92)
    print(sorted(phone))
    # end


# Question 4: the learner writes the line at (a), so this listing is not run as it stands
GAP = '''
# printed: gap
for item in first:
    # (a) one line
        result.add(item)
# end
'''


def help_desk(early, late):
    """Question 9: two sets of languages."""
    # printed: help desk
    print(len(early & late))
    print(len(early | late))
    # end


if __name__ == '__main__':
    phone, backup = {12, 25, 31, 47, 58, 63}, {25, 47, 63, 70, 84}
    print('in both:            ', sorted(intersection(phone, backup)))
    print('only on the phone:  ', sorted(phone - backup))
    print('in one or in both:  ', sorted(phone | backup))
    print('may it be emptied?  ', is_subset(phone, backup))
