class ScreenTime {
    private int limit;
    private int used = 0;
    private int code;

    public ScreenTime(int limit, int code) {
        this.limit = limit;
        this.code = code;
    }

    public int use(int minutes) {
        int allowed = limit - used;
        if (minutes < allowed) {
            allowed = minutes;
        }
        used += allowed;
        return allowed;
    }

    public void setLimit(int code, int limit) {
        if (code == this.code && limit >= 0) {
            this.limit = limit;
        }
    }
}
