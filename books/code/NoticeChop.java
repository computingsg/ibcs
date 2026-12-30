static String plural(int n, String word) {
    if (n == 1) {
        return "1 " + word;
    }
    return n + " " + word + "s";
}

static String notice(int lifts, int hours) {
    String what = plural(lifts, "lift");
    String period = plural(hours, "hour");
    return what + " closed for " + period;
}

static void chop(String text) {
    System.out.println(text + " [Estate office]");
}

public static void main(String[] args) {
    chop(notice(1, 2));
}
