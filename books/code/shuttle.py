def grade_p(time):
    if time < 10.2:
        return "A"
    elif time <= 10.3:
        return "B"
    elif time <= 10.5:
        return "C"
    elif time <= 10.7:
        return "D"
    elif time <= 11.1:
        return "E"
    else:
        return "none"


def grade_q(time):
    if time > 11.1:
        return "none"
    elif time >= 10.8:
        return "E"
    elif time >= 10.6:
        return "D"
    elif time >= 10.4:
        return "C"
    elif time >= 10.2:
        return "B"
    else:
        return "A"
