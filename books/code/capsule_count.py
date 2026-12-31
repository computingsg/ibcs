def count(reader):
    line = reader.readline()
    if line == "":
        return 0
    return 1 + count(reader)
