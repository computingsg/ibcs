static void post(ArrayList<String> notices) {
    for (String text : notices) {
        System.out.println(text);
    }
}

public static void main(String[] args) {
    ArrayList<String> board = new ArrayList<>(List.of("lift closed", "fogging", "no water"));
    post(board);
    post(board);
}
