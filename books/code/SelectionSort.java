static void selectionSort(int[] a) {
    int n = a.length;
    for (int i = 0; i < n - 1; i++) {
        int small = i;
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[small]) {
                small = j;
            }
        }
        if (small != i) {
            int spare = a[i];
            a[i] = a[small];
            a[small] = spare;
        }
    }
}
