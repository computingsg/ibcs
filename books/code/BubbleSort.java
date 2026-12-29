static void bubbleSort(int[] a) {
    int n = a.length;
    for (int p = 0; p < n - 1; p++) {
        for (int i = 0; i < n - 1 - p; i++) {
            if (a[i] > a[i + 1]) {
                int spare = a[i];
                a[i] = a[i + 1];
                a[i + 1] = spare;
            }
        }
    }
}
