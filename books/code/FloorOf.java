int[][] board = {{20, 19, 18, 17, 16},
                 {11, 12, 13, 14, 15},
                 {10,  9,  8,  7,  6},
                 { 1,  2,  3,  4,  5}};
int place = 13;
int floor = 0;
for (int row = 0; row < board.length; row++) {
    for (int col = 0; col < board[row].length; col++) {
        if (board[row][col] == place) {
            floor = board.length - row;
        }
    }
}
System.out.println(floor);
