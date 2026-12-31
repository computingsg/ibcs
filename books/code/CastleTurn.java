class Turn {
    static final int LIMIT = 8;
    static int inside = 0;
    int left;

    Turn() {
        left = 0;
    }

    void enter() {
        if (inside < LIMIT) {
            inside = inside + 1;
            left = 5;
        }
    }

    static int room() {
        return LIMIT - inside;
    }
}
