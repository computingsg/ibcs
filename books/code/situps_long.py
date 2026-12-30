situps = 38
if situps > 42:
    grade = "A"
elif situps >= 40 and situps <= 42:
    grade = "B"
elif situps >= 37 and situps <= 39:
    grade = "C"
elif situps >= 34 and situps <= 36:
    grade = "D"
elif situps >= 31 and situps <= 33:
    grade = "E"
else:
    grade = "none"
print(situps, grade)
