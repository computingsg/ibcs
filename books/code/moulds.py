batter = 130
made = 0
while batter >= 20:
    for mould in range(4):
        batter = batter - 20
        made = made + 1
print(made, batter)
