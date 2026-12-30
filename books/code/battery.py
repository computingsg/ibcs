battery = 80

def play(minutes):
    drain = minutes // 5
    left = battery - drain
    return left

after = play(32)
print(battery, after)
