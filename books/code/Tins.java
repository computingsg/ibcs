int packed = 0;
for (int tin = 1; tin < 4; tin++) {
    for (int wafer = 1; wafer < 61; wafer++) {
        packed = packed + 1;
    }
    System.out.println(tin + " " + packed);
}
