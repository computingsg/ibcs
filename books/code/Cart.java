class Cart {
    public static int sticks = 4;
    public String colour;
    private int scoops;

    public Cart(String colour, int scoops) {
        this.colour = colour;
        this.scoops = scoops;
    }

    public void spin() {
        if (scoops > 0 && sticks > 0) {
            scoops--;
            sticks--;
        }
    }

    public int getScoops() {
        return scoops;
    }
}
