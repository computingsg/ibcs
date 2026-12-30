static int falls(String jumps) {
    int level = 0;
    int count = 0;
    for (char jump : jumps.toCharArray()) {
        if (jump == 'Y') {
            level = level + 1;
        } else {
            count = count + 1;
            level = 0;
        }
    }
    return count;
}
