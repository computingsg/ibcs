static int side(int a, int b) {
    if (b == 0) {
        return a;
    }
    return side(b, a % b);
}
