"""Runs printed Java methods beside the printed Python, for the scripts that make the page data.

    lines = run_java([text of a method, ...], body of main)

The methods go into one class, main prints one line for each case, and the lines come back as a list.
With --no-java on the command line nothing is run and None comes back.

    lines = run_class(text of a class body with its own main)

runs a listing that prints its own main.

    messages = java_refuses([text of a method, ...])

gives what the compiler says about methods that must not compile.

    lines, stop = java_until(body of main)        or        java_until(text of a class body, whole=True)

runs Java that may stop with an exception, as a listing about exceptions is meant to. It gives back the lines printed
before the stop, and the first line of what Java says then, or None when the program ran to its end. A listing that
needs a class of the library names it with imports='import java.util.ArrayList;\n'.

Listings with classes of their own (Blk B3) are set out as the IB site sets them out: the printed classes first, without
`public`, then `public class Main` with the printed statements as the body of its main.

    lines = run_classes([text of a class, ...], body of main)          must compile and end without an exception
    messages = classes_refuse([text of a class, ...], body of main)    what the compiler says; [] when it compiles
    lines, stop = classes_until([text of a class, ...], body of main)  may stop with an exception, as java_until"""
import pathlib
import shutil
import subprocess
import sys
import tempfile
import textwrap


def run_java(methods, main_body, imports=''):
    if '--no-java' in sys.argv:
        print('Java was not run.')
        return None
    if not shutil.which('javac'):
        sys.exit('No JDK found. Install one, or pass --no-java to skip the Java run.')
    program = imports + 'public class Main {\n' + ''.join(textwrap.indent(m.rstrip('\n') + '\n', '    ') for m in methods)
    program += '    public static void main(String[] args) {\n' + textwrap.indent(textwrap.dedent(main_body).strip('\n') + '\n', '        ') + '    }\n}\n'
    with tempfile.TemporaryDirectory() as folder:
        source = pathlib.Path(folder) / 'Main.java'
        source.write_text(program)
        done = subprocess.run(['javac', '-d', folder, str(source)], capture_output=True, text=True)
        if done.returncode:
            sys.exit('The Java did not compile:\n' + done.stderr)
        run = subprocess.run(['java', '-cp', folder, 'Main'], capture_output=True, text=True)
        if run.returncode:
            sys.exit('The Java stopped with an error:\n' + run.stderr)
        return run.stdout.rstrip('\n').split('\n')


def run_class(body):
    """Runs a whole class body that has its own main, as some listings print it, and gives back its lines.
    With --no-java nothing is run and None comes back."""
    if '--no-java' in sys.argv:
        print('Java was not run.')
        return None
    if not shutil.which('javac'):
        sys.exit('No JDK found. Install one, or pass --no-java to skip the Java run.')
    program = 'public class Main {\n' + textwrap.indent(body.rstrip('\n') + '\n', '    ') + '}\n'
    with tempfile.TemporaryDirectory() as folder:
        source = pathlib.Path(folder) / 'Main.java'
        source.write_text(program)
        done = subprocess.run(['javac', '-d', folder, str(source)], capture_output=True, text=True)
        if done.returncode:
            sys.exit('The Java did not compile:\n' + done.stderr)
        run = subprocess.run(['java', '-cp', folder, 'Main'], capture_output=True, text=True)
        if run.returncode:
            sys.exit('The Java stopped with an error:\n' + run.stderr)
        return run.stdout.rstrip('\n').split('\n')


def java_refuses(methods):
    """What javac says about a class with these methods that does not compile: its error messages.
    An empty list means that the class compiled. With --no-java nothing is run and None comes back."""
    if '--no-java' in sys.argv:
        return None
    if not shutil.which('javac'):
        sys.exit('No JDK found. Install one, or pass --no-java to skip the Java run.')
    program = 'public class Main {\n' + ''.join(textwrap.indent(m.rstrip('\n') + '\n', '    ') for m in methods) + '}\n'
    with tempfile.TemporaryDirectory() as folder:
        source = pathlib.Path(folder) / 'Main.java'
        source.write_text(program)
        done = subprocess.run(['javac', '-d', folder, str(source)], capture_output=True, text=True)
    return [line.split('error: ', 1)[1] for line in done.stderr.split('\n') if 'error: ' in line]


