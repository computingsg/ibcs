static int average(String[] lines) {
    int total = 0;
    int count = 0;
    for (String line : lines) {
        try {
            total = total + Integer.parseInt(line);
            count = count + 1;
        } catch (NumberFormatException e) {
            System.out.println("skip " + line);
        }
    }
    return total / count;
}

public static void main(String[] args) {
    String[] a = {"8", "eight", "12"};
    String[] b = {"red", "green"};
    System.out.println(average(a));
    System.out.println(average(b));
    System.out.println("end");
}
