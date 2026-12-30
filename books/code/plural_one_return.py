def plural(n, word):
    text = str(n) + " " + word
    if n != 1:
        text = text + "s"
    return text
