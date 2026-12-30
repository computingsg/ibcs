line = "07:06 #10-123: Not me."
cut = line.find(": ")
unit = line[6:cut]
message = line[cut + 2:]
floor = unit[1:3]
label = "floor " + floor
print(line.replace(unit, label))
print(message.upper())
