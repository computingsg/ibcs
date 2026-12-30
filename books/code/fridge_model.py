# One place in the door of a fridge holds cartons, one behind another. A carton comes each morning and its number
# is the day on which it came. From some day on, one carton is taken each evening, always from the front. The
# model plays the days for a place that is loaded at the front and for a place that is loaded at the back.


def cartons(days, first_take, keeps, new_goes):
    """Plays days 1 to `days`. new_goes is 'front' or 'back': where a new carton is put. A carton that came on day d
    must be used by day d + keeps. Gives back the cartons taken (with the evening of each), the cartons left at the
    end, front first, and those of them that are past their day on the last evening."""
    assert new_goes in ('front', 'back')
    place, taken = [], []                      # place[0] is the front
    for day in range(1, days + 1):
        if new_goes == 'front':
            place.insert(0, day)
        else:
            place.append(day)
        if day >= first_take and place:
            taken.append({'evening': day, 'carton': place.pop(0)})
    past = [c for c in place if c + keeps < days]
    return {'taken': taken, 'left': place, 'past': past}


def ages(taken):
    """How many days old each carton was on the evening it was taken."""
    return [t['evening'] - t['carton'] for t in taken]


if __name__ == '__main__':
    # another week than the one on the pages: eight cartons that keep for two days, taken from day 2
    for where in ('front', 'back'):
        played = cartons(8, 2, 2, where)
        print('new cartons at the', where + ':', 'taken', [t['carton'] for t in played['taken']], 'left', played['left'],
              'past their day', played['past'], 'ages when taken', ages(played['taken']))
