static boolean countedTwice(int[] forms, int size) {
    boolean[] seen = new boolean[size];
    for (int number : forms) {
        if (seen[number]) {
            return true;
        }
        seen[number] = true;
    }
    return false;
}
