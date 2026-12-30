board = [[20, 19, 18, 17, 16],
         [11, 12, 13, 14, 15],
         [10,  9,  8,  7,  6],
         [ 1,  2,  3,  4,  5]]
place = 13
floor = 0
for row in range(len(board)):
    for col in range(len(board[row])):
        if board[row][col] == place:
            floor = len(board) - row
print(floor)
