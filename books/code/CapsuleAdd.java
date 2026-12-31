FileWriter writer =
        new FileWriter("capsule.txt", true);
writer.write(door + ": " + words + "\n");
writer.close();
