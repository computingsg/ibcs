import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.TreeSet;

// The photos on a phone and in its back-up, as sets, for flat B4.1.5 (sets).
// The pages print the lines between "// printed" and "// end". make_b4_0105_data.py cuts them out of this file and
// runs them, beside the same lines of photo_sets.py. A line that the learner writes is not here.
//
//     java books/code/PhotoSets.java      shows the worked example of the flat: which photos may go from the phone

public class PhotoSets {

    // printed: intersection
    static Set<Integer> intersection(
            Set<Integer> first,
            Set<Integer> second) {
        Set<Integer> result = new HashSet<>();
        for (int item : first) {
            if (second.contains(item)) {
                result.add(item);
            }
        }
        return result;
    }
    // end

    // printed: is_subset
    static boolean isSubset(
            Set<Integer> first,
            Set<Integer> second) {
        for (int item : first) {
            if (!second.contains(item)) {
                return false;
            }
        }
        return true;
    }
    // end

    // question 2, with the line that the gecko has changed
    static void freeSpace(Set<Integer> phone, Set<Integer> backup) {
        // printed: free space
        Set<Integer> mayGo = new HashSet<>(phone);
        mayGo.addAll(backup);
        phone.removeAll(mayGo);
        System.out.println(mayGo.size()
            + " photos deleted");
        // end
    }

    // question 3: a friend sends photos to an empty phone
    static void sentPhotos() {
        // printed: sent
        int[] sent = {64, 27, 64, 92, 27, 64};
        Set<Integer> phone = new HashSet<>();
        for (int item : sent) {
            phone.add(item);
        }
        System.out.println(phone.size());
        phone.remove(64);
        System.out.println(phone.contains(64));
        phone.add(38);
        phone.add(92);
        System.out.println(new TreeSet<>(phone));
        // end
    }

    /* question 4: the learner writes the line at (a), so this listing is not run as it stands
        // printed: gap
        for (int item : first) {
            // (a) one line
                result.add(item);
            }
        }
        // end
    */

    // question 9: two sets of languages
    static void helpDesk(Set<String> early, Set<String> late) {
        // printed: help desk
        early.retainAll(late);
        System.out.println(early.size());
        early.addAll(late);
        System.out.println(early.size());
        // end
    }

    public static void main(String[] args) {
        Set<Integer> phone = new HashSet<>(Arrays.asList(12, 25, 31, 47, 58, 63));
        Set<Integer> backup = new HashSet<>(Arrays.asList(25, 47, 63, 70, 84));
        System.out.println("in both:             " + new TreeSet<>(intersection(phone, backup)));
        System.out.println("may it be emptied?   " + isSubset(phone, backup));
    }
}
