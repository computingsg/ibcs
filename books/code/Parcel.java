static int pick(int count, int seconds) {
    return seconds % count;
}

public static void main(String[] args) {
    int count = 6;
    int[] music = {11, 7, 8, 15, 5};
    for (int seconds : music) {
        int i = pick(count, seconds);
        System.out.println(i);
        count = count - 1;
    }
    System.out.println(count + " left");
}
