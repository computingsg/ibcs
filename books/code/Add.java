static void add(int[] a, int n, int x) {
    int i = n;
    while (i > 0 && a[i - 1] > x) {
        a[i] = a[i - 1];
        i = i - 1;
    }
    a[i] = x;
}
