reader = open("count.txt", "r")
text = reader.readline()
reader.close()
count = int(text) + 1
writer = open("count.txt", "w")
writer.write(str(count) + "\n")
writer.close()
print("Good morning number", count)
