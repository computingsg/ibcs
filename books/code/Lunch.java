static void lunch(int n) {
    if (n == 0) {
        System.out.println("makan!");
        return;
    }
    System.out.println("take off tier " + n);
    lunch(n - 1);
    System.out.println("put back tier " + n);
}
