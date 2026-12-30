int left = 60;
int days = 0;
while (left > 1) {
    left = left / 2;
    days = days + 1;
}
System.out.println(days + " " + left);
