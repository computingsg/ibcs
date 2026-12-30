def fog(block):
    text = "Fogging at Blk " + str(block)
    return text + ". Close windows."

for block in [12, 14, 16]:
    print(fog(block))
