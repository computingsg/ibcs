static int countDish(String[] dishes, String name) {
    int count = 0;
    for (String dish : dishes) {
        if (dish.equals(name)) {
            count = count + 1;
        }
    }
    return count;
}
