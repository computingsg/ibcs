from collections import deque
frames = deque()
arrive = [2, 0, 0, 3, 0, 0]
for n in arrive:
    for i in range(n):
        frames.append("frame")
    if len(frames) > 0:
        frames.popleft()
        print("show")
    else:
        print("wait")
