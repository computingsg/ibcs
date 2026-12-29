static boolean hasRepeat(String[] dishes) {
    int n = dishes.length;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (dishes[i].equals(dishes[j])) {
                return true;
            }
        }
    }
    return false;
}
