def way_1(text):
    if text.isdigit():
        return int(text)
    return "Type a number."


def way_2(text):
    try:
        return int(text)
    except ValueError:
        return "Type a number."
