int[] homes = new int[12];
BufferedReader reader = new BufferedReader(
        new FileReader("capsule.txt"));
String line = reader.readLine();
while (line != null) {
    String cut = line.substring(1, 3);
    int index = Integer.parseInt(cut) - 1;
    homes[index] = homes[index] + 1;
    line = reader.readLine();
}
reader.close();
System.out.println(homes[3] + " " + homes[8]);
