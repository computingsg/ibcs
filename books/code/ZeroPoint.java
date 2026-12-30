static int highest(String jumps) {
    int level = 0;
    int best = 0;
    for (char jump : jumps.toCharArray()) {
        if (jump == 'Y') {
            level = level + 1;
            best = Math.max(best, level);
        } else {
            level = 0;
        }
    }
    return best;
}
