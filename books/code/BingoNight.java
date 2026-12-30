static int good = 0;

static int count(String[] calls) {
    int good = 0;
    for (String text : calls) {
        try {
            if (check(text)) {
                good = good + 1;
            }
        } catch (NumberFormatException e) {
            System.out.println("skip " + text);
        }
    }
    return good;
}

public static void main(String[] args) {
    count(new String[] {"N34", "G5O", "B16", "O61"});
    System.out.println(good);
}
