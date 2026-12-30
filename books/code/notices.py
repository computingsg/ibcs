def plural(n, word):
    if n == 1:
        return "1 " + word
    return str(n) + " " + word + "s"

def notice(lifts, hours):
    what = plural(lifts, "lift")
    period = plural(hours, "hour")
    return what + " closed for " + period

print(notice(1, 2))
print(notice(2, 1))
