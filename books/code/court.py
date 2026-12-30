from collections import deque
teams = ["Red", "Blue", "Green", "White"]
queue = deque()
for team in teams:
    queue.append(team)
print(queue[0], len(queue))
while len(queue) > 0:
    team = queue.popleft()
    print("on court:", team)
