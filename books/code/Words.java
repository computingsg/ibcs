public class Words {
    static String plural(int n, String word) {
        if (n == 1) {
            return "1 " + word;
        }
        return n + " " + word + "s";
    }
}
