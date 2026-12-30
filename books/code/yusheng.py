plate = ["carrot", "radish", "fish", "pomelo", "peanuts", "crisps"]
wishes = 0
for item in plate:
    if item == "fish":
        continue
    wishes = wishes + 1
print(wishes)
