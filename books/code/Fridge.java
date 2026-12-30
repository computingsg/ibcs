int[][] fridge = {{14, 12, 0, 15},
                  {13, 0, 0, 12},
                  {0, 16, 14, 0}};
int free = 0;
for (int[] shelf : fridge) {
    for (int day : shelf) {
        if (day == 0) {
            free = free + 1;
        }
    }
}
System.out.println(free);
