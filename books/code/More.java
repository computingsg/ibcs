static int more(int empties) {
    if (empties < 10) {
        return 0;
    }
    int cans = empties / 10;
    return cans + more(cans + empties % 10);
}
