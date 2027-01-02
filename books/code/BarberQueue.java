// One queue at a barber's shop without queue numbers, kept in two ways, for flat B4.1.2 (evaluating linked lists).
// The pages print the lines between "// printed" and "// end". make_b4_0102_data.py cuts them out of this file and
// runs them, beside the same lines of barber_queue.py. Nothing here counts: the counting is done from outside.
//
//     java books/code/BarberQueue.java      shows the worked example of the flat: the one at place 3 of 5 goes home

public class BarberQueue {

    // way 1, numbered chairs: of the n people in the chairs, the one at place k goes home
    static int leaveChairs(String[] chairs, int n, int k) {
        // printed: chairs
        for (int i = k; i < n; i++) {
            chairs[i - 1] = chairs[i];
        }
        n = n - 1;
        // end
        return n;
    }

    // way 2, after me: the one at place k goes home, and k is 2 or more
    static void leaveAfterMe(Person first, int k) {
        // printed: after me
        Person before = null;
        Person here = first;
        for (int i = 1; i < k; i++) {
            before = here;
            here = here.next;
        }
        before.next = here.next;
        // end
    }

    // question 3: two lines that should let a guest join behind `before`
    static void geckoWasHere(Person before, Person guest) {
        // printed: gecko
        before.next = guest;
        guest.next = before.next;
        // end
    }

    // people in this order, each with a reference to the next one; gives back the first
    static Person queue(String... names) {
        Person[] people = new Person[names.length];
        for (int i = 0; i < names.length; i++) {
            people[i] = new Person(names[i]);
        }
        for (int i = 1; i < names.length; i++) {
            people[i - 1].next = people[i];
        }
        return people.length == 0 ? null : people[0];
    }

    // who is met on a walk from the head; it gives up after `most` people
    static String walk(Person first, int most) {
        String met = "";
        Person here = first;
        for (int i = 0; here != null && i < most; i++) {
            met = met + (i == 0 ? "" : " ") + here.who;
            here = here.next;
        }
        return met;
    }

    public static void main(String[] args) {
        String[] chairs = {"bag", "cap", "ball", "fan", "flute"};
        Person first = queue(chairs);
        int n = leaveChairs(chairs, chairs.length, 3);
        leaveAfterMe(first, 3);
        System.out.println("numbered chairs: " + String.join(" ", java.util.Arrays.copyOf(chairs, n)));
        System.out.println("after me:        " + walk(first, 50));
    }
}

// a node of the linked list
class Person {
    String who;
    Person next;

    Person(String who) {
        this.who = who;
    }
}
