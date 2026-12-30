int batter = 90;
int made = 0;
while (batter >= 20) {
    batter = batter - 20;
    made = made + 1;
}
System.out.println(made + " " + batter);
