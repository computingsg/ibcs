static int look(int[] a, int x, int i) {
    if (i == a.length) {
        return -1;
    }
    if (a[i] == x) {
        return i;
    }
    return look(a, x, i + 1);
}
