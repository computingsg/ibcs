keys = "stoo<<ack"
text = []
for key in keys:
    if key == "<":
        text.pop()
    else:
        text.append(key)
print("".join(text))
