int batter = 130;
int made = 0;
while (batter >= 20) {
    for (int mould = 0; mould < 4; mould++) {
        batter = batter - 20;
        made = made + 1;
    }
}
System.out.println(made + " " + batter);
