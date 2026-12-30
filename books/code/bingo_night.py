good = 0

def count(calls):
    good = 0
    for text in calls:
        try:
            if check(text):
                good = good + 1
        except ValueError:
            print("skip", text)
    return good

count(["N34", "G5O", "B16", "O61"])
print(good)
