homes = [0] * 12
reader = open("capsule.txt", "r")
line = reader.readline()
while line != "":
    cut = line[1:3]
    index = int(cut) - 1
    homes[index] = homes[index] + 1
    line = reader.readline()
reader.close()
print(homes[3], homes[8])
