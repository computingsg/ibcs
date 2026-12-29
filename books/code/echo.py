def echo(word):
    if word == "":
        return
    print(word)
    echo(word[1:])
