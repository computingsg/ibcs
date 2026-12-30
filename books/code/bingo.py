def letter(ball):
    return "BINGO"[(ball - 1) // 15]

def check(text):
    ball = int(text[1:])
    return text[0] == letter(ball)
