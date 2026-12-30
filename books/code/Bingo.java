static char letter(int ball) {
    return "BINGO".charAt((ball - 1) / 15);
}
static boolean check(String text) {
    int ball = Integer.parseInt(text.substring(1));
    return text.charAt(0) == letter(ball);
}
