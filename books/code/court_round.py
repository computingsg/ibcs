from collections import deque
queue = deque(["Green", "White", "Gold"])
stays = "Red"
comes = "Blue"
print(stays, "v", comes)
for winner in ["Blue", "Blue", "White"]:
    if winner == stays:
        queue.append(comes)
    else:
        queue.append(stays)
        stays = winner
    comes = queue.popleft()
    print(stays, "v", comes)
