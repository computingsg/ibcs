static String tag(String line) {
    int cut = line.indexOf(": ");
    String unit = line.substring(6, cut);
    String words = line.substring(cut + 2);
    return unit + " x" + words.length();
}

public static void main(String[] args) {
    String a = "07:05 #04-02: Slippers gone!";
    String b = "07:15 #10-123: Found them!";
    System.out.println(tag(a));
    System.out.println(tag(b));
}
