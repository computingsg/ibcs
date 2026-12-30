reader = open("chat.txt", "r")
count = 0
line = reader.readline()
while line != "":
    if "Good morning" in line:
        count = count + 1
    line = reader.readline()
reader.close()
print(count)
