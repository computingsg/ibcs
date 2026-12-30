int[] jump = {0, 10, 2, 13, 4, 5, 15, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 7, 18, 2, 20};
int[] rolls = {3, 4, 6, 2, 5};
ArrayList<Integer> trail = new ArrayList<>();
int place = 0;
for (int roll : rolls) {
    place = jump[place + roll];
    trail.add(place);
}
System.out.println(trail);
System.out.println(trail.get(0) + " " + trail.size());
