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

public static void main(String[] args) {
    System.out.println(notice(1, 2));
    System.out.println(notice(2, 1));
}
