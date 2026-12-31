class Dispenser {
    private boolean unlocked = false;
    private int cups = 0;

    public Dispenser() {
    }

    public void pressSafety() {
        unlocked = true;
    }

    public String hot() {
        if (!unlocked) {
            return "locked";
        }
        unlocked = false;
        cups++;
        return "hot water";
    }

    public int getCups() {
        return cups;
    }
}
