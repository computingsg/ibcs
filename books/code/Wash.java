static void wash(int floor) {
    if (floor == 0) {
        System.out.println("water off");
        return;
    }
    System.out.println("wash floor " + floor);
    wash(floor - 1);
    System.out.println("take sign " + floor);
}
