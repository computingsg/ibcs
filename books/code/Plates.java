static int plates(int dishes, int take) {
    if (take == 0 || take == dishes) {
        return 1;
    }
    int withIt = plates(dishes - 1, take - 1);
    int without = plates(dishes - 1, take);
    return withIt + without;
}
