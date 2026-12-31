Cart blue = new Cart("blue", 9);
Cart mine = blue;
int before = blue.getScoops();
mine.spin();
System.out.println(blue.getScoops());
System.out.println(before);
