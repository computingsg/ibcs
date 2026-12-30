def plural(n, word):
    if n == 1:
        return "1 " + word
    return str(n) + " " + word + "s"

def notice(lifts, hours):
    what = plural(lifts, "lift")
    period = plural(hours, "hour")
    return what + " closed for " + period

def chop(text):
    print(text + " [Estate office]")

chop(notice(1, 2))