def java_until(body, whole=False, imports=''):
    """Runs the body of a main (or, with whole=True, a class body that has its own main) and lets it stop with an
    exception. Gives back (the lines printed, the first line that Java says when it stops or None).
    With --no-java nothing is run and None comes back."""
    if '--no-java' in sys.argv:
        print('Java was not run.')
        return None
    if not shutil.which('javac'):
        sys.exit('No JDK found. Install one, or pass --no-java to skip the Java run.')
    if whole:
        program = 'public class Main {\n' + textwrap.indent(body.rstrip('\n') + '\n', '    ') + '}\n'
    else:
        program = 'public class Main {\n    public static void main(String[] args) {\n' + textwrap.indent(textwrap.dedent(body).strip('\n') + '\n', '        ') + '    }\n}\n'
    program = imports + program
    with tempfile.TemporaryDirectory() as folder:
        source = pathlib.Path(folder) / 'Main.java'
        source.write_text(program)
        done = subprocess.run(['javac', '-d', folder, str(source)], capture_output=True, text=True)
        if done.returncode:
            sys.exit('The Java did not compile:\n' + done.stderr)
        run = subprocess.run(['java', '-cp', folder, 'Main'], capture_output=True, text=True)
    printed = run.stdout.rstrip('\n').split('\n') if run.stdout.strip('\n') else []
    said = [row for row in run.stderr.split('\n') if row.startswith('Exception in thread')]
    return printed, (said[0] if said else None)


def _with_classes(classes, main_body, imports=''):
    program = imports + ''.join(c.rstrip('\n') + '\n\n' for c in classes)
    return program + 'public class Main {\n    public static void main(String[] args) {\n' + textwrap.indent(textwrap.dedent(main_body).strip('\n') + '\n', '        ') + '    }\n}\n'


def _compile(program, folder):
    source = pathlib.Path(folder) / 'Main.java'
    source.write_text(program)
    return subprocess.run(['javac', '-d', folder, str(source)], capture_output=True, text=True)


def run_classes(classes, main_body, imports=''):
    """Runs printed classes with a printed main and gives back the lines that it prints.
    With --no-java nothing is run and None comes back."""
    if '--no-java' in sys.argv:
        print('Java was not run.')
        return None
    if not shutil.which('javac'):
        sys.exit('No JDK found. Install one, or pass --no-java to skip the Java run.')
    with tempfile.TemporaryDirectory() as folder:
        done = _compile(_with_classes(classes, main_body, imports), folder)
        if done.returncode:
            sys.exit('The Java did not compile:\n' + done.stderr)
        run = subprocess.run(['java', '-cp', folder, 'Main'], capture_output=True, text=True)
        if run.returncode:
            sys.exit('The Java stopped with an error:\n' + run.stderr)
        return run.stdout.rstrip('\n').split('\n') if run.stdout.strip('\n') else []


def classes_refuse(classes, main_body='', imports=''):
    """What javac says about printed classes and a main that must not compile, such as a main that reads a private
    attribute: its error messages. An empty list means that the program compiled. With --no-java None comes back."""
    if '--no-java' in sys.argv:
        return None
    if not shutil.which('javac'):
        sys.exit('No JDK found. Install one, or pass --no-java to skip the Java run.')
    with tempfile.TemporaryDirectory() as folder:
        done = _compile(_with_classes(classes, main_body, imports), folder)
    return [line.split('error: ', 1)[1] for line in done.stderr.split('\n') if 'error: ' in line]


def classes_until(classes, main_body, imports=''):
    """Runs printed classes with a printed main that may stop with an exception. Gives back (the lines printed, the
    first line that Java says when it stops or None). With --no-java nothing is run and None comes back."""
    if '--no-java' in sys.argv:
        print('Java was not run.')
        return None
    if not shutil.which('javac'):
        sys.exit('No JDK found. Install one, or pass --no-java to skip the Java run.')
    with tempfile.TemporaryDirectory() as folder:
        done = _compile(_with_classes(classes, main_body, imports), folder)
        if done.returncode:
            sys.exit('The Java did not compile:\n' + done.stderr)
        run = subprocess.run(['java', '-cp', folder, 'Main'], capture_output=True, text=True)
    printed = run.stdout.rstrip('\n').split('\n') if run.stdout.strip('\n') else []
    said = [row for row in run.stderr.split('\n') if row.startswith('Exception in thread')]
    return printed, (said[0] if said else None)


def java_strings(items):
    return '{' + ', '.join('"' + s + '"' for s in items) + '}'


def listing(path):
    """A file of code as the pages print it: a list of lines."""
    return pathlib.Path(path).read_text().rstrip('\n').split('\n')
